import { Container, JsonLd } from "@/components/ui/primitives";
import { CtaBand, PageHero } from "@/components/site/blocks";
// import { SqueezeCarousel } from "@/components/ui/squeeze-carousel"; // Werkstattbereiche-Sektion ausgeblendet
import { NotchedCard } from "@/components/ui/notched-card";
import Image from "next/image";
import { Compass, Eye } from "lucide-react";
import { STOCK_SCENE, STOCK_SERVICE_IMAGES } from "@/content/stock";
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

const VALUES = [
  { title: "Qualität", text: "Wir kontrollieren die ausgeführten Arbeiten vor der Übergabe.", href: "/leistungen/karosserie-lack", ...STOCK_SERVICE_IMAGES["karosserie-lack"] },
  { title: "Innovation", text: "Wir nutzen moderne Technik dort, wo sie den Auftrag sinnvoll unterstützt.", href: "/leistungen/felgeninstandsetzung-cnc", src: "/images/cnc-felge-nachher-v4.webp", alt: "Felge nach der CNC-Aufbereitung" },
  { title: "Fachkompetenz", text: "Wir prüfen, welches Verfahren zum jeweiligen Fahrzeug und Schaden passt.", href: "/leistungen", ...STOCK_SERVICE_IMAGES["mechanik-fahrzeugtechnik"] },
  { title: "Vertrauen", text: "Wir erklären den Ablauf und stimmen die nächsten Schritte transparent ab.", href: "/schaden-melden", ...STOCK_SERVICE_IMAGES["mobilitaet-fahrzeugservice"] },
  { title: "Nachhaltigkeit", text: "Wo es fachlich sinnvoll und zulässig ist, prüfen wir eine Reparatur statt eines Austauschs.", href: "/leistungen/smart-repair", ...STOCK_SERVICE_IMAGES["smart-repair"] },
  { title: "Verantwortung", text: "Wir betreuen den Auftrag von der Aufnahme bis zur Übergabe.", href: "/leistungen/schadenmanagement", ...STOCK_SERVICE_IMAGES["schadenmanagement"] },
];

export default async function AboutPage() {
  const [s, services, locations] = await Promise.all([getSettings(), getServices(), getLocations()]);
  return (
    <>
      <PageHero eyebrow="Über WIRIDA" title="Über WIRIDA" subtitle="Handwerk. Technologie. Verantwortung. Das ist WIRIDA." text="Eine neue Marke. Gewachsen aus Erfahrung. WIRIDA verbindet handwerkliche Fachkompetenz, moderne Reparaturtechnologien und kundenorientierte Dienstleistungen unter einer gemeinsamen Marke." image={s.aboutImage} crumbs={[{ name: "Über WIRIDA", href: "/ueber-uns" }]} />

      <section className="py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="reveal font-wide display-md font-semibold uppercase">
              Höchste Qualität. <span className="text-chrome">Unkomplizierte Abwicklung.</span>
            </h2>
          </div>
          <div className="space-y-6 text-lg leading-relaxed text-white/70 lg:col-span-6">
            <p className="reveal">
              WIRIDA steht für „Wir richten dein Auto“. Die WIRIDA GmbH wurde 2026 gegründet. Unser Team bringt seine persönliche Branchenerfahrung in die gemeinsame Arbeit ein.
            </p>
            <p className="reveal">
              An unseren Standorten in Tamm, Heilbronn und Beilstein verbinden wir Werkstattservice mit digitalen Anfragen. So können Sie uns Ihr Anliegen und bei Bedarf Fotos direkt über die Website senden.
            </p>
            <p className="reveal">
              Wir sind für alle Fahrzeughalter da: unabhängig von Marke, Klasse und Fahrzeugwert. Privatkunden profitieren von einem Ansprechpartner für alles, Geschäftskunden von planbaren Abläufen und
              transparenter Dokumentation.
            </p>
          </div>
        </Container>
      </section>

      <section className="pb-20 sm:pb-28" aria-label="WIRIDA in Zahlen">
        <Container>
          <StatsBand
            className="sb-center"
            stats={[
              { value: services.length, label: "Geschäftsbereiche", detail: "von Karosserie & Lack bis Mobilität – alles unter einem Dach." },
              { value: locations.length || 3, label: "Standorte", detail: "in Tamm, Heilbronn und Beilstein, für den Raum Stuttgart, Ludwigsburg und Heilbronn." },
              { value: 1, label: "Ansprechpartner", detail: "für Ihren gesamten Schaden – inklusive Versicherung und Ersatzmobilität." },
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
            { label: "Vision", Icon: Eye, title: "Unsere Vision", text: "Wir wollen Fahrzeugreparatur, Werterhaltung und kundenorientierten Service unter einer Marke verbinden.", image: STOCK_SCENE.car, alt: "Fahrzeug in der Werkstatt" },
            { label: "Mission", Icon: Compass, title: "Unsere Mission", text: "Wir prüfen jeden Auftrag, erklären die nächsten Schritte verständlich und stimmen die passende Leistung mit Ihnen ab.", image: STOCK_SERVICE_IMAGES["mechanik-fahrzeugtechnik"].src, alt: STOCK_SERVICE_IMAGES["mechanik-fahrzeugtechnik"].alt },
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
          <dl className="reveal mt-10 max-w-md border-t border-white/10 pt-6">
            <dt className="text-xs font-semibold tracking-[0.18em] text-white/50 uppercase">Geschäftsführung</dt>
            <dd className="mt-2 font-semiwide text-2xl font-semibold">Bülent Düzgün</dd>
          </dl>
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container>
          <h2 className="reveal font-wide display-md font-semibold uppercase">Wofür wir stehen.</h2>
          <ul aria-label="Unsere Werte" className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((v, i) => (
              <li key={v.title} className="reveal" style={{ ["--d" as string]: `${(i % 3) * 110}ms` }}>
                <NotchedCard href={v.href} title={v.title} text={v.text} image={v.src} alt={v.alt} index={i} />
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
