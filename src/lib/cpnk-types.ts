export type StudentStatus = "active" | "inactive" | "archived";
export type ContentStatus = "active" | "inactive" | "pending" | "rejected";

export type Student = {
  id: string;
  student_id: string;
  full_name: string;
  photo_url: string | null;
  class_name: string;
  batch: string;
  session: string;
  status: StudentStatus;
  is_demo: boolean;
  attendance: number;
  improvement: number;
  average_override: number | null;
  highest_override: number | null;
  teacher_note: string | null;
  teacher_note_by: string | null;
  teacher_note_updated_at: string | null;
};

export type PublicIdentity = {
  student_id: string;
  full_name: string;
  class_name: string;
  batch: string;
  session: string;
  status: StudentStatus;
  is_demo: boolean;
  photo_url: string | null;
};

export type Test = {
  id: string;
  student_uuid: string;
  name: string;
  subject: string;
  test_date: string;
  marks_obtained: number;
  max_marks: number;
  percentage: number | null;
};

export type Recognition = {
  id: string;
  student_uuid: string;
  title: string;
  description: string | null;
  achieved_on: string | null;
  achievement_type: string | null;
  status: ContentStatus;
};

export type Perk = {
  id: string;
  business_name: string;
  category: string;
  offer_title: string;
  discount_percent: number | null;
  discount_amount: number | null;
  min_purchase: number | null;
  address: string | null;
  contact_number: string | null;
  valid_from: string | null;
  valid_to: string | null;
  description: string | null;
  logo_url: string | null;
  is_demo: boolean;
  status: ContentStatus;
};

export const CLASS_OPTIONS = ["Class 9", "Class 10", "Class 11", "Class 12"] as const;
export const BATCH_OPTIONS = [
  "Nucleus",
  "Catalyst",
  "Zenith",
  "Foundation",
  "Orbit",
  "Demo Batch",
] as const;
export const STUDENT_STATUS_OPTIONS: StudentStatus[] = ["active", "inactive", "archived"];
export const PERK_CATEGORIES = [
  "Food",
  "Fashion",
  "Stationery",
  "Jewellery",
  "Cosmetics",
  "Lifestyle",
  "Shopping",
  "Other",
] as const;
export const RECOGNITION_CATEGORIES = [
  "Recognition",
  "Consistent Performer",
  "Subject Excellence",
  "Most Improved",
  "Excellent Attendance",
  "Ranker",
  "Special Achievement",
] as const;
export const DEFAULT_SESSION = "2026–27";

/** Production domain used for every QR payload. Never the preview or localhost URL. */
export const PUBLIC_SITE_URL = "https://cpnk-360-identity.lovable.app";

export function profileUrl(studentId: string) {
  return `${PUBLIC_SITE_URL}/student/${studentId.trim().toUpperCase()}`;
}

export function formatDate(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function testPercentage(t: Test) {
  if (t.percentage != null) return Math.round(Number(t.percentage));
  if (!t.max_marks) return 0;
  return Math.round((Number(t.marks_obtained) / Number(t.max_marks)) * 100);
}

export function progressFor(student: Student, tests: Test[]) {
  const pcts = tests.map(testPercentage);
  const average =
    student.average_override != null
      ? Math.round(Number(student.average_override))
      : pcts.length
        ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length)
        : 0;
  const highest =
    student.highest_override != null
      ? Math.round(Number(student.highest_override))
      : pcts.length
        ? Math.max(...pcts)
        : 0;
  return {
    average,
    highest,
    attendance: Math.round(Number(student.attendance ?? 0)),
    improvement: Math.round(Number(student.improvement ?? 0)),
    testsCount: tests.length,
  };
}
