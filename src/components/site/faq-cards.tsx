"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronDown, HelpCircle } from "lucide-react";
import { cn } from "@/lib/cn";

/* Adaptiert von 21st.dev „FAQ Section“ (moumensoliman): zentrierter Kopf mit Symbol,
   je Frage eine Karte, Chevron dreht beim Öffnen, Antwort klappt weich auf, erste
   Frage offen. WIRIDA: Theme-Tokens (hell/dunkel), deutschsprachig, Abschluss mit
   Schadenmeldung, ohne Bewegung bei prefers-reduced-motion. */

const EASE = [0.16, 1, 0.3, 1] as const;

type Item = { q: string; a: string };

export function FaqCards({ items, topic }: { items: Item[]; topic?: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();
  const reduce = useReducedMotion() ?? false;
  const fade = (delay = 0) =>
    reduce ? {} : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.6, delay, ease: EASE } };

  return (
    <section className="py-20 sm:py-28" aria-labelledby={`${baseId}-h`}>
      <div className="mx-auto max-w-4xl">
        <motion.div {...fade()} className="mb-12 text-center sm:mb-14">
          <motion.div
            initial={reduce ? false : { scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 18 }}
            className="mb-5 inline-flex rounded-full border border-[rgb(var(--fg)/0.12)] bg-[rgb(var(--fg)/0.05)] p-3"
            aria-hidden
          >
            <HelpCircle className="size-7 text-[rgb(var(--fg)/0.6)]" />
          </motion.div>
          <h2 id={`${baseId}-h`} className="font-wide display-md font-semibold text-balance uppercase hyphens-none">
            Häufige Fragen
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-[rgb(var(--fg)/0.65)]">
            {topic
              ? `Was Kundinnen und Kunden zu ${topic} am häufigsten wissen wollen – kurz und ehrlich beantwortet.`
              : "Ablauf, Versicherung, Dauer, Kosten: die Fragen, die wir am Tresen am häufigsten hören – kurz und ehrlich beantwortet."}
          </p>
        </motion.div>

        <ul className="space-y-3 sm:space-y-4">
          {items.map((faq, index) => {
            const open = openIndex === index;
            const qId = `${baseId}-q-${index}`;
            const aId = `${baseId}-a-${index}`;
            return (
              <motion.li key={faq.q} {...fade(Math.min(index, 6) * 0.07)}>
                <div
                  className={cn(
                    "overflow-hidden rounded-[6px] border transition-colors duration-300",
                    open ? "border-[rgb(var(--fg)/0.22)] bg-[rgb(var(--fg)/0.06)]" : "border-[rgb(var(--fg)/0.1)] bg-[rgb(var(--fg)/0.025)] hover:border-[rgb(var(--fg)/0.2)]",
                  )}
                >
                  <h3>
                    <motion.button
                      type="button"
                      id={qId}
                      aria-expanded={open}
                      aria-controls={aId}
                      onClick={() => setOpenIndex(open ? null : index)}
                      whileHover={reduce ? undefined : { x: 4 }}
                      transition={{ duration: 0.25, ease: EASE }}
                      className="flex min-h-16 w-full items-center justify-between gap-5 px-5 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--fg)/0.6)] focus-visible:ring-inset sm:px-7 sm:py-6"
                    >
                      <span className="text-base font-semibold text-[var(--fg-hi)] sm:text-lg">{faq.q}</span>
                      <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3, ease: EASE }} aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full border border-[rgb(var(--fg)/0.14)]">
                        <ChevronDown className="size-4 text-[rgb(var(--fg)/0.7)]" />
                      </motion.span>
                    </motion.button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        key="a"
                        id={aId}
                        role="region"
                        aria-labelledby={qId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                      >
                        <p className="max-w-3xl px-5 pb-6 leading-relaxed text-[rgb(var(--fg)/0.7)] sm:px-7">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.li>
            );
          })}
        </ul>

        <motion.div {...fade(0.1)} className="mt-12 flex flex-col items-center gap-5 text-center sm:mt-14">
          <p className="text-[rgb(var(--fg)/0.65)]">Ihre Frage ist nicht dabei? Fotos schicken – wir antworten persönlich.</p>
          <Link
            href="/schaden-melden"
            data-cta="faq-schaden-melden"
            className="group inline-flex min-h-12 items-center gap-3 rounded-full border border-[rgb(var(--fg)/0.25)] px-6 text-[12px] font-semibold tracking-[0.16em] text-[var(--fg-hi)] uppercase transition-colors hover:bg-[rgb(var(--fg)/0.06)]"
          >
            Frage stellen <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
