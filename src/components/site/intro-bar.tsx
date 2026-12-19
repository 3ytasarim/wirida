import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/primitives";
import { GradientBlinds } from "@/components/ui/gradient-blinds";
import { Logo } from "./logo";

/**
 * Schmale Vorstellungsleiste („Hey, wir sind WIRIDA.“) auf derselben gebürsteten
 * Stahlfläche mit Lamellenlicht wie die Abschluss-Platte; Logo statt Porträts.
 */
export function IntroBar({ href = "/schaden-melden", cta = "Schaden melden" }: { href?: string; cta?: string }) {
  return (
    <div className="pb-20 sm:pb-28">
      <Container>
        <div className="ib cta-plate reveal brushed relative isolate overflow-hidden rounded-[28px] px-6 py-6 sm:px-10 sm:py-7">
          <GradientBlinds lightMode gradientColors={["#9ea2a9", "#5d6168", "#c4c7cc", "#7b7f86"]} noise={0.25} shine={0.5} className="cta-blinds cta-blinds-dark absolute inset-0 -z-10" />
          <GradientBlinds gradientColors={["#0d0e10", "#3a3d43", "#8a8e95", "#1c1e22"]} noise={0.25} lightColor="#e9eaec" className="cta-blinds cta-blinds-light absolute inset-0 -z-10" />
          <span aria-hidden className="cta-blinds-fade pointer-events-none absolute inset-0 -z-10" />
          <span aria-hidden className="cta-sheen pointer-events-none absolute inset-0 -z-10" />
          <div className="cta-content relative z-[1] flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <span className="ib-logo grid h-14 w-[7.5rem] shrink-0 place-items-center rounded-full px-4">
                <Logo className="h-auto w-full" />
              </span>
              <div>
                <p className="cta-title font-semiwide text-[17px] font-semibold sm:text-lg">
                  Hey, wir sind WIRIDA<span className="tdot">.</span>
                </p>
                <p className="cta-text mt-1 text-sm">Lassen Sie uns gemeinsam Ihr Fahrzeug wieder in Bestform bringen.</p>
              </div>
            </div>
            <Link href={href} data-cta="intro-bar" className="cta-btn group inline-flex min-h-14 shrink-0 items-center justify-between gap-6 self-start rounded-full pr-2 pl-7 text-[12px] font-semibold tracking-[0.16em] uppercase sm:self-auto">
              {cta}
              <span className="grid size-10 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
