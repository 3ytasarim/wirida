/** Feste Seiten, Navigation und Ausgangsinhalte (Seed). */

export const BRAND = {
  name: "WIRIDA",
  legalName: "WIRIDA GmbH",
  slogan: "WIR RICHTEN DEIN AUTO.",
  claim: "Ihr Fahrzeug- und Schadenzentrum in Tamm, Heilbronn und Beilstein",
  email: "info@wirida.de",
  region: "Stuttgart · Ludwigsburg · Heilbronn",
};

/** Feste Seiten mit Standard-SEO. Im Admin-Panel überschreibbar (Tabelle PageSeo). */
export const STATIC_PAGES: { path: string; label: string; title: string; description: string; keywords: string }[] = [
  {
    path: "/",
    label: "Startseite",
    title: "WIRIDA – Fahrzeugreparatur in Tamm, Heilbronn und Beilstein",
    description:
      "Fahrzeugreparatur, Schadenmanagement und Werterhaltung bei WIRIDA in Tamm, Heilbronn und Beilstein. Melden Sie einen Schaden oder fragen Sie eine Leistung an.",
    keywords: "Kfz-Werkstatt Tamm, Unfallreparatur Heilbronn, Karosserie Ludwigsburg, Werkstatt Beilstein, Schadenmanagement Stuttgart, WIRIDA",
  },
  {
    path: "/leistungen",
    label: "Leistungen",
    title: "Leistungen – Alles aus einer Hand",
    description:
      "Acht Leistungsbereiche rund um Ihr Fahrzeug: Karosserie & Lackierung, Mechanik & Fahrzeugtechnik, Smart Repair, Felgeninstandsetzung & CNC, Fahrzeugästhetik & Werterhaltung, Fahrzeugfolierung, Schadenmanagement und Mobilität & Fahrzeugservice.",
    keywords: "Kfz Leistungen, Unfallreparatur, Smart Repair, Felgenaufbereitung, Fahrzeugaufbereitung, Fahrzeugfolierung",
  },
  {
    path: "/leasingrueckgabe",
    label: "Leasingrückgabe",
    title: "Leasingrückgabe vorbereiten – Check & Reparatur | WIRIDA",
    description:
      "Leasingrückgabe ohne Überraschungen: Welche Gebrauchsspuren üblich sind, was als Schaden zählt und wie WIRIDA Ihr Fahrzeug vorbereitet. Mit Checkliste.",
    keywords: "Leasingrückgabe, Leasing Rückgabe Schäden, Gebrauchsspuren, Leasingrückgabe Checkliste, Smart Repair Leasing, Minderwert",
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
    title: "WIRIDA Standorte – Tamm, Heilbronn und Beilstein",
    description: "Finden Sie Kontaktdaten, Öffnungszeiten und Informationen zur Anfahrt und zu den Leistungen unserer Standorte.",
    keywords: "Werkstatt Tamm, Werkstatt Heilbronn, Werkstatt Beilstein, Kfz Ludwigsburg",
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

/** Branchen (Seite Geschäftskunden), auf der Startseite ergänzt um „Privatkunden“. */
export const BUSINESS_SEGMENTS: { title: string; text: string }[] = [
  { title: "Autohäuser & Gebrauchtwagenhandel", text: "Neuwagenannahme und Fahrzeugaufbereitung für die Vermarktung." },
  { title: "Versicherungen & Schadensteuerer", text: "Abgestimmte Schadenaufnahme, Reparatur und Dokumentation." },
  { title: "Leasinggesellschaften & Autovermietungen", text: "Aufbereitung, Smart Repair und Unterstützung bei Rückgaben." },
  { title: "Unternehmen & Fuhrparkbetreiber", text: "Gebündelte Dienstleistungen und abgestimmte Abläufe für Ihre Fahrzeugflotte." },
  { title: "Kfz-Werkstätten & Kooperationspartner", text: "Ergänzende Kapazität für einzelne Aufträge oder wiederkehrenden Bedarf." },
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

const W = (name: string) => `/images/wirida/${name}.webp`;

/** Geschäftskunden-Leistungen als Bild-Akkordeon (Fotos vom Kunden). */
export const BUSINESS_SERVICE_CARDS = [
  { slug: "b-karosserie", title: "Karosserie & Lackierung", shortTitle: "Karosserie & Lack", tagline: "Unfallinstandsetzung und Lackierung für Ihre Fahrzeuge.", image: W("karosserieinstandsetzung"), imageAlt: "WIRIDA-Mitarbeiter richtet einen Kotflügel", href: "/leistungen/karosserie-lack" },
  { slug: "b-neuwagen", title: "Neuwagen\u00adannahme", shortTitle: "Neuwagenannahme", tagline: "Annahme neuer Fahrzeuge – abgestimmt auf Ihre Abläufe.", image: W("gebrauchtwagenhandel"), imageAlt: "Ausstellungshalle eines Autohauses", href: "/schaden-melden?anliegen=business" },
  { slug: "b-aufbereitung", title: "Neuwagen- und Gebraucht\u00adwagen\u00adaufbereitung", shortTitle: "Aufbereitung", tagline: "Aufbereitung für Vermarktung und Übergabe.", image: W("aufbereitung"), imageAlt: "Sportwagen mit Schaum bei der Handwäsche", href: "/leistungen/fahrzeugaesthetik-werterhaltung" },
  { slug: "b-smart", title: "Smart Repair", shortTitle: "Smart Repair", tagline: "Kleine Schäden gezielt beheben.", image: W("smart-repair"), imageAlt: "Ledersitz wird im Smart-Repair-Verfahren bearbeitet", href: "/leistungen/smart-repair" },
  { slug: "b-felgen", title: "Felgen\u00adinstand\u00adsetzung & CNC", shortTitle: "Felgen & CNC", tagline: "Optische Aufbereitung lackierter und glanzgedrehter Felgen.", image: W("cnc-felgeninstandsetzung"), imageAlt: "Felge in der CNC-Maschine", href: "/leistungen/felgeninstandsetzung-cnc" },
  { slug: "b-leasing", title: "Leasing\u00adrückgabe", shortTitle: "Leasingrückgabe", tagline: "Unterstützung bei der Vorbereitung von Rückgaben.", image: W("leasingrueckgabe"), imageAlt: "Fahrzeugprüfung vor der Leasingrückgabe", href: "/leasingrueckgabe" },
  { slug: "b-schaden", title: "Schaden\u00admanagement", shortTitle: "Schadenmanagement", tagline: "Ein Ansprechpartner von der Schadenaufnahme bis zur Übergabe.", image: W("schadenmanagement"), imageAlt: "Schadenaufnahme am Tablet", href: "/leistungen/schadenmanagement" },
  { slug: "b-logistik", title: "Fahrzeug\u00adlogistik", shortTitle: "Fahrzeuglogistik", tagline: "Transporte und Überführungen nach Absprache.", image: W("abschleppwagen"), imageAlt: "WIRIDA-Transporter mit aufgeladenem Fahrzeug", href: "/leistungen/mobilitaet-fahrzeugservice" },
  { slug: "b-holbring", title: "Regelmäßiger Hol- und Bringservice", shortTitle: "Hol- & Bringservice", tagline: "Wir holen Fahrzeuge ab und bringen sie zurück.", image: W("hol-und-bringservice"), imageAlt: "WIRIDA-Transporter mit aufgeladenem SUV", href: "/leistungen/mobilitaet-fahrzeugservice" },
];

export const LOCATION_SEEDS = [
  {
    slug: "tamm",
    name: "WIRIDA Tamm",
    street: "Bahnhofstraße 30",
    zip: "71732",
    city: "Tamm",
    sortOrder: 1,
    intro: "Unser Hauptsitz für Fahrzeugreparatur und Werterhaltung in der Region Ludwigsburg und Stuttgart.",
  },
  {
    slug: "heilbronn",
    name: "WIRIDA Heilbronn",
    street: "Lämlinstraße 12",
    zip: "74080",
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
  // „Warum WIRIDA?“ (Texte vom Kunden, 2026-12-29)
  {
    scope: "home",
    question: "Was unterscheidet WIRIDA von einer klassischen Kfz-Werkstatt?",
    answer: "WIRIDA vereint zahlreiche Gewerke und spezialisierte Dienstleistungen in einem Schaden- und Fahrzeugservicezentrum. Dadurch profitieren Sie von zentral koordinierten Arbeitsabläufen, einem festen Ansprechpartner und wirtschaftlichen Gesamtlösungen.",
  },
  {
    scope: "home",
    question: "Kann ich durch die Bündelung mehrerer Leistungen Kosten sparen?",
    answer: "Durch die Bündelung verschiedener Reparatur- und Serviceleistungen können Ihre Gesamtkosten reduziert werden. Abgestimmte Arbeitsabläufe, weniger Fahrzeugtransporte und die Vermeidung mehrfacher Arbeitsschritte bieten wirtschaftliche Vorteile.",
  },
  {
    scope: "home",
    question: "Muss ich für unterschiedliche Reparaturen mehrere Werkstätten aufsuchen?",
    answer: "Nein. Bei WIRIDA erhalten Sie zahlreiche Leistungen aus einer Hand. Wir koordinieren die erforderlichen Arbeiten für Sie, sodass Sie nicht selbst verschiedene Fachbetriebe beauftragen und Termine abstimmen müssen.",
  },
  {
    scope: "home",
    question: "Bietet WIRIDA einen Hol- und Bringservice an?",
    answer: "Ja. Auf Wunsch holen wir Ihr Fahrzeug ab und bringen es nach Abschluss der vereinbarten Arbeiten wieder zurück. Die Einzelheiten stimmen wir individuell mit Ihnen ab.",
  },
  {
    scope: "home",
    question: "Kann WIRIDA mein Fahrzeug vollständig auf die Leasingrückgabe vorbereiten?",
    answer: "Ja. Wir prüfen den Fahrzeugzustand und empfehlen gezielte Reparatur- und Aufbereitungsmaßnahmen. Unser Ziel ist es, vermeidbare Nachzahlungen bei der Leasingrückgabe zu reduzieren und unnötige Reparaturkosten zu vermeiden.",
  },
  {
    scope: "home",
    question: "Muss ein beschädigtes Fahrzeugteil immer ausgetauscht werden?",
    answer: "Nein. Wir prüfen, ob eine fachgerechte Instandsetzung technisch möglich und wirtschaftlich sinnvoll ist. Dank moderner Reparaturverfahren können wir häufig kostengünstigere Alternativen zum Austausch anbieten.",
  },
  {
    scope: "home",
    question: "Verkürzt die Bündelung mehrerer Dienstleistungen die Reparaturdauer?",
    answer: "Durch aufeinander abgestimmte Arbeitsabläufe und die Reduzierung zusätzlicher Fahrzeugtransporte können Standzeiten optimiert werden. Die tatsächliche Reparaturdauer hängt vom Umfang der erforderlichen Arbeiten ab.",
  },
  {
    scope: "home",
    question: "Ist WIRIDA an bestimmte Fahrzeugmarken gebunden?",
    answer: "Nein. WIRIDA ist ein markenübergreifendes Schaden- und Fahrzeugservicezentrum und betreut Fahrzeuge unterschiedlicher Hersteller.",
  },
  {
    scope: "home",
    question: "Bietet WIRIDA auch individuelle Lösungen für Geschäftskunden an?",
    answer: "Ja. Autohäuser, Leasinggesellschaften, Fuhrparkbetreiber und Unternehmen profitieren von gebündelten Dienstleistungen, zentraler Auftragskoordination und individuell abgestimmten Servicekonzepten.",
  },
  {
    scope: "home",
    question: "Erhalte ich vor Beginn der Arbeiten eine Kostenübersicht?",
    answer: "Die erforderlichen Arbeiten und die voraussichtlichen Kosten werden vor der Beauftragung mit Ihnen abgestimmt. Unser Ziel ist eine transparente, nachvollziehbare und wirtschaftliche Auftragsabwicklung.",
  },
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
  { href: "/leasingrueckgabe", label: "Leasingrückgabe" },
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
