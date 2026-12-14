import type { APIRoute } from "astro";
import { CSRF_COOKIE, SESSION_COOKIE, isSecureRequest, revokeSession } from "@/lib/auth";

export const POST: APIRoute = async ({ request, cookies, url, redirect, locals }) => {
  if (locals.session) {
    await revokeSession(locals.session.jti, locals.session.expiresAt);
  }

  const secure = isSecureRequest(request, url);
  cookies.delete(SESSION_COOKIE, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure,
  });
  cookies.delete(CSRF_COOKIE, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure,
  });

  return redirect("/admin/login", 303);
};

export const GET: APIRoute = () =>
  new Response("Gunakan tombol Keluar di dashboard.", {
    status: 405,
    headers: { Allow: "POST", "Content-Type": "text/plain; charset=utf-8" },
  });
