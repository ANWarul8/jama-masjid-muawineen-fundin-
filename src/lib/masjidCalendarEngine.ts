export type CalendarLang = 'hi' | 'en' | 'ur';
export type MoonOffset = -2 | -1 | 0 | 1 | 2;
export type HolidayKind = 'islamic' | 'indian';

export interface HijriDateParts {
  day: number;
  month: number; // 1..12
  year: number;
  monthName: string;
  monthShort: string;
  urduDay: string; // Eastern Urdu digits (۱..۳۰)
  urduYear: string; // Eastern Urdu digits (۱۴۴۸)
  urduMonthFull: string; // Full traditional Urdu Islamic month name (محرم الحرام ... ذوالحجہ)
}

export interface CalendarHoliday {
  id: string;
  kind: HolidayKind;
  nameHi: string;
  nameEn: string;
  nameUr: string;
  shortHi: string;
  shortEn: string;
}

export interface CalendarDayCell {
  date: Date;
  isoDate: string; // YYYY-MM-DD
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isFriday: boolean;
  isSunday: boolean;
  hijri: HijriDateParts;
  holidays: CalendarHoliday[];
}

export interface CalendarMonthEvent {
  isoDate: string;
  gregorianDay: number;
  gregorianMonthShort: string;
  hijriLabel: string;
  hijriUrduLabel: string;
  holiday: CalendarHoliday;
}

export interface CalendarMonthGrid {
  year: number;
  monthIndex: number; // 0..11
  gregorianMonthLabel: string;
  hijriSpanLabel: string;
  hijriUrduSpanLabel: string;
  cells: CalendarDayCell[];
  events: CalendarMonthEvent[];
}

export const HIJRI_OFFSET_STORAGE_KEY = 'jama_masjid_dahrpur_hijri_offset_v1';

const URDU_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

export function toUrduDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => URDU_DIGITS[Number(d)] ?? d);
}

/**
 * Full traditional 12 Islamic month names in Urdu script for Jameel Noori Nastaleeq rendering:
 * محرم الحرام، صفر المظفر، ربیع الاول، ربیع الآخر، جمادی الاول، جمادی الآخر،
 * رجب المرجب، شعبان، رمضان، شوال، ذوالقعدہ، ذوالحجہ
 */
export const HIJRI_MONTHS_URDU_FULL = [
  'محرم الحرام',
  'صفر المظفر',
  'ربیع الاول',
  'ربیع الآخر',
  'جمادی الاول',
  'جمادی الآخر',
  'رجب المرجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذوالقعدہ',
  'ذوالحجہ',
] as const;

const HIJRI_MONTHS_HI = [
  'मुहर्रम उल हरम',
  'सफ़र उल मुज़फ़्फ़र',
  'रबी उल अव्वल',
  'रबी उल आख़िर',
  'जमाद उल अव्वल',
  'जमाद उल आख़िर',
  'रजब उल मुरज्जब',
  'शाबान',
  'रमज़ान',
  'शव्वाल',
  'ज़िलक़ादा',
  'ज़िलहिज्जा',
] as const;

const HIJRI_MONTHS_HI_SHORT = [
  'मुहर्रम',
  'सफ़र',
  'रबी-1',
  'रबी-2',
  'जमा-1',
  'जमा-2',
  'रजब',
  'शाबान',
  'रमज़ान',
  'शव्वाल',
  'ज़िलक़ाद',
  'ज़िलहिज',
] as const;

const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  'Rabi-ul-Awwal',
  'Rabi-ul-Akhir',
  'Jumada-ul-Awwal',
  'Jumada-ul-Akhir',
  'Rajab',
  'Shaban',
  'Ramadan',
  'Shawwal',
  'Dhul-Qadah',
  'Dhul-Hijjah',
] as const;

const HIJRI_MONTHS_EN_SHORT = [
  'Muh',
  'Saf',
  'Rab-I',
  'Rab-II',
  'Jum-I',
  'Jum-II',
  'Raj',
  'Sha',
  'Ram',
  'Shw',
  'Dhu-Q',
  'Dhu-H',
] as const;

