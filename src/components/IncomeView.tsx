import React, { useState, useMemo } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Transaction, FundBucket, PaymentMode } from '../types';
import { openShareUrl } from '../lib/shareHelper';
import { 
  ArrowDownLeft, 
  Search, 
  Printer, 
  Share2, 
  Edit2, 
  Trash2, 
  Filter, 
  Coins, 
  Plus, 
  Download,
  Calendar
} from 'lucide-react';

interface IncomeViewProps {
  onOpenIncomeModal: (tx?: Transaction) => void;
  onOpenReceipt: (tx: Transaction) => void;
}

export const IncomeView: React.FC<IncomeViewProps> = ({
  onOpenIncomeModal,
  onOpenReceipt
}) => {
  const { 
    transactions, 
    deleteTransaction, 
    formatMoney, 
    t, 
    language, 
    currency, 
    settings, 
    isAdmin 
  } = useMosque();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [bucketFilter, setBucketFilter] = useState<string>('all');
  const [modeFilter, setModeFilter] = useState<string>('all');

  const incomeList = useMemo(() => {
    return transactions.filter(t => t.type === 'income');
  }, [transactions]);

  const filteredList = useMemo(() => {
    return incomeList.filter(tx => {
      const matchSearch = 
        tx.donorOrPayeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.receiptOrVoucherNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tx.notes && tx.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchBucket = bucketFilter === 'all' || tx.fundBucket === bucketFilter;
      const matchMode = modeFilter === 'all' || tx.paymentMode === modeFilter;

      return matchSearch && matchBucket && matchMode;
    });
  }, [incomeList, searchQuery, bucketFilter, modeFilter]);

  const stats = useMemo(() => {
    const total = filteredList.reduce((sum, tx) => sum + tx.amount, 0);
    const cashTotal = filteredList.filter(tx => tx.paymentMode === 'cash').reduce((sum, tx) => sum + tx.amount, 0);
    const onlineTotal = total - cashTotal;

    return { total, cashTotal, onlineTotal, count: filteredList.length };
  }, [filteredList]);

  const handleDelete = async (tx: Transaction) => {
    if (window.confirm(`${t('confirmDelete')} (${tx.receiptOrVoucherNo})`)) {
      await deleteTransaction(tx.id);
    }
  };

  const handleWhatsAppShare = (tx: Transaction) => {
    const mosqueName = language === 'ur'
      ? (settings.mosqueNameUrdu || settings.mosqueNameEnglish)
      : language === 'hi'
        ? (settings.mosqueNameHindi || settings.mosqueNameEnglish)
        : settings.mosqueNameEnglish;

    const shareText = t('whatsappReceiptTemplate')(
      tx.receiptOrVoucherNo,
      tx.donorOrPayeeName,
      mosqueName,
      tx.monthCovered || tx.date,
      tx.amount,
      currency
    );

    void openShareUrl(`https://wa.me/?text=${shareText}`, decodeURIComponent(shareText));
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner and Summary */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ArrowDownLeft className="w-6 h-6 text-emerald-600" />
              {t('navIncome')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              مسجد کے تمام ذرائع سے وصول ہونے والی آمدنی مع رسیدات
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => onOpenIncomeModal()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t('recordIncome')}</span>
            </button>
          )}
        </div>

        {/* 3 Metric Mini Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
          <div className="bg-emerald-50/60 p-3.5 rounded-xl border border-emerald-100">
            <span className="text-[11px] text-emerald-800 block font-medium">{t('totalIncome')}</span>
            <span className="text-2xl font-black text-emerald-900 font-mono mt-0.5 block">{formatMoney(stats.total)}</span>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-500 block font-medium">{t('mode_cash')} نقد وصولی</span>
            <span className="text-xl font-black text-slate-800 font-mono mt-0.5 block">{formatMoney(stats.cashTotal)}</span>
          </div>
          <div className="bg-teal-50/60 p-3.5 rounded-xl border border-teal-100">
            <span className="text-[11px] text-teal-800 block font-medium">آن لائن / یو پی آئی / بینک</span>
            <span className="text-xl font-black text-teal-900 font-mono mt-0.5 block">{formatMoney(stats.onlineTotal)}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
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

        <div className="flex items-center flex-wrap gap-2">
          {/* Fund bucket filter */}
          <select
            value={bucketFilter}
            onChange={(e) => setBucketFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all">{t('all')} ({t('fundBucket')})</option>
            <option value="general">{t('bucket_general')}</option>
            <option value="construction">{t('bucket_construction')}</option>
            <option value="zakat_sadaqah">{t('bucket_zakat_sadaqah')}</option>
            <option value="welfare">{t('bucket_welfare')}</option>
            <option value="ramadan_eid">{t('bucket_ramadan_eid')}</option>
            <option value="utilities">{t('bucket_utilities')}</option>
          </select>

          {/* Payment Mode filter */}
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all">{t('all')} ({t('paymentMode')})</option>
            <option value="cash">{t('mode_cash')}</option>
            <option value="upi_online">{t('mode_upi_online')}</option>
            <option value="bank_transfer">{t('mode_bank_transfer')}</option>
            <option value="cheque">{t('mode_cheque')}</option>
          </select>
        </div>
      </div>

      {/* Income Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 text-start">{t('receiptNo')}</th>
                <th className="py-3 px-4 text-start">{t('date')}</th>
                <th className="py-3 px-4 text-start">{t('donorName')}</th>
                <th className="py-3 px-4 text-start">{t('category')}</th>
                <th className="py-3 px-4 text-start">{t('fundBucket')}</th>
                <th className="py-3 px-4 text-start">{t('amount')}</th>
                <th className="py-3 px-4 text-end">اقدامات / Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    کوئی ریکارڈ نہیں ملا
                  </td>
                </tr>
              ) : (
                filteredList.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                      {tx.receiptOrVoucherNo}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono">
                      {tx.date}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div>{tx.donorOrPayeeName}</div>
                      {tx.notes && <span className="text-[10px] text-slate-400 font-normal">{tx.notes}</span>}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium text-[11px]">
                        {t(tx.category as any) || tx.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-[11px]">
                      {t(`bucket_${tx.fundBucket}` as any)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-black text-emerald-700 text-sm">
                      {tx.donationKind === 'goods' ? (
                        <span className="inline-block font-nastaleeq text-xs font-bold text-emerald-950 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                          📦 {tx.itemName || 'سامان کا عطیہ'}
                        </span>
                      ) : (
                        `+${formatMoney(tx.amount)}`
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-end">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onOpenReceipt(tx)}
                          className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                          title={t('printReceipt')}
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleWhatsAppShare(tx)}
                          className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                          title={t('sendWhatsAppReceipt')}
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => onOpenIncomeModal(tx)}
                              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                              title={t('edit')}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(tx)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title={t('delete')}
                            >
                              <Trash2 className="w-4 h-4" />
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
