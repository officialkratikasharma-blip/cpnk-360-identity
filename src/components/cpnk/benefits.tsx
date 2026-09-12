import { useState } from "react";
import { toast } from "sonner";
import { BENEFITS, BENEFIT_CATEGORIES } from "@/lib/cpnk-content";
import { DemoTag, Pill } from "@/components/cpnk/ui";
import { cn } from "@/lib/utils";

export function BenefitsGrid() {
  const [active, setActive] = useState<string>("All");
  const list = active === "All" ? BENEFITS : BENEFITS.filter((b) => b.category === active);

  return (
    <div>
      <div className="-mx-5 mb-7 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {["All", ...BENEFIT_CATEGORIES].map((c) => (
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((b) => (
          <article
            key={b.partner + b.code}
            className="surface flex flex-col gap-3 p-5 transition-shadow duration-500 hover:shadow-[var(--shadow-lift)]"
          >
            <div className="flex items-center justify-between gap-3">
              <Pill>{b.category}</Pill>
              <DemoTag />
            </div>
            <div className="min-w-0">
              <p className="font-display text-xl">{b.partner}</p>
              <p className="mt-1 text-sm text-accent">{b.offer}</p>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">{b.detail}</p>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(b.code);
                toast.success(`Coupon ${b.code} copied`);
              }}
              className="hairline mt-auto flex items-center justify-between gap-3 pt-3 text-left text-xs tracking-[0.14em] uppercase transition-colors hover:text-accent"
            >
              <span className="truncate">{b.code}</span>
              <span className="shrink-0 text-muted-foreground">Copy</span>
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
