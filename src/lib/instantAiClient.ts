export type AiAssistantMode = 'all' | 'islamic' | 'taqreer' | 'ctet' | 'translate_names';
export type AiSpeedMode = 'instant' | 'detailed';
export type AppUiLang = 'ur' | 'hi' | 'en';

export interface AiAttachedImage {
  dataUrl: string;
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  fileName: string;
}

export interface AiAttachedDocument {
  kind: 'pdf' | 'text';
  mimeType: 'application/pdf' | 'text/plain' | 'text/markdown' | 'text/csv';
  fileName: string;
  byteSize: number;
  base64?: string;
  textContent?: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode: AiAssistantMode;
  createdAt: number;
  /** Session-only preview URL (never saved to localStorage to protect quota) */
  imagePreviewUrl?: string;
  hasImage?: boolean;
  documentMeta?: {
    fileName: string;
    kind: 'pdf' | 'text';
    byteSize: number;
  };
  isError?: boolean;
}

const HISTORY_STORAGE_KEY = 'muawineen_instant_ai_history_v1';
const MAX_PERSISTED_MESSAGES = 24;

export function loadAiChatHistory(): AiChatMessage[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is AiChatMessage =>
          Boolean(m) &&
          typeof m.id === 'string' &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.text === 'string'
      )
      .slice(-MAX_PERSISTED_MESSAGES);
  } catch {
    return [];
  }
}

export function saveAiChatHistory(messages: AiChatMessage[]): void {
  try {
    const compact = messages
      .filter((m) => !m.isError && m.text.trim().length > 0)
      .slice(-MAX_PERSISTED_MESSAGES)
      .map(({ imagePreviewUrl: _omit, ...rest }) => rest);
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(compact));
  } catch {
    // Ignore storage quota / private mode issues
  }
}

export function clearAiChatHistory(): void {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Returns true if the text is predominantly Arabic/Urdu script so it renders cleanly in RTL Nastaleeq.
 */
export function detectRtlText(text: string): boolean {
  const rtlMatches = text.match(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g);
  const ltrMatches = text.match(/[A-Za-z\u0900-\u097F]/g);
  const rtlCount = rtlMatches ? rtlMatches.length : 0;
  const ltrCount = ltrMatches ? ltrMatches.length : 0;
  return rtlCount > 4 && rtlCount >= ltrCount;
}

/**
 * Compresses mobile/desktop photos on-device using an offscreen canvas (max 1024px JPEG @ 0.8)
 * so photo-based Q&A uploads in a fraction of a second even on mobile networks.
 */
export async function compressImageForAi(file: File): Promise<AiAttachedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected photo.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected photo.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Selected image could not be decoded.'));
    el.src = dataUrl;
  });

  const maxSide = 1024;
  let targetW = img.naturalWidth || img.width;
  let targetH = img.naturalHeight || img.height;
  if (targetW > maxSide || targetH > maxSide) {
    const ratio = Math.min(maxSide / targetW, maxSide / targetH);
    targetW = Math.max(1, Math.round(targetW * ratio));
    targetH = Math.max(1, Math.round(targetH * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image processing unavailable in this browser.');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
  const base64 = compressedDataUrl.replace(/^data:image\/jpeg;base64,/, '');

  return {
    dataUrl: compressedDataUrl,
    base64,
    mimeType: 'image/jpeg',
    fileName: file.name || 'photo.jpg',
  };
}

export function formatBytesShort(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const MAX_PDF_BYTES = 6 * 1024 * 1024;
const MAX_TEXT_DOC_BYTES = 1 * 1024 * 1024;

export async function processDocumentForAi(file: File): Promise<AiAttachedDocument> {
  const lowerName = (file.name || '').toLowerCase();
  const mime = (file.type || '').toLowerCase();

  const isPdf = mime === 'application/pdf' || lowerName.endsWith('.pdf');
  const isCsv = mime === 'text/csv' || lowerName.endsWith('.csv');
  const isMd = mime === 'text/markdown' || lowerName.endsWith('.md') || lowerName.endsWith('.markdown');
  const isTxt = mime === 'text/plain' || lowerName.endsWith('.txt');

  if (isPdf) {
    if (file.size > MAX_PDF_BYTES) {
      throw new Error('PDF is too large (max 6 MB).');
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Could not read PDF file.'));
      };
      reader.onerror = () => reject(new Error('Failed to read PDF file.'));
      reader.readAsDataURL(file);
    });
    const base64 = dataUrl.replace(/^data:application\/pdf;base64,/, '');
    return {
      kind: 'pdf',
      mimeType: 'application/pdf',
      fileName: file.name || 'document.pdf',
      byteSize: file.size,
      base64,
    };
  }

  if (isTxt || isMd || isCsv) {
    if (file.size > MAX_TEXT_DOC_BYTES) {
      throw new Error('Document is too large (max 1 MB for TXT/MD/CSV).');
    }
    const textContent = (await file.text()).trim().slice(0, 24000);
    if (!textContent) {
      throw new Error('The selected document is empty.');
    }
    return {
      kind: 'text',
      mimeType: isCsv ? 'text/csv' : isMd ? 'text/markdown' : 'text/plain',
      fileName: file.name || 'notes.txt',
      byteSize: file.size,
      textContent,
    };
  }

  throw new Error('Unsupported file format. Please choose a photo, PDF, TXT, MD, or CSV file.');
}

export interface StreamAiParams {
  prompt: string;
  mode: AiAssistantMode;
  speed: AiSpeedMode;
  lang: AppUiLang;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  image?: { mimeType: 'image/jpeg' | 'image/png' | 'image/webp'; data: string } | null;
  document?: AiAttachedDocument | null;
  signal?: AbortSignal;
  onDelta: (chunk: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export async function streamInstantAi(params: StreamAiParams): Promise<void> {
  const response = await fetch('/api/ai/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify({
      prompt: params.prompt,
      mode: params.mode,
      speed: params.speed,
      lang: params.lang,
      history: params.history,
      ...(params.image ? { image: params.image } : {}),
      ...(params.document ? { document: params.document } : {}),
    }),
    signal: params.signal,
  });

  if (!response.ok) {
    let errMsg = `AI service error (${response.status})`;
    try {
      const json = (await response.json()) as { error?: string };
      if (json?.error) errMsg = json.error;
    } catch {
      // keep default status error
    }
    params.onError(errMsg);
    return;
  }

  if (!response.body) {
    params.onError('Streaming response unavailable in this browser.');
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let finished = false;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split('\n\n');
      buffer = frames.pop() ?? '';

      for (const frame of frames) {
        const lines = frame.split('\n');
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const jsonStr = trimmed.slice(5).trim();
          if (!jsonStr) continue;
          try {
            const evt = JSON.parse(jsonStr) as {
              type?: string;
              text?: string;
              error?: string;
            };
            if (evt.type === 'delta' && typeof evt.text === 'string' && evt.text.length > 0) {
              params.onDelta(evt.text);
            } else if (evt.type === 'error') {
              finished = true;
              params.onError(evt.error || 'Could not complete AI response.');
              return;
            } else if (evt.type === 'done') {
              finished = true;
              params.onDone();
              return;
            }
          } catch {
            // ignore malformed partial frames
          }
        }
      }
    }

    if (!finished) {
      params.onDone();
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // ignore
    }
  }
}

