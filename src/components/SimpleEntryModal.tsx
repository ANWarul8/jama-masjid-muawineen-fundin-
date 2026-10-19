import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType, FolderType } from '../types';
import { useMosque } from '../context/MosqueContext';
import { X, ArrowDownLeft, ArrowUpRight, Check, MessageCircle, Send, CheckCircle2 } from 'lucide-react';

interface SimpleEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  folder: FolderType; // 'jama_masjid' | 'muawineen'
  initialType?: TransactionType; // 'income' | 'expense'
  entryToEdit?: Transaction | null;
  onSuccess?: (tx: Transaction) => void;
}

export const SimpleEntryModal: React.FC<SimpleEntryModalProps> = ({
  isOpen,
  onClose,
  folder,
  initialType = 'income',
  entryToEdit = null,
  onSuccess
}) => {
  const { addTransaction, updateTransaction, language } = useMosque();

  const [type, setType] = useState<TransactionType>(initialType);
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [autoSendWhatsApp, setAutoSendWhatsApp] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [savedSuccessTx, setSavedSuccessTx] = useState<Transaction | null>(null);

  useEffect(() => {
    if (entryToEdit) {
      setType(entryToEdit.type);
      setName(entryToEdit.donorOrPayeeName || '');
      setPhone(entryToEdit.phone || '');
      setAmount(String(entryToEdit.amount || ''));
      setDate(entryToEdit.date || new Date().toISOString().slice(0, 10));
    } else {
      setType(initialType);
      setName('');
      setPhone('');
      setAmount('');
      setDate(new Date().toISOString().slice(0, 10));
    }
    setError('');
    setSavedSuccessTx(null);
  }, [isOpen, entryToEdit, initialType]);

  if (!isOpen) return null;

  const isMuawineen = folder === 'muawineen';
  const folderTitle = isMuawineen
    ? (language === 'ur' ? 'معاونین فنڈنگ' : language === 'hi' ? 'मुआविनीन फ़ंडिंग' : 'Muawineen Funding')
    : (language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jamia Masjid');

  const buildWhatsAppUrl = (txName: string, txAmt: number, txDate: string, txRec: string, txPhone: string) => {
    const cleanNumber = txPhone.replace(/[^0-9]/g, '');
    const msg = language === 'hi'
      ? `नमस्ते!%0A*${folderTitle} रसीद पावती:*%0Aआदरणीय ${txName} जी!%0Aआपकी तरफ से राशि प्राप्त हुई।%0A• रक़म: ₹ ${txAmt.toLocaleString('en-IN')}%0A• रसीद संख्या: ${txRec}%0A• दिनांक: ${txDate}%0A%0Aजज़ाकल्लाह ख़ैर (May Allah reward you with goodness!)`
      : `السلام علیکم ورحمۃ اللہ وبرکاتہ!%0A*${folderTitle} باضابطہ رسید موصولی:*%0Aمحترم ${txName} صاحب!%0Aآپ کا تعاون بحسن و خوبی موصول ہوا۔%0A• رقم: INR ${txAmt.toLocaleString('en-IN')}%0A• رسید نمبر: ${txRec}%0A• تاریخ: ${txDate}%0A%0Aجَزَاكُمُ اللَّهُ خَيْرًا وَأَحْسَنَ الْجَزَاء%0A(اللہ تعالیٰ آپ کے مال و جان میں برکت عطا فرمائے۔ آمین)`;

    return cleanNumber 
      ? `https://wa.me/${cleanNumber}?text=${msg}`
      : `https://wa.me/?text=${msg}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);

    if (!name.trim()) {
      setError(language === 'ur' ? 'براہ کرم نام درج کریں' : language === 'hi' ? 'कृपया नाम दर्ज करें' : 'Please enter a name');
      return;
    }

    if (isNaN(numAmount) || numAmount <= 0) {
      setError(language === 'ur' ? 'براہ کرم درست رقم درج کریں' : language === 'hi' ? 'कृपया सही रक़म दर्ज करें' : 'Please enter a valid amount');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const year = new Date().getFullYear();
      const randomSeq = Math.floor(1000 + Math.random() * 9000);
      const prefix = folder === 'muawineen' ? 'MWN' : 'JAM';
      const receiptNo = `${prefix}-${type === 'income' ? 'REC' : 'VCH'}-${year}-${randomSeq}`;

      const payload: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'> = {
        folder,
        type,
        fundBucket: 'general',
        category: folder === 'muawineen' ? 'cat_muawin_pledge' : (type === 'income' ? 'cat_direct_donation' : 'cat_misc_expense'),
        amount: numAmount,
        date,
        paymentMode: 'cash',
        donorOrPayeeName: name.trim(),
        phone: phone.trim() ? phone.trim() : '',
        receiptOrVoucherNo: entryToEdit?.receiptOrVoucherNo || receiptNo,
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

      // Check if automatic WhatsApp notification is desired
      const cleanPhone = phone.trim().replace(/[^0-9]/g, '');
      if (cleanPhone && type === 'income' && autoSendWhatsApp) {
        const waUrl = buildWhatsAppUrl(name.trim(), numAmount, date, payload.receiptOrVoucherNo, cleanPhone);
        try {
          window.open(waUrl, '_blank');
        } catch (e) {
          console.warn('Popup blocked, offering direct link banner', e);
        }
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
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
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
                onClick={() => setType('income')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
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
                onClick={() => setType('expense')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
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
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            {/* Auto Message Toggle Checkbox */}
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

          {/* 3. Amount (INR) (Required) */}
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
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-lg font-black font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* 4. Date (Required) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {language === 'ur' ? 'تاریخ' : language === 'hi' ? 'तारीख़' : 'Date'} *
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl transition-colors cursor-pointer"
            >
              {language === 'ur' ? 'منسوخ' : language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-5 py-2.5 rounded-xl text-xs font-black text-white shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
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
