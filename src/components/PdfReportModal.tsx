import React, { useMemo, useState } from 'react';
import { Transaction, FolderType } from '../types';
import { useMosque } from '../context/MosqueContext';
import { exportElementToPdf, sharePdfFile, triggerDirectPrint } from '../lib/pdfGenerator';
import { Printer, Share2, X, Download, FileSpreadsheet, Send, Calendar, CheckCircle2, Loader2 } from 'lucide-react';

interface PdfReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  folder: FolderType;
  transactions: Transaction[];
}

export const PdfReportModal: React.FC<PdfReportModalProps> = ({
  isOpen,
  onClose,
  folder,
  transactions
}) => {
  const { language } = useMosque();

  // Month filter state
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [shareSuccess, setShareSuccess] = useState<boolean>(false);

  // Available unique months in records
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach(t => {
      if (t.date && t.date.length >= 7) {
        set.add(t.date.slice(0, 7));
      }
    });
    return Array.from(set).sort().reverse();
  }, [transactions]);

  // Filter transactions strictly for this folder and selected month
  const folderList = useMemo(() => {
    const list = transactions.filter(tx => {
      const matchFolder = tx.folder 
        ? tx.folder === folder 
        : folder === 'muawineen' 
          ? (!!tx.muawinId || tx.category === 'cat_muawin_pledge')
          : (!tx.muawinId && tx.category !== 'cat_muawin_pledge');

      if (!matchFolder) return false;
      if (selectedMonth !== 'all') {
        return tx.date && tx.date.startsWith(selectedMonth);
      }
      return true;
    });

    // Chronological order for running balance
    return [...list].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [transactions, folder, selectedMonth]);

  // Compute running balance & totals
  const { rowsWithBalance, totalIncome, totalExpense, netBalance } = useMemo(() => {
    let running = 0;
    let incomeSum = 0;
    let expenseSum = 0;

    const rows = folderList.map((tx, idx) => {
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
        serialIndex: idx + 1
      };
    });

    return {
      rowsWithBalance: rows,
      totalIncome: incomeSum,
      totalExpense: expenseSum,
      netBalance: incomeSum - expenseSum
    };
  }, [folderList]);

  if (!isOpen) return null;

  const isMuawineen = folder === 'muawineen';

  // Strict folder title - NEVER cross-mix!
  const folderTitle = isMuawineen
    ? (language === 'ur' ? 'معاونین فنڈنگ' : language === 'hi' ? 'मुआविनीन फ़ंडिंग' : 'Muawineen Funding')
    : (language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jamia Masjid');

  const periodLabel = selectedMonth === 'all'
    ? (language === 'ur' ? 'مکمل ریکارڈ' : language === 'hi' ? 'पूरा रिकॉर्ड' : 'All Time')
    : selectedMonth;

  const handlePrint = () => {
    triggerDirectPrint('printable-pdf-sheet');
  };

  const handleDownloadDirectPdf = async () => {
    const elem = document.getElementById('printable-pdf-sheet');
    if (!elem) return;
    setIsGeneratingPdf(true);
    try {
      const monthSlug = selectedMonth === 'all' ? 'All_Time' : selectedMonth;
      const fileName = `${folder === 'muawineen' ? 'Muawineen' : 'Jamia_Masjid'}_Report_${monthSlug}.pdf`;
      await exportElementToPdf(elem, fileName, 'a4', 'p');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDirectSharePdf = async () => {
    const elem = document.getElementById('printable-pdf-sheet');
    if (!elem) return;
    setIsGeneratingPdf(true);
    try {
      const monthSlug = selectedMonth === 'all' ? 'All_Time' : selectedMonth;
      const fileName = `${folder === 'muawineen' ? 'Muawineen' : 'Jamia_Masjid'}_Report_${monthSlug}.pdf`;
      const pdfFile = await exportElementToPdf(elem, fileName, 'a4', 'p');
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
          handleWhatsAppShare();
        }
      }
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleWhatsAppShare = () => {
    const today = new Date().toISOString().slice(0, 10);
    const msg = `*${folderTitle} مالیاتی رپورٹ*%0Aماہ / مدت: ${periodLabel}%0Aتاریخ اشاعت: ${today}%0A%0A*خلاصہ حساب:*%0A• کل موصولہ آمد: ₹ ${totalIncome.toLocaleString('en-IN')}%0A• کل مصارف و خرچ: ₹ ${totalExpense.toLocaleString('en-IN')}%0A• *کل باقی رقم (میزان): ₹ ${netBalance.toLocaleString('en-IN')}*%0A%0Aکل اندراجات: ${rowsWithBalance.length}%0Aجَزَاكُمُ اللَّهُ خَيْرًا`;
    window.open(`https://wa.me/?text=${msg}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-200 my-auto flex flex-col max-h-[92vh]">
        
        {/* Controls Bar (Hidden in Print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 bg-slate-50 no-print">
          <div className="flex items-center flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              <FileSpreadsheet className="w-4 h-4" />
              <span>{folderTitle} - {language === 'ur' ? 'پی ڈی ایف رپورٹ' : language === 'hi' ? 'पीडीएफ़ रिपोर्ट' : 'PDF Report'}</span>
            </span>

            {/* Month Filter Selector */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent font-medium text-slate-800 outline-none cursor-pointer"
              >
                <option value="all">
                  {language === 'ur' ? 'تمام مہینے (مکمل)' : language === 'hi' ? 'सभी महीने (सम्पूर्ण)' : 'All Months (Full)'}
                </option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <span className="text-xs text-slate-500 font-mono">
              ({rowsWithBalance.length} {language === 'ur' ? 'اندراجات' : language === 'hi' ? 'प्रविष्टियां' : 'records'})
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
              {isGeneratingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>{language === 'ur' ? 'ڈائریکٹ PDF بھیجیں' : language === 'hi' ? 'डायरेक्ट PDF भेजें' : 'Send PDF'}</span>
            </button>

            {/* Real PDF File Download Button */}
            <button
              onClick={handleDownloadDirectPdf}
              disabled={isGeneratingPdf}
              className="px-3 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-700/20 transition-all cursor-pointer"
              title="پی ڈی ایف ڈاؤن لوڈ / Download PDF"
            >
              <Download className="w-4 h-4" />
              <span>{language === 'ur' ? 'PDF ڈاؤن لوڈ' : language === 'hi' ? 'PDF डाउनलोड' : 'Download PDF'}</span>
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
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Share notification banner */}
        {shareSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs text-emerald-800 font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{language === 'ur' ? 'پی ڈی ایف کامیابی سے بھیجی گئی!' : language === 'hi' ? 'PDF सफलतापूर्वक भेजी गई!' : 'PDF shared successfully!'}</span>
          </div>
        )}

        {/* Printable Document Body (High DPI capture target) */}
        <div 
          className="p-8 overflow-y-auto bg-white text-slate-900 print:p-2" 
          id="printable-pdf-sheet"
          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
        >
          
          {/* Header */}
          <div className="text-center pb-5 border-b-2 border-emerald-800/40">
            <p className="font-arabic text-emerald-800 text-base font-bold">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              {folderTitle}
            </h1>
            <p className="text-sm font-bold text-emerald-800 mt-0.5">
              {language === 'ur' ? 'باضابطہ ماہانہ مالیاتی گوشوارہ' : language === 'hi' ? 'आधिकारिक मासिक वित्तीय रिपोर्ट' : 'Official Financial Accounts Sheet'}
            </p>
            <div className="flex items-center justify-center gap-4 text-xs text-slate-500 mt-1.5 font-mono">
              <span>{language === 'ur' ? 'ماہ / مدت:' : language === 'hi' ? 'अवधि:' : 'Period:'} {periodLabel}</span>
              <span>•</span>
              <span>تاریخ اشاعت: {new Date().toLocaleDateString('en-GB')}</span>
            </div>
          </div>

          {/* 3 Prominent Stat Boxes */}
          <div className="grid grid-cols-3 gap-3 my-5 text-center p-3 bg-slate-50 rounded-xl border border-slate-200 print:bg-transparent print:border-slate-300">
            <div>
              <span className="text-[11px] font-bold text-slate-500 block">
                {language === 'ur' ? 'کل آمد' : language === 'hi' ? 'कुल आमद' : 'Total Income'}
              </span>
              <span className="text-lg sm:text-xl font-black font-mono text-emerald-700 mt-0.5 block">
                +₹ {totalIncome.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="border-x border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 block">
                {language === 'ur' ? 'کل خرچ' : language === 'hi' ? 'कुल ख़र्च' : 'Total Expense'}
              </span>
              <span className="text-lg sm:text-xl font-black font-mono text-rose-600 mt-0.5 block">
                -₹ {totalExpense.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 block">
                {language === 'ur' ? 'کل باقی رقم (میزان)' : language === 'hi' ? 'कुल बाक़ी (बैलेंस)' : 'Net Balance'}
              </span>
              <span className={`text-lg sm:text-xl font-black font-mono mt-0.5 block ${
                netBalance >= 0 ? 'text-emerald-800' : 'text-rose-700'
              }`}>
                ₹ {netBalance.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Column-Based Ledger Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden mt-4">
            <table className="w-full text-xs text-start">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold">
                <tr>
                  <th className="py-2.5 px-3 text-start w-12">#</th>
                  <th className="py-2.5 px-3 text-start w-28">تاریخ / Date</th>
                  <th className="py-2.5 px-3 text-start">نام / Name</th>
                  <th className="py-2.5 px-3 text-start w-32">فون نمبر / Phone</th>
                  <th className="py-2.5 px-3 text-end w-28">آمد (+)</th>
                  <th className="py-2.5 px-3 text-end w-28">خرچ (-)</th>
                  <th className="py-2.5 px-3 text-end w-28">بقایا میزان</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rowsWithBalance.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      {language === 'ur' ? 'اس مدت میں کوئی ریکارڈ موجود نہیں' : language === 'hi' ? 'इस अवधि में कोई रिकॉर्ड नहीं है' : 'No records found for this period'}
                    </td>
                  </tr>
                ) : (
                  rowsWithBalance.map((tx) => {
                    const isInc = tx.type === 'income';
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/60">
                        <td className="py-2 px-3 font-mono text-slate-500">{tx.serialIndex}</td>
                        <td className="py-2 px-3 font-mono text-slate-700">{tx.date}</td>
                        <td className="py-2 px-3 font-bold text-slate-900">{tx.donorOrPayeeName}</td>
                        <td className="py-2 px-3 font-mono text-slate-600">{tx.phone || '-'}</td>
                        <td className="py-2 px-3 text-end font-mono font-bold text-emerald-700">
                          {isInc ? `+₹ ${tx.amount.toLocaleString('en-IN')}` : '-'}
                        </td>
                        <td className="py-2 px-3 text-end font-mono font-bold text-rose-600">
                          {!isInc ? `-₹ ${tx.amount.toLocaleString('en-IN')}` : '-'}
                        </td>
                        <td className="py-2 px-3 text-end font-mono font-black text-slate-900">
                          ₹ {tx.runningBalance.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              <tfoot className="bg-slate-100/90 font-bold border-t-2 border-slate-300 text-xs">
                <tr>
                  <td colSpan={4} className="py-2.5 px-3 text-start text-slate-800">
                    مجموعی میزان / Total Summary:
                  </td>
                  <td className="py-2.5 px-3 text-end font-mono text-emerald-800 font-black">
                    +₹ {totalIncome.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-end font-mono text-rose-700 font-black">
                    -₹ {totalExpense.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-end font-mono font-black text-emerald-900">
                    ₹ {netBalance.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Official Signatures */}
          <div className="mt-12 pt-6 border-t-2 border-slate-200 grid grid-cols-2 gap-8 text-center text-xs">
            <div>
              <div className="w-36 border-b border-slate-400 mx-auto mb-2"></div>
              <p className="font-bold text-slate-800">دستخط خزانچی</p>
              <p className="text-[10px] text-slate-500">خزانچی / Treasurer Signature</p>
            </div>
            <div>
              <div className="w-36 border-b border-slate-400 mx-auto mb-2"></div>
              <p className="font-bold text-slate-800">دستخط صدر / متولی</p>
              <p className="text-[10px] text-slate-500">صدر / President Signature</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
