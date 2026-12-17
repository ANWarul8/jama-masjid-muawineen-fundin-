import React, { useState, useMemo } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Transaction, FolderType } from '../types';
import { PdfReportModal, PdfReportScope } from './PdfReportModal';
import { KhazanchiLoginModal } from './KhazanchiLoginModal';
import { SadarSecurityModal } from './SadarSecurityModal';
import { DataExportModal } from './DataExportModal';
import { MonthlyFinancialChart } from './MonthlyFinancialChart';
import { EditFolderTitleModal } from './EditFolderTitleModal';
import { FolderTrashModal } from './FolderTrashModal';
import { 
  MONTHS, 
  MONTH_MAP, 
  formatPeriodLabel, 
  getPreviousMonthString, 
  getNextMonthString 
} from '../lib/periodHelper';
import { openShareUrl } from '../lib/shareHelper';
import { 
  Building2, 
  HeartHandshake, 
  GraduationCap,
  ArrowDownLeft, 
  ArrowUpRight, 
  Wallet, 
  Search, 
  Printer, 
  Share2, 
  Edit2, 
  Edit3,
  Trash2, 
  Phone,
  CalendarCheck,
  HardDriveDownload,
  Lock,
  Download,
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
  RotateCcw,
  Filter,
  CheckCircle2,
  ShieldCheck,
  Crown,
  Eye,
  KeyRound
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
    deletedTransactions,
    deleteTransaction, 
    formatMoney, 
    language, 
    currency, 
    isAdmin,
    isKhazanchi,
    isMemberReadOnly,
    isDeveloper,
    currentMember,
    rbacTier,
    moduleUnlock,
    canEditFolder,
    lockModuleSession,
    lockFolder,
    logoutFolderKhazanchi,
    isSadar,
    formatLocalizedText,
    getLocalizedCategory,
    getFolderTitle
  } = useMosque();

  // Current system date values for defaults
  const currentDate = useMemo(() => new Date(), []);
  const currentYear = currentDate.getFullYear();
  const currentMonthStr = String(currentDate.getMonth() + 1).padStart(2, '0');

  // Month & Year Grouping and Navigation State
  const [periodMode, setPeriodMode] = useState<'month' | 'all'>('month');
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);

  // Active period string: 'YYYY-MM' or 'all'
  const activePeriodString = useMemo(() => {
    return periodMode === 'all' ? 'all' : `${selectedYear}-${selectedMonth}`;
  }, [periodMode, selectedYear, selectedMonth]);

  // Filter and search states
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [showDatePanel, setShowDatePanel] = useState<boolean>(false);

  // Modals state
  const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);
  const [pdfModalScope, setPdfModalScope] = useState<PdfReportScope>('month');
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [isSadarModalOpen, setIsSadarModalOpen] = useState<boolean>(false);
  const [isEditTitleModalOpen, setIsEditTitleModalOpen] = useState<boolean>(false);
  const [isTrashModalOpen, setIsTrashModalOpen] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<
    | { kind: 'income' | 'expense' }
    | { kind: 'edit'; tx: Transaction }
    | { kind: 'delete'; tx: Transaction }
    | { kind: 'edit_title' | 'backup' | 'trash' }
    | null
  >(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isFolderLoggedIn = canEditFolder(folder);
  const isMadrasa = folder === 'madrasa_nizamia';

  const folderTrashCount = useMemo(() => {
    return deletedTransactions.filter((item) => {
      const resolved =
        item.originalFolder ||
        item.folder ||
        (item.category?.startsWith('cat_madrasa_')
          ? 'madrasa_nizamia'
          : item.muawinId || item.category === 'cat_muawin_pledge'
            ? 'muawineen'
            : 'jama_masjid');
      return resolved === folder;
    }).length;
  }, [deletedTransactions, folder]);

  // Filter transactions belonging to this folder safely
  const folderTransactions = useMemo(() => {
    return transactions.filter(tx => {
      if (tx.folder) {
        return tx.folder === folder;
      }
      // fallback for legacy/initial seed records (never leak untagged records into Madrasa)
      if (folder === 'madrasa_nizamia') {
        return false;
      } else if (folder === 'muawineen') {
        return !!tx.muawinId || tx.category === 'cat_muawin_pledge';
      } else {
        return !tx.muawinId && tx.category !== 'cat_muawin_pledge';
      }
    });
  }, [transactions, folder]);

  // Clear secondary date-range filters when switching accounting months to prevent accidental empty intersections
  const clearSecondaryDateFilter = () => {
    setStartDate('');
    setEndDate('');
    setDatePreset('all');
  };

  // Month navigation helpers
  const handlePrevMonth = () => {
    setPeriodMode('month');
    clearSecondaryDateFilter();
    const currentStr = `${selectedYear}-${selectedMonth}`;
    const prev = getPreviousMonthString(currentStr);
    const [y, m] = prev.split('-');
    setSelectedYear(parseInt(y, 10));
    setSelectedMonth(m);
  };

  const handleNextMonth = () => {
    setPeriodMode('month');
    clearSecondaryDateFilter();
    const currentStr = `${selectedYear}-${selectedMonth}`;
    const next = getNextMonthString(currentStr);
    const [y, m] = next.split('-');
    setSelectedYear(parseInt(y, 10));
    setSelectedMonth(m);
  };

  const handleResetToCurrentMonth = () => {
    setPeriodMode('month');
    clearSecondaryDateFilter();
    setSelectedYear(currentYear);
    setSelectedMonth(currentMonthStr);
  };

  // Generate Year options around current year (e.g. 2023 - 2028)
  const availableYears = useMemo(() => {
    const years: number[] = [];
    for (let y = currentYear - 3; y <= currentYear + 2; y++) {
      years.push(y);
    }
    // Also include any years present in historical data if outside range
    folderTransactions.forEach(tx => {
      if (tx.date && tx.date.length >= 4) {
        const y = parseInt(tx.date.slice(0, 4), 10);
        if (!isNaN(y) && !years.includes(y)) {
          years.push(y);
        }
      }
    });
    return years.sort((a, b) => a - b);
  }, [currentYear, folderTransactions]);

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

  // Preset Date Calculator (keeps month navigation & date range in sync without empty cross-month intersections)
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
      setPeriodMode('month');
      setSelectedYear(now.getFullYear());
      setSelectedMonth(String(now.getMonth() + 1).padStart(2, '0'));
      setStartDate(todayStr);
      setEndDate(todayStr);
      return;
    }

    if (preset === 'this_month') {
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      setPeriodMode('month');
      setSelectedYear(y);
      setSelectedMonth(m);
      setStartDate('');
      setEndDate('');
      return;
    }

    if (preset === 'last_month') {
      const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const y = prevDate.getFullYear();
      const m = String(prevDate.getMonth() + 1).padStart(2, '0');
      setPeriodMode('month');
      setSelectedYear(y);
      setSelectedMonth(m);
      setStartDate('');
      setEndDate('');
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

  // Check if any secondary filter is active
  const isAnyFilterActive = 
    searchQuery.trim() !== '' || 
    filterType !== 'all' || 
    startDate !== '' || 
    endDate !== '';

  // Filter transactions belonging to the selected Month & Year (or all if periodMode is 'all')
  const periodTransactions = useMemo(() => {
    return folderTransactions.filter(tx => {
      if (periodMode === 'all') return true;
      const targetPrefix = `${selectedYear}-${selectedMonth}`;
      return tx.date && tx.date.startsWith(targetPrefix);
    });
  }, [folderTransactions, periodMode, selectedYear, selectedMonth]);

  // Standalone period totals (strictly isolated per month — starts fresh at 0 with zero carry-forward)
  const periodStats = useMemo(() => {
    let income = 0;
    let expense = 0;

    periodTransactions.forEach(tx => {
      const amt = Number(tx.amount || 0);
      if (tx.type === 'income') {
        income += amt;
      } else {
        expense += amt;
      }
    });

    const netBalance = income - expense;

    return {
      income,
      expense,
      netBalance,
      incomeCount: periodTransactions.filter(t => t.type === 'income').length,
      expenseCount: periodTransactions.filter(t => t.type === 'expense').length,
      totalCount: periodTransactions.length
    };
  }, [periodTransactions]);

  // Filtered rows by type, custom date range, and search query within the selected period
  const filteredList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    const list = periodTransactions.filter(tx => {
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

      // 3. Search query match (by donor/payee name, phone, item/saman, receipt/ticket number, category, or notes)
      if (q) {
        const name = (tx.donorOrPayeeName || '').toLowerCase();
        const phone = (tx.phone || '').toLowerCase();
        const item = (tx.itemName || '').toLowerCase();
        const rec = (tx.receiptOrVoucherNo || '').toLowerCase();
        const cat = (tx.category || '').toLowerCase();
        const catLoc = (tx.category ? getLocalizedCategory(tx.category) : '').toLowerCase();
        const notes = (tx.notes || '').toLowerCase();

        const matchSearch =
          name.includes(q) ||
          phone.includes(q) ||
          item.includes(q) ||
          rec.includes(q) ||
          cat.includes(q) ||
          catLoc.includes(q) ||
          notes.includes(q);
        if (!matchSearch) return false;
      }

      return true;
    });

    // Chronological order (date ascending, then createdAt ascending for entry order, then id) for proper ledger running balance
    return [...list].sort((a, b) => {
      const dateA = a.date || '';
      const dateB = b.date || '';
      if (dateA !== dateB) return dateA.localeCompare(dateB);
      const createdA = a.createdAt || '';
      const createdB = b.createdAt || '';
      if (createdA !== createdB) return createdA.localeCompare(createdB);
      return (a.id || '').localeCompare(b.id || '');
    });
  }, [periodTransactions, filterType, searchQuery, startDate, endDate, getLocalizedCategory]);

  // Rows with running balance strictly starting fresh from 0 (no previous-month carry-forward)
  const rowsWithBalance = useMemo(() => {
    let running = 0;
    return filteredList.map((tx, idx) => {
      const amt = Number(tx.amount || 0);
      if (tx.type === 'income') {
        running += amt;
      } else {
        running -= amt;
      }
      return {
        ...tx,
        runningBalance: running,
        serialIndex: idx + 1
      };
    });
  }, [filteredList]);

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

  const requestUnlockFor = (
    action:
      | { kind: 'income' | 'expense' }
      | { kind: 'edit'; tx: Transaction }
      | { kind: 'delete'; tx: Transaction }
      | { kind: 'edit_title' | 'backup' | 'trash' }
  ) => {
    setPendingAction(action);
    setIsLoginModalOpen(true);
  };

  const handleDelete = async (tx: Transaction) => {
    if (!isFolderLoggedIn) {
      requestUnlockFor({ kind: 'delete', tx });
      return;
    }
    if (confirmDeleteId !== tx.id) {
      setConfirmDeleteId(tx.id);
      return;
    }
    setConfirmDeleteId(null);
    await deleteTransaction(tx.id);
  };

  const handleWhatsAppShare = (tx: Transaction) => {
    const isInc = tx.type === 'income';
    const folderName = getFolderTitle(folder);
    const amt = Number(tx.amount || 0);
    const cleanItem = (tx.itemName || '').trim();

    let msg = '';
    if (isMadrasa) {
      const amountLine = amt > 0 ? `%0Aرقم: INR ${amt.toLocaleString('en-IN')}` : '';
      const itemLine = cleanItem ? `%0Aسامان: ${cleanItem}` : '';
      msg = isInc
        ? `السلام علیکم!%0A${folderName} رسید:%0Aنام: ${tx.donorOrPayeeName}${amountLine}${itemLine}%0Aتاریخ: ${tx.date}%0Aجَزَاكُمُ اللَّهُ خَيْرًا`
        : `واؤچر ادائیگی (${folderName}):%0Aنام: ${tx.donorOrPayeeName}${amountLine}${itemLine}%0Aتاریخ: ${tx.date}`;
    } else {
      msg = isInc
        ? `السلام علیکم!%0A${folderName} رسید:%0Aنام: ${tx.donorOrPayeeName}%0Aرقم: INR ${tx.amount}%0Aتاریخ: ${tx.date}%0Aرسید نمبر: ${tx.receiptOrVoucherNo}%0Aجَزَاكُمُ اللَّهُ خَيْرًا`
        : `واؤچر ادائیگی (${folderName}):%0Aنام: ${tx.donorOrPayeeName}%0Aرقم: INR ${tx.amount}%0Aتاریخ: ${tx.date}%0Aواؤچر: ${tx.receiptOrVoucherNo}`;
    }

    const phone = tx.phone ? tx.phone.replace(/[^0-9]/g, '') : '';
    const url = phone ? `https://wa.me/${phone}?text=${msg}` : `https://wa.me/?text=${msg}`;
    void openShareUrl(url, decodeURIComponent(msg));
  };

  const handleActionClick = (type: 'income' | 'expense') => {
    if (!isFolderLoggedIn) {
      requestUnlockFor({ kind: type });
      return;
    }
    onOpenEntryModal(type);
  };

  // Dynamic customized folder title
  const folderTitle = getFolderTitle(folder);

  return (
    <div className="space-y-8">
      
      {/* Top Banner with Automatic Calculation Math Cards */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
        
        {/* Title & Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-5 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md ${
              folder === 'madrasa_nizamia'
                ? 'bg-amber-700 shadow-amber-700/20'
                : folder === 'muawineen' 
                  ? 'bg-indigo-600 shadow-indigo-600/20' 
                  : 'bg-emerald-700 shadow-emerald-700/20'
            }`}>
              {folder === 'madrasa_nizamia' ? (
                <GraduationCap className="w-6 h-6" />
              ) : folder === 'muawineen' ? (
                <HeartHandshake className="w-6 h-6" />
              ) : (
                <Building2 className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  {folderTitle}
                </h2>
                {isFolderLoggedIn && (
                  <button
                    onClick={() => setIsEditTitleModalOpen(true)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer border border-transparent hover:border-emerald-200"
                    title={language === 'ur' ? 'عنوان ایڈٹ کریں (صرف لاگ ان)' : 'Edit Folder Title'}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'ur' 
                  ? 'آمد و خرچ کا لائیو حساب کتاب اور خودکار کل میزان' 
                  : language === 'hi' 
                    ? 'आमद व ख़र्च का लाइव हिसाब एवं ऑटोमैटिक कुल बाक़ी' 
                    : 'Live Income & Expense Ledger with Automatic Balance'}
              </p>
            </div>
          </div>

          {/* Action Buttons & Module RBAC Status */}
          <div className="flex items-center flex-wrap gap-2">
            {/* Role Access Indicator / On-Demand Module Unlock Trigger */}
            {isFolderLoggedIn ? (
              <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl text-xs font-bold text-emerald-800 shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>
                  {rbacTier === 'admin' || isDeveloper
                    ? (language === 'ur' ? 'ایڈمن (مکمل نظام اختیار)' : language === 'hi' ? 'एडमिन (पूर्ण सिस्टम अधिकार)' : 'Admin (Full System Access)')
                    : rbacTier === 'sadar' || isSadar
                      ? (language === 'ur' ? 'صدر (تمام کھاتے فعال)' : language === 'hi' ? 'सदर (सभी मॉड्यूल सक्रिय)' : 'Sadar (All Modules Active)')
                      : (language === 'ur' ? 'خزانچی (اس ماڈیول میں ایڈٹ فعال)' : language === 'hi' ? 'ख़ज़ांची (इस मॉड्यूल में एडिट सक्रिय)' : 'Khazanchi (Module Edit Active)')}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                className="min-h-[42px] flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-300 px-3.5 py-2 rounded-xl text-xs font-black text-amber-950 transition-colors cursor-pointer"
              >
                <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  {rbacTier === 'khazanchi'
                    ? language === 'ur'
                      ? 'صرف مطالعہ — اس ماڈیول کی آئی ڈی سے اَن لاک کریں'
                      : language === 'hi'
                        ? 'रीड-ओनली — इस मॉड्यूल की आईडी से अनलॉक करें'
                        : 'Read-Only — Unlock This Module (ID & Password)'
                    : language === 'ur'
                      ? 'صرف مطالعہ — ایڈٹ کے لیے آئی ڈی و پاس ورڈ درج کریں'
                      : language === 'hi'
                        ? 'रीड-ओनली — जोड़ने/संपादन हेतु मॉड्यूल अनलॉक करें'
                        : 'Read-Only — Unlock with Module ID & Password'}
                </span>
              </button>
            )}

            {/* Lock Module Session Button (only when currently unlocked) */}
            {isFolderLoggedIn && (
              <button
                type="button"
                onClick={() => {
                  if (moduleUnlock) {
                    lockModuleSession();
                  } else {
                    lockFolder(folder);
                  }
                }}
                className="min-h-[42px] px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer border border-slate-200"
                title={language === 'ur' ? 'ماڈیول لاک کریں' : language === 'hi' ? 'मॉड्यूल लॉक करें' : 'Lock Module'}
              >
                <Lock className="w-3.5 h-3.5 text-slate-600" />
                <span>{language === 'ur' ? 'لاک کریں' : language === 'hi' ? 'लॉक करें' : 'Lock'}</span>
              </button>
            )}

            {/* Monthly Print / PDF Report Button (Read-Only safe) */}
            <button
              type="button"
              onClick={() => {
                setPdfModalScope('month');
                setIsPdfModalOpen(true);
              }}
              className="min-h-[42px] px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs whitespace-nowrap shrink-0"
              title={language === 'ur' ? 'ماہانہ پرنٹ / پی ڈی ایف رپورٹ' : language === 'hi' ? 'मासिक प्रिंट / पीडीएफ़ रिपोर्ट' : 'Monthly Print & PDF Report'}
            >
              <Printer className="w-4 h-4 text-emerald-700" />
              <span>{language === 'ur' ? 'ماہانہ پرنٹ' : language === 'hi' ? 'मासिक प्रिंट' : 'Monthly Print'}</span>
            </button>

            {/* All Print (Month-by-Month Grouped Sections) Button (Read-Only safe) */}
            <button
              type="button"
              onClick={() => {
                setPdfModalScope('all');
                setIsPdfModalOpen(true);
              }}
              className="min-h-[42px] px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs whitespace-nowrap shrink-0"
              title={language === 'ur' ? 'تمام مہینوں کا ماہ وار مکمل پرنٹ / PDF' : language === 'hi' ? 'सभी महीनों का माहवार संपूर्ण प्रिंट / PDF' : 'All Months Print & PDF (Month-by-Month)'}
            >
              <Printer className="w-4 h-4 text-emerald-700" />
              <span>{language === 'ur' ? 'آل پرنٹ (مکمل)' : language === 'hi' ? 'ऑल प्रिंट (सभी)' : 'All Print'}</span>
            </button>

            {/* Backup & Trash (Authorized Editors) */}
            {isFolderLoggedIn && (
              <>
                <button
                  onClick={() => setIsExportModalOpen(true)}
                  className="min-h-[42px] px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs whitespace-nowrap shrink-0"
                  title="ڈیٹا بیک اپ (JSON / CSV Export)"
                >
                  <HardDriveDownload className="w-4 h-4 text-emerald-400" />
                  <span>{language === 'ur' ? 'ڈیٹا بیک اپ' : language === 'hi' ? 'डेटा बैकअप' : 'Backup Data'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsTrashModalOpen(true)}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs border whitespace-nowrap shrink-0 ${
                    folderTrashCount > 0
                      ? 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                  title={language === 'ur' ? 'حذف شدہ انٹریاں دیکھیں اور بحال کریں' : language === 'hi' ? 'डिलीट एंट्री देखें और रिस्टोर करें' : 'View & Restore Deleted Entries'}
                >
                  <Trash2 className={`w-4 h-4 ${folderTrashCount > 0 ? 'text-amber-700' : 'text-slate-500'}`} />
                  <span>
                    {language === 'ur' ? 'ٹریش / بحالی' : language === 'hi' ? 'ट्रैश / रिस्टोर' : 'Trash'}
                  </span>
                  <span className="font-mono tabular-nums font-black">({folderTrashCount})</span>
                </button>
              </>
            )}

            {/* Add Income & Add Expense Buttons — Always clickable; prompt Module ID & Password if locked */}
            <button
              type="button"
              onClick={() => handleActionClick('income')}
              className="min-h-[42px] px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              {!isFolderLoggedIn && <Lock className="w-3.5 h-3.5 text-emerald-100" />}
              <ArrowDownLeft className="w-4 h-4" />
              <span>+ {language === 'ur' ? 'آمد درج کریں' : language === 'hi' ? 'आमद दर्ज करें' : 'Add Income'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleActionClick('expense')}
              className="min-h-[42px] px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-rose-600/20 transition-all cursor-pointer"
            >
              {!isFolderLoggedIn && <Lock className="w-3.5 h-3.5 text-rose-100" />}
              <ArrowUpRight className="w-4 h-4" />
              <span>+ {language === 'ur' ? 'خرچ درج کریں' : language === 'hi' ? 'ख़र्च दर्ज करें' : 'Add Expense'}</span>
            </button>
          </div>
        </div>

        {/* Month & Year Navigation and Selection Control Bar */}
        <div className="mt-6 bg-slate-50/90 border border-slate-200/90 rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center flex-wrap gap-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs sm:text-sm">
              <CalendarDays className="w-4 h-4 text-emerald-700" />
              <span>{language === 'ur' ? 'حساب کتاب کی مدت:' : language === 'hi' ? 'लेखा अवधि:' : 'Accounting Period:'}</span>
            </div>

            {/* Prev Month button */}
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 transition cursor-pointer shadow-2xs"
              title={language === 'ur' ? 'پچھلا مہینہ' : language === 'hi' ? 'पिछला महीना' : 'Previous Month'}
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>

            {/* Month Selector Dropdown */}
            <select
              value={selectedMonth}
              onChange={(e) => {
                setPeriodMode('month');
                clearSecondaryDateFilter();
                setSelectedMonth(e.target.value);
              }}
              className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-2xs"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {language === 'ur' ? m.ur : language === 'hi' ? m.hi : m.en}
                </option>
              ))}
            </select>

            {/* Year Selector Dropdown */}
            <select
              value={selectedYear}
              onChange={(e) => {
                setPeriodMode('month');
                clearSecondaryDateFilter();
                setSelectedYear(parseInt(e.target.value, 10));
              }}
              className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-2xs"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            {/* Next Month button */}
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 transition cursor-pointer shadow-2xs"
              title={language === 'ur' ? 'اگلا مہینہ' : language === 'hi' ? 'अगला महीना' : 'Next Month'}
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>

            {/* Clean unboxed active period indicator */}
            <span className="text-xs sm:text-sm font-black text-emerald-900 ps-1">
              {formatPeriodLabel(activePeriodString, language)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick "This Month" Button */}
            <button
              type="button"
              onClick={handleResetToCurrentMonth}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer whitespace-nowrap shrink-0 ${
                periodMode === 'month' && selectedYear === currentYear && selectedMonth === currentMonthStr
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {language === 'ur' ? 'رواں ماہ' : language === 'hi' ? 'चालू महीना' : 'This Month'}
            </button>

            {/* Optional "All Time" Toggle Button */}
            <button
              type="button"
              onClick={() => {
                clearSecondaryDateFilter();
                setPeriodMode(periodMode === 'all' ? 'month' : 'all');
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer whitespace-nowrap shrink-0 ${
                periodMode === 'all'
                  ? 'bg-indigo-700 text-white border-indigo-700 shadow-xs'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {language === 'ur' ? 'تمام ریکارڈز (All)' : language === 'hi' ? 'सम्पूर्ण रिकॉर्ड (All)' : 'All Time'}
            </button>
          </div>
        </div>

        {/* 3 Standalone Stat Cards (Fresh ₹0 Start per Month — Zero Carry-Forward) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5">

          {/* 1. Month Income (ماہانہ آمد / मासिक आमद) */}
          <div className="p-4 sm:p-5 rounded-2xl border border-emerald-200 bg-emerald-50/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900">
                {periodMode === 'all'
                  ? (language === 'ur' ? 'کل موصولہ آمد (تمام مہینے)' : language === 'hi' ? 'कुल आमदनी (सभी महीने)' : 'Total Income (All Time)')
                  : (language === 'ur' ? 'اس مہینے کی آمد' : language === 'hi' ? 'इस महीने की आमदनी' : 'Month Income')}
              </span>
              <div className="p-2 rounded-lg bg-emerald-200/80 text-emerald-900">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
            </div>
            <span className="text-xl sm:text-2xl font-black font-mono tabular-nums text-emerald-800 mt-2 block">
              +{formatMoney(periodStats.income)}
            </span>
            <span className="text-[11px] text-emerald-800/80 font-medium mt-1 block">
              {periodStats.incomeCount} {language === 'ur' ? 'رسیدیں' : language === 'hi' ? 'रसीदें' : 'receipts'}
            </span>
          </div>

          {/* 2. Month Expense (ماہانہ خرچ / मासिक ख़र्च) */}
          <div className="p-4 sm:p-5 rounded-2xl border border-rose-200 bg-rose-50/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-900">
                {periodMode === 'all'
                  ? (language === 'ur' ? 'کل مصارف و خرچ (تمام مہینے)' : language === 'hi' ? 'कुल ख़र्च (सभी महीने)' : 'Total Expense (All Time)')
                  : (language === 'ur' ? 'اس مہینے کا خرچ' : language === 'hi' ? 'इस महीने का ख़र्च' : 'Month Expense')}
              </span>
              <div className="p-2 rounded-lg bg-rose-200/80 text-rose-900">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
            <span className="text-xl sm:text-2xl font-black font-mono tabular-nums text-rose-700 mt-2 block">
              -{formatMoney(periodStats.expense)}
            </span>
            <span className="text-[11px] text-rose-700/80 font-medium mt-1 block">
              {periodStats.expenseCount} {language === 'ur' ? 'واؤچرز' : language === 'hi' ? 'वाउचर्स' : 'vouchers'}
            </span>
          </div>

          {/* 3. Standalone Month Net Balance (Fresh ₹0 Start — Income - Expense) */}
          <div className="p-4 sm:p-5 rounded-2xl border-2 border-emerald-300 bg-emerald-100/65">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-950">
                {periodMode === 'all'
                  ? (language === 'ur' ? 'مجموعی باقی رقم (تمام مہینے)' : language === 'hi' ? 'कुल बाक़ी (सभी महीने)' : 'All-Time Net Balance')
                  : (language === 'ur' ? 'اس مہینے کا باقی میزان' : language === 'hi' ? 'इस महीने का बाक़ी बैलेंस' : 'Month Net Balance')}
              </span>
              <div className="p-2 rounded-lg bg-emerald-700 text-white">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <span className={`text-xl sm:text-2xl font-black font-mono tabular-nums mt-2 block ${
              periodStats.netBalance >= 0 ? 'text-emerald-950' : 'text-rose-700'
            }`}>
              {formatMoney(periodStats.netBalance)}
            </span>
            <span className="text-[11px] text-emerald-900 font-medium mt-1 block">
              {periodMode === 'all'
                ? (language === 'ur' ? 'کل آمد − کل خرچ' : language === 'hi' ? 'कुल आमद − कुल ख़र्च' : 'Total Income − Total Expense')
                : (language === 'ur'
                    ? 'الگ ماہانہ حساب · صفر (₹0) سے شروع'
                    : language === 'hi'
                      ? 'अलग मासिक हिसाब · शून्य (₹0) से शुरू'
                      : 'Standalone month · Starts fresh at ₹0')}
            </span>
          </div>

        </div>

      </div>

      {/* Monthly Financial Chart (Income vs Expense Visualizer via Recharts) */}
      <MonthlyFinancialChart
        transactions={folderTransactions}
        language={language}
        formatMoney={formatMoney}
        folderTitle={folderTitle}
      />

      {/* Search and Advanced Date Range Filter Suite */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-7 space-y-5">
        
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
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 text-start w-10">#</th>
                <th className="py-3.5 px-4 text-start">{language === 'ur' ? 'نوعیت' : language === 'hi' ? 'प्रकार' : 'Type'}</th>
                <th className="py-3.5 px-4 text-start">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{language === 'ur' ? 'تاریخ (لازمی)' : language === 'hi' ? 'तारीख़ (अनिवार्य)' : 'Date (Mandatory)'}</span>
                  </div>
                </th>
                <th className="py-3.5 px-4 text-start">{language === 'ur' ? 'نام' : language === 'hi' ? 'नाम' : 'Name'}</th>
                <th className="py-3.5 px-4 text-start">{language === 'ur' ? 'فون نمبر' : language === 'hi' ? 'फ़ोन नंबर' : 'Phone'}</th>
                {isMadrasa && (
                  <th className="py-3.5 px-4 text-start">{language === 'ur' ? 'سامان' : language === 'hi' ? 'सामान' : 'Saman'}</th>
                )}
                <th className="py-3.5 px-4 text-start">{language === 'ur' ? 'رقم' : language === 'hi' ? 'रक़म' : 'Amount'} (INR)</th>
                <th className="py-3.5 px-4 text-start">{language === 'ur' ? 'بقایا میزان' : language === 'hi' ? 'बाक़ी बैलेंस' : 'Running Balance'} (INR)</th>
                <th className="py-3.5 px-4 text-end">{language === 'ur' ? 'اقدامات' : language === 'hi' ? 'कार्रवाई' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rowsWithBalance.length === 0 ? (
                <tr>
                  <td colSpan={isMadrasa ? 9 : 8} className="py-12 text-center text-slate-400 font-medium">
                    <div className="flex flex-col items-center justify-center gap-2.5">
                      <CalendarDays className="w-8 h-8 text-slate-300" />
                      <p className="text-sm font-bold text-slate-700">
                        {isAnyFilterActive
                          ? (language === 'ur' ? 'مطلوبہ تلاش یا تاریخ کے مطابق کوئی اندراج نہیں ملا' : language === 'hi' ? 'सर्च या तारीख़ के अनुसार कोई प्रविष्टि नहीं मिली' : 'No entries match your search/filter')
                          : (language === 'ur'
                              ? `${formatPeriodLabel(activePeriodString, language)} میں ابھی کوئی اندراج نہیں ہے (بیلنس ₹0)`
                              : language === 'hi'
                                ? `${formatPeriodLabel(activePeriodString, language)} में अभी कोई प्रविष्टि नहीं है (बैलेंस ₹0)`
                                : `No entries recorded for ${formatPeriodLabel(activePeriodString, language)} yet (Balance ₹0)`)}
                      </p>
                      {isAnyFilterActive ? (
                        <button
                          onClick={handleResetFilters}
                          className="mt-1 px-3.5 py-2 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors cursor-pointer"
                        >
                          {language === 'ur' ? 'تمام فلٹرز صاف کریں' : language === 'hi' ? 'फ़िल्टर हटाएं' : 'Reset Filters'}
                        </button>
                      ) : (
                        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleActionClick('income')}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                            <span>+ {language === 'ur' ? 'آمد درج کریں' : language === 'hi' ? 'आमद दर्ज करें' : 'Add Income'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleActionClick('expense')}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            <span>+ {language === 'ur' ? 'خرچ درج کریں' : language === 'hi' ? 'ख़र्च दर्ज करें' : 'Add Expense'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                rowsWithBalance.map((tx) => {
                  const isInc = tx.type === 'income';
                  const amt = Number(tx.amount || 0);

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      
                      {/* Serial Number */}
                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-400 font-bold">
                        {tx.serialIndex}
                      </td>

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

                      {/* Mandatory Date with Calendar Icon */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 font-mono text-slate-800 font-bold">
                          <Calendar className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>{tx.date}</span>
                        </div>
                      </td>

                      {/* Name (clean only for Madrasa; Category/Receipt subline kept for other folders) */}
                      <td className="py-3.5 px-4">
                        <div className="name-cell-bold font-nastaleeq font-bold text-slate-950 text-base sm:text-[17px] leading-relaxed">
                          {formatLocalizedText(tx.donorOrPayeeName)}
                        </div>
                        {!isMadrasa && (tx.category || tx.receiptOrVoucherNo) && (
                          <div className="text-[11px] text-slate-500 font-normal mt-0.5 flex flex-wrap items-center gap-1.5">
                            {tx.category && <span>{getLocalizedCategory(tx.category)}</span>}
                            {tx.receiptOrVoucherNo && (
                              <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200">
                                #{tx.receiptOrVoucherNo}
                              </span>
                            )}
                            {tx.notes && <span>• {formatLocalizedText(tx.notes)}</span>}
                          </div>
                        )}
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

                      {/* Saman / Goods Column (Madrasa Nizamia) */}
                      {isMadrasa && (
                        <td className="py-3.5 px-4 font-nastaleeq font-semibold text-sm text-slate-800">
                          {tx.itemName ? formatLocalizedText(tx.itemName) : <span className="text-slate-300">-</span>}
                        </td>
                      )}

                      {/* Amount (INR) */}
                      <td className={`py-3.5 px-4 font-mono tabular-nums font-black text-sm ${
                        isMadrasa && amt <= 0
                          ? 'text-slate-300 font-normal'
                          : isInc ? 'text-emerald-700' : 'text-rose-600'
                      }`}>
                        {isMadrasa ? (
                          amt > 0 ? `${isInc ? '+' : '-'}₹ ${amt.toLocaleString('en-IN')}` : '-'
                        ) : isInc && tx.donationKind === 'goods' ? (
                          <span className="inline-block font-nastaleeq text-xs font-bold text-emerald-950 bg-emerald-100/90 px-2 py-0.5 rounded border border-emerald-300">
                            📦 {tx.itemName || 'سامان کا عطیہ'}
                          </span>
                        ) : (
                          `${isInc ? '+' : '-'}₹ ${amt.toLocaleString('en-IN')}`
                        )}
                      </td>

                      {/* Running Balance (INR) */}
                      <td className="py-3.5 px-4 font-mono tabular-nums font-black text-sm text-slate-900">
                        ₹ {tx.runningBalance.toLocaleString('en-IN')}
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

                          <button
                            type="button"
                            onClick={() => {
                              if (!isFolderLoggedIn) {
                                requestUnlockFor({ kind: 'edit', tx });
                                return;
                              }
                              onOpenEntryModal(tx.type, tx);
                            }}
                            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title={isFolderLoggedIn ? 'ترمیم / Edit' : 'Unlock Module ID & Password to Edit'}
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {confirmDeleteId === tx.id && isFolderLoggedIn ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => void handleDelete(tx)}
                                className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black cursor-pointer"
                              >
                                {language === 'ur' ? 'تصدیق' : language === 'hi' ? 'हटाएं' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-1.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleDelete(tx)}
                              className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title={isFolderLoggedIn ? 'حذف / Delete' : 'Unlock Module ID & Password to Delete'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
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

      {/* Monthly & All-Months (Month-by-Month) Print & PDF Report Modal */}
      <PdfReportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        folder={folder}
        transactions={folderTransactions}
        allTransactions={folderTransactions}
        initialMonth={periodMode === 'month' ? activePeriodString : `${currentYear}-${currentMonthStr}`}
        initialScope={pdfModalScope}
      />

      {/* On-Demand Module Permission Gate (Always mounted so Read-Only users can unlock on write attempt) */}
      <KhazanchiLoginModal
        isOpen={isLoginModalOpen}
        folder={folder}
        onClose={() => {
          setIsLoginModalOpen(false);
          setPendingAction(null);
        }}
        onSuccess={() => {
          const action = pendingAction;
          setPendingAction(null);
          if (!action) return;
          if (action.kind === 'income' || action.kind === 'expense') {
            onOpenEntryModal(action.kind);
          } else if (action.kind === 'edit') {
            onOpenEntryModal(action.tx.type, action.tx);
          } else if (action.kind === 'delete') {
            setConfirmDeleteId(action.tx.id);
          } else if (action.kind === 'edit_title') {
            setIsEditTitleModalOpen(true);
          } else if (action.kind === 'backup') {
            setIsExportModalOpen(true);
          } else if (action.kind === 'trash') {
            setIsTrashModalOpen(true);
          }
        }}
      />

      {/* Authorized Editor Modals */}
      {isFolderLoggedIn && (
        <>
          <SadarSecurityModal
            isOpen={isSadarModalOpen}
            onClose={() => setIsSadarModalOpen(false)}
          />

          <DataExportModal
            isOpen={isExportModalOpen}
            onClose={() => setIsExportModalOpen(false)}
            transactions={folderTransactions}
            folder={folder}
            language={language}
            formatMoney={formatMoney}
          />

          <EditFolderTitleModal
            isOpen={isEditTitleModalOpen}
            onClose={() => setIsEditTitleModalOpen(false)}
            folder={folder}
          />

          <FolderTrashModal
            isOpen={isTrashModalOpen}
            onClose={() => setIsTrashModalOpen(false)}
            folder={folder}
          />
        </>
      )}

    </div>
  );
};
