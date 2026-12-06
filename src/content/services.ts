/**
 * Ausgangsinhalte der sieben Geschäftsbereiche (aus dem Website-Konzept der WIRIDA GmbH).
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
    title: "Karosserie & Lack",
    shortTitle: "Karosserie & Lack",
    tagline: "Unfallschaden? Wir bringen Form und Farbe zurück.",
    intro:
      "Vom Parkrempler bis zum schweren Unfallschaden: Wir setzen Karosserie, Lack und Verglasung Ihres Fahrzeugs fachgerecht instand — nach Herstellervorgaben und mit einem Finish, das man nicht mehr sieht.",
    body:
      "Eine Unfallreparatur ist mehr als Ausbeulen und Lackieren. Wir vermessen die Karosserie, prüfen tragende Strukturen und reparieren nach Herstellerangaben. Farbtöne werden digital bestimmt und in der Lackierkabine unter kontrollierten Bedingungen aufgetragen.\n\nAuf Wunsch übernehmen wir die komplette Abwicklung mit Ihrer Versicherung — Sie bekommen Ihr Fahrzeug repariert zurück, ohne sich um Formulare kümmern zu müssen.",
    items: [
      { title: "Unfall- und Schadeninstandsetzung", text: "Fachgerechte Reparatur nach Herstellervorgaben — vom kleinen Blechschaden bis zur Strukturreparatur." },
      { title: "Karosserie- und Fahrzeugbau", text: "Richtarbeiten, Teileersatz und individuelle Karosseriearbeiten mit präziser Vermessung." },
      { title: "Fahrzeuglackierung", text: "Digitale Farbtonbestimmung und Lackierung in der Kabine — für ein Ergebnis wie ab Werk." },
      { title: "Hagelschadeninstandsetzung", text: "Schonende Ausbeultechnik, die den Originallack wo immer möglich erhält." },
      { title: "Autoglas", text: "Steinschlagreparatur und Scheibentausch inklusive anschließender Kalibrierung der Assistenzsysteme." },
    ],
    faq: [
      { q: "Übernehmen Sie die Abwicklung mit meiner Versicherung?", a: "Ja. Wir dokumentieren den Schaden, erstellen die Kalkulation und stimmen uns direkt mit der Versicherung ab." },
      { q: "Wird nach Herstellervorgaben repariert?", a: "Ja. Reparaturwege, Ersatzteile und Lackaufbau richten sich nach den Vorgaben des jeweiligen Fahrzeugherstellers." },
    ],
    seoTitle: "Karosserie & Lack – Unfallreparatur in Tamm & Heilbronn",
    seoDescription:
      "Unfallinstandsetzung, Lackierung, Hagelschaden und Autoglas aus einer Hand. WIRIDA repariert nach Herstellervorgaben – in Tamm und Heilbronn.",
    seoKeywords: "Unfallreparatur, Karosseriebau, Autolackierung, Hagelschaden, Autoglas, Tamm, Heilbronn",
  },
  {
    slug: "mechanik-fahrzeugtechnik",
    title: "Mechanik & Fahrzeugtechnik",
    shortTitle: "Mechanik & Technik",
    tagline: "Moderne Diagnose. Saubere Reparatur.",
    intro:
      "Wartung, Reparatur und Diagnose für alle Marken. Mit aktueller Prüftechnik finden wir Fehler schnell — und reparieren nur, was wirklich nötig ist.",
    body:
      "Moderne Fahrzeuge sind rollende Elektronik. Deshalb arbeiten wir mit aktueller Diagnose- und Messtechnik, von der Fehlerauslese bis zur Achsvermessung.\n\nNach Scheibentausch, Unfallreparatur oder Fahrwerksarbeiten kalibrieren wir Kameras und Radarsensoren der Fahrerassistenzsysteme — damit Spurhalte-, Abstands- und Notbremsassistent wieder zuverlässig arbeiten.",
    items: [
      { title: "Kfz-Mechanik", text: "Reparaturen an Motor, Getriebe, Bremsen, Fahrwerk und Abgasanlage." },
      { title: "Wartung und Reparatur", text: "Inspektion nach Herstellervorgaben — mit Erhalt der Gewährleistung." },
      { title: "Fahrzeugdiagnose und Prüfdienstleistungen", text: "Fehlerspeicher, Elektronik und Systemprüfungen mit aktueller Diagnosetechnik." },
      { title: "Achsvermessung", text: "Präzise Einstellung von Spur und Sturz für sicheres Fahrverhalten und gleichmäßigen Reifenverschleiß." },
      { title: "Kalibrierung von Fahrerassistenzsystemen (ADAS)", text: "Statische und dynamische Kalibrierung von Kameras und Radarsensoren." },
      { title: "Klimaservice", text: "Prüfung, Desinfektion und Befüllung der Klimaanlage." },
    ],
    faq: [
      { q: "Wann muss ADAS kalibriert werden?", a: "Nach einem Scheibentausch, Arbeiten an Front oder Heck, Fahrwerksänderungen oder nach einer Achsvermessung sollten Kamera- und Radarsysteme neu kalibriert werden." },
    ],
    seoTitle: "Kfz-Mechanik, Diagnose & ADAS-Kalibrierung",
    seoDescription:
      "Wartung, Reparatur, Fahrzeugdiagnose, Achsvermessung, ADAS-Kalibrierung und Klimaservice für alle Marken – WIRIDA in Tamm und Heilbronn.",
    seoKeywords: "Kfz-Werkstatt, Fahrzeugdiagnose, Achsvermessung, ADAS Kalibrierung, Klimaservice",
  },
  {
    slug: "smart-repair",
    title: "Smart Repair",
    shortTitle: "Smart Repair",
    tagline: "Kleine Schäden. Kleiner Aufwand. Großes Ergebnis.",
    intro:
      "Dellen, Kratzer und kleine Beschädigungen beseitigen wir punktuell — schnell, wirtschaftlich und ohne das ganze Bauteil neu zu lackieren.",
    body:
      "Smart Repair bedeutet: nur dort arbeiten, wo der Schaden ist. Das spart Zeit, Kosten und erhält möglichst viel Originalsubstanz.\n\nBesonders vor einer Leasingrückgabe oder dem Fahrzeugverkauf lohnt sich Smart Repair, um teure Nachbelastungen zu vermeiden.",
    items: [
      { title: "Dellenentfernung ohne Lackieren (PDR)", text: "Ausbeulen von innen — der Originallack bleibt erhalten." },
      { title: "Kratzerbeseitigung", text: "Polieren oder punktuelles Ausbessern je nach Tiefe des Kratzers." },
      { title: "Spot Repair", text: "Lackreparatur auf kleiner Fläche mit unsichtbarem Übergang." },
      { title: "Leder- und Innenraumreparatur", text: "Risse, Brandlöcher und Abnutzung an Sitzen und Verkleidungen." },
      { title: "Kunststoffreparatur", text: "Stoßfänger und Kunststoffteile reparieren statt ersetzen." },
    ],
    faq: [
      { q: "Wie lange dauert eine Smart-Repair-Reparatur?", a: "Viele kleine Schäden lassen sich innerhalb eines Tages beheben. Den genauen Aufwand nennen wir nach Sichtung der Fotos." },
    ],
    seoTitle: "Smart Repair – Dellen, Kratzer & Spot Repair",
    seoDescription:
      "Dellenentfernung ohne Lackieren, Kratzerbeseitigung, Spot Repair sowie Leder- und Kunststoffreparatur. Schnell und wirtschaftlich bei WIRIDA.",
    seoKeywords: "Smart Repair, Dellen entfernen, PDR, Spot Repair, Kratzer entfernen, Lederreparatur",
  },
  {
    slug: "felgeninstandsetzung-cnc",
    title: "Felgeninstandsetzung & CNC-Technologie",
    shortTitle: "Felgen & CNC",
    tagline: "Präzision bis auf den Hundertstel­millimeter.",
    intro:
      "Mit CNC-Technologie bereiten wir glanzgedrehte und lackierte Aluminiumfelgen optisch wieder auf — für ein Ergebnis, das dem Neuzustand entspricht.",
    body:
      "Glanzgedrehte Felgen (Diamond Cut) lassen sich nicht einfach lackieren. Ihre Oberfläche entsteht auf der Drehbank. Deshalb arbeiten wir mit einer CNC-Felgendrehmaschine, die die Kontur der Felge digital erfasst und die Sichtfläche präzise neu abdreht.\n\nBordsteinschäden, Korrosion und Kratzer verschwinden — und die Felge erhält wieder ihren charakteristischen Glanz.",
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
      { q: "Kann jede glanzgedrehte Felge aufbereitet werden?", a: "Die meisten Diamond-Cut-Felgen lassen sich aufbereiten, sofern genug Materialstärke vorhanden ist und keine strukturellen Schäden vorliegen. Das prüfen wir vorab." },
      { q: "Wie lange dauert die CNC-Aufbereitung?", a: "In der Regel ein bis zwei Werktage für einen Satz Felgen, abhängig vom Zustand." },
    ],
    seoTitle: "Felgenaufbereitung mit CNC – Diamond Cut Felgen",
    seoDescription:
      "CNC-Felgenaufbereitung für glanzgedrehte Diamond-Cut-Felgen, Bordsteinschäden und Felgenlackierung. Präzise Ergebnisse bei WIRIDA in Tamm & Heilbronn.",
    seoKeywords: "Felgenaufbereitung, CNC Felgen, Diamond Cut, glanzgedrehte Felgen, Bordsteinschaden, Felgenlackierung",
  },
  {
    slug: "fahrzeugaesthetik-werterhaltung",
    title: "Fahrzeugästhetik & Werterhaltung",
    shortTitle: "Ästhetik & Werterhalt",
    tagline: "Glanz, der bleibt. Schutz, den man nicht sieht.",
    intro:
      "Aufbereitung, Folierung und Versiegelung für Fahrzeuge, die so gut aussehen sollen, wie sie gepflegt werden — und ihren Wert behalten.",
    body:
      "Werterhaltung beginnt mit der richtigen Pflege. Wir bereiten Innenraum und Lack professionell auf, schützen den Lack mit Folie oder Keramikversiegelung und verändern auf Wunsch die Optik mit einer Vollfolierung.\n\nVor der Leasingrückgabe bringen wir Ihr Fahrzeug in einen Zustand, der Nachbelastungen vermeidet.",
    items: [
      { title: "Fahrzeugaufbereitung", text: "Innen- und Außenaufbereitung inklusive Lackpolitur." },
      { title: "Fahrzeugfolierung", text: "Farbwechsel, Teilfolierung und Designs — reversibel und lackschonend." },
      { title: "Lackschutzfolierung (PPF)", text: "Transparente Schutzfolie gegen Steinschläge und Kratzer." },
      { title: "Keramikversiegelung", text: "Langanhaltender Glanz und leichtere Pflege durch Keramikbeschichtung." },
      { title: "Trockeneisreinigung", text: "Rückstandsfreie Reinigung von Motorraum, Unterboden und Innenraum." },
      { title: "Leasingrückgabe-Aufbereitung", text: "Sichtprüfung, Smart Repair und Aufbereitung vor der Rückgabe." },
    ],
    faq: [
      { q: "PPF oder Keramikversiegelung – was ist sinnvoller?", a: "PPF schützt mechanisch vor Steinschlägen, eine Keramikversiegelung vor allem vor Umwelteinflüssen und erleichtert die Pflege. Beides lässt sich kombinieren." },
    ],
    seoTitle: "Fahrzeugaufbereitung, Folierung, PPF & Keramik",
    seoDescription:
      "Fahrzeugaufbereitung, Folierung, Lackschutzfolie (PPF), Keramikversiegelung, Trockeneisreinigung und Leasingrückgabe-Aufbereitung bei WIRIDA.",
    seoKeywords: "Fahrzeugaufbereitung, Autofolierung, PPF, Lackschutzfolie, Keramikversiegelung, Trockeneisreinigung, Leasingrückgabe",
  },
  {
    slug: "schadenmanagement",
    title: "Schadenmanagement",
    shortTitle: "Schadenmanagement",
    tagline: "Ein Ansprechpartner. Vom Schaden bis zur Übergabe.",
    intro:
      "Wir nehmen Ihren Schaden auf, bewerten ihn und koordinieren die gesamte Abwicklung — mit Versicherung, Gutachtern und Partnerbetrieben.",
    body:
      "Nach einem Unfall sollen Sie sich um nichts kümmern müssen. Wir dokumentieren den Schaden, erstellen die Kalkulation und stimmen uns mit allen Beteiligten ab.\n\nLeistungen, die wir nicht selbst erbringen, vermitteln wir an geprüfte Partnerbetriebe — und behalten dabei Qualität und Termine für Sie im Blick.",
    items: [
      { title: "Schadenaufnahme und Schadenbewertung", text: "Fotodokumentation, Kalkulation und transparente Einschätzung." },
      { title: "Schadenmanagement und Schadenabwicklung", text: "Wir übernehmen die Kommunikation mit allen Beteiligten." },
      { title: "Koordination von Reparaturleistungen", text: "Ein Ablauf, ein Termin­plan, ein Ansprechpartner." },
      { title: "Vermittlung an Partnerbetriebe", text: "Geprüfte Partner für Leistungen außerhalb unseres Hauses." },
      { title: "Unterstützung bei der Versicherungsabwicklung", text: "Hilfe bei Haftpflicht-, Kasko- und Leasingschäden." },
    ],
    faq: [
      { q: "Was muss ich nach einem Unfall tun?", a: "Melden Sie uns den Schaden mit ein paar Fotos per WhatsApp oder über das Schadenformular. Wir melden uns und besprechen die nächsten Schritte." },
    ],
    seoTitle: "Schadenmanagement & Versicherungsabwicklung",
    seoDescription:
      "Schadenaufnahme, Bewertung und komplette Schadenabwicklung mit Versicherung und Partnerbetrieben. WIRIDA koordiniert alles aus einer Hand.",
    seoKeywords: "Schadenmanagement, Schadenabwicklung, Unfallschaden Versicherung, Schadenbewertung",
  },
  {
    slug: "mobilitaet-fahrzeugservice",
    title: "Mobilität & Fahrzeugservice",
    shortTitle: "Mobilität & Service",
    tagline: "Mobil bleiben, während wir reparieren.",
    intro:
      "Ersatzfahrzeug, Hol- und Bringservice oder Transport: Wir sorgen dafür, dass Sie während der Reparatur mobil bleiben.",
    body:
      "Eine Reparatur soll Ihren Alltag nicht aufhalten. Deshalb bieten wir Ersatzmobilität, holen Ihr Fahrzeug auf Wunsch ab und bringen es nach der Reparatur zurück.\n\nNicht fahrbereite Fahrzeuge transportieren wir sicher in unsere Werkstatt.",
    items: [
      { title: "Fahrzeugvermietung", text: "Fahrzeuge für kurze und längere Zeiträume." },
      { title: "Ersatzmobilität", text: "Ein Ersatzfahrzeug für die Dauer der Reparatur." },
      { title: "Hol- und Bringservice", text: "Wir holen Ihr Fahrzeug ab und bringen es repariert zurück." },
      { title: "Fahrzeugtransport", text: "Sicherer Transport nicht fahrbereiter Fahrzeuge." },
    ],
    faq: [],
    seoTitle: "Ersatzwagen, Hol- & Bringservice, Fahrzeugtransport",
    seoDescription:
      "Fahrzeugvermietung, Ersatzmobilität, Hol- und Bringservice sowie Fahrzeugtransport – damit Sie während der Reparatur mobil bleiben.",
    seoKeywords: "Ersatzwagen, Hol- und Bringservice, Fahrzeugtransport, Mietwagen Werkstatt",
  },
];
