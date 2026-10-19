import React, { useState, useMemo } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Transaction, FundBucket } from '../types';
import { 
  FileSpreadsheet, 
  Printer, 
  Download, 
  Building2, 
  TrendingUp, 
  Calendar,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { 
    transactions, 
    formatMoney, 
    t, 
    language, 
    settings, 
    activeMonth,
    currency 
  } = useMosque();

  const [selectedPeriod, setSelectedPeriod] = useState<string>('all'); // 'all' or YYYY-MM

  // Generate unique months from transactions
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach(tx => {
      if (tx.date) set.add(tx.date.slice(0, 7));
      if (tx.monthCovered) set.add(tx.monthCovered);
    });
    return Array.from(set).sort().reverse();
  }, [transactions]);

  // Filter transactions
  const filteredTxs = useMemo(() => {
    if (selectedPeriod === 'all') return transactions;
    return transactions.filter(tx => 
      (tx.date && tx.date.startsWith(selectedPeriod)) ||
      tx.monthCovered === selectedPeriod
    );
  }, [transactions, selectedPeriod]);

  // Aggregate stats
  const reportData = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;

    const buckets: Record<FundBucket, { income: number; expense: number; net: number }> = {
      general: { income: 0, expense: 0, net: 0 },
      construction: { income: 0, expense: 0, net: 0 },
      zakat_sadaqah: { income: 0, expense: 0, net: 0 },
      welfare: { income: 0, expense: 0, net: 0 },
      ramadan_eid: { income: 0, expense: 0, net: 0 },
      utilities: { income: 0, expense: 0, net: 0 }
    };

    const categoryMap: Record<string, { type: 'income' | 'expense'; amount: number; count: number }> = {};

    filteredTxs.forEach(tx => {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
        if (buckets[tx.fundBucket]) buckets[tx.fundBucket].income += tx.amount;
      } else {
        totalExpense += tx.amount;
        if (buckets[tx.fundBucket]) buckets[tx.fundBucket].expense += tx.amount;
      }

      if (!categoryMap[tx.category]) {
        categoryMap[tx.category] = { type: tx.type, amount: 0, count: 0 };
      }
      categoryMap[tx.category].amount += tx.amount;
      categoryMap[tx.category].count += 1;
    });

    Object.keys(buckets).forEach(k => {
      const b = k as FundBucket;
      buckets[b].net = buckets[b].income - buckets[b].expense;
    });

    return {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      buckets,
      categoryMap
    };
  }, [filteredTxs]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    // Generate CSV content with UTF-8 BOM so Urdu/Hindi characters display cleanly in Excel
    const bom = '\uFEFF';
    const headers = ['Type', 'Receipt/Voucher', 'Date', 'Name', 'Category', 'Fund Bucket', 'Amount', 'Payment Mode', 'Notes'];
    const rows = filteredTxs.map(tx => [
      tx.type === 'income' ? 'Income' : 'Expense',
      `"${tx.receiptOrVoucherNo}"`,
      `"${tx.date}"`,
      `"${tx.donorOrPayeeName.replace(/"/g, '""')}"`,
      `"${t(tx.category as any) || tx.category}"`,
      `"${t(`bucket_${tx.fundBucket}` as any)}"`,
      tx.amount,
      `"${tx.paymentMode}"`,
      `"${(tx.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = bom + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Mosque_Fund_Report_${selectedPeriod}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const mosqueName = language === 'ur'
    ? (settings.mosqueNameUrdu || settings.mosqueNameEnglish)
    : language === 'hi'
      ? (settings.mosqueNameHindi || settings.mosqueNameEnglish)
      : settings.mosqueNameEnglish;

  return (
    <div className="space-y-6">
      
      {/* Top Banner and Controls (Hidden in print) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs no-print">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-6 h-6 text-emerald-700" />
              {t('navReports')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              جامع بیلنس شیٹ اور فنڈز کا باضابطہ مالیاتی گوشوارہ
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {/* Period select */}
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl px-3 py-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">تمام ریکارڈز / All Time</option>
              {availableMonths.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t('exportCSV')}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>پرنٹ گوشوارہ / Print Statement</span>
            </button>
          </div>
        </div>
      </div>

      {/* Official Printable Statement Sheet */}
      <div className="bg-white rounded-2xl p-8 border border-slate-200/80 shadow-sm print:p-2 print:border-none print:shadow-none">
        
        {/* Printable Header */}
        <div className="text-center pb-6 border-b-2 border-emerald-800/40">
          <p className="font-arabic text-emerald-800 text-lg font-bold">
            {t('bismillah')}
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            {mosqueName}
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {settings.address} {settings.phone && `• Ph: ${settings.phone}`}
          </p>
          <div className="mt-3 inline-block px-4 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold uppercase tracking-wider">
            مالیاتی رپورٹ و آمدنی و خرچ گوشوارہ ({selectedPeriod === 'all' ? 'All Time' : selectedPeriod})
          </div>
        </div>

        {/* 3 Main Figures Banner */}
        <div className="grid grid-cols-3 gap-4 my-6 text-center py-4 bg-slate-50 rounded-2xl border border-slate-100 print:bg-transparent print:border print:border-slate-300">
          <div>
            <span className="text-xs text-slate-500 font-semibold block">{t('totalIncome')}</span>
            <span className="text-xl sm:text-2xl font-black font-mono text-emerald-700 mt-1 block">
              +{formatMoney(reportData.totalIncome)}
            </span>
          </div>
          <div className="border-x border-slate-200">
            <span className="text-xs text-slate-500 font-semibold block">{t('totalExpenses')}</span>
            <span className="text-xl sm:text-2xl font-black font-mono text-rose-600 mt-1 block">
              -{formatMoney(reportData.totalExpense)}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold block">{t('totalBalance')}</span>
            <span className={`text-xl sm:text-2xl font-black font-mono mt-1 block ${
              reportData.netBalance >= 0 ? 'text-emerald-800' : 'text-rose-700'
            }`}>
              {formatMoney(reportData.netBalance)}
            </span>
          </div>
        </div>

        {/* Fund Buckets Audit Table */}
        <div className="mt-6">
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-700" />
            فنڈ وار گوشوارہ / Fund Bucket Balances
          </h3>
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th className="py-2.5 px-3 text-start">{t('fundBucket')}</th>
                  <th className="py-2.5 px-3 text-end">{t('navIncome')} (+)</th>
                  <th className="py-2.5 px-3 text-end">{t('navExpenses')} (-)</th>
                  <th className="py-2.5 px-3 text-end">{t('totalBalance')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(Object.keys(reportData.buckets) as FundBucket[]).map(bKey => {
                  const b = reportData.buckets[bKey];
                  return (
                    <tr key={bKey} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-800">
                        {t(`bucket_${bKey}` as any)}
                      </td>
                      <td className="py-2.5 px-3 text-end font-mono text-emerald-700 font-bold">
                        +{formatMoney(b.income)}
                      </td>
                      <td className="py-2.5 px-3 text-end font-mono text-rose-600 font-bold">
                        -{formatMoney(b.expense)}
                      </td>
                      <td className="py-2.5 px-3 text-end font-mono font-black">
                        {formatMoney(b.net)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detailed Breakdown by Head / Category */}
        <div className="mt-8">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            مد وار تفصیلات / Head-wise Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Income Heads */}
            <div className="border border-slate-200 rounded-xl p-4">
              <h4 className="text-xs font-bold text-emerald-800 mb-2 border-b pb-1">
                آمدنی کی مدات / Income Heads
              </h4>
              <div className="space-y-2 text-xs">
                {Object.entries(reportData.categoryMap)
                  .filter(([_, data]) => data.type === 'income')
                  .map(([cat, data]) => (
                    <div key={cat} className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-700">{t(cat as any) || cat} ({data.count})</span>
                      <span className="font-mono font-bold text-emerald-700">+{formatMoney(data.amount)}</span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Expense Heads */}
            <div className="border border-slate-200 rounded-xl p-4">
              <h4 className="text-xs font-bold text-rose-800 mb-2 border-b pb-1">
                اخراجات کی مدات / Expense Heads
              </h4>
              <div className="space-y-2 text-xs">
                {Object.entries(reportData.categoryMap)
                  .filter(([_, data]) => data.type === 'expense')
                  .map(([cat, data]) => (
                    <div key={cat} className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-700">{t(cat as any) || cat} ({data.count})</span>
                      <span className="font-mono font-bold text-rose-600">-{formatMoney(data.amount)}</span>
                    </div>
                  ))}
              </div>
            </div>

          </div>
        </div>

        {/* Official Signatures Section for Notice Board */}
        <div className="mt-12 pt-8 border-t-2 border-slate-200 grid grid-cols-3 gap-6 text-center text-xs">
          <div>
            <div className="w-32 border-b border-slate-400 mx-auto mb-2"></div>
            <p className="font-bold text-slate-800">{settings.treasurerName || 'خزانچی'}</p>
            <p className="text-[10px] text-slate-500">خزانچی / ناظم مالیات (Treasurer)</p>
          </div>
          <div>
            <div className="w-32 border-b border-slate-400 mx-auto mb-2"></div>
            <p className="font-bold text-slate-800">{settings.presidentName || 'صدر مسجد'}</p>
            <p className="text-[10px] text-slate-500">صدر / متولی (President/Trustee)</p>
          </div>
          <div>
            <div className="w-32 border-b border-slate-400 mx-auto mb-2"></div>
            <p className="font-bold text-slate-800">آڈیٹر / اراکین کمیٹی</p>
            <p className="text-[10px] text-slate-500">تصدیق کنندہ (Committee Auditor)</p>
          </div>
        </div>

      </div>

    </div>
  );
};
