/**
 * Inhaltsupdate 2026-12 für eine bestehende Datenbank (Texte laut Kundenliste).
 *   node prisma/updates/2026-12-inhalte.mjs                     nur anzeigen
 *   node prisma/updates/2026-12-inhalte.mjs --apply <ordner>    Sicherung in <ordner> schreiben, dann ausführen
 *   node prisma/updates/2026-12-inhalte.mjs --test <dump.json>  Plan gegen einen Datenbankauszug prüfen
 * Felder werden nur ersetzt, wenn sie noch den alten Ausgangstext enthalten; im Admin Geändertes bleibt.
 */
import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const data = JSON.parse(readFileSync(new URL("./2026-12-inhalte.json", import.meta.url), "utf8"));

const norm = (v) => {
  if (Array.isArray(v)) return v.map(norm);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((k) => [k, norm(v[k])]));
  return v;
};
const same = (a, b) => JSON.stringify(norm(a ?? "")) === JSON.stringify(norm(b ?? ""));

function plan(db) {
  const ops = [];
  const kept = [];
  for (const [table, key] of [["Service", "slug"], ["Location", "slug"], ["PageSeo", "path"]]) {
    for (const [name, fields] of Object.entries(data.change[table])) {
      const row = db[table].find((r) => r[key] === name);
      if (!row) {
        kept.push(`${table} ${name} fehlt`);
        continue;
      }
      const set = {};
      for (const [f, [from, to]] of Object.entries(fields)) {
        if (same(row[f], to)) continue;
        if (same(row[f], from)) set[f] = to;
        else kept.push(`${table} ${name}.${f}`);
      }
      if (Object.keys(set).length) ops.push({ kind: "update", table, key, name, set });
    }
  }
  const sv = data.insert.service;
  if (!db.Service.some((r) => r.slug === sv.slug)) {
    const at = (db.Service.find((r) => r.slug === "fahrzeugaesthetik-werterhaltung")?.sortOrder ?? db.Service.length) + 1;
    ops.push({ kind: "shift", table: "Service", from: at, by: 1 });
    ops.push({ kind: "insert", table: "Service", name: sv.slug, set: { ...sv, sortOrder: at, published: true } });
  }
  const faqs = data.insert.faqs.filter((f) => !db.Faq.some((r) => r.scope === f.scope && r.question === f.question));
  if (faqs.length) {
    ops.push({ kind: "shift", table: "Faq", from: 0, by: faqs.length });
    faqs.forEach((f, i) => ops.push({ kind: "insert", table: "Faq", name: f.question, set: { ...f, sortOrder: i, published: true } }));
  }
  for (const p of data.insert.pages) {
    if (!db.PageSeo.some((r) => r.path === p.path)) ops.push({ kind: "insert", table: "PageSeo", name: p.path, set: p });
  }
  return { ops, kept };
}

function show({ ops, kept }) {
  for (const o of ops) console.log(o.kind, o.table, o.kind === "shift" ? `sortOrder ab ${o.from} um +${o.by}` : `${o.name} [${Object.keys(o.set).join(", ")}]`);
  if (kept.length) console.log("Bleibt unverändert (im Admin geändert oder nicht vorhanden):\n  " + kept.join("\n  "));
  console.log(`${ops.length} Schritte`);
}

async function main() {
  const [mode, arg] = process.argv.slice(2);
  if (mode === "--test") return show(plan(JSON.parse(readFileSync(arg, "utf8"))));
  const apply = mode === "--apply";
  if (apply && !arg) throw new Error("Ordner für die Sicherung angeben");
  await import("dotenv/config");
  const { default: pg } = await import("pg");
  const c = new pg.Client({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL, connectionTimeoutMillis: 12000 });
  await c.connect();
  try {
    await c.query(apply ? "begin" : "begin read only");
    const db = {};
    for (const t of ["Service", "Location", "Faq", "PageSeo"]) db[t] = (await c.query(`select * from "${t}"`)).rows;
    const cols = {};
    const info = await c.query("select table_name, column_name, data_type from information_schema.columns where table_schema = current_schema()");
    for (const r of info.rows) (cols[r.table_name] ??= {})[r.column_name] = r.data_type;
    const p = plan(db);
    show(p);
    if (!apply) {
      await c.query("rollback");
      return;
    }
    mkdirSync(arg, { recursive: true });
    const file = path.join(arg, `inhalte-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
    writeFileSync(file, JSON.stringify(db));
    for (const o of p.ops) {
      if (o.kind === "shift") {
        await c.query(`update "${o.table}" set "sortOrder" = "sortOrder" + $1 where "sortOrder" >= $2`, [o.by, o.from]);
        continue;
      }
      const set = { ...o.set };
      if (cols[o.table].updatedAt) set.updatedAt = new Date();
      if (o.kind === "insert" && cols[o.table].id) set.id = randomUUID();
      const names = Object.keys(set);
      const values = names.map((k) => (/^jsonb?$/.test(cols[o.table][k]) ? JSON.stringify(set[k]) : set[k]));
      if (o.kind === "update") {
        const pairs = names.map((k, i) => `"${k}" = $${i + 1}`).join(", ");
        await c.query(`update "${o.table}" set ${pairs} where "${o.key}" = $${names.length + 1}`, [...values, o.name]);
      } else {
        await c.query(`insert into "${o.table}" (${names.map((k) => `"${k}"`).join(", ")}) values (${names.map((_, i) => `$${i + 1}`).join(", ")})`, values);
      }
    }
    await c.query("commit");
    console.log("Fertig. Sicherung:", file);
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    await c.end();
  }
}

main().catch((e) => {
  console.error("Fehler:", e.message);
  process.exitCode = 1;
});
