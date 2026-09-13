import { Link } from "@tanstack/react-router";
import { CpnkWordmark } from "@/components/cpnk/logo";

export function SiteHeader({ right }: { right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3.5 sm:px-8">
        <Link to="/" className="min-w-0">
          <CpnkWordmark />
        </Link>
        <div className="flex shrink-0 items-center gap-4 text-xs tracking-[0.16em] uppercase">
          {right ?? (
            <Link to="/admin" className="text-muted-foreground transition-colors hover:text-foreground">
              Admin
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border px-5 py-10 sm:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <CpnkWordmark subtle />
        <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
          CPNK 360° by Chemistry Point NK. Student records are stored securely and academic details
          are visible only to authorised CPNK staff and family accounts.
        </p>
      </div>
    </footer>
  );
}
