"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";

/*
 * Adaptiert von 21st.dev „FAQ Accordion Section“ (kedhareswer / slit-type-faq):
 * Display-Titel, dessen Buchstaben durch einen harten Schlitz aufsteigen und beim Überfahren
 * ganz herausfahren; Live-Suche mit markierten Treffern; beim Öffnen flutet eine Stahlfläche
 * die Zeile von links und die Frage invertiert genau an der Kante; Tastatur ↑ ↓ Pos1 Ende,
 * Deep-Link je Frage (#faq-…) mit „Link kopieren“.
 * WIRIDA: monochrom (Chrom/Graphit statt Signalfarbe), randlose Flutung über die volle Breite,
 * Nummernspalte, deutschsprachig, Abschluss mit Schadenmeldung, no-js/reduced-motion sicher.
 */

type Item = { q: string; a: string };

function slugify(s: string) {
  return (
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
      .slice(0, 60) || "frage"
  );
}

const words = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean);
const matches = (text: string, q: string) => {
  const w = words(q);
  const t = text.toLowerCase();
  return w.every((x) => t.includes(x));
};

/** Text in markierte und normale Abschnitte zerlegen. */
function Marked({ text, query }: { text: string; query: string }) {
  const w = words(query);
  if (!w.length) return <>{text}</>;
  const t = text.toLowerCase();
  const hit = new Array<boolean>(text.length).fill(false);
  for (const x of w) {
    let at = t.indexOf(x);
    while (at > -1) {
      for (let k = at; k < at + x.length; k++) hit[k] = true;
      at = t.indexOf(x, at + 1);
    }
  }
  const runs: { s: string; h: boolean }[] = [];
  for (let k = 0; k < text.length; k++) {
    const last = runs[runs.length - 1];
    if (last && last.h === hit[k]) last.s += text[k];
    else runs.push({ s: text[k], h: hit[k] });
  }
  return (
    <>
      {runs.map((r, k) =>
        r.h ? (
          <mark key={k} className="fq-mark">
            {r.s}
          </mark>
        ) : (
          <Fragment key={k}>{r.s}</Fragment>
        ),
      )}
    </>
  );
}

/** Ausschnitt der Antwort um den ersten Treffer. */
function snippet(text: string, query: string, radius = 48) {
  const w = words(query);
  if (!w.length) return "";
  const t = text.toLowerCase();
  let at = -1;
  for (const x of w) {
    const i = t.indexOf(x);
    if (i > -1 && (at < 0 || i < at)) at = i;
  }
  if (at < 0) return "";
  let from = Math.max(0, at - radius);
  let to = Math.min(text.length, at + radius * 2);
  if (from > 0) from = text.indexOf(" ", from) + 1 || from;
  if (to < text.length) to = text.lastIndexOf(" ", to) > at ? text.lastIndexOf(" ", to) : to;
  return (from > 0 ? "… " : "") + text.slice(from, to).trim() + (to < text.length ? " …" : "");
}

const STOP = new Set(["wie", "lange", "dauert", "kann", "werden", "wird", "ich", "mein", "meine", "meinen", "einen", "eine", "nach", "beim", "bieten", "ihr", "sie", "auch", "dass", "wenn", "oder", "über", "welche", "muss"]);
function hint(items: Item[]) {
  for (const it of [...items.slice(1), ...items.slice(0, 1)])
    for (const w of it.q.replace(/[^\p{L}\s]/gu, "").split(/\s+/)) if (w.length > 5 && !STOP.has(w.toLowerCase())) return w;
  return "Versicherung";
}

function Headline({ lines, id }: { lines: string[]; id: string }) {
  let n = 0;
  return (
    <h2 id={id} className="fq-title" aria-label={lines.join(" ")}>
      {lines.map((line, li) => (
        <span key={li} className="fq-line" aria-hidden>
          {line.split(" ").map((word, wi, arr) => (
            <Fragment key={wi}>
              <span className="fq-word">
                {Array.from(word).map((ch, ci) => (
                  <span key={ci} className="fq-ch" style={{ "--i": n++ } as CSSProperties}>
                    {ch}
                  </span>
                ))}
              </span>
              {wi < arr.length - 1 ? " " : null}
            </Fragment>
          ))}
        </span>
      ))}
    </h2>
  );
}

