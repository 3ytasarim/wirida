import { Btn, Container, JsonLd, SectionTitle } from "@/components/ui/primitives";
import { CtaBand, FaqSection, PageHero, CtaMark } from "@/components/site/blocks";
import { VehicleSim } from "@/components/site/vehicle-sim";
import { getFaqs, getPageSeo } from "@/lib/data";
import { getSettings, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbLd } from "@/lib/json-ld";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BUSINESS_SEGMENTS, BUSINESS_SERVICE_CARDS } from "@/content/site";
import { STOCK_BUSINESS } from "@/content/stock";
import { NotchedCard } from "@/components/ui/notched-card";
import { ServiceAccordion } from "@/components/home/service-accordion";
import { PartnerComparison } from "@/components/business/partner-comparison";
import { BUSINESS_COMPARISON } from "@/content/packages";
import { BenefitSteps } from "@/components/business/benefit-steps";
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
          <ul aria-label="Branchen" className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-6">
            {BUSINESS_SEGMENTS.map((sg, i) => (
              // Fünf Branchen: drei oben, zwei darunter mittig
              <li key={sg.title} className={`reveal lg:col-span-2 ${i === 3 ? "lg:col-start-2" : ""}`} style={{ ["--d" as string]: `${(i % 3) * 110}ms` }}>
                <NotchedCard href="/schaden-melden?anliegen=business" title={sg.title} text={sg.text} image={STOCK_BUSINESS[i]?.src ?? STOCK_BUSINESS[0].src} alt={STOCK_BUSINESS[i]?.alt ?? sg.title} index={i} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="border-t border-white/[0.08] py-20 sm:py-28" aria-labelledby="b2b-leistungen">
        <Container>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <h2 id="b2b-leistungen" className="reveal font-wide display-md font-semibold uppercase lg:col-span-5">
              Leistungen
            </h2>
            <p className="reveal text-lg leading-relaxed text-white/70 lg:col-span-7">
              Ob Einzelauftrag, regelmäßige Zusammenarbeit oder Outsourcing: Wir stimmen Leistungsumfang, Kapazitäten, Abholung und Dokumentation mit Ihnen ab. Je nach vereinbartem Modell setzen wir eigenes
              Personal, Material und Maschinen ein. Vor der Übergabe prüfen wir die ausgeführten Arbeiten.
            </p>
          </div>
          <ServiceAccordion items={BUSINESS_SERVICE_CARDS} label="Leistungen für Geschäftskunden" />
          <ol className="mt-12 border-t border-white/10 lg:hidden">
            {BUSINESS_SERVICE_CARDS.map((x, i) => (
              <li key={x.slug} className="reveal" style={{ ["--d" as string]: `${Math.min(i, 4) * 40}ms` }}>
                <Link href={x.href} className="group relative grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-4 border-b border-white/10 py-6">
                  <span className="text-sm font-semibold tracking-[0.2em] text-mute transition-colors duration-500 group-hover:text-signal">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-semiwide text-lg font-semibold">{x.title}</span>
                  <ArrowUpRight className="size-5 text-white/50 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="brushed relative overflow-hidden py-24 sm:py-32" aria-labelledby="b2b-vorteile">
        <Container>
          <CtaMark className="reveal mx-auto mb-8 block h-auto w-[min(70%,16rem)] overflow-visible select-none sm:mb-10" />
          <h2 id="b2b-vorteile" className="reveal mx-auto max-w-6xl text-center font-wide display-md font-semibold uppercase">
            <span className="block">Weniger Standzeiten.</span> <span className="block">Mehr Planbarkeit.</span> <span className="block">Mehr Wirtschaftlichkeit.</span>
          </h2>
          <BenefitSteps
            items={[
              { title: "Ein zentraler Ansprechpartner", text: "Eine feste Kontaktperson für sämtliche Aufträge und gewerkeübergreifenden Abstimmungen.", icon: "headset" },
              { title: "Transparente Dokumentation", text: "Schadenfotos, Kalkulationen und Bearbeitungsstatus zentral und nachvollziehbar.", icon: "clipboard" },
              { title: "Alles aus einer Hand", text: "Zahlreiche spezialisierte Reparatur- und Serviceleistungen zentral gebündelt.", icon: "wrench" },
              { title: "Hol- und Bringservice", text: "Koordinierte Fahrzeugabholung und Rücklieferung für weniger eigenen Logistikaufwand.", icon: "truck" },
              { title: "Wirtschaftliche Gesamtlösungen", text: "Synergieeffekte durch gebündelte Leistungen und optimierte Reparaturprozesse.", icon: "wallet" },
              { title: "Planbare Kapazitäten", text: "Individuell abgestimmte Kapazitäten und Terminplanung für regelmäßige Fahrzeugaufträge.", icon: "calendar" },
              { title: "Optimierte Standzeiten", text: "Abgestimmte Arbeitsabläufe und weniger zusätzliche Fahrzeugtransporte.", icon: "clock" },
              { title: "Individuelle B2B-Konzepte", text: "Bedarfsgerechte Rahmenvereinbarungen, Servicepakete und individuelle Konditionsmodelle.", icon: "handshake" },
            ]}
          />
        </Container>
      </section>

      <section className="relative overflow-hidden py-28 sm:py-40">
        <TopologyMesh className="left-auto w-full opacity-80 lg:w-2/3" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
        <Container className="relative flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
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

      <PartnerComparison id="b2b-vergleich" data={BUSINESS_COMPARISON} />

      <FaqSection items={faqs.map((f) => ({ q: f.question, a: f.answer }))} />
      <CtaBand whatsapp={whatsappLink(s)} />
      <JsonLd data={breadcrumbLd([{ name: "Geschäftskunden", path: "/business" }])} />
    </>
  );
}
