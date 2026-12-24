/**
 * Pakete ohne Preise (Startseite und Geschäftskunden).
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
