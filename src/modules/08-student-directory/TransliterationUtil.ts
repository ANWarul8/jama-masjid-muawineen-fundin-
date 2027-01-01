/**
 * Student Directory Module (08) — Multilingual Transliteration & Local Storage Layer.
 * Supports Roman Urdu ('roman'), Urdu Nastaliq RTL ('ur'), Hindi ('hi'), and English ('en').
 * Non-destructively preserves the 'QURAAN SHAREEF' batch and all student records in localStorage.
 */

export type DirectoryScript = 'roman' | 'ur' | 'hi' | 'en';

export type ColumnFieldType = 'text' | 'tel' | 'batch';

export interface DirectoryColumn {
  id: string;
  label: string;
  labels?: Partial<Record<DirectoryScript, string>>;
  type: ColumnFieldType;
  protected?: boolean;
  visible?: boolean;
}

export interface StudentRecord {
  id: string;
  batch: string;
  fields: Record<string, string>;
  updatedAt: string;
}

export interface DirectoryAuthRecord {
  username: string;
  /** Encoded verifier so changed passwords are not stored in raw plaintext */
  passwordHash: string;
  salt: string;
  isDefault: boolean;
  updatedAt: string;
}

export const DEFAULT_BATCH_NAME = 'QURAAN SHAREEF';
export const DEFAULT_AUTH_ID = 'admin';
export const DEFAULT_AUTH_PASSWORD = '1234';

export const STORAGE_KEYS = {
  columns: 'muawineen_student_dir_columns_v1',
  students: 'muawineen_student_dir_records_v1',
  batches: 'muawineen_student_dir_batches_v1',
  script: 'muawineen_student_dir_script_v1',
  auth: 'muawineen_student_dir_auth_v1',
  instituteTitles: 'muawineen_student_dir_institute_titles_v1',
  trash: 'muawineen_student_dir_trash_v1',
  session: 'muawineen_student_dir_session_v1',
} as const;

export interface TrashedStudentRecord extends StudentRecord {
  deletedAt: string;
}

export const DEFAULT_INSTITUTE_TITLES: Record<DirectoryScript, string> = {
  en: 'Maktabat-ul-Islamia Imdadia',
  hi: 'मकतबत-उल-इस्लामिया इमदादिया',
  roman: 'Maktabat-ul-Islamia Imdadia',
  ur: 'مکتبۃ الاسلامیہ امدادیہ',
};

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_FIELD_LEN = 240;

export const DEFAULT_COLUMNS: DirectoryColumn[] = [
  {
    id: 'name',
    label: 'Student Name',
    labels: {
      roman: 'Talib-e-Ilm ka Naam',
      ur: 'طالبِ علم کا نام',
      hi: 'छात्र का नाम',
      en: 'Student Name',
    },
    type: 'text',
    protected: true,
    visible: true,
  },
  {
    id: 'fatherName',
    label: "Father's Name",
    labels: {
      roman: 'Walid ka Naam',
      ur: 'والد کا نام',
      hi: 'पिता का नाम',
      en: "Father's Name",
    },
    type: 'text',
    protected: false,
    visible: true,
  },
  {
    id: 'mobile',
    label: 'Mobile Number',
    labels: {
      roman: 'Mobile Number',
      ur: 'موبائل نمبر',
      hi: 'मोबाइल नंबर',
      en: 'Mobile Number',
    },
    type: 'tel',
    protected: false,
    visible: true,
  },
  {
    id: 'batch',
    label: 'Batch / Group',
    labels: {
      roman: 'Batch / Jamaat',
      ur: 'بیچ / جماعت',
      hi: 'बैच / समूह',
      en: 'Batch / Group',
    },
    type: 'batch',
    protected: true,
    visible: true,
  },
  {
    id: 'progress',
    label: 'Lesson / Para',
    labels: {
      roman: 'Sabaq / Para',
      ur: 'سبق / پارہ',
      hi: 'सबक़ / पारा',
      en: 'Lesson / Para',
    },
    type: 'text',
    protected: false,
    visible: true,
  },
];

export const SCRIPT_OPTIONS: Array<{
  id: DirectoryScript;
  label: string;
  dir: 'ltr' | 'rtl';
}> = [
  { id: 'roman', label: 'Roman Urdu', dir: 'ltr' },
  { id: 'ur', label: 'اردو (RTL)', dir: 'rtl' },
  { id: 'hi', label: 'हिन्दी', dir: 'ltr' },
  { id: 'en', label: 'English', dir: 'ltr' },
];

