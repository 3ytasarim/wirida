import type { Metadata } from "next";

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://www.wirida.de").replace(/\/$/, "");
}

export const abs = (path: string) => (path.startsWith("http") ? path : `${siteUrl()}${path.startsWith("/") ? "" : "/"}${path}`);

type BuildArgs = {
  path: string;
  title: string;
  description: string;
  keywords?: string;
  canonical?: string;
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  /** Titel ohne " | WIRIDA"-Zusatz (Startseite). */
  absoluteTitle?: boolean;
};

/** Einheitliche Metadaten: Title, Description, Keywords, Canonical, OpenGraph, Twitter, Robots. */
export function buildMetadata(a: BuildArgs): Metadata {
  const canonical = a.canonical ? abs(a.canonical) : abs(a.path);
  const image = abs(a.image || "/og.jpg");
  const keywords = a.keywords
    ?.split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  return {
    // Titel, die WIRIDA bereits enthalten, ohne angehängtes „| WIRIDA“
    title: a.absoluteTitle || /WIRIDA/.test(a.title) ? { absolute: a.title } : a.title,
    description: a.description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical },
    robots: a.noindex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      type: a.type ?? "website",
      url: canonical,
      siteName: "WIRIDA",
      title: a.title,
      description: a.description,
      locale: "de_DE",
      images: [{ url: image, alt: a.imageAlt ?? a.title }],
      ...(a.publishedTime ? { publishedTime: a.publishedTime } : {}),
      ...(a.modifiedTime ? { modifiedTime: a.modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: a.title, description: a.description, images: [image] },
  };
}
