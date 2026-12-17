import React, { useMemo, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { DeletedTransaction, FolderType } from '../types';
import {
  ArchiveRestore,
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  Loader2,
  Lock,
  RotateCcw,
  Search,
  Trash2,
  X
} from 'lucide-react';

interface FolderTrashModalProps {
  isOpen: boolean;
  onClose: () => void;
  folder: FolderType;
}

export const FolderTrashModal: React.FC<FolderTrashModalProps> = ({
  isOpen,
  onClose,
  folder,
}) => {
  const {
    deletedTransactions,
    restoreTransaction,
    restoreFolderTrash,
    permanentlyDeleteTransaction,
    emptyFolderTrash,
    canEditFolder,
    getFolderTitle,
    formatMoney,
    formatLocalizedText,
    language,
  } = useMosque();

  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState<'restore' | 'empty' | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const isAuthorized = canEditFolder(folder);
  const isMadrasa = folder === 'madrasa_nizamia';
  const folderTitle = getFolderTitle(folder);

  const folderTrashItems = useMemo(() => {
    return deletedTransactions.filter((item) => {
      const resolved =
        item.originalFolder ||
        item.folder ||
        (item.category?.startsWith('cat_madrasa_')
          ? 'madrasa_nizamia'
          : item.muawinId || item.category === 'cat_muawin_pledge'
            ? 'muawineen'
            : 'jama_masjid');
      return resolved === folder;
    });
  }, [deletedTransactions, folder]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return folderTrashItems;
    return folderTrashItems.filter((item) => {
      const name = (item.donorOrPayeeName || '').toLowerCase();
      const phone = (item.phone || '').toLowerCase();
      const itemName = (item.itemName || '').toLowerCase();
      const receipt = (item.receiptOrVoucherNo || '').toLowerCase();
      const notes = (item.notes || '').toLowerCase();
      const amt = String(item.amount || '');
      return (
        name.includes(q) ||
        phone.includes(q) ||
        itemName.includes(q) ||
        receipt.includes(q) ||
        notes.includes(q) ||
        amt.includes(q)
      );
    });
  }, [folderTrashItems, searchQuery]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    folderTrashItems.forEach((item) => {
      const amt = Number(item.amount || 0);
      if (item.type === 'income') income += amt;
      else expense += amt;
    });
    return { income, expense, count: folderTrashItems.length };
  }, [folderTrashItems]);

  if (!isOpen) return null;

  const formatDeletedTimestamp = (iso: string): string => {
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      return d.toLocaleString(language === 'ur' ? 'ur-PK' : language === 'hi' ? 'hi-IN' : 'en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const showSuccess = (msg: string) => {
    setErrorBanner(null);
    setFeedbackBanner(msg);
    window.setTimeout(() => setFeedbackBanner(null), 5000);
  };

  const handleRestoreOne = async (item: DeletedTransaction) => {
    if (!isAuthorized || busyId || bulkBusy) return;
    setBusyId(item.id);
    setErrorBanner(null);
    try {
      const ok = await restoreTransaction(item.id);
      if (ok) {
        showSuccess(
          language === 'ur'
            ? `"${item.donorOrPayeeName}" کا ریکارڈ کامیابی سے واپس بحال ہو گیا!`
            : language === 'hi'
              ? `"${item.donorOrPayeeName}" की एंट्री सफलतापूर्वक रिस्टोर हो गई!`
              : `Restored "${item.donorOrPayeeName}" back to ledger.`
        );
      }
    } catch (err) {
      console.error(err);
      setErrorBanner(
        language === 'ur'
          ? 'ریکارڈ بحال کرتے وقت خرابی پیش آگئی'
          : language === 'hi'
            ? 'एंट्री रिस्टोर करने में त्रुटि हुई'
            : 'Failed to restore entry.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handlePermanentDeleteOne = async (item: DeletedTransaction) => {
    if (!isAuthorized || busyId || bulkBusy) return;
    const confirmMsg =
      language === 'ur'
        ? `کیا آپ "${item.donorOrPayeeName}" کو ہمیشہ کے لیے حذف کرنا چاہتے ہیں؟ اس کے بعد اسے بحال نہیں کیا جا سکے گا!`
        : language === 'hi'
          ? `क्या आप "${item.donorOrPayeeName}" को हमेशा के लिए डिलीट करना चाहते हैं? इसके बाद यह रिस्टोर नहीं हो सकेगा!`
          : `Permanently delete "${item.donorOrPayeeName}"? This cannot be undone!`;

    if (!window.confirm(confirmMsg)) return;

    setBusyId(item.id);
    setErrorBanner(null);
    try {
      const ok = await permanentlyDeleteTransaction(item.id);
      if (ok) {
        showSuccess(
          language === 'ur'
            ? 'ریکارڈ مستقل طور پر حذف کر دیا گیا۔'
            : language === 'hi'
              ? 'एंट्री हमेशा के लिए हटा दी गई।'
              : 'Entry permanently deleted.'
        );
      }
    } catch (err) {
      console.error(err);
      setErrorBanner(
        language === 'ur'
          ? 'مستقل حذف کرنے میں خرابی پیش آگئی'
          : language === 'hi'
            ? 'स्थायी रूप से हटाने में त्रुटि हुई'
            : 'Failed to permanently delete entry.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleRestoreAll = async () => {
    if (!isAuthorized || bulkBusy || busyId || totals.count === 0) return;
    const confirmMsg =
      language === 'ur'
        ? `کیا آپ "${folderTitle}" کی تمام ${totals.count} حذف شدہ انٹریاں واپس کھاتے میں بحال کرنا چاہتے ہیں؟`
        : language === 'hi'
          ? `क्या आप "${folderTitle}" की सभी ${totals.count} डिलीट की गई एंट्री वापस खाते में रिस्टोर करना चाहते हैं?`
          : `Restore all ${totals.count} deleted entries back to ${folderTitle}?`;

    if (!window.confirm(confirmMsg)) return;

    setBulkBusy('restore');
    setErrorBanner(null);
    try {
      const res = await restoreFolderTrash(folder);
      if (res.success) {
        showSuccess(
          language === 'ur'
            ? `تمام ${res.restoredCount} انٹریاں کامیابی سے بحال ہو گئیں!`
            : language === 'hi'
              ? `सभी ${res.restoredCount} एंट्री सफलतापूर्वक रिस्टोर हो गईं!`
              : `Successfully restored ${res.restoredCount} entries.`
        );
      }
    } catch (err) {
      console.error(err);
      setErrorBanner(
        language === 'ur'
          ? 'تمام انٹریاں بحال کرتے وقت خرابی پیش آگئی'
          : language === 'hi'
            ? 'सभी एंट्री रिस्टोर करने में त्रुटि हुई'
            : 'Failed to restore all entries.'
      );
    } finally {
      setBulkBusy(null);
    }
  };

  const handleEmptyTrash = async () => {
    if (!isAuthorized || bulkBusy || busyId || totals.count === 0) return;
    const confirmMsg =
      language === 'ur'
        ? `انتباہ! کیا آپ "${folderTitle}" کا پورا ٹریش (${totals.count} انٹریاں) ہمیشہ کے لیے خالی کرنا چاہتے ہیں؟ یہ عمل واپس نہیں ہو سکتا!`
        : language === 'hi'
          ? `चेतावनी! क्या आप "${folderTitle}" का पूरा ट्रैश (${totals.count} एंट्री) हमेशा के लिए खाली करना चाहते हैं? यह वापस नहीं हो सकेगा!`
          : `Warning! Permanently delete all ${totals.count} trashed entries from ${folderTitle}? This cannot be undone!`;

    if (!window.confirm(confirmMsg)) return;

    setBulkBusy('empty');
    setErrorBanner(null);
    try {
      const res = await emptyFolderTrash(folder);
      if (res.success) {
        showSuccess(
          language === 'ur'
            ? `ٹریش سے ${res.deletedCount} انٹریاں مستقل حذف کر دی گئیں۔`
            : language === 'hi'
              ? `ट्रैश से ${res.deletedCount} एंट्री हमेशा के लिए हटा दी गईं।`
              : `Permanently cleared ${res.deletedCount} entries from Trash.`
        );
      }
    } catch (err) {
      console.error(err);
      setErrorBanner(
        language === 'ur'
          ? 'ٹریش خالی کرنے میں خرابی پیش آگئی'
          : language === 'hi'
            ? 'ट्रैश खाली करने में त्रुटि हुई'
            : 'Failed to empty Trash.'
      );
    } finally {
      setBulkBusy(null);
    }
  };

  const accentIconBg =
    folder === 'madrasa_nizamia'
      ? 'bg-amber-700'
      : folder === 'muawineen'
        ? 'bg-indigo-600'
        : 'bg-emerald-700';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 ${accentIconBg}`}>
              {folder === 'madrasa_nizamia' ? (
                <GraduationCap className="w-5 h-5" />
              ) : folder === 'muawineen' ? (
                <HeartHandshake className="w-5 h-5" />
              ) : (
                <Building2 className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-black text-slate-900 truncate">
                {language === 'ur'
                  ? `حذف شدہ ریکارڈز / بحالی (${folderTitle})`
                  : language === 'hi'
                    ? `डिलीट एंट्री / रिस्टोर (${folderTitle})`
                    : `Deleted Entries / Restore (${folderTitle})`}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {language === 'ur'
                  ? 'غلطی سے حذف ہونے والے یا ری سیٹ شدہ اندراجات یہاں سے واپس بحال کریں'
                  : language === 'hi'
                    ? 'गलती से डिलीट या रीसेट हुई प्रविष्टियां यहां से वापस रिस्टोर करें'
                    : 'Safely recover entries removed by single delete or bulk reset'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer shrink-0"
            title={language === 'ur' ? 'بند کریں' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Access Gate */}
        {!isAuthorized ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-black text-slate-900">
              {language === 'ur'
                ? 'صرف خزانچی یا صدر کو اجازت ہے'
                : language === 'hi'
                  ? 'केवल ख़ज़ांची या सदर को अनुमति है'
                  : 'Authorized Access Only'}
            </h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {language === 'ur'
                ? 'حذف شدہ انٹریاں دیکھنے، بحال کرنے یا مستقل حذف کرنے کے لیے متعلقہ فولڈر کے خزانچی یا صدر کا لاگ ان ضروری ہے۔'
                : language === 'hi'
                  ? 'डिलीट की गई एंट्री देखने, रिस्टोर करने या स्थायी रूप से हटाने के लिए इस फ़ोल्डर के ख़ज़ांची या सदर का लॉगिन ज़रूरी है।'
                  : 'Please sign in as this folder’s Khazanchi or Sadar to view, restore, or permanently delete trashed records.'}
            </p>
          </div>
        ) : (
          <>
            {/* Summary & Bulk Controls Bar */}
            <div className="px-5 sm:px-6 py-3.5 border-b border-slate-100 bg-white space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span className="font-black text-slate-900 font-mono tabular-nums">
                    {totals.count}{' '}
                    {language === 'ur' ? 'انٹریاں' : language === 'hi' ? 'प्रविष्टियां' : 'items'}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>
                    {language === 'ur' ? 'آمد:' : language === 'hi' ? 'आमद:' : 'Income:'}{' '}
                    <span className="font-mono tabular-nums font-bold text-emerald-700">
                      {formatMoney(totals.income)}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>
                    {language === 'ur' ? 'خرچ:' : language === 'hi' ? 'ख़र्च:' : 'Expense:'}{' '}
                    <span className="font-mono tabular-nums font-bold text-rose-700">
                      {formatMoney(totals.expense)}
                    </span>
                  </span>
                </div>

                {totals.count > 0 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRestoreAll}
                      disabled={!!bulkBusy || !!busyId}
                      className="px-3.5 py-2 min-h-[40px] bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {bulkBusy === 'restore' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ArchiveRestore className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {language === 'ur'
                          ? 'سب بحال کریں'
                          : language === 'hi'
                            ? 'सभी रिस्टोर करें'
                            : 'Restore All'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleEmptyTrash}
                      disabled={!!bulkBusy || !!busyId}
                      className="px-3.5 py-2 min-h-[40px] bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {bulkBusy === 'empty' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {language === 'ur'
                          ? 'ٹریش خالی کریں'
                          : language === 'hi'
                            ? 'ट्रैश खाली करें'
                            : 'Empty Trash'}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {totals.count > 0 && (
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      language === 'ur'
                        ? 'نام، فون نمبر، سامان یا رقم سے تلاش کریں...'
                        : language === 'hi'
                          ? 'नाम, फ़ोन नंबर, सामान या रक़म से खोजें...'
                          : 'Search by name, phone, item or amount...'
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl ps-10 pe-9 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {feedbackBanner && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{feedbackBanner}</span>
                </div>
              )}

              {errorBanner && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-800">
                  {errorBanner}
                </div>
              )}
            </div>

            {/* List Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3 bg-slate-50/50">
              {totals.count === 0 ? (
                <div className="py-12 text-center bg-white border border-dashed border-slate-200 rounded-2xl p-6 space-y-2">
                  <RotateCcw className="w-9 h-9 text-slate-300 mx-auto" />
                  <h4 className="text-sm font-bold text-slate-700">
                    {language === 'ur'
                      ? 'اس فولڈر کا ٹریش خالی ہے'
                      : language === 'hi'
                        ? 'इस फ़ोल्डर का ट्रैश खाली है'
                        : 'Trash is empty for this folder'}
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {language === 'ur'
                      ? 'جب بھی اس فولڈر سے کوئی اندراج یا تمام انٹریاں حذف کی جائیں گی، وہ محفوظ بحالی کے لیے یہاں نظر آئیں گی۔'
                      : language === 'hi'
                        ? 'जब भी इस फ़ोल्डर से कोई एंट्री या पूरा डेटा डिलीट होगा, तो वापस रिस्टोर करने के लिए यहां दिखाई देगा।'
                        : 'Any single or bulk-reset entry deleted from this folder will appear here for safe recovery.'}
                  </p>
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="py-10 text-center bg-white border border-slate-200 rounded-2xl p-6">
                  <p className="text-xs font-bold text-slate-600">
                    {language === 'ur'
                      ? 'تلاش کے مطابق کوئی حذف شدہ ریکارڈ نہیں ملا'
                      : language === 'hi'
                        ? 'सर्च के अनुसार कोई डिलीट एंट्री नहीं मिली'
                        : 'No trashed entries match your search'}
                  </p>
                </div>
              ) : (
                filteredItems.map((item) => {
                  const isInc = item.type === 'income';
                  const amt = Number(item.amount || 0);
                  const isRowBusy = busyId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 transition-colors"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-nastaleeq font-black text-sm sm:text-base text-slate-950 truncate">
                            {formatLocalizedText(item.donorOrPayeeName)}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                              isInc ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {isInc ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                            {isInc
                              ? language === 'ur' ? 'آمد' : language === 'hi' ? 'आमद' : 'Income'
                              : language === 'ur' ? 'خرچ' : language === 'hi' ? 'ख़र्च' : 'Expense'}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                          <span className="font-mono tabular-nums font-bold text-slate-700">{item.date}</span>
                          {item.phone && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{item.phone}</span>
                            </>
                          )}
                          {(isMadrasa || item.itemName) && item.itemName && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-nastaleeq font-semibold text-slate-700">
                                {formatLocalizedText(item.itemName)}
                              </span>
                            </>
                          )}
                          {amt > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`font-mono tabular-nums font-black ${
                                  isInc ? 'text-emerald-700' : 'text-rose-600'
                                }`}
                              >
                                {isInc ? '+' : '-'}₹{amt.toLocaleString('en-IN')}
                              </span>
                            </>
                          )}
                          {!isMadrasa && item.receiptOrVoucherNo && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">#{item.receiptOrVoucherNo}</span>
                            </>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 text-[10.5px] text-slate-400">
                          <span>
                            {language === 'ur'
                              ? `حذف: ${formatDeletedTimestamp(item.deletedAt)}`
                              : language === 'hi'
                                ? `डिलीट: ${formatDeletedTimestamp(item.deletedAt)}`
                                : `Deleted: ${formatDeletedTimestamp(item.deletedAt)}`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {item.deleteReason === 'bulk_reset'
                              ? language === 'ur' ? 'بلک ری سیٹ' : language === 'hi' ? 'बल्क रीसेट' : 'Bulk Reset'
                              : language === 'ur' ? 'انفرادی حذف' : language === 'hi' ? 'सिंगल डिलीट' : 'Single Delete'}
                          </span>
                          {item.deletedBy && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{item.deletedBy}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 pt-1 sm:pt-0">
                        <button
                          type="button"
                          onClick={() => handleRestoreOne(item)}
                          disabled={isRowBusy || !!bulkBusy}
                          className="px-3.5 py-2 min-h-[40px] bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {isRowBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <RotateCcw className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {language === 'ur'
                              ? 'واپس بحال کریں'
                              : language === 'hi'
                                ? 'रिस्टोर करें'
                                : 'Restore'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePermanentDeleteOne(item)}
                          disabled={isRowBusy || !!bulkBusy}
                          className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 border border-rose-200 rounded-xl transition-colors cursor-pointer shrink-0"
                          title={
                            language === 'ur'
                              ? 'ہمیشہ کے لیے حذف کریں'
                              : language === 'hi'
                                ? 'हमेशा के लिए हटाएं'
                                : 'Delete Forever'
                          }
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-6 py-3 border-t border-slate-200 bg-white flex items-center justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 min-h-[40px] text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                {language === 'ur' ? 'بند کریں' : language === 'hi' ? 'बंद करें' : 'Close'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
