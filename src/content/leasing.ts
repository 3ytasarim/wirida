/**
 * Inhalte der Seite „Leasingrückgabe“. Die Einordnung orientiert sich fachlich am DEKRA-Schadenkatalog
 * „Fair Return für Pkw“ und ist in eigenen Worten zusammengefasst. Keine DEKRA-Bilder oder -Logos verwenden,
 * solange dafür keine Freigabe vorliegt.
 */
export type LeasingArea = { id: string; title: string; image: string; alt: string; ok: string[]; bad: string[]; help?: { label: string; href: string } };

const IMG = (n: string) => `/images/${n}.webp`;

export const LEASING_AREAS: LeasingArea[] = [
  {
    id: "lack",
    title: "Lack",
    image: IMG("wirida/lackierkabine-2"),
    alt: "Sportwagen in der WIRIDA-Lackierkabine",
    ok: ["Feine Oberflächenkratzer, die sich auspolieren lassen", "Leichte Abschürfungen an Türkanten und Ladekante", "Kleine Steinschläge, die nicht bis zur Grundierung reichen", "Spuren aus der Waschanlage"],
    bad: ["Kratzer, die sich nicht auspolieren lassen", "Steinschläge bis zur Grundierung, Abplatzer und Rost", "Sichtbare Farbunterschiede nach einer Lackierung", "Werbefolien oder deren Rückstände"],
    help: { label: "Karosserie & Lack", href: "/leistungen/karosserie-lack" },
  },
  {
    id: "karosserie",
    title: "Karosserie",
    image: IMG("wirida/karosserieinstandsetzung"),
    alt: "WIRIDA-Mitarbeiter richtet einen beschädigten Kotflügel",
    ok: ["Leichte Parkdellen ohne Lackschaden", "Leichter Abrieb an Stoßleisten"],
    bad: ["Starke Dellen und verformte Bauteile", "Hagel- und Unfallschäden", "Spuren einer unvollständigen Unfallreparatur", "Bohrlöcher"],
    help: { label: "Smart Repair", href: "/leistungen/smart-repair" },
  },
  {
    id: "glas",
    title: "Glas & Licht",
    image: IMG("wirida/autoglas"),
    alt: "WIRIDA-Mitarbeiter setzt eine Windschutzscheibe ein",
    ok: ["Leichte Kratzer und Steinschläge, die die Sicht nicht beeinträchtigen", "Fachgerecht reparierte Steinschläge"],
    bad: ["Risse in der Scheibe", "Schäden im Sichtfeld", "Gesprungene oder undichte Scheinwerfer", "Unsachgemäß ausgeführte Reparaturen"],
    help: { label: "Autoglas & Karosserie", href: "/leistungen/karosserie-lack" },
  },
  {
    id: "raeder",
    title: "Felgen & Reifen",
    image: IMG("wirida/cnc-felgeninstandsetzung"),
    alt: "Aluminiumfelge in der CNC-Drehmaschine bei WIRIDA",
    ok: ["Mehr als 2 mm Profiltiefe", "Leichte Kratzer an der Felge ohne Materialabtrag", "Leichte Abschürfungen an der Reifenaußenseite"],
    bad: ["Profiltiefe von 2 mm oder weniger", "Einseitig abgefahrene, poröse oder beschädigte Reifen", "Risse, Verformungen oder Korrosion an der Felge", "Kratzer mit Materialabtrag"],
    help: { label: "Felgeninstandsetzung", href: "/leistungen/felgeninstandsetzung-cnc" },
  },
  {
    id: "innenraum",
    title: "Innenraum",
    image: IMG("wirida/smart-repair-leder"),
    alt: "Ledersitz wird bearbeitet",
    ok: ["Normale Verschmutzung", "Leichter Abrieb an Sitzen und Verkleidungen", "Leichte Farbveränderungen"],
    bad: ["Starke Flecken, Risse und Brandlöcher", "Bohrlöcher im sichtbaren Bereich", "Anhaltende Gerüche", "Defekte Anzeigen oder fehlende Teile"],
    help: { label: "Aufbereitung", href: "/leistungen/fahrzeugaesthetik-werterhaltung" },
  },
  {
    id: "technik",
    title: "Technik",
    image: IMG("wirida/mechanik"),
    alt: "WIRIDA-Mechaniker arbeitet im Motorraum",
    ok: ["Verschleiß, der zu Alter und Laufleistung passt", "Leichte Ölfeuchtigkeit"],
    bad: ["Undichtigkeiten an Motor oder Getriebe", "Gebrochene Federn und gerissene Manschetten", "Abgefahrene Bremsbeläge oder Bremsscheiben", "Durchrostung und Anstoßschäden am Unterboden"],
    help: { label: "Mechanik", href: "/leistungen/mechanik-fahrzeugtechnik" },
  },
  {
    id: "wartung",
    title: "Wartung & HU",
    image: IMG("werkstatt/diagnose"),
    alt: "Diagnosetablet mit OBD-Stecker",
    ok: ["Hauptuntersuchung wird in Kürze fällig", "Zahnriemenwechsel wird in Kürze fällig"],
    bad: ["Überfällige Hauptuntersuchung", "Überfällige Wartung", "Fehlermeldungen der Bordelektronik"],
    help: { label: "Diagnose & Service", href: "/leistungen/mechanik-fahrzeugtechnik" },
  },
  {
    id: "fehlteile",
    title: "Fehlende Teile",
    image: IMG("wirida/schadenmanagement"),
    alt: "WIRIDA-Mitarbeiter prüft ein Fahrzeug mit dem Tablet",
    ok: ["Das Fahrzeug ist vollständig, alle Unterlagen liegen vor"],
    bad: ["Fehlende Serienausstattung", "Fehlende Bescheinigungen für Umbauten"],
  },
];

