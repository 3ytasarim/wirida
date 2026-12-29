import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Btn, Container, Eyebrow, JsonLd } from "@/components/ui/primitives";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { getLocations, getServices } from "@/lib/data";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbLd, localBusinessLd } from "@/lib/json-ld";
import { routeUrl } from "@/lib/location";
import { MapVisual } from "@/components/home/map-visual";
import { coordsOf, mapSlug } from "@/components/home/location-card";

export const revalidate = 3600;

/** SEO-Texte je Standort (Textvorgabe WIRIDA). */
const LOCATION_SEO: Record<string, { title: string; description: string }> = {
  tamm: {
    title: "WIRIDA Tamm – Fahrzeugservice bei Ludwigsburg",
    description: "Informationen zu Leistungen, Öffnungszeiten und Anfahrt von WIRIDA in Tamm, Bahnhofstraße 30. Ihr Ansprechpartner in der Region Ludwigsburg und Stuttgart.",
  },
  heilbronn: {
    title: "WIRIDA Heilbronn – Fahrzeugservice in der Region",
    description: "Informationen zu Leistungen, Öffnungszeiten und Anfahrt von WIRIDA Heilbronn, Lämlinstraße 12, für Kunden aus der Region Heilbronn und Neckarsulm.",
  },
  beilstein: {
    title: "WIRIDA Beilstein – Fahrzeugservice in der Region",
    description: "Informationen zu Leistungen und Anfahrt von WIRIDA in Beilstein, Talstr. 18. Ihr Ansprechpartner für Fahrzeugreparatur und Werterhaltung.",
  },
};

export async function generateStaticParams() {
  return (await getLocations()).map((l) => ({ slug: l.slug }));
}

async function find(slug: string) {
  return (await getLocations()).find((l) => l.slug === slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const l = await find((await params).slug);
  if (!l) return {};
  const seo = LOCATION_SEO[l.slug];
  return buildMetadata({
    path: `/standorte/${l.slug}`,
    title: seo?.title ?? `WIRIDA ${l.city}`,
    description: seo?.description ?? `WIRIDA ${l.city}: ${l.intro}`.slice(0, 158),
    keywords: `Werkstatt ${l.city}, Unfallreparatur ${l.city}, Karosserie ${l.city}, Smart Repair ${l.city}, Felgenaufbereitung ${l.city}`,
  });
}

export default async function LocationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [l, s, services] = await Promise.all([find(slug), getSettings(), getServices()]);
  if (!l) notFound();
  const phone = l.phone || s.phone;
  const email = l.email || s.email;
  return (
    <>
      <PageHero eyebrow="Standort" title={`WIRIDA ${l.city}`} text={l.intro} visual={<div className="geo-card absolute inset-0"><MapVisual slug={mapSlug(l.slug)} lat={coordsOf(l)[0]} lng={coordsOf(l)[1]} sizes="100vw" priority className="mv-hero" /></div>} crumbs={[{ name: "Standorte", href: "/standorte" }, { name: l.city, href: `/standorte/${l.slug}` }]} />
      <section className="py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow>Kontakt</Eyebrow>
            <ul className="mt-8 grid gap-5 text-lg text-white/75">
              <li className="flex gap-4">
                <MapPin className="mt-1 size-5 shrink-0" aria-hidden />
                <address className="not-italic">
                  {l.name}
                  {l.street && <br />}
                  {l.street}
                  <br />
                  {[l.zip, l.city].filter(Boolean).join(" ")}
                </address>
              </li>
              {phone && (
                <li className="flex gap-4">
                  <Phone className="mt-1 size-5 shrink-0" aria-hidden />
                  <span>
                    <span className="block text-xs font-semibold tracking-[0.16em] text-white/45 uppercase">Telefon</span>
                    <a href={telLink(phone)} className="hover:text-paper">
                      {phone}
                    </a>
                  </span>
                </li>
              )}
              <li className="flex gap-4">
                <Mail className="mt-1 size-5 shrink-0" aria-hidden />
                <span>
                  <span className="block text-xs font-semibold tracking-[0.16em] text-white/45 uppercase">E-Mail</span>
                  <a href={`mailto:${email}`} className="hover:text-paper">
                    {email}
                  </a>
                </span>
              </li>
              {l.hours && (
                <li className="flex gap-4">
                  <Clock className="mt-1 size-5 shrink-0" aria-hidden />
                  <span>
                    <span className="block text-xs font-semibold tracking-[0.16em] text-white/45 uppercase">Öffnungszeiten</span>
                    <span className="whitespace-pre-line">{l.hours}</span>
                  </span>
                </li>
              )}
            </ul>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Btn href={`/schaden-melden?anliegen=termin&standort=${l.slug}`}>{`Termin in ${l.city} anfragen`}</Btn>
              <Btn href={routeUrl(l)} external variant="ghost">
                Route planen
              </Btn>
            </div>
          </div>
          <div className="lg:col-span-7">
            <Eyebrow>Leistungen in {l.city}</Eyebrow>
            <ul className="mt-8 border-t border-white/10">
              {services.map((sv) => (
                <li key={sv.slug}>
                  <Link href={`/leistungen/${sv.slug}`} className="group flex min-h-16 items-center justify-between gap-4 border-b border-white/10 py-5">
                    <span>
                      <span className="block font-semiwide text-lg font-semibold">{sv.title}</span>
                      <span className="block text-white/55">{sv.tagline}</span>
                    </span>
                    <ArrowUpRight className="size-5 shrink-0 text-white/50 transition group-hover:rotate-45 group-hover:text-paper" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
      <CtaBand whatsapp={whatsappLink(s)} />
      <JsonLd data={localBusinessLd(l, s, services)} />
      <JsonLd data={breadcrumbLd([{ name: "Standorte", path: "/standorte" }, { name: l.city, path: `/standorte/${l.slug}` }])} />
    </>
  );
}
