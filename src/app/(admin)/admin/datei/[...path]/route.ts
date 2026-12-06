import { readFile } from "fs/promises";
import path from "path";
import { getSession } from "@/lib/auth";
import { PRIVATE_ROOT } from "@/lib/uploads";

/** Private Schadenfotos – nur für angemeldete Admins. */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!(await getSession())) return new Response("Unauthorized", { status: 401 });
  const file = path.resolve(PRIVATE_ROOT, ...(await params).path);
  if (!file.startsWith(PRIVATE_ROOT + path.sep) || path.extname(file) !== ".jpg") return new Response("Not found", { status: 404 });
  try {
    return new Response(new Uint8Array(await readFile(file)), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600", "X-Robots-Tag": "noindex" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
