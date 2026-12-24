/** Feste Seiten, Navigation und Ausgangsinhalte (Seed). */

export const BRAND = {
  name: "WIRIDA",
  legalName: "WIRIDA GmbH",
  slogan: "WIR RICHTEN DEIN AUTO.",
  claim: "Ihr Fahrzeug- und Schadenzentrum in Tamm und Heilbronn",
  email: "info@wirida.de",
  region: "Stuttgart · Ludwigsburg · Heilbronn",
};

/** Feste Seiten mit Standard-SEO. Im Admin-Panel überschreibbar (Tabelle PageSeo). */
export const STATIC_PAGES: { path: string; label: string; title: string; description: string; keywords: string }[] = [
  {
    path: "/",
    label: "Startseite",
    title: "WIRIDA – Fahrzeugreparatur in Tamm und Heilbronn",
    description:
      "Fahrzeugreparatur, Schadenmanagement und Werterhaltung bei WIRIDA in Tamm und Heilbronn. Melden Sie einen Schaden oder fragen Sie eine Leistung an.",
    keywords: "Kfz-Werkstatt Tamm, Unfallreparatur Heilbronn, Karosserie Ludwigsburg, Schadenmanagement Stuttgart, WIRIDA",
  },
  {
    path: "/leistungen",
    label: "Leistungen",
    title: "Leistungen – Alles aus einer Hand",
    description:
      "Sieben Geschäftsbereiche rund um Ihr Fahrzeug: Karosserie & Lackierung, Mechanik & Fahrzeugtechnik, Smart Repair, Felgeninstandsetzung & CNC, Fahrzeugästhetik & Werterhaltung, Schadenmanagement und Mobilität & Fahrzeugservice.",
    keywords: "Kfz Leistungen, Unfallreparatur, Smart Repair, Felgenaufbereitung, Fahrzeugaufbereitung",
  },
  {
    path: "/business",
    label: "Geschäftskunden",
    title: "WIRIDA BUSINESS – Fahrzeugservice für Geschäftskunden",
    description:
      "Fahrzeugaufbereitung, Reparatur und Logistik für Autohäuser, Flotten und weitere Geschäftskunden. Fragen Sie eine Zusammenarbeit an.",
    keywords: "Flottenservice, Schadensteuerung Versicherung, Autohaus Partner Werkstatt, Leasing Rückgabe, Fuhrpark",
  },
  {
    path: "/ueber-uns",
    label: "Über WIRIDA",
    title: "Über WIRIDA – Handwerk und Fahrzeugtechnik",
    description:
      "Lernen Sie WIRIDA, unser Team und unsere Standorte kennen. Wir verbinden Fahrzeugreparatur, moderne Technik und kundenorientierten Service.",
    keywords: "WIRIDA, Fahrzeugzentrum, Schadenzentrum, Kfz Erfahrung",
  },
  {
    path: "/standorte",
    label: "Standorte",
    title: "WIRIDA Standorte – Tamm und Heilbronn",
    description: "Finden Sie Kontaktdaten, Öffnungszeiten und Informationen zur Anfahrt und zu den Leistungen unserer Standorte.",
    keywords: "Werkstatt Tamm, Werkstatt Heilbronn, Kfz Ludwigsburg",
  },
  {
    path: "/schaden-melden",
    label: "Kontakt & Serviceanfrage",
    title: "Kontakt & Serviceanfrage | WIRIDA",
    description:
      "Melden Sie einen Schaden, fragen Sie einen Werkstatttermin oder ein Angebot an oder kontaktieren Sie WIRIDA telefonisch.",
    keywords: "Schaden melden, Unfallschaden melden, Kfz Kontakt, WhatsApp Werkstatt",
  },
  {
    path: "/blog",
    label: "WIRIDA MAGAZIN",
    title: "WIRIDA MAGAZIN – Wissen rund ums Auto",
    description: "Fachwissen, praktische Tipps und Einblicke in Fahrzeugtechnik, Reparatur, Aufbereitung und Werterhaltung.",
    keywords: "Kfz Ratgeber, Unfall Tipps, Fahrzeugpflege, Felgen Ratgeber",
  },
  { path: "/impressum", label: "Impressum", title: "Impressum", description: "Impressum der WIRIDA GmbH.", keywords: "" },
  { path: "/datenschutz", label: "Datenschutz", title: "Datenschutzerklärung", description: "Datenschutzerklärung der WIRIDA GmbH.", keywords: "" },
];

