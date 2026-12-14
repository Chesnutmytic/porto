import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { getDb } from "@/lib/db";

export const SESSION_COOKIE = "porto_session";
export const CSRF_COOKIE = "porto_csrf";
export const SESSION_MAX_AGE = 60 * 60 * 12; // 12 jam

const MIN_SECRET_LENGTH = 32;
const PLACEHOLDER_SECRETS = new Set([
  "ganti-dengan-string-acak-panjang",
  "ganti-dengan-string-acak-minimal-32-karakter",
]);

export type Session = {
  username: string;
  jti: string;
  expiresAt: number;
};

function readEnv(name: string): string | undefined {
  const fromProcess = typeof process !== "undefined" ? process.env[name] : undefined;
  const fromMeta = (import.meta.env as Record<string, string | undefined>)[name];
  const value = fromProcess || fromMeta;
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

export function getAdminUsername(): string | undefined {
  return readEnv("ADMIN_USERNAME");
}

function getAdminPassword(): string | undefined {
  return readEnv("ADMIN_PASSWORD");
}

function getSessionSecret(): string | null {
  const secret = readEnv("AUTH_SECRET");
  if (!secret || secret.length < MIN_SECRET_LENGTH || PLACEHOLDER_SECRETS.has(secret)) {
    return null;
  }
  return secret;
}

export function isAuthConfigured(): boolean {
  return Boolean(getAdminUsername() && getAdminPassword() && getSessionSecret());
}

export function isTrustProxy(): boolean {
  const value = readEnv("TRUST_PROXY")?.toLowerCase();
  return value === "true" || value === "1";
}

export function getExpectedHost(request: Request, url: URL): string {
  if (isTrustProxy()) {
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    if (forwardedHost) return forwardedHost;
  }
  return url.host;
}

export function isSecureRequest(request: Request, url: URL): boolean {
  if (url.protocol === "https:") return true;
  if (isTrustProxy()) {
    const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
    if (proto === "https") return true;
  }
  return false;
}

export function getClientIp(request: Request, clientAddress?: string): string | null {
  if (isTrustProxy()) {
    const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (forwardedFor) return forwardedFor;
    const realIp = request.headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;
  }
  return clientAddress && clientAddress.trim().length > 0 ? clientAddress.trim() : null;
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(digest(a), digest(b));
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export type CredentialCheck =
  | { ok: true; username: string }
  | { ok: false; reason: "invalid" | "misconfigured" };

export function verifyCredentials(username: string, password: string): CredentialCheck {
  const expectedUser = getAdminUsername();
  const expectedPassword = getAdminPassword();
  if (!expectedUser || !expectedPassword || !getSessionSecret()) {
    return { ok: false, reason: "misconfigured" };
  }

  const userMatches = safeEqual(username.trim().toLowerCase(), expectedUser.toLowerCase());
  const passwordMatches = safeEqual(password, expectedPassword);

  if (!userMatches || !passwordMatches) return { ok: false, reason: "invalid" };
  return { ok: true, username: expectedUser };
}

/* ---------------------------------------------------------------------------
 * Pembatas percobaan login dua lapis (per-IP & global) dengan batas memori.
 * ------------------------------------------------------------------------- */

const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAX_IP_ATTEMPTS = 8;
const MAX_UNKNOWN_IP_ATTEMPTS = 12;
const MAX_GLOBAL_ATTEMPTS = 25;
const MAX_TRACKED_KEYS = 2000;
const GLOBAL_KEY = "__global__";
const UNKNOWN_IP_KEY = "ip:__unknown__";

type AttemptEntry = { count: number; firstAt: number };
const attempts = new Map<string, AttemptEntry>();

function pruneAttempts(now: number): void {
  for (const [key, entry] of attempts) {
    if (now - entry.firstAt > ATTEMPT_WINDOW_MS) {
      attempts.delete(key);
    }
  }
}

function getBucketCooldown(key: string, limit: number, now: number): number {
  const entry = attempts.get(key);
  if (!entry) return 0;
  const elapsed = now - entry.firstAt;
  if (elapsed > ATTEMPT_WINDOW_MS) {
    attempts.delete(key);
    return 0;
  }
  if (entry.count < limit) return 0;
  return Math.ceil((ATTEMPT_WINDOW_MS - elapsed) / 1000);
}

function bumpBucket(key: string, now: number): void {
  const entry = attempts.get(key);
  if (!entry || now - entry.firstAt > ATTEMPT_WINDOW_MS) {
    if (attempts.size >= MAX_TRACKED_KEYS) {
      pruneAttempts(now);
      if (attempts.size >= MAX_TRACKED_KEYS) {
        const oldestKey = attempts.keys().next().value;
        if (oldestKey) attempts.delete(oldestKey);
      }
    }
    attempts.set(key, { count: 1, firstAt: now });
    return;
  }
  entry.count += 1;
}

export function loginCooldownSeconds(ip: string | null): number {
  const now = Date.now();
  const ipKey = ip ? `ip:${ip}` : UNKNOWN_IP_KEY;
  const ipLimit = ip ? MAX_IP_ATTEMPTS : MAX_UNKNOWN_IP_ATTEMPTS;
  return Math.max(
    getBucketCooldown(ipKey, ipLimit, now),
    getBucketCooldown(GLOBAL_KEY, MAX_GLOBAL_ATTEMPTS, now),
  );
}

export function registerFailedLogin(ip: string | null): void {
  const now = Date.now();
  const ipKey = ip ? `ip:${ip}` : UNKNOWN_IP_KEY;
  bumpBucket(ipKey, now);
  bumpBucket(GLOBAL_KEY, now);
}

export function clearLoginAttempts(ip: string | null): void {
  attempts.delete(ip ? `ip:${ip}` : UNKNOWN_IP_KEY);
  attempts.delete(GLOBAL_KEY);
}

/* ---------------------------------------------------------------------------
 * Revokasi sesi server-side (persisten di Turso agar valid lintas instance).
 * ------------------------------------------------------------------------- */

const MAX_REVOKED_CACHE = 2000;
const revokedCache = new Map<string, number>();

function pruneRevokedCache(now: number): void {
  for (const [jti, exp] of revokedCache) {
    if (exp <= now) revokedCache.delete(jti);
  }
}

async function isSessionRevoked(jti: string): Promise<boolean> {
  const now = Date.now();
  const cachedExp = revokedCache.get(jti);
  if (cachedExp !== undefined) {
    if (cachedExp > now) return true;
    revokedCache.delete(jti);
  }

  try {
    const db = await getDb();
    const res = await db.execute({
      sql: `SELECT expires_at FROM revoked_sessions WHERE jti = ? AND expires_at > ? LIMIT 1`,
      args: [jti, now],
    });
    const row = res.rows[0];
    if (!row) return false;
    const exp = Number(row.expires_at);
    if (exp > now) {
      if (revokedCache.size >= MAX_REVOKED_CACHE) pruneRevokedCache(now);
      revokedCache.set(jti, exp);
      return true;
    }
  } catch {
    // Jika DB tidak tersedia saat cek revokasi, tetap pertahankan keamanan gagal-tertutup.
    return true;
  }

  return false;
}

export async function revokeSession(jti: string, expiresAt: number): Promise<void> {
  const now = Date.now();
  pruneRevokedCache(now);
  if (expiresAt <= now) return;

  if (revokedCache.size >= MAX_REVOKED_CACHE) {
    const oldest = revokedCache.keys().next().value;
    if (oldest) revokedCache.delete(oldest);
  }
  revokedCache.set(jti, expiresAt);

  try {
    const db = await getDb();
    await db.batch(
      [
        {
          sql: `INSERT OR REPLACE INTO revoked_sessions (jti, expires_at) VALUES (?, ?)`,
          args: [jti, expiresAt],
        },
        {
          sql: `DELETE FROM revoked_sessions WHERE expires_at <= ?`,
          args: [now],
        },
      ],
      "write",
    );
  } catch {
    // Tetap simpan di memori instance ini bila DB sementara gagal.
  }
}

export function createSessionValue(username: string): { value: string; maxAge: number } {
  const secret = getSessionSecret();
  if (!secret) throw new Error("AUTH_SECRET belum dikonfigurasi dengan benar.");

  const expiresAt = Date.now() + SESSION_MAX_AGE * 1000;
  const payload = Buffer.from(
    JSON.stringify({ u: username, jti: randomUUID(), exp: expiresAt }),
    "utf8",
  ).toString("base64url");

  return { value: `${payload}.${sign(payload, secret)}`, maxAge: SESSION_MAX_AGE };
}

export async function readSessionValue(value: string | undefined): Promise<Session | null> {
  const secret = getSessionSecret();
  if (!secret || !value) return null;

  const parts = value.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  if (!payload || !signature) return null;
  if (!safeEqual(sign(payload, secret), signature)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      u?: unknown;
      jti?: unknown;
      exp?: unknown;
    };
    if (
      typeof data.u !== "string" ||
      typeof data.jti !== "string" ||
      data.jti.length === 0 ||
      typeof data.exp !== "number"
    ) {
      return null;
    }
    if (data.exp <= Date.now()) return null;
    if (await isSessionRevoked(data.jti)) return null;
    return { username: data.u, jti: data.jti, expiresAt: data.exp };
  } catch {
    return null;
  }
}

/* ---------------------------------------------------------------------------
 * Proteksi CSRF (Signed Double-Submit Cookie terikat ke cakupan sesi).
 * ------------------------------------------------------------------------- */

export function generateCsrfNonce(): string {
  return randomBytes(16).toString("base64url");
}

export function isValidCsrfNonce(nonce: string | undefined): nonce is string {
  return typeof nonce === "string" && /^[A-Za-z0-9_-]{16,64}$/.test(nonce);
}

export function createCsrfToken(nonce: string, scope: string): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  return createHmac("sha256", secret).update(`csrf:${nonce}:${scope}`).digest("base64url");
}

export function verifyCsrfToken(
  nonce: string | undefined,
  token: string | undefined,
  scope: string,
): boolean {
  if (!isValidCsrfNonce(nonce) || !token) return false;
  const expected = createCsrfToken(nonce, scope);
  if (!expected) return false;
  return safeEqual(expected, token);
}
