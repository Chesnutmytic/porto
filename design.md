# design.md — Sistem Desain Portofolio IT (Swiss Style)

Referensi visual: **International Typographic Style** — grid matematis, tipografi sans-serif tegas, asimetri seimbang, whitespace aktif, warna terbatas, tanpa dekorasi.

> Prinsip utama: **setiap elemen harus punya alasan dan posisi di grid.**

---

## 1. Prinsip Desain

1. **Grid dulu, konten kemudian.** Semua elemen menempel ke kolom grid.
2. **Tipografi = visual utama.** Ukuran besar, kontras skala ekstrem (judul sangat besar vs label sangat kecil).
3. **Warna tetap terbatas.** Krem `#F5F1E8` dan biru kobalt `#0057B8` tetap dominan, dengan hitam-ink untuk teks. Merah `#EB2F33` hanya aksen tersier untuk garis/underline pendek dan harus jauh lebih jarang daripada kobalt.
4. **Rata kiri, rag kanan.** Tidak ada teks justify; center hanya untuk momen tertentu (CTA).
5. **Garis tipis sebagai struktur.** Hairline 1px sebagai pembagi, bukan kotak/kartu bershadow.
6. **Objektif, bukan dekoratif.** Tidak ada ilustrasi ornamental, gradient, shadow, atau sudut membulat.
7. **Gerak = penjelas hierarki.** Animasi mengungkap struktur (garis menggambar, teks terbuka), bukan hiasan.

---

## 2. Warna

### Token

| Token | Hex | Penggunaan |
|---|---|---|
| `--paper` | `#F5F1E8` | Background utama halaman |
| `--cobalt` | `#0057B8` | Aksen utama, link, blok CTA, hover, indikator |
| `--signal` | `#EB2F33` | Aksen tersier, hanya garis/underline pendek pada titik penting |
| `--ink` | `#111111` | Teks utama, garis tegas |
| `--ink-60` | `rgba(17,17,17,0.60)` | Teks sekunder, caption |
| `--line` | `rgba(17,17,17,0.18)` | Hairline pembagi |
| `--paper-on-cobalt` | `#F5F1E8` | Teks di atas blok kobalt |

### Kombinasi kontras yang diizinkan
| Teks | Latar | Rasio (perkiraan) | Status |
|---|---|---|---|
| `ink` #111 | `paper` #F5F1E8 | ≈ 16:1 | AAA |
| `cobalt` #0057B8 | `paper` | ≈ 6:1 | AA (teks normal) |
| `paper` #F5F1E8 | `cobalt` | ≈ 6:1 | AA (teks normal) |
| `ink-60` | `paper` | ≈ 5:1 | AA |

### Aturan proporsi
- **~70%** paper, **~20%** ink (teks/garis), **~10%** cobalt. Kobalt adalah *tanda seru*, jangan dipakai berlebihan.
- Merah `signal` hanya dipakai untuk garis/underline dekoratif yang pendek; jangan gunakan sebagai latar, warna teks utama, atau pengganti kobalt. Jumlah dan luas merah harus jauh lebih kecil daripada aksen kobalt.
- Satu section boleh punya **satu** blok kobalt penuh (contoh: CTA).
- Tidak ada warna tambahan selain token di atas, termasuk abu-abu solid; gunakan opasitas ink.

### CSS (`src/styles/global.css`)

```css
@import "tailwindcss";

@theme {
  --color-paper: #F5F1E8;
  --color-cobalt: #0057B8;
  --color-signal: #EB2F33;
  --color-ink: #111111;

  --font-display: "Inter Tight Variable", "Helvetica Neue", Arial, sans-serif;
  --font-sans: "Inter Variable", "Helvetica Neue", Arial, sans-serif;
  --font-mono: "JetBrains Mono Variable", ui-monospace, monospace;

  --breakpoint-sm: 40rem;   /* 640 */
  --breakpoint-md: 48rem;   /* 768 */
  --breakpoint-lg: 64rem;   /* 1024 */
  --breakpoint-xl: 80rem;   /* 1280 */
  --breakpoint-2xl: 96rem;  /* 1536 */
}

:root {
  --line: rgb(17 17 17 / 0.18);
  --ink-60: rgb(17 17 17 / 0.6);
  --gutter: clamp(1rem, 2vw, 1.5rem);
  --margin: clamp(1.25rem, 4vw, 4rem);
}

html { background: var(--color-paper); color: var(--color-ink); }
body { font-family: var(--font-sans); -webkit-font-smoothing: antialiased; }
::selection { background: var(--color-cobalt); color: var(--color-paper); }
:focus-visible { outline: 2px solid var(--color-cobalt); outline-offset: 3px; }
```

