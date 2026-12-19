import Image from "next/image";
import type { CSSProperties } from "react";

/**
 * Werkstatttechnik als „Render“-Kacheln: das Bild steht zuerst als kühle Graustufen-
 * Vorschau (wie ein Render-Durchlauf), dann zieht eine Teal-Scan-Kante die fertige,
 * farbige Aufnahme darüber. Danach blenden HUD-Messwerte ein; ein Lichtschimmer läuft
 * in Abständen über das Bild. Reines CSS über .reveal → .is-in; ohne Bewegung bei
 * prefers-reduced-motion.
 */

type Tool = { id: string; title: string; text: string; alt: string; file?: string; featured?: boolean; hud?: [string, string][] };

const TOOLS: Tool[] = [
  {
    id: "achsvermessung",
    title: "Achs­vermessung",
    text: "Spur und Sturz werden mit einem kamerabasierten Messsystem erfasst und nach Herstellervorgabe eingestellt.",
    alt: "Fahrzeug auf einem 3D-Achsvermessungsstand mit Messkameras und Radzielen",
    featured: true,
    hud: [
      ["Spur VA", "0°08′"],
      ["Sturz", "−0°42′"],
      ["Status", "OK"],
    ],
  },
  {
    id: "adas",
    title: "ADAS-Kalibrierung",
    text: "Kamera- und Radarsysteme werden nach Reparatur oder Scheibentausch mit Kalibriertafeln neu ausgerichtet.",
    alt: "Fahrzeug vor einem ADAS-Kalibrierrahmen mit Zieltafel",
    featured: true,
    hud: [
      ["Kamera", "kalibriert"],
      ["Radar", "kalibriert"],
    ],
  },
  { id: "hebebuehne", title: "Hebebühnen", text: "Freier Zugang zu Fahrwerk, Bremsen und Unterboden.", alt: "Fahrzeug auf einer Zwei-Säulen-Hebebühne" },
  { id: "diagnose", title: "Diagnosegeräte", text: "Fehlerspeicher auslesen, Messwerte prüfen, Systeme codieren.", alt: "Diagnosetablet mit OBD-Stecker" },
  { id: "klima", title: "Klimaservice", text: "Kältemittel absaugen, prüfen und neu befüllen.", alt: "Klimaservicegerät an einem Fahrzeug" },
  { id: "techniker", file: "techniker-wirida-v2", title: "Techniker", text: "Geschulte Fachleute, die jeden Schritt dokumentieren.", alt: "WIRIDA-Techniker mit Schürze prüft ein Fahrzeug am Tablet" },
];

function Card({ t, i }: { t: Tool; i: number }) {
  const src = `/images/werkstatt/${t.file ?? t.id}.webp`;
  const sizes = t.featured ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw";
  return (
    <li className={`wt reveal ${t.featured ? "is-feat" : ""}`} style={{ "--d": `${i * 140}ms`, "--k": i } as CSSProperties}>
      <div className="wt-stage">
        <Image src={src} alt="" aria-hidden fill sizes={sizes} className="wt-pre" />
        <div className="wt-s">
          <Image src={src} alt={t.alt} fill sizes={sizes} className="wt-img" />
        </div>
        <span aria-hidden className="wt-shine" />
        <span aria-hidden className="wt-scan" />
        <span aria-hidden className="wt-corners" />
        {t.hud && (
          <dl className="wt-hud">
            {t.hud.map(([k, v], j) => (
              <div key={k} style={{ "--j": j } as CSSProperties}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className="wt-meta">
        <div className="flex items-center gap-3">
          <span className="wt-no">{String(i + 1).padStart(2, "0")}</span>
          {t.featured && <span className="wt-tag">Im Fokus</span>}
        </div>
        <h3 className="mt-3 font-wide text-lg font-semibold uppercase" style={{ hyphens: "manual" }}>
          {t.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-white/60">{t.text}</p>
      </div>
    </li>
  );
}

export function WorkshopTools({ className }: { className?: string }) {
  const feat = TOOLS.filter((t) => t.featured);
  const rest = TOOLS.filter((t) => !t.featured);
  return (
    <div className={`wt-grid reveal ${className ?? ""}`}>
      <ul className="grid gap-4 md:grid-cols-2">
        {feat.map((t, i) => (
          <Card key={t.id} t={t} i={i} />
        ))}
      </ul>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rest.map((t, i) => (
          <Card key={t.id} t={t} i={i + feat.length} />
        ))}
      </ul>
    </div>
  );
}
