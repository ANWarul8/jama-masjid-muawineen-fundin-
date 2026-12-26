import React, { createContext, useCallback, useContext, useEffect, useRef, useState, useMemo } from 'react';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  deleteDoc, 
  updateDoc,
  getDoc,
  getDocs,
  query,
  limit,
  writeBatch,
  Unsubscribe 
} from 'firebase/firestore';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  db,
  auth,
  handleFirestoreError,
  OperationType,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  verifyBeforeUpdateEmail,
  EmailAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  signOut,
  googleProvider,
  isOfflineFirestoreError,
  sanitizeForFirestore,
  type ConfirmationResult,
} from '../lib/firebase';
import { Language, Currency, MosqueSettings, Muawin, Transaction, DeletedTransaction, FundBucket, FolderType, SecurityCredentials, FolderCredential, RbacTier, RbacCredentialVault, ModuleUnlockSession, PublicPortalPointer, FolderPaymentProfile, ShopProduct, ShopProductVariant, ShopProductGallery, ShopOrder, ShopOrderStatus, VideoMeeting, MeetingHostRole, TenantRole, TenantDirectoryProfile, ActiveTenantSession, MemberPinMetadata, MosqueAnnouncement, TenantMemberRecord, AccountStatus, AuditLogEntry, RolePinConfig, ActiveFolderConfig, MosqueProfile, MigrationStatus, OrganizationProfile, OrgFolderId, OrgMemberProfile, OrgRole, toOrgFolderId } from '../types';
import { translations, currencySymbols } from '../lib/translations';
import { initialMosqueSettings, seedSampleData } from '../lib/seedData';
import { transliterateText, getLocalizedCategoryName } from '../lib/transliterate';
import {
  markMeetingNotified,
  notifyServerAnnouncementPublished,
  notifyServerMeetingStarted,
  notifyServerStopRing,
} from '../lib/callAlerts';
import { realtimeClient } from '../lib/realtimeClient';
import { makeCompactCoverFromDataUrl } from '../lib/qrHelper';
import { sanitizeInstitutionalLabel } from '../lib/privacySanitizer';
import {
  PRIMARY_OWNER_EMAIL,
  SHARED_COMMUNITY_INIT_SALT,
  SHARED_COMMUNITY_INIT_HASH,
  SharedCommunityAccessDoc,
  fetchSharedCommunityAccess,
  isSharedCommunityEmail,
  DEFAULT_ROLE_PINS,
  DEFAULT_ACTIVE_FOLDERS,
  ALL_ORG_FOLDERS,
  ensureMosqueProfileAndMigrate,
  ensureOrganizationAndMember,
  loadOrgBootstrapCache,
  saveOrgBootstrapCache,
  MosqueSignupBootstrap,
} from '../lib/mosqueMigration';
import {
  clearFingerprintEnrollment,
  verifyFingerprintUnlock,
} from '../lib/biometricAuth';
import {
  hashPinWithUid,
  isValidFourDigitPin,
  verifyPinAgainstHash,
} from '../lib/pinCrypto';
import {
  createHashedCredentialEntry,
  encryptSadarPasswordVault,
  hashCredentialSecret,
  SadarVisiblePasswordMap,
  verifyRbacModuleCredentials,
} from '../lib/rbacCrypto';

const MODULE_UNLOCK_STORAGE_KEY = 'mosque_module_unlock_v1';
export const DEFAULT_TENANT_ID = 'default_daharpur';

export const DEFAULT_TENANT_PROFILE: TenantDirectoryProfile = {
  id: DEFAULT_TENANT_ID,
  code: 'DAHARPUR',
  nameUrdu: 'جامع مسجد ڈہرپور',
  nameHindi: 'जामा मस्जिद डहरपुर',
  nameEnglish: 'Jama Masjid Dahrpur',
  city: 'Dahrpur',
  isDefault: true,
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z',
};

const ACTIVE_SESSION_STORAGE_KEY = 'mosque_active_tenant_session_v1';
const STARTUP_LANGUAGE_CONFIRMED_KEY = 'mosque_startup_language_confirmed_v1';
const BOOTSTRAP_SADAR_EMAIL = 'r15anwarul80@gmail.com';

const lsWriteTimers = new Map<string, number>();
function scheduleLocalStorageCache(key: string, payload: unknown, delayMs = 350): void {
  if (typeof window === 'undefined') return;
  const existing = lsWriteTimers.get(key);
  if (existing !== undefined) {
    window.clearTimeout(existing);
  }
  const timerId = window.setTimeout(() => {
    lsWriteTimers.delete(key);
    try {
      localStorage.setItem(key, JSON.stringify(payload));
    } catch {
      // Ignore quota / private browsing errors
    }
  }, delayMs);
  lsWriteTimers.set(key, timerId);
}

export function makeShopGalleryKey(productId: string, ownerId: string = 'main'): string {
  const safeProd = String(productId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  const safeOwner = String(ownerId || 'main').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) || 'main';
  return `${safeProd}__${safeOwner}`.slice(0, 128);
}

const defaultCredentials: SecurityCredentials = {
  masjid: {
    id: 'masjid_admin',
    pass: ''
  },
  muawin: {
    id: 'muawin_admin',
    pass: ''
  },
  madrasa: {
    id: 'madrasa_admin',
    pass: ''
  },
  sadar: {
    id: 'sadar',
    pass: '',
    email: BOOTSTRAP_SADAR_EMAIL
  },
  admin: {
    id: 'admin',
    pass: '',
    email: ''
  }
};

function sanitizeTenantCode(raw: string): string {
  return String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 24);
}

function mapIsolatedSubcollection(
  colName: 'transactions' | 'muawineen' | 'deleted_transactions' | 'audit_logs' | 'announcements'
): 'transactions' | 'members' | 'deleted_transactions' | 'audit_logs' | 'announcements' {
  return colName === 'muawineen' ? 'members' : colName;
}

function getTenantSettingsRef(mosqueId: string) {
  return doc(db, 'mosques', mosqueId, 'settings', 'general');
}

function getTenantCollectionRef(
  mosqueId: string,
  colName: 'transactions' | 'muawineen' | 'deleted_transactions' | 'audit_logs' | 'announcements'
) {
  return collection(db, 'mosques', mosqueId, mapIsolatedSubcollection(colName));
}

function getTenantDocRef(
  mosqueId: string,
  colName: 'transactions' | 'muawineen' | 'deleted_transactions' | 'audit_logs' | 'announcements',
  docId: string
) {
  return doc(db, 'mosques', mosqueId, mapIsolatedSubcollection(colName), docId);
}

function buildTenantDefaultSettings(profile: TenantDirectoryProfile): MosqueSettings {
  return {
    ...initialMosqueSettings,
    mosqueNameUrdu: profile.nameUrdu || profile.nameEnglish,
    mosqueNameHindi: profile.nameHindi || profile.nameEnglish,
    mosqueNameEnglish: profile.nameEnglish,
    jamaMasjidTitleUrdu: profile.nameUrdu || profile.nameEnglish,
    jamaMasjidTitleHindi: profile.nameHindi || profile.nameEnglish,
    jamaMasjidTitleEnglish: profile.nameEnglish,
    muawineenTitleUrdu: 'معاونین فنڈنگ',
    muawineenTitleHindi: 'मुआविनीन फंडिंग',
    muawineenTitleEnglish: 'Muawineen Funding',
    madrasaTitleUrdu: 'مدرسہ کھاتہ',
    madrasaTitleHindi: 'मदरसा खाता',
    madrasaTitleEnglish: 'Madrasa Account',
    address: profile.city || '',
    updatedAt: new Date().toISOString(),
  };
}

export interface RegisterTenantInput {
  nameEnglish: string;
  nameUrdu?: string;
  nameHindi?: string;
  city: string;
  code: string;
  sadarName: string;
  sadarId: string;
  sadarPass: string;
  sadarEmail?: string;
}

