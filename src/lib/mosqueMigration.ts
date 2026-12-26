import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, getDocWithRetry, sanitizeForFirestore } from './firebase';
import {
  ActiveFolderConfig,
  MigrationStatus,
  MosqueProfile,
  MosqueSettings,
  OrganizationProfile,
  OrgFolderId,
  OrgMemberProfile,
  OrgRole,
  PublicPortalPointer,
  RbacCredentialVault,
  RolePinConfig,
} from '../types';
import { initialMosqueSettings } from './seedData';
import { createHashedCredentialEntry, encryptSadarPasswordVault } from './rbacCrypto';

export const PRIMARY_OWNER_EMAIL = 'r15anwarul80@gmail.com';
export const SHARED_COMMUNITY_EMAIL = 'jamamasjiddaharpur@gmail.com';
export const SHARED_COMMUNITY_INIT_SALT = 'dahrpur_community_reader_v1';
export const SHARED_COMMUNITY_INIT_HASH =
  '4c496291c0710903dd9e16c8dce2c0433a463150df6e08edb3cd1a23ed1089e5';
export const DEFAULT_DAHRPUR_ORG_CODE = 'DAHRPUR-786';

export interface SharedCommunityAccessDoc {
  mosqueId: string;
  orgId: string;
  activeEmail: string;
  previousEmail?: string;
  activeUid?: string;
  updatedAt: string;
}

export function isSharedCommunityEmail(
  email?: string | null,
  activeSharedEmailOverride?: string | null
): boolean {
  const clean = String(email || '').trim().toLowerCase();
  if (!clean) return false;
  const activeTarget = String(activeSharedEmailOverride || SHARED_COMMUNITY_EMAIL)
    .trim()
    .toLowerCase();
  return clean === activeTarget;
}

/**
 * Fetches the authenticated-only /shared_community_access/default_mosque document.
 * Returns null gracefully if the doc does not exist yet or if the current user is not
 * the shared community login or primary owner.
 */
const ORG_BOOTSTRAP_CACHE_PREFIX = 'muawineen_org_bootstrap_cache_v1_';

export interface CachedOrgBootstrap {
  org: OrganizationProfile;
  member: OrgMemberProfile;
  mosqueProfile: MosqueProfile;
  savedAt: string;
}

