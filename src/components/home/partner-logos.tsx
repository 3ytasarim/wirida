import type { CSSProperties } from "react";
import { Container } from "@/components/ui/primitives";
import { PARTNERS, type Partner } from "@/content/partners";

const MIN_TILES = 10; // Reihe breiter als der größte Bildschirm, damit das Band nie abreißt

/** „Unsere Partner“: Logos in einheitlicher Höhe und einfarbig, laufen durchgehend durch; Pause unter dem Zeiger. */
export function PartnerLogos({ partners = PARTNERS }: { partners?: Partner[] }) {
  if (!partners.length) return null;
  const row = Array.from({ length: Math.ceil(MIN_TILES / partners.length) }, () => partners).flat();
  return (
    <section className="py-20 sm:py-28" aria-labelledby="partner-title">
      <Container>
        <h2 id="partner-title" className="reveal text-center font-wide display-md font-semibold uppercase">
          Unsere Partner
        </h2>
        <ul className="sr-only">
          {partners.map((p) => (
            <li key={p.name}>{p.url ? <a href={p.url}>{p.name}</a> : p.name}</li>
          ))}
        </ul>
      </Container>
      <div aria-hidden className="pl-band mt-12 flex overflow-hidden sm:mt-16" style={{ "--pl-dur": `${row.length * 4}s` } as CSSProperties}>
        {[0, 1].map((k) => (
          <div key={k} className="pl-track flex shrink-0 items-center">
            {row.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- SVG-Logos, einheitlich über CSS skaliert
              <img key={i} src={p.logo} alt="" loading="lazy" className="pl-logo" />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