export const BUSINESS_SEGMENTS: { title: string; text: string }[] = [
  { title: "Autohäuser und Gebrauchtwagenhandel", text: "Neuwagenannahme und Fahrzeugaufbereitung für die Vermarktung." },
  { title: "Versicherer und Schadenmanager", text: "Abgestimmte Schadenaufnahme, Reparatur und Dokumentation." },
  { title: "Leasingunternehmen, Autovermietungen und Flotten", text: "Aufbereitung, Smart Repair und Unterstützung bei Rückgaben." },
  { title: "Werkstätten", text: "Ergänzende Kapazität für einzelne Aufträge oder wiederkehrenden Bedarf." },
];

/** Leistungen für Geschäftskunden (Seite Geschäftskunden). */
export const BUSINESS_SERVICES = [
  "Karosserie & Lackierung",
  "Neuwagenannahme",
  "Neuwagen- und Gebrauchtwagenaufbereitung",
  "Smart Repair",
  "Felgeninstandsetzung & CNC",
  "Leasingrückgabe",
  "Schadenmanagement",
  "Fahrzeuglogistik",
  "Regelmäßiger Hol- und Bringservice",
];

const UB = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

/** Geschäftskunden-Leistungen als Bild-Akkordeon (Fotos: Unsplash-Lizenz, vor dem Livegang ggf. durch eigene ersetzen). */
export const BUSINESS_SERVICE_CARDS = [
  { slug: "b-karosserie", title: "Karosserie & Lackierung", shortTitle: "Karosserie & Lack", tagline: "Unfallinstandsetzung und Lackierung für Ihre Fahrzeuge.", image: UB("1632605185825-fd583793fa73"), imageAlt: "Karosseriearbeiten an einem Fahrzeug", href: "/leistungen/karosserie-lack" },
  { slug: "b-neuwagen", title: "Neuwagen\u00adannahme", shortTitle: "Neuwagenannahme", tagline: "Annahme neuer Fahrzeuge – abgestimmt auf Ihre Abläufe.", image: UB("1777175013302-eaf4b3ef785a"), imageAlt: "Neuwagen in einem Autohaus", href: "/schaden-melden?anliegen=business" },
  { slug: "b-aufbereitung", title: "Neuwagen- und Gebraucht\u00adwagen\u00adaufbereitung", shortTitle: "Aufbereitung", tagline: "Aufbereitung für Vermarktung und Übergabe.", image: UB("1761312834150-4beefff097a7"), imageAlt: "Fahrzeug mit Schaum bei der Aufbereitung", href: "/leistungen/fahrzeugaesthetik-werterhaltung" },
  { slug: "b-smart", title: "Smart Repair", shortTitle: "Smart Repair", tagline: "Kleine Schäden gezielt beheben.", image: UB("1780558852670-3f49298ecc1f"), imageAlt: "Motorhaube wird poliert", href: "/leistungen/smart-repair" },
  { slug: "b-felgen", title: "Felgen\u00adinstand\u00adsetzung & CNC", shortTitle: "Felgen & CNC", tagline: "Optische Aufbereitung lackierter und glanzgedrehter Felgen.", image: UB("1763630817192-9650723d1157"), imageAlt: "Nahaufnahme einer Leichtmetallfelge", href: "/leistungen/felgeninstandsetzung-cnc" },
  { slug: "b-leasing", title: "Leasing\u00adrückgabe", shortTitle: "Leasingrückgabe", tagline: "Unterstützung bei der Vorbereitung von Rückgaben.", image: UB("1450101499163-c8848c66ca85"), imageAlt: "Unterlagen werden unterschrieben", href: "/schaden-melden?anliegen=business" },
  { slug: "b-schaden", title: "Schaden\u00admanagement", shortTitle: "Schadenmanagement", tagline: "Ein Ansprechpartner von der Schadenaufnahme bis zur Übergabe.", image: UB("1597328290883-50c5787b7c7e"), imageAlt: "Unfallfahrzeug mit beschädigter Front", href: "/leistungen/schadenmanagement" },
  { slug: "b-logistik", title: "Fahrzeug\u00adlogistik", shortTitle: "Fahrzeuglogistik", tagline: "Transporte und Überführungen nach Absprache.", image: UB("1506521781263-d8422e82f27a"), imageAlt: "Luftaufnahme eines Parkplatzes mit vielen Fahrzeugen", href: "/leistungen/mobilitaet-fahrzeugservice" },
  { slug: "b-holbring", title: "Regelmäßiger Hol- und Bringservice", shortTitle: "Hol- & Bringservice", tagline: "Wir holen Fahrzeuge ab und bringen sie zurück.", image: UB("1761014586544-53fe5e1f1e25"), imageAlt: "Übergabe eines Fahrzeugschlüssels", href: "/leistungen/mobilitaet-fahrzeugservice" },
];

