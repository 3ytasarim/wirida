"use client";

import { useActionState, useRef, useState, useTransition, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Bold, CheckCircle2, Film, Heading2, ImageUp, Italic, Link2, List, ListOrdered, Loader2, Quote, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { btnCls, inputCls } from "./ui";

export type State = { ok?: boolean; error?: string; message?: string; url?: string; html?: string };
type FormAction = (prev: State, form: FormData) => Promise<State>;
type UploadAction = (prev: State, form: FormData) => Promise<State>;

/** useActionState-Hülle mit Glas-Statuszeile. */
export function ActionForm({ action, children, className }: { action: FormAction; children: ReactNode; className?: string }) {
  const [state, run] = useActionState(action, {} as State);
  return (
    // React 19 setzt Formulare nach Actions zurück – hier verhindert, damit Eingaben bei Fehlern erhalten bleiben.
    <form action={run} onReset={(e) => e.preventDefault()} className={className}>
      {children}
      {(state.error || state.message) && (
        <p
          role="status"
          className={cn(
            "mt-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm",
            state.error ? "border-red-400/25 bg-red-500/10 text-red-200" : "border-emerald-400/25 bg-emerald-500/10 text-emerald-200",
          )}
        >
          {state.error ? <TriangleAlert className="size-4 shrink-0" /> : <CheckCircle2 className="size-4 shrink-0" />}
          {state.error ?? state.message}
        </p>
      )}
    </form>
  );
}

export function SubmitButton({ children, variant = "primary", className }: { children: ReactNode; variant?: "primary" | "danger" | "ghost"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={cn("inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:opacity-60", btnCls[variant], className)}>
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

/** Löschen u. ä. nur nach Bestätigung. */
export function ConfirmButton({ children, message = "Dieser Eintrag wird endgültig gelöscht. Fortfahren?", className }: { children: ReactNode; message?: string; className?: string }) {
  return (
    <button
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
      className={cn("inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition", btnCls.danger, className)}
    >
      {children}
    </button>
  );
}

/** Bildpfad + Upload vom Computer. */
export function ImageField({ name, defaultValue, upload, nameHint, label = "Bild", hint, kind = "image" }: { name: string; defaultValue?: string; upload: UploadAction; nameHint?: string; label?: string; hint?: string; kind?: "image" | "video" }) {
  const video = kind === "video";
  const [value, setValue] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setErr(undefined);
    const fd = new FormData();
    fd.set("file", file);
    if (nameHint) fd.set("name", nameHint);
    const res = await upload({}, fd);
    setBusy(false);
    if (res.url) setValue(res.url);
    else setErr(res.error ?? "Upload fehlgeschlagen");
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold tracking-wider text-white/55 uppercase">{label}</span>
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="relative grid aspect-[16/9] w-full place-items-center overflow-hidden rounded-xl border border-dashed border-white/15 bg-white/[0.04] text-white/40 transition hover:border-white/35"
          aria-label={`${label} hochladen`}
        >
          {value ? (
            video ? (
              <video key={value} src={value} muted loop autoPlay playsInline className="absolute inset-0 size-full object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- Admin-Vorschau
              <img src={value} alt="" className="absolute inset-0 size-full object-cover" />
            )
          ) : video ? (
            <span className="grid justify-items-center gap-2 text-xs">
              <Film className="size-6" />
              MP4 / WebM hierher klicken
            </span>
          ) : (
            <ImageUp className="size-6" />
          )}
        </button>
        <div className="min-w-0 space-y-2">
          <input name={name} value={value} onChange={(e) => setValue(e.target.value)} className={inputCls} placeholder={video ? "Video hochladen oder Link (https://…/video.mp4)" : "/uploads/… oder https://…"} />
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-3 text-xs font-semibold text-white/80 hover:bg-white/10 disabled:opacity-60">
              {busy ? <Loader2 className="size-3.5 animate-spin" /> : video ? <Film className="size-3.5" /> : <ImageUp className="size-3.5" />}
              {busy && video ? "Video wird hochgeladen …" : video ? "Video hochladen" : "Vom Computer hochladen"}
            </button>
            {value && (
              <button type="button" onClick={() => setValue("")} className="text-xs text-white/45 hover:text-white">
                Entfernen
              </button>
            )}
            <input ref={fileRef} type="file" accept={video ? "video/mp4,video/webm" : "image/jpeg,image/png,image/webp,image/avif"} hidden onChange={(e) => onFile(e.target.files?.[0])} />
            {err && <span className="text-xs text-red-300">{err}</span>}
          </div>
          {hint && <p className="text-xs text-white/40">{hint}</p>}
        </div>
      </div>
    </div>
  );
}

function Counter({ len, min, max }: { len: number; min: number; max: number }) {
  const tone = len === 0 ? "text-white/35" : len < min ? "text-amber-300" : len > max ? "text-red-300" : "text-emerald-300";
  return (
    <span className={cn("text-xs tabular-nums", tone)}>
      {len} / {min}–{max}
    </span>
  );
}

/**
 * SEO-Block: Title, Description, Keywords, Canonical, noindex – mit Zeichenzählern und Google-Vorschau.
 */
export function SeoFields({
  defaults,
  path,
  fallbackTitle,
  fallbackDescription,
}: {
  defaults: { title: string; description: string; keywords: string; canonical: string; noindex: boolean; ogImage?: string };
  path: string;
  fallbackTitle?: string;
  fallbackDescription?: string;
}) {
  const [title, setTitle] = useState(defaults.title);
  const [desc, setDesc] = useState(defaults.description);
  const shownTitle = (title || fallbackTitle || "") + (path === "/" ? "" : " | WIRIDA");
  const shownDesc = desc || fallbackDescription || "";
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.wirida.de").replace(/^https?:\/\//, "");
  return (
    <div className="grid gap-5">
      <div className="rounded-2xl border border-white/10 bg-white p-4 text-left">
        <p className="text-xs text-[#4d5156]">
          {site}
          {path !== "/" && <span> › {path.split("/").filter(Boolean).join(" › ")}</span>}
        </p>
        <p className="mt-1 line-clamp-1 text-lg leading-snug text-[#1a0dab]">{shownTitle || "Seitentitel"}</p>
        <p className="mt-1 line-clamp-2 text-sm text-[#4d5156]">{shownDesc || "Beschreibung erscheint hier."}</p>
      </div>
      <label className="block">
        <span className="mb-1.5 flex items-center justify-between text-xs font-semibold tracking-wider text-white/55 uppercase">
          Meta Title <Counter len={title.length} min={30} max={60} />
        </span>
        <input name="seoTitle" value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder={fallbackTitle} />
        <span className="mt-1 block text-xs text-white/40">„ | WIRIDA“ wird automatisch angehängt (außer Startseite).</span>
      </label>
      <label className="block">
        <span className="mb-1.5 flex items-center justify-between text-xs font-semibold tracking-wider text-white/55 uppercase">
          Meta Description <Counter len={desc.length} min={120} max={160} />
        </span>
        <textarea name="seoDescription" value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} className={inputCls} placeholder={fallbackDescription} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold tracking-wider text-white/55 uppercase">Keywords</span>
        <input name="seoKeywords" defaultValue={defaults.keywords} className={inputCls} placeholder="Begriff 1, Begriff 2, …" />
        <span className="mt-1 block text-xs text-white/40">Kommagetrennt. Für Google kaum relevant, hilft aber Bing & KI-Suchen beim Themenbezug.</span>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold tracking-wider text-white/55 uppercase">Canonical URL</span>
        <input name="canonical" defaultValue={defaults.canonical} className={inputCls} placeholder={`Leer = automatisch (${path})`} />
        <span className="mt-1 block text-xs text-white/40">Nur ausfüllen, wenn diese Seite auf eine andere Haupt-URL verweisen soll.</span>
      </label>
      <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm">
        <input type="checkbox" name="noindex" defaultChecked={defaults.noindex} className="size-4 accent-white" />
        <span>
          <span className="font-semibold">noindex</span> – Seite nicht in Suchmaschinen anzeigen (wird auch aus der Sitemap entfernt)
        </span>
      </label>
    </div>
  );
}

const MD_TOOLS = [
  { icon: Heading2, label: "Zwischenüberschrift", kind: "line", a: "## " },
  { icon: Bold, label: "Fett", kind: "wrap", a: "**", b: "**" },
  { icon: Italic, label: "Kursiv", kind: "wrap", a: "_", b: "_" },
  { icon: Link2, label: "Link", kind: "wrap", a: "[", b: "](https://)", p: "Linktext" },
  { icon: List, label: "Liste", kind: "line", a: "- " },
  { icon: ListOrdered, label: "Nummerierte Liste", kind: "line", a: "1. " },
  { icon: Quote, label: "Zitat", kind: "line", a: "> " },
] as { icon: typeof Bold; label: string; kind: "line" | "wrap"; a: string; b?: string; p?: string }[];

/** Markdown-Editor mit Werkzeugleiste und serverseitiger Vorschau. */
export function MarkdownEditor({ name, defaultValue, rows = 18, preview }: { name: string; defaultValue: string; rows?: number; preview: (md: string) => Promise<string> }) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [html, setHtml] = useState("");
  const [pending, start] = useTransition();
  const ref = useRef<HTMLTextAreaElement>(null);

  function wrap(before: string, after = "", placeholder = "Text") {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    setValue(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  }
  function line(prefix: string) {
    const el = ref.current;
    if (!el) return;
    const s = value.lastIndexOf("\n", el.selectionStart - 1) + 1;
    setValue(value.slice(0, s) + prefix + value.slice(s));
    requestAnimationFrame(() => el.focus());
  }

  function apply(t: (typeof MD_TOOLS)[number]) {
    if (t.kind === "line") line(t.a);
    else wrap(t.a, t.b, t.p);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-2 py-1.5">
        <div className="flex flex-wrap gap-0.5">
          {MD_TOOLS.map((t) => (
            <button key={t.label} type="button" title={t.label} aria-label={t.label} onClick={() => apply(t)} disabled={tab === "preview"} className="grid size-9 place-items-center rounded-lg text-white/65 hover:bg-white/10 hover:text-white disabled:opacity-30">
              <t.icon className="size-4" />
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-xl bg-white/[0.05] p-1 text-xs font-semibold">
          {(["edit", "preview"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTab(t);
                if (t === "preview") start(async () => setHtml(await preview(value)));
              }}
              className={cn("min-h-8 rounded-lg px-3", tab === t ? "bg-white/15 text-white" : "text-white/55 hover:text-white")}
            >
              {t === "edit" ? "Bearbeiten" : "Vorschau"}
            </button>
          ))}
        </div>
      </div>
      <textarea ref={ref} name={name} value={value} onChange={(e) => setValue(e.target.value)} rows={rows} hidden={tab === "preview"} className="block w-full resize-y bg-transparent p-4 font-mono text-sm leading-relaxed text-white outline-none" />
      {tab === "preview" && (
        <div className="max-h-[70vh] min-h-64 overflow-auto bg-[#060607] p-6">
          {pending ? <Loader2 className="size-5 animate-spin text-white/50" /> : <div className="prose-w" dangerouslySetInnerHTML={{ __html: html }} />}
        </div>
      )}
      <p className="border-t border-white/10 px-4 py-2 text-xs text-white/40">Markdown: „## “ Zwischenüberschrift, „- “ Liste, **fett**, [Link](https://…). {value.split(/\s+/).filter(Boolean).length} Wörter</p>
    </div>
  );
}

/** Wiederholbare Zeilen (z. B. Leistungsumfang, FAQ) als JSON in einem versteckten Feld. */
export function RepeaterField({ name, defaultValue, fields, addLabel }: { name: string; defaultValue: Record<string, string>[]; fields: { key: string; label: string; long?: boolean }[]; addLabel: string }) {
  const [rows, setRows] = useState(defaultValue.length ? defaultValue : []);
  const update = (i: number, k: string, v: string) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [k]: v } : row)));
  const move = (i: number, d: number) =>
    setRows((r) => {
      const x = [...r];
      const j = i + d;
      if (j < 0 || j >= x.length) return r;
      [x[i], x[j]] = [x[j], x[i]];
      return x;
    });
  return (
    <div className="space-y-3">
      <input type="hidden" name={name} value={JSON.stringify(rows.filter((r) => Object.values(r).some((v) => v.trim())))} />
      {rows.map((row, i) => (
        <div key={i} className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-[1fr_auto]">
          <div className="grid gap-3">
            {fields.map((f) =>
              f.long ? (
                <textarea key={f.key} value={row[f.key] ?? ""} onChange={(e) => update(i, f.key, e.target.value)} placeholder={f.label} rows={2} className={inputCls} aria-label={f.label} />
              ) : (
                <input key={f.key} value={row[f.key] ?? ""} onChange={(e) => update(i, f.key, e.target.value)} placeholder={f.label} className={inputCls} aria-label={f.label} />
              ),
            )}
          </div>
          <div className="flex gap-1 sm:flex-col">
            <button type="button" onClick={() => move(i, -1)} aria-label="Nach oben" className="grid size-9 place-items-center rounded-lg border border-white/10 text-white/60 hover:bg-white/10">
              ↑
            </button>
            <button type="button" onClick={() => move(i, 1)} aria-label="Nach unten" className="grid size-9 place-items-center rounded-lg border border-white/10 text-white/60 hover:bg-white/10">
              ↓
            </button>
            <button type="button" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} aria-label="Entfernen" className="grid size-9 place-items-center rounded-lg border border-red-400/25 text-red-200 hover:bg-red-500/15">
              ✕
            </button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => setRows((r) => [...r, Object.fromEntries(fields.map((f) => [f.key, ""]))])} className="min-h-10 rounded-xl border border-dashed border-white/20 px-4 text-sm text-white/60 hover:border-white/40 hover:text-white">
        + {addLabel}
      </button>
    </div>
  );
}

/** Slug-Feld, das sich aus dem Titel ableitet, solange es nicht manuell geändert wurde. */
export function TitleSlugFields({ defaultTitle, defaultSlug, prefix }: { defaultTitle: string; defaultSlug: string; prefix: string }) {
  const [title, setTitle] = useState(defaultTitle);
  const [slug, setSlug] = useState(defaultSlug);
  const [touched, setTouched] = useState(Boolean(defaultSlug));
  const toSlug = (s: string) =>
    s
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);
  return (
    <div className="grid gap-5">
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold tracking-wider text-white/55 uppercase">Titel (H1)</span>
        <input
          name="title"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!touched) setSlug(toSlug(e.target.value));
          }}
          className={cn(inputCls, "text-base")}
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold tracking-wider text-white/55 uppercase">URL-Slug</span>
        <span className="flex items-center gap-2">
          <span className="shrink-0 text-sm text-white/40">{prefix}</span>
          <input
            name="slug"
            required
            value={slug}
            onChange={(e) => {
              setTouched(true);
              setSlug(toSlug(e.target.value));
            }}
            className={inputCls}
          />
        </span>
      </label>
    </div>
  );
}