---

## 3. Tipografi

**Font:**
- **Display / heading:** Inter Tight (variable) — mendekati karakter Helvetica/Neue Haas, padat dan tegas.
- **Body:** Inter (variable).
- **Label / meta / indeks:** JetBrains Mono — untuk nomor, tahun, tag; memberi nuansa teknis IT.

### Skala (fluid dengan `clamp`)

| Peran | Font | Ukuran | Weight | Line-height | Tracking |
|---|---|---|---|---|---|
| Display XL (hero) | Inter Tight | `clamp(3.5rem, 12vw, 12rem)` | 600 | 0.88 | -0.045em |
| H1 section | Inter Tight | `clamp(2.5rem, 6vw, 6rem)` | 600 | 0.95 | -0.03em |
| H2 | Inter Tight | `clamp(1.75rem, 3vw, 3rem)` | 500 | 1.05 | -0.02em |
| Lead | Inter | `clamp(1.125rem, 1.6vw, 1.5rem)` | 400 | 1.4 | -0.01em |
| Body | Inter | `1rem` | 400 | 1.6 | 0 |
| Label | JetBrains Mono | `0.75rem` | 500 | 1.3 | 0.08em, UPPERCASE |

Aturan:
- Maksimal **2 weight** per halaman (400 & 600; 500 hanya untuk H2/label).
- Lebar baris body maksimal **62ch**.
- Heading besar boleh **uppercase tidak**, gunakan sentence/lowercase untuk tampilan modern-Swiss. Label saja yang uppercase.
- Angka tabular: `font-variant-numeric: tabular-nums` untuk indeks & tahun.

---

## 4. Grid & Spasi

### Grid
| Breakpoint | Kolom | Gutter | Margin luar |
|---|---|---|---|
| < 640 | 4 | 16px | 20px |
| 640–1023 | 8 | 20px | 32px |
| ≥ 1024 | **12** | 24px | 64px |
| ≥ 1536 | 12 (max-width 1600px, center) | 24px | auto |

- Semua section memakai container yang sama: `mx-auto max-w-[1600px] px-[var(--margin)]` dan `grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-x-[var(--gutter)]`.
- **GridOverlay** (dev only): garis kolom `rgba(0,87,184,0.08)`, toggle tombol `G`.

### Spasi (skala 8pt)
`4, 8, 16, 24, 32, 48, 64, 96, 128, 192`. Jarak vertikal antar section: `clamp(96px, 14vw, 192px)`.

### Garis (rules)
- Hairline: `1px solid var(--line)`.
- Garis tegas: `1px solid var(--color-ink)` (di bawah navbar, header section).
- Garis kobalt `2px` hanya untuk indikator aktif dan aksen kecil.

### Bentuk
- Radius **0** di mana-mana. Pengecualian: dot status 8px bulat.
- Tidak ada shadow. Kedalaman dibuat lewat garis dan kontras warna.

---

## 5. Komponen Dasar

### Label section
Format: `(01) — About` dalam JetBrains Mono uppercase 12px, ink-60. Nomor dalam kurung.

### Tombol
| Varian | Normal | Hover |
|---|---|---|
| Primary | bg `ink`, teks `paper`, padding 16×28, tinggi 52 | bg `cobalt`, panah → bergeser 6px |
| Secondary | border 1px ink, bg transparan | bg `ink`, teks `paper` |
| Di atas kobalt | bg `paper`, teks `ink` | bg `ink`, teks `paper` |

- Label sentence case, 15px, weight 500, diakhiri ikon panah `→` (Lucide `arrow-up-right`).
- Area klik minimum 44×44px.

### Link teks
Warna `cobalt`, underline 1px offset 4px; hover: underline menebal ke 2px (animasi `text-decoration-thickness`) atau garis menggambar dari kiri.

### Tag
Kotak tanpa isi, border 1px `line`, JetBrains Mono 12px uppercase, padding 4×10.

---

## 6. Spesifikasi Per Section