export interface AiModeConfig {
  id: AiAssistantMode;
  labelUr: string;
  labelHi: string;
  labelEn: string;
  startersUr: string[];
  startersHi: string[];
  startersEn: string[];
}

export const AI_MODE_CONFIGS: AiModeConfig[] = [
  {
    id: 'all',
    labelUr: 'آل ان ون',
    labelHi: 'ऑल-इन-वन',
    labelEn: 'All-in-One',
    startersUr: [
      'سفر اور کاروبار میں برکت کی مسنون دعا بتائیں',
      'والدین کی خدمت پر 5 منٹ کی مختصر تقریر لکھیں',
      'CTET میں Piaget اور Vygotsky کا فرق آسان زبان میں سمجھائیں',
      'لڑکے اور لڑکی کے 8 خوبصورت اسلامی نام مع معنی بتائیں',
    ],
    startersHi: [
      'सफ़र और कारोबार में बरकत की मसनून दुआ बताएं',
      'माँ-बाप की ख़िदमत पर 5 मिनट की आसान तक़रीर लिखें',
      'CTET में Piaget और Vygotsky का अंतर सरल भाषा में समझाएं',
      'लड़के और लड़की के 8 खूबसूरत इस्लामी नाम और मायने बताएं',
    ],
    startersEn: [
      'Share an authentic Masnoon Dua for Barakah & travel',
      'Draft a 5-minute speech on Respecting Parents',
      'Explain Piaget vs Vygotsky clearly for CTET CDP',
      'Suggest 8 meaningful Islamic baby names for boys & girls',
    ],
  },
  {
    id: 'islamic',
    labelUr: 'اسلامی و دعا',
    labelHi: 'इस्लामी व दुआ',
    labelEn: 'Islamic & Dua',
    startersUr: [
      'نمازِ تہجد پڑھنے کا صحیح طریقہ اور فضیلت بتائیں',
      'صبح و شام کے مسنون اذکار مع ترجمہ لکھیں',
      'زکوٰۃ کا نصاب اور حساب نکالنے کا آسان طریقہ سمجھائیں',
      'مریض کی عیادت اور شفا کی مسنون دعا بتائیں',
    ],
    startersHi: [
      'तहज्जुद की नमाज़ का सही तरीका और फ़ज़ीलत बताएं',
      'सुबह-शाम के मसनून अज़कार और तर्जुमा लिखें',
      'ज़कात का निसाब और हिसाब निकालने का आसान तरीका बताएं',
      'बीमार के लिए शिफ़ा की मसनून दुआ बताएं',
    ],
    startersEn: [
      'How to pray Tahajjud and its virtues',
      'Morning and evening Masnoon Adhkar with meaning',
      'Simple guide to calculating Zakat Nisab',
      'Authentic Dua for visiting someone who is unwell',
    ],
  },
  {
    id: 'taqreer',
    labelUr: 'تقریر رائٹر',
    labelHi: 'तक़रीर राइटर',
    labelEn: 'Taqreer',
    startersUr: [
      'نماز کی اہمیت پر مؤثر 8 منٹ کی تقریر مع اشعار لکھیں',
      'رمضان المبارک کے استقبال پر خوبصورت بیان تیار کریں',
      'نوجوانوں اور تعلیم کی اہمیت پر اسٹیج تقریر لکھیں',
      'سیرت النبی ﷺ اور حسنِ اخلاق پر جامع تقریر لکھیں',
    ],
    startersHi: [
      'नमाज़ की अहमियत पर असरदार 8 मिनट की तक़रीर और शेर लिखें',
      'रमज़ान-उल-मुबारक के इस्तिक़बाल पर खूबसूरत बयान तैयार करें',
      'तालीम और नौजवानों की ज़िम्मेदारी पर स्टेज तक़रीर लिखें',
      'सीरत-उन-नबी ﷺ और अच्छे अख़लाक़ पर तक़रीर लिखें',
    ],
    startersEn: [
      'Write an impactful 8-min speech on Importance of Salah',
      'Prepare a welcoming Taqreer for Ramadan Mubarak',
      'Draft a stage speech on Education & Youth Character',
      'Write a Seerah speech on Noble Character (Husn-e-Akhlaq)',
    ],
  },
  {
    id: 'ctet',
    labelUr: 'CTET ٹیوٹر',
    labelHi: 'CTET ट्यूटर',
    labelEn: 'CTET Tutor',
    startersUr: [
      'NEP 2020 کے اہم نکات CTET پیپر 1 اور 2 کے لیے بتائیں',
      'NCF 2005 کے پانچ بنیادی اصول آسان زبان میں سمجھائیں',
      'Inclusive Education (شمولیتی تعلیم) پر 5 اہم CTET سوالات دیں',
      'بچوں کی زبان سیکھنے (Language Acquisition) پر Chomsky کا نظریہ سمجھائیں',
    ],
    startersHi: [
      'NEP 2020 के मुख्य बिंदु CTET पेपर 1 व 2 के लिए समझाएं',
      'NCF 2005 के पाँच मार्गदर्शक सिद्धांत आसान भाषा में बताएं',
      'समावेशी शिक्षा (Inclusive Education) पर 5 महत्वपूर्ण CTET प्रश्न दें',
      'Chomsky का भाषा विकास सिद्धांत (LAD) सरल उदाहरण से समझाएं',
    ],
    startersEn: [
      'Key NEP 2020 points frequently asked in CTET Paper 1 & 2',
      'Explain the 5 guiding principles of NCF 2005',
      'Give 5 high-yield CTET MCQs on Inclusive Education with answers',
      'Explain Chomsky’s Language Acquisition Device (LAD) simply',
    ],
  },
  {
    id: 'translate_names',
    labelUr: 'ترجمہ و نام',
    labelHi: 'अनुवाद व नाम',
    labelEn: 'Translate & Names',
    startersUr: [
      'لفظ "استقامت" اور "تزکیہ" کے لغوی معنی اور جملے بتائیں',
      'قرآن سے لڑکیوں کے 10 منفرد نام مع اردو و ہندی معنی لکھیں',
      'صحابہ کرام کے ناموں پر لڑکوں کے 10 خوبصورت نام بتائیں',
      'اس جملے کا اردو اور انگلش ترجمہ کریں: علم حاصل کرنا ہر انسان کا حق ہے',
    ],
    startersHi: [
      'शब्द "इस्तिक़ामत" और "तज़किया" का सही अर्थ व वाक्य प्रयोग बताएं',
      'क़ुरआन से लड़कियों के 10 सुंदर नाम हिंदी व उर्दू अर्थ सहित लिखें',
      'सहाबा के नामों पर लड़कों के 10 बेहतरीन इस्लामी नाम बताएं',
      'उर्दू व इंग्लिश में अनुवाद करें: इल्म हासिल करना हर इंसान की ज़िम्मेदारी है',
    ],
    startersEn: [
      'Meaning and usage of Urdu words "Istiqamat" and "Tazkiyah"',
      '10 unique Qur’anic baby girl names with authentic meanings',
      '10 noble Islamic baby boy names inspired by Sahaba',
      'Translate into natural Urdu & Hindi: Seeking knowledge illuminates the heart',
    ],
  },
];
