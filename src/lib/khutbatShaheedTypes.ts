export type KhutbahCategoryId =
  | 'masnoon_jumuah'
  | 'eidain'
  | 'nikah_occasions'
  | 'hijri_months';

export type KhutbahSectionKind = 'hamd' | 'ayat' | 'bayan' | 'thaniya' | 'dua';

export interface KhutbahParagraph {
  kind: KhutbahSectionKind;
  arabic: string;
  pronunciation?: string;
}

export interface KhutbahEntry {
  id: string;
  chapterNumber: number;
  category: KhutbahCategoryId;
  titleAr: string;
  titlePronunciation: string;
  subtitleAr?: string;
  occasionLabelUr: string;
  occasionLabelHi: string;
  occasionLabelEn: string;
  searchKeywords: string;
  sections: KhutbahParagraph[];
}

export const KHUTBAT_SHAHEED_CATEGORIES: Array<{
  id: 'all' | KhutbahCategoryId | 'bookmarked';
  labelUr: string;
  labelHi: string;
  labelEn: string;
}> = [
  {
    id: 'all',
    labelUr: 'مکمل کتاب',
    labelHi: 'पूरी किताब',
    labelEn: 'Full Book',
  },
  {
    id: 'masnoon_jumuah',
    labelUr: 'جمعہ و مسنون',
    labelHi: 'जुमा व मसनून',
    labelEn: 'Jumu’ah & Masnoon',
  },
  {
    id: 'eidain',
    labelUr: 'عیدین',
    labelHi: 'ईदैन',
    labelEn: 'Eidain',
  },
  {
    id: 'nikah_occasions',
    labelUr: 'نکاح و متفرق',
    labelHi: 'निकाह व अन्य',
    labelEn: 'Nikah & Occasions',
  },
  {
    id: 'hijri_months',
    labelUr: '12 اسلامی مہینے',
    labelHi: '12 इस्लामी माह',
    labelEn: '12 Hijri Months',
  },
  {
    id: 'bookmarked',
    labelUr: 'بُک مارک',
    labelHi: 'बुकमार्क',
    labelEn: 'Bookmarked',
  },
];

export type KhutbahSegmentId = 'ula' | 'thaniya';

export const KHUTBAH_SEGMENT_HEADINGS: Record<
  KhutbahSegmentId,
  { ar: string; ur: string; hi: string; en: string }
> = {
  ula: {
    ar: 'اَلْخُطْبَةُ الْأُولَىٰ',
    ur: 'پہلا خطبہ',
    hi: 'पहला ख़ुत्बा',
    en: 'First Khutbah',
  },
  thaniya: {
    ar: 'اَلْخُطْبَةُ الثَّانِيَةُ',
    ur: 'دوسرا خطبہ (الخطبۃ الثانیہ)',
    hi: 'दूसरा ख़ुत्बा (अल ख़ुत्बतु सानिया)',
    en: 'Second Khutbah (Al-Khutbatu Thaniya)',
  },
};

export const KHUTBAH_SECTION_LABELS: Record<
  KhutbahSectionKind,
  { ar: string; hi: string; en: string }
> = {
  hamd: { ar: 'اَلْحَمْدُ وَالثَّنَاءُ', hi: 'हम्द व सना', en: 'Opening Praise' },
  ayat: { ar: 'اَلْآيَةُ الْكَرِيمَةُ', hi: 'क़ुरआनी आयत', en: 'Qur’anic Verse' },
  bayan: { ar: 'مَتْنُ الْخُطْبَةِ', hi: 'अस्ल ख़ुत्बा', en: 'Main Sermon' },
  thaniya: { ar: 'اَلْخُطْبَةُ الثَّانِيَةُ', hi: 'दूसरा ख़ुत्बा', en: 'Second Khutbah' },
  dua: { ar: 'اَلدُّعَاءُ الْمَأْثُورُ', hi: 'मसनून दुआ', en: 'Closing Du’a' },
};

/**
 * Splits a KhutbahEntry cleanly into two standalone Mimbar segments:
 * 1) Al-Khutbah Al-Ula (First Khutbah)
 * 2) Al-Khutbah Al-Thaniya (Second Khutbah, starting at 'thaniya' / Al-Khutbatu Thaniya)
 */
export function splitKhutbahSegments(entry: KhutbahEntry): {
  firstSections: KhutbahParagraph[];
  secondSections: KhutbahParagraph[];
} {
  const thaniyaIdx = entry.sections.findIndex((sec) => sec.kind === 'thaniya');
  if (thaniyaIdx >= 0) {
    return {
      firstSections: entry.sections.slice(0, thaniyaIdx),
      secondSections: entry.sections.slice(thaniyaIdx),
    };
  }
  const duaIdx = entry.sections.findIndex((sec) => sec.kind === 'dua');
  if (duaIdx >= 0) {
    return {
      firstSections: entry.sections.slice(0, duaIdx),
      secondSections: entry.sections.slice(duaIdx),
    };
  }
  return {
    firstSections: entry.sections,
    secondSections: [],
  };
}

