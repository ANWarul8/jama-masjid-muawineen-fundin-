import React, { useState, useMemo } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Muawin, Transaction } from '../types';
import { openShareUrl } from '../lib/shareHelper';
import { 
  CalendarCheck, 
  ArrowDownLeft, 
  MessageCircle, 
  Printer, 
  CheckCircle2, 
  Clock, 
  Search, 
  Download,
  Filter,
  CheckCheck
} from 'lucide-react';

interface MonthlyMatrixViewProps {
  onQuickCollect: (m: Muawin) => void;
  onOpenReceipt: (tx: Transaction) => void;
}

export const MonthlyMatrixView: React.FC<MonthlyMatrixViewProps> = ({
  onQuickCollect,
  onOpenReceipt
}) => {
  const { 
    muawineen, 
    transactions, 
    activeMonth, 
    setActiveMonth, 
    formatMoney, 
    t, 
    language, 
    currency, 
    settings,
    isAdmin,
    isMemberReadOnly,
    canEditFolder,
    formatLocalizedText 
  } = useMosque();
  const canWriteMuawineen = !isMemberReadOnly && isAdmin && canEditFolder('muawineen');

  const [filterMode, setFilterMode] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Generate month options (past 12 months and next 2 months)
  const monthOptions = useMemo(() => {
    const list: string[] = [];
    const date = new Date();
    // Start from 2 months ahead down to 10 months back
    for (let i = 2; i >= -10; i--) {
      const d = new Date(date.getFullYear(), date.getMonth() + i, 1);
      list.push(d.toISOString().slice(0, 7));
    }
    return list;
  }, []);

  // Map each muawin to their payment status for activeMonth
  const matrixData = useMemo(() => {
    const activeMuawineen = muawineen.filter(m => m.status === 'active');

    return activeMuawineen.map(m => {
      // Find transaction for this muawin covering this month
      const matchingTx = transactions.find(
        tx => tx.type === 'income' &&
        tx.muawinId === m.id &&
        (tx.monthCovered === activeMonth || (tx.date && tx.date.startsWith(activeMonth)))
      );

      const isPaid = !!matchingTx;

      return {
        muawin: m,
        isPaid,
        transaction: matchingTx || null,
        pledgeAmount: m.monthlyPledge,
        paidAmount: matchingTx ? matchingTx.amount : 0
      };
    });
  }, [muawineen, transactions, activeMonth]);

  // Filtered rows
  const filteredRows = useMemo(() => {
    return matrixData.filter(item => {
      const matchSearch = 
        item.muawin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.muawin.serialNo && item.muawin.serialNo.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.muawin.phone && item.muawin.phone.includes(searchQuery));

      const matchFilter = 
        filterMode === 'all' ? true :
        filterMode === 'paid' ? item.isPaid :
        !item.isPaid;

      return matchSearch && matchFilter;
    });
  }, [matrixData, searchQuery, filterMode]);

  // Aggregate stats
  const stats = useMemo(() => {
    const totalTarget = matrixData.reduce((sum, item) => sum + item.pledgeAmount, 0);
    const totalCollected = matrixData.reduce((sum, item) => sum + item.paidAmount, 0);
    const paidCount = matrixData.filter(item => item.isPaid).length;
    const unpaidCount = matrixData.length - paidCount;
    const rate = totalTarget > 0 ? Math.round((totalCollected / totalTarget) * 100) : 0;

    return {
      totalTarget,
      totalCollected,
      totalRemaining: Math.max(0, totalTarget - totalCollected),
      paidCount,
      unpaidCount,
      rate
    };
  }, [matrixData]);

  const handleSendReminder = (m: Muawin) => {
    const phone = m.phone ? m.phone.replace(/[^0-9]/g, '') : '';
    const fundName = language === 'ur'
      ? 'معاونین فنڈنگ'
      : language === 'hi'
        ? 'मुआविनीन फ़ंडिंग'
        : 'Muawineen Funding';

    const message = t('whatsappReminderTemplate')(
      m.name,
      fundName,
      activeMonth,
      m.monthlyPledge,
      currency
    );

    const url = phone 
      ? `https://wa.me/${phone}?text=${message}`
      : `https://wa.me/?text=${message}`;

    void openShareUrl(url, decodeURIComponent(message));
  };

  const handlePrintSheet = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      
      {/* Top Banner and Month Selector */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-5 pb-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <CalendarCheck className="w-6 h-6 text-emerald-700" />
              {t('navMatrix')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ماہ بہ ماہ معاونین کی وصولی اور بقایا جات کی چیک لسٹ
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Month Picker Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
              <span className="text-xs font-semibold text-slate-600">{t('selectMonth')}:</span>
              <select
                value={activeMonth}
                onChange={(e) => setActiveMonth(e.target.value)}
                className="bg-transparent text-xs font-mono font-bold text-slate-900 focus:outline-none cursor-pointer"
              >
                {monthOptions.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handlePrintSheet}
              className="p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl border border-slate-200 transition-colors cursor-pointer"
              title="پرنٹ شیٹ / Print Sheet"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-500 block font-medium">{t('muawineenTarget')}</span>
            <span className="text-xl font-black text-slate-900 font-mono mt-0.5 block">{formatMoney(stats.totalTarget)}</span>
          </div>
          <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-100">
            <span className="text-[11px] text-emerald-800 block font-medium">{t('collectedThisMonth')}</span>
            <span className="text-xl font-black text-emerald-800 font-mono mt-0.5 block">{formatMoney(stats.totalCollected)}</span>
          </div>
          <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-100">
            <span className="text-[11px] text-amber-800 block font-medium">باقی رقم / Outstanding</span>
            <span className="text-xl font-black text-amber-800 font-mono mt-0.5 block">{formatMoney(stats.totalRemaining)}</span>
          </div>
          <div className="bg-indigo-50/60 p-3 rounded-xl border border-indigo-100">
            <span className="text-[11px] text-indigo-800 block font-medium">{t('collectionRate')}</span>
            <span className="text-xl font-black text-indigo-800 font-mono mt-0.5 block">{stats.rate}%</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar (Hidden in print) */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs no-print">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('search')}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl ps-9 pe-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Filter Toggle Buttons */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterMode === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('all')} ({matrixData.length})
          </button>
          <button
            onClick={() => setFilterMode('paid')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterMode === 'paid' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('paid')} ({stats.paidCount})
          </button>
          <button
            onClick={() => setFilterMode('unpaid')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterMode === 'unpaid' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('unpaid')} ({stats.unpaidCount})
          </button>
        </div>
      </div>

      {/* Main Matrix Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        
        {/* Printable Header (Visible only when printing) */}
        <div className="hidden print:block p-6 text-center border-b border-slate-200">
          <h2 className="text-xl font-bold">{language === 'ur' ? 'معاونین فنڈنگ' : language === 'hi' ? 'मुआविनीन फ़ंडिंग' : 'Muawineen Funding'}</h2>
          <p className="text-sm">{language === 'ur' ? 'ماہانہ وصولی شیٹ برائے ماہ:' : language === 'hi' ? 'महाना वसूली शीट माह:' : 'Monthly Collection Sheet:'} {activeMonth}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-4 px-5 sm:px-6 text-start">{t('serialNo')}</th>
                <th className="py-4 px-5 sm:px-6 text-start">{t('name')}</th>
                <th className="py-4 px-5 sm:px-6 text-start">{t('phone')}</th>
                <th className="py-4 px-5 sm:px-6 text-start">{t('monthlyPledge')}</th>
                <th className="py-4 px-5 sm:px-6 text-start">{t('status')} ({activeMonth})</th>
                <th className="py-3 px-4 text-end no-print">اقدامات / Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    کوئی ریکارڈ نہیں ملا
                  </td>
                </tr>
              ) : (
                filteredRows.map(({ muawin, isPaid, transaction, pledgeAmount, paidAmount }) => (
                  <tr key={muawin.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Serial */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">
                      {muawin.serialNo || '-'}
                    </td>

                    {/* Name & Address */}
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block">{formatLocalizedText(muawin.name)}</span>
                      {muawin.address && (
                        <span className="text-[11px] text-slate-400 block line-clamp-1">{formatLocalizedText(muawin.address)}</span>
                      )}
                    </td>

                    {/* Phone */}
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {muawin.phone || '-'}
                    </td>

                    {/* Pledge Amount */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 text-sm">
                      {formatMoney(pledgeAmount)}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      {isPaid ? (
                        <div className="flex flex-col gap-0.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full w-fit">
                            <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                            {t('paid')} ({formatMoney(paidAmount)})
                          </span>
                          {transaction?.receiptOrVoucherNo && (
                            <span className="text-[10px] text-slate-400 font-mono">
                              #{transaction.receiptOrVoucherNo} • {transaction.date}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full w-fit">
                          <Clock className="w-3 h-3 text-amber-700" />
                          {t('unpaid')}
                        </span>
                      )}
                    </td>

                    {/* Actions (Hidden in print) */}
                    <td className="py-3.5 px-4 text-end no-print">
                      <div className="flex items-center justify-end gap-1.5">
                        {isPaid && transaction ? (
                          <button
                            onClick={() => onOpenReceipt(transaction)}
                            className="px-2.5 py-1 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            title={t('printReceipt')}
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>{t('printReceipt')}</span>
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => onQuickCollect(muawin)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs transition-colors cursor-pointer ${
                                canEditFolder('muawineen')
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300'
                              }`}
                            >
                              <ArrowDownLeft className="w-3.5 h-3.5" />
                              <span>{t('quickCollect')}</span>
                            </button>
                            <button
                              onClick={() => handleSendReminder(muawin)}
                              className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                              title={t('sendWhatsAppReminder')}
                            >
                              <MessageCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
