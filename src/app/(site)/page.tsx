import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Btn, Container, SectionTitle } from "@/components/ui/primitives";
import { Media } from "@/components/ui/media";
import Image from "next/image";
import { BeforeAfterShowcase } from "@/components/site/before-after-showcase";

/** Werkstatt-Einblick vor dem CNC-Bereich. */
const WORKSHOP_IMG = "/images/werkstatt-einfahrt.webp";
import { LazyVideo } from "@/components/home/hero-video";
import { ServiceAccordion } from "@/components/home/service-accordion";
import { Marquee } from "@/components/ui/marquee";
import { HeroTitle } from "@/components/home/hero-title";
import { AblaufStage, type AblaufStep } from "@/components/home/ablauf-stage";
import { ImageMarquee } from "@/components/home/image-marquee";
import { GaugeStats } from "@/components/home/gauge-stats";
import { STOCK_SCENE, STOCK_SERVICE_IMAGES } from "@/content/stock";

/** Ablauf als Works Wheel (21st.dev crafterui) – Ring → Trommel beim Scrollen/Ziehen. */
// Ablauf: eine Limousine im Studio, jeder Schritt mit eigener Kamerafahrt und eigenem Effekt
const ABLAUF: AblaufStep[] = [
  { id: "melden", name: "01 Melden", subtitle: "Fotos hochladen oder anrufen", scene: "melden" },
  { id: "bewerten", name: "02 Bewerten", subtitle: "Schaden prüfen, Kosten klären", scene: "bewerten" },
  { id: "schadenmanagement", name: "03 Schadenmanagement", subtitle: "Unfall gehabt? Wir kümmern uns.", scene: "karosserie" },
  { id: "mechanik", name: "04 Mechanik", subtitle: "Technik & Fahrzeugsicherheit", scene: "mechanik" },
  { id: "lack", name: "05 Lack & Politur", subtitle: "Farbton exakt getroffen", scene: "lack" },
  { id: "felgen", name: "06 Felgen & CNC", subtitle: "Glanzdrehen wie ab Werk", scene: "felgen" },
  { id: "aufbereitung", name: "07 Aufbereitung", subtitle: "Innen & außen wie neu", scene: "aufbereitung" },
  { id: "uebergeben", name: "08 Übergeben", subtitle: "Fertig, sauber, pünktlich", scene: "uebergeben" },
];
import { BusinessList } from "@/components/home/business-list";
import { LocationCard } from "@/components/home/location-card";
// import { Manifesto } from "@/components/home/manifesto"; // Statement-Sektion ausgeblendet
import { CtaBand, FaqSection } from "@/components/site/blocks";
import { StickyCta } from "@/components/site/sticky-cta";
import { DamageProcess, type DamageStep } from "@/components/home/damage-process";
import { getFaqs, getLocations, getPageSeo, getServices } from "@/lib/data";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { BUSINESS_SEGMENTS } from "@/content/site";

