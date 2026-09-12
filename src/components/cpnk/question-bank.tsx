import { useState } from "react";
import { QUESTION_BANK } from "@/lib/cpnk-content";
import { DemoTag, EmptyState, Pill } from "@/components/cpnk/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const CLASSES = ["Class 9", "Class 10", "Class 11", "Class 12"];

export function QuestionBank({ defaultClass }: { defaultClass?: string }) {
  const [active, setActive] = useState(
    defaultClass && CLASSES.includes(defaultClass) ? defaultClass : "Class 12",
  );
  const [open, setOpen] = useState<{ subject: string; chapter: string } | null>(null);
  const subjects = QUESTION_BANK[active] ?? [];

  return (
    <div>
      <div className="-mx-5 mb-7 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
        {CLASSES.map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-colors",
              active === c
                ? "border-foreground bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {subjects.length === 0 ? (
        <EmptyState title="No question bank added yet." hint="Resources will appear here." />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {subjects.map((s) => (
            <article key={s.subject} className="surface flex flex-col p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-display text-xl">{s.subject}</p>
                <DemoTag />
              </div>
              <ul className="mt-4 flex flex-col gap-3">
                {s.chapters.map((ch) => (
                  <li key={ch.name} className="hairline pt-3 first:border-0 first:pt-0">
                    <p className="text-sm leading-snug">{ch.name}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Pill>{ch.questions} questions</Pill>
                      <Pill tone="gold">{ch.level}</Pill>
                    </div>
                  </li>
                ))}
              </ul>
              <Button
                variant="outline"
                className="mt-5 w-full"
                onClick={() => setOpen({ subject: s.subject, chapter: s.chapters[0]?.name ?? "" })}
              >
                Open question bank
              </Button>
            </article>
          ))}
        </div>
      )}

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              {open?.subject} · {active}
            </DialogTitle>
            <DialogDescription>
              Demo preview. Chapter-wise practice sets open here once your resources are uploaded.
            </DialogDescription>
          </DialogHeader>
          <div className="surface p-5">
            <p className="eyebrow">Sample question</p>
            <p className="mt-3 text-sm leading-relaxed">
              Explain, with a suitable example, how the rate of a first-order reaction depends on
              the initial concentration of the reactant. Support your answer with the integrated
              rate equation.
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              {open?.chapter} · 4 marks · Practice set A
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