export function isRtlScript(script: DirectoryScript): boolean {
  return script === 'ur';
}

export function sanitizeCellText(value: unknown, maxLen = MAX_FIELD_LEN): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, maxLen);
}

export function normalizeBatchName(value: unknown): string {
  const cleaned = sanitizeCellText(value, 80).trim();
  if (!cleaned) return DEFAULT_BATCH_NAME;
  if (cleaned.toUpperCase() === DEFAULT_BATCH_NAME) return DEFAULT_BATCH_NAME;
  return cleaned;
}

// ── Curated Islamic & South Asian Name / Batch Dictionary ──
interface DictEntry {
  roman: string;
  ur: string;
  hi: string;
  en: string;
}

const PHRASE_DICT: DictEntry[] = [
  { roman: 'Quraan Shareef', ur: 'قرآن شریف', hi: 'क़ुरआन शरीफ़', en: 'QURAAN SHAREEF' },
  { roman: 'Quran Sharif', ur: 'قرآن شریف', hi: 'क़ुरआन शरीफ़', en: 'QURAAN SHAREEF' },
  { roman: 'Hifz-e-Quran', ur: 'حفظِ قرآن', hi: 'हिफ़्ज़-ए-क़ुरआन', en: 'Hifz-e-Quran' },
  { roman: 'Nazra Quran', ur: 'ناظرہ قرآن', hi: 'नाज़िरा क़ुरआन', en: 'Nazra Quran' },
  { roman: 'Qaida Noorani', ur: 'نورانی قاعدہ', hi: 'नूरानी क़ायदा', en: 'Noorani Qaida' },
  { roman: 'Noorani Qaida', ur: 'نورانی قاعدہ', hi: 'नूरानी क़ायदा', en: 'Noorani Qaida' },
  { roman: 'Alimiyat', ur: 'عالمیت', hi: 'आलिमियत', en: 'Alimiyat' },
];

