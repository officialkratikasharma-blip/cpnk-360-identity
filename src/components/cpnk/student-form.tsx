import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BATCH_OPTIONS,
  CLASS_OPTIONS,
  DEFAULT_SESSION,
  STUDENT_STATUS_OPTIONS,
  type Student,
} from "@/lib/cpnk-types";

export type StudentDraft = Partial<Student> & { student_id: string; full_name: string };

export function emptyStudent(suggestedId: string): StudentDraft {
  return {
    student_id: suggestedId,
    full_name: "",
    class_name: "Class 12",
    batch: "Nucleus",
    session: DEFAULT_SESSION,
    status: "active",
    photo_url: "",
    attendance: 0,
    improvement: 0,
    average_override: null,
    highest_override: null,
    teacher_note: "",
    teacher_note_by: "",
    is_demo: false,
  };
}

export function StudentForm({
  initial,
  saving,
  onSubmit,
  onCancel,
}: {
  initial: StudentDraft;
  saving?: boolean;
  onSubmit: (s: StudentDraft) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<StudentDraft>(initial);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof StudentDraft>(key: K, value: StudentDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const pct = (v: string) => Math.max(0, Math.min(100, Number(v) || 0));
  const optPct = (v: string) => (v.trim() === "" ? null : Math.max(0, Math.min(100, Number(v) || 0)));

  return (
    <form
      className="grid gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!draft.full_name.trim()) return setError("Student name is required.");
        if (!/^CPNK\d{3,}$/i.test(draft.student_id.trim()))
          return setError("Student ID must look like CPNK001.");
        setError(null);
        onSubmit({
          ...draft,
          full_name: draft.full_name.trim(),
          student_id: draft.student_id.trim().toUpperCase(),
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name">
          <Input
            value={draft.full_name}
            onChange={(e) => set("full_name", e.target.value)}
            placeholder="Aarav Sharma"
          />
        </Field>
        <Field label="Student ID">
          <Input
            value={draft.student_id}
            onChange={(e) => set("student_id", e.target.value.toUpperCase())}
            placeholder="CPNK006"
          />
        </Field>
        <Field label="Class">
          <Select value={draft.class_name ?? "Class 12"} onValueChange={(v) => set("class_name", v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CLASS_OPTIONS.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Batch">
          <Select value={draft.batch ?? "Nucleus"} onValueChange={(v) => set("batch", v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BATCH_OPTIONS.map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Academic session">
          <Input
            value={draft.session ?? ""}
            onChange={(e) => set("session", e.target.value)}
          />
        </Field>
        <Field label="Status">
          <Select
            value={draft.status ?? "active"}
            onValueChange={(v) => set("status", v as Student["status"])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STUDENT_STATUS_OPTIONS.map((s) => (
                <SelectItem key={s} value={s}>
                  {s[0]!.toUpperCase() + s.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Profile photo URL (optional)">
            <Input
              value={draft.photo_url ?? ""}
              onChange={(e) => set("photo_url", e.target.value)}
              placeholder="https://…"
            />
          </Field>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Field label="Attendance %">
          <Input
            inputMode="numeric"
            value={String(draft.attendance ?? 0)}
            onChange={(e) => set("attendance", pct(e.target.value))}
          />
        </Field>
        <Field label="Improvement %">
          <Input
            inputMode="numeric"
            value={String(draft.improvement ?? 0)}
            onChange={(e) => set("improvement", pct(e.target.value))}
          />
        </Field>
        <Field label="Average override">
          <Input
            inputMode="numeric"
            placeholder="Auto"
            value={draft.average_override == null ? "" : String(draft.average_override)}
            onChange={(e) => set("average_override", optPct(e.target.value))}
          />
        </Field>
        <Field label="Highest override">
          <Input
            inputMode="numeric"
            placeholder="Auto"
            value={draft.highest_override == null ? "" : String(draft.highest_override)}
            onChange={(e) => set("highest_override", optPct(e.target.value))}
          />
        </Field>
      </div>
      <p className="-mt-3 text-xs text-muted-foreground">
        Leave the overrides empty to calculate Average and Highest from the student's recorded tests.
      </p>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Field label="Teacher note">
          <Textarea
            rows={3}
            value={draft.teacher_note ?? ""}
            onChange={(e) => set("teacher_note", e.target.value)}
            placeholder="A short, personal note for this student."
          />
        </Field>
        <Field label="Teacher name (optional)">
          <Input
            value={draft.teacher_note_by ?? ""}
            onChange={(e) => set("teacher_note_by", e.target.value)}
            placeholder="NK Sir"
          />
        </Field>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save student"}
        </Button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label className="text-xs tracking-[0.14em] text-muted-foreground uppercase">{label}</Label>
      {children}
    </div>
  );
}
