/**
 * Idempotenter Seed: legt Ausgangsinhalte an, überschreibt aber nichts, was im Admin-Panel gepflegt wurde
 * (vorhandene Datensätze werden übersprungen).
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { SERVICE_SEEDS } from "../src/content/services";
import { FAQ_SEEDS, LOCATION_SEEDS, STATIC_PAGES } from "../src/content/site";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }) });

const CATEGORIES = [
  { slug: "unfall-schaden", name: "Unfall & Schaden", sortOrder: 1 },
  { slug: "felgen-cnc", name: "Felgen & CNC", sortOrder: 2 },
  { slug: "pflege-werterhalt", name: "Pflege & Werterhalt", sortOrder: 3 },
];

const POSTS = [
  {
    slug: "unfall-was-tun-checkliste",
    category: "unfall-schaden",
    title: "Unfall – was tun? Die wichtigsten Schritte nach einem Autounfall",
    excerpt: "Unfallstelle sichern, Daten austauschen, Schaden dokumentieren: Diese Schritte helfen Ihnen, nach einem Unfall den Überblick zu behalten.",
    seoTitle: "Unfall – was tun? Checkliste nach dem Autounfall",
    seoDescription: "Unfallstelle sichern, Polizei rufen, Fotos machen, Versicherung informieren: Die wichtigsten Schritte nach einem Autounfall als kompakte Checkliste.",
    seoKeywords: "Unfall was tun, Autounfall Checkliste, Unfallschaden melden, Versicherung Unfall",
    body: `Ein Unfall kommt immer unerwartet. Wer die wichtigsten Schritte kennt, bleibt ruhiger und vermeidet Fehler, die später Zeit und Geld kosten.

## 1. Unfallstelle sichern

Warnblinker einschalten, Warnweste anziehen und das Warndreieck aufstellen – innerorts etwa 50 Meter, auf Landstraßen rund 100 Meter und auf Autobahnen mindestens 150 Meter hinter der Unfallstelle.

## 2. Verletzte versorgen

Erste Hilfe leisten und bei Verletzten sofort den Notruf **112** wählen.

## 3. Polizei hinzuziehen, wenn nötig

Bei Verletzten, hohem Sachschaden, unklarer Schuldfrage, Mietwagen oder ausländischen Beteiligten ist es sinnvoll, die Polizei zu rufen.

## 4. Schaden dokumentieren

- Fotos aus mehreren Perspektiven: Übersicht, Fahrzeugpositionen, Detailaufnahmen
- Kennzeichen aller beteiligten Fahrzeuge
- Namen und Kontaktdaten von Zeugen

## 5. Daten austauschen

Name, Anschrift, Kennzeichen und Versicherung des Unfallgegners notieren. Ein Schuldanerkenntnis vor Ort sollten Sie nicht unterschreiben.

## 6. Versicherung informieren

Melden Sie den Schaden zeitnah Ihrer Versicherung – in der Regel innerhalb einer Woche.

## 7. Reparatur in Auftrag geben

Schicken Sie uns die Fotos per WhatsApp oder über das [Schadenformular](/schaden-melden). Wir bewerten den Schaden und unterstützen Sie bei der Abwicklung mit der Versicherung.`,
  },
  {
    slug: "glanzgedrehte-felgen-aufbereiten",
    category: "felgen-cnc",
    title: "Glanzgedrehte Felgen aufbereiten: Warum Lackieren nicht reicht",
    excerpt: "Diamond-Cut-Felgen bekommen ihren Glanz auf der Drehbank. Wie die Aufbereitung per CNC funktioniert und worauf es ankommt.",
    seoTitle: "Glanzgedrehte Felgen (Diamond Cut) aufbereiten",
    seoDescription: "Wie glanzgedrehte Diamond-Cut-Felgen per CNC aufbereitet werden, warum Lackieren nicht reicht und wann sich die Aufbereitung lohnt.",
    seoKeywords: "glanzgedrehte Felgen, Diamond Cut Felgen aufbereiten, CNC Felgenaufbereitung, Bordsteinschaden Felge",
    body: `Glanzgedrehte Felgen – oft „Diamond Cut“ genannt – erkennt man an ihrer metallisch glänzenden Sichtfläche mit feinen, gleichmäßigen Rillen. Diese Oberfläche entsteht nicht durch Lack, sondern durch das Abdrehen auf einer Drehmaschine.

## Warum Lackieren nicht reicht

Wird eine glanzgedrehte Felge nach einem Bordsteinschaden einfach überlackiert, verschwindet die typische Drehstruktur. Das Ergebnis sieht matt und uneinheitlich aus.

## So funktioniert die CNC-Aufbereitung

1. Reifen demontieren, Felge reinigen und prüfen
2. Alten Klarlack entfernen und Schäden vorbereiten
3. Kontur der Felge digital erfassen
4. Sichtfläche auf der CNC-Maschine präzise neu abdrehen
5. Klarlack als Schutzschicht auftragen

## Wann ist eine Aufbereitung möglich?

Entscheidend sind die verbleibende Materialstärke und der Zustand der Felge. Risse oder Verformungen am Felgenbett sind ein Ausschlusskriterium – das prüfen wir vor jedem Auftrag.

Mehr zu unserer [Felgeninstandsetzung mit CNC-Technologie](/leistungen/felgeninstandsetzung-cnc).`,
  },
];

async function main() {
  for (const [i, s] of SERVICE_SEEDS.entries()) {
    const exists = await prisma.service.findUnique({ where: { slug: s.slug } });
    if (exists) continue;
    await prisma.service.create({ data: { ...s, highlight: s.highlight ?? "", sortOrder: i + 1 } });
  }
  for (const p of STATIC_PAGES) {
    await prisma.pageSeo.upsert({
      where: { path: p.path },
      create: { path: p.path, label: p.label, title: p.title, description: p.description, keywords: p.keywords },
      update: { label: p.label },
    });
  }
  for (const l of LOCATION_SEEDS) {
    const exists = await prisma.location.findUnique({ where: { slug: l.slug } });
    if (!exists) await prisma.location.create({ data: l });
  }
  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({ data: FAQ_SEEDS.map((f, i) => ({ ...f, sortOrder: i + 1 })) });
  }
  for (const c of CATEGORIES) {
    await prisma.blogCategory.upsert({ where: { slug: c.slug }, create: c, update: {} });
  }
  for (const [i, p] of POSTS.entries()) {
    const exists = await prisma.blogPost.findUnique({ where: { slug: p.slug } });
    if (exists) continue;
    const cat = await prisma.blogCategory.findUnique({ where: { slug: p.category } });
    const { category: _c, ...data } = p;
    await prisma.blogPost.create({
      data: { ...data, categoryId: cat?.id, published: true, publishedAt: new Date(Date.now() - (i + 1) * 86400000), readingMinutes: Math.max(2, Math.round(p.body.split(/\s+/).length / 200)) },
    });
  }
  console.log("Seed abgeschlossen.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
