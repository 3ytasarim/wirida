"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Satzpunkte in Überschriften (h1/h2) in der Akzentfarbe: „Vorher. Nachher.“
 * Läuft nach der Hydration über die gerenderten Überschriften (auch aus Admin-Inhalten)
 * und legt jeden Punkt in ein <span class="tdot">. Dezimalpunkte bleiben unberührt.
 */
const DOT = /(?<!\d)\.(?=\s|$)/g;

function paint(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("main h1, main h2").forEach((h) => {
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n as Text;
      if (t.parentElement?.closest(".tdot, .sr-only")) continue;
      if (DOT.test(t.data)) nodes.push(t);
      DOT.lastIndex = 0;
    }
    for (const t of nodes) {
      const frag = document.createDocumentFragment();
      let last = 0;
      for (const m of t.data.matchAll(DOT)) {
        frag.append(t.data.slice(last, m.index));
        const s = document.createElement("span");
        s.className = "tdot";
        s.textContent = ".";
        frag.append(s);
        last = m.index + 1;
      }
      frag.append(t.data.slice(last));
      t.replaceWith(frag);
    }
  });
}

export function TealDots() {
  const pathname = usePathname();
  useEffect(() => {
    paint(document);
    let raf = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => paint(document));
    });
    mo.observe(document.querySelector("main") ?? document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
    };
  }, [pathname]);
  return null;
}
