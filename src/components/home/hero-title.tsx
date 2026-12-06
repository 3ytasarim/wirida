import { Fragment, type CSSProperties } from "react";

/**
 * Hero-Überschrift mit „Render“-Auftritt – wie ein Bild, das in der Software fertig rechnet:
 * 1. Drahtgitter-Pass: Buchstaben steigen einzeln als Kontur aus der Maske.
 * 2. Render-Pass: eine helle Kante fährt von links nach rechts und hinterlässt die
 *    gefüllte Chrom-Schrift.
 * 3. Finish: ein einzelner Glanzlauf.
 * Reines CSS (Serverkomponente). Screenreader lesen den Text einmal, unanimiert.
 */
export function HeroTitle({ lines, className, delay = 0, style }: { lines: string[]; className?: string; delay?: number; style?: CSSProperties }) {
  let charIndex = 0;
  return (
    <h1 className={className} style={style}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, li) => {
        const fillDelay = 900 + delay + li * 220;
        return (
          <span key={li} aria-hidden className="render-line relative block w-fit">
            {/* 1 · Drahtgitter */}
            <span className="render-wire block">
              {line.split(" ").map((word, wi) => (
                <Fragment key={wi}>
                  {wi > 0 && " "}
                  <span className="inline-block whitespace-nowrap">
                    {[...word].map((ch, ci) => (
                      <span key={ci} className="render-char inline-block" style={{ "--i": charIndex++, "--base": `${delay}ms` } as CSSProperties}>
                        {ch}
                      </span>
                    ))}
                  </span>
                </Fragment>
              ))}
            </span>
            {/* 2 · gefüllte Lage, per Clip-Pfad „gerendert“ */}
            <span className="render-fill absolute inset-0 block" style={{ "--fd": `${fillDelay}ms` } as CSSProperties}>
              <span className="text-chrome shimmer-once block" style={{ animationDelay: `${fillDelay + 1300}ms` }}>
                {line}
              </span>
            </span>
            {/* Render-Kante */}
            <span className="render-edge" style={{ "--fd": `${fillDelay}ms` } as CSSProperties} />
          </span>
        );
      })}
    </h1>
  );
}
