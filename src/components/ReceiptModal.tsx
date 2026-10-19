import React, { useState } from 'react';
import { Transaction, Muawin } from '../types';
import { useMosque } from '../context/MosqueContext';
import { exportElementToPdf, sharePdfFile, triggerDirectPrint } from '../lib/pdfGenerator';
import { Printer, Share2, X, Download, CheckCircle2, Send, Loader2 } from 'lucide-react';

interface ReceiptModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  muawin?: Muawin | null;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ transaction, onClose, muawin }) => {
  const { language } = useMosque();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [shareSuccess, setShareSuccess] = useState<boolean>(false);

  if (!transaction) return null;

  const isIncome = transaction.type === 'income';
  const isMuawineen = transaction.folder === 'muawineen' || (transaction.category === 'cat_muawin_pledge');

  // Strict folder title separation - NEVER mix them up!
  const folderTitle = isMuawineen
    ? (language === 'ur' ? 'معاونین فنڈنگ' : language === 'hi' ? 'मुआविनीन फ़ंडिंग' : 'Muawineen Funding')
    : (language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jamia Masjid');

  const cleanPhone = (transaction.phone || muawin?.phone || '').replace(/[^0-9]/g, '');
  const amt = Number(transaction.amount || 0);

  const handlePrint = () => {
    triggerDirectPrint('printable-receipt');
  };

  const handleDownloadPdf = async () => {
    const elem = document.getElementById('printable-receipt');
    if (!elem) return;
    setIsGeneratingPdf(true);
    try {
      const fileName = `Receipt_${transaction.receiptOrVoucherNo || transaction.id}.pdf`;
      await exportElementToPdf(elem, fileName, 'a5', 'p');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDirectSharePdf = async () => {
    const elem = document.getElementById('printable-receipt');
    if (!elem) return;
    setIsGeneratingPdf(true);
    try {
      const fileName = `Receipt_${transaction.receiptOrVoucherNo || transaction.id}.pdf`;
      const pdfFile = await exportElementToPdf(elem, fileName, 'a5', 'p');
      if (pdfFile) {
        const shared = await sharePdfFile(
          pdfFile,
          `${folderTitle} - Receipt #${transaction.receiptOrVoucherNo}`,
          `${folderTitle} Receipt: INR ${amt.toLocaleString('en-IN')}`
        );
        if (shared) {
          setShareSuccess(true);
          setTimeout(() => setShareSuccess(false), 3000);
        } else {
          // Fallback to WhatsApp link if Web Share API files is unsupported
          handleWhatsAppShare();
        }
      }
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleWhatsAppShare = () => {
    const shareText = isIncome 
      ? `السلام علیکم ورحمۃ اللہ وبرکاتہ!%0A*${folderTitle} باضابطہ رسید موصولی:*%0Aمحترم: ${transaction.donorOrPayeeName} صاحب!%0Aرقم: INR ${amt.toLocaleString('en-IN')}%0Aتاریخ: ${transaction.date}%0Aرسید نمبر: ${transaction.receiptOrVoucherNo}%0A%0Aجَزَاكُمُ اللَّهُ خَيْرًا وَأَحْسَنَ الْجَزَاء (اللہ تعالیٰ آپ کو جزائے خیر عطا فرمائے۔ آمین)`
      : `*${folderTitle} واؤچر ادائیگی:*%0Aنام: ${transaction.donorOrPayeeName}%0Aرقم: INR ${amt.toLocaleString('en-IN')}%0Aتاریخ: ${transaction.date}%0Aواؤچر نمبر: ${transaction.receiptOrVoucherNo}`;

    const url = cleanPhone 
      ? `https://wa.me/${cleanPhone}?text=${shareText}`
      : `https://wa.me/?text=${shareText}`;
    
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-emerald-100 flex flex-col my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Controls Header (Hidden in print) */}
        <div className="flex flex-wrap items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 no-print gap-2">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${isIncome ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
              {isIncome ? (language === 'ur' ? 'رسید' : language === 'hi' ? 'रसीद' : 'Receipt') : (language === 'ur' ? 'واؤچر' : language === 'hi' ? 'वाउचर' : 'Voucher')}
            </span>
            <span className="text-xs text-slate-500 font-mono">#{transaction.receiptOrVoucherNo}</span>
          </div>

          <div className="flex items-center flex-wrap gap-1.5">
            
            {/* Direct Send PDF button */}
            <button
              onClick={handleDirectSharePdf}
              disabled={isGeneratingPdf}
              className="px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
              title="ڈائریکٹ PDF بھیجیں / डायरेक्ट PDF भेजें / Direct Send PDF"
            >
              {isGeneratingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>{language === 'ur' ? 'PDF بھیجیں' : language === 'hi' ? 'PDF भेजें' : 'Send PDF'}</span>
            </button>

            {/* Real PDF Download */}
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1 border border-slate-200 transition-colors cursor-pointer"
              title="پی ڈی ایف فائل ڈاؤن لوڈ / Download PDF File"
            >
              <Download className="w-3.5 h-3.5 text-emerald-700" />
              <span>{language === 'ur' ? 'ڈاؤن لوڈ' : language === 'hi' ? 'डाउनलोड' : 'PDF'}</span>
            </button>

            {/* Print */}
            <button
              onClick={handlePrint}
              className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium cursor-pointer"
              title="پرنٹ / Print"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">{language === 'ur' ? 'پرنٹ' : language === 'hi' ? 'प्रिंट' : 'Print'}</span>
            </button>

            {/* WhatsApp Share */}
            <button
              onClick={handleWhatsAppShare}
              className="p-1.5 text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium cursor-pointer"
              title="WhatsApp Message"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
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

        {/* Printable Receipt Body (High DPI capture target) */}
        <div 
          className="p-8 bg-white text-slate-800 print:p-6" 
          id="printable-receipt"
          style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
        >
          
          {/* Header */}
          <div className="text-center pb-4 border-b-2 border-emerald-600/30">
            <p className="font-arabic text-emerald-800 text-lg font-bold tracking-wide">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <h2 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
              {folderTitle}
            </h2>
            <div className="mt-2.5 inline-block px-4 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold uppercase tracking-wider">
              {isIncome 
                ? (language === 'ur' ? 'باضابطہ رسید برائے وصولیابی' : language === 'hi' ? 'आधिकारिक पावती रसीद' : 'Official Payment Receipt')
                : (language === 'ur' ? 'باضابطہ ادائیگی واؤچر' : language === 'hi' ? 'आधिकारिक भुगतान वाउचर' : 'Official Payment Voucher')}
            </div>
          </div>

          {/* Receipt Meta Details */}
          <div className="grid grid-cols-2 gap-4 py-4 border-b border-dashed border-slate-200 text-xs sm:text-sm">
            <div>
              <span className="text-slate-500 block text-xs">
                {isIncome ? (language === 'ur' ? 'رسید نمبر:' : language === 'hi' ? 'रसीद संख्या:' : 'Receipt No:') : (language === 'ur' ? 'واؤچر نمبر:' : language === 'hi' ? 'वाउचर संख्या:' : 'Voucher No:')}
              </span>
              <span className="font-mono font-bold text-slate-900">{transaction.receiptOrVoucherNo}</span>
            </div>
            <div className="text-end">
              <span className="text-slate-500 block text-xs">
                {language === 'ur' ? 'تاریخ:' : language === 'hi' ? 'दिनांक:' : 'Date:'}
              </span>
              <span className="font-medium text-slate-900 font-mono">{transaction.date}</span>
            </div>
          </div>

          {/* Main Statement */}
          <div className="py-4 space-y-3 text-sm">
            <div>
              <p className="text-xs text-slate-500">
                {isIncome 
                  ? (language === 'ur' ? 'مبلغ رقم شکریہ کے ساتھ موصول ہوئی از:' : language === 'hi' ? 'सधन्यवाद राशि प्राप्त हुई:' : 'Received with thanks from:')
                  : (language === 'ur' ? 'مبلغ رقم ادا کی گئی بنام:' : language === 'hi' ? 'भुगतान किया गया بنام:' : 'Paid to / disbursed for:')}
              </p>
              <p className="text-xl font-black text-slate-900 mt-1">
                {transaction.donorOrPayeeName}
              </p>
              {transaction.phone && (
                <span className="inline-block mt-1 text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono">
                  {language === 'ur' ? 'فون / واٹس ایپ:' : language === 'hi' ? 'फ़ोन / WhatsApp:' : 'Phone:'} {transaction.phone}
                </span>
              )}
            </div>
          </div>

          {/* Amount Box */}
          <div 
            className="my-3 p-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between shadow-sm"
            style={{ background: 'linear-gradient(to right, #059669, #0f766e)', color: '#ffffff' }}
          >
            <div>
              <span className="text-xs text-emerald-100 block">
                {language === 'ur' ? 'کل موصولہ رقم' : language === 'hi' ? 'कुल प्राप्त राशि' : 'Total Amount (INR)'}
              </span>
              <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight">
                ₹ {amt.toLocaleString('en-IN')}
              </span>
            </div>
            <CheckCircle2 className="w-8 h-8 text-emerald-200 opacity-90" />
          </div>

          {/* Footer & Signature */}
          <div className="pt-6 border-t border-slate-200 mt-4 flex items-end justify-between text-xs text-slate-500">
            <div>
              <p className="text-xs text-emerald-800 font-bold">
                جَزَاكُمُ اللَّهُ خَيْرًا
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                (اللہ تعالیٰ آپ کو جزائے خیر عطا فرمائے۔ آمین)
              </p>
            </div>
            <div className="text-center">
              <div className="w-28 border-b border-slate-400 mb-1"></div>
              <p className="text-[10px] text-slate-600 font-bold">
                {language === 'ur' ? 'دستخط خزانچی' : language === 'hi' ? 'हस्ताक्षर ख़ज़ांची' : 'Treasurer Signature'}
              </p>
            </div>
          </div>

        </div>

        {/* Modal Bottom Actions (Hidden in print) */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
          >
            {language === 'ur' ? 'بند کریں' : language === 'hi' ? 'बंद करें' : 'Close'}
          </button>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{language === 'ur' ? 'پی ڈی ایف فائل ڈاؤن لوڈ' : language === 'hi' ? 'PDF डाउनलोड करें' : 'Download PDF'}</span>
            </button>
            <button
              onClick={handleDirectSharePdf}
              disabled={isGeneratingPdf}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{language === 'ur' ? 'ڈائریکٹ PDF بھیجیں' : language === 'hi' ? 'डायरेक्ट PDF भेजें' : 'Send PDF'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
