import { Container, JsonLd } from "@/components/ui/primitives";
import { CtaBand, PageHero } from "@/components/site/blocks";
// import { SqueezeCarousel } from "@/components/ui/squeeze-carousel"; // Werkstattbereiche-Sektion ausgeblendet
import { NotchedCard } from "@/components/ui/notched-card";
import Image from "next/image";
import { Compass, Eye } from "lucide-react";
import Link from "next/link";
import { TEAM_LEAD, TEAM_SITES } from "@/content/team";
import { StatsBand } from "@/components/ui/stats-band";
import { getLocations, getPageSeo, getServices } from "@/lib/data";
import { getSettings, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbLd } from "@/lib/json-ld";

export const revalidate = 3600;

export async function generateMetadata() {
  const seo = await getPageSeo("/ueber-uns");
  return buildMetadata({ path: "/ueber-uns", ...seo, image: seo.ogImage || undefined });
}

/** Unternehmenswerte: reine Darstellung, bewusst ohne Links und Nummern (Kundenwunsch 2026-12-29). */
const VALUES = [
  { title: "Qualität", text: "Handwerkliche Präzision, hochwertige Materialien und sorgfältige Qualitätskontrollen bilden die Grundlage unserer Arbeit.", image: "qualitaet", alt: "Qualitätskontrolle an einem Fahrzeug bei WIRIDA" },
  { title: "Innovation", text: "Wir verbinden modernes Handwerk mit innovativen Technologien, um effiziente und wirtschaftliche Reparaturlösungen zu ermöglichen.", image: "innovation", alt: "Felge in einer CNC-Drehmaschine" },
  { title: "Fachkompetenz", text: "Gewerkeübergreifendes Fachwissen und spezialisierte Reparaturverfahren ermöglichen bedarfsgerechte Lösungen für Ihr Fahrzeug.", image: "fachkompetenz", alt: "WIRIDA-Mechaniker arbeitet im Motorraum" },
  { title: "Vertrauen", text: "Transparente Kommunikation, nachvollziehbare Kosten und verbindliche Absprachen schaffen die Grundlage für eine vertrauensvolle Zusammenarbeit.", image: "vertrauen", alt: "Persönliches Gespräch bei WIRIDA" },
  { title: "Nachhaltigkeit", text: "Instandsetzen statt Austauschen – wann immer es technisch möglich und wirtschaftlich sinnvoll ist, erhalten wir Fahrzeugwerte und schonen Ressourcen.", image: "nachhaltigkeit", alt: "Instandsetzung eines Fahrzeugteils bei WIRIDA" },
  { title: "Verantwortung", text: "Wir übernehmen Verantwortung für die fachgerechte Ausführung unserer Arbeiten, die Sicherheit Ihres Fahrzeugs und eine zuverlässige Auftragsabwicklung.", image: "verantwortung", alt: "Prüfung eines Fahrzeugs bei WIRIDA" },
];

