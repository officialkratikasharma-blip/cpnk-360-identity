import { createFileRoute, Link, useParams, useRouter } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/cpnk/site-chrome";
import { DemoTag, EmptyState, Pill, Section, StatCard } from "@/components/cpnk/ui";
import { DigitalIdCard } from "@/components/cpnk/id-card";
import { PerksGrid } from "@/components/cpnk/perks";
import { Button } from "@/components/ui/button";
import {
  useActivePerks,
  usePublicIdentity,
  useSession,
  useStudentRecord,
  type StudentRecord,
} from "@/lib/cpnk-api";
import {
  formatDate,
  profileUrl,
  progressFor,
  testPercentage,
  type PublicIdentity,
} from "@/lib/cpnk-types";

export const Route = createFileRoute("/student/$studentId")({
  head: ({ params }) => {
    const id = params.studentId?.toUpperCase() ?? "CPNK";
    const title = `${id} · CPNK 360° Student Profile`;
    const description =
      "Your identity. Your progress. Your CPNK journey. Verified CPNK student profile with academic snapshot, recognition and CPNK perks.";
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
  const identity = usePublicIdentity(studentId);
  const { signedIn, ready: sessionReady } = useSession();
  const record = useStudentRecord(studentId, sessionReady);
  const perks = useActivePerks();
  const url = profileUrl(studentId);

  if (identity.isLoading || !sessionReady) {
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

  if (!identity.data) return <ProfileUnavailable />;

  return (
    <ProfileBody
      identity={identity.data}
      url={url}
      record={record.data ?? null}
      signedIn={signedIn}
      perks={perks.data ?? []}
    />
  );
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

function ProfileBody({
  identity,
  url,
  record,
  signedIn,
  perks,
}: {
  identity: PublicIdentity;
  url: string;
  record: StudentRecord | null;
  signedIn: boolean;
  perks: Parameters<typeof PerksGrid>[0]["perks"];
}) {
  const stats = record ? progressFor(record.student, record.tests) : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero — CPNK 360° Student Identity */}
        <section className="px-5 pt-14 pb-10 sm:px-8 sm:pt-20 sm:pb-14">
          <div className="rise mx-auto w-full max-w-5xl">
            <p className="eyebrow">CPNK 360°</p>
            <h1 className="font-display mt-4 text-[2.4rem] leading-[1.05] break-words sm:text-6xl">
              {identity.full_name}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Pill tone="accent">{identity.student_id}</Pill>
              <Pill>
                {identity.class_name} · {identity.batch}
              </Pill>
              <Pill>Academic Session {identity.session}</Pill>
              <Pill tone="gold">✓ Verified CPNK Student</Pill>
              {identity.is_demo && <DemoTag />}
            </div>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Your identity. Your progress. Your CPNK journey.
            </p>
          </div>
        </section>

        {/* Academic snapshot + progress */}
        {record && stats ? (
          <>
            <Section eyebrow="Academic Snapshot" title="Where you stand today." className="pt-0">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
                <StatCard label="Average" value={stats.average} suffix="%" />
                <StatCard label="Highest" value={stats.highest} suffix="%" />
                <StatCard label="Attendance" value={stats.attendance} suffix="%" />
                <StatCard label="Improvement" value={`+${stats.improvement}`} suffix="%" />
                <div className="col-span-2 lg:col-span-1">
                  <StatCard label="Tests" value={stats.testsCount} note="This session" />
                </div>
              </div>
            </Section>

            <Section
              eyebrow="Progress"
              title="Your Progress"
              headline="Test performance this session."
            >
              <div className="surface overflow-hidden">
                <div className="hidden grid-cols-[1.4fr_1.2fr_0.9fr_0.7fr_0.7fr] gap-4 border-b border-border px-6 py-4 text-[0.68rem] tracking-[0.16em] text-muted-foreground uppercase md:grid">
                  <span>Test</span>
                  <span>Subject</span>
                  <span>Date</span>
                  <span>Marks</span>
                  <span className="text-right">Percentage</span>
                </div>
                {record.tests.length === 0 ? (
                  <div className="px-6 py-12 text-center">
                    <p className="font-display text-xl">No tests recorded yet.</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Your test performance will appear here.
                    </p>
                  </div>
                ) : (
                  record.tests.map((t) => (
                    <div
                      key={t.id}
                      className="grid gap-1 border-b border-border px-6 py-5 last:border-0 md:grid-cols-[1.4fr_1.2fr_0.9fr_0.7fr_0.7fr] md:items-center md:gap-4"
                    >
                      <p className="font-medium">{t.name}</p>
                      <p className="text-sm text-muted-foreground">{t.subject}</p>
                      <p className="text-sm text-muted-foreground">{formatDate(t.test_date)}</p>
                      <p className="text-sm">
                        {Number(t.marks_obtained)} / {Number(t.max_marks)}
                      </p>
                      <div className="mt-2 flex items-center gap-3 md:mt-0 md:justify-end">
                        <div className="h-1 w-full max-w-24 overflow-hidden rounded-full bg-muted md:max-w-16">
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${Math.min(100, testPercentage(t))}%` }}
                          />
                        </div>
                        <span className="font-display text-lg">{testPercentage(t)}%</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Section>

            {/* Teacher note */}
            <Section
              eyebrow="Mentorship"
              title="One Note From Your Teacher"
              className="bg-secondary/50"
            >
              {record.student.teacher_note ? (
                <blockquote className="surface p-7 sm:p-10">
                  <p className="font-display text-xl leading-relaxed italic sm:text-2xl">
                    “{record.student.teacher_note}”
                  </p>
                  <footer className="mt-6 text-xs tracking-[0.16em] text-muted-foreground uppercase">
                    {record.student.teacher_note_by ?? "Faculty"} · Chemistry Point NK ·{" "}
                    {record.student.teacher_note_updated_at
                      ? formatDate(record.student.teacher_note_updated_at)
                      : `Session ${identity.session}`}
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
            <Section eyebrow="Recognition" title="Recognition" headline="What makes you special.">
              {record.recognitions.length === 0 ? (
                <EmptyState
                  title="No recognitions yet."
                  hint="Recognition will appear here when added by CPNK."
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {record.recognitions.map((a) => (
                    <article key={a.id} className="surface flex flex-col gap-3 p-6">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-display text-xl leading-tight">{a.title}</p>
                        <Pill tone="gold">{formatDate(a.achieved_on)}</Pill>
                      </div>
                      {a.achievement_type && <Pill>{a.achievement_type}</Pill>}
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {a.description}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </Section>
          </>
        ) : (
          <Section eyebrow="Academic Record" title="Protected information." className="pt-0">
            <div className="surface flex flex-col items-center gap-3 px-6 py-14 text-center">
              <span className="size-1.5 rounded-full bg-gold" aria-hidden />
              <p className="font-display text-xl">Academic details are private.</p>
              <p className="max-w-md text-sm text-muted-foreground">
                Marks, attendance, teacher notes and recognition are visible only to CPNK staff and
                the student's authorised family account.
              </p>
              {!signedIn && (
                <Button asChild className="mt-4">
                  <Link to="/auth">Sign in to view</Link>
                </Button>
              )}
            </div>
          </Section>
        )}

        {/* CPNK Perks */}
        <Section
          eyebrow="Your CPNK Perks"
          title="Being a CPNK student has its perks."
          className="bg-secondary/50"
        >
          <PerksGrid perks={perks} />
        </Section>

        {/* My CPNK ID */}
        <Section eyebrow="My CPNK ID" title="Your digital identity.">
          <DigitalIdCard student={identity} url={url} />
        </Section>
      </main>

      <SiteFooter />
    </div>
  );
}
