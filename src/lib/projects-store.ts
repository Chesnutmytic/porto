import { randomUUID } from "node:crypto";
import type { Row } from "@libsql/client";
import { projectSeeds } from "@/data/projects";
import { getDb } from "@/lib/db";

export type ProjectStatus = "published" | "draft";

export type ProjectImage = {
  url: string;
  alt: string;
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  category: string;
  stack: string[];
  year: number;
  summary: string;
  body: string;
  image: ProjectImage | null;
  href: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
};

export type ProjectInput = Omit<Project, "id" | "createdAt" | "updatedAt">;

const SEEDED_META_KEY = "projects_seeded";

export function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
    .replace(/-+$/g, "");
  return slug || "project";
}

function rowToProject(row: Row): Project {
  let stack: string[] = [];
  try {
    const parsed: unknown = JSON.parse(String(row.stack_json ?? "[]"));
    if (Array.isArray(parsed)) {
      stack = parsed.filter((item): item is string => typeof item === "string");
    }
  } catch {
    stack = [];
  }

  const imageUrl = typeof row.image_url === "string" && row.image_url ? row.image_url : null;
  const imageAlt = typeof row.image_alt === "string" ? row.image_alt : "";
  const status: ProjectStatus = row.status === "draft" ? "draft" : "published";

  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category),
    stack,
    year: Number(row.year),
    summary: String(row.summary),
    body: String(row.body),
    image: imageUrl ? { url: imageUrl, alt: imageAlt } : null,
    href: String(row.href ?? ""),
    status,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

let seedOncePromise: Promise<void> | null = null;

async function ensureSeeded(): Promise<void> {
  if (!seedOncePromise) {
    seedOncePromise = (async () => {
      const db = await getDb();
      const meta = await db.execute({
        sql: `SELECT value FROM app_meta WHERE key = ?`,
        args: [SEEDED_META_KEY],
      });
      if (meta.rows.length > 0) return;

      const countRes = await db.execute(`SELECT COUNT(*) AS total FROM projects`);
      const total = Number(countRes.rows[0]?.total ?? 0);

      if (total === 0) {
        const now = new Date().toISOString();
        const statements = projectSeeds.map((seed) => ({
          sql: `INSERT OR IGNORE INTO projects (
            id, slug, title, category, stack_json, year, summary, body,
            image_url, image_alt, href, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            randomUUID(),
            seed.slug,
            seed.title,
            seed.category,
            JSON.stringify(seed.stack),
            seed.year,
            seed.summary,
            seed.body,
            seed.image?.url ?? null,
            seed.image?.alt ?? null,
            seed.href,
            seed.status,
            now,
            now,
          ],
        }));
        statements.push({
          sql: `INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, ?)`,
          args: [SEEDED_META_KEY, "1"],
        });
        await db.batch(statements, "write");
      } else {
        await db.execute({
          sql: `INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, ?)`,
          args: [SEEDED_META_KEY, "1"],
        });
      }
    })().catch((error) => {
      seedOncePromise = null;
      throw error;
    });
  }
  return seedOncePromise;
}

async function resolveUniqueSlug(base: string, ignoreId?: string): Promise<string> {
  const db = await getDb();
  const res = await db.execute({
    sql: ignoreId
      ? `SELECT slug FROM projects WHERE id != ?`
      : `SELECT slug FROM projects`,
    args: ignoreId ? [ignoreId] : [],
  });
  const taken = new Set(res.rows.map((row) => String(row.slug)));
  if (!taken.has(base)) return base;
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

export async function listProjects(options?: { includeDrafts?: boolean }): Promise<Project[]> {
  await ensureSeeded();
  const db = await getDb();
  const includeDrafts = options?.includeDrafts ?? false;
  const res = includeDrafts
    ? await db.execute(`SELECT * FROM projects ORDER BY created_at ASC, rowid ASC`)
    : await db.execute({
        sql: `SELECT * FROM projects WHERE status = ? ORDER BY created_at ASC, rowid ASC`,
        args: ["published"],
      });
  return res.rows.map(rowToProject);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  await ensureSeeded();
  const db = await getDb();
  const res = await db.execute({
    sql: `SELECT * FROM projects WHERE slug = ? LIMIT 1`,
    args: [slug],
  });
  return res.rows[0] ? rowToProject(res.rows[0]) : null;
}

export async function getProjectById(id: string): Promise<Project | null> {
  await ensureSeeded();
  const db = await getDb();
  const res = await db.execute({
    sql: `SELECT * FROM projects WHERE id = ? LIMIT 1`,
    args: [id],
  });
  return res.rows[0] ? rowToProject(res.rows[0]) : null;
}

export async function createProject(input: ProjectInput): Promise<Project> {
  await ensureSeeded();
  const db = await getDb();
  const id = randomUUID();
  const slug = await resolveUniqueSlug(input.slug || slugify(input.title));
  const now = new Date().toISOString();

  await db.execute({
    sql: `INSERT INTO projects (
      id, slug, title, category, stack_json, year, summary, body,
      image_url, image_alt, href, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      slug,
      input.title,
      input.category,
      JSON.stringify(input.stack),
      input.year,
      input.summary,
      input.body,
      input.image?.url ?? null,
      input.image?.alt ?? null,
      input.href,
      input.status,
      now,
      now,
    ],
  });

  return {
    ...input,
    id,
    slug,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateProject(id: string, input: ProjectInput): Promise<Project | null> {
  await ensureSeeded();
  const db = await getDb();
  const existing = await getProjectById(id);
  if (!existing) return null;

  const slug = await resolveUniqueSlug(input.slug || slugify(input.title), id);
  const now = new Date().toISOString();

  await db.execute({
    sql: `UPDATE projects SET
      slug = ?, title = ?, category = ?, stack_json = ?, year = ?, summary = ?, body = ?,
      image_url = ?, image_alt = ?, href = ?, status = ?, updated_at = ?
      WHERE id = ?`,
    args: [
      slug,
      input.title,
      input.category,
      JSON.stringify(input.stack),
      input.year,
      input.summary,
      input.body,
      input.image?.url ?? null,
      input.image?.alt ?? null,
      input.href,
      input.status,
      now,
      id,
    ],
  });

  return {
    ...existing,
    ...input,
    slug,
    updatedAt: now,
  };
}

export async function deleteProject(id: string): Promise<Project | null> {
  await ensureSeeded();
  const db = await getDb();
  const existing = await getProjectById(id);
  if (!existing) return null;

  await db.execute({
    sql: `DELETE FROM projects WHERE id = ?`,
    args: [id],
  });
  return existing;
}

/** Adds the display index ("01", "02", ...) that the public list uses. */
export function withDisplayIndex(projects: Project[]): (Project & { index: string })[] {
  return projects.map((project, position) => ({
    ...project,
    index: String(position + 1).padStart(2, "0"),
  }));
}
