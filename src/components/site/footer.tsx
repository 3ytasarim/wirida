import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { LayeredText } from "@/components/ui/layered-text";
import { SWOOSH, WORD } from "./logo-paths";
import { Container } from "@/components/ui/primitives";
import { CookieSettingsLink } from "./consent";
import type { SiteSettings } from "@/lib/settings";
import { telLink } from "@/lib/settings";
import { BRAND } from "@/content/site";

type Loc = { slug: string; name: string; street: string; zip: string; city: string; phone: string };

export function Footer({ services, locations, settings }: { services: { slug: string; title: string }[]; locations: Loc[]; settings: SiteSettings }) {
  const socials = [
    ["Instagram", settings.instagram],
    ["Facebook", settings.facebook],
    ["LinkedIn", settings.linkedin],
    ["YouTube", settings.youtube],
  ].filter(([, u]) => u);
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] pt-20 pb-10">
      {/* Chrom-Lichtkante oben (aus 21st.dev „Rounded Top Footer“) */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(40%_160px_at_50%_0%,rgb(233_234_236/0.09),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-[15%] top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
      <Container>
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4 lg:flex lg:flex-col lg:items-center lg:justify-between">
            {/* Isometrisches Typo-Band statt Logo + Kurztext; Desktop: Button mittig darunter (optische Mitte des schrägen Bands liegt ~28px rechts) */}
            <LayeredText words={["Wir", "richten", "dein", "Auto.", "Tamm", "Heilbronn"]} className="lt-sm mx-0 -mt-10 w-fit py-0 md:-mt-[4.9rem] md:py-0" />
            <Link href="/schaden-melden" className="blade-btn mt-6 inline-flex min-h-12 lg:translate-x-[28px] lg:-translate-y-9 items-center gap-2 bg-paper px-6 text-[12px] font-semibold tracking-[0.14em] text-ink uppercase hover:bg-white" data-cta="footer-schaden-melden">
              Schaden melden <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>

          <nav aria-label="Leistungen" className="lg:col-span-3">
            <p className="eyebrow mb-5">Leistungen</p>
            <ul className="space-y-2.5">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/leistungen/${s.slug}`} className="text-white/70 transition-colors hover:text-paper">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Unternehmen" className="lg:col-span-2">
            <p className="eyebrow mb-5">WIRIDA</p>
            <ul className="space-y-2.5">
              {[
                ["/business", "Geschäftskunden"],
                ["/ueber-uns", "Über WIRIDA"],
                ["/standorte", "Standorte"],
                ["/blog", "WIRIDA MAGAZIN"],
                ["/schaden-melden", "Kontakt"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-white/70 transition-colors hover:text-paper">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className="eyebrow mb-5">Kontakt</p>
            <ul className="space-y-3 text-white/70">
              <li>
                <a href={`mailto:${settings.email}`} className="flex items-center gap-3 hover:text-paper">
                  <Mail className="size-4 shrink-0" aria-hidden />
                  <span>
                    <span className="block text-xs tracking-[0.12em] text-white/45 uppercase">E-Mail</span>
                    {settings.email}
                  </span>
                </a>
              </li>
              {settings.phone && (
                <li>
                  <a href={telLink(settings.phone)} className="flex items-center gap-3 hover:text-paper">
                    <Phone className="size-4 shrink-0" aria-hidden />
                    <span>
                      <span className="block text-xs tracking-[0.12em] text-white/45 uppercase">Telefon</span>
                      {settings.phone}
                    </span>
                  </a>
                </li>
              )}
            </ul>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
              {locations.map((l) => (
                <Link key={l.slug} href={`/standorte/${l.slug}`} className="group flex gap-3 text-white/70 hover:text-paper">
                  <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>
                    <span className="block font-semibold text-paper">{l.name}</span>
                    {l.street && <span className="block">{l.street}</span>}
                    <span className="block">{[l.zip, l.city].filter(Boolean).join(" ")}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Wasserzeichen (adaptiert von 21st.dev „Footer with Minimal Outline“) */}
        <div aria-hidden className="reveal mt-20 select-none">
          <svg viewBox="18 15 1390 210" className="outline-mark h-auto w-full overflow-visible">
            <defs>
              <linearGradient id="om-chrome" x1="18" y1="0" x2="1408" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" style={{ stopColor: "var(--logo-4)" }} />
                <stop offset=".3" style={{ stopColor: "var(--color-chrome)" }} />
                <stop offset=".5" style={{ stopColor: "var(--color-mute)" }} />
                <stop offset=".75" style={{ stopColor: "var(--logo-3)" }} />
                <stop offset="1" style={{ stopColor: "var(--logo-1)" }} />
              </linearGradient>
              <linearGradient id="om-band-g">
                <stop offset="0" stopColor="#000" />
                <stop offset=".5" stopColor="#fff" />
                <stop offset="1" stopColor="#000" />
              </linearGradient>
            </defs>
            {/* Kontur */}
            <path fillRule="evenodd" d={WORD} />
            <path d={SWOOSH} />
            {/* Lichtband, das gleichmäßig über die gesamte Kontur gleitet */}
            <mask id="om-band" maskUnits="userSpaceOnUse" x="18" y="15" width="1390" height="210">
              <rect className="om-band" x="-282" y="0" width="300" height="240" fill="url(#om-band-g)" />
            </mask>
            <g className="om-shine" mask="url(#om-band)">
              <path fillRule="evenodd" d={WORD} />
              <path d={SWOOSH} />
            </g>
            {/* Render-Pass: Chrom-Füllung wischt ein, hält, blendet zurück */}
            <g className="om-fill">
              <path fillRule="evenodd" d={WORD} />
              <path d={SWOOSH} />
            </g>
            <rect className="om-edge" x="16" y="5" width="3" height="230" />
          </svg>
        </div>
        <div aria-hidden className="mt-12 h-px bg-[image:var(--chrome-line)]" />
        <div className="mt-8 flex flex-col gap-5 text-sm text-white/60 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {BRAND.legalName}. Alle Rechte vorbehalten.</p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {socials.map(([label, url]) => (
              <li key={label}>
                <a href={url} target="_blank" rel="noopener" className="hover:text-paper">
                  {label}
                </a>
              </li>
            ))}
            <li>
              <Link href="/impressum" className="hover:text-paper">
                Impressum
              </Link>
            </li>
            <li>
              <Link href="/datenschutz" className="hover:text-paper">
                Datenschutz
              </Link>
            </li>
            <li>
              <CookieSettingsLink />
            </li>
          </ul>
        </div>
        {/* Agentur-Signatur: Name rendert Kontur → Lichtkante → Chrom, danach periodischer Glanz */}
        <div className="mt-10 flex justify-center md:justify-start">
          <a href="https://bleibsichtbar.com" target="_blank" rel="noopener" data-cta="footer-design-credit" className="ft-cred reveal group inline-flex min-h-12 items-center gap-3 text-[11px] font-semibold tracking-[0.22em] uppercase">
            <i aria-hidden className="ft-cred-dot" />
            <span className="text-white/45 transition-colors duration-300 group-hover:text-white/70">Design by</span>
            <span className="ft-cred-name relative grid">
              <span className="sr-only">bleibsichtbar</span>
              <span aria-hidden className="ft-cred-wire">bleibsichtbar</span>
              <span aria-hidden className="ft-cred-fill text-chrome">bleibsichtbar</span>
              <i aria-hidden className="ft-cred-scan" />
              <i aria-hidden className="ft-cred-line" />
            </span>
            <ArrowUpRight aria-hidden className="ft-cred-arrow size-3.5 text-white/45" />
          </a>
        </div>
      </Container>
    </footer>
  );
}
