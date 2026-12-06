"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";

const KEY = "wirida-consent-v1";
type Consent = "all" | "essential" | null;

function read(): Consent {
  try {
    const v = localStorage.getItem(KEY);
    return v === "all" || v === "essential" ? v : null;
  } catch {
    return null;
  }
}

/**
 * Cookie-Hinweis + Tracking. Erscheint nur, wenn im Admin ein Tracking-Dienst hinterlegt ist.
 * GTM / Clarity laden ausschließlich nach Einwilligung (DSGVO / TTDSG).
 */
export function ConsentAndAnalytics({ gtmId, clarityId }: { gtmId: string; clarityId: string }) {
  const enabled = Boolean(gtmId || clarityId);
  const [consent, setConsent] = useState<Consent>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const c = read();
    // localStorage ist erst nach der Hydration lesbar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConsent(c);
    setShow(c === null);
    const open = () => setShow(true);
    window.addEventListener("wirida:consent", open);
    return () => window.removeEventListener("wirida:consent", open);
  }, [enabled]);

  function choose(v: Exclude<Consent, null>) {
    const prev = consent;
    try {
      localStorage.setItem(KEY, v);
    } catch {}
    setConsent(v);
    setShow(false);
    // Bei Widerruf: bereits geladene Dienste laufen bis zum nächsten Seitenaufruf nicht erneut an.
    if (v === "essential" && prev === "all") window.location.reload();
  }

  if (!enabled) return null;
  return (
    <>
      {consent === "all" && gtmId && (
        <Script id="gtm" strategy="lazyOnload">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`}
        </Script>
      )}
      {consent === "all" && clarityId && (
        <Script id="clarity" strategy="lazyOnload">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(clarityId)});`}
        </Script>
      )}
      {show && (
        <div role="dialog" aria-live="polite" aria-label="Cookie-Einstellungen" className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-xl border border-white/10 bg-ink-3/95 p-5 shadow-2xl backdrop-blur-xl sm:bottom-6 sm:p-6">
          <p className="font-semiwide font-semibold">Ihre Privatsphäre</p>
          <p className="mt-2 text-sm leading-relaxed text-white/65">
            Wir verwenden technisch notwendige Cookies. Mit Ihrer Zustimmung nutzen wir zusätzlich Statistik-Dienste, um unsere Website zu verbessern. Details in der{" "}
            <Link href="/datenschutz" className="underline underline-offset-4">
              Datenschutzerklärung
            </Link>
            .
          </p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => choose("essential")} className="min-h-12 border border-white/20 text-sm font-semibold hover:bg-white/10">
              Nur notwendige
            </button>
            <button type="button" onClick={() => choose("all")} className="min-h-12 bg-paper text-sm font-semibold text-ink hover:bg-white">
              Alle akzeptieren
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function CookieSettingsLink() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event("wirida:consent"))} className="hover:text-paper">
      Cookie-Einstellungen
    </button>
  );
}
