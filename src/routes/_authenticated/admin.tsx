import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { SiteFooter, SiteHeader } from "@/components/cpnk/site-chrome";
import { DemoTag, EmptyState, Pill, StatCard } from "@/components/cpnk/ui";
import { StudentForm, emptyStudent, type StudentDraft } from "@/components/cpnk/student-form";
import { QrCode, downloadQrPng } from "@/components/cpnk/qr-code";
import { perkOfferLine } from "@/components/cpnk/perks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import {
  useAllPerks,
  useAllRecognitions,
  useAllStudents,
  useAllTests,
  useArchiveStudent,
  useDeletePerk,
  useDeleteRecognition,
  useDeleteStudent,
  useDeleteTest,
  useIsStaff,
  useSavePerk,
  useSaveRecognition,
  useSaveStudent,
  useSaveTest,
  useSession,
} from "@/lib/cpnk-api";
import {
  BATCH_OPTIONS,
  CLASS_OPTIONS,
  DEFAULT_SESSION,
  PERK_CATEGORIES,
  RECOGNITION_CATEGORIES,
  formatDate,
  profileUrl,
  progressFor,
  testPercentage,
  type Perk,
  type Recognition,
  type Student,
  type Test,
} from "@/lib/cpnk-types";
import { cn } from "@/lib/utils";

const TABS = [
  "Dashboard",
  "Students",
  "Tests",
  "Recognition",
  "CPNK Perks",
  "QR Codes",
  "Settings",
] as const;
type Tab = (typeof TABS)[number];

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Console — CPNK 360°" },
      {
        name: "description",
        content: "Manage CPNK students, tests, recognition, perks and QR codes.",
      },
      { property: "og:title", content: "Admin Console — CPNK 360°" },
      { property: "og:description", content: "CPNK 360° control centre." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminConsole,
});

function AdminConsole() {
  const [tab, setTab] = useState<Tab>("Dashboard");
  const { email } = useSession();
  const { isStaff, ready: roleReady } = useIsStaff();
  const navigate = useNavigate();

  const students = useAllStudents();
  const tests = useAllTests();
  const recognitions = useAllRecognitions();

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  if (roleReady && !isStaff) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-5 py-20">
          <div className="surface w-full max-w-md p-8 text-center">
            <p className="eyebrow">CPNK 360°</p>
            <h1 className="font-display mt-3 text-3xl">Access not authorised</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {email} is signed in but has no CPNK staff role. Ask a CPNK administrator for access.
            </p>
            <Button variant="outline" className="mt-6" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const list = students.data ?? [];
  const classes = new Set(list.map((s) => s.class_name));
  const active = list.filter((s) => s.status === "active");

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        right={
          <div className="flex items-center gap-4">
            <Link to="/" className="text-muted-foreground transition-colors hover:text-foreground">
              Site
            </Link>
            <button
              onClick={() => void signOut()}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Sign out
            </button>
          </div>
        }
      />

      <main className="flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto w-full max-w-6xl">
          <header className="rise">
            <p className="eyebrow">CPNK 360°</p>
            <h1 className="font-display mt-3 text-3xl sm:text-5xl">Admin Console</h1>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Signed in as {email}. Manage students, tests, recognition, perks and QR codes.
            </p>
          </header>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatCard label="Total Students" value={students.isLoading ? "—" : list.length} />
            <StatCard label="Active Students" value={students.isLoading ? "—" : active.length} />
            <StatCard label="Classes" value={students.isLoading ? "—" : classes.size} />
            <StatCard label="Academic Session" value={DEFAULT_SESSION} />
          </div>

          <nav className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-colors",
                  tab === t
                    ? "border-foreground bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {t}
              </button>
            ))}
          </nav>

          <div className="mt-8">
            {tab === "Dashboard" && (
              <DashboardTab
                students={list}
                tests={tests.data ?? []}
                recognitions={recognitions.data ?? []}
              />
            )}
            {tab === "Students" && <StudentsTab students={list} loading={students.isLoading} />}
            {tab === "Tests" && <TestsTab students={list} tests={tests.data ?? []} />}
            {tab === "Recognition" && (
              <RecognitionTab students={list} recognitions={recognitions.data ?? []} />
            )}
            {tab === "CPNK Perks" && <PerksTab />}
            {tab === "QR Codes" && <QrTab students={list} />}
            {tab === "Settings" && <SettingsTab email={email} />}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

