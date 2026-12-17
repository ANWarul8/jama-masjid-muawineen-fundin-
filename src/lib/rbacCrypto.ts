/**
 * Cryptographic SHA-256 credential hashing & verification for 3-tier Mosque RBAC:
 *   Tier 1: Admin     — Full system dominance across all modules, credentials & settings
 *   Tier 2: Sadar     — Full financial module access + exclusive Treasurer credential config
 *   Tier 3: Khazanchi — Edit rights strictly confined to their single assigned module
 *
 * Supports seamless verification against:
 *   1) Salted SHA-256 Firestore RBAC Vault (`/mosques/{mosqueId}/rbac_credentials/vault`)
 *   2) Saved legacy committee credentials (`settings.credentials`) for repair compatibility
 *   3) Salted SHA-256 fallback defaults when a legacy slot was never customized
 *
 * Zero plaintext passwords are stored in the Firestore RBAC credential vault.
 */

import { FolderType, ModuleCredentialHashEntry, RbacCredentialVault, RbacTier } from '../types';

export function isSha256Hex(value: string | undefined | null): boolean {
  return typeof value === 'string' && /^[a-fA-F0-9]{64}$/.test(value.trim());
}

export function isValidHashedEntry(
  entry: Partial<ModuleCredentialHashEntry> | undefined | null
): entry is ModuleCredentialHashEntry {
  return Boolean(
    entry &&
      typeof entry.id === 'string' &&
      entry.id.trim().length > 0 &&
      typeof entry.salt === 'string' &&
      entry.salt.trim().length >= 8 &&
      isSha256Hex(entry.passHash)
  );
}

/**
 * Salted SHA-256 fallback hashes used ONLY when an existing mosque slot has neither
 * a valid Firestore vault hash nor a saved legacy password.
 */
export const FALLBACK_HASHED_RBAC_ENTRIES: Record<
  'masjid' | 'muawin' | 'madrasa' | 'sadar',
  ModuleCredentialHashEntry & { legacyAliases: string[] }
> = {
  masjid: {
    id: 'masjid',
    salt: 'def_masjid_v1_a7b3',
    passHash: '4a062740c315a19f685447023dab5a19ba41981e550b1050e6f238ab50258de5',
    legacyAliases: ['masjid', 'masjid_admin', 'masjid_khazanchi'],
  },
  muawin: {
    id: 'muawin',
    salt: 'def_muawin_v1_c4d9',
    passHash: 'ae8438adb0abebfecfdd7b7c4884d4803519618278ca7d14d090b535bcc98ac6',
    legacyAliases: ['muawin', 'muawineen', 'muawin_admin', 'muawin_khazanchi'],
  },
  madrasa: {
    id: 'madrasa',
    salt: 'def_madrasa_v1_e2f5',
    passHash: 'e1760faacf8e0bcdbef39ecb7e1f3ce1add23c1629e5b38504d5de1ba0c414a5',
    legacyAliases: ['madrasa', 'madrassa', 'madrasa_admin', 'madrasa_khazanchi'],
  },
  sadar: {
    id: 'sadar',
    salt: 'def_sadar_v1_9a1e',
    passHash: '76ba664e6431417691120a4f0972604f52a7c7334b619b665962a0da4ba2f8aa',
    legacyAliases: ['sadar', 'sadar_admin', 'president'],
  },
};

