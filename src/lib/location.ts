type RouteLoc = { name: string; street: string; zip: string; city: string; mapUrl: string };

/** Link zum Routenplaner (kein eingebettetes Karten-Widget → schneller & datensparsam). */
export function routeUrl(l: RouteLoc) {
  return l.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([l.name, l.street, l.zip, l.city].filter(Boolean).join(", "))}`;
}
