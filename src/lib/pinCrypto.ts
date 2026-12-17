/**
 * Web Crypto SHA-256 4-digit PIN hashing & verification utility.
 * Every PIN is salted with the authenticated member's Firebase UID
 * so identical 4-digit PINs across different members never share hashes,
 * and zero plaintext or hardcoded PIN values ever exist in code or Firestore.
 */

export function isValidFourDigitPin(pin: string): boolean {
  return /^\d{4}$/.test(String(pin || '').trim());
}

/**
 * Computes SHA-256 hex digest of `${uid}:${pin}` using the browser Web Crypto API.
 */
export async function hashPinWithUid(pin: string, uid: string): Promise<string> {
  const cleanPin = String(pin || '').trim();
  const cleanUid = String(uid || '').trim();
  if (!isValidFourDigitPin(cleanPin)) {
    throw new Error('PIN must be exactly 4 numeric digits.');
  }
  if (!cleanUid) {
    throw new Error('User ID is required to hash PIN.');
  }

  const payload = new TextEncoder().encode(`${cleanUid}:${cleanPin}`);
  const digestBuffer = await crypto.subtle.digest('SHA-256', payload);
  const hashArray = Array.from(new Uint8Array(digestBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Constant-time hex string comparison to prevent timing leaks.
 */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Asynchronously verifies a candidate 4-digit PIN against the stored Firestore `pinHash`.
 */
export async function verifyPinAgainstHash(
  pin: string,
  uid: string,
  storedPinHash: string | null | undefined
): Promise<boolean> {
  if (!storedPinHash || typeof storedPinHash !== 'string' || storedPinHash.length !== 64) {
    return false;
  }
  const cleanPin = String(pin || '').trim();
  if (!isValidFourDigitPin(cleanPin) || !uid) {
    return false;
  }
  try {
    const computed = await hashPinWithUid(cleanPin, uid);
    return constantTimeEqual(computed.toLowerCase(), storedPinHash.trim().toLowerCase());
  } catch {
    return false;
  }
}
