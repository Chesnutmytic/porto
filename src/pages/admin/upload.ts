import type { APIRoute } from "astro";
import { saveUploadedImage } from "@/lib/uploads";

export const prerender = false;

const json = (body: Record<string, unknown>, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

/** Dipakai editor tulisan untuk menyisipkan gambar ke isi proyek. */
export const POST: APIRoute = async ({ request, locals }) => {
  if (!locals.session) return json({ ok: false, error: "Sesi berakhir. Masuk lagi." }, 401);

  let file: FormDataEntryValue | null = null;
  try {
    const form = await request.formData();
    file = form.get("file");
  } catch {
    return json({ ok: false, error: "Permintaan tidak valid." }, 400);
  }

  if (!(file instanceof File) || file.size === 0) {
    return json({ ok: false, error: "Tidak ada berkas yang dipilih." }, 400);
  }

  const result = await saveUploadedImage(file);
  if (!result.ok) return json({ ok: false, error: result.error }, 400);

  return json({ ok: true, url: result.url });
};
