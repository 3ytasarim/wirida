/**
 * Pakete ohne Preise (ui/pricing.tsx) – zurzeit auf keiner Seite eingebunden, ersetzt durch die Vergleiche unten.
 * Die Punkte (items) bleiben leer, bis die Inhalte vom Kunden kommen – die Karte hält den Platz frei.
 * Zum Befüllen nur diese Datei ändern: items: ["Punkt 1", "Punkt 2"]
 */
export type ServicePackage = { id: string; name: string; text: string; items: string[]; cta: string; href: string; featured?: boolean };

export const PRIVATE_PACKAGES: ServicePackage[] = [
  {
    id: "care",
    name: "Care",
    text: "Die gründliche Pflege für zwischendurch.",
    items: [],
    cta: "Paket anfragen",
    href: "/schaden-melden?anliegen=angebot&paket=CARE",
  },
  {
    id: "premium",
    name: "Premium",
    text: "Mehr Glanz und Schutz für den Lack.",
    items: [],
    cta: "Paket anfragen",
    href: "/schaden-melden?anliegen=angebot&paket=PREMIUM",
    featured: true,
  },
  {
    id: "exclusive",
    name: "Exclusive",
    text: "Der volle Umfang für besondere Fahrzeuge.",
    items: [],
    cta: "Paket anfragen",
    href: "/schaden-melden?anliegen=angebot&paket=EXCLUSIVE",
  },
];

export const BUSINESS_PACKAGES: ServicePackage[] = [
  {
    id: "einzelauftrag",
    name: "Einzelauftrag",
    text: "Für den einzelnen Schadenfall oder ein Fahrzeug.",
    items: [],
    cta: "Auftrag anfragen",
    href: "/schaden-melden?anliegen=business&paket=Einzelauftrag",
  },
  {
    id: "partnerschaft",
    name: "Partnerschaft",
    text: "Für die regelmäßige Zusammenarbeit.",
    items: [],
    cta: "Partner werden",
    href: "/schaden-melden?anliegen=business&paket=Partnerschaft",
    featured: true,
  },
  {
    id: "outsourcing",
    name: "Outsourcing",
    text: "Für Prozesse, die Sie ganz abgeben möchten.",
    items: [],
    cta: "Konzept anfragen",
    href: "/schaden-melden?anliegen=business&paket=Outsourcing",
  },
];

/** Auf true setzen, sobald die WIRIDA-App veröffentlicht ist: blendet die App-Zeilen im Vergleich ein. */
export const APP_LIVE = false as boolean;

/* Werkstattvergleich (Texte vom Kunden, 2026-12-29). WIRIDA deckt jede Zeile ab. */
export type Comparison = {
  title: string;
  subtitle: string;
  text: string;
  highlights: { icon: "layers" | "clock" | "wallet"; label: string }[];
  heading: string;
  columns: { label: string; left: string; right: string };
  groups: { title: string; rows: string[] }[];
  legend: { yes: string; maybe: string; note: string };
  closing: { title: string; text: string };
  cta: { label: string; href: string; track: string };
};

const WORKSHOP_COMPARISON: Omit<Comparison, "cta"> = {
  title: "Mehr als eine Werkstatt.",
  subtitle: "Ein Fahrzeug. Ein Ansprechpartner. Alles aus einer Hand.",
  text: "Durch die Bündelung zahlreicher Gewerke und Dienstleistungen bieten wir Ihnen wirtschaftliche Gesamtlösungen, optimierte Arbeitsabläufe und weniger organisatorischen Aufwand.",
  highlights: [
    { icon: "layers", label: "Mehr Leistungen" },
    { icon: "clock", label: "Weniger Aufwand" },
    { icon: "wallet", label: "Kosten sparen" },
  ],
  heading: "Der WIRIDA-Unterschied auf einen Blick.",
  columns: { label: "Ihre Vorteile", left: "Freie Werkstatt", right: "Vertrags­werkstatt" },
  groups: [
    {
      title: "Service & Komfort",
      rows: [
        "Ein Ansprechpartner für sämtliche Arbeiten",
        "Alle beauftragten Leistungen zentral koordiniert",
        "Hol- und Bringservice",
        "Komplette Vorbereitung der Leasingrückgabe",
        "Fahrzeugvorbereitung für den Wiederverkauf",
        "Zentrale Schadendokumentation & Auftragsstatus",
        "Individuelle Betreuung von Autohäusern und Fuhrparks",
        ...(APP_LIVE ? ["Eigene Service-App", "Digitale Schadenmeldung mit Fotoupload", "Digitale Auftragsfreigabe", "Digitaler Abruf des Reparaturstatus"] : []),
      ],
    },
    {
      title: "Wirtschaftliche Vorteile",
      rows: [
        "Kostenvorteile durch Leistungsbündelung",
        "Reduzierung zusätzlicher Transportkosten",
        "Optimierung von Fahrzeugstandzeiten",
        "Weniger organisatorischer Aufwand",
        "Wirtschaftliche Reparatur- statt Austauschlösungen",
        "Gewerkeübergreifende Gesamtkalkulation",
      ],
    },
  ],
  legend: {
    yes: "Bestandteil des Leistungsangebots",
    maybe: "Betriebs- oder auftragsabhängig",
    note: "Der Leistungsumfang anderer Betriebe kann variieren. Kostenvorteile sind auftragsabhängig.",
  },
  closing: { title: "Ein Fahrzeug. Ein Ansprechpartner. Alles aus einer Hand.", text: "WIRIDA – Kompetent. Effizient. Wirtschaftlich." },
};

export const HOME_COMPARISON: Comparison = { ...WORKSHOP_COMPARISON, cta: { label: "Angebot anfragen", href: "/schaden-melden?anliegen=angebot", track: "home-vergleich" } };
export const BUSINESS_COMPARISON: Comparison = { ...WORKSHOP_COMPARISON, cta: { label: "Partner werden", href: "/schaden-melden?anliegen=business", track: "business-vergleich" } };
