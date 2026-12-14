import console from "node:console";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { createClient } from "@libsql/client";

const CONTENT_TYPES = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
  ".gif": "image/gif",
};

function loadDotEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!existsSync(envPath)) return;
  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && !process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadDotEnv();

const url = process.env.TURSO_DATABASE_URL?.trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

if (!url) {
  console.error("TURSO_DATABASE_URL belum diatur di .env atau environment.");
  process.exit(1);
}

const db = createClient({ url, authToken });

await db.batch(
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
);

const dataDir = process.env.PORTO_DATA_DIR
  ? path.resolve(process.env.PORTO_DATA_DIR)
  : path.join(process.cwd(), "data");

let migratedProjects = 0;
const projectsPath = path.join(dataDir, "projects.json");
if (existsSync(projectsPath)) {
  const parsed = JSON.parse(readFileSync(projectsPath, "utf8"));
  if (Array.isArray(parsed) && parsed.length > 0) {
    const statements = parsed.map((item) => ({
      sql: `INSERT OR REPLACE INTO projects (
        id, slug, title, category, stack_json, year, summary, body,
        image_url, image_alt, href, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        String(item.id),
        String(item.slug),
        String(item.title),
        String(item.category),
        JSON.stringify(Array.isArray(item.stack) ? item.stack : []),
        Number(item.year),
        String(item.summary),
        String(item.body),
        item.image?.url ?? null,
        item.image?.alt ?? null,
        String(item.href ?? ""),
        item.status === "draft" ? "draft" : "published",
        String(item.createdAt ?? new Date().toISOString()),
        String(item.updatedAt ?? new Date().toISOString()),
      ],
    }));
    statements.push({
      sql: `INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)`,
      args: ["projects_seeded", "1"],
    });
    await db.batch(statements, "write");
    migratedProjects = parsed.length;
  }
}

let migratedMedia = 0;
const uploadsDir = path.join(dataDir, "uploads");
if (existsSync(uploadsDir)) {
  const files = readdirSync(uploadsDir);
  for (const name of files) {
    const ext = path.extname(name).toLowerCase();
    const contentType = CONTENT_TYPES[ext];
    if (!contentType) continue;
    const bytes = readFileSync(path.join(uploadsDir, name));
    await db.execute({
      sql: `INSERT OR REPLACE INTO media (name, content_type, data, created_at) VALUES (?, ?, ?, ?)`,
      args: [name, contentType, new Uint8Array(bytes), new Date().toISOString()],
    });
    migratedMedia += 1;
  }
}

console.log(
  `Migrasi ke Turso selesai: ${migratedProjects} proyek, ${migratedMedia} berkas media.`,
);
