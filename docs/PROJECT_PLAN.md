# WIRIDA GmbH – Website + Admin-Panel

> Stand: 2026-12-05 · Version 1 (lokal fertig, noch nicht live, keine Commits)

## Ziel

Premium-Website für **WIRIDA GmbH** („WIR RICHTEN DEIN AUTO.“) – Fahrzeug- & Schadenzentrum in **Tamm** und **Heilbronn**, Einzugsgebiet Stuttgart · Ludwigsburg · Heilbronn. Über 30 Jahre Erfahrung.

- **Primäres Ziel (CTA):** Schaden melden (Formular mit Fotos) oder WhatsApp
- **Sekundär:** Business-Anfragen (Versicherungen, Autohäuser, Flotten, Leasing, Vermieter)
- **Sprache:** nur Deutsch
- **Designreferenz:** esrbespoke.au – monochrom, Chrom/Silber, große Typografie, ruhige Bewegungen
- **PageSpeed-Ziel:** ≥ 95 (mobil)

## Technik

| Bereich | Lösung |
|---|---|
| Framework | Next.js 16 (App Router, `proxy.ts`), React 19, TypeScript strict |
| Styling | Tailwind CSS v4, eine variable Schrift (Archivo, `wdth`-Achse) über `next/font` |
| Datenbank | Neon PostgreSQL, Prisma 7 (`prisma-client-js` + `@prisma/adapter-pg`) |
| Admin-Login | E-Mail + Passwort (argon2), DB-Sessions, Cookie `wirida_admin` |
| Bilder | Upload → `sharp` → WebP in 640/1280/1920 px (`storage/uploads`) |
| Schadenfotos | privat in `storage/private`, nur für Admins sichtbar |
| Mail | nodemailer (SMTP über `.env`), Anfragen gehen an `info@wirida.de` |
| Rendering | Seiten statisch mit ISR (1 h), Admin-Speichern löst `revalidatePath` aus |
| Animation | CSS + IntersectionObserver; seit Runde 2 zusätzlich `gsap` (Statement-Typo), `motion` (Business-Panel, Fahrzeugmenü), `three` (3D-Fahrzeugbühne) – PageSpeed hier bewusst nachrangig |

Port lokal: **3570** (`npm run dev`).

## Seitenstruktur

- `/` Startseite – Video-Hero (lädt nach dem Seitenaufbau), Slogan, 30+ Jahre, Leistungsübersicht, CNC-Technologie mit Vorher-Nachher-Regler, Ablauf, Business, Standorte, Blog, FAQ, CTA
- `/leistungen` + 7 Detailseiten (Karosserie & Lack, Mechanik & Fahrzeugtechnik, Smart Repair, Felgeninstandsetzung & CNC-Technologie, Fahrzeugästhetik & Werterhaltung, Schadenmanagement, Mobilität & Fahrzeugservice)
- `/business` – 8 Zielgruppen aus dem Briefing
- `/ueber-uns`, `/standorte`, `/standorte/tamm`, `/standorte/heilbronn`
- `/schaden-melden` – Formular (Name, Telefon, E-Mail, Marke/Modell, Leistung, Beschreibung, bis 8 Fotos, Wunschstandort; Privat/Business-Umschalter) + WhatsApp
- `/blog`, `/blog/[slug]`, `/blog/kategorie/[slug]`
- `/impressum`, `/datenschutz` (Text im Admin)
- Dauerhafter WhatsApp-Button (erscheint, sobald die Nummer im Admin eingetragen ist)

## Admin-Panel (`/admin`, Glas-Design)

Übersicht (inkl. „Noch offen für den Livegang“ + SEO-Check) · Anfragen · Leistungen · Blog + Kategorien · Vorher-Nachher · Standorte · FAQ · **Seiten & SEO** (Title, Description, Keywords, Canonical, OG-Bild, noindex – mit Google-Vorschau und Zeichenzähler) · Weiterleitungen (301/302) · Einstellungen (Kontakt, WhatsApp, Startseiten-Medien, Tracking, Rechtstexte) · Passwort.

## SEO / GEO

- Meta, Canonical, OpenGraph, Twitter Card je Seite – im Admin überschreibbar
- JSON-LD: Organization + WebSite, AutoRepair je Standort, Service, BreadcrumbList, FAQPage, BlogPosting
- Dynamische `sitemap.xml` (ohne noindex-Seiten), `robots.txt`, `/llms.txt`
- Weiterleitungstabelle für alte URLs
- Search-Console- und Bing-Verifizierung über den Admin

## Datenschutz

- Cookie-Hinweis nur, wenn GTM oder Clarity eingetragen sind; Skripte laden erst nach Einwilligung
- Formularschutz: Honeypot, Zeitprüfung, Rate-Limit (5 Anfragen/Stunde je IP, IP nur gehasht gespeichert)

## Qualitätsstand (2026-12-05, lokal, Produktions-Build)