export function saveOrgBootstrapCache(
  uid: string,
  data: { org: OrganizationProfile; member: OrgMemberProfile; mosqueProfile: MosqueProfile }
): void {
  if (!uid || typeof localStorage === 'undefined') return;
  try {
    const payload: CachedOrgBootstrap = {
      org: data.org,
      member: data.member,
      mosqueProfile: data.mosqueProfile,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(`${ORG_BOOTSTRAP_CACHE_PREFIX}${uid}`, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or privacy restrictions
  }
}

export function loadOrgBootstrapCache(uid: string): CachedOrgBootstrap | null {
  if (!uid || typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${ORG_BOOTSTRAP_CACHE_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedOrgBootstrap>;
    if (!parsed?.org?.orgId || !parsed?.org?.legacyMosqueId || !parsed?.member?.uid || !parsed?.mosqueProfile?.mosqueId) {
      return null;
    }
    return parsed as CachedOrgBootstrap;
  } catch {
    return null;
  }
}

export async function fetchSharedCommunityAccess(): Promise<SharedCommunityAccessDoc | null> {
  try {
    const snap = await getDocWithRetry(doc(db, 'shared_community_access', 'default_mosque'), 2);
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<SharedCommunityAccessDoc>;
    if (!data?.mosqueId || !data?.orgId || !data?.activeEmail) return null;
    return {
      mosqueId: String(data.mosqueId),
      orgId: String(data.orgId),
      activeEmail: String(data.activeEmail).trim().toLowerCase(),
      previousEmail: data.previousEmail ? String(data.previousEmail).trim().toLowerCase() : undefined,
      activeUid: data.activeUid ? String(data.activeUid) : undefined,
      updatedAt: String(data.updatedAt || ''),
    };
  } catch {
    return null;
  }
}

/**
 * All static/hardcoded PIN values have been removed.
 * Authentication uses per-user salted SHA-256 `pinHash` stored in
 * `/organizations/{orgId}/members/{uid}`.
 */
export const DEFAULT_ROLE_PINS: RolePinConfig = {
  pinLength: 4,
  publicPin: '',
  treasurerPin: '',
  adminPin: '',
  sadarPin: '',
  masjidTreasurerPin: '',
  muawinTreasurerPin: '',
  madrasaTreasurerPin: '',
};

export const DEFAULT_ACTIVE_FOLDERS: ActiveFolderConfig = {
  jama_masjid: true,
  muawineen: true,
  madrasa_nizamia: true,
};

export const ALL_ORG_FOLDERS: OrgFolderId[] = ['masjid', 'muawineen', 'madrassa_nizamia'];

export interface MosqueSignupBootstrap {
  nameEnglish?: string;
  nameUrdu?: string;
  nameHindi?: string;
  city?: string;
  mobile?: string;
  email?: string;
  displayName?: string;
  joinOrgCode?: string;
  defaultCurrency?: 'INR' | 'PKR' | 'USD' | 'SAR' | 'AED' | 'BDT';
  activeFolders?: ActiveFolderConfig;
  /** Master credentials established during entity registration */
  sadarMasterId?: string;
  sadarMasterPass?: string;
  /** Optional initial Khazanchi credentials established during registration */
  masjidKhazanchiId?: string;
  masjidKhazanchiPass?: string;
  muawinKhazanchiId?: string;
  muawinKhazanchiPass?: string;
  madrasaKhazanchiId?: string;
  madrasaKhazanchiPass?: string;
}

export async function provisionRbacVaultForMosque(
  mosqueId: string,
  signupInfo: MosqueSignupBootstrap | undefined,
  ownerEmail: string,
  isPrimaryOwner: boolean
): Promise<void> {
  const vaultRef = doc(db, 'mosques', mosqueId, 'rbac_credentials', 'vault');
  const existingSnap = await getDoc(vaultRef).catch(() => null);
  const existing = existingSnap?.exists() ? (existingSnap.data() as Partial<RbacCredentialVault>) : undefined;

  const hasAllValidHashes = Boolean(
    existing?.sadar?.passHash &&
      existing.sadar.passHash.length === 64 &&
      existing?.masjid?.passHash &&
      existing.masjid.passHash.length === 64 &&
      existing?.muawin?.passHash &&
      existing.muawin.passHash.length === 64 &&
      existing?.madrasa?.passHash &&
      existing.madrasa.passHash.length === 64
  );

  const hasExplicitSignupCreds = Boolean(
    signupInfo?.sadarMasterPass ||
      signupInfo?.masjidKhazanchiPass ||
      signupInfo?.muawinKhazanchiPass ||
      signupInfo?.madrasaKhazanchiPass
  );

  // Never overwrite an already-valid vault unless explicit signup credentials were provided
  if (hasAllValidHashes && !hasExplicitSignupCreds) {
    return;
  }

  // Read any legacy saved credentials from settings/general so existing saved passwords are preserved
  let legacyCreds: MosqueSettings['credentials'] | undefined;
  try {
    const settingsSnap = await getDoc(doc(db, 'mosques', mosqueId, 'settings', 'general'));
    if (settingsSnap.exists()) {
      legacyCreds = (settingsSnap.data() as Partial<MosqueSettings>).credentials;
    }
  } catch {
    // ignore if settings doc does not exist yet
  }

  const nowIso = new Date().toISOString();
  const sadarId = (signupInfo?.sadarMasterId || existing?.sadar?.id || legacyCreds?.sadar?.id || 'sadar').trim();
  const sadarPass = (signupInfo?.sadarMasterPass || '').trim();
  const masjidId = (signupInfo?.masjidKhazanchiId || existing?.masjid?.id || legacyCreds?.masjid?.id || 'masjid').trim();
  const masjidPass = (signupInfo?.masjidKhazanchiPass || '').trim();
  const muawinId = (signupInfo?.muawinKhazanchiId || existing?.muawin?.id || legacyCreds?.muawin?.id || 'muawin').trim();
  const muawinPass = (signupInfo?.muawinKhazanchiPass || '').trim();
  const madrasaId = (signupInfo?.madrasaKhazanchiId || existing?.madrasa?.id || legacyCreds?.madrasa?.id || 'madrasa').trim();
  const madrasaPass = (signupInfo?.madrasaKhazanchiPass || '').trim();

  const [sadarEntry, masjidEntry, muawinEntry, madrasaEntry] = await Promise.all([
    createHashedCredentialEntry(
      sadarId,
      sadarPass,
      'sadar',
      ownerEmail || existing?.sadar?.email || legacyCreds?.sadar?.email,
      existing?.sadar,
      legacyCreds?.sadar?.pass
    ),
    createHashedCredentialEntry(
      masjidId,
      masjidPass,
      'masjid',
      existing?.masjid?.email || legacyCreds?.masjid?.email,
      existing?.masjid,
      legacyCreds?.masjid?.pass
    ),
    createHashedCredentialEntry(
      muawinId,
      muawinPass,
      'muawin',
      existing?.muawin?.email || legacyCreds?.muawin?.email,
      existing?.muawin,
      legacyCreds?.muawin?.pass
    ),
    createHashedCredentialEntry(
      madrasaId,
      madrasaPass,
      'madrasa',
      existing?.madrasa?.email || legacyCreds?.madrasa?.email,
      existing?.madrasa,
      legacyCreds?.madrasa?.pass
    ),
  ]);

  // Encrypt ONLY Sadar + 3 Khazanchis with Sadar's password (Admin strictly excluded)
  const effectiveSadarPass = sadarPass || (legacyCreds?.sadar?.pass || '').trim();
  const sadarCipherBundle = effectiveSadarPass
    ? await encryptSadarPasswordVault(
        {
          sadar: effectiveSadarPass,
          masjid: masjidPass || (legacyCreds?.masjid?.pass || '').trim() || undefined,
          muawin: muawinPass || (legacyCreds?.muawin?.pass || '').trim() || undefined,
          madrasa: madrasaPass || (legacyCreds?.madrasa?.pass || '').trim() || undefined,
        },
        effectiveSadarPass
      )
    : null;

  const vaultDoc: RbacCredentialVault = sanitizeForFirestore({
    mosqueId,
    ...(existing?.admin?.passHash && existing.admin.passHash.length === 64 ? { admin: existing.admin } : {}),
    sadar: sadarEntry,
    masjid: masjidEntry,
    muawin: muawinEntry,
    madrasa: madrasaEntry,
    ...(sadarCipherBundle
      ? sadarCipherBundle
      : existing?.sadarVaultCipher && existing?.sadarVaultIv && existing?.sadarVaultSalt
        ? {
            sadarVaultCipher: existing.sadarVaultCipher,
            sadarVaultIv: existing.sadarVaultIv,
            sadarVaultSalt: existing.sadarVaultSalt,
          }
        : {}),
    updatedByRole: isPrimaryOwner ? 'admin' : 'sadar',
    updatedAt: nowIso,
  }) as RbacCredentialVault;

  await setDoc(vaultRef, vaultDoc, { merge: true });
}

export async function publishPublicPortalPointer(
  mosqueId: string,
  orgId: string,
  profile: MosqueProfile
): Promise<void> {
  try {
    const pointerRef = doc(db, 'public_portal', 'default_mosque');
    const nameEnglish = profile.nameEnglish || 'Jama Masjid Dahrpur';
    const nameUrdu = profile.nameUrdu || profile.nameEnglish || 'جامع مسجد ڈہرپور';
    const nameHindi = profile.nameHindi || profile.nameEnglish || 'जामा मस्जिद डहरपुर';
    const city = profile.city || 'Dahrpur';

    const existingSnap = await getDoc(pointerRef).catch(() => null);
    if (existingSnap?.exists()) {
      const ex = existingSnap.data() as Partial<PublicPortalPointer>;
      if (
        ex.mosqueId === mosqueId &&
        ex.orgId === orgId &&
        ex.nameEnglish === nameEnglish &&
        ex.nameUrdu === nameUrdu &&
        ex.nameHindi === nameHindi &&
        ex.city === city
      ) {
        return;
      }
    }

    const pointer: PublicPortalPointer = sanitizeForFirestore({
      mosqueId,
      orgId,
      nameEnglish,
      nameUrdu,
      nameHindi,
      city,
      updatedAt: new Date().toISOString(),
    }) as PublicPortalPointer;
    await setDoc(pointerRef, pointer, { merge: true });
  } catch (err) {
    console.warn('Public portal pointer sync notice:', err);
  }
}

const LEGACY_SUBCOLS_TO_PURGE = [
  'settings',
  'transactions',
  'muawineen',
  'members',
  'announcements',
  'deleted_transactions',
  'cash_book_archives',
  'audit_logs',
  'security',
] as const;

export function normalizeOrgCode(raw: string): string {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

function generateOrgCodeFromName(nameEnglish: string, uid: string): string {
  const slug = String(nameEnglish || 'MASJID')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .slice(0, 8) || 'MASJID';
  const suffix = uid.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4) || '1001';
  return `${slug}-${suffix}`;
}

function isMadinaMasjidNayaRecord(id: string, data: Record<string, any>): boolean {
  const haystack = [
    id,
    data?.code,
    data?.nameEnglish,
    data?.nameUrdu,
    data?.nameHindi,
    data?.mosqueNameEnglish,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return (
    haystack.includes('madina masjid naya') ||
    (haystack.includes('madina') && haystack.includes('naya')) ||
    haystack.includes('مدینہ مسجد نیا') ||
    haystack.includes('मदीना मस्जिद नया')
  );
}

async function copyCollectionIfMissing(
  sourceColPath: string,
  targetMosqueId: string,
  targetSubCol: string,
  transform?: (docId: string, data: Record<string, any>) => Record<string, any>
): Promise<number> {
  let copied = 0;
  try {
    const [srcSnap, dstSnap] = await Promise.all([
      getDocs(collection(db, sourceColPath)),
      getDocs(collection(db, 'mosques', targetMosqueId, targetSubCol)),
    ]);

    const existingIds = new Set<string>();
    dstSnap.forEach((d) => existingIds.add(d.id));

    const toCopy: Array<{ id: string; payload: Record<string, any> }> = [];
    srcSnap.forEach((docSnap) => {
      if (existingIds.has(docSnap.id)) return;
      const raw = docSnap.data() as Record<string, any>;
      const payload = transform ? transform(docSnap.id, raw) : { ...raw, id: docSnap.id };
      toCopy.push({ id: docSnap.id, payload: sanitizeForFirestore(payload) });
    });

    const CHUNK_SIZE = 300;
    for (let i = 0; i < toCopy.length; i += CHUNK_SIZE) {
      const chunk = toCopy.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const item of chunk) {
        const ref = doc(db, 'mosques', targetMosqueId, targetSubCol, item.id);
        batch.set(ref, item.payload, { merge: true });
      }
      await batch.commit();
      copied += chunk.length;
    }
  } catch (err) {
    console.warn(`Migration notice for ${sourceColPath} -> ${targetSubCol}:`, err);
  }
  return copied;
}

export async function purgeMadinaMasjidNayaFromFirestore(): Promise<number> {
  let deletedCount = 0;
  try {
    const tenantsSnap = await getDocs(collection(db, 'tenants'));
    for (const tenantDoc of tenantsSnap.docs) {
      const data = tenantDoc.data() as Record<string, any>;
      if (!isMadinaMasjidNayaRecord(tenantDoc.id, data)) continue;

      for (const sub of LEGACY_SUBCOLS_TO_PURGE) {
        try {
          const subSnap = await getDocs(collection(db, 'tenants', tenantDoc.id, sub));
          if (!subSnap.empty) {
            const CHUNK = 300;
            for (let i = 0; i < subSnap.docs.length; i += CHUNK) {
              const batch = writeBatch(db);
              for (const subDoc of subSnap.docs.slice(i, i + CHUNK)) {
                batch.delete(subDoc.ref);
              }
              await batch.commit();
            }
          }
        } catch {
          // Ignore empty or non-existent subcollections
        }
      }

      await deleteDoc(tenantDoc.ref);
      deletedCount += 1;
    }
  } catch (err) {
    console.warn('Madina Masjid Naya cleanup notice:', err);
  }
  return deletedCount;
}

/**
 * Ensures `/mosques/{mosqueId}` and `/mosques/{mosqueId}/settings/general` exist
 * without storing any hardcoded PIN values.
 * Preserves all existing Jama Masjid Dahrpur records intact.
 */
export async function ensureMosqueProfileAndMigrate(
  user: User,
  signupInfo?: MosqueSignupBootstrap,
  forceVerifyLegacy: boolean = false
): Promise<{ profile: MosqueProfile; status: MigrationStatus }> {
  const mosqueId = user.uid;
  const userEmail = (signupInfo?.email || user.email || '').trim().toLowerCase();
  const userPhone = (signupInfo?.mobile || user.phoneNumber || '').trim();
  const isPrimaryOwner = userEmail === PRIMARY_OWNER_EMAIL;
  const nowIso = new Date().toISOString();

  const profileRef = doc(db, 'mosques', mosqueId);
  const settingsRef = doc(db, 'mosques', mosqueId, 'settings', 'general');

  const existingProfileSnap = await getDocWithRetry(profileRef);
  const existingProfile = existingProfileSnap.exists()
    ? (existingProfileSnap.data() as MosqueProfile)
    : null;

  const needsMigration =
    isPrimaryOwner &&
    (forceVerifyLegacy ||
      !existingProfile ||
      !existingProfile.migratedFromLegacy ||
      !existingProfile.cleanedMadinaMasjidNaya);

  if (needsMigration) {
    let legacySettings: Partial<MosqueSettings> = {};
    try {
      const legacySetSnap = await getDoc(doc(db, 'mosque_settings', 'general'));
      if (legacySetSnap.exists()) {
        legacySettings = legacySetSnap.data() as Partial<MosqueSettings>;
      }
    } catch {}

    const existingNewSettingsSnap = await getDocWithRetry(settingsRef);
    const existingNewSettings = existingNewSettingsSnap.exists()
      ? (existingNewSettingsSnap.data() as Partial<MosqueSettings>)
      : {};

    const mergedActiveFolders: ActiveFolderConfig = {
      jama_masjid: true,
      muawineen: existingNewSettings.activeFolders?.muawineen !== false,
      madrasa_nizamia: existingNewSettings.activeFolders?.madrasa_nizamia !== false,
    };

    const mergedSettings: MosqueSettings = sanitizeForFirestore({
      ...initialMosqueSettings,
      ...legacySettings,
      ...existingNewSettings,
      mosqueNameUrdu: 'جامع مسجد ڈہرپور',
      mosqueNameHindi: 'जामा मस्जिद डहरपुर',
      mosqueNameEnglish: 'Jama Masjid Dahrpur',
      jamaMasjidTitleUrdu:
        existingNewSettings.jamaMasjidTitleUrdu || legacySettings.jamaMasjidTitleUrdu || 'جامع مسجد ڈہرپور',
      jamaMasjidTitleHindi:
        existingNewSettings.jamaMasjidTitleHindi || legacySettings.jamaMasjidTitleHindi || 'जामा मस्जिद डहरपुर',
      jamaMasjidTitleEnglish:
        existingNewSettings.jamaMasjidTitleEnglish || legacySettings.jamaMasjidTitleEnglish || 'Jama Masjid Dahrpur',
      address: existingNewSettings.address || legacySettings.address || 'Dahrpur',
      primaryEmail: existingNewSettings.primaryEmail || userEmail || PRIMARY_OWNER_EMAIL,
      primaryPhone: existingNewSettings.primaryPhone || userPhone || '',
      rolePins: DEFAULT_ROLE_PINS,
      activeFolders: mergedActiveFolders,
      memberPinLength: 4,
      updatedAt: nowIso,
    }) as MosqueSettings;

    await setDoc(settingsRef, mergedSettings, { merge: true });

    const [txCount, memberCount, annCount, deletedTxCount, archiveCount] = await Promise.all([
      copyCollectionIfMissing('transactions', mosqueId, 'transactions', (id, d) => ({
        ...d,
        id,
        type: d.type === 'expense' ? 'expense' : 'income',
        amount: Number(d.amount || 0),
        date: String(d.date || d.createdAt || nowIso.slice(0, 10)),
        donorOrPayeeName: String(d.donorOrPayeeName || 'Donor'),
        createdAt: String(d.createdAt || nowIso),
        updatedAt: String(d.updatedAt || d.createdAt || nowIso),
      })),
      copyCollectionIfMissing('muawineen', mosqueId, 'members', (id, d) => ({
        ...d,
        id,
        name: String(d.name || 'Member'),
        monthlyPledge: Number(d.monthlyPledge || 0),
        status: d.status === 'inactive' ? 'inactive' : 'active',
        createdAt: String(d.createdAt || nowIso),
        updatedAt: String(d.updatedAt || d.createdAt || nowIso),
      })),
      copyCollectionIfMissing('announcements', mosqueId, 'announcements', (id, d) => ({
        id,
        titleUrdu: String(d.titleUrdu || d.titleUr || d.titleEnglish || d.titleEn || 'اعلان').slice(0, 200),
        titleHindi: String(d.titleHindi || d.titleHi || d.titleEnglish || d.titleEn || 'सूचना').slice(0, 200),
        titleEnglish: String(d.titleEnglish || d.titleEn || d.titleUrdu || d.titleUr || 'Announcement').slice(0, 200),
        messageUrdu: String(d.messageUrdu || d.bodyUr || d.messageEnglish || d.bodyEn || 'تفصیل').slice(0, 1200),
        messageHindi: String(d.messageHindi || d.bodyHi || d.messageEnglish || d.bodyEn || 'विवरण').slice(0, 1200),
        messageEnglish: String(d.messageEnglish || d.bodyEn || d.messageUrdu || d.bodyUr || 'Notice').slice(0, 1200),
        priority: d.priority === 'urgent' || d.priority === 'important' ? d.priority : 'general',
        pinned: Boolean(d.pinned),
        active: d.active !== false,
        expiresAt: typeof d.expiresAt === 'string' ? d.expiresAt : undefined,
        authorName: String(d.authorName || d.createdByLabel || 'Committee').slice(0, 120),
        authorRole: String(d.authorRole || d.createdByRole || 'sadar').slice(0, 40),
        createdAt: String(d.createdAt || nowIso),
        updatedAt: String(d.updatedAt || d.createdAt || nowIso),
      })),
      copyCollectionIfMissing('deleted_transactions', mosqueId, 'deleted_transactions'),
      copyCollectionIfMissing('cash_book_archives', mosqueId, 'cash_book_archives'),
    ]);

    const deletedMadinaCount = await purgeMadinaMasjidNayaFromFirestore();

    const profile: MosqueProfile = sanitizeForFirestore({
      mosqueId,
      nameUrdu: 'جامع مسجد ڈہرپور',
      nameHindi: 'जामा मस्जिद डहरपुर',
      nameEnglish: 'Jama Masjid Dahrpur',
      city: 'Dahrpur',
      primaryEmail: existingProfile?.primaryEmail || userEmail || PRIMARY_OWNER_EMAIL,
      primaryPhone: existingProfile?.primaryPhone || userPhone || '',
      migratedFromLegacy: true,
      cleanedMadinaMasjidNaya: true,
      migratedCounts: {
        transactions: (existingProfile?.migratedCounts?.transactions || 0) + txCount,
        members: (existingProfile?.migratedCounts?.members || 0) + memberCount,
        announcements: (existingProfile?.migratedCounts?.announcements || 0) + annCount,
        deletedTransactions: (existingProfile?.migratedCounts?.deletedTransactions || 0) + deletedTxCount,
        archives: (existingProfile?.migratedCounts?.archives || 0) + archiveCount,
      },
      createdAt: existingProfile?.createdAt || nowIso,
      updatedAt: nowIso,
    }) as MosqueProfile;

    await setDoc(profileRef, profile, { merge: true });

    return {
      profile,
      status: {
        running: false,
        completed: true,
        migratedTransactions: txCount,
        migratedMembers: memberCount,
        migratedAnnouncements: annCount,
        deletedMadinaCount,
      },
    };
  }

  if (existingProfile) {
    const setSnap = await getDocWithRetry(settingsRef);
    if (!setSnap.exists()) {
      const bootstrapSettings: MosqueSettings = sanitizeForFirestore({
        ...initialMosqueSettings,
        mosqueNameUrdu: existingProfile.nameUrdu || existingProfile.nameEnglish,
        mosqueNameHindi: existingProfile.nameHindi || existingProfile.nameEnglish,
        mosqueNameEnglish: existingProfile.nameEnglish,
        jamaMasjidTitleUrdu: existingProfile.nameUrdu || existingProfile.nameEnglish,
        jamaMasjidTitleHindi: existingProfile.nameHindi || existingProfile.nameEnglish,
        jamaMasjidTitleEnglish: existingProfile.nameEnglish,
        address: existingProfile.city || '',
        primaryEmail: existingProfile.primaryEmail || userEmail || '',
        primaryPhone: existingProfile.primaryPhone || userPhone || '',
        rolePins: DEFAULT_ROLE_PINS,
        activeFolders: DEFAULT_ACTIVE_FOLDERS,
        memberPinLength: 4,
        updatedAt: nowIso,
      }) as MosqueSettings;
      await setDoc(settingsRef, bootstrapSettings, { merge: true });
    }
    return {
      profile: existingProfile,
      status: {
        running: false,
        completed: true,
        migratedTransactions: existingProfile.migratedCounts?.transactions || 0,
        migratedMembers: existingProfile.migratedCounts?.members || 0,
        migratedAnnouncements: existingProfile.migratedCounts?.announcements || 0,
        deletedMadinaCount: 0,
      },
    };
  }

  const fallbackName =
    signupInfo?.nameEnglish?.trim() ||
    (user.displayName ? `${user.displayName} Masjid` : userPhone ? `Masjid (${userPhone.slice(-4)})` : 'My Masjid');
  const newProfile: MosqueProfile = sanitizeForFirestore({
    mosqueId,
    nameUrdu: signupInfo?.nameUrdu?.trim() || fallbackName,
    nameHindi: signupInfo?.nameHindi?.trim() || fallbackName,
    nameEnglish: fallbackName,
    city: signupInfo?.city?.trim() || '',
    primaryEmail: userEmail || '',
    primaryPhone: userPhone || '',
    migratedFromLegacy: false,
    cleanedMadinaMasjidNaya: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  }) as MosqueProfile;

  const newSettings: MosqueSettings = sanitizeForFirestore({
    ...initialMosqueSettings,
    mosqueNameUrdu: newProfile.nameUrdu,
    mosqueNameHindi: newProfile.nameHindi,
    mosqueNameEnglish: newProfile.nameEnglish,
    jamaMasjidTitleUrdu: newProfile.nameUrdu,
    jamaMasjidTitleHindi: newProfile.nameHindi,
    jamaMasjidTitleEnglish: newProfile.nameEnglish,
    address: newProfile.city,
    phone: userPhone || '',
    primaryEmail: userEmail || '',
    primaryPhone: userPhone || '',
    defaultCurrency: signupInfo?.defaultCurrency || initialMosqueSettings.defaultCurrency,
    rolePins: DEFAULT_ROLE_PINS,
    activeFolders: signupInfo?.activeFolders || DEFAULT_ACTIVE_FOLDERS,
    memberPinLength: 4,
    updatedAt: nowIso,
  }) as MosqueSettings;

  await setDoc(profileRef, newProfile);
  await setDoc(settingsRef, newSettings);

  return {
    profile: newProfile,
    status: {
      running: false,
      completed: true,
      migratedTransactions: 0,
      migratedMembers: 0,
      migratedAnnouncements: 0,
      deletedMadinaCount: 0,
    },
  };
}

/**
 * Resolves or bootstraps the user's RBAC Organization (`/organizations/{orgId}`) and
 * member profile (`/organizations/{orgId}/members/{uid}`), while preserving existing
 * `/mosques/{mosqueId}` records intact.
 */
export async function ensureOrganizationAndMember(
  user: User,
  signupInfo?: MosqueSignupBootstrap,
  forceVerifyLegacy: boolean = false
): Promise<{
  org: OrganizationProfile;
  member: OrgMemberProfile;
  mosqueProfile: MosqueProfile;
  status: MigrationStatus;
}> {
  const uid = user.uid;
  const nowIso = new Date().toISOString();
  const userEmail = (signupInfo?.email || user.email || '').trim().toLowerCase();
  const userMobile = (signupInfo?.mobile || user.phoneNumber || '').trim();
  const displayName = (signupInfo?.displayName || user.displayName || '').trim();
  const isPrimaryOwner = userEmail === PRIMARY_OWNER_EMAIL;
  const sharedAccess = await fetchSharedCommunityAccess();
  const isSharedReader = sharedAccess
    ? Boolean(
        !isPrimaryOwner &&
          (sharedAccess.activeEmail === userEmail ||
            (sharedAccess.activeUid && sharedAccess.activeUid === uid))
      )
    : isSharedCommunityEmail(userEmail);

  const userOrgRef = doc(db, 'user_orgs', uid);

  // Case 0: Shared Community Read-Only Account (default jamamasjiddaharpur@gmail.com OR rotated email)
  // Always binds directly to the live Jama Masjid Dahrpur workspace as a strict read-only 'member'
  // (assignedFolders: []) and NEVER creates a blank duplicate mosque.
  if (isSharedReader) {
    let targetOrgId = sharedAccess?.orgId || '';
    let targetMosqueId = sharedAccess?.mosqueId || '';
    let fallbackNameEn = 'Jama Masjid Dahrpur';
    let fallbackNameUr = 'جامع مسجد ڈہرپور';
    let fallbackNameHi = 'जामा मस्जिद डहरपुर';
    let fallbackCity = 'Dahrpur';

    try {
      const pointerSnap = await getDocWithRetry(doc(db, 'public_portal', 'default_mosque'), 2);
      if (pointerSnap.exists()) {
        const ptr = pointerSnap.data() as PublicPortalPointer;
        if (ptr.mosqueId) {
          targetMosqueId = targetMosqueId || ptr.mosqueId;
          targetOrgId = targetOrgId || ptr.orgId || ptr.mosqueId;
          fallbackNameEn = ptr.nameEnglish || fallbackNameEn;
          fallbackNameUr = ptr.nameUrdu || fallbackNameUr;
          fallbackNameHi = ptr.nameHindi || fallbackNameHi;
          fallbackCity = ptr.city || fallbackCity;
        }
      }
    } catch {
      // Fallback to org code lookup below
    }

    if (!targetOrgId) {
      try {
        const codeSnap = await getDocWithRetry(doc(db, 'org_codes', DEFAULT_DAHRPUR_ORG_CODE), 2);
        if (codeSnap.exists()) {
          const codeData = codeSnap.data() as {
            orgId?: string;
            legacyMosqueId?: string;
            nameEnglish?: string;
          };
          targetOrgId = codeData.orgId || '';
          targetMosqueId = codeData.legacyMosqueId || targetOrgId;
          if (codeData.nameEnglish) fallbackNameEn = codeData.nameEnglish;
        }
      } catch {
        // Handled below
      }
    }

    if (!targetOrgId || !targetMosqueId) {
      throw new Error(
        'Jama Masjid Dahrpur workspace is not initialized yet. Please ask the Mosque Admin to sign in once first.'
      );
    }

    const memberRef = doc(db, 'organizations', targetOrgId, 'members', uid);
    let member: OrgMemberProfile = sanitizeForFirestore({
      uid,
      orgId: targetOrgId,
      email: userEmail,
      mobile: userMobile,
      displayName: 'Community Reader',
      role: 'member' as OrgRole,
      assignedFolders: [] as OrgFolderId[],
      pinHash: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    }) as OrgMemberProfile;

    try {
      const existingMemberSnap = await getDoc(memberRef);
      if (existingMemberSnap.exists()) {
        member = existingMemberSnap.data() as OrgMemberProfile;
      } else {
        await setDoc(memberRef, member);
      }
    } catch (memberErr) {
      console.warn('Shared reader member link notice:', memberErr);
    }

    try {
      const existingLinkSnap = await getDoc(userOrgRef).catch(() => null);
      const existingLink = existingLinkSnap?.exists()
        ? (existingLinkSnap.data() as { orgId?: string; legacyMosqueId?: string })
        : null;
      if (
        !existingLink ||
        existingLink.orgId !== targetOrgId ||
        existingLink.legacyMosqueId !== targetMosqueId
      ) {
        await setDoc(
          userOrgRef,
          sanitizeForFirestore({
            uid,
            orgId: targetOrgId,
            legacyMosqueId: targetMosqueId,
            updatedAt: nowIso,
          }),
          { merge: true }
        );
      }
    } catch (linkErr) {
      console.warn('Shared reader user_orgs sync notice:', linkErr);
    }

    const [orgSnap, mSnap] = await Promise.all([
      getDoc(doc(db, 'organizations', targetOrgId)).catch(() => null),
      getDoc(doc(db, 'mosques', targetMosqueId)).catch(() => null),
    ]);

    const org: OrganizationProfile = orgSnap?.exists()
      ? (orgSnap.data() as OrganizationProfile)
      : {
          orgId: targetOrgId,
          orgCode: DEFAULT_DAHRPUR_ORG_CODE,
          nameEnglish: fallbackNameEn,
          nameUrdu: fallbackNameUr,
          nameHindi: fallbackNameHi,
          city: fallbackCity,
          legacyMosqueId: targetMosqueId,
          ownerUid: targetOrgId,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

    const mosqueProfile: MosqueProfile = mSnap?.exists()
      ? (mSnap.data() as MosqueProfile)
      : {
          mosqueId: targetMosqueId,
          nameEnglish: org.nameEnglish || fallbackNameEn,
          nameUrdu: org.nameUrdu || fallbackNameUr,
          nameHindi: org.nameHindi || fallbackNameHi,
          city: org.city || fallbackCity,
          primaryEmail: SHARED_COMMUNITY_EMAIL,
          createdAt: org.createdAt || nowIso,
          updatedAt: org.updatedAt || nowIso,
        };

    return {
      org,
      member,
      mosqueProfile,
      status: {
        running: false,
        completed: true,
        migratedTransactions: 0,
        migratedMembers: 0,
        migratedAnnouncements: 0,
        deletedMadinaCount: 0,
      },
    };
  }

  const userOrgSnap = await getDocWithRetry(userOrgRef);

  // Case A: User is already linked to an organization
  if (userOrgSnap.exists() && !signupInfo?.joinOrgCode) {
    const link = userOrgSnap.data() as { orgId: string; legacyMosqueId?: string };
    const orgId = link.orgId || uid;
    const legacyMosqueId = link.legacyMosqueId || orgId;

    const [orgSnap, memberSnap] = await Promise.all([
      getDocWithRetry(doc(db, 'organizations', orgId)),
      getDocWithRetry(doc(db, 'organizations', orgId, 'members', uid)),
    ]);

    if (orgSnap.exists() && memberSnap.exists()) {
      const org = orgSnap.data() as OrganizationProfile;
      const member = memberSnap.data() as OrgMemberProfile;

      // Keep preserved mosque profile & legacy migration healthy for owner
      let mosqueProfile: MosqueProfile;
      let status: MigrationStatus = {
        running: false,
        completed: true,
        migratedTransactions: 0,
        migratedMembers: 0,
        migratedAnnouncements: 0,
        deletedMadinaCount: 0,
      };
      if (legacyMosqueId === uid) {
        const res = await ensureMosqueProfileAndMigrate(user, signupInfo, forceVerifyLegacy);
        mosqueProfile = res.profile;
        status = res.status;
      } else {
        const mSnap = await getDocWithRetry(doc(db, 'mosques', legacyMosqueId));
        mosqueProfile = mSnap.exists()
          ? (mSnap.data() as MosqueProfile)
          : {
              mosqueId: legacyMosqueId,
              nameEnglish: org.nameEnglish,
              nameUrdu: org.nameUrdu,
              nameHindi: org.nameHindi,
              city: org.city || '',
              primaryEmail: org.orgCode,
              createdAt: org.createdAt,
              updatedAt: org.updatedAt,
            };
      }
      return { org, member, mosqueProfile, status };
    }
  }

  // Case B: Joining an existing Mosque Organization using Mosque Org Code
  if (signupInfo?.joinOrgCode) {
    const cleanCode = normalizeOrgCode(signupInfo.joinOrgCode);
    if (!cleanCode) {
      throw new Error('Please enter a valid Mosque Organization Code.');
    }
    const codeSnap = await getDocWithRetry(doc(db, 'org_codes', cleanCode));
    if (!codeSnap.exists()) {
      throw new Error(`Mosque Org Code "${cleanCode}" was not found. Ask your Sadar for the exact code.`);
    }
    const codeData = codeSnap.data() as { orgId: string; legacyMosqueId?: string; nameEnglish?: string };
    const targetOrgId = codeData.orgId;
    const targetMosqueId = codeData.legacyMosqueId || targetOrgId;

    const memberRef = doc(db, 'organizations', targetOrgId, 'members', uid);
    const existingMemberSnap = await getDocWithRetry(memberRef);

    let member: OrgMemberProfile;
    if (existingMemberSnap.exists()) {
      member = existingMemberSnap.data() as OrgMemberProfile;
    } else {
      member = sanitizeForFirestore({
        uid,
        orgId: targetOrgId,
        email: userEmail,
        mobile: userMobile,
        displayName: displayName || undefined,
        role: 'member' as OrgRole,
        assignedFolders: [] as OrgFolderId[],
        pinHash: null,
        createdAt: nowIso,
        updatedAt: nowIso,
      }) as OrgMemberProfile;
      await setDoc(memberRef, member);
    }

    await setDoc(
      userOrgRef,
      sanitizeForFirestore({
        uid,
        orgId: targetOrgId,
        legacyMosqueId: targetMosqueId,
        updatedAt: nowIso,
      }),
      { merge: true }
    );

    const [orgSnap, mSnap] = await Promise.all([
      getDocWithRetry(doc(db, 'organizations', targetOrgId)),
      getDocWithRetry(doc(db, 'mosques', targetMosqueId)),
    ]);

    const org: OrganizationProfile = orgSnap.exists()
      ? (orgSnap.data() as OrganizationProfile)
      : {
          orgId: targetOrgId,
          orgCode: cleanCode,
          nameEnglish: codeData.nameEnglish || 'Mosque Organization',
          nameUrdu: codeData.nameEnglish || 'مسجد',
          nameHindi: codeData.nameEnglish || 'मस्जिद',
          legacyMosqueId: targetMosqueId,
          ownerUid: targetOrgId,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

    const mosqueProfile: MosqueProfile = mSnap.exists()
      ? (mSnap.data() as MosqueProfile)
      : {
          mosqueId: targetMosqueId,
          nameEnglish: org.nameEnglish,
          nameUrdu: org.nameUrdu,
          nameHindi: org.nameHindi,
          city: org.city || '',
          primaryEmail: '',
          createdAt: org.createdAt,
          updatedAt: org.updatedAt,
        };

    return {
      org,
      member,
      mosqueProfile,
      status: {
        running: false,
        completed: true,
        migratedTransactions: 0,
        migratedMembers: 0,
        migratedAnnouncements: 0,
        deletedMadinaCount: 0,
      },
    };
  }

  // Case C: Owner / Creator Organization Bootstrap (preserves existing /mosques/{uid} data)
  const { profile: mosqueProfile, status } = await ensureMosqueProfileAndMigrate(
    user,
    signupInfo,
    forceVerifyLegacy
  );

  const orgId = uid;
  const orgRef = doc(db, 'organizations', orgId);
  const existingOrgSnap = await getDocWithRetry(orgRef);

  const orgCode = existingOrgSnap.exists()
    ? String((existingOrgSnap.data() as OrganizationProfile).orgCode || DEFAULT_DAHRPUR_ORG_CODE)
    : isPrimaryOwner
      ? DEFAULT_DAHRPUR_ORG_CODE
      : generateOrgCodeFromName(mosqueProfile.nameEnglish, uid);

  const org: OrganizationProfile = existingOrgSnap.exists()
    ? (existingOrgSnap.data() as OrganizationProfile)
    : (sanitizeForFirestore({
        orgId,
        orgCode,
        nameEnglish: mosqueProfile.nameEnglish,
        nameUrdu: mosqueProfile.nameUrdu || mosqueProfile.nameEnglish,
        nameHindi: mosqueProfile.nameHindi || mosqueProfile.nameEnglish,
        city: mosqueProfile.city || '',
        legacyMosqueId: mosqueProfile.mosqueId,
        ownerUid: uid,
        createdAt: mosqueProfile.createdAt || nowIso,
        updatedAt: nowIso,
      }) as OrganizationProfile);

  if (!existingOrgSnap.exists()) {
    await setDoc(orgRef, org);
  }

  // Register lookup code doc in /org_codes/{orgCode} so committee members can join via Org Code
  const codeDocRef = doc(db, 'org_codes', orgCode);
  const codeSnap = await getDocWithRetry(codeDocRef);
  if (!codeSnap.exists()) {
    try {
      await setDoc(
        codeDocRef,
        sanitizeForFirestore({
          orgCode,
          orgId,
          legacyMosqueId: mosqueProfile.mosqueId,
          ownerUid: uid,
          nameEnglish: org.nameEnglish,
          createdAt: nowIso,
        })
      );
    } catch (err) {
      console.warn('Org code registration notice:', err);
    }
  }

  const memberRef = doc(db, 'organizations', orgId, 'members', uid);
  const memberSnap = await getDocWithRetry(memberRef);
  let member: OrgMemberProfile;

  if (memberSnap.exists()) {
    member = memberSnap.data() as OrgMemberProfile;
  } else {
    // Primary owner gets 'developer'; new mosque creators get 'sadar'
    const initialRole: OrgRole = isPrimaryOwner ? 'developer' : 'sadar';
    member = sanitizeForFirestore({
      uid,
      orgId,
      email: userEmail || mosqueProfile.primaryEmail || '',
      mobile: userMobile || mosqueProfile.primaryPhone || '',
      displayName: displayName || undefined,
      role: initialRole,
      assignedFolders: [...ALL_ORG_FOLDERS],
      pinHash: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    }) as OrgMemberProfile;
    await setDoc(memberRef, member);
  }

  const existingUserOrg = userOrgSnap.exists()
    ? (userOrgSnap.data() as { orgId?: string; legacyMosqueId?: string })
    : null;
  if (
    !existingUserOrg ||
    existingUserOrg.orgId !== orgId ||
    existingUserOrg.legacyMosqueId !== mosqueProfile.mosqueId
  ) {
    await setDoc(
      userOrgRef,
      sanitizeForFirestore({
        uid,
        orgId,
        legacyMosqueId: mosqueProfile.mosqueId,
        updatedAt: nowIso,
      }),
      { merge: true }
    );
  }

  // Provision hashed RBAC credential vault (Sadar Master + optional initial Khazanchi credentials)
  try {
    await provisionRbacVaultForMosque(mosqueProfile.mosqueId, signupInfo, userEmail, isPrimaryOwner);
  } catch (err) {
    console.warn('RBAC vault provision notice:', err);
  }

  // Publish public read-only ledger pointer for primary mosque owner
  if (isPrimaryOwner) {
    void publishPublicPortalPointer(mosqueProfile.mosqueId, orgId, mosqueProfile);
  }

  return { org, member, mosqueProfile, status };
}
