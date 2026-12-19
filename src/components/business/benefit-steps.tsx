import type { CSSProperties } from "react";

export type Benefit = { title: string; text: string; icon: string };

/**
 * Vorteile als Stationen auf heller, gebürsteter Fläche (Geschäftskunden):
 * Glas-Plaketten mit 3D-Symbol, verbunden durch eine Messlinie, die sich beim Einscrollen
 * in Türkis von Station zu Station zieht; Ziffer und Titel erscheinen nacheinander.
 * Reines CSS über das globale .reveal → .is-in. Mobil senkrecht.
 */
export function BenefitSteps({ items }: { items: Benefit[] }) {
  return (
    <ol className="bs reveal" style={{ "--n": items.length } as CSSProperties}>
      {items.map((b, i) => (
        <li key={b.title} className="bs-step" style={{ "--i": i } as CSSProperties}>
          {i < items.length - 1 && (
            <span aria-hidden className="bs-seg">
              <span className="bs-seg-fill" />
            </span>
          )}
          <span aria-hidden className="bs-plate">
            {/* eslint-disable-next-line @next/next/no-img-element -- kleines statisches 3D-Symbol */}
            <img src={b.icon} alt="" width={80} height={80} loading="lazy" decoding="async" />
          </span>
          <span aria-hidden className="bs-num">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="bs-title">{b.title}</h3>
          <p className="bs-text">{b.text}</p>
        </li>
      ))}
    </ol>
  );
}