function nameOf(students: Student[], uuid: string) {
  return students.find((s) => s.id === uuid)?.full_name ?? "—";
}

/* ---------------- Dashboard ---------------- */

function DashboardTab({
  students,
  tests,
  recognitions,
}: {
  students: Student[];
  tests: Test[];
  recognitions: Recognition[];
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel title="Recently added students">
        {students.length === 0 ? (
          <Muted>No students yet.</Muted>
        ) : (
          students.slice(-5).reverse().map((s) => (
            <Row
              key={s.id}
              primary={s.full_name}
              secondary={`${s.student_id} · ${s.class_name} · ${s.batch}`}
              tag={s.is_demo ? <DemoTag /> : <Pill>{s.status}</Pill>}
            />
          ))
        )}
      </Panel>
      <Panel title="Recently updated tests">
        {tests.length === 0 ? (
          <Muted>No tests recorded yet.</Muted>
        ) : (
          tests.slice(0, 5).map((t) => (
            <Row
              key={t.id}
              primary={t.name}
              secondary={`${nameOf(students, t.student_uuid)} · ${t.subject} · ${formatDate(t.test_date)}`}
              tag={<Pill tone="gold">{testPercentage(t)}%</Pill>}
            />
          ))
        )}
      </Panel>
      <Panel title="Recent recognitions">
        {recognitions.length === 0 ? (
          <Muted>No recognitions yet.</Muted>
        ) : (
          recognitions.slice(0, 5).map((r) => (
            <Row
              key={r.id}
              primary={r.title}
              secondary={`${nameOf(students, r.student_uuid)} · ${r.achievement_type ?? "Recognition"}`}
              tag={<Pill>{formatDate(r.achieved_on)}</Pill>}
            />
          ))
        )}
      </Panel>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="surface p-5">
      <p className="eyebrow">{title}</p>
      <div className="mt-4 grid gap-3">{children}</div>
    </section>
  );
}

