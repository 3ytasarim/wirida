/**
 * Pakete ohne Preise (Startseite und Geschäftskunden).
 * VORLÄUFIG: Namen und Punkte stammen aus den vorhandenen Leistungs- und Geschäftskundentexten,
 * bis die endgültigen Inhalte vom Kunden kommen – dann nur diese Datei ändern.
 */
export type ServicePackage = { id: string; name: string; text: string; items: string[]; cta: string; href: string; featured?: boolean };

export const PRIVATE_PACKAGES: ServicePackage[] = [
  {
    id: "care",
    name: "Care",
    text: "Die gründliche Pflege für zwischendurch.",
    items: ["Außenaufbereitung", "Innenraumaufbereitung", "Pflege der Oberflächen"],
    cta: "Paket anfragen",
    href: "/schaden-melden?anliegen=angebot&paket=CARE",
  },
  {
    id: "premium",
    name: "Premium",
    text: "Mehr Glanz und Schutz für den Lack.",
    items: ["Alles aus Care", "Lackkorrektur", "Keramikversiegelung", "Lederreinigung"],
    cta: "Paket anfragen",
    href: "/schaden-melden?anliegen=angebot&paket=PREMIUM",
    featured: true,
  },
  {
    id: "exclusive",
    name: "Exclusive",
    text: "Der volle Umfang für besondere Fahrzeuge.",
    items: ["Alles aus Premium", "Lackschutzfolie (PPF)", "Fahrzeugfolierung", "Trockeneisreinigung"],
    cta: "Paket anfragen",
    href: "/schaden-melden?anliegen=angebot&paket=EXCLUSIVE",
  },
];

export const BUSINESS_PACKAGES: ServicePackage[] = [
  {
    id: "einzelauftrag",
    name: "Einzelauftrag",
    text: "Für den einzelnen Schadenfall oder ein Fahrzeug.",
    items: ["Schadenaufnahme", "Reparatur nach Absprache", "Dokumentation je Vorgang"],
    cta: "Auftrag anfragen",
    href: "/schaden-melden?anliegen=business&paket=Einzelauftrag",
  },
  {
    id: "partnerschaft",
    name: "Partnerschaft",
    text: "Für die regelmäßige Zusammenarbeit.",
    items: ["Fester Ansprechpartner", "Abgestimmte Kapazitäten", "Hol- und Bringservice", "Dokumentation je Fahrzeug"],
    cta: "Partner werden",
    href: "/schaden-melden?anliegen=business&paket=Partnerschaft",
    featured: true,
  },
  {
    id: "outsourcing",
    name: "Outsourcing",
    text: "Für Prozesse, die Sie ganz abgeben möchten.",
    items: ["Eigenes Personal", "Material und Maschinen", "Individuelles Servicekonzept", "Abschließende Prüfung"],
    cta: "Konzept anfragen",
    href: "/schaden-melden?anliegen=business&paket=Outsourcing",
  },
];
