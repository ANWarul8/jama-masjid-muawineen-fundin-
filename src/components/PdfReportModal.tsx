import React, { useMemo, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Transaction, FolderType } from '../types';
import { useMosque } from '../context/MosqueContext';
import { exportElementToPdf, sharePdfFile, triggerDirectPrint } from '../lib/pdfGenerator';
import {
  Printer,
  Share2,
  X,
  Download,
  FileSpreadsheet,
  Send,
  Calendar,
  CheckCircle2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { formatPeriodLabel, getPreviousMonthString, getNextMonthString } from '../lib/periodHelper';
import { generateUpiQrDataUrl, DEFAULT_MOSQUE_QR_URL } from '../lib/qrHelper';
import { openShareUrl } from '../lib/shareHelper';

function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function resolveValidMonth(val?: string): string {
  if (val && /^\d{4}-\d{2}$/.test(val)) {
    return val;
  }
  return getCurrentMonthKey();
}

export type PdfReportScope = 'month' | 'all';

type EntryWithBalance = Transaction & {
  runningBalance: number;
  serialIndex: number;
};

type PrintableTableItem =
  | {
      kind: 'month_header';
      key: string;
      monthKey: string;
      label: string;
      count: number;
    }
  | {
      kind: 'entry';
      key: string;
      tx: EntryWithBalance;
    }
  | {
      kind: 'month_subtotal';
      key: string;
      monthKey: string;
      label: string;
      totalIncome: number;
      totalExpense: number;
      netBalance: number;
    };

interface MonthlyGroupSummary {
  monthKey: string;
  label: string;
  rows: EntryWithBalance[];
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
}

interface PdfReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  folder: FolderType;
  transactions: Transaction[];
  allTransactions?: Transaction[];
  initialMonth?: string;
  initialScope?: PdfReportScope;
}

function sortChronological(list: Transaction[]): Transaction[] {
  return [...list].sort((a, b) => {
    const dateA = a.date || '';
    const dateB = b.date || '';
    if (dateA !== dateB) return dateA.localeCompare(dateB);
    const createdA = a.createdAt || '';
    const createdB = b.createdAt || '';
    if (createdA !== createdB) return createdA.localeCompare(createdB);
    return (a.id || '').localeCompare(b.id || '');
  });
}