/** hud = Statuszeilen auf dem Bild, reine Gestaltung ohne Bezug zu einem echten Auftrag. */
export const LEASING_STEPS: { title: string; text: string; image: string; hud: [string, string][] }[] = [
  {
    title: "Zustand prüfen",
    text: "Wir sehen uns Lack, Karosserie, Glas, Räder, Innenraum und Technik an und dokumentieren den Zustand mit Fotos.",
    image: "/images/werkstatt/lackkorrektur.webp",
    hud: [["Lack & Karosserie", "geprüft"], ["Räder & Glas", "geprüft"], ["Fotos", "dokumentiert"]],
  },
  {
    title: "Einordnen",
    text: "Übliche Gebrauchsspur oder Schaden? Sie erhalten eine verständliche Einschätzung zu jeder Auffälligkeit.",
    image: "/images/werkstatt/ausbeulen.webp",
    hud: [["Feine Kratzer", "Gebrauchsspur"], ["Delle in der Tür", "Schaden"]],
  },
  {
    title: "Kosten abwägen",
    text: "Sie sehen vorab, was die Reparatur kostet. So entscheiden Sie, welche Arbeiten sich vor der Rückgabe lohnen.",
    image: "/images/werkstatt/diagnose.webp",
    hud: [["Reparaturkosten", "vorab bekannt"], ["Entscheidung", "liegt bei Ihnen"]],
  },
  {
    title: "Instand setzen",
    text: "Smart Repair, Felgen, Lack und Aufbereitung aus einer Hand – nur die Arbeiten, die Sie freigeben.",
    image: "/images/werkstatt/spot-repair.webp",
    hud: [["Freigabe", "erteilt"], ["Smart Repair", "läuft"]],
  },
  {
    title: "Zurückgeben",
    text: "Ihr Fahrzeug steht gereinigt und dokumentiert bereit. Auf Wunsch übernehmen wir den Transport.",
    image: "/images/werkstatt/keramik.webp",
    hud: [["Fahrzeug", "gereinigt"], ["Zustand", "dokumentiert"], ["Transport", "auf Wunsch"]],
  },
];

export const LEASING_CHECKLIST: { title: string; items: string[] }[] = [
  { title: "Unterlagen", items: ["Serviceheft", "Bordbuch", "Zulassungsbescheinigung", "Tank- und Servicekarten", "Radio-Code-Karte"] },
  { title: "Schlüssel & Technik", items: ["Alle Schlüssel inklusive Ersatzschlüssel", "Fernbedienungen", "Navigations-CD oder -DVD", "Anhängerkupplung mit Schlüssel"] },
  { title: "Räder & Werkzeug", items: ["Sommer- und Winterradsatz", "Reserverad oder Kompressor mit Reifenfüllmittel", "Bordwerkzeug"] },
  { title: "Ausstattung", items: ["Verbandkasten, Warndreieck und Warnweste", "Gepäckraumabdeckung und Trennnetz", "Ausgebaute Sitze und Sitzbezüge", "Persenning beim Cabrio"] },
];

export const LEASING_FAQ = [
  {
    q: "Was gilt bei der Leasingrückgabe als normale Gebrauchsspur?",
    a: "Spuren, die zu Alter und Laufleistung des Fahrzeugs passen, etwa feine auspolierbare Kratzer, leichte Abschürfungen an Türkanten oder normale Verschmutzung im Innenraum. Entscheidend sind Ihr Leasingvertrag und die Bewertung des Leasinggebers.",
  },
  {
    q: "Wann sollte ich mein Leasingfahrzeug prüfen lassen?",
    a: "Am besten einige Wochen vor dem Rückgabetermin. So bleibt Zeit, Angebote zu vergleichen und die gewünschten Arbeiten in Ruhe auszuführen.",
  },
  {
    q: "Lohnt sich eine Reparatur vor der Rückgabe immer?",
    a: "Nicht immer. Wir nennen Ihnen vorab die Reparaturkosten und sagen Ihnen auch, welche Spuren voraussichtlich als üblich gelten. Dann entscheiden Sie, was ausgeführt wird.",
  },
  {
    q: "Darf ich Schäden am Leasingfahrzeug selbst reparieren lassen?",
    a: "Das regelt Ihr Leasingvertrag. Manche Verträge schreiben vor, wo und wie repariert werden darf. Bitte klären Sie das vor der Beauftragung mit Ihrem Leasinggeber.",
  },
  {
    q: "Unterstützt WIRIDA auch Unternehmen mit mehreren Leasingfahrzeugen?",
    a: "Ja. Für Fuhrparks, Autohäuser und Leasinggesellschaften stimmen wir Prüfung, Instandsetzung, Transport und Dokumentation für mehrere Fahrzeuge zentral ab.",
  },
];
