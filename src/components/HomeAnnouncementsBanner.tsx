import React, { useMemo, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { AnnouncementPriority, MosqueAnnouncement } from '../types';
import { sanitizeInstitutionalLabel } from '../lib/privacySanitizer';
import {
  Megaphone,
  Pin,
  ChevronLeft,
  ChevronRight,
  Plus,
  Edit3,
  Trash2,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from 'lucide-react';

interface HomeAnnouncementsBannerProps {
  /** When true, renders the officer management button even if there are currently 0 announcements */
  showManageWhenEmpty?: boolean;
}

export const HomeAnnouncementsBanner: React.FC<HomeAnnouncementsBannerProps> = ({
  showManageWhenEmpty = false,
}) => {
  const {
    language,
    announcements,
    canManageAnnouncements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useMosque();

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [showAllModal, setShowAllModal] = useState<boolean>(false);
  const [showManageModal, setShowManageModal] = useState<boolean>(false);

  // Composer / Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleUr, setTitleUr] = useState<string>('');
  const [titleEn, setTitleEn] = useState<string>('');
  const [titleHi, setTitleHi] = useState<string>('');
  const [bodyUr, setBodyUr] = useState<string>('');
  const [bodyEn, setBodyEn] = useState<string>('');
  const [bodyHi, setBodyHi] = useState<string>('');
  const [priority, setPriority] = useState<AnnouncementPriority>('important');
  const [pinned, setPinned] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [formMsg, setFormMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const visibleAnnouncements = useMemo(() => {
    const nowMs = Date.now();
    return announcements.filter((a) => {
      if (!a.expiresAt) return true;
      const exp = new Date(a.expiresAt).getTime();
      return Number.isNaN(exp) || exp > nowMs;
    });
  }, [announcements]);

  const safeIndex =
    visibleAnnouncements.length > 0 ? activeIndex % visibleAnnouncements.length : 0;
  const current = visibleAnnouncements[safeIndex] || null;

  const getTitle = (a: MosqueAnnouncement) =>
    isUrdu ? a.titleUrdu || a.titleEnglish : isHindi ? a.titleHindi || a.titleEnglish : a.titleEnglish || a.titleUrdu;

  const getBody = (a: MosqueAnnouncement) =>
    isUrdu ? a.messageUrdu || a.messageEnglish : isHindi ? a.messageHindi || a.messageEnglish : a.messageEnglish || a.messageUrdu;

  const getPriorityLabel = (p: AnnouncementPriority) => {
    if (p === 'urgent') return isUrdu ? 'فوری اعلان' : isHindi ? 'अति आवश्यक' : 'Urgent Notice';
    if (p === 'important') return isUrdu ? 'اہم اعلان' : isHindi ? 'महत्वपूर्ण सूचना' : 'Important';
    return isUrdu ? 'عمومی اعلان' : isHindi ? 'सामान्य सूचना' : 'Announcement';
  };

  const resetForm = () => {
    setEditingId(null);
    setTitleUr('');
    setTitleEn('');
    setTitleHi('');
    setBodyUr('');
    setBodyEn('');
    setBodyHi('');
    setPriority('important');
    setPinned(true);
    setFormMsg(null);
  };

  const startEdit = (item: MosqueAnnouncement) => {
    setEditingId(item.id);
    setTitleUr(item.titleUrdu);
    setTitleEn(item.titleEnglish);
    setTitleHi(item.titleHindi || '');
    setBodyUr(item.messageUrdu);
    setBodyEn(item.messageEnglish);
    setBodyHi(item.messageHindi || '');
    setPriority(item.priority);
    setPinned(item.pinned);
    setFormMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg(null);
    const anyTitle = titleUr.trim() || titleEn.trim() || titleHi.trim();
    const anyBody = bodyUr.trim() || bodyEn.trim() || bodyHi.trim();
    if (!anyTitle || !anyBody) {
      setFormMsg({
        type: 'err',
        text: isUrdu
          ? 'براہِ کرم کم از کم ایک زبان میں عنوان اور پیغام درج کریں۔'
          : isHindi
            ? 'कृपया कम से कम एक भाषा में शीर्षक और संदेश लिखें।'
            : 'Please enter a title and message in at least one language.',
      });
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const res = await updateAnnouncement(editingId, {
          titleUrdu: titleUr.trim() || anyTitle,
          titleEnglish: titleEn.trim() || anyTitle,
          titleHindi: titleHi.trim() || anyTitle,
          messageUrdu: bodyUr.trim() || anyBody,
          messageEnglish: bodyEn.trim() || anyBody,
          messageHindi: bodyHi.trim() || anyBody,
          priority,
          pinned,
        });
        if (res.success) {
          resetForm();
          setFormMsg({
            type: 'ok',
            text: isUrdu ? 'اعلان اپڈیٹ ہو گیا۔' : isHindi ? 'सूचना अपडेट हो गई।' : 'Announcement updated.',
          });
        } else {
          setFormMsg({ type: 'err', text: res.error || 'Update failed.' });
        }
      } else {
        const res = await addAnnouncement({
          titleUrdu: titleUr.trim() || anyTitle,
          titleEnglish: titleEn.trim() || anyTitle,
          titleHindi: titleHi.trim() || anyTitle,
          messageUrdu: bodyUr.trim() || anyBody,
          messageEnglish: bodyEn.trim() || anyBody,
          messageHindi: bodyHi.trim() || anyBody,
          priority,
          pinned,
          active: true,
        });
        if (res.success) {
          resetForm();
          setFormMsg({
            type: 'ok',
            text: isUrdu ? 'نیا اعلان ہوم اسکرین پر شائع ہو گیا۔' : isHindi ? 'नई सूचना होम स्क्रीन पर प्रकाशित हो गई।' : 'Announcement published to Home Screen.',
          });
        } else {
          setFormMsg({ type: 'err', text: res.error || 'Publish failed.' });
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (item: MosqueAnnouncement) => {
    await updateAnnouncement(item.id, { pinned: !item.pinned });
  };

  const handleDelete = async (id: string) => {
    await deleteAnnouncement(id);
    setConfirmDeleteId(null);
    if (editingId === id) resetForm();
  };

  // Hide completely for guests if there are no announcements
  if (!current && !canManageAnnouncements) {
    return null;
  }

  if (!current && canManageAnnouncements && !showManageWhenEmpty) {
    return (
      <>
        <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Megaphone className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
                {isUrdu
                  ? 'ہوم اسکرین اعلانات کا بینر'
                  : isHindi
                    ? 'होम स्क्रीन घोषणा बैनर'
                    : 'Home Screen Announcements Banner'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {isUrdu
                  ? 'ابھی کوئی اعلان شائع نہیں — جمعہ، عید یا کمیٹی کا اہم پیغام لگائیں'
                  : isHindi
                    ? 'अभी कोई सूचना नहीं है — जुमा, ईद या कमेटी संदेश प्रकाशित करें'
                    : 'No active notices yet — post a Jumuah, Eid or committee announcement'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowManageModal(true);
            }}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{isUrdu ? 'نیا اعلان لگائیں' : isHindi ? 'नई सूचना जोड़ें' : 'Post Announcement'}</span>
          </button>
        </div>
        {renderManageModal()}
      </>
    );
  }

  const bannerTone =
    current?.priority === 'urgent'
      ? 'bg-rose-950 text-white border-rose-800'
      : current?.priority === 'important'
        ? 'bg-amber-950 text-amber-50 border-amber-800'
        : 'bg-slate-900 text-white border-slate-800';

  const iconTone =
    current?.priority === 'urgent'
      ? 'bg-rose-500 text-white'
      : current?.priority === 'important'
        ? 'bg-amber-400 text-slate-950'
        : 'bg-emerald-500 text-slate-950';

  function renderManageModal() {
    if (!showManageModal || !canManageAnnouncements) return null;
    return (
      <div
        className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label="Manage Home Screen Announcements"
      >
        <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                <Megaphone className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-black truncate">
                  {isUrdu
                    ? 'اہم اعلانات کا انتظام (ہوم اسکرین)'
                    : isHindi
                      ? 'होम स्क्रीन सूचना प्रबंधन'
                      : 'Manage Home Screen Announcements'}
                </h3>
                <p className="text-[11px] text-slate-300 truncate">
                  {isUrdu
                    ? 'صدر، ایڈمن اور تمام خزانچی حضرات اہم اعلانات شائع، پن یا حذف کر سکتے ہیں'
                    : isHindi
                      ? 'सदर, एडमिन और सभी ख़ज़ांची महत्वपूर्ण सूचनाएं प्रकाशित, पिन या हटा सकते हैं'
                      : 'Sadar, Admin, and all Khazanchis can publish, pin, edit, or delete public notices'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowManageModal(false)}
              aria-label="Close"
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 overflow-y-auto space-y-6">
            {/* Composer Form */}
            <form onSubmit={handleSave} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-black text-slate-900">
                  {editingId
                    ? isUrdu ? 'اعلان میں ترمیم کریں' : isHindi ? 'सूचना संपादित करें' : 'Edit Announcement'
                    : isUrdu ? 'نیا اعلان لکھیں' : isHindi ? 'नई सूचना लिखें' : 'Create New Announcement'}
                </h4>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {isUrdu ? 'منسوخ' : isHindi ? 'रद्द करें' : 'Cancel Edit'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'عنوان (اردو)' : 'Title (Urdu)'}
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={titleUr}
                    onChange={(e) => setTitleUr(e.target.value)}
                    placeholder="مثلاً: نمازِ جمعہ کا وقت تبدیل"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-nastaleeq focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'عنوان (انگریزی)' : 'Title (English)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    placeholder="e.g. Updated Jumuah Khutbah Timing"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {isUrdu ? 'عنوان (ہندی — اختیاری)' : isHindi ? 'शीर्षक (हिन्दी)' : 'Title (Hindi — optional)'}
                </label>
                <input
                  type="text"
                  value={titleHi}
                  onChange={(e) => setTitleHi(e.target.value)}
                  placeholder="जैसे: जुमा नमाज़ का नया समय"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'تفصیلی پیغام (اردو)' : 'Message (Urdu)'}
                  </label>
                  <textarea
                    rows={3}
                    dir="rtl"
                    value={bodyUr}
                    onChange={(e) => setBodyUr(e.target.value)}
                    placeholder="اعلان کی مکمل تفصیل یہاں لکھیں..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-nastaleeq focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'تفصیلی پیغام (انگریزی)' : 'Message (English)'}
                  </label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={bodyEn}
                    onChange={(e) => setBodyEn(e.target.value)}
                    placeholder="Write full announcement details here..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {isUrdu ? 'تفصیلی پیغام (ہندی — اختیاری)' : isHindi ? 'संदेश (हिन्दी)' : 'Message (Hindi — optional)'}
                </label>
                <textarea
                  rows={2}
                  value={bodyHi}
                  onChange={(e) => setBodyHi(e.target.value)}
                  placeholder="हिन्दी विवरण (वैकल्पिक)..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-1.5">
                  {(['urgent', 'important', 'general'] as AnnouncementPriority[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`min-h-[40px] px-3 rounded-xl text-xs font-black border cursor-pointer transition-colors ${
                        priority === p
                          ? p === 'urgent'
                            ? 'bg-rose-700 text-white border-rose-700'
                            : p === 'important'
                              ? 'bg-amber-600 text-white border-amber-600'
                              : 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {getPriorityLabel(p)}
                    </button>
                  ))}
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer min-h-[40px]">
                  <input
                    type="checkbox"
                    checked={pinned}
                    onChange={(e) => setPinned(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700"
                  />
                  <span>{isUrdu ? 'سب سے اوپر پن کریں' : isHindi ? 'शीर्ष पर पिन करें' : 'Pin to top'}</span>
                </label>
              </div>

              {formMsg && (
                <div
                  className={`rounded-xl px-3 py-2 text-xs font-bold flex items-center gap-2 border ${
                    formMsg.type === 'ok'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}
                >
                  {formMsg.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
                  )}
                  <span>{formMsg.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[46px] rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Megaphone className="w-4 h-4" />}
                <span>
                  {editingId
                    ? isUrdu ? 'تبدیلیاں محفوظ کریں' : isHindi ? 'बदलाव सहेजें' : 'Save Announcement Changes'
                    : isUrdu ? 'ہوم اسکرین پر شائع کریں' : isHindi ? 'होम स्क्रीन पर प्रकाशित करें' : 'Publish to Home Screen'}
                </span>
              </button>
            </form>

            {/* Existing Announcements List */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-black text-slate-500 uppercase tracking-wide tabular-nums">
                {isUrdu
                  ? `موجودہ اعلانات (${announcements.length})`
                  : isHindi
                    ? `मौजूदा सूचनाएं (${announcements.length})`
                    : `Published Announcements (${announcements.length})`}
              </h4>
              {announcements.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  {isUrdu ? 'ابھی کوئی اعلان موجود نہیں ہے۔' : isHindi ? 'अभी कोई सूचना नहीं है।' : 'No announcements published yet.'}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {announcements.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-500">
                            {getPriorityLabel(item.priority)}
                            {item.pinned ? (isUrdu ? ' · پن شدہ' : ' · Pinned') : ''} · {sanitizeInstitutionalLabel(item.authorName, isUrdu ? 'انتظامیہ' : isHindi ? 'प्रबंधन' : 'Administration')}
                          </p>
                          <p className="text-sm font-black text-slate-900 mt-0.5">{getTitle(item)}</p>
                          <p className="text-xs text-slate-600 mt-1 whitespace-pre-line">{getBody(item)}</p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleTogglePin(item)}
                            title="Pin / Unpin"
                            className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                              item.pinned
                                ? 'bg-amber-100 text-amber-800 border-amber-300'
                                : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <Pin className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            title="Edit"
                            className="w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDeleteId((prev) => (prev === item.id ? null : item.id))
                            }
                            title="Delete"
                            className="w-9 h-9 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {confirmDeleteId === item.id && (
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2">
                          <span className="text-xs font-bold text-rose-900">
                            {isUrdu ? 'کیا آپ اس اعلان کو مستقل حذف کرنا چاہتے ہیں؟' : isHindi ? 'क्या आप इस सूचना को हटाना चाहते हैं?' : 'Delete this announcement permanently?'}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
                            >
                              {isUrdu ? 'نہیں' : 'No'}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDelete(item.id)}
                              className="px-2.5 py-1 rounded-lg bg-rose-700 text-white text-xs font-black cursor-pointer"
                            >
                              {isUrdu ? 'حذف کریں' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {current && (
        <section
          aria-label="Important Mosque Announcements"
          className={`rounded-3xl border p-4 sm:p-5 shadow-sm transition-colors ${bannerTone}`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${iconTone}`}>
                <Megaphone className="w-5 h-5" />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-[11px] font-bold opacity-85 tabular-nums">
                  {getPriorityLabel(current.priority)}
                  {current.pinned ? (isUrdu ? ' · پن شدہ' : isHindi ? ' · पिन किया गया' : ' · Pinned') : ''}
                  {visibleAnnouncements.length > 1
                    ? ` · ${safeIndex + 1} / ${visibleAnnouncements.length}`
                    : ''}
                </p>

                <h3 className="text-base sm:text-lg font-black leading-snug">
                  {getTitle(current)}
                </h3>

                <p className="text-xs sm:text-sm opacity-90 leading-relaxed whitespace-pre-line">
                  {getBody(current)}
                </p>

                <p className="text-[11px] opacity-70 pt-0.5">
                  {sanitizeInstitutionalLabel(current.authorName, isUrdu ? 'انتظامیہ' : isHindi ? 'प्रबंधन' : 'Administration')} · {new Date(current.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {visibleAnnouncements.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        (prev - 1 + visibleAnnouncements.length) % visibleAnnouncements.length
                      )
                    }
                    aria-label="Previous announcement"
                    className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev + 1) % visibleAnnouncements.length)
                    }
                    aria-label="Next announcement"
                    className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAllModal(true)}
                    className="min-h-[36px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black cursor-pointer transition-colors"
                  >
                    {isUrdu ? 'تمام اعلانات' : isHindi ? 'सभी सूचनाएं' : 'View All'}
                  </button>
                </>
              )}

              {canManageAnnouncements && (
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowManageModal(true);
                  }}
                  className="min-h-[36px] px-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-black inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'انتظام' : isHindi ? 'प्रबंधन' : 'Manage'}</span>
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Read-All Announcements Modal */}
      {showAllModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-2">
              <h3 className="text-base font-black">
                {isUrdu
                  ? `تمام اہم اعلانات (${visibleAnnouncements.length})`
                  : isHindi
                    ? `सभी महत्वपूर्ण सूचनाएं (${visibleAnnouncements.length})`
                    : `All Announcements (${visibleAnnouncements.length})`}
              </h3>
              <button
                type="button"
                onClick={() => setShowAllModal(false)}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3">
              {visibleAnnouncements.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5"
                >
                  <p className="text-[11px] font-bold text-slate-500">
                    {getPriorityLabel(item.priority)}
                    {item.pinned ? (isUrdu ? ' · پن شدہ' : ' · Pinned') : ''} · {sanitizeInstitutionalLabel(item.authorName, isUrdu ? 'انتظامیہ' : isHindi ? 'प्रबंधन' : 'Administration')} ·{' '}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                  <h4 className="text-sm sm:text-base font-black text-slate-900">{getTitle(item)}</h4>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {getBody(item)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {renderManageModal()}
    </>
  );
};
