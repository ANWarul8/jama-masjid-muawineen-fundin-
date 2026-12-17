import React, { useEffect, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { FeerozulLughatView } from './FeerozulLughatView';
import { ReadingFontSize } from './FazailAmaalReader';
import {
  speakUrduMaleTts,
  stopPrayerVoice,
  VoicePlaybackStatus,
} from '../lib/prayerFazilat';
import {
  BookA,
  Languages,
  ArrowLeftRight,
  Copy,
  Check,
  Loader2,
  Trash2,
  AlertCircle,
  Search,
  Sparkles,
  History,
  Type as TypeIcon,
  Volume2,
  Square,
} from 'lucide-react';

interface WorldLanguageOption {
  code: string;
  name: string;
  native: string;
  rtl?: boolean;
}

const WORLD_LANGUAGES: WorldLanguageOption[] = [
  { code: 'Urdu', name: 'Urdu', native: 'اردو', rtl: true },
  { code: 'English', name: 'English', native: 'English' },
  { code: 'Arabic', name: 'Arabic', native: 'العربية', rtl: true },
  { code: 'Hindi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'Persian (Farsi)', name: 'Persian (Farsi)', native: 'فارسی', rtl: true },
  { code: 'Turkish', name: 'Turkish', native: 'Türkçe' },
  { code: 'Bengali', name: 'Bengali', native: 'বাংলা' },
  { code: 'Punjabi', name: 'Punjabi', native: 'پنجابی / ਪੰਜਾਬੀ' },
  { code: 'Pashto', name: 'Pashto', native: 'پښتو', rtl: true },
  { code: 'Sindhi', name: 'Sindhi', native: 'سنڌي', rtl: true },
  { code: 'Indonesian', name: 'Indonesian', native: 'Bahasa Indonesia' },
  { code: 'Malay', name: 'Malay', native: 'Bahasa Melayu' },
  { code: 'French', name: 'French', native: 'Français' },
  { code: 'Spanish', name: 'Spanish', native: 'Español' },
  { code: 'German', name: 'German', native: 'Deutsch' },
  { code: 'Russian', name: 'Russian', native: 'Русский' },
  { code: 'Chinese (Simplified)', name: 'Chinese (Simplified)', native: '简体中文' },
  { code: 'Japanese', name: 'Japanese', native: '日本語' },
  { code: 'Korean', name: 'Korean', native: '한국어' },
  { code: 'Portuguese', name: 'Portuguese', native: 'Português' },
  { code: 'Italian', name: 'Italian', native: 'Italiano' },
  { code: 'Dutch', name: 'Dutch', native: 'Nederlands' },
  { code: 'Tamil', name: 'Tamil', native: 'தமிழ்' },
  { code: 'Telugu', name: 'Telugu', native: 'తెలుగు' },
  { code: 'Marathi', name: 'Marathi', native: 'मराठी' },
  { code: 'Gujarati', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'Malayalam', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'Kannada', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'Swahili', name: 'Swahili', native: 'Kiswahili' },
  { code: 'Somali', name: 'Somali', native: 'Soomaali' },
  { code: 'Hausa', name: 'Hausa', native: 'Hausa' },
  { code: 'Uzbek', name: 'Uzbek', native: "O'zbek" },
  { code: 'Kazakh', name: 'Kazakh', native: 'Қазақша' },
  { code: 'Thai', name: 'Thai', native: 'ไทย' },
  { code: 'Vietnamese', name: 'Vietnamese', native: 'Tiếng Việt' },
  { code: 'Polish', name: 'Polish', native: 'Polski' },
  { code: 'Greek', name: 'Greek', native: 'Ελληνικά' },
  { code: 'Hebrew', name: 'Hebrew', native: 'עברית', rtl: true },
  { code: 'Filipino (Tagalog)', name: 'Filipino (Tagalog)', native: 'Filipino' },
  { code: 'Nepali', name: 'Nepali', native: 'नेपाली' },
];

interface TranslationHistoryItem {
  id: string;
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  translatedText: string;
  transliteration?: string;
  detectedSourceLanguage?: string;
  createdAt: string;
}

interface DeepLughatEntry {
  wordUrdu: string;
  roman: string;
  hindiWord: string;
  partOfSpeechUr: string;
  partOfSpeechEn: string;
  originUr: string;
  originEn: string;
  meaningUr: string;
  meaningHi: string;
  meaningEn: string;
  exampleUr: string;
  exampleEn: string;
  synonymsUr?: string[];
}

const HISTORY_KEY = 'mosque_global_translator_history_v1';

function loadTranslationHistory(): TranslationHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

export const GlobalTranslatorHub: React.FC = () => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const [activeSubTab, setActiveSubTab] = useState<'lughat' | 'translator'>('lughat');
  const [fontSize, setFontSize] = useState<ReadingFontSize>('large');

  // Deep Lughat Lookup state (for any word outside the offline lexicon)
  const [deepWord, setDeepWord] = useState<string>('');
  const [deepLoading, setDeepLoading] = useState<boolean>(false);
  const [deepError, setDeepError] = useState<string | null>(null);
  const [deepResult, setDeepResult] = useState<DeepLughatEntry | null>(null);

  // Global All-Languages Translator state
  const [sourceLang, setSourceLang] = useState<string>('auto');
  const [targetLang, setTargetLang] = useState<string>(isUrdu ? 'English' : 'Urdu');
  const [sourceText, setSourceText] = useState<string>('');
  const [translatedText, setTranslatedText] = useState<string>('');
  const [transliteration, setTransliteration] = useState<string>('');
  const [detectedLang, setDetectedLang] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [translating, setTranslating] = useState<boolean>(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [history, setHistory] = useState<TranslationHistoryItem[]>(loadTranslationHistory);
  const [speakingTarget, setSpeakingTarget] = useState<'deep' | 'translation' | null>(null);
  const [speakingStatus, setSpeakingStatus] = useState<VoicePlaybackStatus>('idle');

  useEffect(() => {
    return () => {
      stopPrayerVoice();
    };
  }, []);

  const handleToggleSpeak = (target: 'deep' | 'translation', textToSpeak: string) => {
    if (
      speakingTarget === target &&
      (speakingStatus === 'loading' || speakingStatus === 'playing' || speakingStatus === 'fallback')
    ) {
      stopPrayerVoice();
      setSpeakingTarget(null);
      setSpeakingStatus('idle');
      return;
    }

    const clean = textToSpeak.trim();
    if (!clean) return;
    setSpeakingTarget(target);
    setSpeakingStatus('loading');
    void speakUrduMaleTts(clean, 'dictionary', clean, (status) => {
      setSpeakingStatus(status);
      if (status === 'idle' || status === 'error') {
        setSpeakingTarget((prev) => (prev === target ? null : prev));
      }
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 12)));
    } catch {
      // ignore
    }
  }, [history]);

  const targetMeta = WORLD_LANGUAGES.find((l) => l.code === targetLang);
  const targetIsRtl = Boolean(targetMeta?.rtl);

  const handleDeepLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = deepWord.trim();
    if (!clean) return;
    setDeepLoading(true);
    setDeepError(null);
    setDeepResult(null);
    try {
      const res = await fetch('/api/lughat/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: clean, word: clean }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.entry) {
        setDeepError(
          data?.error ||
            (isUrdu
              ? 'اس وقت لغت سرور سے لفظ تلاش نہیں ہو سکا۔'
              : isHindi
                ? 'इस समय लुग़ात सर्वर से शब्द नहीं मिल सका।'
                : 'Could not look up this word right now.')
        );
        return;
      }
      setDeepResult(data.entry as DeepLughatEntry);
    } catch {
      setDeepError(
        isUrdu
          ? 'انٹرنیٹ کنکشن چیک کریں اور دوبارہ کوشش کریں۔'
          : isHindi
            ? 'इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।'
            : 'Network error. Please check your connection and try again.'
      );
    } finally {
      setDeepLoading(false);
    }
  };

  const handleSwapLanguages = () => {
    if (sourceLang === 'auto') {
      if (detectedLang && WORLD_LANGUAGES.some((l) => l.code.toLowerCase() === detectedLang.toLowerCase())) {
        const matched = WORLD_LANGUAGES.find((l) => l.code.toLowerCase() === detectedLang.toLowerCase())!;
        setSourceLang(targetLang);
        setTargetLang(matched.code);
      } else {
        setSourceLang(targetLang);
        setTargetLang(targetLang === 'Urdu' ? 'English' : 'Urdu');
      }
    } else {
      const prevSource = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(prevSource);
    }
    if (translatedText) {
      setSourceText(translatedText);
      setTranslatedText('');
      setTransliteration('');
      setNotes('');
    }
  };

  const handleTranslate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = sourceText.trim();
    if (!clean) return;
    setTranslating(true);
    setTranslateError(null);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: clean,
          sourceLanguage: sourceLang,
          targetLanguage: targetLang,
          sourceLang,
          targetLang,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        setTranslateError(
          data?.error ||
            (isUrdu
              ? 'ترجمہ مکمل نہیں ہو سکا۔ براہِ کرم دوبارہ کوشش کریں۔'
              : isHindi
                ? 'अनुवाद पूरा नहीं हो सका। कृपया पुनः प्रयास करें।'
                : 'Translation failed. Please try again.')
        );
        return;
      }

      const outText = String(data.translatedText || '');
      const outTranslit = String(data.transliteration || '');
      const outDetected = String(data.detectedSourceLanguage || '');
      const outNotes = String(data.notes || '');

      setTranslatedText(outText);
      setTransliteration(outTranslit);
      setDetectedLang(outDetected);
      setNotes(outNotes);

      const newItem: TranslationHistoryItem = {
        id: `tr_${Date.now()}`,
        sourceLang: sourceLang === 'auto' ? outDetected || 'Auto' : sourceLang,
        targetLang,
        sourceText: clean.slice(0, 280),
        translatedText: outText.slice(0, 400),
        transliteration: outTranslit || undefined,
        detectedSourceLanguage: outDetected || undefined,
        createdAt: new Date().toISOString(),
      };
      setHistory((prev) => [newItem, ...prev].slice(0, 12));
    } catch {
      setTranslateError(
        isUrdu
          ? 'انٹرنیٹ کنکشن میں خرابی۔ دوبارہ کوشش کریں۔'
          : isHindi
            ? 'इंटरनेट कनेक्शन त्रुटि। पुनः प्रयास करें।'
            : 'Network error while contacting translation service.'
      );
    } finally {
      setTranslating(false);
    }
  };

  const handleCopyTranslation = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Hub Header & Segmented Switch */}
      <section className="rounded-3xl bg-slate-900 text-white p-5 sm:p-7 border border-slate-800 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-amber-300 flex items-center justify-center shrink-0">
              {activeSubTab === 'lughat' ? <BookA className="w-6 h-6" /> : <Languages className="w-6 h-6" />}
            </div>
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                {isUrdu
                  ? 'فیروز اللغات اور عالمی مترجم'
                  : isHindi
                    ? 'फ़ीरोज़ुल लुग़ात और वैश्विक अनुवादक'
                    : 'Feerozul Lughat & Global Translator'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {isUrdu
                  ? 'جامع اردو، عربی و دینی لغت اور دنیا کی 40 زبانوں میں فوری ترجمہ'
                  : isHindi
                    ? 'उर्दू व दीनी शब्दकोश तथा विश्व की 40 भाषाओं में तुरंत अनुवाद'
                    : 'Classical Urdu & Islamic dictionary alongside instant translation across 40 world languages'}
              </p>
            </div>
          </div>

          {activeSubTab === 'lughat' && (
            <div className="flex items-center gap-1 bg-white/10 border border-white/15 rounded-xl p-1 shrink-0">
              <TypeIcon className="w-3.5 h-3.5 text-amber-300 mx-1.5" />
              {(['medium', 'large', 'xlarge'] as ReadingFontSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                    fontSize === sz ? 'bg-amber-400 text-slate-950' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {sz === 'medium' ? 'A' : sz === 'large' ? 'A+' : 'A++'}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Clean 2-Way Segmented Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-white/10 border border-white/10">
          <button
            type="button"
            onClick={() => setActiveSubTab('lughat')}
            className={`min-h-[46px] px-3 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeSubTab === 'lughat'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-200 hover:bg-white/5'
            }`}
          >
            <BookA className="w-4 h-4 shrink-0" />
            <span>
              {isUrdu ? 'فیروز اللغات (لغت)' : isHindi ? 'फ़ीरोज़ुल लुग़ात' : 'Feerozul Lughat'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('translator')}
            className={`min-h-[46px] px-3 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeSubTab === 'translator'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-200 hover:bg-white/5'
            }`}
          >
            <Languages className="w-4 h-4 shrink-0" />
            <span>
              {isUrdu
                ? 'عالمی ترجمہ (40 زبانیں)'
                : isHindi
                  ? 'विश्व अनुवादक (40 भाषाएँ)'
                  : 'Global Translator (40 Languages)'}
            </span>
          </button>
        </div>
      </section>

      {/* PANEL 1: FEEROZUL LUGHAT + ON-DEMAND DEEP LOOKUP */}
      {activeSubTab === 'lughat' ? (
        <div className="space-y-5">
          {/* Deep Feerozul Lughat Live Lookup Bar */}
          <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  {isUrdu
                    ? 'کسی بھی اردو، عربی یا فارسی لفظ کی مکمل لغوی تحقیق'
                    : isHindi
                      ? 'किसी भी उर्दू, अरबी या फ़ारसी शब्द की विस्तृत खोज'
                      : 'Deep Feerozul Lughat Word Lookup'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isUrdu
                    ? 'اگر کوئی لفظ نیچے آف لائن فہرست میں نہ ہو تو یہاں درج کر کے اردو، ہندی، انگریزی معانی اور ماخذ معلوم کریں'
                    : isHindi
                      ? 'यदि कोई शब्द नीचे ऑफ़लाइन सूची में न मिले, तो यहाँ खोजें'
                      : 'Look up any classical Urdu, Arabic, or Persian word not in the offline list below'}
                </p>
              </div>
            </div>

            <form onSubmit={handleDeepLookup} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={deepWord}
                  onChange={(e) => setDeepWord(e.target.value)}
                  maxLength={120}
                  placeholder={
                    isUrdu
                      ? 'کوئی بھی لفظ لکھیں (مثلاً: استقامت، توکل، بصیرت، Istiqamat)...'
                      : isHindi
                        ? 'कोई भी शब्द लिखें (जैसे: इस्तिक़ामत, बसीरत, Taqwa)...'
                        : 'Type any Urdu, Roman, Hindi, or English word (e.g. Baseerat, استقامت)...'
                  }
                  className="w-full min-h-[46px] ps-10 pe-4 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>
              <button
                type="submit"
                disabled={deepLoading || !deepWord.trim()}
                className="min-h-[46px] px-5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0"
              >
                {deepLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookA className="w-4 h-4" />}
                <span>
                  {isUrdu ? 'لغت میں تلاش کریں' : isHindi ? 'शब्दकोश में खोजें' : 'Lookup Meaning'}
                </span>
              </button>
            </form>

            {deepError && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-bold text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{deepError}</span>
              </div>
            )}

            {deepResult && (
              <article className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h4 dir="rtl" className="font-nastaleeq text-3xl font-black text-slate-950 leading-[1.9]">
                      {deepResult.wordUrdu}
                    </h4>
                    <span className="text-sm font-black text-emerald-800">
                      {deepResult.roman} · {deepResult.hindiWord}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-600">
                      {isUrdu
                        ? `${deepResult.partOfSpeechUr} · ${deepResult.originUr}`
                        : `${deepResult.partOfSpeechEn} · ${deepResult.originEn}`}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleSpeak(
                          'deep',
                          `${deepResult.wordUrdu}۔ ${deepResult.meaningUr}۔ ${deepResult.exampleUr || ''}`
                        )
                      }
                      className={`min-h-[40px] px-3 rounded-xl text-xs font-black inline-flex items-center gap-1.5 border transition-colors cursor-pointer shrink-0 ${
                        speakingTarget === 'deep'
                          ? 'bg-emerald-800 text-white border-emerald-800'
                          : 'bg-white text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                      }`}
                    >
                      {speakingTarget === 'deep' && speakingStatus === 'loading' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                      ) : speakingTarget === 'deep' ? (
                        <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {speakingTarget === 'deep'
                          ? isUrdu
                            ? 'بند کریں'
                            : isHindi
                              ? 'रोकें'
                              : 'Stop'
                          : isUrdu
                            ? 'تلفظ سنیں'
                            : isHindi
                              ? 'उच्चारण सुनें'
                              : 'Listen'}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-slate-800">
                  <p dir="rtl" className="font-nastaleeq text-xl leading-[2.2] text-slate-900">
                    {deepResult.meaningUr}
                  </p>
                  <p className="text-sm text-slate-700 font-medium">{deepResult.meaningEn}</p>
                  <p className="text-sm text-slate-600">{deepResult.meaningHi}</p>
                </div>

                {deepResult.synonymsUr && deepResult.synonymsUr.length > 0 && (
                  <p dir="rtl" className="font-nastaleeq text-base text-emerald-900">
                    <span className="font-bold">مترادفات: </span>
                    {deepResult.synonymsUr.join(' · ')}
                  </p>
                )}

                <div className="rounded-xl bg-white border border-emerald-200/80 px-3.5 py-2.5 space-y-1">
                  <span className="text-[11px] font-black uppercase text-emerald-800 block">
                    {isUrdu ? 'جملے میں استعمال' : isHindi ? 'वाक्य प्रयोग' : 'Usage Example'}
                  </span>
                  <p dir="rtl" className="font-nastaleeq text-lg leading-[2.1] text-slate-800">
                    {deepResult.exampleUr}
                  </p>
                  <p dir="ltr" className="text-xs text-slate-600">
                    {deepResult.exampleEn}
                  </p>
                </div>
              </article>
            )}
          </section>

          {/* Existing Curated Offline Feerozul Lughat Dictionary */}
          <FeerozulLughatView fontSize={fontSize} />
        </div>
      ) : (
        /* PANEL 2: GLOBAL ALL-LANGUAGES TRANSLATOR */
        <div className="space-y-5">
          <form
            onSubmit={handleTranslate}
            className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4"
          >
            {/* Language Picker Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-2.5">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  {isUrdu ? 'ماخذ زبان (سے)' : isHindi ? 'स्रोत भाषा (से)' : 'Source Language'}
                </label>
                <select
                  value={sourceLang}
                  onChange={(e) => setSourceLang(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="auto">
                    {isUrdu
                      ? 'خودکار شناخت (Auto-Detect)'
                      : isHindi
                        ? 'स्वतः पहचानें (Auto-Detect)'
                        : 'Auto-Detect Language'}
                  </option>
                  {WORLD_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.name} — {l.native}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleSwapLanguages}
                aria-label="Swap languages"
                className="min-w-[46px] min-h-[46px] rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 flex items-center justify-center cursor-pointer transition-colors mx-auto"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  {isUrdu ? 'مطلوبہ زبان (میں)' : isHindi ? 'लक्ष्य भाषा (में)' : 'Target Language'}
                </label>
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                >
                  {WORLD_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.name} — {l.native}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Source & Output Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Source Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>
                    {isUrdu ? 'متن درج کریں' : isHindi ? 'टेक्स्ट दर्ज करें' : 'Enter Text'}
                  </span>
                  <span className="font-mono tabular-nums">{sourceText.length}/3000</span>
                </div>
                <textarea
                  rows={6}
                  maxLength={3000}
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  placeholder={
                    isUrdu
                      ? 'یہاں کوئی بھی لفظ، جملہ یا پیراگراف لکھیں...'
                      : isHindi
                        ? 'यहाँ कोई भी शब्द, वाक्य या अनुच्छेद लिखें...'
                        : 'Type or paste any word, sentence, or paragraph to translate...'
                  }
                  className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 text-base text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-y"
                />
              </div>

              {/* Translated Output */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>
                    {isUrdu ? 'ترجمہ' : isHindi ? 'अनुवाद' : 'Translation'}
                    {detectedLang ? ` · ${detectedLang} → ${targetLang}` : ''}
                  </span>
                  {translatedText && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleSpeak('translation', translatedText)}
                        className="text-emerald-800 hover:text-emerald-950 font-black inline-flex items-center gap-1 cursor-pointer"
                      >
                        {speakingTarget === 'translation' && speakingStatus === 'loading' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : speakingTarget === 'translation' ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {speakingTarget === 'translation'
                            ? isUrdu
                              ? 'بند کریں'
                              : isHindi
                                ? 'रोकें'
                                : 'Stop'
                            : isUrdu
                              ? 'سنیں'
                              : isHindi
                                ? 'सुनें'
                                : 'Listen'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyTranslation()}
                        className="text-emerald-700 hover:text-emerald-900 font-black inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? (isUrdu ? 'کاپی ہو گیا' : 'Copied') : isUrdu ? 'کاپی' : 'Copy'}</span>
                      </button>
                    </div>
                  )}
                </div>
                <div
                  dir={targetIsRtl ? 'rtl' : 'ltr'}
                  className={`min-h-[168px] p-4 rounded-2xl border border-slate-200 bg-emerald-50/40 text-slate-900 flex flex-col justify-between gap-3 ${
                    targetLang === 'Urdu' ? 'font-nastaleeq text-xl leading-[2.2]' : 'text-base leading-relaxed'
                  }`}
                >
                  {translating ? (
                    <div className="flex items-center justify-center h-full py-10 text-emerald-700 gap-2 text-sm font-bold font-sans">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>{isUrdu ? 'ترجمہ ہو رہا ہے...' : isHindi ? 'अनुवाद हो रहा है...' : 'Translating...'}</span>
                    </div>
                  ) : translatedText ? (
                    <>
                      <p className="whitespace-pre-wrap font-semibold">{translatedText}</p>
                      {(transliteration || notes) && (
                        <div dir="ltr" className="pt-2 border-t border-emerald-200/70 space-y-1 font-sans">
                          {transliteration && (
                            <p className="text-xs font-semibold text-emerald-900">
                              Pronunciation: {transliteration}
                            </p>
                          )}
                          {notes && <p className="text-xs text-slate-600">{notes}</p>}
                        </div>
                      )}
                    </>
                  ) : (
                    <p dir="ltr" className="text-sm text-slate-400 font-sans py-8 text-center">
                      {isUrdu
                        ? 'ترجمہ یہاں ظاہر ہوگا'
                        : isHindi
                          ? 'अनुवाद यहाँ दिखाई देगा'
                          : 'Your translation will appear here'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {translateError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-bold text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{translateError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSourceText('');
                  setTranslatedText('');
                  setTransliteration('');
                  setNotes('');
                  setTranslateError(null);
                }}
                className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black cursor-pointer transition-colors"
              >
                {isUrdu ? 'صاف کریں' : isHindi ? 'साफ़ करें' : 'Clear'}
              </button>

              <button
                type="submit"
                disabled={translating || !sourceText.trim()}
                className="min-h-[46px] px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {translating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Languages className="w-4 h-4" />}
                <span>
                  {isUrdu ? 'فوری ترجمہ کریں' : isHindi ? 'अभी अनुवाद करें' : 'Translate Now'}
                </span>
              </button>
            </div>
          </form>

          {/* Local Device Translation History */}
          {history.length > 0 && (
            <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-slate-900">
                  <History className="w-4 h-4 text-emerald-700" />
                  <h3 className="text-sm font-black">
                    {isUrdu
                      ? 'حالیہ تراجم (آپ کے فون پر محفوظ)'
                      : isHindi
                        ? 'हाल के अनुवाद (इस डिवाइस पर)'
                        : 'Recent Translations (This Device)'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-xs font-bold text-rose-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'تاریخ صاف کریں' : isHindi ? 'इतिहास हटाएं' : 'Clear'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSourceText(item.sourceText);
                      setTranslatedText(item.translatedText);
                      setTransliteration(item.transliteration || '');
                      setTargetLang(item.targetLang);
                    }}
                    className="rounded-2xl border border-slate-200 bg-slate-50 hover:bg-emerald-50/40 p-3.5 text-start space-y-1 transition-colors cursor-pointer"
                  >
                    <p className="text-[11px] font-bold text-slate-500">
                      {item.sourceLang} → {item.targetLang}
                    </p>
                    <p className="text-xs font-semibold text-slate-700 line-clamp-2">{item.sourceText}</p>
                    <p className="text-sm font-black text-emerald-900 line-clamp-2">{item.translatedText}</p>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
