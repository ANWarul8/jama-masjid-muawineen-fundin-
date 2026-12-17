import { Language } from '../types';

// Convert Eastern Arabic (٠-٩) or Extended Arabic-Indic/Persian (۰-۹) digits to standard readable digits (0-9)
export function toUrduStandardDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

// Explicit 12 Islamic Hijri months (1 = Muharram through 12 = Zilhijjah)
export const HIJRI_MONTHS: Record<Language, readonly string[]> = {
  ur: [
    'محرم',
    'صفر',
    'ربیع الاول',
    'ربیع الثانی',
    'جمادی الاول',
    'جمادی الثانی',
    'رجب',
    'شعبان',
    'رمضان',
    'شوال',
    'ذی قعدہ',
    'ذی الحجہ',
  ],
  hi: [
    'मुहर्रम',
    'सफ़र',
    'रबी-उल-अव्वल',
    'रबी-उस-सानी',
    'जमादी-उल-अव्वल',
    'जमादी-उस-सानी',
    'रजब',
    'शाबान',
    'रमज़ान',
    'शव्वाल',
    'ज़िलक़ादा',
    'ज़िलहिज्जा',
  ],
  en: [
    'Muharram',
    'Safar',
    'Rabi al-Awwal',
    'Rabi al-Thani',
    'Jumada al-Awwal',
    'Jumada al-Thani',
    'Rajab',
    'Shaban',
    'Ramadan',
    'Shawwal',
    'Dhul Qadah',
    'Dhul Hijjah',
  ],
};

export interface HijriParts {
  day: number;
  month: number; // 1-12
  year: number;
}

/**
 * Pure algorithmic Kuwaiti / Tabular Hijri calendar fallback
 * Used automatically if a mobile browser lacks Islamic calendar ICU support.
 */
function calculateTabularHijri(date: Date): HijriParts {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();

  let m = month;
  let y = year;
  if (m < 3) {
    y -= 1;
    m += 12;
  }

  let a = Math.floor(y / 100);
  let b = 2 - a + Math.floor(a / 4);
  if (y < 1583) b = 0;
  if (y === 1582) {
    if (m > 10) b = -10;
    if (m === 10) {
      b = 0;
      if (day > 4) b = -10;
    }
  }

  const jd =
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    b -
    1524;

  const iyear = 10631 / 30;
  const epochastro = 1948084;
  const shift1 = 8.01 / 60;

  let z = jd - epochastro;
  const cyc = Math.floor(z / 10631);
  z = z - 10631 * cyc;
  const j = Math.floor((z - shift1) / iyear);
  const iy = 30 * cyc + j;
  z = z - Math.floor(j * iyear + shift1);
  let im = Math.floor((z + 28.5001) / 29.5);
  if (im === 13) im = 12;
  const id = z - Math.floor(29.5001 * im - 29);

  return {
    day: Math.max(1, Math.min(30, id)),
    month: Math.max(1, Math.min(12, im)),
    year: iy,
  };
}

/**
 * Resolve numeric Hijri parts { day, month (1..12), year } consistently on all devices.
 */
export function getHijriParts(date: Date): HijriParts {
  const locales = [
    'en-u-ca-islamic-umalqura-nu-latn',
    'en-u-ca-islamic-umalqura',
    'en-u-ca-islamic-nu-latn',
    'en-u-ca-islamic',
  ];

  for (const locale of locales) {
    try {
      const formatter = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
      });
      const parts = formatter.formatToParts(date);
      const dayRaw = parts.find((p) => p.type === 'day')?.value || '';
      const monthRaw = parts.find((p) => p.type === 'month')?.value || '';
      const yearRaw = parts.find((p) => p.type === 'year')?.value || '';

      const day = parseInt(toUrduStandardDigits(dayRaw), 10);
      const month = parseInt(toUrduStandardDigits(monthRaw), 10);
      const year = parseInt(toUrduStandardDigits(yearRaw), 10);

      // Verify ICU genuinely resolved an Islamic Hijri year (between 1300 and 1700), not Gregorian fallback
      if (
        Number.isFinite(day) &&
        Number.isFinite(month) &&
        Number.isFinite(year) &&
        day >= 1 &&
        day <= 30 &&
        month >= 1 &&
        month <= 12 &&
        year >= 1300 &&
        year <= 1700
      ) {
        return { day, month, year };
      }
    } catch {
      // Try next fallback
    }
  }

  return calculateTabularHijri(date);
}

export function getHijriMonthName(monthNumber: number, language: Language = 'ur'): string {
  const list = HIJRI_MONTHS[language] || HIJRI_MONTHS.ur;
  const safeIndex = Math.max(0, Math.min(11, monthNumber - 1));
  return list[safeIndex];
}

export function formatHijriFullDate(date: Date, language: Language = 'ur'): string {
  const { day, month, year } = getHijriParts(date);
  const monthName = getHijriMonthName(month, language);

  if (language === 'hi') {
    return `${day} ${monthName} ${year} हिजरी`;
  }
  if (language === 'en') {
    return `${day} ${monthName} ${year} AH`;
  }
  return `${day} ${monthName} ${year} ہجری`;
}

export function formatHijriMonthYear(date: Date, language: Language = 'ur'): string {
  const { month, year } = getHijriParts(date);
  const monthName = getHijriMonthName(month, language);

  if (language === 'hi') {
    return `${monthName} ${year} हिजरी`;
  }
  if (language === 'en') {
    return `${monthName} ${year} AH`;
  }
  return `${monthName} ${year} ہجری`;
}

export function formatHijriDay(date: Date): string {
  const { day } = getHijriParts(date);
  return String(day);
}

export function formatHijriShortMonth(date: Date, language: Language = 'ur'): string {
  const { month } = getHijriParts(date);
  return getHijriMonthName(month, language);
}

export function shiftDateByDays(date: Date, offsetDays: number): Date {
  const clamped = Math.max(-2, Math.min(2, Math.trunc(offsetDays || 0)));
  if (clamped === 0) return date;
  return new Date(date.getTime() + clamped * 24 * 60 * 60 * 1000);
}

export interface DualScriptHijriDate {
  urdu: string;
  english: string;
  hindi: string;
  parts: HijriParts;
}

export function formatDualScriptHijri(date: Date, offsetDays: number = 0): DualScriptHijriDate {
  const shifted = shiftDateByDays(date, offsetDays);
  const parts = getHijriParts(shifted);
  const monthUr = getHijriMonthName(parts.month, 'ur');
  const monthEn = getHijriMonthName(parts.month, 'en');
  const monthHi = getHijriMonthName(parts.month, 'hi');
  return {
    urdu: `${parts.day} ${monthUr} ${parts.year} ہجری`,
    english: `${parts.day} ${monthEn} ${parts.year} AH`,
    hindi: `${parts.day} ${monthHi} ${parts.year} हिजरी`,
    parts,
  };
}

