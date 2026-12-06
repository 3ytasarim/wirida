import { open, readFile, stat } from "fs/promises";
import path from "path";
import { PUBLIC_ROOT } from "@/lib/uploads";

const MIME: Record<string, string> = { ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".avif": "image/avif", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".webm": "video/webm" };

/** Liefert im Admin hochgeladene öffentliche Medien aus (nach dem Build hinzugefügte Dateien liegen nicht in public/). */
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const file = path.resolve(PUBLIC_ROOT, ...parts);
  if (!file.startsWith(PUBLIC_ROOT + path.sep)) return new Response("Not found", { status: 404 });
  const type = MIME[path.extname(file).toLowerCase()];
  if (!type) return new Response("Not found", { status: 404 });
  try {
    const st = await stat(file);
    if (!st.isFile()) throw new Error();
    const headers: Record<string, string> = { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Accept-Ranges": "bytes" };
    // Videos: Teilanfragen (Range) – Safari/iOS spielt ohne 206-Antworten kein Video ab
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
    if (m && (m[1] || m[2])) {
      const start = m[1] ? Number(m[1]) : Math.max(0, st.size - Number(m[2]));
      const end = m[1] && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1;
      if (start > end || start >= st.size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${st.size}` } });
      const fh = await open(file, "r");
      try {
        const buf = new Uint8Array(end - start + 1);
        await fh.read(buf, 0, buf.length, start);
        return new Response(buf, { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${st.size}`, "Content-Length": String(buf.length) } });
      } finally {
        await fh.close();
      }
    }
    return new Response(new Uint8Array(await readFile(file)), { headers: { ...headers, "Content-Length": String(st.size) } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
