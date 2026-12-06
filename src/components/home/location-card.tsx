import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Eyebrow } from "@/components/ui/primitives";
import { MapVisual } from "./map-visual";

/** Standorte mit Kartenbild unter /public/maps (einmalig aus OSM erzeugt). */
const MAP_SLUGS = new Set(["tamm", "heilbronn"]);

/** Ortsmittelpunkte (öffentliche Stadtkoordinaten) als Rückfall, solange im Admin keine Koordinaten gepflegt sind. */
export const CITY_COORDS: Record<string, [number, number]> = { tamm: [48.919, 9.115], heilbronn: [49.142, 9.219] };

export function coordsOf(l: { slug: string; lat: number | null; lng: number | null }): [number, number] {
  return l.lat != null && l.lng != null ? [l.lat, l.lng] : (CITY_COORDS[l.slug] ?? [0, 0]);
}

/** Kartenbild-Schlüssel: eigener Standort, sonst Tamm als neutraler Hintergrund. */
export const mapSlug = (slug: string) => (MAP_SLUGS.has(slug) ? slug : "tamm");

/** Stadtname, Buchstabe für Buchstabe aus der Unschärfe gerendert, danach Chrom-Wisch. */
export function GeoTitle({ city, className }: { city: string; className?: string }) {
  return (
    <span className={`geo-title relative block whitespace-nowrap ${className ?? ""}`}>
      <span className="sr-only">{city}</span>
      <span aria-hidden className="geo-title-wire block">
        {Array.from(city).map((c, i) => (
          <span key={i} className="geo-ch" style={{ "--i": i } as CSSProperties}>
            {c}
          </span>
        ))}
      </span>
      {/* Gleiche Zeichen-Boxen wie die Kontur (inline-block je Buchstabe) – sonst setzt die
          Füllung Kerning (z. B. „TA“) und Kontur und Chrom laufen auseinander. */}
      <span aria-hidden className="geo-title-fill text-chrome absolute inset-0 block">
        {Array.from(city).map((c, i) => (
          <span key={i} className="inline-block">
            {c}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Standort-Karte: echte Karte baut sich kachelweise auf, Marker fällt ein, Karte neigt sich zum Zeiger. */
export function LocationCard({ l, index }: { l: { slug: string; city: string; street: string; zip: string; intro: string; lat: number | null; lng: number | null }; index: number }) {
  const [lat, lng] = coordsOf(l);
  return (
    <Link
      href={`/standorte/${l.slug}`}
      className="geo-card group @container relative isolate block min-h-[28rem] overflow-hidden rounded-[22px] border border-white/10 bg-ink-2 hover:border-white/25 sm:min-h-[30rem]"
      style={{ "--d": `${index * 160}ms` } as CSSProperties}
    >
      <MapVisual slug={mapSlug(l.slug)} lat={lat} lng={lng} tilt />

      <div className="relative flex h-full min-h-[28rem] flex-col justify-between gap-12 p-7 sm:min-h-[30rem] sm:p-9">
        <Eyebrow index={String(index + 1).padStart(2, "0")}>Standort</Eyebrow>
        <div>
          <h3 className="font-wide text-[clamp(2rem,11.5cqi,4.75rem)] leading-[0.9] font-semibold uppercase">
            <GeoTitle city={l.city} />
          </h3>
          <p className="geo-sub mt-4 max-w-xs text-[15px] leading-relaxed text-white/65">
            {[l.street, [l.zip, l.city].filter(Boolean).join(" ")].filter((x) => x && x !== l.city).join(", ") || l.intro}
          </p>
          <span className="geo-cta mt-6 inline-flex items-center gap-3 text-[12px] font-semibold tracking-[0.18em] uppercase">
            <span className="relative">
              Standort ansehen
              <i className="absolute -bottom-1.5 left-0 block h-px w-full origin-left scale-x-0 bg-current transition-transform duration-500 group-hover:scale-x-100" />
            </span>
            <span className="grid size-9 place-items-center rounded-full border border-white/20 transition-colors duration-300 group-hover:border-paper group-hover:bg-paper group-hover:text-ink">
              <ArrowUpRight className="size-4" aria-hidden />
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
