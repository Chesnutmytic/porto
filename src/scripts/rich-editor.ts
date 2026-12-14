/**
 * Editor tulisan WYSIWYG untuk dashboard.
 *
 * Isi diedit di elemen contenteditable, tetapi yang disimpan tetap Markdown di
 * textarea body. Dengan begitu data lama dan renderer di src/lib/markdown.ts
 * tidak berubah. Tanpa JavaScript, textarea Markdown tetap tampil sebagai cadangan.
 */

const BLOCK_TAGS = new Set([
  "P",
  "DIV",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "UL",
  "OL",
  "LI",
  "BLOCKQUOTE",
  "PRE",
  "HR",
  "FIGURE",
  "SECTION",
  "ARTICLE",
]);

const TICK = "`";
const FENCE = TICK.repeat(3);

function isSafeLink(raw: string): boolean {
  const url = raw.trim().toLowerCase();
  return (
    url.startsWith("https://") ||
    url.startsWith("http://") ||
    url.startsWith("mailto:") ||
    url.startsWith("#") ||
    (url.startsWith("/") && !url.startsWith("//"))
  );
}

function isSafeImage(raw: string): boolean {
  const url = raw.trim().toLowerCase();
  return (
    url.startsWith("https://") ||
    url.startsWith("http://") ||
    (url.startsWith("/") && !url.startsWith("//"))
  );
}

function encodeUrl(url: string): string {
  return url.trim().replace(/\s/g, "%20").replace(/\(/g, "%28").replace(/\)/g, "%29");
}

function cleanText(value: string): string {
  return value.replace(/\u00a0/g, " ").replace(/\s*\n\s*/g, " ");
}

/** Pasang penanda tebal/miring tanpa menyertakan spasi di tepinya. */
function wrapInline(marker: string, inner: string): string {
  const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(inner);
  const lead = match?.[1] ?? "";
  const core = match?.[2] ?? "";
  const tail = match?.[3] ?? "";
  if (!core) return inner;
  return `${lead}${marker}${core}${marker}${tail}`;
}

function inlineChildren(parent: Node): string {
  let out = "";
  parent.childNodes.forEach((child) => {
    out += inlineNode(child);
  });
  return out;
}

function inlineNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return cleanText(node.nodeValue ?? "");
  if (!(node instanceof HTMLElement)) return "";

  switch (node.tagName) {
    case "BR":
      return " ";
    case "STRONG":
    case "B":
      return wrapInline("**", inlineChildren(node));
    case "EM":
    case "I":
      return wrapInline("*", inlineChildren(node));
    case "CODE": {
      const code = (node.textContent ?? "").replace(/`/g, "");
      return code ? `${TICK}${code}${TICK}` : "";
    }
    case "A": {
      const href = node.getAttribute("href") ?? "";
      const label = inlineChildren(node).replace(/[\[\]]/g, "");
      if (!label.trim() || !isSafeLink(href)) return label;
      return `[${label}](${encodeUrl(href)})`;
    }
    case "IMG": {
      const src = node.getAttribute("src") ?? "";
      if (!isSafeImage(src)) return "";
      const alt = (node.getAttribute("alt") ?? "").replace(/[\[\]\n]/g, " ").trim();
      return `![${alt}](${encodeUrl(src)})`;
    }
    default:
      return inlineChildren(node);
  }
}

function listLines(list: HTMLElement, ordered: boolean): string[] {
  const lines: string[] = [];
  let position = 0;

  list.childNodes.forEach((child) => {
    if (!(child instanceof HTMLElement) || child.tagName !== "LI") return;
    position += 1;

    let text = "";
    const nested: string[] = [];
    child.childNodes.forEach((part) => {
      if (part instanceof HTMLElement && (part.tagName === "UL" || part.tagName === "OL")) {
        nested.push(...listLines(part, part.tagName === "OL"));
      } else {
        text += inlineNode(part);
      }
    });

    const content = text.trim();
    if (content) lines.push(ordered ? `${position}. ${content}` : `- ${content}`);
    lines.push(...nested);
  });

  return lines;
}

function blockToMarkdown(el: HTMLElement): string[] {
  switch (el.tagName) {
    case "H1":
    case "H2":
    case "H3":
    case "H4":
    case "H5":
    case "H6": {
      const level = Math.min(4, Math.max(2, Number(el.tagName.slice(1))));
      const text = inlineChildren(el).trim();
      return text ? [`${"#".repeat(level)} ${text}`] : [];
    }
    case "UL":
    case "OL": {
      const lines = listLines(el, el.tagName === "OL");
      return lines.length > 0 ? [lines.join("\n")] : [];
    }
    case "BLOCKQUOTE": {
      const lines = childrenToMarkdown(el)
        .join("\n")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => `> ${line}`);
      return lines.length > 0 ? [lines.join("\n")] : [];
    }
    case "PRE": {
      const language =
        /language-([\w-]+)/.exec(el.querySelector("code")?.className ?? "")?.[1] ?? "";
      const code = (el.textContent ?? "").replace(/\n$/, "");
      return [`${FENCE}${language}\n${code}\n${FENCE}`];
    }
    case "HR":
      return ["---"];
    default:
      return childrenToMarkdown(el);
  }
}

function childrenToMarkdown(parent: Node): string[] {
  const blocks: string[] = [];
  let run = "";

  const flush = (): void => {
    const text = run.trim();
    if (text) blocks.push(text);
    run = "";
  };

  parent.childNodes.forEach((child) => {
    if (child instanceof HTMLElement && BLOCK_TAGS.has(child.tagName)) {
      flush();
      blocks.push(...blockToMarkdown(child));
    } else {
      run += inlineNode(child);
    }
  });
  flush();

  return blocks;
}

function toMarkdown(root: HTMLElement): string {
  return `${childrenToMarkdown(root).join("\n\n")}\n`;
}

type UploadResult = { url: string } | { error: string };

async function uploadImage(file: File): Promise<UploadResult> {
  const body = new FormData();
  body.append("file", file);
  const csrfToken =
    document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? "";

  try {
    const response = await fetch("/admin/upload", {
      method: "POST",
      body,
      headers: csrfToken ? { "X-CSRF-Token": csrfToken } : undefined,
      credentials: "same-origin",
    });
    if (response.redirected) {
      return { error: "Sesi berakhir. Masuk lagi di tab baru, lalu coba unggah ulang." };
    }
    const data = (await response.json()) as { ok?: boolean; url?: string; error?: string };
    if (!response.ok || !data.ok || !data.url) {
      return { error: data.error ?? "Gambar gagal diunggah." };
    }
    return { url: data.url };
  } catch {
    return { error: "Gambar gagal diunggah. Periksa koneksi lalu coba lagi." };
  }
}

function initEditor(root: HTMLElement): void {
  const surface = root.querySelector<HTMLElement>(".rich-surface");
  const source = root.querySelector<HTMLTextAreaElement>("textarea");
  const toolbar = root.querySelector<HTMLElement>(".rich-toolbar");
  const fileInput = root.querySelector<HTMLInputElement>("[data-rich-file]");
  const status = root.querySelector<HTMLElement>("[data-rich-status]");
  if (!surface || !source || !toolbar || !fileInput || !status) return;

  root.classList.add("is-enhanced");
  source.required = false;

  let touched = false;
  let savedRange: Range | null = null;

  const exec = (command: string, value?: string): void => {
    document.execCommand(command, false, value);
  };

  const setStatus = (message: string, isError = false): void => {
    status.textContent = message;
    status.dataset.tone = isError ? "error" : "info";
  };

  const sync = (): void => {
    touched = true;
    source.value = toMarkdown(surface);
  };

  /** Elemen terdekat (di dalam editor) dari posisi kursor yang cocok dengan selector. */
  const closest = (selector: string): HTMLElement | null => {
    const anchor = window.getSelection()?.anchorNode ?? null;
    const element = anchor instanceof Element ? anchor : (anchor?.parentElement ?? null);
    const found = element?.closest<HTMLElement>(selector) ?? null;
    return found && found !== surface && surface.contains(found) ? found : null;
  };

  const rememberRange = (): void => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (surface.contains(range.commonAncestorContainer)) savedRange = range.cloneRange();
  };

  const restoreRange = (): void => {
    surface.focus();
    if (!savedRange || !surface.contains(savedRange.commonAncestorContainer)) return;
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(savedRange);
  };

  const unwrap = (element: HTMLElement): void => {
    const parent = element.parentNode;
    if (!parent) return;
    while (element.firstChild) parent.insertBefore(element.firstChild, element);
    parent.removeChild(element);
  };

  const toggleInlineCode = (): void => {
    const existing = closest("code");
    if (existing && existing.parentElement?.tagName !== "PRE") {
      unwrap(existing);
      return;
    }

    const selection = window.getSelection();
    const text = selection?.toString() ?? "";
    if (!text) {
      setStatus("Pilih teks yang ingin diformat sebagai kode.", true);
      return;
    }

    const escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
    exec("insertHTML", `<code>${escaped}</code>`);
  };

  const toggleCodeBlock = (): void => {
    const existing = closest("pre");
    if (existing) {
      const paragraph = document.createElement("p");
      paragraph.textContent = existing.textContent ?? "";
      existing.replaceWith(paragraph);
      const range = document.createRange();
      range.selectNodeContents(paragraph);
      range.collapse(false);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      return;
    }

    exec("formatBlock", "<pre>");
    const pre = closest("pre");
    if (!pre) return;

    let code = pre.querySelector<HTMLElement>(":scope > code");
    if (!code) {
      code = document.createElement("code");
      while (pre.firstChild) code.appendChild(pre.firstChild);
      pre.appendChild(code);
    }
    if (!code.firstChild) code.appendChild(document.createElement("br"));

    const range = document.createRange();
    range.selectNodeContents(code);
    range.collapse(false);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  const editLink = (): void => {
    const existing = closest("a");
    const answer = window.prompt(
      "Alamat tautan (https://â€¦ atau /halaman). Kosongkan untuk menghapus tautan.",
      existing?.getAttribute("href") ?? "https://",
    );
    if (answer === null) return;

    restoreRange();
    const url = answer.trim();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    if (!url || url === "https://") {
      exec("unlink");
    } else if (!isSafeLink(url)) {
      setStatus("Tautan harus diawali https://, http://, mailto:, # atau /.", true);
      return;
    } else if (existing) {
      existing.setAttribute("href", url);
    } else if (selection.isCollapsed) {
      const anchor = document.createElement("a");
      anchor.setAttribute("href", url);
      anchor.textContent = url;
      const range = selection.getRangeAt(0);
      range.insertNode(anchor);
      range.setStartAfter(anchor);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      exec("createLink", url);
    }
    sync();
  };

  /** Sisipkan gambar sebagai paragraf sendiri tepat setelah blok yang sedang diedit. */
  const placeImage = (url: string, alt: string): void => {
    const image = document.createElement("img");
    image.setAttribute("src", url);
    image.setAttribute("alt", alt);
    const holder = document.createElement("p");
    holder.appendChild(image);
    const tail = document.createElement("p");
    tail.appendChild(document.createElement("br"));

    let block: Node | null = savedRange?.startContainer ?? null;
    while (block && block.parentNode !== surface) block = block.parentNode;

    surface.insertBefore(holder, block ? block.nextSibling : null);
    surface.insertBefore(tail, holder.nextSibling);

    const range = document.createRange();
    range.setStart(tail, 0);
    range.collapse(true);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    savedRange = range.cloneRange();
    sync();
  };

  const addImage = async (file: File): Promise<void> => {
    if (!file.type.startsWith("image/")) {
      setStatus("Berkas harus berupa gambar.", true);
      return;
    }
    setStatus("Mengunggah gambarâ€¦");
    const result = await uploadImage(file);
    if ("error" in result) {
      setStatus(result.error, true);
      return;
    }
    const alt = (
      window.prompt(
        "Teks alternatif gambar (deskripsi singkat untuk pembaca layar). Boleh dikosongkan.",
        "",
      ) ?? ""
    )
      .replace(/[\[\]\n]/g, " ")
      .trim();
    placeImage(result.url, alt);
    setStatus("Gambar disisipkan.");
  };

  const toggles = Array.from(toolbar.querySelectorAll<HTMLButtonElement>("button[aria-pressed]"));

  const isActive = (command: string): boolean => {
    switch (command) {
      case "h2":
        return closest("h2") !== null;
      case "h3":
        return closest("h3") !== null;
      case "h4":
        return closest("h4") !== null;
      case "quote":
        return closest("blockquote") !== null;
      case "code-block":
        return closest("pre") !== null;
      case "inline-code": {
        const code = closest("code");
        return code !== null && code.parentElement?.tagName !== "PRE";
      }
      case "ul":
        return closest("ul") !== null;
      case "ol":
        return closest("ol") !== null;
      case "bold":
      case "italic":
        try {
          return document.queryCommandState(command);
        } catch {
          return false;
        }
      default:
        return false;
    }
  };

  const refreshState = (): void => {
    const anchor = window.getSelection()?.anchorNode ?? null;
    if (!anchor || !surface.contains(anchor)) return;
    for (const button of toggles) {
      button.setAttribute("aria-pressed", String(isActive(button.dataset.cmd ?? "")));
    }
  };

  // Tombol toolbar tidak boleh mencuri fokus supaya seleksi teks tetap ada.
  toolbar.addEventListener("mousedown", (event) => {
    if (event.target instanceof Element && event.target.closest("button")) event.preventDefault();
  });

  toolbar.addEventListener("click", (event) => {
    const button =
      event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("button[data-cmd]")
        : null;
    if (!button) return;
    setStatus("");

    const command = button.dataset.cmd;
    if (command === "link") {
      editLink();
      refreshState();
      return;
    }
    if (command === "image") {
      fileInput.click();
      return;
    }

    restoreRange();
    switch (command) {
      case "p":
        exec("formatBlock", "<p>");
        break;
      case "h2":
      case "h3":
      case "h4":
        exec("formatBlock", closest(command) ? "<p>" : `<${command}>`);
        break;
      case "bold":
        exec("bold");
        break;
      case "italic":
        exec("italic");
        break;
      case "inline-code":
        toggleInlineCode();
        break;
      case "ul":
        exec("insertUnorderedList");
        break;
      case "ol":
        exec("insertOrderedList");
        break;
      case "quote": {
        const quote = closest("blockquote");
        if (quote) unwrap(quote);
        else exec("formatBlock", "<blockquote>");
        break;
      }
      case "code-block":
        toggleCodeBlock();
        break;
      case "hr":
        exec("insertHorizontalRule");
        break;
      case "undo":
        exec("undo");
        break;
      case "redo":
        exec("redo");
        break;
      default:
        return;
    }
    sync();
    refreshState();
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    fileInput.value = "";
    if (file) void addImage(file);
  });

  surface.addEventListener("focus", () => {
    if (!surface.firstChild) {
      const paragraph = document.createElement("p");
      paragraph.appendChild(document.createElement("br"));
      surface.appendChild(paragraph);
    }
    try {
      exec("defaultParagraphSeparator", "p");
      exec("styleWithCSS", "false");
    } catch {
      // Peramban lama: abaikan, hasil tetap valid.
    }
  });

  surface.addEventListener("input", sync);

  surface.addEventListener("keydown", (event) => {
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key === "k") {
      event.preventDefault();
      rememberRange();
      editLink();
    } else if (key === "y" || (key === "z" && event.shiftKey)) {
      event.preventDefault();
      exec("redo");
      sync();
    } else if (key === "z") {
      event.preventDefault();
      exec("undo");
      sync();
    } else if (key === "b" || key === "i") {
      event.preventDefault();
      exec(key === "b" ? "bold" : "italic");
      sync();
      refreshState();
    } else if (key === "u") {
      // Underline is not supported by the Markdown renderer.
      event.preventDefault();
    }
  });

  // Tempel selalu sebagai teks polos supaya tidak membawa gaya dari situs lain.
  surface.addEventListener("paste", (event) => {
    const data = event.clipboardData;
    if (!data) return;
    event.preventDefault();
    const image = Array.from(data.files).find((file) => file.type.startsWith("image/"));
    if (image) {
      void addImage(image);
      return;
    }
    const text = data.getData("text/plain");
    if (text) exec("insertText", text);
  });

  surface.addEventListener("dragover", (event) => {
    if (event.dataTransfer?.types.includes("Files")) event.preventDefault();
  });

  surface.addEventListener("drop", (event) => {
    const files = event.dataTransfer?.files;
    if (!files || files.length === 0) return;
    event.preventDefault();
    const image = Array.from(files).find((file) => file.type.startsWith("image/"));
    if (image) void addImage(image);
  });

  document.addEventListener("selectionchange", () => {
    rememberRange();
    refreshState();
  });

  source.form?.addEventListener("submit", () => {
    if (touched) sync();
  });
}

document.querySelectorAll<HTMLElement>("[data-rich-editor]").forEach((root) => initEditor(root));
