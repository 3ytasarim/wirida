/**
 * Protokolliert Datenbankfehler. Lokal (Entwicklung) ist die Datenbank oft nicht erreichbar –
 * dann greifen die Vorgaben; statt eines Fehlers je Abfrage gibt es nur einen kurzen Hinweis.
 * In Produktion bleibt es ein vollständiger Fehler-Eintrag.
 */
const UNREACHABLE = new Set(["P1000", "P1001", "P1002", "P1010", "P1017"]);
const seen = new Set<string>();

export function logDbError(label: string, err: unknown) {
  const code = (err as { code?: string } | null)?.code ?? "";
  if (process.env.NODE_ENV !== "production" && UNREACHABLE.has(code)) {
    if (seen.has(label)) return;
    seen.add(label);
    console.warn(`${label}: Datenbank lokal nicht erreichbar (${code}) – Vorgaben aktiv`);
    return;
  }
  console.error(label, err);
}
