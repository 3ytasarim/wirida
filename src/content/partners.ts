/**
 * Partnerlogos für das Laufband „Unsere Partner“ (Startseite, unten).
 * Solange die Liste leer ist, erscheint der Abschnitt nicht. Logos als SVG oder transparentes PNG/WebP
 * unter /public/images/partner ablegen und hier eintragen:
 *   { name: "Firma", logo: "/images/partner/firma.svg", url: "https://…" }
 * Nur Logos verwenden, für die eine Freigabe des Partners vorliegt.
 */
export type Partner = { name: string; logo: string; url?: string };
export const PARTNERS: Partner[] = [];
