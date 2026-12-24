import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Btn, Container, Eyebrow, JsonLd } from "@/components/ui/primitives";
import { BeforeAfter } from "@/components/ui/before-after";
import { CtaBand, FaqSection } from "@/components/site/blocks";
import { ServiceHero } from "@/components/site/service-hero";
import { StickyCta } from "@/components/site/sticky-cta";
import { getBeforeAfter, getLocations, getService, getServices } from "@/lib/data";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import { SERVICE_PAGE, type ServiceCta } from "@/content/services";
import { buildMetadata } from "@/lib/seo";
import { renderMarkdown } from "@/lib/markdown";
import { breadcrumbLd, serviceLd } from "@/lib/json-ld";
import { ScopeDeck } from "@/components/site/scope-deck";
import { BeforeAfterShowcase } from "@/components/site/before-after-showcase";
import { WORKSHOP_SECTIONS, WorkshopTools } from "@/components/site/workshop-tools";
import { ProcessRender } from "@/components/site/process-render";
import { PackageTilt } from "@/components/site/package-tilt";
import { RouteCalculator } from "@/components/site/route-calculator";

export const revalidate = 3600;

/** Pakete (Ästhetik-Seite) vorerst ausgeblendet, bis die Paketinhalte feststehen. */
const SHOW_PACKAGES = false as boolean;