export const GREGORIAN_MONTHS_HI = [
  'जनवरी',
  'फ़रवरी',
  'मार्च',
  'अप्रैल',
  'मई',
  'जून',
  'जुलाई',
  'अगस्त',
  'सितंबर',
  'अक्टूबर',
  'नवंबर',
  'दिसंबर',
] as const;

export const GREGORIAN_MONTHS_UR = [
  'جنوری',
  'فروری',
  'مارچ',
  'اپریل',
  'مئی',
  'جون',
  'جولائی',
  'اگست',
  'ستمبر',
  'اکتوبر',
  'نومبر',
  'دسمبر',
] as const;

export const GREGORIAN_MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const GREGORIAN_MONTHS_SHORT_HI = [
  'जन',
  'फ़र',
  'मार्च',
  'अप्रैल',
  'मई',
  'जून',
  'जुल',
  'अग',
  'सित',
  'अक्टू',
  'नव',
  'दिस',
] as const;

export const GREGORIAN_MONTHS_SHORT_UR = [
  'جنوری',
  'فروری',
  'مارچ',
  'اپریل',
  'مئی',
  'جون',
  'جولائی',
  'اگست',
  'ستمبر',
  'اکتوبر',
  'نومبر',
  'دسمبر',
] as const;

export const GREGORIAN_MONTHS_SHORT_EN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const WEEKDAYS_HI = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'जुमा', 'शनि'] as const;
export const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

/**
 * Dynamic Islamic festivals keyed by Hijri "month-day" (1-indexed).
 * Automatically shifts accurately with moon-sighting offset and works for every year.
 */
const ISLAMIC_FESTIVALS_BY_HIJRI: Record<string, CalendarHoliday> = {
  '1-1': {
    id: 'islamic-new-year',
    kind: 'islamic',
    nameHi: 'इस्लामिक नव वर्ष (1 मुहर्रम)',
    nameEn: 'Islamic New Year (1 Muharram)',
    nameUr: 'Islamic New Year (1 Muharram)',
    shortHi: 'इस्लामिक नव वर्ष',
    shortEn: 'Islamic New Year',
  },
  '1-9': {
    id: 'tasua',
    kind: 'islamic',
    nameHi: 'तासूआ (9 मुहर्रम)',
    nameEn: 'Tasua (9 Muharram)',
    nameUr: 'Tasua (9 Muharram)',
    shortHi: 'तासूआ',
    shortEn: 'Tasua',
  },
  '1-10': {
    id: 'ashura',
    kind: 'islamic',
    nameHi: 'यौम-ए-आशूरा (मुहर्रम)',
    nameEn: 'Yaum-e-Ashura (Muharram)',
    nameUr: 'Yaum-e-Ashura (Muharram)',
    shortHi: 'आशूरा',
    shortEn: 'Ashura',
  },
  '3-12': {
    id: 'eid-milad',
    kind: 'islamic',
    nameHi: 'ईद मिलाद-उन-नबी ﷺ',
    nameEn: 'Eid Milad-un-Nabi',
    nameUr: 'Eid Milad-un-Nabi',
    shortHi: 'ईद मिलाद',
    shortEn: 'Milad-un-Nabi',
  },
  '7-27': {
    id: 'shab-e-miraj',
    kind: 'islamic',
    nameHi: 'शब-ए-मेराज',
    nameEn: 'Shab-e-Miraj',
    nameUr: 'Shab-e-Miraj',
    shortHi: 'शब-ए-मेराज',
    shortEn: 'Shab-e-Miraj',
  },
  '8-15': {
    id: 'shab-e-barat',
    kind: 'islamic',
    nameHi: 'शब-ए-बरात',
    nameEn: 'Shab-e-Barat',
    nameUr: 'Shab-e-Barat',
    shortHi: 'शब-ए-बरात',
    shortEn: 'Shab-e-Barat',
  },
  '9-1': {
    id: 'ramadan-start',
    kind: 'islamic',
    nameHi: 'रमज़ान शुरू (पहला रोज़ा)',
    nameEn: 'Ramadan Begins (1st Roza)',
    nameUr: 'Ramadan Begins (1st Roza)',
    shortHi: 'रमज़ान शुरू',
    shortEn: '1st Ramadan',
  },
  '9-27': {
    id: 'shab-e-qadr',
    kind: 'islamic',
    nameHi: 'शब-ए-क़द्र (27 रमज़ान)',
    nameEn: 'Shab-e-Qadr (27 Ramadan)',
    nameUr: 'Shab-e-Qadr (27 Ramadan)',
    shortHi: 'शब-ए-क़द्र',
    shortEn: 'Shab-e-Qadr',
  },
  '10-1': {
    id: 'eid-ul-fitr',
    kind: 'islamic',
    nameHi: 'ईद-उल-फ़ित्र (ईद)',
    nameEn: 'Eid-ul-Fitr',
    nameUr: 'Eid-ul-Fitr',
    shortHi: 'ईद-उल-फ़ित्र',
    shortEn: 'Eid-ul-Fitr',
  },
  '12-9': {
    id: 'arafah',
    kind: 'islamic',
    nameHi: 'यौम-ए-अरफ़ा (हज का दिन)',
    nameEn: 'Yaum-e-Arafah',
    nameUr: 'Yaum-e-Arafah',
    shortHi: 'यौम-ए-अरफ़ा',
    shortEn: 'Arafah',
  },
  '12-10': {
    id: 'eid-ul-adha',
    kind: 'islamic',
    nameHi: 'ईद-उल-अज़हा (बक़रीद)',
    nameEn: 'Eid-ul-Adha (Bakrid)',
    nameUr: 'Eid-ul-Adha (Bakrid)',
    shortHi: 'ईद-उल-अज़हा',
    shortEn: 'Eid-ul-Adha',
  },
};

