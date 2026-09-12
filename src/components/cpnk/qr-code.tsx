import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { cn } from "@/lib/utils";

/** Renders a QR whose payload is ONLY the given URL. */
export function QrCode({
  value,
  size = 180,
  className,
  onReady,
}: {
  value: string;
  size?: number;
  className?: string;
  onReady?: (dataUrl: string) => void;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!value) return;
    QRCode.toDataURL(value, {
      width: 1024,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#241f1c", light: "#fbf9f5" },
    })
      .then((url) => {
        if (!active) return;
        setSrc(url);
        onReady?.(url);
      })
      .catch(() => setSrc(null));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div
      className={cn("overflow-hidden rounded-xl border border-border bg-card p-2", className)}
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt={`QR code linking to ${value}`} className="h-full w-full object-contain" />
      ) : (
        <div className="h-full w-full animate-pulse rounded-lg bg-muted" />
      )}
    </div>
  );
}

export async function downloadQrPng(value: string, filename: string) {
  const dataUrl = await QRCode.toDataURL(value, {
    width: 1400,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#241f1c", light: "#ffffff" },
  });
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${filename}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