const WORD_DICT: DictEntry[] = [
  { roman: 'Mohammad', ur: 'محمد', hi: 'मोहम्मद', en: 'Mohammad' },
  { roman: 'Muhammad', ur: 'محمد', hi: 'मुहम्मद', en: 'Muhammad' },
  { roman: 'Mohammed', ur: 'محمد', hi: 'मोहम्मद', en: 'Mohammed' },
  { roman: 'Ahmed', ur: 'احمد', hi: 'अहमद', en: 'Ahmed' },
  { roman: 'Ahmad', ur: 'احمد', hi: 'अहमद', en: 'Ahmad' },
  { roman: 'Ali', ur: 'علی', hi: 'अली', en: 'Ali' },
  { roman: 'Abdullah', ur: 'عبداللہ', hi: 'अब्दुल्लाह', en: 'Abdullah' },
  { roman: 'Abdul', ur: 'عبدال', hi: 'अब्दुल', en: 'Abdul' },
  { roman: 'Rahman', ur: 'رحمان', hi: 'रहमान', en: 'Rahman' },
  { roman: 'Rehman', ur: 'رحمان', hi: 'रहमान', en: 'Rehman' },
  { roman: 'Rahim', ur: 'رحیم', hi: 'रहीम', en: 'Rahim' },
  { roman: 'Karim', ur: 'کریم', hi: 'करीम', en: 'Karim' },
  { roman: 'Qari', ur: 'قاری', hi: 'क़ारी', en: 'Qari' },
  { roman: 'Hafiz', ur: 'حافظ', hi: 'हाफ़िज़', en: 'Hafiz' },
  { roman: 'Maulana', ur: 'مولانا', hi: 'मौलाना', en: 'Maulana' },
  { roman: 'Mufti', ur: 'مفتی', hi: 'मुफ़्ती', en: 'Mufti' },
  { roman: 'Umar', ur: 'عمر', hi: 'उमर', en: 'Umar' },
  { roman: 'Usman', ur: 'عثمان', hi: 'उस्मान', en: 'Usman' },
  { roman: 'Abu', ur: 'ابو', hi: 'अबू', en: 'Abu' },
  { roman: 'Bakr', ur: 'بکر', hi: 'बक्र', en: 'Bakr' },
  { roman: 'Bilal', ur: 'بلال', hi: 'बिलाल', en: 'Bilal' },
  { roman: 'Hassan', ur: 'حسن', hi: 'हसन', en: 'Hassan' },
  { roman: 'Hasan', ur: 'حسن', hi: 'हसन', en: 'Hasan' },
  { roman: 'Hussain', ur: 'حسین', hi: 'हुसैन', en: 'Hussain' },
  { roman: 'Husain', ur: 'حسین', hi: 'हुसैन', en: 'Husain' },
  { roman: 'Zaid', ur: 'زید', hi: 'ज़ैद', en: 'Zaid' },
  { roman: 'Zainab', ur: 'زینب', hi: 'ज़ैनब', en: 'Zainab' },
  { roman: 'Ayesha', ur: 'عائشہ', hi: 'आयशा', en: 'Ayesha' },
  { roman: 'Fatima', ur: 'فاطمہ', hi: 'फ़ातिमा', en: 'Fatima' },
  { roman: 'Amina', ur: 'آمنہ', hi: 'आमिना', en: 'Amina' },
  { roman: 'Maryam', ur: 'مریم', hi: 'मरयम', en: 'Maryam' },
  { roman: 'Khadija', ur: 'خدیجہ', hi: 'ख़दीजा', en: 'Khadija' },
  { roman: 'Ibrahim', ur: 'ابراہیم', hi: 'इब्राहीम', en: 'Ibrahim' },
  { roman: 'Ismail', ur: 'اسماعیل', hi: 'इस्माईल', en: 'Ismail' },
  { roman: 'Yusuf', ur: 'یوسف', hi: 'यूसुफ़', en: 'Yusuf' },
  { roman: 'Musa', ur: 'موسیٰ', hi: 'मूसा', en: 'Musa' },
  { roman: 'Isa', ur: 'عیسیٰ', hi: 'ईसा', en: 'Isa' },
  { roman: 'Imran', ur: 'عمران', hi: 'इमरान', en: 'Imran' },
  { roman: 'Irfan', ur: 'عرفان', hi: 'इरफ़ान', en: 'Irfan' },
  { roman: 'Salman', ur: 'سلمان', hi: 'सलमान', en: 'Salman' },
  { roman: 'Anwar', ur: 'انور', hi: 'अनवर', en: 'Anwar' },
  { roman: 'Tariq', ur: 'طارق', hi: 'तारिक़', en: 'Tariq' },
  { roman: 'Khalid', ur: 'خالد', hi: 'ख़ालिद', en: 'Khalid' },
  { roman: 'Faisal', ur: 'فیصل', hi: 'फ़ैसल', en: 'Faisal' },
  { roman: 'Farhan', ur: 'فرحان', hi: 'फ़रहान', en: 'Farhan' },
  { roman: 'Nadeem', ur: 'ندیم', hi: 'नदीम', en: 'Nadeem' },
  { roman: 'Rashid', ur: 'راشد', hi: 'राशिद', en: 'Rashid' },
  { roman: 'Sajid', ur: 'ساجد', hi: 'साजिद', en: 'Sajid' },
  { roman: 'Saeed', ur: 'سعید', hi: 'सईद', en: 'Saeed' },
  { roman: 'Shahid', ur: 'شاہد', hi: 'शाहिद', en: 'Shahid' },
  { roman: 'Nasir', ur: 'ناصر', hi: 'नासिर', en: 'Nasir' },
  { roman: 'Zubair', ur: 'زبیر', hi: 'ज़ुबैर', en: 'Zubair' },
  { roman: 'Saad', ur: 'سعد', hi: 'सअद', en: 'Saad' },
  { roman: 'Hamza', ur: 'حمزہ', hi: 'हमज़ा', en: 'Hamza' },
  { roman: 'Talha', ur: 'طلحہ', hi: 'तलहा', en: 'Talha' },
  { roman: 'Huzaifa', ur: 'حذیفہ', hi: 'हुज़ैफ़ा', en: 'Huzaifa' },
  { roman: 'Arif', ur: 'عارف', hi: 'आरिफ़', en: 'Arif' },
  { roman: 'Aslam', ur: 'اسلم', hi: 'असलम', en: 'Aslam' },
  { roman: 'Azhar', ur: 'اظہر', hi: 'अज़हर', en: 'Azhar' },
  { roman: 'Raza', ur: 'رضا', hi: 'रज़ा', en: 'Raza' },
  { roman: 'Noor', ur: 'نور', hi: 'नूर', en: 'Noor' },
  { roman: 'Khan', ur: 'خان', hi: 'ख़ान', en: 'Khan' },
  { roman: 'Ansari', ur: 'انصاری', hi: 'अंसारी', en: 'Ansari' },
  { roman: 'Qureshi', ur: 'قریشی', hi: 'क़ुरैशी', en: 'Qureshi' },
  { roman: 'Siddiqui', ur: 'صدیقی', hi: 'सिद्दीक़ी', en: 'Siddiqui' },
  { roman: 'Shaikh', ur: 'شیخ', hi: 'शेख़', en: 'Shaikh' },
  { roman: 'Sheikh', ur: 'شیخ', hi: 'शेख़', en: 'Sheikh' },
  { roman: 'Syed', ur: 'سید', hi: 'सैयद', en: 'Syed' },
  { roman: 'Sayyed', ur: 'سید', hi: 'सैयद', en: 'Sayyed' },
  { roman: 'Alam', ur: 'عالم', hi: 'आलम', en: 'Alam' },
  { roman: 'Para', ur: 'پارہ', hi: 'पारा', en: 'Para' },
  { roman: 'Surah', ur: 'سورہ', hi: 'सूरह', en: 'Surah' },
  { roman: 'Sabaq', ur: 'سبق', hi: 'सबक़', en: 'Lesson' },
  { roman: 'Qaida', ur: 'قاعدہ', hi: 'क़ायदा', en: 'Qaida' },
  { roman: 'Quraan', ur: 'قرآن', hi: 'क़ुरआन', en: 'QURAAN' },
  { roman: 'Shareef', ur: 'شریف', hi: 'शरीफ़', en: 'SHAREEF' },
  { roman: 'Batch', ur: 'بیچ', hi: 'बैच', en: 'Batch' },
  { roman: 'Group', ur: 'گروپ', hi: 'समूह', en: 'Group' },
  { roman: 'Amma', ur: 'عمہ', hi: 'अम्मा', en: 'Amma' },
  { roman: 'Juz', ur: 'جزء', hi: 'जुज़', en: 'Juz' },
];

