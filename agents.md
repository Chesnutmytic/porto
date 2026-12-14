# agent.md — Portofolio IT (Swiss Style)

Dokumen ini adalah instruksi utama untuk AI coding agent (Claude Code, Cursor, Copilot, dll.) yang membangun web portofolio ini. **Baca `design.md` sebelum menulis UI apa pun.** Jika ada konflik, `design.md` menang untuk urusan visual, `agent.md` menang untuk urusan teknis.

---

## 1. Tujuan Proyek

Web portofolio personal untuk profesional/mahasiswa IT dengan gaya **Swiss (International Typographic Style)**: grid ketat, tipografi sebagai elemen utama, whitespace lega, hanya dua warna identitas, animasi presisi dan terukur (bukan dekoratif).

**Section wajib (urutan tetap):**
1. Navbar
2. Hero
3. About
4. Project
5. CTA
6. Footer

Single page, satu route (`/`), navigasi lewat anchor (`#about`, `#projects`, `#contact`).

---

## 2. Tech Stack (sudah diputuskan, jangan diganti tanpa alasan kuat)

| Kebutuhan | Pilihan | Alasan |
|---|---|---|
| Framework | **Astro 5** (static output) | Portofolio = konten statis. Astro menghasilkan HTML cepat, JS minimal, skor Lighthouse tinggi, dan GSAP tetap bebas dipakai lewat script client. |
| Bahasa | **TypeScript** (strict) | Aman untuk data project & konfigurasi animasi. |
| Styling | **Tailwind CSS v4** + CSS variables (design tokens) | Token warna/spacing terpusat di `@theme`, cepat dan konsisten. |
| Animasi (core) | **GSAP 3** + `ScrollTrigger` + `SplitText` + `ScrollSmoother` *(opsional)* | Sesuai permintaan. Semua plugin GSAP kini gratis. |
| Smooth scroll | **Lenis** (disinkronkan ke ticker GSAP) | Ringan, stabil dengan ScrollTrigger. Pakai Lenis **atau** ScrollSmoother, jangan keduanya. Default: Lenis. |
| Font | **Fontsource** (self-host): Inter Tight, Inter, JetBrains Mono | Tanpa request ke Google Fonts, performa dan privasi lebih baik. |
| Ikon | **Lucide** (`lucide-static` / inline SVG) | Garis tipis konsisten dengan gaya Swiss. |
| Linter/format | ESLint + Prettier (+ `prettier-plugin-astro`, `prettier-plugin-tailwindcss`) | |
| Package manager | **pnpm** | |
| Deploy | **Vercel** atau **Netlify** (static) | Gratis, otomatis dari Git. |

> Catatan: JANGAN menambah React/Vue kecuali ada komponen yang benar-benar butuh state kompleks. Kalau perlu, gunakan Astro islands (`client:visible`) secara terbatas.

---

## 3. Setup Awal

```bash
pnpm create astro@latest portfolio -- --template minimal --typescript strict --install --git
cd portfolio

pnpm add gsap lenis
pnpm add @fontsource-variable/inter-tight @fontsource-variable/inter @fontsource-variable/jetbrains-mono
pnpm add -D tailwindcss @tailwindcss/vite prettier prettier-plugin-astro prettier-plugin-tailwindcss eslint
```

`astro.config.mjs`:

```js
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  output: "static",
  vite: { plugins: [tailwindcss()] },
});
```

### Perintah harian

```bash
pnpm dev        # dev server
pnpm build      # build produksi
pnpm preview    # preview hasil build
pnpm lint       # eslint
pnpm format     # prettier
```

---

## 4. Struktur Folder

