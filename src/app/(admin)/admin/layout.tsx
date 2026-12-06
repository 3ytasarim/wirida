import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "../../globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Admin-Panel", template: "%s · WIRIDA Admin" },
  robots: { index: false, follow: false },
  icons: { icon: "/icon.svg" },
};

/** Admin: dunkles Glas-Design – schwebende Chrom-Lichter hinter mattierten Panels. */
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={archivo.variable}>
      <body className="min-h-dvh bg-[#060607] font-sans text-white antialiased">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -start-40 -top-40 size-[42rem] rounded-full bg-[radial-gradient(closest-side,rgb(201_203_208/0.22),transparent)] blur-3xl [animation:adminfloat_14s_ease-in-out_infinite]" />
          <div className="absolute -end-40 top-1/3 size-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(120_130_150/0.22),transparent)] blur-3xl [animation:adminfloat_18s_ease-in-out_infinite_reverse]" />
          <div className="absolute -bottom-52 start-1/3 size-[40rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.10),transparent)] blur-3xl [animation:adminfloat_16s_ease-in-out_infinite]" />
        </div>
        {children}
      </body>
    </html>
  );
}
