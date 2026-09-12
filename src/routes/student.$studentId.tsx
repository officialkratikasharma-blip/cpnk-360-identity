import { createFileRoute, Link, useParams, useRouter } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/cpnk/site-chrome";
import { DemoTag, EmptyState, Pill, Section, StatCard } from "@/components/cpnk/ui";
import { DigitalIdCard } from "@/components/cpnk/id-card";
import { BenefitsGrid } from "@/components/cpnk/benefits";
import { QuestionBank } from "@/components/cpnk/question-bank";
import { MemoryBook } from "@/components/cpnk/memory-book";
import { Button } from "@/components/ui/button";
import { useStudentByPublicId } from "@/lib/cpnk-store";
import type { Student } from "@/lib/cpnk-types";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/student/$studentId")({
  head: ({ params }) => {
    const id = params.studentId?.toUpperCase() ?? "CPNK";
    const title = `${id} · CPNK 360° Student Profile`;
    const description =
      "Your identity. Your progress. Your CPNK journey. Verified CPNK student profile with academic snapshot, recognition and benefits.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: StudentProfile,
});

function StudentProfile() {
  const { studentId } = useParams({ from: "/student/$studentId" });
  const { student, ready } = useStudentByPublicId(studentId);
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setUrl(`${window.location.origin}/student/${studentId.toUpperCase()}`);
    }
  }, [studentId]);

  if (!ready) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-20 sm:px-8">
          <div className="h-8 w-40 animate-pulse rounded-full bg-muted" />
          <div className="mt-6 h-16 w-full max-w-md animate-pulse rounded-2xl bg-muted" />
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!student) return <ProfileUnavailable />;

  return <ProfileBody student={student} url={url} />;
}

function ProfileUnavailable() {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-5 py-20 sm:px-8">
        <div className="surface w-full max-w-md p-8 text-center sm:p-10">
          <p className="eyebrow">CPNK Digital ID</p>
          <h1 className="font-display mt-4 text-3xl sm:text-4xl">Profile unavailable</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            We couldn't find a CPNK profile for this ID.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Button asChild variant="outline">
              <Link to="/">Back to CPNK</Link>
            </Button>
            <Button onClick={() => router.invalidate()}>Try Again</Button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function ProfileBody({ student, url }: { student: Student; url: string }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="px-5 pt-14 pb-10 sm:px-8 sm:pt-20 sm:pb-14">
          <div className="rise mx-auto w-full max-w-5xl">
            <p className="eyebrow">CPNK 360°</p>
            <h1 className="font-display mt-4 text-[2.4rem] leading-[1.05] break-words sm:text-6xl">
              {student.name}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Pill tone="accent">{student.studentId}</Pill>
              <Pill>
                {student.className} · {student.batch}
              </Pill>
              <Pill>Academic Session {student.session}</Pill>
              <Pill tone="gold">✓ Verified CPNK Student</Pill>
              <DemoTag />
            </div>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Your identity. Your progress. Your CPNK journey.
            </p>
          </div>
        </section>

        {/* Snapshot */}
        <Section eyebrow="Student Snapshot" title="Where you stand today." className="pt-0">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
            <StatCard label="Average" value={student.average} suffix="%" />
            <StatCard label="Highest" value={student.highest} suffix="%" />
            <StatCard label="Attendance" value={student.attendance} suffix="%" />
            <StatCard label="Improvement" value={`+${student.improvement}`} suffix="%" />
            <div className="col-span-2 lg:col-span-1">
              <StatCard label="Tests" value={student.testsCount} note="This session" />
            </div>
          </div>
        </Section>

        {/* ID Card */}
        <Section eyebrow="My CPNK ID" title="Your digital identity." className="bg-secondary/50">
          <DigitalIdCard student={student} url={url} />
        </Section>

        {/* Progress */}
        <Section eyebrow="Progress" title="Your Progress" headline="Test performance this session.">
          <div className="surface overflow-hidden">
            <div className="hidden grid-cols-[1.4fr_1.2fr_0.9fr_0.7fr_0.7fr] gap-4 border-b border-border px-6 py-4 text-[0.68rem] tracking-[0.16em] text-muted-foreground uppercase md:grid">
              <span>Test</span>
              <span>Subject</span>
              <span>Date</span>
              <span>Marks</span>
              <span className="text-right">Percentage</span>
            </div>
            {student.tests.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="font-display text-xl">No tests recorded yet.</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Your first assessment will appear here.
                </p>
              </div>
            ) : (
              student.tests.map((t) => (
                <div
                  key={t.id}
                  className="grid gap-1 border-b border-border px-6 py-5 last:border-0 md:grid-cols-[1.4fr_1.2fr_0.9fr_0.7fr_0.7fr] md:items-center md:gap-4"
                >
                  <p className="font-medium">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.subject}</p>
                  <p className="text-sm text-muted-foreground">{t.date}</p>
                  <p className="text-sm">{t.marks}</p>
                  <div className="mt-2 flex items-center gap-3 md:mt-0 md:justify-end">
                    <div className="h-1 w-full max-w-24 overflow-hidden rounded-full bg-muted md:max-w-16">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${Math.min(100, t.percentage)}%` }}
                      />
                    </div>
                    <span className="font-display text-lg">{t.percentage}%</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Section>

        {/* Teacher note */}
        <Section eyebrow="Mentorship" title="One Note From Your Teacher" className="bg-secondary/50">
          {student.teacherNote ? (
            <blockquote className="surface p-7 sm:p-10">
              <p className="font-display text-xl leading-relaxed italic sm:text-2xl">
                “{student.teacherNote}”
              </p>
              <footer className="mt-6 text-xs tracking-[0.16em] text-muted-foreground uppercase">
                Faculty · Chemistry Point NK · Session {student.session}
              </footer>
            </blockquote>
          ) : (
            <EmptyState
              title="No note yet."
              hint="Your teacher's note will appear here after the next review."
            />
          )}
        </Section>

        {/* Recognition */}
        <Section eyebrow="Recognition" title="Recognition" headline="Moments worth recording.">
          {student.achievements.length === 0 ? (
            <EmptyState
              title="No achievements yet."
              hint="Your next recognition could appear here."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {student.achievements.map((a) => (
                <article key={a.id} className="surface flex flex-col gap-3 p-6">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-display text-xl leading-tight">{a.title}</p>
                    <Pill tone="gold">{a.date}</Pill>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{a.description}</p>
                </article>
              ))}
            </div>
          )}
        </Section>

        {/* Benefits */}
        <Section
          eyebrow="Your CPNK Benefits"
          title="Being a CPNK student has its perks."
          headline="10+ Partner Benefits across Food, Fashion, Stationery, Lifestyle and Shopping. Demo partners shown."
          className="bg-secondary/50"
        >
          <BenefitsGrid />
        </Section>

        {/* Question bank */}
        <Section
          eyebrow="Your Question Bank"
          title="Practice smarter."
          headline="Chapter-wise practice sets from Class 9 to Class 12."
        >
          <QuestionBank defaultClass={student.className} />
        </Section>

        {/* Memory book */}
        <Section
          eyebrow="CPNK Memory Book"
          title="Marks will change. Memories shouldn't."
          className="bg-secondary/50"
        >
          <MemoryBook memories={student.memories} />
        </Section>
      </main>

      <SiteFooter />
    </div>
  );
}