const LOOKUP_MAP = new Map<string, DictEntry>();
for (const entry of WORD_DICT) {
  LOOKUP_MAP.set(entry.roman.toLowerCase(), entry);
  LOOKUP_MAP.set(entry.en.toLowerCase(), entry);
  LOOKUP_MAP.set(entry.ur, entry);
  LOOKUP_MAP.set(entry.hi, entry);
}

const LATIN_TO_URDU_DIGRAPHS: Array<[string, string]> = [
  ['kh', 'خ'],
  ['gh', 'غ'],
  ['sh', 'ش'],
  ['ch', 'چ'],
  ['th', 'تھ'],
  ['ph', 'پھ'],
  ['bh', 'بھ'],
  ['dh', 'دھ'],
  ['zh', 'ژ'],
  ['aa', 'ا'],
  ['ee', 'ی'],
  ['oo', 'و'],
  ['ai', 'ے'],
  ['au', 'و'],
  ['qu', 'ق'],
];

const LATIN_TO_URDU_SINGLE: Record<string, string> = {
  a: 'ا',
  b: 'ب',
  c: 'ک',
  d: 'د',
  e: 'ی',
  f: 'ف',
  g: 'گ',
  h: 'ہ',
  i: 'ی',
  j: 'ج',
  k: 'ک',
  l: 'ل',
  m: 'م',
  n: 'ن',
  o: 'و',
  p: 'پ',
  q: 'ق',
  r: 'ر',
  s: 'س',
  t: 'ت',
  u: 'و',
  v: 'و',
  w: 'و',
  x: 'کس',
  y: 'ی',
  z: 'ز',
};

const LATIN_TO_HINDI_DIGRAPHS: Array<[string, string]> = [
  ['kh', 'ख'],
  ['gh', 'घ'],
  ['sh', 'श'],
  ['ch', 'च'],
  ['th', 'थ'],
  ['ph', 'फ'],
  ['bh', 'भ'],
  ['dh', 'ध'],
  ['aa', 'ा'],
  ['ee', 'ी'],
  ['oo', 'ू'],
  ['ai', 'ै'],
  ['au', 'ौ'],
  ['qu', 'क़ु'],
];

