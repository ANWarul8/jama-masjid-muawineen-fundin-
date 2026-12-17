import React, { useState, useMemo, useEffect } from 'react';
import { useMosque } from '../context/MosqueContext';
import { OpenCashBookEntry, OpenCashBookConfig, PaymentMode } from '../types';
import { db, sanitizeForFirestore, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot,
  getDocs 
} from 'firebase/firestore';
import { exportElementToPdf, sharePdfFile, triggerDirectPrint } from '../lib/pdfGenerator';
import { openShareUrl } from '../lib/shareHelper';
import { 
  BookOpen, 
  Calendar, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Wallet, 
  Printer, 
  Download, 
  Send,
  CheckCircle2, 
  Clock, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  X, 
  Loader2,
  Sparkles,
  Info
} from 'lucide-react';

export const OpenCashBookView: React.FC = () => {
  const { 
    formatMoney, 
    language, 
    currency,
    formatLocalizedText,
    getLocalizedCategory 
  } = useMosque();

  // Current calendar month string (YYYY-MM)
  const currentMonthStr = useMemo(() => new Date().toISOString().slice(0, 7), []);
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [paymentModeFilter, setPaymentModeFilter] = useState<string>('all');

  // PDF Export and Share state
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [shareSuccess, setShareSuccess] = useState<boolean>(false);

  // Custom Heading & Folder Configuration
  const [config, setConfig] = useState<OpenCashBookConfig>(() => {
    try {
      const cached = localStorage.getItem('open_cash_book_config');
      if (cached) return JSON.parse(cached);
    } catch {}
    return {
      id: 'main_open_config',
      titleUrdu: 'عام کیش بک',
      titleHindi: 'आम रोकड़ बही',
      titleEnglish: 'General Cash Book',
      subtitleUrdu: 'کھلا کھاتہ برائے آمد و خرچ (بغیر کسی پاس ورڈ کے کوئی بھی رقم درج کر سکتا ہے)',
      subtitleHindi: 'खुला रोकड़ खाता (बिना पासवर्ड कोई भी आमद-ख़र्च दर्ज कर सकता है)',
      subtitleEnglish: 'Open cash book (anyone can record receipts and payments with no password)',
      updatedAt: new Date().toISOString()
    };
  });

  const [isEditingConfig, setIsEditingConfig] = useState<boolean>(false);
  const [tempTitleUrdu, setTempTitleUrdu] = useState<string>(config.titleUrdu);
  const [tempTitleHindi, setTempTitleHindi] = useState<string>(config.titleHindi);
  const [tempTitleEnglish, setTempTitleEnglish] = useState<string>(config.titleEnglish);

  // Entries State
  const [entries, setEntries] = useState<OpenCashBookEntry[]>(() => {
    try {
      const cached = localStorage.getItem('open_cash_book_entries');
      const list = cached ? JSON.parse(cached) : [];
      return list.filter((e: any) => Number(e.amount) !== 1580 && !e.receiptNo?.includes('1580'));
    } catch {
      return [];
    }
  });

  // Modal State for New Entry (No password required!)
  const [isEntryModalOpen, setIsEntryModalOpen] = useState<boolean>(false);
  const [entryType, setEntryType] = useState<'income' | 'expense'>('income');
  const [entryDonationKind, setEntryDonationKind] = useState<'cash' | 'goods'>('cash');
  const [entryItemName, setEntryItemName] = useState<string>('');
  const [entryName, setEntryName] = useState<string>('');
  const [entryAmount, setEntryAmount] = useState<string>('');
  const [entryCategory, setEntryCategory] = useState<string>('General / عام');
  const [entryMode, setEntryMode] = useState<PaymentMode>('cash');
  const [entryDate, setEntryDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [entryNotes, setEntryNotes] = useState<string>('');
  const [entryReceiptNo, setEntryReceiptNo] = useState<string>('');
  const [entryFormError, setEntryFormError] = useState<string>('');

  // 1. Subscribe to Firestore configuration in real time
  useEffect(() => {
    try {
      const docRef = doc(db, 'open_cash_book_config', 'main_open_config');
      const unsub = onSnapshot(docRef, (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data() as OpenCashBookConfig;
          setConfig(data);
          try {
            localStorage.setItem('open_cash_book_config', JSON.stringify(data));
          } catch (e) {}
        }
      }, (err: any) => {
        const msg = String(err?.message || '').toLowerCase();
        if (err?.code === 'permission-denied' || msg.includes('permission')) {
          handleFirestoreError(err, OperationType.GET, 'open_cash_book_config/main_open_config');
        } else {
          console.warn('Transient offline/snapshot error on open_cash_book_config:', err);
        }
      });
      return () => unsub();
    } catch (e) {
      console.warn('Could not subscribe to open_cash_book_config:', e);
    }
  }, []);

  // 2. Subscribe to Firestore entries in real time
  useEffect(() => {
    try {
      const colRef = collection(db, 'open_cash_book_entries');
      const unsub = onSnapshot(colRef, (snapshot) => {
        const list: OpenCashBookEntry[] = [];
        snapshot.forEach((d) => {
          const data = d.data() as any;
          // Permanently purge any 1580 residual entries
          if (Number(data.amount) === 1580 || data.receiptNo?.includes('1580')) {
            try {
              deleteDoc(d.ref);
            } catch (e) {}
            return;
          }
          list.push({ ...data, id: d.id } as OpenCashBookEntry);
        });
        list.sort((a, b) => {
          const dateA = a.date || '';
          const dateB = b.date || '';
          if (dateA !== dateB) return dateA.localeCompare(dateB);
          const createdA = a.createdAt || '';
          const createdB = b.createdAt || '';
          if (createdA !== createdB) return createdA.localeCompare(createdB);
          return (a.id || '').localeCompare(b.id || '');
        });
        setEntries(list);
        try {
          localStorage.setItem('open_cash_book_entries', JSON.stringify(list));
        } catch (e) {}
      }, (err: any) => {
        const msg = String(err?.message || '').toLowerCase();
        if (err?.code === 'permission-denied' || msg.includes('permission')) {
          handleFirestoreError(err, OperationType.LIST, 'open_cash_book_entries');
        } else {
          console.warn('Transient offline/snapshot error on open_cash_book_entries:', err);
        }
      });
      return () => unsub();
    } catch (e) {
      console.warn('Could not subscribe to open_cash_book_entries:', e);
    }
  }, []);

  // Handle Save Custom Heading & Folder Title
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: OpenCashBookConfig = {
      ...config,
      titleUrdu: tempTitleUrdu.trim() || 'عام کیش بک',
      titleHindi: tempTitleHindi.trim() || 'आम रोकड़ बही',
      titleEnglish: tempTitleEnglish.trim() || 'General Cash Book',
      updatedAt: new Date().toISOString()
    };

    setConfig(updated);
    setIsEditingConfig(false);

    try {
      const docRef = doc(db, 'open_cash_book_config', 'main_open_config');
      await setDoc(docRef, sanitizeForFirestore(updated), { merge: true });
      localStorage.setItem('open_cash_book_config', JSON.stringify(updated));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'open_cash_book_config/main_open_config');
    }
  };

  // Opening Balance calculation for Open Cash Book
  const openingBalance = useMemo(() => {
    if (selectedMonth === 'all') return 0;
    const monthStartIso = `${selectedMonth}-01`;
    let bal = 0;
    entries.forEach(e => {
      if (e.date && e.date < monthStartIso) {
        const amt = Number(e.amount) || 0;
        if (e.type === 'income') {
          bal += amt;
        } else {
          bal -= amt;
        }
      }
    });
    return bal;
  }, [entries, selectedMonth]);

  // Filter entries based on month, search, and mode
  const filteredEntries = useMemo(() => {
    const list = entries.filter((item) => {
      // Month filter
      if (selectedMonth !== 'all' && (!item.date || !item.date.startsWith(selectedMonth))) {
        return false;
      }
      // Mode filter
      if (paymentModeFilter !== 'all' && item.paymentMode !== paymentModeFilter) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.name?.toLowerCase().includes(q);
        const matchesCategory = item.category?.toLowerCase().includes(q);
        const matchesReceipt = item.receiptNo?.toLowerCase().includes(q);
        const matchesNotes = item.notes?.toLowerCase().includes(q);
        return matchesName || matchesCategory || matchesReceipt || matchesNotes;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const dateA = a.date || '';
      const dateB = b.date || '';
      if (dateA !== dateB) return dateA.localeCompare(dateB);
      const createdA = a.createdAt || '';
      const createdB = b.createdAt || '';
      if (createdA !== createdB) return createdA.localeCompare(createdB);
      return (a.id || '').localeCompare(b.id || '');
    });
  }, [entries, selectedMonth, paymentModeFilter, searchQuery]);

  // Compute Running Balance starting from opening balance and Summary Totals
  const { rowsWithBalance, monthIncome, monthExpense, monthBalance, closingBalance } = useMemo(() => {
    let running = openingBalance;
    let incomeSum = 0;
    let expenseSum = 0;

    const rows = filteredEntries.map((item, index) => {
      const amt = Number(item.amount) || 0;
      if (item.type === 'income') {
        running += amt;
        incomeSum += amt;
      } else {
        running -= amt;
        expenseSum += amt;
      }
      return {
        ...item,
        runningBalance: running,
        serialNo: index + 1
      };
    });

    const netClosing = openingBalance + incomeSum - expenseSum;

    return {
      rowsWithBalance: rows,
      monthIncome: incomeSum,
      monthExpense: expenseSum,
      monthBalance: incomeSum - expenseSum,
      closingBalance: netClosing
    };
  }, [filteredEntries, openingBalance]);

  // Available unique months
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.date && e.date.length >= 7) {
        set.add(e.date.slice(0, 7));
      }
    });
    return Array.from(set).sort().reverse();
  }, [entries]);

  // Handle Add New Entry (Public, no auth needed!)
  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    setEntryFormError('');
    if (!entryDate || !entryDate.trim()) {
      setEntryFormError(language === 'ur' ? 'تاریخ کا انتخاب لازمی ہے' : language === 'hi' ? 'तारीख़ चुनना अनिवार्य है' : 'Date is mandatory');
      return;
    }

    const isGoods = entryType === 'income' && entryDonationKind === 'goods';
    let numAmt = 0;
    if (!isGoods) {
      numAmt = parseFloat(entryAmount);
      if (isNaN(numAmt) || numAmt <= 0) {
        setEntryFormError(language === 'ur' ? 'براہ کرم درست رقم درج کریں' : language === 'hi' ? 'कृपया सही राशि दर्ज करें' : 'Please enter a valid amount');
        return;
      }
    } else {
      if (!entryItemName.trim()) {
        setEntryFormError(language === 'ur' ? 'برائے مہربانی سامان کا نام درج کریں' : language === 'hi' ? 'कृपया सामान का नाम दर्ज करें' : 'Please enter the item name');
        return;
      }
    }

    const newId = `open_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newEntry: OpenCashBookEntry = {
      id: newId,
      type: entryType,
      donationKind: entryType === 'income' ? entryDonationKind : 'cash',
      itemName: isGoods ? entryItemName.trim() : '',
      amount: numAmt,
      date: entryDate.trim(),
      name: entryName.trim() || (entryType === 'income' ? (isGoods ? 'سامان عطیہ' : 'عام چندہ') : 'عام خرچ'),
      category: isGoods ? 'Goods Donation / سامان عطیہ' : (entryCategory.trim() || 'General'),
      paymentMode: isGoods ? 'cash' : entryMode,
      receiptNo: entryReceiptNo.trim() || `CB-${Date.now().toString().slice(-4)}`,
      notes: entryNotes.trim() ? entryNotes.trim() : (isGoods ? `سامان: ${entryItemName.trim()}` : ''),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updated = [...entries, newEntry];
    setEntries(updated);
    try {
      localStorage.setItem('open_cash_book_entries', JSON.stringify(updated));
    } catch (e) {}

    setIsEntryModalOpen(false);
    setEntryAmount('');
    setEntryItemName('');
    setEntryDonationKind('cash');
    setEntryName('');
    setEntryNotes('');
    setEntryReceiptNo('');

    try {
      const docRef = doc(db, 'open_cash_book_entries', newId);
      await setDoc(docRef, sanitizeForFirestore(newEntry));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `open_cash_book_entries/${newId}`);
    }
  };

  // Handle Delete Entry
  const handleDeleteEntry = async (id: string) => {
    const confirmMsg = language === 'ur'
      ? 'کیا آپ واقعی اس اندراج کو ڈیلیٹ کرنا چاہتے ہیں؟'
      : language === 'hi'
        ? 'क्या आप वास्तव में इस प्रविष्टि को हटाना चाहते हैं?'
        : 'Are you sure you want to delete this cash book entry?';

    if (!window.confirm(confirmMsg)) return;

    const updated = entries.filter((item) => item.id !== id);
    setEntries(updated);
    try {
      localStorage.setItem('open_cash_book_entries', JSON.stringify(updated));
    } catch (e) {}

    try {
      const docRef = doc(db, 'open_cash_book_entries', id);
      await deleteDoc(docRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `open_cash_book_entries/${id}`);
    }
  };

  // Handle Clear All Entries in Cash Book
  const handleClearAllCashBookEntries = async () => {
    const confirmMsg = language === 'ur'
      ? 'کیا آپ واقعی کیش بک کے تمام اندراجات ڈیلیٹ کر کے کھاتہ صفر کرنا چاہتے ہیں؟'
      : language === 'hi'
        ? 'क्या आप वाकई कैश बुक की सभी प्रविष्टियां हटाना चाहते हैं?'
        : 'Are you sure you want to delete all entries in the Cash Book?';
    if (!window.confirm(confirmMsg)) return;

    setEntries([]);
    try {
      localStorage.removeItem('open_cash_book_entries');
    } catch {}

    try {
      const colRef = collection(db, 'open_cash_book_entries');
      const snap = await getDocs(colRef);
      for (const d of snap.docs) {
        await deleteDoc(d.ref);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'open_cash_book_entries');
    }
  };

  // Print Action
  const handlePrint = () => {
    triggerDirectPrint('printable-open-cashbook', language);
  };

  // Download PDF Action
  const handleDownloadPdf = async () => {
    const elem = document.getElementById('printable-open-cashbook');
    if (!elem) return;
    setIsGeneratingPdf(true);
    await new Promise((r) => setTimeout(r, 50));
    try {
      const monthSlug = selectedMonth === 'all' ? 'All_Time' : selectedMonth;
      const fileName = `CashBook_${monthSlug}.pdf`;
      await exportElementToPdf(elem, fileName, 'a4', 'p');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Direct Share PDF Action
  const handleDirectSharePdf = async () => {
    const elem = document.getElementById('printable-open-cashbook');
    if (!elem) return;
    setIsGeneratingPdf(true);
    await new Promise((r) => setTimeout(r, 50));
    try {
      const monthSlug = selectedMonth === 'all' ? 'All_Time' : selectedMonth;
      const fileName = `CashBook_${monthSlug}.pdf`;
      const pdfFile = await exportElementToPdf(elem, fileName, 'a4', 'p', false);
      if (pdfFile) {
        const shared = await sharePdfFile(
          pdfFile,
          `${currentTitle} - PDF Report`,
          `${currentTitle} Report (${selectedMonth === 'all' ? 'All Time' : selectedMonth}) - Balance: INR ${monthBalance.toLocaleString('en-IN')}`
        );
        if (shared) {
          setShareSuccess(true);
          setTimeout(() => setShareSuccess(false), 3000);
        } else {
          // Fallback to safe external WhatsApp share
          const msg = `*${currentTitle}*%0Aمدت: ${selectedMonth === 'all' ? 'مکمل' : selectedMonth}%0Aآمد: ₹ ${monthIncome.toLocaleString('en-IN')}%0Aخرچ: ₹ ${monthExpense.toLocaleString('en-IN')}%0Aمیزان: ₹ ${monthBalance.toLocaleString('en-IN')}`;
          void openShareUrl(`https://wa.me/?text=${msg}`, decodeURIComponent(msg));
        }
      }
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Heading display based on current active language
  const currentTitle = language === 'ur' ? config.titleUrdu : language === 'hi' ? config.titleHindi : config.titleEnglish;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Header Banner & Custom Title Editor */}
      <div className="bg-linear-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-emerald-300 shadow-inner">
              <BookOpen className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {language === 'ur' ? 'کھلا عوامی کھاتہ' : language === 'hi' ? 'खुला रोकड़ खाता' : 'Open Public Ledger'}
                </span>
                <button
                  onClick={() => setIsEditingConfig(!isEditingConfig)}
                  className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10 transition cursor-pointer"
                  title="ہیڈنگ / عنوان تبدیل کریں"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                {currentTitle}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/80 font-medium mt-0.5 max-w-2xl">
                {language === 'ur' ? config.subtitleUrdu : language === 'hi' ? config.subtitleHindi : config.subtitleEnglish}
              </p>
            </div>
          </div>

          {/* Action Buttons: Add Entry, Print, Send PDF, Download PDF */}
          <div className="flex items-center flex-wrap gap-2">
            
            {/* Direct Send PDF button */}
            <button
              onClick={handleDirectSharePdf}
              disabled={isGeneratingPdf}
              className="px-3.5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/25 active:scale-95 transition cursor-pointer"
              title="PDF بھیجیں / Send PDF"
            >
              {isGeneratingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>{language === 'ur' ? 'PDF بھیجیں' : language === 'hi' ? 'PDF भेजें' : 'Send PDF'}</span>
            </button>

            {/* Download PDF button */}
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="px-3.5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white border border-slate-700 font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition cursor-pointer"
              title="PDF ڈاؤنلوڈ کریں / Download PDF"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>{language === 'ur' ? 'PDF ڈاؤنلوڈ' : language === 'hi' ? 'PDF डाउनलोड' : 'Download PDF'}</span>
            </button>

            {/* Print button */}
            <button
              onClick={handlePrint}
              className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
              title="پرنٹ کریں / Print"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">{language === 'ur' ? 'پرنٹ' : language === 'hi' ? 'प्रिंट' : 'Print'}</span>
            </button>

            {/* Quick Action Button: Add Entry (No Password Required!) */}
            <button
              onClick={() => {
                setEntryFormError('');
                setIsEntryModalOpen(true);
              }}
              className="px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>
                {language === 'ur' ? 'نیا اندراج کریں' : language === 'hi' ? 'नई प्रविष्टि जोड़ें' : 'Add Cash Entry'}
              </span>
            </button>
          </div>
        </div>

        {/* Share notification banner */}
        {shareSuccess && (
          <div className="mt-4 bg-emerald-500/20 border border-emerald-400/40 rounded-xl px-4 py-2 text-xs text-emerald-200 font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{language === 'ur' ? 'پی ڈی ایف کامیابی سے بھیجی گئی!' : 'PDF shared successfully!'}</span>
          </div>
        )}

        {/* Inline Editor for Custom Title */}
        {isEditingConfig && (
          <form onSubmit={handleSaveConfig} className="mt-6 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-emerald-200 mb-1">اردو عنوان / Title (Urdu)</label>
              <input
                type="text"
                value={tempTitleUrdu}
                onChange={(e) => setTempTitleUrdu(e.target.value)}
                className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-emerald-200 mb-1">हिन्दी शीर्षक / Title (Hindi)</label>
              <input
                type="text"
                value={tempTitleHindi}
                onChange={(e) => setTempTitleHindi(e.target.value)}
                className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-emerald-200 mb-1">English Title</label>
              <input
                type="text"
                value={tempTitleEnglish}
                onChange={(e) => setTempTitleEnglish(e.target.value)}
                className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div className="sm:col-span-3 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingConfig(false)}
                className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
              >
                {language === 'ur' ? 'منسوخ' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-black text-slate-950 cursor-pointer shadow-md"
              >
                {language === 'ur' ? 'عنوان محفوظ کریں' : 'Save Title'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 4 Prominent Stat Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Opening Balance */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              {language === 'ur' ? 'سابقہ بقایا' : language === 'hi' ? 'पिछला शेष (ओपनिंग)' : 'Opening Balance'}
            </span>
            <span className={`text-2xl font-black font-mono mt-1 block ${
              openingBalance >= 0 ? 'text-slate-800' : 'text-rose-700'
            }`}>
              {formatMoney(openingBalance)}
            </span>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5 block">
              {selectedMonth === 'all'
                ? (language === 'ur' ? 'تمام ریکارڈز' : 'All records')
                : (language === 'ur' ? 'پچھلے مہینوں کی منتقلی' : language === 'hi' ? 'पिछले महीनों से कैरी' : 'Carried forward')}
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        {/* 2. Total Income */}
        <div className="bg-white rounded-2xl p-5 border border-emerald-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">
              {language === 'ur' ? 'کل آمدنی' : language === 'hi' ? 'कुल आमदनी' : 'Total Income'}
            </span>
            <span className="text-2xl font-black text-emerald-700 font-mono mt-1 block">
              +{formatMoney(monthIncome)}
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>

        {/* 3. Total Expense */}
        <div className="bg-white rounded-2xl p-5 border border-rose-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-rose-800 uppercase tracking-wider block">
              {language === 'ur' ? 'کل اخراجات' : language === 'hi' ? 'कुल ख़र्च' : 'Total Expense'}
            </span>
            <span className="text-2xl font-black text-rose-600 font-mono mt-1 block">
              -{formatMoney(monthExpense)}
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        {/* 4. Closing Balance */}
        <div className="bg-white rounded-2xl p-5 border-2 border-emerald-300 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-emerald-950 uppercase tracking-wider block">
              {language === 'ur' ? 'کل باقی رقم (میزان)' : language === 'hi' ? 'कुल बाक़ी (क्लोजिंग बैलेंस)' : 'Closing Balance'}
            </span>
            <span className={`text-2xl font-black font-mono mt-1 block ${
              closingBalance >= 0 ? 'text-emerald-900' : 'text-rose-700'
            }`}>
              {formatMoney(closingBalance)}
            </span>
            <span className="text-[10px] text-emerald-700 font-medium mt-0.5 block">
              {language === 'ur' ? 'سابقہ + آمد - خرچ' : language === 'hi' ? 'पिछला + आमद - ख़र्च' : 'Opening + Income - Expense'}
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Ledger Table Container (Target for PDF Generation and Print) */}
      <div 
        id="printable-open-cashbook" 
        className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden print:p-2"
        style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
      >
        
        {/* Table Filter Controls (Hidden in Print) */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={language === 'ur' ? 'تلاش کریں...' : 'Search records...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Month Filter */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
              >
                <option value="all">{language === 'ur' ? 'تمام مہینے (مکمل)' : 'All Months (Full)'}</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-bold">
              {rowsWithBalance.length} {language === 'ur' ? 'اندراجات' : 'entries'}
            </span>
            {entries.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllCashBookEntries}
                className="px-2.5 py-1 text-xs font-bold text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg flex items-center gap-1 cursor-pointer transition"
                title={language === 'ur' ? 'کیش بک صاف کریں' : 'Clear All Cash Book'}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{language === 'ur' ? 'کیش بک صاف کریں' : language === 'hi' ? 'कैश बुक साफ़ करें' : 'Clear All'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Printable Sheet Header (Centered in PDF and Print) */}
        <div className="p-6 text-center border-b border-slate-200 bg-white">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 text-center mx-auto">{currentTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'ur' ? 'مدت:' : 'Period:'} {selectedMonth === 'all' ? 'تمام ریکارڈز' : selectedMonth} • تاریخ اشاعت: {new Date().toLocaleDateString('en-GB')}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 p-3 bg-slate-50 border border-slate-200 rounded-xl text-center text-sm font-mono">
            <div className="p-2 border border-slate-200 rounded-lg bg-white">
              <span className="text-xs text-slate-500 block font-bold">سابقہ بقایا</span>
              <span className="text-base font-black text-slate-800">₹ {openingBalance.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-2 border border-emerald-200 rounded-lg bg-emerald-50 text-emerald-800 income-col">
              <span className="text-xs text-emerald-700 block font-bold">آمد (+)</span>
              <span className="text-base font-black">+₹ {monthIncome.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-2 border border-rose-200 rounded-lg bg-rose-50 text-rose-700 expense-col">
              <span className="text-xs text-rose-700 block font-bold">خرچ (-)</span>
              <span className="text-base font-black">-₹ {monthExpense.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-2 border border-slate-300 rounded-lg bg-white font-bold text-slate-900">
              <span className="text-xs text-slate-500 block font-bold">کل میزان</span>
              <span className="text-base font-black text-slate-950">₹ {closingBalance.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Full-width Responsive Table with Compact Row Height and 18px Bold Name */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-start">
            <thead className="bg-slate-100/90 text-slate-800 font-bold border-b border-slate-300">
              <tr>
                <th className="py-1.5 px-2 text-start w-10 text-xs font-black">#</th>
                <th className="py-1.5 px-2 text-start w-28 text-xs font-black">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{language === 'ur' ? 'تاریخ (لازمی)' : language === 'hi' ? 'तारीख़ (अनिवार्य)' : 'Date (Req)'}</span>
                  </div>
                </th>
                <th className="py-1.5 px-2 text-start text-xs font-black">{language === 'ur' ? 'نام / تفصیل' : language === 'hi' ? 'नाम व विवरण' : 'Name / Description'}</th>
                <th className="py-1.5 px-2 text-start w-24 text-xs font-black">{language === 'ur' ? 'رسید نمبر' : language === 'hi' ? 'रसीद नं.' : 'Receipt #'}</th>
                <th className="py-1.5 px-2 text-end w-28 text-emerald-950 bg-emerald-100/90 border-b border-emerald-400 font-black text-xs sm:text-sm income-col">
                  {language === 'ur' ? 'آمد (+)' : language === 'hi' ? 'आमदनी (+)' : 'Income (+)'}
                </th>
                <th className="py-1.5 px-2 text-end w-28 text-rose-950 bg-rose-100/90 border-b border-rose-400 font-black text-xs sm:text-sm expense-col">
                  {language === 'ur' ? 'خرچ (-)' : language === 'hi' ? 'ख़र्च (-)' : 'Expense (-)'}
                </th>
                <th className="py-1.5 px-2 text-end w-28 text-slate-900 bg-slate-200/90 border-b border-slate-300 font-black text-xs sm:text-sm">
                  {language === 'ur' ? 'بقایا میزان' : language === 'hi' ? 'बाक़ी बैलेंस' : 'Balance'}
                </th>
                <th className="py-1.5 px-2 text-center w-14 no-print text-xs">{language === 'ur' ? 'عمل' : language === 'hi' ? 'कार्रवाई' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {/* Opening Balance Row when viewing a specific month */}
              {selectedMonth !== 'all' && (
                <tr className="bg-slate-100/95 border-b border-slate-300 text-slate-800 font-medium">
                  <td className="py-1 px-2 font-mono text-slate-500 text-center text-xs font-bold">-</td>
                  <td className="py-1 px-2 font-mono font-bold text-slate-800 text-xs">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>{`${selectedMonth}-01`}</span>
                    </div>
                  </td>
                  <td className="py-1 px-2 font-bold text-slate-950 text-sm font-nastaleeq">
                    {language === 'ur' 
                      ? 'سابقہ جمع شدہ بقایا (پچھلے مہینوں کی منتقلی)' 
                      : language === 'hi' 
                        ? 'पिछला कैरी फॉरवर्ड बैलेंस (पिछले महीनों से प्राप्त)' 
                        : 'Balance Carried Forward (From Previous Months)'}
                  </td>
                  <td className="py-1 px-2 font-mono text-slate-400 text-xs">-</td>
                  <td className="py-1 px-2 text-end font-mono font-black text-emerald-900 bg-emerald-50/60 text-xs sm:text-sm income-col">
                    ₹ {openingBalance.toLocaleString('en-IN')}
                  </td>
                  <td className="py-1 px-2 text-end font-mono text-slate-400 text-xs sm:text-sm expense-col">-</td>
                  <td className="py-1 px-2 text-end font-mono font-black text-slate-950 text-xs sm:text-sm">
                    ₹ {openingBalance.toLocaleString('en-IN')}
                  </td>
                  <td className="py-1 px-2 text-center text-slate-400 text-xs no-print">-</td>
                </tr>
              )}

              {rowsWithBalance.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 font-medium text-sm">
                    {language === 'ur' ? 'کوئی اندراج موجود نہیں ہے' : language === 'hi' ? 'कोई प्रविष्टि नहीं मिली' : 'No cash book entries found'}
                  </td>
                </tr>
              ) : (
                rowsWithBalance.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-1 px-2 font-mono font-bold text-slate-600 text-xs">{item.serialNo}</td>
                    <td className="py-1 px-2 font-mono font-medium text-slate-700 text-xs">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>{item.date}</span>
                      </div>
                    </td>
                    <td className="py-1 px-2">
                      <div className="name-cell-bold font-nastaleeq font-bold text-black text-[18px] leading-[1.25] max-w-[280px] break-words">
                        {formatLocalizedText(item.name)}
                      </div>
                      {item.notes && <div className="text-[11px] text-slate-600 font-normal mt-0.5 leading-tight">{formatLocalizedText(item.notes)}</div>}
                    </td>
                    <td className="py-1 px-2 font-mono text-slate-600 text-xs">{item.receiptNo || '-'}</td>
                    <td className="py-1 px-2 text-end font-mono font-bold text-emerald-800 bg-emerald-50/50 text-xs sm:text-sm income-col">
                      {item.type === 'income' 
                        ? (item.donationKind === 'goods' 
                            ? <span className="inline-block font-nastaleeq text-xs font-bold text-emerald-900 bg-emerald-100/90 px-1.5 py-0.5 rounded border border-emerald-300">📦 {item.itemName || 'سامان عطیہ'}</span> 
                            : `+${formatMoney(item.amount)}`)
                        : '-'}
                    </td>
                    <td className="py-1 px-2 text-end font-mono font-bold text-rose-700 bg-rose-50/50 text-xs sm:text-sm expense-col">
                      {item.type === 'expense' ? `-${formatMoney(item.amount)}` : '-'}
                    </td>
                    <td className="py-1 px-2 text-end font-mono font-black text-slate-950 text-xs sm:text-sm">
                      {formatMoney(item.runningBalance)}
                    </td>
                    <td className="py-1 px-2 text-center no-print">
                      <button
                        onClick={() => handleDeleteEntry(item.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add New Entry (Public, no password!) */}
      {isEntryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black">
                    {language === 'ur' ? 'نیا کیش بک اندراج' : 'New Cash Book Entry'}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium">
                    {language === 'ur' ? 'بغیر کسی پاس ورڈ کے فوری اندراج' : 'Direct public entry'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsEntryModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddEntry} className="p-6 space-y-4 text-xs">
              {entryFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold text-xs">
                  {entryFormError}
                </div>
              )}
              {/* Type Toggle: Income vs Expense */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setEntryType('income')}
                  className={`py-2 rounded-xl font-black transition cursor-pointer ${
                    entryType === 'income' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {language === 'ur' ? 'آمدنی (+)' : 'Income (+)'}
                </button>
                <button
                  type="button"
                  onClick={() => setEntryType('expense')}
                  className={`py-2 rounded-xl font-black transition cursor-pointer ${
                    entryType === 'expense' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {language === 'ur' ? 'خرچ (-)' : 'Expense (-)'}
                </button>
              </div>

              {/* Income Kind Switcher: Cash vs Goods/Items */}
              {entryType === 'income' && (
                <div className="grid grid-cols-2 gap-2 p-1 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setEntryDonationKind('cash')}
                    className={`py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      entryDonationKind === 'cash'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-emerald-900 hover:bg-emerald-100/60'
                    }`}
                  >
                    <span>💵</span>
                    <span>{language === 'ur' ? 'نقد رقم (Cash)' : 'Cash'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntryDonationKind('goods')}
                    className={`py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      entryDonationKind === 'goods'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-emerald-900 hover:bg-emerald-100/60'
                    }`}
                  >
                    <span>📦</span>
                    <span>{language === 'ur' ? 'سامان / اشیاء (Item)' : 'Goods / Item'}</span>
                  </button>
                </div>
              )}

              {/* Amount (If Cash) OR Item Name (If Goods) */}
              {entryType === 'income' && entryDonationKind === 'goods' ? (
                <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3">
                  <label className="block text-[11px] font-bold text-amber-950 mb-1 flex items-center gap-1">
                    <span>📦</span>
                    <span>{language === 'ur' ? 'سامان کا نام اور تفصیل درج کریں' : 'Item Name / Description'} *</span>
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder={language === 'ur' ? 'مثلاً: 5 بوری سیمنٹ، 2 عدد پنکھے، قالین...' : 'e.g. 5 bags Cement, Fans, Carpet...'}
                    value={entryItemName}
                    onChange={(e) => setEntryItemName(e.target.value)}
                    className="w-full bg-white border border-amber-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 font-nastaleeq"
                  />
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="text-[10px] text-slate-500 font-medium">تجویز کردہ:</span>
                    {['سیمنٹ', 'پنکھا', 'قالین', 'ساؤنڈ سسٹم', 'پینٹ'].map((sugg) => (
                      <button
                        key={sugg}
                        type="button"
                        onClick={() => setEntryItemName(prev => prev ? `${prev} + ${sugg}` : sugg)}
                        className="px-2 py-0.5 rounded-md bg-white border border-amber-200 text-[10px] font-bold text-amber-900 hover:bg-amber-100 transition cursor-pointer"
                      >
                        +{sugg}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {language === 'ur' ? 'رقم درج کریں' : 'Amount'} *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    autoFocus
                    placeholder="0.00"
                    value={entryAmount}
                    onChange={(e) => setEntryAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-base font-black text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {entryType === 'income' 
                    ? (language === 'ur' ? 'عطیہ دینے والے کا نام (Donor Name)' : 'Donor Name') 
                    : (language === 'ur' ? 'وصول کنندہ کا نام (Payee Name)' : 'Payee Name')} *
                </label>
                <input
                  type="text"
                  required
                  placeholder={language === 'ur' ? 'نام درج کریں...' : 'Enter name...'}
                  value={entryName}
                  onChange={(e) => setEntryName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {language === 'ur' ? 'تاریخ' : language === 'hi' ? 'तारीख़' : 'Date'} <span className="text-rose-600 font-bold">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  />
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {language === 'ur' ? 'تاریخ منتخب کرنا لازمی ہے' : language === 'hi' ? 'तारीख़ चुनना अनिवार्य है' : 'Date is mandatory'}
                  </p>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {language === 'ur' ? 'ادائیگی کا ذریعہ' : 'Payment Mode'}
                  </label>
                  <select
                    value={entryMode}
                    onChange={(e) => setEntryMode(e.target.value as PaymentMode)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  >
                    <option value="cash">کیش (Cash)</option>
                    <option value="upi_online">آن لائن / UPI</option>
                    <option value="bank_transfer">بینک ٹرانسفر</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'تفصیل / نوٹ' : 'Notes'}
                </label>
                <input
                  type="text"
                  placeholder={language === 'ur' ? 'اختیاری تفصیل...' : 'Optional notes...'}
                  value={entryNotes}
                  onChange={(e) => setEntryNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEntryModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 font-bold hover:bg-slate-100 transition cursor-pointer"
                >
                  {language === 'ur' ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow-md shadow-emerald-600/25 transition cursor-pointer"
                >
                  {language === 'ur' ? 'محفوظ کریں' : 'Save Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
