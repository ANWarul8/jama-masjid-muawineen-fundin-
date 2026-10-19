import React, { useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Language, Currency } from '../types';
import { TabType } from './Navigation';
import { DataExportModal } from './DataExportModal';
import { PWAInstallModal } from './PWAInstallModal';
import { 
  Building2, 
  HeartHandshake,
  Cloud, 
  CloudOff, 
  RefreshCw, 
  ShieldCheck, 
  LogOut, 
  Sparkles,
  Lock,
  HardDriveDownload
} from 'lucide-react';

interface HeaderProps {
  activeTab: TabType;
  onOpenIncomeModal: () => void;
  onOpenExpenseModal: () => void;
  onOpenMuawinModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onOpenIncomeModal,
  onOpenExpenseModal,
  onOpenMuawinModal
}) => {
  const { 
    language, 
    setLanguage, 
    currency, 
    setCurrency, 
    syncStatus, 
    lastSyncTime, 
    currentUser, 
    logout, 
    isAdmin, 
    isKhazanchi,
    logoutKhazanchi,
    t,
    loadSeedData,
    muawineen,
    transactions,
    formatMoney
  } = useMosque();

  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);


  const isMuawineenTab = activeTab === 'muawineen' || activeTab === 'matrix';

  // Strict folder title separation - NEVER mix them up!
  const headerTitle = isMuawineenTab
    ? (language === 'ur' ? 'معاونین فنڈنگ' : language === 'hi' ? 'मुआविनीन फंडिंग' : 'Muawineen Funding')
    : (language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jamia Masjid');

  const subtitle = isMuawineenTab
    ? (language === 'ur' ? 'ماہانہ تعاون اور آمد و خرچ کا حساب کتاب' : language === 'hi' ? 'मासिक सहयोग एवं हिसाब-किताब' : 'Monthly Contributions & Accounts')
    : (language === 'ur' ? 'آمدنی و اخراجات کا حساب کتاب' : language === 'hi' ? 'आय-व्यय का हिसाब-किताब' : 'Income & Expense Accounts');

  return (
    <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs no-print">
      
      {/* Top Status & Controls Bar */}
      <div className="bg-slate-900 text-slate-300 text-[11px] px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {syncStatus === 'synced' && (
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <Cloud className="w-3.5 h-3.5" />
              <span>{t('allUsersSynced')}</span>
            </span>
          )}
          {syncStatus === 'syncing' && (
            <span className="flex items-center gap-1.5 text-amber-300 font-medium">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>{t('cloudSyncing')}</span>
            </span>
          )}
          {syncStatus === 'offline' && (
            <span className="flex items-center gap-1.5 text-rose-400 font-medium">
              <CloudOff className="w-3.5 h-3.5" />
              <span>{t('cloudOffline')}</span>
            </span>
          )}
          {lastSyncTime && (
            <span className="text-slate-400 hidden sm:inline">
              • {lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {/* Mobile App Install Button (PWA / WebAPK) */}
          <PWAInstallModal />

          {/* Database Backup Export Button (Admin) */}
          {isAdmin && (
            <button
              onClick={() => setIsExportModalOpen(true)}
              className="text-emerald-300 hover:text-emerald-100 font-bold flex items-center gap-1.5 bg-emerald-950/70 hover:bg-emerald-900/90 px-2.5 py-1 rounded-lg border border-emerald-500/40 cursor-pointer text-[11px] shadow-2xs transition-all"
              title="JSON / CSV Database Backup"
            >
              <HardDriveDownload className="w-3.5 h-3.5 text-emerald-400" />
              <span>{language === 'ur' ? 'ڈیٹا بیک اپ (Export)' : language === 'hi' ? 'डेटा बैकअप (Export)' : 'Backup Data'}</span>
            </button>
          )}

          {/* Sample data button if empty */}
          {muawineen.length === 0 && (
            <button
              onClick={loadSeedData}
              className="text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-500/30 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>{t('loadDemoData')}</span>
            </button>
          )}

          {/* Google Auth Button (Optional) */}
          {currentUser ? (
            <div className="flex items-center gap-1.5 ms-1">
              <span className="text-slate-300 font-medium hidden md:inline text-[11px]">
                {currentUser.displayName || currentUser.email}
              </span>
              <button
                onClick={logout}
                className="text-slate-400 hover:text-rose-400 p-0.5 cursor-pointer"
                title={t('signOut')}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand & Folder Specific Info with Combined Emblem Logo */}
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 rounded-2xl overflow-hidden border-2 border-emerald-600 shadow-md shadow-emerald-700/20 bg-white shrink-0 group">
            <img
              src="/icon.svg"
              alt="جامع مسجد و معاونین ڈہرپور"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
          </div>
          <div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-md">
                  {language === 'ur' ? 'حساب و کتاب' : language === 'hi' ? 'हिसाब-ओ-किताब' : 'Hisab-O-Kitab'}
                </span>
              </div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
                {headerTitle}
              </h1>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Language & Currency Switchers */}
        <div className="flex items-center gap-2">
          
          {/* Language Switcher */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setLanguage('ur')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer font-urdu ${
                language === 'ur'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              اردو
            </button>
            <button
              onClick={() => setLanguage('hi')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer font-hindi ${
                language === 'hi'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                language === 'en'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
          </div>

          {/* Currency Switcher */}
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
            className="bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="INR">₹ INR</option>
            <option value="PKR">₨ PKR</option>
            <option value="USD">$ USD</option>
            <option value="SAR">SAR</option>
            <option value="AED">AED</option>
            <option value="BDT">৳ BDT</option>
          </select>

        </div>

      </div>



      {/* Database Export & Offline Backup Modal */}
      <DataExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        transactions={transactions}
        folder={isMuawineenTab ? 'muawineen' : 'jama_masjid'}
        language={language}
        formatMoney={formatMoney}
      />

    </header>
  );
};
