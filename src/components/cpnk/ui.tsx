import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Section({
  eyebrow,
  title,
  headline,
  children,
  className,
  id,
}: {
  eyebrow?: string;
  title?: string;
  headline?: string;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("px-5 py-14 sm:px-8 sm:py-20", className)}>
      <div className="mx-auto w-full max-w-5xl">
        {(eyebrow || title || headline) && (
          <header className="mb-8 max-w-2xl sm:mb-12">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {title && (
              <h2 className="font-display mt-3 text-3xl leading-tight sm:text-4xl">{title}</h2>
            )}
            {headline && (
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {headline}
              </p>
            )}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint: string;
  action?: ReactNode;
}) {
  return (
    <div className="surface flex flex-col items-center gap-2 px-6 py-14 text-center">
      <span className="size-1.5 rounded-full bg-gold" aria-hidden />
      <p className="font-display text-xl">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{hint}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  suffix,
  note,
}: {
  label: string;
  value: string | number;
  suffix?: string;
  note?: string;
}) {
  return (
    <div className="surface group relative overflow-hidden p-5 transition-all duration-500 hover:shadow-[var(--shadow-lift)] sm:p-6">
      <p className="eyebrow">{label}</p>
      <p className="font-display mt-4 text-4xl leading-none sm:text-5xl">
        {value}
        {suffix && <span className="text-2xl text-muted-foreground sm:text-3xl">{suffix}</span>}
      </p>
      {note && <p className="mt-3 text-xs text-muted-foreground">{note}</p>}
      <span className="absolute inset-x-5 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100" />
    </div>
  );
}

export function Pill({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "accent" | "gold" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.7rem] font-medium tracking-wide whitespace-nowrap",
        tone === "default" && "border-border bg-secondary text-secondary-foreground",
        tone === "accent" && "border-accent/25 bg-accent/8 text-accent",
        tone === "gold" && "border-gold/40 bg-gold/10 text-foreground",
      )}
    >
      {children}
    </span>
  );
}

export function DemoTag() {
  return (
    <span className="rounded-full border border-border px-2 py-0.5 text-[0.6rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
      Demo
    </span>
  );
}
