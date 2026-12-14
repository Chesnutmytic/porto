import { defineMiddleware } from "astro:middleware";
import {
  CSRF_COOKIE,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createCsrfToken,
  generateCsrfNonce,
  getExpectedHost,
  isAuthConfigured,
  isSecureRequest,
  isValidCsrfNonce,
  readSessionValue,
  verifyCsrfToken,
} from "@/lib/auth";

const NO_STORE = "no-store, max-age=0";

const ADMIN_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https: data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

function isSameOriginMutation(request: Request, url: URL): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") {
    return false;
  }

  const expectedHost = getExpectedHost(request, url);
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === expectedHost;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host === expectedHost;
    } catch {
      return false;
    }
  }

  // Fail-closed: tolak mutasi jika Origin dan Referer sama-sama absen.
  return false;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url, cookies, redirect } = context;
  const path = url.pathname;
  const isAdmin = path === "/admin" || path.startsWith("/admin/");
  const isLogin = path === "/admin/login";
  const isMutation = request.method !== "GET" && request.method !== "HEAD";

  const session = await readSessionValue(cookies.get(SESSION_COOKIE)?.value);
  context.locals.session = session;

  const csrfScope = session?.jti ?? "anon";
  const existingNonce = cookies.get(CSRF_COOKIE)?.value;
  const csrfNonce = isValidCsrfNonce(existingNonce) ? existingNonce : generateCsrfNonce();

  if (isAdmin && !isValidCsrfNonce(existingNonce)) {
    cookies.set(CSRF_COOKIE, csrfNonce, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureRequest(request, url),
      maxAge: SESSION_MAX_AGE,
    });
  }

  context.locals.csrfToken = createCsrfToken(csrfNonce, csrfScope) ?? "";

  // Tolak mutasi lintas-origin sebelum menyentuh data atau sesi.
  if (isMutation && !isSameOriginMutation(request, url)) {
    return new Response("Forbidden", { status: 403 });
  }

  if (isAdmin && !isLogin && !session) {
    if (path === "/admin/upload") {
      return new Response(JSON.stringify({ ok: false, error: "Sesi berakhir. Masuk lagi." }), {
        status: 401,
        headers: { "Content-Type": "application/json", "Cache-Control": NO_STORE },
      });
    }
    const nextPath = `${path}${url.search}`;
    return redirect(`/admin/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (isLogin && session) {
    return redirect("/admin/projects");
  }

  // Validasi token CSRF untuk seluruh permintaan mutasi di area admin.
  if (isAdmin && isMutation && isAuthConfigured()) {
    let token = request.headers.get("x-csrf-token")?.trim();
    if (!token) {
      try {
        const form = await request.clone().formData();
        const raw = form.get("_csrf");
        token = typeof raw === "string" ? raw : undefined;
      } catch {
        return new Response("Permintaan tidak valid.", { status: 400 });
      }
    }

    if (!verifyCsrfToken(existingNonce, token, csrfScope)) {
      if (path === "/admin/upload") {
        return new Response(
          JSON.stringify({
            ok: false,
            error: "Token keamanan tidak valid. Muat ulang halaman.",
          }),
          {
            status: 403,
            headers: { "Content-Type": "application/json", "Cache-Control": NO_STORE },
          },
        );
      }
      return new Response("Token keamanan tidak valid. Muat ulang halaman dan coba lagi.", {
        status: 403,
      });
    }
  }

  const response = await next();

  if (isAdmin) {
    response.headers.set("Cache-Control", NO_STORE);
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    if (import.meta.env.PROD) {
      response.headers.set("Content-Security-Policy", ADMIN_CSP);
    }
  }

  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  return response;
});
