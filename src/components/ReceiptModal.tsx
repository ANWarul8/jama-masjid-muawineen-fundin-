import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Transaction, Muawin, FolderType } from '../types';
import { useMosque } from '../context/MosqueContext';
import { exportElementToPdf, sharePdfFile, triggerDirectPrint } from '../lib/pdfGenerator';
import { generateUpiQrDataUrl, DEFAULT_MOSQUE_QR_URL } from '../lib/qrHelper';
import { openShareUrl } from '../lib/shareHelper';
import { Printer, Share2, X, Download, CheckCircle2, Send, Loader2 } from 'lucide-react';

interface ReceiptModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  muawin?: Muawin | null;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ transaction, onClose, muawin }) => {
  const { language, formatLocalizedText, getLocalizedCategory, getFolderTitle, getFolderPaymentProfile, settings } = useMosque();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [shareSuccess, setShareSuccess] = useState<boolean>(false);
  const [activeQrUrl, setActiveQrUrl] = useState<string>(DEFAULT_MOSQUE_QR_URL);

  const folderKey: FolderType = transaction
    ? (transaction.folder === 'madrasa_nizamia' || transaction.category?.startsWith('cat_madrasa_')
        ? 'madrasa_nizamia'
        : (transaction.folder === 'muawineen' || transaction.category === 'cat_muawin_pledge')
          ? 'muawineen'
          : 'jama_masjid')
    : 'jama_masjid';
  const paymentProfile = getFolderPaymentProfile(folderKey);

  React.useEffect(() => {
    let isCurrent = true;
    const resolveQr = async () => {
      if (paymentProfile.qrCodeMode === 'custom_image' && paymentProfile.customQrImageUrl) {
        if (isCurrent) setActiveQrUrl(paymentProfile.customQrImageUrl);
      } else if (paymentProfile.qrCodeMode === 'auto_upi' && paymentProfile.upiId?.trim()) {
        const gen = await generateUpiQrDataUrl(paymentProfile.upiId, paymentProfile.upiPayeeName);
        if (isCurrent) setActiveQrUrl(gen);
      } else {
        if (isCurrent) setActiveQrUrl(DEFAULT_MOSQUE_QR_URL);
      }
    };
    resolveQr();
    return () => { isCurrent = false; };
  }, [paymentProfile.qrCodeMode, paymentProfile.customQrImageUrl, paymentProfile.upiId, paymentProfile.upiPayeeName]);

  if (!transaction) return null;

  const isIncome = transaction.type === 'income';

  // Dynamic customized folder title
  const folderTitle = getFolderTitle(folderKey);
  const showQr = settings.showQrOnReceipts !== false;

  const cleanPhone = (transaction.phone || muawin?.phone || '').replace(/[^0-9]/g, '');
  const amt = Number(transaction.amount || 0);

  const handlePrint = () => {
    triggerDirectPrint('printable-receipt', language);
  };

