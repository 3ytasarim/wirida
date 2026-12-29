import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/primitives";
import { Media } from "@/components/ui/media";
import { CarDropMenu, type CarItem } from "@/components/ui/car-drop-menu";
import { CtaBand, PageHero, ProcessSteps } from "@/components/site/blocks";
import { JsonLd, SectionTitle } from "@/components/ui/primitives";
import { getPageSeo, getServices } from "@/lib/data";
import { getSettings, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbLd } from "@/lib/json-ld";

export const revalidate = 3600;

const VEHICLES: CarItem[] = [
  { id: "gelaende", name: "Geländewagen", subtitle: "Karosserie · Fahrwerk", description: "ein Geländewagen mit langem Federweg", body: "boxy" },
  { id: "suv", name: "SUV & Familie", subtitle: "Unfall · Lack · Smart Repair", description: "ein SUV mit komfortabler Abstimmung", body: "suv" },
  { id: "sport", name: "Sportwagen", subtitle: "Lack · Felgen · Aufbereitung", description: "ein flaches Coupé mit straffem Fahrwerk", body: "sports" },
  { id: "pickup", name: "Pick-up & Flotte", subtitle: "Gewerbe · Schadenmanagement", description: "ein Pick-up mit leichtem Heck", body: "pickup" },
];

export async function generateMetadata() {
  const seo = await getPageSeo("/leistungen");
  return buildMetadata({ path: "/leistungen", ...seo, image: seo.ogImage || undefined });
}

export default async function LeistungenPage() {
  const [services, s] = await Promise.all([getServices(), getSettings()]);
  // Erste Karte über volle Breite, bei gerader Anzahl auch die letzte – so bleibt keine Lücke im Raster
  const wide = (i: number) => i === 0 || (services.length % 2 === 0 && i === services.length - 1);
  return (
    <>
      <PageHero eyebrow="Leistungen" title="Alles aus einer Hand." text="Acht Leistungsbereiche rund um Ihr Fahrzeug – von der Unfallreparatur über CNC-Felgenaufbereitung und Fahrzeugfolierung bis zur Ersatzmobilität." crumbs={[{ name: "Leistungen", href: "/leistungen" }]} />

      <section className="py-20 sm:py-28">
        <Container>
          <div className="grid gap-5 md:grid-cols-2">
            {services.map((x, i) => (
              <article key={x.slug} data-theme="dark" className={`@container group reveal relative overflow-hidden bg-ink-3 ${wide(i) ? "md:col-span-2" : ""}`} style={{ ["--d" as string]: `${(i % 2) * 80}ms` }}>
                <div className={`relative ${wide(i) ? "aspect-[16/9] md:aspect-[21/9]" : "aspect-[4/3]"}`}>
                  <Media src={x.image} alt={x.imageAlt || x.title} sizes={wide(i) ? "100vw" : "(min-width:768px) 50vw, 100vw"} label={x.image ? undefined : x.shortTitle} className="transition-transform duration-1000 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10">
                  <span className="text-xs font-semibold tracking-[0.3em] text-silver">{String(i + 1).padStart(2, "0")}</span>
                  <h2 className={`mt-3 font-wide font-semibold uppercase ${wide(i) ? "text-[clamp(0.75rem,4.6cqi,2.25rem)]" : "text-[clamp(0.75rem,4.6cqi,2rem)]"}`}>
                    <Link href={`/leistungen/${x.slug}`} className="after:absolute after:inset-0">
                      {x.title}
                    </Link>
                  </h2>
                  <p className="mt-3 max-w-xl text-white/65">{x.tagline}</p>
                  <ul className="mt-5 hidden flex-wrap gap-2 sm:flex">
                    {x.items.slice(0, 4).map((it) => (
                      <li key={it.title} className="border border-white/15 px-3 py-1 text-xs text-white/70">
                        {it.title}
                      </li>
                    ))}
                  </ul>
                </div>
                <ArrowUpRight className="absolute top-7 right-7 size-7 text-white/60 transition-all duration-500 group-hover:rotate-45 group-hover:text-paper" aria-hidden />
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-white/[0.08] py-24 sm:py-32" aria-labelledby="fahrzeuge-title">
        <Container>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="reveal text-xs font-semibold tracking-[0.3em] text-silver uppercase">Fahrzeugklassen</p>
              <h2 id="fahrzeuge-title" className="reveal mt-5 font-wide display-md font-semibold uppercase">
                Jedes Fahrzeug. Jede Klasse.
              </h2>
            </div>
            <p className="reveal text-white/65 lg:col-span-5">
              Vom Geländewagen bis zum Sportwagen, vom Familien-SUV bis zum Pick-up der Flotte: Karosserie, Lack, Fahrwerk und Felgen – wir richten, was auf vier Rädern zu uns kommt.
            </p>
          </div>
          <div className="reveal mt-12">
            <CarDropMenu items={VEHICLES} />
          </div>
        </Container>
      </section>

      <section className="border-t border-white/[0.08] py-24 sm:py-32">
        <Container>
          <SectionTitle title="Vom Schaden zur Übergabe." />
          <div className="mt-14">
            <ProcessSteps />
          </div>
        </Container>
      </section>

      <CtaBand whatsapp={whatsappLink(s)} />
      <JsonLd data={breadcrumbLd([{ name: "Leistungen", path: "/leistungen" }])} />
    </>
  );
}
