import { readFile, stat } from "fs/promises";
import path from "path";
import { PUBLIC_ROOT } from "@/lib/uploads";

const MIME: Record<string, string> = { ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".avif": "image/avif", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".webm": "video/webm" };

/** Liefert im Admin hochgeladene öffentliche Medien aus (nach dem Build hinzugefügte Dateien liegen nicht in public/). */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const file = path.resolve(PUBLIC_ROOT, ...parts);
  if (!file.startsWith(PUBLIC_ROOT + path.sep)) return new Response("Not found", { status: 404 });
  const type = MIME[path.extname(file).toLowerCase()];
  if (!type) return new Response("Not found", { status: 404 });
  try {
    const st = await stat(file);
    if (!st.isFile()) throw new Error();
    return new Response(new Uint8Array(await readFile(file)), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
