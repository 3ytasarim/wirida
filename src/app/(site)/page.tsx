import Link from "next/link";
import { ArrowUpRight, Cpu, Gauge, ScanLine, ShieldCheck } from "lucide-react";
import { Btn, Container, SectionTitle } from "@/components/ui/primitives";
import { Media } from "@/components/ui/media";
import Image from "next/image";
import { BeforeAfter } from "@/components/ui/before-after";

/** Werkstatt-Einblick vor dem CNC-Bereich. */
const WORKSHOP_IMG = "/images/werkstatt-einfahrt.webp";
import { LazyVideo } from "@/components/home/hero-video";
import { ServiceAccordion } from "@/components/home/service-accordion";
import { Marquee } from "@/components/ui/marquee";
import { HeroTitle } from "@/components/home/hero-title";
import { StatsBand } from "@/components/ui/stats-band";
import { WorksWheel } from "@/components/ui/works-wheel";
import { STOCK_SCENE, STOCK_SERVICE_IMAGES } from "@/content/stock";

/** Ablauf als Works Wheel (21st.dev crafterui) – Ring → Trommel beim Scrollen/Ziehen. */
const ABLAUF = [
  { title: "01 Melden", image: STOCK_SCENE.damage },
  { title: "02 Bewerten", image: STOCK_SCENE.assess },
  { title: "03 Karosserie", image: STOCK_SERVICE_IMAGES["karosserie-lack"].src },
  { title: "04 Mechanik", image: STOCK_SERVICE_IMAGES["mechanik-fahrzeugtechnik"].src },
  { title: "05 Lack & Politur", image: STOCK_SCENE.polish },
  { title: "06 Felgen & CNC", image: "/images/cnc-felge-nachher-v4.webp" },
  { title: "07 Aufbereitung", image: STOCK_SERVICE_IMAGES["fahrzeugaesthetik-werterhaltung"].src },
  { title: "08 Übergeben", image: STOCK_SCENE.car },
];
import { RenderFeatures } from "@/components/home/render-features";
import { BusinessList } from "@/components/home/business-list";
import { LocationCard } from "@/components/home/location-card";
// import { Manifesto } from "@/components/home/manifesto"; // Statement-Sektion ausgeblendet
import { CtaBand, FaqSection } from "@/components/site/blocks";
import { getFaqs, getLocations, getPageSeo, getServices } from "@/lib/data";
import { getSettings, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { BUSINESS_SEGMENTS } from "@/content/site";

export const revalidate = 3600;

export async function generateMetadata() {
  const seo = await getPageSeo("/");
  return buildMetadata({ path: "/", ...seo, image: seo.ogImage || undefined, absoluteTitle: true });
}

export default async function HomePage() {
  const [s, services, faqs, locations] = await Promise.all([getSettings(), getServices(), getFaqs("home"), getLocations()]);
  // Admin-Video hat Vorrang; DEMO_HERO_VIDEO nur lokal (.env.local) für Vorschau mit Fremdmaterial.
  const heroVideo = s.heroVideo || process.env.DEMO_HERO_VIDEO || "";
  const wa = whatsappLink(s);
  const cnc = services.find((x) => x.slug === "felgeninstandsetzung-cnc");
  const titleLines = s.heroTitle.trim().split(/\s+/);
  const half = Math.ceil(titleLines.length / 2);

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section data-theme="dark" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-ink pt-[var(--header-h)]" aria-label="Einleitung">
        <div className="absolute inset-0">
          <Media src={s.heroPoster} alt="" priority sizes="100vw" />
          {heroVideo && <LazyVideo src={heroVideo} label="Hintergrundvideo" className="contrast-[1.05] saturate-[1.08]" />}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/75 via-ink/25 to-transparent" />
          <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/70 to-transparent" />
        </div>

        <Container className="@container relative z-10 pb-10 sm:pb-14">
          {/* Kompakte Headline, damit das Video wirkt; Aktionen direkt darunter */}
          <HeroTitle className="font-wide hero-h1 leading-[0.92] tracking-[-0.03em] font-semibold uppercase" lines={[titleLines.slice(0, half).join(" "), titleLines.slice(half).join(" ")]} />
          <div className="fade-up mt-8 flex flex-col gap-3 sm:flex-row" style={{ ["--d" as string]: "1300ms" }}>
            <Btn href="/schaden-melden" data-cta="hero-schaden-melden">
              Schaden melden
            </Btn>
            <Btn href="/leistungen" variant="ghost" data-cta="hero-leistungen">
              Leistungen
            </Btn>
          </div>

          <StatsBand
            className="mt-14"
            startDelay={1.5}
            stats={[
              { value: parseInt(s.years, 10) || 0, suffix: "+", label: "Jahre Erfahrung", context: "Karosserie, Lack, Technik" },
              { value: services.length, label: "Geschäfts­bereiche", context: "Ein Ansprechpartner" },
              { value: locations.length || 2, label: "Standorte", context: locations.length ? locations.map((l) => l.city).join(" & ") : "Tamm & Heilbronn" },
            ]}
          />
        </Container>
      </section>

      {/* ── LAUFBAND (Leistungen) ── */}
      <div className="border-y border-white/[0.08] py-5 sm:py-6">
        <Marquee duration={38} reverse>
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
            <h2 id="intro-title" className="reveal font-wide display-lg font-semibold uppercase">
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
            <SectionTitle
              title={
                <span id="leistungen-title">
                  <span className="block">Sieben Bereiche,</span>
                  <span className="block">ein Anspruch.</span>
                </span>
              }
            />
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
                  <span className="relative font-wide text-lg font-semibold uppercase [overflow-wrap:break-word] transition-transform duration-500 group-hover:translate-x-2 sm:text-3xl">{x.title}</span>
                  <span className="relative hidden text-white/55 sm:block">{x.tagline}</span>
                  <ArrowUpRight className="relative size-6 text-white/50 transition-all duration-500 group-hover:rotate-45 group-hover:text-paper" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ── WERKSTATT-BILD: feststehendes Bild, das beim Scrollen durch ein „Fenster“ freigelegt wird ─── */}
      <section data-theme="dark" className="wk-shot relative mb-16 h-[clamp(18rem,48vw,44rem)] w-full bg-ink sm:mb-24" aria-label="Einblick in die Werkstatt">
        <div className="wk-shot-fix">
          <Image src={WORKSHOP_IMG} alt="Fahrzeug vor der beleuchteten Werkstatthalle von WIRIDA" fill sizes="100vw" className="object-cover object-[55%_60%]" />
        </div>
        <div aria-hidden className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink to-transparent" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent" />
      </section>

      {/* ── CNC-TECHNOLOGIE ──────────────────────────────────── */}
      <section data-theme="dark" className="relative isolate overflow-hidden bg-ink" aria-labelledby="cnc-title">
        {/* Hintergrund: dieselbe Felge als ziehbarer Vorher-Nachher-Regler (links beschädigt, rechts CNC-glanzgedreht) */}
        <div className="relative aspect-[5/4] w-full sm:aspect-[16/10] lg:absolute lg:inset-y-0 lg:right-0 lg:w-[62%] lg:aspect-auto">
          <BeforeAfter fill before="/images/cnc-felge-vorher-v4.webp" after="/images/cnc-felge-nachher-v4.webp" title="Felgenaufbereitung mit CNC" />
          <div aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-ink via-transparent via-25% to-transparent lg:bg-gradient-to-r lg:from-ink lg:via-transparent lg:via-30%" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 h-24 bg-gradient-to-b from-ink to-transparent" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden h-32 bg-gradient-to-t from-ink to-transparent lg:block" />
        </div>
        <Container className="pointer-events-none relative z-30 pt-6 pb-24 sm:pb-32 lg:pt-0 lg:flex lg:min-h-[44rem] lg:items-center lg:py-36">
          <div className="pointer-events-auto max-w-xl">
            <h2 id="cnc-title" className="reveal font-wide display-lg font-semibold uppercase">
              CNC-Präzision <span className="text-chrome">für Ihre Felgen.</span>
            </h2>
            <p className="reveal mt-8 text-lg leading-relaxed text-white/75">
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
        </Container>
      </section>

      {/* ── ABLAUF ───────────────────────────────────────────── */}
      <section className="py-24 sm:py-32" aria-labelledby="ablauf-title">
        <Container>
          <SectionTitle title={<span id="ablauf-title">Vom Schaden zur Übergabe.</span>} text="Ein Ansprechpartner, ein klarer Ablauf – und keine Formulare, um die Sie sich kümmern müssen." />
        </Container>
        {/* Wie im Original: volle Breite, volle Bildschirmhöhe */}
        <WorksWheel items={ABLAUF} label="Ablauf" className="mt-6 h-[100svh]" />
      </section>

      {/* ── BUSINESS (helle, gebürstete Sektion) ─────────────── */}
      <section className="brushed relative overflow-hidden py-24 sm:py-32" aria-labelledby="business-title">
        <Container className="grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <h2 id="business-title" className="reveal font-wide display-lg font-semibold uppercase">
              Partner für Unternehmen.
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

      {/* ── STATEMENT – vorerst ausgeblendet (Kundenwunsch 2026-12-09), zum Wiedereinblenden den Kommentar entfernen:
            <section className="relative overflow-x-clip border-t border-white/[0.08] py-24 sm:py-36" aria-label="Unser Versprechen">
        <Container>
          <Manifesto years={s.years} />
        </Container>
      </section>
      */}

      {/* ── STANDORTE ────────────────────────────────────────── */}
      <section className="py-24 sm:py-32" aria-labelledby="standorte-title">
        <Container>
          <SectionTitle title={<span id="standorte-title">Zweimal in Ihrer Nähe.</span>} text="Für Kunden im Großraum Stuttgart, Ludwigsburg und Heilbronn." />
          <div className="mt-14 grid gap-5 md:grid-cols-2">
            {locations.map((l, i) => (
              <LocationCard key={l.slug} l={l} index={i} />
            ))}
          </div>
        </Container>
      </section>

      <FaqSection items={faqs.map((f) => ({ q: f.question, a: f.answer }))} />

      <CtaBand whatsapp={wa} />
    </>
  );
}
