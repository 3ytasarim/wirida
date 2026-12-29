/** Team laut Kundenvorgabe (2026-12-29). Weitere Personen einfach ergänzen – nur echte Namen, keine Platzhalter. */
export type Member = { name: string; role: string };

export const TEAM_LEAD: Member[] = [
  { name: "Bülent Düzgün", role: "Geschäftsführer" },
  { name: "Seher Düzgün", role: "Prokuristin – Buchhaltung & Qualitätsmanagement" },
  { name: "Gerhard Veyhle", role: "Prokurist – Vertrieb" },
  { name: "Carlo Caliendo", role: "Vertrieb" },
  { name: "Sebastiano Pirello", role: "Technischer Betriebsleiter" },
  { name: "Diana Müller", role: "Verwaltung & Buchhaltung" },
];

export const TEAM_SITES: { city: string; slug: string; members: Member[] }[] = [
  {
    city: "Tamm",
    slug: "tamm",
    members: [
      { name: "Gerhard Veyhle", role: "Standortleiter" },
      { name: "Nuno Teixeira", role: "Mitarbeiter" },
      { name: "Sascha Ross", role: "Mitarbeiter" },
    ],
  },
  {
    city: "Heilbronn",
    slug: "heilbronn",
    members: [
      { name: "Sebastiano Pirello", role: "Standortleiter" },
      { name: "Murat Düzgün", role: "Mitarbeiter" },
      { name: "Casper Liedtke", role: "Mitarbeiter" },
    ],
  },
  {
    city: "Beilstein",
    slug: "beilstein",
    members: [
      { name: "Murat Güvenc", role: "Standortleiter" },
      { name: "Onur Arslan", role: "Mitarbeiter" },
    ],
  },
];