/**
 * Fixed annual Indian national & public holidays keyed by "MM-DD" (1-indexed month & day).
 */
const INDIAN_FIXED_HOLIDAYS: Record<string, CalendarHoliday> = {
  '01-01': {
    id: 'new-year',
    kind: 'indian',
    nameHi: 'नव वर्ष दिवस',
    nameEn: "New Year's Day",
    nameUr: "New Year's Day",
    shortHi: 'नव वर्ष',
    shortEn: 'New Year',
  },
  '01-14': {
    id: 'makar-sankranti',
    kind: 'indian',
    nameHi: 'मकर संक्रांति / पोंगल',
    nameEn: 'Makar Sankranti / Pongal',
    nameUr: 'Makar Sankranti',
    shortHi: 'संक्रांति',
    shortEn: 'Sankranti',
  },
  '01-26': {
    id: 'republic-day',
    kind: 'indian',
    nameHi: 'गणतंत्र दिवस (राष्ट्रीय अवकाश)',
    nameEn: 'Republic Day (India)',
    nameUr: 'Republic Day (India)',
    shortHi: 'गणतंत्र दिवस',
    shortEn: 'Republic Day',
  },
  '04-14': {
    id: 'ambedkar-jayanti',
    kind: 'indian',
    nameHi: 'डॉ. अंबेडकर जयंती',
    nameEn: 'Dr. Ambedkar Jayanti',
    nameUr: 'Ambedkar Jayanti',
    shortHi: 'अंबेडकर जयंती',
    shortEn: 'Ambedkar Jayanti',
  },
  '05-01': {
    id: 'labour-day',
    kind: 'indian',
    nameHi: 'मज़दूर दिवस',
    nameEn: 'May Day / Labour Day',
    nameUr: 'Labour Day',
    shortHi: 'मज़दूर दिवस',
    shortEn: 'Labour Day',
  },
  '08-15': {
    id: 'independence-day',
    kind: 'indian',
    nameHi: 'स्वतंत्रता दिवस (राष्ट्रीय अवकाश)',
    nameEn: 'Independence Day (India)',
    nameUr: 'Independence Day (India)',
    shortHi: 'स्वतंत्रता दिवस',
    shortEn: 'Independence Day',
  },
  '10-02': {
    id: 'gandhi-jayanti',
    kind: 'indian',
    nameHi: 'गांधी जयंती (राष्ट्रीय अवकाश)',
    nameEn: 'Gandhi Jayanti',
    nameUr: 'Gandhi Jayanti',
    shortHi: 'गांधी जयंती',
    shortEn: 'Gandhi Jayanti',
  },
  '11-14': {
    id: 'childrens-day',
    kind: 'indian',
    nameHi: 'बाल दिवस',
    nameEn: "Children's Day",
    nameUr: "Children's Day",
    shortHi: 'बाल दिवस',
    shortEn: "Children's Day",
  },
  '12-25': {
    id: 'christmas',
    kind: 'indian',
    nameHi: 'क्रिसमस दिवस',
    nameEn: 'Christmas Day',
    nameUr: 'Christmas Day',
    shortHi: 'क्रिसमस',
    shortEn: 'Christmas',
  },
};