export const PdfReportModal: React.FC<PdfReportModalProps> = ({
  isOpen,
  onClose,
  folder,
  transactions,
  allTransactions,
  initialMonth,
  initialScope = 'month',
}) => {
  const { language, formatLocalizedText, getFolderTitle, getFolderPaymentProfile } = useMosque();

  // Dual scope: 'month' (single standalone month from ₹0) OR 'all' (month-by-month grouped sections)
  const [reportScope, setReportScope] = useState<PdfReportScope>(initialScope);
  const [selectedMonth, setSelectedMonth] = useState<string>(() => resolveValidMonth(initialMonth));
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const progressTextRef = React.useRef<HTMLSpanElement>(null);
  const [downloadNotice, setDownloadNotice] = useState<string>('');
  const [shareSuccess, setShareSuccess] = useState<boolean>(false);
  const [activeQrUrl, setActiveQrUrl] = useState<string>(DEFAULT_MOSQUE_QR_URL);

  const paymentProfile = getFolderPaymentProfile(folder);

  useEffect(() => {
    let isCurrent = true;
    const resolveQr = async () => {
      if (paymentProfile.qrCodeMode === 'custom_image' && paymentProfile.customQrImageUrl) {
        if (isCurrent) setActiveQrUrl(paymentProfile.customQrImageUrl);
      } else if (paymentProfile.qrCodeMode === 'auto_upi' && paymentProfile.upiId?.trim()) {
        const gen = await generateUpiQrDataUrl(paymentProfile.upiId, paymentProfile.upiPayeeName);
        if (isCurrent) setActiveQrUrl(gen);
      } else {
        if (isCurrent) setActiveQrUrl(DEFAULT_MOSQUE_QR_URL);
      }
    };
    resolveQr();
    return () => {
      isCurrent = false;
    };
  }, [
    paymentProfile.qrCodeMode,
    paymentProfile.customQrImageUrl,
    paymentProfile.upiId,
    paymentProfile.upiPayeeName,
  ]);

  useEffect(() => {
    if (isOpen) {
      setSelectedMonth(resolveValidMonth(initialMonth));
      setReportScope(initialScope);
    }
  }, [initialMonth, initialScope, isOpen]);

  // All transactions belonging strictly to this folder
  const folderTransactionsAll = useMemo(() => {
    const sourceList = allTransactions || transactions;
    return sourceList.filter((tx) => {
      const matchFolder = tx.folder
        ? tx.folder === folder
        : folder === 'madrasa_nizamia'
          ? false
          : folder === 'muawineen'
            ? Boolean(tx.muawinId || tx.category === 'cat_muawin_pledge')
            : !tx.muawinId && tx.category !== 'cat_muawin_pledge';
      return matchFolder;
    });
  }, [allTransactions, transactions, folder]);

  // Available unique YYYY-MM months (always includes current month & currently selected month)
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    set.add(getCurrentMonthKey());
    set.add(selectedMonth);
    set.add(resolveValidMonth(initialMonth));
    folderTransactionsAll.forEach((t) => {
      if (t.date && /^\d{4}-\d{2}/.test(t.date)) {
        set.add(t.date.slice(0, 7));
      }
    });
    return Array.from(set).sort().reverse();
  }, [folderTransactionsAll, selectedMonth, initialMonth]);

  const handlePrevMonth = () => {
    setSelectedMonth((prev) => getPreviousMonthString(prev));
  };

  const handleNextMonth = () => {
    setSelectedMonth((prev) => getNextMonthString(prev));
  };

  // Build printable items + summary stats for either Single Month OR All Months (month-by-month grouped)
  const {
    printableItems,
    monthlyGroups,
    totalIncome,
    totalExpense,
    netBalance,
    totalRecordCount,
  } = useMemo(() => {
    if (reportScope === 'month') {
      const monthTx = sortChronological(
        folderTransactionsAll.filter((tx) => Boolean(tx.date && tx.date.startsWith(selectedMonth)))
      );

      let running = 0;
      let incomeSum = 0;
      let expenseSum = 0;

      const rows: EntryWithBalance[] = monthTx.map((tx, idx) => {
        const amt = Number(tx.amount || 0);
        if (tx.type === 'income') {
          running += amt;
          incomeSum += amt;
        } else {
          running -= amt;
          expenseSum += amt;
        }
        return {
          ...tx,
          runningBalance: running,
          serialIndex: idx + 1,
        };
      });

      const items: PrintableTableItem[] = rows.map((row) => ({
        kind: 'entry',
        key: row.id,
        tx: row,
      }));

      return {
        printableItems: items,
        monthlyGroups: [
          {
            monthKey: selectedMonth,
            label: formatPeriodLabel(selectedMonth, language),
            rows,
            totalIncome: incomeSum,
            totalExpense: expenseSum,
            netBalance: incomeSum - expenseSum,
          },
        ] as MonthlyGroupSummary[],
        totalIncome: incomeSum,
        totalExpense: expenseSum,
        netBalance: incomeSum - expenseSum,
        totalRecordCount: rows.length,
      };
    }

    // All Print mode: Group strictly by YYYY-MM in chronological order, each month starting fresh from ₹0
    const bucketMap = new Map<string, Transaction[]>();
    folderTransactionsAll.forEach((tx) => {
      const mKey = tx.date && /^\d{4}-\d{2}/.test(tx.date) ? tx.date.slice(0, 7) : '0000-00';
      const arr = bucketMap.get(mKey);
      if (arr) {
        arr.push(tx);
      } else {
        bucketMap.set(mKey, [tx]);
      }
    });

    const sortedMonthKeys = Array.from(bucketMap.keys()).sort((a, b) => a.localeCompare(b));
    const items: PrintableTableItem[] = [];
    const groups: MonthlyGroupSummary[] = [];
    let grandIncome = 0;
    let grandExpense = 0;
    let grandCount = 0;

    for (const monthKey of sortedMonthKeys) {
      const rawList = sortChronological(bucketMap.get(monthKey) || []);
      const label =
        monthKey === '0000-00'
          ? language === 'ur'
            ? 'بغیر تاریخ'
            : language === 'hi'
              ? 'बिना तारीख़'
              : 'Undated'
          : formatPeriodLabel(monthKey, language);

      let running = 0;
      let mIncome = 0;
      let mExpense = 0;

      const rows: EntryWithBalance[] = rawList.map((tx, idx) => {
        const amt = Number(tx.amount || 0);
        if (tx.type === 'income') {
          running += amt;
          mIncome += amt;
        } else {
          running -= amt;
          mExpense += amt;
        }
        return {
          ...tx,
          runningBalance: running,
          serialIndex: idx + 1,
        };
      });

      const mNet = mIncome - mExpense;
      grandIncome += mIncome;
      grandExpense += mExpense;
      grandCount += rows.length;

      groups.push({
        monthKey,
        label,
        rows,
        totalIncome: mIncome,
        totalExpense: mExpense,
        netBalance: mNet,
      });

      items.push({
        kind: 'month_header',
        key: `hdr-${monthKey}`,
        monthKey,
        label,
        count: rows.length,
      });

      rows.forEach((row) => {
        items.push({
          kind: 'entry',
          key: `${monthKey}-${row.id}`,
          tx: row,
        });
      });

      items.push({
        kind: 'month_subtotal',
        key: `sub-${monthKey}`,
        monthKey,
        label,
        totalIncome: mIncome,
        totalExpense: mExpense,
        netBalance: mNet,
      });
    }

    return {
      printableItems: items,
      monthlyGroups: groups,
      totalIncome: grandIncome,
      totalExpense: grandExpense,
      netBalance: grandIncome - grandExpense,
      totalRecordCount: grandCount,
    };
  }, [reportScope, folderTransactionsAll, selectedMonth, language]);

  // Paginate printable items into discrete A4 pages with orphan month-header prevention
  const paginatedPages = useMemo(() => {
    const page1Capacity = reportScope === 'all' ? 24 : 26;
    const subsequentCapacity = reportScope === 'all' ? 27 : 29;

    const pages: Array<{
      pageIndex: number;
      items: PrintableTableItem[];
      isFirstPage: boolean;
      isLastPage: boolean;
    }> = [];

    if (printableItems.length === 0) {
      pages.push({
        pageIndex: 0,
        items: [],
        isFirstPage: true,
        isLastPage: true,
      });
      return pages;
    }

    let cursor = 0;
    let pageIdx = 0;

    while (cursor < printableItems.length) {
      const isFirst = pageIdx === 0;
      const capacity = isFirst ? page1Capacity : subsequentCapacity;
      const chunk: PrintableTableItem[] = [];

      while (cursor < printableItems.length && chunk.length < capacity) {
        const nextItem = printableItems[cursor];
        // Avoid placing a month section header as the very last line of a page
        if (nextItem.kind === 'month_header' && chunk.length >= capacity - 1 && chunk.length > 0) {
          break;
        }
        chunk.push(nextItem);
        cursor++;
      }

      const isLast = cursor >= printableItems.length;
      pages.push({
        pageIndex: pageIdx,
        items: chunk,
        isFirstPage: isFirst,
        isLastPage: isLast,
      });
      pageIdx++;
    }

    return pages;
  }, [printableItems, reportScope]);

  const isMasjid = folder === 'jama_masjid';
  const isMadrasa = folder === 'madrasa_nizamia';
  const folderTitle = getFolderTitle(folder);
  const showQr = paymentProfile.showQr;
  const folderFileSlug =
    folder === 'madrasa_nizamia'
      ? 'Madrasa_Nizamia'
      : folder === 'muawineen'
        ? 'Muawineen'
        : 'Jama_Masjid';

  if (!isOpen) return null;

  const totalMonthCount = monthlyGroups.length;
  const periodLabel =
    reportScope === 'all'
      ? language === 'ur'
        ? `تمام مہینے — ماہ وار (${totalMonthCount} ماہ)`
        : language === 'hi'
          ? `सभी महीने — माहवार (${totalMonthCount} माह)`
          : `All Months — Month-by-Month (${totalMonthCount} Months)`
      : formatPeriodLabel(selectedMonth, language);

  const fileSlugSuffix = reportScope === 'all' ? 'All_Months' : selectedMonth;

  const handlePrint = () => {
    const fileName = `${folderFileSlug}_Report_${fileSlugSuffix}`;
    triggerDirectPrint('printable-pdf-sheet', language, fileName);
  };

  const handleDownloadDirectPdf = async () => {
    const elem = document.getElementById('printable-pdf-sheet');
    if (!elem) return;
    setIsGeneratingPdf(true);
    await new Promise((r) => setTimeout(r, 60));
    try {
      const fileName = `${folderFileSlug}_Report_${fileSlugSuffix}.pdf`;
      const qrUrl = showQr ? activeQrUrl : undefined;
      await exportElementToPdf(
        elem,
        fileName,
        'a4',
        'p',
        true,
        qrUrl,
        language,
        (_current, _total, msg) => {
          if (progressTextRef.current) {
            progressTextRef.current.textContent = msg;
          }
        }
      );
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDirectSharePdf = async () => {
    const elem = document.getElementById('printable-pdf-sheet');
    if (!elem) return;
    setIsGeneratingPdf(true);
    await new Promise((r) => setTimeout(r, 60));
    try {
      const fileName = `${folderFileSlug}_Report_${fileSlugSuffix}.pdf`;
      const qrUrl = showQr ? activeQrUrl : undefined;
      const pdfFile = await exportElementToPdf(
        elem,
        fileName,
        'a4',
        'p',
        false,
        qrUrl,
        language,
        (_current, _total, msg) => {
          if (progressTextRef.current) {
            progressTextRef.current.textContent = msg;
          }
        }
      );
      if (pdfFile) {
        const shared = await sharePdfFile(
          pdfFile,
          `${folderTitle} - ${periodLabel} PDF Report`,
          `${folderTitle} Financial Report (${periodLabel}) - Net Balance: INR ${netBalance.toLocaleString('en-IN')}`
        );
        if (shared) {
          setShareSuccess(true);
          setTimeout(() => setShareSuccess(false), 3000);
        } else {
          const blobUrl = URL.createObjectURL(pdfFile);
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(blobUrl);
          }, 1500);
          handleWhatsAppShare();
        }
      } else {
        handleWhatsAppShare();
      }
    } catch (err) {
      console.warn('PDF export/share error:', err);
      handleWhatsAppShare();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleWhatsAppShare = () => {
    const today = new Date().toISOString().slice(0, 10);
    const monthlyBreakdown =
      reportScope === 'all' && monthlyGroups.length > 0
        ? `%0A%0A*ماہ وار خلاصہ:*%0A${monthlyGroups
            .map(
              (g) =>
                `• ${g.label}: آمد ₹${g.totalIncome.toLocaleString('en-IN')} | خرچ ₹${g.totalExpense.toLocaleString('en-IN')} | باقی ₹${g.netBalance.toLocaleString('en-IN')}`
            )
            .join('%0A')}`
        : '';

    const msg = `*${folderTitle} مالیاتی رپورٹ*%0Aماہ / مدت: ${periodLabel}%0Aتاریخ اشاعت: ${today}%0A%0A*خلاصہ حساب:*%0A• کل موصولہ آمد: ₹ ${totalIncome.toLocaleString('en-IN')}%0A• کل مصارف و خرچ: ₹ ${totalExpense.toLocaleString('en-IN')}%0A• *کل باقی رقم (میزان): ₹ ${netBalance.toLocaleString('en-IN')}*${monthlyBreakdown}%0A%0Aکل اندراجات: ${totalRecordCount}%0Aجَزَاكُمُ اللَّهُ خَيْرًا`;
    void openShareUrl(`https://wa.me/?text=${msg}`, decodeURIComponent(msg));
  };

  return createPortal(
    <div className="pdf-report-portal fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-200 my-auto flex flex-col max-h-[92vh]">
        {/* Controls Bar (Hidden in Print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-slate-200 bg-slate-50 no-print">
          <div className="flex items-center flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-900">
              <FileSpreadsheet className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                {folderTitle} ·{' '}
                {language === 'ur' ? 'پرنٹ و PDF' : language === 'hi' ? 'प्रिंट व PDF' : 'Print & PDF'}
              </span>
            </span>

            {/* Dual Scope Switcher: Monthly Print vs All Print (Month-by-Month) */}
            <div
              className="inline-flex items-center p-0.5 bg-slate-200/80 rounded-xl border border-slate-300/70"
              role="tablist"
              aria-label={
                language === 'ur'
                  ? 'پرنٹ موڈ منتخب کریں'
                  : language === 'hi'
                    ? 'प्रिंट मोड चुनें'
                    : 'Print report mode'
              }
            >
              <button
                type="button"
                role="tab"
                aria-selected={reportScope === 'month'}
                onClick={() => setReportScope('month')}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  reportScope === 'month'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {language === 'ur'
                    ? 'ماہانہ پرنٹ'
                    : language === 'hi'
                      ? 'मासिक प्रिंट'
                      : 'Monthly Print'}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={reportScope === 'all'}
                onClick={() => setReportScope('all')}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  reportScope === 'all'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {language === 'ur'
                    ? 'مکمل پرنٹ (ماہ وار)'
                    : language === 'hi'
                      ? 'सभी प्रिंट (माहवार)'
                      : 'All Print (Monthly)'}
                </span>
              </button>
            </div>

            {/* Single-Month Stepper & Selector (shown in Monthly Print mode) */}
            {reportScope === 'month' && (
              <div
                className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5 text-xs shadow-2xs"
                dir="ltr"
              >
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-1 text-slate-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-md transition-colors cursor-pointer"
                  title={
                    language === 'ur' ? 'پچھلا مہینہ' : language === 'hi' ? 'पिछला महीना' : 'Previous Month'
                  }
                  aria-label="Previous Month"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-1.5 px-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
                  >
                    {availableMonths.map((m) => (
                      <option key={m} value={m}>
                        {formatPeriodLabel(m, language)}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-1 text-slate-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-md transition-colors cursor-pointer"
                  title={
                    language === 'ur' ? 'اگلا مہینہ' : language === 'hi' ? 'अगला महीना' : 'Next Month'
                  }
                  aria-label="Next Month"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {reportScope === 'all'
                ? `(${totalMonthCount} ${
                    language === 'ur' ? 'ماہ' : language === 'hi' ? 'माह' : 'mo'
                  } · ${totalRecordCount} ${
                    language === 'ur' ? 'اندراجات' : language === 'hi' ? 'प्रविष्टियां' : 'records'
                  })`
                : `(${totalRecordCount} ${
                    language === 'ur' ? 'اندراجات' : language === 'hi' ? 'प्रविष्टियां' : 'records'
                  })`}
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-1.5">
            {/* Direct Send PDF button */}
            <button
              onClick={handleDirectSharePdf}
              disabled={isGeneratingPdf}
              className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              title="ڈائریکٹ PDF بھیجیں / डायरेक्ट PDF भेजें / Direct Send PDF"
            >
              {isGeneratingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>
                {language === 'ur'
                  ? 'ڈائریکٹ PDF بھیجیں'
                  : language === 'hi'
                    ? 'डायरेक्ट PDF भेजें'
                    : 'Send PDF'}
              </span>
            </button>

            {/* Real PDF File Download Button */}
            <button
              onClick={handleDownloadDirectPdf}
              disabled={isGeneratingPdf}
              className="px-3 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-700/20 transition-all cursor-pointer"
              title="پی ڈی ایف ڈاؤن لوڈ / Download PDF"
            >
              <Download className="w-4 h-4" />
              <span>
                {language === 'ur'
                  ? 'PDF ڈاؤن لوڈ'
                  : language === 'hi'
                    ? 'PDF डाउनलोड'
                    : 'Download PDF'}
              </span>
            </button>

            {/* Print */}
            <button
              onClick={handlePrint}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{language === 'ur' ? 'پرنٹ' : language === 'hi' ? 'प्रिंट' : 'Print'}</span>
            </button>

            {/* WhatsApp Summary Share */}
            <button
              onClick={handleWhatsAppShare}
              className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="WhatsApp Text Summary"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Smooth Generation Progress Overlay with dynamic stage label */}
        {isGeneratingPdf && (
          <div className="bg-emerald-50/95 border-b border-emerald-200 px-4 py-3 flex items-center justify-between no-print animate-in fade-in duration-150">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-emerald-200/80 flex items-center justify-center">
                <Loader2 className="w-4 h-4 text-emerald-800 animate-spin" />
              </div>
              <div>
                <span
                  ref={progressTextRef}
                  className="font-nastaleeq text-sm font-bold text-emerald-950 block leading-tight"
                >
                  {language === 'ur'
                    ? 'پی ڈی ایف تیار ہو رہی ہے، ایک لمحہ انتظار فرمائیں...'
                    : 'Generating high-speed PDF...'}
                </span>
                <span className="text-[10px] text-emerald-700 font-mono block">
                  {language === 'ur'
                    ? 'بغیر کسی تاخیر کے ہلکی اور تیز فائل پروسیس ہو رہی ہے'
                    : 'Ultra-fast, zero-lag background processing'}
                </span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-800 bg-white px-2.5 py-1 rounded-full border border-emerald-200 shadow-xs">
              {paginatedPages.length} {language === 'ur' ? 'صفحات' : language === 'hi' ? 'पृष्ठ' : 'pages'}
            </span>
          </div>
        )}

        {/* Share notification banner */}
        {shareSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs text-emerald-800 font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>
              {language === 'ur'
                ? 'پی ڈی ایف کامیابی سے بھیجی گئی!'
                : language === 'hi'
                  ? 'PDF सफलतापूर्वक भेजी गई!'
                  : 'PDF shared successfully!'}
            </span>
          </div>
        )}

        {/* Vector PDF Quality Notice Banner */}
        {downloadNotice && (
          <div className="bg-emerald-700 text-white px-4 py-2.5 text-xs font-bold flex items-center justify-between no-print animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
              <span className="font-nastaleeq text-sm">{downloadNotice}</span>
            </div>
            <button
              onClick={() => setDownloadNotice('')}
              className="p-1 hover:bg-emerald-800 rounded-lg text-emerald-100 hover:text-white cursor-pointer ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Printable Document Body: Structured into discrete, print-identical A4 pages */}
        <div
          className={`p-2 sm:p-4 print:p-0 overflow-y-auto bg-slate-100/60 print:bg-white text-slate-900 relative ${
            language === 'ur' ? 'font-nastaleeq' : language === 'hi' ? 'font-hindi' : 'font-sans'
          }`}
          id="printable-pdf-sheet"
          dir={language === 'ur' ? 'rtl' : 'ltr'}
        >
          {paginatedPages.map((page) => (
            <div
              key={page.pageIndex}
              className="pdf-page bg-white text-slate-900 border border-slate-300 shadow-md my-4 first:mt-0 last:mb-0 p-4 sm:p-5 print:p-2 print:border-none print:shadow-none print:my-0 flex flex-col justify-start relative overflow-hidden mx-auto min-h-[1123px] print:min-h-0 print:h-auto print:max-h-[280mm]"
              style={{
                width: '100%',
                maxWidth: '794px',
                boxSizing: 'border-box',
                backgroundColor: '#ffffff',
                color: '#0f172a',
              }}
            >
              {/* Page Content Container */}
              <div className="relative z-10 flex-1 flex flex-col">
                {/* Subtle Watermark: Exactly centered on each page for Jama Masjid */}
                {isMasjid && (
                  <div
                    className="watermark-bg absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0"
                    style={{ opacity: 0.022 }}
                    aria-hidden="true"
                  >
                    <img
                      src="/assets/aistudio/IMG-20260517-WA0001_292e0485.jpg"
                      alt="Jama Masjid Watermark"
                      className="w-[340px] h-[340px] object-contain grayscale filter"
                      crossOrigin="anonymous"
                    />
                  </div>
                )}

                {/* Jama Masjid WhatsApp Group QR Code Badge: Positioned at Top Right Corner of EVERY Page */}
                {isMasjid && (
                  <div
                    className="whatsapp-group-badge absolute top-1 right-1 sm:top-2 sm:right-2 z-20 flex flex-col items-center bg-white/95 p-1 rounded-md border border-slate-300 shadow-2xs select-none"
                    style={{ direction: 'rtl' }}
                  >
                    <div className="w-[42px] h-[42px] sm:w-[46px] sm:h-[46px] p-0.5 bg-white rounded border border-slate-200 overflow-hidden flex items-center justify-center">
                      <img
                        src="/assets/aistudio/jama_masjid_whatsapp_qr_clean.jpg"
                        alt="جامع مسجد واٹس ایپ گروپ کیو آر"
                        className="w-full h-full object-contain"
                        crossOrigin="anonymous"
                      />
                    </div>
                    <span className="text-[7.5px] font-bold text-emerald-950 font-nastaleeq leading-none mt-0.5 block text-center">
                      {language === 'ur'
                        ? 'واٹس ایپ گروپ'
                        : language === 'hi'
                          ? 'व्हाट्सएप ग्रुप'
                          : 'WhatsApp Group'}
                    </span>
                    <a
                      href="https://chat.whatsapp.com/IZf1IxHGjn5Ju6gUEB2KiP?s=cl&p=a&iam=2"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[6.5px] font-mono text-emerald-800 hover:text-emerald-950 block text-center leading-none mt-0.5 font-bold tracking-tighter"
                      title="https://chat.whatsapp.com/IZf1IxHGjn5Ju6gUEB2KiP?s=cl&p=a&iam=2"
                    >
                      chat.whatsapp.com
                    </a>
                  </div>
                )}

                {/* Header: Full header on Page 1, clean running header on Page 2+ */}
                {page.isFirstPage ? (
                  <div className="relative z-10 pb-1 border-b border-emerald-800/30 print:pb-0.5">
                    {showQr && (
                      <div className="flex flex-col items-center justify-center mb-1 text-center">
                        <div className="w-[46px] h-[46px] p-0.5 bg-white rounded-md border border-slate-300 shadow-xs overflow-hidden flex items-center justify-center">
                          <img
                            src={activeQrUrl}
                            alt="یو پی آئی کیو آر کوڈ"
                            className="w-full h-full object-contain rounded"
                            crossOrigin="anonymous"
                          />
                        </div>
                        <span className="text-[7.5px] font-bold text-emerald-950 mt-0.5 leading-none font-nastaleeq block text-center">
                          {language === 'ur'
                            ? 'اسکین کر کے تعاون کریں'
                            : language === 'hi'
                              ? 'स्कैन कर सहयोग दें'
                              : 'Scan & Donate'}
                        </span>
                        {paymentProfile.upiId && (
                          <span className="text-[9.5px] sm:text-[10.5px] font-mono font-black text-slate-950 leading-none mt-0.5 block text-center tracking-wide">
                            UPI ID: {paymentProfile.upiId}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="text-center px-4">
                      {language === 'ur' ? (
                        <p className="font-arabic text-emerald-800 text-sm font-bold text-center block w-full mb-0.5">
                          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                        </p>
                      ) : language === 'hi' ? (
                        <p className="text-emerald-800 text-xs font-bold text-center block w-full mb-0.5">
                          ॥ बिस्मिल्लाहिर्रहमानिर्रहीम ॥
                        </p>
                      ) : (
                        <p className="text-emerald-800 text-[11px] font-bold uppercase tracking-wider text-center block w-full mb-0.5 font-mono">
                          In the Name of Allah, Most Gracious, Most Merciful
                        </p>
                      )}

                      <h1 className="text-xl sm:text-2xl font-black text-slate-900 text-center tracking-tight leading-tight">
                        {folderTitle}
                      </h1>
                      <p className="text-xs font-bold text-emerald-800 text-center leading-tight">
                        {reportScope === 'all'
                          ? language === 'ur'
                            ? 'باضابطہ مکمل مالیاتی گوشوارہ (ماہ وار علیحدہ حساب)'
                            : language === 'hi'
                              ? 'आधिकारिक संपूर्ण वित्तीय विवरण (माहवार अलग-अलग हिसाब)'
                              : 'Official Complete Financial Accounts (Month-by-Month Ledger)'
                          : language === 'ur'
                            ? 'باضابطہ ماہانہ مالیاتی گوشوارہ'
                            : language === 'hi'
                              ? 'आधिकारिक मासिक वित्तीय आय-व्यय विवरण'
                              : 'Official Monthly Financial Accounts & Ledger Statement'}
                      </p>
                      <div className="flex items-center justify-center gap-3 text-[11px] text-slate-500 mt-0.5 font-mono">
                        <span>
                          {language === 'ur'
                            ? 'ماہ / مدت:'
                            : language === 'hi'
                              ? 'अवधि / माह:'
                              : 'Period:'}{' '}
                          {periodLabel}
                        </span>
                        <span>•</span>
                        <span>
                          {language === 'ur'
                            ? 'تاریخ اشاعت:'
                            : language === 'hi'
                              ? 'जारी करने की तिथि:'
                              : 'Date of Issue:'}{' '}
                          {new Date().toLocaleDateString('en-GB')}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="relative z-10 pb-1 border-b border-emerald-800/30 mb-1">
                    {showQr && (
                      <div className="flex flex-col items-center justify-center mb-1 text-center">
                        <div className="w-[40px] h-[40px] p-0.5 bg-white rounded-md border border-slate-300 shadow-xs overflow-hidden flex items-center justify-center">
                          <img
                            src={activeQrUrl}
                            alt="یو پی آئی کیو آر کوڈ"
                            className="w-full h-full object-contain rounded"
                            crossOrigin="anonymous"
                          />
                        </div>
                        <span className="text-[7.5px] font-bold text-emerald-950 mt-0.5 leading-none font-nastaleeq block text-center">
                          {language === 'ur'
                            ? 'اسکین کر کے تعاون کریں'
                            : language === 'hi'
                              ? 'स्कैन कर सहयोग दें'
                              : 'Scan & Donate'}
                        </span>
                        {paymentProfile.upiId && (
                          <span className="text-[8.5px] sm:text-[9.5px] font-mono font-black text-slate-950 leading-none mt-0.5 block text-center tracking-wide">
                            UPI ID: {paymentProfile.upiId}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="text-center px-4">
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                        {folderTitle}
                      </h2>
                      <p className="text-xs font-bold text-emerald-800 leading-tight">
                        {reportScope === 'all'
                          ? language === 'ur'
                            ? 'مکمل مالیاتی گوشوارہ (ماہ وار)'
                            : language === 'hi'
                              ? 'संपूर्ण वित्तीय विवरण (माहवार)'
                              : 'Complete Accounts (Month-by-Month)'
                          : language === 'ur'
                            ? 'باضابطہ ماہانہ مالیاتی گوشوارہ'
                            : language === 'hi'
                              ? 'आधिकारिक मासिक वित्तीय आय-व्यय विवरण'
                              : 'Official Monthly Financial Accounts'}{' '}
                        • {periodLabel} •{' '}
                        {language === 'ur'
                          ? `صفحہ ${page.pageIndex + 1} / ${paginatedPages.length}`
                          : language === 'hi'
                            ? `पृष्ठ ${page.pageIndex + 1} / ${paginatedPages.length}`
                            : `Page ${page.pageIndex + 1} / ${paginatedPages.length}`}
                      </p>
                    </div>
                  </div>
                )}

                {/* Summary Stat Strip: ONLY on Page 1 */}
                {page.isFirstPage && (
                  <div className="grid grid-cols-3 gap-2 my-2 p-1.5 bg-slate-50 rounded-lg border border-slate-200 text-center print:my-1.5 print:p-1 print:border-slate-300">
                    <div className="bg-emerald-50/70 rounded p-1 income-col">
                      <span className="text-[11px] sm:text-xs font-black text-emerald-950 block leading-tight">
                        {reportScope === 'all'
                          ? language === 'ur'
                            ? 'مکمل آمد (+)'
                            : language === 'hi'
                              ? 'कुल आमदनी (+)'
                              : 'All-Time Income (+)'
                          : language === 'ur'
                            ? 'ماہانہ آمد (+)'
                            : language === 'hi'
                              ? 'मासिक आमदनी (+)'
                              : 'Month Income (+)'}
                      </span>
                      <span className="text-sm sm:text-base font-black font-mono tabular-nums text-emerald-900 block leading-tight mt-0.5">
                        +₹ {totalIncome.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="border-x border-slate-200 bg-rose-50/70 rounded p-1 expense-col">
                      <span className="text-[11px] sm:text-xs font-black text-rose-950 block leading-tight">
                        {reportScope === 'all'
                          ? language === 'ur'
                            ? 'مکمل خرچ (-)'
                            : language === 'hi'
                              ? 'कुल ख़र्च (-)'
                              : 'All-Time Expense (-)'
                          : language === 'ur'
                            ? 'ماہانہ خرچ (-)'
                            : language === 'hi'
                              ? 'मासिक ख़र्च (-)'
                              : 'Month Expense (-)'}
                      </span>
                      <span className="text-sm sm:text-base font-black font-mono tabular-nums text-rose-800 block leading-tight mt-0.5">
                        -₹ {totalExpense.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="p-1">
                      <span className="text-[11px] sm:text-xs font-black text-slate-900 block leading-tight">
                        {reportScope === 'all'
                          ? language === 'ur'
                            ? 'مکمل باقی رقم (میزان)'
                            : language === 'hi'
                              ? 'कुल बाक़ी (बैलेंस)'
                              : 'All-Time Net Balance'
                          : language === 'ur'
                            ? 'اس ماہ کا باقی (میزان)'
                            : language === 'hi'
                              ? 'इस माह का बाक़ी (बैलेंस)'
                              : 'Month Net Balance'}
                      </span>
                      <span
                        className={`text-sm sm:text-base font-black font-mono tabular-nums block leading-tight mt-0.5 ${
                          netBalance >= 0 ? 'text-emerald-950' : 'text-rose-900'
                        }`}
                      >
                        ₹ {netBalance.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                )}

                {/* Table: Repeated with exact column headers on EVERY page */}
                <div className="border border-slate-300 rounded-lg overflow-hidden mt-1 shadow-xs">
                  <table className="w-full text-xs sm:text-sm text-start" style={{ borderCollapse: 'collapse' }}>
                    <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 font-bold">
                      {isMadrasa ? (
                        <tr>
                          <th className="py-1 px-1.5 text-start w-12 text-xs font-black border border-slate-300 font-mono">
                            {language === 'ur' ? 'نمبر شمار' : language === 'hi' ? 'क्र. सं.' : 'Ser No'}
                          </th>
                          <th className="py-1 px-2 text-start text-xs font-black border border-slate-300 min-w-[165px]">
                            {language === 'ur' ? 'نام' : language === 'hi' ? 'नाम' : 'Name'}
                          </th>
                          <th className="py-1 px-1.5 text-start w-24 text-xs font-black border border-slate-300 font-mono">
                            {language === 'ur' ? 'فون نمبر' : language === 'hi' ? 'नंबर' : 'Number'}
                          </th>
                          <th className="py-1 px-2 text-start text-xs font-black border border-slate-300 min-w-[115px]">
                            {language === 'ur' ? 'سامان' : language === 'hi' ? 'सामान' : 'Saman'}
                          </th>
                          <th className="py-1 px-2 text-end w-24 text-emerald-950 bg-emerald-100 border border-slate-300 font-black text-xs income-col">
                            {language === 'ur' ? 'آمد (+)' : language === 'hi' ? 'आमद (+)' : 'Aamad (+)'}
                          </th>
                          <th className="py-1 px-2 text-end w-24 text-rose-950 bg-rose-100 border border-slate-300 font-black text-xs expense-col">
                            {language === 'ur' ? 'خرچ (-)' : language === 'hi' ? 'ख़र्च (-)' : 'Kharch (-)'}
                          </th>
                          <th className="py-1 px-2 text-end w-26 text-slate-900 bg-slate-200 border border-slate-300 font-black text-xs">
                            {language === 'ur' ? 'بقایا' : language === 'hi' ? 'बाक़ी' : 'Baqaya'}
                          </th>
                        </tr>
                      ) : (
                        <tr>
                          <th className="py-1 px-1.5 text-start w-9 text-xs font-black border border-slate-300">#</th>
                          <th className="py-1 px-1.5 text-center w-22 text-xs font-black border border-slate-300 font-mono">
                            {language === 'ur' ? 'تاریخ' : language === 'hi' ? 'तारीख़' : 'Date'}
                          </th>
                          <th className="py-1 px-2 text-start text-xs font-black border border-slate-300 min-w-[210px]">
                            {language === 'ur' ? 'نام' : language === 'hi' ? 'नाम' : 'Name'}
                          </th>
                          <th className="py-1 px-1.5 text-start w-24 text-xs font-black border border-slate-300 font-mono">
                            {language === 'ur' ? 'فون نمبر' : language === 'hi' ? 'फ़ोन नंबर' : 'Phone'}
                          </th>
                          <th className="py-1 px-2 text-end w-26 text-emerald-950 bg-emerald-100 border border-slate-300 font-black text-xs income-col">
                            {language === 'ur' ? 'آمد (+)' : language === 'hi' ? 'आमदनी (+)' : 'Income (+)'}
                          </th>
                          <th className="py-1 px-2 text-end w-26 text-rose-950 bg-rose-100 border border-slate-300 font-black text-xs expense-col">
                            {language === 'ur' ? 'خرچ (-)' : language === 'hi' ? 'ख़र्च (-)' : 'Expense (-)'}
                          </th>
                          <th className="py-1 px-2 text-end w-26 text-slate-900 bg-slate-200 border border-slate-300 font-black text-xs">
                            {language === 'ur' ? 'بقایا میزان' : language === 'hi' ? 'बाक़ी बैलेंस' : 'Balance'}
                          </th>
                        </tr>
                      )}
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {page.items.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-6 text-center text-slate-500 text-sm border border-slate-300">
                            {reportScope === 'all'
                              ? language === 'ur'
                                ? 'اس فولڈر میں ابھی تک کوئی اندراج موجود نہیں'
                                : language === 'hi'
                                  ? 'इस फ़ोल्डर में अभी तक कोई प्रविष्टि नहीं है'
                                  : 'No records found in this folder yet'
                              : language === 'ur'
                                ? 'اس مہینے میں کوئی اندراج موجود نہیں (ابتدائی میزان ₹ 0)'
                                : language === 'hi'
                                  ? 'इस महीने में कोई प्रविष्टि नहीं है (शुरुआती बैलेंस ₹ 0)'
                                  : 'No entries recorded for this month (Fresh ₹0 start)'}
                          </td>
                        </tr>
                      ) : (
                        page.items.map((item) => {
                          if (item.kind === 'month_header') {
                            return (
                              <tr key={item.key} className="bg-emerald-50/90 border-y border-emerald-300">
                                <td
                                  colSpan={7}
                                  className="py-1.5 px-2.5 border border-slate-300 text-emerald-950 font-black text-xs sm:text-sm"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span>
                                      {language === 'ur'
                                        ? `ماہ: ${item.label}`
                                        : language === 'hi'
                                          ? `माह: ${item.label}`
                                          : `Month: ${item.label}`}
                                    </span>
                                    <span className="text-[11px] font-mono tabular-nums font-bold text-emerald-800">
                                      {item.count}{' '}
                                      {language === 'ur'
                                        ? 'اندراجات · ابتدائی میزان ₹0'
                                        : language === 'hi'
                                          ? 'प्रविष्टियाँ · शुरुआती बैलेंस ₹0'
                                          : 'entries · Fresh ₹0 start'}
                                    </span>
                                  </div>
                                </td>
                              </tr>
                            );
                          }

                          if (item.kind === 'month_subtotal') {
                            return (
                              <tr key={item.key} className="bg-slate-100/90 font-bold border-b-2 border-slate-400">
                                <td
                                  colSpan={4}
                                  className="py-1 px-2 text-start text-slate-900 font-black text-xs border border-slate-300"
                                >
                                  {language === 'ur'
                                    ? `${item.label} کا ماہانہ خلاصہ:`
                                    : language === 'hi'
                                      ? `${item.label} का मासिक योग:`
                                      : `${item.label} Subtotal:`}
                                </td>
                                <td className="py-1 px-2 text-end font-mono tabular-nums text-emerald-950 bg-emerald-100/60 font-black text-xs sm:text-sm income-col border border-slate-300">
                                  +₹ {item.totalIncome.toLocaleString('en-IN')}
                                </td>
                                <td className="py-1 px-2 text-end font-mono tabular-nums text-rose-950 bg-rose-100/60 font-black text-xs sm:text-sm expense-col border border-slate-300">
                                  -₹ {item.totalExpense.toLocaleString('en-IN')}
                                </td>
                                <td className="py-1 px-2 text-end font-mono tabular-nums font-black text-slate-950 bg-slate-200/70 text-xs sm:text-sm border border-slate-300">
                                  ₹ {item.netBalance.toLocaleString('en-IN')}
                                </td>
                              </tr>
                            );
                          }

                          const tx = item.tx;
                          const isInc = tx.type === 'income';
                          const amt = Number(tx.amount || 0);
                          const localizedName = formatLocalizedText(tx.donorOrPayeeName);
                          const localizedItem = tx.itemName ? formatLocalizedText(tx.itemName) : '';

                          if (isMadrasa) {
                            return (
                              <tr key={item.key} className="hover:bg-slate-50/70">
                                <td className="py-[2px] px-1.5 font-mono tabular-nums font-bold text-slate-600 text-xs border border-slate-300">
                                  {tx.serialIndex}
                                </td>
                                <td className="py-[2px] px-2 text-start border border-slate-300">
                                  <div className="name-cell-bold font-nastaleeq font-bold text-black text-[17.5px] leading-[1.2] break-words">
                                    {localizedName}
                                  </div>
                                </td>
                                <td className="py-[2px] px-1.5 font-mono text-slate-600 text-xs border border-slate-300">
                                  {tx.phone || '-'}
                                </td>
                                <td className="py-[2px] px-2 text-start font-nastaleeq font-semibold text-slate-900 text-sm leading-tight border border-slate-300 break-words">
                                  {localizedItem || '-'}
                                </td>
                                <td className="py-[2px] px-2 text-end font-mono tabular-nums font-bold text-emerald-800 bg-emerald-50/50 text-xs sm:text-sm income-col border border-slate-300">
                                  {isInc && amt > 0 ? `+₹ ${amt.toLocaleString('en-IN')}` : '-'}
                                </td>
                                <td className="py-[2px] px-2 text-end font-mono tabular-nums font-bold text-rose-700 bg-rose-50/50 text-xs sm:text-sm expense-col border border-slate-300">
                                  {!isInc && amt > 0 ? `-₹ ${amt.toLocaleString('en-IN')}` : '-'}
                                </td>
                                <td className="py-[2px] px-2 text-end font-mono tabular-nums font-black text-slate-950 text-xs sm:text-sm border border-slate-300">
                                  ₹ {tx.runningBalance.toLocaleString('en-IN')}
                                </td>
                              </tr>
                            );
                          }

                          return (
                            <tr key={item.key} className="hover:bg-slate-50/70">
                              <td className="py-[2px] px-1.5 font-mono tabular-nums font-bold text-slate-600 text-xs border border-slate-300">
                                {tx.serialIndex}
                              </td>
                              <td className="py-[2px] px-1.5 font-mono text-slate-700 text-center text-xs font-medium border border-slate-300">
                                {tx.date}
                              </td>
                              <td className="py-[2px] px-2 text-start border border-slate-300">
                                <div className="name-cell-bold font-nastaleeq font-bold text-black text-[17.5px] leading-[1.2] break-words">
                                  {localizedName}
                                </div>
                              </td>
                              <td className="py-[2px] px-1.5 font-mono text-slate-600 text-xs border border-slate-300">
                                {tx.phone || '-'}
                              </td>
                              <td className="py-[2px] px-2 text-end font-mono tabular-nums font-bold text-emerald-800 bg-emerald-50/50 text-xs sm:text-sm income-col border border-slate-300">
                                {isInc ? (
                                  tx.donationKind === 'goods' ? (
                                    <span className="inline-block font-nastaleeq text-xs font-bold text-emerald-950 bg-emerald-100/90 px-1 py-0.5 rounded border border-emerald-300">
                                      {tx.itemName || 'سامان عطیہ'}
                                    </span>
                                  ) : (
                                    `+₹ ${tx.amount.toLocaleString('en-IN')}`
                                  )
                                ) : (
                                  '-'
                                )}
                              </td>
                              <td className="py-[2px] px-2 text-end font-mono tabular-nums font-bold text-rose-700 bg-rose-50/50 text-xs sm:text-sm expense-col border border-slate-300">
                                {!isInc ? `-₹ ${tx.amount.toLocaleString('en-IN')}` : '-'}
                              </td>
                              <td className="py-[2px] px-2 text-end font-mono tabular-nums font-black text-slate-950 text-xs sm:text-sm border border-slate-300">
                                ₹ {tx.runningBalance.toLocaleString('en-IN')}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>

                    {/* Table summary row: ONLY on the LAST page */}
                    {page.isLastPage && (
                      <tfoot className="bg-slate-100 font-bold border-t border-slate-300 text-xs sm:text-sm">
                        <tr>
                          <td colSpan={4} className="py-1.5 px-2 text-start text-slate-900 font-black border border-slate-300">
                            {reportScope === 'all'
                              ? language === 'ur'
                                ? `مجموعی میزان (تمام ${totalMonthCount} مہینے):`
                                : language === 'hi'
                                  ? `कुल महायोग (सभी ${totalMonthCount} महीने):`
                                  : `Grand Total (All ${totalMonthCount} Months):`
                              : language === 'ur'
                                ? 'اس ماہ کا مجموعی میزان (کل خلاصہ):'
                                : language === 'hi'
                                  ? 'इस माह का कुल योग व अंतिम बैलेंस:'
                                  : 'Monthly Total & Net Balance:'}
                          </td>
                          <td className="py-1.5 px-2 text-end font-mono tabular-nums text-emerald-950 bg-emerald-100/70 font-black text-sm sm:text-base income-col border border-slate-300">
                            +₹ {totalIncome.toLocaleString('en-IN')}
                          </td>
                          <td className="py-1.5 px-2 text-end font-mono tabular-nums text-rose-950 bg-rose-100/70 font-black text-sm sm:text-base expense-col border border-slate-300">
                            -₹ {totalExpense.toLocaleString('en-IN')}
                          </td>
                          <td className="py-1.5 px-2 text-end font-mono tabular-nums font-black text-slate-950 bg-slate-200/60 text-sm sm:text-base border border-slate-300">
                            ₹ {netBalance.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>

                {/* Important Notice Box: ONLY on the LAST page under the summary table */}
                {page.isLastPage && (
                  <div className="mt-2.5 p-2 px-3 bg-slate-50 border border-slate-300 rounded-md text-center shadow-2xs">
                    <p className="font-nastaleeq font-bold text-xs sm:text-sm text-slate-900 leading-normal">
                      {language === 'ur'
                        ? 'نوٹ: اگر کسی حضرات کا نام چھوٹ گیا ہو تو برائے مہربانی خزانچی صاحب سے رابطہ کریں۔'
                        : language === 'hi'
                          ? 'नोट: यदि किसी व्यक्ति का नाम छूट गया हो, तो कृपया ख़ज़ांची साहब से संपर्क करें।'
                          : "Note: If anyone's name is inadvertently omitted, please contact the Treasurer."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
};
