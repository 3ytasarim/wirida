import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight, Clock, FileText, Mail, MapPin, Phone } from "lucide-react";
import { Container, JsonLd } from "@/components/ui/primitives";
import { HeroTitle } from "@/components/home/hero-title";
import { MapVisual } from "@/components/home/map-visual";
import { GeoTitle, coordsOf, mapSlug } from "@/components/home/location-card";
import { WhatsAppIcon } from "@/components/site/whatsapp";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { getLocations, getPageSeo, getServices } from "@/lib/data";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbLd } from "@/lib/json-ld";
import { routeUrl } from "@/lib/location";

export async function generateMetadata() {
  const seo = await getPageSeo("/schaden-melden");
  return buildMetadata({ path: "/schaden-melden", ...seo, image: seo.ogImage || undefined });
}

export const revalidate = 3600;

type Channel = { key: string; icon: ReactNode; label: string; value: string; note: string; href: string; external?: boolean; cta: string };

export default async function SchadenMeldenPage() {
  const [s, services, locations] = await Promise.all([getSettings(), getServices(), getLocations()]);
  const wa = whatsappLink(s);

  const channels: Channel[] = [
    { key: "form", icon: <FileText className="size-5" />, label: "Online-Formular", value: "Schaden melden", note: "Fotos hochladen, Fahrzeug angeben, Anliegen beschreiben.", href: "#formular", cta: "kontakt-kanal-formular" },
    ...(wa ? [{ key: "wa", icon: <WhatsAppIcon className="size-5" />, label: "WhatsApp", value: "WhatsApp-Nachricht senden", note: "Bilder senden, erste Einschätzung erhalten.", href: wa, external: true, cta: "kontakt-kanal-whatsapp" }] : []),
    ...(s.phone ? [{ key: "tel", icon: <Phone className="size-5" />, label: "Telefon", value: "Anrufen", note: s.phone, href: telLink(s.phone), cta: "kontakt-kanal-telefon" }] : []),
    { key: "mail", icon: <Mail className="size-5" />, label: "E-Mail", value: "E-Mail schreiben", note: s.email, href: `mailto:${s.email}`, cta: "kontakt-kanal-email" },
    ...(locations.length ? [{ key: "ort", icon: <MapPin className="size-5" />, label: "Vor Ort", value: "Standort auswählen", note: locations.map((l) => l.name).join(" · "), href: "#standorte", cta: "kontakt-kanal-standorte" }] : []),
  ];

  return (
    <>
      {/* ── Hero: Titel + Kontaktwege ── */}
      <section className="ks-hero relative overflow-hidden pt-[calc(var(--header-h)+1.5rem)] pb-16 sm:pb-24">
        <span aria-hidden className="text-outline fade-up pointer-events-none absolute right-[-0.04em] bottom-[-0.14em] font-wide text-[clamp(4.5rem,17vw,17rem)] leading-none font-semibold whitespace-nowrap uppercase opacity-40 select-none" style={{ "--d": "500ms" } as CSSProperties}>
          Kontakt
        </span>
        <Container className="relative">
          <nav aria-label="Brotkrumen" className="fade-in text-[11px] tracking-[0.18em] text-white/50 uppercase">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-paper">
                  Start
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden>/</span>
                <span aria-current="page" className="text-white/80">
                  Kontakt & Serviceanfrage
                </span>
              </li>
            </ol>
          </nav>

          <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <HeroTitle lines={["Kontakt &", "Serviceanfrage"]} delay={200} className="font-wide display-lg font-semibold uppercase" />
              <p className="fade-up mt-8 max-w-md font-semiwide text-xl leading-snug font-semibold text-paper sm:text-2xl" style={{ "--d": "1000ms" } as CSSProperties}>
                Wie können wir Ihnen helfen?
              </p>
              <p className="fade-up mt-4 max-w-md text-lg leading-relaxed text-white/65" style={{ "--d": "1100ms" } as CSSProperties}>
                Senden Sie uns Fotos Ihres Schadens, fragen Sie eine Leistung an oder sprechen Sie direkt mit unserem Team.
              </p>
            </div>

            <ul className="ks-ch-list grid gap-3 lg:col-span-6" aria-label="Kontaktwege">
              {channels.map((c, i) => (
                <li key={c.key} className="ks-ch-item" style={{ "--i": i } as CSSProperties}>
                  <a
                    href={c.href}
                    {...(c.external ? { target: "_blank", rel: "noopener" } : {})}
                    data-cta={c.cta}
                    className="ks-ch group relative isolate flex min-h-20 items-center gap-5 overflow-hidden rounded-[18px] border border-white/10 px-5 py-4 sm:px-6"
                  >
                    <span aria-hidden className="ks-ch-ico grid size-11 shrink-0 place-items-center rounded-full border border-white/15">
                      {c.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold tracking-[0.18em] text-white/50 uppercase">{c.label}</span>
                      <span className="mt-1 block truncate font-semiwide text-lg font-semibold">{c.value}</span>
                      <span className="mt-0.5 hidden text-sm text-white/55 sm:block">{c.note}</span>
                    </span>
                    <ArrowUpRight aria-hidden className="ks-ch-arrow size-5 shrink-0 text-white/50" />
                    <i aria-hidden className="ks-ch-sweep" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* ── Formular ── */}
      <section id="formular" className="scroll-mt-[calc(var(--header-h)+1rem)] border-t border-white/[0.08] py-16 sm:py-24" aria-label="Anfrageformular">
        <Container>
          <InquiryForm
            whatsapp={wa}
            services={services.map(({ slug, title }) => ({ slug, title }))}
            locations={locations.map(({ slug, city }) => ({ slug, city }))}
          />
        </Container>
      </section>

      {/* ── Standorte ── */}
      <section id="standorte" className="scroll-mt-[calc(var(--header-h)+1rem)] border-t border-white/[0.08] py-20 sm:py-28" aria-labelledby="ks-standorte">
        <Container>
          <h2 id="ks-standorte" className="reveal font-wide display-md font-semibold uppercase">
            Vorbeikommen.
          </h2>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {locations.map((l, i) => {
              const [lat, lng] = coordsOf(l);
              const addr = [l.street, [l.zip, l.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
              return (
                <article key={l.slug} className="group overflow-hidden rounded-[22px] border border-white/10 bg-ink-2">
                  <div className="geo-card @container relative isolate aspect-[16/9] overflow-hidden border-b border-white/10" style={{ "--d": `${i * 180}ms` } as CSSProperties}>
                    <MapVisual slug={mapSlug(l.slug)} lat={lat} lng={lng} />
                    <span className="absolute bottom-6 left-6 font-wide text-[clamp(1.6rem,10cqi,4rem)] leading-[0.9] font-semibold uppercase sm:bottom-8 sm:left-8">
                      <GeoTitle city={l.city} />
                    </span>
                  </div>
                  <div className="grid gap-4 p-6 sm:max-lg:grid-cols-[minmax(0,1fr)_auto] sm:max-lg:items-end sm:p-8">
                    <div className="min-w-0">
                      <h3 className="font-semiwide text-lg font-semibold">{l.name}</h3>
                      <p className="mt-2 flex gap-3 text-white/65">
                        <MapPin className="mt-1 size-4 shrink-0" aria-hidden />
                        {addr}
                      </p>
                      {l.hours && (
                        <p className="mt-2 flex gap-3 whitespace-pre-line text-white/65">
                          <Clock className="mt-1 size-4 shrink-0" aria-hidden />
                          {l.hours}
                        </p>
                      )}
                    </div>
                    <a href={routeUrl(l)} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold tracking-[0.12em] uppercase hover:text-silver">
                      Route planen <ArrowUpRight className="size-4" aria-hidden />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>
      <JsonLd data={breadcrumbLd([{ name: "Kontakt & Serviceanfrage", path: "/schaden-melden" }])} />
    </>
  );
}
