import type { ReactNode } from "react";
import { Camera, ClipboardCheck, Cpu, Droplets, Gauge, Hammer,  PaintBucket, ScanLine, ShieldCheck, Snowflake, Sparkles, Wrench, type LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/primitives";
import { BeforeAfter } from "@/components/ui/before-after";
import { RenderFeatures } from "@/components/home/render-features";

type Showcase = { lead: string; accent: string; text: string; features: { icon: LucideIcon; label: string }[] };

/**
 * Vorher-Nachher-Sektion (Felge als ziehbarer Regler) – Startseite und Leistungsseiten.
 * Überschrift und Merkmale je Leistung; Mechanik und Mobilität haben bewusst keine.
 */
export const SHOWCASE: Record<string, Showcase> = {
  "felgeninstandsetzung-cnc": {
    lead: "Felgen\u00adinstand\u00adsetzung",
    accent: "mit CNC-Technik",
    text: "Wir prüfen den Zustand Ihrer Felgen und klären, welche Aufbereitung für die jeweilige Oberfläche infrage kommt.",
    features: [
      { icon: ScanLine, label: "Digitale Konturerfassung" },
      { icon: Cpu, label: "CNC-gesteuertes Abdrehen" },
      { icon: Gauge, label: "Diamond Cut wie ab Werk" },
      { icon: ShieldCheck, label: "Klarlack-Schutzschicht" },
    ],
  },
  "karosserie-lack": {
    lead: "Karosserie & Lack",
    accent: "wieder in Form",
    text: "Wir begutachten den Schaden an Karosserie und Lack und stimmen die notwendigen Reparaturschritte mit Ihnen ab.",
    features: [
      { icon: ScanLine, label: "Schadenaufnahme und Begutachtung" },
      { icon: Hammer, label: "Karosserieinstandsetzung" },
      { icon: PaintBucket, label: "Farbtonabstimmung und Lackierung" },
      { icon: ShieldCheck, label: "Qualitätskontrolle vor der Übergabe" },
    ],
  },
  "smart-repair": {
    lead: "Smart Repair",
    accent: "für kleine Schäden",
    text: "Senden Sie uns Fotos – wir prüfen, ob sich der Schaden örtlich begrenzt und gezielt beheben lässt.",
    features: [
      { icon: Camera, label: "Erste Einschätzung per Foto" },
      { icon: PaintBucket, label: "Spot Repair" },
      { icon: Hammer, label: "Lackschadenfreies Ausbeulen" },
      { icon: ShieldCheck, label: "Werterhaltung für Ihr Fahrzeug" },
    ],
  },
  "fahrzeugaesthetik-werterhaltung": {
    lead: "Aufbereitung",
    accent: "mit sichtbarem Ergebnis",
    text: "Wir prüfen Lack, Oberflächen und Materialien und stimmen die Aufbereitung auf den Zustand Ihres Fahrzeugs ab.",
    features: [
      { icon: Sparkles, label: "Lackkorrektur" },
      { icon: ShieldCheck, label: "Keramikversiegelung" },
      { icon: Snowflake, label: "Trockeneisreinigung" },
      { icon: Droplets, label: "Innen- und Außenaufbereitung" },
    ],
  },
  schadenmanagement: {
    lead: "Vom Schaden",
    accent: "bis zur Übergabe",
    text: "Ein Ansprechpartner von der Schadenaufnahme bis zur Fahrzeugübergabe – wir koordinieren den Reparaturablauf für Sie.",
    features: [
      { icon: Camera, label: "Schadenaufnahme mit Fotodokumentation" },
      { icon: ClipboardCheck, label: "Bewertung und Abstimmung" },
      { icon: Wrench, label: "Koordination der Reparatur" },
      { icon: ShieldCheck, label: "Qualitätskontrolle vor der Übergabe" },
    ],
  },
};

const PAIRS = new Set(["karosserie-lack", "smart-repair", "fahrzeugaesthetik-werterhaltung", "schadenmanagement"]);

export function BeforeAfterShowcase({ slug, action }: { slug: string; action?: ReactNode }) {
  const c = SHOWCASE[slug];
  if (!c) return null;
  const id = `ba-${slug}-title`;
  // Felgen-Seite und Startseite: Felge; übrige Leistungen: eigenes Vorher-Nachher-Paar
  const pair = PAIRS.has(slug)
    ? { before: `/images/vorher-nachher/${slug}-vorher.webp`, after: `/images/vorher-nachher/${slug}-nachher.webp` }
    : { before: "/images/cnc-felge-vorher-v4.webp", after: "/images/cnc-felge-nachher-v4.webp" };
  const title = `${c.lead.replace(/\u00ad/g, "")} ${c.accent}`;
  const head = (
    <div className="pointer-events-auto max-w-xl">
      <h2 id={id} className="reveal font-wide display-lg font-semibold uppercase" style={{ hyphens: "manual", WebkitHyphens: "manual" }}>
        {c.lead} <span className="text-chrome">{c.accent}</span>
      </h2>
      <p className="reveal mt-8 text-lg leading-relaxed text-white/75">{c.text}</p>
      <RenderFeatures className="mt-10" items={c.features} />
      {action && <div className="reveal mt-10">{action}</div>}
    </div>
  );

  // Fotos (Karosserie, Smart Repair …): gerahmte Vergleichskarte rechts neben dem Text, nichts läuft über
  if (PAIRS.has(slug))
    return (
      <section data-theme="dark" className="relative isolate overflow-hidden bg-ink py-20 sm:py-28" aria-labelledby={id}>
        <Container className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">{head}</div>
          <div className="reveal lg:col-span-6">
            <BeforeAfter className="ba-frame" before={pair.before} after={pair.after} title={title} />
          </div>
        </Container>
      </section>
    );

  return (
    <section data-theme="dark" className="relative isolate overflow-hidden bg-ink" aria-labelledby={id}>
      {/* Hintergrund: Felge als ziehbarer Vorher-Nachher-Regler (links beschädigt, rechts aufbereitet) */}
      <div className="relative aspect-[5/4] w-full sm:aspect-[16/10] lg:absolute lg:inset-y-0 lg:-right-[5%] lg:w-[62%] lg:aspect-auto">
        <BeforeAfter fill before={pair.before} after={pair.after} title={title} />
        <div aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-ink via-transparent via-25% to-transparent lg:bg-gradient-to-r lg:from-ink lg:via-transparent lg:via-30%" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 h-24 bg-gradient-to-b from-ink to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden h-32 bg-gradient-to-t from-ink to-transparent lg:block" />
      </div>
      <Container className="pointer-events-none relative z-30 pt-6 pb-24 sm:pb-32 lg:flex lg:min-h-[44rem] lg:items-center lg:py-20">
        {head}
      </Container>
    </section>
  );
}
