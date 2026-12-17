import { Btn, Container, JsonLd, SectionTitle } from "@/components/ui/primitives";
import { CtaBand, FaqSection, PageHero } from "@/components/site/blocks";
import { VehicleSim } from "@/components/site/vehicle-sim";
import { getFaqs, getPageSeo } from "@/lib/data";
import { getSettings, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbLd } from "@/lib/json-ld";
import { BUSINESS_SEGMENTS, BUSINESS_SERVICES } from "@/content/site";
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
      <PageHero eyebrow="Business" title="WIRIDA BUSINESS" subtitle="Ihr Partner. Ihre Kapazität. Ihr Wettbewerbsvorteil." text="Ihr Partner für effiziente Fahrzeugprozesse." crumbs={[{ name: "Geschäftskunden", href: "/business" }]} aside={<VehicleSim slug="business" caption="Flotten- und Firmenfahrzeuge" bare />} />

      <section className="py-20 sm:py-28">
        <Container>
          <SectionTitle title="Lösungen für Ihre Branche." text="Ob einzelner Schadenfall oder ganze Flotte – wir passen Abläufe, Kommunikation und Konditionen an Ihr Unternehmen an." />
          <SegmentPanel segments={BUSINESS_SEGMENTS} />
        </Container>
      </section>

      <section className="border-t border-white/[0.08] py-20 sm:py-28" aria-labelledby="b2b-leistungen">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="b2b-leistungen" className="reveal font-wide display-md font-semibold uppercase">
              Leistungen
            </h2>
            <p className="reveal mt-8 text-lg leading-relaxed text-white/70">
              Ob Einzelauftrag, regelmäßige Zusammenarbeit oder Outsourcing: Wir stimmen Leistungsumfang, Kapazitäten, Abholung und Dokumentation mit Ihnen ab. Je nach vereinbartem Modell setzen wir eigenes
              Personal, Material und Maschinen ein. Vor der Übergabe prüfen wir die ausgeführten Arbeiten.
            </p>
          </div>
          <ul className="grid content-start gap-px bg-white/[0.08] sm:grid-cols-2 lg:col-span-7">
            {BUSINESS_SERVICES.map((t, i) => (
              <li key={t} className="reveal flex min-h-16 items-center bg-ink px-6 py-5 font-semiwide font-semibold" style={{ ["--d" as string]: `${(i % 4) * 60}ms` }}>
                {t}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="brushed py-24 sm:py-32">
        <Container className="grid gap-14 lg:grid-cols-2">
          <div>
            <h2 className="reveal font-wide display-md font-semibold uppercase">Weniger Standzeit. Mehr Planbarkeit.</h2>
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
            <h2 className="reveal font-wide display-md font-semibold uppercase">Lassen Sie uns über Ihr Servicekonzept sprechen.</h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Btn href="/schaden-melden?anliegen=business" data-cta="business-anfrage">
              Jetzt Partner werden
            </Btn>
            <Btn href="/schaden-melden?anliegen=rueckruf&kunde=business" variant="ghost" data-cta="business-gespraech">
              Persönliches Gespräch vereinbaren
            </Btn>
          </div>
        </Container>
      </section>

      <FaqSection items={faqs.map((f) => ({ q: f.question, a: f.answer }))} />
      <CtaBand whatsapp={whatsappLink(s)} />
      <JsonLd data={breadcrumbLd([{ name: "Geschäftskunden", path: "/business" }])} />
    </>
  );
}
