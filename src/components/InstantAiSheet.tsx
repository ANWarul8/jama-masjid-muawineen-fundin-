import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  FileText,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  Paperclip,
  RotateCcw,
  SendHorizontal,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Upload,
  X,
  Zap,
  BookOpen,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import {
  AI_MODE_CONFIGS,
  type AiAssistantMode,
  type AiAttachedDocument,
  type AiAttachedImage,
  type AiChatMessage,
  type AiSpeedMode,
  type AppUiLang,
  clearAiChatHistory,
  compressImageForAi,
  detectRtlText,
  formatBytesShort,
  loadAiChatHistory,
  processDocumentForAi,
  saveAiChatHistory,
  streamInstantAi,
} from '../lib/instantAiClient';
import { AiImageEditorModal } from './AiImageEditorModal';

// Browser Web Speech API lightweight typing
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{ isFinal?: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

/**
 * Clean, safe markdown-lite renderer (zero dangerouslySetInnerHTML).
 * Supports **bold**, ### headings, numbered points, and bullet items with RTL/LTR auto-alignment.
 */
const FormattedAiText: React.FC<{ text: string; isStreaming?: boolean }> = ({
  text,
  isStreaming,
}) => {
  const isRtl = useMemo(() => detectRtlText(text), [text]);
  const lines = useMemo(() => text.split('\n'), [text]);

  const renderInline = (line: string, keyPrefix: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={`${keyPrefix}-${idx}`} className="font-bold text-slate-950">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={`${keyPrefix}-${idx}`}>{part}</React.Fragment>;
    });
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`space-y-1.5 text-[14px] sm:text-[14.5px] leading-[1.75] text-slate-800 break-words ${
        isRtl ? 'text-right font-urdu' : 'text-left'
      }`}
    >
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={`sp-${idx}`} className="h-1" />;
        }

        if (/^#{1,3}\s+/.test(line)) {
          const heading = line.replace(/^#{1,3}\s+/, '');
          return (
            <h4
              key={`h-${idx}`}
              className="text-[14.5px] sm:text-[15px] font-extrabold text-emerald-950 pt-1.5"
            >
              {renderInline(heading, `h-${idx}`)}
            </h4>
          );
        }

        if (/^[-*•]\s+/.test(line)) {
          const item = line.replace(/^[-*•]\s+/, '');
          return (
            <div key={`b-${idx}`} className="flex items-start gap-2">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
              <p className="flex-1">{renderInline(item, `b-${idx}`)}</p>
            </div>
          );
        }

        const numMatch = line.match(/^(\d+[.)]|[۰-۹]+[.)])\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={`n-${idx}`} className="flex items-start gap-2">
              <span className="font-bold text-emerald-800 shrink-0">{numMatch[1]}</span>
              <p className="flex-1">{renderInline(numMatch[2], `n-${idx}`)}</p>
            </div>
          );
        }

        return <p key={`p-${idx}`}>{renderInline(line, `p-${idx}`)}</p>;
      })}
      {isStreaming && (
        <span
          aria-hidden="true"
          className="inline-block w-1.5 h-4 align-middle bg-emerald-600 rounded-xs animate-pulse ms-0.5"
        />
      )}
    </div>
  );
};

export interface InstantAiLaunchRequest {
  nonce: number;
  initialPrompt?: string;
  autoSend?: boolean;
  startVoice?: boolean;
  attachedImage?: AiAttachedImage | null;
  attachedDocument?: AiAttachedDocument | null;
  preferredMode?: AiAssistantMode;
}

interface InstantAiDockBarProps {
  onOpenSheet: (req?: Omit<InstantAiLaunchRequest, 'nonce'>) => void;
}

/**
 * Sleek Instant AI Bar docked directly ABOVE all 8 bottom folders (`BottomFolderNav`).
 * Provides 1-tap text ask, instant Voice Mic trigger, and Photo/Camera Q&A trigger.
 */
