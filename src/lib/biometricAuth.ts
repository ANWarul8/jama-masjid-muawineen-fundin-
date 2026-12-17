import { TenantRole } from '../types';

export interface BiometricEnrollmentRecord {
  credentialId: string;
  mosqueId: string;
  role: TenantRole;
  roleLabel: string;
  enrolledAt: string;
}

const STORAGE_PREFIX = 'mosque_biometric_unlock_v1_';

function uint8ToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUint8(base64Url: string): Uint8Array {
  const padded = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function randomBytes(length: number): Uint8Array {
  const arr = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < length; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
  return arr;
}

export async function isFingerprintSupported(): Promise<boolean> {
  if (typeof window === 'undefined' || !window.PublicKeyCredential || !navigator.credentials) {
    return false;
  }
  try {
    if (typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
    return false;
  } catch {
    return false;
  }
}

export function getEnrolledFingerprint(mosqueId: string | undefined | null): BiometricEnrollmentRecord | null {
  if (!mosqueId) return null;
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${mosqueId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BiometricEnrollmentRecord;
    if (parsed && parsed.credentialId && parsed.mosqueId === mosqueId && parsed.role) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearFingerprintEnrollment(mosqueId: string | undefined | null): void {
  if (!mosqueId) return;
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${mosqueId}`);
  } catch {
    // ignore storage errors
  }
}

export async function enrollFingerprintForRole(
  mosqueId: string,
  mosqueName: string,
  role: TenantRole,
  roleLabel: string
): Promise<{ ok: boolean; record?: BiometricEnrollmentRecord; error?: string }> {
  const supported = await isFingerprintSupported();
  if (!supported) {
    return {
      ok: false,
      error: 'Fingerprint or device biometrics is not supported on this browser or device.',
    };
  }

  try {
    const challenge = randomBytes(32);
    const userIdBytes = new TextEncoder().encode(`${mosqueId}:${role}`.slice(0, 64));

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge: challenge.buffer as ArrayBuffer,
        rp: {
          name: mosqueName || 'Muawineen Unified Hub',
          id: window.location.hostname,
        },
        user: {
          id: userIdBytes.buffer as ArrayBuffer,
          name: `${role}@${mosqueId.slice(0, 10)}`,
          displayName: `${roleLabel} (${mosqueName})`,
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' },
          { alg: -257, type: 'public-key' },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60000,
        attestation: 'none',
      },
    })) as PublicKeyCredential | null;

    if (!credential || !credential.rawId) {
      return { ok: false, error: 'Fingerprint enrollment was cancelled.' };
    }

    const credentialId = uint8ToBase64Url(new Uint8Array(credential.rawId));
    const record: BiometricEnrollmentRecord = {
      credentialId,
      mosqueId,
      role,
      roleLabel,
      enrolledAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(`${STORAGE_PREFIX}${mosqueId}`, JSON.stringify(record));
    } catch {
      return { ok: false, error: 'Could not save fingerprint binding on this device.' };
    }

    return { ok: true, record };
  } catch (err: any) {
    const name = String(err?.name || '');
    if (name === 'NotAllowedError') {
      return {
        ok: false,
        error: 'Fingerprint setup was cancelled or blocked by browser permissions.',
      };
    }
    return {
      ok: false,
      error: err?.message || 'Could not set up Fingerprint unlock on this device.',
    };
  }
}

export async function verifyFingerprintUnlock(
  mosqueId: string
): Promise<{ ok: boolean; role?: TenantRole; roleLabel?: string; error?: string }> {
  const record = getEnrolledFingerprint(mosqueId);
  if (!record) {
    return { ok: false, error: 'Fingerprint unlock is not enrolled for this mosque on this device.' };
  }

  const supported = await isFingerprintSupported();
  if (!supported) {
    return { ok: false, error: 'Device biometrics are unavailable on this browser.' };
  }

  try {
    const challenge = randomBytes(32);
    const credIdBytes = base64UrlToUint8(record.credentialId);

    const assertion = (await navigator.credentials.get({
      publicKey: {
        challenge: challenge.buffer as ArrayBuffer,
        rpId: window.location.hostname,
        allowCredentials: [
          {
            type: 'public-key',
            id: credIdBytes.buffer as ArrayBuffer,
            transports: ['internal'],
          },
        ],
        userVerification: 'required',
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;

    if (!assertion) {
      return { ok: false, error: 'Fingerprint verification did not complete.' };
    }

    return {
      ok: true,
      role: record.role,
      roleLabel: record.roleLabel,
    };
  } catch (err: any) {
    const name = String(err?.name || '');
    if (name === 'NotAllowedError') {
      return {
        ok: false,
        error: 'Fingerprint scan cancelled. You can always unlock with your Role PIN.',
      };
    }
    return {
      ok: false,
      error: err?.message || 'Fingerprint verification failed. Please use your Role PIN.',
    };
  }
}
