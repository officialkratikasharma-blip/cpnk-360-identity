export type TestResult = {
  id: string;
  name: string;
  subject: string;
  date: string;
  marks: string;
  percentage: number;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  date: string;
};

export type Memory = {
  id: string;
  title: string;
  category: "Classroom Moments" | "Friends" | "Achievements" | "Special Moments" | "CPNK Memories";
  caption: string;
  date: string;
};

export type Student = {
  id: string;
  name: string;
  studentId: string;
  className: string;
  batch: string;
  session: string;
  attendance: number;
  average: number;
  highest: number;
  improvement: number;
  testsCount: number;
  teacherNote: string;
  tests: TestResult[];
  achievements: Achievement[];
  memories: Memory[];
};

export const CLASS_OPTIONS = ["Class 9", "Class 10", "Class 11", "Class 12"] as const;
export const BATCH_OPTIONS = ["Nucleus", "Catalyst", "Zenith", "Foundation", "Orbit"] as const;
export const DEFAULT_SESSION = "2026–27";
