import type { ProjectInput } from "@/lib/projects-store";

/** Seed content used the first time data/projects.json is created. */
export const projectSeeds: ProjectInput[] = [
  {
    title: "Kinetic Telemetry Hub",
    slug: "kinetic-telemetry-hub",
    category: "Realtime Observability",
    stack: ["Node.js", "PostgreSQL", "Redis"],
    year: 2026,
    summary:
      "Hub telemetry realtime untuk pemantauan latensi, throughput, antrean, dan status data antar layanan.",
    body: "Proyek ini dirancang sebagai tampilan operasional untuk memahami kesehatan layanan secara realtime.\n\n## Cakupan\n\nAntarmuka memusatkan metrik ingest, worker stream, dan replikasi basis data agar anomali dapat ditemukan dari satu halaman.\n\n## Implementasi\n\nData telemetri divisualkan dalam metrik ringkas dan indikator status yang mudah dipindai.",
    image: { url: "/media/project-01.png", alt: "Tampilan Kinetic Telemetry Hub" },
    href: "",
    status: "published",
  },
  {
    title: "Arsip Pengetahuan KMS",
    slug: "arsip-pengetahuan-kms",
    category: "Knowledge Graph",
    stack: ["Laravel", "MySQL", "Search"],
    year: 2026,
    summary:
      "Sistem manajemen pengetahuan untuk mengindeks dokumen, membangun taksonomi, dan mempercepat pencarian.",
    body: "Sistem ini mengelola dokumen internal agar dapat ditemukan kembali berdasarkan judul, kategori, dan hubungan antar dokumen.\n\n## Cakupan\n\nImplementasi mencakup pengindeksan dokumen, struktur taksonomi, dan pencarian berbasis kata kunci.\n\n## Tujuan\n\nMemusatkan pengetahuan organisasi dan mengurangi dokumen yang tersimpan tanpa dapat ditemukan kembali.",
    image: { url: "/media/project-02.png", alt: "Tampilan Arsip Pengetahuan KMS" },
    href: "",
    status: "published",
  },
  {
    title: "Monolith to Micro-API",
    slug: "monolith-to-micro-api",
    category: "Distributed Gateway",
    stack: ["Node.js", "Redis", "OpenAPI"],
    year: 2026,
    summary:
      "Desain migrasi monolit menjadi layanan API terdistribusi dengan autentikasi stateless dan pembatasan trafik.",
    body: "Proyek ini membahas pemisahan batas layanan pada aplikasi monolit menuju API yang terdistribusi.\n\n## Cakupan\n\nCakupan mencakup rotasi JWT, pembatasan trafik Redis, skema API OpenAPI, dan registrasi layanan.\n\n## Tujuan\n\nMenjaga keamanan, skalabilitas, dan kemudahan integrasi ketika satu monolit dipisahkan menjadi beberapa layanan.",
    image: { url: "/media/project-03.png", alt: "Tampilan Monolith to Micro-API" },
    href: "",
    status: "published",
  },
  {
    title: "Presensi Kampus QR-SEC",
    slug: "presensi-kampus-qr-sec",
    category: "Security & Identity",
    stack: ["Laravel", "PHP", "MySQL"],
    year: 2025,
    summary:
      "Sistem presensi kampus berbasis QR dengan geofence, TOTP, audit trail, dan pengecekan aktivitas.",
    body: "Sistem ini mendukung pencatatan kehadiran dengan kontrol keamanan tambahan.\n\n## Cakupan\n\nImplementasi mencakup token TOTP, geofence, audit trail, serta batasan aktivitas pencatatan presensi.\n\n## Tujuan\n\nMenjaga keaslian catatan kehadiran sambil mempertahankan alur penggunaan yang ringkas.",
    image: { url: "/media/project-04.png", alt: "Tampilan Presensi Kampus QR-SEC" },
    href: "",
    status: "published",
  },
  {
    title: "Swiss UI Design Tokens",
    slug: "swiss-ui-design-tokens",
    category: "Design System",
    stack: ["CSS", "TypeScript", "Figma"],
    year: 2025,
    summary:
      "Paket token desain Swiss untuk membangun antarmuka konsisten dengan grid ketat dan hierarki tipografi.",
    body: "Proyek ini menyusun sistem token antarmuka untuk memastikan konsistensi visual lintas komponen.\n\n## Cakupan\n\nCakupan mencakup telemetry tampilan, pemeriksaan WCAG, grid dua belas kolom, serta validasi komponen.\n\n## Tujuan\n\nMenjadikan keputusan visual dapat dipakai ulang, terukur, dan mudah dipelihara.",
    image: { url: "/media/project-05.png", alt: "Tampilan Swiss UI Design Tokens" },
    href: "",
    status: "published",
  },
  {
    title: "Automated Deploy CLI",
    slug: "automated-deploy-cli",
    category: "Infrastructure Tooling",
    stack: ["Go", "Docker", "CI/CD"],
    year: 2025,
    summary:
      "Alat deployment otomatis untuk verifikasi artefak, pemeriksaan kesehatan, dan pergantian trafik tanpa downtime.",
    body: "CLI ini menyederhanakan proses deployment agar langkah release dapat dijalankan secara konsisten.\n\n## Cakupan\n\nCakupan mencakup verifikasi artefak, healthcheck, pergantian trafik, dan hook rollback.\n\n## Tujuan\n\nMengurangi risiko release manual melalui pipeline deployment yang terukur dan dapat dipulihkan.",
    image: { url: "/media/project-06.png", alt: "Tampilan Automated Deploy CLI" },
    href: "",
    status: "published",
  },
];
