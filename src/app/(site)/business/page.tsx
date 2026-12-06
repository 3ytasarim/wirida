import { Btn, Container, Eyebrow, JsonLd, SectionTitle } from "@/components/ui/primitives";
import { CtaBand, FaqSection, PageHero } from "@/components/site/blocks";
import { VehicleSim } from "@/components/site/vehicle-sim";
import { getFaqs, getPageSeo } from "@/lib/data";
import { getSettings, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbLd } from "@/lib/json-ld";
import { BUSINESS_SEGMENTS } from "@/content/site";
import { SegmentPanel } from "@/components/business/segment-panel";
import { TopologyMesh } from "@/components/ui/topology-mesh";

export const revalidate = 3600;

export async function generateMetadata() {
  const seo = await getPageSeo("/business");
  return buildMetadata({ path: "/business", ...seo, image: seo.ogImage || undefined });
}

export default async function BusinessPage() {
  const [s, faqs] = await Promise.all([getSettings(), getFaqs("business")]);
  return (
    <>
      <PageHero eyebrow="Business" title="Partner für Unternehmen." text="Ein eigener Bereich für Geschäftskunden und Kooperationspartner: verlässliche Abläufe, feste Ansprechpartner und alle Leistungen aus einer Hand." crumbs={[{ name: "Business", href: "/business" }]} aside={<VehicleSim slug="business" caption="Flotten- und Firmenfahrzeuge" bare />} />

      <section className="py-20 sm:py-28">
        <Container>
          <SectionTitle eyebrow="Für wen" title="Lösungen für Ihre Branche." text="Ob einzelner Schadenfall oder ganze Flotte – wir passen Abläufe, Kommunikation und Konditionen an Ihr Unternehmen an." />
          <SegmentPanel segments={BUSINESS_SEGMENTS} />
        </Container>
      </section>

      <section className="brushed py-24 sm:py-32">
        <Container className="grid gap-14 lg:grid-cols-2">
          <div>
            <Eyebrow tone="ink">Ihr Vorteil</Eyebrow>
            <h2 className="reveal mt-6 font-wide display-md font-semibold uppercase">Weniger Standzeit. Mehr Planbarkeit.</h2>
          </div>
          <ul className="grid gap-6">
            {[
              ["Ein Ansprechpartner", "Feste Kontaktperson für alle Vorgänge – keine Warteschleifen."],
              ["Transparente Dokumentation", "Fotos, Kalkulation und Status für jeden Schadenfall nachvollziehbar."],
              ["Alles aus einer Hand", "Karosserie, Mechanik, Smart Repair, Felgen, Aufbereitung und Mobilität."],
              ["Hol- und Bringservice", "Wir holen Fahrzeuge ab und liefern sie repariert zurück."],
            ].map(([t, d], i) => (
              <li key={t} className="reveal border-t border-ink/15 pt-6" style={{ ["--d" as string]: `${i * 70}ms` }}>
                <h3 className="font-semiwide text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-ink/70">{d}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="relative overflow-hidden py-28 sm:py-40">
        <TopologyMesh className="left-auto w-full opacity-80 lg:w-2/3" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
        <Container className="relative flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <Eyebrow>Kooperation</Eyebrow>
            <h2 className="reveal mt-5 font-wide display-md font-semibold uppercase">Lassen Sie uns über Ihr Servicekonzept sprechen.</h2>
          </div>
          <Btn href="/schaden-melden?anliegen=business" data-cta="business-anfrage">
            Business-Anfrage
          </Btn>
        </Container>
      </section>

      <FaqSection items={faqs.map((f) => ({ q: f.question, a: f.answer }))} />
      <CtaBand whatsapp={whatsappLink(s)} />
      <JsonLd data={breadcrumbLd([{ name: "Business", path: "/business" }])} />
    </>
  );
}
