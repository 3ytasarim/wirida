/** Feste Seiten, Navigation und Ausgangsinhalte (Seed). */

export const BRAND = {
  name: "WIRIDA",
  legalName: "WIRIDA GmbH",
  slogan: "WIR RICHTEN DEIN AUTO.",
  claim: "Über 30 Jahre Erfahrung im Automobilbereich",
  email: "info@wirida.de",
  region: "Stuttgart · Ludwigsburg · Heilbronn",
};

/** Feste Seiten mit Standard-SEO. Im Admin-Panel überschreibbar (Tabelle PageSeo). */
export const STATIC_PAGES: { path: string; label: string; title: string; description: string; keywords: string }[] = [
  {
    path: "/",
    label: "Startseite",
    title: "WIRIDA – Fahrzeug- & Schadenzentrum in Tamm und Heilbronn",
    description:
      "Unfallreparatur, Lack, Smart Repair, CNC-Felgenaufbereitung, Aufbereitung und Schadenmanagement aus einer Hand. Über 30 Jahre Erfahrung. Jetzt Schaden melden.",
    keywords: "Kfz-Werkstatt Tamm, Unfallreparatur Heilbronn, Karosserie Ludwigsburg, Schadenmanagement Stuttgart, WIRIDA",
  },
  {
    path: "/leistungen",
    label: "Leistungen",
    title: "Leistungen – Alles aus einer Hand",
    description:
      "Sieben Geschäftsbereiche rund um Ihr Fahrzeug: Karosserie & Lack, Mechanik, Smart Repair, CNC-Felgen, Fahrzeugästhetik, Schadenmanagement und Mobilität.",
    keywords: "Kfz Leistungen, Unfallreparatur, Smart Repair, Felgenaufbereitung, Fahrzeugaufbereitung",
  },
  {
    path: "/business",
    label: "Business",
    title: "Business – Partner für Versicherungen, Autohäuser & Flotten",
    description:
      "Schadenabwicklung und Fahrzeugservice für Versicherungen, Autohäuser, Leasinggesellschaften, Vermieter und Flotten im Raum Stuttgart und Heilbronn.",
    keywords: "Flottenservice, Schadensteuerung Versicherung, Autohaus Partner Werkstatt, Leasing Rückgabe, Fuhrpark",
  },
  {
    path: "/ueber-uns",
    label: "Über WIRIDA",
    title: "Über WIRIDA – Über 30 Jahre Erfahrung im Automobilbereich",
    description:
      "WIRIDA verbindet jahrzehntelange Erfahrung mit moderner Technologie, handwerklicher Präzision und innovativen Servicekonzepten.",
    keywords: "WIRIDA, Fahrzeugzentrum, Schadenzentrum, Kfz Erfahrung",
  },
  {
    path: "/standorte",
    label: "Standorte",
    title: "Standorte – Tamm & Heilbronn",
    description: "WIRIDA ist für Sie in Tamm und Heilbronn da – für Kunden im Großraum Stuttgart, Ludwigsburg und Heilbronn.",
    keywords: "Werkstatt Tamm, Werkstatt Heilbronn, Kfz Ludwigsburg",
  },
  {
    path: "/schaden-melden",
    label: "Kontakt & Schaden melden",
    title: "Schaden melden – Kontakt",
    description:
      "Schaden in zwei Minuten melden: Fotos hochladen, Fahrzeug und Wunschstandort angeben – oder direkt per WhatsApp. Wir melden uns schnell zurück.",
    keywords: "Schaden melden, Unfallschaden melden, Kfz Kontakt, WhatsApp Werkstatt",
  },
  {
    path: "/blog",
    label: "Blog",
    title: "Blog – Wissen rund um Reparatur, Pflege & Schaden",
    description: "Ratgeber zu Unfallschaden, Smart Repair, Felgenaufbereitung, Fahrzeugpflege und Versicherungsabwicklung.",
    keywords: "Kfz Ratgeber, Unfall Tipps, Fahrzeugpflege, Felgen Ratgeber",
  },
  { path: "/impressum", label: "Impressum", title: "Impressum", description: "Impressum der WIRIDA GmbH.", keywords: "" },
  { path: "/datenschutz", label: "Datenschutz", title: "Datenschutzerklärung", description: "Datenschutzerklärung der WIRIDA GmbH.", keywords: "" },
];

export const BUSINESS_SEGMENTS: { title: string; text: string }[] = [
  { title: "Versicherungen", text: "Strukturierte Schadensteuerung, transparente Kalkulation und lückenlose Dokumentation." },
  { title: "Autohäuser & Automobilhändler", text: "Instandsetzung, Smart Repair und Aufbereitung für Gebraucht- und Kundenfahrzeuge." },
  { title: "Flotten- & Fuhrparkmanagement", text: "Planbare Standzeiten, feste Ansprechpartner und Hol- und Bringservice." },
  { title: "Leasinggesellschaften", text: "Rückgabebegutachtung und Aufbereitung vor der Vermarktung." },
  { title: "Autovermietungen", text: "Schnelle Durchlaufzeiten, damit Fahrzeuge zügig wieder vermietbar sind." },
  { title: "After-Sales-Dienstleistungen", text: "Leistungen, die Ihr eigenes After-Sales-Angebot sinnvoll ergänzen." },
  { title: "Werkstattpartnerschaften", text: "Kooperation mit Betrieben, die Spezialleistungen wie CNC-Felgenaufbereitung benötigen." },
  { title: "Individuelle Servicekonzepte", text: "Maßgeschneiderte Abläufe und Konditionen für Ihr Unternehmen." },
];

export const LOCATION_SEEDS = [
  { slug: "tamm", name: "WIRIDA Tamm", city: "Tamm", sortOrder: 1, intro: "Unser Standort für den Raum Ludwigsburg und Stuttgart." },
  { slug: "heilbronn", name: "WIRIDA Heilbronn", city: "Heilbronn", sortOrder: 2, intro: "Unser Standort für Heilbronn und Umgebung." },
];

export const FAQ_SEEDS: { scope: string; question: string; answer: string }[] = [
  {
    scope: "home",
    question: "Für welche Fahrzeugmarken ist WIRIDA da?",
    answer: "Für alle. Wir reparieren und betreuen Fahrzeuge jeder Marke, Klasse und Preislage – vom Kleinwagen bis zum Premiumfahrzeug.",
  },
  {
    scope: "home",
    question: "Wie melde ich einen Schaden am schnellsten?",
    answer: "Schicken Sie uns ein paar Fotos per WhatsApp oder nutzen Sie das Schadenformular. Wir melden uns mit einer ersten Einschätzung zurück.",
  },
  {
    scope: "home",
    question: "Kümmern Sie sich auch um die Versicherung?",
    answer: "Ja. Im Rahmen unseres Schadenmanagements übernehmen wir die Abstimmung mit der Versicherung und allen Beteiligten.",
  },
  {
    scope: "home",
    question: "Bekomme ich während der Reparatur ein Ersatzfahrzeug?",
    answer: "Auf Wunsch stellen wir Ersatzmobilität bereit und bieten einen Hol- und Bringservice an.",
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
      { href: "/standorte", label: "Standorte", text: "Tamm & Heilbronn – Adressen, Öffnungszeiten" },
    ],
  },
];
