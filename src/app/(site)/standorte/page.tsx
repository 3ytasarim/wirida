import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Container, JsonLd } from "@/components/ui/primitives";
import { MapVisual } from "@/components/home/map-visual";
import { GeoTitle, coordsOf, mapSlug } from "@/components/home/location-card";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { getLocations, getPageSeo } from "@/lib/data";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbLd } from "@/lib/json-ld";
import { routeUrl } from "@/lib/location";

export const revalidate = 3600;

export async function generateMetadata() {
  const seo = await getPageSeo("/standorte");
  return buildMetadata({ path: "/standorte", ...seo, image: seo.ogImage || undefined });
}

export default async function StandortePage() {
  const [locations, s] = await Promise.all([getLocations(), getSettings()]);
  return (
    <>
      <PageHero eyebrow="Standorte" title="Dreimal in Ihrer Nähe." subtitle="Drei Standorte. Eine gemeinsame Kompetenz." text="WIRIDA in Tamm, Heilbronn und Beilstein – Ihr Ansprechpartner für Fahrzeugreparatur und Werterhaltung." crumbs={[{ name: "Standorte", href: "/standorte" }]} />
      <section className="py-20 sm:py-28">
        <Container className="grid gap-6 lg:grid-cols-3">
          {locations.map((l, i) => (
            <LocationCard key={l.slug} l={l} index={i} fallbackPhone={s.phone} fallbackEmail={s.email} />
          ))}
        </Container>
      </section>
      <CtaBand whatsapp={whatsappLink(s)} />
      <JsonLd data={breadcrumbLd([{ name: "Standorte", path: "/standorte" }])} />
    </>
  );
}

type Loc = Awaited<ReturnType<typeof getLocations>>[number];

function LocationCard({ l, index, fallbackPhone, fallbackEmail }: { l: Loc; index: number; fallbackPhone: string; fallbackEmail: string }) {
  const phone = l.phone || fallbackPhone;
  const email = l.email || fallbackEmail;
  const [lat, lng] = coordsOf(l);
  return (
    <article className="group relative overflow-hidden rounded-[22px] border border-white/10 bg-ink-2">
      <div className="geo-card @container relative isolate aspect-[4/3] overflow-hidden border-b border-white/10 sm:aspect-[16/10]" style={{ ["--d" as string]: `${index * 180}ms` }}>
        <MapVisual slug={mapSlug(l.slug)} lat={lat} lng={lng} />
        <span className="absolute bottom-7 left-7 font-wide text-[clamp(1.6rem,10.5cqi,4.75rem)] leading-[0.9] font-semibold uppercase sm:bottom-9 sm:left-9">
          <GeoTitle city={l.city} />
        </span>
      </div>
      <div className="grid gap-5 p-7 sm:p-9">
        <h2 className="font-semiwide text-xl font-semibold">
          <Link href={`/standorte/${l.slug}`}>{l.name}</Link>
        </h2>
        <ul className="grid gap-3 text-white/70">
          <li className="flex gap-3">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{[l.street, [l.zip, l.city].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</span>
          </li>
          {phone && (
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span className="sr-only">Telefon:</span>
              <a href={telLink(phone)} className="hover:text-paper">
                {phone}
              </a>
            </li>
          )}
          <li className="flex gap-3">
            <Mail className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span className="sr-only">E-Mail:</span>
            <a href={`mailto:${email}`} className="hover:text-paper">
              {email}
            </a>
          </li>
          {l.hours && (
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span className="sr-only">Öffnungszeiten:</span>
              <span className="whitespace-pre-line">{l.hours}</span>
            </li>
          )}
        </ul>
        <div className="flex flex-wrap gap-x-8 gap-y-3 pt-2 text-sm font-semibold tracking-[0.12em] uppercase">
          <Link href={`/standorte/${l.slug}`} className="inline-flex items-center gap-2 hover:text-silver">
            Details <ArrowUpRight className="size-4" aria-hidden />
          </Link>
          <a href={routeUrl(l)} target="_blank" rel="noopener" className="inline-flex items-center gap-2 hover:text-silver">
            Route planen <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
      </div>
    </article>
  );
}