const LATIN_TO_HINDI_SINGLE: Record<string, string> = {
  a: 'अ',
  b: 'ब',
  c: 'क',
  d: 'द',
  e: 'े',
  f: 'फ़',
  g: 'ग',
  h: 'ह',
  i: 'ि',
  j: 'ज',
  k: 'क',
  l: 'ल',
  m: 'म',
  n: 'न',
  o: 'ो',
  p: 'प',
  q: 'क़',
  r: 'र',
  s: 'स',
  t: 'त',
  u: 'ु',
  v: 'व',
  w: 'व',
  x: 'क्स',
  y: 'य',
  z: 'ज़',
};

const URDU_TO_LATIN: Record<string, string> = {
  ا: 'a',
  آ: 'aa',
  ب: 'b',
  پ: 'p',
  ت: 't',
  ٹ: 't',
  ث: 's',
  ج: 'j',
  چ: 'ch',
  ح: 'h',
  خ: 'kh',
  د: 'd',
  ڈ: 'd',
  ذ: 'z',
  ر: 'r',
  ڑ: 'r',
  ز: 'z',
  ژ: 'zh',
  س: 's',
  ش: 'sh',
  ص: 's',
  ض: 'z',
  ط: 't',
  ظ: 'z',
  ع: 'a',
  غ: 'gh',
  ف: 'f',
  ق: 'q',
  ک: 'k',
  گ: 'g',
  ل: 'l',
  م: 'm',
  ن: 'n',
  ں: 'n',
  و: 'o',
  ہ: 'h',
  ھ: 'h',
  ی: 'i',
  ے: 'e',
  ئ: 'y',
  ء: '',
};

const HINDI_TO_LATIN: Record<string, string> = {
  अ: 'a',
  आ: 'aa',
  इ: 'i',
  ई: 'ee',
  उ: 'u',
  ऊ: 'oo',
  ए: 'e',
  ऐ: 'ai',
  ओ: 'o',
  औ: 'au',
  क: 'k',
  ख: 'kh',
  ग: 'g',
  घ: 'gh',
  च: 'ch',
  छ: 'chh',
  ज: 'j',
  झ: 'jh',
  ट: 't',
  ठ: 'th',
  ड: 'd',
  ढ: 'dh',
  ण: 'n',
  त: 't',
  थ: 'th',
  द: 'd',
  ध: 'dh',
  न: 'n',
  प: 'p',
  फ: 'ph',
  ब: 'b',
  भ: 'bh',
  म: 'm',
  य: 'y',
  र: 'r',
  ल: 'l',
  व: 'v',
  श: 'sh',
  ष: 'sh',
  स: 's',
  ह: 'h',
  'ा': 'a',
  'ि': 'i',
  'ी': 'ee',
  'ु': 'u',
  'ू': 'oo',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ं': 'n',
  '्': '',
  '़': '',
};

function hasUrduScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function hasHindiScript(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

function latinToUrduWord(word: string): string {
  const lower = word.toLowerCase();
  let out = '';
  let i = 0;
  while (i < lower.length) {
    const pair = lower.slice(i, i + 2);
    const match = LATIN_TO_URDU_DIGRAPHS.find(([k]) => k === pair);
    if (match) {
      out += match[1];
      i += 2;
      continue;
    }
    const ch = lower[i];
    out += LATIN_TO_URDU_SINGLE[ch] ?? ch;
    i += 1;
  }
  return out;
}

function latinToHindiWord(word: string): string {
  const lower = word.toLowerCase();
  let out = '';
  let i = 0;
  while (i < lower.length) {
    const pair = lower.slice(i, i + 2);
    const match = LATIN_TO_HINDI_DIGRAPHS.find(([k]) => k === pair);
    if (match) {
      out += match[1];
      i += 2;
      continue;
    }
    const ch = lower[i];
    if (ch === 'a' && i > 0 && i < lower.length - 1) {
      out += 'ा';
    } else {
      out += LATIN_TO_HINDI_SINGLE[ch] ?? ch;
    }
    i += 1;
  }
  return out;
}

function scriptToLatinWord(word: string): string {
  if (hasUrduScript(word)) {
    return Array.from(word)
      .map((ch) => URDU_TO_LATIN[ch] ?? ch)
      .join('');
  }
  if (hasHindiScript(word)) {
    return Array.from(word)
      .map((ch) => HINDI_TO_LATIN[ch] ?? ch)
      .join('');
  }
  return word;
}

/**
 * Transliterates a student name, father's name, batch title, or text snippet into
 * the requested script while preserving numbers/phone strings verbatim.
 */
export function transliterateText(value: string, target: DirectoryScript): string {
  const raw = sanitizeCellText(value, MAX_FIELD_LEN);
  if (!raw.trim()) return raw;
  // Preserve pure phone numbers, codes, or numeric progress strings as-is
  if (/^[+\d\s\-()/.,#:]+$/.test(raw.trim())) return raw;

  const trimmed = raw.trim();
  const lowerTrimmed = trimmed.toLowerCase();
  const phraseMatch = PHRASE_DICT.find(
    (p) =>
      p.roman.toLowerCase() === lowerTrimmed ||
      p.en.toLowerCase() === lowerTrimmed ||
      p.ur === trimmed ||
      p.hi === trimmed
  );
  if (phraseMatch) return phraseMatch[target];

  if (target === 'en') {
    if (!hasUrduScript(raw) && !hasHindiScript(raw)) return raw;
  }
  if (target === 'ur' && hasUrduScript(raw) && !/[a-zA-Z]/.test(raw)) return raw;
  if (target === 'hi' && hasHindiScript(raw) && !/[a-zA-Z]/.test(raw)) return raw;

  const tokens = raw.split(/(\s+|[·,/\-()])/);
  return tokens
    .map((tok) => {
      if (!tok || /^(\s+|[·,/\-()]|\d+)$/.test(tok)) return tok;
      const entry = LOOKUP_MAP.get(tok.toLowerCase()) || LOOKUP_MAP.get(tok);
      if (entry) {
        if (target === 'roman') return entry.roman;
        if (target === 'ur') return entry.ur;
        if (target === 'hi') return entry.hi;
        return tok === tok.toUpperCase() && tok.length > 1
          ? entry.en.toUpperCase()
          : entry.en;
      }

      const latinBase = scriptToLatinWord(tok);
      if (target === 'ur') return latinToUrduWord(latinBase);
      if (target === 'hi') return latinToHindiWord(latinBase);
      if (target === 'roman' || target === 'en') {
        if (hasUrduScript(tok) || hasHindiScript(tok)) {
          return latinBase.charAt(0).toUpperCase() + latinBase.slice(1);
        }
        return tok;
      }
      return tok;
    })
    .join('');
}

export function getColumnDisplayLabel(col: DirectoryColumn, script: DirectoryScript): string {
  if (col.labels && col.labels[script]) {
    return col.labels[script] as string;
  }
  return transliterateText(col.label, script);
}

// ── Non-Destructive localStorage Persistence ──
export function loadDirectoryScript(): DirectoryScript {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.script);
    if (saved === 'roman' || saved === 'ur' || saved === 'hi' || saved === 'en') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'roman';
}

export function saveDirectoryScript(script: DirectoryScript): void {
  try {
    localStorage.setItem(STORAGE_KEYS.script, script);
  } catch {
    // ignore storage errors
  }
}

export function loadColumns(): DirectoryColumn[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.columns);
    if (!raw) return DEFAULT_COLUMNS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_COLUMNS;
    const safeCols: DirectoryColumn[] = [];
    const seen = new Set<string>();
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Partial<DirectoryColumn>;
      const id = sanitizeCellText(obj.id, 48).replace(/[^a-zA-Z0-9_-]/g, '');
      const label = sanitizeCellText(obj.label, 64).trim();
      if (!id || !label || FORBIDDEN_KEYS.has(id) || seen.has(id)) continue;
      seen.add(id);
      const colType: ColumnFieldType =
        obj.type === 'tel' || obj.type === 'batch' ? obj.type : 'text';
      safeCols.push({
        id,
        label,
        labels: obj.labels && typeof obj.labels === 'object' ? obj.labels : undefined,
        type: colType,
        protected: Boolean(obj.protected || id === 'name' || id === 'batch'),
        visible: obj.visible !== false,
      });
    }
    // Always guarantee core Name and Batch columns remain intact
    if (!seen.has('name')) safeCols.unshift(DEFAULT_COLUMNS[0]);
    if (!seen.has('batch')) safeCols.push(DEFAULT_COLUMNS[3]);
    return safeCols.length > 0 ? safeCols : DEFAULT_COLUMNS;
  } catch {
    return DEFAULT_COLUMNS;
  }
}