export const LOCATION_SEEDS = [
  {
    slug: "tamm",
    name: "WIRIDA Tamm",
    city: "Tamm",
    sortOrder: 1,
    intro: "Unser Hauptsitz für Fahrzeugreparatur und Werterhaltung in der Region Ludwigsburg und Stuttgart.",
  },
  {
    slug: "heilbronn",
    name: "WIRIDA Heilbronn",
    city: "Heilbronn",
    sortOrder: 2,
    intro: "Ihr Ansprechpartner für Fahrzeugreparatur und Werterhaltung in der Region Heilbronn und Neckarsulm.",
  },
  {
    slug: "beilstein",
    name: "WIRIDA Beilstein",
    street: "Talstr. 18",
    zip: "71717",
    city: "Beilstein",
    lat: 49.0364,
    lng: 9.3157,
    sortOrder: 3,
    intro: "Ihr Ansprechpartner für Fahrzeugreparatur und Werterhaltung in Beilstein und Umgebung.",
  },
];

export const FAQ_SEEDS: { scope: string; question: string; answer: string }[] = [
  {
    scope: "home",
    question: "Wo finde ich WIRIDA?",
    answer: "Sie finden uns in Tamm, Heilbronn und Beilstein. Kontaktdaten und Öffnungszeiten stehen auf der jeweiligen Standortseite.",
  },
  {
    scope: "home",
    question: "Wie kann ich einen Schaden melden?",
    answer: "Nutzen Sie „Schaden melden“ oder rufen Sie uns an.",
  },
  {
    scope: "home",
    question: "Für welche Fahrzeugmarken ist WIRIDA da?",
    answer: "Für alle. Wir reparieren und betreuen Fahrzeuge jeder Marke, Klasse und Preislage – vom Kleinwagen bis zum Premiumfahrzeug.",
  },
  {
    scope: "business",
    question: "Kann ich auch einen einzelnen Auftrag anfragen?",
    answer: "Ja. Wir stimmen Einzelaufträge und regelmäßige Zusammenarbeit individuell ab.",
  },
  {
    scope: "business",
    question: "Wer betreut meine Anfrage?",
    answer: "Nutzen Sie die Geschäftskundenanfrage oder vereinbaren Sie ein persönliches Gespräch mit unserem Team.",
  },
  {
    scope: "business",
    question: "Bieten Sie feste Konditionen für Flotten an?",
    answer: "Ja. Für Flotten, Autohäuser und Vermieter erarbeiten wir individuelle Servicekonzepte mit festen Ansprechpartnern.",
  },
];

/** Hauptnavigation. Leistungen werden dynamisch aus der Datenbank ergänzt. */
export type NavItem = { href: string; label: string; children?: { href: string; label: string; text: string }[] };
export const NAV: NavItem[] = [
  { href: "/leistungen", label: "Leistungen" },
  { href: "/business", label: "Geschäftskunden" },
  { href: "/ueber-uns", label: "Über WIRIDA" },
  {
    href: "/schaden-melden",
    label: "Kontakt",
    children: [
      { href: "/schaden-melden", label: "Kontakt", text: "Anfrage, Schadenmeldung, Rückruf" },
      { href: "/standorte", label: "Standorte", text: "Tamm, Heilbronn & Beilstein – Adressen, Öffnungszeiten" },
    ],
  },
];
