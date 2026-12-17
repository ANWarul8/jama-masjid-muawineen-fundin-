import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType, FolderType } from '../types';
import { useMosque } from '../context/MosqueContext';
import { openShareUrl } from '../lib/shareHelper';
import { X, ArrowDownLeft, ArrowUpRight, Check, MessageCircle, Calendar } from 'lucide-react';

interface SimpleEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  folder: FolderType; // 'jama_masjid' | 'muawineen' | 'madrasa_nizamia'
  initialType?: TransactionType; // 'income' | 'expense'
  entryToEdit?: Transaction | null;
  onSuccess?: (tx: Transaction) => void;
}

const getDefaultCategory = (folder: FolderType, type: TransactionType): string => {
  if (folder === 'madrasa_nizamia') {
    return type === 'income' ? 'cat_direct_donation' : 'cat_misc_expense';
  }
  if (folder === 'muawineen') {
    return type === 'income' ? 'cat_muawin_pledge' : 'cat_misc_expense';
  }
  return type === 'income' ? 'cat_direct_donation' : 'cat_misc_expense';
};

export const SimpleEntryModal: React.FC<SimpleEntryModalProps> = ({
  isOpen,
  onClose,
  folder,
  initialType = 'income',
  entryToEdit = null,
  onSuccess
}) => {
  const { addTransaction, updateTransaction, language, getFolderTitle } = useMosque();

  const [type, setType] = useState<TransactionType>(initialType);
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [itemName, setItemName] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [autoSendWhatsApp, setAutoSendWhatsApp] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (entryToEdit) {
      setType(entryToEdit.type);
      setName(entryToEdit.donorOrPayeeName || '');
      setPhone(entryToEdit.phone || '');
      setAmount(entryToEdit.amount > 0 ? String(entryToEdit.amount) : '');
      setItemName(entryToEdit.itemName || '');
      setDate(entryToEdit.date || new Date().toISOString().slice(0, 10));
    } else {
      setType(initialType);
      setName('');
      setPhone('');
      setAmount('');
      setItemName('');
      setDate(new Date().toISOString().slice(0, 10));
    }
    setError('');
  }, [isOpen, entryToEdit, initialType, folder]);

  if (!isOpen) return null;

  const isMadrasa = folder === 'madrasa_nizamia';
  const folderTitle = getFolderTitle(folder);

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
  };

  const buildWhatsAppUrl = (
    txName: string,
    txAmt: number,
    txDate: string,
    txRec: string,
    txPhone: string,
    txItemName?: string
  ) => {
    const cleanNumber = txPhone.replace(/[^0-9]/g, '');
    const cleanItem = (txItemName || '').trim();

    let msg = '';
    if (language === 'hi') {
      const amountLine = txAmt > 0 ? `%0A• रक़म: ₹ ${txAmt.toLocaleString('en-IN')}` : '';
      const itemLine = cleanItem ? `%0A• सामान: ${cleanItem}` : '';
      const receiptLine = isMadrasa ? '' : `%0A• रसीद संख्या: ${txRec}`;
      msg = `नमस्ते!%0A*${folderTitle} रसीद पावती:*%0Aआदरणीय ${txName} जी!%0Aआपकी तरफ से सहयोग प्राप्त हुआ।${amountLine}${itemLine}${receiptLine}%0A• दिनांक: ${txDate}%0A%0Aजज़ाकल्लाह ख़ैर`;
    } else {
      const amountLine = txAmt > 0 ? `%0A• رقم: INR ${txAmt.toLocaleString('en-IN')}` : '';
      const itemLine = cleanItem ? `%0A• سامان: ${cleanItem}` : '';
      const receiptLine = isMadrasa ? '' : `%0A• رسید نمبر: ${txRec}`;
      msg = `السلام علیکم ورحمۃ اللہ وبرکاتہ!%0A*${folderTitle} باضابطہ رسید موصولی:*%0Aمحترم ${txName} صاحب!%0Aآپ کا تعاون بحسن و خوبی موصول ہوا۔${amountLine}${itemLine}${receiptLine}%0A• تاریخ: ${txDate}%0A%0Aجَزَاكُمُ اللَّهُ خَيْرًا وَأَحْسَنَ الْجَزَاء%0A(اللہ تعالیٰ آپ کے مال و جان میں برکت عطا فرمائے۔ آمین)`;
    }

    return cleanNumber
      ? `https://wa.me/${cleanNumber}?text=${msg}`
      : `https://wa.me/?text=${msg}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawAmount = amount.trim();
    const numAmount = rawAmount ? parseFloat(rawAmount) : 0;
    const cleanItem = itemName.trim();

    if (!name.trim()) {
      setError(language === 'ur' ? 'براہ کرم نام درج کریں' : language === 'hi' ? 'कृपया नाम दर्ज करें' : 'Please enter a name');
      return;
    }

    if (isMadrasa) {
      if (rawAmount && (isNaN(numAmount) || numAmount < 0)) {
        setError(language === 'ur' ? 'براہ کرم درست رقم درج کریں' : language === 'hi' ? 'कृपया सही रक़म दर्ज करें' : 'Please enter a valid amount');
        return;
      }
      if (numAmount <= 0 && !cleanItem) {
        setError(
          language === 'ur'
            ? 'براہ کرم رقم یا سامان کی تفصیل (کم از کم ایک) درج کریں'
            : language === 'hi'
              ? 'कृपया रक़म या सामान का विवरण (कम से कम एक) दर्ज करें'
              : 'Please enter either an amount or item/goods details'
        );
        return;
      }
    } else {
      if (isNaN(numAmount) || numAmount <= 0) {
        setError(language === 'ur' ? 'براہ کرم درست رقم درج کریں' : language === 'hi' ? 'कृपया सही रक़म दर्ज करें' : 'Please enter a valid amount');
        return;
      }
    }

    if (!date || !date.trim()) {
      setError(language === 'ur' ? 'براہ کرم تاریخ منتخب کریں (لازمی)' : language === 'hi' ? 'कृपया तारीख़ चुनें (अनिवार्य)' : 'Please select a date (mandatory)');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const year = new Date().getFullYear();
      const randomSeq = Math.floor(1000 + Math.random() * 9000);
      const prefix = folder === 'madrasa_nizamia' ? 'MDR' : folder === 'muawineen' ? 'MWN' : 'JAM';
      const generatedReceiptNo = `${prefix}-${type === 'income' ? 'REC' : 'VCH'}-${year}-${randomSeq}`;
      const finalReceiptNo = entryToEdit?.receiptOrVoucherNo || generatedReceiptNo;
      const finalCategory = entryToEdit?.category || getDefaultCategory(folder, type);

      const payload: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'> = {
        folder,
        type,
        fundBucket: 'general',
        category: finalCategory,
        amount: numAmount,
        donationKind: isMadrasa && cleanItem ? 'goods' : 'cash',
        itemName: isMadrasa ? cleanItem : (entryToEdit?.itemName || ''),
        date,
        monthCovered: date.slice(0, 7),
        paymentMode: entryToEdit?.paymentMode || 'cash',
        donorOrPayeeName: name.trim(),
        phone: phone.trim() ? phone.trim() : '',
        receiptOrVoucherNo: finalReceiptNo,
        recordedBy: 'خزانچی / Treasurer'
      };

      let finalTx: Transaction;

      if (entryToEdit) {
        await updateTransaction(entryToEdit.id, payload);
        finalTx = { ...payload, id: entryToEdit.id, createdAt: entryToEdit.createdAt, updatedAt: new Date().toISOString() };
      } else {
        const newId = await addTransaction(payload);
        finalTx = { ...payload, id: newId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      }

      const cleanPhone = phone.trim().replace(/[^0-9]/g, '');
      if (cleanPhone && type === 'income' && autoSendWhatsApp) {
        const waUrl = buildWhatsAppUrl(name.trim(), numAmount, date, payload.receiptOrVoucherNo, cleanPhone, cleanItem);
        void openShareUrl(waUrl);
      }

      if (onSuccess) {
        onSuccess(finalTx);
      }

      onClose();
    } catch (err: any) {
      setError(err?.message || 'خرابی پیش آگئی / An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl text-white ${type === 'income' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
              {type === 'income' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                {entryToEdit 
                  ? (language === 'ur' ? 'ترمیم کریں' : language === 'hi' ? 'संपादित करें' : 'Edit Entry')
                  : (type === 'income' 
                      ? (language === 'ur' ? 'آمد درج کریں' : language === 'hi' ? 'आमद दर्ज करें' : 'Add Income')
                      : (language === 'ur' ? 'خرچ درج کریں' : language === 'hi' ? 'ख़र्च दर्ज करें' : 'Add Expense'))
                }
              </h3>
              <p className="text-xs text-slate-500 font-bold">
                {folderTitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Toggle Type: Income vs Expense (only if not editing) */}
          {!entryToEdit && (
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => handleTypeSwitch('income')}
                className={`min-h-[44px] py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  type === 'income'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>{language === 'ur' ? 'آمد' : language === 'hi' ? 'आमद' : 'Income'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch('expense')}
                className={`min-h-[44px] py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  type === 'expense'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>{language === 'ur' ? 'خرچ' : language === 'hi' ? 'ख़र्च' : 'Expense'}</span>
              </button>
            </div>
          )}

          {/* 1. Name (Required) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {language === 'ur' ? 'نام' : language === 'hi' ? 'नाम' : 'Name'} *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={type === 'income' 
                ? (language === 'ur' ? 'دینے والے کا نام' : language === 'hi' ? 'देने वाले का नाम' : 'Donor / Contributor Name')
                : (language === 'ur' ? 'کس کام میں خرچ ہوا یا کس کو دیا' : language === 'hi' ? 'किस काम में ख़र्च हुआ या किसे दिया' : 'Payee or Reason')
              }
              className="w-full min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* 2. Mobile / WhatsApp Number (Optional, with auto-message toggle) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">
                {language === 'ur' ? 'موبائل / واٹس ایپ نمبر' : language === 'hi' ? 'मोबाइल / WhatsApp नंबर' : 'Mobile / WhatsApp Number'}
              </label>
              {type === 'income' && phone && (
                <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                  <MessageCircle className="w-3 h-3" />
                  {language === 'ur' ? 'خودکار واٹس ایپ پیغام فعال ہے' : language === 'hi' ? 'ऑटोमैटिक मैसेज चालू है' : 'Auto WhatsApp active'}
                </span>
              )}
            </div>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              className="w-full min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            {type === 'income' && phone.trim() && (
              <label className="mt-2 flex items-center gap-2 cursor-pointer bg-emerald-50/80 border border-emerald-200 rounded-lg p-2">
                <input
                  type="checkbox"
                  checked={autoSendWhatsApp}
                  onChange={(e) => setAutoSendWhatsApp(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 border-slate-300"
                />
                <span className="text-[11px] font-bold text-emerald-900">
                  {language === 'ur' 
                    ? 'محفوظ کرتے ہی اس موبائل نمبر پر خودکار واٹس ایپ رسید میسج بھیجیں' 
                    : language === 'hi' 
                      ? 'सुरक्षित करते ही इस मोबाइल नंबर पर ऑटोमैटिक WhatsApp रसीद मैसेज भेजें' 
                      : 'Automatically send receipt message to this number upon save'}
                </span>
              </label>
            )}

            {type === 'income' && !phone.trim() && (
              <p className="text-[10px] text-slate-400 mt-1">
                {language === 'ur' 
                  ? 'اختیاری: موبائل نمبر درج کرنے پر خودکار واٹس ایپ رسید بھیجی جا سکتی ہے' 
                  : language === 'hi' 
                    ? 'वैकल्पिक: मोबाइल नंबर डालने पर ऑटोमैटिक WhatsApp रसीद भेजी जाएगी' 
                    : 'Optional: Enter mobile to automatically send WhatsApp receipt'}
              </p>
            )}
          </div>

          {/* 3. Amount (INR) & Saman (Goods) for Madrasa / Standard Amount for others */}
          {isMadrasa ? (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ur' ? 'رقم (INR)' : language === 'hi' ? 'रक़म (INR)' : 'Amount (INR)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="100"
                    className="w-full min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-base font-black font-mono tabular-nums text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'ur' ? 'سامان' : language === 'hi' ? 'सामान' : 'Goods / Saman'}
                  </label>
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder={language === 'ur' ? 'مثلاً چاول، پنکھا، کتاب' : language === 'hi' ? 'जैसे चावल, पंखा, किताब' : 'e.g. Rice, Fan, Books'}
                    className="w-full min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                {language === 'ur'
                  ? 'رقم یا سامان میں سے کوئی ایک یا دونوں درج کر سکتے ہیں'
                  : language === 'hi'
                    ? 'रक़म या सामान में से कोई एक या दोनों दर्ज कर सकते हैं'
                    : 'Enter either an amount, goods/saman, or both'}
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur' ? 'رقم' : language === 'hi' ? 'रक़म' : 'Amount'} (INR) *
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="100"
                className="w-full min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-lg font-black font-mono tabular-nums text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

          {/* 4. Date (Mandatory) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                <span>{language === 'ur' ? 'تاریخ (لازمی)' : language === 'hi' ? 'तारीख़ (अनिवार्य)' : 'Date (Mandatory)'}</span>
                <span className="text-rose-600 font-bold">*</span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">YYYY-MM-DD</span>
            </div>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              {language === 'ur'
                ? 'اسی تاریخ کی بنیاد پر اندراج خودکار طور پر متعلقہ ماہ و سال میں شامل ہوگا'
                : language === 'hi'
                  ? 'इसी तारीख़ के आधार पर प्रविष्टि संबंधित महीने व वर्ष में जोड़ी जाएगी'
                  : 'Transaction will be automatically grouped into the chosen month & year'}
            </p>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="min-h-[44px] px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl transition-colors cursor-pointer"
            >
              {language === 'ur' ? 'منسوخ' : language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-black text-white shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
                type === 'income' 
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20' 
                  : 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{submitting ? '...' : (language === 'ur' ? 'محفوظ کریں' : language === 'hi' ? 'सुरक्षित करें' : 'Save')}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
