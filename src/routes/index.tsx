import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/cpnk/site-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pill } from "@/components/cpnk/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CPNK 360° — Premium Experience. For Every CPNK Student." },
      {
        name: "description",
        content:
          "Look up your CPNK digital student identity: profile, progress, recognition and CPNK perks.",
      },
      { property: "og:title", content: "CPNK 360° — Chemistry Point NK" },
      {
        property: "og:description",
        content: "Premium Experience. For Every CPNK Student.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const [value, setValue] = useState("");
  const navigate = useNavigate();

  const go = (id: string) => {
    const trimmed = id.trim().toUpperCase();
    if (!trimmed) return;
    navigate({ to: "/student/$studentId", params: { studentId: trimmed } });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="px-5 pt-16 pb-14 sm:px-8 sm:pt-24 sm:pb-20">
          <div className="mx-auto w-full max-w-5xl">
            <div className="rise max-w-3xl">
              <p className="eyebrow">Chemistry Point NK</p>
              <h1 className="font-display mt-5 text-[2.6rem] leading-[1.05] sm:text-6xl md:text-7xl">
                CPNK 360°
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Premium Experience. For Every CPNK Student. Your identity, your progress and your
                CPNK journey — in one place.
              </p>
            </div>

            <form
              className="rise mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                go(value);
              }}
            >
              <Input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Enter Student ID (e.g. CPNK001)"
                aria-label="Student ID"
                className="h-12 text-base"
              />
              <Button type="submit" className="h-12 px-6">
                Open profile
              </Button>
            </form>

            </div>
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-8">
          <div className="mx-auto grid w-full max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Digital Student ID", "A verified, scannable CPNK identity for every student."],
              ["Academic Snapshot", "Average, highest, attendance and improvement at a glance."],
              ["Recognition", "Achievements recorded and presented with care."],
              ["CPNK Perks", "Partner offers for every CPNK student, kept up to date by CPNK."],
            ].map(([title, copy]) => (
              <article key={title} className="surface p-6">
                <p className="font-display text-xl">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-8">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 rounded-3xl border border-border bg-primary p-8 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div className="min-w-0">
              <Pill tone="gold">For the CPNK team</Pill>
              <p className="font-display mt-4 text-2xl sm:text-3xl">Admin Console</p>
              <p className="mt-2 max-w-md text-sm opacity-80">
                Manage students, performance, achievements and printable QR codes.
              </p>
            </div>
            <Button asChild variant="secondary" className="shrink-0">
              <Link to="/admin">Open admin</Link>
            </Button>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
