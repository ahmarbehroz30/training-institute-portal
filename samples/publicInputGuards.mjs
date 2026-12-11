// Small, framework-free helpers taken from the public side of a certificate-verification portal.
// Pure functions only: storage and origin are passed in, so everything is testable in Node.

/** Lower-case, trim and collapse inner spaces so "  Ali   KHAN " matches "ali khan". */
export function normalizePersonName(value) {
  return String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
}

/** Build the link a certificate QR code points to. */
export function buildVerificationUrl(certificateId, origin = "") {
  const serial = String(certificateId || "").trim().toUpperCase();
  const base = String(origin || "").replace(/\/$/, "");
  const page = base ? `${base}/verify.html` : "verify.html";
  return `${page}?serial=${encodeURIComponent(serial)}`;
}

/**
 * A scanned QR can be a full link (?serial=, ?id= or ?verify=) or a plain serial
 * from older certificates. Return the upper-case serial, or "" when nothing is found.
 */
export function extractCertIdFromScannedText(rawText) {
  const raw = String(rawText || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return (
      url.searchParams.get("serial") ||
      url.searchParams.get("id") ||
      url.searchParams.get("verify") ||
      ""
    ).trim().toUpperCase();
  } catch {
    return raw.toUpperCase();
  }
}

/** Per-session attempt counter. `storage` is anything with getItem/setItem (sessionStorage in the browser). */
export function createAttemptLimiter(storage, { key = "verify_attempts", max = 5 } = {}) {
  const used = () => {
    const n = Number(storage.getItem(key) || "0");
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  return {
    used,
    remaining: () => Math.max(0, max - used()),
    isLocked: () => used() >= max,
    record() {
      const next = used() + 1;
      storage.setItem(key, String(next));
      return next;
    },
  };
}

/** Clean free text from a public form: strip markup, control characters and common injection fragments. */
export function sanitizeInput(value, { maxLength = 500, allowNewlines = false, preserveEmail = false } = {}) {
  let text = String(value ?? "");
  text = text
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&#0*60;/gi, "<").replace(/&#0*62;/gi, ">")
    .replace(/&#x0*3c;/gi, "<").replace(/&#x0*3e;/gi, ">");
  text = text.replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, "");
  text = text.replace(/<\s*style[^>]*>[\s\S]*?<\s*\/\s*style\s*>/gi, "");
  text = text.replace(/<\s*iframe[^>]*>[\s\S]*?<\s*\/\s*iframe\s*>/gi, "");
  text = text.replace(/<[^>]*>/g, "");
  text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, "");
  text = allowNewlines ? text.replace(/\r\n?/g, "\n") : text.replace(/[\r\n]+/g, " ");
  text = text.replace(/[<>`]/g, "").replace(/\{+|\}+/g, "").replace(/\[+|\]+/g, "");
  text = text.replace(/('--|\/\*|\*\/|;--)/g, " ");
  text = text.replace(/\b(union\s+select|select\s+.+\s+from|insert\s+into|update\s+\w+\s+set|delete\s+from|drop\s+(table|database|schema)|alter\s+table)/gi, " ");
  if (!preserveEmail) {
    text = text.replace(/\b(javascript|data|vbscript)\s*:/gi, "").replace(/\bon\w+\s*=/gi, "");
  }
  text = text.replace(/\s{2,}/g, " ").trim();
  if (Number.isFinite(maxLength) && maxLength > 0 && text.length > maxLength) {
    text = text.slice(0, maxLength).trim();
  }
  return text;
}

export function sanitizePhone(value) {
  return sanitizeInput(value, { maxLength: 30 }).replace(/[^\d+\-\s()]/g, "").trim();
}

const PHOTO_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"]);
const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

/** Return a user-facing error message, or null when the file is acceptable. */
export function validateAlumniPhotoFile(file) {
  if (!file) return "Please choose an image file.";
  const mime = String(file.type || "").toLowerCase();
  if (!mime.startsWith("image/") || !PHOTO_TYPES.has(mime)) return "Please upload a JPG, PNG, WebP, or GIF image.";
  if (file.size > PHOTO_MAX_BYTES) return "Alumni photo must be 5 MB or smaller.";
  return null;
}

/** Drop any folder part and replace unsafe characters, so uploads cannot escape their bucket path. */
export function sanitizeAlumniFileName(name) {
  const base = String(name || "photo.jpg").split(/[/\\]/).pop() || "photo.jpg";
  return base.replace(/[^\w.\-]+/g, "_").slice(0, 120) || "photo.jpg";
}
