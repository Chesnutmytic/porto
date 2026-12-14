import type { ProjectInput } from "@/lib/projects-store";
import { slugify } from "@/lib/projects-store";
import { isManagedMedia } from "@/lib/uploads";

export type ProjectFormValues = {
  title: string;
  slug: string;
  category: string;
  stack: string;
  year: string;
  summary: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  href: string;
  status: string;
};

export type ProjectFormErrors = Partial<Record<keyof ProjectFormValues, string>>;

export type ParsedProjectForm = {
  values: ProjectFormValues;
  errors: ProjectFormErrors;
  imageFile: File | null;
  stackList: string[];
};

const text = (form: FormData, key: string): string => String(form.get(key) ?? "").trim();

const SAFE_LINK = /^(https?:\/\/|\/|#)/i;

export const emptyProjectForm: ProjectFormValues = {
  title: "",
  slug: "",
  category: "",
  stack: "",
  year: String(new Date().getFullYear()),
  summary: "",
  body: "",
  imageUrl: "",
  imageAlt: "",
  href: "",
  status: "published",
};

export function parseProjectForm(form: FormData): ParsedProjectForm {
  const values: ProjectFormValues = {
    title: text(form, "title"),
    slug: text(form, "slug"),
    category: text(form, "category"),
    stack: text(form, "stack"),
    year: text(form, "year"),
    summary: text(form, "summary"),
    body: text(form, "body"),
    imageUrl: text(form, "imageUrl"),
    imageAlt: text(form, "imageAlt"),
    href: text(form, "href"),
    status: text(form, "status"),
  };

  const errors: ProjectFormErrors = {};
  const stackList = values.stack
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (values.title.length < 3) errors.title = "Judul minimal 3 karakter.";
  else if (values.title.length > 120) errors.title = "Judul maksimal 120 karakter.";

  if (values.slug && slugify(values.slug) !== values.slug) {
    values.slug = slugify(values.slug);
  }
  if (values.slug.length > 72) errors.slug = "Slug maksimal 72 karakter.";

  if (!values.category) errors.category = "Kategori wajib diisi.";
  else if (values.category.length > 60) errors.category = "Kategori maksimal 60 karakter.";

  if (stackList.length === 0) errors.stack = "Isi minimal satu teknologi, pisahkan dengan koma.";
  else if (stackList.length > 6) errors.stack = "Maksimal 6 teknologi per proyek.";
  else if (stackList.some((item) => item.length > 24)) {
    errors.stack = "Nama teknologi maksimal 24 karakter.";
  }

  const yearNumber = Number(values.year);
  if (!Number.isInteger(yearNumber) || yearNumber < 2000 || yearNumber > 2100) {
    errors.year = "Tahun harus angka antara 2000 dan 2100.";
  }

  if (values.summary.length < 30) errors.summary = "Ringkasan minimal 30 karakter.";
  else if (values.summary.length > 320) errors.summary = "Ringkasan maksimal 320 karakter.";

  if (values.body.length < 40) errors.body = "Isi proyek minimal 40 karakter.";

  if (
    values.imageUrl &&
    !isManagedMedia(values.imageUrl) &&
    !/^https?:\/\//i.test(values.imageUrl)
  ) {
    errors.imageUrl = "URL gambar harus diawali https:// atau berupa berkas unggahan.";
  }

  if (values.imageAlt.length > 160) errors.imageAlt = "Teks alternatif maksimal 160 karakter.";

  if (values.href && !SAFE_LINK.test(values.href)) {
    errors.href = "Tautan harus diawali https://, http://, atau /.";
  }

  if (values.status !== "published" && values.status !== "draft") {
    values.status = "published";
  }

  const upload = form.get("imageFile");
  const imageFile = upload instanceof File && upload.size > 0 ? upload : null;

  return { values, errors, imageFile, stackList };
}

export function toProjectInput(
  values: ProjectFormValues,
  stack: string[],
  imageUrl: string,
): ProjectInput {
  return {
    title: values.title,
    slug: values.slug || slugify(values.title),
    category: values.category,
    stack,
    year: Number(values.year),
    summary: values.summary,
    body: values.body,
    image: imageUrl
      ? { url: imageUrl, alt: values.imageAlt || `Ilustrasi tampilan ${values.title}` }
      : null,
    href: values.href,
    status: values.status === "draft" ? "draft" : "published",
  };
}

export function valuesFromProject(project: {
  title: string;
  slug: string;
  category: string;
  stack: string[];
  year: number;
  summary: string;
  body: string;
  image: { url: string; alt: string } | null;
  href: string;
  status: string;
}): ProjectFormValues {
  return {
    title: project.title,
    slug: project.slug,
    category: project.category,
    stack: project.stack.join(", "),
    year: String(project.year),
    summary: project.summary,
    body: project.body,
    imageUrl: project.image?.url ?? "",
    imageAlt: project.image?.alt ?? "",
    href: project.href,
    status: project.status,
  };
}
