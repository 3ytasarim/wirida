import { Container } from "@/components/ui/primitives";

/**
 * Großer, abgerundeter Videorahmen mit atmendem Teal-Halo.
 * Ohne `src` bleibt er als ruhige Fläche stehen, bis das Video geliefert wird.
 */
export function VideoFrame({ src, poster, label = "Video" }: { src?: string; poster?: string; label?: string }) {
  return (
    <Container>
      <div className="vf reveal relative overflow-hidden rounded-[28px]" aria-label={src ? label : undefined} aria-hidden={src ? undefined : true}>
        {src ? <video className="absolute inset-0 size-full object-cover" src={src} poster={poster} autoPlay muted loop playsInline preload="metadata" /> : null}
      </div>
    </Container>
  );
}