export const InstantAiDockBar: React.FC<InstantAiDockBarProps> = ({ onOpenSheet }) => {
  const { language } = useMosque();
  const [quickDraft, setQuickDraft] = useState('');
  const [compressing, setCompressing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const placeholder =
    language === 'ur'
      ? 'AI سے کچھ بھی پوچھیں (اسلامی، تقریر، CTET، ترجمہ)...'
      : language === 'hi'
        ? 'AI से कुछ भी पूछें (इस्लामी, तक़रीर, CTET, अनुवाद)...'
        : 'Ask Instant AI (Islamic, Taqreer, CTET, Translate)...';

  const handleSubmitDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickDraft.trim();
    setQuickDraft('');
    if (trimmed) {
      onOpenSheet({ initialPrompt: trimmed, autoSend: true });
    } else {
      onOpenSheet({});
    }
  };

  const handlePickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCompressing(true);
    try {
      const lower = (file.name || '').toLowerCase();
      const isDoc =
        file.type === 'application/pdf' ||
        file.type === 'text/plain' ||
        file.type === 'text/markdown' ||
        file.type === 'text/csv' ||
        /\.(pdf|txt|md|markdown|csv)$/.test(lower);
      const draft = quickDraft.trim();
      setQuickDraft('');
      if (isDoc) {
        const doc = await processDocumentForAi(file);
        onOpenSheet({
          initialPrompt: draft,
          attachedDocument: doc,
          autoSend: false,
        });
      } else {
        const compressed = await compressImageForAi(file);
        onOpenSheet({
          initialPrompt: draft,
          attachedImage: compressed,
          autoSend: false,
        });
      }
    } catch {
      onOpenSheet({});
    } finally {
      setCompressing(false);
    }
  };

  return (
    <div className="border-b border-emerald-900/10 bg-gradient-to-r from-emerald-50/95 via-white to-amber-50/75 px-2 sm:px-3 py-1.5">
      <form
        onSubmit={handleSubmitDraft}
        className="max-w-5xl mx-auto flex items-center gap-1.5 sm:gap-2"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.txt,.md,.csv"
          onChange={(e) => void handlePickPhoto(e)}
          className="hidden"
          aria-label={
            language === 'ur'
              ? 'AI کے لیے فوٹو یا فائل منتخب کریں'
              : language === 'hi'
                ? 'AI के लिए फोटो या फ़ाइल चुनें'
                : 'Upload photo or file for AI'
          }
        />

        {/* Tap AI badge to open sheet immediately */}
        <button
          type="button"
          onClick={() => onOpenSheet({})}
          aria-label={
            language === 'ur'
              ? 'آل ان ون انسٹنٹ AI کھولیں'
              : language === 'hi'
                ? 'ऑल-इन-वन इंस्टेंट AI खोलें'
                : 'Open All-in-One Instant AI'
          }
          className="h-10 px-2.5 sm:px-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 active:scale-95 text-white flex items-center gap-1.5 shrink-0 shadow-xs transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="text-[11px] sm:text-xs font-extrabold tracking-tight">AI</span>
        </button>

        {/* Direct instant-ask input */}
        <div className="relative flex-1 min-w-0">
          <input
            type="text"
            value={quickDraft}
            onChange={(e) => setQuickDraft(e.target.value)}
            onFocus={() => {
              if (!quickDraft.trim()) {
                // Keep direct typing super smooth; users can type right here or press Enter
              }
            }}
            dir={language === 'ur' ? 'rtl' : 'ltr'}
            placeholder={placeholder}
            className="w-full h-10 px-3 rounded-xl bg-white border border-emerald-900/15 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none text-[13px] sm:text-sm text-slate-900 placeholder:text-slate-500 transition-all"
          />
        </div>

        {/* Instant Voice Mic button */}
        <button
          type="button"
          onClick={() => onOpenSheet({ startVoice: true })}
          aria-label={language === 'ur' ? 'بول کر پوچھیں' : language === 'hi' ? 'बोलकर पूछें' : 'Ask by voice'}
          title={language === 'ur' ? 'بول کر پوچھیں' : language === 'hi' ? 'बोलकर पूछें' : 'Voice Ask'}
          className="w-10 h-10 rounded-xl bg-white hover:bg-emerald-50 active:scale-95 border border-emerald-900/15 text-emerald-800 flex items-center justify-center shrink-0 transition-all cursor-pointer"
        >
          <Mic className="w-[18px] h-[18px]" />
        </button>

        {/* Instant Photo / Camera Q&A button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={compressing}
          aria-label={
            language === 'ur'
              ? 'فوٹو سے سوال پوچھیں'
              : language === 'hi'
                ? 'फोटो से सवाल पूछें'
                : 'Ask from photo'
          }
          title={
            language === 'ur'
              ? 'فوٹو سے سوال پوچھیں'
              : language === 'hi'
                ? 'फोटो से सवाल पूछें'
                : 'Photo Q&A'
          }
          className="w-10 h-10 rounded-xl bg-white hover:bg-emerald-50 active:scale-95 border border-emerald-900/15 text-emerald-800 flex items-center justify-center shrink-0 transition-all cursor-pointer disabled:opacity-60"
        >
          {compressing ? (
            <Loader2 className="w-[18px] h-[18px] animate-spin" />
          ) : (
            <Camera className="w-[18px] h-[18px]" />
          )}
        </button>

        {/* Instant Send button when user has typed text right in the dock bar */}
        {quickDraft.trim().length > 0 && (
          <button
            type="submit"
            aria-label={
              language === 'ur' ? 'سوال بھیجیں' : language === 'hi' ? 'सवाल भेजें' : 'Send question'
            }
            className="w-10 h-10 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white flex items-center justify-center shrink-0 shadow-xs transition-all cursor-pointer"
          >
            <SendHorizontal className={`w-[18px] h-[18px] ${language === 'ur' ? 'rotate-180' : ''}`} />
          </button>
        )}
      </form>
    </div>
  );
};

interface InstantAiSheetProps {
  isOpen: boolean;
  onClose: () => void;
  launchRequest: InstantAiLaunchRequest | null;
}

