export type Language = 'ur' | 'hi' | 'en';

export type Currency = 'INR' | 'PKR' | 'USD' | 'SAR' | 'AED' | 'BDT';

export type FundBucket = 'general' | 'construction' | 'zakat_sadaqah' | 'welfare' | 'ramadan_eid' | 'utilities';

export type PaymentMode = 'cash' | 'upi_online' | 'bank_transfer' | 'cheque';

export type TransactionType = 'income' | 'expense';

export type PledgeInterval = 'monthly' | 'quarterly' | 'yearly' | 'onetime';

export type MuawinStatus = 'active' | 'inactive';

export interface Muawin {
  id: string;
  serialNo: string;
  name: string;
  phone: string;
  address: string;
  monthlyPledge: number;
  pledgeInterval: PledgeInterval;
  status: MuawinStatus;
  joinDate: string;
  notes?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type FolderType = 'jama_masjid' | 'muawineen';

export interface Transaction {
  id: string;
  folder?: FolderType;
  type: TransactionType;
  fundBucket: FundBucket;
  category: string;
  amount: number;
  date: string;
  paymentMode: PaymentMode;
  donorOrPayeeName: string;
  phone?: string;
  muawinId?: string;
  monthCovered?: string; // YYYY-MM
  receiptOrVoucherNo: string;
  notes?: string;
  recordedBy?: string;
  recordedByUid?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FolderCredential {
  id: string;
  pass: string;
}

export interface SecurityCredentials {
  masjid: FolderCredential;
  muawin: FolderCredential;
  sadar: {
    id: string;
    pass: string;
    email?: string;
  };
}

export interface MosqueSettings {
  mosqueNameUrdu: string;
  mosqueNameHindi: string;
  mosqueNameEnglish: string;
  address: string;
  phone: string;
  defaultCurrency: Currency;
  treasurerName: string;
  presidentName?: string;
  credentials?: SecurityCredentials;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  summary: string;
  userEmail: string;
  timestamp: string;
}