### 6.1 Navbar
- **Posisi:** fixed top, tinggi 72px (mobile 64px), bg `paper` dengan opasitas 92% + `backdrop-filter` **tidak dipakai** (anti-glass). Gunakan bg solid `paper`; garis bawah hairline.
- **Layout (12 kolom):**
  - Kol 1–3: wordmark `{{NAMA}}` (Inter Tight 600, 18px) + dot kobalt kecil.
  - Kol 5–9: link `About`, `Projects`, `Contact` (15px). Masing-masing diberi indeks mono kecil di atasnya `01 02 03`.
  - Kol 10–12 (rata kanan): status `● Available for work` (mono 12px, dot kobalt berkedip lambat) + tombol `Download CV`.
- **Mobile:** wordmark + tombol `Menu` (teks, bukan ikon hamburger). Menu penuh layar bg kobalt, link besar (H1 size) berbaris, teks `paper`.
- **Animasi:**
  - Load: `y: -100% → 0`, 0.8s `expo.out`, delay 0.2s.
  - Scroll turun > 120px: sembunyi (`yPercent: -100`); scroll naik: muncul.
  - Link aktif: garis kobalt 2px di bawah teks, `scaleX 0→1` (origin kiri). Diatur ScrollTrigger per section.
  - Menu mobile: panel `clipPath: inset(0 0 100% 0) → inset(0)`, link stagger 0.06s.

### 6.2 Hero
- **Tinggi:** `100svh`, min 640px.
- **Layout:**
  - Baris atas (kol 1–12): label kiri `Portfolio — 2026` / tengah `Based in {{KOTA}}, ID` / kanan `Scroll ↓` (mono 12px).
  - Tengah-bawah: judul **Display XL** menempel ke kiri bawah, 3 baris, mis.
    `Software` / `engineer &` / `web developer.` — kata kunci (1 kata) berwarna **cobalt**.
  - Baris bawah: kol 1–4 paragraf lead (maks. 2–3 kalimat), kol 9–12 daftar fokus bergaya tabel (Role / Stack / Lokasi) dengan hairline antar baris.
  - Elemen grafis opsional: satu bentuk geometris sederhana (lingkaran atau persegi kobalt solid, ukuran 1–2 kolom) sebagai aksen Swiss. Jangan lebih dari satu.
- **Animasi (timeline, total ≤ 2.2s):**
  1. Garis hairline atas menggambar `scaleX 0→1` (0.8s, `expo.inOut`).
  2. Judul: `SplitText` tipe `lines` dengan mask (`overflow: hidden`), `yPercent: 110 → 0`, stagger 0.12s, `expo.out`, 1.1s.
  3. Label mono fade + `y: 12 → 0`, stagger 0.08s (overlap -0.6s).
  4. Paragraf lead dan tabel: reveal per baris, overlap.
  5. Bentuk geometris: `scale 0.8→1` + `autoAlpha`.
  - Scroll: judul sedikit bergerak `yPercent: 0 → -12` dengan `scrub: 0.6` (satu-satunya scrub di hero).
  - Transisi ke About: pin Hero tanpa spacer tambahan hingga bagian atas About mencapai viewport; About menimpa Hero, lalu sisa scroll About → Project berjalan normal. Nonaktif saat `prefers-reduced-motion: reduce`.

### 6.3 About
- **Layout:** header section dengan garis tegas di atas; label `(01) — About`.
  - Kol 1–4: H1 `Tentang saya` atau pernyataan singkat (mis. "Saya membangun sistem yang rapi dan berguna.").
  - Kol 6–12: paragraf lead besar (2–3 paragraf) — baris pertama diberi indent kolom (gaya editorial).
  - Di bawahnya: **tabel stat** 4 kolom (mis. `3+ tahun`, `12 proyek`, `5 stack`, `1 thesis`), angka Display, label mono.
  - Di bawahnya lagi: **daftar skill** dua kolom bergaya tabel hairline (Kategori ↔ Teknologi), mis. `Frontend — Astro, React, Tailwind`, `Backend — Laravel, Node.js`, `Tools — Git, Figma, Docker`.
  - Foto (opsional): rasio 4:5, hitam-putih (`grayscale`) dengan overlay duotone kobalt-paper bila ingin, 4 kolom lebar. Tanpa border radius.
