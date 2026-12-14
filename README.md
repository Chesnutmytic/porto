# Portofolio IT — Swiss Typographic Style

Web portofolio personal bergaya **Swiss (International Typographic Style)** dengan **Astro 5**, **Tailwind CSS v4**, **TypeScript (strict)**, **GSAP 3** (`ScrollTrigger` + `SplitText`), dan **Lenis**. Proyek portofolio tidak lagi di-hardcode: kontennya dikelola lewat dashboard sederhana, dan setiap proyek punya halaman rincian sendiri.

## Fitur Utama

- **6 Section Wajib:** Navbar, Hero, About, Projects, CTA, dan Footer dalam satu halaman (`/`).
- **Halaman Proyek:** Setiap proyek terbit tampil di `/projects/<slug>` dengan tata letak editorial (judul, tabel meta, gambar utama, isi Markdown, navigasi proyek sebelumnya/berikutnya).
- **Dashboard Konten:** Login di `/admin/login`, kelola proyek di `/admin/projects` (tambah, sunting, hapus, unggah gambar, tautan langsung, status terbit/draf). Tanpa animasi, memakai bahasa visual yang sama.
- **Sistem Warna & Tipografi Ketat:** Paper (`#F5F1E8`), Cobalt (`#0057B8`), dan Ink (`#111111`), dengan font self-hosted Fontsource (`Inter Tight`, `Inter`, `JetBrains Mono`).
- **Grid 12 Kolom + Dev Grid Overlay:** Tekan tombol `G` saat menjalankan server dev untuk menampilkan/menyembunyikan garis bantu 12 kolom.
- **Animasi GSAP Terukur:** Mendukung `prefers-reduced-motion` secara penuh, tanpa FOUC, dengan cleanup lifecycle yang bersih.
- **Aksesibilitas & SEO:** Skip link, focus ring kobalt/paper, menu mobile dengan focus trap dan `Esc`, meta Open Graph & Twitter Card, serta `noindex` untuk area dashboard.

## Cara Menjalankan

```bash
# Install dependensi
pnpm install

# Siapkan kredensial & AUTH_SECRET (wajib diisi sebelum login)
copy .env.example .env

# Jalankan server pengembangan
pnpm dev

# Type-check dan build produksi (output .vercel/output)
pnpm build

# Migrasi data lokal (data/projects.json & data/uploads) ke Turso
pnpm db:migrate

# Linting & formatting
pnpm lint
pnpm format
```

> Catatan Windows PowerShell jika eksekusi skrip `.ps1` dibatasi: jalankan melalui `npx.cmd pnpm <perintah>` atau `node_modules\\.bin\\astro.cmd dev`.
>
> `astro dev` menjalankan server lokal. Mode produksi memakai adapter **@astrojs/vercel** (`output: "server"`) dengan database **Turso (`@libsql/client`)**.

## Dashboard Proyek

1. Buka `/admin/login`.
2. Masuk dengan kredensial yang diatur di `.env`:
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `AUTH_SECRET` (wajib minimal 32 karakter acak untuk menandatangani sesi & token CSRF)
   - `TRUST_PROXY=true` (opsional, jika di belakang reverse proxy HTTPS tepercaya)
3. Menu **Kelola proyek** berisi:
   - **Proyek baru** — judul, slug otomatis, kategori, tahun, teknologi, ringkasan, isi Markdown, gambar (unggah atau URL), teks alternatif, tautan langsung, dan status terbit/draf.
   - **Sunting** — mengubah proyek yang sudah ada.
   - **Lihat** — membuka halaman publik proyek.
   - **Hapus** — menghapus proyek beserta berkas gambarnya bila tidak dipakai proyek lain.

Isi proyek memakai Markdown sederhana: `## subjudul`, `- daftar`, `1. daftar bernomor`, `> kutipan`, `---`, blok kode, `**tebal**`, `*miring*`, `` `kode` ``, dan `[tautan](https://...)`. Semua teks di-escape sebelum dirender.

Sesi login berlaku 12 jam (`HttpOnly`, `SameSite=Lax`, `Secure` saat HTTPS), dilindungi token CSRF dan validasi origin, serta dicabut di server saat keluar (`data/revoked-sessions.json`). Percobaan login dibatasi per-IP (8 kali / 15 menit) dan global (25 kali / 15 menit). Cookie ditandatangani dengan `AUTH_SECRET`.

### Penyimpanan data (Turso)

- Proyek, gambar unggahan (`/media/<berkas>`), dan revokasi sesi logout disimpan di database **Turso (`@libsql/client`)** pada tabel `projects`, `media`, dan `revoked_sessions`.
- Saat pengembangan lokal tanpa `TURSO_DATABASE_URL`, database otomatis memakai file SQLite lokal `data/local.db`.
- Bila sebelumnya sudah memiliki proyek di `data/projects.json` dan gambar di `data/uploads/`, jalankan `pnpm db:migrate` setelah mengisi `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` di `.env`.

## Cara Mengganti Konten

1. **Identitas & Teks Halaman (`src/data/site.ts`):**
   Nama, peran, kota, email, tautan sosial, teks Hero/About/CTA/Footer, dan label navigasi.
2. **Daftar Proyek:**
   Gunakan dashboard. `src/data/projects.ts` hanya berisi data awal (seed) yang dipakai saat `data/projects.json` belum ada.
3. **Foto Tentang Saya (`src/assets/Dhafin.jpg`):**
   Ganti dengan foto asli (rasio 1:1). Gambar proyek dikelola dari dashboard.
4. **Berkas Statis (`public/`):**
   - Ganti `public/cv.pdf` dengan berkas CV asli.
   - Perbarui `public/og-image.png` (1200×630) dan `public/favicon.svg` sesuai inisial.
5. **Domain Produksi (`astro.config.mjs`):**
   Ubah nilai `site` dari `https://example.com` ke URL domain produksi untuk canonical URL dan Open Graph.

## Sebelum Deploy ke Vercel

- Buat database Turso dan salin `TURSO_DATABASE_URL` serta `TURSO_AUTH_TOKEN` ke Environment Variables Vercel.
- Jika punya data lokal (`data/projects.json` / `data/uploads/`), jalankan `pnpm db:migrate` terlebih dahulu agar ikut masuk ke Turso.
- Atur `ADMIN_USERNAME`, `ADMIN_PASSWORD` kuat, `AUTH_SECRET` acak (min. 32 karakter), dan `TRUST_PROXY=true` di Environment Variables Vercel.
- Jika memakai custom domain di Vercel, tambahkan hostname tersebut ke `ALLOWED_DOMAINS` (atau `security.allowedDomains` di `astro.config.mjs`).
- Pastikan HTTPS aktif agar cookie sesi memakai flag `Secure`.

## Struktur Halaman

| Rute                   | Keterangan                                       |
| ---------------------- | ------------------------------------------------ |
| `/`                    | Portofolio satu halaman                          |
| `/projects/<slug>`     | Halaman rincian proyek (404 bila draf/tidak ada) |
| `/admin/login`         | Login dashboard                                  |
| `/admin/projects`      | Daftar & aksi proyek                             |
| `/admin/projects/new`  | Form proyek baru                                 |
| `/admin/projects/<id>` | Form sunting proyek                              |
| `/media/<berkas>`      | Gambar unggahan                                  |
| `/admin/logout`        | POST untuk keluar                                |

## Lisensi

Kode boleh dipakai dan dimodifikasi untuk keperluan portofolio pribadi.
