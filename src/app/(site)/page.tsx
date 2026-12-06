import Link from "next/link";
import { ArrowUpRight, Cpu, Gauge, ScanLine, ShieldCheck } from "lucide-react";
import { Btn, Container, Eyebrow, SectionTitle } from "@/components/ui/primitives";
import { Media } from "@/components/ui/media";
import { BeforeAfter } from "@/components/ui/before-after";
import { LazyVideo } from "@/components/home/hero-video";
import { ServiceAccordion } from "@/components/home/service-accordion";
import { Marquee } from "@/components/ui/marquee";
import { HeroTitle } from "@/components/home/hero-title";
import { StatsBand } from "@/components/ui/stats-band";
import { ProcessPanel } from "@/components/home/process-panel";
import { RenderFeatures } from "@/components/home/render-features";
import { BusinessList } from "@/components/home/business-list";
import { LocationCard } from "@/components/home/location-card";
import { LayeredText } from "@/components/ui/layered-text";
import { Manifesto } from "@/components/home/manifesto";
import { BlogCard, CtaBand, FaqSection } from "@/components/site/blocks";
import { WhatsAppIcon } from "@/components/site/whatsapp";
import { getBeforeAfter, getFaqs, getLocations, getPageSeo, getPosts, getServices } from "@/lib/data";
import { getSettings, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { BUSINESS_SEGMENTS } from "@/content/site";

export const revalidate = 3600;

export async function generateMetadata() {
  const seo = await getPageSeo("/");
  return buildMetadata({ path: "/", ...seo, image: seo.ogImage || undefined, absoluteTitle: true });
}

export default async function HomePage() {
  const [s, services, faqs, posts, locations, pairs] = await Promise.all([getSettings(), getServices(), getFaqs("home"), getPosts({ take: 3 }), getLocations(), getBeforeAfter()]);
  // Admin-Video hat Vorrang; DEMO_HERO_VIDEO nur lokal (.env.local) für Vorschau mit Fremdmaterial.
  const heroVideo = s.heroVideo || process.env.DEMO_HERO_VIDEO || "";
  const wa = whatsappLink(s);
  const cnc = services.find((x) => x.slug === "felgeninstandsetzung-cnc");
  const featuredPair = pairs.find((p) => p.serviceSlug === "felgeninstandsetzung-cnc") ?? pairs[0];
  const titleLines = s.heroTitle.trim().split(/\s+/);
  const half = Math.ceil(titleLines.length / 2);

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section data-theme="dark" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-ink pt-[var(--header-h)]" aria-label="Einleitung">
        <div className="absolute inset-0">
          <Media src={s.heroPoster} alt="" priority sizes="100vw" />
          {heroVideo && <LazyVideo src={heroVideo} label="Hintergrundvideo" className="grayscale contrast-[1.12] brightness-[1.2]" />}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/75 via-ink/25 to-transparent" />
          <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/70 to-transparent" />
        </div>

        <Container className="relative z-10 pb-10 sm:pb-14">
          <Eyebrow className="fade-in">{s.heroEyebrow}</Eyebrow>
          <HeroTitle className="mt-6 font-wide display-xl font-semibold uppercase" lines={[titleLines.slice(0, half).join(" "), titleLines.slice(half).join(" ")]} />
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
            <p className="fade-up max-w-xl text-lg leading-relaxed text-white/75 lg:col-span-6" style={{ ["--d" as string]: "1500ms" }}>
              {s.heroText}
            </p>
            <div className="fade-up flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end" style={{ ["--d" as string]: "1650ms" }}>
              <Btn href="/schaden-melden" data-cta="hero-schaden-melden">
                Schaden melden
              </Btn>
              {wa ? (
                <Btn href={wa} external variant="ghost" icon={<WhatsAppIcon className="size-5" />} data-cta="hero-whatsapp">
                  Fotos per WhatsApp
                </Btn>
              ) : (
                <Btn href="/leistungen" variant="ghost" data-cta="hero-leistungen">
                  Leistungen
                </Btn>
              )}
            </div>
          </div>

          <StatsBand
            className="mt-14"
            startDelay={1.7}
            stats={[
              { value: parseInt(s.years, 10) || 0, suffix: "+", label: "Jahre Erfahrung", context: "Karosserie, Lack, Technik" },
              { value: services.length, label: "Geschäfts­bereiche", context: "Ein Ansprechpartner" },
              { value: locations.length || 2, label: "Standorte", context: locations.length ? locations.map((l) => l.city).join(" & ") : "Tamm & Heilbronn" },
            ]}
          />
        </Container>
      </section>

      {/* ── LAUFBAND (Kontur-Slogan + Leistungen gegenläufig) ── */}
      <div className="border-y border-white/[0.08] py-6 sm:py-8">
        <Marquee duration={55}>
          {[0, 1, 2].map((k) => (
            <span key={k} className="text-outline flex items-center gap-10 pr-10 font-wide text-5xl leading-none font-semibold whitespace-nowrap uppercase sm:text-7xl lg:text-8xl">
              <span className="outline-shine" data-text="Wir richten dein Auto." style={{ ["--shine-delay" as string]: `${k * -1.6}s` }}>
                Wir richten dein Auto.
              </span>
              <span className="size-3 rotate-45 bg-silver/40 sm:size-4" />
            </span>
          ))}
        </Marquee>
        <Marquee duration={38} reverse className="mt-5">
          {services.map((x) => (
            <span key={x.slug} className="flex items-center gap-10 pr-10 font-wide text-sm font-semibold tracking-[0.2em] whitespace-nowrap text-white/55 uppercase">
              {x.shortTitle}
              <span className="size-1.5 rotate-45 bg-silver/60" />
            </span>
          ))}
        </Marquee>
      </div>

      {/* ── INTRO / ERFAHRUNG ────────────────────────────────── */}
      <section className="py-24 sm:py-36" aria-labelledby="intro-title">
        <Container className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Eyebrow index="01">Über WIRIDA</Eyebrow>
            <h2 id="intro-title" className="reveal mt-6 font-wide display-lg font-semibold uppercase">
              Alles aus <span className="text-chrome">einer Hand.</span>
            </h2>
            <p className="reveal mt-8 max-w-2xl text-xl leading-relaxed text-white/70" style={{ ["--d" as string]: "80ms" }}>
              WIRIDA ist ein modernes Fahrzeug- und Schadenzentrum. Wir verbinden jahrzehntelange Erfahrung im Automobilbereich mit moderner Technologie, handwerklicher Präzision und
              Servicekonzepten, die Ihnen den Alltag leichter machen.
            </p>
            <p className="reveal mt-5 max-w-2xl text-lg leading-relaxed text-white/55" style={{ ["--d" as string]: "140ms" }}>
              Für Privat- und Geschäftskunden. Für jede Marke, jede Fahrzeugklasse und jeden Fahrzeugwert.
            </p>
            <div className="reveal mt-10" style={{ ["--d" as string]: "200ms" }}>
              <Btn href="/ueber-uns" variant="ghost">
                Mehr über uns
              </Btn>
            </div>
          </div>
          <div className="reveal relative lg:col-span-5" style={{ ["--d" as string]: "120ms" }}>
            <div className="relative aspect-[4/5] overflow-hidden bg-ink-3 blade-r">
              <Media src={s.aboutImage} alt="WIRIDA Werkstatt" sizes="(min-width:1024px) 40vw, 100vw" label="Werkstatt" />
            </div>
            {/* Erfahrungs-Siegel: Ring zeichnet sich, Umlaufschrift dreht, Zahl rendert in Chrom */}
            <div className="seal reveal absolute -bottom-12 -left-4 size-40 sm:-left-12 sm:size-48" style={{ ["--d" as string]: "380ms" }}>
              <div className="seal-disc absolute inset-0 rounded-full" />
              <svg aria-hidden viewBox="0 0 200 200" className="seal-svg absolute inset-0 size-full">
                <defs>
                  <path id="seal-path" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
                </defs>
                <circle cx="100" cy="100" r="94" pathLength={1} className="seal-ring" />
                <circle cx="100" cy="100" r="62" className="seal-inner" />
                <g className="seal-rot">
                  <text className="seal-txt">
                    <textPath href="#seal-path" startOffset="0">Jahre Erfahrung · Automobilbereich · WIRIDA ·</textPath>
                  </text>
                </g>
              </svg>
              <p className="absolute inset-0 grid place-items-center">
                <span className="seal-num relative font-wide text-[2.6rem] leading-none font-semibold sm:text-5xl">
                  <span className="seal-wire block">{s.years}+</span>
                  <span aria-hidden className="seal-fill text-chrome absolute inset-0 block">
                    {s.years}+
                  </span>
                </span>
                <span className="sr-only">Jahre Erfahrung im Automobilbereich</span>
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* ── LEISTUNGEN (nummerierter Index) ──────────────────── */}
      <section className="border-t border-white/[0.08] py-24 sm:py-32" aria-labelledby="leistungen-title">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionTitle index="02" eyebrow="Leistungen" title={<span id="leistungen-title">Sieben Bereiche. Ein Anspruch.</span>} text="Von der Unfallreparatur bis zum Hol- und Bringservice – jeder Bereich mit eigener Expertise, alle unter einem Dach." />
            <Btn href="/leistungen" variant="ghost">
              Alle Leistungen
            </Btn>
          </div>
          <ServiceAccordion items={services.map(({ slug, title, shortTitle, tagline, image, imageAlt }) => ({ slug, title, shortTitle, tagline, image, imageAlt }))} />
          <ol className="mt-16 border-t border-white/10 lg:hidden">
            {services.map((x, i) => (
              <li key={x.slug} className="reveal" style={{ ["--d" as string]: `${i * 40}ms` }}>
                <Link
                  href={`/leistungen/${x.slug}`}
                  className="group relative grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-4 border-b border-white/10 py-7 transition-colors sm:grid-cols-[5rem_minmax(0,1fr)_minmax(0,1fr)_auto] sm:py-9"
                >
                  <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-white/[0.035] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100" />
                  <span className="relative text-sm font-semibold tracking-[0.2em] text-mute">{String(i + 1).padStart(2, "0")}</span>
                  <span className="relative font-wide text-lg font-semibold uppercase hyphens-auto [overflow-wrap:break-word] transition-transform duration-500 group-hover:translate-x-2 sm:text-3xl">{x.title}</span>
                  <span className="relative hidden text-white/55 sm:block">{x.tagline}</span>
                  <ArrowUpRight className="relative size-6 text-white/50 transition-all duration-500 group-hover:rotate-45 group-hover:text-paper" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ── CNC-TECHNOLOGIE ──────────────────────────────────── */}
      <section className="relative overflow-hidden py-24 sm:py-36" aria-labelledby="cnc-title">
        <Container className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Eyebrow index="03">Technologie</Eyebrow>
            <h2 id="cnc-title" className="reveal mt-6 font-wide display-lg font-semibold uppercase">
              CNC-Präzision <span className="text-chrome">für Ihre Felgen.</span>
            </h2>
            <p className="reveal mt-8 max-w-xl text-lg leading-relaxed text-white/70">
              {cnc?.highlight || "Mit CNC-Technologie bereiten wir glanzgedrehte Aluminiumfelgen präzise wieder auf."} Die Maschine erfasst die Kontur jeder Felge digital und dreht die Sichtfläche exakt neu
              ab – für einen Glanz wie ab Werk.
            </p>
            <RenderFeatures
              className="mt-10"
              items={[
                { icon: ScanLine, label: "Digitale Konturerfassung" },
                { icon: Cpu, label: "CNC-gesteuertes Abdrehen" },
                { icon: Gauge, label: "Diamond Cut wie ab Werk" },
                { icon: ShieldCheck, label: "Klarlack-Schutzschicht" },
              ]}
            />
            <div className="reveal mt-10">
              <Btn href="/leistungen/felgeninstandsetzung-cnc">Felgen & CNC</Btn>
            </div>
          </div>
          <div className="reveal" style={{ ["--d" as string]: "120ms" }}>
            {featuredPair ? (
              <BeforeAfter before={featuredPair.before} after={featuredPair.after} title={featuredPair.title} />
            ) : (
              <BeforeAfter before="" after="" title="Felgenaufbereitung" />
            )}
            <p className="mt-4 text-sm text-white/60">{featuredPair?.caption || "Vorher-Nachher: Regler ziehen, um das Ergebnis zu vergleichen."}</p>
          </div>
        </Container>
      </section>

      {/* ── ABLAUF ───────────────────────────────────────────── */}
      <section className="py-24 sm:py-32" aria-labelledby="ablauf-title">
        <Container>
          <SectionTitle index="04" eyebrow="So einfach geht's" title={<span id="ablauf-title">Vom Schaden zur Übergabe.</span>} text="Ein Ansprechpartner, ein klarer Ablauf – und keine Formulare, um die Sie sich kümmern müssen." />
          <div className="mt-16">
            <ProcessPanel />
          </div>
        </Container>
      </section>

      {/* ── BUSINESS (helle, gebürstete Sektion) ─────────────── */}
      <section className="brushed relative overflow-hidden py-24 sm:py-32" aria-labelledby="business-title">
        <Container className="grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <Eyebrow index="05" tone="ink">Business</Eyebrow>
            <h2 id="business-title" className="reveal mt-6 font-wide display-lg font-semibold uppercase">
              Partner für Unter&shy;nehmen.
            </h2>
            <p className="reveal mt-8 max-w-md text-lg leading-relaxed text-ink/70">
              Versicherungen, Autohäuser, Leasinggesellschaften, Vermieter und Flotten: Wir übernehmen Schadenabwicklung und Fahrzeugservice mit planbaren Abläufen.
            </p>
            <div className="reveal mt-10">
              <Btn href="/business" variant="dark">
                Business-Lösungen
              </Btn>
            </div>
          </div>
          <div className="lg:col-span-7">
            <BusinessList segments={BUSINESS_SEGMENTS.slice(0, 6)} />
          </div>
        </Container>
      </section>

      {/* ── STANDORTE ────────────────────────────────────────── */}
      <section className="py-24 sm:py-32" aria-labelledby="standorte-title">
        <Container>
          <SectionTitle index="06" eyebrow="Standorte" title={<span id="standorte-title">Zweimal in Ihrer Nähe.</span>} text="Für Kunden im Großraum Stuttgart, Ludwigsburg und Heilbronn." />
          <div className="mt-14 grid gap-5 md:grid-cols-2">
            {locations.map((l, i) => (
              <LocationCard key={l.slug} l={l} index={i} />
            ))}
          </div>
        </Container>
      </section>

      {/* ── BLOG ─────────────────────────────────────────────── */}
      {posts.length > 0 && (
        <section className="border-t border-white/[0.08] py-24 sm:py-32" aria-labelledby="blog-title">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-8">
              <SectionTitle index="07" eyebrow="Ratgeber" title={<span id="blog-title">Wissen, das weiterhilft.</span>} />
              <Btn href="/blog" variant="ghost">
                Zum Blog
              </Btn>
            </div>
            <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <BlogCard key={p.slug} p={p} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ── STATEMENT (geschichtete Typografie) ─────────────── */}
      <section className="relative overflow-x-clip border-t border-white/[0.08] py-24 sm:py-36" aria-label="Unser Versprechen">
        <Container>
          <Manifesto years={s.years} aside={<LayeredText words={["Wir", "richten", "Ihr", "Auto.", "Tamm", "Heilbronn"]} />} />
        </Container>
      </section>

      <FaqSection items={faqs.map((f) => ({ q: f.question, a: f.answer }))} />

      <CtaBand whatsapp={wa} />
    </>
  );
}
