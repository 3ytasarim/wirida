"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Check, RotateCcw, X } from "lucide-react";

/**
 * Kamera-Aufnahme im Browser (Webcam am Rechner, Rückkamera am Tablet ohne native Aufnahme):
 * Live-Bild → Auslösen → Vorschau → „Übernehmen“ oder „Neu aufnehmen“.
 * Kein Zugriff (verweigert / keine Kamera) → onFallback öffnet die Dateiauswahl.
 */
export function CameraCapture({ open, onClose, onCapture, onFallback, title = "Fahrzeugschein fotografieren" }: {
  open: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
  onFallback: () => void;
  title?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [shot, setShot] = useState<{ blob: Blob; url: string } | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
        if (cancelled) return s.getTracks().forEach((t) => t.stop());
        stream.current = s;
        if (video.current) video.current.srcObject = s;
      } catch {
        if (!cancelled) setErr("Auf die Kamera konnte nicht zugegriffen werden. Bitte erlauben Sie den Zugriff oder laden Sie ein Foto hoch.");
      }
    })();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      cancelled = true;
      document.removeEventListener("keydown", onKey);
      stream.current?.getTracks().forEach((t) => t.stop());
      stream.current = null;
      setShot((cur) => {
        if (cur) URL.revokeObjectURL(cur.url);
        return null;
      });
      setErr("");
    };
  }, [open, onClose]);

  function snap() {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    c.toBlob((b) => b && setShot({ blob: b, url: URL.createObjectURL(b) }), "image/jpeg", 0.9);
  }

  function retake() {
    setShot((cur) => {
      if (cur) URL.revokeObjectURL(cur.url);
      return null;
    });
  }

  function accept() {
    if (!shot) return;
    onCapture(new File([shot.blob], `fahrzeugschein-${Date.now()}.jpg`, { type: "image/jpeg" }));
    onClose();
  }

  if (!open) return null;
  return (
    <div data-theme="dark" className="cc fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label={title}>
      <div className="cc-box w-full max-w-2xl overflow-hidden rounded-[24px]">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <span className="font-semiwide text-base font-semibold text-paper">{title}</span>
          <button type="button" onClick={onClose} aria-label="Kamera schließen" className="kh-x grid size-9 place-items-center rounded-full">
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="relative aspect-[4/3] bg-black">
          {err ? (
            <div className="grid size-full place-items-center p-8 text-center">
              <div>
                <p className="text-white/75">{err}</p>
                <button type="button" onClick={() => (onClose(), onFallback())} className="ks-drop mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-paper">
                  Foto hochladen
                </button>
              </div>
            </div>
          ) : shot ? (
            // eslint-disable-next-line @next/next/no-img-element -- lokale Vorschau (Blob-URL)
            <img src={shot.url} alt="Aufnahme (Vorschau)" className="size-full object-contain" />
          ) : (
            <>
              <video ref={video} autoPlay playsInline muted className="size-full object-cover" />
              {/* Ausrichtungshilfe für das Dokument */}
              <span aria-hidden className="cc-guide pointer-events-none absolute inset-[9%_7%] rounded-2xl" />
              <span className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs text-white/70">Dokument im Rahmen ausrichten – gut lesbar, ohne Spiegelung</span>
            </>
          )}
        </div>
        {!err && (
          <div className="flex items-center justify-center gap-4 px-5 py-5">
            {shot ? (
              <>
                <button type="button" onClick={retake} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 px-6 text-sm font-semibold text-paper hover:border-white/35">
                  <RotateCcw className="size-4" aria-hidden /> Neu aufnehmen
                </button>
                <button type="button" onClick={accept} className="cc-ok inline-flex min-h-12 items-center gap-2 rounded-full px-7 text-sm font-semibold">
                  <Check className="size-4" aria-hidden /> Übernehmen
                </button>
              </>
            ) : (
              <button type="button" onClick={snap} aria-label="Foto aufnehmen" className="cc-shutter grid size-16 place-items-center rounded-full">
                <Camera className="size-6" aria-hidden />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
