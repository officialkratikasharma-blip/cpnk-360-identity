import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Perk, PublicIdentity, Recognition, Student, Test } from "@/lib/cpnk-types";

/* ----------------------------- auth ----------------------------- */

export function useSession() {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUserId(data.session?.user.id ?? null);
      setEmail(data.session?.user.email ?? null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUserId(session?.user.id ?? null);
      setEmail(session?.user.email ?? null);
      setReady(true);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { userId, email, ready, signedIn: !!userId };
}

export function useIsStaff() {
  const { userId, ready } = useSession();
  const q = useQuery({
    queryKey: ["is-staff", userId],
    enabled: ready && !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId!);
      if (error) throw error;
      return (data ?? []).map((r) => r.role as string);
    },
  });
  return {
    ready: ready && (!userId || q.isFetched),
    roles: q.data ?? [],
    isStaff: (q.data ?? []).length > 0,
  };
}

/* --------------------------- public read -------------------------- */

export function usePublicIdentity(studentId: string) {
  return useQuery({
    queryKey: ["identity", studentId.toUpperCase()],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("public_student_identity", {
        _student_id: studentId,
      });
      if (error) throw error;
      return ((data ?? [])[0] ?? null) as PublicIdentity | null;
    },
  });
}

export function useActivePerks() {
  return useQuery({
    queryKey: ["perks", "active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("perks")
        .select("*")
        .eq("status", "active")
        .eq("is_demo", false)
        .order("business_name");
      if (error) throw error;
      return (data ?? []) as unknown as Perk[];
    },
  });
}

/* ------------------- authorised academic record ------------------- */

export type StudentRecord = {
  student: Student;
  tests: Test[];
  recognitions: Recognition[];
};

export function useStudentRecord(studentId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["student-record", studentId.toUpperCase()],
    enabled,
    queryFn: async (): Promise<StudentRecord | null> => {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .ilike("student_id", studentId.trim())
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const student = data as unknown as Student;
      const [tests, recognitions] = await Promise.all([
        supabase
          .from("tests")
          .select("*")
          .eq("student_uuid", student.id)
          .order("test_date", { ascending: false }),
        supabase
          .from("achievements")
          .select("*")
          .eq("student_uuid", student.id)
          .order("created_at", { ascending: false }),
      ]);
      return {
        student,
        tests: (tests.data ?? []) as unknown as Test[],
        recognitions: (recognitions.data ?? []) as unknown as Recognition[],
      };
    },
  });
}

/* ---------------------------- admin data --------------------------- */

export function useAllStudents() {
  return useQuery({
    queryKey: ["students"],
    queryFn: async () => {
      const { data, error } = await supabase.from("students").select("*").order("student_id");
      if (error) throw error;
      return (data ?? []) as unknown as Student[];
    },
  });
}

export function useAllTests() {
  return useQuery({
    queryKey: ["tests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tests")
        .select("*")
        .order("test_date", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Test[];
    },
  });
}

export function useAllRecognitions() {
  return useQuery({
    queryKey: ["recognitions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("achievements")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Recognition[];
    },
  });
}

export function useAllPerks() {
  return useQuery({
    queryKey: ["perks", "all"],
    queryFn: async () => {
      const { data, error } = await supabase.from("perks").select("*").order("business_name");
      if (error) throw error;
      return (data ?? []) as unknown as Perk[];
    },
  });
}

/* --------------------------- mutations ---------------------------- */

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries();
  };
}

export function useSaveStudent() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: Partial<Student> & { id?: string }) => {
      const payload = {
        student_id: input.student_id?.trim().toUpperCase(),
        full_name: input.full_name?.trim(),
        class_name: input.class_name,
        batch: input.batch,
        session: input.session,
        status: input.status,
        photo_url: input.photo_url || null,
        attendance: input.attendance ?? 0,
        improvement: input.improvement ?? 0,
        average_override: input.average_override ?? null,
        highest_override: input.highest_override ?? null,
        teacher_note: input.teacher_note || null,
        teacher_note_by: input.teacher_note_by || null,
        teacher_note_updated_at: input.teacher_note ? new Date().toISOString() : null,
        is_demo: input.is_demo ?? false,
      };
      if (input.id) {
        const { error } = await supabase
          .from("students")
          .update(payload as never)
          .eq("id", input.id);
        if (error) throw error;
        return input.id;
      }
      const { data, error } = await supabase
        .from("students")
        .insert(payload as never)
        .select("id")
        .single();
      if (error) throw error;
      return (data as { id: string }).id;
    },
    onSuccess: invalidate,
  });
}

export function useArchiveStudent() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("students")
        .update({ status: "archived" } as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteStudent() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("students").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useSaveTest() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: Partial<Test> & { student_uuid: string }) => {
      const payload = {
        student_uuid: input.student_uuid,
        name: input.name?.trim(),
        subject: input.subject?.trim(),
        test_date: input.test_date,
        marks_obtained: Number(input.marks_obtained ?? 0),
        max_marks: Number(input.max_marks ?? 0),
      };
      if (input.id) {
        const { error } = await supabase
          .from("tests")
          .update(payload as never)
          .eq("id", input.id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase.from("tests").insert(payload as never);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteTest() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tests").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useSaveRecognition() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: Partial<Recognition> & { student_uuid: string }) => {
      const payload = {
        student_uuid: input.student_uuid,
        title: input.title?.trim(),
        description: input.description || null,
        achieved_on: input.achieved_on || null,
        achievement_type: input.achievement_type || "Recognition",
        status: "active",
      };
      if (input.id) {
        const { error } = await supabase
          .from("achievements")
          .update(payload as never)
          .eq("id", input.id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase.from("achievements").insert(payload as never);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteRecognition() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("achievements").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useSavePerk() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (input: Partial<Perk>) => {
      const num = (v: unknown) => (v === "" || v == null ? null : Number(v));
      const payload = {
        business_name: input.business_name?.trim(),
        category: input.category,
        offer_title: input.offer_title?.trim(),
        discount_percent: num(input.discount_percent),
        discount_amount: num(input.discount_amount),
        min_purchase: num(input.min_purchase),
        address: input.address || null,
        contact_number: input.contact_number || null,
        valid_from: input.valid_from || null,
        valid_to: input.valid_to || null,
        description: input.description || null,
        logo_url: input.logo_url || null,
        status: input.status ?? "active",
        is_demo: input.is_demo ?? false,
      };
      if (input.id) {
        const { error } = await supabase
          .from("perks")
          .update(payload as never)
          .eq("id", input.id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase.from("perks").insert(payload as never);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeletePerk() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("perks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}