const UNS = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;
/** Schadensprozess (Startseite) – Fotos: Unsplash-Lizenz, Symbole: Microsoft Fluent Emoji 3D (MIT). */
const DAMAGE_STEPS: DamageStep[] = [
  { title: "Schadenmeldung", short: "Meldung", text: "Online melden – ohne Kundenkonto, gern mit Fotos vom Schaden.", image: UNS("1762049297259-f9fdd460ec99"), alt: "Beschädigtes Fahrzeug nach einem Unfall", icon: "/images/icons3d/phone.webp" },
  { title: "Schadenaufnahme und Dokumentation", short: "Aufnahme", text: "Wir nehmen den Schaden auf und dokumentieren ihn mit Fotos.", image: UNS("1597328290883-50c5787b7c7e"), alt: "Unfallfahrzeug mit beschädigter Front", icon: "/images/icons3d/camera.webp" },
  { title: "Bewertung", short: "Bewertung", text: "Kalkulation und transparente Einschätzung der Reparatur.", image: UNS("1450101499163-c8848c66ca85"), alt: "Unterlagen werden geprüft und unterschrieben", icon: "/images/icons3d/clipboard.webp" },
  { title: "Abstimmung", short: "Abstimmung", text: "Wir besprechen die nächsten Schritte und den Termin mit Ihnen.", image: UNS("1771340012319-0b4fca008b54"), alt: "Mechaniker im Gespräch in der Werkstatt", icon: "/images/icons3d/handshake.webp" },
  { title: "Reparatur", short: "Reparatur", text: "Fachgerechte Instandsetzung in unserer Werkstatt.", image: UNS("1632605185825-fd583793fa73"), alt: "Karosseriearbeiten an einem Fahrzeug", icon: "/images/icons3d/wrench.webp" },
  { title: "Qualitätskontrolle", short: "Kontrolle", text: "Wir prüfen die ausgeführten Arbeiten vor der Übergabe.", image: UNS("1780558852670-3f49298ecc1f"), alt: "Lackoberfläche wird geprüft und poliert", icon: "/images/icons3d/check.webp" },
  { title: "Fahrzeugübergabe", short: "Übergabe", text: "Sie erhalten Ihr Fahrzeug zurück – bereit für die Straße.", image: UNS("1761014586544-53fe5e1f1e25"), alt: "Übergabe eines Fahrzeugschlüssels", icon: "/images/icons3d/key.webp" },
];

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

        <Container className="@container relative z-10 flex flex-1 flex-col pb-10 sm:pb-14">
          {/* Headline + Aktionen vertikal mittig zwischen Navigation und Kennzahlen (Kundenwunsch 2026-12-09) */}
          <div className="my-auto py-10">
          <HeroTitle className="font-wide hero-h1 leading-[0.92] tracking-[-0.03em] font-semibold uppercase" lines={[titleLines.slice(0, half).join(" "), titleLines.slice(half).join(" ")]} />
          <p className="fade-up mt-6 max-w-2xl font-semiwide text-xl leading-snug font-semibold text-paper sm:text-2xl" style={{ ["--d" as string]: "1000ms" }}>
            Ihr Fahrzeug- und Schadenzentrum in Tamm und Heilbronn.
          </p>
          <p className="fade-up mt-3 max-w-xl text-lg leading-relaxed text-white/75" style={{ ["--d" as string]: "1150ms" }}>
            Professionelle Fahrzeugreparatur, innovative Technologie und Werterhaltung in Tamm und Heilbronn.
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

      {/* ── INTRO / ERFAHRUNG: Titel links, Bild-Laufband rechts (bündig mit dem Titel), Kennzahlen darunter ── */}
      <section className="py-24 sm:py-36" aria-labelledby="intro-title">
        <Container>
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <h2 id="intro-title" className="reveal font-wide display-lg font-semibold uppercase">
                Alles aus <span className="text-chrome">einer Hand.</span>
              </h2>
              <p className="reveal mt-8 max-w-xl text-xl leading-relaxed text-white/70" style={{ ["--d" as string]: "80ms" }}>
                WIRIDA ist ein modernes Fahrzeug- und Schadenzentrum. Wir verbinden moderne Technologie, handwerkliche Präzision und Servicekonzepte, die Ihnen den Alltag leichter
                machen.
              </p>
              <p className="reveal mt-5 max-w-xl text-lg leading-relaxed text-white/55" style={{ ["--d" as string]: "140ms" }}>
                Für Privat- und Geschäftskunden. Für jede Marke, jede Fahrzeugklasse und jeden Fahrzeugwert.
              </p>
              <div className="reveal mt-10" style={{ ["--d" as string]: "200ms" }}>
                <Btn href="/ueber-uns" variant="ghost">
                  Mehr über uns
                </Btn>
              </div>
            </div>
