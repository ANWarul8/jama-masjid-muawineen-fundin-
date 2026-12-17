import React, { useState, useMemo } from 'react';
import { Transaction, FolderType, Language } from '../types';
import {
  Download,
  FileJson,
  FileSpreadsheet,
  Check,
  X,
  ShieldCheck,
  HardDriveDownload,
  Calendar,
  Layers,
  Database,
  AlertCircle
} from 'lucide-react';

interface DataExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  folder?: FolderType | 'all';
  language: Language;
  formatMoney: (amount: number) => string;
}

export const DataExportModal: React.FC<DataExportModalProps> = ({
  isOpen,
  onClose,
  transactions,
  folder = 'all',
  language,
  formatMoney
}) => {
  const [selectedFolder, setSelectedFolder] = useState<FolderType | 'all'>(folder);
  const [exportFormat, setExportFormat] = useState<'json' | 'csv'>('json');
  const [dateRangeFilter, setDateRangeFilter] = useState<'all' | 'this_month' | 'last_month' | 'this_year'>('all');
  const [copiedStatus, setCopiedStatus] = useState<boolean>(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  // Sync selected folder with prop if modal re-opens
  React.useEffect(() => {
    setSelectedFolder(folder);
  }, [folder, isOpen]);

  const resolveTxFolder = (tx: Transaction): FolderType => {
    if (tx.folder) return tx.folder;
    if (tx.category?.startsWith('cat_madrasa_')) return 'madrasa_nizamia';
    return (tx.muawinId || tx.category === 'cat_muawin_pledge') ? 'muawineen' : 'jama_masjid';
  };

  // Filter transactions based on selected folder and date range
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // Folder filter
      if (selectedFolder !== 'all') {
        if (resolveTxFolder(tx) !== selectedFolder) return false;
      }

      // Date range filter
      if (dateRangeFilter !== 'all' && tx.date) {
        const txDate = new Date(tx.date);
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();

        if (dateRangeFilter === 'this_month') {
          if (txDate.getFullYear() !== currentYear || txDate.getMonth() !== currentMonth) {
            return false;
          }
        } else if (dateRangeFilter === 'last_month') {
          const lastMonthDate = new Date(currentYear, currentMonth - 1, 1);
          if (
            txDate.getFullYear() !== lastMonthDate.getFullYear() ||
            txDate.getMonth() !== lastMonthDate.getMonth()
          ) {
            return false;
          }
        } else if (dateRangeFilter === 'this_year') {
          if (txDate.getFullYear() !== currentYear) {
            return false;
          }
        }
      }

      return true;
    });
  }, [transactions, selectedFolder, dateRangeFilter]);

  // Aggregate stats for export preview
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach(t => {
      const amt = Number(t.amount || 0);
      if (t.type === 'income') income += amt;
      else expense += amt;
    });
    return {
      count: filteredTransactions.length,
      income,
      expense,
      balance: income - expense
    };
  }, [filteredTransactions]);

  if (!isOpen) return null;

  // Convert array of transactions into clean, comma-separated CSV with standard headers & quoted cells
  const generateCSV = (records: Transaction[]): string => {
    const headers = [
      'Transaction ID',
      'Date',
      'Folder',
      'Type',
      'Amount',
      'Goods / Saman',
      'Category',
      'Fund Bucket',
      'Donor / Payee Name',
      'Phone Number',
      'Receipt / Voucher No',
      'Payment Mode',
      'Month Covered',
      'Muawin ID',
      'Notes',
      'Recorded By',
      'Created At'
    ];

    const escapeCSV = (value: any): string => {
      if (value === null || value === undefined) return '""';
      const str = String(value).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = records.map(tx => {
      const resolvedFolder = resolveTxFolder(tx);
      const folderLabel =
        resolvedFolder === 'madrasa_nizamia'
          ? 'Madrasa Nizamia'
          : resolvedFolder === 'muawineen'
            ? 'Muawineen Funding'
            : 'Jama Masjid';
      
      return [
        escapeCSV(tx.id),
        escapeCSV(tx.date || ''),
        escapeCSV(folderLabel),
        escapeCSV(tx.type),
        escapeCSV(tx.amount),
        escapeCSV(tx.itemName || ''),
        escapeCSV(tx.category || ''),
        escapeCSV(tx.fundBucket || 'general'),
        escapeCSV(tx.donorOrPayeeName || ''),
        escapeCSV(tx.phone || ''),
        escapeCSV(tx.receiptOrVoucherNo || ''),
        escapeCSV(tx.paymentMode || 'cash'),
        escapeCSV(tx.monthCovered || ''),
        escapeCSV(tx.muawinId || ''),
        escapeCSV(tx.notes || ''),
        escapeCSV(tx.recordedBy || ''),
        escapeCSV(tx.createdAt || '')
      ].join(',');
    });

    // Prepend UTF-8 BOM so Excel & spreadsheet applications recognize Urdu / Hindi characters properly
    return '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  };

  // Convert array of transactions into structured JSON
  const generateJSON = (records: Transaction[]): string => {
    const payload = {
      app: 'Hisab-O-Kitab (Masjid & Muawineen Management)',
      exportedAt: new Date().toISOString(),
      exportScope: selectedFolder,
      dateRange: dateRangeFilter,
      summary: {
        totalRecords: records.length,
        totalIncome: stats.income,
        totalExpense: stats.expense,
        netBalance: stats.balance
      },
      transactions: records.map(tx => ({
        id: tx.id,
        folder: resolveTxFolder(tx),
        type: tx.type,
        amount: Number(tx.amount || 0),
        donationKind: tx.donationKind || 'cash',
        itemName: tx.itemName || null,
        date: tx.date,
        category: tx.category,
        fundBucket: tx.fundBucket,
        donorOrPayeeName: tx.donorOrPayeeName,
        phone: tx.phone || null,
        receiptOrVoucherNo: tx.receiptOrVoucherNo,
        paymentMode: tx.paymentMode,
        monthCovered: tx.monthCovered || null,
        muawinId: tx.muawinId || null,
        notes: tx.notes || null,
        recordedBy: tx.recordedBy || null,
        createdAt: tx.createdAt,
        updatedAt: tx.updatedAt
      }))
    };

    return JSON.stringify(payload, null, 2);
  };

  // Trigger browser download
  const handleDownload = () => {
    const timestamp = new Date().toISOString().slice(0, 10);
    const folderSlug = selectedFolder === 'all' ? 'all_folders' : selectedFolder;
    const filename = `Hisab_O_Kitab_${folderSlug}_backup_${timestamp}.${exportFormat}`;

    let blob: Blob;
    if (exportFormat === 'csv') {
      const csvContent = generateCSV(filteredTransactions);
      blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    } else {
      const jsonContent = generateJSON(filteredTransactions);
      blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(filename);
    setTimeout(() => {
      setDownloadSuccess(null);
    }, 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-linear-to-r from-emerald-900 via-slate-900 to-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shadow-inner">
              <HardDriveDownload className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black tracking-tight">
                  {language === 'ur'
                    ? 'ڈیٹا بیک اپ و ڈاؤنلوڈ'
                    : language === 'hi'
                      ? 'डेटा बैकअप एवं डाउनलोड'
                      : 'Database Export & Offline Backup'}
                </h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Admin
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium">
                {language === 'ur'
                  ? 'آف لائن بیک اپ کیلئے تمام یا مخصوص ٹرانزیکشنز کو JSON یا CSV میں محفوظ کریں'
                  : language === 'hi'
                    ? 'ऑफ़लाइन बैकअप हेतु सभी या चयनित ट्रांज़ेक्शन JSON या CSV में डाउनलोड करें'
                    : 'Download transaction ledger records in JSON or CSV for offline safekeeping'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          
          {/* Format Selection (JSON vs CSV) */}
          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
              {language === 'ur' ? '1. فائل فارمیٹ منتخب کریں' : language === 'hi' ? '1. फ़ाइल फ़ॉर्मेट चुनें' : '1. Select Export Format'}
            </label>
            <div className="grid grid-cols-2 gap-3">
              
              {/* JSON Option */}
              <button
                type="button"
                onClick={() => setExportFormat('json')}
                className={`p-3.5 rounded-2xl border text-start flex items-start gap-3 transition-all cursor-pointer ${
                  exportFormat === 'json'
                    ? 'border-emerald-600 bg-emerald-50/70 shadow-xs ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className={`p-2 rounded-xl ${
                  exportFormat === 'json' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  <FileJson className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 font-black text-sm text-slate-900">
                    <span>JSON File (.json)</span>
                    {exportFormat === 'json' && <Check className="w-4 h-4 text-emerald-600" />}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {language === 'ur'
                      ? 'مکمل ڈیٹا، اسٹرکچر اور سیٹنگز کے ساتھ محفوظ'
                      : language === 'hi'
                        ? 'संपूर्ण डेटा व मेटाडाटा के साथ सुरक्षित बैकअप'
                        : 'Full structured database schema for programmatic restore'}
                  </p>
                </div>
              </button>

              {/* CSV Option */}
              <button
                type="button"
                onClick={() => setExportFormat('csv')}
                className={`p-3.5 rounded-2xl border text-start flex items-start gap-3 transition-all cursor-pointer ${
                  exportFormat === 'csv'
                    ? 'border-emerald-600 bg-emerald-50/70 shadow-xs ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className={`p-2 rounded-xl ${
                  exportFormat === 'csv' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 font-black text-sm text-slate-900">
                    <span>Excel / CSV (.csv)</span>
                    {exportFormat === 'csv' && <Check className="w-4 h-4 text-emerald-600" />}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {language === 'ur'
                      ? 'ایکسل یا گوگل شیٹس میں کھولنے کیلئے موزوں'
                      : language === 'hi'
                        ? 'एक्सेल व स्प्रेडशीट में खोलने हेतु उपयुक्त'
                        : 'Tabular format for Microsoft Excel & Google Sheets'}
                  </p>
                </div>
              </button>

            </div>
          </div>

          {/* Folder Scope Selection */}
          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
              {language === 'ur' ? '2. فولڈر کا دائرہ اختیار' : language === 'hi' ? '2. फ़ोल्डर दायरा' : '2. Folder Scope'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setSelectedFolder('all')}
                className={`px-3 py-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  selectedFolder === 'all'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {language === 'ur' ? 'تمام فولڈرز' : language === 'hi' ? 'सभी फ़ोल्डर' : 'All Folders'}
              </button>
              
              <button
                type="button"
                onClick={() => setSelectedFolder('jama_masjid')}
                className={`px-3 py-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  selectedFolder === 'jama_masjid'
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jama Masjid'}
              </button>

              <button
                type="button"
                onClick={() => setSelectedFolder('muawineen')}
                className={`px-3 py-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  selectedFolder === 'muawineen'
                    ? 'bg-indigo-700 text-white border-indigo-700 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {language === 'ur' ? 'معاونین فنڈنگ' : language === 'hi' ? 'मुआविनीन' : 'Muawineen'}
              </button>

              <button
                type="button"
                onClick={() => setSelectedFolder('madrasa_nizamia')}
                className={`px-3 py-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  selectedFolder === 'madrasa_nizamia'
                    ? 'bg-amber-700 text-white border-amber-700 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {language === 'ur' ? 'مدرسہ نظامیہ' : language === 'hi' ? 'मदरसा निज़ामिया' : 'Madrasa Nizamia'}
              </button>
            </div>
          </div>

          {/* Date Filter Range */}
          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
              {language === 'ur' ? '3. تاریخ یا مدت کا انتخاب' : language === 'hi' ? '3. तारीख या अवधि' : '3. Date Range'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'all', ur: 'تمام ریکارڈز', hi: 'सभी रिकॉर्ड', en: 'All Time' },
                { id: 'this_month', ur: 'موجودہ مہینہ', hi: 'वर्तमान माह', en: 'This Month' },
                { id: 'last_month', ur: 'گزشتہ مہینہ', hi: 'पिछला माह', en: 'Last Month' },
                { id: 'this_year', ur: 'موجودہ سال', hi: 'वर्तमान वर्ष', en: 'This Year' }
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDateRangeFilter(opt.id as any)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    dateRangeFilter === opt.id
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-300 ring-2 ring-emerald-500/20'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {language === 'ur' ? opt.ur : language === 'hi' ? opt.hi : opt.en}
                </button>
              ))}
            </div>
          </div>

          {/* Export Preview Summary Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-500 font-bold border-b border-slate-200 pb-2">
              <span className="flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-slate-600" />
                {language === 'ur' ? 'بیک اپ فائل کا پیشگی جائزہ' : language === 'hi' ? 'बैकअप फ़ाइल पूर्वावलोकन' : 'Backup Summary Preview'}
              </span>
              <span className="font-mono text-slate-800 bg-slate-200 px-2 py-0.5 rounded-md font-black">
                {stats.count} {language === 'ur' ? 'اندراجات' : language === 'hi' ? 'प्रविष्टियां' : 'records'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-2xs">
                <span className="text-[10px] text-slate-500 font-bold block">
                  {language === 'ur' ? 'کل آمد' : language === 'hi' ? 'कुल आमद' : 'Income'}
                </span>
                <span className="text-xs font-mono font-black text-emerald-700">
                  +{formatMoney(stats.income)}
                </span>
              </div>

              <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-2xs">
                <span className="text-[10px] text-slate-500 font-bold block">
                  {language === 'ur' ? 'کل خرچ' : language === 'hi' ? 'कुल ख़र्च' : 'Expense'}
                </span>
                <span className="text-xs font-mono font-black text-rose-700">
                  -{formatMoney(stats.expense)}
                </span>
              </div>

              <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-2xs">
                <span className="text-[10px] text-slate-500 font-bold block">
                  {language === 'ur' ? 'باقی (میزان)' : language === 'hi' ? 'कुल बाक़ी' : 'Net Balance'}
                </span>
                <span className={`text-xs font-mono font-black ${stats.balance >= 0 ? 'text-emerald-800' : 'text-rose-800'}`}>
                  {formatMoney(stats.balance)}
                </span>
              </div>
            </div>
          </div>

          {/* Success Notification */}
          {downloadSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {language === 'ur'
                  ? `بیک اپ فائل کامیابی سے ڈاؤنلوڈ ہو گئی: ${downloadSuccess}`
                  : language === 'hi'
                    ? `बैकअप फ़ाइल सफलतापूर्वक डाउनलोड हो गई: ${downloadSuccess}`
                    : `Backup file downloaded successfully: ${downloadSuccess}`}
              </span>
            </div>
          )}

        </div>

        {/* Modal Footer / Action Button */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            {language === 'ur' ? 'بند کریں' : language === 'hi' ? 'बंद करें' : 'Close'}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={filteredTransactions.length === 0}
            className={`px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all shadow-md cursor-pointer ${
              filteredTransactions.length === 0
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/25 active:scale-98'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>
              {language === 'ur'
                ? `ڈاؤنلوڈ بیک اپ (${exportFormat.toUpperCase()})`
                : language === 'hi'
                  ? `बैकअप डाउनलोड करें (${exportFormat.toUpperCase()})`
                  : `Download Backup (${exportFormat.toUpperCase()})`}
            </span>
          </button>
        </div>

      </div>
    </div>
  );
};