export function generateCredentialSalt(scopeKey: string): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${scopeKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16)}_${hex}`;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function hashCredentialSecret(secret: string, salt: string): Promise<string> {
  const cleanSecret = String(secret || '').trim();
  const cleanSalt = String(salt || '').trim();
  if (!cleanSecret) return '';
  const payload = new TextEncoder().encode(`masjid_rbac_v1:${cleanSalt}:${cleanSecret}`);
  const digestBuffer = await crypto.subtle.digest('SHA-256', payload);
  return Array.from(new Uint8Array(digestBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function createHashedCredentialEntry(
  id: string,
  plainPassword: string,
  scopeKey: string,
  email?: string,
  existingEntry?: Partial<ModuleCredentialHashEntry>,
  fallbackLegacyPass?: string
): Promise<ModuleCredentialHashEntry> {
  const cleanId = String(id || '').trim();
  const cleanPass = String(plainPassword || '').trim();
  const cleanEmail = email ? email.trim().toLowerCase() : existingEntry?.email;

  // 1. New password explicitly provided -> generate fresh salt + SHA-256 hash
  if (cleanPass) {
    const salt = generateCredentialSalt(scopeKey);
    const passHash = await hashCredentialSecret(cleanPass, salt);
    return {
      id: cleanId || existingEntry?.id || scopeKey,
      salt,
      passHash,
      ...(cleanEmail ? { email: cleanEmail } : {}),
    };
  }

  // 2. Password left blank -> preserve existing valid 64-char SHA-256 hash & salt
  if (isValidHashedEntry(existingEntry)) {
    return {
      id: cleanId || existingEntry.id,
      salt: existingEntry.salt,
      passHash: existingEntry.passHash,
      ...(cleanEmail ? { email: cleanEmail } : {}),
    };
  }

  // 3. No valid existing hash, but a saved legacy password exists -> upgrade into salted SHA-256
  const cleanLegacy = String(fallbackLegacyPass || '').trim();
  if (cleanLegacy) {
    const salt = generateCredentialSalt(scopeKey);
    const passHash = await hashCredentialSecret(cleanLegacy, salt);
    return {
      id: cleanId || existingEntry?.id || scopeKey,
      salt,
      passHash,
      ...(cleanEmail ? { email: cleanEmail } : {}),
    };
  }

  // 4. Guarantee a valid 64-char SHA-256 fallback hash so Firestore rules validation always succeeds
  const fallbackScope =
    scopeKey === 'masjid' || scopeKey === 'muawin' || scopeKey === 'madrasa' || scopeKey === 'sadar'
      ? FALLBACK_HASHED_RBAC_ENTRIES[scopeKey]
      : FALLBACK_HASHED_RBAC_ENTRIES.sadar;

  return {
    id: cleanId || existingEntry?.id || fallbackScope.id,
    salt: fallbackScope.salt,
    passHash: fallbackScope.passHash,
    ...(cleanEmail ? { email: cleanEmail } : {}),
  };
}

export async function verifyCredentialEntry(
  inputId: string,
  inputPass: string,
  entry: Partial<ModuleCredentialHashEntry> | undefined | null,
  legacyPlainPass?: string,
  allowedIds?: string[]
): Promise<boolean> {
  const cleanInputId = String(inputId || '').trim().toLowerCase();
  const cleanInputPass = String(inputPass || '').trim();
  if (!cleanInputId || !cleanInputPass) return false;

  const expectedIds = new Set<string>();
  if (entry?.id && entry.id.trim()) {
    expectedIds.add(entry.id.trim().toLowerCase());
  }
  if (Array.isArray(allowedIds)) {
    allowedIds.forEach((alias) => {
      const clean = String(alias || '').trim().toLowerCase();
      if (clean) expectedIds.add(clean);
    });
  }

  if (expectedIds.size === 0 || !expectedIds.has(cleanInputId)) {
    return false;
  }

  if (entry && isValidHashedEntry(entry)) {
    const computed = await hashCredentialSecret(cleanInputPass, entry.salt);
    if (constantTimeEqual(computed.toLowerCase(), entry.passHash.toLowerCase())) {
      return true;
    }
  }

  if (legacyPlainPass && legacyPlainPass.trim().length > 0) {
    return constantTimeEqual(cleanInputPass, legacyPlainPass.trim());
  }

  return false;
}

export type CanonicalFinancialModule = 'jama_masjid' | 'muawineen' | 'madrasa_nizamia';

export function normalizeFinancialModule(folder: FolderType): CanonicalFinancialModule {
  if (folder === 'muawineen') return 'muawineen';
  if (folder === 'madrasa_nizamia') return 'madrasa_nizamia';
  return 'jama_masjid';
}

export interface CredentialVerificationResult {
  matched: boolean;
  tier: RbacTier;
  assignedModule: CanonicalFinancialModule | 'all' | null;
  actorId: string;
  matchedVia?: 'vault' | 'legacy' | 'fallback';
}

async function verifyRoleWithRepair(
  roleKey: 'masjid' | 'muawin' | 'madrasa' | 'sadar',
  inputId: string,
  inputPass: string,
  vaultEntry: Partial<ModuleCredentialHashEntry> | undefined | null,
  legacyEntry: { id?: string; pass?: string } | undefined | null
): Promise<{ matched: boolean; actorId: string; via?: 'vault' | 'legacy' | 'fallback' }> {
  const fallback = FALLBACK_HASHED_RBAC_ENTRIES[roleKey];
  const hasValidVault = isValidHashedEntry(vaultEntry);
  const hasLegacyPass = Boolean(legacyEntry?.pass && legacyEntry.pass.trim().length > 0);

  // 1. Check Firestore SHA-256 Vault first (accepting primary vault ID)
  if (hasValidVault) {
    const vaultAliases =
      vaultEntry.id.trim().toLowerCase() === fallback.id ||
      fallback.legacyAliases.includes(vaultEntry.id.trim().toLowerCase())
        ? [vaultEntry.id, ...fallback.legacyAliases]
        : [vaultEntry.id];
    if (await verifyCredentialEntry(inputId, inputPass, vaultEntry, undefined, vaultAliases)) {
      return { matched: true, actorId: vaultEntry.id, via: 'vault' };
    }
  }

  // 2. Repair compatibility: check saved legacy `settings.credentials` when present
  if (hasLegacyPass && legacyEntry?.id) {
    const legacyAliases =
      fallback.legacyAliases.includes(legacyEntry.id.trim().toLowerCase())
        ? [legacyEntry.id, ...fallback.legacyAliases]
        : [legacyEntry.id];
    if (
      await verifyCredentialEntry(
        inputId,
        inputPass,
        { id: legacyEntry.id },
        legacyEntry.pass,
        legacyAliases
      )
    ) {
      return { matched: true, actorId: legacyEntry.id, via: 'legacy' };
    }
  }

  // 3. Fallback default ONLY when neither a valid custom vault hash nor a custom legacy password exists
  if (!hasValidVault && !hasLegacyPass) {
    if (
      await verifyCredentialEntry(
        inputId,
        inputPass,
        fallback,
        undefined,
        fallback.legacyAliases
      )
    ) {
      return { matched: true, actorId: fallback.id, via: 'fallback' };
    }
  }

  return { matched: false, actorId: '' };
}

/**
 * Verifies submitted Module ID & Password against the 3-tier RBAC vault + repair fallbacks:
 *   1. Admin master credentials  -> tier: 'admin',     assignedModule: 'all'
 *   2. Sadar master credentials  -> tier: 'sadar',     assignedModule: 'all'
 *   3. Target module Khazanchi   -> tier: 'khazanchi', assignedModule: targetModule
 *
 * Strictly prevents cross-module access: Madrasa Khazanchi credentials will NOT
 * unlock Jama Masjid or Muawineen Funding.
 */
export async function verifyRbacModuleCredentials(
  targetFolder: FolderType,
  inputId: string,
  inputPass: string,
  vault: RbacCredentialVault | null | undefined,
  legacyCreds?: {
    admin?: { id?: string; pass?: string };
    sadar?: { id?: string; pass?: string };
    masjid?: { id?: string; pass?: string };
    muawin?: { id?: string; pass?: string };
    madrasa?: { id?: string; pass?: string };
  }
): Promise<CredentialVerificationResult> {
  // 1. Check Admin Master Tier in vault/legacy (server-side /api/auth/admin-verify is checked prior)
  if (vault?.admin && isValidHashedEntry(vault.admin)) {
    if (await verifyCredentialEntry(inputId, inputPass, vault.admin)) {
      return {
        matched: true,
        tier: 'admin',
        assignedModule: 'all',
        actorId: vault.admin.id || 'admin',
        matchedVia: 'vault',
      };
    }
  }

  // 2. Check Sadar Master Tier (Full Financial Access + Security Portal Credential Management)
  const sadarCheck = await verifyRoleWithRepair(
    'sadar',
    inputId,
    inputPass,
    vault?.sadar,
    legacyCreds?.sadar
  );
  if (sadarCheck.matched) {
    return {
      matched: true,
      tier: 'sadar',
      assignedModule: 'all',
      actorId: sadarCheck.actorId || 'sadar',
      matchedVia: sadarCheck.via,
    };
  }

  // 3. Check Target Module Khazanchi Tier (Strictly confined to assigned module)
  if (targetFolder !== 'all') {
    const canonical = normalizeFinancialModule(targetFolder);
    const roleKey: 'masjid' | 'muawin' | 'madrasa' =
      canonical === 'jama_masjid'
        ? 'masjid'
        : canonical === 'muawineen'
          ? 'muawin'
          : 'madrasa';
    const vaultEntry =
      roleKey === 'masjid'
        ? vault?.masjid
        : roleKey === 'muawin'
          ? vault?.muawin
          : vault?.madrasa;
    const legacyEntry =
      roleKey === 'masjid'
        ? legacyCreds?.masjid
        : roleKey === 'muawin'
          ? legacyCreds?.muawin
          : legacyCreds?.madrasa;

    const modCheck = await verifyRoleWithRepair(roleKey, inputId, inputPass, vaultEntry, legacyEntry);
    if (modCheck.matched) {
      return {
        matched: true,
        tier: 'khazanchi',
        assignedModule: canonical,
        actorId: modCheck.actorId || `${canonical}_khazanchi`,
        matchedVia: modCheck.via,
      };
    }
  }

  return {
    matched: false,
    tier: 'viewer',
    assignedModule: null,
    actorId: '',
  };
}

/**
 * Strictly 4-role password map viewable ONLY inside Sadar Security Portal when unlocked by Sadar.
 * Admin credentials are NEVER part of this structure or encrypted payload.
 */
export interface SadarVisiblePasswordMap {
  sadar?: string;
  masjid?: string;
  muawin?: string;
  madrasa?: string;
}

export interface SadarVaultCipherBundle {
  sadarVaultCipher: string;
  sadarVaultIv: string;
  sadarVaultSalt: string;
}

export interface ResolvedSadarSlotPassword {
  value: string;
  source: 'session' | 'vault' | 'default' | 'legacy';
}

export type ResolvedSadarPasswordSet = Record<
  'masjid' | 'muawin' | 'madrasa' | 'sadar',
  ResolvedSadarSlotPassword | null
>;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function deriveSadarAesKey(sadarPassword: string, saltBytes: Uint8Array): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(`sadar_vault_v1:${sadarPassword.trim()}`),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts ONLY { sadar, masjid, muawin, madrasa } using PBKDF2 (100k SHA-256) + AES-256-GCM
 * keyed by Sadar's verified password. Admin credentials are strictly excluded.
 */
export async function encryptSadarPasswordVault(
  passwords: SadarVisiblePasswordMap,
  sadarPassword: string
): Promise<SadarVaultCipherBundle | null> {
  const cleanKey = String(sadarPassword || '').trim();
  if (!cleanKey || typeof crypto === 'undefined' || !crypto.subtle) return null;

  // Strictly pick only the 4 permitted roles — never serialize admin or extraneous keys
  const sanitizedPayload: SadarVisiblePasswordMap = {};
  if (typeof passwords.sadar === 'string' && passwords.sadar.trim()) {
    sanitizedPayload.sadar = passwords.sadar.trim();
  }
  if (typeof passwords.masjid === 'string' && passwords.masjid.trim()) {
    sanitizedPayload.masjid = passwords.masjid.trim();
  }
  if (typeof passwords.muawin === 'string' && passwords.muawin.trim()) {
    sanitizedPayload.muawin = passwords.muawin.trim();
  }
  if (typeof passwords.madrasa === 'string' && passwords.madrasa.trim()) {
    sanitizedPayload.madrasa = passwords.madrasa.trim();
  }

  const salt = new Uint8Array(16);
  const iv = new Uint8Array(12);
  crypto.getRandomValues(salt);
  crypto.getRandomValues(iv);

  const aesKey = await deriveSadarAesKey(cleanKey, salt);
  const encoded = new TextEncoder().encode(JSON.stringify(sanitizedPayload));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
    aesKey,
    encoded
  );

  return {
    sadarVaultCipher: bytesToBase64(new Uint8Array(cipherBuffer)),
    sadarVaultIv: bytesToBase64(iv),
    sadarVaultSalt: bytesToBase64(salt),
  };
}

/**
 * Decrypts Sadar's 4-role password bundle using Sadar's in-memory verified password.
 * Returns null if no encrypted bundle exists or if the key does not match.
 */
export async function decryptSadarPasswordVault(
  vault: Pick<RbacCredentialVault, 'sadarVaultCipher' | 'sadarVaultIv' | 'sadarVaultSalt'> | null | undefined,
  sadarPassword: string
): Promise<SadarVisiblePasswordMap | null> {
  const cleanKey = String(sadarPassword || '').trim();
  if (
    !cleanKey ||
    !vault?.sadarVaultCipher ||
    !vault?.sadarVaultIv ||
    !vault?.sadarVaultSalt ||
    typeof crypto === 'undefined' ||
    !crypto.subtle
  ) {
    return null;
  }

  try {
    const salt = base64ToBytes(vault.sadarVaultSalt);
    const iv = base64ToBytes(vault.sadarVaultIv);
    const cipherBytes = base64ToBytes(vault.sadarVaultCipher);
    const aesKey = await deriveSadarAesKey(cleanKey, salt);
    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      aesKey,
      cipherBytes.buffer as ArrayBuffer
    );
    const parsed = JSON.parse(new TextDecoder().decode(plainBuffer)) as Record<string, unknown>;
    const result: SadarVisiblePasswordMap = {};
    if (typeof parsed.sadar === 'string' && parsed.sadar.trim()) result.sadar = parsed.sadar.trim();
    if (typeof parsed.masjid === 'string' && parsed.masjid.trim()) result.masjid = parsed.masjid.trim();
    if (typeof parsed.muawin === 'string' && parsed.muawin.trim()) result.muawin = parsed.muawin.trim();
    if (typeof parsed.madrasa === 'string' && parsed.madrasa.trim()) result.madrasa = parsed.madrasa.trim();
    return result;
  } catch {
    return null;
  }
}

async function doesCandidateMatchRole(
  roleKey: 'masjid' | 'muawin' | 'madrasa' | 'sadar',
  candidatePass: string,
  vaultEntry: Partial<ModuleCredentialHashEntry> | undefined | null,
  legacyPlainPass?: string
): Promise<boolean> {
  const cleanCandidate = String(candidatePass || '').trim();
  if (!cleanCandidate) return false;

  if (vaultEntry && isValidHashedEntry(vaultEntry)) {
    const computed = await hashCredentialSecret(cleanCandidate, vaultEntry.salt);
    if (constantTimeEqual(computed.toLowerCase(), vaultEntry.passHash.toLowerCase())) {
      return true;
    }
    return false;
  }

  if (legacyPlainPass && legacyPlainPass.trim().length > 0) {
    return constantTimeEqual(cleanCandidate, legacyPlainPass.trim());
  }

  const fallback = FALLBACK_HASHED_RBAC_ENTRIES[roleKey];
  const fallbackComputed = await hashCredentialSecret(cleanCandidate, fallback.salt);
  return constantTimeEqual(fallbackComputed.toLowerCase(), fallback.passHash.toLowerCase());
}

/**
 * Resolves the verified active passwords for Sadar and the 3 Khazanchis ONLY after Sadar authenticates:
 * 1. Sadar's own active password is known from the current verified Sadar login session.
 * 2. Decrypts `sadarVaultCipher` (if present) and cryptographically verifies each slot against its live hash.
 * 3. For any slot still using the built-in default fallback or a legacy settings password, verifies & displays it.
 * 4. For any older one-way custom hash not yet saved in `sadarVaultCipher`, returns null so the UI prompts a one-time save.
 * Strictly NEVER resolves or returns Admin credentials.
 */
export async function resolveSadarVisiblePasswords(
  sadarSessionPassword: string,
  vault: RbacCredentialVault | null | undefined,
  legacyCreds?: {
    sadar?: { id?: string; pass?: string };
    masjid?: { id?: string; pass?: string };
    muawin?: { id?: string; pass?: string };
    madrasa?: { id?: string; pass?: string };
  }
): Promise<ResolvedSadarPasswordSet> {
  const cleanSession = String(sadarSessionPassword || '').trim();
  const emptyResult: ResolvedSadarPasswordSet = {
    masjid: null,
    muawin: null,
    madrasa: null,
    sadar: null,
  };
  if (!cleanSession) return emptyResult;

  const decrypted = await decryptSadarPasswordVault(vault, cleanSession);

  const roles: Array<'masjid' | 'muawin' | 'madrasa' | 'sadar'> = [
    'masjid',
    'muawin',
    'madrasa',
    'sadar',
  ];

  const resolved: ResolvedSadarPasswordSet = { ...emptyResult };

  for (const roleKey of roles) {
    const vaultEntry = vault?.[roleKey];
    const legacyPass = legacyCreds?.[roleKey]?.pass?.trim() || '';

    // 1. Sadar's own verified login password from this active session
    if (roleKey === 'sadar') {
      if (await doesCandidateMatchRole('sadar', cleanSession, vaultEntry, legacyPass)) {
        resolved.sadar = { value: cleanSession, source: 'session' };
        continue;
      }
    }

    // 2. Decrypted from Sadar's AES-256-GCM vault (verified against live hash so stale values never display)
    const decryptedVal = decrypted?.[roleKey]?.trim();
    if (decryptedVal && (await doesCandidateMatchRole(roleKey, decryptedVal, vaultEntry, legacyPass))) {
      resolved[roleKey] = { value: decryptedVal, source: 'vault' };
      continue;
    }

    // 3. Built-in default slot candidate (verified cryptographically against active hash)
    const defaultCandidate = `${roleKey}123`;
    if (await doesCandidateMatchRole(roleKey, defaultCandidate, vaultEntry, legacyPass)) {
      resolved[roleKey] = { value: defaultCandidate, source: 'default' };
      continue;
    }

    // 4. Saved legacy password fallback (verified against active role slot)
    if (legacyPass && (await doesCandidateMatchRole(roleKey, legacyPass, vaultEntry, legacyPass))) {
      resolved[roleKey] = { value: legacyPass, source: 'legacy' };
      continue;
    }

    resolved[roleKey] = null;
  }

  return resolved;
}