<ImageMarquee
              className="reveal lg:col-span-6"
              top={services.map((x) => ({ src: x.image || STOCK_SERVICE_IMAGES[x.slug as keyof typeof STOCK_SERVICE_IMAGES]?.src || STOCK_SCENE.car, alt: x.imageAlt || x.title, href: `/leistungen/${x.slug}` }))}
              bottom={[
                { src: STOCK_SCENE.car, alt: "Fahrzeug nach der Übergabe" },
                { src: STOCK_SCENE.damage, alt: "Unfallschaden an einem Fahrzeug" },
                { src: STOCK_SCENE.assess, alt: "Schadensbewertung am Fahrzeug" },
                { src: "/images/cnc-felge-nachher-v4.webp", alt: "CNC-glanzgedrehte Felge" },
                { src: STOCK_SCENE.keys, alt: "Schlüsselübergabe" },
                { src: STOCK_SCENE.polish, alt: "Politur einer Motorhaube" },
              ]}
            />
          </div>
          <div className="mt-16 sm:mt-20">
<GaugeStats
              stats={[
                { value: services.length, label: "Geschäftsbereiche", share: 0.62 },
                { value: locations.length || 2, label: locations.length ? `Standorte: ${locations.map((l) => l.city).join(" & ")}` : "Standorte", share: 0.46 },
                { value: 1, label: "Ansprechpartner für alles", share: 0.7 },
              ]}
            />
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

      {/* ── WERKSTATT-BILD: feststehendes Bild, das beim Scrollen durch ein „Fenster“ freigelegt wird ─── */}
      <section data-theme="dark" className="wk-shot relative mb-16 h-[clamp(18rem,48vw,44rem)] w-full bg-ink sm:mb-24" aria-label="Einblick in die Werkstatt">
        <div className="wk-shot-fix">
          <Image src={WORKSHOP_IMG} alt="Fahrzeug vor der beleuchteten Werkstatthalle von WIRIDA" fill sizes="100vw" className="object-cover object-[55%_60%]" />
        </div>
        <div aria-hidden className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink to-transparent" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent" />
      </section>

      {/* ── SCHADENSPROZESS: sieben Stationen als horizontale Scroll-Strecke ─── */}
      <DamageProcess steps={DAMAGE_STEPS} />

      {/* ── CNC-TECHNOLOGIE ──────────────────────────────────── */}
      <BeforeAfterShowcase slug="felgeninstandsetzung-cnc" action={<Btn href="/leistungen/felgeninstandsetzung-cnc">{cnc?.title ?? "Felgeninstandsetzung & CNC"}</Btn>} />

      {/* ── ABLAUF ───────────────────────────────────────────── */}
      <section className="py-24 sm:py-32" aria-labelledby="ablauf-title">
        <Container>
          <SectionTitle title={<span id="ablauf-title">Von der Schadenmeldung bis zur Fahrzeugübergabe</span>} text="Melden Sie uns Ihren Schaden. Wir nehmen ihn auf, besprechen die nächsten Schritte und informieren Sie über den weiteren Ablauf." />
        </Container>
        <Container>
          <AblaufStage items={ABLAUF} label="Ablauf" className="mt-12 sm:mt-16" />
        </Container>
      </section>

      {/* ── BUSINESS (helle, gebürstete Sektion) ─────────────── */}
      <section className="brushed relative overflow-hidden py-24 sm:py-32" aria-labelledby="business-title">
        <Container className="grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            {/* Soft-Hyphen: bricht bei Bedarf als „Geschäfts-/kunden“ statt mitten im Wort */}
            <h2 id="business-title" className="reveal font-wide display-md font-semibold uppercase" style={{ hyphens: "manual", WebkitHyphens: "manual" }}>
              Für Privatkunden und Geschäfts&shy;kunden
            </h2>
            <p className="reveal mt-6 max-w-md text-lg leading-relaxed text-ink/70">
              Wir unterstützen Autohäuser, Flotten und weitere Geschäftskunden bei der Fahrzeugaufbereitung, Reparatur, Werterhaltung und Logistik. Gemeinsam stimmen wir den Leistungsumfang und Ablauf individuell auf Ihren Bedarf ab. Fragen Sie jetzt die passende Leistung für Ihre Fahrzeuge an.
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
          <SectionTitle title={<span id="standorte-title">Unsere Standorte</span>} />
          <div className="mt-14 grid gap-5 md:grid-cols-2">
            {locations.map((l, i) => (
              <LocationCard key={l.slug} l={l} index={i} />
            ))}
          </div>
        </Container>
      </section>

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
