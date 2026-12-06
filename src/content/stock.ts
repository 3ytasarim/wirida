/**
 * Vorläufige Bildwelt: lizenzfreie Fotos von Unsplash (Unsplash-Lizenz – kommerzielle
 * Nutzung erlaubt, Nennung nicht Pflicht). Greifen NUR, solange im Admin-Panel kein
 * eigenes Bild hinterlegt ist. Vor dem Livegang durch echte WIRIDA-Fotos ersetzen.
 */
const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

export const STOCK_SERVICE_IMAGES: Record<string, { src: string; alt: string }> = {
  "karosserie-lack": { src: U("1632605185825-fd583793fa73"), alt: "Karosseriearbeiten an einem Fahrzeug in der Werkstatt" },
  "mechanik-fahrzeugtechnik": { src: U("1625047509248-ec889cbff17f"), alt: "Mechaniker prüft den Motorraum eines Fahrzeugs" },
  "smart-repair": { src: U("1780558852670-3f49298ecc1f"), alt: "Motorhaube wird mit einer Poliermaschine bearbeitet" },
  "felgeninstandsetzung-cnc": { src: U("1763630817192-9650723d1157"), alt: "Nahaufnahme einer glänzenden Leichtmetallfelge" },
  "fahrzeugaesthetik-werterhaltung": { src: U("1761312834150-4beefff097a7"), alt: "Schwarzes Fahrzeug mit Schaum bei der Aufbereitung" },
  schadenmanagement: { src: U("1597328290883-50c5787b7c7e"), alt: "Unfallfahrzeug mit beschädigter Front" },
  "mobilitaet-fahrzeugservice": { src: U("1761014586544-53fe5e1f1e25"), alt: "Übergabe eines Fahrzeugschlüssels" },
};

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
  { src: U("1450101499163-c8848c66ca85"), alt: "Unterlagen werden unterschrieben" },
  { src: U("1777175013302-eaf4b3ef785a"), alt: "Neuwagen in einem Autohaus" },
  { src: U("1506521781263-d8422e82f27a"), alt: "Luftaufnahme eines Parkplatzes mit vielen Fahrzeugen" },
  { src: U("1643792801605-1f8081811439"), alt: "Fahrzeugschlüssel vor einem silbernen Auto" },
  { src: U("1630165356623-266076eaceb6"), alt: "Reihe geparkter Mietfahrzeuge" },
  { src: U("1723099971299-3789db53604c"), alt: "Fahrzeug auf der Hebebühne" },
  { src: U("1771340012319-0b4fca008b54"), alt: "Mechaniker in der Werkstatt" },
  { src: U("1521791136064-7986c2920216"), alt: "Handschlag zweier Geschäftspartner" },
];

export function withStockImage<T extends { slug: string; image: string; imageAlt?: string }>(s: T): T {
  if (s.image) return s;
  const st = STOCK_SERVICE_IMAGES[s.slug];
  return st ? { ...s, image: st.src, imageAlt: s.imageAlt || st.alt } : s;
}
