import { Container } from "@/components/ui/primitives";
import { renderMarkdown } from "@/lib/markdown";

/** Impressum / Datenschutz: Inhalt kommt aus dem Admin-Panel (Einstellungen → Rechtliches). */
export function LegalPage({ title, body }: { title: string; body: string }) {
  return (
    <section className="pt-[calc(var(--header-h)+64px)] pb-24">
      <Container className="max-w-3xl">
        <h1 className="font-wide display-md font-semibold uppercase">{title}</h1>
        {body ? (
          <div className="prose-w mt-12" dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />
        ) : (
          <p className="mt-12 text-white/60">Der Inhalt dieser Seite wird in Kürze ergänzt.</p>
        )}
      </Container>
    </section>
  );
}
