"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Camera, Check, CheckCircle2, FileUp, ImagePlus, Loader2, TriangleAlert, X } from "lucide-react";
import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/site/whatsapp";
import { submitInquiry, type InquiryState } from "@/app/(site)/schaden-melden/actions";
import { TRANSPORT_KEY } from "@/lib/transport";
import { cn } from "@/lib/cn";
import { VehicleKeys } from "./vehicle-keys";
import { CameraCapture } from "./camera-capture";

type Props = {
  /** WhatsApp-Link als Alternative in der Zusammenfassung */
  whatsapp?: string | null;
  services: { slug: string; title: string }[];
  locations: { slug: string; city: string }[];
};

const MAX_FILES = 8;
/** Grenze des Servers je Bild (siehe savePrivateImage). */
const MAX_MB = 12;

/** Anliegen am Formularanfang; Schlüssel = URL-Parameter ?anliegen=… */
const REQUESTS = [
  { key: "schaden", label: "Schaden melden" },
  { key: "angebot", label: "Angebot anfragen" },
  { key: "termin", label: "Termin anfragen" },
  { key: "transport", label: "Transport anfragen" },
  { key: "business", label: "Geschäftskundenanfrage" },
  { key: "rueckruf", label: "Rückruf anfragen" },
] as const;
type RequestKey = (typeof REQUESTS)[number]["key"];
/** Weitere Link-Ziele, die auf eines der Anliegen abgebildet werden. */
const REQUEST_ALIAS: Record<string, RequestKey> = { ersatz: "angebot" };