- `tsc` und ESLint fehlerfrei, `next build` erfolgreich (28 statische Seiten)
- Alle öffentlichen Seiten 200, 404 für unbekannte URLs
- Mobil 320 px und 375 px: keine seitliche Überbreite auf allen 20 geprüften Seiten
- Lighthouse mobil: Accessibility 100 · Best Practices 100 · SEO 100
- Lighthouse mobil Performance: **92–97** mit an PSI angepasster CPU-Drosselung, 85–95 mit Standardwerten auf diesem Rechner (Lighthouse meldet selbst „langsamere CPU als erwartet“). Tatsächlich gemessenes LCP ≈ 0,7 s, CLS 0.
  - Die simulierte LCP (~2,7 s) wird durch Schrift (89 KB) und Next/React-Basis-JS (~150 KB) bestimmt; eigener Client-Code nur ~21 KB.
  - **Endgültige PSI-Messung erst auf der Live-Domain** (Server mit Brotli/CDN) möglich.

## 21st.dev-Komponenten (Lesezeichenliste, 25 Einträge – alle geprüft)

| Komponente | Einsatz |
|---|---|
| Collapsing Cards Accordion | Startseite: 7 Leistungs-Panels (ab Desktop; mobil nummerierter Index) |
| Compare Reveal | Vorher-Nachher-Regler: Feder, Demo-Bewegung, Tastatur, Doppelklick |
| Footer with Minimal Outline | Footer: WIRIDA-Logo als große Kontur |
| Rounded Top Footer | Footer: Chrom-Lichtkante oben (nur die Licht-Idee, Layout bleibt) |
| Border Beam | CTA-Band, WhatsApp-Karte |
| Stats Band + Corner Frame | Über uns: Kennzahlen zählen hoch |
| Shimmer Text | Startseite: Chrom-Glanz über den Slogan |
| Marquee (tom_ui) + Kontur-Laufband | Startseite: großer Kontur-Slogan + gegenläufige Leistungen, Randmaske, Pause bei Hover |
| Layered Text (GSAP) | Startseite: „Wir richten dein Auto.“ – Chrom-Lage hebt sich ab, Kontur darunter |
| Stepper | Ablauf (Startseite + Leistungen): Indikatoren mit sich füllender Linie |
| Car Drop Menu (three.js) | Leistungen: „Jedes Fahrzeug. Jede Klasse.“ – 4 Fahrzeugklassen fallen gefedert auf die Bühne |
| Features With Panel (motion) | Business: 8 Zielgruppen mit klebendem Detail-Panel (mobil Karten) |
| 3D Topology Mesh | Business: Drahtgitter (Felge → Welle → Helix → Möbius) hinter „Kooperation“ |
| Squeeze Carousel | Über uns: „Sieben Bereiche. Ein Haus.“ – Werkstattbereiche |
| Perspective Gallery | Über uns: Werte als 3D-Kartenstreifen |

Doppelt bzw. bereits abgedeckt: Interactive Image Accordion (= Leistungs-Akkordeon), Image Comparison Slider (= Compare Reveal).
Bewusst nicht übernommen: Hero Scrub (braucht Einzelbilder aus eigenem WIRIDA-Video), Halo Reel und Works Wheel (brauchen echte Projektfotos – Kandidaten für eine spätere Referenzgalerie), Portfolio Scroll Grid (ebenfalls Fotos), Portfolio Hero (Autoren-/Buch-Layout, passt inhaltlich nicht), Avatar (keine Team-/Kundenfotos).

**Demo-Video (nur lokal):** Das Hero zeigt lokal das ESR-Bespoke-Video aus `public/demo/hero-demo.mp4` (via `DEMO_HERO_VIDEO` in `.env.local`, beides git-ignoriert). Fremdes Material – darf nicht live gehen; das eigene WIRIDA-Video wird im Admin eingetragen und hat Vorrang.

## Offene Punkte (vom Kunden benötigt)

| Punkt | Wo eintragen |
|---|---|
| WhatsApp-Nummer, Telefon | Admin → Einstellungen → Kontakt |
| Adressen, Öffnungszeiten, Telefon je Standort, Koordinaten | Admin → Standorte |
| Impressum & Datenschutzerklärung (rechtlich geprüfte Texte) | Admin → Einstellungen → Recht |
| SMTP-Zugang für info@wirida.de | `.env` (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS) |
| Hero-Video + Posterbild, echte Fotos (Werkstatt, Team, CNC, Leistungen) | Admin → Einstellungen → Startseite bzw. Leistungen |
| Vorher-Nachher-Bildpaare | Admin → Vorher-Nachher |
| Google Tag Manager / Clarity (optional) | Admin → Einstellungen → Tracking |

Bis dahin zeigen alle Bildflächen neutrale, markengerechte Platzhalter.

## Livegang (noch nicht begonnen)

1. Offene Punkte oben füllen
2. Server/Hosting festlegen (Node 20+; `storage/` muss persistent sein)
3. `npm ci && npx prisma migrate deploy && npm run build && npm start`
4. `NEXT_PUBLIC_SITE_URL` prüfen, Domain + SSL
5. Search Console: Sitemap einreichen; danach PSI auf der Live-Domain messen
