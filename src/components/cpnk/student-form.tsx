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
import { makeId } from "@/lib/cpnk-store";
import {
  BATCH_OPTIONS,
  CLASS_OPTIONS,
  DEFAULT_SESSION,
  type Achievement,
  type Student,
  type TestResult,
} from "@/lib/cpnk-types";

export function emptyStudent(suggestedId: string): Student {
  return {
    id: makeId(),
    name: "",
    studentId: suggestedId,
    className: "Class 12",
    batch: "Nucleus",
    session: DEFAULT_SESSION,
    attendance: 90,
    average: 80,
    highest: 90,
    improvement: 0,
    testsCount: 0,
    teacherNote: "",
    tests: [],
    achievements: [],
    memories: [],
  };
}

export function StudentForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial: Student;
  onSubmit: (s: Student) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Student>(initial);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof Student>(key: K, value: Student[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const num = (v: string) => Math.max(0, Math.min(100, Number(v) || 0));

  const addTest = () =>
    set("tests", [
      ...draft.tests,
      { id: makeId(), name: "", subject: "", date: "", marks: "", percentage: 0 } as TestResult,
    ]);

  const addAchievement = () =>
    set("achievements", [
      ...draft.achievements,
      { id: makeId(), title: "", description: "", date: "" } as Achievement,
    ]);

  return (
    <form
      className="grid gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!draft.name.trim()) return setError("Student name is required.");
        if (!/^CPNK\d{3,}$/i.test(draft.studentId.trim()))
          return setError("Student ID must look like CPNK001.");
        setError(null);
        onSubmit({
          ...draft,
          name: draft.name.trim(),
          studentId: draft.studentId.trim().toUpperCase(),
          testsCount: draft.tests.length || draft.testsCount,
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <Input value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Aarav Sharma" />
        </Field>
        <Field label="Student ID">
          <Input
            value={draft.studentId}
            onChange={(e) => set("studentId", e.target.value.toUpperCase())}
            placeholder="CPNK006"
          />
        </Field>
        <Field label="Class">
          <Select value={draft.className} onValueChange={(v) => set("className", v)}>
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
          <Select value={draft.batch} onValueChange={(v) => set("batch", v)}>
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
        <Field label="Session">
          <Input value={draft.session} onChange={(e) => set("session", e.target.value)} />
        </Field>
        <Field label="Tests count">
          <Input
            inputMode="numeric"
            value={String(draft.testsCount)}
            onChange={(e) => set("testsCount", Number(e.target.value) || 0)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Field label="Attendance %">
          <Input
            inputMode="numeric"
            value={String(draft.attendance)}
            onChange={(e) => set("attendance", num(e.target.value))}
          />
        </Field>
        <Field label="Average %">
          <Input
            inputMode="numeric"
            value={String(draft.average)}
            onChange={(e) => set("average", num(e.target.value))}
          />
        </Field>
        <Field label="Highest %">
          <Input
            inputMode="numeric"
            value={String(draft.highest)}
            onChange={(e) => set("highest", num(e.target.value))}
          />
        </Field>
        <Field label="Improvement %">
          <Input
            inputMode="numeric"
            value={String(draft.improvement)}
            onChange={(e) => set("improvement", num(e.target.value))}
          />
        </Field>
      </div>

      <Field label="Teacher note">
        <Textarea
          rows={3}
          value={draft.teacherNote}
          onChange={(e) => set("teacherNote", e.target.value)}
          placeholder="A short, personal note for this student."
        />
      </Field>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="eyebrow">Test results</p>
          <Button type="button" variant="outline" size="sm" onClick={addTest}>
            Add test
          </Button>
        </div>
        <div className="grid gap-3">
          {draft.tests.map((t, i) => (
            <div key={t.id} className="surface grid gap-2 p-4 sm:grid-cols-5">
              {(
                [
                  ["name", "Test"],
                  ["subject", "Subject"],
                  ["date", "Date"],
                  ["marks", "Marks"],
                  ["percentage", "%"],
                ] as const
              ).map(([key, label]) => (
                <Input
                  key={key}
                  placeholder={label}
                  value={String(t[key])}
                  onChange={(e) => {
                    const next = [...draft.tests];
                    next[i] = {
                      ...t,
                      [key]: key === "percentage" ? num(e.target.value) : e.target.value,
                    };
                    set("tests", next);
                  }}
                />
              ))}
              <button
                type="button"
                className="text-left text-xs text-destructive sm:col-span-5"
                onClick={() => set("tests", draft.tests.filter((x) => x.id !== t.id))}
              >
                Remove test
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="eyebrow">Achievements</p>
          <Button type="button" variant="outline" size="sm" onClick={addAchievement}>
            Add achievement
          </Button>
        </div>
        <div className="grid gap-3">
          {draft.achievements.map((a, i) => (
            <div key={a.id} className="surface grid gap-2 p-4 sm:grid-cols-3">
              {(
                [
                  ["title", "Title"],
                  ["description", "Description"],
                  ["date", "Date"],
                ] as const
              ).map(([key, label]) => (
                <Input
                  key={key}
                  placeholder={label}
                  value={a[key]}
                  onChange={(e) => {
                    const next = [...draft.achievements];
                    next[i] = { ...a, [key]: e.target.value };
                    set("achievements", next);
                  }}
                />
              ))}
              <button
                type="button"
                className="text-left text-xs text-destructive sm:col-span-3"
                onClick={() =>
                  set("achievements", draft.achievements.filter((x) => x.id !== a.id))
                }
              >
                Remove achievement
              </button>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save student</Button>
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