function PlusCell() {
  return (
    <span className="fq-cell" aria-hidden>
      <svg className="fq-plus" viewBox="0 0 32 32" fill="none">
        <path d="M16 3v26M3 16h26" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </span>
  );
}

export function SlitFaq({ items, topic }: { items: Item[]; topic?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const root = useRef<HTMLElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const timers = useRef<Record<string, number>>({});

  const ids = useMemo(() => {
    const seen: Record<string, number> = {};
    return items.map((it) => {
      const base = "faq-" + slugify(it.q);
      seen[base] = (seen[base] || 0) + 1;
      return seen[base] > 1 ? `${base}-${seen[base]}` : base;
    });
  }, [items]);

  const [open, setOpen] = useState<string[]>([]);
  const [closing, setClosing] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [intro, setIntro] = useState<"pending" | "done">("pending");

  const reduced = useCallback(() => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  // Titel steigt einmal durch den Schlitz, sobald die Sektion ins Bild kommt.
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) {
      setIntro("done");
      return;
    }
    const io = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          requestAnimationFrame(() => setIntro("done"));
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    const safety = window.setTimeout(() => setIntro("done"), 3000);
    return () => {
      io.disconnect();
      window.clearTimeout(safety);
    };
  }, [reduced]);

  // #faq-… im Link öffnet die Frage und holt sie ins Bild.
  useEffect(() => {
    const fromHash = () => {
      const h = decodeURIComponent(location.hash.replace(/^#/, ""));
      const i = ids.indexOf(h);
      if (i < 0) return;
      setOpen([h]);
      window.setTimeout(() => btns.current[i]?.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" }), 80);
    };
    fromHash();
    addEventListener("hashchange", fromHash);
    return () => removeEventListener("hashchange", fromHash);
  }, [ids, reduced]);

  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach((h) => window.clearTimeout(h));
  }, []);

  // Schließende Frage wischt die Fläche nach rechts hinaus, bevor sie verschwindet.
  const toggle = (id: string) => {
    const next = open.includes(id) ? [] : [id];
    const gone = open.filter((x) => !next.includes(x));
    setClosing((c) => [...c.filter((x) => x !== id && !gone.includes(x)), ...(reduced() ? [] : gone)]);
    for (const g of gone) {
      window.clearTimeout(timers.current[g]);
      timers.current[g] = window.setTimeout(() => setClosing((c) => c.filter((x) => x !== g)), 320);
    }
    setOpen(next);
  };

  const copyLink = async (id: string) => {
    const url = `${location.origin}${location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* ohne Zwischenablage-Recht: Link steht trotzdem in der Adresszeile */
      history.replaceState(history.state, "", `#${id}`);
    }
    setCopied(id);
    window.clearTimeout(timers.current.__copy);
    timers.current.__copy = window.setTimeout(() => setCopied(null), 1800);
  };

  const visible = items.map((it, i) => ({ it, i, id: ids[i] })).filter(({ it }) => matches(`${it.q} ${it.a}`, query));
  const filtering = query.trim() !== "";

  const onKey = (e: KeyboardEvent, pos: number) => {
    const n = visible.length;
    const to = e.key === "ArrowDown" ? (pos + 1) % n : e.key === "ArrowUp" ? (pos - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    btns.current[visible[to].i]?.focus();
  };

  const titleId = `${uid}-h`;

  return (
    <section ref={root} className="fq" data-intro={intro} aria-labelledby={titleId}>
      <div className="fq-wrap">
        <Headline lines={["Häufige", "Fragen"]} id={titleId} />

        <div className="fq-meta">
          <p className="fq-intro">
            {topic
              ? `Was Kundinnen und Kunden zu ${topic} am häufigsten wissen wollen – kurz und ehrlich beantwortet.`
              : "Ablauf, Versicherung, Dauer, Kosten: die Fragen, die wir am Tresen am häufigsten hören – kurz und ehrlich beantwortet."}
          </p>
          <div className="fq-search" role="search">
            <label htmlFor={`${uid}-q`}>Antworten durchsuchen</label>
            <div className="fq-field">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden>
                <circle cx="8.5" cy="8.5" r="6" stroke="currentColor" strokeWidth="1.5" />
                <path d="m13 13 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                id={`${uid}-q`}
                type="search"
                autoComplete="off"
                spellCheck={false}
                value={query}
                placeholder={`z. B. „${hint(items)}“`}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && query) {
                    e.preventDefault();
                    setQuery("");
                  }
                  if (e.key === "ArrowDown" && visible.length) {
                    e.preventDefault();
                    btns.current[visible[0].i]?.focus();
                  }
                }}
              />
              {query && (
                <button type="button" className="fq-clear" onClick={() => setQuery("")}>
                  Leeren
                </button>
              )}
            </div>
            <p className="fq-count" aria-live="polite">
              {filtering ? `${visible.length} von ${items.length} Fragen` : ""}
            </p>
          </div>
        </div>

        {visible.length ? (
          <ul className="fq-list">
            {visible.map(({ it, i, id }, pos) => {
              const isOpen = open.includes(id);
              const state = isOpen ? "open" : closing.includes(id) ? "closing" : "closed";
              const excerpt = filtering && !isOpen ? snippet(it.a, query) : "";
              const row = (inv: boolean) => (
                <span className={inv ? "fq-row fq-row--inv" : "fq-row"} aria-hidden={inv || undefined}>
                  <span className="fq-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="fq-label">
                    <Marked text={it.q} query={query} />
                    {excerpt && (
                      <span className="fq-snippet">
                        <Marked text={excerpt} query={query} />
                      </span>
                    )}
                  </span>
                  <PlusCell />
                </span>
              );
              return (
                <li key={id} id={id} className="fq-item" data-state={state} style={{ "--r": pos } as CSSProperties}>
                  <span className="fq-fill" aria-hidden />
                  <h3 className="fq-h">
                    <button
                      ref={(el) => {
                        btns.current[i] = el;
                      }}
                      id={`${uid}-b-${i}`}
                      type="button"
                      className="fq-btn"
                      aria-expanded={isOpen}
                      aria-controls={`${uid}-p-${i}`}
                      onClick={() => toggle(id)}
                      onKeyDown={(e) => onKey(e, pos)}
                    >
                      {row(false)}
                      {row(true)}
                    </button>
                  </h3>
                  <div className="fq-panel" id={`${uid}-p-${i}`} role="region" aria-labelledby={`${uid}-b-${i}`}>
                    <div className="fq-panel-in">
                      <div className="fq-answer">
                        <p className="fq-text">
                          <Marked text={it.a} query={query} />
                        </p>
                        <div className="fq-tools">
                          <button type="button" className="fq-copy" onClick={() => copyLink(id)} tabIndex={isOpen ? 0 : -1}>
                            {copied === id ? "Link kopiert" : "Link kopieren"}
                          </button>
                          <Link href="/schaden-melden" className="fq-copy" tabIndex={isOpen ? 0 : -1}>
                            Schaden melden
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="fq-empty" role="status">
            <p>Keine Antwort passt zu „{query.trim()}“.</p>
            <button type="button" className="fq-copy" onClick={() => setQuery("")}>
              Alle Fragen zeigen
            </button>
          </div>
        )}

        <div className="fq-contact">
          <p>
            Ihre Frage ist nicht dabei?
            <span>Fotos schicken – wir antworten persönlich.</span>
          </p>
          <Link href="/schaden-melden" className="fq-cta" data-cta="faq-schaden-melden">
            <span>
              Frage stellen <ArrowUpRight className="size-4" aria-hidden />
            </span>
            <span aria-hidden>
              Frage stellen <ArrowUpRight className="size-4" aria-hidden />
            </span>
          </Link>
        </div>
        <span className="sr-only" aria-live="polite">
          {copied ? "Link kopiert" : ""}
        </span>
      </div>
    </section>
  );
}
