import React from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  WifiOff,
  X,
} from 'lucide-react';
import {
  formatBytes,
  formatSpeed,
  type VideoDownloadState,
} from '../lib/videoDownloadManager';

interface VideoDownloadModalProps {
  state: VideoDownloadState;
  language: 'ur' | 'hi' | 'en';
  onMinimize: () => void;
  onRestore: () => void;
  onCancel: () => void;
  onRetry: () => void;
  onSaveAgain: () => void;
  onSaveRawFallback?: () => void;
  onClose: () => void;
}

function getCopy(language: 'ur' | 'hi' | 'en') {
  if (language === 'ur') {
    return {
      modalTitle: '9:16 ویڈیو ڈاؤن لوڈ',
      preparing: 'آڈیو اور مناظر تیار ہو رہے ہیں...',
      recording: '720p ایچ ڈی ویڈیو ریکارڈ ہو رہی ہے...',
      uploading: 'محفوظ حصوں میں اپ لوڈ ہو رہی ہے...',
      processingEncoding: '720p MP4 تیار ہو رہی ہے...',
      processingAssembling: 'ویڈیو پروسیس / محفوظ کی جا رہی ہے...',
      processingEncodingHint: 'سرور پر تیز رفتاری سے MP4 بن رہی ہے — بالکل نہیں رکی۔',
      processingAssemblingHint: 'تمام حصے موصول ہو چکے ہیں، اب MP4 جوڑ کر محفوظ کیا جا رہا ہے...',
      downloading: 'بیک گراؤنڈ ڈاؤن لوڈ جاری ہے',
      retrying: 'دوبارہ کنیکٹ ہو رہا ہے...',
      offline: 'انٹرنیٹ بند ہے — کنکشن کا انتظار ہے',
      complete: 'ڈاؤن لوڈ مکمل ہو گیا!',
      completeHint: 'آپ کی 720p HD MP4 ویڈیو کامیابی سے محفوظ ہو چکی ہے۔',
      failed: 'MP4 کنورژن مکمل نہ ہو سکا',
      minimize: 'چھوٹا کریں',
      restore: 'کھولیں',
      cancel: 'منسوخ کریں',
      retry: 'دوبارہ کوشش کریں',
      saveAgain: 'دوبارہ محفوظ کریں',
      saveRaw: 'ریکارڈ شدہ ویڈیو براہِ راست محفوظ کریں',
      close: 'بند کریں',
      attempt: 'کوشش',
      chunk: 'حصہ',
      speed: 'رفتار',
      bgActive: 'ایپ چھوٹی کرنے پر بھی ڈاؤن لوڈ جاری رہے گا',
      androidActive: 'اینڈرائیڈ ڈاؤن لوڈ مینیجر میں محفوظ ہو رہا ہے',
      notifOn: 'نوٹیفکیشن فعال',
      tapToOpen: 'کھولنے کے لیے دبائیں',
    };
  }
  if (language === 'hi') {
    return {
      modalTitle: '9:16 वीडियो डाउनलोड',
      preparing: 'ऑडियो और सीन तैयार हो रहे हैं...',
      recording: '720p HD वीडियो रिकॉर्ड हो रही है...',
      uploading: 'सुरक्षित चंक्स में अपलोड हो रही है...',
      processingEncoding: '720p MP4 तैयार हो रही है...',
      processingAssembling: 'वीडियो प्रोसेस / सेव हो रही है...',
      processingEncodingHint: 'आपकी वीडियो तेज़ी से WhatsApp-रेडी 720p MP4 बन रही है — बिल्कुल नहीं अटकी है।',
      processingAssemblingHint: '100% डेटा मिल चुका है, अब MP4 जोड़कर आपके फ़ोन में सेव किया जा रहा है...',
      downloading: 'बैकग्राउंड डाउनलोड जारी है',
      retrying: 'दोबारा कनेक्ट हो रहा है...',
      offline: 'इंटरनेट बंद है — कनेक्शन की प्रतीक्षा है',
      complete: 'डाउनलोड पूरा हुआ!',
      completeHint: 'आपकी 720p HD MP4 वीडियो सफलतापूर्वक सेव हो चुकी है।',
      failed: 'MP4 कन्वर्ज़न पूरा नहीं हो सका',
      minimize: 'छोटा करें',
      restore: 'खोलें',
      cancel: 'रद्द करें',
      retry: 'फिर से कोशिश करें',
      saveAgain: 'फिर से सेव करें',
      saveRaw: 'रिकॉर्ड वीडियो सीधे सेव करें',
      close: 'बंद करें',
      attempt: 'कोशिश',
      chunk: 'चंक',
      speed: 'स्पीड',
      bgActive: 'ऐप मिनिमाइज़ करने पर भी डाउनलोड जारी रहेगा',
      androidActive: 'Android DownloadManager में सेव हो रहा है',
      notifOn: 'नोटिफ़िकेशन चालू',
      tapToOpen: 'खोलने के लिए टैप करें',
    };
  }
  return {
    modalTitle: '9:16 Video Download',
    preparing: 'Preparing audio & scenes...',
    recording: 'Recording 720p HD video...',
    uploading: 'Uploading in 2 MB chunks...',
    processingEncoding: 'Encoding 720p HD MP4...',
    processingAssembling: 'Processing / Saving Video...',
    processingEncodingHint: 'Finalizing smoothly in the background — your video has not frozen.',
    processingAssemblingHint: 'All bytes received. Assembling MP4 chunks and triggering file save...',
    downloading: 'Downloading in background',
    retrying: 'Reconnecting to resume...',
    offline: 'You are offline — waiting to reconnect',
    complete: 'Download Complete!',
    completeHint: 'Your 720p HD MP4 video has been saved cleanly.',
    failed: 'MP4 Conversion Interrupted',
    minimize: 'Minimize',
    restore: 'Expand',
    cancel: 'Cancel',
    retry: 'Retry MP4 Conversion',
    saveAgain: 'Save / Open Again',
    saveRaw: 'Save Recorded Video Directly',
    close: 'Close',
    attempt: 'Attempt',
    chunk: 'Chunk',
    speed: 'Speed',
    bgActive: 'Continues downloading even if you switch tabs or lock screen',
    androidActive: 'Saving reliably via Android DownloadManager',
    notifOn: 'Live alerts enabled',
    tapToOpen: 'Tap to open',
  };
}

