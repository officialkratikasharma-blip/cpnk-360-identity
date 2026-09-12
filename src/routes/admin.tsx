import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { SiteFooter, SiteHeader } from "@/components/cpnk/site-chrome";
import { DemoTag, EmptyState, Pill, StatCard } from "@/components/cpnk/ui";
import { StudentForm, emptyStudent } from "@/components/cpnk/student-form";
import { QrCode, downloadQrPng } from "@/components/cpnk/qr-code";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { BENEFITS } from "@/lib/cpnk-content";
import { QUESTION_BANK } from "@/lib/cpnk-content";
import {
  addStudent,
  deleteStudent,
  profileUrl,
  resetStudents,
  updateStudent,
  useStudents,
} from "@/lib/cpnk-store";
import { CLASS_OPTIONS, BATCH_OPTIONS, DEFAULT_SESSION, type Student } from "@/lib/cpnk-types";
import { cn } from "@/lib/utils";

const TABS = [
  "Students",
  "Performance",
  "Achievements",
  "Benefits",
  "Question Bank",
  "Memory Book",
  "QR Codes",
  "Settings",
] as const;
type Tab = (typeof TABS)[number];

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Console — CPNK 360°" },
      { name: "description", content: "Manage your CPNK student experience: students, performance, recognition and QR codes." },
      { property: "og:title", content: "Admin Console — CPNK 360°" },
      { property: "og:description", content: "Manage your student experience." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminConsole,
});