```
portfolio/
├─ public/
│  ├─ favicon.svg
│  ├─ og-image.png
│  └─ cv.pdf
├─ src/
│  ├─ assets/
│  │  └─ projects/            # gambar project (diproses <Image />)
│  ├─ components/
│  │  ├─ Navbar.astro
│  │  ├─ Hero.astro
│  │  ├─ About.astro
│  │  ├─ Projects.astro
│  │  ├─ ProjectCard.astro
│  │  ├─ Cta.astro
│  │  ├─ Footer.astro
│  │  └─ ui/                  # Button, Label, Marquee, GridOverlay
│  ├─ data/
│  │  ├─ site.ts              # nama, role, email, sosmed, teks hero/about/cta
│  │  └─ projects.ts          # daftar project
│  ├─ layouts/
│  │  └─ Base.astro           # <head>, meta SEO, font, script animasi
│  ├─ pages/
│  │  └─ index.astro
│  ├─ scripts/
│  │  ├─ gsap-setup.ts        # register plugin, defaults, Lenis sync
│  │  ├─ animations/
│  │  │  ├─ navbar.ts
│  │  │  ├─ hero.ts
│  │  │  ├─ about.ts
│  │  │  ├─ projects.ts
│  │  │  ├─ cta.ts
│  │  │  └─ footer.ts
│  │  └─ main.ts              # init semua animasi
│  └─ styles/
│     └─ global.css           # @import tailwind, @theme tokens, base styles
├─ agent.md
├─ design.md
└─ astro.config.mjs
```

**Aturan konten:** semua teks, link, dan daftar project hidup di `src/data/*.ts`. Komponen tidak boleh berisi teks hardcode panjang. Gunakan placeholder `{{NAMA}}`, `{{ROLE}}`, `{{EMAIL}}` sampai pemilik mengisi data asli.

---

## 5. Aturan Kode

### Umum
- TypeScript strict, tanpa `any`.
- Komponen `.astro` untuk markup; logika animasi di `src/scripts/animations/*.ts`.
- Satu file animasi per section, masing-masing mengekspor fungsi `initX()` yang mengembalikan `gsap.Context` atau `gsap.MatchMedia` agar bisa di-`revert()`.
- Gunakan semantic HTML: `<header>`, `<nav>`, `<main>`, `<section aria-labelledby>`, `<footer>`.
- Nama class: utilitas Tailwind; untuk target animasi pakai atribut `data-anim="..."` (bukan class styling), contoh: `data-anim="hero-title"`.

### Tailwind & token
- Jangan hardcode hex di komponen. Gunakan token (`bg-paper`, `text-cobalt`, `border-ink/20`).
- Tidak ada `rounded-*` selain `rounded-none` (Swiss = sudut tegas) kecuali elemen yang memang bulat (dot indikator).
- Tidak ada shadow, gradient, blur, atau glassmorphism.

### Gambar
- Pakai `<Image />` dari `astro:assets`, format `avif/webp`, `width`/`height` eksplisit, `loading="lazy"` kecuali hero.

---

## 6. Standar Animasi GSAP

### 6.1 Setup wajib (`src/scripts/gsap-setup.ts`)

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

gsap.defaults({ ease: "power3.out", duration: 0.9 });

