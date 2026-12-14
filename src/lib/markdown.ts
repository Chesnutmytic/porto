/**
 * Renderer Markdown minimal untuk isi proyek.
 *
 * Sengaja tidak memakai library: isi ditulis oleh satu pengguna lewat dashboard,
 * dan semua teks di-escape sebelum tag dihasilkan, jadi tidak ada HTML mentah
 * yang lolos ke halaman.
 *
 * Yang didukung: paragraf, `##`/`###`/`####`, daftar `-` dan `1.`, kutipan `>`,
 * garis `---`, blok kode ``` ```, serta inline **tebal**, *miring*, `kode`, dan
 * tautan [teks](https://...).
 */

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const SAFE_HREF = /^(https?:\/\/|\/|#|mailto:)/i;

function safeUrl(raw: string): string | null {
  const url = raw.trim();
  if (!url || !SAFE_HREF.test(url)) return null;
  return escapeHtml(url);
}

function inline(text: string): string {
  let out = escapeHtml(text);

  // Kode inline dipisah lebih dulu supaya penanda * dan ** di dalamnya utuh.
  const codes: string[] = [];
  out = out.replace(/`([^`]+)`/g, (_match, code: string) => {
    codes.push(`<code>${code}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });

  // Gambar ![alt](url) diproses sebelum tautan agar tanda "!" tidak tertinggal.
  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (match, alt: string, src: string) => {
    if (!/^(https?:\/\/|\/(?!\/))/i.test(src)) return match;
    return `<img src="${src}" alt="${alt}" loading="lazy" decoding="async" />`;
  });

  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label: string, href: string) => {
    const url = safeUrl(href);
    if (!url) return match;
    const external = /^https?:\/\//i.test(href);
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a href="${url}"${attrs}>${label}</a>`;
  });

  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");

  // eslint-disable-next-line no-control-regex
  out = out.replace(/\u0000(\d+)\u0000/g, (_match, index: string) => codes[Number(index)] ?? "");
  return out;
}

type Block = {
  type: "code" | "heading" | "list" | "quote" | "rule" | "para";
  lines: string[];
  level?: number;
};

function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";

    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (/^\s*```/.test(line)) {
      const language = line.replace(/^\s*```/, "").trim();
      const body: string[] = [];
      index += 1;
      while (index < lines.length && !/^\s*```/.test(lines[index] ?? "")) {
        body.push(lines[index] ?? "");
        index += 1;
      }
      index += 1;
      blocks.push({ type: "code", lines: [language, ...body] });
      continue;
    }

    const heading = /^(#{2,4})\s+(.+)$/.exec(line);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1]?.length ?? 2, lines: [heading[2] ?? ""] });
      index += 1;
      continue;
    }

    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push({ type: "rule", lines: [] });
      index += 1;
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index] ?? "")) {
        items.push((lines[index] ?? "").replace(/^\s*[-*]\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "list", lines: items });
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index] ?? "")) {
        items.push((lines[index] ?? "").replace(/^\s*\d+\.\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "list", level: 1, lines: items });
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const quoted: string[] = [];
      while (index < lines.length && /^\s*>\s?/.test(lines[index] ?? "")) {
        quoted.push((lines[index] ?? "").replace(/^\s*>\s?/, ""));
        index += 1;
      }
      blocks.push({ type: "quote", lines: quoted });
      continue;
    }

    const paragraph: string[] = [];
    while (index < lines.length) {
      const current = lines[index] ?? "";
      if (
        !current.trim() ||
        /^\s*```/.test(current) ||
        /^(#{2,4})\s+/.test(current) ||
        /^\s*[-*]\s+/.test(current) ||
        /^\s*\d+\.\s+/.test(current) ||
        /^\s*>\s?/.test(current) ||
        /^\s*(-{3,}|\*{3,})\s*$/.test(current)
      ) {
        break;
      }
      paragraph.push(current.trim());
      index += 1;
    }
    blocks.push({ type: "para", lines: [paragraph.join(" ")] });
  }

  return blocks;
}

export function renderMarkdown(source: string): string {
  return parseBlocks(source)
    .map((block) => {
      switch (block.type) {
        case "heading": {
          const level = Math.min(4, Math.max(2, block.level ?? 2));
          return `<h${level}>${inline(block.lines[0] ?? "")}</h${level}>`;
        }
        case "code": {
          const [language, ...body] = block.lines;
          const className = language ? ` class="language-${escapeHtml(language)}"` : "";
          return `<pre><code${className}>${escapeHtml(body.join("\n"))}</code></pre>`;
        }
        case "list": {
          const tag = block.level === 1 ? "ol" : "ul";
          const items = block.lines.map((item) => `<li>${inline(item)}</li>`).join("");
          return `<${tag}>${items}</${tag}>`;
        }
        case "quote":
          return `<blockquote>${block.lines.map((line) => `<p>${inline(line)}</p>`).join("")}</blockquote>`;
        case "rule":
          return "<hr />";
        default:
          return `<p>${inline(block.lines[0] ?? "")}</p>`;
      }
    })
    .join("\n");
}

export function plainText(source: string): string {
  return source
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*`_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function readingTimeMinutes(source: string): number {
  const words = plainText(source).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatIndonesianDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}
