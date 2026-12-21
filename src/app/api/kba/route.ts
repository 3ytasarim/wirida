import { readFile } from "fs/promises";
import path from "path";
import { PRIVATE_ROOT } from "@/lib/uploads";

/**
 * HSN/TSN → Hersteller und Typ.
 * Die Zuordnungstabelle liegt NICHT im Repository: Sie stammt aus den KBA-Verzeichnissen
 * (SV 3.2 / SV 4.2, Nutzung nur mit Zustimmung des KBA) und wird nur auf dem Server abgelegt –
 * Pfad über KBA_DATA_FILE oder standardmäßig <UPLOAD_DIR>/private/kba/typen.json (lokal storage/private/kba/typen.json).
 * Format: { "0005": { "m": "BMW", "t": { "ABC": "320D TOURING" } } }
 * Ohne Datei antwortet der Endpunkt mit { available: false } und das Formular bietet die freie Eingabe an.
 */
type Table = Record<string, { m: string; t?: Record<string, string> }>;

let cache: { table: Table | null; at: number } | null = null;
const TTL = 10 * 60_000;

async function load(): Promise<Table | null> {
  // Fehlende Datei nur kurz merken, damit eine neu abgelegte Tabelle schnell greift
  if (cache && Date.now() - cache.at < (cache.table ? TTL : 30_000)) return cache.table;
  const file = process.env.KBA_DATA_FILE || path.join(PRIVATE_ROOT, "kba", "typen.json");
  let table: Table | null = null;
  try {
    table = JSON.parse(await readFile(file, "utf8")) as Table;
  } catch {
    table = null;
  }
  cache = { table, at: Date.now() };
  return table;
}

/* Einfache Drossel gegen Massenabfragen: max. 60 Abfragen pro IP und Minute. */
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (hits.size > 5000) hits.clear();
  if (arr.length >= 60) return true;
  hits.set(ip, [...arr, now]);
  return false;
}

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

export async function GET(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  if (limited(ip)) return json({ error: "rate" }, 429);

  const url = new URL(req.url);
  const hsn = (url.searchParams.get("hsn") ?? "").trim();
  const tsn = (url.searchParams.get("tsn") ?? "").trim().toUpperCase().slice(0, 3);
  if (!/^\d{4}$/.test(hsn) || (tsn && !/^[A-Z0-9]{3}$/.test(tsn))) return json({ error: "format" }, 400);

  const table = await load();
  if (!table) return json({ available: false });
  const maker = table[hsn];
  if (!maker) return json({ available: true });
  const model = tsn ? maker.t?.[tsn] : undefined;
  return json({ available: true, make: maker.m, model: model ?? null });
}
