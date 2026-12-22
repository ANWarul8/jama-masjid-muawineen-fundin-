import type { HijriMonthId, TaqreerScript, TrilingualText } from './types';

export type JumuahChapterId =
  | 'opening_khutba'
  | 'quran_tafsir'
  | 'hadith_guidance'
  | 'incidents_waqiat'
  | 'practical_reform'
  | 'poetry_awakening'
  | 'conclusion_dua';

export interface JumuahChapterSpec {
  id: JumuahChapterId;
  order: number;
  label: TrilingualText;
  targetMinutes: string;
}

export const JUMUAH_CHAPTER_SPECS: JumuahChapterSpec[] = [
  {
    id: 'opening_khutba',
    order: 1,
    label: {
      ur: 'خطبۂ مسنونہ و پُرجوش تمہید',
      roman: 'Khutba-e-Masnoona o Purjosh Tamheed',
      hi: 'ख़ुत्बा-ए-मसनूना व पुरजोश तम्हीद',
    },
    targetMinutes: '4–5',
  },
  {
    id: 'quran_tafsir',
    order: 2,
    label: {
      ur: 'قرآنی آیات و تفسیری بصیرت',
      roman: 'Qurani Ayats o Tafseeri Baseerat',
      hi: 'क़ुरआनी आयतें व तफ़सीरी बसीरत',
    },
    targetMinutes: '6–7',
  },
  {
    id: 'hadith_guidance',
    order: 3,
    label: {
      ur: 'احادیثِ مبارکہ کی روشنی میں',
      roman: 'Ahadis-e-Mubaraka ki Roshni mein',
      hi: 'अहादीस-ए-मुबारका की रोशनी में',
    },
    targetMinutes: '6–7',
  },
  {
    id: 'incidents_waqiat',
    order: 4,
    label: {
      ur: 'ایمان افروز تاریخی و صحابہؓ کے واقعات',
      roman: 'Iman-Afroz Tareekhi o Sahaba ke Waqiat',
      hi: 'ईमान-अफ़रोज़ तारीखी व सहाबाؓ के वाक़िआत',
    },
    targetMinutes: '6–7',
  },
  {
    id: 'practical_reform',
    order: 5,
    label: {
      ur: 'اصلاحی نکات اور عصرِ حاضر کا تجزیہ',
      roman: 'Islahi Nikaat aur Asr-e-Hazir ka Tajziya',
      hi: 'इस्लाही नुकात व आज के दौर का जायज़ा',
    },
    targetMinutes: '5–6',
  },
  {
    id: 'poetry_awakening',
    order: 6,
    label: {
      ur: 'جوشیلی نظمیں اور اشعارِ حکمت',
      roman: 'Joshili Nazmein aur Ashar-e-Hikmat',
      hi: 'जोशीली नज़्में व अशआर-ए-हिकमत',
    },
    targetMinutes: '3–4',
  },
  {
    id: 'conclusion_dua',
    order: 7,
    label: {
      ur: 'پُرسوز اختتامیہ و اجتماعی دعا',
      roman: 'Pursoz Ikhtitamiya o Ijtimai Dua',
      hi: 'पुरसोज़ इख़्तितामिया व इज्तिमाई दुआ',
    },
    targetMinutes: '3–4',
  },
];

export const JUMUAH_FRIDAY_LABELS: Record<1 | 2 | 3 | 4, TrilingualText> = {
  1: { ur: 'پہلا جمعہ', roman: 'Pehla Jumu’ah', hi: 'पहला जुमा' },
  2: { ur: 'دوسرا جمعہ', roman: 'Doosra Jumu’ah', hi: 'दूसरा जुमा' },
  3: { ur: 'تیسرا جمعہ', roman: 'Teesra Jumu’ah', hi: 'तीसरा जुमा' },
  4: { ur: 'چوتھا جمعہ', roman: 'Chautha Jumu’ah', hi: 'चौथा जुमा' },
};

export interface JumuahSpeechBlueprint {
  id: string;
  monthId: HijriMonthId;
  fridayNumber: 1 | 2 | 3 | 4;
  title: TrilingualText;
  theme: TrilingualText;
  quranArabic: string;
  quranRef: TrilingualText;
  quranTranslation: TrilingualText;
  hadithRef: TrilingualText;
  hadithText: TrilingualText;
  openingSher: {
    line1: TrilingualText;
    line2: TrilingualText;
  };
  openingSummary: TrilingualText;
}

export interface JumuahGeneratedChapter {
  id: JumuahChapterId;
  order: number;
  heading: string;
  arabicBlock?: {
    label: string;
    arabic: string;
    translation: string;
  };
  hadithBlock?: {
    reference: string;
    text: string;
  };
  couplets?: Array<{
    line1: string;
    line2: string;
  }>;
  paragraphs: string[];
  wordCount: number;
  generatedAt: string;
}

export type JumuahChapterMap = Partial<Record<JumuahChapterId, JumuahGeneratedChapter>>;

export function buildJumuahCacheKey(speechId: string, script: TaqreerScript): string {
  return `${speechId}::${script}`;
}
