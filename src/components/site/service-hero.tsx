import Link from "next/link";
import type { CSSProperties } from "react";
import { HeroTitle } from "@/components/home/hero-title";
import { Btn, Container, Eyebrow } from "@/components/ui/primitives";
import { VehicleSim } from "./vehicle-sim";
import { WhatsAppIcon } from "./whatsapp";

/*
 * Leistungs-Hero: oben ein Fahrzeug-Render (Linienzeichnung → Lichtkante rendert den Lack →
 * Messpunkte je Leistung), darunter Titel + technisches „Datenblatt“ mit rollenden Ziffern
 * (Datenblatt-Idee adaptiert von 21st.dev „Facts Hero“). Reines CSS / Serverkomponente.
 */

type Fact = { label: string; value: string; roll?: boolean };

function Rolling({ text, delay }: { text: string; delay: number }) {
  return (
    <span className="sx-roll" role="img" aria-label={text}>
      {Array.from(text).map((c, i) =>
        /\d/.test(c) ? (
          <span key={i} aria-hidden className="sx-reel">
            <span className="sx-reel-in" style={{ "--n": Number(c), "--rd": `${delay + i * 70}ms` } as CSSProperties}>
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden>
            {c === " " ? " " : c}
          </span>
        ),
      )}
    </span>
  );
}

export function ServiceHero({
  index,
  total,
  title,
  shortTitle,
  intro,
  slug,
  crumbs,
  facts,
  primary,
  whatsapp,
}: {
  index: number;
  total: number;
  title: string;
  shortTitle: string;
  intro: string;
  slug: string;
  crumbs: { name: string; href: string }[];
  facts: Fact[];
  primary: { label: string; href: string; cta: string };
  whatsapp?: string | null;
}) {
  const nr = String(index + 1).padStart(2, "0");
  // Längstes Wort bestimmt die Titelgröße – lange deutsche Komposita dürfen nie überlaufen
  const longest = Math.max(...title.split(/\s+/).map((w) => w.length));

  return (
    <section className="sx relative">
      {/* ── Fahrzeug-Render ── */}
      <div className="sx-stage relative overflow-hidden">
        <Container className="relative pt-[calc(var(--header-h)+1.25rem)]">
          <nav aria-label="Brotkrumen" className="fade-in flex items-center justify-between gap-4 text-[11px] tracking-[0.18em] text-white/55 uppercase">
            <ol className="hidden flex-wrap items-center gap-2 sm:flex">
              <li>
                <Link href="/" className="hover:text-paper">
                  Start
                </Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-2">
                  <span aria-hidden>/</span>
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page" className="text-white/85">
                      {c.name}
                    </span>
                  ) : (
                    <Link href={c.href} className="hover:text-paper">
                      {c.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
            <span className="sx-count">
              Leistung <b>{nr}</b> <span className="opacity-50">/ {String(total).padStart(2, "0")}</span>
            </span>
          </nav>
          <div className="sx-par mx-auto mt-4 max-w-[84rem] lg:-mt-4">
            <VehicleSim slug={slug} caption={`Abb. ${nr} — ${shortTitle}`} />
          </div>
        </Container>
      </div>

      {/* ── Titel + Datenblatt ── */}
      <Container className="relative pt-10 pb-4 sm:pt-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="@container min-w-0 lg:col-span-8">
            <Eyebrow index={nr}>Leistung</Eyebrow>
            <HeroTitle
              lines={[title]}
              delay={600}
              className="sx-title mt-7 font-wide display-lg font-semibold text-balance uppercase"
              style={{ "--L": longest } as CSSProperties}
            />
          </div>
          <div className="fade-up lg:col-span-4 lg:pb-2" style={{ "--d": "1500ms" } as CSSProperties}>
            <p className="max-w-md text-lg leading-relaxed text-white/70">{intro}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Btn href={primary.href} data-cta={primary.cta}>
                {primary.label}
              </Btn>
              {whatsapp && (
                <Btn href={whatsapp} external variant="ghost" icon={<WhatsAppIcon className="size-5" />} data-cta={`${primary.cta}-whatsapp`}>
                  WhatsApp
                </Btn>
              )}
            </div>
          </div>
        </div>

        {/* Datenblatt */}
        <dl className="sx-sheet mt-14 grid grid-cols-2 sm:mt-16 lg:grid-cols-4">
          {facts.map((f, i) => (
            <div key={f.label} className="sx-cell" style={{ "--i": i } as CSSProperties}>
              <dt className="text-[12px] font-medium tracking-[0.04em] text-white/50">{f.label}</dt>
              <dd className="sx-val relative mt-2 font-semiwide text-[17px] leading-snug font-semibold text-paper sm:text-xl">
                {/* Render: Kontur → Lichtkante wischt die Füllung ein */}
                <span aria-hidden className="sx-val-wire">{f.value}</span>
                <span className="sx-val-fill">{f.roll ? <Rolling text={f.value} delay={2000 + i * 140} /> : f.value}</span>
                <i aria-hidden className="sx-scan" />
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
