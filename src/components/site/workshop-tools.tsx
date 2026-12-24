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

const MECHANIK: Tool[] = [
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
  { id: "diagnose", title: "Diagnose­geräte", text: "Fehlerspeicher auslesen, Messwerte prüfen, Systeme codieren.", alt: "Diagnosetablet mit OBD-Stecker" },
  { id: "klima", title: "Klima­service", text: "Kältemittel absaugen, prüfen und neu befüllen.", alt: "Klimaservicegerät an einem Fahrzeug" },
  { id: "techniker", file: "techniker-wirida-v2", title: "Techniker", text: "Geschulte Fachleute, die jeden Schritt dokumentieren.", alt: "WIRIDA-Techniker mit Schürze prüft ein Fahrzeug am Tablet" },
];

/** HUD-Angaben sind reine Bildgestaltung, keine Messwerte eines echten Auftrags. */
const KAROSSERIE: Tool[] = [
  {
    id: "unfall",
    title: "Unfall­instand­setzung",
    text: "Schaden erfassen, Karosserie vermessen und die nötigen Reparaturschritte mit Ihnen abstimmen.",
    alt: "Beschädigtes Fahrzeug auf einer Richtbank mit Laser-Vermessung",
    featured: true,
    hud: [
      ["Schaden", "erfasst"],
      ["Vermessung", "läuft"],
    ],
  },
  {
    id: "lackierung",
    title: "Fahrzeug­lackierung",
    text: "Fläche vorbereiten, Farbton auf Ihr Fahrzeug abstimmen und den neuen Lackaufbau auftragen.",
    alt: "Abgeklebtes Fahrzeug in der Lackierkabine mit Lackierpistole",
    featured: true,
    hud: [
      ["Farbton", "abgestimmt"],
      ["Kabine", "bereit"],
    ],
  },
  {
    id: "karosserie",
    title: "Karosserie­instand­setzung",
    text: "Beschädigte Karosserieteile prüfen, ausrichten und für den Lack vorbereiten.",
    alt: "Gespachteltes Seitenteil mit Zughammer und Karosseriewerkzeug",
  },
  {
    id: "hagel",
    title: "Hagel­schaden",
    text: "Dellen unter Streifenlicht sichtbar machen und das passende Verfahren wählen.",
    alt: "Motorhaube mit Hageldellen unter einer Streifenlicht-Lampe",
  },
  {
    id: "autoglas",
    title: "Autoglas & Assistenz­systeme",
    text: "Glasschaden prüfen und klären, ob danach eine Kalibrierung nötig ist.",
    alt: "Windschutzscheibe mit Saughebern über einem Fahrzeug, Kamera im Scheibenkopf",
  },
];

const SMART_REPAIR: Tool[] = [
  {
    id: "spot-repair",
    title: "Spot Repair",
    text: "Kleine, örtlich begrenzte Lackschäden je nach Zustand gezielt bearbeiten statt das ganze Teil zu lackieren.",
    alt: "Abgeklebte Stoßfängerecke mit kleiner Lackierpistole und Trocknungslampe",
    featured: true,
    hud: [
      ["Fläche", "begrenzt"],
      ["Trocknung", "läuft"],
    ],
  },
  {
    id: "ausbeulen",
    title: "Lackschadenfreies Ausbeulen",
    text: "Geeignete Dellen von außen oder innen herausarbeiten – der Originallack kann dabei erhalten bleiben.",
    alt: "Delle in einer Fahrzeugtür mit Zugwerkzeug unter Streifenlicht",
    featured: true,
    hud: [
      ["Delle", "lokalisiert"],
      ["Originallack", "intakt"],
    ],
  },
  {
    id: "kunststoff",
    title: "Kunststoff­reparatur",
    text: "Risse und Bruchstellen an Kunststoffteilen prüfen und instand setzen.",
    alt: "Gerissener Stoßfänger auf einem Reparaturständer mit Kunststoff-Schweißgerät",
  },
  {
    id: "leder-reparatur",
    title: "Leder­reparatur",
    text: "Kratzer, Abrieb und kleine Schäden an Lederoberflächen bearbeiten.",
    alt: "Ledersitz mit Abriebstelle, Spachtel und Lederfarben",
  },
  {
    id: "innenraum-reparatur",
    title: "Innenraum­reparatur",
    text: "Schäden an Verkleidungen, Sitzen und weiteren Oberflächen beheben.",
    alt: "Fahrzeuginnenraum mit gelöster Türverkleidung und Demontagewerkzeug",
  },
  {
    id: "felgen-cnc",
    title: "Felgen & CNC",
    text: "Glanzgedrehte Felgen auf der CNC-Drehmaschine optisch aufbereiten.",
    alt: "Aluminiumfelge in einer CNC-Drehmaschine",
  },
];

