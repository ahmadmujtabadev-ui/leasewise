// utils/fileValidation.ts

export type FileRule = {
  exts: string[];
  mimes?: string[];
  maxBytes?: number;
  label?: string;
};

export function getExt(name: string) {
  const parts = name.split(".");
  return (parts.length > 1 ? parts.pop() : "")?.toLowerCase() ?? "";
}

export function validateFile(
  file: File,
  rule: FileRule
): { ok: true } | { ok: false; message: string } {
  const ext = getExt(file.name);
  const mime = (file.type || "").toLowerCase();

  const allowedExts = rule.exts.map((e) => e.toLowerCase());
  const allowedMimes = (rule.mimes ?? []).map((m) => m.toLowerCase());

  const byExt = allowedExts.includes(ext);
  const byMime = allowedMimes.length ? allowedMimes.includes(mime) : false;

  if (!byExt && !byMime) {
    const label = rule.label ?? allowedExts.map((e) => e.toUpperCase()).join(" / ");
    return { ok: false, message: `Only ${label} files are allowed.` };
  }

  if (rule.maxBytes != null && file.size > rule.maxBytes) {
    const mb = (rule.maxBytes / (1024 * 1024)).toFixed(0);
    return { ok: false, message: `File is too large. Max allowed is ${mb} MB.` };
  }

  return { ok: true };
}

export const FILE_RULES = {
  PDF_ONLY: {
    exts: ["pdf"],
    mimes: ["application/pdf"],
    label: "PDF",
  } satisfies FileRule,

  PDF_DOCX: {
    exts: ["pdf", "docx"],
    mimes: [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    label: "PDF / DOCX",
  } satisfies FileRule,

  IMAGE_OR_PDF: {
    exts: ["png", "jpg", "jpeg", "pdf"],
    mimes: ["image/png", "image/jpeg", "application/pdf"],
    maxBytes: 10 * 1024 * 1024, // 10 MB
    label: "PNG / JPG / JPEG / PDF",
  } satisfies FileRule,

  PNG_TIFF: {
    exts: ["png", "tif", "tiff", "pdf"],
    mimes: ["image/png", "image/tiff", "application/pdf"],
    maxBytes: 10 * 1024 * 1024,
    label: "PNG / TIFF / PDF",
  } satisfies FileRule,
  
  PDF_DOCX_IMAGE: {
    exts: ["pdf", "docx", "png", "jpg", "jpeg"],
    mimes: [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/png",
      "image/jpeg",
    ],
    maxBytes: 10 * 1024 * 1024,
    label: "PDF / DOCX / PNG / JPG / JPEG",
  } satisfies FileRule,
} as const;