export default async function AboutPage() {
  const [s, services, locations] = await Promise.all([getSettings(), getServices(), getLocations()]);
  return (
    <>
      <PageHero eyebrow="Über WIRIDA" title="Über WIRIDA" subtitle="Handwerk. Technologie. Verantwortung. Das ist WIRIDA." text="Eine neue Marke. Gewachsen aus Erfahrung. Entstanden aus einer klaren Vision: Fahrzeugreparatur und Fahrzeugservice neu zu denken. WIRIDA vereint handwerkliche Fachkompetenz, innovative Reparaturtechnologien und kundenorientierte Dienstleistungen in einem modernen, markenübergreifenden Fahrzeug- und Schadenzentrum." image={s.aboutImage} crumbs={[{ name: "Über WIRIDA", href: "/ueber-uns" }]} />

      <section className="py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="reveal font-wide display-md font-semibold uppercase">
              Mehr als eine Werkstatt. <span className="text-chrome">Ein Partner rund um Ihr Fahrzeug.</span>
            </h2>
          </div>
          <div className="space-y-6 text-lg leading-relaxed text-white/70 lg:col-span-6">
            <p className="reveal">
              WIRIDA steht für „Wir richten dein Auto“ – und für einen klaren Anspruch: professionelle Fahrzeugreparatur, umfassenden Service und wirtschaftliche Lösungen miteinander zu verbinden.
            </p>
            <p className="reveal">
              Mit über 30 Jahren Branchenerfahrung, fundiertem Fachwissen und einer klaren Vision vereinen wir zahlreiche spezialisierte Gewerke und Dienstleistungen unter einer gemeinsamen Marke. An unseren drei Standorten in Tamm, Heilbronn und Beilstein verbinden wir handwerkliche Präzision mit innovativen Technologien, digitalen Prozessen und zentral koordinierten Arbeitsabläufen.
            </p>
            <p className="reveal">
              Unser Konzept bietet entscheidende Vorteile: weniger organisatorischer Aufwand, optimierte Fahrzeugstandzeiten und wirtschaftliche Gesamtlösungen. Von der Fahrzeugabholung über die Instandsetzung bis zur Rückgabe steht Ihnen ein zentraler Ansprechpartner zur Verfügung.
            </p>
            <p className="reveal">
              Ob Privatfahrzeug, Firmenwagen oder Fahrzeugflotte – wir bieten individuelle Lösungen für Privat- und Geschäftskunden, markenübergreifend und bedarfsorientiert.
            </p>
          </div>
        </Container>
      </section>

      <section className="pb-20 sm:pb-28" aria-label="WIRIDA in Zahlen">
        <Container>
          <StatsBand
            className="sb-center"
            showLabel
            stats={[
              { value: 30, suffix: "+", label: "Jahre Branchenerfahrung", detail: "Fundiertes Fachwissen und langjährige Erfahrung im Team." },
              { value: services.length, label: "Leistungsbereiche", detail: "Spezialisierte Gewerke und Dienstleistungen zentral gebündelt." },
              { value: locations.length || 3, label: "Standorte", detail: "Tamm, Heilbronn und Beilstein." },
              { value: 1, label: "Ansprechpartner", detail: "Für Ihre gesamte Auftragsabwicklung." },
            ]}
          />
        </Container>
      </section>

      {/* ── WERKSTATTBEREICHE („Sieben Bereiche. Ein Haus.“) – vorerst ausgeblendet (Kundenwunsch 2026-12-09), zum Einblenden Kommentar entfernen
      <section className="border-t border-white/[0.08] py-24 sm:py-32" aria-labelledby="einblicke-title">
        <Container>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2 id="einblicke-title" className="reveal font-wide display-md font-semibold uppercase">
                Sieben Bereiche. <span className="block text-chrome">Ein Haus.</span>
              </h2>
            </div>
            <p className="reveal text-white/60 lg:col-span-5">Klicken Sie sich durch die Werkstattbereiche – jeder mit eigenen Spezialisten und eigener Technik.</p>
          </div>
          <div className="reveal mt-12">
            <SqueezeCarousel
              label="Werkstattbereiche"
              slides={services.map((x) => ({ id: x.slug, title: x.title, description: x.tagline, image: x.image, imageAlt: x.imageAlt || x.title, overlay: x.shortTitle, action: "Zur Leistung", href: `/leistungen/${x.slug}` }))}
            />
          </div>
        </Container>
      </section>
      ── */}

      <section className="border-t border-white/[0.08] py-20 sm:py-28" aria-label="Vision und Mission">
        <Container className="grid gap-5 lg:grid-cols-2 lg:gap-6">
          {[
            { label: "Vision", Icon: Eye, title: "Unsere Vision", text: "Unsere Vision ist es, neue Maßstäbe im Bereich Fahrzeugreparatur und Fahrzeugservice zu setzen. Wir wollen uns als führendes markenübergreifendes Fahrzeug- und Schadenzentrum in der Region etablieren und durch Leistungsvielfalt, Innovation, Qualität und Wirtschaftlichkeit nachhaltig überzeugen.", image: "/images/wirida/vision.webp", alt: "Blick in die WIRIDA-Werkstatt" },
            { label: "Mission", Icon: Compass, title: "Unsere Mission", text: "Wir machen Fahrzeugreparatur und Fahrzeugservice einfacher, effizienter und wirtschaftlicher. Durch die Bündelung spezialisierter Gewerke, moderne Reparaturtechnologien und kundenorientierte Prozesse bieten wir individuelle Gesamtlösungen aus einer Hand – mit dem Anspruch, Fahrzeugwerte zu erhalten und langfristiges Vertrauen zu schaffen.", image: "/images/wirida/mission.webp", alt: "Gespräch mit Kunden an einem Fahrzeug" },
          ].map((c, i) => (
            <article key={c.label} className="mv-card reveal" style={{ ["--d" as string]: `${i * 110}ms` }}>
              <div className="mv-card-img">
                <Image src={c.image} alt={c.alt} fill sizes="(min-width:1024px) 14rem, 100vw" className="object-cover" />
              </div>
              <div className="min-w-0">
                <p className="mv-card-label">
                  <c.Icon className="size-4" aria-hidden /> {c.label}
                </p>
                <h2 className="mt-3 font-wide text-2xl font-semibold uppercase sm:text-[1.7rem]">{c.title}</h2>
                <p className="mt-4 max-w-md leading-relaxed text-white/70">{c.text}</p>
              </div>
            </article>
          ))}
        </Container>
      </section>

      <section className="py-20 sm:py-28" aria-labelledby="team-title">
        <Container>
          <h2 id="team-title" className="reveal font-wide display-md font-semibold uppercase">
            Unser Team
          </h2>
          <h3 className="reveal mt-12 font-semiwide text-xl font-semibold text-signal">Leitung &amp; zentrale Funktionen</h3>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM_LEAD.map((m, i) => (
              <li key={m.name} className="reveal border-t border-white/10 py-6" style={{ ["--d" as string]: `${(i % 3) * 90}ms` }}>
                <p className="font-semiwide text-2xl font-semibold">{m.name}</p>
                <p className="mt-1.5 leading-relaxed text-white/65">{m.role}</p>
              </li>
            ))}
          </ul>
          <div className="mt-14 grid gap-x-8 gap-y-12 lg:grid-cols-3">
            {TEAM_SITES.map((t, i) => (
              <section key={t.slug} className="reveal" aria-label={`Team ${t.city}`} style={{ ["--d" as string]: `${i * 110}ms` }}>
                <h3 className="font-semiwide text-xl font-semibold text-signal">
                  <Link href={`/standorte/${t.slug}`} className="underline-offset-4 hover:underline">
                    Standort {t.city}
                  </Link>
                </h3>
                <ul className="mt-6">
                  {t.members.map((m) => (
                    <li key={m.name} className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-white/10 py-4">
                      <span className="text-lg font-semibold">{m.name}</span>
                      <span className="text-white/65">{m.role}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container>
          <h2 className="reveal font-wide display-md font-semibold uppercase">Wofür wir stehen.</h2>
          <ul aria-label="Unsere Werte" className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((v, i) => (
              <li key={v.title} className="reveal" style={{ ["--d" as string]: `${(i % 3) * 110}ms` }}>
                <NotchedCard title={v.title} text={v.text} image={`/images/wirida/${v.image}.webp`} alt={v.alt} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <CtaBand whatsapp={whatsappLink(s)} />
      <JsonLd data={breadcrumbLd([{ name: "Über WIRIDA", path: "/ueber-uns" }])} />
    </>
  );
}