/**
 * Year-specific major Indian gazetted/public holidays (2025–2028) keyed by "YYYY-MM-DD".
 */
const INDIAN_LUNISOLAR_HOLIDAYS: Record<string, CalendarHoliday> = {
  // 2025
  '2025-02-26': makeIndianHoliday('maha-shivaratri-2025', 'महाशिवरात्रि', 'Maha Shivaratri', 'महाशिवरात्रि', 'Shivaratri'),
  '2025-03-14': makeIndianHoliday('holi-2025', 'होली', 'Holi', 'होली', 'Holi'),
  '2025-04-06': makeIndianHoliday('ram-navami-2025', 'राम नवमी', 'Ram Navami', 'राम नवमी', 'Ram Navami'),
  '2025-04-10': makeIndianHoliday('mahavir-jayanti-2025', 'महावीर जयंती', 'Mahavir Jayanti', 'महावीर जयंती', 'Mahavir Jayanti'),
  '2025-04-18': makeIndianHoliday('good-friday-2025', 'गुड फ्राइडे', 'Good Friday', 'गुड फ्राइडे', 'Good Friday'),
  '2025-05-12': makeIndianHoliday('buddha-purnima-2025', 'बुद्ध पूर्णिमा', 'Buddha Purnima', 'बुद्ध पूर्णिमा', 'Buddha Purnima'),
  '2025-08-09': makeIndianHoliday('raksha-bandhan-2025', 'रक्षा बंधन', 'Raksha Bandhan', 'रक्षा बंधन', 'Rakhi'),
  '2025-08-16': makeIndianHoliday('janmashtami-2025', 'जन्माष्टमी', 'Janmashtami', 'जन्माष्टमी', 'Janmashtami'),
  '2025-10-02': makeIndianHoliday('dussehra-2025', 'दशहरा (विजयदशमी)', 'Dussehra (Vijayadashami)', 'दशहरा', 'Dussehra'),
  '2025-10-20': makeIndianHoliday('diwali-2025', 'दीपावली (दिवाली)', 'Diwali (Deepavali)', 'दीपावली', 'Diwali'),
  '2025-10-27': makeIndianHoliday('chhath-2025', 'छठ पूजा', 'Chhath Puja', 'छठ पूजा', 'Chhath Puja'),
  '2025-11-05': makeIndianHoliday('guru-nanak-2025', 'गुरु नानक जयंती', 'Guru Nanak Jayanti', 'गुरु नानक जयंती', 'Guru Nanak J.'),

  // 2026
  '2026-02-15': makeIndianHoliday('maha-shivaratri-2026', 'महाशिवरात्रि', 'Maha Shivaratri', 'महाशिवरात्रि', 'Shivaratri'),
  '2026-03-04': makeIndianHoliday('holi-2026', 'होली', 'Holi', 'होली', 'Holi'),
  '2026-03-26': makeIndianHoliday('ram-navami-2026', 'राम नवमी', 'Ram Navami', 'राम नवमी', 'Ram Navami'),
  '2026-03-31': makeIndianHoliday('mahavir-jayanti-2026', 'महावीर जयंती', 'Mahavir Jayanti', 'महावीर जयंती', 'Mahavir Jayanti'),
  '2026-04-03': makeIndianHoliday('good-friday-2026', 'गुड फ्राइडे', 'Good Friday', 'गुड फ्राइडे', 'Good Friday'),
  '2026-05-01': makeIndianHoliday('buddha-purnima-2026', 'बुद्ध पूर्णिमा', 'Buddha Purnima', 'बुद्ध पूर्णिमा', 'Buddha Purnima'),
  '2026-08-28': makeIndianHoliday('raksha-bandhan-2026', 'रक्षा बंधन', 'Raksha Bandhan', 'रक्षा बंधन', 'Rakhi'),
  '2026-09-04': makeIndianHoliday('janmashtami-2026', 'जन्माष्टमी', 'Janmashtami', 'जन्माष्टमी', 'Janmashtami'),
  '2026-10-20': makeIndianHoliday('dussehra-2026', 'दशहरा (विजयदशमी)', 'Dussehra (Vijayadashami)', 'दशहरा', 'Dussehra'),
  '2026-11-08': makeIndianHoliday('diwali-2026', 'दीपावली (दिवाली)', 'Diwali (Deepavali)', 'दीपावली', 'Diwali'),
  '2026-11-15': makeIndianHoliday('chhath-2026', 'छठ पूजा', 'Chhath Puja', 'छठ पूजा', 'Chhath Puja'),
  '2026-11-24': makeIndianHoliday('guru-nanak-2026', 'गुरु नानक जयंती', 'Guru Nanak Jayanti', 'गुरु नानक जयंती', 'Guru Nanak J.'),

  // 2027
  '2027-03-06': makeIndianHoliday('maha-shivaratri-2027', 'महाशिवरात्रि', 'Maha Shivaratri', 'महाशिवरात्रि', 'Shivaratri'),
  '2027-03-22': makeIndianHoliday('holi-2027', 'होली', 'Holi', 'होली', 'Holi'),
  '2027-03-26': makeIndianHoliday('good-friday-2027', 'गुड फ्राइडे', 'Good Friday', 'गुड फ्राइडे', 'Good Friday'),
  '2027-04-15': makeIndianHoliday('ram-navami-2027', 'राम नवमी', 'Ram Navami', 'राम नवमी', 'Ram Navami'),
  '2027-04-19': makeIndianHoliday('mahavir-jayanti-2027', 'महावीर जयंती', 'Mahavir Jayanti', 'महावीर जयंती', 'Mahavir Jayanti'),
  '2027-05-20': makeIndianHoliday('buddha-purnima-2027', 'बुद्ध पूर्णिमा', 'Buddha Purnima', 'बुद्ध पूर्णिमा', 'Buddha Purnima'),
  '2027-08-17': makeIndianHoliday('raksha-bandhan-2027', 'रक्षा बंधन', 'Raksha Bandhan', 'रक्षा बंधन', 'Rakhi'),
  '2027-08-25': makeIndianHoliday('janmashtami-2027', 'जन्माष्टमी', 'Janmashtami', 'जन्माष्टमी', 'Janmashtami'),
  '2027-10-09': makeIndianHoliday('dussehra-2027', 'दशहरा (विजयदशमी)', 'Dussehra (Vijayadashami)', 'दशहरा', 'Dussehra'),
  '2027-10-29': makeIndianHoliday('diwali-2027', 'दीपावली (दिवाली)', 'Diwali (Deepavali)', 'दीपावली', 'Diwali'),
  '2027-11-04': makeIndianHoliday('chhath-2027', 'छठ पूजा', 'Chhath Puja', 'छठ पूजा', 'Chhath Puja'),
  '2027-11-14': makeIndianHoliday('guru-nanak-2027', 'गुरु नानक जयंती', 'Guru Nanak Jayanti', 'गुरु नानक जयंती', 'Guru Nanak J.'),

  // 2028
  '2028-02-23': makeIndianHoliday('maha-shivaratri-2028', 'महाशिवरात्रि', 'Maha Shivaratri', 'महाशिवरात्रि', 'Shivaratri'),
  '2028-03-11': makeIndianHoliday('holi-2028', 'होली', 'Holi', 'होली', 'Holi'),
  '2028-04-03': makeIndianHoliday('ram-navami-2028', 'राम नवमी', 'Ram Navami', 'राम नवमी', 'Ram Navami'),
  '2028-04-07': makeIndianHoliday('mahavir-jayanti-2028', 'महावीर जयंती', 'Mahavir Jayanti', 'महावीर जयंती', 'Mahavir Jayanti'),
  '2028-04-14': makeIndianHoliday('good-friday-2028', 'गुड फ्राइडे', 'Good Friday', 'गुड फ्राइडे', 'Good Friday'),
  '2028-05-08': makeIndianHoliday('buddha-purnima-2028', 'बुद्ध पूर्णिमा', 'Buddha Purnima', 'बुद्ध पूर्णिमा', 'Buddha Purnima'),
  '2028-08-05': makeIndianHoliday('raksha-bandhan-2028', 'रक्षा बंधन', 'Raksha Bandhan', 'रक्षा बंधन', 'Rakhi'),
  '2028-08-13': makeIndianHoliday('janmashtami-2028', 'जन्माष्टमी', 'Janmashtami', 'जन्माष्टमी', 'Janmashtami'),
  '2028-09-28': makeIndianHoliday('dussehra-2028', 'दशहरा (विजयदशमी)', 'Dussehra (Vijayadashami)', 'दशहरा', 'Dussehra'),
  '2028-10-17': makeIndianHoliday('diwali-2028', 'दीपावली (दिवाली)', 'Diwali (Deepavali)', 'दीपावली', 'Diwali'),
  '2028-10-23': makeIndianHoliday('chhath-2028', 'छठ पूजा', 'Chhath Puja', 'छठ पूजा', 'Chhath Puja'),
  '2028-11-02': makeIndianHoliday('guru-nanak-2028', 'गुरु नानक जयंती', 'Guru Nanak Jayanti', 'गुरु नानक जयंती', 'Guru Nanak J.'),
};

