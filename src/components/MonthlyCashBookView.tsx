import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Transaction, FolderType, MonthlyCashBookArchive, TransactionType } from '../types';
import { SimpleEntryModal } from './SimpleEntryModal';
import {
  db,
  isFirestoreQuotaExhausted,
  isQuotaExhaustedError,
  markFirestoreQuotaExhausted,
  sanitizeForFirestore,
} from '../lib/firebase';
import { collection, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { 
  BookOpen, 
  PlusCircle, 
  Plus, 
  Calendar, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Wallet, 
  Printer, 
  Download, 
  Building2, 
  HeartHandshake, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Search, 
  Filter, 
  Receipt,
  Archive,
  History,
  Sparkles,
  Lock,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

interface MonthlyCashBookViewProps {
  onOpenReceipt: (tx: Transaction) => void;
}

export const MonthlyCashBookView: React.FC<MonthlyCashBookViewProps> = ({ onOpenReceipt }) => {
  const { 
    transactions, 
    formatMoney, 
    language, 
    settings, 
    currency,
    isAdmin,
    currentUser
  } = useMosque();
  const activeMosqueId = currentUser?.uid || null;

  // Current calendar month string (YYYY-MM)
  const currentMonthStr = useMemo(() => new Date().toISOString().slice(0, 7), []);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);
  const [selectedFolder, setSelectedFolder] = useState<FolderType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [paymentModeFilter, setPaymentModeFilter] = useState<string>('all');
  const [activeTabSubView, setActiveTabSubView] = useState<'current_book' | 'archives_vault'>('current_book');
  const [isEntryModalOpen, setIsEntryModalOpen] = useState<boolean>(false);
  const [entryModalType, setEntryModalType] = useState<TransactionType>('income');

  // Firestore Archived Books
  const [archives, setArchives] = useState<MonthlyCashBookArchive[]>([]);
  const [archivesLoaded, setArchivesLoaded] = useState<boolean>(false);
  const [archiveSuccessMessage, setArchiveSuccessMessage] = useState<string>('');
  const attemptedArchiveMonthsRef = useRef<Set<string>>(new Set());

  // 1. Real-time listener for isolated mosque cash_book_archives
  useEffect(() => {
    setArchivesLoaded(false);
    attemptedArchiveMonthsRef.current.clear();
    if (!activeMosqueId) {
      setArchives([]);
      return;
    }
    try {
      const colRef = collection(db, 'mosques', activeMosqueId, 'cash_book_archives');
      const unsub = onSnapshot(colRef, (snapshot) => {
        const list: MonthlyCashBookArchive[] = [];
        snapshot.forEach((d) => {
          list.push({ ...d.data(), id: d.id } as MonthlyCashBookArchive);
        });
        list.sort((a, b) => b.month.localeCompare(a.month));
        setArchives(list);
        setArchivesLoaded(true);
      }, (err) => {
        console.warn('Error fetching cash book archives:', err);
      });
      return () => unsub();
    } catch (e) {
      console.warn('Could not subscribe to cash_book_archives:', e);
    }
  }, [activeMosqueId]);

  // 2. Discover all unique months that have transactions + current month + past 6 months
  const availableMonths = useMemo(() => {
    const monthSet = new Set<string>();
    monthSet.add(currentMonthStr);

    transactions.forEach(t => {
      const m = t.date ? t.date.slice(0, 7) : t.createdAt?.slice(0, 7);
      if (m && /^\d{4}-\d{2}$/.test(m)) {
        monthSet.add(m);
      }
    });

    // Populate past 6 months to guarantee clean continuous history
    const d = new Date();
    for (let i = 0; i < 6; i++) {
      const past = new Date(d.getFullYear(), d.getMonth() - i, 1);
      monthSet.add(past.toISOString().slice(0, 7));
    }

    return Array.from(monthSet).sort().reverse();
  }, [transactions, currentMonthStr]);

  // 3. Opening Balance Calculation (Balance B/F from previous months)
  const openingBalance = useMemo(() => {
    let incomeBefore = 0;
    let expenseBefore = 0;

    transactions.forEach(t => {
      const txFolder = t.folder || 'jama_masjid';
      if (selectedFolder !== 'all' && txFolder !== selectedFolder) {
        return;
      }

      const txDate = t.date || t.createdAt?.slice(0, 10);
      if (txDate && txDate < `${selectedMonth}-01`) {
        if (t.type === 'income') {
          incomeBefore += Number(t.amount || 0);
        } else if (t.type === 'expense') {
          expenseBefore += Number(t.amount || 0);
        }
      }
    });

    return incomeBefore - expenseBefore;
  }, [transactions, selectedMonth, selectedFolder]);

  // 4. Transactions for the selected month
  const monthTransactions = useMemo(() => {
    return transactions.filter(t => {
      const txFolder = t.folder || 'jama_masjid';
      if (selectedFolder !== 'all' && txFolder !== selectedFolder) {
        return false;
      }

      const txDate = t.date || t.createdAt?.slice(0, 10);
      return txDate && txDate.startsWith(selectedMonth);
    });
  }, [transactions, selectedMonth, selectedFolder]);

  // 5. Display transactions with search and payment mode filter
  const displayTransactions = useMemo(() => {
    return monthTransactions.filter(t => {
      const matchesSearch = 
        !searchQuery ||
        (t.donorOrPayeeName && t.donorOrPayeeName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.receiptOrVoucherNo && t.receiptOrVoucherNo.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.category && t.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.notes && t.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesMode = paymentModeFilter === 'all' || t.paymentMode === paymentModeFilter;

      return matchesSearch && matchesMode;
    }).sort((a, b) => {
      const dateA = a.date || '';
      const dateB = b.date || '';
      if (dateA !== dateB) return dateA.localeCompare(dateB);
      const createdA = a.createdAt || '';
      const createdB = b.createdAt || '';
      if (createdA !== createdB) return createdA.localeCompare(createdB);
      return (a.id || '').localeCompare(b.id || '');
    }); // Chronological order matching exact entry time in app
  }, [monthTransactions, searchQuery, paymentModeFilter]);

  // 6. Running Balance on each ledger line
  const ledgerWithRunningBalance = useMemo(() => {
    let currentBal = openingBalance;
    return displayTransactions.map(t => {
      if (t.type === 'income') {
        currentBal += Number(t.amount || 0);
      } else {
        currentBal -= Number(t.amount || 0);
      }
      return {
        ...t,
        runningBalance: currentBal
      };
    });
  }, [displayTransactions, openingBalance]);

  // 7. Monthly totals
  const monthlyIncome = useMemo(() => {
    return monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  }, [monthTransactions]);

  const monthlyExpense = useMemo(() => {
    return monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  }, [monthTransactions]);

  const closingBalance = openingBalance + monthlyIncome - monthlyExpense;

  // Format month name localized
  const formattedMonthName = useMemo(() => {
    const [year, month] = selectedMonth.split('-');
    const dateObj = new Date(Number(year), Number(month) - 1, 1);
    return dateObj.toLocaleDateString(
      language === 'ur' ? 'ur-PK' : language === 'hi' ? 'hi-IN' : 'en-US',
      { month: 'long', year: 'numeric' }
    );
  }, [selectedMonth, language]);

  // Check if selected month is in the past (eligible for archive) or already archived
  const isSelectedMonthPast = selectedMonth < currentMonthStr;
  const isAlreadyArchived = archives.some(a => a.month === selectedMonth && a.folder === selectedFolder);

  // 8. AUTOMATIC ARCHIVING ENGINE
  // Only runs for authorized admins AFTER existing archives have loaded, and never retries the same month in a session
  useEffect(() => {
    if (!isAdmin || !archivesLoaded || !activeMosqueId || transactions.length === 0 || isFirestoreQuotaExhausted()) {
      return;
    }

    const runAutoArchiveCheck = async () => {
      // Find all past months with transactions that are not yet in archives
      const pastMonthsWithTx = new Set<string>();
      transactions.forEach(t => {
        const m = t.date ? t.date.slice(0, 7) : t.createdAt?.slice(0, 7);
        if (m && m < currentMonthStr && /^\d{4}-\d{2}$/.test(m)) {
          pastMonthsWithTx.add(m);
        }
      });

      for (const pMonth of Array.from(pastMonthsWithTx)) {
        if (isFirestoreQuotaExhausted()) break;
        const archiveDocId = `${pMonth}_all`;
        if (attemptedArchiveMonthsRef.current.has(archiveDocId)) continue;
        const alreadyExists = archives.some(a => a.id === archiveDocId || (a.month === pMonth && a.folder === 'all'));
        
        if (!alreadyExists) {
          attemptedArchiveMonthsRef.current.add(archiveDocId);
          // Calculate stats for this past month
          let opBal = 0;
          let mIncome = 0;
          let mExpense = 0;
          let inCount = 0;
          let exCount = 0;

          transactions.forEach(t => {
            const txDate = t.date || t.createdAt?.slice(0, 10);
            if (txDate && txDate < `${pMonth}-01`) {
              if (t.type === 'income') opBal += Number(t.amount || 0);
              else if (t.type === 'expense') opBal -= Number(t.amount || 0);
            } else if (txDate && txDate.startsWith(pMonth)) {
              if (t.type === 'income') {
                mIncome += Number(t.amount || 0);
                inCount++;
              } else if (t.type === 'expense') {
                mExpense += Number(t.amount || 0);
                exCount++;
              }
            }
          });

          const clBal = opBal + mIncome - mExpense;
          const archivePayload: MonthlyCashBookArchive = {
            id: archiveDocId,
            month: pMonth,
            folder: 'all',
            openingBalance: opBal,
            totalIncome: mIncome,
            totalExpense: mExpense,
            closingBalance: clBal,
            incomeCount: inCount,
            expenseCount: exCount,
            archivedAt: new Date().toISOString(),
            archivedBy: 'System Auto-Archive (Month-End Transition)',
            isAutoArchived: true,
            notes: `Auto-archived at month-end transition. Preserves all entries and transfers closing balance ${clBal} to subsequent months.`
          };

          try {
            if (!activeMosqueId) return;
            const clean = sanitizeForFirestore(archivePayload);
            await setDoc(doc(db, 'mosques', activeMosqueId, 'cash_book_archives', archiveDocId), clean);
            console.log(`Auto-archived completed cash book for ${pMonth} successfully.`);
          } catch (e) {
            if (isQuotaExhaustedError(e)) {
              markFirestoreQuotaExhausted(e);
              break;
            }
            console.warn(`Could not auto-archive ${pMonth}:`, e);
          }
        }
      }
    };

    void runAutoArchiveCheck();
  }, [isAdmin, archivesLoaded, transactions, currentMonthStr, archives, activeMosqueId]);

  // Explicit Manual Archive / Seal action for treasurer
  const handleSealAndArchiveMonth = async () => {
    const archiveDocId = `${selectedMonth}_${selectedFolder}`;
    const archivePayload: MonthlyCashBookArchive = {
      id: archiveDocId,
      month: selectedMonth,
      folder: selectedFolder,
      openingBalance,
      totalIncome: monthlyIncome,
      totalExpense: monthlyExpense,
      closingBalance,
      incomeCount: monthTransactions.filter(t => t.type === 'income').length,
      expenseCount: monthTransactions.filter(t => t.type === 'expense').length,
      archivedAt: new Date().toISOString(),
      archivedBy: 'Treasurer / Sadar Official Seal',
      isAutoArchived: false,
      notes: `Permanently archived cash book for ${selectedMonth} (${selectedFolder}). Preserves historical records & establishes starting balance for next month.`
    };

    try {
      if (!activeMosqueId) return;
      const clean = sanitizeForFirestore(archivePayload);
      await setDoc(doc(db, 'mosques', activeMosqueId, 'cash_book_archives', archiveDocId), clean);
      setArchiveSuccessMessage(
        language === 'ur' 
          ? `ماہ ${formattedMonthName} کی کیش بک کامیابی سے کلاؤڈ میں محفوظ و آرکائیو ہو گئی!`
          : language === 'hi' 
            ? `माह ${formattedMonthName} की कैश बुक सफलतापूर्वक क्लाउड में आर्काइव हो गई!`
            : `Cash book for ${formattedMonthName} archived successfully!`
      );
      setTimeout(() => setArchiveSuccessMessage(''), 4000);
    } catch (e) {
      console.error('Error archiving cash book:', e);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Top Banner: Navigation between Live Book & Archive Vault */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
        
        <div className="flex flex-wrap items-center justify-between gap-5 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-tr from-emerald-800 to-teal-700 text-white flex items-center justify-center shadow-md shadow-emerald-800/20">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-md">
                  {language === 'ur' ? 'ماہانہ کیش بک' : language === 'hi' ? 'मासिक कैश बुक' : 'Monthly Cash Book'}
                </span>
                
                {/* Auto-Archive Badge */}
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 flex items-center gap-1">
                  <Archive className="w-3 h-3 text-amber-700" />
                  <span>{language === 'ur' ? 'خودکار ماہانہ آرکائیو فعال' : language === 'hi' ? 'ऑटोमैटिक आर्काइव सक्रिय' : 'Auto-Archive Active'}</span>
                </span>
              </div>

            </div>
          </div>

          {/* Subview Toggle & Print Button (Positioned on Top as requested) */}
          <div className="flex items-center flex-wrap gap-2.5">
            
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setActiveTabSubView('current_book')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTabSubView === 'current_book'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                <span>{language === 'ur' ? 'موجودہ کیش بک' : language === 'hi' ? 'वर्तमान कैश बुक' : 'Active Cash Book'}</span>
              </button>

              <button
                onClick={() => setActiveTabSubView('archives_vault')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTabSubView === 'archives_vault'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <History className="w-3.5 h-3.5 text-amber-700" />
                <span>{language === 'ur' ? 'آرکائیو تجوری' : language === 'hi' ? 'आर्काइव वॉल्ट' : 'Archive Vault'} ({archives.length})</span>
              </button>
            </div>

            {/* Print Button at the Top */}
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              title="پرنٹ کریں / Print Cash Book"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>{language === 'ur' ? 'پرنٹ کیش بک' : language === 'hi' ? 'कैश बुक प्रिंट' : 'Print Book'}</span>
            </button>

          </div>
        </div>

        {/* Success Alert */}
        {archiveSuccessMessage && (
          <div className="mt-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{archiveSuccessMessage}</span>
          </div>
        )}

        {/* View 1: Active Cash Book View */}
        {activeTabSubView === 'current_book' && (
          <>
            {/* Controls Bar: Together with Add Income (+) & Add Expense (-) Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-5 pb-1">
              
              {/* Income and Expense Entry Buttons Together */}
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  onClick={() => {
                    setEntryModalType('income');
                    setIsEntryModalOpen(true);
                  }}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-700/20 transition-all cursor-pointer"
                  title="کیش بک میں آمد درج کریں"
                >
                  <ArrowDownLeft className="w-4 h-4 text-emerald-200" />
                  <span>{language === 'ur' ? 'آمد درج کریں (+)' : language === 'hi' ? 'आमद दर्ज करें (+)' : 'Add Income (+)'}</span>
                </button>

                <button
                  onClick={() => {
                    setEntryModalType('expense');
                    setIsEntryModalOpen(true);
                  }}
                  className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-rose-700/20 transition-all cursor-pointer"
                  title="کیش بک میں خرچ درج کریں"
                >
                  <ArrowUpRight className="w-4 h-4 text-rose-200" />
                  <span>{language === 'ur' ? 'خرچ درج کریں (-)' : language === 'hi' ? 'ख़र्च दर्ज करें (-)' : 'Add Expense (-)'}</span>
                </button>
              </div>

              <div className="flex items-center flex-wrap gap-2.5">
                {/* Folder Filter Toggle */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setSelectedFolder('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      selectedFolder === 'all'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {language === 'ur' ? 'تمام فنڈز' : language === 'hi' ? 'सभी फ़ंड' : 'All Funds'}
                  </button>
                  <button
                    onClick={() => setSelectedFolder('jama_masjid')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      selectedFolder === 'jama_masjid'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Masjid'}
                  </button>
                  <button
                    onClick={() => setSelectedFolder('muawineen')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      selectedFolder === 'muawineen'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {language === 'ur' ? 'معاونین فنڈ' : language === 'hi' ? 'मुआविनीन फ़ंड' : 'Muawineen'}
                  </button>
                </div>

                {/* Month Picker Dropdown */}
                <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                  <Calendar className="w-4 h-4 text-emerald-700" />
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer font-mono"
                  >
                    {availableMonths.map((m) => {
                      const [yr, mo] = m.split('-');
                      const d = new Date(Number(yr), Number(mo) - 1, 1);
                      const label = d.toLocaleDateString(language === 'ur' ? 'ur-PK' : language === 'hi' ? 'hi-IN' : 'en-US', { month: 'short', year: 'numeric' });
                      const isCurrent = m === currentMonthStr;
                      return (
                        <option key={m} value={m}>
                          {label} ({m}) {isCurrent ? '★ Current' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Month Status & Manual Seal/Archive Button */}
              <div className="flex items-center gap-2">
                {isAlreadyArchived ? (
                  <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                    <Lock className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{language === 'ur' ? 'محفوظ و آرکائیو شدہ' : language === 'hi' ? 'सुरक्षित व आर्काइव्ड' : 'Sealed & Archived'}</span>
                  </div>
                ) : isSelectedMonthPast ? (
                  <button
                    onClick={handleSealAndArchiveMonth}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                    title="اس مہینے کی کیش بک کو باضابطہ طور پر بند و آرکائیو کریں"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span>{language === 'ur' ? 'ماہانہ کیش بک آرکائیو کریں' : language === 'hi' ? 'कैश बुक आर्काइव करें' : 'Archive This Month'}</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{language === 'ur' ? 'رواں فعال مہینہ (Active)' : language === 'hi' ? 'चालू सक्रिय माह (Active)' : 'Active Month'}</span>
                  </div>
                )}
              </div>

            </div>

            {/* 4 Prominent Financial Balance Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-6">
              
              {/* 1. Opening Balance */}
              <div className="p-5 sm:p-6 rounded-2xl border border-amber-200 bg-amber-50/70 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-900 uppercase tracking-wider">
                    {language === 'ur' ? 'سابقہ باقی (Opening)' : language === 'hi' ? 'आरंभिक बाक़ी (Opening)' : 'Opening Balance'}
                  </span>
                  <div className="p-2 rounded-xl bg-amber-200 text-amber-900">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <span className={`text-2xl sm:text-3xl font-black font-mono mt-2 block ${
                  openingBalance >= 0 ? 'text-amber-950' : 'text-rose-700'
                }`}>
                  {formatMoney(openingBalance)}
                </span>
                <span className="text-[11px] text-amber-800 font-medium mt-1 block">
                  {language === 'ur' ? 'گزشتہ ماہ کا اختتامی میزان' : language === 'hi' ? 'पिछले महीने का क्लोजिंग बैलेंस' : 'Carried forward from past months'}
                </span>
              </div>

              {/* 2. Monthly Income */}
              <div className="p-5 sm:p-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-emerald-900 uppercase tracking-wider">
                    {language === 'ur' ? 'رواں ماہ کی آمد (Credit)' : language === 'hi' ? 'मासिक आमद (Credit)' : 'Month Receipts (Cr)'}
                  </span>
                  <div className="p-2 rounded-xl bg-emerald-200 text-emerald-900">
                    <ArrowDownLeft className="w-4 h-4" />
                  </div>
                </div>
                <span className="text-2xl sm:text-3xl font-black font-mono text-emerald-950 mt-2 block">
                  +{formatMoney(monthlyIncome)}
                </span>
                <span className="text-[11px] text-emerald-800 font-medium mt-1 block">
                  {monthTransactions.filter(t => t.type === 'income').length} {language === 'ur' ? 'آمد کے اندراجات' : language === 'hi' ? 'आमद की रसीदें' : 'receipts recorded'}
                </span>
              </div>

              {/* 3. Monthly Expense */}
              <div className="p-5 sm:p-6 rounded-2xl border border-rose-200 bg-rose-50/70 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-rose-900 uppercase tracking-wider">
                    {language === 'ur' ? 'رواں ماہ کا خرچ (Debit)' : language === 'hi' ? 'मासिक ख़र्च (Debit)' : 'Month Expenses (Dr)'}
                  </span>
                  <div className="p-2 rounded-xl bg-rose-200 text-rose-900">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
                <span className="text-2xl sm:text-3xl font-black font-mono text-rose-900 mt-2 block">
                  -{formatMoney(monthlyExpense)}
                </span>
                <span className="text-[11px] text-rose-700 font-medium mt-1 block">
                  {monthTransactions.filter(t => t.type === 'expense').length} {language === 'ur' ? 'خرچ کے واؤچرز' : language === 'hi' ? 'ख़र्च के वाउचर्स' : 'vouchers recorded'}
                </span>
              </div>

              {/* 4. Closing Balance */}
              <div className="p-5 sm:p-6 rounded-2xl border border-emerald-300 bg-linear-to-br from-emerald-600 to-teal-700 text-white shadow-md shadow-emerald-700/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-emerald-100 uppercase tracking-wider">
                    {language === 'ur' ? 'اختتامی باقی (Closing)' : language === 'hi' ? 'अंतिम बाक़ी (Closing)' : 'Closing Balance'}
                  </span>
                  <div className="p-2 rounded-xl bg-white/20 text-white">
                    <Wallet className="w-4 h-4" />
                  </div>
                </div>
                <span className="text-2xl sm:text-3xl font-black font-mono text-white mt-2 block">
                  {formatMoney(closingBalance)}
                </span>
                <span className="text-[11px] text-emerald-100 font-medium mt-1 block">
                  {language === 'ur' ? 'اگلے ماہ کے لیے ابتدائی باقی' : language === 'hi' ? 'अगले माह का आरंभिक बैलेंस बनेगा' : 'Transfers to next month opening'}
                </span>
              </div>

            </div>
          </>
        )}

      </div>

      {/* View 2: Archive Vault (All historical monthly cash books sealed & preserved) */}
      {activeTabSubView === 'archives_vault' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <History className="w-5 h-5 text-amber-700" />
                <span>{language === 'ur' ? 'ماضی کے آرکائیو شدہ ماہانہ کھاتے' : language === 'hi' ? 'पिछले आर्काइव किए गए मासिक खाते' : 'Preserved Monthly Cash Book Archives'}</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'ur' 
                  ? 'تمام ماضی کے مہینوں کی بند شدہ کیش بکس کلاؤڈ میں مستقل محفوظ ہیں۔ کسی بھی مہینے کا ریکارڈ کبھی ضائع نہیں ہوتا۔'
                  : language === 'hi' 
                    ? 'सभी पिछले महीनों की सील की गई कैश बुक क्लाउड में पूर्णतः सुरक्षित हैं।'
                    : 'Historical cash books are permanently locked and preserved in cloud storage.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {archives.length === 0 ? (
              <div className="col-span-full py-12 text-center text-slate-400">
                <Archive className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                <p className="font-semibold text-sm">
                  {language === 'ur' ? 'کوئی سابقہ آرکائیو موجود نہیں ہے۔ جب رواں مہینہ ختم ہوگا تو خودکار آرکائیو ہو جائے گا۔' : language === 'hi' ? 'कोई आर्काइव उपलब्ध नहीं है।' : 'No archived books yet. Auto-archives when the month ends.'}
                </p>
              </div>
            ) : (
              archives.map((arc) => {
                const [yr, mo] = arc.month.split('-');
                const d = new Date(Number(yr), Number(mo) - 1, 1);
                const mLabel = d.toLocaleDateString(language === 'ur' ? 'ur-PK' : language === 'hi' ? 'hi-IN' : 'en-US', { month: 'long', year: 'numeric' });

                return (
                  <div key={arc.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 transition-all shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-3">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                            {arc.month}
                          </span>
                          <h4 className="text-base font-black text-slate-900 mt-1">{mLabel}</h4>
                        </div>
                        <div className="p-2 rounded-xl bg-white border border-slate-200 text-amber-700">
                          <Lock className="w-4 h-4" />
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between text-slate-600">
                          <span>{language === 'ur' ? 'ابتدائی باقی:' : language === 'hi' ? 'आरंभिक बाक़ी:' : 'Opening Bal:'}</span>
                          <span className="font-mono font-bold">{formatMoney(arc.openingBalance)}</span>
                        </div>
                        <div className="flex items-center justify-between text-emerald-700">
                          <span>{language === 'ur' ? 'کل آمد:' : language === 'hi' ? 'कुल आमद:' : 'Total Income:'}</span>
                          <span className="font-mono font-bold">+{formatMoney(arc.totalIncome)}</span>
                        </div>
                        <div className="flex items-center justify-between text-rose-700">
                          <span>{language === 'ur' ? 'کل خرچ:' : language === 'hi' ? 'कुल ख़र्च:' : 'Total Expense:'}</span>
                          <span className="font-mono font-bold">-{formatMoney(arc.totalExpense)}</span>
                        </div>
                        <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-black text-slate-900">
                          <span>{language === 'ur' ? 'اختتامی باقی:' : language === 'hi' ? 'अंतिम बाक़ी:' : 'Closing Bal:'}</span>
                          <span className="font-mono text-emerald-800 text-sm">{formatMoney(arc.closingBalance)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">
                        {arc.incomeCount + arc.expenseCount} entries • {arc.isAutoArchived ? 'Auto' : 'Sealed'}
                      </span>
                      <button
                        onClick={() => {
                          setSelectedMonth(arc.month);
                          setActiveTabSubView('current_book');
                        }}
                        className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer"
                      >
                        <span>{language === 'ur' ? 'کھاتہ کھولیں' : language === 'hi' ? 'खाता खोलें' : 'View Book'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Main Ledger Table (Visible under Active Cash Book) */}
      {activeTabSubView === 'current_book' && (
        <>
          {/* Filter & Search Bar */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-5">
            
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'ur' ? 'کیش بک میں نام، رسید یا مد سے تلاش کریں...' : language === 'hi' ? 'कैश बुक में नाम, रसीद या विवरण खोजें...' : 'Search cash book transactions...'}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl ps-10 pe-4 py-2.5 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>

            {/* Payment Mode Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">
                {language === 'ur' ? 'طریقۂ ادائیگی:' : language === 'hi' ? 'भुगतान विधि:' : 'Payment Mode:'}
              </span>
              <select
                value={paymentModeFilter}
                onChange={(e) => setPaymentModeFilter(e.target.value)}
                className="bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="all">{language === 'ur' ? 'تمام طریقے (All)' : language === 'hi' ? 'सभी (All)' : 'All Modes'}</option>
                <option value="cash">{language === 'ur' ? 'نقد (Cash)' : language === 'hi' ? 'नक़द (Cash)' : 'Cash'}</option>
                <option value="upi_online">{language === 'ur' ? 'آن لائن / UPI' : language === 'hi' ? 'ऑनलाइन / UPI' : 'UPI / Online'}</option>
                <option value="bank_transfer">{language === 'ur' ? 'بینک ٹرانسفر' : language === 'hi' ? 'बैंक ट्रांसफर' : 'Bank'}</option>
              </select>
            </div>

          </div>

          {/* Cash Book Printable Ledger Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            
            {/* Table Print Header */}
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {language === 'ur' ? 'تفصیلی کیش بک اندراجات (Cash Book Ledger)' : language === 'hi' ? 'विस्तृत कैश बुक प्रविष्टियां' : 'Detailed Cash Book Ledger Entries'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {formattedMonthName} • {displayTransactions.length} {language === 'ur' ? 'اندراجات' : language === 'hi' ? 'प्रविष्टियां' : 'transactions'}
                </p>
              </div>
              <div className="text-end">
                <span className="text-xs font-bold text-slate-500 block">
                  {language === 'ur' ? 'ابتدائی میزان:' : language === 'hi' ? 'प्रारंभिक बाक़ी:' : 'Opening Bal:'}
                </span>
                <span className="text-sm font-mono font-black text-amber-900">
                  {formatMoney(openingBalance)}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-100/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-4 px-5 sm:px-6 text-start">{language === 'ur' ? 'تاریخ' : language === 'hi' ? 'तारीख़' : 'Date'}</th>
                    <th className="py-4 px-5 sm:px-6 text-start">{language === 'ur' ? 'رسید / واؤچر' : language === 'hi' ? 'रसीद / वाउचर' : 'Receipt #'}</th>
                    <th className="py-4 px-5 sm:px-6 text-start">{language === 'ur' ? 'تفصیل و نام' : language === 'hi' ? 'विवरण व नाम' : 'Description / Name'}</th>
                    <th className="py-4 px-5 sm:px-6 text-start">{language === 'ur' ? 'فنڈ کھاتہ' : language === 'hi' ? 'फ़ंड खाता' : 'Fund'}</th>
                    <th className="py-4 px-5 sm:px-6 text-end text-emerald-800">{language === 'ur' ? 'آمد (Cr)' : language === 'hi' ? 'आमद (Cr)' : 'Receipt (Cr)'}</th>
                    <th className="py-4 px-5 sm:px-6 text-end text-rose-800">{language === 'ur' ? 'خرچ (Dr)' : language === 'hi' ? 'ख़र्च (Dr)' : 'Payment (Dr)'}</th>
                    <th className="py-4 px-5 sm:px-6 text-end text-slate-900">{language === 'ur' ? 'میزان (Balance)' : language === 'hi' ? 'बैलेंस (Balance)' : 'Running Balance'}</th>
                    <th className="py-4 px-5 sm:px-6 text-center no-print">{language === 'ur' ? 'رسید' : language === 'hi' ? 'रसीद' : 'Receipt'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  
                  {/* Row 0: Opening Balance Carry Forward Row */}
                  <tr className="bg-amber-50/60 font-semibold border-b border-amber-200/60">
                    <td className="py-3 px-5 sm:px-6 font-mono text-amber-900">
                      {selectedMonth}-01
                    </td>
                    <td className="py-3 px-5 sm:px-6 font-mono text-amber-800 text-[11px]">
                      B/F (Opening)
                    </td>
                    <td className="py-3 px-5 sm:px-6 font-bold text-amber-950">
                      {language === 'ur' ? 'گزشتہ ماہ کا اختتامی میزان (سابقہ باقی)' : language === 'hi' ? 'पिछले महीने का अंतिम बैलेंस (आरंभिक बाक़ी)' : 'Balance Brought Forward from Previous Month'}
                    </td>
                    <td className="py-3 px-5 sm:px-6 text-slate-500 font-medium">
                      {selectedFolder === 'all' ? 'All Funds' : selectedFolder === 'jama_masjid' ? 'Masjid' : 'Muawineen'}
                    </td>
                    <td className="py-3 px-5 sm:px-6 text-end font-mono text-emerald-700">
                      {openingBalance > 0 ? formatMoney(openingBalance) : '-'}
                    </td>
                    <td className="py-3 px-5 sm:px-6 text-end font-mono text-rose-700">
                      {openingBalance < 0 ? formatMoney(Math.abs(openingBalance)) : '-'}
                    </td>
                    <td className="py-3 px-5 sm:px-6 text-end font-mono font-black text-amber-950">
                      {formatMoney(openingBalance)}
                    </td>
                    <td className="py-3 px-5 sm:px-6 text-center text-slate-400 no-print">
                      -
                    </td>
                  </tr>

                  {ledgerWithRunningBalance.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        <BookOpen className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                        <p className="font-semibold">
                          {language === 'ur' ? 'اس ماہ میں کوئی اندراج نہیں ملا' : language === 'hi' ? 'इस महीने कोई प्रविष्टि नहीं मिली' : 'No transactions found for this month'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    ledgerWithRunningBalance.map((item) => {
                      const isIncome = item.type === 'income';
                      return (
                        <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-4 px-5 sm:px-6 font-mono text-slate-700 whitespace-nowrap">
                            {item.date}
                          </td>
                          <td className="py-4 px-5 sm:px-6 font-mono font-bold text-slate-800">
                            {item.receiptOrVoucherNo || '-'}
                          </td>
                          <td className="py-4 px-5 sm:px-6">
                            <div className="name-cell-bold font-nastaleeq font-bold text-slate-950 text-base sm:text-[17px] leading-relaxed">
                              {item.donorOrPayeeName}
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                              <span>{item.category}</span>
                              {item.notes && <span>• {item.notes}</span>}
                            </div>
                          </td>
                          <td className="py-4 px-5 sm:px-6">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                              item.folder === 'muawineen'
                                ? 'bg-indigo-100 text-indigo-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {item.folder === 'muawineen' 
                                ? (language === 'ur' ? 'معاونین' : language === 'hi' ? 'मुआविनीन' : 'Muawineen') 
                                : (language === 'ur' ? 'مسجد' : language === 'hi' ? 'मस्जिद' : 'Masjid')}
                            </span>
                          </td>
                          <td className="py-4 px-5 sm:px-6 text-end font-mono font-bold text-emerald-700">
                            {isIncome ? `+${formatMoney(item.amount)}` : '-'}
                          </td>
                          <td className="py-4 px-5 sm:px-6 text-end font-mono font-bold text-rose-700">
                            {!isIncome ? `-${formatMoney(item.amount)}` : '-'}
                          </td>
                          <td className="py-4 px-5 sm:px-6 text-end font-mono font-black text-slate-900">
                            <span className={`px-2 py-0.5 rounded-lg ${
                              item.runningBalance >= 0 ? 'bg-slate-100 text-slate-900' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {formatMoney(item.runningBalance)}
                            </span>
                          </td>
                          <td className="py-4 px-5 sm:px-6 text-center no-print">
                            <button
                              onClick={() => onOpenReceipt(item)}
                              className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                              title="رسید دیکھیں / View Receipt"
                            >
                              <Receipt className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}

                  {/* Final Summary Total Row */}
                  <tr className="bg-slate-100 font-black border-t-2 border-slate-300">
                    <td colSpan={4} className="py-4 px-5 sm:px-6 text-start uppercase tracking-wider text-slate-800">
                      {language === 'ur' ? 'ماہانہ کل میزان و اختتامی باقی (Closing Total)' : language === 'hi' ? 'मासिक कुल बैलेंस व अंतिम बाक़ी' : 'Monthly Totals & Closing Balance'}
                    </td>
                    <td className="py-4 px-5 sm:px-6 text-end font-mono text-emerald-800 text-sm">
                      +{formatMoney(monthlyIncome)}
                    </td>
                    <td className="py-4 px-5 sm:px-6 text-end font-mono text-rose-800 text-sm">
                      -{formatMoney(monthlyExpense)}
                    </td>
                    <td className="py-4 px-5 sm:px-6 text-end font-mono text-slate-950 text-base">
                      <span className={`px-2.5 py-1 rounded-xl text-white ${
                        closingBalance >= 0 ? 'bg-emerald-800' : 'bg-rose-800'
                      }`}>
                        {formatMoney(closingBalance)}
                      </span>
                    </td>
                    <td className="no-print"></td>
                  </tr>

                </tbody>
              </table>
            </div>

          </div>
        </>
      )}

      {/* Quick Entry Modal for Cash Book (Income & Expense) */}
      <SimpleEntryModal
        isOpen={isEntryModalOpen}
        onClose={() => setIsEntryModalOpen(false)}
        folder={selectedFolder === 'all' ? 'jama_masjid' : selectedFolder}
        initialType={entryModalType}
        onSuccess={(tx) => {
          setIsEntryModalOpen(false);
          onOpenReceipt(tx);
        }}
      />
    </div>
  );
};