/** Trennt einen „### Ablauf“-Block mit nummerierter Liste aus dem Fließtext – er wird als Zeitleiste gezeigt. */
function splitAblauf(body: string) {
  const m = body.match(/(^|\n)###\s*(Ablauf)\s*\n+((?:[ \t]*\d+\.[ \t]+.+(?:\n|$))+)/);
  if (!m || m.index === undefined) return null;
  const steps = m[3].split("\n").map((l) => l.replace(/^\s*\d+\.\s+/, "").trim()).filter(Boolean);
  if (steps.length < 2) return null;
  return { before: body.slice(0, m.index), title: m[2], steps, after: body.slice(m.index + m[0].length) };
}

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const sv = await getService((await params).slug);
  if (!sv) return {};
  return buildMetadata({
    path: `/leistungen/${sv.slug}`,
    title: sv.seoTitle || sv.title,
    description: sv.seoDescription || sv.intro,
    keywords: sv.seoKeywords,
    canonical: sv.canonical,
    noindex: sv.noindex,
    image: sv.image || undefined,
    imageAlt: sv.imageAlt || sv.title,
  });
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [sv, all, s, pairs, locations] = await Promise.all([getService(slug), getServices(), getSettings(), getBeforeAfter(slug), getLocations()]);
  if (!sv) notFound();
  const wa = whatsappLink(s);
  const idx = all.findIndex((x) => x.slug === sv.slug);
  const next = all[(idx + 1) % all.length];
  const page = SERVICE_PAGE[sv.slug];
  const ctaHref = (to: ServiceCta["to"]) =>
    to === "tel" ? (s.phone ? telLink(s.phone) : null) : to === "schaden" ? `/schaden-melden?leistung=${sv.slug}` : `/schaden-melden?anliegen=${to}&leistung=${sv.slug}`;
  // Buttons ohne Ziel (z. B. „Anrufen“ ohne hinterlegte Telefonnummer) werden ausgeblendet
  const ctas = (page?.ctas ?? [{ label: "Schaden melden", to: "schaden" as const }])
    .map((c) => ({ label: c.label, href: ctaHref(c.to) }))
    .filter((c): c is { label: string; href: string } => !!c.href);
  const [primary, secondary] = ctas;
  const flow = splitAblauf(sv.body);
  const workshop = WORKSHOP_SECTIONS[sv.slug];
  // Render-Kacheln stehen vor dem Vorher-Nachher-Bereich; nur bei der Mechanik weiter unten vor den FAQ
  const workshopFirst = sv.slug !== "mechanik-fahrzeugtechnik";
  const workshopSection = workshop && (
    <section className="py-20 sm:py-28" aria-labelledby="werkstatttechnik">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>{workshop.eyebrow}</Eyebrow>
            <h2 id="werkstatttechnik" className="reveal mt-5 font-wide display-md font-semibold uppercase">
              {workshop.title}
            </h2>
          </div>
          <p className="reveal max-w-sm leading-relaxed text-white/60">
            {workshop.text}
          </p>
        </div>
        <WorkshopTools tools={workshop.tools} className="mt-10 sm:mt-14" />
      </Container>
    </section>
  );

  return (
    <>
      <ServiceHero
        title={page?.heroTitle || sv.title}
        shortTitle={sv.shortTitle}
        slug={sv.slug}
        crumbs={[{ name: "Leistungen", href: "/leistungen" }, { name: sv.title, href: `/leistungen/${sv.slug}` }]}
        primary={{ label: primary.label, href: primary.href, cta: `service-${sv.slug}-hero` }}
        secondary={secondary ? { label: secondary.label, href: secondary.href, cta: `service-${sv.slug}-hero-2` } : undefined}
        whatsapp={wa}
        facts={[
          { label: "Leistungsumfang", value: `${sv.items.length} Positionen`, roll: true },
          { label: "Standorte", value: locations.map((l) => l.city).join(" · ") },
          { label: "Anfrage", value: "Formular oder WhatsApp" },
        ]}
      />

      <StickyCta items={ctas.map((c, i) => ({ label: c.label, href: c.href, cta: `service-${sv.slug}-sticky-${i + 1}` }))} />

      <section className="py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="reveal font-semiwide text-2xl leading-snug font-medium sm:text-3xl">{sv.tagline}</p>
            <div className="prose-w reveal mt-10" dangerouslySetInnerHTML={{ __html: renderMarkdown(flow ? `${flow.before.trim()}\n\n${flow.after.trim()}` : sv.body) }} />
            {sv.highlight && (
              <blockquote className="reveal mt-12 border-l-2 border-silver bg-white/[0.03] p-7 text-lg leading-relaxed text-paper">{sv.highlight}</blockquote>
            )}
          </div>
        </Container>
      </section>

      {flow && (
        <section className="pb-20 sm:pb-28" aria-labelledby="ablauf">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Eyebrow>{flow.title}</Eyebrow>
                <h2 id="ablauf" className="reveal mt-5 font-wide display-md font-semibold uppercase">
                  In {flow.steps.length} Schritten zurück auf die Straße.
                </h2>
              </div>
              <p className="reveal max-w-sm leading-relaxed text-white/60">Ein Ansprechpartner, ein klarer Ablauf – von der ersten Meldung bis zur Übergabe.</p>
            </div>
            <ProcessRender steps={flow.steps} className="mt-10 sm:mt-14" />
          </Container>
        </section>
      )}

      <section className="border-t border-white/[0.08] py-20 sm:py-28" aria-labelledby="umfang">
        <Container>
          <ScopeDeck
            items={sv.items}
            head={
              <>
                <h2 id="umfang" className="reveal font-wide display-md font-semibold uppercase">
                  Was wir für Sie tun.
                </h2>
                <p className="reveal mt-6 max-w-md leading-relaxed text-white/60">
                  {sv.items.length} Positionen, ein Ansprechpartner. Was genau zur Leistung gehört – Punkt für Punkt.
                </p>
              </>
            }
          />
        </Container>
      </section>

      {workshopFirst && workshopSection}

      {pairs.length > 0 && (
        <section className="py-20 sm:py-28" aria-labelledby="vorher-nachher">
          <Container>
            <h2 id="vorher-nachher" className="reveal font-wide display-md font-semibold uppercase">
              Vorher. Nachher.
            </h2>
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              {pairs.map((p) => (
                <div key={p.id} className="reveal">
                  <BeforeAfter before={p.before} after={p.after} title={p.title} />
                  <p className="mt-3 font-medium">{p.title}</p>
                  {p.caption && <p className="text-sm text-white/55">{p.caption}</p>}
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      <BeforeAfterShowcase
        slug={sv.slug}
        action={
          <Btn href={`/schaden-melden?leistung=${sv.slug}`} data-cta={`service-${sv.slug}-vorher-nachher`}>
            Anfrage senden
          </Btn>
        }
      />

      {/* Pakete vorerst ausgeblendet (Inhalte stehen noch nicht fest) – zum Einblenden SHOW_PACKAGES auf true setzen */}
      {SHOW_PACKAGES && sv.slug === "fahrzeugaesthetik-werterhaltung" && (
        <section className="py-20 sm:py-28" aria-labelledby="pakete">
          <Container>
            <Eyebrow>Pakete</Eyebrow>
            <h2 id="pakete" className="reveal mt-5 font-wide display-md font-semibold uppercase">
              Unsere Pakete
            </h2>
            <PackageTilt
              className="mt-12 sm:mt-16"
              packages={[
                { id: "care", name: "CARE", level: 1 },
                { id: "premium", name: "PREMIUM", level: 2, featured: true },
                { id: "exclusive", name: "EXCLUSIVE", level: 3 },
              ].map((p) => ({ ...p, href: `/schaden-melden?anliegen=angebot&leistung=${sv.slug}&paket=${p.name}` }))}
            />
          </Container>
        </section>
      )}

      {!workshopFirst && workshopSection}

      {sv.slug === "mobilitaet-fahrzeugservice" && (
        <section className="py-20 sm:py-28" aria-labelledby="ueberfuehrung">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Eyebrow>Überführung</Eyebrow>
                <h2 id="ueberfuehrung" className="reveal mt-5 font-wide display-md font-semibold uppercase">
                  Strecke rein. Preis raus.
                </h2>
              </div>
              <p className="reveal max-w-md text-white/65">Geben Sie Abhol- und Zieladresse ein – wir zeigen Ihnen die Route, die Gesamtstrecke und einen ersten Richtpreis für die Überführung Ihres Fahrzeugs.</p>
            </div>
            <div className="mt-10 sm:mt-14">
              <RouteCalculator destinations={locations.map((l) => ({ label: l.city, value: [l.street, [l.zip, l.city].filter(Boolean).join(" ")].filter(Boolean).join(", ") || `${l.city}, Deutschland` }))} />
            </div>
          </Container>
        </section>
      )}

      <FaqSection items={sv.faq} topic={sv.shortTitle} />

      <section className="border-t border-white/[0.08]">
        <Link href={`/leistungen/${next.slug}`} className="group block py-16 sm:py-24">
          <Container className="flex items-center justify-between gap-6">
            <div className="min-w-0">
              <Eyebrow>Nächste Leistung</Eyebrow>
              <p className="mt-4 font-wide text-2xl font-semibold uppercase [overflow-wrap:break-word] transition-transform duration-500 group-hover:translate-x-2 sm:text-5xl">{next.title}</p>
            </div>
            <ArrowUpRight className="size-10 shrink-0 text-white/50 transition-all duration-500 group-hover:rotate-45 group-hover:text-paper" aria-hidden />
          </Container>
        </Link>
      </section>

      <CtaBand whatsapp={wa} />
      <JsonLd data={serviceLd(sv)} />
      <JsonLd data={breadcrumbLd([{ name: "Leistungen", path: "/leistungen" }, { name: sv.title, path: `/leistungen/${sv.slug}` }])} />
    </>
  );
}