function makeIndianHoliday(
  id: string,
  nameHi: string,
  nameEn: string,
  shortHi: string,
  shortEn: string
): CalendarHoliday {
  return { id, kind: 'indian', nameHi, nameEn, nameUr: nameEn, shortHi, shortEn };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function loadSavedMoonOffset(): MoonOffset {
  try {
    const raw = localStorage.getItem(HIJRI_OFFSET_STORAGE_KEY);
    const parsed = Number(raw);
    if (parsed === -2 || parsed === -1 || parsed === 0 || parsed === 1 || parsed === 2) {
      return parsed;
    }
  } catch {
    // Ignore storage failures
  }
  return 0;
}

export function saveMoonOffset(offset: MoonOffset): void {
  try {
    localStorage.setItem(HIJRI_OFFSET_STORAGE_KEY, String(offset));
  } catch {
    // Ignore storage failures
  }
}

/**
 * Kuwaiti tabular fallback algorithm (used only if browser Intl islamic-umalqura is unsupported).
 */
function fallbackGregorianToHijri(date: Date): { day: number; month: number; year: number } {
  let day = date.getDate();
  let month = date.getMonth() + 1;
  let year = date.getFullYear();

  if (month < 3) {
    year -= 1;
    month += 12;
  }

  let a = Math.floor(year / 100);
  let b = 2 - a + Math.floor(a / 4);
  if (year < 1583) b = 0;

  const jd =
    Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) +
    day +
    b -
    1524;

  const iyear = 10631 / 30;
  const epochAstro = 1948084;
  const shift1 = 8.01 / 60;

  let z = jd - epochAstro;
  const cyc = Math.floor(z / 10631);
  z -= 10631 * cyc;
  const j = Math.floor((z - shift1) / iyear);
  const iy = 30 * cyc + j;
  z -= Math.floor(j * iyear + shift1);
  let im = Math.floor((z + 28.5001) / 29.5);
  if (im === 13) im = 12;
  const id = Math.floor(z - Math.floor(29.5001 * im - 29));

  return {
    day: Math.max(1, Math.min(30, id)),
    month: Math.max(1, Math.min(12, im)),
    year: iy,
  };
}