interface MosqueContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  languageConfirmed: boolean;
  confirmStartupLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  settings: MosqueSettings;
  updateSettings: (newSettings: Partial<MosqueSettings>) => Promise<void>;

  // Mandatory Auth, Strict Mosque Isolation & Dynamic SHA-256 PIN RBAC
  firebaseAuthReady: boolean;
  mosqueProfile: MosqueProfile | null;
  activeOrg: OrganizationProfile | null;
  currentMember: OrgMemberProfile | null;
  orgMembers: OrgMemberProfile[];
  memberLoaded: boolean;
  needsPinSetup: boolean;
  isDeveloper: boolean;
  unlockedFolders: Record<OrgFolderId, boolean>;
  isFolderUnlocked: (folder: FolderType) => boolean;
  setupFirstTimePin: (
    pin: string,
    confirmPin: string
  ) => Promise<{ success: boolean; error?: string }>;
  changeOwnPin: (
    currentPin: string,
    newPin: string,
    confirmPin: string
  ) => Promise<{ success: boolean; error?: string }>;
  unlockFolderWithPin: (
    folder: FolderType,
    pin: string
  ) => Promise<{ success: boolean; error?: string }>;
  unlockFolderWithFingerprint: (
    folder: FolderType
  ) => Promise<{ success: boolean; error?: string }>;
  lockFolder: (folder: FolderType) => void;
  lockAllFolders: () => void;
  updateMemberProfileEmail: (
    newEmail: string,
    currentPassword?: string
  ) => Promise<{ success: boolean; message?: string; error?: string }>;
  updateOrgMemberRoleAndFolders: (
    targetUid: string,
    nextRole: OrgRole,
    nextFolders: OrgFolderId[]
  ) => Promise<{ success: boolean; error?: string }>;
  resetOrgMemberPin: (
    targetUid: string
  ) => Promise<{ success: boolean; error?: string }>;
  migrationStatus: MigrationStatus;
  rolePins: RolePinConfig;
  activeFolders: ActiveFolderConfig;
  activeFoldersList: Array<'jama_masjid' | 'muawineen' | 'madrasa_nizamia'>;
  isTreasurer: boolean;
  canManagePinsAndEmail: boolean;
  signInMosqueEmailPassword: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  createMosqueAccount: (
    email: string,
    password: string,
    signupInfo: MosqueSignupBootstrap
  ) => Promise<{ success: boolean; error?: string }>;
  signInMosqueWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  sendMobileOtp: (
    phoneNumberE164: string,
    recaptchaContainerId: string
  ) => Promise<{ success: boolean; error?: string; needsConsoleSetup?: boolean }>;
  verifyMobileOtp: (
    otpCode: string,
    signupInfo?: MosqueSignupBootstrap
  ) => Promise<{ success: boolean; error?: string }>;
  unlockPortalWithPin: (
    pin: string
  ) => Promise<{ success: boolean; role?: TenantRole; error?: string }>;
  unlockPortalWithFingerprint: () => Promise<{
    success: boolean;
    role?: TenantRole;
    error?: string;
  }>;
  lockPinPortal: () => void;
  updateRolePins: (
    nextPins: RolePinConfig
  ) => Promise<{ success: boolean; error?: string }>;
  updatePrimaryMosqueEmail: (
    newEmail: string,
    currentPassword?: string
  ) => Promise<{ success: boolean; message?: string; error?: string }>;
  updateActiveFolders: (
    nextFolders: ActiveFolderConfig
  ) => Promise<{ success: boolean; error?: string }>;
  rerunJamaMasjidMigrationAndCleanup: () => Promise<{
    success: boolean;
    status?: MigrationStatus;
    error?: string;
  }>;

  // Multi-Tenant & RBAC State
  tenants: TenantDirectoryProfile[];
  activeTenant: TenantDirectoryProfile | null;
  activeTenantSession: ActiveTenantSession | null;
  hasFinancialAccess: boolean;
  isMemberReadOnly: boolean;
  activeRoleLabel: string;
  canViewFolder: (folder: FolderType) => boolean;
  getDefaultAuthorizedTab: (role?: TenantRole | null) => 'jama_masjid' | 'muawineen' | 'madrasa_nizamia';
  loginToTenant: (
    tenantIdOrCode: string,
    role: TenantRole,
    id: string,
    pass: string
  ) => Promise<{ success: boolean; error?: string; session?: ActiveTenantSession }>;
  loginAdminWithEmailPassword: (
    tenantIdOrCode: string,
    email: string,
    password: string,
    expectedRole?: Exclude<TenantRole, 'member_readonly'>
  ) => Promise<{ success: boolean; error?: string; session?: ActiveTenantSession; needsProviderSetup?: boolean }>;
  loginMemberWithPin: (
    tenantIdOrCode: string,
    pin: string
  ) => Promise<{ success: boolean; error?: string; session?: ActiveTenantSession }>;
  updateMemberReadOnlyPin: (
    newPin: string
  ) => Promise<{ success: boolean; error?: string; meta?: MemberPinMetadata }>;
  resetMemberReadOnlyPin: () => Promise<{ success: boolean; error?: string; meta?: MemberPinMetadata }>;
  refreshMemberPinMeta: () => Promise<MemberPinMetadata | null>;
  memberPinMeta: MemberPinMetadata | null;
  canManageMemberPin: boolean;
  pinRevokedNotice: string | null;
  dismissPinRevokedNotice: () => void;
  loginWithGoogleForTenant: (
    tenantIdOrCode: string,
    expectedRole?: Exclude<TenantRole, 'member_readonly'>
  ) => Promise<{ success: boolean; error?: string; session?: ActiveTenantSession }>;
  registerNewTenant: (
    input: RegisterTenantInput
  ) => Promise<{ success: boolean; error?: string; tenant?: TenantDirectoryProfile; session?: ActiveTenantSession }>;
  logoutTenantSession: () => Promise<void>;
  
  muawineen: Muawin[];
  transactions: Transaction[];
  deletedTransactions: DeletedTransaction[];
  
  loading: boolean;
  isOnline: boolean;
  hasPendingWrites: boolean;
  isFromCache: boolean;
  syncStatus: 'synced' | 'syncing' | 'pending' | 'offline' | 'error';
  lastSyncTime: Date | null;
  
  currentUser: User | null;
  
  // Dedicated Multi-Khazanchi, Admin & Sadar 3-Tier RBAC
  isSharedCommunityAccount: boolean;
  rbacTier: RbacTier;
  moduleUnlock: ModuleUnlockSession | null;
  rbacVault: RbacCredentialVault | null;
  ledgerMosqueId: string | null;
  canManageCredentials: boolean;
  unlockModuleWithCredentials: (
    folder: FolderType,
    id: string,
    pass: string
  ) => Promise<{ success: boolean; tier?: RbacTier; assignedModule?: string | null; error?: string }>;
  lockModuleSession: () => void;
  saveRbacVaultCredentials: (
    newCreds: SecurityCredentials,
    sadarVaultOptions?: {
      sadarAuthPassword?: string;
      currentVisiblePasswords?: SadarVisiblePasswordMap;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  resetAdminCredentialsAsOwner: (
    newAdminId: string,
    newAdminPass: string
  ) => Promise<{ success: boolean; error?: string }>;
  isMasjidKhazanchi: boolean;
  isMuawinKhazanchi: boolean;
  isMadrasaKhazanchi: boolean;
  isSadar: boolean;
  isAdminRole: boolean;
  canManageAnnouncements: boolean;
  canEditFolder: (folder: FolderType) => boolean;
  loginFolderKhazanchi: (folder: FolderType, id: string, pass: string) => { success: boolean; error?: string };
  logoutFolderKhazanchi: (folder: FolderType) => void;
  loginSadar: (id: string, pass: string) => { success: boolean; error?: string };
  logoutSadar: () => void;
  loginWithRoleCredentials: (
    tenantId: string,
    role: Exclude<TenantRole, 'member_readonly'>,
    id: string,
    pass: string
  ) => Promise<{ success: boolean; session?: ActiveTenantSession; error?: string; needsFirebaseNotice?: boolean }>;
  getCredentials: () => SecurityCredentials;
  requestSadarOtp: () => string;
  verifySadarOtpAndSaveCredentials: (otp: string, newCreds: SecurityCredentials) => Promise<{ success: boolean; error?: string }>;

  // Home Screen Announcements
  announcements: MosqueAnnouncement[];
  addAnnouncement: (
    data: Omit<MosqueAnnouncement, 'id' | 'active' | 'authorName' | 'authorRole' | 'createdAt' | 'updatedAt'> & { active?: boolean }
  ) => Promise<{ success: boolean; error?: string; id?: string }>;
  updateAnnouncement: (
    id: string,
    patch: Partial<Omit<MosqueAnnouncement, 'id' | 'createdAt'>>
  ) => Promise<{ success: boolean; error?: string }>;
  deleteAnnouncement: (id: string) => Promise<{ success: boolean; error?: string }>;

  // Sadar Account Oversight & Activity Monitor
  fetchTenantMembers: () => Promise<TenantMemberRecord[]>;
  updateTenantMemberAccount: (
    uid: string,
    patch: { role?: Exclude<TenantRole, 'member_readonly'>; status?: AccountStatus; displayName?: string }
  ) => Promise<{ success: boolean; error?: string }>;
  fetchTenantAuditLogs: () => Promise<AuditLogEntry[]>;
  writeAuditLog: (action: string, details?: string, targetEmail?: string, targetRole?: TenantRole) => Promise<void>;

  // Legacy/General aliases
  isAdmin: boolean;
  isKhazanchi: boolean;
  loginKhazanchi: (id: string, pass: string) => boolean;
  logoutKhazanchi: () => void;
  toggleAdminMode: () => void;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  activeMonth: string; // YYYY-MM
  setActiveMonth: (m: string) => void;

  // Actions
  addMuawin: (data: Omit<Muawin, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateMuawin: (id: string, data: Partial<Muawin>) => Promise<void>;
  deleteMuawin: (id: string) => Promise<void>;

  addTransaction: (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateTransaction: (id: string, data: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  clearAllTransactions: () => Promise<boolean>;
  clearFolderTransactions: (folder: FolderType) => Promise<{ success: boolean; deletedCount: number }>;
  restoreTransaction: (deletedId: string) => Promise<boolean>;
  restoreFolderTrash: (folder: FolderType) => Promise<{ success: boolean; restoredCount: number }>;
  permanentlyDeleteTransaction: (deletedId: string) => Promise<boolean>;
  emptyFolderTrash: (folder: FolderType) => Promise<{ success: boolean; deletedCount: number }>;

  loadSeedData: () => Promise<void>;
  formatMoney: (val: number) => string;
  formatLocalizedText: (text: string | undefined | null, targetLang?: Language) => string;
  getLocalizedCategory: (category: string | undefined | null, targetLang?: Language) => string;
  getFolderTitle: (folder: FolderType, targetLang?: Language) => string;
  getFolderPaymentProfile: (folder: FolderType) => FolderPaymentProfile;

  // Shopping Store state & actions
  shopProducts: ShopProduct[];
  shopProductGalleries: Record<string, string[]>;
  ensureShopProductsSubscribed: () => void;
  ensureShopGalleriesSubscribed: () => void;
  ensureLedgerSubscribed: () => void;
  shopOrders: ShopOrder[];
  addShopProduct: (data: Omit<ShopProduct, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateShopProduct: (id: string, data: Partial<ShopProduct>) => Promise<void>;
  deleteShopProduct: (id: string) => Promise<void>;
  adjustShopProductPrice: (id: string, newPrice: number, keepPreviousAsOriginal?: boolean) => Promise<void>;
  placeShopOrder: (orderData: Omit<ShopOrder, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => Promise<ShopOrder>;
  updateShopOrderStatus: (id: string, status: ShopOrderStatus) => Promise<void>;
  updateShopOrderDetails: (id: string, patch: Partial<ShopOrder>) => Promise<void>;
  getShopPaymentProfile: () => FolderPaymentProfile;

  // Group Video Meeting state & actions
  videoMeetings: VideoMeeting[];
  activeMeeting: VideoMeeting | null;
  meetingRole: MeetingHostRole;
  canHostMeeting: boolean;
  startVideoMeeting: (title: string, agenda: string, hostName: string, hostPeerId: string) => Promise<VideoMeeting>;
  endVideoMeeting: (meetingId: string) => Promise<void>;
  updateVideoMeetingMeta: (meetingId: string, patch: Partial<VideoMeeting>) => Promise<void>;

  t: (key: keyof typeof translations.ur) => any;
  direction: 'rtl' | 'ltr';
}

const MosqueContext = createContext<MosqueContextType | undefined>(undefined);

export const MosqueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('mosque_lang') as Language) || 'ur';
  });

  const [settings, setSettings] = useState<MosqueSettings>(initialMosqueSettings);
  const [currency, setCurrencyState] = useState<Currency>('INR');
  const [muawineen, setMuawineen] = useState<Muawin[]>([]);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [deletedTransactions, setDeletedTransactions] = useState<DeletedTransaction[]>([]);
  const [announcements, setAnnouncements] = useState<MosqueAnnouncement[]>(() => {
    try {
      const raw = localStorage.getItem('mosque_announcements_cache_default');
      return raw ? (JSON.parse(raw) as MosqueAnnouncement[]) : [];
    } catch {
      return [];
    }
  });
  const [shopProducts, setShopProducts] = useState<ShopProduct[]>(() => {
    try {
      const raw = localStorage.getItem('mosque_shop_products_cache');
      return raw ? (JSON.parse(raw) as ShopProduct[]) : [];
    } catch {
      return [];
    }
  });
  const [shopProductGalleries, setShopProductGalleries] = useState<Record<string, string[]>>({});
  const galleriesUnsubRef = useRef<Unsubscribe | null>(null);
  const [shopOrders, setShopOrders] = useState<ShopOrder[]>(() => {
    try {
      const raw = localStorage.getItem('mosque_shop_orders_cache');
      return raw ? (JSON.parse(raw) as ShopOrder[]) : [];
    } catch {
      return [];
    }
  });

  const [shopSyncActivated, setShopSyncActivated] = useState<boolean>(false);
  const [ledgerSyncActivated, setLedgerSyncActivated] = useState<boolean>(false);

  const ensureShopProductsSubscribed = useCallback(() => {
    setShopSyncActivated(true);
  }, []);

  const ensureLedgerSubscribed = useCallback(() => {
    setLedgerSyncActivated(true);
  }, []);

  const ensureShopGalleriesSubscribed = useCallback(() => {
    setShopSyncActivated(true);
    if (galleriesUnsubRef.current) return;
    try {
      const galleriesQuery = query(collection(db, 'shop_product_galleries'), limit(120));
      galleriesUnsubRef.current = onSnapshot(
        galleriesQuery,
        (snapshot) => {
          const map: Record<string, string[]> = {};
          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as Partial<ShopProductGallery>;
            if (Array.isArray(data.images) && data.images.length > 0) {
              map[docSnap.id] = data.images.filter(
                (img): img is string => typeof img === 'string' && img.length > 0
              );
            }
          });
          setShopProductGalleries(map);
        },
        (err) => {
          console.warn('Shop galleries subscription warning:', err);
        }
      );
    } catch {}
  }, []);

  useEffect(() => {
    return () => {
      if (galleriesUnsubRef.current) {
        galleriesUnsubRef.current();
        galleriesUnsubRef.current = null;
      }
    };
  }, []);
  const [videoMeetings, setVideoMeetings] = useState<VideoMeeting[]>(() => {
    try {
      const raw = localStorage.getItem('mosque_video_meetings_cache');
      return raw ? (JSON.parse(raw) as VideoMeeting[]) : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [isOnline, setIsOnline] = useState<boolean>(() => typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [hasPendingWrites, setHasPendingWrites] = useState<boolean>(false);
  const [isFromCache, setIsFromCache] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'pending' | 'offline' | 'error'>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'syncing'
  );
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState<boolean>(false);
  const [languageConfirmed, setLanguageConfirmed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STARTUP_LANGUAGE_CONFIRMED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [mosqueProfile, setMosqueProfile] = useState<MosqueProfile | null>(null);
  const [activeOrg, setActiveOrg] = useState<OrganizationProfile | null>(null);
  const [currentMember, setCurrentMember] = useState<OrgMemberProfile | null>(null);
  const [orgMembers, setOrgMembers] = useState<OrgMemberProfile[]>([]);
  const [memberLoaded, setMemberLoaded] = useState<boolean>(false);
  const [publicPortalPointer, setPublicPortalPointer] = useState<PublicPortalPointer | null>(null);
  const [rbacVault, setRbacVault] = useState<RbacCredentialVault | null>(null);
  // Strictly in-memory write-unlock session (always starts null / Read-Only on fresh login or reload)
  const [moduleUnlock, setModuleUnlock] = useState<ModuleUnlockSession | null>(null);
  const adminTokenRef = useRef<string | null>(null);
  // Per-Folder Session Unlock Map
  const [unlockedFolders, setUnlockedFolders] = useState<Record<OrgFolderId, boolean>>({
    masjid: false,
    muawineen: false,
    madrassa_nizamia: false,
  });
  const [migrationStatus, setMigrationStatus] = useState<MigrationStatus>({
    running: false,
    completed: false,
    migratedTransactions: 0,
    migratedMembers: 0,
    migratedAnnouncements: 0,
    deletedMadinaCount: 0,
  });
  const pendingSignupInfoRef = useRef<MosqueSignupBootstrap | undefined>(undefined);
  const phoneConfirmationRef = useRef<ConfirmationResult | null>(null);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  const persistModuleUnlock = useCallback((next: ModuleUnlockSession | null) => {
    setModuleUnlock(next);
    if (!next || next.tier !== 'admin') {
      adminTokenRef.current = null;
    }
    try {
      sessionStorage.removeItem(MODULE_UNLOCK_STORAGE_KEY);
    } catch {}
  }, []);

  // Public non-financial config (Shopping Store UPI/QR, Namaz alerts, force update nonce)
  const [publicAppConfig, setPublicAppConfig] = useState<Partial<MosqueSettings>>({});

  // Locked Mosque Directory (Strictly restricted to the authenticated user's single mosque)
  const [tenants, setTenants] = useState<TenantDirectoryProfile[]>([DEFAULT_TENANT_PROFILE]);

  const [activeTenantSession, setActiveTenantSession] = useState<ActiveTenantSession | null>(() => {
    try {
      const raw = localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ActiveTenantSession;
        if (
          parsed &&
          typeof parsed.tenantId === 'string' &&
          parsed.tenantId.length > 0 &&
          [
            'sadar',
            'admin',
            'treasurer',
            'masjid_khazanchi',
            'muawin_khazanchi',
            'madrasa_khazanchi',
            'member_readonly',
          ].includes(parsed.role)
        ) {
          return parsed;
        }
      }
    } catch {}
    return null;
  });

  const persistSession = useCallback((nextSession: ActiveTenantSession | null) => {
    setActiveTenantSession(nextSession);
    try {
      if (nextSession) {
        localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      } else {
        localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      }
      // Clear legacy flat flags so old browser storage never grants bypass access
      localStorage.removeItem('is_masjid_khazanchi');
      localStorage.removeItem('is_muawin_khazanchi');
      localStorage.removeItem('is_madrasa_khazanchi');
      localStorage.removeItem('is_sadar');
    } catch {}
  }, []);

  const activeTenant = useMemo<TenantDirectoryProfile | null>(() => {
    if (mosqueProfile) {
      return {
        id: mosqueProfile.mosqueId,
        code: sanitizeTenantCode(mosqueProfile.nameEnglish.replace(/\s+/g, '_')) || 'MOSQUE',
        nameUrdu: mosqueProfile.nameUrdu || mosqueProfile.nameEnglish,
        nameHindi: mosqueProfile.nameHindi || mosqueProfile.nameEnglish,
        nameEnglish: mosqueProfile.nameEnglish,
        city: mosqueProfile.city || '',
        isDefault: mosqueProfile.nameEnglish.toLowerCase().includes('dahrpur'),
        createdAt: mosqueProfile.createdAt,
        updatedAt: mosqueProfile.updatedAt,
      };
    }
    if (!activeTenantSession) return null;
    return (
      tenants.find((t) => t.id === activeTenantSession.tenantId) || {
        id: activeTenantSession.tenantId,
        code: activeTenantSession.tenantCode,
        nameUrdu: activeTenantSession.tenantName,
        nameHindi: activeTenantSession.tenantName,
        nameEnglish: activeTenantSession.tenantName,
        city: '',
        createdAt: activeTenantSession.signedInAt,
        updatedAt: activeTenantSession.signedInAt,
      }
    );
  }, [mosqueProfile, activeTenantSession, tenants]);

  const rolePins = useMemo<RolePinConfig>(
    () => ({
      ...DEFAULT_ROLE_PINS,
      ...(settings.rolePins || {}),
      pinLength: settings.rolePins?.pinLength === 6 ? 6 : 4,
    }),
    [settings.rolePins]
  );

  const activeFolders = useMemo<ActiveFolderConfig>(
    () => ({
      jama_masjid: true,
      muawineen: settings.activeFolders?.muawineen !== false,
      madrasa_nizamia: settings.activeFolders?.madrasa_nizamia !== false,
    }),
    [settings.activeFolders]
  );

  const activeFoldersList = useMemo<Array<'jama_masjid' | 'muawineen' | 'madrasa_nizamia'>>(() => {
    const list: Array<'jama_masjid' | 'muawineen' | 'madrasa_nizamia'> = ['jama_masjid'];
    if (activeFolders.muawineen) list.push('muawineen');
    if (activeFolders.madrasa_nizamia) list.push('madrasa_nizamia');
    return list;
  }, [activeFolders]);

  const effectiveMosqueId = activeOrg?.legacyMosqueId || mosqueProfile?.mosqueId || currentUser?.uid || null;
  const ledgerMosqueId = effectiveMosqueId || publicPortalPointer?.mosqueId || null;
  // 4-digit PIN gate retired: authenticated users enter their authorized dashboard directly
  const needsPinSetup = false;

  const hasFinancialAccess = Boolean(
    (currentUser &&
      currentMember &&
      effectiveMosqueId) ||
      Boolean(moduleUnlock && ledgerMosqueId && moduleUnlock.mosqueId === ledgerMosqueId)
  );

  // Email/Password login loads the mosque in Read-Only mode; write/edit/settings require explicit moduleUnlock
  const isDeveloper = Boolean(
    moduleUnlock &&
      (!ledgerMosqueId || moduleUnlock.mosqueId === ledgerMosqueId) &&
      moduleUnlock.tier === 'admin'
  );
  const rbacTier: RbacTier = useMemo(() => {
    if (moduleUnlock && (!ledgerMosqueId || moduleUnlock.mosqueId === ledgerMosqueId)) {
      return moduleUnlock.tier;
    }
    return 'viewer';
  }, [moduleUnlock, ledgerMosqueId]);

  const [sharedCommunityAccess, setSharedCommunityAccess] = useState<SharedCommunityAccessDoc | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setSharedCommunityAccess(null);
      return;
    }
    let cancelled = false;
    void fetchSharedCommunityAccess().then((docData) => {
      if (!cancelled) {
        setSharedCommunityAccess(docData);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [currentUser?.uid, currentUser?.email]);

  const isSharedCommunityAccount = useMemo(() => {
    const email = (currentUser?.email || '').trim().toLowerCase();
    if (!currentUser || !email || email === PRIMARY_OWNER_EMAIL) return false;
    if (sharedCommunityAccess) {
      return Boolean(
        sharedCommunityAccess.activeEmail === email ||
          (sharedCommunityAccess.activeUid && sharedCommunityAccess.activeUid === currentUser.uid)
      );
    }
    return isSharedCommunityEmail(email);
  }, [currentUser, sharedCommunityAccess]);
  const isAdminRole = Boolean(rbacTier === 'admin');
  const isSadar = Boolean(rbacTier === 'sadar' || rbacTier === 'admin');
  const isMemberReadOnly = Boolean(rbacTier === 'viewer');
  const isKhajanchiRole = Boolean(rbacTier === 'khazanchi');
  const isMasjidKhazanchi = Boolean(
    isKhajanchiRole && moduleUnlock?.assignedModule === 'jama_masjid'
  );
  const isMuawinKhazanchi = Boolean(
    isKhajanchiRole && moduleUnlock?.assignedModule === 'muawineen'
  );
  const isMadrasaKhazanchi = Boolean(
    isKhajanchiRole && moduleUnlock?.assignedModule === 'madrasa_nizamia'
  );
  const isTreasurer = Boolean(isKhajanchiRole);
  const isAdminSession = Boolean(rbacTier !== 'viewer');
  const canManageCredentials = Boolean(rbacTier === 'admin' || rbacTier === 'sadar');
  const canManagePinsAndEmail = canManageCredentials;
  const canManageMemberPin = canManageCredentials;
  const canManageAnnouncements = isAdminSession;

  const isFolderUnlocked = useCallback(
    (folder: FolderType): boolean => {
      if (folder === 'all') {
        return rbacTier === 'admin' || rbacTier === 'sadar';
      }
      if (rbacTier === 'admin' || rbacTier === 'sadar') return true;
      if (rbacTier === 'khazanchi') {
        return moduleUnlock?.assignedModule === folder;
      }
      return false;
    },
    [rbacTier, moduleUnlock]
  );

  const lockFolder = useCallback((folder: FolderType) => {
    if (folder === 'all') {
      setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
      persistModuleUnlock(null);
      if (activeSessionRef.current && activeSessionRef.current.role !== 'member_readonly') {
        persistSession({ ...activeSessionRef.current, role: 'member_readonly', actorLabel: 'Read-Only Viewer' });
      }
      return;
    }
    const key = toOrgFolderId(folder);
    setUnlockedFolders((prev) => ({ ...prev, [key]: false }));
    if (moduleUnlock && (moduleUnlock.assignedModule === folder || moduleUnlock.assignedModule === 'all')) {
      persistModuleUnlock(null);
      if (activeSessionRef.current && activeSessionRef.current.role !== 'member_readonly') {
        persistSession({ ...activeSessionRef.current, role: 'member_readonly', actorLabel: 'Read-Only Viewer' });
      }
    }
  }, [moduleUnlock, persistModuleUnlock, persistSession]);

  const lockAllFolders = useCallback(() => {
    setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
    persistModuleUnlock(null);
    if (activeSessionRef.current && activeSessionRef.current.role !== 'member_readonly') {
      persistSession({ ...activeSessionRef.current, role: 'member_readonly', actorLabel: 'Read-Only Viewer' });
    }
  }, [persistModuleUnlock, persistSession]);

  const lockModuleSession = useCallback(() => {
    persistModuleUnlock(null);
    setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
    if (activeSessionRef.current && activeSessionRef.current.role !== 'member_readonly') {
      persistSession({ ...activeSessionRef.current, role: 'member_readonly', actorLabel: 'Read-Only Viewer' });
    }
  }, [persistModuleUnlock, persistSession]);

  const [memberPinMeta, setMemberPinMeta] = useState<MemberPinMetadata | null>(null);
  const [pinRevokedNotice, setPinRevokedNotice] = useState<string | null>(null);
  const activeSessionRef = useRef<ActiveTenantSession | null>(activeTenantSession);
  const languageRef = useRef<Language>(language);

  useEffect(() => {
    activeSessionRef.current = activeTenantSession;
  }, [activeTenantSession]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  const dismissPinRevokedNotice = useCallback(() => {
    setPinRevokedNotice(null);
  }, []);

  const revokeMemberSessionForPinRotation = useCallback(
    (targetTenantId: string) => {
      const current = activeSessionRef.current;
      if (!current || current.role !== 'member_readonly' || current.tenantId !== targetTenantId) {
        return;
      }
      persistSession(null);
      setTransactions([]);
      setMuawineen([]);
      setDeletedTransactions([]);
      realtimeClient.setActiveTenantId(null);
      try {
        localStorage.removeItem(`mosque_tx_${targetTenantId}`);
        localStorage.removeItem(`mosque_muawineen_${targetTenantId}`);
        localStorage.removeItem(`mosque_deleted_${targetTenantId}`);
      } catch {}
      const lang = languageRef.current;
      setPinRevokedNotice(
        lang === 'ur'
          ? 'کمیٹی (صدر/خزانچی) نے ممبر ریڈ اونلی پن تبدیل کر دیا ہے۔ سیکیورٹی کے پیشِ نظر آپ کو لاگ آؤٹ کر دیا گیا ہے — دوبارہ داخل ہونے کے لیے نیا پن درج کریں۔'
          : lang === 'hi'
            ? 'कमेटी (सदर/ख़ज़ांची) ने मेंबर रीड-ओनली पिन बदल दिया है। सुरक्षा के कारण आपको लॉग आउट कर दिया गया है — कृपया नए पिन से दोबारा लॉग इन करें।'
            : 'The committee (Sadar/Khazanchi) rotated the Read-Only Member PIN. For security, your session was signed out automatically — please sign in again with the new PIN.'
      );
    },
    [persistSession]
  );

  const refreshMemberPinMeta = useCallback(async (): Promise<MemberPinMetadata | null> => {
    const sess = activeSessionRef.current;
    if (!sess?.tenantId) {
      setMemberPinMeta(null);
      return null;
    }
    try {
      const res = await fetch(
        `/api/auth/member-pin/status?tenantId=${encodeURIComponent(sess.tenantId)}`,
        { cache: 'no-store' }
      );
      if (!res.ok) return null;
      const data = await res.json();
      if (!data?.ok) return null;
      const meta: MemberPinMetadata = {
        tenantId: data.tenantId || sess.tenantId,
        version: Number(data.version || 1),
        length: data.length === 6 ? 6 : 4,
        isDefault: Boolean(data.isDefault),
        updatedAt: String(data.updatedAt || new Date().toISOString()),
        updatedByRole: data.updatedByRole,
        updatedByLabel: data.updatedByLabel,
      };
      setMemberPinMeta(meta);
      if (
        sess.role === 'member_readonly' &&
        meta.version > Number(sess.pinVersion ?? 1)
      ) {
        revokeMemberSessionForPinRotation(sess.tenantId);
      }
      return meta;
    } catch {
      return null;
    }
  }, [revokeMemberSessionForPinRotation]);

  // Sync Member PIN metadata & enforce auto sign-out on mount, visibility return, and window focus
  useEffect(() => {
    if (!activeTenantSession?.tenantId) {
      setMemberPinMeta(null);
      return;
    }
    void refreshMemberPinMeta();
    const handleRevalidate = () => {
      if (document.visibilityState === 'visible') {
        void refreshMemberPinMeta();
      }
    };
    const handleFocus = () => {
      void refreshMemberPinMeta();
    };
    document.addEventListener('visibilitychange', handleRevalidate);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleRevalidate);
      window.removeEventListener('focus', handleFocus);
    };
  }, [activeTenantSession?.tenantId, activeTenantSession?.role, refreshMemberPinMeta]);

  // Layer 2 Auto Sign-Out: Watch Firestore settings.memberPinVersion in real time
  useEffect(() => {
    if (!activeTenantSession || activeTenantSession.role !== 'member_readonly') return;
    const remoteVersion = Number(settings.memberPinVersion || 0);
    const sessionVersion = Number(activeTenantSession.pinVersion ?? 1);
    if (remoteVersion > sessionVersion) {
      revokeMemberSessionForPinRotation(activeTenantSession.tenantId);
    }
  }, [activeTenantSession, settings.memberPinVersion, revokeMemberSessionForPinRotation]);

  const activeRoleLabel = useMemo(() => {
    if (rbacTier === 'admin') {
      return language === 'ur' ? 'ایڈمن (مکمل سسٹم اختیار)' : language === 'hi' ? 'एडमिन (पूर्ण सिस्टम अधिकार)' : 'Admin (Full System Access)';
    }
    if (rbacTier === 'sadar') {
      return language === 'ur' ? 'صدر مکمل اختیارات' : language === 'hi' ? 'सदर मुकम्मल इख़्तियारात' : 'Sadar Mukammal Ikhtiyarat';
    }
    if (rbacTier === 'khazanchi') {
      const mod =
        moduleUnlock?.assignedModule ||
        (isMadrasaKhazanchi ? 'madrasa_nizamia' : isMuawinKhazanchi ? 'muawineen' : 'jama_masjid');
      if (mod === 'madrasa_nizamia') {
        return language === 'ur' ? 'خزانچی مدرسہ نظامیہ' : language === 'hi' ? 'ख़ज़ांची मदरसा निज़ामिया' : 'Khazanchi · Madrasa Nizamia';
      }
      if (mod === 'muawineen') {
        return language === 'ur' ? 'خزانچی معاونین فنڈنگ' : language === 'hi' ? 'ख़ज़ांची मुआविनीन फ़ंडिंग' : 'Khazanchi · Muawineen Funding';
      }
      return language === 'ur' ? 'خزانچی جامع مسجد' : language === 'hi' ? 'ख़ज़ांची जामा मस्जिद' : 'Khazanchi · Jama Masjid';
    }
    return language === 'ur' ? 'عوامی کھاتہ (صرف مطالعہ)' : language === 'hi' ? 'रीड-ओनली व्यू (केवल देखें)' : 'Read-Only Viewer';
  }, [rbacTier, moduleUnlock, isMadrasaKhazanchi, isMuawinKhazanchi, language]);

  const getDefaultAuthorizedTab = useCallback(
    (role?: TenantRole | null): 'jama_masjid' | 'muawineen' | 'madrasa_nizamia' => {
      if (currentMember?.role === 'khajanchi' && Array.isArray(currentMember.assignedFolders)) {
        if (currentMember.assignedFolders.includes('masjid')) return 'jama_masjid';
        if (currentMember.assignedFolders.includes('muawineen') && activeFolders.muawineen) return 'muawineen';
        if (currentMember.assignedFolders.includes('madrassa_nizamia') && activeFolders.madrasa_nizamia) return 'madrasa_nizamia';
      }
      const target = role ?? activeTenantSession?.role;
      if (target === 'muawin_khazanchi' && activeFolders.muawineen) return 'muawineen';
      if (target === 'madrasa_khazanchi' && activeFolders.madrasa_nizamia) return 'madrasa_nizamia';
      return 'jama_masjid';
    },
    [currentMember, activeTenantSession?.role, activeFolders.muawineen, activeFolders.madrasa_nizamia]
  );

  const [currentOtp, setCurrentOtp] = useState<string | null>(null);
  const [otpExpiry, setOtpExpiry] = useState<number | null>(null);

  const currentYearMonth = useMemo(() => new Date().toISOString().slice(0, 7), []);
  const [activeMonth, setActiveMonth] = useState<string>(currentYearMonth);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('mosque_lang', lang);
    } catch {}
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, []);

  const confirmStartupLanguage = useCallback(
    (lang: Language) => {
      setLanguage(lang);
      try {
        localStorage.setItem(STARTUP_LANGUAGE_CONFIRMED_KEY, '1');
      } catch {}
      setLanguageConfirmed(true);
    },
    [setLanguage]
  );

  useEffect(() => {
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
  };

  // Clear legacy un-scoped financial caches on initial load to enforce tenant isolation
  useEffect(() => {
    try {
      localStorage.removeItem('mosque_transactions_cache');
      localStorage.removeItem('mosque_muawineen_cache');
      localStorage.removeItem('mosque_deleted_transactions_cache');
      localStorage.removeItem('open_cash_book_entries');
    } catch {}
  }, []);

  // Auth observer (tracks Firebase Auth readiness strictly before any Firestore reads)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setFirebaseAuthReady(true);
      if (!user) {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  // Online / Offline network listener
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setSyncStatus('synced');
    };
    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // ON-DEMAND PUBLIC STOREFRONT LISTENER (attaches only when Shopping or Admin opens, or user signs in)
  useEffect(() => {
    if (!shopSyncActivated && !currentUser) return;

    const productsQuery = query(collection(db, 'shop_products'), limit(120));
    const unsubProducts = onSnapshot(
      productsQuery,
      (snapshot) => {
        const list: ShopProduct[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as any;
          list.push({
            ...data,
            id: docSnap.id,
            price: Number(data.price || 0),
            originalPrice: data.originalPrice !== undefined ? Number(data.originalPrice) : undefined,
            inStock: data.inStock !== false,
          } as ShopProduct);
        });
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        setShopProducts(list);
        scheduleLocalStorageCache('mosque_shop_products_cache', list);
      },
      (err) => console.warn('Public shop_products listener warning:', err)
    );

    return () => {
      unsubProducts();
    };
  }, [shopSyncActivated, currentUser]);

  // ON-DEMAND PUBLIC MOSQUE POINTER (single lightweight doc, only when Ledger/Masjid/Auth is needed)
  useEffect(() => {
    if (!ledgerSyncActivated && !currentUser) return;

    const unsubPointer = onSnapshot(
      doc(db, 'public_portal', 'default_mosque'),
      (snap) => {
        if (snap.exists()) {
          setPublicPortalPointer(snap.data() as PublicPortalPointer);
        }
      },
      (err) => console.warn('Public portal pointer listener warning:', err)
    );

    return () => {
      unsubPointer();
    };
  }, [ledgerSyncActivated, currentUser]);

  // STRICT AUTHENTICATED ORGANIZATION RBAC & PRESERVED MOSQUE BOOTSTRAP:
  // Zero accounting/financial Firestore listeners attach while logged out.
  useEffect(() => {
    if (!firebaseAuthReady) return;

    if (!currentUser) {
      setMosqueProfile(null);
      setActiveOrg(null);
      setCurrentMember(null);
      setOrgMembers([]);
      setMemberLoaded(false);
      setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
      setMigrationStatus({
        running: false,
        completed: false,
        migratedTransactions: 0,
        migratedMembers: 0,
        migratedAnnouncements: 0,
        deletedMadinaCount: 0,
      });
      if (activeSessionRef.current) {
        persistSession(null);
      }
      setTransactions([]);
      setMuawineen([]);
      setDeletedTransactions([]);
      setAnnouncements([]);
      setSettings(initialMosqueSettings);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const unsubs: Unsubscribe[] = [];

    // Clear stale session if different Firebase user signed in
    if (activeSessionRef.current && activeSessionRef.current.uid !== currentUser.uid) {
      persistSession(null);
      setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
    }

    const attachOrgAndMosqueListeners = (orgId: string, mosqueId: string) => {
      if (cancelled) return;

      // Live listener on /organizations/{orgId}
      unsubs.push(
        onSnapshot(
          doc(db, 'organizations', orgId),
          (snap) => {
            if (snap.exists()) {
              setActiveOrg(snap.data() as OrganizationProfile);
            }
          },
          (err) => console.warn('Organization listener warning:', err)
        )
      );

      // Live listener on /organizations/{orgId}/members/{uid} (starts strictly in Read-Only mode until folder/portal unlock)
      unsubs.push(
        onSnapshot(
          doc(db, 'organizations', orgId, 'members', currentUser.uid),
          (snap) => {
            if (snap.exists()) {
              const memberData = snap.data() as OrgMemberProfile;
              setCurrentMember(memberData);
              setMemberLoaded(true);
              if (
                !activeSessionRef.current ||
                activeSessionRef.current.uid !== currentUser.uid ||
                activeSessionRef.current.tenantId !== mosqueId
              ) {
                persistSession({
                  tenantId: mosqueId,
                  tenantCode: orgId,
                  tenantName: activeOrg?.nameEnglish || 'Masjid Ledger',
                  role: 'member_readonly',
                  loginMethod: 'email_password',
                  actorLabel: 'Read-Only Viewer',
                  uid: currentUser.uid,
                  signedInAt: new Date().toISOString(),
                });
              }
            } else {
              setMemberLoaded(true);
            }
          },
          (err) => console.warn('Current member listener warning:', err)
        )
      );

      // Live listener on preserved /mosques/{mosqueId} profile doc
      unsubs.push(
        onSnapshot(
          doc(db, 'mosques', mosqueId),
          (docSnap) => {
            if (docSnap.exists()) {
              const p = docSnap.data() as MosqueProfile;
              setMosqueProfile({ ...p, mosqueId });
            }
          },
          (err) => console.warn('Error listening to mosque profile:', err)
        )
      );

      // Live listener on preserved /mosques/{mosqueId}/settings/general
      unsubs.push(
        onSnapshot(
          getTenantSettingsRef(mosqueId),
          { includeMetadataChanges: true },
          (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data() as MosqueSettings;
              setSettings({
                ...initialMosqueSettings,
                ...data,
                presidentName: sanitizeInstitutionalLabel(data.presidentName, initialMosqueSettings.presidentName),
                treasurerName: sanitizeInstitutionalLabel(data.treasurerName, initialMosqueSettings.treasurerName),
                rolePins: DEFAULT_ROLE_PINS,
                activeFolders: {
                  ...DEFAULT_ACTIVE_FOLDERS,
                  ...(data.activeFolders || {}),
                  jama_masjid: true,
                },
              });
              setPublicAppConfig({
                shopOrderEmail: data.shopOrderEmail,
                shopUpiId: data.shopUpiId || data.jamaMasjidUpiId || data.upiId,
                shopUpiPayeeName: data.shopUpiPayeeName || data.jamaMasjidUpiPayeeName || data.upiPayeeName,
                shopQrCodeMode: data.shopQrCodeMode || data.jamaMasjidQrCodeMode || data.qrCodeMode,
                shopCustomQrImageUrl: data.shopCustomQrImageUrl || data.jamaMasjidCustomQrImageUrl || data.customQrImageUrl,
                namazAlertConfig: data.namazAlertConfig,
                forceUpdateNonce: data.forceUpdateNonce,
                forceUpdateMessage: data.forceUpdateMessage,
                forceUpdateAt: data.forceUpdateAt,
                defaultCurrency: data.defaultCurrency,
              });
              if (data.defaultCurrency) {
                setCurrencyState(data.defaultCurrency);
              }
            }
            if (!docSnap.metadata.fromCache && !docSnap.metadata.hasPendingWrites) {
              setLastSyncTime(new Date());
              setSyncStatus('synced');
            }
          },
          (err) => console.warn(`Error listening to /mosques/${mosqueId}/settings/general:`, err)
        )
      );

      // Live listener on preserved /mosques/{mosqueId}/announcements (bounded)
      const announcementsRef = query(getTenantCollectionRef(mosqueId, 'announcements'), limit(100));
      const priorityRank = (p: string) => (p === 'urgent' ? 0 : p === 'important' ? 1 : 2);
      unsubs.push(
        onSnapshot(
          announcementsRef,
          (snapshot) => {
            const list: MosqueAnnouncement[] = [];
            snapshot.forEach((docSnap) => {
              const d = docSnap.data() as Record<string, any>;
              const titleUrdu = String(d.titleUrdu || d.titleUr || d.titleEnglish || d.titleEn || d.titleHindi || d.titleHi || '').trim();
              const titleEnglish = String(d.titleEnglish || d.titleEn || d.titleUrdu || d.titleUr || d.titleHindi || d.titleHi || '').trim();
              const titleHindi = String(d.titleHindi || d.titleHi || d.titleEnglish || d.titleEn || d.titleUrdu || d.titleUr || '').trim();
              if (!titleUrdu && !titleEnglish && !titleHindi) return;
              if (d.active === false) return;
              list.push({
                id: docSnap.id,
                titleUrdu,
                titleHindi,
                titleEnglish,
                messageUrdu: String(d.messageUrdu || d.bodyUr || d.messageEnglish || d.bodyEn || d.messageHindi || d.bodyHi || ''),
                messageHindi: String(d.messageHindi || d.bodyHi || d.messageEnglish || d.bodyEn || d.messageUrdu || d.bodyUr || ''),
                messageEnglish: String(d.messageEnglish || d.bodyEn || d.messageUrdu || d.bodyUr || d.messageHindi || d.bodyHi || ''),
                priority: d.priority === 'urgent' || d.priority === 'important' ? d.priority : 'general',
                pinned: Boolean(d.pinned),
                active: d.active !== false,
                expiresAt: typeof d.expiresAt === 'string' ? d.expiresAt : undefined,
                authorName: String(d.authorName || d.createdByLabel || 'Committee'),
                authorRole: String(d.authorRole || d.createdByRole || 'sadar'),
                createdAt: String(d.createdAt || new Date().toISOString()),
                updatedAt: String(d.updatedAt || d.createdAt || new Date().toISOString()),
              });
            });
            list.sort((a, b) => {
              if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
              const pDiff = priorityRank(a.priority) - priorityRank(b.priority);
              if (pDiff !== 0) return pDiff;
              return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            });
            setAnnouncements(list);
          },
          (err) => console.warn(`Error listening to /mosques/${mosqueId}/announcements:`, err)
        )
      );
    };

    let retryTimer: number | null = null;
    let offlineRetryCount = 0;
    let listenersAttached = false;

    const applyBootstrappedState = (
      org: OrganizationProfile,
      member: OrgMemberProfile,
      profile: MosqueProfile,
      status: MigrationStatus
    ) => {
      setActiveOrg(org);
      setCurrentMember(member);
      setMemberLoaded(true);
      setMosqueProfile(profile);
      setMigrationStatus(status);

      const lockedTenant: TenantDirectoryProfile = {
        id: org.legacyMosqueId,
        code: org.orgCode,
        nameUrdu: org.nameUrdu || org.nameEnglish,
        nameHindi: org.nameHindi || org.nameEnglish,
        nameEnglish: org.nameEnglish,
        city: org.city || '',
        isDefault: org.nameEnglish.toLowerCase().includes('dahrpur'),
        createdAt: org.createdAt,
        updatedAt: org.updatedAt,
      };
      setTenants([lockedTenant]);
      try {
        localStorage.setItem('mosque_tenants_directory_cache', JSON.stringify([lockedTenant]));
      } catch {}

      if (!listenersAttached) {
        listenersAttached = true;
        attachOrgAndMosqueListeners(org.orgId, org.legacyMosqueId);
      }
    };

    const scheduleOfflineRetry = () => {
      if (cancelled || retryTimer !== null || offlineRetryCount >= 2) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      offlineRetryCount += 1;
      const delayMs = offlineRetryCount === 1 ? 6000 : 15000;
      retryTimer = window.setTimeout(() => {
        retryTimer = null;
        if (!cancelled) {
          void bootstrapOrgAndMosque(true);
        }
      }, delayMs);
    };

    const bootstrapOrgAndMosque = async (isRetry: boolean = false) => {
      if (!isRetry) {
        setMigrationStatus((prev) => ({ ...prev, running: true, error: undefined }));
        setMemberLoaded(false);
      }
      const signupInfo = pendingSignupInfoRef.current;
      pendingSignupInfoRef.current = undefined;
      try {
        const { org, member, mosqueProfile: profile, status } = await ensureOrganizationAndMember(
          currentUser,
          signupInfo
        );
        if (cancelled) return;
        saveOrgBootstrapCache(currentUser.uid, { org, member, mosqueProfile: profile });
        applyBootstrappedState(org, member, profile, status);
        setSyncStatus('synced');
      } catch (err: any) {
        if (cancelled) return;
        if (isOfflineFirestoreError(err)) {
          if (signupInfo && !pendingSignupInfoRef.current) {
            pendingSignupInfoRef.current = signupInfo;
          }
          console.warn(
            'Organization/Mosque bootstrap deferred while offline:',
            err?.message || String(err)
          );
          setSyncStatus('offline');
          const cached = loadOrgBootstrapCache(currentUser.uid);
          if (cached) {
            applyBootstrappedState(cached.org, cached.member, cached.mosqueProfile, {
              running: false,
              completed: true,
              migratedTransactions: 0,
              migratedMembers: 0,
              migratedAnnouncements: 0,
              deletedMadinaCount: 0,
            });
          } else {
            setMemberLoaded(true);
            setMigrationStatus((prev) => ({
              ...prev,
              running: false,
              error: undefined,
            }));
          }
          scheduleOfflineRetry();
        } else {
          console.error('Organization/Mosque bootstrap error:', err);
          setMemberLoaded(true);
          setMigrationStatus((prev) => ({
            ...prev,
            running: false,
            error: err?.message || 'Could not initialize organization profile.',
          }));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    const handleOnlineRetry = () => {
      if (cancelled) return;
      offlineRetryCount = 0;
      if (retryTimer !== null) {
        window.clearTimeout(retryTimer);
        retryTimer = null;
      }
      void bootstrapOrgAndMosque(true);
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('online', handleOnlineRetry);
    }

    void bootstrapOrgAndMosque();

    // Authenticated utility listeners (Primary Owner Orders & Group Meetings)
    const isPrimaryStoreOwner =
      (currentUser.email || '').trim().toLowerCase() === PRIMARY_OWNER_EMAIL;

    if (isPrimaryStoreOwner) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'shop_orders'), limit(250)),
          (snapshot) => {
            const list: ShopOrder[] = [];
            snapshot.forEach((docSnap) => {
              const data = docSnap.data() as any;
              list.push({
                ...data,
                id: docSnap.id,
                totalAmount: Number(data.totalAmount || 0),
                items: Array.isArray(data.items) ? data.items : [],
              } as ShopOrder);
            });
            list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
            setShopOrders(list);
          },
          (err) => console.warn('shop_orders listener warning:', err)
        )
      );
    }

    unsubs.push(
      onSnapshot(
        query(collection(db, 'video_meetings'), limit(50)),
        (snapshot) => {
          const list: VideoMeeting[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as any;
            list.push({
              ...data,
              id: docSnap.id,
              participantCount: Number(data.participantCount || 0),
              muteAllActive: Boolean(data.muteAllActive),
            } as VideoMeeting);
          });
          list.sort((a, b) => new Date(b.startedAt || 0).getTime() - new Date(a.startedAt || 0).getTime());
          setVideoMeetings(list);
        },
        (err) => console.warn('video_meetings listener warning:', err)
      )
    );

    return () => {
      cancelled = true;
      if (retryTimer !== null) {
        window.clearTimeout(retryTimer);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnlineRetry);
      }
      unsubs.forEach((u) => u());
    };
  }, [firebaseAuthReady, currentUser, persistSession]);

  // Live Organization Member Directory listener (Strictly for Sadar & Developer)
  useEffect(() => {
    if (
      !currentUser ||
      !activeOrg?.orgId ||
      !currentMember ||
      (currentMember.role !== 'sadar' && currentMember.role !== 'developer')
    ) {
      setOrgMembers([]);
      return;
    }

    const unsub = onSnapshot(
      collection(db, 'organizations', activeOrg.orgId, 'members'),
      (snap) => {
        const list: OrgMemberProfile[] = [];
        snap.forEach((d) => {
          list.push(d.data() as OrgMemberProfile);
        });
        const rank: Record<OrgRole, number> = { developer: 0, sadar: 1, khajanchi: 2, member: 3 };
        list.sort((a, b) => (rank[a.role] ?? 9) - (rank[b.role] ?? 9));
        setOrgMembers(list);
      },
      (err) => console.warn('orgMembers listener warning:', err)
    );
    return () => unsub();
  }, [currentUser, activeOrg?.orgId, currentMember?.role]);

  // FINANCIAL LEDGER & RBAC CREDENTIAL VAULT LISTENERS (On-Demand for public visitors; always active when signed in):
  // Prevents 100 concurrent Home/Hadith/CTET users from attaching 500+ unnecessary financial streams at boot.
  useEffect(() => {
    const mosqueId = ledgerMosqueId;
    realtimeClient.setActiveTenantId(mosqueId);

    if (!mosqueId) {
      setRbacVault(null);
      setTransactions([]);
      setMuawineen([]);
      setDeletedTransactions([]);
      setHasPendingWrites(false);
      setIsFromCache(false);
      return;
    }

    // Hydrate cached ledger immediately; defer live Firestore streams until user signs in or opens a masjid/ledger tab
    if (!currentUser && !ledgerSyncActivated) {
      return;
    }

    const unsubs: Unsubscribe[] = [];
    const currentOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

    // 0. Live RBAC Hashed Credential Vault (/mosques/{mosqueId}/rbac_credentials/vault)
    unsubs.push(
      onSnapshot(
        doc(db, 'mosques', mosqueId, 'rbac_credentials', 'vault'),
        (snap) => {
          if (snap.exists()) {
            setRbacVault(snap.data() as RbacCredentialVault);
          } else {
            setRbacVault(null);
          }
        },
        (err) => console.warn(`RBAC vault listener notice (${mosqueId}):`, err)
      )
    );

    // 0b. Read-only settings listener for unauthenticated public visitors
    if (!currentUser) {
      unsubs.push(
        onSnapshot(
          getTenantSettingsRef(mosqueId),
          (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data() as MosqueSettings;
              setSettings((prev) => ({
                ...prev,
                ...data,
                activeFolders: {
                  ...DEFAULT_ACTIVE_FOLDERS,
                  ...(data.activeFolders || {}),
                  jama_masjid: true,
                },
              }));
            }
          },
          (err) => console.warn(`Public settings listener notice (${mosqueId}):`, err)
        )
      );
    }

    const listenerMeta: Record<'members' | 'transactions', {
      loaded: boolean;
      fromCache: boolean;
      hasPendingWrites: boolean;
      hasError: boolean;
    }> = {
      members: { loaded: false, fromCache: false, hasPendingWrites: false, hasError: false },
      transactions: { loaded: false, fromCache: false, hasPendingWrites: false, hasError: false },
    };

    const recomputeSyncState = () => {
      const entries = Object.values(listenerMeta);
      const anyPending = entries.some((m) => m.hasPendingWrites);
      const anyFromCache = entries.some((m) => m.loaded && m.fromCache);
      const anyError = entries.some((m) => m.hasError);
      const allLoaded = entries.every((m) => m.loaded);

      setHasPendingWrites(anyPending);
      setIsFromCache(anyFromCache);

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSyncStatus(anyPending ? 'pending' : 'offline');
        return;
      }
      if (anyError) {
        setSyncStatus('error');
        return;
      }
      if (anyPending || !allLoaded || anyFromCache) {
        setSyncStatus('syncing');
        return;
      }
      setSyncStatus('synced');
    };

    try {
      const cachedTx = localStorage.getItem(`mosque_tx_${mosqueId}`);
      setTransactions(cachedTx ? (JSON.parse(cachedTx) as Transaction[]) : []);
    } catch {
      setTransactions([]);
    }
    try {
      const cachedMuawineen = localStorage.getItem(`mosque_muawineen_${mosqueId}`);
      setMuawineen(cachedMuawineen ? (JSON.parse(cachedMuawineen) as Muawin[]) : []);
    } catch {
      setMuawineen([]);
    }
    try {
      const cachedDeleted = localStorage.getItem(`mosque_deleted_${mosqueId}`);
      setDeletedTransactions(cachedDeleted ? (JSON.parse(cachedDeleted) as DeletedTransaction[]) : []);
    } catch {
      setDeletedTransactions([]);
    }

    recomputeSyncState();

    // 1. /mosques/{uid}/members listener (bounded for quota safety)
    const membersRef = query(getTenantCollectionRef(mosqueId, 'muawineen'), limit(500));
    unsubs.push(
      onSnapshot(
        membersRef,
        { includeMetadataChanges: true },
        (snapshot) => {
          listenerMeta.members = {
            loaded: true,
            fromCache: snapshot.metadata.fromCache,
            hasPendingWrites: snapshot.metadata.hasPendingWrites,
            hasError: false,
          };
          const list: Muawin[] = [];
          snapshot.forEach((docSnap) => {
            list.push({ ...docSnap.data(), id: docSnap.id } as Muawin);
          });
          list.sort((a, b) => (a.serialNo || '').localeCompare(b.serialNo || '', undefined, { numeric: true }));
          setMuawineen(list);
          scheduleLocalStorageCache(`mosque_muawineen_${mosqueId}`, list);
          if (currentOnline && !snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
            setLastSyncTime(new Date());
          }
          recomputeSyncState();
        },
        (err) => {
          console.warn(`Error listening to /mosques/${mosqueId}/members:`, err);
          listenerMeta.members.hasError = true;
          recomputeSyncState();
        }
      )
    );

    // 2. /mosques/{uid}/transactions listener (bounded for quota safety)
    const transactionsRef = query(getTenantCollectionRef(mosqueId, 'transactions'), limit(2000));
    unsubs.push(
      onSnapshot(
        transactionsRef,
        { includeMetadataChanges: true },
        (snapshot) => {
          listenerMeta.transactions = {
            loaded: true,
            fromCache: snapshot.metadata.fromCache,
            hasPendingWrites: snapshot.metadata.hasPendingWrites,
            hasError: false,
          };
          const list: Transaction[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as any;
            const amt = Number(data.amount || 0);
            list.push({
              ...data,
              id: docSnap.id,
              amount: amt,
            } as Transaction);
          });
          list.sort((a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime());
          setTransactions(list);
          scheduleLocalStorageCache(`mosque_tx_${mosqueId}`, list);
          if (currentOnline && !snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
            setLastSyncTime(new Date());
          }
          recomputeSyncState();
        },
        (err) => {
          console.warn(`Error listening to /mosques/${mosqueId}/transactions:`, err);
          listenerMeta.transactions.hasError = true;
          recomputeSyncState();
        }
      )
    );

    // 3. /mosques/{uid}/deleted_transactions listener (bounded, no metadata double-fire)
    const deletedRef = query(getTenantCollectionRef(mosqueId, 'deleted_transactions'), limit(300));
    unsubs.push(
      onSnapshot(
        deletedRef,
        (snapshot) => {
          const list: DeletedTransaction[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as any;
            list.push({
              ...data,
              id: docSnap.id,
              amount: Number(data.amount || 0),
            } as DeletedTransaction);
          });
          list.sort((a, b) => new Date(b.deletedAt || 0).getTime() - new Date(a.deletedAt || 0).getTime());
          setDeletedTransactions(list);
          scheduleLocalStorageCache(`mosque_deleted_${mosqueId}`, list);
        },
        (err) => {
          console.warn(`Error listening to /mosques/${mosqueId}/deleted_transactions:`, err);
        }
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [currentUser, ledgerSyncActivated, activeTenantSession?.tenantId, activeTenantSession?.role]);

  // Sub-50ms WebSocket entity delta sync listener (strictly tenant-isolated for financial entities!)
  const activeTenantIdRef = useRef<string | null>(activeTenantSession?.tenantId || null);
  useEffect(() => {
    activeTenantIdRef.current = activeTenantSession?.tenantId || null;
  }, [activeTenantSession?.tenantId]);

  useEffect(() => {
    return realtimeClient.subscribeMessages((msg) => {
      // Layer 1 Auto Sign-Out: Instant real-time WebSocket revocation on Member PIN rotation
      if (msg?.type === 'member_pin:rotated') {
        const rotatedTenantId = String(msg.tenantId || '');
        const rotatedVersion = Number(msg.pinVersion || 0);
        if (rotatedTenantId && rotatedTenantId === activeTenantIdRef.current) {
          setMemberPinMeta({
            tenantId: rotatedTenantId,
            version: rotatedVersion || 1,
            length: msg.length === 6 ? 6 : 4,
            isDefault: Boolean(msg.isDefault),
            updatedAt: String(msg.rotatedAt || new Date().toISOString()),
            updatedByRole: typeof msg.updatedByRole === 'string' ? msg.updatedByRole : undefined,
            updatedByLabel: typeof msg.updatedByLabel === 'string' ? msg.updatedByLabel : undefined,
          });
          const sess = activeSessionRef.current;
          if (
            sess?.role === 'member_readonly' &&
            sess.tenantId === rotatedTenantId &&
            rotatedVersion > Number(sess.pinVersion ?? 1)
          ) {
            revokeMemberSessionForPinRotation(rotatedTenantId);
          }
        }
        return;
      }

      if (msg?.type !== 'sync:entity') return;
      const entity = String(msg.entity || '');
      const action = String(msg.action || '');
      const itemId = typeof msg.id === 'string' ? msg.id : '';
      const msgTenantId = typeof msg.tenantId === 'string' ? msg.tenantId : '';
      const payload = msg.data as any;
      const currentTenantId = activeTenantIdRef.current;

      // Public entities
      if (entity === 'tenants') {
        if (action === 'upsert' && payload?.id) {
          setTenants((prev) => {
            const next = [payload as TenantDirectoryProfile, ...prev.filter((t) => t.id !== payload.id)];
            next.sort((a, b) => {
              if (a.id === DEFAULT_TENANT_ID) return -1;
              if (b.id === DEFAULT_TENANT_ID) return 1;
              return a.nameEnglish.localeCompare(b.nameEnglish);
            });
            try {
              localStorage.setItem('mosque_tenants_directory_cache', JSON.stringify(next));
            } catch {}
            return next;
          });
        }
        return;
      }

      if (entity === 'shop_products') {
        if (action === 'upsert' && payload?.id) {
          setShopProducts((prev) => {
            const next = [payload as ShopProduct, ...prev.filter((p) => p.id !== payload.id)];
            try {
              localStorage.setItem('mosque_shop_products_cache', JSON.stringify(next));
            } catch {}
            return next;
          });
        } else if (action === 'delete' && itemId) {
          setShopProducts((prev) => prev.filter((p) => p.id !== itemId));
        }
        return;
      }

      if (entity === 'shop_orders') {
        if (action === 'upsert' && payload?.id) {
          setShopOrders((prev) => {
            const next = [payload as ShopOrder, ...prev.filter((o) => o.id !== payload.id)];
            try {
              localStorage.setItem('mosque_shop_orders_cache', JSON.stringify(next));
            } catch {}
            return next;
          });
        }
        return;
      }

      if (entity === 'video_meetings') {
        if (action === 'upsert' && payload?.id) {
          setVideoMeetings((prev) => {
            const existing = prev.find((m) => m.id === payload.id);
            const mergedItem = existing ? { ...existing, ...payload } : (payload as VideoMeeting);
            const next = [mergedItem, ...prev.filter((m) => m.id !== payload.id)].sort(
              (a, b) => new Date(b.startedAt || 0).getTime() - new Date(a.startedAt || 0).getTime()
            );
            try {
              localStorage.setItem('mosque_video_meetings_cache', JSON.stringify(next));
            } catch {}
            return next;
          });
        }
        return;
      }

      // STRICT TENANT GATE for financial entities
      if (!currentTenantId || !msgTenantId || msgTenantId !== currentTenantId) {
        return;
      }

      if (entity === 'settings' && action === 'upsert' && payload && typeof payload === 'object') {
        setSettings((prev) => ({ ...prev, ...payload } as MosqueSettings));
        if (payload.defaultCurrency) {
          setCurrencyState(payload.defaultCurrency as Currency);
        }
      } else if (entity === 'transactions') {
        if (action === 'upsert' && payload?.id) {
          setTransactions((prev) => {
            const next = [payload as Transaction, ...prev.filter((t) => t.id !== payload.id)].sort(
              (a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime()
            );
            try {
              localStorage.setItem(`mosque_tx_${currentTenantId}`, JSON.stringify(next));
            } catch {}
            return next;
          });
        } else if (action === 'delete' && itemId) {
          setTransactions((prev) => {
            const next = prev.filter((t) => t.id !== itemId);
            try {
              localStorage.setItem(`mosque_tx_${currentTenantId}`, JSON.stringify(next));
            } catch {}
            return next;
          });
        }
      } else if (entity === 'deleted_transactions') {
        if (action === 'upsert' && payload?.id) {
          setDeletedTransactions((prev) => {
            const next = [payload as DeletedTransaction, ...prev.filter((d) => d.id !== payload.id)];
            try {
              localStorage.setItem(`mosque_deleted_${currentTenantId}`, JSON.stringify(next));
            } catch {}
            return next;
          });
        } else if (action === 'delete' && itemId) {
          setDeletedTransactions((prev) => {
            const next = prev.filter((d) => d.id !== itemId);
            try {
              localStorage.setItem(`mosque_deleted_${currentTenantId}`, JSON.stringify(next));
            } catch {}
            return next;
          });
        }
      } else if (entity === 'muawineen') {
        if (action === 'upsert' && payload?.id) {
          setMuawineen((prev) => {
            const next = [payload as Muawin, ...prev.filter((m) => m.id !== payload.id)].sort((a, b) =>
              (a.serialNo || '').localeCompare(b.serialNo || '', undefined, { numeric: true })
            );
            try {
              localStorage.setItem(`mosque_muawineen_${currentTenantId}`, JSON.stringify(next));
            } catch {}
            return next;
          });
        } else if (action === 'delete' && itemId) {
          setMuawineen((prev) => prev.filter((m) => m.id !== itemId));
        }
      }
    });
  }, []);

  const resolveCredentialsFromSettings = (targetSettings?: Partial<MosqueSettings>): SecurityCredentials => {
    return {
      masjid: {
        id: targetSettings?.credentials?.masjid?.id || defaultCredentials.masjid.id,
        pass: targetSettings?.credentials?.masjid?.pass || defaultCredentials.masjid.pass,
        email: targetSettings?.credentials?.masjid?.email,
      },
      muawin: {
        id: targetSettings?.credentials?.muawin?.id || defaultCredentials.muawin.id,
        pass: targetSettings?.credentials?.muawin?.pass || defaultCredentials.muawin.pass,
        email: targetSettings?.credentials?.muawin?.email,
      },
      madrasa: {
        id: targetSettings?.credentials?.madrasa?.id || defaultCredentials.madrasa.id,
        pass: targetSettings?.credentials?.madrasa?.pass || defaultCredentials.madrasa.pass,
        email: targetSettings?.credentials?.madrasa?.email,
      },
      sadar: {
        id: targetSettings?.credentials?.sadar?.id || defaultCredentials.sadar.id,
        pass: targetSettings?.credentials?.sadar?.pass || defaultCredentials.sadar.pass,
        email: targetSettings?.credentials?.sadar?.email || defaultCredentials.sadar.email,
      },
      admin: {
        id: targetSettings?.credentials?.admin?.id || defaultCredentials.admin?.id || 'admin',
        pass: targetSettings?.credentials?.admin?.pass || defaultCredentials.admin?.pass || '',
        email: targetSettings?.credentials?.admin?.email || defaultCredentials.admin?.email || '',
      },
    };
  };

  const getCredentials = (): SecurityCredentials => {
    return resolveCredentialsFromSettings(settings);
  };

  const findTenantByIdOrCode = (tenantIdOrCode: string): TenantDirectoryProfile | undefined => {
    const clean = String(tenantIdOrCode || '').trim();
    const upper = sanitizeTenantCode(clean);
    return tenants.find(
      (t) => t.id === clean || sanitizeTenantCode(t.code) === upper
    );
  };

  const loginToTenant = async (
    tenantIdOrCode: string,
    role: TenantRole,
    id: string,
    pass: string
  ): Promise<{ success: boolean; error?: string; session?: ActiveTenantSession }> => {
    const targetTenant = findTenantByIdOrCode(tenantIdOrCode);
    if (!targetTenant) {
      return {
        success: false,
        error:
          language === 'ur'
            ? 'منتخب کردہ مسجد یا گروپ کوڈ نہیں ملا۔ براہِ کرم درست کوڈ درج کریں۔'
            : language === 'hi'
              ? 'चयनित मस्जिद या ग्रुप कोड नहीं मिला। कृपया सही कोड दर्ज करें।'
              : 'Selected Mosque / Group code was not found. Please check the code.',
      };
    }

    const cleanId = id.trim().toLowerCase();
    const cleanPass = pass.trim();
    if (!cleanId || !cleanPass) {
      return {
        success: false,
        error:
          language === 'ur'
            ? 'براہِ کرم یوزر آئی ڈی اور پاس ورڈ دونوں درج کریں'
            : language === 'hi'
              ? 'कृपया यूज़र आईडी और पासवर्ड दोनों दर्ज करें'
              : 'Please enter both User ID and Password',
      };
    }

    try {
      const snap = await getDoc(getTenantSettingsRef(targetTenant.id));
      const tenantSettings = snap.exists() ? (snap.data() as Partial<MosqueSettings>) : undefined;
      if (targetTenant.id !== DEFAULT_TENANT_ID && !tenantSettings?.credentials) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'اس مسجد کے سیکیورٹی ریکارڈز دستیاب نہیں ہیں۔'
              : language === 'hi'
                ? 'इस मस्जिद के सुरक्षा रिकॉर्ड उपलब्ध नहीं हैं।'
                : 'Security records for this mosque are unavailable.',
        };
      }
      const creds = resolveCredentialsFromSettings(tenantSettings);
      const roleCred =
        role === 'sadar'
          ? creds.sadar
          : role === 'admin'
            ? creds.admin || defaultCredentials.admin!
            : role === 'masjid_khazanchi'
              ? creds.masjid
              : role === 'muawin_khazanchi'
                ? creds.muawin
                : creds.madrasa;

      if (cleanId === roleCred.id.trim().toLowerCase() && cleanPass === roleCred.pass.trim()) {
        const tenantDisplayName =
          language === 'ur'
            ? targetTenant.nameUrdu || targetTenant.nameEnglish
            : language === 'hi'
              ? targetTenant.nameHindi || targetTenant.nameEnglish
              : targetTenant.nameEnglish;

        const session: ActiveTenantSession = {
          tenantId: targetTenant.id,
          tenantCode: targetTenant.code,
          tenantName: tenantDisplayName,
          role,
          loginMethod: 'credentials',
          actorLabel: roleCred.id,
          signedInAt: new Date().toISOString(),
        };
        persistSession(session);
        return { success: true, session };
      }

      return {
        success: false,
        error:
          language === 'ur'
            ? 'آئی ڈی، پاس ورڈ یا منتخب عہدہ درست نہیں ہے۔'
            : language === 'hi'
              ? 'आईडी, पासवर्ड या चुना गया पद सही नहीं है।'
              : 'Invalid User ID, Password, or Role for this mosque.',
      };
    } catch (err: any) {
      console.error('Tenant login error:', err);
      return {
        success: false,
        error:
          language === 'ur'
            ? 'لاگ ان کی تصدیق میں خرابی آئی۔ انٹرنیٹ چیک کریں۔'
            : language === 'hi'
              ? 'लॉगिन सत्यापन में त्रुटि आई। इंटरनेट जांचें।'
              : 'Could not verify login right now. Please check connection.',
      };
    }
  };

  const getLocalizedRoleName = useCallback(
    (role: TenantRole): string => {
      if (role === 'sadar') return language === 'ur' ? 'صدر' : language === 'hi' ? 'सदर' : 'Sadar';
      if (role === 'admin') return language === 'ur' ? 'ایڈمن' : language === 'hi' ? 'एडमिन' : 'Admin';
      if (role === 'masjid_khazanchi') return language === 'ur' ? 'مسجد خزانچی' : language === 'hi' ? 'मस्जिद ख़ज़ांची' : 'Masjid Khazanchi';
      if (role === 'muawin_khazanchi') return language === 'ur' ? 'معاونین خزانچی' : language === 'hi' ? 'मुआविनीन ख़ज़ांची' : 'Muawineen Khazanchi';
      if (role === 'madrasa_khazanchi') return language === 'ur' ? 'مدرسہ خزانچی' : language === 'hi' ? 'मदरसा ख़ज़ांची' : 'Madrasa Khazanchi';
      return language === 'ur' ? 'ممبر' : language === 'hi' ? 'मेंबर' : 'Member';
    },
    [language]
  );

  const loginWithGoogleForTenant = async (
    tenantIdOrCode: string,
    expectedRole?: Exclude<TenantRole, 'member_readonly'>
  ): Promise<{ success: boolean; error?: string; session?: ActiveTenantSession }> => {
    const targetTenant = findTenantByIdOrCode(tenantIdOrCode);
    if (!targetTenant) {
      return {
        success: false,
        error:
          language === 'ur'
            ? 'پہلے اپنی مسجد یا گروپ منتخب کریں۔'
            : language === 'hi'
              ? 'पहले अपनी मस्जिद या ग्रुप चुनें।'
              : 'Please select your Mosque / Group first.',
      };
    }

    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const user = cred.user;
      const emailLower = (user.email || '').trim().toLowerCase();
      if (!emailLower) {
        return {
          success: false,
          error: 'Google account email not available.',
        };
      }

      let matchedRole: Exclude<TenantRole, 'member_readonly'> | null = null;
      let existingStatus: AccountStatus = 'active';
      let existingCreatedAt: string | undefined;

      // 1. Check explicit tenant membership record by UID
      try {
        const memberSnap = await getDoc(doc(db, 'tenants', targetTenant.id, 'members', user.uid));
        if (memberSnap.exists()) {
          const mData = memberSnap.data() as { role?: TenantRole; status?: AccountStatus; createdAt?: string };
          if (mData.status === 'suspended') {
            existingStatus = 'suspended';
          }
          existingCreatedAt = mData.createdAt;
          if (
            mData.role &&
            ['sadar', 'admin', 'masjid_khazanchi', 'muawin_khazanchi', 'madrasa_khazanchi'].includes(mData.role)
          ) {
            matchedRole = mData.role as Exclude<TenantRole, 'member_readonly'>;
          }
        }
      } catch {}

      if (existingStatus === 'suspended') {
        await signOut(auth).catch(() => {});
        return {
          success: false,
          error:
            language === 'ur'
              ? 'یہ اکاؤنٹ صدر کی طرف سے عارضی طور پر معطل ہے۔ بحالی کے لیے صدر سے رابطہ کریں۔'
              : language === 'hi'
                ? 'यह खाता सदर द्वारा अस्थायी रूप से निलंबित है। बहाली के लिए सदर से संपर्क करें।'
                : 'This account has been suspended by the Sadar. Please contact the Sadar to restore access.',
        };
      }

      // 2. Check tenant settings credentials email mapping
      if (!matchedRole) {
        const settingsSnap = await getDoc(getTenantSettingsRef(targetTenant.id));
        const tenantSettings = settingsSnap.exists() ? (settingsSnap.data() as Partial<MosqueSettings>) : undefined;
        const creds = resolveCredentialsFromSettings(tenantSettings);

        const sadarEmail = (creds.sadar.email || (targetTenant.id === DEFAULT_TENANT_ID ? BOOTSTRAP_SADAR_EMAIL : '')).trim().toLowerCase();
        const adminEmail = (creds.admin?.email || '').trim().toLowerCase();
        const masjidEmail = (creds.masjid.email || '').trim().toLowerCase();
        const muawinEmail = (creds.muawin.email || '').trim().toLowerCase();
        const madrasaEmail = (creds.madrasa.email || '').trim().toLowerCase();

        if (sadarEmail && emailLower === sadarEmail) {
          matchedRole = 'sadar';
        } else if (adminEmail && emailLower === adminEmail) {
          matchedRole = 'admin';
        } else if (masjidEmail && emailLower === masjidEmail) {
          matchedRole = 'masjid_khazanchi';
        } else if (muawinEmail && emailLower === muawinEmail) {
          matchedRole = 'muawin_khazanchi';
        } else if (madrasaEmail && emailLower === madrasaEmail) {
          matchedRole = 'madrasa_khazanchi';
        }
      }

      if (!matchedRole) {
        await signOut(auth).catch(() => {});
        return {
          success: false,
          error:
            language === 'ur'
              ? `ای میل (${user.email}) اس مسجد میں صدر، ایڈمن یا خزانچی کے طور پر رجسٹرڈ نہیں ہے۔`
              : language === 'hi'
                ? `ईमेल (${user.email}) इस मस्जिद में सदर, एडमिन या ख़ज़ांची के रूप में पंजीकृत नहीं है।`
                : `Email (${user.email}) is not authorized as Sadar, Admin, or Khazanchi for ${targetTenant.nameEnglish}.`,
        };
      }

      if (expectedRole && matchedRole !== expectedRole) {
        await signOut(auth).catch(() => {});
        const expectedName = getLocalizedRoleName(expectedRole);
        const actualName = getLocalizedRoleName(matchedRole);
        return {
          success: false,
          error:
            language === 'ur'
              ? `یہ ای میل "${actualName}" کے طور پر رجسٹرڈ ہے، "${expectedName}" کے طور پر نہیں۔ براہِ کرم "${actualName}" منتخب کر کے لاگ ان کریں۔`
              : language === 'hi'
                ? `यह ईमेल "${actualName}" के रूप में पंजीकृत है, "${expectedName}" के रूप में नहीं। कृपया "${actualName}" चुनकर लॉगिन करें।`
                : `This email is registered as "${actualName}", not "${expectedName}". Please select "${actualName}" to sign in.`,
        };
      }

      // Sync verified member document for Firestore RBAC rules
      const nowIso = new Date().toISOString();
      void setDoc(
        doc(db, 'tenants', targetTenant.id, 'members', user.uid),
        sanitizeForFirestore({
          uid: user.uid,
          email: emailLower,
          displayName: (user.displayName || user.email || matchedRole).slice(0, 120),
          role: matchedRole,
          status: 'active',
          lastLoginAt: nowIso,
          createdAt: existingCreatedAt || nowIso,
          updatedAt: nowIso,
        }),
        { merge: true }
      ).catch(() => {});

      // Record non-blocking sign-in audit log
      const logId = `login_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      void setDoc(
        getTenantDocRef(targetTenant.id, 'audit_logs', logId),
        sanitizeForFirestore({
          id: logId,
          action: 'ACCOUNT_SIGN_IN',
          actorUid: user.uid,
          actorLabel: (user.displayName || emailLower).slice(0, 120),
          actorRole: matchedRole,
          details: `Google Sign-In (${emailLower})`,
          createdAt: nowIso,
        })
      ).catch(() => {});

      const tenantDisplayName =
        language === 'ur'
          ? targetTenant.nameUrdu || targetTenant.nameEnglish
          : language === 'hi'
            ? targetTenant.nameHindi || targetTenant.nameEnglish
            : targetTenant.nameEnglish;

      const session: ActiveTenantSession = {
        tenantId: targetTenant.id,
        tenantCode: targetTenant.code,
        tenantName: tenantDisplayName,
        role: matchedRole,
        loginMethod: 'google',
        actorLabel: user.displayName || emailLower,
        uid: user.uid,
        signedInAt: nowIso,
      };
      persistSession(session);
      return { success: true, session };
    } catch (err: any) {
      console.error('Google tenant login error:', err);
      return {
        success: false,
        error:
          language === 'ur'
            ? 'گوگل لاگ ان مکمل نہیں ہو سکا۔ دوبارہ کوشش کریں۔'
            : language === 'hi'
              ? 'गूगल लॉगिन पूरा नहीं हो सका। कृपया पुनः प्रयास करें।'
              : 'Google sign-in could not be completed.',
      };
    }
  };

  const loginAdminWithEmailPassword = async (
    tenantIdOrCode: string,
    email: string,
    password: string,
    expectedRole?: Exclude<TenantRole, 'member_readonly'>
  ): Promise<{ success: boolean; error?: string; session?: ActiveTenantSession; needsProviderSetup?: boolean }> => {
    const targetTenant = findTenantByIdOrCode(tenantIdOrCode);
    if (!targetTenant) {
      return {
        success: false,
        error:
          language === 'ur'
            ? 'پہلے اپنی مسجد یا گروپ منتخب کریں۔'
            : language === 'hi'
              ? 'पहले अपनी मस्जिद या ग्रुप चुनें।'
              : 'Please select your Mosque / Group first.',
      };
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '');
    if (!cleanEmail || !cleanPass) {
      return {
        success: false,
        error:
          language === 'ur'
            ? 'براہِ کرم ای میل اور پاس ورڈ دونوں درج کریں۔'
            : language === 'hi'
              ? 'कृपया ईमेल और पासवर्ड दोनों दर्ज करें।'
              : 'Please enter both Email and Password.',
      };
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
      const user = cred.user;
      const emailLower = (user.email || cleanEmail).trim().toLowerCase();

      let matchedRole: Exclude<TenantRole, 'member_readonly'> | null = null;
      let existingStatus: AccountStatus = 'active';
      let existingCreatedAt: string | undefined;

      try {
        const memberSnap = await getDoc(doc(db, 'tenants', targetTenant.id, 'members', user.uid));
        if (memberSnap.exists()) {
          const mData = memberSnap.data() as { role?: TenantRole; status?: AccountStatus; createdAt?: string };
          if (mData.status === 'suspended') {
            existingStatus = 'suspended';
          }
          existingCreatedAt = mData.createdAt;
          if (
            mData.role &&
            ['sadar', 'admin', 'masjid_khazanchi', 'muawin_khazanchi', 'madrasa_khazanchi'].includes(mData.role)
          ) {
            matchedRole = mData.role as Exclude<TenantRole, 'member_readonly'>;
          }
        }
      } catch {}

      if (existingStatus === 'suspended') {
        await signOut(auth).catch(() => {});
        return {
          success: false,
          error:
            language === 'ur'
              ? 'یہ اکاؤنٹ صدر کی طرف سے عارضی طور پر معطل ہے۔ بحالی کے لیے صدر سے رابطہ کریں۔'
              : language === 'hi'
                ? 'यह खाता सदर द्वारा अस्थायी रूप से निलंबित है। बहाली के लिए सदर से संपर्क करें।'
                : 'This account has been suspended by the Sadar. Please contact the Sadar to restore access.',
        };
      }

      if (!matchedRole) {
        const settingsSnap = await getDoc(getTenantSettingsRef(targetTenant.id));
        const tenantSettings = settingsSnap.exists() ? (settingsSnap.data() as Partial<MosqueSettings>) : undefined;
        const creds = resolveCredentialsFromSettings(tenantSettings);

        const sadarEmail = (creds.sadar.email || (targetTenant.id === DEFAULT_TENANT_ID ? BOOTSTRAP_SADAR_EMAIL : '')).trim().toLowerCase();
        const adminEmail = (creds.admin?.email || '').trim().toLowerCase();
        const masjidEmail = (creds.masjid.email || '').trim().toLowerCase();
        const muawinEmail = (creds.muawin.email || '').trim().toLowerCase();
        const madrasaEmail = (creds.madrasa.email || '').trim().toLowerCase();

        if (sadarEmail && emailLower === sadarEmail) {
          matchedRole = 'sadar';
        } else if (adminEmail && emailLower === adminEmail) {
          matchedRole = 'admin';
        } else if (masjidEmail && emailLower === masjidEmail) {
          matchedRole = 'masjid_khazanchi';
        } else if (muawinEmail && emailLower === muawinEmail) {
          matchedRole = 'muawin_khazanchi';
        } else if (madrasaEmail && emailLower === madrasaEmail) {
          matchedRole = 'madrasa_khazanchi';
        }
      }

      if (!matchedRole) {
        await signOut(auth).catch(() => {});
        return {
          success: false,
          error:
            language === 'ur'
              ? `ای میل (${emailLower}) اس مسجد میں صدر، ایڈمن یا خزانچی کے طور پر مجاز نہیں ہے۔`
              : language === 'hi'
                ? `ईमेल (${emailLower}) इस मस्जिद में सदर, एडमिन या ख़ज़ांची के रूप में अधिकृत नहीं है।`
                : `Email (${emailLower}) is not authorized as Sadar, Admin, or Khazanchi for ${targetTenant.nameEnglish}.`,
        };
      }

      if (expectedRole && matchedRole !== expectedRole) {
        await signOut(auth).catch(() => {});
        const expectedName = getLocalizedRoleName(expectedRole);
        const actualName = getLocalizedRoleName(matchedRole);
        return {
          success: false,
          error:
            language === 'ur'
              ? `یہ ای میل "${actualName}" کے طور پر رجسٹرڈ ہے، "${expectedName}" کے طور پر نہیں۔ براہِ کرم "${actualName}" منتخب کر کے لاگ ان کریں۔`
              : language === 'hi'
                ? `यह ईमेल "${actualName}" के रूप में पंजीकृत है, "${expectedName}" के रूप में नहीं। कृपया "${actualName}" चुनकर लॉगिन करें।`
                : `This email is registered as "${actualName}", not "${expectedName}". Please select "${actualName}" to sign in.`,
        };
      }

      const nowIso = new Date().toISOString();
      void setDoc(
        doc(db, 'tenants', targetTenant.id, 'members', user.uid),
        sanitizeForFirestore({
          uid: user.uid,
          email: emailLower,
          displayName: (user.displayName || emailLower).slice(0, 120),
          role: matchedRole,
          status: 'active',
          lastLoginAt: nowIso,
          createdAt: existingCreatedAt || nowIso,
          updatedAt: nowIso,
        }),
        { merge: true }
      ).catch(() => {});

      const logId = `login_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      void setDoc(
        getTenantDocRef(targetTenant.id, 'audit_logs', logId),
        sanitizeForFirestore({
          id: logId,
          action: 'ACCOUNT_SIGN_IN',
          actorUid: user.uid,
          actorLabel: (user.displayName || emailLower).slice(0, 120),
          actorRole: matchedRole,
          details: `Email/Password Sign-In (${emailLower})`,
          createdAt: nowIso,
        })
      ).catch(() => {});

      const tenantDisplayName =
        language === 'ur'
          ? targetTenant.nameUrdu || targetTenant.nameEnglish
          : language === 'hi'
            ? targetTenant.nameHindi || targetTenant.nameEnglish
            : targetTenant.nameEnglish;

      const session: ActiveTenantSession = {
        tenantId: targetTenant.id,
        tenantCode: targetTenant.code,
        tenantName: tenantDisplayName,
        role: matchedRole,
        loginMethod: 'email_password',
        actorLabel: user.displayName || emailLower,
        uid: user.uid,
        signedInAt: nowIso,
      };
      persistSession(session);
      return { success: true, session };
    } catch (err: any) {
      const code = String(err?.code || '');
      if (code === 'auth/operation-not-allowed') {
        return {
          success: false,
          needsProviderSetup: true,
          error:
            language === 'ur'
              ? 'Firebase Console میں Email/Password سائن اِن ابھی فعال نہیں ہے۔ نیچے "Google سے جاری رکھیں" استعمال کریں۔'
              : language === 'hi'
                ? 'Firebase Console में Email/Password साइन-इन अभी चालू नहीं है। कृपया नीचे "Google से जारी रखें" का उपयोग करें।'
                : 'Email/Password sign-in is not yet enabled in Firebase Console. Use "Continue with Google" below or enable Email/Password in Firebase Console.',
        };
      }
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found' ||
        code === 'auth/invalid-email'
      ) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'ای میل یا پاس ورڈ درست نہیں ہے۔ براہِ کرم دوبارہ جانچ کریں۔'
              : language === 'hi'
                ? 'ईमेल या पासवर्ड सही नहीं है। कृपया दोबारा जांचें।'
                : 'Invalid admin email or password. Please verify and try again.',
        };
      }
      return {
        success: false,
        error:
          language === 'ur'
            ? 'ایڈمن لاگ ان مکمل نہیں ہو سکا۔ انٹرنیٹ چیک کریں یا Google سائن اِن آزمائیں۔'
            : language === 'hi'
              ? 'एडमिन लॉगिन पूरा नहीं हो सका। इंटरनेट जांचें या Google साइन-इन आज़माएं।'
              : 'Admin sign-in failed. Please check connection or try Google Sign-In.',
      };
    }
  };

  const loginMemberWithPin = async (
    tenantIdOrCode: string,
    pin: string
  ): Promise<{ success: boolean; error?: string; session?: ActiveTenantSession }> => {
    const targetTenant = findTenantByIdOrCode(tenantIdOrCode);
    if (!targetTenant) {
      return {
        success: false,
        error:
          language === 'ur'
            ? 'منتخب کردہ مسجد نہیں ملی۔'
            : language === 'hi'
              ? 'चयनित मस्जिद नहीं मिली।'
              : 'Selected mosque was not found.',
      };
    }

    const cleanPin = String(pin || '').replace(/\D/g, '');
    if (cleanPin.length !== 4 && cleanPin.length !== 6) {
      return {
        success: false,
        error:
          language === 'ur'
            ? 'براہِ کرم 4 یا 6 ہندسوں کا درست پن درج کریں۔'
            : language === 'hi'
              ? 'कृपया 4 या 6 अंकों का सही पिन दर्ज करें।'
              : 'Please enter a valid 4-digit or 6-digit numeric PIN.',
      };
    }

    try {
      const res = await fetch('/api/auth/member-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId: targetTenant.id, pin: cleanPin }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        if (res.status === 429) {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'بہت زیادہ غلط کوششیں۔ براہِ کرم چند منٹ بعد کوشش کریں۔'
                : language === 'hi'
                  ? 'बहुत अधिक गलत प्रयास। कृपया कुछ मिनट बाद पुनः प्रयास करें।'
                  : 'Too many PIN attempts. Please wait a few minutes and try again.',
          };
        }
        return {
          success: false,
          error:
            language === 'ur'
              ? 'درج کردہ ممبر پن غلط ہے۔'
              : language === 'hi'
                ? 'दर्ज किया गया मेंबर पिन गलत है।'
                : 'Incorrect Member PIN. Please try again.',
        };
      }

      // Ensure Member PIN sessions NEVER inherit an active Firebase Admin UID
      if (auth.currentUser) {
        await signOut(auth).catch(() => {});
      }

      const tenantDisplayName =
        language === 'ur'
          ? targetTenant.nameUrdu || targetTenant.nameEnglish
          : language === 'hi'
            ? targetTenant.nameHindi || targetTenant.nameEnglish
            : targetTenant.nameEnglish;

      const session: ActiveTenantSession = {
        tenantId: targetTenant.id,
        tenantCode: targetTenant.code,
        tenantName: tenantDisplayName,
        role: 'member_readonly',
        loginMethod: 'member_pin',
        actorLabel: 'Member (Read-Only)',
        pinVersion: Number(data.pinVersion || 1),
        signedInAt: new Date().toISOString(),
      };
      setPinRevokedNotice(null);
      persistSession(session);
      return { success: true, session };
    } catch {
      return {
        success: false,
        error:
          language === 'ur'
            ? 'پن کی تصدیق میں خرابی آئی۔ انٹرنیٹ چیک کریں۔'
            : language === 'hi'
              ? 'पिन सत्यापन में त्रुटि आई। इंटरनेट जांचें।'
              : 'Could not verify PIN right now. Please check connection.',
      };
    }
  };

  const executeMemberPinMutation = async (
    action: 'update' | 'reset',
    newPin?: string
  ): Promise<{ success: boolean; error?: string; meta?: MemberPinMetadata }> => {
    if (!canManageMemberPin || !activeTenantSession) {
      return {
        success: false,
        error:
          language === 'ur'
            ? 'صرف صدر یا خزانچی ممبر ریڈ اونلی پن تبدیل یا ری سیٹ کر سکتے ہیں۔'
            : language === 'hi'
              ? 'केवल सदर या ख़ज़ांची मेंबर रीड-ओनली पिन बदल या रीसेट कर सकते हैं।'
              : 'Only Sadar or Khazanchi officers can update or reset the Member PIN.',
      };
    }

    let cleanPin = '';
    if (action === 'update') {
      cleanPin = String(newPin || '').replace(/\D/g, '');
      if (cleanPin.length !== 4 && cleanPin.length !== 6) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'نیا پن 4 یا 6 ہندسوں پر مشتمل ہونا چاہیے۔'
              : language === 'hi'
                ? 'नया पिन 4 या 6 अंकों का होना चाहिए।'
                : 'New PIN must be 4 or 6 numeric digits.',
        };
      }
    }

    if (!auth.currentUser) {
      return {
        success: false,
        error:
          language === 'ur'
            ? 'پن تبدیل کرنے کے لیے گوگل یا ای میل ایڈمن سائن اِن ضروری ہے۔'
            : language === 'hi'
              ? 'पिन बदलने के लिए गूगल या ईमेल एडमिन साइन-इन आवश्यक है।'
              : 'Please sign in with Firebase Admin (Email/Password or Google) to update the Member PIN.',
      };
    }

    try {
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch('/api/auth/member-pin/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: activeTenantSession.tenantId,
          action,
          ...(action === 'update' ? { newPin: cleanPin } : {}),
          idToken,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        return { success: false, error: data?.error || 'Failed to update Member PIN.' };
      }

      const meta: MemberPinMetadata = {
        tenantId: data.tenantId || activeTenantSession.tenantId,
        version: Number(data.version || 1),
        length: data.length === 6 ? 6 : 4,
        isDefault: Boolean(data.isDefault),
        updatedAt: String(data.updatedAt || new Date().toISOString()),
        updatedByRole: data.updatedByRole || activeTenantSession.role,
        updatedByLabel: data.updatedByLabel || activeTenantSession.actorLabel,
      };
      setMemberPinMeta(meta);

      // Sync non-sensitive PIN version metadata to Firestore settings so all active/sleeping Member devices auto sign-out
      const updatedByDisplay = `${meta.updatedByLabel || activeTenantSession.actorLabel} (${activeRoleLabel || activeTenantSession.role})`;
      await updateSettings({
        memberPinVersion: meta.version,
        memberPinLength: meta.length,
        memberPinIsDefault: meta.isDefault,
        memberPinUpdatedAt: meta.updatedAt,
        memberPinUpdatedBy: updatedByDisplay,
      }).catch(() => {});

      // Write non-sensitive immutable audit log entry (never stores PIN digits)
      try {
        const logId = `pin_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
        await setDoc(
          getTenantDocRef(activeTenantSession.tenantId, 'audit_logs', logId),
          sanitizeForFirestore({
            id: logId,
            action: action === 'reset' ? 'MEMBER_PIN_RESET' : 'MEMBER_PIN_UPDATED',
            actorUid: auth.currentUser.uid,
            actorLabel: meta.updatedByLabel || activeTenantSession.actorLabel,
            actorRole: meta.updatedByRole || activeTenantSession.role,
            pinVersion: meta.version,
            pinLength: meta.length,
            isDefault: meta.isDefault,
            createdAt: meta.updatedAt,
          })
        );
      } catch {
        // Non-blocking audit write
      }

      return { success: true, meta };
    } catch {
      return { success: false, error: 'Network error while updating Member PIN.' };
    }
  };

  const updateMemberReadOnlyPin = async (
    newPin: string
  ): Promise<{ success: boolean; error?: string; meta?: MemberPinMetadata }> => {
    return executeMemberPinMutation('update', newPin);
  };

  const resetMemberReadOnlyPin = async (): Promise<{
    success: boolean;
    error?: string;
    meta?: MemberPinMetadata;
  }> => {
    return executeMemberPinMutation('reset');
  };

  const registerNewTenant = async (
    input: RegisterTenantInput
  ): Promise<{ success: boolean; error?: string; tenant?: TenantDirectoryProfile; session?: ActiveTenantSession }> => {
    const cleanNameEn = String(input.nameEnglish || '').trim().slice(0, 120);
    const cleanNameUr = String(input.nameUrdu || '').trim().slice(0, 120) || cleanNameEn;
    const cleanNameHi = String(input.nameHindi || '').trim().slice(0, 120) || cleanNameEn;
    const cleanCity = String(input.city || '').trim().slice(0, 100);
    const cleanCode = sanitizeTenantCode(input.code);
    const cleanSadarName = String(input.sadarName || '').trim().slice(0, 100);
    const cleanSadarId = String(input.sadarId || '').trim().slice(0, 60);
    const cleanSadarPass = String(input.sadarPass || '').trim().slice(0, 60);
    const cleanSadarEmail = String(input.sadarEmail || '').trim().toLowerCase().slice(0, 150);

    if (!cleanNameEn || !cleanCity || cleanCode.length < 3 || !cleanSadarId || cleanSadarPass.length < 4) {
      return {
        success: false,
        error:
          language === 'ur'
            ? 'مسجد کا نام، شہر، کم از کم 3 حروف کا منفرد کوڈ، اور صدر آئی ڈی/پاس ورڈ (کم از کم 4 حروف) ضروری ہیں۔'
            : language === 'hi'
              ? 'मस्जिद का नाम, शहर, कम से कम 3 अक्षरों का कोड, और सदर आईडी/पासवर्ड (कम से कम 4 अक्षर) अनिवार्य हैं।'
              : 'Mosque name, city, unique code (min 3 chars), and Sadar ID/Password (min 4 chars) are required.',
      };
    }

    const codeExists = tenants.some((t) => sanitizeTenantCode(t.code) === cleanCode);
    if (codeExists) {
      return {
        success: false,
        error:
          language === 'ur'
            ? `کوڈ "${cleanCode}" پہلے سے کسی دوسری مسجد کے لیے رجسٹرڈ ہے۔ براہِ کرم نیا کوڈ چنیں۔`
            : language === 'hi'
              ? `कोड "${cleanCode}" पहले से किसी अन्य मस्जिद के लिए उपयोग में है। कृपया दूसरा कोड चुनें।`
              : `Mosque code "${cleanCode}" is already taken. Please choose another unique code.`,
      };
    }

    try {
      let activeUser = auth.currentUser || currentUser;
      if (!activeUser?.uid) {
        const authResult = await signInWithPopup(auth, googleProvider);
        activeUser = authResult.user;
        setCurrentUser(activeUser);
      }

      const boundSadarEmail = (activeUser.email || cleanSadarEmail || '').trim().toLowerCase();
      const nowIso = new Date().toISOString();
      const slug = cleanCode.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 24) || 'masjid';
      const tenantId = `t_${slug}_${Date.now().toString(36)}`;

      const newTenant: TenantDirectoryProfile = {
        id: tenantId,
        code: cleanCode,
        nameUrdu: cleanNameUr,
        nameHindi: cleanNameHi,
        nameEnglish: cleanNameEn,
        city: cleanCity,
        isDefault: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const tenantCredentials: SecurityCredentials = {
        sadar: {
          id: cleanSadarId,
          pass: cleanSadarPass,
          ...(boundSadarEmail ? { email: boundSadarEmail } : {}),
        },
        masjid: {
          id: `${slug}_masjid`,
          pass: `${slug}123`,
        },
        muawin: {
          id: `${slug}_muawin`,
          pass: `${slug}456`,
        },
        madrasa: {
          id: `${slug}_madrasa`,
          pass: `${slug}786`,
        },
      };

      const initialSettingsForTenant: MosqueSettings = sanitizeForFirestore({
        ...buildTenantDefaultSettings(newTenant),
        presidentName: cleanSadarName || 'Sadar',
        treasurerName: 'Khazanchi',
        credentials: tenantCredentials,
        updatedAt: nowIso,
      }) as MosqueSettings;

      await setDoc(doc(db, 'tenants', tenantId), sanitizeForFirestore(newTenant));
      await setDoc(getTenantSettingsRef(tenantId), initialSettingsForTenant);

      if (activeUser?.uid) {
        await setDoc(
          doc(db, 'tenants', tenantId, 'members', activeUser.uid),
          sanitizeForFirestore({
            uid: activeUser.uid,
            email: boundSadarEmail,
            displayName: (cleanSadarName || activeUser.displayName || 'Sadar').slice(0, 120),
            role: 'sadar',
            createdAt: nowIso,
            updatedAt: nowIso,
          })
        );
      }

      setTenants((prev) => {
        const next = [...prev.filter((t) => t.id !== tenantId), newTenant];
        next.sort((a, b) => {
          if (a.id === DEFAULT_TENANT_ID) return -1;
          if (b.id === DEFAULT_TENANT_ID) return 1;
          return a.nameEnglish.localeCompare(b.nameEnglish);
        });
        try {
          localStorage.setItem('mosque_tenants_directory_cache', JSON.stringify(next));
        } catch {}
        return next;
      });
      realtimeClient.publishEntityDelta({
        entity: 'tenants',
        action: 'upsert',
        id: tenantId,
        data: newTenant,
      });

      const session: ActiveTenantSession = {
        tenantId,
        tenantCode: cleanCode,
        tenantName:
          language === 'ur' ? cleanNameUr : language === 'hi' ? cleanNameHi : cleanNameEn,
        role: 'sadar',
        loginMethod: 'google',
        actorLabel: cleanSadarName || activeUser.displayName || cleanSadarId,
        uid: activeUser.uid,
        signedInAt: nowIso,
      };
      persistSession(session);
      return { success: true, tenant: newTenant, session };
    } catch (err: any) {
      console.error('Register new tenant failed:', err);
      return {
        success: false,
        error:
          language === 'ur'
            ? 'نئی مسجد رجسٹر کرنے میں خرابی آئی۔ براہِ کرم دوبارہ کوشش کریں۔'
            : language === 'hi'
              ? 'नई मस्जिद रजिस्टर करने में त्रुटि आई। कृपया पुनः प्रयास करें।'
              : 'Could not register the new mosque/group right now. Please try again.',
      };
    }
  };

  const lockPinPortal = useCallback(() => {
    persistSession(null);
    setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
    setTransactions([]);
    setMuawineen([]);
    setDeletedTransactions([]);
    realtimeClient.setActiveTenantId(null);
  }, [persistSession]);

  const signInMosqueEmailPassword = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم ای میل اور پاس ورڈ دونوں درج کریں۔'
              : language === 'hi'
                ? 'कृपया ईमेल और पासवर्ड दोनों दर्ज करें।'
                : 'Please enter both email and password.',
        };
      }
      try {
        persistModuleUnlock(null);
        setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
        await signInWithEmailAndPassword(auth, cleanEmail, password);
        return { success: true };
      } catch (err: any) {
        const code = String(err?.code || '');
        if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
          // One-time hash-verified auto-provisioning for the shared community reader account
          // if it has not yet been created in Firebase Auth. If the account already exists
          // (e.g. password was later changed by Sadar/Admin), Firebase rejects with
          // auth/email-already-in-use and this safely returns Invalid credentials.
          if (isSharedCommunityEmail(cleanEmail)) {
            try {
              const candidateHash = await hashCredentialSecret(password, SHARED_COMMUNITY_INIT_SALT);
              if (candidateHash === SHARED_COMMUNITY_INIT_HASH) {
                await createUserWithEmailAndPassword(auth, cleanEmail, password);
                return { success: true };
              }
            } catch (provisionErr: any) {
              const provCode = String(provisionErr?.code || '');
              if (provCode === 'auth/operation-not-allowed') {
                return {
                  success: false,
                  error:
                    language === 'ur'
                      ? 'فائر بیس کنسول میں Email/Password لاگ ان فعال نہیں ہے۔'
                      : language === 'hi'
                        ? 'Firebase Console में Email/Password साइन-इन सक्षम नहीं है।'
                        : 'Email/Password sign-in is not enabled in Firebase Console.',
                };
              }
              // Fall through to standard invalid credentials message on auth/email-already-in-use or any other error
            }
          }
          return {
            success: false,
            error:
              language === 'ur'
                ? 'ای میل یا پاس ورڈ غلط ہے۔ براہِ کرم دوبارہ چیک کریں۔'
                : language === 'hi'
                  ? 'ईमेल या पासवर्ड गलत है। कृपया दोबारा जांचें।'
                  : 'Invalid email or password. Please check your credentials.',
          };
        }
        if (code === 'auth/operation-not-allowed') {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'فائر بیس کنسول میں Email/Password لاگ ان فعال نہیں ہے۔'
                : language === 'hi'
                  ? 'Firebase Console में Email/Password साइन-इन सक्षम नहीं है।'
                  : 'Email/Password sign-in is not enabled in Firebase Console.',
          };
        }
        return {
          success: false,
          error: err?.message || 'Sign-in failed. Please try again.',
        };
      }
    },
    [language]
  );

  const createMosqueAccount = useCallback(
    async (
      email: string,
      password: string,
      signupInfo: MosqueSignupBootstrap
    ): Promise<{ success: boolean; error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanMobile = String(signupInfo.mobile || '').trim();
      const isJoinMode = Boolean(signupInfo.joinOrgCode && signupInfo.joinOrgCode.trim().length > 0);
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم درست ای میل پتہ درج کریں۔'
              : language === 'hi'
                ? 'कृपया सही ईमेल पता दर्ज करें।'
                : 'Please enter a valid email address.',
        };
      }
      if (!cleanMobile || cleanMobile.replace(/\D/g, '').length < 8) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'رجسٹریشن کے لیے درست موبائل نمبر لازمی ہے۔'
              : language === 'hi'
                ? 'पंजीकरण के लिए सही मोबाइल नंबर अनिवार्य है।'
                : 'A valid mobile number is required for registration.',
        };
      }
      if (password.length < 6) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔'
              : language === 'hi'
                ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
                : 'Password must be at least 6 characters.',
        };
      }
      if (!isJoinMode && !signupInfo.nameEnglish?.trim()) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم مسجد کا نام یا موجودہ مسجد آرگ کوڈ درج کریں۔'
              : language === 'hi'
                ? 'कृपया मस्जिद का नाम या मौजूदा मस्जिद ऑर्ग कोड दर्ज करें।'
                : 'Please enter a mosque name or an existing Mosque Org Code.',
        };
      }
      try {
        persistModuleUnlock(null);
        setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
        pendingSignupInfoRef.current = {
          ...signupInfo,
          email: cleanEmail,
          mobile: cleanMobile,
        };
        await createUserWithEmailAndPassword(auth, cleanEmail, password);
        return { success: true };
      } catch (err: any) {
        pendingSignupInfoRef.current = undefined;
        const code = String(err?.code || '');
        if (code === 'auth/email-already-in-use') {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'یہ ای میل پہلے سے رجسٹرڈ ہے۔ براہِ کرم سائن ان کریں۔'
                : language === 'hi'
                  ? 'यह ईमेल पहले से पंजीकृत है। कृपया साइन इन करें।'
                  : 'This email is already registered. Please sign in instead.',
          };
        }
        if (code === 'auth/weak-password') {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔'
                : language === 'hi'
                  ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
                  : 'Password must be at least 6 characters.',
          };
        }
        return {
          success: false,
          error: err?.message || 'Could not create mosque account.',
        };
      }
    },
    [language]
  );

  const signInMosqueWithGoogle = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    try {
      await signInWithPopup(auth, googleProvider);
      return { success: true };
    } catch (err: any) {
      const code = String(err?.code || '');
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'گوگل سائن ان ونڈو بند کر دی گئی۔'
              : language === 'hi'
                ? 'Google साइन-इन विंडो बंद कर दी गई।'
                : 'Google sign-in popup was closed.',
        };
      }
      return {
        success: false,
        error: err?.message || 'Google sign-in failed.',
      };
    }
  }, [language]);

  const sendMobileOtp = useCallback(
    async (
      phoneNumberE164: string,
      recaptchaContainerId: string
    ): Promise<{ success: boolean; error?: string; needsConsoleSetup?: boolean }> => {
      const cleanPhone = String(phoneNumberE164 || '').replace(/[^\d+]/g, '').trim();
      if (!/^\+[1-9]\d{7,14}$/.test(cleanPhone)) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم ملک کے کوڈ کے ساتھ درست موبائل نمبر درج کریں (مثال: +919876543210)۔'
              : language === 'hi'
                ? 'कृपया देश कोड के साथ सही मोबाइल नंबर दर्ज करें (जैसे: +919876543210)।'
                : 'Please enter a valid mobile number with country code (e.g., +919876543210).',
        };
      }

      try {
        if (recaptchaVerifierRef.current) {
          try {
            recaptchaVerifierRef.current.clear();
          } catch {}
          recaptchaVerifierRef.current = null;
        }
        const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
          size: 'invisible',
        });
        recaptchaVerifierRef.current = verifier;
        const confirmation = await signInWithPhoneNumber(auth, cleanPhone, verifier);
        phoneConfirmationRef.current = confirmation;
        return { success: true };
      } catch (err: any) {
        if (recaptchaVerifierRef.current) {
          try {
            recaptchaVerifierRef.current.clear();
          } catch {}
          recaptchaVerifierRef.current = null;
        }
        const code = String(err?.code || '');
        if (code === 'auth/operation-not-allowed' || code === 'auth/billing-not-enabled') {
          return {
            success: false,
            needsConsoleSetup: true,
            error:
              language === 'ur'
                ? 'Firebase Console میں Phone SMS OTP لاگ ان فعال نہیں ہے۔ براہِ کرم Authentication → Sign-in method → Phone کو Enable کریں یا Email/Password استعمال کریں۔'
                : language === 'hi'
                  ? 'Firebase Console में Phone SMS OTP सक्षम नहीं है। कृपया Authentication → Sign-in method → Phone चालू करें या Email/Password से लॉगिन करें।'
                  : 'Phone SMS OTP is not yet enabled in Firebase Console (Authentication → Sign-in method → Phone). Enable Phone sign-in or use Email/Password.',
          };
        }
        if (code === 'auth/invalid-phone-number') {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'موبائل نمبر کا فارمیٹ غلط ہے۔ براہِ کرم دوبارہ چیک کریں۔'
                : language === 'hi'
                  ? 'मोबाइल नंबर का फ़ॉर्मेट गलत है। कृपया दोबारा जांचें।'
                  : 'Invalid mobile number format. Please check country code and digits.',
          };
        }
        if (code === 'auth/too-many-requests') {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'بہت زیادہ OTP درخواستیں بھیجی جا چکی ہیں۔ براہِ کرم کچھ دیر بعد کوشش کریں۔'
                : language === 'hi'
                  ? 'बहुत अधिक OTP अनुरोध किए गए हैं। कृपया कुछ देर बाद प्रयास करें।'
                  : 'Too many OTP requests. Please wait a few minutes before retrying.',
          };
        }
        return {
          success: false,
          error: err?.message || 'Could not send SMS OTP. Please verify your mobile number.',
        };
      }
    },
    [language]
  );

  const verifyMobileOtp = useCallback(
    async (
      otpCode: string,
      signupInfo?: MosqueSignupBootstrap
    ): Promise<{ success: boolean; error?: string }> => {
      const cleanOtp = String(otpCode || '').replace(/\D/g, '').trim();
      if (cleanOtp.length !== 6) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم SMS میں موصول 6 ہندسوں کا OTP درج کریں۔'
              : language === 'hi'
                ? 'कृपया SMS में प्राप्त 6 अंकों का OTP दर्ज करें।'
                : 'Please enter the 6-digit SMS verification code.',
        };
      }
      if (!phoneConfirmationRef.current) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'OTP سیشن ختم ہو گیا ہے۔ براہِ کرم نیا SMS OTP بھیجیں۔'
              : language === 'hi'
                ? 'OTP सत्र समाप्त हो गया है। कृपया नया SMS OTP भेजें।'
                : 'OTP session expired. Please request a new SMS code.',
        };
      }
      try {
        if (signupInfo && signupInfo.nameEnglish?.trim()) {
          pendingSignupInfoRef.current = signupInfo;
        }
        await phoneConfirmationRef.current.confirm(cleanOtp);
        phoneConfirmationRef.current = null;
        return { success: true };
      } catch (err: any) {
        pendingSignupInfoRef.current = undefined;
        const code = String(err?.code || '');
        if (code === 'auth/invalid-verification-code') {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'غلط OTP کوڈ! براہِ کرم SMS دوبارہ چیک کریں۔'
                : language === 'hi'
                  ? 'गलत OTP कोड! कृपया SMS दोबारा जांचें।'
                  : 'Incorrect verification code. Please check your SMS.',
          };
        }
        if (code === 'auth/code-expired') {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'OTP کی میعاد ختم ہو گئی۔ براہِ کرم نیا کوڈ منگوائیں۔'
                : language === 'hi'
                  ? 'OTP की समय-सीमा समाप्त हो गई। कृपया नया कोड मंगाएं।'
                  : 'Verification code expired. Please resend a new SMS OTP.',
          };
        }
        return {
          success: false,
          error: err?.message || 'OTP verification failed. Please try again.',
        };
      }
    },
    [language]
  );

  const mapOrgRoleToTenantRole = useCallback((member: OrgMemberProfile): TenantRole => {
    if (member.role === 'developer') return 'admin';
    if (member.role === 'sadar') return 'sadar';
    if (member.role === 'khajanchi') {
      if (member.assignedFolders.includes('masjid')) return 'masjid_khazanchi';
      if (member.assignedFolders.includes('muawineen')) return 'muawin_khazanchi';
      if (member.assignedFolders.includes('madrassa_nizamia')) return 'madrasa_khazanchi';
      return 'treasurer';
    }
    return 'member_readonly';
  }, []);

  const buildUnlockedSession = useCallback(
    (
      matchedRole: TenantRole,
      loginMethod: ActiveTenantSession['loginMethod']
    ): ActiveTenantSession | null => {
      if (!currentUser) return null;
      const mosqueId = activeOrg?.legacyMosqueId || mosqueProfile?.mosqueId || currentUser.uid;
      const mosqueName =
        language === 'ur'
          ? activeOrg?.nameUrdu || mosqueProfile?.nameUrdu || settings.mosqueNameUrdu || 'جامع مسجد'
          : language === 'hi'
            ? activeOrg?.nameHindi || mosqueProfile?.nameHindi || settings.mosqueNameHindi || 'जामा मस्जिद'
            : activeOrg?.nameEnglish || mosqueProfile?.nameEnglish || settings.mosqueNameEnglish || 'Jama Masjid';

      const actorLabel =
        currentMember?.role === 'developer'
          ? 'Developer'
          : currentMember?.role === 'sadar'
            ? 'Sadar'
            : currentMember?.role === 'khajanchi'
              ? 'Khajanchi'
              : 'Member';

      return {
        tenantId: mosqueId,
        tenantCode: activeOrg?.orgCode || sanitizeTenantCode((mosqueProfile?.nameEnglish || 'MOSQUE').replace(/\s+/g, '_')) || 'MOSQUE',
        tenantName: mosqueName,
        role: matchedRole,
        loginMethod,
        actorLabel,
        uid: currentUser.uid,
        pinVersion: Number(settings.memberPinVersion || 1),
        signedInAt: new Date().toISOString(),
      };
    },
    [currentUser, activeOrg, currentMember, language, mosqueProfile, settings]
  );

  // First-time 4-digit PIN Setup (Salted SHA-256 stored in organizations/{orgId}/members/{uid}.pinHash)
  const setupFirstTimePin = useCallback(
    async (pin: string, confirmPin: string): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser || !activeOrg || !currentMember) {
        return { success: false, error: 'Please sign in first.' };
      }
      const cleanPin = String(pin || '').replace(/\D/g, '').trim();
      const cleanConfirm = String(confirmPin || '').replace(/\D/g, '').trim();
      if (!isValidFourDigitPin(cleanPin)) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم بالکل 4 ہندسوں کا عددی پن درج کریں۔'
              : language === 'hi'
                ? 'कृपया ठीक 4 अंकों का संख्यात्मक पिन दर्ज करें।'
                : 'Please enter a valid 4-digit numeric PIN.',
        };
      }
      if (cleanPin !== cleanConfirm) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'دونوں 4 ہندسوں کے پن آپس میں میل نہیں کھاتے۔'
              : language === 'hi'
                ? 'दोनों 4-अंकों के पिन मेल नहीं खाते।'
                : 'PIN and Confirm PIN do not match.',
        };
      }
      try {
        const pinHash = await hashPinWithUid(cleanPin, currentUser.uid);
        const nowIso = new Date().toISOString();
        const memberRef = doc(db, 'organizations', activeOrg.orgId, 'members', currentUser.uid);
        await updateDoc(memberRef, {
          pinHash,
          updatedAt: nowIso,
        });
        const updatedMember: OrgMemberProfile = { ...currentMember, pinHash, updatedAt: nowIso };
        setCurrentMember(updatedMember);

        const role = mapOrgRoleToTenantRole(updatedMember);
        const session = buildUnlockedSession(role, 'credentials');
        if (session) {
          persistSession(session);
        }
        // Keep department folders explicitly locked until verified per folder
        setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
        return { success: true };
      } catch (err: any) {
        console.error('Failed to save 4-digit PIN hash:', err);
        return { success: false, error: err?.message || 'Could not save security PIN.' };
      }
    },
    [currentUser, activeOrg, currentMember, language, mapOrgRoleToTenantRole, buildUnlockedSession, persistSession]
  );

  // Change Own 4-Digit PIN (requires verifying current PIN asynchronously against pinHash)
  const changeOwnPin = useCallback(
    async (
      currentPin: string,
      newPin: string,
      confirmPin: string
    ): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser || !activeOrg || !currentMember) {
        return { success: false, error: 'Please sign in first.' };
      }
      if (currentMember.pinHash) {
        const matched = await verifyPinAgainstHash(currentPin, currentUser.uid, currentMember.pinHash);
        if (!matched) {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'موجودہ 4 ہندسوں کا پن غلط ہے۔'
                : language === 'hi'
                  ? 'वर्तमान 4-अंकों का पिन गलत है।'
                  : 'Current 4-digit PIN is incorrect.',
          };
        }
      }
      const cleanNew = String(newPin || '').replace(/\D/g, '').trim();
      const cleanConfirm = String(confirmPin || '').replace(/\D/g, '').trim();
      if (!isValidFourDigitPin(cleanNew)) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'نیا پن بالکل 4 ہندسوں کا ہونا چاہیے۔'
              : language === 'hi'
                ? 'नया पिन ठीक 4 अंकों का होना चाहिए।'
                : 'New PIN must be exactly 4 numeric digits.',
        };
      }
      if (cleanNew !== cleanConfirm) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'نیا پن اور تصدیقی پن میل نہیں کھاتے۔'
              : language === 'hi'
                ? 'नया पिन और पुष्टि पिन मेल नहीं खाते।'
                : 'New PIN and Confirm PIN do not match.',
        };
      }
      try {
        const pinHash = await hashPinWithUid(cleanNew, currentUser.uid);
        const nowIso = new Date().toISOString();
        await updateDoc(doc(db, 'organizations', activeOrg.orgId, 'members', currentUser.uid), {
          pinHash,
          updatedAt: nowIso,
        });
        clearFingerprintEnrollment(currentUser.uid);
        setCurrentMember((prev) => (prev ? { ...prev, pinHash, updatedAt: nowIso } : prev));
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Failed to update PIN.' };
      }
    },
    [currentUser, activeOrg, currentMember, language]
  );

  // Asynchronous 4-digit PIN unlock against Firestore member.pinHash (ZERO hardcoded PINs)
  const unlockPortalWithPin = useCallback(
    async (rawPin: string): Promise<{ success: boolean; role?: TenantRole; error?: string }> => {
      if (!currentUser || !currentMember) {
        return { success: false, error: 'Please sign in with your account first.' };
      }
      if (!currentMember.pinHash) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم پہلے اپنا 4 ہندسوں کا سیکیورٹی پن بنائیں۔'
              : language === 'hi'
                ? 'कृपया पहले अपना 4-अंकों का सुरक्षा पिन बनाएं।'
                : 'Please create your 4-digit security PIN first.',
        };
      }
      const pin = String(rawPin || '').replace(/\D/g, '').trim();
      if (!isValidFourDigitPin(pin)) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم بالکل 4 ہندسوں کا پن درج کریں۔'
              : language === 'hi'
                ? 'कृपया ठीक 4 अंकों का पिन दर्ज करें।'
                : 'Please enter a valid 4-digit numeric PIN.',
        };
      }

      const valid = await verifyPinAgainstHash(pin, currentUser.uid, currentMember.pinHash);
      if (!valid) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'غلط 4 ہندسوں کا پن! اگر آپ پن بھول گئے ہیں تو صدر سے پن ریسٹ کروائیں۔'
              : language === 'hi'
                ? 'गलत 4-अंकों का पिन! यदि आप पिन भूल गए हैं तो सदर से पिन रीसेट का अनुरोध करें।'
                : 'Incorrect 4-digit PIN. If forgotten, request a PIN reset from your Mosque Sadar.',
        };
      }

      const matchedRole = mapOrgRoleToTenantRole(currentMember);
      const session = buildUnlockedSession(matchedRole, 'credentials');
      if (!session) return { success: false, error: 'Account session unavailable.' };
      persistSession(session);
      setPinRevokedNotice(null);
      // Do NOT auto-unlock department folders; each folder requires explicit PIN verification
      setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
      return { success: true, role: matchedRole };
    },
    [currentUser, currentMember, language, mapOrgRoleToTenantRole, buildUnlockedSession, persistSession]
  );

  // Per-Folder Explicit 4-Digit PIN Verification (Unlocks that folder for current session)
  const unlockFolderWithPin = useCallback(
    async (folder: FolderType, rawPin: string): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser || !currentMember || !currentMember.pinHash) {
        return { success: false, error: 'Please sign in and complete PIN setup first.' };
      }
      const pin = String(rawPin || '').replace(/\D/g, '').trim();
      if (!isValidFourDigitPin(pin)) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم بالکل 4 ہندسوں کا پن درج کریں۔'
              : language === 'hi'
                ? 'कृपया ठीक 4 अंकों का पिन दर्ज करें।'
                : 'Please enter a valid 4-digit PIN.',
        };
      }
      const valid = await verifyPinAgainstHash(pin, currentUser.uid, currentMember.pinHash);
      if (!valid) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'غلط 4 ہندسوں کا پن! دوبارہ کوشش کریں یا صدر سے ریسٹ کروائیں۔'
              : language === 'hi'
                ? 'गलत 4-अंकों का पिन! पुनः प्रयास करें या सदर से पिन रीसेट कराएँ।'
                : 'Incorrect 4-digit PIN. Please try again or request a PIN reset via Sadar.',
        };
      }
      const key = toOrgFolderId(folder);
      setUnlockedFolders((prev) => ({ ...prev, [key]: true }));
      return { success: true };
    },
    [currentUser, currentMember, language]
  );

  const unlockFolderWithFingerprint = useCallback(
    async (folder: FolderType): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser || !currentMember || !currentMember.pinHash) {
        return { success: false, error: 'Please sign in first.' };
      }
      const verification = await verifyFingerprintUnlock(currentUser.uid);
      if (!verification.ok) {
        return {
          success: false,
          error: verification.error || 'Fingerprint verification failed. Please enter your 4-digit PIN.',
        };
      }
      const key = toOrgFolderId(folder);
      setUnlockedFolders((prev) => ({ ...prev, [key]: true }));
      return { success: true };
    },
    [currentUser, currentMember]
  );

  const unlockPortalWithFingerprint = useCallback(async (): Promise<{
    success: boolean;
    role?: TenantRole;
    error?: string;
  }> => {
    if (!currentUser || !currentMember || !currentMember.pinHash) {
      return { success: false, error: 'Please sign in and create your 4-digit PIN first.' };
    }
    const verification = await verifyFingerprintUnlock(currentUser.uid);
    if (!verification.ok) {
      return {
        success: false,
        error: verification.error || 'Fingerprint verification failed. Please use your 4-digit PIN.',
      };
    }
    const matchedRole = mapOrgRoleToTenantRole(currentMember);
    const session = buildUnlockedSession(matchedRole, 'fingerprint');
    if (!session) return { success: false, error: 'Account session unavailable.' };
    persistSession(session);
    setPinRevokedNotice(null);
    setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
    return { success: true, role: matchedRole };
  }, [currentUser, currentMember, mapOrgRoleToTenantRole, buildUnlockedSession, persistSession]);

  // Edit Profile: Allow any authenticated member to update their registered Email address
  const updateMemberProfileEmail = useCallback(
    async (
      newEmail: string,
      currentPassword?: string
    ): Promise<{ success: boolean; message?: string; error?: string }> => {
      if (!currentUser || !activeOrg || !currentMember) {
        return { success: false, error: 'Please sign in first.' };
      }
      const cleanEmail = newEmail.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم درست ای میل پتہ درج کریں۔'
              : language === 'hi'
                ? 'कृपया सही ईमेल पता दर्ज करें।'
                : 'Please enter a valid email address.',
        };
      }
      try {
        let authVerificationSent = false;
        const hasPasswordProvider = currentUser.providerData.some((p) => p.providerId === 'password');
        const hasGoogleProvider = currentUser.providerData.some((p) => p.providerId === 'google.com');
        if ((hasPasswordProvider || hasGoogleProvider) && cleanEmail !== (currentUser.email || '').toLowerCase()) {
          if (hasPasswordProvider && currentPassword && currentUser.email) {
            const cred = EmailAuthProvider.credential(currentUser.email, currentPassword);
            await reauthenticateWithCredential(currentUser, cred);
          } else if (hasGoogleProvider) {
            googleProvider.setCustomParameters({ prompt: 'select_account' });
            await reauthenticateWithPopup(currentUser, googleProvider);
          }
          await verifyBeforeUpdateEmail(currentUser, cleanEmail);
          authVerificationSent = true;
        }

        const nowIso = new Date().toISOString();
        await updateDoc(doc(db, 'organizations', activeOrg.orgId, 'members', currentUser.uid), {
          email: cleanEmail,
          updatedAt: nowIso,
        });
        setCurrentMember((prev) => (prev ? { ...prev, email: cleanEmail, updatedAt: nowIso } : prev));

        if (activeOrg.ownerUid === currentUser.uid) {
          await setDoc(
            doc(db, 'mosques', activeOrg.legacyMosqueId),
            sanitizeForFirestore({ primaryEmail: cleanEmail, updatedAt: nowIso }),
            { merge: true }
          );
          await setDoc(
            getTenantSettingsRef(activeOrg.legacyMosqueId),
            sanitizeForFirestore({ primaryEmail: cleanEmail, updatedAt: nowIso }),
            { merge: true }
          );
        }

        return {
          success: true,
          message: authVerificationSent
            ? language === 'ur'
              ? 'نئی ای میل پر تصدیقی لنک بھیج دیا گیا ہے اور پروفائل محفوظ ہو گیا۔'
              : language === 'hi'
                ? 'नए ईमेल पर सत्यापन लिंक भेज दिया गया है और प्रोफ़ाइल अपडेट हो गई है।'
                : 'Verification link sent to your new email and profile updated.'
            : language === 'ur'
              ? 'رجسٹرڈ ای میل کامیابی سے اپڈیٹ ہو گیا۔'
              : language === 'hi'
                ? 'पंजीकृत ईमेल सफलतापूर्वक अपडेट हो गया।'
                : 'Registered email updated successfully.',
        };
      } catch (err: any) {
        const code = String(err?.code || '');
        if (code === 'auth/requires-recent-login') {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'ای میل تبدیل کرنے کے لیے اپنا موجودہ پاس ورڈ درج کریں۔'
                : language === 'hi'
                  ? 'ईमेल बदलने के लिए अपना वर्तमान पासवर्ड दर्ज करें।'
                  : 'Please enter your current password to confirm the email change.',
          };
        }
        return { success: false, error: err?.message || 'Could not update email address.' };
      }
    },
    [currentUser, activeOrg, currentMember, language]
  );

  // Sadar & Developer: Assign Member Roles & Assigned Folders
  const updateOrgMemberRoleAndFolders = useCallback(
    async (
      targetUid: string,
      nextRole: OrgRole,
      nextFolders: OrgFolderId[]
    ): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser || !activeOrg || !currentMember) {
        return { success: false, error: 'Not authenticated.' };
      }
      if (currentMember.role !== 'sadar' && currentMember.role !== 'developer') {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'صرف صدر یا ڈویلپر ہی ممبران کے کردار اور فولڈرز تبدیل کر سکتے ہیں۔'
              : language === 'hi'
                ? 'केवल सदर या डेवलपर ही सदस्यों की भूमिका और फ़ोल्डर बदल सकते हैं।'
                : 'Only Sadar or Developer can manage member roles and folder assignments.',
        };
      }
      if (currentMember.role === 'sadar' && nextRole === 'developer') {
        return {
          success: false,
          error: 'Sadar cannot assign Developer role.',
        };
      }
      const cleanFolders: OrgFolderId[] =
        nextRole === 'developer' || nextRole === 'sadar'
          ? [...ALL_ORG_FOLDERS]
          : nextRole === 'khajanchi'
            ? Array.from(new Set(nextFolders)).filter((f): f is OrgFolderId =>
                ALL_ORG_FOLDERS.includes(f)
              )
            : [];
      try {
        const nowIso = new Date().toISOString();
        await updateDoc(doc(db, 'organizations', activeOrg.orgId, 'members', targetUid), {
          role: nextRole,
          assignedFolders: cleanFolders,
          updatedAt: nowIso,
        });
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Could not update member role.' };
      }
    },
    [currentUser, activeOrg, currentMember, language]
  );

  // Strict Sadar-Only PIN Reset Authority (clears target member's pinHash to null -> forces fresh 4-digit PIN setup)
  const resetOrgMemberPin = useCallback(
    async (targetUid: string): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser || !activeOrg || !currentMember) {
        return { success: false, error: 'Not authenticated.' };
      }
      if (currentMember.role !== 'sadar') {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'صرف صدر (Sadar) ہی دوسرے ممبران کا پن ریسٹ کر سکتے ہیں۔'
              : language === 'hi'
                ? 'केवल सदर (Sadar) ही अन्य सदस्यों का पिन रीसेट करने के लिए अधिकृत हैं।'
                : 'Only users with the Sadar role are authorized to trigger a PIN reset for other members.',
        };
      }
      try {
        const nowIso = new Date().toISOString();
        await updateDoc(doc(db, 'organizations', activeOrg.orgId, 'members', targetUid), {
          pinHash: null,
          updatedAt: nowIso,
        });
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Could not reset member PIN.' };
      }
    },
    [currentUser, activeOrg, currentMember, language]
  );

  const updateRolePins = useCallback(
    async (nextPins: RolePinConfig): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser || !canManagePinsAndEmail) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'صرف صدر یا ایڈمن ہی رول پن تبدیل کر سکتے ہیں۔ خزانچی کو پن بدلنے کی اجازت نہیں ہے۔'
              : language === 'hi'
                ? 'केवल सदर या एडमिन ही रोल पिन बदल सकते हैं। ख़ज़ांची को पिन बदलने की अनुमति नहीं है।'
                : 'Only Sadar or Admin can modify Role PINs. Treasurer PIN cannot modify any PINs.',
        };
      }

      const len = nextPins.pinLength === 6 ? 6 : 4;
      const pinRegex = new RegExp(`^\\d{${len}}$`);
      const clean: RolePinConfig = {
        pinLength: len,
        publicPin: String(nextPins.publicPin || '').replace(/\D/g, ''),
        treasurerPin: '',
        adminPin: String(nextPins.adminPin || '').replace(/\D/g, ''),
        sadarPin: String(nextPins.sadarPin || '').replace(/\D/g, ''),
        masjidTreasurerPin: String(nextPins.masjidTreasurerPin || '').replace(/\D/g, ''),
        muawinTreasurerPin: String(nextPins.muawinTreasurerPin || '').replace(/\D/g, ''),
        madrasaTreasurerPin: String(nextPins.madrasaTreasurerPin || '').replace(/\D/g, ''),
      };

      if (
        !pinRegex.test(clean.publicPin) ||
        !pinRegex.test(clean.adminPin) ||
        !pinRegex.test(clean.sadarPin)
      ) {
        return {
          success: false,
          error:
            language === 'ur'
              ? `پبلک، ایڈمن اور صدر کے پن بالکل ${len} ہندسوں پر مشتمل ہونے چاہئیں۔`
              : language === 'hi'
                ? `पब्लिक, एडमिन और सदर पिन ठीक ${len} अंकों के होने चाहिए।`
                : `Public, Admin, and Sadar PINs must each be exactly ${len} digits.`,
        };
      }

      const folderTreasurerPins = [
        clean.masjidTreasurerPin,
        clean.muawinTreasurerPin,
        clean.madrasaTreasurerPin,
      ].filter((p): p is string => Boolean(p));

      if (folderTreasurerPins.some((p) => !pinRegex.test(p))) {
        return {
          success: false,
          error:
            language === 'ur'
              ? `فولڈر خزانچی پن خالی چھوڑیں یا بالکل ${len} ہندسے درج کریں۔`
              : language === 'hi'
                ? `फ़ोल्डर ख़ज़ांची पिन खाली छोड़ें या ठीक ${len} अंक दर्ज करें।`
                : `Each designated-folder Treasurer PIN must be blank or exactly ${len} digits.`,
        };
      }

      const allConfigured = [
        clean.publicPin,
        clean.adminPin,
        clean.sadarPin,
        ...folderTreasurerPins,
      ];
      if (new Set(allConfigured).size !== allConfigured.length) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'ہر عہدے کا پن منفرد (الگ) ہونا چاہیے۔ دو کرداروں کا ایک جیسا پن نہیں ہو سکتا۔'
              : language === 'hi'
                ? 'हर भूमिका का पिन अलग (अद्वितीय) होना चाहिए। दो भूमिकाओं का एक जैसा पिन नहीं हो सकता।'
                : 'Every configured role must have a unique PIN. Duplicate PINs are not allowed.',
        };
      }

      try {
        const nowIso = new Date().toISOString();
        const nextPinVersion =
          clean.publicPin !== rolePins.publicPin
            ? Number(settings.memberPinVersion || 1) + 1
            : Number(settings.memberPinVersion || 1);
        const patch = sanitizeForFirestore({
          rolePins: clean,
          memberPinLength: len,
          memberPinVersion: nextPinVersion,
          updatedAt: nowIso,
        });
        await setDoc(getTenantSettingsRef(currentUser.uid), patch, { merge: true });
        // Invalidate local fingerprint binding on PIN rotation for security
        clearFingerprintEnrollment(currentUser.uid);
        setSettings((prev) => ({
          ...prev,
          rolePins: clean,
          memberPinLength: len,
          memberPinVersion: nextPinVersion,
          updatedAt: nowIso,
        }));
        return { success: true };
      } catch (err: any) {
        console.error('Failed to update role PINs:', err);
        return { success: false, error: err?.message || 'Failed to save Role PINs.' };
      }
    },
    [currentUser, canManagePinsAndEmail, language, rolePins.publicPin, settings.memberPinVersion]
  );

  const updatePrimaryMosqueEmail = useCallback(
    async (
      newEmail: string,
      currentPassword?: string
    ): Promise<{ success: boolean; message?: string; error?: string }> => {
      if (!currentUser || !canManagePinsAndEmail) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'صرف صدر یا ایڈمن ہی مسجد کی بنیادی ای میل تبدیل کر سکتے ہیں۔'
              : language === 'hi'
                ? 'केवल सदर या एडमिन ही मस्जिद का मुख्य ईमेल बदल सकते हैं।'
                : 'Only Sadar or Admin can update the primary mosque email.',
        };
      }

      const cleanEmail = newEmail.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم درست ای میل پتہ درج کریں۔'
              : language === 'hi'
                ? 'कृपया सही ईमेल पता दर्ज करें।'
                : 'Please enter a valid email address.',
        };
      }

      try {
        let authVerificationSent = false;
        const hasPasswordProvider = currentUser.providerData.some((p) => p.providerId === 'password');
        const hasGoogleProvider = currentUser.providerData.some((p) => p.providerId === 'google.com');
        if ((hasPasswordProvider || hasGoogleProvider) && cleanEmail !== (currentUser.email || '').toLowerCase()) {
          if (hasPasswordProvider && currentPassword && currentUser.email) {
            const cred = EmailAuthProvider.credential(currentUser.email, currentPassword);
            await reauthenticateWithCredential(currentUser, cred);
          } else if (hasGoogleProvider) {
            googleProvider.setCustomParameters({ prompt: 'select_account' });
            await reauthenticateWithPopup(currentUser, googleProvider);
          }
          await verifyBeforeUpdateEmail(currentUser, cleanEmail);
          authVerificationSent = true;
        }

        const nowIso = new Date().toISOString();
        await setDoc(
          doc(db, 'mosques', currentUser.uid),
          sanitizeForFirestore({ primaryEmail: cleanEmail, updatedAt: nowIso }),
          { merge: true }
        );
        await setDoc(
          getTenantSettingsRef(currentUser.uid),
          sanitizeForFirestore({ primaryEmail: cleanEmail, updatedAt: nowIso }),
          { merge: true }
        );
        setSettings((prev) => ({ ...prev, primaryEmail: cleanEmail, updatedAt: nowIso }));
        setMosqueProfile((prev) => (prev ? { ...prev, primaryEmail: cleanEmail, updatedAt: nowIso } : prev));

        return {
          success: true,
          message: authVerificationSent
            ? language === 'ur'
              ? 'نئی ای میل پر تصدیقی لنک بھیج دیا گیا ہے اور مسجد پروفائل اپڈیٹ ہو گیا ہے۔'
              : language === 'hi'
                ? 'नए ईमेल पर सत्यापन लिंक भेज दिया गया है और मस्जिद प्रोफ़ाइल अपडेट हो गई है।'
                : 'Verification link sent to the new email and mosque profile updated.'
            : language === 'ur'
              ? 'مسجد کی بنیادی ای میل محفوظ ہو گئی۔'
              : language === 'hi'
                ? 'मस्जिद का मुख्य ईमेल सुरक्षित कर दिया गया।'
                : 'Primary mosque email updated.',
        };
      } catch (err: any) {
        const code = String(err?.code || '');
        if (code === 'auth/requires-recent-login') {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'ای میل بدلنے کے لیے براہِ کرم اپنا موجودہ پاس ورڈ درج کریں۔'
                : language === 'hi'
                  ? 'ईमेल बदलने के लिए कृपया अपना वर्तमान पासवर्ड दर्ज करें।'
                  : 'Please enter your current password to verify email change.',
          };
        }
        return {
          success: false,
          error: err?.message || 'Could not update primary mosque email.',
        };
      }
    },
    [currentUser, canManagePinsAndEmail, language]
  );

  const updateActiveFolders = useCallback(
    async (nextFolders: ActiveFolderConfig): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser || !canManagePinsAndEmail) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'صرف صدر یا ایڈمن ہی فعال فولڈرز تبدیل کر سکتے ہیں۔'
              : language === 'hi'
                ? 'केवल सदर या एडमिन ही सक्रिय फ़ोल्डर बदल सकते हैं।'
                : 'Only Sadar or Admin can manage active organizational folders.',
        };
      }
      try {
        const normalized: ActiveFolderConfig = {
          jama_masjid: true,
          muawineen: Boolean(nextFolders.muawineen),
          madrasa_nizamia: Boolean(nextFolders.madrasa_nizamia),
        };
        const nowIso = new Date().toISOString();
        await setDoc(
          getTenantSettingsRef(currentUser.uid),
          sanitizeForFirestore({ activeFolders: normalized, updatedAt: nowIso }),
          { merge: true }
        );
        setSettings((prev) => ({ ...prev, activeFolders: normalized, updatedAt: nowIso }));
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || 'Failed to update active folders.' };
      }
    },
    [currentUser, canManagePinsAndEmail, language]
  );

  const rerunJamaMasjidMigrationAndCleanup = useCallback(async () => {
    if (!currentUser || !canManagePinsAndEmail) {
      return { success: false, error: 'Only Sadar or Admin can run migration verification.' };
    }
    setMigrationStatus((prev) => ({ ...prev, running: true, error: undefined }));
    try {
      const { profile, status } = await ensureMosqueProfileAndMigrate(currentUser, undefined, true);
      setMosqueProfile(profile);
      setMigrationStatus(status);
      return { success: true, status };
    } catch (err: any) {
      const error = err?.message || 'Migration check failed.';
      setMigrationStatus((prev) => ({ ...prev, running: false, error }));
      return { success: false, error };
    }
  }, [currentUser, canManagePinsAndEmail]);

  const logoutTenantSession = async (): Promise<void> => {
    const prevTenantId = activeTenantSession?.tenantId || effectiveMosqueId || currentUser?.uid;
    persistSession(null);
    persistModuleUnlock(null);
    setUnlockedFolders({ masjid: false, muawineen: false, madrassa_nizamia: false });
    setMosqueProfile(null);
    setActiveOrg(null);
    setCurrentMember(null);
    setOrgMembers([]);
    setMemberLoaded(false);
    setTransactions([]);
    setMuawineen([]);
    setDeletedTransactions([]);
    setAnnouncements([]);
    realtimeClient.setActiveTenantId(null);
    if (prevTenantId) {
      try {
        localStorage.removeItem(`mosque_tx_${prevTenantId}`);
        localStorage.removeItem(`mosque_muawineen_${prevTenantId}`);
        localStorage.removeItem(`mosque_deleted_${prevTenantId}`);
      } catch {}
    }
    try {
      await signOut(auth);
    } catch {}
  };

  const canViewFolder = useCallback(
    (folder: FolderType): boolean => {
      if (folder === 'jama_masjid') return true;
      if (folder === 'muawineen') return Boolean(activeFolders.muawineen);
      if (folder === 'madrasa_nizamia') return Boolean(activeFolders.madrasa_nizamia);
      return false;
    },
    [activeFolders]
  );

  const canEditFolder = useCallback(
    (folder: FolderType): boolean => {
      // Strictly requires explicit Module Credential Unlock (Khazanchi / Sadar / Admin)
      // Email/Password login alone always stays Read-Only until unlocked per folder or via Sadar/Admin
      if (moduleUnlock && (!ledgerMosqueId || moduleUnlock.mosqueId === ledgerMosqueId)) {
        if (moduleUnlock.tier === 'admin' || moduleUnlock.tier === 'sadar') {
          return folder === 'jama_masjid' || folder === 'muawineen' || folder === 'madrasa_nizamia' || folder === 'all';
        }
        if (moduleUnlock.tier === 'khazanchi') {
          if (folder === 'all') return false;
          return moduleUnlock.assignedModule === folder;
        }
      }
      return false;
    },
    [moduleUnlock, ledgerMosqueId]
  );

  const unlockModuleWithCredentials = useCallback(
    async (
      folder: FolderType,
      id: string,
      pass: string
    ): Promise<{ success: boolean; tier?: RbacTier; assignedModule?: string | null; error?: string }> => {
      const cleanId = id.trim();
      const cleanPass = pass.trim();
      if (!cleanId || !cleanPass) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم ماڈیول آئی ڈی اور پاس ورڈ دونوں درج کریں۔'
              : language === 'hi'
                ? 'कृपया मॉड्यूल आईडी और पासवर्ड दोनों दर्ज करें।'
                : 'Please enter both Module ID and Password.',
        };
      }

      const targetMosqueId = ledgerMosqueId || activeTenant?.id || DEFAULT_TENANT_ID;

      // 1. Server-side constant-time scrypt verification for Admin Master credentials
      try {
        const adminRes = await fetch('/api/auth/admin-verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: cleanId, pass: cleanPass }),
        });
        if (adminRes.ok) {
          const adminData = (await adminRes.json()) as {
            ok?: boolean;
            tier?: string;
            actorId?: string;
            token?: string;
          };
          if (adminData?.ok && adminData.tier === 'admin') {
            adminTokenRef.current = adminData.token || null;
            const nextUnlock: ModuleUnlockSession = {
              mosqueId: targetMosqueId,
              tier: 'admin',
              assignedModule: 'all',
              actorId: adminData.actorId || 'admin',
              unlockedAt: new Date().toISOString(),
            };
            persistModuleUnlock(nextUnlock);
            setUnlockedFolders({ masjid: true, muawineen: true, madrassa_nizamia: true });
            if (activeSessionRef.current) {
              persistSession({
                ...activeSessionRef.current,
                role: 'admin',
                actorLabel: 'Admin',
              });
            }
            void writeAuditLog('RBAC_MODULE_UNLOCK', 'Unlocked full system access as admin');
            return {
              success: true,
              tier: 'admin',
              assignedModule: 'all',
            };
          }
        } else if (adminRes.status === 429) {
          return {
            success: false,
            error:
              language === 'ur'
                ? 'بہت زیادہ غلط کوششیں ہو چکی ہیں۔ چند منٹ بعد دوبارہ کوشش کریں۔'
                : language === 'hi'
                  ? 'बहुत अधिक प्रयास हो चुके हैं। कृपया कुछ मिनट बाद पुनः प्रयास करें।'
                  : 'Too many attempts. Please wait a few minutes and try again.',
          };
        }
      } catch {
        // Offline or network hiccup: continue to Firestore RBAC vault verification
      }

      // 2. Always fetch freshest RBAC vault & legacy settings from Firestore so newly saved/existing credentials always match
      let latestVault = rbacVault;
      let latestSettingsCreds = getCredentials();
      if (targetMosqueId) {
        try {
          const [vaultSnap, settingsSnap] = await Promise.all([
            getDoc(doc(db, 'mosques', targetMosqueId, 'rbac_credentials', 'vault')).catch(() => null),
            getDoc(getTenantSettingsRef(targetMosqueId)).catch(() => null),
          ]);
          if (vaultSnap?.exists()) {
            latestVault = vaultSnap.data() as RbacCredentialVault;
            setRbacVault(latestVault);
          }
          if (settingsSnap?.exists()) {
            const remoteSettings = settingsSnap.data() as Partial<MosqueSettings>;
            latestSettingsCreds = resolveCredentialsFromSettings(remoteSettings);
          }
        } catch {
          // Use locally synced state if Firestore read fails offline
        }
      }

      const result = await verifyRbacModuleCredentials(
        folder,
        cleanId,
        cleanPass,
        latestVault,
        latestSettingsCreds
      );

      if (!result.matched) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'غلط آئی ڈی یا پاس ورڈ! صرف اس ماڈیول کا مجاز خزانچی، صدر یا ایڈمن داخل ہو سکتا ہے۔'
              : language === 'hi'
                ? 'ग़लत आईडी या पासवर्ड! केवल इस मॉड्यूल के अधिकृत ख़ज़ांची, सदर या एडमिन को अनुमति है।'
                : 'Invalid ID or Password. Enter this module’s Khazanchi credentials, or Sadar / Admin master credentials.',
        };
      }

      const nextUnlock: ModuleUnlockSession = {
        mosqueId: targetMosqueId,
        tier: result.tier,
        assignedModule: result.assignedModule,
        actorId: result.actorId,
        unlockedAt: new Date().toISOString(),
      };
      persistModuleUnlock(nextUnlock);

      if (result.assignedModule === 'all') {
        setUnlockedFolders({ masjid: true, muawineen: true, madrassa_nizamia: true });
      } else if (result.assignedModule) {
        const key = toOrgFolderId(result.assignedModule);
        setUnlockedFolders({
          masjid: key === 'masjid',
          muawineen: key === 'muawineen',
          madrassa_nizamia: key === 'madrassa_nizamia',
        });
      }

      if (activeSessionRef.current) {
        const nextRole: TenantRole =
          result.tier === 'admin'
            ? 'admin'
            : result.tier === 'sadar'
              ? 'sadar'
              : result.assignedModule === 'madrasa_nizamia'
                ? 'madrasa_khazanchi'
                : result.assignedModule === 'muawineen'
                  ? 'muawin_khazanchi'
                  : 'masjid_khazanchi';
        persistSession({
          ...activeSessionRef.current,
          role: nextRole,
          actorLabel: result.tier === 'sadar' ? 'Sadar' : result.tier === 'admin' ? 'Admin' : 'Khazanchi',
        });
      }

      void writeAuditLog(
        'RBAC_MODULE_UNLOCK',
        `Unlocked ${result.assignedModule || folder} as ${result.tier}`
      );

      return {
        success: true,
        tier: result.tier,
        assignedModule: result.assignedModule,
      };
    },
    [language, ledgerMosqueId, activeTenant?.id, rbacVault, persistModuleUnlock, persistSession]
  );

  const saveRbacVaultCredentials = useCallback(
    async (
      newCreds: SecurityCredentials,
      sadarVaultOptions?: {
        sadarAuthPassword?: string;
        currentVisiblePasswords?: SadarVisiblePasswordMap;
      }
    ): Promise<{ success: boolean; error?: string }> => {
      if (!canManageCredentials) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'صرف صدر یا ایڈمن کو اسناد تبدیل کرنے کا اختیار ہے۔'
              : language === 'hi'
                ? 'केवल सदर या एडमिन को क्रेडेंशियल बदलने का अधिकार है।'
                : 'Unauthorized: Only Sadar or Admin can configure module credentials.',
        };
      }

      const targetMosqueId = ledgerMosqueId || activeTenant?.id;
      if (!targetMosqueId) {
        return { success: false, error: 'Active mosque profile not found.' };
      }

      try {
        const nowIso = new Date().toISOString();
        const existing = rbacVault;
        const legacyFallback = getCredentials();

        const [sadarEntry, masjidEntry, muawinEntry, madrasaEntry] = await Promise.all([
          createHashedCredentialEntry(
            newCreds.sadar.id,
            newCreds.sadar.pass,
            'sadar',
            newCreds.sadar.email,
            existing?.sadar,
            legacyFallback.sadar.pass
          ),
          createHashedCredentialEntry(
            newCreds.masjid.id,
            newCreds.masjid.pass,
            'masjid',
            newCreds.masjid.email,
            existing?.masjid,
            legacyFallback.masjid.pass
          ),
          createHashedCredentialEntry(
            newCreds.muawin.id,
            newCreds.muawin.pass,
            'muawin',
            newCreds.muawin.email,
            existing?.muawin,
            legacyFallback.muawin.pass
          ),
          createHashedCredentialEntry(
            newCreds.madrasa.id,
            newCreds.madrasa.pass,
            'madrasa',
            newCreds.madrasa.email,
            existing?.madrasa,
            legacyFallback.madrasa.pass
          ),
        ]);

        let adminEntry =
          existing?.admin?.passHash && existing.admin.passHash.length === 64
            ? existing.admin
            : undefined;
        if (isAdminRole && newCreds.admin?.pass?.trim()) {
          adminEntry = await createHashedCredentialEntry(
            newCreds.admin.id || existing?.admin?.id || 'admin',
            newCreds.admin.pass,
            'admin',
            newCreds.admin.email || existing?.admin?.email,
            existing?.admin
          );
        }

        // Encrypt ONLY Sadar + 3 Khazanchis with Sadar's active/new password (Admin strictly excluded)
        const sadarAuthPass = (sadarVaultOptions?.sadarAuthPassword || '').trim();
        let sadarCipherFields: {
          sadarVaultCipher?: string;
          sadarVaultIv?: string;
          sadarVaultSalt?: string;
        } = {};
        if (sadarAuthPass) {
          const nextSadarPass = newCreds.sadar.pass.trim() || sadarAuthPass;
          const prevVisible = sadarVaultOptions?.currentVisiblePasswords || {};
          const bundleToEncrypt: SadarVisiblePasswordMap = {
            sadar: nextSadarPass,
            masjid: newCreds.masjid.pass.trim() || prevVisible.masjid || undefined,
            muawin: newCreds.muawin.pass.trim() || prevVisible.muawin || undefined,
            madrasa: newCreds.madrasa.pass.trim() || prevVisible.madrasa || undefined,
          };
          const encryptedBundle = await encryptSadarPasswordVault(bundleToEncrypt, nextSadarPass);
          if (encryptedBundle) {
            sadarCipherFields = encryptedBundle;
          }
        } else if (
          existing?.sadarVaultCipher &&
          existing?.sadarVaultIv &&
          existing?.sadarVaultSalt
        ) {
          sadarCipherFields = {
            sadarVaultCipher: existing.sadarVaultCipher,
            sadarVaultIv: existing.sadarVaultIv,
            sadarVaultSalt: existing.sadarVaultSalt,
          };
        }

        const vaultPayload: RbacCredentialVault = sanitizeForFirestore({
          mosqueId: targetMosqueId,
          ...(adminEntry ? { admin: adminEntry } : {}),
          sadar: sadarEntry,
          masjid: masjidEntry,
          muawin: muawinEntry,
          madrasa: madrasaEntry,
          ...sadarCipherFields,
          updatedByRole: rbacTier === 'admin' ? 'admin' : 'sadar',
          updatedAt: nowIso,
        }) as RbacCredentialVault;

        await setDoc(doc(db, 'mosques', targetMosqueId, 'rbac_credentials', 'vault'), vaultPayload, {
          merge: true,
        });
        setRbacVault(vaultPayload);

        // Clear any stale legacy plaintext passwords for explicitly updated slots so new hashed passwords win cleanly
        try {
          const settingsRef = getTenantSettingsRef(targetMosqueId);
          const settingsSnap = await getDoc(settingsRef);
          if (settingsSnap.exists()) {
            const cur = settingsSnap.data() as Partial<MosqueSettings>;
            if (cur.credentials) {
              const cleanedCreds = {
                ...cur.credentials,
                masjid: {
                  ...cur.credentials.masjid,
                  id: masjidEntry.id,
                  pass: newCreds.masjid.pass.trim() ? '' : cur.credentials.masjid?.pass || '',
                },
                muawin: {
                  ...cur.credentials.muawin,
                  id: muawinEntry.id,
                  pass: newCreds.muawin.pass.trim() ? '' : cur.credentials.muawin?.pass || '',
                },
                madrasa: {
                  ...cur.credentials.madrasa,
                  id: madrasaEntry.id,
                  pass: newCreds.madrasa.pass.trim() ? '' : cur.credentials.madrasa?.pass || '',
                },
                sadar: {
                  ...cur.credentials.sadar,
                  id: sadarEntry.id,
                  pass: newCreds.sadar.pass.trim() ? '' : cur.credentials.sadar?.pass || '',
                },
              };
              await setDoc(
                settingsRef,
                sanitizeForFirestore({
                  mosqueNameEnglish: cur.mosqueNameEnglish || settings.mosqueNameEnglish || 'Masjid',
                  defaultCurrency: cur.defaultCurrency || settings.defaultCurrency || 'INR',
                  credentials: cleanedCreds,
                  updatedAt: nowIso,
                }),
                { merge: true }
              );
            }
          }
        } catch {
          // Non-fatal: vault is already saved
        }

        void writeAuditLog('RBAC_CREDENTIALS_UPDATED', `Updated module credentials vault (${rbacTier})`);
        return { success: true };
      } catch (err: any) {
        return {
          success: false,
          error:
            err?.message ||
            (language === 'ur'
              ? 'اسناد محفوظ کرنے میں خرابی پیش آئی۔'
              : language === 'hi'
                ? 'क्रेडेंशियल सहेजने में त्रुटि हुई।'
                : 'Failed to save credentials to Firestore.'),
        };
      }
    },
    [canManageCredentials, language, ledgerMosqueId, activeTenant?.id, rbacVault, isAdminRole, rbacTier, settings.mosqueNameEnglish, settings.defaultCurrency]
  );

  const resetAdminCredentialsAsOwner = useCallback(
    async (
      newAdminId: string,
      newAdminPass: string
    ): Promise<{ success: boolean; error?: string }> => {
      const liveUser = auth.currentUser;
      const liveEmail = (liveUser?.email || '').trim().toLowerCase();
      if (!liveUser || liveEmail !== PRIMARY_OWNER_EMAIL) {
        return {
          success: false,
          error:
            language === 'ur'
              ? `صرف مجاز مالک (${PRIMARY_OWNER_EMAIL}) گوگل تصدیق کے بعد ایڈمن آئی ڈی اور پاس ورڈ سیٹ کر سکتے ہیں۔`
              : language === 'hi'
                ? `केवल अधिकृत मालिक (${PRIMARY_OWNER_EMAIL}) Google सत्यापन के बाद एडमिन आईडी व पासवर्ड सेट कर सकते हैं।`
                : `Unauthorized: Only the verified primary owner (${PRIMARY_OWNER_EMAIL}) can reset Admin credentials.`,
        };
      }

      const cleanId = newAdminId.trim();
      const cleanPass = newAdminPass.trim();
      if (!cleanId || cleanPass.length < 6) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'درست ایڈمن آئی ڈی اور کم از کم 6 حروف کا پاس ورڈ درج کریں۔'
              : language === 'hi'
                ? 'सही एडमिन आईडी और कम से कम 6 अक्षरों का पासवर्ड दर्ज करें।'
                : 'Please provide a valid Admin ID and a password of at least 6 characters.',
        };
      }

      const targetMosqueId = ledgerMosqueId || effectiveMosqueId || liveUser.uid;
      if (!targetMosqueId) {
        return { success: false, error: 'Active mosque workspace not found.' };
      }

      try {
        const nowIso = new Date().toISOString();
        const vaultRef = doc(db, 'mosques', targetMosqueId, 'rbac_credentials', 'vault');
        const remoteSnap = await getDoc(vaultRef).catch(() => null);
        const existing = remoteSnap?.exists()
          ? (remoteSnap.data() as Partial<RbacCredentialVault>)
          : rbacVault || undefined;
        const legacyFallback = getCredentials();

        // Strictly preserve all existing Sadar & 3 Khazanchi entries untouched; only create/replace the Admin slot
        const [adminEntry, sadarEntry, masjidEntry, muawinEntry, madrasaEntry] = await Promise.all([
          createHashedCredentialEntry(cleanId, cleanPass, 'admin', PRIMARY_OWNER_EMAIL, existing?.admin),
          createHashedCredentialEntry(
            existing?.sadar?.id || legacyFallback.sadar.id || 'sadar',
            '',
            'sadar',
            existing?.sadar?.email || legacyFallback.sadar.email,
            existing?.sadar,
            legacyFallback.sadar.pass
          ),
          createHashedCredentialEntry(
            existing?.masjid?.id || legacyFallback.masjid.id || 'masjid',
            '',
            'masjid',
            existing?.masjid?.email || legacyFallback.masjid.email,
            existing?.masjid,
            legacyFallback.masjid.pass
          ),
          createHashedCredentialEntry(
            existing?.muawin?.id || legacyFallback.muawin.id || 'muawin',
            '',
            'muawin',
            existing?.muawin?.email || legacyFallback.muawin.email,
            existing?.muawin,
            legacyFallback.muawin.pass
          ),
          createHashedCredentialEntry(
            existing?.madrasa?.id || legacyFallback.madrasa.id || 'madrasa',
            '',
            'madrasa',
            existing?.madrasa?.email || legacyFallback.madrasa.email,
            existing?.madrasa,
            legacyFallback.madrasa.pass
          ),
        ]);

        const vaultPayload: RbacCredentialVault = sanitizeForFirestore({
          mosqueId: targetMosqueId,
          admin: adminEntry,
          sadar: sadarEntry,
          masjid: masjidEntry,
          muawin: muawinEntry,
          madrasa: madrasaEntry,
          ...(existing?.sadarVaultCipher && existing?.sadarVaultIv && existing?.sadarVaultSalt
            ? {
                sadarVaultCipher: existing.sadarVaultCipher,
                sadarVaultIv: existing.sadarVaultIv,
                sadarVaultSalt: existing.sadarVaultSalt,
              }
            : {}),
          updatedByRole: 'admin',
          updatedAt: nowIso,
        }) as RbacCredentialVault;

        await setDoc(vaultRef, vaultPayload, { merge: true });
        setRbacVault(vaultPayload);

        // Immediately unlock full Admin Master session so owner enters the Command Center directly
        const nextUnlock: ModuleUnlockSession = {
          mosqueId: targetMosqueId,
          tier: 'admin',
          assignedModule: 'all',
          actorId: cleanId,
          unlockedAt: nowIso,
        };
        persistModuleUnlock(nextUnlock);
        setUnlockedFolders({ masjid: true, muawineen: true, madrassa_nizamia: true });
        if (activeSessionRef.current) {
          persistSession({
            ...activeSessionRef.current,
            role: 'admin',
            actorLabel: 'Admin',
          });
        }
        void writeAuditLog(
          'ADMIN_CREDENTIALS_OWNER_RESET',
          `Admin credentials updated via verified owner Google Sign-In (${cleanId})`
        );
        return { success: true };
      } catch (err: any) {
        return {
          success: false,
          error: err?.message || 'Could not update Admin credentials right now.',
        };
      }
    },
    [language, ledgerMosqueId, effectiveMosqueId, rbacVault, persistModuleUnlock, persistSession]
  );

  // Audit Log Writer (non-blocking)
  const writeAuditLog = useCallback(
    async (action: string, details?: string, targetEmail?: string, targetRole?: TenantRole) => {
      const sess = activeSessionRef.current;
      if (!sess || sess.role === 'member_readonly') return;
      try {
        const nowIso = new Date().toISOString();
        const logId = `aud_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
        await setDoc(
          getTenantDocRef(sess.tenantId, 'audit_logs', logId),
          sanitizeForFirestore({
            id: logId,
            action,
            actorUid: auth.currentUser?.uid || sess.uid,
            actorLabel: sess.actorLabel,
            actorRole: sess.role,
            targetEmail,
            targetRole,
            details: details ? details.slice(0, 260) : undefined,
            createdAt: nowIso,
          })
        );
      } catch {
        // Non-blocking audit log
      }
    },
    []
  );

  // Home Screen Announcements CRUD (Sadar, Admin, and all 3 Khazanchis)
  const addAnnouncement = useCallback(
    async (
      data: Omit<MosqueAnnouncement, 'id' | 'active' | 'authorName' | 'authorRole' | 'createdAt' | 'updatedAt'> & { active?: boolean }
    ): Promise<{ success: boolean; error?: string; id?: string }> => {
      const sess = activeSessionRef.current;
      if (!sess || sess.role === 'member_readonly') {
        return { success: false, error: 'Committee officer login required to publish announcements.' };
      }
      const titleFallback = (data.titleUrdu || data.titleEnglish || data.titleHindi || '').trim();
      const bodyFallback = (data.messageUrdu || data.messageEnglish || data.messageHindi || '').trim();
      if (!titleFallback || !bodyFallback) {
        return { success: false, error: 'Title and message are required.' };
      }
      try {
        const nowIso = new Date().toISOString();
        const id = `ann_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
        const record: MosqueAnnouncement = sanitizeForFirestore({
          id,
          titleUrdu: (data.titleUrdu || titleFallback).trim().slice(0, 200),
          titleHindi: (data.titleHindi || titleFallback).trim().slice(0, 200),
          titleEnglish: (data.titleEnglish || titleFallback).trim().slice(0, 200),
          messageUrdu: (data.messageUrdu || bodyFallback).trim().slice(0, 1200),
          messageHindi: (data.messageHindi || bodyFallback).trim().slice(0, 1200),
          messageEnglish: (data.messageEnglish || bodyFallback).trim().slice(0, 1200),
          priority: data.priority === 'urgent' || data.priority === 'important' ? data.priority : 'general',
          pinned: Boolean(data.pinned),
          active: data.active !== false,
          expiresAt: data.expiresAt || undefined,
          authorName: String(sess.actorLabel || 'Committee').slice(0, 120),
          authorRole: String(sess.role || 'sadar').slice(0, 40),
          createdAt: nowIso,
          updatedAt: nowIso,
        }) as MosqueAnnouncement;

        await setDoc(getTenantDocRef(sess.tenantId, 'announcements', id), record);
        if (record.active !== false) {
          notifyServerAnnouncementPublished({
            id: record.id,
            titleUrdu: record.titleUrdu,
            titleEnglish: record.titleEnglish,
            messageUrdu: record.messageUrdu,
            messageEnglish: record.messageEnglish,
            priority: record.priority,
            authorName: record.authorName,
          });
        }
        void writeAuditLog('ANNOUNCEMENT_CREATED', `${record.priority.toUpperCase()}: ${record.titleEnglish}`);
        return { success: true, id };
      } catch (err: any) {
        console.error('Failed to add announcement:', err);
        return { success: false, error: err?.message || 'Could not publish announcement.' };
      }
    },
    [writeAuditLog]
  );

  const updateAnnouncement = useCallback(
    async (
      id: string,
      patch: Partial<Omit<MosqueAnnouncement, 'id' | 'createdAt'>>
    ): Promise<{ success: boolean; error?: string }> => {
      const sess = activeSessionRef.current;
      if (!sess || sess.role === 'member_readonly' || !id) {
        return { success: false, error: 'Unauthorized.' };
      }
      try {
        const nowIso = new Date().toISOString();
        await updateDoc(
          getTenantDocRef(sess.tenantId, 'announcements', id),
          sanitizeForFirestore({
            ...patch,
            updatedAt: nowIso,
          })
        );
        void writeAuditLog('ANNOUNCEMENT_UPDATED', `Updated announcement ${id}`);
        return { success: true };
      } catch (err: any) {
        console.error('Failed to update announcement:', err);
        return { success: false, error: err?.message || 'Could not update announcement.' };
      }
    },
    [writeAuditLog]
  );

  const deleteAnnouncement = useCallback(
    async (id: string): Promise<{ success: boolean; error?: string }> => {
      const sess = activeSessionRef.current;
      if (!sess || sess.role === 'member_readonly' || !id) {
        return { success: false, error: 'Unauthorized.' };
      }
      try {
        await deleteDoc(getTenantDocRef(sess.tenantId, 'announcements', id));
        void writeAuditLog('ANNOUNCEMENT_DELETED', `Deleted announcement ${id}`);
        return { success: true };
      } catch (err: any) {
        console.error('Failed to delete announcement:', err);
        return { success: false, error: err?.message || 'Could not delete announcement.' };
      }
    },
    [writeAuditLog]
  );

  // Sadar Account Oversight & Activity Monitor Helpers
  const fetchTenantMembers = useCallback(async (): Promise<TenantMemberRecord[]> => {
    const sess = activeSessionRef.current;
    if (!sess || sess.role !== 'sadar') return [];
    try {
      const snap = await getDocs(collection(db, 'tenants', sess.tenantId, 'members'));
      const list: TenantMemberRecord[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Partial<TenantMemberRecord>;
        const validRoles: Array<Exclude<TenantRole, 'member_readonly'>> = [
          'sadar',
          'admin',
          'masjid_khazanchi',
          'muawin_khazanchi',
          'madrasa_khazanchi',
        ];
        const safeRole = validRoles.includes(d.role as Exclude<TenantRole, 'member_readonly'>)
          ? (d.role as Exclude<TenantRole, 'member_readonly'>)
          : 'masjid_khazanchi';
        list.push({
          uid: docSnap.id,
          email: String(d.email || ''),
          displayName: String(d.displayName || d.email || docSnap.id),
          role: safeRole,
          status: d.status === 'suspended' ? 'suspended' : 'active',
          lastLoginAt: typeof d.lastLoginAt === 'string' ? d.lastLoginAt : undefined,
          createdAt: String(d.createdAt || ''),
          updatedAt: String(d.updatedAt || ''),
        });
      });
      list.sort((a, b) => (b.lastLoginAt || b.updatedAt || '').localeCompare(a.lastLoginAt || a.updatedAt || ''));
      return list;
    } catch (err) {
      console.warn('Error fetching tenant members:', err);
      return [];
    }
  }, []);

  const updateTenantMemberAccount = useCallback(
    async (
      uid: string,
      patch: { role?: Exclude<TenantRole, 'member_readonly'>; status?: AccountStatus; displayName?: string }
    ): Promise<{ success: boolean; error?: string }> => {
      const sess = activeSessionRef.current;
      if (!sess || sess.role !== 'sadar' || !uid) {
        return { success: false, error: 'Only Sadar can manage committee accounts.' };
      }
      try {
        const nowIso = new Date().toISOString();
        await setDoc(
          doc(db, 'tenants', sess.tenantId, 'members', uid),
          sanitizeForFirestore({
            ...patch,
            updatedAt: nowIso,
          }),
          { merge: true }
        );
        void writeAuditLog(
          patch.status === 'suspended'
            ? 'ACCOUNT_SUSPENDED'
            : patch.status === 'active'
              ? 'ACCOUNT_REACTIVATED'
              : 'ACCOUNT_ROLE_UPDATED',
          `UID ${uid}${patch.role ? ` → ${patch.role}` : ''}${patch.status ? ` [${patch.status}]` : ''}`,
          undefined,
          patch.role
        );
        return { success: true };
      } catch (err: any) {
        console.error('Failed to update member account:', err);
        return { success: false, error: err?.message || 'Could not update member account.' };
      }
    },
    [writeAuditLog]
  );

  const fetchTenantAuditLogs = useCallback(async (): Promise<AuditLogEntry[]> => {
    const sess = activeSessionRef.current;
    if (!sess || sess.role !== 'sadar') return [];
    try {
      const snap = await getDocs(getTenantCollectionRef(sess.tenantId, 'audit_logs'));
      const list: AuditLogEntry[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Partial<AuditLogEntry>;
        list.push({
          id: docSnap.id,
          action: String(d.action || 'ACTIVITY'),
          actorUid: typeof d.actorUid === 'string' ? d.actorUid : undefined,
          actorLabel: String(d.actorLabel || 'Officer'),
          actorRole: (d.actorRole || 'sadar') as TenantRole,
          targetEmail: typeof d.targetEmail === 'string' ? d.targetEmail : undefined,
          targetRole: d.targetRole as TenantRole | undefined,
          details: typeof d.details === 'string' ? d.details : undefined,
          createdAt: String(d.createdAt || ''),
        });
      });
      list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      return list.slice(0, 120);
    } catch (err) {
      console.warn('Error fetching audit logs:', err);
      return [];
    }
  }, []);

  const loginFolderKhazanchi = (folder: FolderType, id: string, pass: string): { success: boolean; error?: string } => {
    const creds = getCredentials();
    const folderCred =
      folder === 'jama_masjid'
        ? creds.masjid
        : folder === 'madrasa_nizamia'
          ? creds.madrasa
          : creds.muawin;
    const cleanId = id.trim().toLowerCase();
    const cleanPass = pass.trim();

    if (cleanId === folderCred.id.trim().toLowerCase() && cleanPass === folderCred.pass.trim()) {
      const targetTenant = activeTenant || DEFAULT_TENANT_PROFILE;
      const role: TenantRole =
        folder === 'jama_masjid'
          ? 'masjid_khazanchi'
          : folder === 'madrasa_nizamia'
            ? 'madrasa_khazanchi'
            : 'muawin_khazanchi';
      persistSession({
        tenantId: targetTenant.id,
        tenantCode: targetTenant.code,
        tenantName:
          language === 'ur'
            ? targetTenant.nameUrdu
            : language === 'hi'
              ? targetTenant.nameHindi
              : targetTenant.nameEnglish,
        role,
        loginMethod: 'credentials',
        actorLabel: folderCred.id,
        signedInAt: new Date().toISOString(),
      });
      return { success: true };
    }
    return {
      success: false,
      error: language === 'ur' ? 'آئی ڈی یا پاس ورڈ درست نہیں ہے' : language === 'hi' ? 'आईडी या पासवर्ड सही नहीं है' : 'Invalid ID or Password',
    };
  };

  const logoutFolderKhazanchi = (_folder: FolderType) => {
    void logoutTenantSession();
  };

  const loginSadar = (id: string, pass: string): { success: boolean; error?: string } => {
    const creds = getCredentials();
    const cleanId = id.trim().toLowerCase();
    const cleanPass = pass.trim();

    if (cleanId === creds.sadar.id.trim().toLowerCase() && cleanPass === creds.sadar.pass.trim()) {
      const targetTenant = activeTenant || DEFAULT_TENANT_PROFILE;
      persistSession({
        tenantId: targetTenant.id,
        tenantCode: targetTenant.code,
        tenantName:
          language === 'ur'
            ? targetTenant.nameUrdu
            : language === 'hi'
              ? targetTenant.nameHindi
              : targetTenant.nameEnglish,
        role: 'sadar',
        loginMethod: 'credentials',
        actorLabel: creds.sadar.id,
        signedInAt: new Date().toISOString(),
      });
      return { success: true };
    }
    return {
      success: false,
      error: language === 'ur' ? 'صدر آئی ڈی یا پاس ورڈ غلط ہے' : language === 'hi' ? 'सदर आईडी या पासवर्ड गलत है' : 'Invalid Sadar credentials',
    };
  };

  const logoutSadar = () => {
    void logoutTenantSession();
  };

  const loginWithRoleCredentials = useCallback(
    async (
      tenantId: string,
      role: Exclude<TenantRole, 'member_readonly'>,
      id: string,
      pass: string
    ): Promise<{
      success: boolean;
      session?: ActiveTenantSession;
      error?: string;
      needsFirebaseNotice?: boolean;
    }> => {
      const cleanId = id.trim().toLowerCase();
      const cleanPass = pass.trim();
      if (!cleanId || !cleanPass) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'براہِ کرم عہدہ آئی ڈی اور پاس ورڈ دونوں درج کریں۔'
              : language === 'hi'
                ? 'कृपया पद आईडी और पासवर्ड दोनों दर्ज करें।'
                : 'Please enter both Role ID and Password.',
        };
      }

      const targetTenant =
        tenants.find((t) => t.id === tenantId) ||
        activeTenant ||
        DEFAULT_TENANT_PROFILE;

      // Load latest saved credentials for the selected mosque (falls back to local/default credentials)
      let creds: SecurityCredentials = getCredentials();
      try {
        const settingsDocRef =
          targetTenant.id === DEFAULT_TENANT_ID
            ? doc(db, 'mosque_settings', 'general')
            : doc(db, 'tenants', targetTenant.id, 'settings', 'general');
        const snap = await getDoc(settingsDocRef);
        if (snap.exists()) {
          const remoteSettings = snap.data() as Partial<MosqueSettings>;
          const rc = remoteSettings.credentials;
          if (rc) {
            creds = {
              masjid: {
                id: rc.masjid?.id || creds.masjid.id,
                pass: rc.masjid?.pass || creds.masjid.pass,
                email: rc.masjid?.email || creds.masjid.email,
              },
              muawin: {
                id: rc.muawin?.id || creds.muawin.id,
                pass: rc.muawin?.pass || creds.muawin.pass,
                email: rc.muawin?.email || creds.muawin.email,
              },
              madrasa: {
                id: rc.madrasa?.id || creds.madrasa.id,
                pass: rc.madrasa?.pass || creds.madrasa.pass,
                email: rc.madrasa?.email || creds.madrasa.email,
              },
              admin: {
                id: rc.admin?.id || creds.admin?.id || defaultCredentials.admin!.id,
                pass: rc.admin?.pass || creds.admin?.pass || defaultCredentials.admin!.pass,
                email: rc.admin?.email || creds.admin?.email || '',
              },
              sadar: {
                id: rc.sadar?.id || creds.sadar.id,
                pass: rc.sadar?.pass || creds.sadar.pass,
                email: rc.sadar?.email || creds.sadar.email,
              },
            };
          }
        }
      } catch {
        // Offline or unreachable Firestore: safely fall back to cached credentials
      }

      const targetCred =
        role === 'sadar'
          ? creds.sadar
          : role === 'admin'
            ? creds.admin || defaultCredentials.admin!
            : role === 'masjid_khazanchi'
              ? creds.masjid
              : role === 'madrasa_khazanchi'
                ? creds.madrasa
                : creds.muawin;

      const expectedId = String(targetCred?.id || '').trim().toLowerCase();
      const expectedPass = String(targetCred?.pass || '').trim();

      if (!expectedId || !expectedPass || cleanId !== expectedId || cleanPass !== expectedPass) {
        return {
          success: false,
          error:
            language === 'ur'
              ? 'منتخب عہدے کے لیے آئی ڈی یا پاس ورڈ درست نہیں ہے۔ (صدر سیکیورٹی پورٹل میں محفوظ کردہ آئی ڈی/پاس ورڈ درج کریں)'
              : language === 'hi'
                ? 'चुने गए पद के लिए आईडी या पासवर्ड सही नहीं है। (सदर सिक्योरिटी पोर्टल में सहेजा गया आईडी/पासवर्ड दर्ज करें)'
                : 'Invalid ID or Password for the selected role. Use the credentials managed in the Sadar Security Portal.',
        };
      }

      const session: ActiveTenantSession = {
        tenantId: targetTenant.id,
        tenantCode: targetTenant.code,
        tenantName:
          language === 'ur'
            ? targetTenant.nameUrdu
            : language === 'hi'
              ? targetTenant.nameHindi
              : targetTenant.nameEnglish,
        role,
        loginMethod: 'credentials',
        actorLabel: targetCred.id,
        uid: auth.currentUser?.uid,
        signedInAt: new Date().toISOString(),
      };

      persistSession(session);
      void writeAuditLog('ACCOUNT_SIGN_IN', `Role ID login (${role})`);

      return {
        success: true,
        session,
        needsFirebaseNotice: !auth.currentUser,
      };
    },
    [activeTenant, getCredentials, language, persistSession, tenants, writeAuditLog]
  );

  const requestSadarOtp = (): string => {
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setCurrentOtp(otp);
    setOtpExpiry(Date.now() + 10 * 60 * 1000);
    return otp;
  };

  const verifySadarOtpAndSaveCredentials = async (
    otp: string,
    newCreds: SecurityCredentials
  ): Promise<{ success: boolean; error?: string }> => {
    if (!isSadar || !activeTenantSession) {
      return { success: false, error: 'Unauthorized: Sadar login required.' };
    }
    if (!currentOtp || !otpExpiry || Date.now() > otpExpiry) {
      return {
        success: false,
        error: language === 'ur' ? 'او ٹی پی کی میعاد ختم ہو چکی ہے، نیا کوڈ لیں' : language === 'hi' ? 'ओटीपी एक्सपायर हो गया है, नया कोड लें' : 'OTP expired, request new code',
      };
    }
    if (otp.trim() !== currentOtp.trim()) {
      return {
        success: false,
        error: language === 'ur' ? 'درج کردہ او ٹی پی کوڈ درست نہیں ہے' : language === 'hi' ? 'दर्ज किया गया ओटीपी कोड सही नहीं है' : 'Invalid OTP code',
      };
    }

    try {
      await updateSettings({
        credentials: newCreds,
      });
      setCurrentOtp(null);
      setOtpExpiry(null);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'خرابی پیش آگئی' };
    }
  };

  const loginKhazanchi = (id: string, pass: string): boolean => {
    if (loginSadar(id, pass).success) return true;
    if (loginFolderKhazanchi('jama_masjid', id, pass).success) return true;
    if (loginFolderKhazanchi('muawineen', id, pass).success) return true;
    if (loginFolderKhazanchi('madrasa_nizamia', id, pass).success) return true;
    return false;
  };

  const logoutKhazanchi = () => {
    void logoutTenantSession();
  };

  const toggleAdminMode = () => {
    if (hasFinancialAccess) {
      void logoutTenantSession();
    }
  };

  const loginWithGoogle = async () => {
    await loginWithGoogleForTenant(activeTenantSession?.tenantId || DEFAULT_TENANT_ID);
  };

  const logout = async () => {
    await logoutTenantSession();
  };

  const updateSettings = async (newSettings: Partial<MosqueSettings>) => {
    const tenantId = activeTenantSession?.tenantId || effectiveMosqueId || ledgerMosqueId;
    if (!tenantId || (!canManageCredentials && isMemberReadOnly && !moduleUnlock)) return;
    try {
      setSyncStatus('syncing');
      const settingsRef = getTenantSettingsRef(tenantId);
      const guardedPatch: Partial<MosqueSettings> = { ...newSettings };
      // Strictly prevent Treasurer/Khazanchi PIN from modifying PINs, primary email, or active folders
      if (!canManagePinsAndEmail && !canManageCredentials) {
        delete guardedPatch.rolePins;
        delete guardedPatch.primaryEmail;
        delete guardedPatch.activeFolders;
        delete guardedPatch.credentials;
        delete guardedPatch.memberPinVersion;
        delete guardedPatch.memberPinLength;
      }
      const merged = {
        ...settings,
        ...guardedPatch,
        updatedAt: new Date().toISOString()
      };
      const cleanMerged = sanitizeForFirestore(merged);
      setSettings(merged as MosqueSettings);
      realtimeClient.publishEntityDelta({
        entity: 'settings',
        action: 'upsert',
        id: 'general',
        tenantId,
        data: cleanMerged,
      });
      await setDoc(settingsRef, cleanMerged, { merge: true });
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.WRITE, `mosques/${tenantId}/settings/general`);
    }
  };

  const addMuawin = async (data: Omit<Muawin, 'id' | 'createdAt' | 'updatedAt'>) => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    if (!tenantId || !canEditFolder('muawineen')) return '';
    try {
      setSyncStatus('syncing');
      const colRef = getTenantCollectionRef(tenantId, 'muawineen');
      const newDocRef = doc(colRef);
      const newMuawin: Muawin = {
        ...data,
        id: newDocRef.id,
        createdBy: currentUser?.uid || moduleUnlock?.actorId || activeTenantSession?.actorLabel || 'committee-treasurer',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const cleanMuawin = sanitizeForFirestore(newMuawin);
      realtimeClient.publishEntityDelta({
        entity: 'muawineen',
        action: 'upsert',
        id: newDocRef.id,
        tenantId,
        data: cleanMuawin,
      });
      await setDoc(newDocRef, cleanMuawin);
      setSyncStatus('synced');
      return newDocRef.id;
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.CREATE, `mosques/${tenantId}/members`);
      return '';
    }
  };

  const updateMuawin = async (id: string, data: Partial<Muawin>) => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    if (!tenantId || !canEditFolder('muawineen')) return;
    try {
      setSyncStatus('syncing');
      const docRef = getTenantDocRef(tenantId, 'muawineen', id);
      const nowIso = new Date().toISOString();
      const cleanData = sanitizeForFirestore({
        ...data,
        updatedAt: nowIso
      });
      const existing = muawineen.find((m) => m.id === id);
      if (existing) {
        realtimeClient.publishEntityDelta({
          entity: 'muawineen',
          action: 'upsert',
          id,
          tenantId,
          data: { ...existing, ...cleanData, id },
        });
      }
      await updateDoc(docRef, cleanData);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.UPDATE, `mosques/${tenantId}/members/${id}`);
    }
  };

  const deleteMuawin = async (id: string) => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    if (!tenantId || !canEditFolder('muawineen')) return;
    try {
      setSyncStatus('syncing');
      const docRef = getTenantDocRef(tenantId, 'muawineen', id);
      realtimeClient.publishEntityDelta({
        entity: 'muawineen',
        action: 'delete',
        id,
        tenantId,
      });
      await deleteDoc(docRef);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.DELETE, `mosques/${tenantId}/members/${id}`);
    }
  };

  const addTransaction = async (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    const targetFolder = data.folder || 'jama_masjid';
    if (!tenantId || !canEditFolder(targetFolder)) return '';
    try {
      setSyncStatus('syncing');
      const colRef = getTenantCollectionRef(tenantId, 'transactions');
      const newDocRef = doc(colRef);
      const newTx: Transaction = {
        ...data,
        id: newDocRef.id,
        recordedByUid: currentUser?.uid || activeTenantSession?.actorLabel || moduleUnlock?.actorId || 'committee-treasurer',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const cleanTx = sanitizeForFirestore(newTx);

      setTransactions(prev => {
        const updated = [newTx, ...prev];
        try {
          localStorage.setItem(`mosque_tx_${tenantId}`, JSON.stringify(updated));
        } catch {}
        return updated;
      });
      realtimeClient.publishEntityDelta({
        entity: 'transactions',
        action: 'upsert',
        id: newDocRef.id,
        tenantId,
        data: cleanTx,
      });

      await setDoc(newDocRef, cleanTx);
      // Mirror write into RBAC organization folder path (/organizations/{orgId}/folders/{folderId}/transactions/{txId})
      if (activeOrg?.orgId) {
        const orgFolderId = toOrgFolderId(targetFolder);
        void setDoc(
          doc(db, 'organizations', activeOrg.orgId, 'folders', orgFolderId, 'transactions', newDocRef.id),
          cleanTx
        ).catch((mirrorErr) => console.warn('Org folder mirror create notice:', mirrorErr));
      }
      setSyncStatus('synced');
      return newDocRef.id;
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.CREATE, `mosques/${tenantId}/transactions`);
      return '';
    }
  };

  const updateTransaction = async (id: string, data: Partial<Transaction>) => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    if (!tenantId) return;
    const existing = transactions.find((t) => t.id === id);
    const targetFolder = data.folder || existing?.folder || 'jama_masjid';
    if (!canEditFolder(targetFolder)) return;
    try {
      setSyncStatus('syncing');
      const docRef = getTenantDocRef(tenantId, 'transactions', id);
      const nowIso = new Date().toISOString();
      const cleanData = sanitizeForFirestore({
        ...data,
        updatedAt: nowIso
      });

      let mergedTx: Transaction | null = null;
      setTransactions(prev => {
        const updated = prev.map(t => {
          if (t.id === id) {
            mergedTx = { ...t, ...data, updatedAt: nowIso };
            return mergedTx;
          }
          return t;
        });
        try {
          localStorage.setItem(`mosque_tx_${tenantId}`, JSON.stringify(updated));
        } catch {}
        return updated;
      });
      if (mergedTx) {
        realtimeClient.publishEntityDelta({
          entity: 'transactions',
          action: 'upsert',
          id,
          tenantId,
          data: mergedTx,
        });
      }

      await updateDoc(docRef, cleanData);
      if (activeOrg?.orgId && mergedTx) {
        const orgFolderId = toOrgFolderId(targetFolder);
        void setDoc(
          doc(db, 'organizations', activeOrg.orgId, 'folders', orgFolderId, 'transactions', id),
          sanitizeForFirestore(mergedTx),
          { merge: true }
        ).catch((mirrorErr) => console.warn('Org folder mirror update notice:', mirrorErr));
      }
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.UPDATE, `mosques/${tenantId}/transactions/${id}`);
    }
  };

  const resolveCanonicalFolder = (data: Partial<Transaction>): 'jama_masjid' | 'muawineen' | 'madrasa_nizamia' => {
    if (data.folder === 'jama_masjid' || data.folder === 'muawineen' || data.folder === 'madrasa_nizamia') {
      return data.folder;
    }
    const isLegacyMadrasa = typeof data.category === 'string' && data.category.startsWith('cat_madrasa_');
    if (isLegacyMadrasa) return 'madrasa_nizamia';
    if (!!data.muawinId || data.category === 'cat_muawin_pledge') return 'muawineen';
    return 'jama_masjid';
  };

  const getDeletedByRoleLabel = (folder: 'jama_masjid' | 'muawineen' | 'madrasa_nizamia'): string => {
    if (isSadar) return 'Sadar';
    if (folder === 'madrasa_nizamia' && isMadrasaKhazanchi) return 'Madrasa Khazanchi';
    if (folder === 'muawineen' && isMuawinKhazanchi) return 'Muawineen Khazanchi';
    if (folder === 'jama_masjid' && isMasjidKhazanchi) return 'Jama Masjid Khazanchi';
    return currentUser?.email || 'Treasurer';
  };

  const buildDeletedPayload = (
    txId: string,
    txData: Partial<Transaction>,
    reason: 'single' | 'bulk_reset'
  ): DeletedTransaction => {
    const resolvedFolder = resolveCanonicalFolder(txData);
    const nowIso = new Date().toISOString();
    const payload: Record<string, any> = {
      id: txId,
      originalFolder: resolvedFolder,
      folder: resolvedFolder,
      type: txData.type === 'expense' ? 'expense' : 'income',
      amount: Number(txData.amount || 0),
      date: String(txData.date || nowIso.slice(0, 10)).slice(0, 30),
      donorOrPayeeName: String(txData.donorOrPayeeName || 'Entry').slice(0, 150),
      deletedAt: nowIso,
      deletedBy: getDeletedByRoleLabel(resolvedFolder).slice(0, 100),
      deleteReason: reason,
    };
    if (txData.donationKind === 'cash' || txData.donationKind === 'goods') {
      payload.donationKind = txData.donationKind;
    }
    if (txData.itemName) payload.itemName = String(txData.itemName).slice(0, 200);
    if (txData.fundBucket) payload.fundBucket = String(txData.fundBucket).slice(0, 30);
    if (txData.category) payload.category = String(txData.category).slice(0, 80);
    if (txData.monthCovered) payload.monthCovered = String(txData.monthCovered).slice(0, 20);
    if (txData.paymentMode) payload.paymentMode = String(txData.paymentMode).slice(0, 25);
    if (txData.phone) payload.phone = String(txData.phone).slice(0, 30);
    if (txData.address) payload.address = String(txData.address).slice(0, 250);
    if (txData.muawinId) payload.muawinId = String(txData.muawinId).slice(0, 128);
    if (txData.receiptOrVoucherNo) payload.receiptOrVoucherNo = String(txData.receiptOrVoucherNo).slice(0, 50);
    if (txData.notes) payload.notes = String(txData.notes).slice(0, 500);
    if (txData.recordedBy) payload.recordedBy = String(txData.recordedBy).slice(0, 100);
    if (txData.recordedByUid) payload.recordedByUid = String(txData.recordedByUid).slice(0, 128);
    if (txData.createdAt) payload.createdAt = String(txData.createdAt).slice(0, 50);
    if (txData.updatedAt) payload.updatedAt = String(txData.updatedAt).slice(0, 50);
    return payload as DeletedTransaction;
  };

  const buildRestoredTransactionPayload = (deletedTx: DeletedTransaction): Transaction => {
    const {
      originalFolder,
      deletedAt: _deletedAt,
      deletedBy: _deletedBy,
      deleteReason: _deleteReason,
      ...rest
    } = deletedTx;
    return sanitizeForFirestore({
      ...rest,
      folder: originalFolder || deletedTx.folder || 'jama_masjid',
      updatedAt: new Date().toISOString(),
    }) as Transaction;
  };

  const deleteTransaction = async (id: string) => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    if (!tenantId) return;
    try {
      setSyncStatus('syncing');
      const docRef = getTenantDocRef(tenantId, 'transactions', id);
      let existingTx: Partial<Transaction> | undefined = transactions.find((t) => t.id === id);
      if (!existingTx) {
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          existingTx = snap.data() as Partial<Transaction>;
        }
      }
      if (existingTx && !canEditFolder(resolveCanonicalFolder(existingTx))) {
        setSyncStatus('synced');
        return;
      }

      const batch = writeBatch(db);
      let archivedEntry: DeletedTransaction | null = null;
      if (existingTx) {
        archivedEntry = buildDeletedPayload(id, existingTx, 'single');
        batch.set(getTenantDocRef(tenantId, 'deleted_transactions', id), archivedEntry);
      }
      batch.delete(docRef);
      await batch.commit();
      if (activeOrg?.orgId && existingTx) {
        const orgFolderId = toOrgFolderId(resolveCanonicalFolder(existingTx));
        void deleteDoc(
          doc(db, 'organizations', activeOrg.orgId, 'folders', orgFolderId, 'transactions', id)
        ).catch((mirrorErr) => console.warn('Org folder mirror delete notice:', mirrorErr));
      }

      setTransactions(prev => {
        const updated = prev.filter(t => t.id !== id);
        try {
          localStorage.setItem(`mosque_tx_${tenantId}`, JSON.stringify(updated));
        } catch {}
        return updated;
      });
      realtimeClient.publishEntityDelta({
        entity: 'transactions',
        action: 'delete',
        id,
        tenantId,
      });
      if (archivedEntry) {
        setDeletedTransactions(prev => {
          const updated = [archivedEntry!, ...prev.filter(d => d.id !== id)];
          try {
            localStorage.setItem(`mosque_deleted_${tenantId}`, JSON.stringify(updated));
          } catch {}
          return updated;
        });
        realtimeClient.publishEntityDelta({
          entity: 'deleted_transactions',
          action: 'upsert',
          id,
          tenantId,
          data: archivedEntry,
        });
      }
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.DELETE, `tenants/${tenantId}/transactions/${id}`);
    }
  };

  const clearAllTransactions = async (): Promise<boolean> => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    if (!tenantId || (!isSadar && !canManageCredentials)) return false;
    try {
      setSyncStatus('syncing');
      const txSnapshot = await getDocs(getTenantCollectionRef(tenantId, 'transactions'));
      const archivedEntries: DeletedTransaction[] = [];
      const PAIR_BATCH_LIMIT = 200;

      for (let i = 0; i < txSnapshot.docs.length; i += PAIR_BATCH_LIMIT) {
        const chunk = txSnapshot.docs.slice(i, i + PAIR_BATCH_LIMIT);
        const batch = writeBatch(db);
        chunk.forEach((docSnap) => {
          const payload = buildDeletedPayload(docSnap.id, docSnap.data() as Partial<Transaction>, 'bulk_reset');
          archivedEntries.push(payload);
          batch.set(getTenantDocRef(tenantId, 'deleted_transactions', docSnap.id), payload);
          batch.delete(docSnap.ref);
        });
        await batch.commit();
      }

      setTransactions([]);
      if (archivedEntries.length > 0) {
        setDeletedTransactions(prev => {
          const archivedIds = new Set(archivedEntries.map(a => a.id));
          const updated = [...archivedEntries, ...prev.filter(d => !archivedIds.has(d.id))];
          try {
            localStorage.setItem(`mosque_deleted_${tenantId}`, JSON.stringify(updated));
          } catch {}
          return updated;
        });
      }
      try {
        localStorage.removeItem(`mosque_tx_${tenantId}`);
      } catch {}

      setSyncStatus('synced');
      return true;
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.DELETE, `tenants/${tenantId}/transactions`);
      return false;
    }
  };

  const doesTransactionBelongToFolder = (data: Partial<Transaction>, targetFolder: FolderType): boolean => {
    if (targetFolder === 'all') return true;
    if (data.folder) {
      return data.folder === targetFolder;
    }
    const isLegacyMadrasa = typeof data.category === 'string' && data.category.startsWith('cat_madrasa_');
    if (targetFolder === 'madrasa_nizamia') {
      return isLegacyMadrasa;
    }
    if (targetFolder === 'muawineen') {
      return !!data.muawinId || data.category === 'cat_muawin_pledge';
    }
    return !data.muawinId && data.category !== 'cat_muawin_pledge' && !isLegacyMadrasa;
  };

  const clearFolderTransactions = async (
    targetFolder: FolderType
  ): Promise<{ success: boolean; deletedCount: number }> => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    if (!tenantId || !canEditFolder(targetFolder)) return { success: false, deletedCount: 0 };
    try {
      setSyncStatus('syncing');
      const txSnapshot = await getDocs(getTenantCollectionRef(tenantId, 'transactions'));
      const docsToDelete: typeof txSnapshot.docs = [];

      txSnapshot.forEach((docSnap) => {
        const data = docSnap.data() as Partial<Transaction>;
        if (doesTransactionBelongToFolder(data, targetFolder)) {
          docsToDelete.push(docSnap);
        }
      });

      const archivedEntries: DeletedTransaction[] = [];
      const PAIR_BATCH_LIMIT = 200;
      for (let i = 0; i < docsToDelete.length; i += PAIR_BATCH_LIMIT) {
        const chunk = docsToDelete.slice(i, i + PAIR_BATCH_LIMIT);
        const batch = writeBatch(db);
        chunk.forEach((docSnap) => {
          const payload = buildDeletedPayload(docSnap.id, docSnap.data() as Partial<Transaction>, 'bulk_reset');
          archivedEntries.push(payload);
          batch.set(getTenantDocRef(tenantId, 'deleted_transactions', docSnap.id), payload);
          batch.delete(docSnap.ref);
        });
        await batch.commit();
      }

      setTransactions((prev) => {
        const remaining = prev.filter((tx) => !doesTransactionBelongToFolder(tx, targetFolder));
        try {
          localStorage.setItem(`mosque_tx_${tenantId}`, JSON.stringify(remaining));
        } catch {}
        return remaining;
      });
      if (archivedEntries.length > 0) {
        setDeletedTransactions((prev) => {
          const archivedIds = new Set(archivedEntries.map((a) => a.id));
          const updated = [...archivedEntries, ...prev.filter((d) => !archivedIds.has(d.id))];
          try {
            localStorage.setItem(`mosque_deleted_${tenantId}`, JSON.stringify(updated));
          } catch {}
          return updated;
        });
      }

      setSyncStatus('synced');
      return { success: true, deletedCount: docsToDelete.length };
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.DELETE, `tenants/${tenantId}/transactions`);
      return { success: false, deletedCount: 0 };
    }
  };

  const restoreTransaction = async (deletedId: string): Promise<boolean> => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    if (!tenantId || (!hasFinancialAccess && !moduleUnlock)) return false;
    try {
      setSyncStatus('syncing');
      let target = deletedTransactions.find((d) => d.id === deletedId);
      if (!target) {
        const snap = await getDoc(getTenantDocRef(tenantId, 'deleted_transactions', deletedId));
        if (!snap.exists()) {
          setSyncStatus('synced');
          return false;
        }
        target = { ...(snap.data() as any), id: snap.id } as DeletedTransaction;
      }
      if (!canEditFolder(target.originalFolder || resolveCanonicalFolder(target))) {
        setSyncStatus('synced');
        return false;
      }

      const restoredTx = buildRestoredTransactionPayload(target);
      const batch = writeBatch(db);
      batch.set(getTenantDocRef(tenantId, 'transactions', deletedId), restoredTx);
      batch.delete(getTenantDocRef(tenantId, 'deleted_transactions', deletedId));
      await batch.commit();

      setDeletedTransactions((prev) => {
        const updated = prev.filter((d) => d.id !== deletedId);
        try {
          localStorage.setItem(`mosque_deleted_${tenantId}`, JSON.stringify(updated));
        } catch {}
        return updated;
      });
      setTransactions((prev) => {
        const updated = [restoredTx, ...prev.filter((t) => t.id !== deletedId)];
        try {
          localStorage.setItem(`mosque_tx_${tenantId}`, JSON.stringify(updated));
        } catch {}
        return updated;
      });

      setSyncStatus('synced');
      return true;
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.WRITE, `tenants/${tenantId}/transactions/${deletedId}`);
      return false;
    }
  };

  const restoreFolderTrash = async (
    targetFolder: FolderType
  ): Promise<{ success: boolean; restoredCount: number }> => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    if (!tenantId || !canEditFolder(targetFolder)) return { success: false, restoredCount: 0 };
    try {
      setSyncStatus('syncing');
      const snapshot = await getDocs(getTenantCollectionRef(tenantId, 'deleted_transactions'));
      const itemsToRestore: DeletedTransaction[] = [];

      snapshot.forEach((docSnap) => {
        const data = { ...(docSnap.data() as any), id: docSnap.id } as DeletedTransaction;
        const folderMatch = (data.originalFolder || resolveCanonicalFolder(data)) === targetFolder;
        if (targetFolder === 'all' || folderMatch) {
          itemsToRestore.push(data);
        }
      });

      const restoredPayloads: Transaction[] = [];
      const PAIR_BATCH_LIMIT = 200;
      for (let i = 0; i < itemsToRestore.length; i += PAIR_BATCH_LIMIT) {
        const chunk = itemsToRestore.slice(i, i + PAIR_BATCH_LIMIT);
        const batch = writeBatch(db);
        chunk.forEach((item) => {
          const restoredTx = buildRestoredTransactionPayload(item);
          restoredPayloads.push(restoredTx);
          batch.set(getTenantDocRef(tenantId, 'transactions', item.id), restoredTx);
          batch.delete(getTenantDocRef(tenantId, 'deleted_transactions', item.id));
        });
        await batch.commit();
      }

      const restoredIds = new Set(itemsToRestore.map((i) => i.id));
      setDeletedTransactions((prev) => {
        const updated = prev.filter((d) => !restoredIds.has(d.id));
        try {
          localStorage.setItem(`mosque_deleted_${tenantId}`, JSON.stringify(updated));
        } catch {}
        return updated;
      });
      if (restoredPayloads.length > 0) {
        setTransactions((prev) => {
          const updated = [...restoredPayloads, ...prev.filter((t) => !restoredIds.has(t.id))];
          try {
            localStorage.setItem(`mosque_tx_${tenantId}`, JSON.stringify(updated));
          } catch {}
          return updated;
        });
      }

      setSyncStatus('synced');
      return { success: true, restoredCount: restoredPayloads.length };
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.WRITE, `tenants/${tenantId}/deleted_transactions`);
      return { success: false, restoredCount: 0 };
    }
  };

  const permanentlyDeleteTransaction = async (deletedId: string): Promise<boolean> => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    if (!tenantId || (!hasFinancialAccess && !moduleUnlock)) return false;
    try {
      setSyncStatus('syncing');
      await deleteDoc(getTenantDocRef(tenantId, 'deleted_transactions', deletedId));
      setDeletedTransactions((prev) => {
        const updated = prev.filter((d) => d.id !== deletedId);
        try {
          localStorage.setItem(`mosque_deleted_${tenantId}`, JSON.stringify(updated));
        } catch {}
        return updated;
      });
      setSyncStatus('synced');
      return true;
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.DELETE, `tenants/${tenantId}/deleted_transactions/${deletedId}`);
      return false;
    }
  };

  const emptyFolderTrash = async (
    targetFolder: FolderType
  ): Promise<{ success: boolean; deletedCount: number }> => {
    const tenantId = activeTenantSession?.tenantId || ledgerMosqueId;
    if (!tenantId || !canEditFolder(targetFolder)) return { success: false, deletedCount: 0 };
    try {
      setSyncStatus('syncing');
      const snapshot = await getDocs(getTenantCollectionRef(tenantId, 'deleted_transactions'));
      const docsToPurge: typeof snapshot.docs = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Partial<DeletedTransaction>;
        const folderMatch = (data.originalFolder || resolveCanonicalFolder(data)) === targetFolder;
        if (targetFolder === 'all' || folderMatch) {
          docsToPurge.push(docSnap);
        }
      });

      const BATCH_LIMIT = 450;
      for (let i = 0; i < docsToPurge.length; i += BATCH_LIMIT) {
        const chunk = docsToPurge.slice(i, i + BATCH_LIMIT);
        const batch = writeBatch(db);
        chunk.forEach((docSnap) => batch.delete(docSnap.ref));
        await batch.commit();
      }

      const purgedIds = new Set(docsToPurge.map((d) => d.id));
      setDeletedTransactions((prev) => {
        const updated = prev.filter((d) => !purgedIds.has(d.id));
        try {
          localStorage.setItem(`mosque_deleted_${tenantId}`, JSON.stringify(updated));
        } catch {}
        return updated;
      });

      setSyncStatus('synced');
      return { success: true, deletedCount: docsToPurge.length };
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.DELETE, `tenants/${tenantId}/deleted_transactions`);
      return { success: false, deletedCount: 0 };
    }
  };

  const loadSeedData = async () => {
    setSyncStatus('syncing');
    const success = await seedSampleData();
    if (success) {
      setSyncStatus('synced');
    }
  };

  const formatMoney = (val: number) => {
    const symbol = currencySymbols[currency] || '₹';
    const num = isNaN(val) ? 0 : val;
    const formatted = Math.abs(num).toLocaleString('en-IN');
    return num < 0 ? `-${symbol} ${formatted}` : `${symbol} ${formatted}`;
  };

  const t = (key: keyof typeof translations.ur): any => {
    const langDict = translations[language] || translations.ur;
    return langDict[key] ?? translations.en[key] ?? key;
  };

  const formatLocalizedText = (text: string | undefined | null, targetLang?: Language): string => {
    const lang = targetLang || language;
    return transliterateText(text, lang);
  };

  const getLocalizedCategory = (category: string | undefined | null, targetLang?: Language): string => {
    const lang = targetLang || language;
    return getLocalizedCategoryName(category || '', lang);
  };

  const getFolderTitle = (folder: FolderType, targetLang?: Language): string => {
    const lang = targetLang || language;
    if (folder === 'madrasa_nizamia') {
      if (lang === 'ur') return settings.madrasaTitleUrdu?.trim() || 'مدرسہ نظامیہ اسعد العلوم ڈہرپور';
      if (lang === 'hi') return settings.madrasaTitleHindi?.trim() || 'मदरसा निज़ामिया असअदुल उलूम डहरपुर';
      return settings.madrasaTitleEnglish?.trim() || 'Madrasa Nizamia Asad-ul-Uloom Daharpur';
    }
    if (folder === 'muawineen') {
      if (lang === 'ur') return settings.muawineenTitleUrdu?.trim() || 'معاونین فنڈنگ';
      if (lang === 'hi') return settings.muawineenTitleHindi?.trim() || 'मुआविनीन फंडिंग';
      return settings.muawineenTitleEnglish?.trim() || 'Muawineen Funding';
    }
    if (folder === 'jama_masjid') {
      if (lang === 'ur') return settings.jamaMasjidTitleUrdu?.trim() || settings.mosqueNameUrdu?.trim() || 'جامع مسجد';
      if (lang === 'hi') return settings.jamaMasjidTitleHindi?.trim() || settings.mosqueNameHindi?.trim() || 'जामा मस्जिद';
      return settings.jamaMasjidTitleEnglish?.trim() || settings.mosqueNameEnglish?.trim() || 'Jama Masjid';
    }
    return lang === 'ur' ? 'تمام کھاتے' : lang === 'hi' ? 'सभी खाते' : 'All Accounts';
  };

  const getFolderPaymentProfile = (folder: FolderType): FolderPaymentProfile => {
    if (folder === 'madrasa_nizamia') {
      return {
        upiId: settings.madrasaUpiId || '',
        upiPayeeName: settings.madrasaUpiPayeeName || 'Madrasa Nizamia Asad-ul-Uloom',
        qrCodeMode: (settings.madrasaQrCodeMode as 'auto_upi' | 'custom_image' | 'default') || 'default',
        customQrImageUrl: settings.madrasaCustomQrImageUrl || '',
        showQr: settings.showQrOnMadrasa !== false
      };
    }
    if (folder === 'muawineen') {
      return {
        upiId: settings.muawineenUpiId || '',
        upiPayeeName: settings.muawineenUpiPayeeName || 'Muawineen Fund',
        qrCodeMode: (settings.muawineenQrCodeMode as 'auto_upi' | 'custom_image' | 'default') || 'default',
        customQrImageUrl: settings.muawineenCustomQrImageUrl || '',
        showQr: settings.showQrOnMuawineen !== false
      };
    }
    // Default to Jama Masjid
    return {
      upiId: settings.jamaMasjidUpiId || settings.upiId || '',
      upiPayeeName: settings.jamaMasjidUpiPayeeName || settings.upiPayeeName || 'Jama Masjid Fund',
      qrCodeMode: (settings.jamaMasjidQrCodeMode as 'auto_upi' | 'custom_image' | 'default') || (settings.qrCodeMode as 'auto_upi' | 'custom_image' | 'default') || 'default',
      customQrImageUrl: settings.jamaMasjidCustomQrImageUrl || settings.customQrImageUrl || '',
      showQr: settings.showQrOnJamaMasjid !== false
    };
  };

  const sanitizeGalleryArray = (rawImages?: string[]): string[] => {
    if (!Array.isArray(rawImages)) return [];
    return rawImages
      .filter((img): img is string => typeof img === 'string' && img.trim().length > 0)
      .slice(0, 6)
      .map((img) => img.trim().slice(0, 125000));
  };

  const syncGalleryDoc = async (
    productId: string,
    ownerId: string,
    images: string[],
    nowIso: string
  ): Promise<void> => {
    const key = makeShopGalleryKey(productId, ownerId);
    const cleaned = sanitizeGalleryArray(images);
    if (cleaned.length === 0) {
      try {
        await deleteDoc(doc(db, 'shop_product_galleries', key));
      } catch {}
      setShopProductGalleries((prev) => {
        if (!(key in prev)) return prev;
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      return;
    }

    const galleryDoc: ShopProductGallery = {
      id: key,
      productId,
      ownerId: ownerId.slice(0, 80),
      images: cleaned,
      updatedAt: nowIso,
    };
    await setDoc(doc(db, 'shop_product_galleries', key), galleryDoc);
    setShopProductGalleries((prev) => ({ ...prev, [key]: cleaned }));
  };

  const sanitizeProductVariants = async (
    rawVariants?: ShopProductVariant[]
  ): Promise<{
    storedVariants: ShopProductVariant[];
    variantGalleries: Array<{ variantId: string; images?: string[] }>;
  }> => {
    if (!Array.isArray(rawVariants) || rawVariants.length === 0) {
      return { storedVariants: [], variantGalleries: [] };
    }
    const seen = new Set<string>();
    const storedVariants: ShopProductVariant[] = [];
    const variantGalleries: Array<{ variantId: string; images?: string[] }> = [];

    for (let i = 0; i < rawVariants.length && storedVariants.length < 12; i++) {
      const v = rawVariants[i];
      if (!v || typeof v !== 'object') continue;
      const colorName = String(v.colorName || '').trim().slice(0, 40);
      const designName = String(v.designName || '').trim().slice(0, 60);
      if (!colorName && !designName) continue;

      const rawId = String(v.id || `var_${Date.now()}_${i}`)
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 80);
      const id =
        rawId && !seen.has(rawId)
          ? rawId
          : `var_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 5)}`;
      seen.add(id);

      const rawHex = String(v.colorHex || '').trim();
      const colorHex = /^#[0-9a-fA-F]{6}$/.test(rawHex) ? rawHex : '#047857';
      const parsedPrice =
        v.price !== undefined &&
        v.price !== null &&
        String(v.price).trim() !== '' &&
        Number.isFinite(Number(v.price))
          ? Math.max(0, Math.round(Number(v.price)))
          : undefined;

      const hasExplicitImages = Array.isArray(v.images);
      const cleanedImages = hasExplicitImages ? sanitizeGalleryArray(v.images) : undefined;
      const rawCover =
        cleanedImages && cleanedImages.length > 0
          ? cleanedImages[0]
          : hasExplicitImages
            ? ''
            : v.imageUrl
              ? String(v.imageUrl).trim()
              : '';
      const compactCover = rawCover
        ? (await makeCompactCoverFromDataUrl(rawCover, 340, 44000)).slice(0, 50000)
        : '';
      const photoCount = cleanedImages
        ? cleanedImages.length
        : v.photoCount !== undefined
          ? Math.min(6, Math.max(0, Math.round(Number(v.photoCount))))
          : compactCover
            ? 1
            : 0;

      const item: ShopProductVariant = {
        id,
        colorName,
        colorHex,
        inStock: v.inStock !== false,
      };
      if (designName) item.designName = designName;
      if (parsedPrice !== undefined) item.price = parsedPrice;
      if (compactCover) item.imageUrl = compactCover;
      if (photoCount > 0) item.photoCount = photoCount;

      storedVariants.push(item);
      if (hasExplicitImages) {
        variantGalleries.push({ variantId: id, images: cleanedImages });
      }
    }
    return { storedVariants, variantGalleries };
  };

  const addShopProduct = async (data: Omit<ShopProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
    if (!isAdminRole) {
      throw new Error('Shopping Store management is restricted to Admin only.');
    }
    try {
      setSyncStatus('syncing');
      const productId = `prod_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const nowIso = new Date().toISOString();
      const { storedVariants, variantGalleries } = await sanitizeProductVariants(data.variants);
      const hasMainImages = Array.isArray(data.images);
      const cleanedMainImages = hasMainImages ? sanitizeGalleryArray(data.images) : undefined;
      const rawMainCover =
        cleanedMainImages && cleanedMainImages.length > 0
          ? cleanedMainImages[0]
          : hasMainImages
            ? ''
            : data.imageUrl
              ? String(data.imageUrl).trim()
              : '';
      const compactMainCover = rawMainCover
        ? (await makeCompactCoverFromDataUrl(rawMainCover, 420, 65000)).slice(0, 120000)
        : '';
      const mainPhotoCount = cleanedMainImages
        ? cleanedMainImages.length
        : compactMainCover
          ? 1
          : 0;
      const effectiveInStock =
        storedVariants.length > 0
          ? storedVariants.some((v) => v.inStock)
          : data.inStock !== false;

      const newProduct: ShopProduct = sanitizeForFirestore({
        id: productId,
        name: String(data.name || '').trim().slice(0, 150),
        category: String(data.category || 'General').trim().slice(0, 80) || 'General',
        description: data.description ? String(data.description).trim().slice(0, 600) : '',
        price: Math.max(0, Number(data.price || 0)),
        originalPrice: data.originalPrice !== undefined && Number(data.originalPrice) > 0
          ? Math.max(0, Number(data.originalPrice))
          : undefined,
        imageUrl: compactMainCover,
        photoCount: mainPhotoCount,
        inStock: effectiveInStock,
        variants: storedVariants.length > 0 ? storedVariants : undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      }) as ShopProduct;

      if (JSON.stringify(newProduct).length > 950_000) {
        throw new Error('Product data exceeds cloud size limit. Please use fewer variants or smaller photos.');
      }

      await setDoc(doc(db, 'shop_products', productId), newProduct);

      // Persist multi-angle photo galleries in dedicated gallery documents
      const galleryWrites: Promise<void>[] = [];
      if (cleanedMainImages && cleanedMainImages.length > 0) {
        galleryWrites.push(syncGalleryDoc(productId, 'main', cleanedMainImages, nowIso));
      }
      for (const vg of variantGalleries) {
        if (vg.images && vg.images.length > 0) {
          galleryWrites.push(syncGalleryDoc(productId, vg.variantId, vg.images, nowIso));
        }
      }
      if (galleryWrites.length > 0) {
        await Promise.all(galleryWrites);
      }

      setShopProducts((prev) => {
        const updated = [newProduct, ...prev.filter((p) => p.id !== productId)];
        try {
          localStorage.setItem('mosque_shop_products_cache', JSON.stringify(updated));
        } catch {}
        return updated;
      });
      if (JSON.stringify(newProduct).length < 180_000) {
        realtimeClient.publishEntityDelta({
          entity: 'shop_products',
          action: 'upsert',
          id: productId,
          data: newProduct,
        });
      }
      setSyncStatus('synced');
      return productId;
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.CREATE, 'shop_products');
      throw err;
    }
  };

  const updateShopProduct = async (id: string, data: Partial<ShopProduct>): Promise<void> => {
    if (!isAdminRole) {
      throw new Error('Shopping Store management is restricted to Admin only.');
    }
    try {
      setSyncStatus('syncing');
      const existing = shopProducts.find((p) => p.id === id);
      const nowIso = new Date().toISOString();
      const rawVariants = data.variants !== undefined ? data.variants : existing?.variants;
      const { storedVariants, variantGalleries } = await sanitizeProductVariants(rawVariants);

      const hasMainImages = Array.isArray(data.images);
      const cleanedMainImages = hasMainImages ? sanitizeGalleryArray(data.images) : undefined;
      const rawMainCover =
        cleanedMainImages && cleanedMainImages.length > 0
          ? cleanedMainImages[0]
          : hasMainImages
            ? ''
            : data.imageUrl !== undefined
              ? String(data.imageUrl).trim()
              : existing?.imageUrl || '';
      const compactMainCover = rawMainCover
        ? (await makeCompactCoverFromDataUrl(rawMainCover, 420, 65000)).slice(0, 120000)
        : '';
      const mainPhotoCount = cleanedMainImages
        ? cleanedMainImages.length
        : existing?.photoCount !== undefined
          ? existing.photoCount
          : compactMainCover
            ? 1
            : 0;

      const effectiveInStock =
        storedVariants.length > 0
          ? storedVariants.some((v) => v.inStock)
          : data.inStock !== undefined
            ? Boolean(data.inStock)
            : existing?.inStock !== false;

      const merged: ShopProduct = sanitizeForFirestore({
        id,
        name: String(data.name !== undefined ? data.name : existing?.name || 'Item').trim().slice(0, 150) || 'Item',
        category: String(data.category !== undefined ? data.category : existing?.category || 'General').trim().slice(0, 80) || 'General',
        description: String(data.description !== undefined ? data.description : existing?.description || '').trim().slice(0, 600),
        price: Math.max(0, Number(data.price !== undefined ? data.price : existing?.price || 0)),
        originalPrice:
          data.originalPrice !== undefined
            ? (Number(data.originalPrice) > 0 ? Number(data.originalPrice) : 0)
            : (existing?.originalPrice !== undefined ? Number(existing.originalPrice) : undefined),
        imageUrl: compactMainCover,
        photoCount: mainPhotoCount,
        inStock: effectiveInStock,
        variants: storedVariants.length > 0 ? storedVariants : undefined,
        createdAt: existing?.createdAt || nowIso,
        updatedAt: nowIso,
      }) as ShopProduct;

      if (JSON.stringify(merged).length > 950_000) {
        throw new Error('Product data exceeds cloud size limit. Please use fewer variants or smaller photos.');
      }

      await setDoc(doc(db, 'shop_products', id), merged);

      // Persist updated main & variant galleries and clean up removed variant galleries
      const galleryOps: Promise<void>[] = [];
      if (hasMainImages) {
        galleryOps.push(syncGalleryDoc(id, 'main', cleanedMainImages || [], nowIso));
      }
      if (data.variants !== undefined) {
        const nextVariantIds = new Set(storedVariants.map((v) => v.id));
        for (const oldV of existing?.variants || []) {
          if (!nextVariantIds.has(oldV.id)) {
            galleryOps.push(syncGalleryDoc(id, oldV.id, [], nowIso));
          }
        }
        for (const vg of variantGalleries) {
          galleryOps.push(syncGalleryDoc(id, vg.variantId, vg.images || [], nowIso));
        }
      }
      if (galleryOps.length > 0) {
        await Promise.all(galleryOps);
      }

      setShopProducts((prev) => {
        const updated = prev.map((p) => (p.id === id ? merged : p));
        try {
          localStorage.setItem('mosque_shop_products_cache', JSON.stringify(updated));
        } catch {}
        return updated;
      });
      if (JSON.stringify(merged).length < 180_000) {
        realtimeClient.publishEntityDelta({
          entity: 'shop_products',
          action: 'upsert',
          id,
          data: merged,
        });
      }
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.UPDATE, `shop_products/${id}`);
      throw err;
    }
  };

  const deleteShopProduct = async (id: string): Promise<void> => {
    if (!isAdminRole) {
      throw new Error('Shopping Store management is restricted to Admin only.');
    }
    try {
      setSyncStatus('syncing');
      const existing = shopProducts.find((p) => p.id === id);
      realtimeClient.publishEntityDelta({
        entity: 'shop_products',
        action: 'delete',
        id,
      });
      await deleteDoc(doc(db, 'shop_products', id));

      // Clean up main and variant gallery documents for this product
      const ownerIds = ['main', ...(existing?.variants || []).map((v) => v.id)];
      await Promise.all(
        ownerIds.map((ownerId) => syncGalleryDoc(id, ownerId, [], new Date().toISOString()))
      );

      setShopProducts((prev) => {
        const updated = prev.filter((p) => p.id !== id);
        try {
          localStorage.setItem('mosque_shop_products_cache', JSON.stringify(updated));
        } catch {}
        return updated;
      });
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.DELETE, `shop_products/${id}`);
    }
  };

  const adjustShopProductPrice = async (
    id: string,
    newPrice: number,
    keepPreviousAsOriginal: boolean = true
  ): Promise<void> => {
    const existing = shopProducts.find((p) => p.id === id);
    if (!existing) return;
    const sanitizedNewPrice = Math.max(0, Math.round(Number(newPrice || 0)));
    const nextOriginal =
      keepPreviousAsOriginal && sanitizedNewPrice < existing.price
        ? Math.max(existing.originalPrice || 0, existing.price)
        : existing.originalPrice;

    await updateShopProduct(id, {
      price: sanitizedNewPrice,
      originalPrice: nextOriginal,
    });
  };

  const placeShopOrder = async (
    orderData: Omit<ShopOrder, 'id' | 'status' | 'createdAt' | 'updatedAt'>
  ): Promise<ShopOrder> => {
    try {
      setSyncStatus('syncing');
      const orderId = `order_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const nowIso = new Date().toISOString();
      const compactItems = (orderData.items || []).slice(0, 50).map((item) => {
        const base: Record<string, unknown> = {
          productId: String(item.productId || ''),
          name: String(item.name || 'Item').slice(0, 150),
          price: Math.max(0, Number(item.price || 0)),
          quantity: Math.max(1, Math.round(Number(item.quantity || 1))),
        };
        if (item.variantId) base.variantId = String(item.variantId).slice(0, 80);
        if (item.variantLabel) base.variantLabel = String(item.variantLabel).slice(0, 110);
        if (item.colorName) base.colorName = String(item.colorName).slice(0, 40);
        if (item.colorHex && /^#[0-9a-fA-F]{6}$/.test(item.colorHex)) base.colorHex = item.colorHex;
        if (item.designName) base.designName = String(item.designName).slice(0, 60);
        return base;
      });

      const cleanProofUrl =
        typeof orderData.paymentProofUrl === 'string' &&
        orderData.paymentProofUrl.length <= 128000
          ? orderData.paymentProofUrl
          : '';

      const newOrder: ShopOrder = sanitizeForFirestore({
        id: orderId,
        customerName: String(orderData.customerName || '').trim().slice(0, 150),
        phone: String(orderData.phone || '').trim().slice(0, 30),
        pincode: String(orderData.pincode || '').trim().slice(0, 10),
        areaOrPostOffice: String(orderData.areaOrPostOffice || '').trim().slice(0, 150),
        cityOrDistrict: String(orderData.cityOrDistrict || '').trim().slice(0, 150),
        state: String(orderData.state || '').trim().slice(0, 100),
        streetAddress: String(orderData.streetAddress || '').trim().slice(0, 400),
        items: compactItems,
        totalAmount: Math.max(0, Number(orderData.totalAmount || 0)),
        paymentMethod: 'upi_qr',
        upiRef: orderData.upiRef ? String(orderData.upiRef).trim().slice(0, 100) : '',
        ...(cleanProofUrl ? { paymentProofUrl: cleanProofUrl } : {}),
        status: 'pending',
        targetEmail: String(orderData.targetEmail || settings.shopOrderEmail || 'jamamasjiddaharpur@gmail.com').trim().slice(0, 150),
        emailSent: Boolean(orderData.emailSent),
        createdAt: nowIso,
        updatedAt: nowIso,
      }) as ShopOrder;

      await setDoc(doc(db, 'shop_orders', orderId), newOrder);
      setShopOrders((prev) => {
        const updated = [newOrder, ...prev.filter((o) => o.id !== orderId)];
        try {
          localStorage.setItem('mosque_shop_orders_cache', JSON.stringify(updated));
        } catch {}
        return updated;
      });
      realtimeClient.publishEntityDelta({
        entity: 'shop_orders',
        action: 'upsert',
        id: orderId,
        data: newOrder,
      });
      setSyncStatus('synced');
      return newOrder;
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.CREATE, 'shop_orders');
      throw err;
    }
  };

  const updateShopOrderDetails = async (
    id: string,
    patch: Partial<ShopOrder>
  ): Promise<void> => {
    const isCustomerSelfCancel = patch.status === 'cancelled' && patch.cancelledBy === 'customer';
    if (!isAdminRole && !isCustomerSelfCancel) {
      throw new Error('Shopping Store order management is restricted to Admin only.');
    }
    try {
      setSyncStatus('syncing');
      const nowIso = new Date().toISOString();
      const safePatch: Record<string, unknown> = { updatedAt: nowIso };

      if (
        patch.status &&
        ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(patch.status)
      ) {
        safePatch.status = patch.status;
      }
      if (patch.trackingCourier !== undefined) {
        safePatch.trackingCourier = String(patch.trackingCourier).trim().slice(0, 80);
      }
      if (patch.trackingNumber !== undefined) {
        safePatch.trackingNumber = String(patch.trackingNumber).trim().slice(0, 80);
      }
      if (patch.trackingNote !== undefined) {
        safePatch.trackingNote = String(patch.trackingNote).trim().slice(0, 300);
      }
      if (patch.cancelledBy === 'customer' || patch.cancelledBy === 'sadar') {
        safePatch.cancelledBy = patch.cancelledBy;
      }
      if (patch.cancelReason !== undefined) {
        safePatch.cancelReason = String(patch.cancelReason).trim().slice(0, 300);
      }
      if (patch.cancelledAt !== undefined) {
        safePatch.cancelledAt = String(patch.cancelledAt).trim().slice(0, 50);
      }
      if (patch.refundStatus === 'pending' || patch.refundStatus === 'completed') {
        safePatch.refundStatus = patch.refundStatus;
      }
      if (patch.refundUtr !== undefined) {
        safePatch.refundUtr = String(patch.refundUtr).trim().slice(0, 100);
      }
      if (patch.refundAmount !== undefined && !Number.isNaN(Number(patch.refundAmount))) {
        safePatch.refundAmount = Math.max(0, Math.round(Number(patch.refundAmount)));
      }
      if (patch.refundedAt !== undefined) {
        safePatch.refundedAt = String(patch.refundedAt).trim().slice(0, 50);
      }
      if (patch.refundNote !== undefined) {
        safePatch.refundNote = String(patch.refundNote).trim().slice(0, 300);
      }

      let updatedOrder: ShopOrder | null = null;
      setShopOrders((prev) => {
        const updated = prev.map((o) => {
          if (o.id === id) {
            updatedOrder = { ...o, ...(safePatch as Partial<ShopOrder>) };
            return updatedOrder;
          }
          return o;
        });
        try {
          localStorage.setItem('mosque_shop_orders_cache', JSON.stringify(updated));
        } catch {}
        return updated;
      });
      if (updatedOrder) {
        realtimeClient.publishEntityDelta({
          entity: 'shop_orders',
          action: 'upsert',
          id,
          data: updatedOrder,
        });
      }
      await updateDoc(doc(db, 'shop_orders', id), safePatch);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.UPDATE, `shop_orders/${id}`);
      throw err;
    }
  };

  const updateShopOrderStatus = async (id: string, status: ShopOrderStatus): Promise<void> => {
    const patch: Partial<ShopOrder> = { status };
    if (status === 'cancelled') {
      const existing = shopOrders.find((o) => o.id === id);
      patch.cancelledBy = existing?.cancelledBy || 'sadar';
      patch.cancelledAt = existing?.cancelledAt || new Date().toISOString();
      patch.refundStatus = existing?.refundStatus || 'pending';
    }
    await updateShopOrderDetails(id, patch);
  };

  const getShopPaymentProfile = (): FolderPaymentProfile => {
    return {
      upiId:
        publicAppConfig.shopUpiId ||
        settings.shopUpiId ||
        settings.jamaMasjidUpiId ||
        settings.upiId ||
        '',
      upiPayeeName:
        publicAppConfig.shopUpiPayeeName ||
        settings.shopUpiPayeeName ||
        settings.jamaMasjidUpiPayeeName ||
        settings.upiPayeeName ||
        'Jama Masjid Store',
      qrCodeMode:
        (publicAppConfig.shopQrCodeMode as 'auto_upi' | 'custom_image' | 'default') ||
        (settings.shopQrCodeMode as 'auto_upi' | 'custom_image' | 'default') ||
        (settings.jamaMasjidQrCodeMode as 'auto_upi' | 'custom_image' | 'default') ||
        'default',
      customQrImageUrl:
        publicAppConfig.shopCustomQrImageUrl ||
        settings.shopCustomQrImageUrl ||
        settings.jamaMasjidCustomQrImageUrl ||
        settings.customQrImageUrl ||
        '',
      showQr: true,
    };
  };

  const meetingRole: MeetingHostRole =
    isSadar || isAdminRole
      ? 'sadar'
      : isMasjidKhazanchi
        ? 'masjid_khazanchi'
        : isMuawinKhazanchi
          ? 'muawin_khazanchi'
          : isMadrasaKhazanchi
            ? 'madrasa_khazanchi'
            : 'member';

  const canHostMeeting = meetingRole !== 'member';

  const activeMeeting = useMemo(() => {
    return videoMeetings.find((m) => m.status === 'live') || null;
  }, [videoMeetings]);

  const startVideoMeeting = async (
    title: string,
    agenda: string,
    hostName: string,
    hostPeerId: string
  ): Promise<VideoMeeting> => {
    if (!canHostMeeting) {
      throw new Error('Read-only viewers cannot start or host video meetings.');
    }
    try {
      setSyncStatus('syncing');
      const nowIso = new Date().toISOString();
      const meetingId = `mtg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const newMeeting: VideoMeeting = sanitizeForFirestore({
        id: meetingId,
        title: String(title || '').trim().slice(0, 160) || 'Masjid Committee Meeting',
        agenda: agenda ? String(agenda).trim().slice(0, 500) : '',
        hostPeerId: String(hostPeerId || `host_${Date.now()}`).slice(0, 128),
        hostName: String(hostName || 'Sadar / Khazanchi').trim().slice(0, 100) || 'Host',
        hostRole: meetingRole,
        status: 'live',
        muteAllActive: false,
        participantCount: 1,
        startedAt: nowIso,
        updatedAt: nowIso,
      }) as VideoMeeting;

      // Mark locally so host device doesn't ring itself, and alert all other installed devices immediately
      markMeetingNotified(meetingId);
      notifyServerMeetingStarted(newMeeting);
      realtimeClient.send({ type: 'meeting:started', meeting: newMeeting });
      realtimeClient.publishEntityDelta({
        entity: 'video_meetings',
        action: 'upsert',
        id: meetingId,
        data: newMeeting,
      });

      // Update local state optimistically so host enters the call immediately without Firestore lag
      setVideoMeetings((prev) => {
        const cleaned = prev.map((m) =>
          m.status === 'live' ? { ...m, status: 'ended' as const, endedAt: nowIso, updatedAt: nowIso } : m
        );
        const updated = [newMeeting, ...cleaned.filter((m) => m.id !== meetingId)];
        try {
          localStorage.setItem('mosque_video_meetings_cache', JSON.stringify(updated));
        } catch {}
        return updated;
      });

      const liveOnes = videoMeetings.filter((m) => m.status === 'live');
      const persistOps: Promise<unknown>[] = [setDoc(doc(db, 'video_meetings', meetingId), newMeeting)];
      if (liveOnes.length > 0) {
        const batch = writeBatch(db);
        liveOnes.forEach((old) => {
          batch.update(doc(db, 'video_meetings', old.id), {
            status: 'ended',
            endedAt: nowIso,
            updatedAt: nowIso,
          });
        });
        persistOps.push(batch.commit());
      }
      await Promise.all(persistOps);
      setSyncStatus('synced');
      return newMeeting;
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.CREATE, 'video_meetings');
      throw err;
    }
  };

  const endVideoMeeting = async (meetingId: string): Promise<void> => {
    if (!meetingId) return;
    notifyServerStopRing(meetingId);
    const nowIso = new Date().toISOString();
    realtimeClient.publishEntityDelta({
      entity: 'video_meetings',
      action: 'upsert',
      id: meetingId,
      data: { id: meetingId, status: 'ended', endedAt: nowIso, updatedAt: nowIso },
    });
    try {
      setSyncStatus('syncing');
      await updateDoc(doc(db, 'video_meetings', meetingId), {
        status: 'ended',
        endedAt: nowIso,
        updatedAt: nowIso,
      });
      setVideoMeetings((prev) => {
        const updated = prev.map((m) =>
          m.id === meetingId ? { ...m, status: 'ended' as const, endedAt: nowIso, updatedAt: nowIso } : m
        );
        try {
          localStorage.setItem('mosque_video_meetings_cache', JSON.stringify(updated));
        } catch {}
        return updated;
      });
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.UPDATE, `video_meetings/${meetingId}`);
    }
  };

  const updateVideoMeetingMeta = async (meetingId: string, patch: Partial<VideoMeeting>): Promise<void> => {
    if (!meetingId) return;
    try {
      const nowIso = new Date().toISOString();
      const safePatch = sanitizeForFirestore({
        ...patch,
        updatedAt: nowIso,
      });
      realtimeClient.publishEntityDelta({
        entity: 'video_meetings',
        action: 'upsert',
        id: meetingId,
        data: { id: meetingId, ...safePatch },
      });
      await updateDoc(doc(db, 'video_meetings', meetingId), safePatch);
    } catch (err) {
      console.warn('Failed to update meeting metadata:', err);
    }
  };

  return (
    <MosqueContext.Provider
      value={{
        language,
        setLanguage,
        languageConfirmed,
        confirmStartupLanguage,
        currency,
        setCurrency,
        settings,
        updateSettings,
        firebaseAuthReady,
        mosqueProfile,
        activeOrg,
        currentMember,
        orgMembers,
        memberLoaded,
        needsPinSetup,
        isDeveloper,
        unlockedFolders,
        isFolderUnlocked,
        setupFirstTimePin,
        changeOwnPin,
        unlockFolderWithPin,
        unlockFolderWithFingerprint,
        lockFolder,
        lockAllFolders,
        updateMemberProfileEmail,
        updateOrgMemberRoleAndFolders,
        resetOrgMemberPin,
        migrationStatus,
        rolePins,
        activeFolders,
        activeFoldersList,
        isTreasurer,
        canManagePinsAndEmail,
        signInMosqueEmailPassword,
        createMosqueAccount,
        signInMosqueWithGoogle,
        sendMobileOtp,
        verifyMobileOtp,
        unlockPortalWithPin,
        unlockPortalWithFingerprint,
        lockPinPortal,
        updateRolePins,
        updatePrimaryMosqueEmail,
        updateActiveFolders,
        rerunJamaMasjidMigrationAndCleanup,
        tenants,
        activeTenant,
        activeTenantSession,
        hasFinancialAccess,
        isMemberReadOnly,
        activeRoleLabel,
        canViewFolder,
        getDefaultAuthorizedTab,
        loginToTenant,
        loginAdminWithEmailPassword,
        loginMemberWithPin,
        updateMemberReadOnlyPin,
        resetMemberReadOnlyPin,
        refreshMemberPinMeta,
        memberPinMeta,
        canManageMemberPin,
        pinRevokedNotice,
        dismissPinRevokedNotice,
        loginWithGoogleForTenant,
        registerNewTenant,
        logoutTenantSession,
        muawineen,
        transactions,
        deletedTransactions,
        loading,
        isOnline,
        hasPendingWrites,
        isFromCache,
        syncStatus,
        lastSyncTime,
        currentUser,
        // Dedicated Multi-Khazanchi, Admin & Sadar 3-Tier RBAC
        isSharedCommunityAccount,
        rbacTier,
        moduleUnlock,
        rbacVault,
        ledgerMosqueId,
        canManageCredentials,
        unlockModuleWithCredentials,
        lockModuleSession,
        saveRbacVaultCredentials,
        resetAdminCredentialsAsOwner,
        isMasjidKhazanchi,
        isMuawinKhazanchi,
        isMadrasaKhazanchi,
        isSadar,
        isAdminRole,
        canManageAnnouncements,
        canEditFolder,
        loginFolderKhazanchi,
        logoutFolderKhazanchi,
        loginSadar,
        logoutSadar,
        loginWithRoleCredentials,
        getCredentials,
        requestSadarOtp,
        verifySadarOtpAndSaveCredentials,

        announcements,
        addAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,

        fetchTenantMembers,
        updateTenantMemberAccount,
        fetchTenantAuditLogs,
        writeAuditLog,

        isAdmin: isAdminSession,
        isKhazanchi: isAdminSession,
        loginKhazanchi,
        logoutKhazanchi,
        toggleAdminMode,
        loginWithGoogle,
        logout,
        activeMonth,
        setActiveMonth,
        addMuawin,
        updateMuawin,
        deleteMuawin,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        clearAllTransactions,
        clearFolderTransactions,
        restoreTransaction,
        restoreFolderTrash,
        permanentlyDeleteTransaction,
        emptyFolderTrash,
        loadSeedData,
        formatMoney,
        formatLocalizedText,
        getLocalizedCategory,
        getFolderTitle,
        getFolderPaymentProfile,
        shopProducts,
        shopProductGalleries,
        ensureShopProductsSubscribed,
        ensureShopGalleriesSubscribed,
        ensureLedgerSubscribed,
        shopOrders,
        addShopProduct,
        updateShopProduct,
        deleteShopProduct,
        adjustShopProductPrice,
        placeShopOrder,
        updateShopOrderStatus,
        updateShopOrderDetails,
        getShopPaymentProfile,
        videoMeetings,
        activeMeeting,
        meetingRole,
        canHostMeeting,
        startVideoMeeting,
        endVideoMeeting,
        updateVideoMeetingMeta,
        t,
        direction: language === 'ur' ? 'rtl' : 'ltr'
      }}
    >
      {children}
    </MosqueContext.Provider>
  );
};

export const useMosque = () => {
  const context = useContext(MosqueContext);
  if (!context) {
    throw new Error('useMosque must be used within a MosqueProvider');
  }
  return context;
};
