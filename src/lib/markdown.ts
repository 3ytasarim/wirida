import "server-only";
import { Marked } from "marked";
import { slugify } from "@/lib/cn";

const md = new Marked({ gfm: true, breaks: false });

md.use({
  renderer: {
    // Rohes HTML aus Redaktionstexten wird nicht übernommen (XSS-Schutz).
    html: () => "",
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const id = slugify(text.replace(/<[^>]+>/g, ""));
      return `<h${depth} id="${id}">${text}</h${depth}>\n`;
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const safeHref = /^(https?:|mailto:|tel:|\/|#)/i.test(href) ? href : "#";
      const external = /^https?:/i.test(safeHref) && !safeHref.includes("wirida.de");
      return `<a href="${escapeAttr(safeHref)}"${title ? ` title="${escapeAttr(title)}"` : ""}${external ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
    },
    image({ href, title, text }) {
      if (!/^(https?:|\/)/i.test(href)) return "";
      return `<img src="${escapeAttr(href)}" alt="${escapeAttr(text)}"${title ? ` title="${escapeAttr(title)}"` : ""} loading="lazy" decoding="async" />`;
    },
  },
});

function escapeAttr(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function renderMarkdown(src: string): string {
  return md.parse(src ?? "", { async: false }) as string;
}

/** Überschriften (##) für ein Inhaltsverzeichnis. */
export function headings(src: string) {
  return (src ?? "")
    .split("\n")
    .filter((l) => /^##\s+/.test(l))
    .map((l) => {
      const text = l.replace(/^##\s+/, "").trim();
      return { text, id: slugify(text.replace(/[*_`]/g, "")) };
    });
}

export function plainText(src: string) {
  return (src ?? "")
    .replace(/!\[[^\]]*]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function readingMinutes(src: string) {
  return Math.max(1, Math.round(plainText(src).split(" ").length / 200));
}
