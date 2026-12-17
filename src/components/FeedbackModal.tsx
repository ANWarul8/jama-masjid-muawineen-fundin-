import React, { useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { FeedbackCategory } from '../types';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { 
  X, 
  Mail, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  MessageSquareHeart, 
  User, 
  PhoneCall, 
  Tag, 
  FileText, 
  RefreshCw,
  ExternalLink,
  Sparkles
} from 'lucide-react';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TARGET_EMAIL = 'jamamasjiddaharpur@gmail.com';

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose }) => {
  const { language } = useMosque();

  const [name, setName] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [category, setCategory] = useState<FeedbackCategory>('suggestion');
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [emailDelivered, setEmailDelivered] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  if (!isOpen) return null;

  const handleResetForm = () => {
    setName('');
    setContact('');
    setCategory('suggestion');
    setSubject('');
    setMessage('');
    setSubmitted(false);
    setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) {
      setErrorMessage(
        language === 'ur'
          ? 'براہ کرم تمام ضروری خانے (نام، رابطہ اور پیغام) پر کریں۔'
          : language === 'hi'
            ? 'कृपया सभी आवश्यक फ़ील्ड (नाम, संपर्क और संदेश) भरें।'
            : 'Please fill in all required fields (Name, Contact, and Message).'
      );
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    const categoryNames: Record<FeedbackCategory, { ur: string; hi: string; en: string }> = {
      suggestion: { ur: 'مشورہ و تجویز', hi: 'सुझाव', en: 'Suggestion' },
      issue: { ur: 'شکایت یا خامی', hi: 'शिकायत / समस्या', en: 'Issue / Complaint' },
      appreciation: { ur: 'تعریف و ستائش', hi: 'प्रशंसा', en: 'Appreciation' },
      general: { ur: 'عام رائے و استفسار', hi: 'सामान्य राय', en: 'General Inquiry' },
    };

    const finalSubject = subject.trim() 
      ? subject.trim() 
      : `${categoryNames[category][language] || 'Feedback'} - ${name}`;

    let delivered = false;

    // 1. Send email directly to jamamasjiddaharpur@gmail.com via FormSubmit AJAX API
    try {
      const emailPayload = {
        _captcha: 'false',
        _template: 'table',
        _subject: `[جامع مسجد ڈاہر پور] فیڈبیک - ${name.trim()}`,
        _replyto: contact.includes('@') ? contact.trim() : TARGET_EMAIL,
        name: name.trim(),
        contact: contact.trim(),
        category: `${categoryNames[category].ur} / ${categoryNames[category].hi} / ${categoryNames[category].en}`,
        subject: finalSubject,
        message: message.trim(),
        submitted_at: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        recipient: TARGET_EMAIL
      };

      const res = await fetch(`https://formsubmit.co/ajax/${TARGET_EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(emailPayload)
      });

      const resJson = await res.json().catch(() => null);
      if (res.ok && resJson && (resJson.success === 'true' || resJson.success === true)) {
        delivered = true;
      } else if (res.ok) {
        delivered = true;
      }
    } catch (err) {
      console.warn('FormSubmit dispatch error:', err);
    }

    setEmailDelivered(delivered);

    // 2. Archive to Firestore under feedback_submissions
    try {
      const submissionId = `fb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      await setDoc(doc(db, 'feedback_submissions', submissionId), {
        id: submissionId,
        name: name.trim(),
        contact: contact.trim(),
        category,
        subject: finalSubject,
        message: message.trim(),
        status: 'unread',
        createdAt: new Date().toISOString(),
        emailSent: delivered,
        targetEmail: TARGET_EMAIL
      });

      setSubmitted(true);
    } catch (dbErr) {
      console.error('Firestore feedback write error:', dbErr);
      if (delivered) {
        setSubmitted(true);
      } else {
        setErrorMessage(
          language === 'ur'
            ? 'پیغام بھیجنے میں خرابی پیش آئی۔ براہ کرم نیچے دیے گئے ڈائریکٹ ای میل بٹن سے رابطہ فرمائیں۔'
            : language === 'hi'
              ? 'संदेश भेजने में त्रुटि हुई। कृपया नीचे दिए गए सीधे ईमेल बटन से संपर्क करें।'
              : 'Failed to send message. Please use the direct mail button below.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Direct mailto fallback link
  const mailtoUrl = `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(
    `[جامع مسجد دہارپور فیڈبیک] ${subject || 'رائے و تجویز'} - ${name || 'User'}`
  )}&body=${encodeURIComponent(
    `نام: ${name}\nرابطہ نمبر یا ای میل: ${contact}\nقسم: ${category}\n\nپیغام:\n${message}\n\nتاریخ: ${new Date().toLocaleString()}`
  )}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 no-print animate-in fade-in duration-200">
      <div 
        className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-8"
        dir={language === 'ur' ? 'rtl' : 'ltr'}
      >
        
        {/* Header with emerald gradient and target email indicator */}
        <div className="bg-linear-to-r from-emerald-950 via-slate-900 to-emerald-900 text-white p-5 flex items-start justify-between border-b border-emerald-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shadow-inner">
              <MessageSquareHeart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black tracking-tight text-white flex items-center gap-1.5">
                <span>
                  {language === 'ur' 
                    ? 'رائے، مشورہ یا فیڈبیک ارسال کریں' 
                    : language === 'hi' 
                      ? 'राय, सुझाव या फीडबैक भेजें' 
                      : 'Send Feedback & Suggestions'}
                </span>
                <Sparkles className="w-4 h-4 text-amber-300" />
              </h3>
              <p className="text-[11px] text-emerald-300/90 font-medium flex items-center gap-1 mt-0.5">
                <Mail className="w-3 h-3 shrink-0" />
                <span className="font-mono">{TARGET_EMAIL}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        {submitted ? (
          <div className="p-8 text-center space-y-5 animate-in zoom-in-95 duration-250">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-md shadow-emerald-600/10">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h4 className="text-lg font-black text-slate-900">
                {language === 'ur' 
                  ? 'آپ کا پیغام کامیابی کے ساتھ درج ہو گیا ہے!' 
                  : language === 'hi' 
                    ? 'आपका संदेश सफलतापूर्वक दर्ज हो गया है!' 
                    : 'Your feedback has been recorded!'}
              </h4>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                {emailDelivered ? (
                  language === 'ur'
                    ? `آپ کا پیغام براہِ راست مسجد انتظامیہ کی ای میل (${TARGET_EMAIL}) پر بھیج دیا گیا ہے۔ مسجد کمیٹی آپ کی رائے کا تہہ دل سے خیر مقدم کرتی ہے، جزاکم اللہ خیراً!`
                    : language === 'hi'
                      ? `आपका संदेश सीधे मस्जिद कमेटी की ईमेल (${TARGET_EMAIL}) पर भेज दिया गया है। आपकी राय हमारे लिए अत्यंत महत्वपूर्ण है।`
                      : `Your message was delivered directly to ${TARGET_EMAIL} and recorded for the committee. Thank you!`
                ) : (
                  language === 'ur'
                    ? `آپ کا پیغام کلاؤڈ میں محفوظ ہو گیا ہے۔ اگر آپ اپنے ذاتی جی میل سے بھی بھیجنا چاہیں تو نیچے دیے گئے سبز بٹن کو کلک کریں۔`
                    : language === 'hi'
                      ? `आपका संदेश सुरक्षित हो गया है। यदि आप अपने व्यक्तिगत Gmail से भी भेजना चाहते हैं तो नीचे दिए गए हरे बटन पर क्लिक करें।`
                      : `Your message is archived in cloud. To dispatch directly from your personal Gmail app, tap the button below.`
                )}
              </p>
            </div>

            <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl text-start text-xs space-y-1.5 text-slate-700">
              <div className="flex justify-between">
                <span className="font-bold text-slate-500">{language === 'ur' ? 'ارسال کنندہ:' : 'Sender:'}</span>
                <span className="font-bold text-slate-900">{name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-500">{language === 'ur' ? 'رابطہ:' : 'Contact:'}</span>
                <span className="font-semibold text-slate-800">{contact}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-500">{language === 'ur' ? 'موضوع:' : 'Subject:'}</span>
                <span className="font-semibold text-emerald-800">{subject || 'فیڈبیک'}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-emerald-200/60">
                <span className="font-bold text-slate-500">{language === 'ur' ? 'ہدف ای میل:' : 'Target Email:'}</span>
                <span className="font-mono font-bold text-emerald-900">{TARGET_EMAIL}</span>
              </div>
            </div>

            {/* Direct Gmail verification button */}
            <div className="pt-1">
              <a
                href={mailtoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>
                  {language === 'ur'
                    ? 'Gmail یا ای میل ایپ سے بھی فوری بھیجیں'
                    : language === 'hi'
                      ? 'Gmail या ईमेल ऐप से भी तुरंत भेजें'
                      : 'Send via Gmail / Email App'}
                </span>
              </a>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleResetForm}
                className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                {language === 'ur' ? 'ایک اور پیغام بھیجیں' : language === 'hi' ? 'एक और संदेश भेजें' : 'Send Another Message'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
              >
                {language === 'ur' ? 'مکمل / بند کریں' : language === 'hi' ? 'पूर्ण / बंद करें' : 'Done & Close'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {/* Informational banner */}
            <div className="p-3 bg-emerald-50/80 border border-emerald-200/90 rounded-xl text-xs text-emerald-950 flex items-start gap-2.5 leading-relaxed">
              <Sparkles className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <span>
                  {language === 'ur'
                    ? 'مسجد کے امور، حسابات، تعمیراتی کام یا ایپ کے بارے میں اپنے قیمتی مشورے اور آراء سے نوازیں۔ تمام پیغامات براہ راست کمیٹی کی ای میل پر پہنچتے ہیں۔'
                    : language === 'hi'
                      ? 'मस्जिद के कार्यों, हिसाब-किताब या ऐप के सुधार हेतु अपने बहुमूल्य सुझाव दें। सभी संदेश सीधे कमेटी को प्राप्त होते हैं।'
                      : 'Share your feedback, suggestions, or reports. All messages are dispatched directly to the mosque management email.'}
                </span>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Category selection chips */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  {language === 'ur' ? 'پیغام کی قسم منتخب کریں' : language === 'hi' ? 'संदेश का प्रकार चुनें' : 'Feedback Category'} *
                </span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'suggestion', ur: 'مشورہ / تجویز', hi: 'सुझाव', en: 'Suggestion' },
                  { id: 'issue', ur: 'شکایت / خامی', hi: 'शिकायत / बग', en: 'Issue' },
                  { id: 'appreciation', ur: 'تعریف و ستائش', hi: 'प्रशंसा', en: 'Appreciation' },
                  { id: 'general', ur: 'عام رائے', hi: 'सामान्य', en: 'General' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id as FeedbackCategory)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold border text-center transition cursor-pointer ${
                      category === item.id
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {item[language] || item.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Row 1: Name and Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <User className="w-3 h-3 text-slate-500" />
                  <span>{language === 'ur' ? 'آپ کا نام' : language === 'hi' ? 'आपका नाम' : 'Your Name'} *</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={language === 'ur' ? 'اپنا نام درج کریں' : language === 'hi' ? 'अपना नाम दर्ज करें' : 'e.g. Mohammad Ali'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <PhoneCall className="w-3 h-3 text-slate-500" />
                  <span>{language === 'ur' ? 'فون نمبر یا ای میل' : language === 'hi' ? 'फ़ोन नंबर या ईमेल' : 'Phone or Email'} *</span>
                </label>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={language === 'ur' ? 'موبائل نمبر یا ای میل' : language === 'hi' ? 'मोबाइल नंबर या ईमेल' : 'Mobile or Email'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <FileText className="w-3 h-3 text-slate-500" />
                <span>{language === 'ur' ? 'عنوان / موضوع (اختیاری)' : language === 'hi' ? 'विषय (वैकल्पिक)' : 'Subject (Optional)'}</span>
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={language === 'ur' ? 'مثلاً: پانی کے انتظام کے بارے میں مشورہ' : language === 'hi' ? 'उदा. पानी की व्यवस्था हेतु सुझाव' : 'e.g. Suggestion regarding water supply'}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Message Body */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <MessageSquareHeart className="w-3 h-3 text-slate-500" />
                  <span>{language === 'ur' ? 'پیغام / تفصیل' : language === 'hi' ? 'संदेश / विवरण' : 'Message / Details'} *</span>
                </span>
                <span className="text-[10px] text-slate-400 font-normal">
                  {message.length} / 2000
                </span>
              </label>
              <textarea
                required
                rows={4}
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  language === 'ur'
                    ? 'یہاں اپنا پیغام، مشورہ یا شکایت تفصیل کے ساتھ لکھیں...'
                    : language === 'hi'
                      ? 'यहाँ अपना संदेश, सुझाव अथवा शिकायत विस्तार से लिखें...'
                      : 'Type your suggestions, issues or feedback here...'
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              
              {/* Optional Mailto Link */}
              <a
                href={mailtoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 transition"
                title="Open in your default email client"
              >
                <ExternalLink className="w-3 h-3" />
                <span>{language === 'ur' ? 'ای میل ایپ سے براہ راست بھیجیں' : language === 'hi' ? 'ईमेल ऐप से सीधे भेजें' : 'Open in Email App'}</span>
              </a>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
                >
                  {language === 'ur' ? 'منسوخ' : language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-700/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {submitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>
                    {submitting 
                      ? (language === 'ur' ? 'ارسال ہو رہا ہے...' : language === 'hi' ? 'भेजा जा रहा है...' : 'Sending...') 
                      : (language === 'ur' ? 'پیغام ارسال کریں' : language === 'hi' ? 'संदेश भेजें' : 'Send Feedback')}
                  </span>
                </button>
              </div>

            </div>

          </form>
        )}

      </div>
    </div>
  );
};
