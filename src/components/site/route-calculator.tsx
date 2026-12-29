"use client";

/* eslint-disable @typescript-eslint/no-explicit-any -- Google Maps wird zur Laufzeit geladen (keine Typpakete im Projekt) */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDownUp, ArrowUpRight, Loader2, MapPin, Navigation, Route as RouteIcon, TriangleAlert } from "lucide-react";
import { TRANSPORT_KEY } from "@/lib/transport";
import { cn } from "@/lib/cn";

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? "";

type Place = { label: string; value: string };
type Result = { km: number; minutes: number; price: number; from: string; to: string };


/** Lädt die Maps JavaScript API genau einmal (asynchron, deutschsprachig). */
let loader: Promise<any> | null = null;
function loadMaps(): Promise<any> {
  const w = window as any;
  if (w.google?.maps?.importLibrary) return Promise.resolve(w.google);
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    w.__wiridaMapsReady = () => resolve(w.google);
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&v=weekly&language=de&region=DE&loading=async&callback=__wiridaMapsReady`;
    s.async = true;
    s.onerror = () => {
      loader = null;
      reject(new Error("maps"));
    };
    document.head.appendChild(s);
  });
  return loader;
}

/** Dunkler Kartenstil passend zur Seite, Straßen gedämpft. */
const MAP_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#121417" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8a9099" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0c0d0f" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#2a2e34" }] },
  { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#3a4048" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1d2126" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#262b31" }] },
  { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0a1a1c" }] },
  { featureType: "landscape.natural", elementType: "geometry", stylers: [{ color: "#14171a" }] },
];

const TEAL = "#16c8bd";
const fmtInt = (n: number) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 }).format(n);
const fmtDur = (min: number) => {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h ? `${h} Std. ${m ? `${m} Min.` : ""}`.trim() : `${m} Min.`;
};

/**
 * Überführungsrechner: Start und Ziel mit Adressvorschlägen, Route in der Karte,
 * Gesamtstrecke und unverbindlicher Richtpreis (km × Satz, Satz selbst wird nicht angezeigt).
 */
export function RouteCalculator({ pricePerKm = 2, destinations = [] }: { pricePerKm?: number; destinations?: Place[] }) {
  const mapEl = useRef<HTMLDivElement>(null);
  const g = useRef<any>(null);
  const map = useRef<any>(null);
  const drawn = useRef<any[]>([]);
  const [ready, setReady] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  // Karte erst laden, wenn der Rechner in Sicht kommt (spart Ladezeit und API-Aufrufe)
  useEffect(() => {
    const el = mapEl.current;
    if (!el || !KEY) {
      setReady("error");
      return;
    }
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setReady("loading");
        try {
          const google = await loadMaps();
          g.current = google;
          const { Map } = await google.maps.importLibrary("maps");
          map.current = new Map(el, {
            center: { lat: 48.9, lng: 9.15 },
            zoom: 6,
            styles: MAP_STYLE,
            disableDefaultUI: true,
            zoomControl: true,
            zoomControlOptions: { position: google.maps.ControlPosition.LEFT_BOTTOM },
            gestureHandling: "cooperative",
            backgroundColor: "#121417",
          });
          setReady("ok");
        } catch {
          setReady("error");
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const clear = () => {
    drawn.current.forEach((o) => o.setMap?.(null));
    drawn.current = [];
  };

  const calc = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      if (!from.trim() || !to.trim()) return setError("Bitte Start und Ziel angeben.");
      if (!g.current || !map.current) return setError("Die Karte wird noch geladen.");
      setBusy(true);
      setError("");
      try {
        const google = g.current;
        // Routes API (neu) – die alte Directions-API ist für neue Projekte nicht freigeschaltet
        const { Route } = await google.maps.importLibrary("routes");
        const { routes } = await Route.computeRoutes({ origin: from, destination: to, travelMode: "DRIVING", region: "de", language: "de", fields: ["path", "distanceMeters", "durationMillis", "viewport"] });
        const route = routes?.[0];
        const meters: number = route?.distanceMeters ?? 0;
        const secs: number = (route?.durationMillis ?? 0) / 1000;
        if (!route || !meters) throw new Error("none");

        clear();
        const path = (route.path ?? []).map((p: any) => ({ lat: typeof p.lat === "function" ? p.lat() : p.lat, lng: typeof p.lng === "function" ? p.lng() : p.lng }));
        // Leuchtspur unter der Route + eigentliche Linie
        drawn.current.push(new google.maps.Polyline({ map: map.current, path, strokeColor: TEAL, strokeOpacity: 0.22, strokeWeight: 12 }));
        drawn.current.push(new google.maps.Polyline({ map: map.current, path, strokeColor: TEAL, strokeOpacity: 1, strokeWeight: 4 }));
        const dot = (p: any, fill: string) =>
          new google.maps.Marker({ map: map.current, position: p, icon: { path: google.maps.SymbolPath.CIRCLE, scale: 7, fillColor: fill, fillOpacity: 1, strokeColor: "#0c0d0f", strokeWeight: 3 } });
        if (path.length) drawn.current.push(dot(path[0], "#ffffff"), dot(path[path.length - 1], TEAL));
        if (route.viewport) map.current.fitBounds(route.viewport, 48);

        const km = meters / 1000;
        setResult({ km, minutes: secs / 60, price: Math.round((km * pricePerKm) / 10) * 10, from: from.trim(), to: to.trim() });
      } catch (err) {
        clear();
        setResult(null);
        const code = (err as any)?.code ?? (err as Error).message;
        setError(code === "ZERO_RESULTS" || code === "NOT_FOUND" || code === "none" ? "Für diese Strecke wurde keine Fahrroute gefunden. Bitte Adressen prüfen." : "Die Route konnte gerade nicht berechnet werden. Bitte versuchen Sie es erneut.");
      }
      setBusy(false);
    },
    [from, to, pricePerKm],
  );

  const handOver = () => {
    // Ergebnis nur mitgeben, wenn es noch zu den aktuellen Adressen gehört
    const r = result && result.from === from.trim() && result.to === to.trim() ? result : null;
    const lines = [
      from.trim() && `Von: ${from.trim()}`,
      to.trim() && `Nach: ${to.trim()}`,
      r && `Gesamtstrecke: ${fmtInt(r.km)} km (ca. ${fmtDur(r.minutes)} Fahrzeit)`,
      r && `Unverbindlicher Richtpreis: ca. ${fmtInt(r.price)} €`,
    ].filter(Boolean);
    try {
      if (lines.length) sessionStorage.setItem(TRANSPORT_KEY, lines.join("\n"));
      else sessionStorage.removeItem(TRANSPORT_KEY);
    } catch {
      /* Speicher gesperrt (z. B. privater Modus): Formular öffnet sich ohne Vorbelegung */
    }
  };

  return (
    <div className="rc grid gap-6 lg:grid-cols-12 lg:gap-8">
      <form onSubmit={calc} className="rc-panel relative flex flex-col rounded-[24px] p-6 sm:p-8 lg:col-span-5">
        <div className="rc-stops relative grid gap-4">
          <i aria-hidden className="rc-rail" />
          <AddressField label="Von" placeholder="Abholadresse, z. B. Izmir" value={from} onChange={setFrom} g={g} disabled={ready !== "ok"} dot="start" />
          <button
            type="button"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            aria-label="Start und Ziel tauschen"
            className="rc-swap absolute top-1/2 right-3 z-[2] grid size-9 -translate-y-1/2 place-items-center rounded-full"
          >
            <ArrowDownUp className="size-4" aria-hidden />
          </button>
          <AddressField label="Nach" placeholder="Zieladresse, z. B. Stuttgart" value={to} onChange={setTo} g={g} disabled={ready !== "ok"} dot="end" />
        </div>
        {destinations.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/50">
            Ziel:
            {destinations.map((d) => (
              <button key={d.label} type="button" onClick={() => setTo(d.value)} className={cn("ks-chip !min-h-8 !px-3 !text-xs", to === d.value && "!border-signal !text-paper")}>
                {d.label}
              </button>
            ))}
          </div>
        )}

        <button type="submit" disabled={busy || ready !== "ok"} className="blade-btn mt-6 inline-flex min-h-14 items-center justify-center gap-3 bg-paper px-8 text-[13px] font-semibold tracking-[0.16em] text-ink uppercase transition hover:bg-white disabled:opacity-60">
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Navigation className="size-4" aria-hidden />}
          Route berechnen
        </button>
        {error && (
          <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-red-300">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
          </p>
        )}

        <div aria-live="polite" className={cn("rc-result mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl", !result && "is-empty")}>
          <div className="rc-cell">
            <span className="rc-k">Gesamtstrecke</span>
            <span className="rc-v">{result ? `${fmtInt(result.km)} km` : "– km"}</span>
            <span className="rc-s">{result ? `ca. ${fmtDur(result.minutes)} Fahrzeit` : "Start und Ziel eingeben"}</span>
          </div>
          <div className="rc-cell rc-cell-price">
            <span className="rc-k">Richtpreis</span>
            <span className="rc-v text-signal">{result ? `ca. ${fmtInt(result.price)} €` : "– €"}</span>
            <span className="rc-s">unverbindlich</span>
          </div>
        </div>
        {/* Übernimmt alle Eingaben und das Ergebnis in das Anfrageformular */}
        <Link href="/schaden-melden?anliegen=transport&leistung=mobilitaet-fahrzeugservice&rechner=1" onClick={handOver} data-cta="ueberfuehrung-anfragen" className="rc-book mt-6 inline-flex min-h-14 items-center justify-center gap-3 rounded-xl px-8 text-[13px] font-semibold tracking-[0.16em] uppercase">
          Jetzt anfragen
          <ArrowUpRight className="size-4" aria-hidden />
        </Link>
        <p className="mt-3 text-xs leading-relaxed text-white/60">Ihre Angaben aus dem Rechner werden automatisch in das Formular übernommen.</p>
        <p className="mt-4 text-xs leading-relaxed text-white/45">Unverbindlicher Richtwert auf Basis der Fahrstrecke. Den verbindlichen Preis nennen wir Ihnen nach Abstimmung von Termin und Fahrzeug.</p>
      </form>

      <div className="rc-map-wrap relative min-h-[22rem] overflow-hidden rounded-[24px] lg:col-span-7 lg:min-h-0">
        <div ref={mapEl} className="absolute inset-0" aria-label="Karte mit Fahrroute" role="img" />
        {ready !== "ok" && (
          <div className="absolute inset-0 grid place-items-center text-center text-sm text-white/55">
            {ready === "error" ? (
              <span className="flex max-w-xs flex-col items-center gap-3 px-6">
                <MapPin className="size-6" aria-hidden /> Die Karte kann gerade nicht geladen werden.
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" aria-hidden /> Karte wird geladen …
              </span>
            )}
          </div>
        )}
        {result && (
          <div className="rc-badge pointer-events-none absolute top-4 left-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">
            <RouteIcon className="size-4 text-signal" aria-hidden /> {fmtInt(result.km)} km
          </div>
        )}
      </div>
    </div>
  );
}

/** Adressfeld mit Vorschlägen (Places API, neu); ohne Vorschläge bleibt die freie Eingabe. */
function AddressField({ label, placeholder, value, onChange, g, disabled, dot }: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  g: React.RefObject<any>;
  disabled: boolean;
  dot: "start" | "end";
}) {
  const [items, setItems] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const token = useRef<any>(null);
  const typed = useRef(false);
  const listId = useId();

  useEffect(() => {
    if (!typed.current || value.trim().length < 3 || !g.current) {
      setItems([]);
      return;
    }
    let off = false;
    const id = window.setTimeout(async () => {
      try {
        const places = await g.current.maps.importLibrary("places");
        token.current ??= new places.AutocompleteSessionToken();
        const { suggestions } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({ input: value, sessionToken: token.current, language: "de" });
        if (!off) {
          setItems((suggestions ?? []).map((s: any) => s.placePrediction?.text?.toString()).filter(Boolean).slice(0, 5));
          setHi(-1);
        }
      } catch {
        if (!off) setItems([]);
      }
    }, 220);
    return () => {
      off = true;
      window.clearTimeout(id);
    };
  }, [value, g]);

  const pick = (v: string) => {
    typed.current = false;
    onChange(v);
    setOpen(false);
    setItems([]);
    token.current = null;
  };

  return (
    <label className="relative block">
      <span className="rc-label">
        <i aria-hidden className={cn("rc-dot", dot === "end" && "is-end")} />
        {label}
      </span>
      <input
        value={value}
        disabled={disabled}
        onChange={(e) => {
          typed.current = true;
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (!open || !items.length) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setHi((h) => (h + 1) % items.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHi((h) => (h - 1 + items.length) % items.length);
          } else if (e.key === "Enter" && hi >= 0) {
            e.preventDefault();
            pick(items[hi]);
          } else if (e.key === "Escape") setOpen(false);
        }}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-autocomplete="list"
        aria-controls={listId}
        className="field rc-input pr-14"
      />
      {open && items.length > 0 && (
        <ul id={listId} role="listbox" className="rc-list absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl py-1.5">
          {items.map((it, i) => (
            <li key={it} role="option" aria-selected={i === hi}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(it)} className={cn("flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm", i === hi ? "bg-white/[0.07] text-paper" : "text-white/75 hover:bg-white/[0.05]")}>
                <MapPin className="size-4 shrink-0 text-signal" aria-hidden />
                <span className="truncate">{it}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </label>
  );
}
