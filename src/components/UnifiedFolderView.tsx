import React, { useState, useMemo } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Transaction, FolderType } from '../types';
import { PdfReportModal } from './PdfReportModal';
import { KhazanchiLoginModal } from './KhazanchiLoginModal';
import { SadarSecurityModal } from './SadarSecurityModal';
import { DataExportModal } from './DataExportModal';
import { MonthlyFinancialChart } from './MonthlyFinancialChart';
import { 
  Building2, 
  HeartHandshake, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Wallet, 
  Search, 
  Printer, 
  Share2, 
  Edit2, 
  Trash2, 
  Phone,
  CalendarCheck,
  FileSpreadsheet,
  HardDriveDownload,
  Lock,
  Download,
  Calendar,
  X,
  RotateCcw,
  Filter,
  CheckCircle2,
  ShieldCheck,
  Crown
} from 'lucide-react';

interface UnifiedFolderViewProps {
  folder: FolderType;
  onOpenEntryModal: (type: 'income' | 'expense', entryToEdit?: Transaction) => void;
  onOpenReceipt: (tx: Transaction) => void;
  onOpenMatrix?: () => void;
}

type DatePreset = 'all' | 'today' | 'this_month' | 'last_month' | 'custom';

export const UnifiedFolderView: React.FC<UnifiedFolderViewProps> = ({
  folder,
  onOpenEntryModal,
  onOpenReceipt,
  onOpenMatrix
}) => {
  const { 
    transactions, 
    deleteTransaction, 
    formatMoney, 
    language, 
    currency, 
    isAdmin,
    isKhazanchi,
    canEditFolder,
    logoutFolderKhazanchi,
    isSadar
  } = useMosque();

  // Filter and search states
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [showDatePanel, setShowDatePanel] = useState<boolean>(false);

  // Modals state
  const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [isSadarModalOpen, setIsSadarModalOpen] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<('income' | 'expense') | null>(null);

  const isFolderLoggedIn = canEditFolder(folder);

  // Filter transactions belonging to this folder safely
  const folderTransactions = useMemo(() => {
    return transactions.filter(tx => {
      if (tx.folder) {
        return tx.folder === folder;
      }
      // fallback for legacy/initial seed records
      if (folder === 'muawineen') {
        return !!tx.muawinId || tx.category === 'cat_muawin_pledge';
      } else {
        return !tx.muawinId && tx.category !== 'cat_muawin_pledge';
      }
    });
  }, [transactions, folder]);

  // Aggregate math for full folder: Total Income, Total Expense, Net Balance
  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;

    folderTransactions.forEach(tx => {
      const amt = Number(tx.amount || 0);
      if (tx.type === 'income') {
        totalIncome += amt;
      } else {
        totalExpense += amt;
      }
    });

    const netBalance = totalIncome - totalExpense;

    return {
      totalIncome,
      totalExpense,
      netBalance,
      incomeCount: folderTransactions.filter(t => t.type === 'income').length,
      expenseCount: folderTransactions.filter(t => t.type === 'expense').length
    };
  }, [folderTransactions]);

  // Preset Date Calculator
  const handleSelectPreset = (preset: DatePreset) => {
    setDatePreset(preset);
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);

    if (preset === 'all') {
      setStartDate('');
      setEndDate('');
      return;
    }

    if (preset === 'today') {
      setStartDate(todayStr);
      setEndDate(todayStr);
      return;
    }

    if (preset === 'this_month') {
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const start = `${y}-${m}-01`;
      const lastDay = new Date(y, now.getMonth() + 1, 0).getDate();
      const end = `${y}-${m}-${String(lastDay).padStart(2, '0')}`;
      setStartDate(start);
      setEndDate(end);
      return;
    }

    if (preset === 'last_month') {
      const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const y = prevDate.getFullYear();
      const m = String(prevDate.getMonth() + 1).padStart(2, '0');
      const start = `${y}-${m}-01`;
      const lastDay = new Date(y, prevDate.getMonth() + 1, 0).getDate();
      const end = `${y}-${m}-${String(lastDay).padStart(2, '0')}`;
      setStartDate(start);
      setEndDate(end);
      return;
    }
  };

  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    setDatePreset('custom');
  };

  const handleEndDateChange = (val: string) => {
    setEndDate(val);
    setDatePreset('custom');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterType('all');
    setStartDate('');
    setEndDate('');
    setDatePreset('all');
  };

  // Check if any filter is active
  const isAnyFilterActive = 
    searchQuery.trim() !== '' || 
    filterType !== 'all' || 
    startDate !== '' || 
    endDate !== '';

  // Filtered rows by type, date range, and search query
  const filteredList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return folderTransactions.filter(tx => {
      // 1. Transaction Type filter
      const matchType = 
        filterType === 'all' ? true :
        filterType === 'income' ? tx.type === 'income' :
        tx.type === 'expense';
      if (!matchType) return false;

      // 2. Date Range filter (inclusive)
      if (startDate && tx.date) {
        if (tx.date < startDate) return false;
      }
      if (endDate && tx.date) {
        if (tx.date > endDate) return false;
      }

      // 3. Search query match (by donor/payee name, phone, or receipt number)
      if (q) {
        const name = (tx.donorOrPayeeName || '').toLowerCase();
        const phone = (tx.phone || '').toLowerCase();
        const rec = (tx.receiptOrVoucherNo || '').toLowerCase();

        const matchSearch = name.includes(q) || phone.includes(q) || rec.includes(q);
        if (!matchSearch) return false;
      }

      return true;
    });
  }, [folderTransactions, filterType, searchQuery, startDate, endDate]);

  // Aggregate stats for filtered result subset
  const filteredStats = useMemo(() => {
    let income = 0;
    let expense = 0;

    filteredList.forEach(tx => {
      const amt = Number(tx.amount || 0);
      if (tx.type === 'income') {
        income += amt;
      } else {
        expense += amt;
      }
    });

    return {
      income,
      expense,
      balance: income - expense,
      count: filteredList.length
    };
  }, [filteredList]);

  const handleDelete = async (tx: Transaction) => {
    const confirmMsg = language === 'ur'
      ? `کیا آپ واقعی اس اندراج کو حذف کرنا چاہتے ہیں؟ (${tx.donorOrPayeeName} - ${tx.amount})`
      : language === 'hi'
        ? `क्या आप वाकई इसे हटाना चाहते हैं? (${tx.donorOrPayeeName} - ${tx.amount})`
        : `Are you sure you want to delete this entry? (${tx.donorOrPayeeName})`;

    if (window.confirm(confirmMsg)) {
      await deleteTransaction(tx.id);
    }
  };

  const handleWhatsAppShare = (tx: Transaction) => {
    const isInc = tx.type === 'income';
    const folderName = folder === 'muawineen'
      ? (language === 'ur' ? 'معاونین فنڈنگ' : language === 'hi' ? 'मुआविनीन फ़ंडिंग' : 'Muawineen Funding')
      : (language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jamia Masjid');

    const msg = isInc
      ? `السلام علیکم!%0A${folderName} رسید:%0Aنام: ${tx.donorOrPayeeName}%0Aرقم: INR ${tx.amount}%0Aتاریخ: ${tx.date}%0Aرسید نمبر: ${tx.receiptOrVoucherNo}%0Aجَزَاكُمُ اللَّهُ خَيْرًا`
      : `واؤچر ادائیگی:%0Aنام: ${tx.donorOrPayeeName}%0Aرقم: INR ${tx.amount}%0Aتاریخ: ${tx.date}%0Aواؤچر: ${tx.receiptOrVoucherNo}`;

    const phone = tx.phone ? tx.phone.replace(/[^0-9]/g, '') : '';
    const url = phone ? `https://wa.me/${phone}?text=${msg}` : `https://wa.me/?text=${msg}`;
    window.open(url, '_blank');
  };

  const handleActionClick = (type: 'income' | 'expense') => {
    if (!isFolderLoggedIn) {
      setPendingAction(type);
      setIsLoginModalOpen(true);
    } else {
      onOpenEntryModal(type);
    }
  };

  const folderTitle = folder === 'muawineen'
    ? (language === 'ur' ? 'معاونین فنڈنگ' : language === 'hi' ? 'मुआविनीन फंडिंग' : 'Muawineen Funding')
    : (language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jamia Masjid');

  return (
    <div className="space-y-6">
      
      {/* Top Banner with Automatic Calculation Math Cards */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        
        {/* Title & Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md ${
              folder === 'muawineen' 
                ? 'bg-indigo-600 shadow-indigo-600/20' 
                : 'bg-emerald-700 shadow-emerald-700/20'
            }`}>
              {folder === 'muawineen' ? <HeartHandshake className="w-6 h-6" /> : <Building2 className="w-6 h-6" />}
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {folderTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'ur' 
                  ? 'آمد و خرچ کا لائیو حساب کتاب اور خودکار کل میزان' 
                  : language === 'hi' 
                    ? 'आमद व ख़र्च का लाइव हिसाब एवं ऑटोमैटिक कुल बाक़ी' 
                    : 'Live Income & Expense Ledger with Automatic Balance'}
              </p>
            </div>
          </div>

          {/* Action Buttons & Folder Auth Status */}
          <div className="flex items-center flex-wrap gap-2">
            
            {/* Folder Khazanchi Auth Status & Login / Logout Button */}
            {isFolderLoggedIn ? (
              <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl text-xs font-bold text-emerald-800 shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>
                  {isSadar
                    ? (language === 'ur' ? 'صدر (مکمل اختیارات)' : language === 'hi' ? 'सदर (पूर्ण अधिकार)' : 'Sadar (Full Access)')
                    : (language === 'ur' ? 'خزانچی لاگ ان' : language === 'hi' ? 'ख़ज़ांची लॉगिन' : 'Treasurer Active')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (isSadar) {
                      // do nothing or keep sadar
                    } else {
                      logoutFolderKhazanchi(folder);
                    }
                  }}
                  className="ms-1 p-1 hover:bg-emerald-200 text-emerald-700 rounded-lg transition-colors cursor-pointer"
                  title={language === 'ur' ? 'لاگ آؤٹ' : language === 'hi' ? 'लॉगआउट' : 'Logout'}
                >
                  <Lock className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                className="px-3.5 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                title="خزانچی لاگ ان / Treasurer Login"
              >
                <Lock className="w-4 h-4 text-amber-700" />
                <span>
                  {language === 'ur'
                    ? 'خزانچی لاگ ان (' + folderTitle + ')'
                    : language === 'hi'
                      ? 'ख़ज़ांची लॉगिन (' + folderTitle + ')'
                      : 'Treasurer Login (' + folderTitle + ')'}
                </span>
              </button>
            )}

            {/* PDF Report Button */}
            <button
              onClick={() => setIsPdfModalOpen(true)}
              className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title="پی ڈی ایف رپورٹ / PDF Report"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>{language === 'ur' ? 'پی ڈی ایف رپورٹ' : language === 'hi' ? 'पीडीएफ़ रिपोर्ट' : 'PDF Report'}</span>
            </button>

            {/* Offline Database Backup Export Button (Admin/Khazanchi) */}
            <button
              onClick={() => setIsExportModalOpen(true)}
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title="ڈیٹا بیک اپ (JSON / CSV Export)"
            >
              <HardDriveDownload className="w-4 h-4 text-emerald-400" />
              <span>{language === 'ur' ? 'ڈیٹا بیک اپ' : language === 'hi' ? 'डेटा बैकअप' : 'Backup Data'}</span>
            </button>

            {/* Monthly Sheet toggle if Muawineen */}
            {folder === 'muawineen' && onOpenMatrix && (
              <button
                onClick={onOpenMatrix}
                className="px-3.5 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4 text-indigo-600" />
                <span>{language === 'ur' ? 'ماہانہ وصولی شیٹ' : language === 'hi' ? 'महाना वसूली शीट' : 'Monthly Sheet'}</span>
              </button>
            )}

            {/* Add Income */}
            <button
              onClick={() => handleActionClick('income')}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>+ {language === 'ur' ? 'آمد درج کریں' : language === 'hi' ? 'आमद दर्ज करें' : 'Add Income'}</span>
            </button>

            {/* Add Expense */}
            <button
              onClick={() => handleActionClick('expense')}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-rose-600/20 transition-all cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>+ {language === 'ur' ? 'خرچ درج کریں' : language === 'hi' ? 'ख़र्च दर्ज करें' : 'Add Expense'}</span>
            </button>

          </div>
        </div>

        {/* 3 Prominent Stat Cards (Total Income, Total Expense, Net Balance) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5">
          
          {/* 1. Net Balance (कुल बाक़ी / کل میزان) */}
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/70 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                {language === 'ur' ? 'کل باقی رقم (میزان)' : language === 'hi' ? 'कुल बाक़ी (बैलेंस)' : 'Net Balance'}
              </span>
              <div className="p-2 rounded-lg bg-emerald-200 text-emerald-900">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <span className={`text-2xl sm:text-3xl font-black font-mono mt-2 block ${
              stats.netBalance >= 0 ? 'text-emerald-900' : 'text-rose-700'
            }`}>
              {formatMoney(stats.netBalance)}
            </span>
            <span className="text-[11px] text-emerald-700 font-medium mt-1 block">
              {stats.incomeCount + stats.expenseCount} {language === 'ur' ? 'مجموعی اندراجات' : language === 'hi' ? 'कुल प्रविष्टियां' : 'total records'}
            </span>
          </div>

          {/* 2. Total Income (कुल आमद / کل آمد) */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {language === 'ur' ? 'کل آمد' : language === 'hi' ? 'कुल आमद' : 'Total Income'}
              </span>
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 mt-2 block">
              +{formatMoney(stats.totalIncome)}
            </span>
            <span className="text-[11px] text-slate-500 font-medium mt-1 block">
              {stats.incomeCount} {language === 'ur' ? 'رسیدیں' : language === 'hi' ? 'रसीदें' : 'receipts'}
            </span>
          </div>

          {/* 3. Total Expense (कुल ख़र्च / کل خرچ) */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {language === 'ur' ? 'کل خرچ' : language === 'hi' ? 'कुल ख़र्च' : 'Total Expense'}
              </span>
              <div className="p-2 rounded-lg bg-rose-100 text-rose-800">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 mt-2 block">
              -{formatMoney(stats.totalExpense)}
            </span>
            <span className="text-[11px] text-slate-500 font-medium mt-1 block">
              {stats.expenseCount} {language === 'ur' ? 'واؤچرز' : language === 'hi' ? 'वाउचर्स' : 'vouchers'}
            </span>
          </div>

        </div>

      </div>

      {/* Monthly Financial Chart (Income vs Expense Visualizer via Recharts) */}
      {folder === 'jama_masjid' && (
        <MonthlyFinancialChart
          transactions={folderTransactions}
          language={language}
          formatMoney={formatMoney}
        />
      )}

      {/* Search and Advanced Date Range Filter Suite */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 space-y-4">
        
        {/* Row 1: Search Input, Type Toggle & Date Filter Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Search by Name, Phone, or Receipt No */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'ur' ? 'نام، فون نمبر یا رسید نمبر سے تلاش کریں...' : language === 'hi' ? 'नाम, फ़ोन नंबर या रसीद से खोजें...' : 'Search by name, phone or receipt...'}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl ps-10 pe-9 py-2.5 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 cursor-pointer"
                title="صاف کریں / Clear"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right Group: Type Toggle & Date Range Toggle */}
          <div className="flex items-center flex-wrap gap-2">
            
            {/* Toggle: All | Income | Expense */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filterType === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'ur' ? 'سب' : language === 'hi' ? 'सभी' : 'All'}
              </button>
              
              <button
                onClick={() => setFilterType('income')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filterType === 'income'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'ur' ? 'آمد' : language === 'hi' ? 'आमद' : 'Income'}
              </button>

              <button
                onClick={() => setFilterType('expense')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filterType === 'expense'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {language === 'ur' ? 'خرچ' : language === 'hi' ? 'ख़र्च' : 'Expense'}
              </button>
            </div>

            {/* Date Range Panel Toggle Button */}
            <button
              onClick={() => setShowDatePanel(!showDatePanel)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                startDate || endDate || showDatePanel
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
              title="تاریخی فلٹر / Date Filter"
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-700" />
              <span>
                {startDate && endDate 
                  ? `${startDate} ~ ${endDate}`
                  : startDate
                    ? `از ${startDate}`
                    : endDate
                      ? `تا ${endDate}`
                      : (language === 'ur' ? 'تاریخ فلٹر' : language === 'hi' ? 'तारीख़ फ़िल्टर' : 'Date Range')}
              </span>
              {(startDate || endDate) && (
                <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              )}
            </button>

            {/* Clear All Filters button if active */}
            {isAnyFilterActive && (
              <button
                onClick={handleResetFilters}
                className="px-2.5 py-2 text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                title="تمام فلٹرز صاف کریں / Reset all filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{language === 'ur' ? 'صاف کریں' : language === 'hi' ? 'हटाएं' : 'Reset'}</span>
              </button>
            )}

          </div>

        </div>

        {/* Row 2: Collapsible / Expandable Date Range Presets & Pickers */}
        {(showDatePanel || startDate || endDate) && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 animate-in fade-in duration-150">
            
            {/* Quick Presets */}
            <div className="flex items-center flex-wrap gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 me-1 flex items-center gap-1">
                <Filter className="w-3 h-3 text-slate-400" />
                {language === 'ur' ? 'مدت:' : language === 'hi' ? 'अवधि:' : 'Preset:'}
              </span>

              <button
                onClick={() => handleSelectPreset('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  datePreset === 'all' && !startDate && !endDate
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                {language === 'ur' ? 'تمام' : language === 'hi' ? 'सभी' : 'All'}
              </button>

              <button
                onClick={() => handleSelectPreset('today')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  datePreset === 'today'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                {language === 'ur' ? 'آج' : language === 'hi' ? 'आज' : 'Today'}
              </button>

              <button
                onClick={() => handleSelectPreset('this_month')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  datePreset === 'this_month'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                {language === 'ur' ? 'رواں ماہ' : language === 'hi' ? 'इस महीने' : 'This Month'}
              </button>

              <button
                onClick={() => handleSelectPreset('last_month')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  datePreset === 'last_month'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                {language === 'ur' ? 'گزشتہ ماہ' : language === 'hi' ? 'पिछले महीने' : 'Last Month'}
              </button>
            </div>

            {/* Custom Date Pickers (From Date & To Date) */}
            <div className="flex items-center flex-wrap gap-2 text-xs">
              <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1">
                <span className="text-slate-400 font-medium">{language === 'ur' ? 'از:' : language === 'hi' ? 'से:' : 'From:'}</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  className="bg-transparent font-mono text-slate-800 outline-none text-xs cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1">
                <span className="text-slate-400 font-medium">{language === 'ur' ? 'تا:' : language === 'hi' ? 'तक:' : 'To:'}</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => handleEndDateChange(e.target.value)}
                  className="bg-transparent font-mono text-slate-800 outline-none text-xs cursor-pointer"
                />
              </div>

              {(startDate || endDate) && (
                <button
                  onClick={() => { setStartDate(''); setEndDate(''); setDatePreset('all'); }}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                  title="تاریخ صاف کریں / Clear Dates"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>
        )}

        {/* Row 3: Active Filters Summary Banner (Instant Financial Feedback) */}
        {isAnyFilterActive && (
          <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center flex-wrap gap-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-200/80 text-emerald-900 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  {language === 'ur' 
                    ? `فلٹر شدہ نتائج: ${filteredStats.count} اندراجات` 
                    : language === 'hi' 
                      ? `फ़िल्टर परिणाम: ${filteredStats.count} प्रविष्टियां` 
                      : `Filtered results: ${filteredStats.count} entries`}
                </span>
              </span>

              <span className="font-bold text-slate-700">
                {language === 'ur' ? 'آمد:' : language === 'hi' ? 'आमद:' : 'Income:'}{' '}
                <span className="font-mono text-emerald-700 font-black">+₹{filteredStats.income.toLocaleString('en-IN')}</span>
              </span>

              <span className="font-bold text-slate-700">
                {language === 'ur' ? 'خرچ:' : language === 'hi' ? 'ख़र्च:' : 'Expense:'}{' '}
                <span className="font-mono text-rose-600 font-black">-₹{filteredStats.expense.toLocaleString('en-IN')}</span>
              </span>

              <span className="font-bold text-slate-800">
                {language === 'ur' ? 'میزان:' : language === 'hi' ? 'बैलेंस:' : 'Balance:'}{' '}
                <span className={`font-mono font-black ${filteredStats.balance >= 0 ? 'text-emerald-900' : 'text-rose-700'}`}>
                  ₹{filteredStats.balance.toLocaleString('en-IN')}
                </span>
              </span>
            </div>

            <button
              onClick={handleResetFilters}
              className="text-emerald-800 hover:text-emerald-950 font-bold underline cursor-pointer"
            >
              {language === 'ur' ? 'تمام فلٹرز صاف کریں' : language === 'hi' ? 'फ़िल्टर हटाएं' : 'Reset all filters'}
            </button>
          </div>
        )}

      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 text-start">{language === 'ur' ? 'نوعیت' : language === 'hi' ? 'प्रकार' : 'Type'}</th>
                <th className="py-3 px-4 text-start">{language === 'ur' ? 'تاریخ' : language === 'hi' ? 'तारीख़' : 'Date'}</th>
                <th className="py-3 px-4 text-start">{language === 'ur' ? 'نام' : language === 'hi' ? 'نام' : 'Name'}</th>
                <th className="py-3 px-4 text-start">{language === 'ur' ? 'فون نمبر' : language === 'hi' ? 'फ़ोन नंबर' : 'Phone'}</th>
                <th className="py-3 px-4 text-start">{language === 'ur' ? 'رقم' : language === 'hi' ? 'रक़म' : 'Amount'} (INR)</th>
                <th className="py-3 px-4 text-end">{language === 'ur' ? 'اقدامات' : language === 'hi' ? 'कार्रवाई' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Search className="w-8 h-8 text-slate-300" />
                      <p className="text-sm font-bold text-slate-600">
                        {isAnyFilterActive
                          ? (language === 'ur' ? 'مطلوبہ تلاش یا تاریخ کے مطابق کوئی اندراج نہیں ملا' : language === 'hi' ? 'सर्च या तारीख़ के अनुसार कोई प्रविष्टि नहीं मिली' : 'No entries match your search/filter')
                          : (language === 'ur' ? 'کوئی اندراج موجود نہیں' : language === 'hi' ? 'कोई प्रविष्टि मौजूद नहीं' : 'No entries found')}
                      </p>
                      {isAnyFilterActive && (
                        <button
                          onClick={handleResetFilters}
                          className="mt-1 px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
                        >
                          {language === 'ur' ? 'تمام فلٹرز صاف کریں' : language === 'hi' ? 'फ़िल्टर हटाएं' : 'Reset Filters'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredList.map((tx) => {
                  const isInc = tx.type === 'income';
                  const amt = Number(tx.amount || 0);

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      
                      {/* Type Badge */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          isInc ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {isInc ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                          {isInc 
                            ? (language === 'ur' ? 'آمد' : language === 'hi' ? 'आमद' : 'Income')
                            : (language === 'ur' ? 'خرچ' : language === 'hi' ? 'ख़र्च' : 'Expense')}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-slate-600 font-mono">
                        {tx.date}
                      </td>

                      {/* Name */}
                      <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">
                        {tx.donorOrPayeeName}
                      </td>

                      {/* Phone (optional) */}
                      <td className="py-3.5 px-4 font-mono text-slate-600">
                        {tx.phone ? (
                          <div className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{tx.phone}</span>
                          </div>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>

                      {/* Amount (INR) */}
                      <td className={`py-3.5 px-4 font-mono font-black text-sm ${
                        isInc ? 'text-emerald-700' : 'text-rose-600'
                      }`}>
                        {isInc ? '+' : '-'}₹ {amt.toLocaleString('en-IN')}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-end">
                        <div className="flex items-center justify-end gap-1">
                          
                          {/* Print Receipt / Voucher */}
                          <button
                            onClick={() => onOpenReceipt(tx)}
                            className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title={isInc ? 'رسید / Receipt' : 'واؤچر / Voucher'}
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {/* WhatsApp Share */}
                          <button
                            onClick={() => handleWhatsAppShare(tx)}
                            className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title="WhatsApp"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>

                          {isFolderLoggedIn && (
                            <>
                              <button
                                onClick={() => onOpenEntryModal(tx.type, tx)}
                                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                                title="ترمیم / Edit"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              
                              <button
                                onClick={() => handleDelete(tx)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title="حذف / Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}

                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PDF Report Modal (receives filteredList if filtered, else full folderTransactions) */}
      <PdfReportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        folder={folder}
        transactions={isAnyFilterActive ? filteredList : folderTransactions}
      />

      {/* Khazanchi Login Modal (specific to this folder: Jama Masjid or Muawineen) */}
      <KhazanchiLoginModal
        isOpen={isLoginModalOpen}
        folder={folder}
        onClose={() => {
          setIsLoginModalOpen(false);
          setPendingAction(null);
        }}
        onSuccess={() => {
          if (pendingAction) {
            onOpenEntryModal(pendingAction);
            setPendingAction(null);
          }
        }}
      />

      {/* Sadar Security Master Modal */}
      <SadarSecurityModal
        isOpen={isSadarModalOpen}
        onClose={() => setIsSadarModalOpen(false)}
      />

      {/* Database Backup Export Modal */}
      <DataExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        transactions={folderTransactions}
        folder={folder}
        language={language}
        formatMoney={formatMoney}
      />

    </div>
  );
};
