import type { ReactNode } from "react";
import { HeroTitle } from "@/components/home/hero-title";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FaqCards } from "./faq-cards";
import { W_MARK } from "./logo-paths";
import { Container, JsonLd } from "@/components/ui/primitives";
import { Media } from "@/components/ui/media";
import { WhatsAppIcon } from "./whatsapp";
import { GradientBlinds } from "@/components/ui/gradient-blinds";
import { faqLd } from "@/lib/json-ld";
import { cn, formatDate } from "@/lib/cn";

/** Seitenkopf für Unterseiten. */
export function PageHero({ eyebrow, title, subtitle, text, image, visual, aside, crumbs }: { eyebrow: string; title: string; /** Unterzeile direkt unter dem Titel */ subtitle?: string; text?: string; image?: string; visual?: ReactNode; /** Visual rechts neben dem Text (statt Bild im Hintergrund) */ aside?: ReactNode; crumbs?: { name: string; href: string }[] }) {
  return (
    <section className={cn("relative flex overflow-hidden pt-[var(--header-h)]", aside ? "min-h-[80svh] flex-col justify-end lg:min-h-[86svh]" : "min-h-[72svh] items-end")}>
      <div className="absolute inset-0">
        {visual ?? <Media src={image} alt="" priority sizes="100vw" className="ph-render" />}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20" />
        {/* Großes Kontur-Wort als Wasserzeichen */}
        <span aria-hidden className="text-outline fade-up pointer-events-none absolute right-[-0.06em] bottom-[-0.12em] font-wide text-[clamp(4.5rem,15vw,15rem)] opacity-60 leading-none font-semibold whitespace-nowrap uppercase select-none" style={{ ["--d" as string]: "500ms" }}>
          {eyebrow}
        </span>
      </div>
      {aside && <div className="ph-aside relative z-[5] mt-4 w-full lg:absolute lg:top-[calc(var(--header-h)+0.5rem)] lg:right-[1.5vw] lg:mt-0 lg:w-[56%]">{aside}</div>}
      <Container className="relative z-10 pb-14 sm:pb-20">
        {crumbs && (
          <nav aria-label="Brotkrumen" className="fade-in mb-8 text-xs tracking-[0.18em] text-white/50 uppercase">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-paper">
                  Start
                </Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-2">
                  <span aria-hidden>/</span>
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page" className="text-white/80">
                      {c.name}
                    </span>
                  ) : (
                    <Link href={c.href} className="hover:text-paper">
                      {c.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <HeroTitle lines={[title]} delay={-300} className="max-w-5xl font-wide display-lg font-semibold uppercase" />
        {subtitle && (
          <p className="fade-in mt-7 max-w-3xl font-semiwide text-xl leading-snug font-semibold text-paper sm:text-2xl" style={{ ["--d" as string]: "160ms" }}>
            {subtitle}
          </p>
        )}
        {text && (
          <p className={cn("fade-in max-w-2xl text-lg leading-relaxed text-white/70", subtitle ? "mt-4" : "mt-7")} style={{ ["--d" as string]: "220ms" }}>
            {text}
          </p>
        )}
      </Container>
    </section>
  );
}

/** FAQ als Karten-Akkordeon (siehe faq-cards.tsx) + FAQPage-JSON-LD. */
export function FaqSection({ items, topic }: { items: { q: string; a: string }[]; topic?: string }) {
  if (!items.length) return null;
  const ld = faqLd(items);
  return (
    <>
      <Container>
        <FaqCards items={items} topic={topic} />
      </Container>
      {ld && <JsonLd data={ld} />}
    </>
  );
}

/** Abschluss-CTA: Schaden melden + WhatsApp. */
const CTA_STEPS = [
  { t: "Fotos hochladen", d: "Schaden, Übersicht, Fahrzeugschein" },
  { t: "Fahrzeug & Standort", d: "Tamm, Heilbronn oder Beilstein – oder wir beraten" },
  { t: "Einschätzung erhalten", d: "Schnelle Rückmeldung mit nächsten Schritten" },
];

/**
 * Abschluss-Band als gebürstete Stahlplatte: öffnet sich beim Einscrollen aus der Mitte,
 * eine Lichtkante streicht darüber, die drei Schritte werden nacheinander „eingraviert“.
 */
export function CtaBand({ whatsapp, title = "Schaden? Wir kümmern uns.", text = "Fotos hochladen, Fahrzeug angeben, Standort wählen – wir melden uns schnell mit einer ersten Einschätzung." }: { whatsapp: string | null; title?: string; text?: string }) {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="cta-plate reveal brushed relative isolate overflow-hidden rounded-[28px] px-6 py-14 sm:px-12 sm:py-20 lg:px-16">
          {/* Lamellen-Licht (21st.dev „Gradient Blinds“): helle Lamellen auf hellem Stahl, Chrom-Lamellen auf dunklem Stahl */}
          <GradientBlinds lightMode gradientColors={["#9ea2a9", "#5d6168", "#c4c7cc", "#7b7f86"]} noise={0.25} shine={0.5} className="cta-blinds cta-blinds-dark absolute inset-0 -z-10" />
          <GradientBlinds gradientColors={["#0d0e10", "#3a3d43", "#8a8e95", "#1c1e22"]} noise={0.25} lightColor="#e9eaec" className="cta-blinds cta-blinds-light absolute inset-0 -z-10" />
          {/* Lamellen nach links ausblenden – als normale Verlaufsfläche statt mask-image */}
          <span aria-hidden className="cta-blinds-fade pointer-events-none absolute inset-0 -z-10" />
          <span aria-hidden className="cta-sheen pointer-events-none absolute inset-0 -z-10" />
          {/* Bildmarke wie im Favicon, animiert wie das Footer-Wasserzeichen: Kontur, Lichtband, Chrom-Render */}
          <CtaMark className="pointer-events-none absolute right-[4%] bottom-[3%] -z-10 h-auto w-[min(62%,30rem)] lg:top-[7%] lg:bottom-auto lg:w-[min(48%,24rem)] overflow-visible select-none" />
          <div className="cta-content relative z-[1] grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <h2 className="cta-title font-wide display-md font-semibold text-balance uppercase hyphens-none">{title}</h2>
              <p className="cta-text mt-7 max-w-lg text-lg leading-relaxed">{text}</p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <Link href="/schaden-melden" data-cta="cta-band-schaden" className="cta-btn group inline-flex min-h-14 items-center justify-between gap-6 rounded-full pr-2 pl-7 text-[12px] font-semibold tracking-[0.16em] uppercase">
                  Schaden melden
                  <span className="grid size-10 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </Link>
                {whatsapp && (
                  <a href={whatsapp} target="_blank" rel="noopener" data-cta="cta-band-whatsapp" className="cta-btn-2 inline-flex min-h-14 items-center justify-center gap-3 rounded-full px-7 text-[12px] font-semibold tracking-[0.16em] uppercase">
                    <WhatsAppIcon className="size-5" /> WhatsApp
                  </a>
                )}
              </div>
            </div>
            <ol className="self-end lg:col-span-5">
              {CTA_STEPS.map((s, i) => (
                <li key={s.t} className="cta-step grid grid-cols-[3rem_minmax(0,1fr)] gap-4 py-5" style={{ ["--i" as string]: i }}>
                  <span className="cta-num font-wide text-3xl leading-none font-semibold tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block font-semiwide text-[15px] font-semibold">{s.t}</span>
                    <span className="cta-text mt-1 block text-sm">{s.d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function ProcessSteps() {
  const steps = [
    ["Melden", "Fotos und Eckdaten per WhatsApp oder Formular senden."],
    ["Bewerten", "Wir prüfen den Schaden, nennen den Aufwand und klären die Kostenübernahme."],
    ["Reparieren", "Fachgerechte Instandsetzung mit moderner Technik. Auf Wunsch mit Ersatzfahrzeug."],
    ["Übergeben", "Qualitätskontrolle, Reinigung und Übergabe – oder wir bringen das Fahrzeug zurück."],
  ];
  // Stepper-Optik (adaptiert von 21st.dev „Stepper“): Indikator, Verbindungslinie, Titel, Beschreibung.
  return (
    <ol className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
      {steps.map(([t, d], i) => (
        <li key={t} className="reveal relative lg:pr-10" style={{ ["--d" as string]: `${i * 140}ms` }}>
          <div className="flex items-center">
            <span className="relative z-[1] grid size-12 shrink-0 place-items-center rounded-full border border-white/25 bg-ink font-wide text-sm font-semibold text-chrome">
              {String(i + 1).padStart(2, "0")}
            </span>
            {i < steps.length - 1 && (
              <span aria-hidden className="relative ml-4 hidden h-px flex-1 bg-white/10 lg:block">
                <span className="step-line absolute inset-0 bg-gradient-to-r from-white/70 to-white/15" style={{ ["--d" as string]: `${i * 140 + 250}ms` }} />
              </span>
            )}
          </div>
          <h3 className="mt-7 font-semiwide text-xl font-semibold uppercase">{t}</h3>
          <p className="mt-3 leading-relaxed text-white/60">{d}</p>
        </li>
      ))}
    </ol>
  );
}

type PostCard = { slug: string; title: string; excerpt: string; cover: string; coverAlt: string; publishedAt: Date; readingMinutes: number; category: { name: string } | null };

export function BlogCard({ p, priority }: { p: PostCard; priority?: boolean }) {
  return (
    <article className="group reveal relative flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-3">
        {p.cover ? (
          <Media src={p.cover} alt={p.coverAlt || p.title} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" priority={priority} className="transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]" />
        ) : (
          // Ohne Titelbild: typografisches Cover statt leerer Fläche
          <div aria-hidden className="blog-cover @container absolute inset-0 flex flex-col justify-between p-6">
            <span className="text-[10px] font-semibold tracking-[0.3em] text-white/45 uppercase">{p.category?.name ?? "Magazin"}</span>
            <span className="blog-cover-word font-wide text-[clamp(2rem,17cqi,5.5rem)] leading-[0.85] font-semibold uppercase">{(p.category?.name ?? p.title).split(/[s&-]+/)[0]}</span>
          </div>
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] tracking-[0.14em] whitespace-nowrap text-mute uppercase">
        {p.category && <span className="text-silver">{p.category.name}</span>}
        <time dateTime={p.publishedAt.toISOString()}>{formatDate(p.publishedAt)}</time>
        <span>Lesedauer {p.readingMinutes} Min.</span>
      </div>
      <h3 className="mt-3 text-xl leading-snug font-semibold">
        <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0">
          {p.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-white/60">{p.excerpt}</p>
      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold tracking-[0.12em] uppercase">
        Weiterlesen <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
      </span>
    </article>
  );
}

/** W-Bildmarke als Kontur mit wanderndem Lichtband (Teal) und Chrom-Render – wie in der Abschluss-Platte. */
export function CtaMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="18 22 500 200" className={cn("cta-mark", className)}>
            <defs>
              <linearGradient id="cm-chrome" x1="18" y1="0" x2="518" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" className="cm-s1" />
                <stop offset=".35" className="cm-s2" />
                <stop offset=".55" className="cm-s3" />
                <stop offset="1" className="cm-s1" />
              </linearGradient>
              <linearGradient id="cm-band-g">
                <stop offset="0" stopColor="#000" />
                <stop offset=".5" stopColor="#fff" />
                <stop offset="1" stopColor="#000" />
              </linearGradient>
              <mask id="cm-band" maskUnits="userSpaceOnUse" x="18" y="22" width="500" height="200">
                <rect className="cm-band" x="-182" y="0" width="200" height="240" fill="url(#cm-band-g)" />
              </mask>
            </defs>
            <path className="cm-line" d={W_MARK} />
            <path className="cm-shine" mask="url(#cm-band)" d={W_MARK} />
            <path className="cm-fill" d={W_MARK} />
            <rect className="cm-edge" x="16" y="20" width="2.5" height="204" />
          </svg>
  );
}