const AESTHETIK: Tool[] = [
  {
    id: "lackkorrektur",
    title: "Lack­korrektur",
    text: "Feine Kratzer und Hologramme je nach Lackzustand maschinell auspolieren.",
    alt: "Motorhaube mit Poliermaschine, halb matt und halb hochglänzend",
    featured: true,
    hud: [
      ["Hologramme", "reduziert"],
      ["Politur", "läuft"],
    ],
  },
  {
    id: "keramik",
    title: "Keramik­versiegelung",
    text: "Eine Beschichtung auf dem Lack, die die Pflege der Oberfläche erleichtern kann.",
    alt: "Wassertropfen auf versiegeltem Fahrzeuglack",
    featured: true,
    hud: [
      ["Schicht", "aufgetragen"],
      ["Abperlen", "geprüft"],
    ],
  },
  {
    id: "innenraum",
    title: "Innenraum­aufbereitung",
    text: "Gezielte Reinigung und Pflege aller Innenraumoberflächen.",
    alt: "Gereinigter Innenraum mit Pinsel, Mikrofasertuch und Saugdüse",
  },
  {
    id: "aussen",
    title: "Außen­aufbereitung",
    text: "Aufbereitung und Pflege von Lack und Außenflächen.",
    alt: "Fahrzeug unter Schaum in der Waschhalle",
  },
  {
    id: "ppf",
    title: "Lackschutz­folie (PPF)",
    text: "Transparente Folie zum Schutz ausgewählter Lackflächen.",
    alt: "Transparente Schutzfolie wird auf einen Kotflügel aufgezogen",
  },
  {
    id: "folierung",
    title: "Fahrzeug­folierung",
    text: "Neue Farbe oder Oberfläche durch Folie statt Lack.",
    alt: "Fahrzeug, zur Hälfte mit türkisfarbener Folie beklebt",
  },
  {
    id: "trockeneis",
    title: "Trockeneis­reinigung",
    text: "Geeignete Oberflächen nach vorheriger Prüfung schonend reinigen.",
    alt: "Trockeneisstrahl reinigt Radhaus und Fahrwerk",
  },
  {
    id: "leder-pflege",
    title: "Leder­reinigung & Reparatur",
    text: "Leder pflegen und geeignete Schadstellen gezielt bearbeiten.",
    alt: "Cognacfarbener Ledersitz, zur Hälfte gereinigt, mit Bürste",
  },
];

type Section = { eyebrow: string; title: string; text: string; tools: Tool[] };

/** Leistungsseiten mit Render-Kacheln (Slug → Überschrift und Kacheln). */
export const WORKSHOP_SECTIONS: Record<string, Section> = {
  "karosserie-lack": {
    eyebrow: "Karosserie & Lack",
    title: "In Form gebracht. Farbton getroffen.",
    text: "Vermessen, ausrichten, lackieren – die Arbeitsschritte hinter einer sauberen Instandsetzung.",
    tools: KAROSSERIE,
  },
  "mechanik-fahrzeugtechnik": {
    eyebrow: "Werkstatttechnik",
    title: "Echte Technik. Präzise eingestellt.",
    text: "Hebebühnen, Diagnose- und Klimaservicegeräte, Kalibrierausrüstung – und Techniker, die damit arbeiten.",
    tools: MECHANIK,
  },
  "smart-repair": {
    eyebrow: "Smart Repair",
    title: "Kleiner Eingriff. Gezielt gesetzt.",
    text: "Lack, Blech, Kunststoff, Leder und Felge – bearbeitet wird nur, was wirklich beschädigt ist.",
    tools: SMART_REPAIR,
  },
  "fahrzeugaesthetik-werterhaltung": {
    eyebrow: "Aufbereitung & Schutz",
    title: "Glanz, der bleibt. Schutz, der passt.",
    text: "Von der Politur bis zur Folie: abgestimmt auf Zustand und Nutzung Ihres Fahrzeugs.",
    tools: AESTHETIK,
  },
};

function Card({ t, i, cols }: { t: Tool; i: number; cols: number }) {
  const src = `/images/werkstatt/${t.file ?? t.id}.webp`;
  const sizes = t.featured ? "(min-width: 768px) 50vw, 100vw" : `(min-width: 1024px) ${cols === 3 ? 33 : 25}vw, (min-width: 640px) 50vw, 100vw`;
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

export function WorkshopTools({ tools, className }: { tools: Tool[]; className?: string }) {
  const feat = tools.filter((t) => t.featured);
  const rest = tools.filter((t) => !t.featured);
  // 3 oder 6 kleine Kacheln: drei Spalten, sonst vier – so bleibt keine Reihe halb leer
  const cols = rest.length % 3 === 0 ? 3 : 4;
  return (
    <div className={`wt-grid reveal ${className ?? ""}`}>
      <ul className="grid gap-4 md:grid-cols-2">
        {feat.map((t, i) => (
          <Card key={t.id} t={t} i={i} cols={2} />
        ))}
      </ul>
      <ul className={`mt-4 grid gap-4 sm:grid-cols-2 ${cols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
        {rest.map((t, i) => (
          <Card key={t.id} t={t} i={i + feat.length} cols={cols} />
        ))}
      </ul>
    </div>
  );
}
