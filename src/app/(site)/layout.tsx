import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "../globals.css";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { WhatsAppButton } from "@/components/site/whatsapp";
import { ConsentAndAnalytics } from "@/components/site/consent";
import { RevealObserver } from "@/components/ui/reveal";
import { TealDots } from "@/components/ui/teal-dots";
import { JsonLd } from "@/components/ui/primitives";
import { themeInitScript } from "@/components/site/theme-toggle";
import { getLocations, getServices } from "@/lib/data";
import { getSettings, whatsappLink } from "@/lib/settings";
import { organizationLd } from "@/lib/json-ld";
import { siteUrl } from "@/lib/seo";

// Eine variable Schrift (inkl. Breitenachse) für Display und Fließtext → nur eine Font-Datei.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: "WIRIDA – Wir richten dein Auto.", template: "%s | WIRIDA" },
    applicationName: "WIRIDA",
    authors: [{ name: "WIRIDA GmbH" }],
    formatDetection: { telephone: false },
    icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: "/apple-icon.png" },
    verification: {
      ...(s.gscVerification ? { google: s.gscVerification } : {}),
      ...(s.bingVerification ? { other: { "msvalidate.01": s.bingVerification } } : {}),
    },
  };
}

export const viewport: Viewport = { themeColor: "#0c0d0f", colorScheme: "dark light" };

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services, locations] = await Promise.all([getSettings(), getServices(), getLocations()]);
  return (
    <html lang="de" className={archivo.variable} data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Theme vor dem ersten Paint setzen – kein Aufblitzen */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh overflow-x-clip font-sans">
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <a href="#inhalt" className="sr-only z-[100] bg-paper px-4 py-3 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Zum Inhalt springen
        </a>
        <Header services={services.map(({ slug, title, tagline, image, imageAlt }) => ({ slug, title, tagline, image, imageAlt }))} phone={settings.phone} />
        <main id="inhalt">{children}</main>
        <Footer services={services} locations={locations} settings={settings} />
        <WhatsAppButton href={whatsappLink(settings)} />
        <ConsentAndAnalytics gtmId={settings.gtmId} clarityId={settings.clarityId} />
        <RevealObserver />
        <TealDots />
        <JsonLd data={organizationLd(settings, locations)} />
      </body>
    </html>
  );
}