function Muted({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

function Row({
  primary,
  secondary,
  tag,
}: {
  primary: string;
  secondary: string;
  tag?: React.ReactNode;
}) {
  return (
    <div className="hairline flex items-start justify-between gap-3 pt-3 first:border-0 first:pt-0">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{primary}</p>
        <p className="truncate text-xs text-muted-foreground">{secondary}</p>
      </div>
      <div className="shrink-0">{tag}</div>
    </div>
  );
}

/* ---------------- Students ---------------- */

function StudentsTab({ students, loading }: { students: Student[]; loading: boolean }) {
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [batchFilter, setBatchFilter] = useState("all");
  const [editing, setEditing] = useState<Student | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingArchive, setPendingArchive] = useState<Student | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Student | null>(null);

  const save = useSaveStudent();
  const archive = useArchiveStudent();
  const remove = useDeleteStudent();

  const nextId = useMemo(() => {
    const nums = students
      .map((s) => Number(s.student_id.replace(/\D/g, "")))
      .filter((n) => !Number.isNaN(n));
    const next = (nums.length ? Math.max(...nums) : 0) + 1;
    return `CPNK${String(next).padStart(3, "0")}`;
  }, [students]);

  const filtered = students.filter((s) => {
    const q = query.trim().toLowerCase();
    const matchQ =
      !q || s.full_name.toLowerCase().includes(q) || s.student_id.toLowerCase().includes(q);
    return (
      matchQ &&
      (classFilter === "all" || s.class_name === classFilter) &&
      (batchFilter === "all" || s.batch === batchFilter)
    );
  });

  const submit = (draft: StudentDraft, id?: string) => {
    const clash = students.some(
      (x) => x.student_id.toUpperCase() === draft.student_id.toUpperCase() && x.id !== id,
    );
    if (clash) {
      toast.error("That Student ID already exists.");
      return;
    }
    save.mutate(id ? { ...draft, id } : draft, {
      onSuccess: () => {
        setCreating(false);
        setEditing(null);
        toast.success(
          id ? `${draft.full_name} updated` : `${draft.full_name} added as ${draft.student_id}`,
        );
      },
      onError: (e) => toast.error(e instanceof Error ? e.message : "Could not save student"),
    });
  };

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-center">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or student ID"
          aria-label="Search students"
        />
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Class" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All classes</SelectItem>
            {CLASS_OPTIONS.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={batchFilter} onValueChange={setBatchFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Batch" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All batches</SelectItem>
            {BATCH_OPTIONS.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={() => setCreating(true)}>Add student</Button>
      </div>

      <div className="mt-6 grid gap-3">
        {loading ? (
          <div className="h-24 animate-pulse rounded-2xl bg-muted" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No students found."
            hint="Try a different search, or add a new student."
          />
        ) : (
          filtered.map((s) => (
            <article
              key={s.id}
              className="surface grid gap-4 p-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] md:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display truncate text-xl">{s.full_name}</p>
                  {s.is_demo && <DemoTag />}
                  {s.status !== "active" && <Pill>{s.status}</Pill>}
                </div>
                <p className="mt-1 text-xs tracking-[0.18em] text-muted-foreground uppercase">
                  {s.student_id} · {s.class_name} · {s.batch}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Pill>Att {Math.round(Number(s.attendance))}%</Pill>
                <Pill tone="gold">+{Math.round(Number(s.improvement))}%</Pill>
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <Button asChild variant="outline" size="sm">
                  <Link to="/student/$studentId" params={{ studentId: s.student_id }}>
                    View
                  </Link>
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditing(s)}>
                  Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPendingArchive(s)}>
                  Archive
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPendingDelete(s)}>
                  Delete
                </Button>
              </div>
            </article>
          ))
        )}
      </div>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Add student</DialogTitle>
            <DialogDescription>Suggested ID: {nextId}</DialogDescription>
          </DialogHeader>
          <StudentForm
            initial={emptyStudent(nextId)}
            saving={save.isPending}
            onCancel={() => setCreating(false)}
            onSubmit={(d) => submit(d)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Edit student</DialogTitle>
            <DialogDescription>{editing?.student_id}</DialogDescription>
          </DialogHeader>
          {editing && (
            <StudentForm
              initial={editing as StudentDraft}
              saving={save.isPending}
              onCancel={() => setEditing(null)}
              onSubmit={(d) => submit(d, editing.id)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Confirm
        open={!!pendingArchive}
        title="Archive student?"
        body={`${pendingArchive?.full_name} (${pendingArchive?.student_id}) will be marked archived and hidden from active lists.`}
        action="Archive"
        onCancel={() => setPendingArchive(null)}
        onConfirm={() => {
          if (pendingArchive)
            archive.mutate(pendingArchive.id, { onSuccess: () => toast.success("Student archived") });
          setPendingArchive(null);
        }}
      />

      <Confirm
        open={!!pendingDelete}
        title="Delete student?"
        body={`${pendingDelete?.full_name} (${pendingDelete?.student_id}) and all their tests and recognitions will be permanently removed.`}
        action="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete)
            remove.mutate(pendingDelete.id, { onSuccess: () => toast.success("Student deleted") });
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

function Confirm({
  open,
  title,
  body,
  action,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: string;
  action: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-2xl">{title}</AlertDialogTitle>
          <AlertDialogDescription>{body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function StudentPicker({
  students,
  value,
  onChange,
}: {
  students: Student[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full sm:w-72">
        <SelectValue placeholder="Select student" />
      </SelectTrigger>
      <SelectContent>
        {students.map((s) => (
          <SelectItem key={s.id} value={s.id}>
            {s.student_id} · {s.full_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/* ---------------- Tests ---------------- */

type TestDraft = {
  id?: string;
  name: string;
  subject: string;
  test_date: string;
  marks_obtained: string;
  max_marks: string;
};

const emptyTest = (): TestDraft => ({
  name: "",
  subject: "",
  test_date: new Date().toISOString().slice(0, 10),
  marks_obtained: "",
  max_marks: "",
});

function TestsTab({ students, tests }: { students: Student[]; tests: Test[] }) {
  const [studentId, setStudentId] = useState(students[0]?.id ?? "");
  const [draft, setDraft] = useState<TestDraft | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Test | null>(null);
  const save = useSaveTest();
  const remove = useDeleteTest();

  if (students.length === 0)
    return <EmptyState title="No students yet." hint="Add a student before recording tests." />;

  const current = studentId || students[0]!.id;
  const mine = tests.filter((t) => t.student_uuid === current);
  const pct = (d: TestDraft) =>
    Number(d.max_marks) > 0
      ? Math.round((Number(d.marks_obtained) / Number(d.max_marks)) * 100)
      : 0;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <StudentPicker students={students} value={current} onChange={setStudentId} />
        <Button onClick={() => setDraft(emptyTest())}>Add test</Button>
      </div>

      <div className="mt-6 grid gap-3">
        {mine.length === 0 ? (
          <EmptyState
            title="No tests recorded yet."
            hint="Test performance will appear here once you add a test."
          />
        ) : (
          mine.map((t) => (
            <article
              key={t.id}
              className="surface grid gap-3 p-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] md:items-center"
            >
              <div className="min-w-0">
                <p className="font-display truncate text-lg">{t.name}</p>
                <p className="mt-1 text-xs tracking-[0.16em] text-muted-foreground uppercase">
                  {t.subject} · {formatDate(t.test_date)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Pill>
                  {Number(t.marks_obtained)} / {Number(t.max_marks)}
                </Pill>
                <Pill tone="gold">{testPercentage(t)}%</Pill>
              </div>
              <div className="flex gap-2 md:justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setDraft({
                      id: t.id,
                      name: t.name,
                      subject: t.subject,
                      test_date: t.test_date,
                      marks_obtained: String(t.marks_obtained),
                      max_marks: String(t.max_marks),
                    })
                  }
                >
                  Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPendingDelete(t)}>
                  Delete
                </Button>
              </div>
            </article>
          ))
        )}
      </div>

      <Dialog open={!!draft} onOpenChange={(v) => !v && setDraft(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              {draft?.id ? "Edit test" : "Add test"}
            </DialogTitle>
            <DialogDescription>Percentage is calculated automatically.</DialogDescription>
          </DialogHeader>
          {draft && (
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.name.trim() || !draft.subject.trim()) {
                  toast.error("Test name and subject are required.");
                  return;
                }
                if (Number(draft.max_marks) <= 0) {
                  toast.error("Maximum marks must be greater than zero.");
                  return;
                }
                save.mutate(
                  {
                    ...(draft.id ? { id: draft.id } : {}),
                    student_uuid: current,
                    name: draft.name,
                    subject: draft.subject,
                    test_date: draft.test_date,
                    marks_obtained: Number(draft.marks_obtained),
                    max_marks: Number(draft.max_marks),
                  },
                  {
                    onSuccess: () => {
                      setDraft(null);
                      toast.success(draft.id ? "Test updated" : "Test added");
                    },
                    onError: (err) =>
                      toast.error(err instanceof Error ? err.message : "Could not save test"),
                  },
                );
              }}
            >
              <LabelledInput
                label="Test name"
                value={draft.name}
                onChange={(v) => setDraft({ ...draft, name: v })}
              />
              <LabelledInput
                label="Subject"
                value={draft.subject}
                onChange={(v) => setDraft({ ...draft, subject: v })}
              />
              <LabelledInput
                label="Date"
                type="date"
                value={draft.test_date}
                onChange={(v) => setDraft({ ...draft, test_date: v })}
              />
              <div className="grid grid-cols-2 gap-4">
                <LabelledInput
                  label="Marks obtained"
                  value={draft.marks_obtained}
                  onChange={(v) => setDraft({ ...draft, marks_obtained: v })}
                />
                <LabelledInput
                  label="Maximum marks"
                  value={draft.max_marks}
                  onChange={(v) => setDraft({ ...draft, max_marks: v })}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                {draft.marks_obtained || 0} / {draft.max_marks || 0} · {pct(draft)}%
              </p>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDraft(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={save.isPending}>
                  Save test
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Confirm
        open={!!pendingDelete}
        title="Delete test?"
        body={`${pendingDelete?.name} will be removed from this student's progress.`}
        action="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete)
            remove.mutate(pendingDelete.id, { onSuccess: () => toast.success("Test deleted") });
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

function LabelledInput({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div className="grid gap-2">
      <Label className="text-xs tracking-[0.14em] text-muted-foreground uppercase">{label}</Label>
      <Input
        type={type}
        value={value}
        placeholder={placeholder ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/* ---------------- Recognition ---------------- */

type RecDraft = {
  id?: string;
  title: string;
  description: string;
  achieved_on: string;
  achievement_type: string;
};

const emptyRec = (): RecDraft => ({
  title: "",
  description: "",
  achieved_on: new Date().toISOString().slice(0, 10),
  achievement_type: "Recognition",
});

function RecognitionTab({
  students,
  recognitions,
}: {
  students: Student[];
  recognitions: Recognition[];
}) {
  const [studentId, setStudentId] = useState(students[0]?.id ?? "");
  const [draft, setDraft] = useState<RecDraft | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Recognition | null>(null);
  const save = useSaveRecognition();
  const remove = useDeleteRecognition();

  if (students.length === 0)
    return <EmptyState title="No students yet." hint="Add a student before adding recognition." />;

  const current = studentId || students[0]!.id;
  const mine = recognitions.filter((r) => r.student_uuid === current);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <StudentPicker students={students} value={current} onChange={setStudentId} />
        <Button onClick={() => setDraft(emptyRec())}>Add recognition</Button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {mine.length === 0 ? (
          <div className="sm:col-span-2">
            <EmptyState
              title="No recognitions yet."
              hint="Recognition will appear here when added by CPNK."
            />
          </div>
        ) : (
          mine.map((r) => (
            <article key={r.id} className="surface flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="font-display text-lg leading-tight">{r.title}</p>
                <Pill tone="gold">{formatDate(r.achieved_on)}</Pill>
              </div>
              <Pill>{r.achievement_type ?? "Recognition"}</Pill>
              <p className="text-sm text-muted-foreground">{r.description}</p>
              <div className="mt-auto flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setDraft({
                      id: r.id,
                      title: r.title,
                      description: r.description ?? "",
                      achieved_on: r.achieved_on ?? "",
                      achievement_type: r.achievement_type ?? "Recognition",
                    })
                  }
                >
                  Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPendingDelete(r)}>
                  Delete
                </Button>
              </div>
            </article>
          ))
        )}
      </div>

      <Dialog open={!!draft} onOpenChange={(v) => !v && setDraft(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              {draft?.id ? "Edit recognition" : "Add recognition"}
            </DialogTitle>
            <DialogDescription>What makes this student special.</DialogDescription>
          </DialogHeader>
          {draft && (
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.title.trim()) {
                  toast.error("Recognition title is required.");
                  return;
                }
                save.mutate(
                  {
                    ...(draft.id ? { id: draft.id } : {}),
                    student_uuid: current,
                    title: draft.title,
                    description: draft.description,
                    achieved_on: draft.achieved_on,
                    achievement_type: draft.achievement_type,
                  },
                  {
                    onSuccess: () => {
                      setDraft(null);
                      toast.success(draft.id ? "Recognition updated" : "Recognition added");
                    },
                    onError: (err) =>
                      toast.error(err instanceof Error ? err.message : "Could not save"),
                  },
                );
              }}
            >
              <LabelledInput
                label="Title"
                value={draft.title}
                onChange={(v) => setDraft({ ...draft, title: v })}
                placeholder="Chemistry Excellence"
              />
              <div className="grid gap-2">
                <Label className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  Category
                </Label>
                <Select
                  value={draft.achievement_type}
                  onValueChange={(v) => setDraft({ ...draft, achievement_type: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RECOGNITION_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  Description
                </Label>
                <Textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                />
              </div>
              <LabelledInput
                label="Date"
                type="date"
                value={draft.achieved_on}
                onChange={(v) => setDraft({ ...draft, achieved_on: v })}
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDraft(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={save.isPending}>
                  Save recognition
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Confirm
        open={!!pendingDelete}
        title="Delete recognition?"
        body={`${pendingDelete?.title} will be removed from this student's profile.`}
        action="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete)
            remove.mutate(pendingDelete.id, {
              onSuccess: () => toast.success("Recognition deleted"),
            });
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

/* ---------------- Perks ---------------- */

type PerkDraft = {
  id?: string;
  business_name: string;
  category: string;
  offer_title: string;
  discount_percent: string;
  discount_amount: string;
  min_purchase: string;
  address: string;
  contact_number: string;
  valid_from: string;
  valid_to: string;
  description: string;
  logo_url: string;
  status: "active" | "inactive";
};

const emptyPerk = (): PerkDraft => ({
  business_name: "",
  category: "Food",
  offer_title: "",
  discount_percent: "",
  discount_amount: "",
  min_purchase: "",
  address: "",
  contact_number: "",
  valid_from: "",
  valid_to: "",
  description: "",
  logo_url: "",
  status: "active",
});

function PerksTab() {
  const perks = useAllPerks();
  const save = useSavePerk();
  const remove = useDeletePerk();
  const [draft, setDraft] = useState<PerkDraft | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Perk | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");

  const list = (perks.data ?? []).filter((p) => {
    const q = query.trim().toLowerCase();
    return (
      (!q ||
        p.business_name.toLowerCase().includes(q) ||
        p.offer_title.toLowerCase().includes(q)) &&
      (category === "all" || p.category === category) &&
      (status === "all" || p.status === status)
    );
  });

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-center">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search business or offer"
          aria-label="Search perks"
        />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {PERK_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={() => setDraft(emptyPerk())}>Add perk</Button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.length === 0 ? (
          <div className="sm:col-span-2 lg:col-span-3">
            <EmptyState
              title="No CPNK perks yet."
              hint="Add a partner business and it appears on every student profile."
            />
          </div>
        ) : (
          list.map((p) => (
            <article key={p.id} className="surface flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between gap-3">
                <Pill>{p.category}</Pill>
                {p.status === "active" ? (
                  <Pill tone="gold">Active</Pill>
                ) : (
                  <Pill>Inactive</Pill>
                )}
              </div>
              <div className="min-w-0">
                <p className="font-display text-lg leading-tight">{p.business_name}</p>
                <p className="mt-1 text-sm text-accent">{perkOfferLine(p)}</p>
                <p className="text-sm text-muted-foreground">{p.offer_title}</p>
              </div>
              {p.address && <p className="text-xs text-muted-foreground">{p.address}</p>}
              {p.valid_to && (
                <p className="text-xs text-muted-foreground">Valid until {formatDate(p.valid_to)}</p>
              )}
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setDraft({
                      id: p.id,
                      business_name: p.business_name,
                      category: p.category,
                      offer_title: p.offer_title,
                      discount_percent: p.discount_percent == null ? "" : String(p.discount_percent),
                      discount_amount: p.discount_amount == null ? "" : String(p.discount_amount),
                      min_purchase: p.min_purchase == null ? "" : String(p.min_purchase),
                      address: p.address ?? "",
                      contact_number: p.contact_number ?? "",
                      valid_from: p.valid_from ?? "",
                      valid_to: p.valid_to ?? "",
                      description: p.description ?? "",
                      logo_url: p.logo_url ?? "",
                      status: p.status === "active" ? "active" : "inactive",
                    })
                  }
                >
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    save.mutate(
                      { ...p, status: p.status === "active" ? "inactive" : "active" },
                      {
                        onSuccess: () =>
                          toast.success(p.status === "active" ? "Perk deactivated" : "Perk activated"),
                      },
                    )
                  }
                >
                  {p.status === "active" ? "Deactivate" : "Activate"}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPendingDelete(p)}>
                  Delete
                </Button>
              </div>
            </article>
          ))
        )}
      </div>

      <Dialog open={!!draft} onOpenChange={(v) => !v && setDraft(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              {draft?.id ? "Edit CPNK perk" : "Add CPNK perk"}
            </DialogTitle>
            <DialogDescription>
              Active perks appear on every student profile immediately.
            </DialogDescription>
          </DialogHeader>
          {draft && (
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.business_name.trim() || !draft.offer_title.trim()) {
                  toast.error("Business name and offer title are required.");
                  return;
                }
                save.mutate(
                  { ...draft } as unknown as Partial<Perk>,
                  {
                    onSuccess: () => {
                      setDraft(null);
                      toast.success(draft.id ? "Perk updated" : "Perk added");
                    },
                    onError: (err) =>
                      toast.error(err instanceof Error ? err.message : "Could not save perk"),
                  },
                );
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <LabelledInput
                  label="Business / shop name"
                  value={draft.business_name}
                  onChange={(v) => setDraft({ ...draft, business_name: v })}
                />
                <div className="grid gap-2">
                  <Label className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                    Category
                  </Label>
                  <Select
                    value={draft.category}
                    onValueChange={(v) => setDraft({ ...draft, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PERK_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <LabelledInput
                  label="Offer title"
                  value={draft.offer_title}
                  onChange={(v) => setDraft({ ...draft, offer_title: v })}
                  placeholder="20% OFF on all apparel"
                />
                <LabelledInput
                  label="Discount %"
                  value={draft.discount_percent}
                  onChange={(v) => setDraft({ ...draft, discount_percent: v })}
                />
                <LabelledInput
                  label="Discount amount (optional)"
                  value={draft.discount_amount}
                  onChange={(v) => setDraft({ ...draft, discount_amount: v })}
                />
                <LabelledInput
                  label="Minimum purchase (optional)"
                  value={draft.min_purchase}
                  onChange={(v) => setDraft({ ...draft, min_purchase: v })}
                />
                <LabelledInput
                  label="Address"
                  value={draft.address}
                  onChange={(v) => setDraft({ ...draft, address: v })}
                />
                <LabelledInput
                  label="Contact number"
                  value={draft.contact_number}
                  onChange={(v) => setDraft({ ...draft, contact_number: v })}
                />
                <LabelledInput
                  label="Validity start"
                  type="date"
                  value={draft.valid_from}
                  onChange={(v) => setDraft({ ...draft, valid_from: v })}
                />
                <LabelledInput
                  label="Validity end"
                  type="date"
                  value={draft.valid_to}
                  onChange={(v) => setDraft({ ...draft, valid_to: v })}
                />
                <LabelledInput
                  label="Logo / image URL (optional)"
                  value={draft.logo_url}
                  onChange={(v) => setDraft({ ...draft, logo_url: v })}
                />
                <div className="grid gap-2">
                  <Label className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                    Status
                  </Label>
                  <Select
                    value={draft.status}
                    onValueChange={(v) =>
                      setDraft({ ...draft, status: v as PerkDraft["status"] })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  Description
                </Label>
                <Textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  placeholder="Valid for CPNK students on presentation of a valid CPNK ID."
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDraft(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={save.isPending}>
                  Save perk
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Confirm
        open={!!pendingDelete}
        title="Delete perk?"
        body={`${pendingDelete?.business_name} will be removed from every student profile.`}
        action="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete)
            remove.mutate(pendingDelete.id, { onSuccess: () => toast.success("Perk deleted") });
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

/* ---------------- QR ---------------- */

function QrTab({ students }: { students: Student[] }) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const chosen = students.filter((s) => selected.includes(s.student_id));

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
      <aside className="surface p-5">
        <p className="eyebrow">Select students</p>
        <div className="mt-4 flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelected(students.map((s) => s.student_id))}
          >
            All
          </Button>
          <Button variant="outline" size="sm" onClick={() => setSelected([])}>
            None
          </Button>
        </div>
        <ul className="mt-4 grid gap-3">
          {students.map((s) => (
            <li key={s.id} className="flex items-center gap-3">
              <Checkbox
                id={`qr-${s.id}`}
                checked={selected.includes(s.student_id)}
                onCheckedChange={() => toggle(s.student_id)}
              />
              <label htmlFor={`qr-${s.id}`} className="min-w-0 cursor-pointer text-sm">
                <span className="block truncate">{s.full_name}</span>
                <span className="text-xs text-muted-foreground">{s.student_id}</span>
              </label>
            </li>
          ))}
        </ul>
      </aside>

      <div>
        {chosen.length === 0 ? (
          <EmptyState
            title="No students selected."
            hint="Pick one, several, or all students to generate QR codes."
          />
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {chosen.length} QR {chosen.length === 1 ? "code" : "codes"} · payload is the public
                profile URL only
              </p>
              <Button
                variant="outline"
                onClick={async () => {
                  for (const s of chosen) {
                    // eslint-disable-next-line no-await-in-loop
                    await downloadQrPng(profileUrl(s.student_id), `${s.student_id}-cpnk-qr`);
                  }
                  toast.success("QR codes downloaded");
                }}
              >
                Download all PNG
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {chosen.map((s) => {
                const url = profileUrl(s.student_id);
                return (
                  <article
                    key={s.id}
                    className="surface flex flex-col items-center gap-3 p-5 text-center"
                  >
                    <QrCode value={url} size={160} />
                    <div className="min-w-0">
                      <p className="font-display text-lg">{s.full_name}</p>
                      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                        {s.student_id}
                      </p>
                      <p className="mt-2 text-xs break-all text-muted-foreground">{url}</p>
                    </div>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        void downloadQrPng(url, `${s.student_id}-cpnk-qr`);
                        toast.success(`${s.student_id} QR downloaded`);
                      }}
                    >
                      Download PNG
                    </Button>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SettingsTab({ email }: { email: string | null }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="surface p-6">
        <p className="eyebrow">Institute</p>
        <p className="font-display mt-3 text-2xl">Chemistry Point NK</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Academic session {DEFAULT_SESSION} · CPNK 360°.
        </p>
      </div>
      <div className="surface p-6">
        <p className="eyebrow">Access & security</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Signed in as {email}. All student records live in the secure CPNK database. Permissions are
          enforced in the database itself — only accounts with a CPNK staff role can read or change
          student records, and QR codes always point at the public CPNK domain.
        </p>
      </div>
    </div>
  );
}
