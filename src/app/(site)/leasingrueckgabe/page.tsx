import type { CSSProperties } from "react";
import Image from "next/image";
import { Btn, Container, JsonLd, SectionTitle } from "@/components/ui/primitives";
import { CtaBand, FaqSection, PageHero } from "@/components/site/blocks";
import { LeasingAreas } from "@/components/leasing/leasing-areas";
import { LeasingChecklist } from "@/components/leasing/leasing-checklist";
import { LeasingSteps } from "@/components/leasing/leasing-steps";
import { LEASING_FAQ, LEASING_STEPS } from "@/content/leasing";
import { getPageSeo } from "@/lib/data";
import { getSettings, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbLd, serviceLd } from "@/lib/json-ld";

export const revalidate = 3600;

const HERO = "/images/wirida/leasingrueckgabe.webp";

export async function generateMetadata() {
  const seo = await getPageSeo("/leasingrueckgabe");
  return buildMetadata({ path: "/leasingrueckgabe", ...seo, image: seo.ogImage || HERO });
}

const AUDIENCES = [
  {
    title: "Privatkunden",
    text: "Ihr Vertrag läuft aus? Wir sehen uns das Fahrzeug an, erklären, was auffallen kann, und setzen instand, was sich lohnt. Sie haben einen Ansprechpartner vom ersten Foto bis zur Rückgabe.",
    image: "/images/wirida/vertrauen.webp",
    alt: "Persönliches Gespräch bei WIRIDA",
    cta: { label: "Fahrzeug prüfen lassen", href: "/schaden-melden?anliegen=angebot", track: "leasing-privat" },
  },
  {
    title: "Geschäftskunden",
    text: "Mehrere Rückgaben im Fuhrpark, im Autohaus oder bei der Leasinggesellschaft? Wir stimmen Prüfung, Instandsetzung, Transport und Dokumentation für alle Fahrzeuge zentral ab.",
    image: "/images/wirida/leasing-und-mietwagen.webp",
    alt: "Luftaufnahme eines Parkplatzes mit vielen Fahrzeugen",
    cta: { label: "Rückgaben abstimmen", href: "/schaden-melden?anliegen=business", track: "leasing-business" },
  },
];

export default async function LeasingPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero
        eyebrow="Leasing"
        title="Leasing&shy;rückgabe"
        subtitle="Gut vorbereitet statt teuer nachgezahlt."
        text="Wir prüfen Ihr Leasingfahrzeug vor der Rückgabe, ordnen Gebrauchsspuren und Schäden ein und setzen instand, was sich lohnt."
        image={HERO}
        crumbs={[{ name: "Leasingrückgabe", href: "/leasingrueckgabe" }]}
      />

      <section className="py-20 sm:py-28" aria-label="Für Privat- und Geschäftskunden">
        <Container className="grid gap-x-8 gap-y-16 lg:grid-cols-2">
          {AUDIENCES.map((a, i) => (
            <article key={a.title} className="reveal flex flex-col" style={{ "--d": `${i * 110}ms` } as CSSProperties}>
              <div className="relative aspect-[16/9] overflow-hidden rounded-[22px] bg-ink-3">
                <Image src={a.image} alt={a.alt} fill sizes="(min-width:1024px) 48vw, 100vw" className="object-cover" />
              </div>
              <h2 className="mt-7 font-wide text-2xl font-semibold uppercase sm:text-3xl">{a.title}</h2>
              <p className="mt-4 mb-7 max-w-xl text-lg leading-relaxed text-white/70">{a.text}</p>
              <Btn href={a.cta.href} variant={i === 0 ? "chrome" : "ghost"} className="mt-auto self-start" data-cta={a.cta.track}>
                {a.cta.label}
              </Btn>
            </article>
          ))}
        </Container>
      </section>

      <section className="border-t border-white/[0.08] py-20 sm:py-28">
        <Container>
          <SectionTitle title="Gebrauchsspur oder Schaden?" text="Wählen Sie einen Bereich. Links steht, was bei der Rückgabe meist als normale Nutzung gilt, rechts, was häufig berechnet wird." />
          <LeasingAreas />
          <p className="mt-10 max-w-3xl text-sm leading-relaxed text-white/60">
            Unverbindliche Orientierung in Anlehnung an den DEKRA-Schadenkatalog „Fair Return für Pkw“, der von zwei bis drei Jahre alten Fahrzeugen mit durchschnittlicher Laufleistung ausgeht. Die Übersicht ist kein
            Gutachten. Maßgeblich sind Ihr Leasingvertrag und die Bewertung Ihres Leasinggebers.
          </p>
        </Container>
      </section>

      <section className="brushed relative overflow-hidden py-24 sm:py-32" aria-labelledby="leasing-ablauf">
        <Container>
          <h2 id="leasing-ablauf" className="reveal max-w-4xl font-wide display-md font-semibold uppercase">
            In fünf Schritten zur Rückgabe.
          </h2>
          <LeasingSteps />
        </Container>
      </section>

      <section className="lr-print-area py-20 sm:py-28">
        <Container>
          <SectionTitle title="Checkliste für die Rückgabe." text="Fehlende Teile und Unterlagen werden oft extra berechnet. Haken Sie ab, was schon bereitliegt – nicht jeder Punkt trifft auf jedes Fahrzeug zu." />
          <LeasingChecklist />
        </Container>
      </section>

      <FaqSection items={LEASING_FAQ} topic="Leasingrückgaben" />
      <CtaBand whatsapp={whatsappLink(s)} title="Rückgabe steht an? Wir bereiten vor." text="Fotos hochladen, Fahrzeug und Rückgabetermin angeben, Standort wählen – wir melden uns mit einer ersten Einschätzung." />
      <JsonLd data={breadcrumbLd([{ name: "Leasingrückgabe", path: "/leasingrueckgabe" }])} />
      <JsonLd
        data={serviceLd(
          { slug: "leasingrueckgabe", title: "Leasingrückgabe", intro: "Prüfung, Einordnung und Instandsetzung von Leasingfahrzeugen vor der Rückgabe.", items: LEASING_STEPS.map(({ title, text }) => ({ title, text })) },
          "/leasingrueckgabe",
        )}
      />
    </>
  );
}
