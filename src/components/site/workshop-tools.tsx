import Image from "next/image";
import type { CSSProperties } from "react";

/**
 * Einzelleistungen als „Render“-Kacheln: das Bild steht zuerst als kühle Graustufen-
 * Vorschau (wie ein Render-Durchlauf), dann zieht eine Teal-Scan-Kante die fertige,
 * farbige Aufnahme darüber. Danach blenden HUD-Messwerte ein; ein Lichtschimmer läuft
 * in Abständen über das Bild. Reines CSS über .reveal → .is-in; ohne Bewegung bei
 * prefers-reduced-motion.
 */

type Tool = { id: string; title: string; text: string; alt: string; file?: string; featured?: boolean; hud?: [string, string][]; hudLow?: boolean };

const MECHANIK: Tool[] = [
  {
    id: "achsvermessung",
    title: "Achs­vermessung",
    text: "Fahrwerksgeometrie prüfen, etwa nach einem Unfall oder bei ungleichmäßigem Reifenverschleiß.",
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
    file: "wirida/adas",
    title: "ADAS-Kalibrierung",
    text: "Kamera- und Radarsysteme werden nach Reparatur oder Scheibentausch mit Kalibriertafeln neu ausgerichtet.",
    alt: "WIRIDA-Techniker kalibriert Fahrerassistenzsysteme vor einer Kalibriertafel",
    featured: true,
    hud: [
      ["Kamera", "kalibriert"],
      ["Radar", "kalibriert"],
    ],
  },
  { id: "hebebuehne", title: "Wartung und Reparatur", text: "Anstehende Arbeiten, abgestimmt auf Ihr Fahrzeug.", alt: "Fahrzeug auf einer Zwei-Säulen-Hebebühne" },
  { id: "diagnose", title: "Fahrzeug­diagnose & Prüf­dienst­leistungen", text: "Relevante Fehler auslesen und mögliche Ursachen prüfen.", alt: "Diagnosetablet mit OBD-Stecker" },
  { id: "klima", title: "Klima­service", text: "Funktion der Klimaanlage prüfen und den Servicebedarf klären.", alt: "Klimaservicegerät an einem Fahrzeug" },
  { id: "mechanik", file: "wirida/mechanik", title: "Kfz-Mechanik", text: "Mechanische Bauteile prüfen und den Reparaturbedarf mit Ihnen besprechen.", alt: "WIRIDA-Techniker arbeitet am offenen Motorraum" },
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
    file: "wirida/lackierkabine-2", hudLow: true,
    title: "Fahrzeug­lackierung",
    text: "Fläche vorbereiten, Farbton auf Ihr Fahrzeug abstimmen und den neuen Lackaufbau auftragen.",
    alt: "Lackierer in der Lackierkabine an einem abgeklebten Fahrzeug",
    featured: true,
    hud: [
      ["Farbton", "abgestimmt"],
      ["Kabine", "bereit"],
    ],
  },
  {
    id: "karosserie",
    file: "wirida/karosserieinstandsetzung",
    title: "Karosserie­instand­setzung",
    text: "Beschädigte Karosserieteile prüfen, ausrichten und für den Lack vorbereiten.",
    alt: "WIRIDA-Techniker richtet einen beschädigten Kotflügel",
  },
  {
    id: "hagel",
    file: "wirida/hagelschaden",
    title: "Hagel­schaden",
    text: "Dellen unter Streifenlicht sichtbar machen und das passende Verfahren wählen.",
    alt: "WIRIDA-Techniker prüft eine Motorhaube unter Lichtstreifen auf Hageldellen",
  },
  {
    id: "autoglas",
    file: "wirida/autoglas",
    title: "Autoglas & Assistenz­systeme",
    text: "Glasschaden prüfen und klären, ob danach eine Kalibrierung nötig ist.",
    alt: "WIRIDA-Techniker setzt eine Windschutzscheibe ein",
  },
];

