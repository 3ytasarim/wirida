import { abs, siteUrl } from "@/lib/seo";
import { BRAND } from "@/content/site";
import type { SiteSettings } from "@/lib/settings";

type Loc = { slug: string; name: string; street: string; zip: string; city: string; phone: string; email: string; hours: string; lat: number | null; lng: number | null; mapUrl: string };

const ORG_ID = () => `${siteUrl()}/#organization`;

export function organizationLd(s: SiteSettings, locations: Loc[]) {
  const sameAs = [s.instagram, s.facebook, s.linkedin, s.youtube, s.googleReviews].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID(),
        name: BRAND.name,
        legalName: BRAND.legalName,
        slogan: BRAND.slogan,
        url: siteUrl(),
        logo: abs("/brand/wirida-logo-black.svg"),
        email: s.email,
        ...(s.phone ? { telephone: s.phone } : {}),
        description: "Fahrzeug- und Schadenzentrum in Tamm, Heilbronn und Beilstein: Fahrzeugreparatur, Schadenmanagement und Werterhaltung.",
        areaServed: ["Stuttgart", "Ludwigsburg", "Heilbronn", "Tamm", "Beilstein"].map((name) => ({ "@type": "City", name })),
        ...(sameAs.length ? { sameAs } : {}),
        subOrganization: locations.map((l) => ({ "@id": `${siteUrl()}/standorte/${l.slug}#business` })),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl()}/#website`,
        url: siteUrl(),
        name: BRAND.name,
        inLanguage: "de-DE",
        publisher: { "@id": ORG_ID() },
      },
    ],
  };
}

export function localBusinessLd(l: Loc, s: SiteSettings, services: { title: string; slug: string }[]) {
  const hours = l.hours
    .split("\n")
    .map((h) => h.trim())
    .filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    "@id": `${siteUrl()}/standorte/${l.slug}#business`,
    name: l.name,
    url: abs(`/standorte/${l.slug}`),
    image: abs("/og.jpg"),
    parentOrganization: { "@id": ORG_ID() },
    email: l.email || s.email,
    ...(l.phone || s.phone ? { telephone: l.phone || s.phone } : {}),
    address: {
      "@type": "PostalAddress",
      ...(l.street ? { streetAddress: l.street } : {}),
      ...(l.zip ? { postalCode: l.zip } : {}),
      addressLocality: l.city,
      addressRegion: "Baden-Württemberg",
      addressCountry: "DE",
    },
    ...(l.lat && l.lng ? { geo: { "@type": "GeoCoordinates", latitude: l.lat, longitude: l.lng } } : {}),
    ...(l.mapUrl ? { hasMap: l.mapUrl } : {}),
    ...(hours.length ? { openingHours: hours } : {}),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Leistungen",
      itemListElement: services.map((sv) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: sv.title, url: abs(`/leistungen/${sv.slug}`) } })),
    },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Startseite", path: "/" }, ...items].map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function faqLd(faq: { q: string; a: string }[]) {
  if (!faq.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function serviceLd(sv: { slug: string; title: string; intro: string; items: { title: string }[] }, path = `/leistungen/${sv.slug}`) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${abs(path)}#service`,
    name: sv.title,
    description: sv.intro,
    url: abs(path),
    provider: { "@id": ORG_ID() },
    areaServed: ["Stuttgart", "Ludwigsburg", "Heilbronn", "Beilstein"].map((name) => ({ "@type": "City", name })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: sv.title,
      itemListElement: sv.items.map((i) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: i.title } })),
    },
  };
}

export function articleLd(p: { slug: string; title: string; excerpt: string; cover: string; author: string; publishedAt: Date; updatedAt: Date; category?: { name: string } | null }) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.excerpt,
    url: abs(`/blog/${p.slug}`),
    mainEntityOfPage: abs(`/blog/${p.slug}`),
    image: abs(p.cover || "/og.jpg"),
    datePublished: p.publishedAt.toISOString(),
    dateModified: p.updatedAt.toISOString(),
    inLanguage: "de-DE",
    ...(p.category ? { articleSection: p.category.name } : {}),
    author: { "@type": "Organization", name: p.author || BRAND.name, url: siteUrl() },
    publisher: { "@id": ORG_ID() },
  };
}
