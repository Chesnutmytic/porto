import process from "node:process";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import vercel from "@astrojs/vercel";

const toHostname = (raw) => raw.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");

const dynamicHosts = [
  process.env.VERCEL_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ...(process.env.ALLOWED_DOMAINS ? process.env.ALLOWED_DOMAINS.split(",") : []),
]
  .filter((value) => typeof value === "string" && value.trim().length > 0)
  .map(toHostname)
  .filter(Boolean)
  .map((hostname) => ({ hostname }));

export default defineConfig({
  // Halaman portofolio butuh konten proyek yang bisa berubah dari dashboard,
  // jadi rendering dilakukan on-demand di Vercel Serverless Function.
  output: "server",
  adapter: vercel(),
  // TODO: ganti dengan domain produksi — dipakai untuk canonical, og:url, dan og:image.
  site: "https://example.com",
  security: {
    allowedDomains: [{ hostname: "localhost" }, { hostname: "127.0.0.1" }, ...dynamicHosts],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
