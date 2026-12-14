export type NavLink = {
  index: string;
  label: string;
  href: string;
};

export type SocialLink = {
  label: string;
  handle: string;
  href: string;
};

export type StatItem = {
  prefix?: string;
  target: number;
  suffix: string;
  label: string;
};

export type SkillGroup = {
  category: string;
  items: string[];
};

export type HeroFocusItem = {
  label: string;
  value: string;
};

export type SiteData = {
  brand: {
    name: string;
    role: string;
    city: string;
    countryCode: string;
    email: string;
    availability: string;
    cvHref: string;
    githubAllHref: string;
    year: number;
  };
  seo: {
    lang: string;
    title: string;
    description: string;
    ogImage: string;
    twitterHandle: string;
  };
  skipLinkLabel: string;
  nav: {
    links: NavLink[];
    cvLabel: string;
    mobileOpenLabel: string;
    mobileCloseLabel: string;
  };
  hero: {
    topLeft: string;
    topCenter: string;
    topRight: string;
    headlineLines: { text: string; accentWord?: string }[];
    lead: string;
    focusTable: HeroFocusItem[];
  };
  about: {
    sectionIndex: string;
    sectionLabel: string;
    heading: string;
    paragraphs: string[];
    imageAlt: string;
    imageCaption: string;
    stats: StatItem[];
    skills: SkillGroup[];
  };
  projects: {
    sectionIndex: string;
    sectionLabel: string;
    heading: string;
    allGithubLabel: string;
  };
  cta: {
    sectionIndex: string;
    sectionLabel: string;
    headlineLines: string[];
    description: string;
    buttonLabel: string;
    buttonCopiedLabel: string;
    socials: SocialLink[];
  };
  footer: {
    summary: string;
    navHeading: string;
    socialHeading: string;
    backToTopLabel: string;
    copyrightPrefix: string;
    builtWith: string;
    timezoneLabel: string;
    socials: SocialLink[];
  };
};

export const siteData: SiteData = {
  brand: {
    name: "Dhafin Naufal Nazhif",
    role: "System Analyst",
    city: "Jatinangor",
    countryCode: "ID",
    email: "dhafinnaufal1121@gmail.com",
    availability: "Terbuka untuk proyek",
    cvHref: "/cv.pdf",
    githubAllHref: "https://github.com/Chesnutmytic",
    year: 2026,
  },
  seo: {
    lang: "id",
    title: "Dhafin Naufal Nazhif / System Analyst",
    description:
      "Portofolio Dhafin Naufal Nazhif, System Analyst dan pengembang web berbasis di Jatinangor. Berfokus pada analisis sistem, perancangan basis data MySQL, serta aplikasi web dengan Laravel, Node.js, React, TypeScript, dan PHP.",
    ogImage: "/og-image.png",
    twitterHandle: "@dhfinnnnn",
  },
  skipLinkLabel: "Lewati ke konten",
  nav: {
    links: [
      { index: "", label: "Tentang", href: "#about" },
      { index: "", label: "Proyek", href: "#projects" },
      { index: "", label: "Kontak", href: "#contact" },
    ],
    cvLabel: "Unduh CV",
    mobileOpenLabel: "Menu",
    mobileCloseLabel: "Tutup",
  },
  hero: {
    topLeft: "Portofolio / 2026",
    topCenter: "Berbasis di Jatinangor, ID",
    topRight: "Scroll",
    headlineLines: [
      { text: "System" },
      { text: "analyst &", accentWord: "analyst" },
      { text: "web developer" },
    ],
    lead: "Menerjemahkan kebutuhan bisnis menjadi spesifikasi sistem, model data, dan aplikasi web yang terstruktur.",
    focusTable: [
      { label: "Peran", value: "System Analyst, Web Developer" },
      { label: "Stack", value: "Laravel, Node.js, React, TypeScript" },
      { label: "Lokasi", value: "Jatinangor, Indonesia" },
    ],
  },
  about: {
    sectionIndex: "01",
    sectionLabel: "Tentang",
    heading: "Tentang saya",
    paragraphs: [
      "Saya Dhafin Naufal Nazhif Lulusan Sistem Informasi dari Universitas Komputer Indonesia (UNIKOM) dengan ketertarikan tinggi pada perkembangan teknologi informasi dan inovasi digital.",
      "Memiliki pemahaman yang kuat dalam analisis kebutuhan sistem, pengembangan aplikasi, serta pengelolaan data untuk mendukung efisiensi proses bisnis.",
      "Terbiasa bekerja secara sistematis, adaptif terhadap teknologi baru, dan siap berkontribusi secara aktif dalam tim.",
    ],
    imageAlt: "Potret Dhafin Naufal Nazhif",
    imageCaption: "FIG. 01 / POTRET · Jatinangor",
    stats: [
      { target: 3, suffix: "", label: "Proyek selesai" },
      { target: 6, suffix: "", label: "Core stack" },
      { target: 4, suffix: "", label: "Bidang analisis" },
    ],
    skills: [
      {
        category: "Analysis",
        items: ["System Analysis", "Requirement Spec", "ERD & Data Flow", "API Design"],
      },
      {
        category: "Backend",
        items: ["Laravel", "PHP", "Node.js", "MySQL"],
      },
      {
        category: "Frontend",
        items: ["React", "TypeScript", "vue.js"],
      },
      {
        category: "Tools",
        items: ["Git", "Figma"],
      },
    ],
  },
  projects: {
    sectionIndex: "02",
    sectionLabel: "Karya pilihan",
    heading: "Proyek",
    allGithubLabel: "Lihat semua di GitHub",
  },
  cta: {
    sectionIndex: "03",
    sectionLabel: "Kontak",
    headlineLines: ["Mari kenalan", "diskusi", "kolaborasi"],
    description:
      "Terbuka untuk diskusi analisis sistem, perancangan alur aplikasi web, maupun kolaborasi pengembangan perangkat lunak.",
    buttonLabel: "Salin email",
    buttonCopiedLabel: "Email tersalin",
    socials: [
      {
        label: "GitHub",
        handle: "github.com/Chesnutmytic",
        href: "https://github.com/Chesnutmytic",
      },
      {
        label: "LinkedIn",
        handle: "linkedin.com/in/dhafin-naufal",
        href: "https://www.linkedin.com/in/dhafin-naufal-069084268/",
      },
      {
        label: "Instagram",
        handle: "@dhfinnnnn",
        href: "https://www.instagram.com/dhfinnnnn/",
      },
      {
        label: "Discord",
        handle: "iawnh9",
        href: "https://discord.com/users/513258855418036224",
      }
    ],
  },
  footer: {
    summary:
      "Portofolio analis sistem dan pengembangan web oleh Dhafin Naufal Nazhif.",
    navHeading: "Navigasi",
    socialHeading: "Tautan",
    backToTopLabel: "Kembali ke atas",
    copyrightPrefix: "© 2026 Dhafin Naufal Nazhif",
    builtWith: "",
    timezoneLabel: "WIB",
    socials: [
      {
        label: "GitHub",
        handle: "github.com/Chesnutmytic",
        href: "https://github.com/Chesnutmytic",
      },
      {
        label: "LinkedIn",
        handle: "linkedin.com/in/dhafin-naufal",
        href: "https://www.linkedin.com/in/dhafin-naufal-069084268/",
      },
      {
        label: "Instagram",
        handle: "@dhfinnnnn",
        href: "https://www.instagram.com/dhfinnnnn/",
      },
      {
        label: "Discord",
        handle: "iawnh9",
        href: "https://discord.com/users/513258855418036224",
      }
    ],
  },
};
