"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, PencilLine, SearchX } from "lucide-react";
import { KbaHint } from "./kba-hint";

type Lookup = { state: "idle" | "loading" | "done"; available?: boolean; make?: string; model?: string | null };

/**
 * Fahrzeugangabe über die Schlüsselnummern aus dem Fahrzeugschein (2.1 HSN, 2.2 TSN).
 * Treffer erscheinen direkt darunter; ohne Treffer (oder ohne Nummern) freie Eingabe.
 * Der ermittelte bzw. eingegebene Text geht als „vehicle“ mit der Anfrage.
 */
export function VehicleKeys({ label, error, onVehicle }: { label: string; error?: string; onVehicle?: (v: string) => void }) {
  const [hsn, setHsn] = useState("");
  const [tsn, setTsn] = useState("");
  const [res, setRes] = useState<Lookup>({ state: "idle" });
  const [manual, setManual] = useState(false);
  const [text, setText] = useState("");

  const ready = hsn.length === 4;
  const query = ready ? `${hsn}|${tsn.length === 3 ? tsn : ""}` : "";

  useEffect(() => {
    if (!query) return;
    const [h, t] = query.split("|");
    const ctrl = new AbortController();
    const id = window.setTimeout(async () => {
      setRes({ state: "loading" });
      try {
        const r = await fetch(`/api/kba?hsn=${h}${t ? `&tsn=${t}` : ""}`, { signal: ctrl.signal });
        const j = (await r.json()) as Omit<Lookup, "state">;
        setRes({ state: "done", ...j });
      } catch (e) {
        if ((e as Error).name !== "AbortError") setRes({ state: "done", available: false });
      }
    }, 250);
    return () => {
      ctrl.abort();
      window.clearTimeout(id);
    };
  }, [query]);

  const found = query && res.state === "done" ? [res.make, res.model].filter(Boolean).join(" ") : "";
  const full = !!(res.make && res.model);
  const showManual = manual || (!!query && res.state === "done" && !full);
  const vehicle = (showManual && text.trim()) || found;

  useEffect(() => {
    onVehicle?.(vehicle);
  }, [vehicle, onVehicle]);

  return (
    <div>
      <input type="hidden" name="vehicle" value={vehicle} />
      <div className="flex items-center gap-2">
        <span className={label}>Fahrzeug · Schlüsselnummern</span>
        <KbaHint />
      </div>
      <div className="mt-1 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-5">
        <label className="block">
          <span className="mb-0.5 block text-xs text-white/45">2.1 · HSN</span>
          <input
            name="hsn"
            value={hsn}
            onChange={(e) => setHsn(e.target.value.replace(/\D/g, "").slice(0, 4))}
            inputMode="numeric"
            autoComplete="off"
            placeholder="0005"
            className="field font-mono tracking-[0.2em]"
            aria-describedby="vk-result"
          />
        </label>
        <label className="block">
          <span className="mb-0.5 block text-xs text-white/45">2.2 · TSN (erste 3 Zeichen)</span>
          <input
            name="tsn"
            value={tsn}
            onChange={(e) => setTsn(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3))}
            autoComplete="off"
            autoCapitalize="characters"
            placeholder="ABC"
            className="field font-mono tracking-[0.2em] uppercase"
            aria-describedby="vk-result"
          />
        </label>
      </div>

      <div id="vk-result" aria-live="polite" className="mt-3 min-h-6 text-sm">
        {query && res.state === "loading" && (
          <span className="inline-flex items-center gap-2 text-white/55">
            <Loader2 className="size-4 animate-spin" aria-hidden /> Fahrzeug wird gesucht …
          </span>
        )}
        {query && res.state === "done" && found && (
          <span className="vk-hit inline-flex max-w-full items-center gap-2.5 rounded-full px-3.5 py-1.5">
            <CheckCircle2 className="size-4 shrink-0 text-signal" aria-hidden />
            <span className="truncate font-semibold text-paper">{found}</span>
            {!full && <span className="shrink-0 text-white/50">· Modell bitte ergänzen</span>}
          </span>
        )}
        {query && res.state === "done" && !found && (
          <span className="inline-flex items-center gap-2 text-white/60">
            <SearchX className="size-4 shrink-0" aria-hidden /> Keine Zuordnung gefunden – bitte Marke und Modell eingeben.
          </span>
        )}
        {!query && !manual && (
          <button type="button" onClick={() => setManual(true)} className="inline-flex items-center gap-2 text-white/55 underline-offset-4 hover:text-paper hover:underline">
            <PencilLine className="size-4" aria-hidden /> Schlüsselnummern nicht zur Hand? Marke und Modell eingeben
          </button>
        )}
      </div>

      {showManual && (
        <label className="mt-3 block">
          <span className="sr-only">Fahrzeugmarke und Modell</span>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={res.make ? `z. B. ${res.make} …` : "z. B. BMW 3er Touring"} className="field" />
        </label>
      )}
      {error && <span className="mt-1.5 block text-sm text-red-300">{error}</span>}
    </div>
  );
}
