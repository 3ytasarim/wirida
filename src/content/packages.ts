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

/* Vergleiche (Texte vom Kunden, 2026-12-24). WIRIDA deckt jede Zeile ab. */
export type Comparison = {
  title: string;
  text: string;
  columns: { left: string; wirida: string; right: string };
  rows: { label: string; left: string; right: string }[];
  cta: { label: string; href: string; track: string };
};

export const HOME_COMPARISON: Comparison = {
  title: "Ein Partner für Ihren Fahrzeugservice.",
  text: "Von der Abholung bis zur Rückgabe. Mit einem festen Ansprechpartner für Einzelaufträge und laufende Zusammenarbeit.",
  columns: { left: "Freie Werkstatt", wirida: "WIRIDA Business", right: "Mehrere Fachbetriebe" },
  rows: [
    { label: "Ein Ansprechpartner für alle Leistungen", left: "Kontakt zur Werkstatt", right: "Kontakt pro Fachbetrieb" },
    { label: "Reparatur, Lack & Aufbereitung aus einer Hand", left: "Werkstattleistungen, teils mit Partnern", right: "Aufträge an spezialisierte Betriebe" },
    { label: "Schadendokumentation mit Fotos, Kalkulation & Status", left: "Dokumentation zum Werkstattauftrag", right: "Rückmeldungen pro Betrieb" },
    { label: "Regelmäßiger Hol- & Bringservice", left: "Abholung auf Anfrage", right: "Transporte einzeln koordinieren" },
    { label: "Vorbereitung von Leasingrückgaben", left: "Reparaturen nach Auftrag", right: "Reparatur und Aufbereitung separat buchen" },
    { label: "Planbare Kapazitäten für laufende Aufträge", left: "Termine pro Auftrag", right: "Kapazitäten pro Betrieb abstimmen" },
  ],
  cta: { label: "Angebot anfragen", href: "/schaden-melden?anliegen=angebot", track: "home-vergleich" },
};

export const BUSINESS_COMPARISON: Comparison = {
  title: "Ihr Partner für Fahrzeugservice.",
  text: "Ein Ansprechpartner für Autohäuser, Flotten und Werkstätten.",
  columns: { left: "Freie Werkstatt", wirida: "WIRIDA Business", right: "Fachbetrieb" },
  rows: [
    { label: "Reparatur, Lack & Aufbereitung", left: "Werkstattservice, teils über Partner", right: "Spezialisierte Leistungen" },
    { label: "Schadendokumentation", left: "Zum Werkstattauftrag", right: "Zur eigenen Leistung" },
    { label: "Regelmäßiger Hol- & Bringservice", left: "Abholung auf Anfrage", right: "Transport separat planbar" },
    { label: "Vorbereitung von Leasingrückgaben", left: "Reparatur nach Auftrag", right: "Etwa Aufbereitung oder Smart Repair" },
    { label: "Kapazität für laufende Aufträge", left: "Termin pro Auftrag", right: "Aufträge im eigenen Fachbereich" },
  ],
  cta: { label: "Partner werden", href: "/schaden-melden?anliegen=business", track: "business-vergleich" },
};