export const InstantAiSheet: React.FC<InstantAiSheetProps> = ({
  isOpen,
  onClose,
  launchRequest,
}) => {
  const { language } = useMosque();
  const uiLang: AppUiLang = language === 'ur' || language === 'en' ? language : 'hi';

  const [mode, setMode] = useState<AiAssistantMode>('all');
  const [speed, setSpeed] = useState<AiSpeedMode>('instant');
  const [messages, setMessages] = useState<AiChatMessage[]>(() => loadAiChatHistory());
  const [inputText, setInputText] = useState('');
  const [attachedImage, setAttachedImage] = useState<AiAttachedImage | null>(null);
  const [attachedDocument, setAttachedDocument] = useState<AiAttachedDocument | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'hi-IN' | 'ur-IN' | 'en-IN'>(() =>
    uiLang === 'ur' ? 'ur-IN' : uiLang === 'en' ? 'en-IN' : 'hi-IN'
  );
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastRequestPayload, setLastRequestPayload] = useState<{
    prompt: string;
    image: AiAttachedImage | null;
    document: AiAttachedDocument | null;
    mode: AiAssistantMode;
  } | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const filePickerRef = useRef<HTMLInputElement | null>(null);
  const cameraPickerRef = useRef<HTMLInputElement | null>(null);
  const docPickerRef = useRef<HTMLInputElement | null>(null);
  const handledNonceRef = useRef<number>(0);

  // Keep voice language aligned when app language switches
  useEffect(() => {
    setVoiceLang(uiLang === 'ur' ? 'ur-IN' : uiLang === 'en' ? 'en-IN' : 'hi-IN');
  }, [uiLang]);

  // Persist compact text history whenever non-streaming message list changes
  useEffect(() => {
    if (!isStreaming) {
      saveAiChatHistory(messages);
    }
  }, [messages, isStreaming]);

  // Smart auto-scroll to latest streamed words
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, isStreaming, isOpen]);

  // Clean up mic and active stream on close or unmount
  const stopVoiceListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopVoiceListening();
    }
  }, [isOpen, stopVoiceListening]);

  useEffect(() => {
    return () => {
      stopVoiceListening();
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [stopVoiceListening]);

  const startVoiceListening = useCallback(() => {
    setNoticeText(null);
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setNoticeText(
        uiLang === 'ur'
          ? 'اس براؤزر میں وائس ٹائپنگ دستیاب نہیں ہے۔ براہ کرم کی بورڈ مائیک یا ٹائپنگ استعمال کریں۔'
          : uiLang === 'hi'
            ? 'इस ब्राउज़र में सीधी माइक टाइपिंग उपलब्ध नहीं है। कृपया कीबोर्ड माइक या टेक्स्ट का उपयोग करें।'
            : 'Direct browser voice dictation is unavailable here. Please use your keyboard mic or type.'
      );
      return;
    }

    stopVoiceListening();
    try {
      const recognition = new Ctor();
      recognition.lang = voiceLang;
      recognition.continuous = false;
      recognition.interimResults = true;

      const basePrefix = inputText.trim();
      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i]?.[0]?.transcript || '';
        }
        const cleaned = transcript.trim();
        if (cleaned) {
          setInputText(basePrefix ? `${basePrefix} ${cleaned}` : cleaned);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        recognitionRef.current = null;
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setNoticeText(
            uiLang === 'ur'
              ? 'مائیکروفون کی اجازت درکار ہے۔ براؤزر سیٹنگ سے مائیک آن کریں۔'
              : uiLang === 'hi'
                ? 'माइक्रोफ़ोन की अनुमति दें ताकि बोलकर सवाल पूछा जा सके।'
                : 'Microphone permission is needed for voice input.'
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
        window.setTimeout(() => textareaRef.current?.focus(), 60);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      recognitionRef.current = null;
    }
  }, [inputText, stopVoiceListening, uiLang, voiceLang]);

  const sendMessage = useCallback(
    async (override?: {
      prompt?: string;
      image?: AiAttachedImage | null;
      document?: AiAttachedDocument | null;
      overrideMode?: AiAssistantMode;
    }) => {
      if (isStreaming) return;
      stopVoiceListening();
      setNoticeText(null);

      const promptText = (override?.prompt ?? inputText).trim();
      const imageObj = override?.image !== undefined ? override.image : attachedImage;
      const docObj = override?.document !== undefined ? override.document : attachedDocument;
      const activeMode = override?.overrideMode ?? mode;

      if (!promptText && !imageObj && !docObj) return;

      const now = Date.now();
      const userMsgId = `u_${now}_${Math.random().toString(36).slice(2, 6)}`;
      const assistantMsgId = `a_${now}_${Math.random().toString(36).slice(2, 6)}`;

      const userDisplayText =
        promptText ||
        (docObj
          ? uiLang === 'ur'
            ? 'اس دستاویز کا خلاصہ اور اہم نکات بتائیں'
            : uiLang === 'hi'
              ? 'इस दस्तावेज़ का सारांश और मुख्य बिंदु बताएं'
              : 'Summarize this document and highlight key points'
          : uiLang === 'ur'
            ? 'اس تصویر کا جواب اور وضاحت بتائیں'
            : uiLang === 'hi'
              ? 'इस फोटो का उत्तर और आसान व्याख्या बताएं'
              : 'Explain and solve what is shown in this photo');

      const historySnapshot = messages
        .filter((m) => !m.isError && m.text.trim().length > 0)
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.text }));

      setLastRequestPayload({
        prompt: promptText,
        image: imageObj,
        document: docObj,
        mode: activeMode,
      });

      setInputText('');
      setAttachedImage(null);
      setAttachedDocument(null);
      setIsStreaming(true);

      setMessages((prev) => [
        ...prev,
        {
          id: userMsgId,
          role: 'user',
          text: userDisplayText,
          mode: activeMode,
          createdAt: now,
          imagePreviewUrl: imageObj?.dataUrl,
          hasImage: Boolean(imageObj),
          documentMeta: docObj
            ? { fileName: docObj.fileName, kind: docObj.kind, byteSize: docObj.byteSize }
            : undefined,
        },
        {
          id: assistantMsgId,
          role: 'assistant',
          text: '',
          mode: activeMode,
          createdAt: now + 1,
        },
      ]);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        await streamInstantAi({
          prompt: promptText,
          mode: activeMode,
          speed,
          lang: uiLang,
          history: historySnapshot,
          image: imageObj ? { mimeType: imageObj.mimeType, data: imageObj.base64 } : null,
          document: docObj,
          signal: controller.signal,
          onDelta: (chunk) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantMsgId ? { ...m, text: m.text + chunk } : m))
            );
          },
          onDone: () => {
            setIsStreaming(false);
            abortControllerRef.current = null;
          },
          onError: (errMsg) => {
            setIsStreaming(false);
            abortControllerRef.current = null;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      text: m.text ? `${m.text}\n\n(${errMsg})` : errMsg,
                      isError: !m.text,
                    }
                  : m
              )
            );
          },
        });
      } catch (err) {
        if (controller.signal.aborted) {
          setIsStreaming(false);
          abortControllerRef.current = null;
          return;
        }
        const msg =
          err instanceof Error && err.message
            ? err.message
            : uiLang === 'ur'
              ? 'انٹرنیٹ یا سرور سے رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔'
              : uiLang === 'hi'
                ? 'नेटवर्क या सर्वर से संपर्क नहीं हो सका। कृपया दोबारा प्रयास करें।'
                : 'Connection error. Please try again.';
        setIsStreaming(false);
        abortControllerRef.current = null;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, text: m.text || msg, isError: !m.text } : m
          )
        );
      }
    },
    [
      attachedDocument,
      attachedImage,
      inputText,
      isStreaming,
      messages,
      mode,
      speed,
      stopVoiceListening,
      uiLang,
    ]
  );

  // Handle incoming launch actions from the docked AI bar (prompt, voice, photo, document)
  useEffect(() => {
    if (!isOpen || !launchRequest || launchRequest.nonce === handledNonceRef.current) return;
    handledNonceRef.current = launchRequest.nonce;

    if (launchRequest.preferredMode) {
      setMode(launchRequest.preferredMode);
    }
    if (launchRequest.attachedImage) {
      setAttachedImage(launchRequest.attachedImage);
    }
    if (launchRequest.attachedDocument) {
      setAttachedDocument(launchRequest.attachedDocument);
    }
    if (launchRequest.initialPrompt && launchRequest.autoSend) {
      void sendMessage({
        prompt: launchRequest.initialPrompt,
        image: launchRequest.attachedImage ?? null,
        document: launchRequest.attachedDocument ?? null,
        overrideMode: launchRequest.preferredMode ?? mode,
      });
      return;
    }
    if (launchRequest.initialPrompt) {
      setInputText(launchRequest.initialPrompt);
    }
    if (launchRequest.startVoice) {
      window.setTimeout(() => startVoiceListening(), 120);
    } else {
      window.setTimeout(() => textareaRef.current?.focus(), 140);
    }
  }, [isOpen, launchRequest, mode, sendMessage, startVoiceListening]);

  // Escape key closes sheet cleanly
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const ingestIncomingFile = async (file: File) => {
    setNoticeText(null);
    setIsCompressingPhoto(true);
    try {
      const lower = (file.name || '').toLowerCase();
      const isImage = file.type.startsWith('image/');
      const isDoc =
        file.type === 'application/pdf' ||
        file.type === 'text/plain' ||
        file.type === 'text/markdown' ||
        file.type === 'text/csv' ||
        /\.(pdf|txt|md|markdown|csv)$/.test(lower);

      if (isDoc) {
        const doc = await processDocumentForAi(file);
        setAttachedDocument(doc);
        window.setTimeout(() => textareaRef.current?.focus(), 80);
      } else if (isImage) {
        const compressed = await compressImageForAi(file);
        setAttachedImage(compressed);
        window.setTimeout(() => textareaRef.current?.focus(), 80);
      } else {
        setNoticeText(
          uiLang === 'ur'
            ? 'صرف فوٹو (JPG/PNG/WebP)، PDF، TXT، MD یا CSV فائل منتخب کریں۔'
            : uiLang === 'hi'
              ? 'कृपया केवल फ़ोटो (JPG/PNG/WebP), PDF, TXT, MD या CSV फ़ाइल चुनें।'
              : 'Please select a Photo (JPG/PNG/WebP), PDF, TXT, MD, or CSV file.'
        );
      }
    } catch (err) {
      setNoticeText(err instanceof Error ? err.message : 'Could not attach file.');
    } finally {
      setIsCompressingPhoto(false);
    }
  };

  const handlePhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await ingestIncomingFile(file);
  };

  const handleDocumentFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await ingestIncomingFile(file);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore clipboard fallback
    }
  };

  const handleShareWhatsApp = (text: string) => {
    const trimmed = text.slice(0, 2600);
    const shareText = `${trimmed}\n\n— Muawineen Unified Hub AI`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      void navigator.share({ text: shareText }).catch(() => {
        // user cancelled share
      });
      return;
    }
    const waLink = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.location.href = waLink;
  };

  const handleClearChat = () => {
    stopStreaming();
    setMessages([]);
    setAttachedImage(null);
    setAttachedDocument(null);
    setIsEditorOpen(false);
    setNoticeText(null);
    clearAiChatHistory();
  };

  const activeModeConfig = useMemo(
    () => AI_MODE_CONFIGS.find((c) => c.id === mode) || AI_MODE_CONFIGS[0],
    [mode]
  );

  const starterList =
    uiLang === 'ur'
      ? activeModeConfig.startersUr
      : uiLang === 'hi'
        ? activeModeConfig.startersHi
        : activeModeConfig.startersEn;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-[2px] no-print"
      role="dialog"
      aria-modal="true"
      aria-label={
        uiLang === 'ur'
          ? 'آل ان ون انسٹنٹ AI اسسٹنٹ'
          : uiLang === 'hi'
            ? 'ऑल-इन-वन इंस्टेंट AI असिस्टेंट'
            : 'All-in-One Instant AI Assistant'
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        dir={uiLang === 'ur' ? 'rtl' : 'ltr'}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDraggingFile) setIsDraggingFile(true);
        }}
        onDragLeave={(e) => {
          if (e.currentTarget === e.target) setIsDraggingFile(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFile(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) void ingestIncomingFile(dropped);
        }}
        className="relative w-full sm:max-w-2xl h-[90dvh] sm:h-[82dvh] max-h-[820px] bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-6 duration-200"
      >
        {isDraggingFile && (
          <div className="pointer-events-none absolute inset-0 z-30 bg-emerald-950/85 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-white border-4 border-dashed border-amber-300 rounded-2xl p-6 text-center">
            <Upload className="w-10 h-10 text-amber-300" />
            <p className="text-base font-black">
              {uiLang === 'ur'
                ? 'فوٹو، PDF یا دستاویز یہاں چھوڑیں'
                : uiLang === 'hi'
                  ? 'फ़ोटो, PDF या दस्तावेज़ यहाँ छोड़ें'
                  : 'Drop a Photo, PDF, or Document here'}
            </p>
            <p className="text-xs text-emerald-200">JPG · PNG · WebP · PDF · TXT · MD · CSV</p>
          </div>
        )}
        {/* Top Sheet Handle (Mobile) */}
        <div className="sm:hidden flex justify-center pt-2 pb-0.5 bg-emerald-950">
          <div className="w-10 h-1 rounded-full bg-white/30" />
        </div>

        {/* Crisp Header */}
        <div className="bg-emerald-950 text-white px-3.5 sm:px-5 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-800/90 border border-amber-300/30 flex items-center justify-center shrink-0">
              <Sparkles className="w-4.5 h-4.5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight truncate">
                {uiLang === 'ur'
                  ? 'آل ان ون انسٹنٹ AI اسسٹنٹ'
                  : uiLang === 'hi'
                    ? 'ऑल-इन-वन इंस्टेंट AI असिस्टेंट'
                    : 'All-in-One Instant AI'}
              </h2>
              <p className="text-[11px] text-emerald-200/90 truncate">
                {uiLang === 'ur'
                  ? 'اسلامی · تقریر · CTET · ترجمہ و نام'
                  : uiLang === 'hi'
                    ? 'इस्लामी · तक़रीर · CTET · अनुवाद व नाम'
                    : 'Islamic · Taqreer · CTET · Translate & Names'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Speed Toggle: Instant vs Detailed */}
            <div
              className="flex items-center rounded-lg bg-emerald-900/90 p-0.5 border border-white/10"
              role="group"
              aria-label="AI speed mode"
            >
              <button
                type="button"
                onClick={() => setSpeed('instant')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                  speed === 'instant'
                    ? 'bg-amber-400 text-emerald-950'
                    : 'text-emerald-100 hover:text-white'
                }`}
              >
                <Zap className="w-3 h-3" />
                <span>{uiLang === 'ur' ? 'فاسٹ' : uiLang === 'hi' ? 'फ़ास्ट' : 'Fast'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSpeed('detailed')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                  speed === 'detailed'
                    ? 'bg-amber-400 text-emerald-950'
                    : 'text-emerald-100 hover:text-white'
                }`}
              >
                <BookOpen className="w-3 h-3" />
                <span>{uiLang === 'ur' ? 'تفصیلی' : uiLang === 'hi' ? 'विस्तार' : 'Deep'}</span>
              </button>
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                aria-label={uiLang === 'ur' ? 'چیٹ صاف کریں' : uiLang === 'hi' ? 'चैट साफ़ करें' : 'Clear chat history'}
                title={uiLang === 'ur' ? 'نئی چیٹ' : uiLang === 'hi' ? 'नई चैट' : 'New Chat'}
                className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-emerald-100 hover:text-white transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={uiLang === 'ur' ? 'AI اسسٹنٹ بند کریں' : uiLang === 'hi' ? 'AI असिस्टेंट बंद करें' : 'Close AI Assistant'}
              className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-emerald-100 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 5 Specialty Mode Tabs */}
        <div className="bg-slate-50 border-b border-slate-200 px-2.5 sm:px-4 py-2 overflow-x-auto shrink-0">
          <div className="flex items-center gap-1.5 min-w-max">
            {AI_MODE_CONFIGS.map((cfg) => {
              const active = mode === cfg.id;
              const label =
                uiLang === 'ur' ? cfg.labelUr : uiLang === 'hi' ? cfg.labelHi : cfg.labelEn;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => setMode(cfg.id)}
                  className={`h-9 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
                    active
                      ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Conversation Area */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-3.5 bg-[#f8faf9]"
        >
          {messages.length === 0 ? (
            <div className="py-3 sm:py-5 space-y-4">
              <div className="text-center space-y-1.5 px-2">
                <p className="text-base sm:text-lg font-extrabold text-slate-900">
                  {uiLang === 'ur'
                    ? 'آج میں آپ کی کیا مدد کروں؟'
                    : uiLang === 'hi'
                      ? 'आज मैं आपकी क्या मदद करूँ?'
                      : 'How can I help you right now?'}
                </p>
                <p className="text-xs sm:text-[13px] text-slate-600 max-w-md mx-auto">
                  {uiLang === 'ur'
                    ? 'لکھ کر پوچھیں، بولیں، یا فوٹو / PDF / دستاویز اپلوڈ کر کے فوراً جواب پائیں اور فوٹو ایڈٹ کریں۔'
                    : uiLang === 'hi'
                      ? 'लिखकर पूछें, बोलें, या फ़ोटो / PDF / दस्तावेज़ अपलोड कर तुरंत जवाब पाएं व फ़ोटो एडिट करें।'
                      : 'Type, speak, or attach any photo, PDF, or text document for instant Q&A and photo editing.'}
                </p>
              </div>

              {/* 1-Tap Starter Prompts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {starterList.map((starter, idx) => (
                  <button
                    key={`${mode}-${idx}`}
                    type="button"
                    onClick={() => void sendMessage({ prompt: starter })}
                    dir={uiLang === 'ur' ? 'rtl' : 'ltr'}
                    className={`p-3 rounded-xl bg-white border border-slate-200/90 hover:border-emerald-600 hover:bg-emerald-50/40 text-slate-800 text-[13px] font-semibold leading-snug transition-all cursor-pointer shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${
                      uiLang === 'ur' ? 'text-right font-urdu' : 'text-left'
                    }`}
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              const isActiveStreamBubble =
                !isUser && isStreaming && index === messages.length - 1;

              if (isUser) {
                const userRtl = detectRtlText(msg.text);
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[86%] sm:max-w-[80%] rounded-2xl rounded-ee-sm bg-emerald-800 text-white px-3.5 py-2.5 shadow-xs space-y-2">
                      {msg.imagePreviewUrl && (
                        <img
                          src={msg.imagePreviewUrl}
                          alt={uiLang === 'ur' ? 'منسلک تصویر' : uiLang === 'hi' ? 'संलग्न फ़ोटो' : 'Attached photo'}
                          className="max-h-44 w-auto rounded-lg border border-white/20 object-contain bg-black/15"
                        />
                      )}
                      {!msg.imagePreviewUrl && msg.hasImage && (
                        <div className="text-[11px] font-semibold text-emerald-200 flex items-center gap-1">
                          <Camera className="w-3.5 h-3.5" />
                          <span>{uiLang === 'hi' ? 'फोटो संलग्न' : uiLang === 'ur' ? 'تصویر شامل' : 'Photo attached'}</span>
                        </div>
                      )}
                      {msg.documentMeta && (
                        <div className="rounded-lg bg-white/15 border border-white/20 px-2.5 py-1.5 flex items-center gap-2 text-xs">
                          <FileText className="w-4 h-4 text-amber-300 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-bold truncate">{msg.documentMeta.fileName}</p>
                            <p className="text-[10px] text-emerald-100/90 uppercase">
                              {msg.documentMeta.kind} · {formatBytesShort(msg.documentMeta.byteSize)}
                            </p>
                          </div>
                        </div>
                      )}
                      <p
                        dir={userRtl ? 'rtl' : 'ltr'}
                        className={`text-[14px] leading-relaxed whitespace-pre-wrap break-words ${
                          userRtl ? 'text-right font-urdu' : 'text-left'
                        }`}
                      >
                        {msg.text}
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex justify-start">
                  <div
                    className={`w-full sm:max-w-[92%] rounded-2xl rounded-es-sm px-3.5 sm:px-4 py-3 border shadow-xs ${
                      msg.isError
                        ? 'bg-red-50 border-red-200 text-red-900'
                        : 'bg-white border-slate-200/90'
                    }`}
                  >
                    {msg.text ? (
                      <FormattedAiText text={msg.text} isStreaming={isActiveStreamBubble} />
                    ) : (
                      <div className="flex items-center gap-2 py-1 text-emerald-800 text-xs font-bold">
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        <span>
                          {uiLang === 'ur'
                            ? 'جواب تیار ہو رہا ہے...'
                            : uiLang === 'hi'
                              ? 'तुरंत जवाब तैयार हो रहा है...'
                              : 'Thinking...'}
                        </span>
                      </div>
                    )}

                    {/* Action Footer on completed assistant replies */}
                    {!isActiveStreamBubble && msg.text && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                        {msg.isError && lastRequestPayload ? (
                          <button
                            type="button"
                            onClick={() =>
                              void sendMessage({
                                prompt: lastRequestPayload.prompt,
                                image: lastRequestPayload.image,
                                document: lastRequestPayload.document,
                                overrideMode: lastRequestPayload.mode,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-bold cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>{uiLang === 'ur' ? 'دوبارہ کوشش' : uiLang === 'hi' ? 'फिर कोशिश करें' : 'Retry'}</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleCopy(msg.id, msg.text)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                                  <span className="text-emerald-800">
                                    {uiLang === 'ur' ? 'کاپی ہو گیا' : uiLang === 'hi' ? 'कॉपी हुआ' : 'Copied'}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>{uiLang === 'ur' ? 'کاپی' : uiLang === 'hi' ? 'कॉपी' : 'Copy'}</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleShareWhatsApp(msg.text)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors cursor-pointer"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                              <span>{uiLang === 'ur' ? 'شیئر' : uiLang === 'hi' ? 'शेयर' : 'Share'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Notice / Voice Listening Banner */}
        {(noticeText || isListening) && (
          <div className="px-3.5 py-2 bg-emerald-50 border-t border-emerald-200/80 flex items-center justify-between gap-2 text-xs shrink-0">
            {isListening ? (
              <>
                <div className="flex items-center gap-2 text-emerald-900 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                  <span>
                    {uiLang === 'ur'
                      ? 'سن رہا ہے... اپنا سوال بولیں'
                      : uiLang === 'hi'
                        ? 'सुन रहा है... अपना सवाल बोलें'
                        : 'Listening... speak your question'}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {(['hi-IN', 'ur-IN', 'en-IN'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setVoiceLang(code);
                        stopVoiceListening();
                      }}
                      className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                        voiceLang === code
                          ? 'bg-emerald-800 text-white'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      {code === 'hi-IN' ? 'हिन्दी' : code === 'ur-IN' ? 'اردو' : 'EN'}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={stopVoiceListening}
                    className="ms-1 px-2 py-0.5 rounded bg-red-600 text-white font-bold cursor-pointer"
                  >
                    {uiLang === 'ur' ? 'روکیں' : uiLang === 'hi' ? 'रोकें' : 'Stop'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="text-amber-900 font-semibold">{noticeText}</span>
                <button
                  type="button"
                  onClick={() => setNoticeText(null)}
                  className="text-slate-600 hover:text-slate-900 font-bold cursor-pointer"
                >
                  ×
                </button>
              </>
            )}
          </div>
        )}

        {/* Attached Photo & Document Preview Strip */}
        {(attachedImage || attachedDocument) && (
          <div className="px-3.5 py-2 bg-slate-50 border-t border-slate-200 space-y-2 shrink-0">
            {attachedImage && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={attachedImage.dataUrl}
                    alt={uiLang === 'ur' ? 'تصویر کا پیش نظارہ' : uiLang === 'hi' ? 'फ़ोटो पूर्वावलोकन' : 'Preview'}
                    className="w-11 h-11 rounded-lg object-cover border border-slate-300 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{attachedImage.fileName}</p>
                    <p className="text-[11px] text-emerald-700 font-semibold">
                      {uiLang === 'ur'
                        ? 'فوٹو تیار ہے — ایڈٹ کریں یا سوال لکھیں'
                        : uiLang === 'hi'
                          ? 'फ़ोटो तैयार है — एडिट करें या सवाल लिखें'
                          : 'Photo ready — edit or add a question'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsEditorOpen(true)}
                    className="min-h-[34px] px-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                    <span>{uiLang === 'ur' ? 'ایڈٹ' : uiLang === 'hi' ? 'एडिट' : 'Edit'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttachedImage(null)}
                    aria-label={uiLang === 'ur' ? 'فوٹو ہٹائیں' : uiLang === 'hi' ? 'फ़ोटो हटाएं' : 'Remove attached photo'}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-red-50 hover:text-red-700 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {attachedDocument && (
              <div className="flex items-center justify-between gap-2 bg-white border border-emerald-200/80 rounded-xl px-2.5 py-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0">
                    <FileText className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{attachedDocument.fileName}</p>
                    <p className="text-[11px] text-emerald-700 font-semibold uppercase">
                      {attachedDocument.kind} · {formatBytesShort(attachedDocument.byteSize)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedDocument(null)}
                  aria-label={uiLang === 'ur' ? 'دستاویز ہٹائیں' : uiLang === 'hi' ? 'दस्तावेज़ हटाएं' : 'Remove attached document'}
                  className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 hover:bg-red-50 hover:text-red-700 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Composer Input Bar */}
        <div className="bg-white border-t border-slate-200 px-2.5 sm:px-4 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] shrink-0">
          <input
            ref={filePickerRef}
            type="file"
            accept="image/*"
            onChange={(e) => void handlePhotoFileChange(e)}
            className="hidden"
          />
          <input
            ref={cameraPickerRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => void handlePhotoFileChange(e)}
            className="hidden"
          />
          <input
            ref={docPickerRef}
            type="file"
            accept=".pdf,.txt,.md,.markdown,.csv,application/pdf,text/plain,text/markdown,text/csv"
            onChange={(e) => void handleDocumentFileChange(e)}
            className="hidden"
          />

          <div className="flex items-end gap-1.5 sm:gap-2">
            {/* Attach PDF / Document Picker */}
            <button
              type="button"
              onClick={() => docPickerRef.current?.click()}
              disabled={isCompressingPhoto || isStreaming}
              aria-label={
                uiLang === 'ur'
                  ? 'PDF یا دستاویز منسلک کریں'
                  : uiLang === 'hi'
                    ? 'PDF या दस्तावेज़ संलग्न करें'
                    : 'Attach PDF or document'
              }
              title={
                uiLang === 'ur'
                  ? 'PDF / TXT / MD / CSV فائل'
                  : uiLang === 'hi'
                    ? 'PDF / TXT / MD / CSV फ़ाइल'
                    : 'Attach PDF / TXT / MD / CSV'
              }
              className="w-10 h-11 sm:w-11 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            {/* Gallery Photo Picker */}
            <button
              type="button"
              onClick={() => filePickerRef.current?.click()}
              disabled={isCompressingPhoto || isStreaming}
              aria-label={
                uiLang === 'ur'
                  ? 'گیلری سے فوٹو منتخب کریں'
                  : uiLang === 'hi'
                    ? 'गैलरी से फ़ोटो चुनें'
                    : 'Choose photo from gallery'
              }
              title={uiLang === 'ur' ? 'گیلری سے فوٹو' : uiLang === 'hi' ? 'गैलरी से फोटो' : 'Gallery Photo'}
              className="w-10 h-11 sm:w-11 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isCompressingPhoto ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <ImagePlus className="w-5 h-5" />
              )}
            </button>

            {/* Camera Capture */}
            <button
              type="button"
              onClick={() => cameraPickerRef.current?.click()}
              disabled={isCompressingPhoto || isStreaming}
              aria-label={
                uiLang === 'ur'
                  ? 'کیمرہ سے تصویر لیں'
                  : uiLang === 'hi'
                    ? 'कैमरे से फ़ोटो लें'
                    : 'Take photo with camera'
              }
              title={uiLang === 'ur' ? 'کیمرہ فوٹو' : uiLang === 'hi' ? 'कैमरा से फोटो' : 'Camera'}
              className="hidden sm:flex w-11 h-11 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Camera className="w-5 h-5" />
            </button>

            {/* Text Input */}
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              dir={detectRtlText(inputText) || uiLang === 'ur' ? 'rtl' : 'ltr'}
              placeholder={
                uiLang === 'ur'
                  ? 'اپنا سوال لکھیں...'
                  : uiLang === 'hi'
                    ? 'अपना सवाल लिखें...'
                    : 'Type your question...'
              }
              className="flex-1 min-h-[44px] max-h-28 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none text-[14px] text-slate-900 placeholder:text-slate-500 resize-none leading-snug"
            />

            {/* Voice Mic Button */}
            <button
              type="button"
              onClick={() => (isListening ? stopVoiceListening() : startVoiceListening())}
              disabled={isStreaming}
              aria-label={
                isListening
                  ? uiLang === 'ur' ? 'وائس بند کریں' : uiLang === 'hi' ? 'आवाज़ रोकें' : 'Stop voice input'
                  : uiLang === 'ur' ? 'بول کر پوچھیں' : uiLang === 'hi' ? 'बोलकर पूछें' : 'Start voice input'
              }
              className={`w-10 h-11 sm:w-11 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer disabled:opacity-50 ${
                isListening
                  ? 'bg-red-600 text-white shadow-sm animate-pulse'
                  : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Send OR Instant Stop Button */}
            {isStreaming ? (
              <button
                type="button"
                onClick={stopStreaming}
                aria-label={uiLang === 'ur' ? 'روکیں' : uiLang === 'hi' ? 'रोकें' : 'Stop generating'}
                className="w-11 h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shrink-0 shadow-xs transition-colors cursor-pointer"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void sendMessage()}
                disabled={!inputText.trim() && !attachedImage && !attachedDocument}
                aria-label={uiLang === 'ur' ? 'سوال بھیجیں' : uiLang === 'hi' ? 'सवाल भेजें' : 'Send question'}
                className="w-11 h-11 rounded-xl bg-emerald-800 hover:bg-emerald-900 active:scale-95 text-white flex items-center justify-center shrink-0 shadow-xs transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <SendHorizontal className={`w-5 h-5 ${uiLang === 'ur' ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* On-Device Photo Editor & Frame Studio Modal */}
      <AiImageEditorModal
        isOpen={isEditorOpen}
        sourceImage={attachedImage}
        language={uiLang}
        onClose={() => setIsEditorOpen(false)}
        onApply={(edited) => {
          setAttachedImage(edited);
          setIsEditorOpen(false);
          window.setTimeout(() => textareaRef.current?.focus(), 80);
        }}
      />
    </div>
  );
};
