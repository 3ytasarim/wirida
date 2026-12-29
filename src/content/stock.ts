/**
 * WIRIDA-Bildwelt (vom Kunden geliefert, /public/images/wirida). Greift, solange im
 * Admin-Panel kein eigenes Bild hinterlegt ist.
 */
const W = (name: string) => `/images/wirida/${name}.webp`;

export const STOCK_SERVICE_IMAGES: Record<string, { src: string; alt: string }> = {
  "karosserie-lack": { src: W("lackierkabine-2"), alt: "Sportwagen wird in der WIRIDA-Lackierkabine lackiert" },
  "mechanik-fahrzeugtechnik": { src: W("mechanik"), alt: "WIRIDA-Mechaniker arbeitet im Motorraum eines Fahrzeugs" },
  "smart-repair": { src: W("smart-repair"), alt: "Ledersitz wird im Smart-Repair-Verfahren bearbeitet" },
  "felgeninstandsetzung-cnc": { src: W("cnc-felgeninstandsetzung"), alt: "Felge in der CNC-Maschine bei WIRIDA" },
  "fahrzeugaesthetik-werterhaltung": { src: W("aufbereitung"), alt: "Sportwagen mit Schaum bei der Handwäsche" },
  fahrzeugfolierung: { src: W("fahrzeugfolierung"), alt: "Fahrzeug wird mit matter Folie beklebt" },
  schadenmanagement: { src: W("schadenmanagement"), alt: "WIRIDA-Mitarbeiter nimmt einen Schaden am Tablet auf" },
  "mobilitaet-fahrzeugservice": { src: W("abschleppwagen"), alt: "WIRIDA-Transporter mit aufgeladenem Fahrzeug" },
};

const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;
/** Unsplash-Szenen des Prozess-Panels (zurzeit auf keiner Seite eingebunden). */
export const STOCK_SCENE = {
  car: U("1698533188457-58dc4a904efd"),
  damage: U("1762049297259-f9fdd460ec99"),
  assess: U("1597328290883-50c5787b7c7e"),
  wheel: U("1763630817192-9650723d1157"),
  keys: U("1761014586544-53fe5e1f1e25"),
  polish: U("1780558852670-3f49298ecc1f"),
};

/** Business-Zielgruppen, gleiche Reihenfolge wie BUSINESS_SEGMENTS. */
export const STOCK_BUSINESS = [
  { src: W("gebrauchtwagenhandel"), alt: "Ausstellungshalle eines Autohauses mit vielen Fahrzeugen" },
  { src: W("schadenmanagement"), alt: "WIRIDA-Mitarbeiter dokumentiert einen Schaden am Tablet" },
  { src: W("leasing-und-mietwagen"), alt: "Luftaufnahme eines Parkplatzes mit vielen Fahrzeugen" },
  { src: W("fuhrpark"), alt: "Zwei Personen besprechen sich vor einem Fuhrpark" },
  { src: W("kfz-werkstaetten"), alt: "Handschlag vor einer Partnerwerkstatt" },
];

export function withStockImage<T extends { slug: string; image: string; imageAlt?: string }>(s: T): T {
  if (s.image) return s;
  const st = STOCK_SERVICE_IMAGES[s.slug];
  return st ? { ...s, image: st.src, imageAlt: s.imageAlt || st.alt } : s;
}
