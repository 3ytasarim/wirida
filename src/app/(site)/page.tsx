import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Btn, Container, SectionTitle } from "@/components/ui/primitives";
import { Media } from "@/components/ui/media";
import Image from "next/image";

/** Werkstatt-Einblick vor dem CNC-Bereich. */
const WORKSHOP_IMG = "/images/werkstatt-einfahrt.webp";
import { LazyVideo } from "@/components/home/hero-video";
import { ServiceAccordion } from "@/components/home/service-accordion";
import { Marquee } from "@/components/ui/marquee";
import { HeroTitle } from "@/components/home/hero-title";
import { AblaufStage, type AblaufScene, type AblaufStep } from "@/components/home/ablauf-stage";
import { PartnerComparison } from "@/components/business/partner-comparison";
import { HOME_COMPARISON } from "@/content/packages";
import { WorkshopScene } from "@/components/home/workshop-scene";
import { RingStats } from "@/components/home/ring-stats";

/** Ablauf als Works Wheel (21st.dev crafterui) – Ring → Trommel beim Scrollen/Ziehen. */
// Ablauf: eine Limousine im Studio – die Leistungen in derselben Reihenfolge und mit denselben Namen wie auf der Leistungen-Seite,
// jede mit eigener Kamerafahrt und eigenem Effekt
const ABLAUF_SCENE: Record<string, AblaufScene> = {
  "karosserie-lack": "lack",
  "mechanik-fahrzeugtechnik": "mechanik",
  "smart-repair": "karosserie",
  "felgeninstandsetzung-cnc": "felgen",
  "fahrzeugaesthetik-werterhaltung": "aufbereitung",
  fahrzeugfolierung: "folie",
  schadenmanagement: "melden",
  "mobilitaet-fahrzeugservice": "uebergeben",
};
import { BusinessList } from "@/components/home/business-list";
import { LocationCard } from "@/components/home/location-card";
// import { Manifesto } from "@/components/home/manifesto"; // Statement-Sektion ausgeblendet
import { CtaBand, FaqSection } from "@/components/site/blocks";
import { StickyCta } from "@/components/site/sticky-cta";
import { DamageProcess, type DamageStep } from "@/components/home/damage-process";
import { IntroBar } from "@/components/site/intro-bar";
import { VideoFrame } from "@/components/site/video-frame";
import { getFaqs, getLocations, getPageSeo, getServices } from "@/lib/data";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { BUSINESS_SEGMENTS } from "@/content/site";
import { STOCK_BUSINESS } from "@/content/stock";
import { AppTeaser } from "@/components/home/app-teaser";
import { PartnerLogos } from "@/components/home/partner-logos";

/** Schadensprozess (Startseite) – Texte vom Kunden (2026-12-29). */
const DAMAGE_STEPS: DamageStep[] = [
  {
    title: "Schaden­meldung",
    short: "Meldung",
    text: "Melden Sie Ihren Fahrzeugschaden bequem über unsere WIRIDA-App, online, telefonisch oder persönlich. Gerne können Sie uns bereits vorab Fotos des Schadens digital übermitteln.",
    icon: "phone",
  },
  {
    title: "Erstkontakt & Mobilität",
    short: "Erstkontakt",
    text: "Wir besprechen Ihr Anliegen, klären die nächsten Schritte und organisieren bei Bedarf die Fahrzeugabholung sowie eine passende Ersatzmobilität.",
    icon: "truck",
  },
  {
    title: "Schaden­aufnahme & Kosten­voranschlag",
    short: "Aufnahme",
    text: "Wir begutachten und dokumentieren den Fahrzeugschaden, ermitteln das technisch und wirtschaftlich geeignete Reparaturverfahren und erstellen einen individuellen Kostenvoranschlag.",
    icon: "calc",
  },
  {
    title: "Abstimmung & Auftrags­freigabe",
    short: "Freigabe",
    text: "Wir besprechen den Kostenvoranschlag mit Ihnen und vereinbaren den Reparaturtermin. Auf Wunsch können Sie Ihren Reparaturauftrag auch digital über die WIRIDA-App freigeben. Bei Versicherungsschäden unterstützen wir Sie bei der Schadenabwicklung.",
    icon: "handshake",
  },
  {
    title: "Professionelle Instand­setzung",
    short: "Reparatur",
    text: "Unsere spezialisierten Fachkräfte setzen Ihr Fahrzeug fachgerecht instand. Durch die Bündelung verschiedener Fachbereiche und Dienstleistungen erhalten Sie sämtliche vereinbarten Reparaturleistungen aus einer Hand – zentral koordiniert, effizient und wirtschaftlich. Über die WIRIDA-App können Sie sich über den aktuellen Bearbeitungsstatus informieren.",
    icon: "wrench",
  },
  {
    title: "Qualitäts­kontrolle",
    short: "Kontrolle",
    text: "Vor der Fahrzeugübergabe überprüfen wir die ausgeführten Arbeiten im Rahmen einer abschließenden Qualitätskontrolle. Sobald Ihr Fahrzeug zur Übergabe bereitsteht, informieren wir Sie.",
    icon: "check",
  },
  {
    title: "Fahrzeug­übergabe & Rück­lieferung",
    short: "Übergabe",
    text: "Sie erhalten Ihr Fahrzeug fachgerecht instand gesetzt und gereinigt zurück. Es steht zur persönlichen Abholung bereit oder wird auf Wunsch zu Ihnen zurückgebracht. Wir erläutern die ausgeführten Arbeiten und schließen den Auftrag transparent ab.",
    icon: "key",
  },
];