function AdminConsole() {
  const { students, ready } = useStudents();
  const [tab, setTab] = useState<Tab>("Students");

  const classes = new Set(students.map((s) => s.className));

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        right={
          <Link to="/" className="text-muted-foreground transition-colors hover:text-foreground">
            Site
          </Link>
        }
      />

      <main className="flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto w-full max-w-6xl">
          <header className="rise">
            <p className="eyebrow">CPNK 360°</p>
            <h1 className="font-display mt-3 text-3xl sm:text-5xl">Admin Console</h1>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Manage your student experience.
            </p>
          </header>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatCard label="Total Students" value={ready ? students.length : "—"} />
            <StatCard label="Active Profiles" value={ready ? students.length : "—"} />
            <StatCard label="Classes" value={ready ? classes.size : "—"} />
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
            {tab === "Students" && <StudentsTab students={students} />}
            {tab === "Performance" && <PerformanceTab students={students} />}
            {tab === "Achievements" && <AchievementsTab students={students} />}
            {tab === "Benefits" && <BenefitsTab />}
            {tab === "Question Bank" && <QuestionBankTab />}
            {tab === "Memory Book" && <MemoryTab students={students} />}
            {tab === "QR Codes" && <QrTab students={students} />}
            {tab === "Settings" && <SettingsTab />}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

/* ---------------- Students ---------------- */

function StudentsTab({ students }: { students: Student[] }) {
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [batchFilter, setBatchFilter] = useState("all");
  const [editing, setEditing] = useState<Student | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Student | null>(null);

  const nextId = useMemo(() => {
    const nums = students
      .map((s) => Number(s.studentId.replace(/\D/g, "")))
      .filter((n) => !Number.isNaN(n));
    const next = (nums.length ? Math.max(...nums) : 0) + 1;
    return `CPNK${String(next).padStart(3, "0")}`;
  }, [students]);

  const filtered = students.filter((s) => {
    const q = query.trim().toLowerCase();
    const matchQ =
      !q || s.name.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q);
    return (
      matchQ &&
      (classFilter === "all" || s.className === classFilter) &&
      (batchFilter === "all" || s.batch === batchFilter)
    );
  });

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
        {filtered.length === 0 ? (
          <EmptyState title="No students found." hint="Try a different search, or add a new student." />
        ) : (
          filtered.map((s) => (
            <article
              key={s.id}
              className="surface grid gap-4 p-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] md:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display truncate text-xl">{s.name}</p>
                  <DemoTag />
                </div>
                <p className="mt-1 text-xs tracking-[0.18em] text-muted-foreground uppercase">
                  {s.studentId} · {s.className} · {s.batch}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Pill>Avg {s.average}%</Pill>
                <Pill>Att {s.attendance}%</Pill>
                <Pill tone="gold">+{s.improvement}%</Pill>
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <Button asChild variant="outline" size="sm">
                  <Link to="/student/$studentId" params={{ studentId: s.studentId }}>
                    View
                  </Link>
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditing(s)}>
                  Edit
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
            onCancel={() => setCreating(false)}
            onSubmit={(s) => {
              if (students.some((x) => x.studentId.toUpperCase() === s.studentId)) {
                toast.error("That Student ID already exists.");
                return;
              }
              addStudent(s);
              setCreating(false);
              toast.success(`${s.name} added`);
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Edit student</DialogTitle>
            <DialogDescription>{editing?.studentId}</DialogDescription>
          </DialogHeader>
          {editing && (
            <StudentForm
              initial={editing}
              onCancel={() => setEditing(null)}
              onSubmit={(s) => {
                updateStudent(s.id, s);
                setEditing(null);
                toast.success("Student updated");
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!pendingDelete} onOpenChange={(v) => !v && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl">Delete student?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete?.name} ({pendingDelete?.studentId}) will be removed from this demo
              store. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingDelete) deleteStudent(pendingDelete.id);
                setPendingDelete(null);
                toast.success("Student deleted");
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ---------------- Other tabs ---------------- */

function PerformanceTab({ students }: { students: Student[] }) {
  if (students.length === 0)
    return <EmptyState title="No performance data yet." hint="Add a student to see results here." />;
  return (
    <div className="surface overflow-hidden">
      {students.map((s) => (
        <div key={s.id} className="border-b border-border p-5 last:border-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-display text-lg">
              {s.name} <span className="text-sm text-muted-foreground">{s.studentId}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <Pill>Avg {s.average}%</Pill>
              <Pill>High {s.highest}%</Pill>
              <Pill>{s.tests.length} tests</Pill>
            </div>
          </div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-accent" style={{ width: `${s.average}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function AchievementsTab({ students }: { students: Student[] }) {
  const all = students.flatMap((s) => s.achievements.map((a) => ({ ...a, who: s.name })));
  if (all.length === 0)
    return <EmptyState title="No achievements yet." hint="Recognition added to a student profile appears here." />;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {all.map((a) => (
        <article key={a.id + a.who} className="surface p-5">
          <div className="flex items-start justify-between gap-3">
            <p className="font-display text-lg leading-tight">{a.title}</p>
            <Pill tone="gold">{a.date}</Pill>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{a.description}</p>
          <p className="mt-3 text-xs tracking-[0.16em] text-muted-foreground uppercase">{a.who}</p>
        </article>
      ))}
    </div>
  );
}

function BenefitsTab() {
  return (
    <div>
      <p className="mb-5 text-sm text-muted-foreground">
        {BENEFITS.length} demo partner benefits are live across five categories. Partner management
        becomes editable once a secure backend is connected.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BENEFITS.map((b) => (
          <div key={b.code} className="surface p-5">
            <div className="flex items-center justify-between gap-3">
              <Pill>{b.category}</Pill>
              <DemoTag />
            </div>
            <p className="font-display mt-3 text-lg">{b.partner}</p>
            <p className="text-sm text-accent">{b.offer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuestionBankTab() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Object.entries(QUESTION_BANK).map(([cls, subjects]) => (
        <div key={cls} className="surface p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="font-display text-xl">{cls}</p>
            <DemoTag />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {subjects.length} subjects ·{" "}
            {subjects.reduce((n, s) => n + s.chapters.length, 0)} chapter sets
          </p>
        </div>
      ))}
    </div>
  );
}

function MemoryTab({ students }: { students: Student[] }) {
  const all = students.flatMap((s) => s.memories.map((m) => ({ ...m, who: s.name })));
  if (all.length === 0)
    return <EmptyState title="No memories yet." hint="Your CPNK story starts here." />;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {all.map((m) => (
        <div key={m.id + m.who} className="surface p-5">
          <Pill tone="gold">{m.category}</Pill>
          <p className="font-display mt-3 text-lg">{m.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{m.caption}</p>
          <p className="mt-3 text-xs tracking-[0.16em] text-muted-foreground uppercase">
            {m.who} · {m.date}
          </p>
        </div>
      ))}
    </div>
  );
}

function QrTab({ students }: { students: Student[] }) {
  const [selected, setSelected] = useState<string[]>(
    students.length ? [students[0]!.studentId] : [],
  );

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const chosen = students.filter((s) => selected.includes(s.studentId));

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
      <aside className="surface p-5">
        <p className="eyebrow">Select students</p>
        <div className="mt-4 flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelected(students.map((s) => s.studentId))}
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
                checked={selected.includes(s.studentId)}
                onCheckedChange={() => toggle(s.studentId)}
              />
              <label htmlFor={`qr-${s.id}`} className="min-w-0 cursor-pointer text-sm">
                <span className="block truncate">{s.name}</span>
                <span className="text-xs text-muted-foreground">{s.studentId}</span>
              </label>
            </li>
          ))}
        </ul>
      </aside>

      <div>
        {chosen.length === 0 ? (
          <EmptyState title="No students selected." hint="Pick one, several, or all students to generate QR codes." />
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {chosen.length} QR {chosen.length === 1 ? "code" : "codes"} · payload is the profile
                URL only
              </p>
              <Button
                variant="outline"
                onClick={async () => {
                  for (const s of chosen) {
                    // eslint-disable-next-line no-await-in-loop
                    await downloadQrPng(profileUrl(s.studentId), `${s.studentId}-cpnk-qr`);
                  }
                  toast.success("QR codes downloaded");
                }}
              >
                Download all PNG
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {chosen.map((s) => {
                const url = profileUrl(s.studentId);
                return (
                  <article key={s.id} className="surface flex flex-col items-center gap-3 p-5 text-center">
                    <QrCode value={url} size={160} />
                    <div className="min-w-0">
                      <p className="font-display text-lg">{s.name}</p>
                      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                        {s.studentId}
                      </p>
                      <p className="mt-2 text-xs break-all text-muted-foreground">{url}</p>
                    </div>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        void downloadQrPng(url, `${s.studentId}-cpnk-qr`);
                        toast.success(`${s.studentId} QR downloaded`);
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

function SettingsTab() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="surface p-6">
        <p className="eyebrow">Institute</p>
        <p className="font-display mt-3 text-2xl">Chemistry Point NK</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Academic session {DEFAULT_SESSION} · CPNK 360° demonstration build.
        </p>
      </div>
      <div className="surface p-6">
        <p className="eyebrow">Data & security</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          This demo stores students in the browser only. It is not private or secure, and it is not
          shared between devices. Before entering real student information, connect an
          authenticated admin login, a secure database and privacy controls.
        </p>
        <Button
          variant="outline"
          className="mt-5"
          onClick={() => {
            resetStudents();
            toast.success("Demo data restored");
          }}
        >
          Reset demo data
        </Button>
      </div>
    </div>
  );
}
