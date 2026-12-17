import React, { useState, useMemo } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Transaction, FundBucket, PaymentMode } from '../types';
import { openShareUrl } from '../lib/shareHelper';
import { 
  Building2, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Wallet, 
  Search, 
  Printer, 
  Share2, 
  Plus, 
  Edit2, 
  Trash2,
  TrendingUp,
  Receipt,
  FileText,
  Calendar
} from 'lucide-react';

interface JamaMasjidViewProps {
  onOpenIncomeModal: (tx?: Transaction) => void;
  onOpenExpenseModal: (tx?: Transaction) => void;
  onOpenReceipt: (tx: Transaction) => void;
}

export const JamaMasjidView: React.FC<JamaMasjidViewProps> = ({
  onOpenIncomeModal,
  onOpenExpenseModal,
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

  const [activeSubTab, setActiveSubTab] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [bucketFilter, setBucketFilter] = useState<string>('all');

  // Calculations for Jama Masjid Fund
  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(tx => {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
      } else {
        totalExpenses += tx.amount;
      }
    });

    const netBalance = totalIncome - totalExpenses;
    return {
      totalIncome,
      totalExpenses,
      netBalance,
      incomeCount: transactions.filter(t => t.type === 'income').length,
      expenseCount: transactions.filter(t => t.type === 'expense').length
    };
  }, [transactions]);

  // Filtered transactions
  const filteredList = useMemo(() => {
    return transactions.filter(tx => {
      const matchType = 
        activeSubTab === 'all' ? true :
        activeSubTab === 'income' ? tx.type === 'income' :
        tx.type === 'expense';

      const matchSearch = 
        tx.donorOrPayeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.receiptOrVoucherNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tx.notes && tx.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchBucket = bucketFilter === 'all' || tx.fundBucket === bucketFilter;

      return matchType && matchSearch && matchBucket;
    });
  }, [transactions, activeSubTab, searchQuery, bucketFilter]);

  const handleDelete = async (tx: Transaction) => {
    if (window.confirm(`${t('confirmDelete')} (${tx.receiptOrVoucherNo})`)) {
      await deleteTransaction(tx.id);
    }
  };

  const handleWhatsAppShare = (tx: Transaction) => {
    const mosqueName = language === 'ur'
      ? (settings.mosqueNameUrdu || 'جامع مسجد')
      : language === 'hi'
        ? (settings.mosqueNameHindi || 'जामा मस्जिद')
        : (settings.mosqueNameEnglish || 'Jama Masjid');

    const shareText = tx.type === 'income'
      ? t('whatsappReceiptTemplate')(
          tx.receiptOrVoucherNo,
          tx.donorOrPayeeName,
          mosqueName,
          tx.monthCovered || tx.date,
          tx.amount,
          currency
        )
      : `Voucher: ${tx.receiptOrVoucherNo} - ${tx.donorOrPayeeName} - ${currency} ${tx.amount}`;

    void openShareUrl(`https://wa.me/?text=${shareText}`, decodeURIComponent(shareText));
  };

  const mosqueTitle = language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jama Masjid';

  return (
    <div className="space-y-6">
      
      {/* Top Mosque Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-700/20">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {mosqueTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                مسجد کے تمام اخراجات، چندہ و آمدنی، جمعہ بکس اور بلوں کا حساب کتاب
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenIncomeModal()}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>+ {t('recordIncome')}</span>
              </button>

              <button
                onClick={() => onOpenExpenseModal()}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>+ {t('recordExpense')}</span>
              </button>
            </div>
          )}
        </div>

        {/* 3 Main Figures */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          
          {/* Net Balance */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {t('totalBalance')} (میزان)
              </span>
              <div className={`p-2 rounded-lg ${stats.netBalance >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <span className={`text-2xl sm:text-3xl font-black font-mono mt-2 block ${
              stats.netBalance >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}>
              {formatMoney(stats.netBalance)}
            </span>
          </div>

          {/* Total Income */}
          <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                {t('totalIncome')} (آمدنی)
              </span>
              <div className="p-2 rounded-lg bg-emerald-200/70 text-emerald-800">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-black font-mono text-emerald-900 mt-2 block">
              +{formatMoney(stats.totalIncome)}
            </span>
            <span className="text-[11px] text-emerald-700 font-medium mt-1 block">
              {stats.incomeCount} {t('receiptTitle')}
            </span>
          </div>

          {/* Total Expenses */}
          <div className="bg-rose-50/60 p-4 rounded-xl border border-rose-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-900 uppercase tracking-wider">
                {t('totalExpenses')} (اخراجات)
              </span>
              <div className="p-2 rounded-lg bg-rose-200/70 text-rose-800">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-black font-mono text-rose-900 mt-2 block">
              -{formatMoney(stats.totalExpenses)}
            </span>
            <span className="text-[11px] text-rose-700 font-medium mt-1 block">
              {stats.expenseCount} {t('voucherTitle')}
            </span>
          </div>

        </div>
      </div>

      {/* Sub Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        
        {/* Sub Tabs: All | Income | Expense */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveSubTab('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('all')} ({transactions.length})
          </button>
          <button
            onClick={() => setActiveSubTab('income')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'income'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('navIncome')} ({stats.incomeCount})
          </button>
          <button
            onClick={() => setActiveSubTab('expense')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'expense'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('navExpenses')} ({stats.expenseCount})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('search')}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl ps-9 pe-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Fund Bucket Filter */}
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

      </div>

      {/* Main Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 text-start">نوعیت / Type</th>
                <th className="py-3 px-4 text-start">{t('receiptNo')} / {t('voucherNo')}</th>
                <th className="py-3 px-4 text-start">{t('date')}</th>
                <th className="py-3 px-4 text-start">{t('donorName')} / {t('payeeName')}</th>
                <th className="py-3 px-4 text-start">{t('category')}</th>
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
                filteredList.map((tx) => {
                  const isInc = tx.type === 'income';
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      
                      {/* Type icon */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          isInc ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {isInc ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                          {isInc ? t('navIncome') : t('navExpenses')}
                        </span>
                      </td>

                      {/* Receipt/Voucher Number */}
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                        {tx.receiptOrVoucherNo}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-slate-600 font-mono">
                        {tx.date}
                      </td>

                      {/* Donor / Payee */}
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div>{tx.donorOrPayeeName}</div>
                        {tx.notes && <span className="text-[10px] text-slate-400 font-normal">{tx.notes}</span>}
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 text-slate-700">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium text-[11px]">
                          {t(tx.category as any) || tx.category}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className={`py-3.5 px-4 font-mono font-black text-sm ${
                        isInc ? 'text-emerald-700' : 'text-rose-600'
                      }`}>
                        {isInc ? '+' : '-'}{formatMoney(tx.amount)}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-end">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => onOpenReceipt(tx)}
                            className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title={isInc ? t('printReceipt') : t('printVoucher')}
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
                                onClick={() => isInc ? onOpenIncomeModal(tx) : onOpenExpenseModal(tx)}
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
