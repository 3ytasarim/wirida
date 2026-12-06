import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "wirida_admin";

/** Admin-Bereich: ohne Sitzungs-Cookie direkt zum Login (echte Prüfung serverseitig in requireAdmin). */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname !== "/admin/login" && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
