/**
 * Institutional privacy & display sanitization helpers.
 * Ensures no personal admin names or raw personal email addresses are ever exposed in UI surfaces.
 */

const BLOCKED_PERSONAL_NAME_PATTERNS: RegExp[] = [
  /anwarul\s*haq/i,
  /anwarul/i,
  /anwar/i,
  /r15anwarul80/i,
  /انوار\s*الحق/,
  /انوارالحق/,
  /انورول/,
  /حاجی\s*محمد\s*انوار/,
  /हाजी\s*मोहम्मद\s*अनवार/,
  /अनवारुल\s*हक़/,
  /अनवारुल/,
];

/**
 * Checks whether a display string contains any personal admin name or personal owner identifier.
 */
export function containsPersonalAdminName(value?: string | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return BLOCKED_PERSONAL_NAME_PATTERNS.some((pattern) => pattern.test(trimmed));
}

/**
 * Returns a clean institutional display label, stripping any personal admin name.
 */
export function sanitizeInstitutionalLabel(
  value?: string | null,
  fallback: string = ''
): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (!trimmed || containsPersonalAdminName(trimmed)) {
    return fallback;
  }
  return trimmed;
}

/**
 * Masks an email address so credentials/identities are never shown in plaintext inside portals.
 * Example: "treasurer@example.com" -> "t••••••@example.com"
 */
export function maskEmailAddress(email?: string | null): string {
  if (!email) return '';
  const clean = email.trim();
  const atIdx = clean.indexOf('@');
  if (atIdx <= 0) return '••••••';
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx + 1);
  if (!domain) return '••••••';
  const dotIdx = domain.lastIndexOf('.');
  const domainHead = dotIdx > 0 ? domain.slice(0, dotIdx) : domain;
  const domainTail = dotIdx > 0 ? domain.slice(dotIdx) : '';
  const safeLocal = `${local.charAt(0)}•••••`;
  const safeDomain = domainHead.length > 1 ? `${domainHead.charAt(0)}•••${domainTail}` : `•••${domainTail}`;
  return `${safeLocal}@${safeDomain}`;
}
