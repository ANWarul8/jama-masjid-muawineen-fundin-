import { Language } from '../types';

export interface MonthOption {
  value: string; // '01' - '12'
  ur: string;
  hi: string;
  en: string;
}

export const MONTHS: MonthOption[] = [
  { value: '01', ur: 'جنوری', hi: 'जनवरी', en: 'January' },
  { value: '02', ur: 'فروری', hi: 'फ़रवरी', en: 'February' },
  { value: '03', ur: 'مارچ', hi: 'मार्च', en: 'March' },
  { value: '04', ur: 'اپریل', hi: 'अप्रैल', en: 'April' },
  { value: '05', ur: 'مئی', hi: 'मई', en: 'May' },
  { value: '06', ur: 'جون', hi: 'जून', en: 'June' },
  { value: '07', ur: 'جولائی', hi: 'जुलाई', en: 'July' },
  { value: '08', ur: 'اگست', hi: 'अगस्त', en: 'August' },
  { value: '09', ur: 'ستمبر', hi: 'सितम्बर', en: 'September' },
  { value: '10', ur: 'اکتوبر', hi: 'अक्टूबर', en: 'October' },
  { value: '11', ur: 'نومبر', hi: 'नवम्बर', en: 'November' },
  { value: '12', ur: 'دسمبر', hi: 'दिसम्बर', en: 'December' },
];

export const MONTH_MAP: Record<string, { ur: string; hi: string; en: string }> = {
  '01': { ur: 'جنوری', hi: 'जनवरी', en: 'January' },
  '02': { ur: 'فروری', hi: 'फ़रवरी', en: 'February' },
  '03': { ur: 'مارچ', hi: 'मार्च', en: 'March' },
  '04': { ur: 'اپریل', hi: 'अप्रैल', en: 'April' },
  '05': { ur: 'مئی', hi: 'मई', en: 'May' },
  '06': { ur: 'جون', hi: 'जून', en: 'June' },
  '07': { ur: 'جولائی', hi: 'जुलाई', en: 'July' },
  '08': { ur: 'اگست', hi: 'अगस्त', en: 'August' },
  '09': { ur: 'ستمبر', hi: 'सितम्बर', en: 'September' },
  '10': { ur: 'اکتوبر', hi: 'अक्टूबर', en: 'October' },
  '11': { ur: 'نومبر', hi: 'नवम्बर', en: 'November' },
  '12': { ur: 'دسمبر', hi: 'दिसम्बर', en: 'December' },
};

export function formatPeriodLabel(period: string, language: Language): string {
  if (!period || period === 'all') {
    return language === 'ur' 
      ? 'مکمل ریکارڈز (تمام مہینے)' 
      : language === 'hi' 
        ? 'सभी महीने (सम्पूर्ण रिकॉर्ड)' 
        : 'All Months (All Time)';
  }

  const parts = period.split('-');
  if (parts.length < 2) return period;

  const y = parts[0];
  const m = parts[1];
  const mObj = MONTH_MAP[m];
  const mName = mObj ? (mObj[language] || mObj.en) : m;

  return `${mName} ${y}`;
}

export function getPreviousMonthString(period: string): string {
  const [yStr, mStr] = period.split('-');
  let y = parseInt(yStr, 10);
  let m = parseInt(mStr, 10);
  m -= 1;
  if (m < 1) {
    m = 12;
    y -= 1;
  }
  return `${y}-${String(m).padStart(2, '0')}`;
}

export function getNextMonthString(period: string): string {
  const [yStr, mStr] = period.split('-');
  let y = parseInt(yStr, 10);
  let m = parseInt(mStr, 10);
  m += 1;
  if (m > 12) {
    m = 1;
    y += 1;
  }
  return `${y}-${String(m).padStart(2, '0')}`;
}
