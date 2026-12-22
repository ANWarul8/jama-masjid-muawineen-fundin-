export type PoetryCategoryId =
  | 'hamd'
  | 'naat'
  | 'iqbal'
  | 'ghalib'
  | 'classical'
  | 'wisdom'
  | 'homeland';

export type PoetryFormId = 'sher' | 'rubai' | 'qita' | 'nazm';
export type PoetryLengthFilter = 'all' | 'couplet' | 'multiline';

export interface PoetryCategoryMeta {
  id: PoetryCategoryId;
  ur: string;
  hi: string;
  en: string;
  arabicAccent?: string;
}

export interface UrduPoetryEntry {
  id: string;
  category: PoetryCategoryId;
  form?: PoetryFormId;
  titleUr?: string;
  titleHi?: string;
  titleEn?: string;
  poetUr: string;
  poetHi: string;
  poetEn: string;
  line1Ur: string;
  line2Ur: string;
  extraLinesUr?: string[];
  line1Hi: string;
  line2Hi: string;
  extraLinesHi?: string[];
  line1Roman: string;
  line2Roman: string;
  extraLinesRoman?: string[];
  sourceNote?: string;
}

export type PoetryScriptMode = 'ur' | 'ur_hi' | 'ur_roman' | 'all';
export type PoetryAudioStyle = 'taht_ul_lafz' | 'tarannum';

export const URDU_POETRY_TOTAL_COUNT = 160;
export const URDU_POETRY_MULTILINE_COUNT = 33;

export const POETRY_FORM_META: Record<
  PoetryFormId,
  { ur: string; hi: string; en: string }
> = {
  sher: { ur: 'شعر', hi: 'शेर', en: 'Couplet' },
  rubai: { ur: 'رباعی', hi: 'रुबाई', en: 'Rubai' },
  qita: { ur: 'قطعہ', hi: 'क़िता', en: 'Qit’a' },
  nazm: { ur: 'نظم / بند', hi: 'नज़्म / बंद', en: 'Nazm' },
};

export const POETRY_CATEGORIES: PoetryCategoryMeta[] = [
  { id: 'hamd', ur: 'حمدِ باری تعالیٰ', hi: 'हम्द (ईश्वर स्तुति)', en: 'Hamd' },
  { id: 'naat', ur: 'نعتِ رسول ﷺ', hi: 'नात शरीफ़ ﷺ', en: 'Naat ﷺ' },
  { id: 'iqbal', ur: 'علامہ اقبال', hi: 'अल्लामा इक़बाल', en: 'Allama Iqbal' },
  { id: 'ghalib', ur: 'مرزا غالب', hi: 'मिर्ज़ा ग़ालिब', en: 'Mirza Ghalib' },
  { id: 'classical', ur: 'کلاسیکی مشہور شعراء', hi: 'मशहूर शायर व ग़ज़ल', en: 'Classical Masters' },
  { id: 'wisdom', ur: 'اخلاق و حکمت', hi: 'अख़लाक़ व हिकमत', en: 'Wisdom & Reform' },
  { id: 'homeland', ur: 'حبِ وطن و حوصلہ', hi: 'वतन व हौसला', en: 'Homeland & Courage' },
];
