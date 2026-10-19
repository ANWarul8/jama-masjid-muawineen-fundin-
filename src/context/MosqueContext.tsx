import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  deleteDoc, 
  updateDoc, 
  Unsubscribe 
} from 'firebase/firestore';
import { User, onAuthStateChanged } from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType, signInWithPopup, signOut, googleProvider, sanitizeForFirestore } from '../lib/firebase';
import { Language, Currency, MosqueSettings, Muawin, Transaction, FundBucket, FolderType, SecurityCredentials } from '../types';
import { translations, currencySymbols } from '../lib/translations';
import { initialMosqueSettings, seedSampleData } from '../lib/seedData';

const defaultCredentials: SecurityCredentials = {
  masjid: {
    id: 'masjid_admin',
    pass: 'masjid123'
  },
  muawin: {
    id: 'muawin_admin',
    pass: 'muawin123'
  },
  sadar: {
    id: 'sadar',
    pass: 'sadar786',
    email: 'r15anwarul80@gmail.com'
  }
};

interface MosqueContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  settings: MosqueSettings;
  updateSettings: (newSettings: Partial<MosqueSettings>) => Promise<void>;
  
  muawineen: Muawin[];
  transactions: Transaction[];
  
  loading: boolean;
  syncStatus: 'synced' | 'syncing' | 'offline' | 'error';
  lastSyncTime: Date | null;
  
  currentUser: User | null;
  
  // Dedicated Multi-Khazanchi & Sadar RBAC
  isMasjidKhazanchi: boolean;
  isMuawinKhazanchi: boolean;
  isSadar: boolean;
  canEditFolder: (folder: FolderType) => boolean;
  loginFolderKhazanchi: (folder: FolderType, id: string, pass: string) => { success: boolean; error?: string };
  logoutFolderKhazanchi: (folder: FolderType) => void;
  loginSadar: (id: string, pass: string) => { success: boolean; error?: string };
  logoutSadar: () => void;
  getCredentials: () => SecurityCredentials;
  requestSadarOtp: () => string;
  verifySadarOtpAndSaveCredentials: (otp: string, newCreds: SecurityCredentials) => Promise<{ success: boolean; error?: string }>;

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

  loadSeedData: () => Promise<void>;
  formatMoney: (val: number) => string;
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
  const [loading, setLoading] = useState<boolean>(true);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'offline' | 'error'>('syncing');
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Dedicated Multi-Khazanchi & Sadar states
  const [isMasjidKhazanchi, setIsMasjidKhazanchi] = useState<boolean>(() => {
    return localStorage.getItem('is_masjid_khazanchi') === 'true';
  });

  const [isMuawinKhazanchi, setIsMuawinKhazanchi] = useState<boolean>(() => {
    return localStorage.getItem('is_muawin_khazanchi') === 'true';
  });

  const [isSadar, setIsSadar] = useState<boolean>(() => {
    return localStorage.getItem('is_sadar') === 'true';
  });

  const [currentOtp, setCurrentOtp] = useState<string | null>(null);
  const [otpExpiry, setOtpExpiry] = useState<number | null>(null);

  const currentYearMonth = useMemo(() => new Date().toISOString().slice(0, 7), []);
  const [activeMonth, setActiveMonth] = useState<string>(currentYearMonth);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('mosque_lang', lang);
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  useEffect(() => {
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
  };

  // Auth observer
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  // Listen to Firestore real-time collections
  useEffect(() => {
    let unsubs: Unsubscribe[] = [];
    setSyncStatus('syncing');

    // 1. Settings listener
    const settingsRef = doc(db, 'mosque_settings', 'general');
    const unsubSettings = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as MosqueSettings;
        // Clean out any historical sample suffixes
        const cleanUrdu = data.mosqueNameUrdu?.includes('نور') ? 'جامع مسجد' : (data.mosqueNameUrdu || 'جامع مسجد');
        const cleanHindi = data.mosqueNameHindi?.includes('नूर') ? 'जामा मस्जिद' : (data.mosqueNameHindi || 'जामा मस्जिद');
        const cleanEnglish = data.mosqueNameEnglish?.includes('Noor') ? 'Jamia Masjid' : (data.mosqueNameEnglish || 'Jamia Masjid');
        
        setSettings({
          ...data,
          mosqueNameUrdu: cleanUrdu,
          mosqueNameHindi: cleanHindi,
          mosqueNameEnglish: cleanEnglish,
        });
        if (data.defaultCurrency) {
          setCurrencyState(data.defaultCurrency);
        }
      }
      setLastSyncTime(new Date());
      setSyncStatus('synced');
    }, (err) => {
      console.warn('Error listening to settings:', err);
      setSyncStatus('error');
    });
    unsubs.push(unsubSettings);

    // 2. Muawineen listener
    const muawineenRef = collection(db, 'muawineen');
    const unsubMuawineen = onSnapshot(muawineenRef, (snapshot) => {
      const list: Muawin[] = [];
      snapshot.forEach((doc) => {
        list.push({ ...doc.data(), id: doc.id } as Muawin);
      });
      // Sort by serial or name
      list.sort((a, b) => (a.serialNo || '').localeCompare(b.serialNo || '', undefined, { numeric: true }));
      setMuawineen(list);
      setLastSyncTime(new Date());
      setSyncStatus('synced');
    }, (err) => {
      console.warn('Error listening to muawineen:', err);
      setSyncStatus('error');
    });
    unsubs.push(unsubMuawineen);

    // 3. Transactions listener
    const transactionsRef = collection(db, 'transactions');
    const unsubTx = onSnapshot(transactionsRef, (snapshot) => {
      const list: Transaction[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as any;
        list.push({
          ...data,
          id: doc.id,
          amount: Number(data.amount || 0)
        } as Transaction);
      });
      // Sort by date desc
      list.sort((a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime());
      setTransactions(list);
      setLastSyncTime(new Date());
      setSyncStatus('synced');
      setLoading(false);
    }, (err) => {
      console.warn('Error listening to transactions:', err);
      setSyncStatus('error');
      setLoading(false);
    });
    unsubs.push(unsubTx);

    // Network online / offline listeners
    const handleOnline = () => setSyncStatus('synced');
    const handleOffline = () => setSyncStatus('offline');
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      unsubs.forEach(u => u());
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getCredentials = (): SecurityCredentials => {
    return {
      masjid: {
        id: settings.credentials?.masjid?.id || defaultCredentials.masjid.id,
        pass: settings.credentials?.masjid?.pass || defaultCredentials.masjid.pass
      },
      muawin: {
        id: settings.credentials?.muawin?.id || defaultCredentials.muawin.id,
        pass: settings.credentials?.muawin?.pass || defaultCredentials.muawin.pass
      },
      sadar: {
        id: settings.credentials?.sadar?.id || defaultCredentials.sadar.id,
        pass: settings.credentials?.sadar?.pass || defaultCredentials.sadar.pass,
        email: settings.credentials?.sadar?.email || defaultCredentials.sadar.email
      }
    };
  };

  const loginFolderKhazanchi = (folder: FolderType, id: string, pass: string): { success: boolean; error?: string } => {
    const creds = getCredentials();
    const folderCred = folder === 'jama_masjid' ? creds.masjid : creds.muawin;
    const cleanId = id.trim().toLowerCase();
    const cleanPass = pass.trim();

    if (cleanId === folderCred.id.trim().toLowerCase() && cleanPass === folderCred.pass.trim()) {
      if (folder === 'jama_masjid') {
        setIsMasjidKhazanchi(true);
        localStorage.setItem('is_masjid_khazanchi', 'true');
      } else {
        setIsMuawinKhazanchi(true);
        localStorage.setItem('is_muawin_khazanchi', 'true');
      }
      return { success: true };
    }
    return { 
      success: false, 
      error: language === 'ur' ? 'آئی ڈی یا پاس ورڈ درست نہیں ہے' : language === 'hi' ? 'आईडी या पासवर्ड सही नहीं है' : 'Invalid ID or Password' 
    };
  };

  const logoutFolderKhazanchi = (folder: FolderType) => {
    if (folder === 'jama_masjid') {
      setIsMasjidKhazanchi(false);
      localStorage.setItem('is_masjid_khazanchi', 'false');
    } else {
      setIsMuawinKhazanchi(false);
      localStorage.setItem('is_muawin_khazanchi', 'false');
    }
  };

  const loginSadar = (id: string, pass: string): { success: boolean; error?: string } => {
    const creds = getCredentials();
    const cleanId = id.trim().toLowerCase();
    const cleanPass = pass.trim();

    if (cleanId === creds.sadar.id.trim().toLowerCase() && cleanPass === creds.sadar.pass.trim()) {
      setIsSadar(true);
      localStorage.setItem('is_sadar', 'true');
      return { success: true };
    }
    return { 
      success: false, 
      error: language === 'ur' ? 'صدر آئی ڈی یا پاس ورڈ غلط ہے' : language === 'hi' ? 'सदर आईडी या पासवर्ड गलत है' : 'Invalid Sadar credentials' 
    };
  };

  const logoutSadar = () => {
    setIsSadar(false);
    localStorage.setItem('is_sadar', 'false');
  };

  const canEditFolder = (folder: FolderType): boolean => {
    if (isSadar) return true;
    if (folder === 'jama_masjid') return isMasjidKhazanchi;
    if (folder === 'muawineen') return isMuawinKhazanchi;
    return false;
  };

  const requestSadarOtp = (): string => {
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setCurrentOtp(otp);
    setOtpExpiry(Date.now() + 10 * 60 * 1000); // 10 mins
    return otp;
  };

  const verifySadarOtpAndSaveCredentials = async (
    otp: string,
    newCreds: SecurityCredentials
  ): Promise<{ success: boolean; error?: string }> => {
    if (!currentOtp || !otpExpiry || Date.now() > otpExpiry) {
      return { 
        success: false, 
        error: language === 'ur' ? 'او ٹی پی کی میعاد ختم ہو چکی ہے، نیا کوڈ لیں' : language === 'hi' ? 'ओटीपी एक्सपायर हो गया है, नया कोड लें' : 'OTP expired, request new code' 
      };
    }
    if (otp.trim() !== currentOtp.trim()) {
      return { 
        success: false, 
        error: language === 'ur' ? 'درج کردہ او ٹی پی کوڈ درست نہیں ہے' : language === 'hi' ? 'दर्ज किया गया ओटीपी कोड सही नहीं है' : 'Invalid OTP code' 
      };
    }

    try {
      await updateSettings({
        credentials: newCreds
      });
      setCurrentOtp(null);
      setOtpExpiry(null);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'خرابی پیش آگئی' };
    }
  };

  // General legacy loginKhazanchi for backward compatibility
  const loginKhazanchi = (id: string, pass: string): boolean => {
    const creds = getCredentials();
    const cleanId = id.trim().toLowerCase();
    const cleanPass = pass.trim();

    if (cleanId === creds.masjid.id.trim().toLowerCase() && cleanPass === creds.masjid.pass.trim()) {
      setIsMasjidKhazanchi(true);
      localStorage.setItem('is_masjid_khazanchi', 'true');
      return true;
    }
    if (cleanId === creds.muawin.id.trim().toLowerCase() && cleanPass === creds.muawin.pass.trim()) {
      setIsMuawinKhazanchi(true);
      localStorage.setItem('is_muawin_khazanchi', 'true');
      return true;
    }
    if (cleanId === creds.sadar.id.trim().toLowerCase() && cleanPass === creds.sadar.pass.trim()) {
      setIsSadar(true);
      localStorage.setItem('is_sadar', 'true');
      return true;
    }
    return false;
  };

  const logoutKhazanchi = () => {
    setIsMasjidKhazanchi(false);
    setIsMuawinKhazanchi(false);
    setIsSadar(false);
    localStorage.setItem('is_masjid_khazanchi', 'false');
    localStorage.setItem('is_muawin_khazanchi', 'false');
    localStorage.setItem('is_sadar', 'false');
  };

  const toggleAdminMode = () => {
    if (isMasjidKhazanchi || isMuawinKhazanchi || isSadar) {
      logoutKhazanchi();
    } else {
      setIsMasjidKhazanchi(true);
      setIsMuawinKhazanchi(true);
      localStorage.setItem('is_masjid_khazanchi', 'true');
      localStorage.setItem('is_muawin_khazanchi', 'true');
    }
  };

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google Sign In Error:', err);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      logoutKhazanchi();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const updateSettings = async (newSettings: Partial<MosqueSettings>) => {
    try {
      setSyncStatus('syncing');
      const settingsRef = doc(db, 'mosque_settings', 'general');
      const merged = {
        ...settings,
        ...newSettings,
        updatedAt: new Date().toISOString()
      };
      const cleanMerged = sanitizeForFirestore(merged);
      await setDoc(settingsRef, cleanMerged, { merge: true });
      setSettings(merged as MosqueSettings);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.WRITE, 'mosque_settings/general');
    }
  };

  const addMuawin = async (data: Omit<Muawin, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setSyncStatus('syncing');
      const colRef = collection(db, 'muawineen');
      const newDocRef = doc(colRef);
      const newMuawin: Muawin = {
        ...data,
        id: newDocRef.id,
        createdBy: currentUser?.uid || 'committee-treasurer',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const cleanMuawin = sanitizeForFirestore(newMuawin);
      await setDoc(newDocRef, cleanMuawin);
      setSyncStatus('synced');
      return newDocRef.id;
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.CREATE, 'muawineen');
      return '';
    }
  };

  const updateMuawin = async (id: string, data: Partial<Muawin>) => {
    try {
      setSyncStatus('syncing');
      const docRef = doc(db, 'muawineen', id);
      const cleanData = sanitizeForFirestore({
        ...data,
        updatedAt: new Date().toISOString()
      });
      await updateDoc(docRef, cleanData);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.UPDATE, `muawineen/${id}`);
    }
  };

  const deleteMuawin = async (id: string) => {
    try {
      setSyncStatus('syncing');
      const docRef = doc(db, 'muawineen', id);
      await deleteDoc(docRef);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.DELETE, `muawineen/${id}`);
    }
  };

  const addTransaction = async (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setSyncStatus('syncing');
      const colRef = collection(db, 'transactions');
      const newDocRef = doc(colRef);
      const newTx: Transaction = {
        ...data,
        id: newDocRef.id,
        recordedByUid: currentUser?.uid || 'committee-treasurer',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const cleanTx = sanitizeForFirestore(newTx);
      await setDoc(newDocRef, cleanTx);
      
      // Also update local state immediately so user sees it without delay
      setTransactions(prev => [newTx, ...prev]);
      
      setSyncStatus('synced');
      return newDocRef.id;
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.CREATE, 'transactions');
      return '';
    }
  };

  const updateTransaction = async (id: string, data: Partial<Transaction>) => {
    try {
      setSyncStatus('syncing');
      const docRef = doc(db, 'transactions', id);
      const cleanData = sanitizeForFirestore({
        ...data,
        updatedAt: new Date().toISOString()
      });
      await updateDoc(docRef, cleanData);
      
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t));
      
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.UPDATE, `transactions/${id}`);
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      setSyncStatus('syncing');
      const docRef = doc(db, 'transactions', id);
      await deleteDoc(docRef);
      setTransactions(prev => prev.filter(t => t.id !== id));
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      handleFirestoreError(err, OperationType.DELETE, `transactions/${id}`);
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

  return (
    <MosqueContext.Provider
      value={{
        language,
        setLanguage,
        currency,
        setCurrency,
        settings,
        updateSettings,
        muawineen,
        transactions,
        loading,
        syncStatus,
        lastSyncTime,
        currentUser,
        // Dedicated Multi-Khazanchi & Sadar RBAC
        isMasjidKhazanchi,
        isMuawinKhazanchi,
        isSadar,
        canEditFolder,
        loginFolderKhazanchi,
        logoutFolderKhazanchi,
        loginSadar,
        logoutSadar,
        getCredentials,
        requestSadarOtp,
        verifySadarOtpAndSaveCredentials,

        isAdmin: isMasjidKhazanchi || isMuawinKhazanchi || isSadar || currentUser !== null,
        isKhazanchi: isMasjidKhazanchi || isMuawinKhazanchi || isSadar,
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
        loadSeedData,
        formatMoney,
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
