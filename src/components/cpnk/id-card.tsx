import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { QrCode, downloadQrPng } from "@/components/cpnk/qr-code";
import { CpnkMark } from "@/components/cpnk/logo";

export type IdCardStudent = {
  full_name: string;
  student_id: string;
  class_name: string;
  batch: string;
  session: string;
};

export function DigitalIdCard({ student, url }: { student: IdCardStudent; url: string }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
      <div
        className="relative w-full [perspective:1600px]"
        onClick={() => setFlipped((f) => !f)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        aria-label="Flip CPNK digital ID card"
      >
        <div
          className="relative h-[15.5rem] w-full transition-transform duration-700 [transform-style:preserve-3d] sm:h-[17rem]"
          style={{ transform: flipped ? "rotateY(180deg)" : undefined }}
        >
          {/* Front */}
          <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-border bg-primary p-6 text-primary-foreground shadow-[var(--shadow-lift)] [backface-visibility:hidden] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <CpnkMark />
                <div className="min-w-0">
                  <p className="truncate text-[0.72rem] font-semibold tracking-[0.18em] uppercase">
                    Chemistry Point NK
                  </p>
                  <p className="text-[0.62rem] tracking-[0.3em] uppercase opacity-60">CPNK 360°</p>
                </div>
              </div>
              <span className="shrink-0 rounded-full border border-gold/50 px-2.5 py-1 text-[0.6rem] tracking-[0.16em] text-gold uppercase">
                Verified
              </span>
            </div>

            <div className="min-w-0">
              <p className="font-display truncate text-2xl sm:text-3xl">{student.full_name}</p>
              <p className="mt-1 text-xs tracking-[0.22em] uppercase opacity-70">
                {student.student_id}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-[0.7rem] tracking-wide uppercase opacity-80">
              <div className="min-w-0">
                <p className="opacity-60">Class · Batch</p>
                <p className="truncate">
                  {student.class_name} · {student.batch}
                </p>
              </div>
              <div className="min-w-0 text-right">
                <p className="opacity-60">Session</p>
                <p className="truncate">{student.session}</p>
              </div>
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 flex items-center justify-between gap-5 rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-lift)] [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-8">
            <div className="min-w-0">
              <p className="eyebrow">Scan to verify</p>
              <p className="font-display mt-2 text-xl">CPNK Digital ID</p>
              <p className="mt-2 text-xs break-all text-muted-foreground">{url}</p>
              <p className="mt-4 text-[0.7rem] text-muted-foreground">Tap the card to flip back.</p>
            </div>
            <QrCode value={url} size={124} className="shrink-0" />
          </div>
        </div>
      </div>

      <aside className="surface flex flex-col items-center gap-4 p-6 text-center">
        <QrCode value={url} size={168} />
        <p className="text-sm text-muted-foreground">
          Your physical CPNK ID connects to your digital profile.
        </p>
        <div className="grid w-full gap-2">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              navigator.clipboard?.writeText(url);
              toast.success("Profile link copied");
            }}
          >
            Copy profile link
          </Button>
          <Button
            className="w-full"
            onClick={() => {
              void downloadQrPng(url, `${student.student_id}-cpnk-qr`);
              toast.success("QR downloaded");
            }}
          >
            Download QR
          </Button>
        </div>
      </aside>
    </div>
  );
}
