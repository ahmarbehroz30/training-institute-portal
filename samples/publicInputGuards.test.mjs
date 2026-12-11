import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizePersonName, buildVerificationUrl, extractCertIdFromScannedText, createAttemptLimiter,
  sanitizeInput, sanitizePhone, validateAlumniPhotoFile, sanitizeAlumniFileName,
} from "./publicInputGuards.mjs";

const fakeStorage = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
};

test("names compare equal after trimming, lower-casing and collapsing spaces", () => {
  assert.equal(normalizePersonName("  Ali   KHAN "), "ali khan");
  assert.equal(normalizePersonName(null), "");
});

test("verification link uses an upper-case, encoded serial", () => {
  assert.equal(buildVerificationUrl(" tsi-2026-001 ", "https://example.org/"), "https://example.org/verify.html?serial=TSI-2026-001");
  assert.equal(buildVerificationUrl("A B"), "verify.html?serial=A%20B");
});

test("scanned QR: full link, alternative parameter names and plain serial", () => {
  assert.equal(extractCertIdFromScannedText("https://example.org/verify.html?serial=tsi-1"), "TSI-1");
  assert.equal(extractCertIdFromScannedText("https://example.org/verify.html?id=tsi-2"), "TSI-2");
  assert.equal(extractCertIdFromScannedText("tsi-3"), "TSI-3");
  assert.equal(extractCertIdFromScannedText("https://example.org/verify.html"), "");
  assert.equal(extractCertIdFromScannedText("   "), "");
});

test("attempt limiter locks after the maximum and ignores corrupt storage", () => {
  const limiter = createAttemptLimiter(fakeStorage(), { max: 3 });
  assert.equal(limiter.remaining(), 3);
  limiter.record(); limiter.record();
  assert.equal(limiter.isLocked(), false);
  limiter.record();
  assert.equal(limiter.isLocked(), true);
  assert.equal(limiter.remaining(), 0);
  const broken = fakeStorage(); broken.setItem("verify_attempts", "abc");
  assert.equal(createAttemptLimiter(broken).used(), 0);
});

test("sanitizeInput removes script blocks, tags, encoded tags and event handlers", () => {
  assert.equal(sanitizeInput("Hi <script>alert(1)</script>there"), "Hi there");
  assert.equal(sanitizeInput("&lt;b&gt;bold&lt;/b&gt;"), "bold");
  assert.equal(sanitizeInput('x onclick=bad()'), "x bad()");
  assert.equal(sanitizeInput("click javascript:void(0)"), "click void(0)");
});

test("sanitizeInput neutralises SQL-looking fragments, control characters and newlines", () => {
  assert.equal(sanitizeInput("a; drop table students"), "a; students");
  assert.equal(sanitizeInput("line1\nline2"), "line1 line2");
  assert.equal(sanitizeInput("line1\nline2", { allowNewlines: true }), "line1\nline2");
  assert.equal(sanitizeInput("a\u0000b"), "ab");
});

test("sanitizeInput caps length and keeps email text when asked", () => {
  assert.equal(sanitizeInput("abcdef", { maxLength: 3 }), "abc");
  assert.equal(sanitizeInput("data:me@example.org", { preserveEmail: true }), "data:me@example.org");
});

test("phone keeps digits, plus, dash, space and brackets only", () => {
  assert.equal(sanitizePhone("+92 (300) 000-0000 ext<b>1"), "+92 (300) 000-0000 1");
});

test("photo validation: missing, wrong type, too big, ok", () => {
  assert.match(validateAlumniPhotoFile(null), /choose/);
  assert.match(validateAlumniPhotoFile({ type: "application/pdf", size: 10 }), /JPG, PNG/);
  assert.match(validateAlumniPhotoFile({ type: "image/png", size: 5 * 1024 * 1024 + 1 }), /5 MB/);
  assert.equal(validateAlumniPhotoFile({ type: "image/webp", size: 1000 }), null);
});

test("file names lose folders and unsafe characters", () => {
  assert.equal(sanitizeAlumniFileName("../../etc/pass wd.png"), "pass_wd.png");
  assert.equal(sanitizeAlumniFileName("C:\\fakepath\\me!.jpg"), "me_.jpg");
  assert.equal(sanitizeAlumniFileName(""), "photo.jpg");
  assert.equal(sanitizeAlumniFileName("a".repeat(300) + ".png").length, 120);
});
