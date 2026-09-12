import { useEffect, useState } from "react";
import { DEMO_STUDENTS } from "./cpnk-demo-data";
import type { Student } from "./cpnk-types";

/**
 * Demo persistence layer.
 *
 * NOTE: this uses the browser's local storage purely so the demo feels real.
 * It is NOT secure and NOT private — anyone using the device can read or edit it.
 * Every read/write goes through this module so it can be swapped for a
 * Lovable Cloud (Supabase) backed data layer without touching the UI.
 */
const STORAGE_KEY = "cpnk360:students:v1";

type Listener = () => void;
const listeners = new Set<Listener>();
let cache: Student[] | null = null;

function isBrowser() {
  return typeof window !== "undefined";
}

export function readStudents(): Student[] {
  if (!isBrowser()) return DEMO_STUDENTS;
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Student[];
      if (Array.isArray(parsed)) {
        cache = parsed;
        return cache;
      }
    }
  } catch {
    /* fall through to seed */
  }
  cache = DEMO_STUDENTS;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    /* storage unavailable — demo still works in memory */
  }
  return cache;
}

function writeStudents(next: Student[]) {
  cache = next;
  if (isBrowser()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }
  listeners.forEach((l) => l());
}

export function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

export function addStudent(student: Student) {
  writeStudents([...readStudents(), student]);
}

export function updateStudent(id: string, patch: Partial<Student>) {
  writeStudents(readStudents().map((s) => (s.id === id ? { ...s, ...patch } : s)));
}

export function deleteStudent(id: string) {
  writeStudents(readStudents().filter((s) => s.id !== id));
}

export function resetStudents() {
  writeStudents(DEMO_STUDENTS);
}

/** Returns the live student list. `ready` is false until the browser data is read. */
export function useStudents() {
  const [students, setStudents] = useState<Student[]>(DEMO_STUDENTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setStudents([...readStudents()]);
    sync();
    setReady(true);
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);

  return { students, ready };
}

export function useStudentByPublicId(studentId: string) {
  const { students, ready } = useStudents();
  const key = studentId.trim().toUpperCase();
  return {
    student: students.find((s) => s.studentId.toUpperCase() === key) ?? null,
    ready,
  };
}

export function profileUrl(studentId: string) {
  const origin = isBrowser() ? window.location.origin : "";
  return `${origin}/student/${studentId}`;
}
