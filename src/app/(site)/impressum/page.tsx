import { LegalPage } from "@/components/site/legal-page";
import { getPageSeo } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export async function generateMetadata() {
  const seo = await getPageSeo("/impressum");
  return buildMetadata({ path: "/impressum", ...seo, image: seo.ogImage || undefined });
}

export default async function Page() {
  const s = await getSettings();
  return (
    <LegalPage title="Impressum" body={s.impressum}>
      {/* Pflichtangabe der Lizenz CC BY 4.0 (Transporter in der Werkstatt-Szene auf der Startseite) */}
      <p className="mt-12 text-sm leading-relaxed text-white/60">
        Bildnachweis: 3D-Modell „
        <a className="underline underline-offset-4" href="https://sketchfab.com/3d-models/mercedes-benz-sprinter-152f62800be34652af0545487129ca2e" target="_blank" rel="noopener noreferrer">
          Mercedes-Benz Sprinter
        </a>
        “ von Savelliy 07, Lizenz{" "}
        <a className="underline underline-offset-4" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
          CC BY 4.0
        </a>
        , für die Darstellung bearbeitet.
      </p>
    </LegalPage>
  );
}