- **Animasi:**
  - Paragraf: `SplitText` lines, reveal opasitas 0.2→1 per baris berurutan saat scroll (`scrub: true`, `start: "top 80%"`, `end: "bottom 60%"`) — satu-satunya efek scrub besar.
  - Angka stat: counter `0 → target` (`snap: 1`, 1.4s) saat masuk viewport, `once: true`.
  - Hairline tabel skill menggambar `scaleX` secara berurutan.
  - Foto: `clipPath: inset(100% 0 0 0) → inset(0)` 1.1s `expo.out`, gambar di dalam `scale 1.15→1`.

### 6.4 Project
- **Pola:** **daftar tabel besar** (bukan kartu grid) — ciri khas Swiss, mudah dipindai.
- **Header:** label `(02) — Selected work`, H1 `Proyek pilihan`, hitungan `(06)` di kanan.
- **Baris project** (tinggi 120–160px desktop), kolom:
  | Kol | Isi |
  |---|---|
  | 1 | Indeks `01` (mono) |
  | 2–7 | Judul project (H2 / Display kecil) |
  | 8–10 | Kategori & stack (tag mono) |
  | 11 | Tahun (mono, tabular) |
  | 12 | Ikon panah ↗ |
  Setiap baris dibatasi hairline; baris terakhir juga bergaris bawah.
- **Hover (desktop):**
  - Baris di-invert: bg `cobalt`, teks `paper` (transisi 0.35s, `clip` dari kiri via pseudo-element `scaleX`).
  - Judul bergeser `x: 16px`.
  - **Preview gambar** mengikuti kursor (`gsap.quickTo` untuk x/y, 0.5s `power3`), ukuran 320×220, tanpa radius, muncul `scale 0.9→1`, `autoAlpha`. Nonaktif di touch & reduced-motion.
  - Baris lain turun opasitas ke 0.4.
- **Mobile:** tiap project menjadi blok vertikal: gambar (rasio 4:3) → indeks + judul → tag → tahun; dipisah hairline. Tanpa hover.
- **Klik:** menuju halaman/URL project (repo atau live demo); tambahkan `aria-label` jelas.
- **Animasi masuk:** baris reveal `y: 40 → 0`, `autoAlpha`, stagger 0.08s, hairline menggambar lebih dulu; `once: true`.
- Di bawah daftar: tombol sekunder `Lihat semua di GitHub →`.

**Skema data project (`src/data/projects.ts`):**
```ts
export type Project = {
  index: string;        // "01"
  title: string;
  category: string;     // "Web App", "Knowledge Management", ...
  stack: string[];      // ["Astro", "Laravel", "MySQL"]
  year: number;
  summary: string;
  image: ImageMetadata; // dari src/assets/projects
  href: string;         // live / repo
};
```

### 6.5 CTA
- **Blok penuh bg `cobalt`**, teks `paper`, tinggi min 80svh, padding vertikal besar. Ini adalah **satu-satunya** blok kobalt penuh di halaman.
- **Layout:**
  - Label atas `(03) — Contact` (paper, opasitas 70%).
  - Teks Display XL rata kiri: `Mari bangun sesuatu yang berguna.` (maks. 3 baris).
  - Bawah: kol 1–5 paragraf singkat; kol 8–12 email besar (H2) sebagai link `{{EMAIL}}` dengan garis bawah, + tombol varian "Di atas kobalt" `Kirim pesan →`; di bawahnya link sosial (GitHub, LinkedIn, Instagram) dalam daftar bergaris.
  - Aksen: satu bentuk geometris paper (lingkaran / kuarter lingkaran) di sudut sebagai pengulangan motif hero.
- **Animasi:**
  - Blok membuka: `clipPath: inset(100% 0 0 0) → inset(0)` 1.2s `expo.inOut` saat masuk viewport.
  - Teks Display: SplitText `lines` mask reveal, stagger 0.1s.
  - Tombol & email: **magnetic effect** desktop (`gsap.quickTo`, radius 80px, kekuatan 0.3); kembali ke 0 dengan `elastic` **dilarang** → gunakan `power3.out`.
  - Hover email: garis bawah menggambar kiri → kanan.

### 6.6 Footer
- bg `paper`, garis tegas ink di atas. Tinggi tidak lebih dari ±360px desktop.
- **Layout 12 kolom:**
  - Kol 1–4: wordmark + 1 kalimat deskripsi.
  - Kol 5–7: navigasi (`About`, `Projects`, `Contact`).
  - Kol 8–10: sosial (GitHub, LinkedIn, Email) dengan ikon panah ↗.
  - Kol 11–12: tombol `Back to top ↑`.
  - Baris paling bawah (hairline di atasnya): `© 2026 {{NAMA}}` kiri · `Dibangun dengan Astro & GSAP` tengah · `Local time: HH:MM WIB` kanan (mono 12px, update tiap menit dengan JS).
  - Opsional: wordmark raksasa `{{NAMA}}` (Display XL, warna cobalt, terpotong ke bawah) sebagai penutup visual.