export function initSmoothScroll() {
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export { gsap, ScrollTrigger, SplitText };
```

### 6.2 Aturan
1. **Hormati `prefers-reduced-motion`.** Bungkus semua animasi dengan `gsap.matchMedia()`:
   ```ts
   const mm = gsap.matchMedia();
   mm.add("(prefers-reduced-motion: no-preference)", () => { /* animasi penuh */ });
   mm.add("(prefers-reduced-motion: reduce)", () => { /* tampilkan konten statis */ });
   ```
   Jika reduce, konten harus langsung terlihat penuh tanpa gerak dan Lenis dimatikan.
2. **Hanya animasikan `transform` dan `opacity`** (`x`, `y`, `scale`, `rotate`, `autoAlpha`, `clipPath`). Jangan animasikan `width/height/top/left/margin`.
3. **Hindari FOUC:** elemen yang akan dianimasikan masuk diberi state awal lewat `gsap.set()` atau `fromTo`; untuk teks pakai `visibility: hidden` di CSS yang dibuka oleh GSAP (`autoAlpha`) hanya jika JS aktif (`.js` class pada `<html>`).
4. **Gunakan timeline** (`gsap.timeline`) untuk urutan; hindari `delay` tersebar.
5. **ScrollTrigger:** `start: "top 80%"`, `once: true` untuk reveal biasa; `scrub` hanya untuk efek yang memang terikat scroll (maks. 2 titik di seluruh halaman).
6. **Cleanup:** simpan context dan `revert()` saat `astro:before-swap` / `pagehide`.
7. **Durasi:** mikro-interaksi 0.2–0.4s; reveal 0.7–1.0s; hero intro total ≤ 2.2s. Ease utama: `power3.out`, `expo.out` untuk masuknya teks besar. Dilarang `bounce` / `elastic`.
8. Panggil `ScrollTrigger.refresh()` setelah font dan gambar selesai dimuat (`document.fonts.ready`).
9. Jangan ada animasi yang memblokir akses konten atau navigasi keyboard.

### 6.3 Peta animasi per section (detail di `design.md`)
| Section | Animasi inti |
|---|---|
| Navbar | Slide-down saat load; hide-on-scroll-down / show-on-scroll-up; indikator link aktif (garis kobalt) via ScrollTrigger |
| Hero | SplitText per baris/kata (mask reveal), garis grid menggambar dari 0 → 100%, label kecil fade-in berurutan |
| About | Reveal paragraf per baris, counter angka (statistik), garis pembagi menggambar saat masuk viewport |
| Project | Baris project reveal berurutan; hover: geser indeks + invert warna baris; preview gambar mengikuti kursor (desktop saja) |
| CTA | Blok kobalt `clipPath` terbuka dari bawah; teks besar reveal; tombol magnetic hover (desktop) |
| Footer | Fade/stagger kolom; marquee teks horizontal pelan (opsional) |

---

## 7. Aksesibilitas & Performa (wajib)

- Kontras teks minimal WCAG AA (kombinasi token di `design.md` sudah diverifikasi).
- Focus ring terlihat jelas (outline 2px kobalt, offset 3px). Jangan `outline: none` tanpa pengganti.
- Skip link "Lewati ke konten" di paling atas.
- Semua gambar punya `alt` bermakna; dekoratif pakai `alt=""`.
- Navigasi penuh via keyboard; menu mobile bisa dibuka/tutup dengan `Esc`, fokus terperangkap saat terbuka.
- Target Lighthouse (mobile): Performance ≥ 95, Accessibility = 100, Best Practices ≥ 95, SEO = 100.
- JS animasi di-load `defer`/module; GSAP tidak diimpor di halaman yang tidak memakainya (hanya satu halaman, jadi aman).
- Meta SEO lengkap: `title`, `description`, canonical, Open Graph, Twitter card, `lang="id"` (atau `en` sesuai konten).

---

## 8. Alur Kerja Agent

Kerjakan **berurutan**, commit per langkah dengan pesan Conventional Commits (`feat:`, `fix:`, `chore:`, `style:`).

1. **Setup:** inisialisasi proyek, install dependensi, konfigurasi Tailwind + token dari `design.md`, font, `Base.astro`.
2. **Layout dasar:** grid 12 kolom, container, `GridOverlay` (toggle dengan tombol `G` saat dev).
3. **Statis dulu:** bangun semua section tanpa animasi; pastikan responsif 375 / 768 / 1280 / 1920.
4. **Data:** isi `site.ts` dan `projects.ts` dengan placeholder.
5. **Animasi:** `gsap-setup.ts` → navbar → hero → about → project → cta → footer.
6. **Polish:** reduced-motion, fokus keyboard, SEO, OG image, favicon.
7. **QA:** Lighthouse, tes manual di Chrome/Safari/Firefox + mobile nyata, `pnpm build` tanpa warning.

### Definition of Done
- [ ] Semua 6 section ada dan sesuai `design.md`
- [ ] Hanya warna dari token yang dipakai
- [ ] Animasi mulus 60fps, tidak ada layout shift (CLS ≈ 0)
- [ ] `prefers-reduced-motion` ditangani
- [ ] Skor Lighthouse sesuai target
- [ ] Tidak ada error/warning di console dan build
- [ ] README berisi cara menjalankan dan cara mengganti konten

---

## 9. Yang DILARANG

- Mengubah palet warna atau menambah warna aksen baru.
- Gradient, shadow, glassmorphism, neumorphism, emoji sebagai elemen desain.
- Library animasi lain (Framer Motion, anime.js, AOS, dll.) — GSAP satu-satunya.
- Animasi `bounce`/`elastic`, parallax berlebihan, atau auto-play yang mengganggu.
- Teks Lorem Ipsum di versi akhir; gunakan placeholder bertanda `{{...}}` agar mudah dicari.
- Menambah dependensi besar tanpa mencatat alasan di PR/commit.

## 10. Jika Ragu

Pilih opsi yang **lebih sederhana, lebih tegas, dan lebih rapi pada grid**. Swiss style = mengurangi, bukan menambah. Tanyakan ke pemilik proyek hanya untuk hal yang tidak bisa diputuskan dari `design.md` (misalnya konten asli, nama, dan link).
