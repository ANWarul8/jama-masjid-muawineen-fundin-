import React, { useState, useMemo } from 'react';
import { useMosque } from '../context/MosqueContext';
import { Transaction, FundBucket, PaymentMode } from '../types';
import { 
  ArrowUpRight, 
  Search, 
  Printer, 
  Edit2, 
  Trash2, 
  Plus, 
  Calendar,
  Zap,
  Users
} from 'lucide-react';

interface ExpenseViewProps {
  onOpenExpenseModal: (tx?: Transaction) => void;
  onOpenReceipt: (tx: Transaction) => void;
}

export const ExpenseView: React.FC<ExpenseViewProps> = ({
  onOpenExpenseModal,
  onOpenReceipt
}) => {
  const { 
    transactions, 
    deleteTransaction, 
    formatMoney, 
    t, 
    isAdmin 
  } = useMosque();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [bucketFilter, setBucketFilter] = useState<string>('all');

  const expenseList = useMemo(() => {
    return transactions.filter(t => t.type === 'expense');
  }, [transactions]);

  const filteredList = useMemo(() => {
    return expenseList.filter(tx => {
      const matchSearch = 
        tx.donorOrPayeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.receiptOrVoucherNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tx.notes && tx.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCategory = categoryFilter === 'all' || tx.category === categoryFilter;
      const matchBucket = bucketFilter === 'all' || tx.fundBucket === bucketFilter;

      return matchSearch && matchCategory && matchBucket;
    });
  }, [expenseList, searchQuery, categoryFilter, bucketFilter]);

  const stats = useMemo(() => {
    const total = filteredList.reduce((sum, tx) => sum + tx.amount, 0);
    
    // Honorarium sum (Imam + Muezzin)
    const staffTotal = filteredList
      .filter(tx => tx.category === 'cat_imam_honorarium' || tx.category === 'cat_muezzin_honorarium')
      .reduce((sum, tx) => sum + tx.amount, 0);

    // Utilities sum (electricity + water)
    const utilitiesTotal = filteredList
      .filter(tx => tx.category === 'cat_electricity_bill' || tx.category === 'cat_water_plumbing')
      .reduce((sum, tx) => sum + tx.amount, 0);

    return { total, staffTotal, utilitiesTotal, count: filteredList.length };
  }, [filteredList]);

  const handleDelete = async (tx: Transaction) => {
    if (window.confirm(`${t('confirmDelete')} (${tx.receiptOrVoucherNo})`)) {
      await deleteTransaction(tx.id);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner and Summary */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ArrowUpRight className="w-6 h-6 text-rose-600" />
              {t('navExpenses')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              مسجد کے تمام اخراجات، تنخواہوں اور بلوں کا تفصیلی ریکارڈ مع واؤچر
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => onOpenExpenseModal()}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t('recordExpense')}</span>
            </button>
          )}
        </div>

        {/* 3 Metric Mini Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
          <div className="bg-rose-50/60 p-3.5 rounded-xl border border-rose-100">
            <span className="text-[11px] text-rose-800 block font-medium">{t('totalExpenses')}</span>
            <span className="text-2xl font-black text-rose-900 font-mono mt-0.5 block">{formatMoney(stats.total)}</span>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
            <span className="text-[11px] text-slate-500 block font-medium">مشاہرہ ائمہ و خدام / Salaries</span>
            <span className="text-xl font-black text-slate-800 font-mono mt-0.5 block">{formatMoney(stats.staffTotal)}</span>
          </div>
          <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-100">
            <span className="text-[11px] text-amber-800 block font-medium">بجلی و یوٹیلیٹی بلز / Utilities</span>
            <span className="text-xl font-black text-amber-900 font-mono mt-0.5 block">{formatMoney(stats.utilitiesTotal)}</span>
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
        </div>
      </div>

      {/* Expenses Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 text-start">{t('voucherNo')}</th>
                <th className="py-3 px-4 text-start">{t('date')}</th>
                <th className="py-3 px-4 text-start">{t('payeeName')}</th>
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
                    کوئی خرچ ریکارڈ نہیں ملا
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
                      <span className="bg-rose-50 text-rose-800 px-2 py-0.5 rounded font-medium text-[11px]">
                        {t(tx.category as any) || tx.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-[11px]">
                      {t(`bucket_${tx.fundBucket}` as any)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-black text-rose-600 text-sm">
                      -{formatMoney(tx.amount)}
                    </td>
                    <td className="py-3.5 px-4 text-end">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onOpenReceipt(tx)}
                          className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title={t('printVoucher')}
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => onOpenExpenseModal(tx)}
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
