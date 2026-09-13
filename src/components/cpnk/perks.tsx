import { useState } from "react";
import { Pill } from "@/components/cpnk/ui";
import { EmptyState } from "@/components/cpnk/ui";
import { cn } from "@/lib/utils";
import { PERK_CATEGORIES, formatDate, type Perk } from "@/lib/cpnk-types";

export function perkOfferLine(p: Perk) {
  if (p.discount_percent) return `${Math.round(Number(p.discount_percent))}% OFF`;
  if (p.discount_amount) return `₹${Math.round(Number(p.discount_amount))} OFF`;
  return p.offer_title;
}

export function PerksGrid({ perks }: { perks: Perk[] }) {
  const [active, setActive] = useState<string>("All");

  if (perks.length === 0) {
    return (
      <EmptyState
        title="No CPNK perks available yet."
        hint="New student benefits will appear here once CPNK adds partner businesses."
      />
    );
  }

  const used = ["All", ...PERK_CATEGORIES.filter((c) => perks.some((p) => p.category === c))];
  const list = active === "All" ? perks : perks.filter((p) => p.category === active);

  return (
    <div>
      <div className="-mx-5 mb-7 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {used.map((c) => (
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
        {list.map((p) => (
          <article
            key={p.id}
            className="surface flex flex-col gap-3 p-5 transition-shadow duration-500 hover:shadow-[var(--shadow-lift)]"
          >
            <div className="flex items-center justify-between gap-3">
              <Pill>{p.category}</Pill>
              <span className="font-display text-lg text-accent">{perkOfferLine(p)}</span>
            </div>
            <div className="min-w-0">
              <p className="font-display text-xl leading-tight">{p.business_name}</p>
              {p.offer_title && (
                <p className="mt-1 text-sm text-muted-foreground">{p.offer_title}</p>
              )}
            </div>
            {p.address && <p className="text-sm text-muted-foreground">{p.address}</p>}
            {p.contact_number && (
              <p className="text-sm text-muted-foreground">Contact: {p.contact_number}</p>
            )}
            {p.valid_to && (
              <p className="hairline mt-auto pt-3 text-xs tracking-[0.14em] text-muted-foreground uppercase">
                Valid until {formatDate(p.valid_to)}
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
