/**
 * Ausgangsinhalte der acht Leistungsbereiche (aus dem Website-Konzept der WIRIDA GmbH).
 * Werden per Seed in die Datenbank geschrieben und danach im Admin-Panel gepflegt.
 */
export type ServiceItem = { title: string; text: string };
export type ServiceSeed = {
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  intro: string;
  body: string;
  highlight?: string;
  items: ServiceItem[];
  faq: { q: string; a: string }[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
};

export const SERVICE_SEEDS: ServiceSeed[] = [
  {
    slug: "karosserie-lack",
    title: "Karosserie & Lackierung",
    shortTitle: "Karosserie & Lackierung",
    tagline: "Unfallschaden? Wir bringen Ihr Fahrzeug wieder in Form.",
    intro: "Vom kleinen Kratzer bis zum komplexen Unfallschaden. Moderne Technik. Erfahrenes Handwerk. Überzeugende Ergebnisse.",
    body: [
      "Vom kleinen Kratzer bis zum komplexen Unfallschaden. Moderne Technik. Erfahrenes Handwerk. Überzeugende Ergebnisse.",
      "### Ablauf",
      "1. Schaden melden\n2. Schaden begutachten\n3. Reparatur abstimmen\n4. Fahrzeug reparieren\n5. Qualität kontrollieren\n6. Fahrzeug übergeben",
      "Vor der Übergabe prüfen wir die ausgeführten Arbeiten.",
    ].join("\n\n"),
    items: [
      { title: "Unfallinstandsetzung", text: "Wir erfassen den Schaden und stimmen die notwendigen Reparaturschritte mit Ihnen ab." },
      { title: "Karosserieinstandsetzung", text: "Wir prüfen beschädigte Karosserieteile und klären, welche Arbeiten möglich sind." },
      { title: "Fahrzeuglackierung", text: "Wir bereiten die betroffene Fläche vor und stimmen den Farbton auf Ihr Fahrzeug ab." },
      { title: "Hagelschadeninstandsetzung", text: "Wir prüfen, welches Verfahren sich für die entstandenen Dellen eignet." },
      { title: "Autoglas und Assistenzsysteme", text: "Wir prüfen den Glasschaden und klären, ob nach der Reparatur eine Kalibrierung erforderlich ist." },
    ],
    faq: [
      { q: "Unterstützen Sie mich bei der Abstimmung mit meiner Versicherung?", a: "Wir erläutern den Ablauf und welche Unterlagen dafür benötigt werden." },
      {
        q: "Wie lange dauert die Reparatur und wann erhalte ich einen Kostenvoranschlag?",
        a: "Das hängt vom Schaden und vom Reparaturumfang ab. Nach der Begutachtung besprechen wir mit Ihnen die nächsten Schritte.",
      },
      { q: "Sind Lackierung, Hagelschadenreparatur oder Fahrzeugtransport an allen Standorten verfügbar?", a: "Fragen Sie den Standort und die gewünschte Leistung direkt bei uns an." },
    ],
    seoTitle: "Karosserie & Lackierung – Tamm, Heilbronn, Beilstein | WIRIDA",
    seoDescription:
      "Kratzer, Hagel- oder Unfallschaden? Erfahren Sie mehr über Karosseriearbeiten, Lackierung und Unfallinstandsetzung bei WIRIDA.",
    seoKeywords: "Unfallreparatur, Karosserie, Autolackierung, Hagelschaden, Autoglas, Tamm, Heilbronn, Beilstein",
  },
  {
    slug: "mechanik-fahrzeugtechnik",
    title: "Mechanik & Fahrzeugtechnik",
    shortTitle: "Mechanik & Fahrzeugtechnik",
    tagline: "Moderne Fahrzeugtechnik. Präzise Diagnose. Fachgerechte Reparatur.",
    intro: "Technische Kompetenz. Präzision. Sicherheit.",
    body: [
      "Technische Kompetenz. Präzision. Sicherheit.",
      "Nach Ihrer Anfrage prüfen wir das Fahrzeug und besprechen die Ergebnisse und nächsten Schritte mit Ihnen. Nach einem Unfall klären wir, ob eine Achsvermessung oder eine Kalibrierung der Fahrerassistenzsysteme erforderlich ist.",
    ].join("\n\n"),
    items: [
      { title: "Kfz-Mechanik", text: "Wir prüfen mechanische Bauteile und besprechen den Reparaturbedarf mit Ihnen." },
      { title: "Wartung und Reparatur", text: "Wir stimmen die anstehenden Arbeiten auf Ihr Fahrzeug ab." },
      { title: "Fahrzeugdiagnose und Prüfdienstleistungen", text: "Wir lesen relevante Fehler aus und prüfen mögliche Ursachen." },
      { title: "Achsvermessung", text: "Wir prüfen die Fahrwerksgeometrie, etwa nach einem Unfall oder bei ungleichmäßigem Reifenverschleiß." },
      { title: "ADAS-Kalibrierung", text: "Wir klären, ob Kamera- oder Sensorsysteme nach einer Reparatur oder einem Scheibentausch kalibriert werden müssen." },
      { title: "Klimaservice", text: "Wir prüfen die Funktion der Klimaanlage und klären den Servicebedarf." },
    ],
    faq: [
      { q: "Was bedeutet eine Warnleuchte?", a: "Die Bedeutung hängt vom Fahrzeug und der angezeigten Meldung ab. Teilen Sie uns die Meldung bei der Anfrage mit." },
      { q: "Ist nach einem Scheibentausch eine Kalibrierung nötig?", a: "Das hängt vom Fahrzeug und den verbauten Assistenzsystemen ab." },
      { q: "Wie frage ich eine Wartung oder einen Klimaservice an?", a: "Wählen Sie die gewünschte Leistung und geben Sie Ihren Terminwunsch an. Wir melden uns zur Abstimmung." },
    ],
    seoTitle: "Mechanik & Fahrzeugtechnik | WIRIDA",
    seoDescription: "Fahrzeugdiagnose, Wartung, Achsvermessung und ADAS-Kalibrierung. Fragen Sie einen Werkstatttermin bei WIRIDA an.",
    seoKeywords: "Kfz-Werkstatt, Fahrzeugdiagnose, Achsvermessung, ADAS Kalibrierung, Klimaservice",
  },
  {
    slug: "smart-repair",
    title: "Smart Repair",
    shortTitle: "Smart Repair",
    tagline: "Kleine Schäden. Große Wirkung.",
    intro: "Kleine Schäden. Gezielte Reparatur. Werterhaltung für Ihr Fahrzeug.",
    body: [
      "Kleine Schäden. Gezielte Reparatur. Werterhaltung für Ihr Fahrzeug.",
      "Smart Repair eignet sich für bestimmte, lokal begrenzte Schäden. Bei größeren oder tieferen Beschädigungen kann eine konventionelle Reparatur erforderlich sein. Senden Sie uns Fotos für eine erste Einschätzung. Danach klären wir, ob eine Begutachtung vor Ort und ein Termin sinnvoll sind.",
      "Vor der Leasingrückgabe oder dem Wiederverkauf prüfen wir, welche kleineren Schäden sich sinnvoll beheben lassen. Die Bewertung bei der Rückgabe erfolgt nach den Vorgaben des Leasinggebers. Auch für Autohäuser und Flotten stimmen wir geeignete Leistungen individuell ab.",
    ].join("\n\n"),
    items: [
      { title: "Spot Repair", text: "Kleine, örtlich begrenzte Lackschäden lassen sich je nach Zustand gezielt bearbeiten." },
      { title: "Lackschadenfreies Ausbeulen", text: "Bei geeigneten Dellen kann der Originallack erhalten bleiben." },
      { title: "Kunststoffreparatur", text: "Wir prüfen, ob sich beschädigte Kunststoffteile fachgerecht instand setzen lassen." },
      { title: "Lederreparatur", text: "Wir prüfen Kratzer, Abriebstellen und kleine Schäden an Lederoberflächen." },
      { title: "Innenraumreparatur", text: "Wir prüfen Schäden an Verkleidungen, Sitzen und weiteren Oberflächen." },
      { title: "Felgeninstandsetzung & CNC", text: "" },
    ],
    faq: [
      {
        q: "Was kostet Smart Repair und wie lange dauert die Reparatur?",
        a: "Das hängt von Art, Umfang und Lage des Schadens ab. Nach der Prüfung besprechen wir Aufwand und nächste Schritte mit Ihnen.",
      },
      { q: "Kann ich mehrere Schäden gleichzeitig melden?", a: "Ja. Fotografieren Sie die betroffenen Stellen möglichst einzeln und senden Sie uns eine Übersicht des Fahrzeugs." },
    ],
    seoTitle: "Smart Repair – Tamm, Heilbronn, Beilstein | WIRIDA",
    seoDescription: "Kratzer, kleine Dellen oder Schäden im Innenraum? Senden Sie WIRIDA Fotos für eine erste Einschätzung.",
    seoKeywords: "Smart Repair, Dellen entfernen, Spot Repair, Kratzer, Lederreparatur, Kunststoffreparatur",
  },
  {
    slug: "felgeninstandsetzung-cnc",
    title: "Felgeninstandsetzung & CNC",
    shortTitle: "Felgeninstandsetzung & CNC",
    tagline: "Modernste CNC-Technik",
    intro:
      "Wir prüfen lackierte und glanzgedrehte Felgen und klären, welche kosmetische Aufbereitung für die jeweilige Oberfläche infrage kommt.",
    body: [
      "Wir prüfen lackierte und glanzgedrehte Felgen und klären, welche kosmetische Aufbereitung für die jeweilige Oberfläche infrage kommt. Bei Rissen, Verformungen oder anderen sicherheitsrelevanten Schäden bieten wir keine Aufbereitung an. Vor der Übergabe kontrollieren wir die bearbeitete Oberfläche.",
      "Bitte senden Sie je Felge eine Gesamtansicht, eine Detailaufnahme der Schadstelle und eine Aufnahme aus schräger Perspektive.",
      "Für Autohäuser, Flotten und Reifenbetriebe stimmen wir Umfang, Standort und Ablauf individuell ab.",
    ].join("\n\n"),
    highlight:
      "Ein besonderes Qualitätsmerkmal von WIRIDA ist die hochwertige CNC-Technologie zur präzisen optischen Aufbereitung von Aluminiumfelgen.",
    items: [
      { title: "CNC-gestützte Felgenaufbereitung", text: "Digitale Konturerfassung und präzises Abdrehen der Sichtfläche." },
      { title: "Glanzgedrehte Aluminiumfelgen (Diamond Cut)", text: "Wiederherstellung der typischen Drehstruktur inklusive Klarlackschutz." },
      { title: "Beseitigung optischer Bordsteinschäden", text: "Kratzer und Abschürfungen am Felgenhorn sauber beseitigt." },
      { title: "Aufbereitung lackierter Aluminiumfelgen", text: "Entlacken, Ausbessern und neuer Lackaufbau." },
      { title: "Felgenlackierung", text: "Originalfarbe oder individueller Farbton — auf Wunsch auch mattiert." },
      { title: "Optische Werterhaltung hochwertiger Felgen", text: "Pflege und Schutz für Felgen, die lange schön bleiben sollen." },
    ],
    faq: [
      { q: "Was bedeutet „glanzgedreht“ oder „Diamond Cut“?", a: "Der Begriff beschreibt die metallisch glänzende, fein gedrehte Oberfläche bestimmter Felgen." },
      { q: "Was kostet die Aufbereitung?", a: "Wir klären den Preis nach Prüfung von Oberfläche und Schadensumfang." },
      {
        q: "Kann ich Felgen vor der Leasingrückgabe aufbereiten lassen?",
        a: "Wir prüfen, ob eine kosmetische Aufbereitung möglich ist. Für die Rückgabe gelten die Vorgaben Ihres Leasinggebers.",
      },
    ],
    seoTitle: "Felgeninstandsetzung & CNC | WIRIDA",
    seoDescription: "Lackierte und glanzgedrehte Felgen: Senden Sie uns Fotos Ihres Felgenschadens und fragen Sie eine erste Einschätzung an.",
    seoKeywords: "Felgeninstandsetzung, CNC Felgen, Diamond Cut, glanzgedrehte Felgen, Bordsteinschaden, Felgenreparatur",
  },
  {
    slug: "fahrzeugaesthetik-werterhaltung",
    title: "Fahrzeugästhetik & Werterhaltung",
    shortTitle: "Fahrzeugästhetik & Werterhaltung",
    tagline: "Weil Ihr Fahrzeug mehr verdient.",
    intro: "Professionelle Fahrzeugaufbereitung. Glanz, Schutz und Werterhaltung.",
    body: [
      "Professionelle Fahrzeugaufbereitung. Glanz, Schutz und Werterhaltung.",
      "Eine professionelle Aufbereitung geht über die Fahrzeugwäsche hinaus. Wir prüfen Lack, Innenraum und Materialien und stimmen die Behandlung auf den Zustand und die Nutzung Ihres Fahrzeugs ab.",
      "Ob Neuwagen, Leasingrückgabe, Wiederverkauf oder Sammlerfahrzeug: Wir stimmen Aufbereitung und Schutz auf Ihr Fahrzeug ab. Für Autohäuser und Flotten erstellen wir ein Angebot passend zum Bedarf.",
    ].join("\n\n"),
    items: [
      { title: "Innenraumaufbereitung", text: "Gezielte Reinigung und Pflege von Innenraumoberflächen." },
      { title: "Außenaufbereitung", text: "Aufbereitung und Pflege von Lack und Außenflächen." },
      { title: "Lackkorrektur", text: "Je nach Lackzustand können feine Kratzer und Hologramme reduziert werden." },
      { title: "Keramikversiegelung", text: "Eine Beschichtung, die die Pflege der Oberfläche erleichtern kann." },
      { title: "Trockeneisreinigung", text: "Reinigung geeigneter Oberflächen nach vorheriger Prüfung." },
      { title: "Lederreinigung und Lederreparatur", text: "Pflege und gezielte Bearbeitung geeigneter Schadstellen." },
    ],
    faq: [
      {
        q: "Was ist der Unterschied zwischen Keramikversiegelung und Lackschutzfolie?",
        a: "Keramikversiegelung ist eine Beschichtung. Lackschutzfolie ist eine zusätzliche Folie für ausgewählte Flächen. Welche Lösung sinnvoll ist, hängt von Fahrzeug, Nutzung und gewünschtem Schutz ab.",
      },
    ],
    seoTitle: "Fahrzeugaufbereitung & Werterhaltung | WIRIDA",
    seoDescription: "Von der Innenraumaufbereitung über die Lackkorrektur bis zur Keramikversiegelung. Fragen Sie ein individuelles Angebot an.",
    seoKeywords: "Fahrzeugaufbereitung, Lackkorrektur, Keramikversiegelung, Innenraumaufbereitung, Trockeneisreinigung",
  },
  {
    slug: "fahrzeugfolierung",
    title: "Fahrzeugfolierung",
    shortTitle: "Fahrzeugfolierung",
    tagline: "Schutz und neuer Look – mit Folie statt Lack.",
    intro: "Lackschutzfolie und Fahrzeugfolierung: Schutz für den Originallack und individuelle Gestaltung.",
    body: [
      "Lackschutzfolie und Fahrzeugfolierung: Schutz für den Originallack und individuelle Gestaltung.",
      "Eine transparente Lackschutzfolie (PPF) schützt ausgewählte Lackflächen. Mit einer Fahrzeugfolierung erhält Ihr Fahrzeug eine neue Farbe oder Oberfläche, ohne dass umlackiert wird.",
      "Vor der Folierung prüfen wir den Lackzustand und besprechen mit Ihnen, welche Flächen und welche Folie infrage kommen. Auf dieser Grundlage erstellen wir Ihr Angebot – für einzelne Fahrzeuge ebenso wie für Autohäuser und Flotten.",
    ].join("\n\n"),
    items: [
      { title: "Lackschutzfolie (PPF)", text: "Eine Folie zum Schutz ausgewählter Lackflächen." },
      { title: "Fahrzeugfolierung", text: "Individuelle Gestaltung durch Folien in verschiedenen Farben und Oberflächen." },
    ],
    faq: [
      {
        q: "Was ist der Unterschied zwischen Lackschutzfolie und Fahrzeugfolierung?",
        a: "Lackschutzfolie ist transparent und schützt ausgewählte Lackflächen. Eine Fahrzeugfolierung verändert Farbe oder Oberfläche des Fahrzeugs.",
      },
      {
        q: "Was kostet eine Folierung?",
        a: "Das hängt von Fahrzeug, Fläche, Folie und Lackzustand ab. Nach der Prüfung erstellen wir ein individuelles Angebot.",
      },
    ],
    seoTitle: "Fahrzeugfolierung & Lackschutzfolie (PPF) | WIRIDA",
    seoDescription: "Lackschutzfolie (PPF) zum Schutz des Originallacks oder Folierung für einen neuen Look. Fragen Sie ein individuelles Angebot bei WIRIDA an.",
    seoKeywords: "Fahrzeugfolierung, Lackschutzfolie, PPF, Autofolierung, Folierung Tamm, Folierung Heilbronn, Folierung Beilstein",
  },
  {
    slug: "schadenmanagement",
    title: "Schadenmanagement",
    shortTitle: "Schadenmanagement",
    tagline: "Unfall gehabt? Wir kümmern uns.",
    intro: "Ein Ansprechpartner. Vom Schaden bis zur Fahrzeugübergabe.",
    body: [
      "Ein Ansprechpartner. Vom Schaden bis zur Fahrzeugübergabe.",
      "Melden Sie Ihren Schaden online. Für die erste Anfrage benötigen Sie weder ein Kundenkonto noch eine App. Senden Sie uns die Angaben zum Schaden und, wenn möglich, aussagekräftige Fotos.",
      "### Ablauf",
      "1. Schadenmeldung\n2. Schadenaufnahme und Dokumentation\n3. Bewertung\n4. Abstimmung\n5. Reparatur\n6. Qualitätskontrolle\n7. Fahrzeugübergabe",
      "Wir besprechen die nächsten Schritte mit Ihnen und prüfen die ausgeführten Arbeiten vor der Übergabe.",
      "Wir unterstützen Sie bei der Organisation und Abstimmung des Reparaturablaufs. Bei Bedarf kann ein unabhängiger Gutachter den Schaden bewerten. Über die Deckung entscheidet die Versicherung. Wir bieten keine Rechtsberatung.",
      "### Unfallratgeber",
      "Sichern Sie die Unfallstelle. Wählen Sie im Notfall 112. Fotografieren Sie den Schaden nur, wenn das gefahrlos möglich ist.",
    ].join("\n\n"),
    items: [
      { title: "Schadenaufnahme und Schadenbewertung", text: "Fotodokumentation, Kalkulation und transparente Einschätzung." },
      { title: "Schadenmanagement und Schadenabwicklung", text: "Wir übernehmen die Kommunikation mit allen Beteiligten." },
      { title: "Koordination von Reparaturleistungen", text: "Ein Ablauf, ein Termin­plan, ein Ansprechpartner." },
      { title: "Vermittlung an Partnerbetriebe", text: "Geprüfte Partner für Leistungen außerhalb unseres Hauses." },
      { title: "Unterstützung bei der Versicherungsabwicklung", text: "Hilfe bei Haftpflicht-, Kasko- und Leasingschäden." },
    ],
    faq: [
      {
        q: "Welche Unterlagen brauche ich für die erste Meldung?",
        a: "Beschreiben Sie den Schaden und fügen Sie, wenn möglich, Fotos bei. Falls weitere Unterlagen nötig sind, stimmen wir das mit Ihnen ab.",
      },
      {
        q: "Was mache ich, wenn mein Fahrzeug nicht fahrbereit ist?",
        a: "Geben Sie bei der Meldung an, ob das Fahrzeug fahrbereit ist und ob Sie einen Transport oder Ersatzmobilität benötigen.",
      },
      { q: "An wen wende ich mich bei Rückfragen?", a: "Nutzen Sie Ihre Vorgangsnummer, wenn Sie uns zu einer bereits eingereichten Meldung kontaktieren." },
    ],
    seoTitle: "Schadenmanagement und Unfallreparatur | WIRIDA",
    seoDescription: "Melden Sie einen Fahrzeugschaden online. Wir besprechen mit Ihnen den Ablauf von der Schadenaufnahme bis zur Fahrzeugübergabe.",
    seoKeywords: "Schadenmanagement, Unfallschaden melden, Unfallreparatur, Schadenaufnahme",
  },
  {
    slug: "mobilitaet-fahrzeugservice",
    title: "Mobilität & Fahrzeugservice",
    shortTitle: "Mobilität & Fahrzeugservice",
    tagline: "Wir bewegen Ihr Auto. Damit Sie mobil bleiben.",
    intro: "Mobil bleiben, während wir uns um Ihr Fahrzeug kümmern.",
    body: [
      "Mobil bleiben, während wir uns um Ihr Fahrzeug kümmern.",
      "Wir stimmen Einzeltransporte und regelmäßige Fahrzeuglogistik mit Privatkunden, Autohäusern und Flotten ab. Dazu gehören je nach Auftrag Neu-, Gebraucht- und Sammlerfahrzeuge sowie Transporte zwischen Standorten.",
    ].join("\n\n"),
    items: [
      {
        title: "Fahrzeugtransport",
        text: "Wir transportieren Fahrzeuge auch unabhängig von einer Reparatur bei WIRIDA. Senden Sie uns Abholort, Zielort und Ihren Wunschtermin.",
      },
      { title: "Hol- und Bringservice", text: "Wir klären, ob wir Ihr Fahrzeug zum vereinbarten Termin abholen und zurückbringen können." },
      { title: "Fahrzeugvermietung", text: "Fragen Sie ein Fahrzeug für den gewünschten Zeitraum an. Wir prüfen die Verfügbarkeit." },
      { title: "Ersatzmobilität", text: "Fragen Sie bei der Abstimmung Ihrer Reparatur nach einem Ersatzfahrzeug." },
    ],
    faq: [
      { q: "Kann ich einen Transport ohne Reparatur buchen?", a: "Sie können den Transport auch unabhängig von einer Reparatur anfragen." },
      { q: "Was kostet der Fahrzeugtransport?", a: "Wir erstellen ein individuelles Angebot anhand von Strecke, Fahrzeug und Aufwand." },
      { q: "Wann ist ein Ersatzfahrzeug verfügbar?", a: "Wir prüfen die Verfügbarkeit für den gewünschten Zeitraum." },
    ],
    seoTitle: "Fahrzeugtransport & Hol- und Bringservice | WIRIDA",
    seoDescription: "Fragen Sie Fahrzeugtransport, Hol- und Bringservice oder Ersatzmobilität bei WIRIDA an.",
    seoKeywords: "Fahrzeugtransport, Hol- und Bringservice, Ersatzfahrzeug, Fahrzeugvermietung, Fahrzeuglogistik",
  },
];

/**
 * Seitenspezifische Angaben, die nicht im Admin-Panel gepflegt werden:
 * Überschrift im Seitenkopf (falls abweichend vom Leistungsnamen) und Buttons im Seitenkopf.
 * href-Kürzel: "schaden" = Formular, "angebot" = Formular mit Anliegen Angebot, "tel" = Telefon.
 */
export type ServiceCta = { label: string; to: "schaden" | "angebot" | "termin" | "transport" | "ersatz" | "tel" };
export const SERVICE_PAGE: Record<string, { heroTitle?: string; ctas: ServiceCta[] }> = {
  "karosserie-lack": { ctas: [{ label: "Schaden melden", to: "schaden" }, { label: "Angebot anfragen", to: "angebot" }] },
  "mechanik-fahrzeugtechnik": { ctas: [{ label: "Werkstatttermin anfragen", to: "termin" }, { label: "Angebot anfragen", to: "angebot" }] },
  "smart-repair": { ctas: [{ label: "Jetzt Schadenbilder senden", to: "schaden" }] },
  "felgeninstandsetzung-cnc": { heroTitle: "Professionelle Felgenreparatur", ctas: [{ label: "Jetzt Felgenfoto hochladen", to: "schaden" }] },
  "fahrzeugaesthetik-werterhaltung": { ctas: [{ label: "Individuelles Angebot anfragen", to: "angebot" }] },
  fahrzeugfolierung: { ctas: [{ label: "Individuelles Angebot anfragen", to: "angebot" }] },
  schadenmanagement: { ctas: [{ label: "Schaden melden", to: "schaden" }, { label: "Anrufen", to: "tel" }] },
  "mobilitaet-fahrzeugservice": { ctas: [{ label: "Transport anfragen", to: "transport" }, { label: "Ersatzfahrzeug anfragen", to: "ersatz" }] },
};
