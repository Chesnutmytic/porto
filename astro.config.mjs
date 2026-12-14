import process from "node:process";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import vercel from "@astrojs/vercel";

const toHostname = (raw) =>
  raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "");

const dynamicHosts = [
  process.env.VERCEL_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ...(process.env.ALLOWED_DOMAINS ? process.env.ALLOWED_DOMAINS.split(",") : []),
]
  .filter((value) => typeof value === "string" && value.trim().length > 0)
  .map(toHostname)
  .filter(Boolean)
  .map((hostname) => ({ hostname }));

const rawSiteUrl =
  process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const site = rawSiteUrl
  ? /^https?:\/\//i.test(rawSiteUrl)
    ? rawSiteUrl
    : `https://${rawSiteUrl}`
  : "https://example.com";

export default defineConfig({
  // Halaman portofolio butuh konten proyek yang bisa berubah dari dashboard,
  // jadi rendering dilakukan on-demand di Vercel Serverless Function.
  output: "server",
  adapter: vercel(),
  // Otomatis memakai domain Vercel saat build, atau isi SITE_URL / fallback ke domain produksi.
  site,
  security: {
    allowedDomains: [{ hostname: "localhost" }, { hostname: "127.0.0.1" }, ...dynamicHosts],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
