import "server-only";
import { logDbError } from "./db-log";
import { withStockImage } from "@/content/stock";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { SERVICE_SEEDS, type ServiceItem } from "@/content/services";
import { FAQ_SEEDS, LOCATION_SEEDS, STATIC_PAGES } from "@/content/site";

export type ServiceView = {
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  intro: string;
  body: string;
  highlight: string;
  items: ServiceItem[];
  image: string;
  imageAlt: string;
  faq: { q: string; a: string }[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  canonical: string;
  noindex: boolean;
  updatedAt?: Date;
};

const fallbackServices = (): ServiceView[] =>
  SERVICE_SEEDS.map((s) => ({ ...s, highlight: s.highlight ?? "", image: "", imageAlt: "", canonical: "", noindex: false }));

async function safe<T>(fn: () => Promise<T>, fallback: T, label: string): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    logDbError(`[data] ${label} fehlgeschlagen`, err);
    return fallback;
  }
}

export const getServices = cache(() =>
  safe(
    async () => {
      const rows = await prisma.service.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });
      if (!rows.length) return fallbackServices().map(withStockImage);
      return rows.map((r) => withStockImage({ ...r, items: r.items as ServiceItem[], faq: r.faq as { q: string; a: string }[] }));
    },
    fallbackServices().map(withStockImage),
    "services",
  ),
);

export const getService = cache(async (slug: string) => (await getServices()).find((s) => s.slug === slug) ?? null);

export const getPageSeo = cache(async (path: string) => {
  const def = STATIC_PAGES.find((p) => p.path === path);
  const row = await safe(() => prisma.pageSeo.findUnique({ where: { path } }), null, "pageSeo");
  return {
    title: row?.title || def?.title || "WIRIDA",
    description: row?.description || def?.description || "",
    keywords: row?.keywords || def?.keywords || "",
    canonical: row?.canonical || "",
    ogImage: row?.ogImage || "",
    noindex: row?.noindex ?? false,
  };
});

/** Ausgangsdaten, solange die Datenbank nicht erreichbar oder leer ist (wie bei den Leistungen). */
const fallbackLocations = () =>
  LOCATION_SEEDS.map((l) => ({
    id: l.slug,
    street: "",
    zip: "",
    phone: "",
    email: "",
    hours: "",
    mapUrl: "",
    lat: null as number | null,
    lng: null as number | null,
    ...l,
    published: true,
    updatedAt: new Date(0),
  }));

export const getLocations = cache(() =>
  safe(
    async () => {
      const rows = await prisma.location.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });
      return rows.length ? rows : fallbackLocations();
    },
    fallbackLocations(),
    "locations",
  ),
);

const fallbackFaqs = (scope: string) =>
  FAQ_SEEDS.filter((f) => f.scope === scope).map((f, i) => ({ id: `${scope}-${i}`, ...f, sortOrder: i, published: true }));

export const getFaqs = cache((scope: string) =>
  safe(
    async () => {
      const rows = await prisma.faq.findMany({ where: { scope, published: true }, orderBy: { sortOrder: "asc" } });
      return rows.length ? rows : fallbackFaqs(scope);
    },
    fallbackFaqs(scope),
    "faq",
  ),
);

export const getBeforeAfter = cache((serviceSlug?: string) =>
  safe(
    () =>
      prisma.beforeAfter.findMany({
        where: { published: true, ...(serviceSlug ? { serviceSlug } : {}) },
        orderBy: { sortOrder: "asc" },
      }),
    [],
    "beforeAfter",
  ),
);

export const getPosts = cache((opts?: { take?: number; category?: string }) =>
  safe(
    () =>
      prisma.blogPost.findMany({
        where: { published: true, publishedAt: { lte: new Date() }, ...(opts?.category ? { category: { slug: opts.category } } : {}) },
        orderBy: { publishedAt: "desc" },
        take: opts?.take,
        include: { category: true },
      }),
    [],
    "posts",
  ),
);

export const getPost = cache((slug: string) =>
  safe(
    () => prisma.blogPost.findFirst({ where: { slug, published: true, publishedAt: { lte: new Date() } }, include: { category: true } }),
    null,
    "post",
  ),
);

export const getCategories = cache(() =>
  safe(() => prisma.blogCategory.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { posts: { where: { published: true } } } } } }), [], "categories"),
);