const SMART_REPAIR: Tool[] = [
  {
    id: "spot-repair",
    file: "wirida/spot", hudLow: true,
    title: "Spot Repair",
    text: "Kleine, örtlich begrenzte Lackschäden je nach Zustand gezielt bearbeiten statt das ganze Teil zu lackieren.",
    alt: "Lackierer bearbeitet eine kleine Stelle an einem abgedeckten Fahrzeug",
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
    file: "wirida/smart-repair-leder",
    title: "Leder­reparatur",
    text: "Kratzer, Abrieb und kleine Schäden an Lederoberflächen bearbeiten.",
    alt: "WIRIDA-Techniker repariert einen Ledersitz",
  },
  {
    id: "innenraum-reparatur",
    title: "Innenraum­reparatur",
    text: "Schäden an Verkleidungen, Sitzen und weiteren Oberflächen beheben.",
    alt: "Fahrzeuginnenraum mit gelöster Türverkleidung und Demontagewerkzeug",
  },
  {
    id: "felgen-cnc",
    file: "wirida/cnc-felgeninstandsetzung",
    title: "Felgen & CNC",
    text: "Glanzgedrehte Felgen auf der CNC-Drehmaschine optisch aufbereiten.",
    alt: "WIRIDA-Techniker bedient eine CNC-Maschine mit eingespannter Felge",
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
    file: "wirida/aufbereitung",
    title: "Außen­aufbereitung",
    text: "Aufbereitung und Pflege von Lack und Außenflächen.",
    alt: "Fahrzeug mit Reinigungsschaum bei der Aufbereitung",
  },
  {
    id: "trockeneis",
    file: "wirida/trockeneis",
    title: "Trockeneis­reinigung",
    text: "Geeignete Oberflächen nach vorheriger Prüfung schonend reinigen.",
    alt: "WIRIDA-Techniker reinigt ein Fahrzeug auf der Hebebühne mit Trockeneis",
  },
  {
    id: "leder-pflege",
    title: "Leder­reinigung & Reparatur",
    text: "Leder pflegen und geeignete Schadstellen gezielt bearbeiten.",
    alt: "Cognacfarbener Ledersitz, zur Hälfte gereinigt, mit Bürste",
  },
];

const FOLIERUNG: Tool[] = [
  {
    id: "ppf",
    file: "wirida/ppf-folierung",
    title: "Lackschutz­folie (PPF)",
    text: "Transparente Folie zum Schutz ausgewählter Lackflächen.",
    alt: "WIRIDA-Techniker bringt Lackschutzfolie auf einer Fronthaube an",
    featured: true,
    hud: [
      ["Folie", "transparent"],
      ["Originallack", "geschützt"],
    ],
  },
  {
    id: "folierung",
    file: "wirida/fahrzeugfolierung",
    title: "Fahrzeug­folierung",
    text: "Neue Farbe oder Oberfläche durch Folie statt Lack.",
    alt: "WIRIDA-Techniker foliert eine Motorhaube",
    featured: true,
    hud: [
      ["Oberfläche", "matt"],
      ["Verklebung", "läuft"],
    ],
  },
];

const SCHADEN: Tool[] = [
  {
    id: "aufnahme",
    file: "wirida/schadenmanagement",
    title: "Schaden­aufnahme & Bewertung",
    text: "Fotodokumentation, Kalkulation und transparente Einschätzung.",
    alt: "WIRIDA-Techniker nimmt einen Schaden am Tablet auf",
    featured: true,
    hud: [
      ["Fotos", "erfasst"],
      ["Kalkulation", "läuft"],
    ],
  },
  {
    id: "abwicklung",
    title: "Schaden­abwicklung",
    text: "Wir übernehmen die Kommunikation mit allen Beteiligten.",
    alt: "Tablet, Telefon und Headset auf einem Tisch vor einem beschädigten Fahrzeug",
    featured: true,
    hud: [
      ["Ansprechpartner", "1"],
      ["Status", "abgestimmt"],
    ],
  },
  {
    id: "koordination",
    file: "werkstatt/karosserie",
    title: "Koordination der Reparatur",
    text: "Ein Ablauf, ein Terminplan, ein Ansprechpartner.",
    alt: "Gespachteltes Seitenteil mit Zughammer und Karosseriewerkzeug",
  },
  {
    id: "partner",
    title: "Vermittlung an Partner­betriebe",
    text: "Geprüfte Partner für Leistungen außerhalb unseres Hauses.",
    alt: "Drei beleuchtete Werkstattplätze, durch Lichtlinien verbunden",
  },
  {
    id: "versicherung",
    file: "werkstatt/unfall",
    title: "Versicherungs­abwicklung",
    text: "Hilfe bei Haftpflicht-, Kasko- und Leasingschäden.",
    alt: "Beschädigtes Fahrzeug bei der Vermessung in der Werkstatt",
  },
];

