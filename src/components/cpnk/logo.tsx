import { cn } from "@/lib/utils";

export function CpnkMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid size-9 shrink-0 place-items-center rounded-full border border-accent/30 bg-accent text-[0.6rem] font-semibold tracking-[0.12em] text-accent-foreground",
        className,
      )}
    >
      CP
    </span>
  );
}

export function CpnkWordmark({ className, subtle }: { className?: string; subtle?: boolean }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <CpnkMark />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate text-[0.8rem] font-semibold tracking-[0.16em] uppercase">
          Chemistry Point NK
        </span>
        <span className={cn("text-[0.65rem] tracking-[0.28em] uppercase text-muted-foreground", subtle && "opacity-80")}>
          CPNK 360°
        </span>
      </span>
    </span>
  );
}