let cachedIslamicFormatter: Intl.DateTimeFormat | null | undefined;

function getIslamicFormatter(): Intl.DateTimeFormat | null {
  if (cachedIslamicFormatter !== undefined) return cachedIslamicFormatter;
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
    // Verify it actually outputs a Hijri year (~1300..1600) rather than falling back to Gregorian
    const parts = fmt.formatToParts(new Date(Date.UTC(2026, 0, 15)));
    const yr = Number(parts.find((p) => p.type === 'year')?.value);
    if (yr > 1300 && yr < 1600) {
      cachedIslamicFormatter = fmt;
      return fmt;
    }
  } catch {
    // Fallback below
  }
  cachedIslamicFormatter = null;
  return null;
}

/**
 * Converts a local Gregorian Date + moon-sighting offset into non-Arabic Hijri parts.
 */
export function getNonArabicHijriDate(
  date: Date,
  language: CalendarLang,
  moonOffset: MoonOffset = 0
): HijriDateParts {
  // Shift Gregorian date by moonOffset days (use UTC noon to prevent DST/TZ boundary glitches)
  const shiftedUtc = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + moonOffset, 12, 0, 0)
  );

  let day = 1;
  let month = 1;
  let year = 1447;

  const fmt = getIslamicFormatter();
  if (fmt) {
    const parts = fmt.formatToParts(shiftedUtc);
    const dVal = Number(parts.find((p) => p.type === 'day')?.value);
    const mVal = Number(parts.find((p) => p.type === 'month')?.value);
    const yVal = Number(parts.find((p) => p.type === 'year')?.value);
    if (dVal >= 1 && dVal <= 30 && mVal >= 1 && mVal <= 12 && yVal > 1300) {
      day = dVal;
      month = mVal;
      year = yVal;
    } else {
      const fb = fallbackGregorianToHijri(
        new Date(date.getFullYear(), date.getMonth(), date.getDate() + moonOffset)
      );
      day = fb.day;
      month = fb.month;
      year = fb.year;
    }
  } else {
    const fb = fallbackGregorianToHijri(
      new Date(date.getFullYear(), date.getMonth(), date.getDate() + moonOffset)
    );
    day = fb.day;
    month = fb.month;
    year = fb.year;
  }

  const useHindi = language === 'hi';
  const monthName = useHindi
    ? HIJRI_MONTHS_HI[month - 1]
    : HIJRI_MONTHS_EN[month - 1];
  const monthShort = useHindi
    ? HIJRI_MONTHS_HI_SHORT[month - 1]
    : HIJRI_MONTHS_EN_SHORT[month - 1];
  const urduMonthFull = HIJRI_MONTHS_URDU_FULL[month - 1];

  return {
    day,
    month,
    year,
    monthName,
    monthShort,
    urduDay: toUrduDigits(day),
    urduYear: toUrduDigits(year),
    urduMonthFull,
  };
}

