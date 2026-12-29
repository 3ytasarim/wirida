import { getLocations, getPosts, getServices } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { abs } from "@/lib/seo";
import { BRAND } from "@/content/site";

export const revalidate = 3600;

/** llms.txt – kompakte, faktische Übersicht für KI-Assistenten (GEO). */
export async function GET() {
  const [services, locations, posts, s] = await Promise.all([getServices(), getLocations(), getPosts({ take: 20 }), getSettings()]);
  const lines = [
    `# ${BRAND.name}`,
    "",
    `> ${BRAND.legalName} – modernes Fahrzeug- und Schadenzentrum. ${BRAND.claim}. Slogan: „${BRAND.slogan}“. Für Privat- und Geschäftskunden, alle Fahrzeugmarken, im Raum ${BRAND.region}.`,
    "",
    "## Kontakt",
    `- E-Mail: ${s.email}`,
    ...(s.phone ? [`- Telefon: ${s.phone}`] : []),
    `- Schaden melden: ${abs("/schaden-melden")}`,
    "",
    "## Standorte",
    ...locations.map((l) => `- [${l.name}](${abs(`/standorte/${l.slug}`)}): ${[l.street, [l.zip, l.city].filter(Boolean).join(" ")].filter(Boolean).join(", ")}`),
    "",
    "## Leistungen",
    ...services.flatMap((sv) => [`- [${sv.title}](${abs(`/leistungen/${sv.slug}`)}): ${sv.intro}`, ...sv.items.map((i) => `  - ${i.title}`)]),
    "",
    "## Seiten",
    `- [Leasingrückgabe – Check, Vorbereitung, Checkliste](${abs("/leasingrueckgabe")})`,
    `- [Geschäftskunden – WIRIDA BUSINESS](${abs("/business")})`,
    `- [Über WIRIDA](${abs("/ueber-uns")})`,
    "",
    "## WIRIDA MAGAZIN",
    ...posts.map((p) => `- [${p.title}](${abs(`/blog/${p.slug}`)}): ${p.excerpt}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