export function saveColumns(columns: DirectoryColumn[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.columns, JSON.stringify(columns));
  } catch {
    // ignore storage errors
  }
}

export function loadStudents(): StudentRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.students);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const records: StudentRecord[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Partial<StudentRecord>;
      const id = sanitizeCellText(obj.id, 64).trim();
      if (!id) continue;
      const safeFields: Record<string, string> = {};
      if (obj.fields && typeof obj.fields === 'object') {
        for (const [k, v] of Object.entries(obj.fields)) {
          if (FORBIDDEN_KEYS.has(k)) continue;
          const cleanKey = sanitizeCellText(k, 48).replace(/[^a-zA-Z0-9_-]/g, '');
          if (!cleanKey) continue;
          safeFields[cleanKey] = sanitizeCellText(v);
        }
      }
      const batch = normalizeBatchName(obj.batch || safeFields.batch);
      safeFields.batch = batch;
      records.push({
        id,
        batch,
        fields: safeFields,
        updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
      });
    }
    return records;
  } catch {
    return [];
  }
}

export function saveStudents(students: StudentRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(students));
  } catch {
    // ignore storage errors
  }
}

export function loadBatches(students: StudentRecord[]): string[] {
  const batchSet = new Set<string>();
  let loadedFromStorage = false;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.batches);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.length > 0) {
        loadedFromStorage = true;
        for (const b of parsed) {
          const clean = sanitizeCellText(b, 80).trim();
          if (clean) batchSet.add(clean);
        }
      }
    }
  } catch {
    // ignore
  }
  for (const s of students) {
    const studentBatch = sanitizeCellText(s.batch || s.fields.batch, 80).trim();
    if (studentBatch) batchSet.add(studentBatch);
  }
  if (!loadedFromStorage && batchSet.size === 0) {
    batchSet.add(DEFAULT_BATCH_NAME);
  }
  return Array.from(batchSet);
}

export function saveBatches(batches: string[]): void {
  try {
    const unique = Array.from(
      new Set(
        batches
          .map((b) => sanitizeCellText(b, 80).trim())
          .filter(Boolean)
      )
    );
    localStorage.setItem(
      STORAGE_KEYS.batches,
      JSON.stringify(unique.length > 0 ? unique : [DEFAULT_BATCH_NAME])
    );
  } catch {
    // ignore storage errors
  }
}

export function loadInstituteTitles(): Record<DirectoryScript, string> {
  const result: Record<DirectoryScript, string> = { ...DEFAULT_INSTITUTE_TITLES };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.instituteTitles);
    if (!raw) return result;
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      const obj = parsed as Partial<Record<DirectoryScript, unknown>>;
      for (const key of ['en', 'hi', 'roman', 'ur'] as const) {
        const val = typeof obj[key] === 'string' ? sanitizeCellText(obj[key], 120).trim() : '';
        if (val) result[key] = val;
      }
    }
  } catch {
    // ignore storage errors and fall back to defaults
  }
  return result;
}

export function saveInstituteTitles(titles: Record<DirectoryScript, string>): void {
  try {
    const safe: Record<DirectoryScript, string> = {
      en: sanitizeCellText(titles.en, 120).trim() || DEFAULT_INSTITUTE_TITLES.en,
      hi: sanitizeCellText(titles.hi, 120).trim() || DEFAULT_INSTITUTE_TITLES.hi,
      roman: sanitizeCellText(titles.roman, 120).trim() || DEFAULT_INSTITUTE_TITLES.roman,
      ur: sanitizeCellText(titles.ur, 120).trim() || DEFAULT_INSTITUTE_TITLES.ur,
    };
    localStorage.setItem(STORAGE_KEYS.instituteTitles, JSON.stringify(safe));
  } catch {
    // ignore storage errors
  }
}

