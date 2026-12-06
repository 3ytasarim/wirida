"use client";

import { Fragment, useRef, type ReactNode } from "react";
import { Eyebrow } from "@/components/ui/primitives";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

/*
 * Adaptiert von 21st.dev „Scroll word reveal“ (motion.dev): jedes Wort leuchtet beim Scrollen
 * auf, eine Fortschrittsschiene läuft mit. WIRIDA: Wörter werden aus Unschärfe in Chrom
 * „gegossen“, Schlüsselwörter breit gesetzt; drei Versprechen rasten nacheinander ein,
 * deren Linie und Nummer am Scroll-Fortschritt hängen. Ohne JS / reduced-motion: alles sichtbar.
 */

const REST = 0.13;
const SPAN = 0.78;
const WIN = 0.2;

type Token = { w: string; key?: boolean };

function Word({ t, i, n, p, still }: { t: Token; i: number; n: number; p: MotionValue<number>; still: boolean }) {
  const start = n <= 1 ? 0 : (i / (n - 1)) * SPAN;
  const end = Math.min(1, start + WIN);
  const opacity = useTransform(p, [start, end], [REST, 1]);
  const blur = useTransform(p, [start, end], ["blur(6px)", "blur(0px)"]);
  return (
    <motion.span
      aria-hidden
      className={t.key ? "mf-w mf-key" : "mf-w"}
      style={still ? undefined : { opacity, filter: blur }}
    >
      {t.w}
    </motion.span>
  );
}

function PromiseRow({ i, p, still, title, text }: { i: number; p: MotionValue<number>; still: boolean; title: string; text: string }) {
  const a = i * 0.2;
  const line = useTransform(p, [a, a + 0.16], [0, 1]);
  const on = useTransform(p, [a, a + 0.1], [0.25, 1]);
  const y = useTransform(p, [a, a + 0.14], [18, 0]);
  return (
    <motion.li className="mf-pr" style={still ? undefined : { opacity: on, y }}>
      <span className="mf-pr-rule" aria-hidden>
        <motion.span style={still ? undefined : { scaleX: line }} />
      </span>
      <span className="mf-pr-num" aria-hidden>
        {String(i + 1).padStart(2, "0")}
      </span>
      <h3 className="mf-pr-t">{title}</h3>
      <p className="mf-pr-d">{text}</p>
    </motion.li>
  );
}

export function Manifesto({ years, aside }: { years: number | string; aside?: ReactNode }) {
  const head = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLOListElement>(null);
  const still = !!useReducedMotion();
  // Satz und Versprechen haben je eigenen Scroll-Bereich (sonst hinkt der Satz auf dem Handy hinterher)
  const { scrollYProgress } = useScroll({ target: head, offset: ["start 0.85", "end 0.45"] });
  const { scrollYProgress: footP } = useScroll({ target: foot, offset: ["start 0.92", "end 0.62"] });

  const sentence: Token[] = [
    { w: "Wir" },
    { w: "richten" },
    { w: "Ihr" },
    { w: "Auto" },
    { w: "so," },
    { w: "als" },
    { w: "wäre" },
    { w: "es" },
    { w: "unser" },
    { w: "eigenes.", key: true },
    { w: "Präzise", key: true },
    { w: "in" },
    { w: "der" },
    { w: "Arbeit," },
    { w: "ehrlich", key: true },
    { w: "im" },
    { w: "Preis," },
    { w: "ohne", key: true },
    { w: "Umwege", key: true },
    { w: "–" },
    { w: "vom" },
    { w: "ersten" },
    { w: "Foto" },
    { w: "bis" },
    { w: "zur" },
    { w: "Übergabe." },
  ];
  const plain = sentence.map((t) => t.w).join(" ");

  const promises = [
    { title: "Präzise", text: "Vermessung, Herstellervorgaben und CNC-Technik statt Augenmaß." },
    { title: "Ehrlich", text: "Klare Einschätzung und Kosten, bevor wir den ersten Handgriff tun." },
    { title: "Ohne Umwege", text: "Ein Ansprechpartner – auch für Versicherung und Gutachter." },
  ];

  return (
    <div className="mf relative">
      <div ref={head} className="mf-head">
        <span className="mf-rail" aria-hidden>
          <motion.span style={still ? undefined : { scaleY: scrollYProgress }} />
        </span>
        <Eyebrow index={`${years}+`}>Jahre im Automobilbereich</Eyebrow>
        <p className="mf-text" aria-label={plain}>
          {sentence.map((t, i) => (
            <Fragment key={i}>
              <Word t={t} i={i} n={sentence.length} p={scrollYProgress} still={still} />
              {i < sentence.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>
      </div>

      <div className="mf-foot">
        <ol ref={foot} className="mf-prs">
          {promises.map((pr, i) => (
            <PromiseRow key={pr.title} i={i} p={footP} still={still} {...pr} />
          ))}
        </ol>
        {aside && <div className="mf-aside">{aside}</div>}
      </div>
    </div>
  );
}
