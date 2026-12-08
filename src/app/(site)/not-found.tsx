import { Btn, Container } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] items-center pt-[var(--header-h)]">
      <Container>
        <h1 className="font-wide display-lg font-semibold uppercase">
          <span className="text-chrome">Falsch abgebogen.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg text-white/65">Diese Seite gibt es nicht (mehr). Hier geht es weiter:</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Btn href="/">Zur Startseite</Btn>
          <Btn href="/leistungen" variant="ghost">
            Leistungen
          </Btn>
        </div>
      </Container>
    </section>
  );
}