  const handleDownloadPdf = async () => {
    const elem = document.getElementById('printable-receipt');
    if (!elem) return;
    setIsGeneratingPdf(true);
    await new Promise((r) => setTimeout(r, 50));
    try {
      const fileName = `Receipt_${transaction.receiptOrVoucherNo || transaction.id}.pdf`;
      const qrUrl = showQr ? activeQrUrl : undefined;
      await exportElementToPdf(elem, fileName, 'a5', 'p', true, qrUrl, language);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDirectSharePdf = async () => {
    const elem = document.getElementById('printable-receipt');
    if (!elem) return;
    setIsGeneratingPdf(true);
    await new Promise((r) => setTimeout(r, 50));
    try {
      const fileName = `Receipt_${transaction.receiptOrVoucherNo || transaction.id}.pdf`;
      const qrUrl = showQr ? activeQrUrl : undefined;
      const pdfFile = await exportElementToPdf(elem, fileName, 'a5', 'p', false, qrUrl, language);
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
      } else {
        handleWhatsAppShare();
      }
    } catch (err) {
      console.warn('Receipt share error, falling back to WhatsApp:', err);
      handleWhatsAppShare();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const isMadrasa = folderKey === 'madrasa_nizamia';
  const cleanItem = (transaction.itemName || '').trim();
  const isGoodsOnly = amt <= 0 && Boolean(cleanItem);
  const isGoods = isIncome && transaction.donationKind === 'goods' && amt <= 0;

  const handleWhatsAppShare = () => {
    const localizedName = formatLocalizedText(transaction.donorOrPayeeName);
    const localizedCat = isGoods ? `سامان عطیہ: ${cleanItem}` : getLocalizedCategory(transaction.category);
    const amountLineHi = amt > 0 ? `%0Aरक़म: INR ${amt.toLocaleString('en-IN')}` : '';
    const itemLineHi = cleanItem ? `%0Aसामान / वस्तु: ${cleanItem}` : '';
    const amountLineEn = amt > 0 ? `%0AAmount: INR ${amt.toLocaleString('en-IN')}` : '';
    const itemLineEn = cleanItem ? `%0AItem / Goods: ${cleanItem}` : '';
    const amountLineUr = amt > 0 ? `%0Aرقم: INR ${amt.toLocaleString('en-IN')}` : '';
    const itemLineUr = cleanItem ? `%0Aسامان: ${cleanItem}` : '';

    let shareText = '';
    if (language === 'hi') {
      shareText = isIncome 
        ? (isMadrasa
            ? `*${folderTitle} आधिकारिक रसीद:*%0Aमान्यवर: ${localizedName} जी${amountLineHi}${itemLineHi}%0Aदिनांक: ${transaction.date}%0A%0Aजज़ाकल्लाहु ख़ैरा`
            : isGoods 
              ? `*${folderTitle} आधिकारिक सामान पावती रसीद:*%0Aमान्यवर: ${localizedName} जी%0Aसामान / वस्तु: ${cleanItem || 'सामग्री'}%0Aदिनांक: ${transaction.date}%0Aरसीद संख्या: ${transaction.receiptOrVoucherNo}%0A%0Aजज़ाकल्लाहु ख़ैरा (धन्यवाद)`
              : `*${folderTitle} आधिकारिक पावती रसीद:*%0Aमान्यवर: ${localizedName} जी%0Aविवरण: ${localizedCat}%0Aरक़म: INR ${amt.toLocaleString('en-IN')}%0Aदिनांक: ${transaction.date}%0Aरसीद संख्या: ${transaction.receiptOrVoucherNo}%0A%0Aजज़ाकल्लाहु ख़ैरा (धन्यवाद)`)
        : `*${folderTitle} भुगतान वाउचर:*%0Aनाम: ${localizedName}${isMadrasa ? '' : `%0Aविवरण: ${localizedCat}`}${amountLineHi}${itemLineHi}%0Aदिनांक: ${transaction.date}${isMadrasa ? '' : `%0Aवाउचर संख्या: ${transaction.receiptOrVoucherNo}`}`;
    } else if (language === 'en') {
      shareText = isIncome 
        ? (isMadrasa
            ? `*${folderTitle} Official Receipt:*%0AContributor: ${localizedName}${amountLineEn}${itemLineEn}%0ADate: ${transaction.date}%0A%0AJazakallahu Khairan`
            : isGoods
              ? `*${folderTitle} Official In-Kind Donation Receipt:*%0AContributor: ${localizedName}%0AItem Donated: ${cleanItem || 'Goods'}%0ADate: ${transaction.date}%0AReceipt No: ${transaction.receiptOrVoucherNo}%0A%0AJazakallahu Khairan (Thank you)`
              : `*${folderTitle} Official Payment Receipt:*%0AContributor: ${localizedName}%0ACategory: ${localizedCat}%0AAmount: INR ${amt.toLocaleString('en-IN')}%0ADate: ${transaction.date}%0AReceipt No: ${transaction.receiptOrVoucherNo}%0A%0AJazakallahu Khairan (Thank you)`)
        : `*${folderTitle} Payment Voucher:*%0APayee: ${localizedName}${isMadrasa ? '' : `%0AParticulars: ${localizedCat}`}${amountLineEn}${itemLineEn}%0ADate: ${transaction.date}${isMadrasa ? '' : `%0AVoucher No: ${transaction.receiptOrVoucherNo}`}`;
    } else {
      shareText = isIncome 
        ? (isMadrasa
            ? `السلام علیکم ورحمۃ اللہ وبرکاتہ!%0A*${folderTitle} باضابطہ رسید:*%0Aمحترم: ${localizedName} صاحب!${amountLineUr}${itemLineUr}%0Aتاریخ: ${transaction.date}%0A%0Aجَزَاكُمُ اللَّهُ خَيْرًا`
            : isGoods
              ? `السلام علیکم ورحمۃ اللہ وبرکاتہ!%0A*${folderTitle} باضابطہ رسید برائے سامان:*%0Aمحترم: ${localizedName} صاحب!%0Aسامان کا عطیہ: ${cleanItem || 'سامان'}%0Aتاریخ: ${transaction.date}%0Aرسید نمبر: ${transaction.receiptOrVoucherNo}%0A%0Aجَزَاكُمُ اللَّهُ خَيْرًا وَأَحْسَنَ الْجَزَاء (اللہ تعالیٰ آپ کو جزائے خیر عطا فرمائے۔ آمین)`
              : `السلام علیکم ورحمۃ اللہ وبرکاتہ!%0A*${folderTitle} باضابطہ رسید موصولی:*%0Aمحترم: ${localizedName} صاحب!%0Aمد: ${localizedCat}%0Aرقم: INR ${amt.toLocaleString('en-IN')}%0Aتاریخ: ${transaction.date}%0Aرسید نمبر: ${transaction.receiptOrVoucherNo}%0A%0Aجَزَاكُمُ اللَّهُ خَيْرًا وَأَحْسَنَ الْجَزَاء (اللہ تعالیٰ آپ کو جزائے خیر عطا فرمائے۔ آمین)`)
        : `*${folderTitle} واؤچر ادائیگی:*%0Aنام: ${localizedName}${isMadrasa ? '' : `%0Aمد: ${localizedCat}`}${amountLineUr}${itemLineUr}%0Aتاریخ: ${transaction.date}${isMadrasa ? '' : `%0Aواؤچر نمبر: ${transaction.receiptOrVoucherNo}`}`;
    }

    const url = cleanPhone 
      ? `https://wa.me/${cleanPhone}?text=${shareText}`
      : `https://wa.me/?text=${shareText}`;
    
    void openShareUrl(url, decodeURIComponent(shareText));
  };

  return createPortal(
    <div className="receipt-portal fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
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

        {/* Smooth Generation Progress Overlay */}
        {isGeneratingPdf && (
          <div className="bg-emerald-50/95 border-b border-emerald-200 px-4 py-2.5 flex items-center justify-between no-print animate-in fade-in duration-150">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-emerald-200/80 flex items-center justify-center">
                <Loader2 className="w-3.5 h-3.5 text-emerald-800 animate-spin" />
              </div>
              <span className="font-nastaleeq text-xs font-bold text-emerald-950">
                {language === 'ur' ? 'رسید کی پی ڈی ایف تیار ہو رہی ہے...' : language === 'hi' ? 'रसीद पीडीएफ तैयार हो रही है...' : 'Generating receipt PDF...'}
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">
              {language === 'ur' ? 'ایک لمحہ' : 'Wait'}
            </span>
          </div>
        )}

        {/* Share notification banner */}
        {shareSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs text-emerald-800 font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{language === 'ur' ? 'پی ڈی ایف کامیابی سے بھیجی گئی!' : language === 'hi' ? 'PDF सफलतापूर्वक भेजी गई!' : 'PDF shared successfully!'}</span>
          </div>
        )}

        {/* Printable Receipt Body (High DPI capture target) */}
        <div 
          className={`p-8 bg-white text-slate-800 print:p-6 relative ${
            language === 'ur' ? 'font-nastaleeq' : language === 'hi' ? 'font-hindi' : 'font-sans'
          }`} 
          id="printable-receipt"
          dir={language === 'ur' ? 'rtl' : 'ltr'}
          style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
        >
          
          {/* Subtle Watermark: Only for Jama Masjid receipts (ultra-light 0.022 opacity) */}
          {folderKey === 'jama_masjid' && (
            <div 
              className="watermark-bg absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0"
              style={{ opacity: 0.022 }}
              aria-hidden="true"
            >
              <img 
                src="/assets/aistudio/IMG-20260517-WA0001_292e0485.jpg" 
                alt="Jama Masjid Watermark"
                className="w-[320px] h-[320px] object-contain grayscale filter"
                crossOrigin="anonymous"
              />
            </div>
          )}

          {/* Header */}
          <div className="relative z-10 text-center pb-4 border-b-2 border-emerald-600/30">
            
            {/* Scannable UPI QR Photo: Directly ABOVE heading */}
            {showQr && (
              <div className="flex flex-col items-center justify-center mb-1 text-center">
                <div className="w-[50px] sm:w-[56px] h-[50px] sm:h-[56px] p-0.5 bg-white rounded-md border border-slate-300 shadow-xs overflow-hidden flex items-center justify-center">
                  <img 
                    src={activeQrUrl} 
                    alt="یو پی آئی کیو آر کوڈ"
                    className="w-full h-full object-contain rounded"
                    crossOrigin="anonymous"
                  />
                </div>
                <span className="text-[8px] font-bold text-emerald-950 mt-0.5 leading-none font-nastaleeq block text-center">
                  {language === 'ur' ? 'اسکین کر کے تعاون کریں' : language === 'hi' ? 'स्कैन कर सहयोग दें' : 'Scan & Donate'}
                </span>
                {paymentProfile.upiId && (
                  <span className="text-[8px] font-mono font-black text-slate-900 leading-none mt-0.5 block text-center">
                    UPI ID: {paymentProfile.upiId}
                  </span>
                )}
              </div>
            )}

            <div className="px-4">
            {language === 'ur' ? (
              <p className="font-arabic text-emerald-800 text-lg font-bold tracking-wide text-center block w-full">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
            ) : language === 'hi' ? (
              <p className="text-emerald-800 text-sm font-bold tracking-wide text-center block w-full">
                ॥ बिस्मिल्लाहिर्रहमानिर्रहीम ॥
              </p>
            ) : (
              <p className="text-emerald-800 text-xs font-bold uppercase tracking-wider text-center block w-full font-mono">
                In the Name of Allah, Most Gracious, Most Merciful
              </p>
            )}

            <h2 className="text-2xl font-black text-slate-900 mt-1 tracking-tight text-center">
              {folderTitle}
            </h2>
            <div className="mt-2.5 inline-block px-4 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold uppercase tracking-wider">
              {isIncome 
                ? (language === 'ur' ? 'باضابطہ رسید برائے وصولیابی' : language === 'hi' ? 'आधिकारिक पावती रसीद' : 'Official Payment Receipt')
                : (language === 'ur' ? 'باضابطہ ادائیگی واؤچر' : language === 'hi' ? 'आधिकारिक भुगतान वाउचर' : 'Official Payment Voucher')}
            </div>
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
                {formatLocalizedText(transaction.donorOrPayeeName)}
              </p>
              {!isMadrasa && transaction.category && (
                <p className="text-xs text-slate-600 mt-0.5 font-medium">
                  {getLocalizedCategory(transaction.category)}
                  {transaction.notes && ` • ${formatLocalizedText(transaction.notes)}`}
                </p>
              )}
              {transaction.phone && (
                <span className="inline-block mt-1 text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono">
                  {language === 'ur' ? 'فون / واٹس ایپ:' : language === 'hi' ? 'फ़ोन / WhatsApp:' : 'Phone:'} {transaction.phone}
                </span>
              )}
            </div>
          </div>

          {/* Amount / Goods Box */}
          <div 
            className="my-3 p-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between shadow-sm"
            style={{ background: 'linear-gradient(to right, #059669, #0f766e)', color: '#ffffff' }}
          >
            <div>
              <span className="text-xs text-emerald-100 block">
                {isGoodsOnly
                  ? (language === 'ur' ? 'سامان / جنس' : language === 'hi' ? 'सामान / वस्तु' : 'Goods / Saman')
                  : (language === 'ur' ? 'کل رقم' : language === 'hi' ? 'कुल रक़म' : 'Total Amount (INR)')}
              </span>
              {amt > 0 && (
                <span className="font-black tracking-tight block text-2xl sm:text-3xl font-mono tabular-nums">
                  ₹ {amt.toLocaleString('en-IN')}
                </span>
              )}
              {cleanItem && (
                <span className={`font-black tracking-tight block font-nastaleeq ${amt > 0 ? 'text-base sm:text-lg text-emerald-100 mt-1' : 'text-xl sm:text-2xl mt-1'}`}>
                  {amt > 0
                    ? `${language === 'ur' ? 'سامان:' : language === 'hi' ? 'सामान:' : 'Saman:'} ${formatLocalizedText(cleanItem)}`
                    : formatLocalizedText(cleanItem)}
                </span>
              )}
            </div>
            <CheckCircle2 className="w-8 h-8 text-emerald-200 opacity-90 shrink-0" />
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
    </div>,
    document.body
  );
};
