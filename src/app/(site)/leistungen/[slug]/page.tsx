import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Btn, Container, Eyebrow, JsonLd } from "@/components/ui/primitives";
import { BeforeAfter } from "@/components/ui/before-after";
import { CtaBand, FaqSection } from "@/components/site/blocks";
import { ServiceHero } from "@/components/site/service-hero";
import { StickyCta } from "@/components/site/sticky-cta";
import { WhatsAppIcon } from "@/components/site/whatsapp";
import { getBeforeAfter, getService, getServices } from "@/lib/data";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import { SERVICE_PAGE, type ServiceCta } from "@/content/services";
import { buildMetadata } from "@/lib/seo";
import { renderMarkdown } from "@/lib/markdown";
import { breadcrumbLd, serviceLd } from "@/lib/json-ld";
import { ScopeDeck } from "@/components/site/scope-deck";

export const revalidate = 3600;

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
  const [sv, all, s, pairs] = await Promise.all([getService(slug), getServices(), getSettings(), getBeforeAfter(slug)]);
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
          { label: "Standorte", value: "Tamm · Heilbronn" },
          { label: "Anfrage", value: "Formular oder WhatsApp" },
        ]}
      />

      <StickyCta href={primary.href} label={primary.label} anchorId="service-hero-cta" cta={`service-${sv.slug}-sticky`} aboveWhatsApp={!!wa} />

      <section className="py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="reveal font-semiwide text-2xl leading-snug font-medium sm:text-3xl">{sv.tagline}</p>
            <div className="prose-w reveal mt-10" dangerouslySetInnerHTML={{ __html: renderMarkdown(sv.body) }} />
            {sv.highlight && (
              <blockquote className="reveal mt-12 border-l-2 border-silver bg-white/[0.03] p-7 text-lg leading-relaxed text-paper">{sv.highlight}</blockquote>
            )}
          </div>
          <aside className="lg:col-span-5">
            <div className="sticky top-[calc(var(--header-h)+24px)] border border-white/10 bg-ink-2 p-7 sm:p-9">
              <Eyebrow>Schnell & digital</Eyebrow>
              <p className="mt-4 font-semiwide text-xl font-semibold">Schaden melden</p>
              <p className="mt-3 text-white/60">Fotos senden, Fahrzeug angeben – wir melden uns mit einer ersten Einschätzung.</p>
              <div className="mt-7 grid gap-3">
                <Btn href={`/schaden-melden?leistung=${sv.slug}`} data-cta={`service-${sv.slug}-schaden`}>
                  Anfrage senden
                </Btn>
                {wa && (
                  <Btn href={wa} external variant="ghost" icon={<WhatsAppIcon className="size-5" />} data-cta={`service-${sv.slug}-whatsapp`}>
                    WhatsApp
                  </Btn>
                )}
              </div>
            </div>
          </aside>
        </Container>
      </section>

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
