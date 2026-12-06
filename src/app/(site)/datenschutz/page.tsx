import { LegalPage } from "@/components/site/legal-page";
import { getPageSeo } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export async function generateMetadata() {
  const seo = await getPageSeo("/datenschutz");
  return buildMetadata({ path: "/datenschutz", ...seo, image: seo.ogImage || undefined });
}

export default async function Page() {
  const s = await getSettings();
  return <LegalPage title="Datenschutzerklärung" body={s.datenschutz} />;
}