export function getHolidaysForDate(
  date: Date,
  hijri: HijriDateParts
): CalendarHoliday[] {
  const results: CalendarHoliday[] = [];
  const hijriKey = `${hijri.month}-${hijri.day}`;
  if (ISLAMIC_FESTIVALS_BY_HIJRI[hijriKey]) {
    results.push(ISLAMIC_FESTIVALS_BY_HIJRI[hijriKey]);
  }

  const mmdd = `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  if (INDIAN_FIXED_HOLIDAYS[mmdd]) {
    results.push(INDIAN_FIXED_HOLIDAYS[mmdd]);
  }

  const iso = formatIsoDate(date);
  if (INDIAN_LUNISOLAR_HOLIDAYS[iso]) {
    results.push(INDIAN_LUNISOLAR_HOLIDAYS[iso]);
  }

  return results;
}

/**
 * Builds the complete printable month grid (aligned Sunday–Saturday) with
 * Gregorian + non-Arabic Hijri dates, Islamic festivals, and Indian public holidays.
 */
export function buildCalendarMonth(
  year: number,
  monthIndex: number, // 0..11
  language: CalendarLang,
  moonOffset: MoonOffset = 0
): CalendarMonthGrid {
  const today = new Date();
  const todayIso = formatIsoDate(today);

  const firstOfMonth = new Date(year, monthIndex, 1);
  const startWeekday = firstOfMonth.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalSlots = startWeekday + daysInMonth > 35 ? 42 : 35;

  const cells: CalendarDayCell[] = [];
  const events: CalendarMonthEvent[] = [];
  const useHindi = language === 'hi';
  const monthShortGreg = useHindi
    ? GREGORIAN_MONTHS_SHORT_HI[monthIndex]
    : GREGORIAN_MONTHS_SHORT_EN[monthIndex];

  const hijriSpans: Array<{ monthName: string; urduMonthFull: string; year: number }> = [];

  for (let slot = 0; slot < totalSlots; slot++) {
    const cellDate = new Date(year, monthIndex, 1 - startWeekday + slot);
    const isoDate = formatIsoDate(cellDate);
    const isCurrentMonth =
      cellDate.getFullYear() === year && cellDate.getMonth() === monthIndex;
    const hijri = getNonArabicHijriDate(cellDate, language, moonOffset);
    const holidays = getHolidaysForDate(cellDate, hijri);
    const weekday = cellDate.getDay();

    cells.push({
      date: cellDate,
      isoDate,
      dayNumber: cellDate.getDate(),
      isCurrentMonth,
      isToday: isoDate === todayIso,
      isFriday: weekday === 5,
      isSunday: weekday === 0,
      hijri,
      holidays,
    });

    if (isCurrentMonth) {
      const lastSpan = hijriSpans[hijriSpans.length - 1];
      if (
        !lastSpan ||
        lastSpan.monthName !== hijri.monthName ||
        lastSpan.year !== hijri.year
      ) {
        hijriSpans.push({
          monthName: hijri.monthName,
          urduMonthFull: hijri.urduMonthFull,
          year: hijri.year,
        });
      }

      for (const holiday of holidays) {
        events.push({
          isoDate,
          gregorianDay: cellDate.getDate(),
          gregorianMonthShort: monthShortGreg,
          hijriLabel: `${hijri.day} ${hijri.monthName}`,
          hijriUrduLabel: `${hijri.urduDay} ${hijri.urduMonthFull}`,
          holiday,
        });
      }
    }
  }

  const gregorianMonthLabel = useHindi
    ? `${GREGORIAN_MONTHS_HI[monthIndex]} ${year}`
    : `${GREGORIAN_MONTHS_EN[monthIndex]} ${year}`;

  let hijriSpanLabel = '';
  let hijriUrduSpanLabel = '';
  if (hijriSpans.length === 1) {
    hijriSpanLabel = useHindi
      ? `${hijriSpans[0].monthName} ${hijriSpans[0].year} हिजरी`
      : `${hijriSpans[0].monthName} ${hijriSpans[0].year} AH`;
    hijriUrduSpanLabel = `${hijriSpans[0].urduMonthFull} ${toUrduDigits(hijriSpans[0].year)} ہجری`;
  } else if (hijriSpans.length >= 2) {
    const first = hijriSpans[0];
    const last = hijriSpans[hijriSpans.length - 1];
    if (first.year === last.year) {
      hijriSpanLabel = useHindi
        ? `${first.monthName} – ${last.monthName} ${first.year} हिजरी`
        : `${first.monthName} – ${last.monthName} ${first.year} AH`;
      hijriUrduSpanLabel = `${first.urduMonthFull} — ${last.urduMonthFull} ${toUrduDigits(first.year)} ہجری`;
    } else {
      hijriSpanLabel = useHindi
        ? `${first.monthName} ${first.year} – ${last.monthName} ${last.year} हिजरी`
        : `${first.monthName} ${first.year} – ${last.monthName} ${last.year} AH`;
      hijriUrduSpanLabel = `${first.urduMonthFull} ${toUrduDigits(first.year)} — ${last.urduMonthFull} ${toUrduDigits(last.year)} ہجری`;
    }
  }

  return {
    year,
    monthIndex,
    gregorianMonthLabel,
    hijriSpanLabel,
    hijriUrduSpanLabel,
    cells,
    events,
  };
}