function getHeadline(state: VideoDownloadState, c: ReturnType<typeof getCopy>): string {
  switch (state.phase) {
    case 'preparing':
      return c.preparing;
    case 'recording':
      return c.recording;
    case 'uploading':
      return c.uploading;
    case 'processing':
      return state.processingSubstage === 'encoding' ? c.processingEncoding : c.processingAssembling;
    case 'downloading':
      return c.downloading;
    case 'retrying':
      return state.isOnline ? c.retrying : c.offline;
    case 'complete':
      return c.complete;
    case 'error':
      return c.failed;
    default:
      return c.modalTitle;
  }
}

export const VideoDownloadModal: React.FC<VideoDownloadModalProps> = ({
  state,
  language,
  onMinimize,
  onRestore,
  onCancel,
  onRetry,
  onSaveAgain,
  onSaveRawFallback,
  onClose,
}) => {
  if (state.phase === 'idle' || state.phase === 'cancelled') return null;

  const isUrdu = language === 'ur';
  const dir = isUrdu ? 'rtl' : 'ltr';
  const c = getCopy(language);
  const headline = getHeadline(state, c);

  const isAssembling = state.phase === 'processing' && state.processingSubstage !== 'encoding';
  const isEncoding = state.phase === 'processing' && state.processingSubstage === 'encoding';
  const isIndeterminate = isAssembling || state.phase === 'preparing';

  const isBusy =
    state.phase === 'preparing' ||
    state.phase === 'recording' ||
    state.phase === 'uploading' ||
    state.phase === 'processing' ||
    state.phase === 'downloading' ||
    state.phase === 'retrying';

  // Strictly cap downloading display at 99% so 100% only renders once bytes are complete
  const rawPct = Math.round(state.percent);
  const clampedPercent =
    state.phase === 'downloading' || state.phase === 'retrying'
      ? Math.max(0, Math.min(99, rawPct))
      : Math.max(0, Math.min(100, rawPct));

  const barRatio =
    isEncoding && typeof state.encodePercent === 'number'
      ? Math.max(0.06, Math.min(1, state.encodePercent / 100))
      : Math.max(0, Math.min(1, clampedPercent / 100));

  // ── COMPACT FLOATING MINIMIZE PILL ──
  if (state.minimized) {
    return (
      <div
        dir={dir}
        className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:end-5 sm:w-[340px] z-[90] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="rounded-2xl bg-[#0B2E1E]/95 backdrop-blur-md border border-[#D4AF37]/45 shadow-2xl shadow-black/50 px-3.5 py-2.5 flex items-center gap-3 text-[#F8F5EC]">
          <button
            type="button"
            onClick={onRestore}
            className="flex items-center gap-3 flex-1 min-w-0 text-start cursor-pointer min-h-[40px]"
          >
            <div className="relative w-9 h-9 rounded-xl bg-[#103F2A] border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
              {state.phase === 'complete' ? (
                <CheckCircle2 className="w-5 h-5 text-[#F4C430]" />
              ) : state.phase === 'error' ? (
                <AlertCircle className="w-5 h-5 text-rose-400" />
              ) : (
                <Loader2 className="w-5 h-5 text-[#F4C430] animate-spin motion-reduce:animate-none" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className={`truncate ${isUrdu ? 'font-nastaleeq text-base leading-none' : ''}`}>
                  {headline}
                </span>
                <span className="text-[#F4C430] tabular-nums shrink-0">
                  {isAssembling ? '•••' : `${clampedPercent}%`}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full rounded-full bg-black/40 overflow-hidden">
                {isIndeterminate ? (
                  <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F4C430] to-[#D4AF37] animate-pulse motion-reduce:animate-none" />
                ) : (
                  <div
                    className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F4C430] transition-transform duration-200 origin-left motion-reduce:transition-none"
                    style={{ transform: `scaleX(${barRatio})` }}
                  />
                )}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onRestore}
            aria-label={c.restore}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-[#103F2A] hover:bg-[#175539] border border-[#D4AF37]/30 text-[#F4C430] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {!isBusy && (
            <button
              type="button"
              onClick={onClose}
              aria-label={c.close}
              className="min-w-[40px] min-h-[40px] rounded-xl bg-black/30 hover:bg-black/50 text-[#D7E3DC] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── FULL DARK GREEN & GOLD 9:16 DOWNLOAD MODAL ──
  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-label={c.modalTitle}
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#0B2E1E] border border-[#D4AF37]/35 shadow-2xl shadow-black/60 text-[#F8F5EC] overflow-hidden pb-[env(safe-area-inset-bottom)]">
        {/* Top bar */}
        <div className="px-5 pt-4 pb-3 border-b border-[#D4AF37]/20 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3
              className={`font-bold text-[#F4C430] truncate ${
                isUrdu ? 'font-nastaleeq text-xl leading-none' : 'text-base'
              }`}
            >
              {c.modalTitle}
            </h3>
            <p className="text-xs text-[#C7D9CF] truncate mt-0.5">{state.title}</p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isBusy && (
              <button
                type="button"
                onClick={onMinimize}
                aria-label={c.minimize}
                title={c.minimize}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#103F2A] hover:bg-[#175539] border border-[#D4AF37]/25 text-[#F4C430] flex items-center justify-center cursor-pointer transition-colors"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={isBusy ? onMinimize : onClose}
              aria-label={isBusy ? c.minimize : c.close}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-black/25 hover:bg-black/45 border border-[#D4AF37]/20 text-[#E5EFE9] flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          {/* 9:16 Vertical Preview + Live State Summary */}
          <div className="flex items-center gap-4">
            <div className="relative w-[78px] aspect-[9/16] rounded-xl overflow-hidden bg-[#103F2A] border border-[#D4AF37]/35 shrink-0 shadow-lg shadow-black/40">
              {state.previewDataUrl ? (
                <img
                  src={state.previewDataUrl}
                  alt={state.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-b from-[#144E34] to-[#082116] flex items-center justify-center">
                  <Download className="w-6 h-6 text-[#D4AF37]/80" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-1 inset-x-1 text-center text-[10px] font-bold text-[#F4C430] tabular-nums">
                {state.aspect}
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center gap-2.5">
                {state.phase === 'complete' ? (
                  <CheckCircle2 className="w-6 h-6 text-[#F4C430] shrink-0" />
                ) : state.phase === 'error' ? (
                  <AlertCircle className="w-6 h-6 text-rose-400 shrink-0" />
                ) : !state.isOnline && state.phase === 'retrying' ? (
                  <WifiOff className="w-6 h-6 text-[#F4C430] shrink-0" />
                ) : (
                  <span className="relative inline-flex w-6 h-6 shrink-0">
                    <span className="w-6 h-6 rounded-full border-2 border-[#D4AF37]/30 border-t-[#F4C430] animate-spin motion-reduce:animate-none" />
                  </span>
                )}
                <p
                  className={`font-bold text-[#F8F5EC] leading-snug ${
                    isUrdu ? 'font-nastaleeq text-xl leading-[1.7]' : 'text-base'
                  }`}
                >
                  {headline}
                </p>
              </div>

              <p className="text-xs text-[#C7D9CF] leading-relaxed">
                {isEncoding
                  ? c.processingEncodingHint
                  : isAssembling
                    ? c.processingAssemblingHint
                    : state.phase === 'complete'
                      ? c.completeHint
                      : state.phase === 'error'
                        ? state.errorMessage || c.failed
                        : state.phase === 'retrying'
                          ? `${c.attempt} ${state.attempt}/${state.maxAttempts}${
                              state.retryInSec > 0 ? ` · ${state.retryInSec}s` : ''
                            }`
                          : state.transport === 'android'
                            ? c.androidActive
                            : c.bgActive}
              </p>

              {/* Clean unboxed metadata row */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#E3D196] tabular-nums">
                <span>{state.poetLabel}</span>
                <span aria-hidden="true">·</span>
                <span dir="ltr" className="truncate max-w-[180px] text-[#C7D9CF]">
                  MP4
                </span>
                {state.notificationPermission === 'granted' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#C7D9CF]">
                      <Bell className="w-3 h-3 text-[#D4AF37]" />
                      <span>{c.notifOn}</span>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Progress bar + deterministic chunk & byte telemetry */}
          <div className="rounded-2xl bg-[#103F2A] border border-[#D4AF37]/20 p-4 space-y-2.5">
            <div className="flex items-baseline justify-between gap-3 tabular-nums">
              <span className="text-2xl font-bold text-[#F4C430] inline-flex items-center gap-2">
                {isAssembling ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin motion-reduce:animate-none" />
                    <span className="text-sm font-bold tracking-wide">{c.processingAssembling}</span>
                  </>
                ) : (
                  `${clampedPercent}%`
                )}
              </span>
              <span dir="ltr" className="text-xs font-semibold text-[#E5EFE9]">
                {state.phase === 'uploading'
                  ? `${formatBytes(state.uploadDoneBytes || 0)} / ${formatBytes(state.uploadTotalBytes || 0)}`
                  : isEncoding
                    ? `MP4 ${Math.round(state.encodePercent || 0)}%`
                    : state.phase === 'downloading' ||
                        isAssembling ||
                        state.phase === 'complete' ||
                        state.phase === 'retrying'
                      ? `${formatBytes(state.downloadedBytes)} / ${formatBytes(state.totalBytes || state.job?.sizeBytes || 0)}`
                      : state.phase === 'recording'
                        ? `${Math.round(state.currentSec)}s / ${Math.round(state.totalSec)}s`
                        : state.phase === 'preparing'
                          ? `${state.completedSegments} / ${state.totalSegments}`
                          : 'MP4'}
              </span>
            </div>

            <div className="relative h-2.5 w-full rounded-full bg-black/45 overflow-hidden">
              {isIndeterminate ? (
                <div className="absolute inset-0 flex items-center">
                  <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F4C430] to-[#D4AF37] animate-pulse motion-reduce:animate-none" />
                </div>
              ) : (
                <div
                  className={`h-full transition-transform duration-200 origin-left motion-reduce:transition-none ${
                    state.phase === 'error'
                      ? 'bg-rose-500'
                      : 'bg-gradient-to-r from-[#D4AF37] to-[#F4C430]'
                  }`}
                  style={{ transform: `scaleX(${barRatio})` }}
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-3 text-xs text-[#C7D9CF] tabular-nums">
              <span>
                {state.phase === 'downloading'
                  ? `${c.speed}: ${formatSpeed(state.speedBytesPerSec)}${
                      state.totalChunks > 0
                        ? ` · ${c.chunk} ${state.completedChunks}/${state.totalChunks}`
                        : ''
                    }`
                  : isAssembling
                    ? `${formatBytes(state.downloadedBytes)} · ${state.storageMode === 'indexeddb' ? 'IndexedDB' : 'Buffer'}`
                    : isEncoding
                      ? c.processingEncoding
                      : state.phase === 'complete'
                        ? c.tapToOpen
                        : state.phase === 'retrying'
                          ? `${c.attempt} ${state.attempt}/${state.maxAttempts}`
                          : state.phase === 'error'
                            ? c.failed
                            : state.poetLabel}
              </span>
              <span dir="ltr" className="text-[#D4AF37] font-semibold">
                {state.transport === 'android'
                  ? 'Android DM'
                  : state.transport === 'background-fetch'
                    ? 'Background Fetch'
                    : state.supportsRange
                      ? 'Range 1 MB'
                      : 'Stream'}
              </span>
            </div>
          </div>

          {/* Primary thumb-zone actions (>= 44px height) */}
          <div className="flex flex-wrap items-center gap-2.5">
            {state.phase === 'complete' && (
              <>
                {state.job && (
                  <button
                    type="button"
                    onClick={onSaveAgain}
                    className="flex-1 min-h-[48px] px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F4C430] hover:brightness-105 text-[#082116] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-[filter,transform] active:scale-[0.98]"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span className="whitespace-nowrap">{c.saveAgain}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[48px] px-5 rounded-xl bg-[#103F2A] hover:bg-[#175539] border border-[#D4AF37]/30 text-[#F8F5EC] font-semibold text-sm cursor-pointer transition-colors whitespace-nowrap"
                >
                  {c.close}
                </button>
              </>
            )}

            {state.phase === 'error' && (
              <div className="w-full space-y-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onRetry}
                    className="flex-1 min-h-[48px] px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F4C430] hover:brightness-105 text-[#082116] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-[filter,transform] active:scale-[0.98]"
                  >
                    <RefreshCw className="w-4 h-4 shrink-0" />
                    <span className="whitespace-nowrap">{c.retry}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onCancel}
                    className="min-h-[48px] px-5 rounded-xl bg-[#103F2A] hover:bg-rose-900/60 border border-[#D4AF37]/25 text-[#F8F5EC] font-semibold text-sm cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {c.cancel}
                  </button>
                </div>
                {state.rawFallbackAvailable && onSaveRawFallback && (
                  <button
                    type="button"
                    onClick={onSaveRawFallback}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#103F2A] hover:bg-[#175539] border border-[#D4AF37]/40 text-[#F4C430] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>{c.saveRaw}</span>
                  </button>
                )}
              </div>
            )}

            {isBusy && (
              <>
                <button
                  type="button"
                  onClick={onMinimize}
                  className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#103F2A] hover:bg-[#175539] border border-[#D4AF37]/35 text-[#F4C430] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Minimize2 className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">{c.minimize}</span>
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  className="min-h-[48px] px-5 rounded-xl bg-black/30 hover:bg-rose-900/70 border border-white/15 text-[#F8F5EC] font-semibold text-sm cursor-pointer transition-colors whitespace-nowrap"
                >
                  {c.cancel}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