/** „Für Privatkunden und Geschäftskunden“: Privatkunden + die fünf Branchen der Geschäftskundenseite. */
const CUSTOMER_GROUPS = [
  { title: "Privatkunden", text: "Umfassendes Leistungsangebot und unkomplizierter Service für Ihr Fahrzeug.", href: "/leistungen", image: "/images/wirida/vertrauen.webp" },
  ...BUSINESS_SEGMENTS.map((x, i) => ({ ...x, href: "/business", image: STOCK_BUSINESS[i].src })),
];

export const revalidate = 3600;

export async function generateMetadata() {
  const seo = await getPageSeo("/");
  return buildMetadata({ path: "/", ...seo, image: seo.ogImage || undefined, absoluteTitle: true });
}

export default async function HomePage() {
  const [s, services, faqs, locations] = await Promise.all([getSettings(), getServices(), getFaqs("home"), getLocations()]);
  const ablauf: AblaufStep[] = services.map((x, i) => ({ id: x.slug, name: `${String(i + 1).padStart(2, "0")} ${x.title}`, subtitle: x.tagline, scene: ABLAUF_SCENE[x.slug] ?? "bewerten", href: `/leistungen/${x.slug}` }));
  // Admin-Video hat Vorrang; DEMO_HERO_VIDEO nur lokal (.env.local) für Vorschau mit Fremdmaterial.
  const heroVideo = s.heroVideo || process.env.DEMO_HERO_VIDEO || "";
  const wa = whatsappLink(s);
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

        <Container className="@container relative z-10 flex flex-1 flex-col pb-10 sm:pb-14">
          {/* Headline + Aktionen vertikal mittig zwischen Navigation und Kennzahlen (Kundenwunsch 2026-12-09) */}
          <div className="my-auto py-10">
          <HeroTitle className="font-wide hero-h1 leading-[0.92] tracking-[-0.03em] font-semibold uppercase" lines={[titleLines.slice(0, half).join(" "), titleLines.slice(half).join(" ")]} />
          <p className="fade-up mt-6 max-w-2xl font-semiwide text-xl leading-snug font-semibold text-paper sm:text-2xl" style={{ ["--d" as string]: "1000ms" }}>
            Ihr Fahrzeug- und Schadenzentrum an drei Standorten.
          </p>
          <p className="fade-up mt-4 max-w-2xl pr-10 text-base leading-relaxed text-white/75 sm:pr-0 sm:text-lg" style={{ ["--d" as string]: "1150ms" }}>
            WIRIDA steht für professionelle Fahrzeugreparatur, innovative Technologien und wirtschaftliche Lösungen zum Werterhalt Ihres Fahrzeugs. Von der Unfallinstandsetzung über Karosserie- und
            Lackierarbeiten bis hin zu spezialisierten Reparaturverfahren und professioneller Fahrzeugaufbereitung vereinen wir zahlreiche Leistungen aus einer Hand – markenübergreifend, effizient und
            kundenorientiert.
          </p>
          <div className="fade-up mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap" style={{ ["--d" as string]: "1300ms" }}>
            <Btn href="/schaden-melden" data-cta="hero-schaden-melden">
              Schaden melden
            </Btn>
            <Btn href="/schaden-melden?anliegen=angebot" variant="ghost" data-cta="hero-angebot">
              Angebot anfragen
            </Btn>
            {s.phone && (
              <Btn href={telLink(s.phone)} variant="ghost" data-cta="hero-anrufen">
                Anrufen
              </Btn>
            )}
          </div>
          </div>

        </Container>
      </section>

      {/* ── LAUFBAND (Leistungen) ── */}
      <div className="py-5 sm:py-6">
        <Marquee duration={38} reverse>
          {services.map((x) => (
            <span key={x.slug} className="flex items-center gap-10 pr-10 font-wide text-sm font-semibold tracking-[0.2em] whitespace-nowrap text-white/60 uppercase">
              {x.shortTitle}
              <span className="size-1.5 rotate-45 bg-signal" />
            </span>
          ))}
        </Marquee>
      </div>

      {/* ── ALLES AUS EINER HAND: Text links, Werkstatt-Szene rechts als Endlosvideo ── */}
      <section className="pt-24 pb-10 sm:pt-32 sm:pb-14" aria-labelledby="intro-title">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <h2 id="intro-title" className="reveal font-wide display-lg font-semibold uppercase">
                Alles aus <span className="text-chrome">einer Hand.</span>
              </h2>
              <p className="reveal mt-8 max-w-xl text-lg leading-relaxed text-white/75" style={{ ["--d" as string]: "80ms" }}>
                WIRIDA vereint handwerkliche Präzision, innovative Technologien und ein umfassendes Leistungsspektrum unter einem Dach. Wir bündeln spezialisierte Reparatur- und
                Serviceleistungen, reduzieren unnötige Wege und bieten Ihnen wirtschaftliche Lösungen rund um Ihr Fahrzeug.
              </p>
              <p className="reveal mt-5 max-w-xl text-lg leading-relaxed text-white/65" style={{ ["--d" as string]: "140ms" }}>
                Ein zentraler Ansprechpartner – von der Fahrzeugabholung bis zur Rückgabe. Für Privat- und Geschäftskunden, markenübergreifend und unabhängig von der Fahrzeugklasse.
              </p>
              <div className="reveal mt-10" style={{ ["--d" as string]: "200ms" }}>
                <Btn href="/ueber-uns" variant="ghost">
                  Mehr über uns
                </Btn>
              </div>
            </div>
            <WorkshopScene className="reveal lg:col-span-6 lg:pr-6 min-[1560px]:pr-0" />
          </div>
        </Container>
      </section>

      {/* ── KENNZAHLEN ───────────────────────────────────────── */}
      <section className="pt-14 pb-12 sm:pt-16 sm:pb-16" aria-label="WIRIDA in Zahlen">
        <Container>
          <div>
            <RingStats
              stats={[
                { value: 20000, label: "Autos repariert", share: 1 },
                { value: 12000, label: "Zufriedene Kunden", share: 0.62 },
                { value: Number(s.years) || 30, label: "Jahre Erfahrung", share: 1 },
                { value: 1, label: "Ansprechpartner des Vertrauens", share: 1 },
              ]}
            />
          </div>
        </Container>
      </section>

      {/* ── ABLAUF ───────────────────────────────────────────── */}
      <section className="pt-10 pb-6 sm:pt-14 sm:pb-8" aria-labelledby="ablauf-title">
        <Container>
          <SectionTitle title={<span id="ablauf-title">Unsere Leistungen im Überblick</span>} />
        </Container>
        <Container>
          <AblaufStage items={ablauf} label="Leistungen im Überblick" className="mt-12 sm:mt-16" />
        </Container>
      </section>

      <IntroBar />

      {/* ── SCHADENSPROZESS: sieben Stationen als horizontale Scroll-Strecke ─── */}
      {/* Videofläche über dem Schadensprozess – Video folgt */}
      <div className="mb-16 sm:mb-24">
        <VideoFrame />
      </div>
      <DamageProcess steps={DAMAGE_STEPS} />
      <AppTeaser />
      {/* ── WERKSTATT-BILD: schmales Band, das Foto steht beim Scrollen fest ─── */}
      <section data-theme="dark" className="wk-band bg-ink" aria-label="Einblick in die Werkstatt">
        <div className="wk-band-rail">
          <div className="wk-band-img">
            <Image src={WORKSHOP_IMG} alt="Fahrzeug vor der beleuchteten Werkstatthalle von WIRIDA" fill sizes="(min-width: 1024px) 100vw, (min-width: 640px) 150vw, 235vw" />
          </div>
        </div>
      </section>

      {/* CNC-Vorher/Nachher auf der Startseite ausgeblendet (Kundenwunsch 2026-12-21) – bleibt auf /leistungen/felgeninstandsetzung-cnc */}

      {/* ── BUSINESS (helle, gebürstete Sektion) ─────────────── */}
      <section className="brushed relative overflow-hidden py-24 sm:py-32" aria-labelledby="business-title">
        <Container>
          {/* Soft-Hyphen: bricht bei Bedarf als „Geschäfts-/kunden“ statt mitten im Wort */}
          {/* Ab lg einzeilig und exakt so breit wie Text + Liste darunter (links/rechts bündig) */}
          <div className="bz-fit">
            <h2 id="business-title" className="reveal font-wide display-md font-semibold uppercase" style={{ hyphens: "manual", WebkitHyphens: "manual" }}>
              Für Privatkunden und Geschäfts&shy;kunden
            </h2>
          </div>
          <div className="mt-10 grid gap-12 sm:mt-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="reveal max-w-md text-lg leading-relaxed text-ink/70">
                Ob Privatfahrzeug, Firmenwagen oder Fahrzeugflotte – WIRIDA bietet bedarfsgerechte Reparatur- und Servicelösungen für unterschiedlichste Anforderungen. Privatkunden profitieren von
                unserem umfassenden Leistungsangebot und unkomplizierten Service. Geschäftskunden unterstützen wir mit gebündelten Dienstleistungen, effizienten Arbeitsabläufen und wirtschaftlichen
                Lösungen zur Werterhaltung ihrer Fahrzeuge.
              </p>
              <div className="reveal mt-8 flex flex-wrap gap-3">
                <Btn href="/schaden-melden?anliegen=angebot" variant="dark" data-cta="home-kunden-angebot">
                  Angebot anfragen
                </Btn>
                <Btn href="/business" variant="dark">
                  Geschäftskunden
                </Btn>
              </div>
            </div>
            <div className="lg:col-span-7">
              <BusinessList segments={CUSTOMER_GROUPS} />
            </div>
          </div>
        </Container>
      </section>

      {/* ── LEISTUNGEN (nummerierter Index) ──────────────────── */}
      <section className="border-t border-white/[0.08] py-24 sm:py-32" aria-labelledby="leistungen-title">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionTitle
              title={<span id="leistungen-title">Unsere Leistungen</span>}
              text="Ob Unfallschaden, Wartung oder Fahrzeugaufbereitung: Bei WIRIDA finden Sie den passenden Service für Ihr Fahrzeug."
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
                  <span className="relative text-sm font-semibold tracking-[0.2em] text-mute transition-colors duration-500 group-hover:text-signal">{String(i + 1).padStart(2, "0")}</span>
                  <span className="relative font-wide text-lg font-semibold uppercase [overflow-wrap:break-word] transition-transform duration-500 group-hover:translate-x-2 sm:text-3xl">{x.title}</span>
                  <span className="relative hidden text-white/55 sm:block">{x.tagline}</span>
                  <ArrowUpRight className="relative size-6 text-white/50 transition-all duration-500 group-hover:rotate-45 group-hover:text-paper" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ── STATEMENT – vorerst ausgeblendet (Kundenwunsch 2026-12-09), zum Wiedereinblenden den Kommentar entfernen:
            <section className="relative overflow-x-clip border-t border-white/[0.08] py-24 sm:py-36" aria-label="Unser Versprechen">
        <Container>
          <Manifesto years={s.years} />
        </Container>
      </section>
      */}

      {/* ── VERGLEICH ────────────────────────────────────────── */}
      <PartnerComparison id="vergleich-title" data={HOME_COMPARISON} />

      {/* ── STANDORTE ────────────────────────────────────────── */}
      <section className="py-24 sm:py-32" aria-labelledby="standorte-title">
        <Container>
          <SectionTitle title={<span id="standorte-title">Unsere Standorte</span>} />
          <div className="mt-14 grid gap-5 md:max-lg:grid-cols-2 md:max-lg:[&>*:last-child:nth-child(odd)]:col-span-2 lg:grid-cols-3">
            {locations.map((l, i) => (
              <LocationCard key={l.slug} l={l} index={i} />
            ))}
          </div>
        </Container>
      </section>

      <PartnerLogos />

      <FaqSection items={faqs.map((f) => ({ q: f.question, a: f.answer }))} />

      <StickyCta
        items={[
          { label: "Schaden melden", href: "/schaden-melden", cta: "home-sticky-schaden" },
          { label: "Angebot anfragen", href: "/schaden-melden?anliegen=angebot", cta: "home-sticky-angebot" },
          ...(s.phone ? [{ label: "Anrufen", href: telLink(s.phone), cta: "home-sticky-anrufen" }] : []),
        ]}
      />
      <CtaBand whatsapp={wa} />
    </>
  );
}