const MOBILITAET: Tool[] = [
  {
    id: "transport",
    file: "wirida/abschleppwagen",
    title: "Fahrzeug­transport",
    text: "Transport auch unabhängig von einer Reparatur bei WIRIDA.",
    alt: "Fahrzeug wird auf einem WIRIDA-Transporter gesichert",
    featured: true,
    hud: [
      ["Ladung", "gesichert"],
      ["Route", "geplant"],
    ],
  },
  {
    id: "holbring",
    file: "wirida/hol-und-bringservice",
    title: "Hol- und Bring­service",
    text: "Abholung und Rückgabe zum vereinbarten Termin, nach Absprache.",
    alt: "WIRIDA-Transporter mit geladenem Kundenfahrzeug",
    featured: true,
    hud: [
      ["Abholung", "bestätigt"],
      ["Rückgabe", "geplant"],
    ],
  },
  {
    id: "vermietung",
    title: "Fahrzeug­vermietung",
    text: "Ein Fahrzeug für Ihren Zeitraum anfragen. Wir prüfen die Verfügbarkeit.",
    alt: "Vier Fahrzeuge verschiedener Klassen nebeneinander",
  },
  {
    id: "ersatz",
    title: "Ersatz­mobilität",
    text: "Mobil bleiben, während Ihr Fahrzeug bei uns ist.",
    alt: "Fahrzeugschlüssel auf einem Tisch, dahinter ein bereitstehendes Fahrzeug",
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
    eyebrow: "Mechanik & Fahrzeugtechnik",
    title: "Geprüft. Eingestellt. Repariert.",
    text: "Von der Diagnose bis zur Kalibrierung – die Leistungen unserer Werkstatt im Einzelnen.",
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
    text: "Von der Politur bis zur Versiegelung: abgestimmt auf Zustand und Nutzung Ihres Fahrzeugs.",
    tools: AESTHETIK,
  },
  fahrzeugfolierung: {
    eyebrow: "Folie & Schutz",
    title: "Schutz drauf. Look neu.",
    text: "Transparent zum Schutz des Originallacks oder farbig für eine neue Optik.",
    tools: FOLIERUNG,
  },
  schadenmanagement: {
    eyebrow: "Schadenmanagement",
    title: "Ein Schaden. Ein Ansprechpartner.",
    text: "Aufnehmen, abstimmen, koordinieren – wir begleiten Ihren Schadenfall bis zur Übergabe.",
    tools: SCHADEN,
  },
  "mobilitaet-fahrzeugservice": {
    eyebrow: "Mobilität",
    title: "Ihr Auto bewegt. Sie mobil.",
    text: "Transport, Abholung, Miet- und Ersatzfahrzeug – abgestimmt auf Ihren Termin.",
    tools: MOBILITAET,
  },
};

function Card({ t, i, cols }: { t: Tool; i: number; cols: number }) {
  // file mit Ordner („wirida/…“) = Bild aus diesem Ordner, sonst /images/werkstatt
  const f = t.file ?? t.id;
  const src = f.includes("/") ? `/images/${f}.webp` : `/images/werkstatt/${f}.webp`;
  const sizes = t.featured ? "(min-width: 768px) 50vw, 100vw" : `(min-width: 1024px) ${Math.round(100 / cols)}vw, (min-width: 640px) 50vw, 100vw`;
  return (
    <li className={`wt reveal ${t.featured ? "is-feat" : cols === 2 ? "is-wide" : ""}`} style={{ "--d": `${i * 140}ms`, "--k": i } as CSSProperties}>
      <div className="wt-stage">
        <Image src={src} alt="" aria-hidden fill sizes={sizes} className="wt-pre" />
        <div className="wt-s">
          <Image src={src} alt={t.alt} fill sizes={sizes} className="wt-img" />
        </div>
        <span aria-hidden className="wt-shine" />
        <span aria-hidden className="wt-scan" />
        <span aria-hidden className="wt-corners" />
        {t.hud && (
          <dl className={`wt-hud ${t.file?.startsWith("wirida/") ? "is-photo" : ""} ${t.hudLow ? "is-low" : ""}`}>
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
  // 2 kleine Kacheln: zwei Spalten, 3 oder 6: drei, sonst vier – so bleibt keine Reihe halb leer
  const cols = rest.length === 2 ? 2 : rest.length % 3 === 0 ? 3 : 4;
  return (
    <div className={`wt-grid reveal ${className ?? ""}`}>
      <ul className="grid gap-4 md:grid-cols-2">
        {feat.map((t, i) => (
          <Card key={t.id} t={t} i={i} cols={2} />
        ))}
      </ul>
      {rest.length > 0 && (
        <ul className={`mt-4 grid gap-4 sm:grid-cols-2 ${cols === 2 ? "" : cols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {rest.map((t, i) => (
            <Card key={t.id} t={t} i={i + feat.length} cols={cols} />
          ))}
        </ul>
      )}
    </div>
  );
}
