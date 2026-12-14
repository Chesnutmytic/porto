import { mkdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createClient, type Client } from "@libsql/client";

function readEnv(name: string): string | undefined {
  const fromProcess = typeof process !== "undefined" ? process.env[name] : undefined;
  const fromMeta = (import.meta.env as Record<string, string | undefined>)[name];
  const value = fromProcess || fromMeta;
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

let cachedClient: Client | null = null;
let cachedKey = "";
let schemaReady: Promise<void> | null = null;

function resolveConnection(): { url: string; authToken?: string } {
  const configuredUrl = readEnv("TURSO_DATABASE_URL");
  const authToken = readEnv("TURSO_AUTH_TOKEN");

  if (configuredUrl) {
    return { url: configuredUrl, authToken };
  }

  if (readEnv("VERCEL")) {
    throw new Error(
      "TURSO_DATABASE_URL belum diatur. Tambahkan TURSO_DATABASE_URL dan TURSO_AUTH_TOKEN di Vercel Environment Variables.",
    );
  }

  const dataDir = readEnv("PORTO_DATA_DIR")
    ? path.resolve(readEnv("PORTO_DATA_DIR") as string)
    : path.join(process.cwd(), "data");
  mkdirSync(dataDir, { recursive: true });
  return { url: pathToFileURL(path.join(dataDir, "local.db")).href };
}

export function getRawDb(): Client {
  const { url, authToken } = resolveConnection();
  const key = `${url}|${authToken ?? ""}`;
  if (!cachedClient || cachedKey !== key) {
    cachedClient = createClient({ url, authToken });
    cachedKey = key;
    schemaReady = null;
  }
  return cachedClient;
}

export async function ensureSchema(db: Client): Promise<void> {
  if (!schemaReady) {
    schemaReady = db
      .batch(
        [
          `CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            slug TEXT NOT NULL UNIQUE,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            stack_json TEXT NOT NULL,
            year INTEGER NOT NULL,
            summary TEXT NOT NULL,
            body TEXT NOT NULL,
            image_url TEXT,
            image_alt TEXT,
            href TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL DEFAULT 'published',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          )`,
          `CREATE INDEX IF NOT EXISTS idx_projects_status_created ON projects (status, created_at)`,
          `CREATE TABLE IF NOT EXISTS media (
            name TEXT PRIMARY KEY,
            content_type TEXT NOT NULL,
            data BLOB NOT NULL,
            created_at TEXT NOT NULL
          )`,
          `CREATE TABLE IF NOT EXISTS revoked_sessions (
            jti TEXT PRIMARY KEY,
            expires_at INTEGER NOT NULL
          )`,
          `CREATE INDEX IF NOT EXISTS idx_revoked_expires ON revoked_sessions (expires_at)`,
          `CREATE TABLE IF NOT EXISTS app_meta (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
          )`,
        ],
        "write",
      )
      .then(() => undefined)
      .catch((error) => {
        schemaReady = null;
        throw error;
      });
  }
  return schemaReady;
}

export async function getDb(): Promise<Client> {
  const db = getRawDb();
  await ensureSchema(db);
  return db;
}
