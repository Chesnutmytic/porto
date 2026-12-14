import type { APIRoute } from "astro";
import path from "node:path";
import { getMediaFile } from "@/lib/uploads";

export const GET: APIRoute = async ({ params }) => {
  const requested = params.file ?? "";
  const name = path.basename(requested);

  if (!name || name !== requested || name.startsWith(".")) {
    return new Response("Not found", { status: 404 });
  }

  const media = await getMediaFile(name);
  if (!media) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(media.data), {
    headers: {
      "Content-Type": media.contentType,
      "Content-Length": String(media.data.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
};