export function loadTrashedStudents(): TrashedStudentRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.trash);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const records: TrashedStudentRecord[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Partial<TrashedStudentRecord>;
      const id = sanitizeCellText(obj.id, 64).trim();
      if (!id) continue;
      const safeFields: Record<string, string> = {};
      if (obj.fields && typeof obj.fields === 'object') {
        for (const [k, v] of Object.entries(obj.fields)) {
          if (FORBIDDEN_KEYS.has(k)) continue;
          const cleanKey = sanitizeCellText(k, 48).replace(/[^a-zA-Z0-9_-]/g, '');
          if (!cleanKey) continue;
          safeFields[cleanKey] = sanitizeCellText(v);
        }
      }
      const batch = normalizeBatchName(obj.batch || safeFields.batch);
      safeFields.batch = batch;
      records.push({
        id,
        batch,
        fields: safeFields,
        updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
        deletedAt: typeof obj.deletedAt === 'string' ? obj.deletedAt : new Date().toISOString(),
      });
    }
    return records;
  } catch {
    return [];
  }
}

export function saveTrashedStudents(records: TrashedStudentRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.trash, JSON.stringify(records));
  } catch {
    // ignore storage errors
  }
}

export function loadLoginSession(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.session);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { active?: unknown; username?: unknown };
    return parsed?.active === true && typeof parsed.username === 'string' && parsed.username.length > 0;
  } catch {
    return false;
  }
}

export function saveLoginSession(active: boolean, username?: string): void {
  try {
    if (!active) {
      localStorage.removeItem(STORAGE_KEYS.session);
      return;
    }
    localStorage.setItem(
      STORAGE_KEYS.session,
      JSON.stringify({
        active: true,
        username: sanitizeCellText(username || DEFAULT_AUTH_ID, 64).trim() || DEFAULT_AUTH_ID,
        signedInAt: new Date().toISOString(),
      })
    );
  } catch {
    // ignore storage errors
  }
}

// ── Client-Side Privacy Gate Credential Helpers (Salted SHA-256 with Sync Fallback) ──
function simpleFallbackHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fb-${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const payload = `${salt}:${password}`;
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = new TextEncoder().encode(payload);
      const digest = await crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fall through to deterministic fallback
  }
  return simpleFallbackHash(payload);
}

function generateSalt(): string {
  try {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const arr = new Uint8Array(12);
      crypto.getRandomValues(arr);
      return Array.from(arr)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // ignore
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
}

export async function loadAuthRecord(): Promise<DirectoryAuthRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.auth);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DirectoryAuthRecord>;
      if (
        typeof parsed.username === 'string' &&
        parsed.username.trim() &&
        typeof parsed.passwordHash === 'string' &&
        typeof parsed.salt === 'string'
      ) {
        return {
          username: parsed.username.trim(),
          passwordHash: parsed.passwordHash,
          salt: parsed.salt,
          isDefault: Boolean(parsed.isDefault),
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
        };
      }
    }
  } catch {
    // ignore and return default
  }
  return buildDefaultAuthRecord();
}

export async function buildDefaultAuthRecord(): Promise<DirectoryAuthRecord> {
  const salt = 'muawineen-sd-default-v1';
  const passwordHash = await hashPassword(DEFAULT_AUTH_PASSWORD, salt);
  return {
    username: DEFAULT_AUTH_ID,
    passwordHash,
    salt,
    isDefault: true,
    updatedAt: new Date().toISOString(),
  };
}

export async function verifyDirectoryCredentials(
  usernameInput: string,
  passwordInput: string
): Promise<{ ok: boolean; auth: DirectoryAuthRecord }> {
  const auth = await loadAuthRecord();
  const cleanUser = usernameInput.trim();
  const candidateHash = await hashPassword(passwordInput, auth.salt);
  const ok = cleanUser === auth.username && candidateHash === auth.passwordHash;
  return { ok, auth };
}

export async function updateDirectoryCredentials(
  newUsername: string,
  newPassword: string
): Promise<DirectoryAuthRecord> {
  const cleanUser = sanitizeCellText(newUsername, 64).trim();
  if (!cleanUser) throw new Error('Username cannot be empty.');
  if (!newPassword || newPassword.length < 3) {
    throw new Error('Password must be at least 3 characters.');
  }
  const salt = generateSalt();
  const passwordHash = await hashPassword(newPassword, salt);
  const record: DirectoryAuthRecord = {
    username: cleanUser,
    passwordHash,
    salt,
    isDefault: false,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(record));
  } catch {
    // ignore storage errors
  }
  return record;
}

export async function resetDirectoryCredentialsToDefault(): Promise<DirectoryAuthRecord> {
  const def = await buildDefaultAuthRecord();
  try {
    localStorage.removeItem(STORAGE_KEYS.auth);
    localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(def));
  } catch {
    // ignore
  }
  return def;
}
