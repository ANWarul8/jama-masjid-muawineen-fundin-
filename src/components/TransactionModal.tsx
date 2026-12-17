import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType, FundBucket, PaymentMode, Muawin } from '../types';
import { useMosque } from '../context/MosqueContext';
import { X, ArrowDownLeft, ArrowUpRight, Check, Sparkles } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: TransactionType;
  initialMuawin?: Muawin | null;
  transactionToEdit?: Transaction | null;
  onSuccess?: (tx: Transaction) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  initialType = 'income',
  initialMuawin = null,
  transactionToEdit = null,
  onSuccess
}) => {
  const { 
    muawineen, 
    addTransaction, 
    updateTransaction, 
    activeMonth, 
    settings, 
    t, 
    currency 
  } = useMosque();

  const [type, setType] = useState<TransactionType>(initialType);
  const [donationKind, setDonationKind] = useState<'cash' | 'goods'>('cash');
  const [itemName, setItemName] = useState<string>('');
  const [fundBucket, setFundBucket] = useState<FundBucket>('general');
  const [category, setCategory] = useState<string>('cat_muawin_pledge');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('cash');
  const [donorOrPayeeName, setDonorOrPayeeName] = useState<string>('');
  const [selectedMuawinId, setSelectedMuawinId] = useState<string>('');
  const [monthCovered, setMonthCovered] = useState<string>(activeMonth);
  const [receiptOrVoucherNo, setReceiptOrVoucherNo] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (transactionToEdit) {
      setType(transactionToEdit.type);
      setDonationKind(transactionToEdit.donationKind || 'cash');
      setItemName(transactionToEdit.itemName || '');
      setFundBucket(transactionToEdit.fundBucket);
      setCategory(transactionToEdit.category);
      setAmount(transactionToEdit.donationKind === 'goods' ? '0' : String(transactionToEdit.amount || ''));
      setDate(transactionToEdit.date);
      setPaymentMode(transactionToEdit.paymentMode);
      setDonorOrPayeeName(transactionToEdit.donorOrPayeeName);
      setSelectedMuawinId(transactionToEdit.muawinId || '');
      setMonthCovered(transactionToEdit.monthCovered || activeMonth);
      setReceiptOrVoucherNo(transactionToEdit.receiptOrVoucherNo);
      setNotes(transactionToEdit.notes || '');
    } else {
      setType(initialType);
      setDonationKind('cash');
      setItemName('');
      const isInc = initialType === 'income';
      setFundBucket('general');
      setCategory(isInc ? (initialMuawin ? 'cat_muawin_pledge' : 'cat_jumuah_box') : 'cat_electricity_bill');
      setDate(new Date().toISOString().slice(0, 10));
      setPaymentMode('cash');
      setMonthCovered(activeMonth);
      
      const randomSeq = Math.floor(1000 + Math.random() * 9000);
      const year = new Date().getFullYear();
      setReceiptOrVoucherNo(isInc ? `REC-${year}-${randomSeq}` : `VCH-${year}-${randomSeq}`);

      if (initialMuawin) {
        setSelectedMuawinId(initialMuawin.id);
        setDonorOrPayeeName(initialMuawin.name);
        setAmount(String(initialMuawin.monthlyPledge));
        setCategory('cat_muawin_pledge');
        setNotes(`Pledge for month ${activeMonth}`);
      } else {
        setSelectedMuawinId('');
        setDonorOrPayeeName('');
        setAmount('');
        setNotes('');
      }
    }
    setError('');
  }, [isOpen, transactionToEdit, initialType, initialMuawin, activeMonth]);

  if (!isOpen) return null;

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const randomSeq = Math.floor(1000 + Math.random() * 9000);
    const year = new Date().getFullYear();
    setReceiptOrVoucherNo(newType === 'income' ? `REC-${year}-${randomSeq}` : `VCH-${year}-${randomSeq}`);
    setCategory(newType === 'income' ? 'cat_jumuah_box' : 'cat_electricity_bill');
  };

  const handleMuawinSelect = (mId: string) => {
    setSelectedMuawinId(mId);
    if (mId) {
      const found = muawineen.find(m => m.id === mId);
      if (found) {
        setDonorOrPayeeName(found.name);
        setAmount(String(found.monthlyPledge));
        setCategory('cat_muawin_pledge');
        setMonthCovered(activeMonth);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isGoods = type === 'income' && donationKind === 'goods';

    let numAmount = 0;
    if (!isGoods) {
      numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        setError('Please enter a valid amount');
        return;
      }
    } else {
      if (!itemName.trim()) {
        setError('سامان کا نام درج کریں (Please enter the item name)');
        return;
      }
    }

    if (!donorOrPayeeName.trim()) {
      setError('Please provide a name');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'> = {
        type,
        donationKind: type === 'income' ? donationKind : 'cash',
        itemName: isGoods ? itemName.trim() : '',
        fundBucket,
        category: isGoods ? 'cat_goods_donation' : category,
        amount: numAmount,
        date,
        paymentMode: isGoods ? 'cash' : paymentMode,
        donorOrPayeeName: donorOrPayeeName.trim(),
        muawinId: selectedMuawinId ? selectedMuawinId : '',
        monthCovered: type === 'income' && category === 'cat_muawin_pledge' ? monthCovered : '',
        receiptOrVoucherNo: receiptOrVoucherNo.trim() || `${type === 'income' ? 'REC' : 'VCH'}-${Date.now().toString().slice(-6)}`,
        notes: notes.trim() ? notes.trim() : (isGoods ? `سامان عطیہ: ${itemName.trim()}` : ''),
        recordedBy: settings.treasurerName || 'Treasurer'
      };

      if (transactionToEdit) {
        await updateTransaction(transactionToEdit.id, payload);
        if (onSuccess) {
          onSuccess({ ...payload, id: transactionToEdit.id, createdAt: transactionToEdit.createdAt, updatedAt: new Date().toISOString() });
        }
      } else {
        const newId = await addTransaction(payload);
        if (onSuccess) {
          onSuccess({ ...payload, id: newId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
        }
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save record');
    } finally {
      setSubmitting(false);
    }
  };

  const incomeCategories = [
    { key: 'cat_muawin_pledge', label: t('cat_muawin_pledge') },
    { key: 'cat_jumuah_box', label: t('cat_jumuah_box') },
    { key: 'cat_direct_donation', label: t('cat_direct_donation') },
    { key: 'cat_construction_donation', label: t('cat_construction_donation') },
    { key: 'cat_zakat', label: t('cat_zakat') },
    { key: 'cat_sadaqah', label: t('cat_sadaqah') },
    { key: 'cat_ramadan_taraweeh', label: t('cat_ramadan_taraweeh') },
    { key: 'cat_water_cooler', label: t('cat_water_cooler') },
    { key: 'cat_other_income', label: t('cat_other_income') },
  ];

  const expenseCategories = [
    { key: 'cat_imam_honorarium', label: t('cat_imam_honorarium') },
    { key: 'cat_muezzin_honorarium', label: t('cat_muezzin_honorarium') },
    { key: 'cat_electricity_bill', label: t('cat_electricity_bill') },
    { key: 'cat_water_plumbing', label: t('cat_water_plumbing') },
    { key: 'cat_cleaning_supplies', label: t('cat_cleaning_supplies') },
    { key: 'cat_sound_electronics', label: t('cat_sound_electronics') },
    { key: 'cat_building_repairs', label: t('cat_building_repairs') },
    { key: 'cat_carpets_mats', label: t('cat_carpets_mats') },
    { key: 'cat_ramadan_iftar', label: t('cat_ramadan_iftar') },
    { key: 'cat_generator_fuel', label: t('cat_generator_fuel') },
    { key: 'cat_misc_expense', label: t('cat_misc_expense') },
  ];

  const fundBuckets: { key: FundBucket; label: string }[] = [
    { key: 'general', label: t('bucket_general') },
    { key: 'construction', label: t('bucket_construction') },
    { key: 'zakat_sadaqah', label: t('bucket_zakat_sadaqah') },
    { key: 'welfare', label: t('bucket_welfare') },
    { key: 'ramadan_eid', label: t('bucket_ramadan_eid') },
    { key: 'utilities', label: t('bucket_utilities') },
  ];

  const paymentModes: { key: PaymentMode; label: string }[] = [
    { key: 'cash', label: t('mode_cash') },
    { key: 'upi_online', label: t('mode_upi_online') },
    { key: 'bank_transfer', label: t('mode_bank_transfer') },
    { key: 'cheque', label: t('mode_cheque') },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl ${type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
              {type === 'income' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {transactionToEdit 
                  ? `${t('edit')} ${type === 'income' ? t('navIncome') : t('navExpenses')}`
                  : (type === 'income' ? t('recordIncome') : t('recordExpense'))}
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                {type === 'income' ? t('receiptTitle') : t('voucherTitle')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          {/* Type Switcher (Only if not editing) */}
          {!transactionToEdit && (
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  type === 'income'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4" />
                {t('recordIncome')}
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  type === 'expense'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                {t('recordExpense')}
              </button>
            </div>
          )}

          {/* Income Kind Switcher: Cash vs Goods/Items (نقد رقم یا سامان کا عطیہ) */}
          {type === 'income' && !transactionToEdit && (
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setDonationKind('cash')}
                className={`py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  donationKind === 'cash'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-emerald-900 hover:bg-emerald-100/60'
                }`}
              >
                <span>💵</span>
                <span>نقد رقم (Cash Donation)</span>
              </button>
              <button
                type="button"
                onClick={() => setDonationKind('goods')}
                className={`py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  donationKind === 'goods'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-emerald-900 hover:bg-emerald-100/60'
                }`}
              >
                <span>📦</span>
                <span>سامان / اشیاء (Goods / Item)</span>
              </button>
            </div>
          )}

          {/* Link with Muawin Quick Dropdown if Income and Cash */}
          {type === 'income' && donationKind === 'cash' && (
            <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl">
              <label className="block text-xs font-semibold text-emerald-900 mb-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                {t('navMuawineen')} ({t('quickCollect')})
              </label>
              <select
                value={selectedMuawinId}
                onChange={(e) => handleMuawinSelect(e.target.value)}
                className="w-full bg-white border border-emerald-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
              >
                <option value="">-- {t('all')} / {t('cat_direct_donation')} --</option>
                {muawineen.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.serialNo ? `[${m.serialNo}] ` : ''}{m.name} ({currency} {m.monthlyPledge})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Main 2-column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Amount (Only for cash) OR Item Name (For Goods) */}
            {type === 'income' && donationKind === 'goods' ? (
              <div className="sm:col-span-2 bg-amber-50/60 border border-amber-200 rounded-xl p-3">
                <label className="block text-xs font-bold text-amber-950 mb-1 flex items-center gap-1">
                  <span>📦</span>
                  <span>سامان کا نام اور تفصیل (Item Name / Goods Donated) *</span>
                </label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="مثلاً: 5 بوری سیمنٹ، 2 عدد پنکھے، قالین، پینٹ، ساؤنڈ سسٹم..."
                  className="w-full bg-white border border-amber-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-nastaleeq"
                />
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[11px] text-slate-500 font-medium">تجویز کردہ:</span>
                  {['سیمنٹ', 'پنکھا', 'قالین', 'ساؤنڈ سسٹم', 'پینٹ', 'پائپ / پلائیوڈ'].map((sugg) => (
                    <button
                      key={sugg}
                      type="button"
                      onClick={() => setItemName(prev => prev ? `${prev} + ${sugg}` : sugg)}
                      className="px-2 py-0.5 rounded-md bg-white border border-amber-200 text-[11px] font-bold text-amber-900 hover:bg-amber-100 transition cursor-pointer"
                    >
                      +{sugg}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('amount')} ({currency}) *
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="5000"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-base font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            )}

            {/* Date */}
            <div className={type === 'income' && donationKind === 'goods' ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('date')} *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Donor / Payee Name */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {type === 'income' ? t('donorName') : t('payeeName')} *
              </label>
              <input
                type="text"
                required
                value={donorOrPayeeName}
                onChange={(e) => setDonorOrPayeeName(e.target.value)}
                placeholder={type === 'income' ? 'Haji Muhammad Aslam' : 'Electricity Board / Imam Honorarium'}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('category')} *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {(type === 'income' ? incomeCategories : expenseCategories).map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Fund Bucket */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('fundBucket')} *
              </label>
              <select
                value={fundBucket}
                onChange={(e) => setFundBucket(e.target.value as FundBucket)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {fundBuckets.map((b) => (
                  <option key={b.key} value={b.key}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Mode */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('paymentMode')} *
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {paymentModes.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Receipt / Voucher Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {type === 'income' ? t('receiptNo') : t('voucherNo')} *
              </label>
              <input
                type="text"
                required
                value={receiptOrVoucherNo}
                onChange={(e) => setReceiptOrVoucherNo(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-mono font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Month Covered (Only if Muawin or monthly recurring) */}
            {type === 'income' && (category === 'cat_muawin_pledge' || selectedMuawinId) && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('monthCovered')} (YYYY-MM)
                </label>
                <input
                  type="month"
                  value={monthCovered}
                  onChange={(e) => setMonthCovered(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            )}

            {/* Notes */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('notes')}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes or reference..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl transition-colors cursor-pointer"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
                type === 'income' 
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20' 
                  : 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/20'
              }`}
            >
              <Check className="w-4 h-4" />
              {submitting ? '...' : t('save')}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