- **Animasi:** kolom reveal `y: 24 → 0` stagger 0.08s; `Back to top` memakai `lenis.scrollTo(0, { duration: 1.4 })`; wordmark raksasa `yPercent: 30 → 0` dengan scrub ringan (opsional).

---

## 7. Sistem Animasi (ringkasan)

| Token | Nilai |
|---|---|
| `--ease-out` | `power3.out` (default), `expo.out` (teks besar) |
| `--ease-in-out` | `expo.inOut` (clip, garis) |
| Durasi mikro | 0.2–0.4s (hover, tombol) |
| Durasi reveal | 0.7–1.2s |
| Stagger | 0.06–0.12s |
| Jarak masuk (y) | 24–48px (teks mask: `yPercent: 110`) |
| Trigger default | `start: "top 80%"`, `once: true` |
| Scrub dipakai di | Hero (judul), About (paragraf) — selain itu tidak |

Pola utama:
1. **Line draw:** `scaleX: 0 → 1`, `transformOrigin: "left center"`.
2. **Mask reveal teks:** SplitText `lines` dibungkus `overflow: hidden`, `yPercent: 110 → 0`.
3. **Clip reveal blok/gambar:** `clipPath: inset(100% 0 0 0) → inset(0)`.
4. **Invert hover:** warna balik paper ↔ cobalt/ink.

Reduced motion: semua elemen tampil langsung pada kondisi akhir; hover tetap berupa perubahan warna instan (tanpa gerak).

---

## 8. Responsif

| Area | Mobile (<768) | Tablet (768–1023) | Desktop (≥1024) |
|---|---|---|---|
| Navbar | Wordmark + `Menu` | Link ringkas | Link + status + CV |
| Hero | Judul 3 baris, tabel info di bawah (1 kolom) | 8 kolom | 12 kolom penuh |
| About | 1 kolom, stat 2×2 | 2 kolom | 12 kolom asimetris |
| Project | Blok vertikal | Tabel 8 kolom (tanpa preview) | Tabel 12 kolom + preview kursor |
| CTA | Teks 3 baris, email besar | sama | layout 12 kolom |
| Footer | Kolom bertumpuk | 2 kolom | 12 kolom |

Uji di lebar: 375, 414, 768, 1024, 1280, 1440, 1920. Tidak boleh ada scroll horizontal.

---

## 9. Aset & Konten

- **Gambar project:** screenshot bersih, rasio 4:3 atau 16:10, dikompres (AVIF/WebP). Pertimbangkan perlakuan seragam: grayscale + duotone kobalt agar konsisten dengan palet; gambar penuh warna muncul saat hover.
- **Ikon:** Lucide, stroke 1.5px, ukuran 16–24px, warna mengikuti teks.
- **Favicon:** persegi kobalt dengan inisial paper (SVG).
- **OG image:** 1200×630, bg paper, wordmark + role dalam Display, satu blok kobalt.
- **Nada tulisan:** ringkas, faktual, tanpa kata hiperbolis. Kalimat pendek.

Placeholder yang harus diganti pemilik: `{{NAMA}}`, `{{ROLE}}`, `{{KOTA}}`, `{{EMAIL}}`, tautan sosial, daftar project, teks About, `cv.pdf`.

---

## 10. Checklist Review Desain

- [ ] Hanya `paper`, `cobalt`, `ink` (+ opasitasnya) yang muncul
- [ ] Semua elemen sejajar dengan grid 12 kolom
- [ ] Radius 0, tanpa shadow/gradient/blur
- [ ] Maksimal dua weight font, skala tipografi sesuai tabel
- [ ] Kobalt ≈ 10% area; hanya satu blok kobalt penuh (CTA)
- [ ] Hairline konsisten sebagai pembagi
- [ ] Animasi hanya transform/opacity/clip-path, ≤ 1.2s per reveal
- [ ] Reduced-motion, fokus keyboard, dan kontras lolos
- [ ] Tampilan mobile sama kuatnya dengan desktop
