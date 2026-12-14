import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { getDb } from "@/lib/db";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const CONTENT_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
  ".gif": "image/gif",
};

export const MEDIA_PREFIX = "/media/";

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

/** Simpan gambar unggahan sebagai WebP maksimal 1600px ke database Turso. */
export async function saveUploadedImage(file: File): Promise<UploadResult> {
  if (!file || file.size === 0) return { ok: false, error: "Tidak ada berkas yang dipilih." };
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "Ukuran gambar maksimal 4 MB." };
  }
  if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
    return { ok: false, error: "Format harus JPG, PNG, WebP, AVIF, atau GIF." };
  }

  let source: Buffer;
  try {
    source = Buffer.from(await file.arrayBuffer());
  } catch {
    return { ok: false, error: "Berkas tidak bisa dibaca. Coba unggah ulang." };
  }

  let processed: Buffer;
  try {
    processed = await sharp(source, { animated: false })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return { ok: false, error: "Gambar tidak bisa diproses. Pastikan berkasnya gambar yang valid." };
  }

  const name = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}.webp`;
  try {
    const db = await getDb();
    await db.execute({
      sql: `INSERT INTO media (name, content_type, data, created_at) VALUES (?, ?, ?, ?)`,
      args: [name, "image/webp", new Uint8Array(processed), new Date().toISOString()],
    });
  } catch {
    return { ok: false, error: "Gambar gagal disimpan ke database. Coba lagi." };
  }

  return { ok: true, url: `${MEDIA_PREFIX}${name}` };
}

export async function getMediaFile(
  name: string,
): Promise<{ data: Uint8Array; contentType: string } | null> {
  const db = await getDb();
  const res = await db.execute({
    sql: `SELECT content_type, data FROM media WHERE name = ? LIMIT 1`,
    args: [name],
  });

  const row = res.rows[0];
  if (row) {
    const raw = row.data;
    const bytes =
      raw instanceof Uint8Array
        ? raw
        : raw instanceof ArrayBuffer
          ? new Uint8Array(raw)
          : null;
    if (bytes) {
      return { data: bytes, contentType: String(row.content_type || "image/webp") };
    }
  }

  // Fallback lokal untuk pengembangan sebelum migrasi berkas data/uploads/ ke Turso.
  const fallbackType = CONTENT_TYPES[path.extname(name).toLowerCase()];
  if (!fallbackType) return null;

  const dataDir = process.env.PORTO_DATA_DIR
    ? path.resolve(process.env.PORTO_DATA_DIR)
    : path.join(process.cwd(), "data");
  try {
    const diskBytes = await fs.readFile(path.join(dataDir, "uploads", name));
    return { data: new Uint8Array(diskBytes), contentType: fallbackType };
  } catch {
    return null;
  }
}

/** True kalau URL menunjuk ke berkas yang dikelola dashboard. */
export function isManagedMedia(url: string): boolean {
  if (!url.startsWith(MEDIA_PREFIX)) return false;
  const name = url.slice(MEDIA_PREFIX.length);
  return name.length > 0 && name === path.basename(name) && !name.includes("..");
}

export async function deleteMediaFile(url: string): Promise<void> {
  if (!isManagedMedia(url)) return;
  const name = url.slice(MEDIA_PREFIX.length);
  const db = await getDb();
  await db.execute({
    sql: `DELETE FROM media WHERE name = ?`,
    args: [name],
  });
}

/**
 * Hapus berkas unggahan yang tidak lagi dipakai proyek mana pun.
 * `urlsInUse` diisi URL gambar dari semua proyek yang tersisa.
 */
export async function deleteMediaIfUnused(url: string, urlsInUse: string[]): Promise<void> {
  if (!isManagedMedia(url)) return;
  if (urlsInUse.includes(url)) return;
  await deleteMediaFile(url);
}
