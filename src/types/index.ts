export type Language = 'ur' | 'hi' | 'en';

export type Currency = 'INR' | 'PKR' | 'USD' | 'SAR' | 'AED' | 'BDT';

export type TransactionType = 'income' | 'expense';

export type FundBucket = 'general' | 'construction' | 'utilities' | 'zakat_sadaqah' | 'welfare' | 'ramadan_eid';

export type FolderType = 'jama_masjid' | 'muawineen' | 'madrasa_nizamia' | 'all';

export type PaymentMode = 'cash' | 'upi_online' | 'bank_transfer' | 'cheque';

export type MuawinStatus = 'active' | 'inactive';

export type PledgeInterval = 'monthly' | 'quarterly' | 'annual';

export interface Muawin {
  id: string;
  serialNo?: string;
  receiptBookNo?: string;
  name: string;
  fatherOrHusbandName?: string;
  phone: string;
  address: string;
  monthlyPledge: number;
  pledgeInterval?: PledgeInterval;
  status: MuawinStatus;
  joinDate: string;
  notes?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  folder?: FolderType;
  type: TransactionType;
  donationKind?: 'cash' | 'goods';
  itemName?: string;
  fundBucket: FundBucket;
  category: string;
  amount: number;
  date: string;
  monthCovered?: string;
  paymentMode: PaymentMode;
  donorOrPayeeName: string;
  phone?: string;
  address?: string;
  muawinId?: string;
  receiptOrVoucherNo: string;
  notes?: string;
  recordedBy: string;
  recordedByUid?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeletedTransaction extends Transaction {
  originalFolder: 'jama_masjid' | 'muawineen' | 'madrasa_nizamia';
  deletedAt: string;
  deletedBy: string;
  deleteReason: 'single' | 'bulk_reset';
}

export type TenantRole =
  | 'sadar'
  | 'admin'
  | 'treasurer'
  | 'masjid_khazanchi'
  | 'muawin_khazanchi'
  | 'madrasa_khazanchi'
  | 'member_readonly';

export type AccountStatus = 'active' | 'suspended';

export interface RolePinConfig {
  pinLength: 4 | 6;
  publicPin: string;
  treasurerPin: string;
  adminPin: string;
  sadarPin: string;
  /** Optional per-folder treasurer PINs (empty string = disabled) */
  masjidTreasurerPin?: string;
  madrasaTreasurerPin?: string;
  muawinTreasurerPin?: string;
  updatedAt?: string;
  updatedByRole?: string;
}

export type OrgRole = 'developer' | 'sadar' | 'khajanchi' | 'member';

export type OrgFolderId = 'masjid' | 'muawineen' | 'madrassa_nizamia';

export interface OrgMemberProfile {
  uid: string;
  orgId: string;
  email: string;
  mobile: string;
  displayName?: string;
  role: OrgRole;
  assignedFolders: OrgFolderId[];
  pinHash: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationProfile {
  orgId: string;
  orgCode: string;
  nameEnglish: string;
  nameUrdu: string;
  nameHindi: string;
  city?: string;
  legacyMosqueId: string;
  ownerUid: string;
  createdAt: string;
  updatedAt: string;
}

export function toOrgFolderId(folder: FolderType | OrgFolderId): OrgFolderId {
  if (folder === 'muawineen') return 'muawineen';
  if (folder === 'madrasa_nizamia' || folder === 'madrassa_nizamia') return 'madrassa_nizamia';
  return 'masjid';
}

export function toAppFolderType(
  orgFolder: OrgFolderId | FolderType
): 'jama_masjid' | 'muawineen' | 'madrasa_nizamia' {
  if (orgFolder === 'muawineen') return 'muawineen';
  if (orgFolder === 'madrassa_nizamia' || orgFolder === 'madrasa_nizamia') return 'madrasa_nizamia';
  return 'jama_masjid';
}

export interface ActiveFolderConfig {
  /** Jama Masjid is always active and anchored first */
  jama_masjid: boolean;
  muawineen: boolean;
  madrasa_nizamia: boolean;
}

export interface MosqueProfile {
  mosqueId: string;
  nameUrdu: string;
  nameHindi: string;
  nameEnglish: string;
  city: string;
  primaryEmail: string;
  primaryPhone?: string;
  migratedFromLegacy?: boolean;
  cleanedMadinaMasjidNaya?: boolean;
  migratedCounts?: {
    transactions: number;
    members: number;
    announcements: number;
    deletedTransactions: number;
    archives: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface MigrationStatus {
  running: boolean;
  completed: boolean;
  migratedTransactions: number;
  migratedMembers: number;
  migratedAnnouncements: number;
  deletedMadinaCount: number;
  error?: string;
}

export interface TenantDirectoryProfile {
  id: string;
  code: string;
  nameUrdu: string;
  nameHindi: string;
  nameEnglish: string;
  city: string;
  isDefault?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TenantMemberRecord {
  uid: string;
  email: string;
  displayName?: string;
  role: Exclude<TenantRole, 'member_readonly'>;
  status?: AccountStatus;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActiveTenantSession {
  tenantId: string;
  tenantCode: string;
  tenantName: string;
  role: TenantRole;
  loginMethod: 'email_password' | 'phone_otp' | 'fingerprint' | 'google' | 'member_pin' | 'credentials';
  actorLabel: string;
  uid?: string;
  pinVersion?: number;
  signedInAt: string;
}

export interface MemberPinMetadata {
  tenantId: string;
  version: number;
  length: 4 | 6;
  isDefault: boolean;
  updatedAt: string;
  updatedByRole?: string;
  updatedByLabel?: string;
}

export interface FolderCredential {
  id: string;
  pass: string;
  email?: string;
}

export interface SecurityCredentials {
  masjid: FolderCredential;
  muawin: FolderCredential;
  madrasa: FolderCredential;
  admin?: FolderCredential;
  sadar: {
    id: string;
    pass: string;
    email?: string;
  };
}

export type RbacTier = 'admin' | 'sadar' | 'khazanchi' | 'viewer';

export interface ModuleCredentialHashEntry {
  id: string;
  salt: string;
  passHash: string;
  email?: string;
}

export interface RbacCredentialVault {
  mosqueId: string;
  admin?: ModuleCredentialHashEntry;
  sadar: ModuleCredentialHashEntry;
  masjid: ModuleCredentialHashEntry;
  muawin: ModuleCredentialHashEntry;
  madrasa: ModuleCredentialHashEntry;
  /** PBKDF2 + AES-256-GCM ciphertext of { sadar, masjid, muawin, madrasa } encrypted strictly with Sadar's password (Admin excluded) */
  sadarVaultCipher?: string;
  sadarVaultIv?: string;
  sadarVaultSalt?: string;
  updatedByRole?: string;
  updatedAt: string;
}

export interface ModuleUnlockSession {
  mosqueId: string;
  tier: RbacTier;
  assignedModule: 'jama_masjid' | 'muawineen' | 'madrasa_nizamia' | 'all' | null;
  actorId: string;
  unlockedAt: string;
}

export interface PublicPortalPointer {
  mosqueId: string;
  orgId?: string;
  nameEnglish: string;
  nameUrdu: string;
  nameHindi: string;
  city?: string;
  updatedAt: string;
}

export type AnnouncementPriority = 'urgent' | 'important' | 'general';

export interface MosqueAnnouncement {
  id: string;
  titleUrdu: string;
  titleHindi?: string;
  titleEnglish: string;
  messageUrdu: string;
  messageHindi?: string;
  messageEnglish: string;
  priority: AnnouncementPriority;
  pinned: boolean;
  active: boolean;
  expiresAt?: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  actorUid?: string;
  actorLabel: string;
  actorRole: TenantRole | string;
  actorName?: string;
  actorEmail?: string;
  targetEmail?: string;
  targetRole?: TenantRole;
  targetSummary?: string;
  details?: string;
  folder?: string;
  createdAt: string;
}

export interface NamazAlertCloudConfig {
  enabled: boolean;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  prayerOffsets: {
    fajr: number;
    sunrise: number;
    dhuhr: number;
    asr: number;
    maghrib: number;
    isha: number;
  };
  updatedAt?: string;
}

export interface UserPresenceRecord {
  id: string;
  deviceId: string;
  locationName: string;
  locationSource: 'gps' | 'default';
  language: Language;
  deviceType: 'mobile' | 'desktop';
  lastSeenAt: number;
  updatedAt: string;
}

export interface MosqueSettings {
  mosqueNameUrdu: string;
  mosqueNameHindi: string;
  mosqueNameEnglish: string;
  jamaMasjidTitleUrdu?: string;
  jamaMasjidTitleHindi?: string;
  jamaMasjidTitleEnglish?: string;
  muawineenTitleUrdu?: string;
  muawineenTitleHindi?: string;
  muawineenTitleEnglish?: string;
  madrasaTitleUrdu?: string;
  madrasaTitleHindi?: string;
  madrasaTitleEnglish?: string;
  address: string;
  phone: string;
  defaultCurrency: Currency;
  treasurerName: string;
  presidentName: string;
  // Legacy/Default payment fields (for backward compatibility)
  upiId?: string;
  upiPayeeName?: string;
  qrCodeMode?: 'auto_upi' | 'custom_image' | 'default';
  customQrImageUrl?: string;

  // Jama Masjid specific payment & QR
  jamaMasjidUpiId?: string;
  jamaMasjidUpiPayeeName?: string;
  jamaMasjidQrCodeMode?: 'auto_upi' | 'custom_image' | 'default';
  jamaMasjidCustomQrImageUrl?: string;

  // Muawineen Funding specific payment & QR
  muawineenUpiId?: string;
  muawineenUpiPayeeName?: string;
  muawineenQrCodeMode?: 'auto_upi' | 'custom_image' | 'default';
  muawineenCustomQrImageUrl?: string;

  // Madrasa Nizamia Asad-ul-Uloom specific payment & QR
  madrasaUpiId?: string;
  madrasaUpiPayeeName?: string;
  madrasaQrCodeMode?: 'auto_upi' | 'custom_image' | 'default';
  madrasaCustomQrImageUrl?: string;

  // Shopping Store configuration (Sadar-managed)
  shopOrderEmail?: string;
  shopUpiId?: string;
  shopUpiPayeeName?: string;
  shopQrCodeMode?: 'auto_upi' | 'custom_image' | 'default';
  shopCustomQrImageUrl?: string;

  showQrOnJamaMasjid?: boolean;
  showQrOnMuawineen?: boolean;
  showQrOnMadrasa?: boolean;
  showQrOnReceipts?: boolean;
  credentials?: Partial<SecurityCredentials>;
  namazAlertConfig?: NamazAlertCloudConfig;
  forceUpdateNonce?: string;
  forceUpdateMessage?: string;
  forceUpdateAt?: string;
  memberPinVersion?: number;
  memberPinLength?: 4 | 6;
  memberPinIsDefault?: boolean;
  memberPinUpdatedAt?: string;
  memberPinUpdatedBy?: string;
  primaryEmail?: string;
  primaryPhone?: string;
  rolePins?: RolePinConfig;
  activeFolders?: ActiveFolderConfig;
  updatedAt: string;
}

export interface FolderPaymentProfile {
  upiId: string;
  upiPayeeName: string;
  qrCodeMode: 'auto_upi' | 'custom_image' | 'default';
  customQrImageUrl: string;
  showQr: boolean;
}

export interface MonthlyClosingSummary {
  id: string;
  folder: FolderType;
  month: string;
  openingBalance: number;
  totalIncome: number;
  totalExpense: number;
  closingBalance: number;
  closedAt?: string;
  closedBy?: string;
  notes?: string;
}

export interface MonthlyCashBookArchive {
  id: string;
  folder: FolderType;
  month: string;
  openingBalance: number;
  totalIncome: number;
  totalExpense: number;
  closingBalance: number;
  incomeCount: number;
  expenseCount: number;
  isAutoArchived: boolean;
  archivedAt?: string;
  archivedBy?: string;
  closedAt?: string;
  closedBy?: string;
  notes?: string;
}

export interface ArchivedFiscalYear {
  id: string;
  folder: FolderType;
  fiscalYear: string;
  startDate: string;
  endDate: string;
  totalIncome: number;
  totalExpense: number;
  finalSurplusOrDeficit: number;
  transactionCount: number;
  archivedAt: string;
  archivedBy?: string;
  isAutoArchived: boolean;
  notes?: string;
}

export interface OpenCashBookEntry {
  id: string;
  bookId?: string;
  type: TransactionType;
  donationKind?: 'cash' | 'goods';
  itemName?: string;
  category: string;
  amount: number;
  date: string;
  paymentMode: PaymentMode;
  name: string;
  phone?: string;
  receiptNo: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OpenCashBookProfile {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OpenCashBookConfig {
  id: string;
  titleUrdu: string;
  titleHindi: string;
  titleEnglish: string;
  subtitleUrdu?: string;
  subtitleHindi?: string;
  subtitleEnglish?: string;
  updatedAt: string;
}

export type FeedbackCategory = 'suggestion' | 'issue' | 'appreciation' | 'general';

export interface FeedbackSubmission {
  id: string;
  name: string;
  contact: string;
  category: FeedbackCategory;
  subject?: string;
  message: string;
  status: 'unread' | 'reviewed';
  createdAt: string;
  emailSent?: boolean;
}

export interface ShopProductVariant {
  id: string;
  designName?: string;
  colorName: string;
  colorHex: string;
  price?: number;
  imageUrl?: string;
  photoCount?: number;
  images?: string[];
  inStock: boolean;
}

export interface ShopProduct {
  id: string;
  name: string;
  category: string;
  description?: string;
  price: number;
  originalPrice?: number;
  imageUrl?: string;
  photoCount?: number;
  images?: string[];
  inStock: boolean;
  variants?: ShopProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface ShopProductGallery {
  id: string;
  productId: string;
  ownerId: string;
  images: string[];
  updatedAt: string;
}

export interface ShopOrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  variantId?: string;
  variantLabel?: string;
  colorName?: string;
  colorHex?: string;
  designName?: string;
}

export type ShopOrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface ShopOrder {
  id: string;
  customerName: string;
  phone: string;
  pincode: string;
  areaOrPostOffice?: string;
  cityOrDistrict?: string;
  state?: string;
  streetAddress: string;
  items: ShopOrderItem[];
  totalAmount: number;
  paymentMethod: 'upi_qr';
  upiRef?: string;
  paymentProofUrl?: string;
  status: ShopOrderStatus;
  trackingCourier?: string;
  trackingNumber?: string;
  trackingNote?: string;
  cancelledBy?: 'customer' | 'sadar';
  cancelReason?: string;
  cancelledAt?: string;
  refundStatus?: 'pending' | 'completed';
  refundUtr?: string;
  refundAmount?: number;
  refundedAt?: string;
  refundNote?: string;
  targetEmail?: string;
  emailSent?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type MeetingHostRole =
  | 'sadar'
  | 'masjid_khazanchi'
  | 'muawin_khazanchi'
  | 'madrasa_khazanchi'
  | 'member';

export type VideoMeetingStatus = 'live' | 'ended';

export interface VideoMeeting {
  id: string;
  title: string;
  agenda?: string;
  hostPeerId: string;
  hostName: string;
  hostRole: MeetingHostRole;
  status: VideoMeetingStatus;
  muteAllActive?: boolean;
  participantCount?: number;
  startedAt: string;
  endedAt?: string;
  updatedAt: string;
}

export interface MeetingParticipant {
  peerId: string;
  name: string;
  role: MeetingHostRole;
  micEnabled: boolean;
  camEnabled: boolean;
  handRaised: boolean;
  hostMuted: boolean;
  joinedAt: string;
  lastPingAt: number;
}

export interface MeetingChatMessage {
  id: string;
  senderPeerId: string;
  senderName: string;
  senderRole: MeetingHostRole;
  text: string;
  createdAt: string;
}

export interface MeetingSignal {
  id: string;
  fromPeerId: string;
  toPeerId: string;
  type: 'offer' | 'answer' | 'ice';
  payload: string;
  createdAt: string;
}