/** Verkleinert Fotos im Browser (max. 2000 px, JPEG) → schneller Upload auch über Mobilfunk. */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function InquiryForm({ services, locations, whatsapp }: Props) {
  // Live-Werte für die Zusammenfassung (Felder bleiben unkontrolliert)
  const [vals, setVals] = useState<Record<string, string>>({});
  const [business, setBusiness] = useState(false);
  const [request, setRequest] = useState<RequestKey>("schaden");
  const [fileMsg, setFileMsg] = useState("");
  const [service, setService] = useState("");
  const [location, setLocation] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [resetKey, setResetKey] = useState(0);

  // Vorbelegung über Links wie /schaden-melden?leistung=smart-repair (Seite bleibt statisch).
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    /* eslint-disable react-hooks/set-state-in-effect -- einmalige Übernahme aus der URL nach der Hydration (Seite bleibt statisch) */
    const an = sp.get("anliegen") ?? "";
    const rq = REQUESTS.find((r) => r.key === (REQUEST_ALIAS[an] ?? an));
    if (rq) setRequest(rq.key);
    if (an === "business" || sp.get("kunde") === "business") setBusiness(true);
    const sv = services.find((x) => x.slug === sp.get("leistung"));
    if (sv) setService(sv.title);
    const lc = locations.find((x) => x.slug === sp.get("standort"));
    if (lc) setLocation(lc.city);
    // Paket-Anfrage (?paket=PREMIUM) als Einstieg in die Nachricht übernehmen
    const pk = sp.get("paket");
    const msg = formRef.current?.elements.namedItem("message");
    if (pk && msg instanceof HTMLTextAreaElement && !msg.value) msg.value = `Anfrage zum Paket ${pk.slice(0, 40)}: `;
    // Überführungsrechner: Von, Nach, Strecke und Richtpreis übernehmen
    if (sp.get("rechner") && msg instanceof HTMLTextAreaElement && !msg.value) {
      try {
        const route = sessionStorage.getItem(TRANSPORT_KEY);
        if (route) {
          msg.value = `Überführung anfragen\n${route.slice(0, 1200)}\nWunschtermin: `;
          msg.rows = 8;
          setVals((v) => ({ ...v, message: msg.value }));
        }
      } catch {
        /* Speicher gesperrt */
      }
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [services, locations]);
  const [files, setFiles] = useState<{ file: File; url: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<InquiryState>({});
  const [started] = useState(() => Date.now());
  const inputRef = useRef<HTMLInputElement>(null);
  // Fahrzeugschein: eigenes Foto, per Kamera oder als Datei
  const [doc, setDoc] = useState<{ file: File; url: string } | null>(null);
  const [docMsg, setDocMsg] = useState("");
  const camRef = useRef<HTMLInputElement>(null);
  const docRef = useRef<HTMLInputElement>(null);
  const docUrlRef = useRef<string | null>(null);
  useEffect(() => {
    docUrlRef.current = doc?.url ?? null;
  }, [doc]);
  useEffect(() => () => {
    if (docUrlRef.current) URL.revokeObjectURL(docUrlRef.current);
  }, []);

  const [camOpen, setCamOpen] = useState(false);
  const closeCam = useCallback(() => setCamOpen(false), []);
  // Telefon/Tablet: native Kamera-App (capture); Rechner: Webcam-Fenster im Browser
  function openCamera() {
    if (window.matchMedia("(pointer: coarse)").matches) camRef.current?.click();
    else setCamOpen(true);
  }

  async function pickDoc(list: FileList | null) {
    const f = list?.[0];
    if (camRef.current) camRef.current.value = "";
    if (docRef.current) docRef.current.value = "";
    if (f) await takeDocFile(f);
  }

  async function takeDocFile(f: File) {
    if (!f.type.startsWith("image/")) return setDocMsg("Bitte ein Foto (JPG, PNG, WEBP) des Fahrzeugscheins wählen.");
    const small = await shrink(f);
    if (small.size > MAX_MB * 1024 * 1024) return setDocMsg("Die Datei überschreitet die zulässige Größe.");
    setDocMsg("");
    setDoc((cur) => {
      if (cur) URL.revokeObjectURL(cur.url);
      return { file: small, url: URL.createObjectURL(small) };
    });
  }
  const formRef = useRef<HTMLFormElement>(null);

  // Vorschau-URLs erst beim Verlassen der Seite freigeben (nicht bei jeder Änderung).
  const filesRef = useRef(files);
  useEffect(() => {
    filesRef.current = files;
  }, [files]);
  useEffect(() => () => filesRef.current.forEach((f) => URL.revokeObjectURL(f.url)), []);

  async function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const room = MAX_FILES - files.length;
    const all = Array.from(list);
    const picked = all.filter((f) => f.type.startsWith("image/")).slice(0, room);
    setFileMsg(all.some((f) => !f.type.startsWith("image/")) ? "Dieser Dateityp wird nicht unterstützt." : "");
    setBusy(true);
    const shrunk = await Promise.all(picked.map(shrink));
    const ok = shrunk.filter((f) => f.size <= MAX_MB * 1024 * 1024);
    if (ok.length < shrunk.length) setFileMsg("Die Datei überschreitet die zulässige Größe.");
    setFiles((cur) => [...cur, ...ok.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setState({});
    const fd = new FormData(e.currentTarget);
    fd.delete("images");
    files.forEach((f) => fd.append("images", f.file));
    fd.delete("fahrzeugschein");
    if (doc) fd.set("fahrzeugschein", doc.file);
    fd.set("t", String(started));
    try {
      const res = await submitInquiry(fd);
      setState(res);
      if (res.ok) {
        formRef.current?.reset();
        setVals({});
        setFiles([]);
        setDoc(null);
        setResetKey((k) => k + 1);
        setService("");
        setLocation("");
        setFileMsg("");
        window.scrollTo({ top: (formRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 120 });
        (window as Window & { dataLayer?: unknown[] }).dataLayer?.push({ event: "form_submit", form: business ? "business" : "schaden", anliegen: request });
      }
    } catch {
      setState({ error: "Senden fehlgeschlagen. Bitte prüfen Sie Ihre Verbindung oder schreiben Sie uns per WhatsApp." });
    }
    setBusy(false);
  }

  if (state.ok) {
    return (
      <div role="status" className="ks-done relative overflow-hidden rounded-[22px] border border-white/12 bg-ink-2 p-8 sm:p-14">
        <span aria-hidden className="ks-done-mark grid size-16 place-items-center rounded-full border border-white/20">
          <CheckCircle2 className="size-8 text-paper" />
        </span>
        <h2 className="mt-8 font-wide text-3xl font-semibold uppercase sm:text-4xl">Vielen Dank für Ihre Anfrage.</h2>
        <p className="mt-4 max-w-lg text-lg text-white/70">Wir haben Ihre Angaben erhalten und melden uns über den angegebenen Kontaktweg.</p>
        {state.ref && (
          <p className="mt-6 max-w-lg text-white/70">
            Ihre Vorgangsnummer: <strong className="font-mono text-paper">{state.ref}</strong>
            <br />
            Bitte geben Sie diese Nummer bei Rückfragen an.
          </p>
        )}
        {request === "termin" && <p className="mt-6 max-w-lg text-white/70">Ihr Terminwunsch ist eingegangen. Wir melden uns zur Abstimmung und bestätigen den Termin separat.</p>}
        <button type="button" onClick={() => setState({})} className="mt-10 min-h-12 text-sm font-semibold tracking-[0.14em] uppercase underline underline-offset-8">
          Weitere Anfrage senden
        </button>
      </div>
    );
  }

  const err = (k: string) => state.fieldErrors?.[k];
  const label = "mb-1 block text-[11px] font-semibold tracking-[0.22em] text-white/55 uppercase";

  // Pflichtangaben für den Fortschritt (gleiche Regeln wie die Serverprüfung, nur grob)
  const req: [string, boolean][] = [
    ["Name", (vals.name ?? "").trim().length >= 2],
    ["Telefon", (vals.phone ?? "").replace(/\D/g, "").length >= 6],
    ["E-Mail", /^\S+@\S+\.\S+$/.test(vals.email ?? "")],
    ["Beschreibung", (vals.message ?? "").trim().length >= 10],
    ["Einwilligung", vals.consent === "on"],
  ];
  const done = req.filter(([, ok]) => ok).length;
  const pct = Math.round((done / req.length) * 100);

  function onInput(e: React.FormEvent<HTMLFormElement>) {
    const t = e.target as HTMLInputElement;
    if (!t.name || t.name === "website") return;
    setVals((v) => ({ ...v, [t.name]: t.type === "checkbox" ? (t.checked ? "on" : "") : t.value }));
  }

  const summary: [string, string | undefined][] = [
    ["Anliegen", REQUESTS.find((r) => r.key === request)?.label],
    ["Kunde", business ? "Geschäftskunde" : "Privatkunde"],
    ["Name", vals.name?.trim()],
    ...(business ? ([["Unternehmen", vals.company?.trim()]] as [string, string | undefined][]) : []),
    ["Fahrzeug", vehicle.trim() || undefined],
    ["Leistung", service || undefined],
    ["Standort", location || undefined],
    ["Fahrzeugschein", doc ? "Hochgeladen" : undefined],
  ];

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <form ref={formRef} onSubmit={onSubmit} onInput={onInput} onChange={onInput} noValidate className="ks-form grid gap-14 lg:col-span-7" aria-describedby={state.error ? "form-error" : undefined}>
        <Step n="01" title="Ihre Angaben">
          <Field label="Anliegen" cls={label}>
            <select
              name="anliegen"
              value={request}
              onChange={(e) => {
                const v = e.target.value as RequestKey;
                setRequest(v);
                if (v === "business") setBusiness(true);
              }}
              className="field mb-8"
            >
              {REQUESTS.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </Field>
          <fieldset>
            <legend className="sr-only">Art der Anfrage</legend>
            <div className="ks-switch relative inline-grid grid-cols-2 rounded-full border border-white/15 p-1" data-b={business || undefined}>
              <i aria-hidden className="ks-switch-pill" />
              {[
                [false, "Privatkunde"],
                [true, "Geschäftskunde"],
              ].map(([v, l]) => (
                <label key={String(v)} className={cn("relative z-10 flex min-h-11 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-paper", business === v ? "text-ink" : "text-white/65 hover:text-paper")}>
                  <input type="radio" name="kind" value={v ? "business" : "schaden"} checked={business === v} onChange={() => setBusiness(v as boolean)} className="sr-only" />
                  {l as string}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            <Field label="Vor- und Nachname *" error={err("name")} cls={label}>
              <input name="name" autoComplete="name" required className="field" aria-invalid={!!err("name")} />
            </Field>
            {business && (
              <Field label="Unternehmen" error={err("company")} cls={label}>
                <input name="company" autoComplete="organization" className="field" />
              </Field>
            )}
            <Field label="Telefon *" error={err("phone")} cls={label}>
              <input name="phone" type="tel" autoComplete="tel" inputMode="tel" required className="field" aria-invalid={!!err("phone")} />
            </Field>
            <Field label="E-Mail *" error={err("email")} cls={label}>
              <input name="email" type="email" autoComplete="email" required className="field" aria-invalid={!!err("email")} />
            </Field>
          </div>
        </Step>

        <Step n="02" title="Fahrzeug & Leistung">
          <div className="grid items-start gap-8 sm:grid-cols-2">
            <VehicleKeys key={resetKey} label={label} error={err("hsn") || err("tsn") || err("vehicle")} onVehicle={setVehicle} />
            <Field label="Gewünschte Leistungen" error={err("service")} cls={label}>
              <select name="service" value={service} onChange={(e) => setService(e.target.value)} className="field">
                <option value="">Bitte wählen</option>
                {services.map((s) => (
                  <option key={s.slug} value={s.title}>
                    {s.title}
                  </option>
                ))}
                <option value="Sonstiges">Sonstiges</option>
              </select>
            </Field>
          </div>
          <div className="mt-8">
            <span className={label}>Fahrzeugschein</span>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/65">Ein Foto der Zulassungsbescheinigung Teil I erleichtert uns die Zuordnung von Fahrzeug und Ersatzteilen.</p>
            {doc ? (
              <div className="ks-thumb relative mt-4 w-full max-w-xs overflow-hidden rounded-xl bg-ink-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- lokale Vorschau (Blob-URL) */}
                <img src={doc.url} alt="Fahrzeugschein (Vorschau)" className="aspect-[3/2] w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setDoc((cur) => (cur && URL.revokeObjectURL(cur.url), null))}
                  aria-label="Fahrzeugschein entfernen"
                  className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-black/70 text-[#fff]"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={openCamera} className="ks-drop inline-flex min-h-12 items-center gap-2.5 rounded-xl px-5 text-sm font-semibold text-paper">
                  <Camera className="size-5 text-signal" aria-hidden /> Mit Kamera aufnehmen
                </button>
                <button type="button" onClick={() => docRef.current?.click()} className="ks-drop inline-flex min-h-12 items-center gap-2.5 rounded-xl px-5 text-sm font-semibold text-paper">
                  <FileUp className="size-5 text-signal" aria-hidden /> Foto hochladen
                </button>
              </div>
            )}
            <CameraCapture open={camOpen} onClose={closeCam} onCapture={(f) => void takeDocFile(f)} onFallback={() => docRef.current?.click()} />
            <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => pickDoc(e.target.files)} />
            <input ref={docRef} type="file" accept="image/*" hidden onChange={(e) => pickDoc(e.target.files)} />
            <p role="status" aria-live="polite" className="mt-2 text-sm text-white/75 empty:hidden">
              {docMsg}
            </p>
          </div>

          <fieldset className="mt-8">
            <legend className={label}>Standort</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {[{ slug: "", city: "Egal / bitte beraten" }, ...locations].map((l) => (
                <label key={l.slug || "any"} className="ks-chip has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-paper" data-on={location === (l.slug ? l.city : "") || undefined}>
                  <input type="radio" name="location" value={l.slug ? l.city : ""} checked={location === (l.slug ? l.city : "")} onChange={() => setLocation(l.slug ? l.city : "")} className="sr-only" />
                  {l.city}
                </label>
              ))}
            </div>
          </fieldset>
        </Step>

        <Step n="03" title="Schaden & Fotos">
          <Field label="Beschreibung Ihres Anliegens *" error={err("message")} cls={label}>
            <textarea name="message" rows={4} required className="field min-h-32 resize-y" placeholder="Was ist passiert? Welche Stelle ist betroffen?" aria-invalid={!!err("message")} />
          </Field>

          <div className="mt-10">
            <span className={label}>Fotos und Dokumente (max. {MAX_FILES})</span>
            <p className="mt-2 mb-1 max-w-xl text-sm leading-relaxed text-white/65">
              Laden Sie bitte eine Gesamtansicht des Fahrzeugs, ein Foto des betroffenen Bauteils und eine Nahaufnahme des Schadens hoch. Fotografieren Sie weitere Schäden bei Bedarf separat.
            </p>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {files.map((f, i) => (
                <div key={f.url} className="ks-thumb group relative aspect-square overflow-hidden rounded-xl bg-ink-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- lokale Vorschau (Blob-URL) */}
                  <img src={f.url} alt={`Bild ${i + 1}`} className="size-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))}
                    aria-label={`Datei entfernen (Bild ${i + 1})`}
                    className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-black/70 text-[#fff]"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ))}
              {files.length < MAX_FILES && (
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={busy}
                  className={cn("ks-drop grid place-items-center rounded-xl text-white/60 transition hover:text-paper disabled:opacity-50", files.length ? "aspect-square" : "col-span-3 min-h-40 sm:col-span-4")}
                >
                  <span className="grid place-items-center gap-2 px-4 text-center text-sm">
                    {busy ? <Loader2 className="size-6 animate-spin" /> : <ImagePlus className="size-6" />}
                    {files.length ? "Dateien hinzufügen" : (
                      <>
                        <span className="font-semibold text-paper">Dateien hinzufügen</span>
                        <span className="text-xs text-white/50">Gesamtfahrzeug · Betroffenes Bauteil · Detailaufnahme · Weitere Schäden</span>
                      </>
                    )}
                  </span>
                </button>
              )}
            </div>
            <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
            <p className="mt-3 text-sm text-white/55">
              Zulässige Dateitypen: JPG, PNG, WEBP, AVIF · Maximale Dateigröße: {MAX_MB} MB
            </p>
            <p role="status" aria-live="polite" className="mt-2 text-sm text-white/75 empty:hidden">
              {busy && files.length ? "Die Datei wird hochgeladen." : fileMsg}
            </p>
          </div>
        </Step>

        <Step n="04" title="Absenden">
          {/* Honeypot */}
          <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <label className="flex items-start gap-3 text-sm leading-relaxed text-white/65">
            <input type="checkbox" name="consent" required className="mt-1 size-5 shrink-0 accent-white" aria-invalid={!!err("consent")} />
            <span>
              Ich stimme zu, dass meine Angaben und Bilder zur Bearbeitung meiner Anfrage verarbeitet werden. Details:{" "}
              <Link href="/datenschutz" className="text-paper underline underline-offset-4">
                Datenschutzhinweise
              </Link>
              . *
              {err("consent") && <span className="mt-1 block text-red-300">{err("consent")}</span>}
            </span>
          </label>

          {state.error && (
            <p id="form-error" role="alert" className="mt-6 flex items-center gap-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              <TriangleAlert className="size-4 shrink-0" aria-hidden /> {state.error}
            </p>
          )}

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-white/55">
            Ihre Anfrage ermöglicht eine erste Einschätzung. Ein verbindliches Angebot erhalten Sie nach gesonderter Prüfung.
          </p>

          <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center">
            <button type="submit" disabled={busy} data-cta="form-submit" className="blade-btn inline-flex min-h-14 items-center justify-center gap-3 bg-paper px-10 text-[13px] font-semibold tracking-[0.16em] text-ink uppercase transition hover:bg-white disabled:opacity-60">
              {busy && <Loader2 className="size-4 animate-spin" />}
              {request === "schaden" && !business ? "Schaden melden" : "Anfrage senden"}
            </button>
            <div className="flex flex-1 items-center gap-3 text-xs text-white/55 lg:hidden" aria-hidden>
              <span className="ks-bar flex-1">
                <i style={{ transform: `scaleX(${pct / 100})` }} />
              </span>
              <span className="tabular-nums">
                {done}/{req.length}
              </span>
            </div>
          </div>
        </Step>
      </form>

      {/* Live-Zusammenfassung */}
      <aside className="lg:col-span-5" aria-label="Zusammenfassung Ihrer Meldung">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          <div className="ks-card relative hidden overflow-hidden rounded-[22px] border border-white/12 p-6 sm:p-8 lg:block">
            <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.18em] text-white/50 uppercase">
              <span>Ihre Meldung</span>
              <span className="ks-status" data-ok={done === req.length || undefined}>
                {done === req.length ? "Bereit zum Senden" : "Entwurf"}
              </span>
            </div>

            <div className="mt-6 flex items-end gap-5">
              <span className="ks-pct font-wide text-6xl leading-none font-semibold tabular-nums" aria-hidden>
                <span className="ks-pct-wire">{String(pct).padStart(2, "0")}</span>
                <span className="ks-pct-fill text-chrome" style={{ clipPath: `inset(${100 - pct}% 0 0 0)` }}>
                  {String(pct).padStart(2, "0")}
                </span>
              </span>
              <span className="pb-1.5 text-sm leading-snug text-white/55">
                % der Pflicht&shy;angaben
                <br />
                <span className="text-white/80">
                  {done} von {req.length} erledigt
                </span>
              </span>
            </div>
            <span className="ks-bar mt-5 block" aria-hidden>
              <i style={{ transform: `scaleX(${pct / 100})` }} />
            </span>

            <ul className="mt-6 flex flex-wrap gap-2">
              {req.map(([k, ok]) => (
                <li key={k} className="ks-req" data-ok={ok || undefined}>
                  <Check className="size-3.5" aria-hidden />
                  {k}
                  <span className="sr-only">{ok ? " – erledigt" : " – offen"}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-7 grid border-t border-white/10">
              {summary.map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-6 border-b border-white/[0.07] py-3 text-sm">
                  <dt className="shrink-0 text-white/45">{k}</dt>
                  <dd className={cn("min-w-0 truncate text-right", v ? "text-paper" : "text-white/30")}>{v || "—"}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-6 py-3 text-sm">
                <dt className="text-white/45">Fotos</dt>
                <dd className="flex items-center gap-1.5">
                  {files.length ? (
                    <>
                      {files.slice(0, 4).map((f, i) => (
                        // eslint-disable-next-line @next/next/no-img-element -- lokale Vorschau (Blob-URL)
                        <img key={f.url} src={f.url} alt="" className="size-7 rounded-md object-cover" style={{ opacity: 1 - i * 0.12 }} />
                      ))}
                      <span className="ml-1 text-paper tabular-nums">{files.length}</span>
                    </>
                  ) : (
                    <span className="text-white/30">—</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener" data-cta="kontakt-whatsapp" className="ks-wa group flex lg:mt-4 items-center gap-4 rounded-[18px] border border-white/10 p-5 transition hover:border-white/25">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#25D366] text-white">
                <WhatsAppIcon className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">Lieber per WhatsApp?</span>
                <span className="block text-sm text-white/55">Fotos direkt senden – wir antworten mit einer ersten Einschätzung.</span>
              </span>
            </a>
          )}
        </div>
      </aside>
    </div>
  );
}

function Step({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="ks-step reveal" aria-label={title}>
      <header className="mb-8 flex items-center gap-4">
        <span aria-hidden className="ks-step-n font-wide text-sm font-semibold tabular-nums">
          {n}
        </span>
        <h2 className="font-semiwide text-lg font-semibold sm:text-xl">{title}</h2>
        <i aria-hidden className="ks-step-line h-px flex-1" />
      </header>
      {children}
    </section>
  );
}

function Field({ label, error, cls, children }: { label: string; error?: string; cls: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className={cls}>{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-sm text-red-300">{error}</span>}
    </label>
  );
}
