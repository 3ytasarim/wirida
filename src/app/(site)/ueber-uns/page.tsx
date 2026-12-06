import { Container, Eyebrow, JsonLd } from "@/components/ui/primitives";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { SqueezeCarousel } from "@/components/ui/squeeze-carousel";
import { PerspectiveGallery } from "@/components/ui/perspective-gallery";
import { StatsBand } from "@/components/ui/stats-band";
import { getLocations, getPageSeo, getServices } from "@/lib/data";
import { getSettings, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbLd } from "@/lib/json-ld";

export const revalidate = 3600;

export async function generateMetadata() {
  const seo = await getPageSeo("/ueber-uns");
  return buildMetadata({ path: "/ueber-uns", ...seo, image: seo.ogImage || undefined });
}

const VALUES = [
  ["Qualität", "Reparaturen nach Herstellervorgaben und eine Endkontrolle, bevor ein Fahrzeug unser Haus verlässt."],
  ["Innovation", "Moderne Mess-, Diagnose- und CNC-Technik für präzise, reproduzierbare Ergebnisse."],
  ["Kompetenz", "Spezialisten für Karosserie, Lack, Mechanik, Smart Repair, Felgen und Aufbereitung."],
  ["Erfahrung", "Über 30 Jahre im Automobilbereich – und das Wissen, worauf es wirklich ankommt."],
  ["Vertrauen", "Transparente Einschätzungen, klare Absprachen und eine unkomplizierte Abwicklung."],
];

export default async function AboutPage() {
  const [s, services, locations] = await Promise.all([getSettings(), getServices(), getLocations()]);
  return (
    <>
      <PageHero eyebrow="Über WIRIDA" title={`Über ${s.years} Jahre Erfahrung.`} text="WIRIDA ist ein modernes Fahrzeug- und Schadenzentrum, das jahrzehntelange Erfahrung im Automobilbereich mit moderner Technologie, handwerklicher Präzision und innovativen Servicekonzepten verbindet." image={s.aboutImage} crumbs={[{ name: "Über WIRIDA", href: "/ueber-uns" }]} />

      <section className="py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Eyebrow>Unser Anspruch</Eyebrow>
            <h2 className="reveal mt-5 font-wide display-md font-semibold uppercase">
              Höchste Qualität. <span className="text-chrome">Unkomplizierte Abwicklung.</span>
            </h2>
          </div>
          <div className="space-y-6 text-lg leading-relaxed text-white/70 lg:col-span-6">
            <p className="reveal">
              Unser Anspruch ist es, höchste Qualität, zuverlässigen Service und eine unkomplizierte Schadenabwicklung miteinander zu vereinen. Dafür bündeln wir sieben Geschäftsbereiche unter einem
              Dach – von der Unfallinstandsetzung bis zur Ersatzmobilität.
            </p>
            <p className="reveal">
              Wir sind für alle Fahrzeughalter da: unabhängig von Marke, Klasse und Fahrzeugwert. Privatkunden profitieren von einem Ansprechpartner für alles, Geschäftskunden von planbaren Abläufen und
              transparenter Dokumentation.
            </p>
          </div>
        </Container>
      </section>

      <section className="pb-20 sm:pb-28" aria-label="WIRIDA in Zahlen">
        <Container>
          <StatsBand
            stats={[
              { value: Number.parseInt(s.years, 10) || 30, suffix: "+", label: "Jahre Erfahrung", detail: "im Automobilbereich – Wissen, das in jede Reparatur einfließt." },
              { value: services.length, label: "Geschäftsbereiche", detail: "von Karosserie & Lack bis Mobilität – alles unter einem Dach." },
              { value: locations.length || 2, label: "Standorte", detail: "in Tamm und Heilbronn, für den Raum Stuttgart, Ludwigsburg und Heilbronn." },
              { value: 1, label: "Ansprechpartner", detail: "für Ihren gesamten Schaden – inklusive Versicherung und Ersatzmobilität." },
            ]}
          />
        </Container>
      </section>

      <section className="border-t border-white/[0.08] py-24 sm:py-32" aria-labelledby="einblicke-title">
        <Container>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Eyebrow>Einblicke</Eyebrow>
              <h2 id="einblicke-title" className="reveal mt-5 font-wide display-md font-semibold uppercase">
                Sieben Bereiche. <span className="block text-chrome">Ein Haus.</span>
              </h2>
            </div>
            <p className="reveal text-white/60 lg:col-span-5">Klicken Sie sich durch die Werkstattbereiche – jeder mit eigenen Spezialisten und eigener Technik.</p>
          </div>
          <div className="reveal mt-12">
            <SqueezeCarousel
              label="Werkstattbereiche"
              slides={services.map((x) => ({ id: x.slug, title: x.title, description: x.tagline, image: x.image, imageAlt: x.imageAlt || x.title, overlay: x.shortTitle, action: "Zur Leistung", href: `/leistungen/${x.slug}` }))}
            />
          </div>
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container>
          <Eyebrow>Werte</Eyebrow>
          <h2 className="reveal mt-5 font-wide display-md font-semibold uppercase">Wofür wir stehen.</h2>
          <PerspectiveGallery label="Unsere Werte" items={VALUES.map(([title, text]) => ({ title, text }))} className="mt-14" />
        </Container>
      </section>

      <CtaBand whatsapp={whatsappLink(s)} />
      <JsonLd data={breadcrumbLd([{ name: "Über WIRIDA", path: "/ueber-uns" }])} />
    </>
  );
}
