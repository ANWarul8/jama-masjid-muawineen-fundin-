import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { applyBrandWatermarkToJsPdf } from './brandWatermark';
import { Language } from '../types';
import {
  Coordinates,
  DEFAULT_PRAYER_OFFSETS,
  PrayerTimeOffsets,
  calculatePrayerTimes,
} from './prayerTimes';

export interface AnnualTimetableRow {
  day: number;
  dateLabel: string;
  weekdayLabel: string;
  isFriday: boolean;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export interface AnnualTimetableMonthData {
  year: number;
  monthIndex: number; // 0..11
  monthName: string;
  monthShort: string;
  rows: AnnualTimetableRow[];
}

export interface AnnualTimetableCopy {
  lang: Language;
  dir: 'rtl' | 'ltr';
  title: string;
  subtitle: string;
  standardLabel: string;
  locationLabel: string;
  footerAlertNote: string;
  jumuahTag: string;
  months: string[];
  monthsShort: string[];
  weekdays: string[];
  columns: {
    date: string;
    day: string;
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  pageOf: (page: number, total: number) => string;
  generatingProgress: (current: number, total: number, monthName: string) => string;
}

export interface MosqueNamesByLang {
  ur: string;
  hi: string;
  en: string;
}

const TIMETABLE_COPY: Record<Language, AnnualTimetableCopy> = {
  ur: {
    lang: 'ur',
    dir: 'rtl',
    title: 'سالانہ نقشۂ اوقاتِ نماز',
    subtitle: 'پنجگانہ اوقاتِ نماز برائے پورا سال',
    standardLabel: 'معیار: جامعۃ العلوم الاسلامیہ کراچی (حنفی)',
    locationLabel: 'مقام',
    footerAlertNote: 'عین نماز کے وقت بیک گراؤنڈ پش الرٹ دستیاب ہے',
    jumuahTag: 'جمعہ',
    months: [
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
    ],
    monthsShort: [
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
    ],
    weekdays: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
    columns: {
      date: 'تاریخ',
      day: 'دن',
      fajr: 'فجر',
      sunrise: 'طلوعِ آفتاب',
      dhuhr: 'ظہر',
      asr: 'عصر (حنفی)',
      maghrib: 'مغرب',
      isha: 'عشاء',
    },
    pageOf: (page, total) => `صفحہ ${page} از ${total}`,
    generatingProgress: (current, total, monthName) =>
      `${monthName} (${current}/${total}) تیار ہو رہا ہے...`,
  },
  hi: {
    lang: 'hi',
    dir: 'ltr',
    title: 'सालाना नमाज़ टाइमटेबल',
    subtitle: 'पूरे साल के पाँचों वक़्त की नमाज़ का समय',
    standardLabel: 'मानक: कराची हनफ़ी (असर 2x)',
    locationLabel: 'स्थान',
    footerAlertNote: 'ठीक नमाज़ शुरू होने पर बैकग्राउंड पुश अलर्ट उपलब्ध',
    jumuahTag: 'जुमा',
    months: [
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
    ],
    monthsShort: [
      'जन',
      'फ़र',
      'मार्च',
      'अप्रै',
      'मई',
      'जून',
      'जुला',
      'अग',
      'सित',
      'अक्टू',
      'नवं',
      'दिस',
    ],
    weekdays: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'जुमा', 'शनि'],
    columns: {
      date: 'तारीख़',
      day: 'दिन',
      fajr: 'फ़ज्र',
      sunrise: 'सूर्योदय',
      dhuhr: 'ज़ुहर',
      asr: 'असर (हनफ़ी)',
      maghrib: 'मग़रिब',
      isha: 'इशा',
    },
    pageOf: (page, total) => `पेज ${page} / ${total}`,
    generatingProgress: (current, total, monthName) =>
      `${monthName} (${current}/${total}) तैयार हो रहा है...`,
  },
  en: {
    lang: 'en',
    dir: 'ltr',
    title: 'Annual Namaz Timetable',
    subtitle: 'Complete 12-Month Daily Prayer Schedule',
    standardLabel: 'Karachi Hanafi Standard (Asr 2x)',
    locationLabel: 'Location',
    footerAlertNote: 'Exact Prayer-Start Background Push Alerts Enabled',
    jumuahTag: "Jumu'ah",
    months: [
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
    ],
    monthsShort: [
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
    ],
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    columns: {
      date: 'Date',
      day: 'Day',
      fajr: 'Fajr',
      sunrise: 'Sunrise',
      dhuhr: 'Dhuhr',
      asr: 'Asr (Hanafi)',
      maghrib: 'Maghrib',
      isha: 'Isha',
    },
    pageOf: (page, total) => `Page ${page} of ${total}`,
    generatingProgress: (current, total, monthName) =>
      `Generating ${monthName} (${current}/${total})...`,
  },
};

export function getAnnualTimetableCopy(lang: Language): AnnualTimetableCopy {
  return TIMETABLE_COPY[lang] || TIMETABLE_COPY.en;
}

export function resolveLocalizedMosqueName(
  mosqueNames: MosqueNamesByLang | string | undefined,
  lang: Language
): string {
  if (!mosqueNames) {
    return lang === 'ur'
      ? 'جامع مسجد ڈہرپور'
      : lang === 'hi'
        ? 'जामा मस्जिद डहरपुर'
        : 'Jama Masjid Daharpur';
  }
  if (typeof mosqueNames === 'string') {
    return mosqueNames;
  }
  if (lang === 'ur') return mosqueNames.ur || mosqueNames.en || 'جامع مسجد ڈہرپور';
  if (lang === 'hi') return mosqueNames.hi || mosqueNames.en || 'जामा मस्जिद डहरपुर';
  return mosqueNames.en || 'Jama Masjid Daharpur';
}

export function formatDisplayLocation(coords: Coordinates, lang: Language): string {
  const raw = (coords.locationName || '').replace(/^📍\s*/, '').trim();
  if (raw) return raw;
  const fallback =
    lang === 'ur'
      ? 'ڈہرپور، انڈیا'
      : lang === 'hi'
        ? 'डहरपुर, भारत'
        : 'Daharpur, India';
  return fallback;
}

/**
 * Builds calculated prayer time rows for a single month in the requested language.
 */
export function buildAnnualTimetableMonth(options: {
  year: number;
  monthIndex: number; // 0..11
  coords: Coordinates;
  offsets?: PrayerTimeOffsets;
  language: Language;
}): AnnualTimetableMonthData {
  const { year, monthIndex, coords, offsets = DEFAULT_PRAYER_OFFSETS, language } = options;
  const copy = getAnnualTimetableCopy(language);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const rows: AnnualTimetableRow[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(year, monthIndex, day, 12, 0, 0);
    const weekdayIdx = dateObj.getDay();
    const res = calculatePrayerTimes(dateObj, coords, offsets, null);
    const dayStr = String(day).padStart(2, '0');

    rows.push({
      day,
      dateLabel: `${dayStr} ${copy.monthsShort[monthIndex]}`,
      weekdayLabel: copy.weekdays[weekdayIdx],
      isFriday: weekdayIdx === 5,
      fajr: res.fajr,
      sunrise: res.sunrise,
      dhuhr: res.dhuhr,
      asr: res.asr,
      maghrib: res.maghrib,
      isha: res.isha,
    });
  }

  return {
    year,
    monthIndex,
    monthName: copy.months[monthIndex],
    monthShort: copy.monthsShort[monthIndex],
    rows,
  };
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Builds an explicit sRGB/hex-styled A4 HTML page (794x1123px) for a single month.
 * Uses zero Tailwind oklch() variables so html2canvas renders crisp, identical A4 pages
 * across Urdu (RTL Nastaleeq), Hindi (Devanagari), and English.
 */
function buildA4MonthPageHtml(params: {
  monthData: AnnualTimetableMonthData;
  language: Language;
  mosqueName: string;
  displayPlace: string;
  coords: Coordinates;
}): string {
  const { monthData, language, mosqueName, displayPlace, coords } = params;
  const copy = getAnnualTimetableCopy(language);
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const fontStack = isUrdu
    ? "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', 'Amiri', serif"
    : isHindi
      ? "'Noto Sans Devanagari', 'Plus Jakarta Sans', sans-serif"
      : "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";

  const monoStack = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
  const coordText = `${coords.latitude.toFixed(3)}°N, ${coords.longitude.toFixed(3)}°E`;

  // Row height tuned so 31 rows always fit cleanly inside 1123px A4 height
  const rowCount = monthData.rows.length;
  const cellPadY = rowCount >= 31 ? (isUrdu ? '2px' : '4.5px') : isUrdu ? '3px' : '5px';
  const textFontSize = isUrdu ? '14.5px' : isHindi ? '11.5px' : '11.5px';
  const textLineHeight = isUrdu ? '1.35' : '1.25';
  const headerFontSize = isUrdu ? '14.5px' : isHindi ? '11.5px' : '11.5px';
  const timeFontSize = '11.5px';

  const bodyRowsHtml = monthData.rows
    .map((row, idx) => {
      const bg = row.isFriday
        ? '#ecfdf5'
        : idx % 2 === 1
          ? '#f8fafc'
          : '#ffffff';
      const textColor = row.isFriday ? '#064e3b' : '#0f172a';
      const weight = row.isFriday ? '700' : '500';
      const dayWeight = row.isFriday ? '800' : '600';
      const borderCol = row.isFriday ? '#a7f3d0' : '#cbd5e1';

      const cellStyle = `border:1px solid ${borderCol};padding:${cellPadY} 4px;text-align:center;vertical-align:middle;color:${textColor};font-weight:${weight};line-height:${textLineHeight};`;
      const timeCellStyle = `border:1px solid ${borderCol};padding:${cellPadY} 4px;text-align:center;vertical-align:middle;color:${textColor};font-weight:${row.isFriday ? '700' : '600'};font-family:${monoStack};font-size:${timeFontSize};font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate;white-space:nowrap;`;

      return `<tr style="background:${bg};">
        <td style="${cellStyle}font-size:${textFontSize};font-weight:${dayWeight};white-space:nowrap;">${escapeHtml(row.dateLabel)}</td>
        <td style="${cellStyle}font-size:${textFontSize};font-weight:${dayWeight};white-space:nowrap;">${escapeHtml(row.weekdayLabel)}</td>
        <td class="timetable-mono" style="${timeCellStyle}">${escapeHtml(row.fajr)}</td>
        <td class="timetable-mono" style="${timeCellStyle}color:${row.isFriday ? '#065f46' : '#475569'};">${escapeHtml(row.sunrise)}</td>
        <td class="timetable-mono" style="${timeCellStyle}">${escapeHtml(row.dhuhr)}</td>
        <td class="timetable-mono" style="${timeCellStyle}">${escapeHtml(row.asr)}</td>
        <td class="timetable-mono" style="${timeCellStyle}">${escapeHtml(row.maghrib)}</td>
        <td class="timetable-mono" style="${timeCellStyle}">${escapeHtml(row.isha)}</td>
      </tr>`;
    })
    .join('');

  return `
    <div
      data-timetable-lang="${language}"
      dir="${copy.dir}"
      lang="${language}"
      style="width:794px;height:1123px;box-sizing:border-box;background:#ffffff;color:#0f172a;padding:22px 26px 18px 26px;display:flex;flex-direction:column;justify-content:space-between;font-family:${fontStack};overflow:hidden;"
    >
      <div>
        <!-- Header Banner -->
        <div style="background:#022c22;color:#ffffff;border-radius:12px;padding:${isUrdu ? '12px 20px' : '14px 20px'};display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:12px;">
          <div style="min-width:0;flex:1;">
            <div style="font-size:${isUrdu ? '24px' : '19px'};font-weight:800;line-height:${isUrdu ? '1.35' : '1.2'};color:#ffffff;margin-bottom:${isUrdu ? '2px' : '4px'};">
              ${escapeHtml(mosqueName)} — ${escapeHtml(copy.title)} (${monthData.year})
            </div>
            <div style="font-size:${isUrdu ? '14px' : '11.5px'};line-height:1.35;color:#a7f3d0;display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
              <span>${escapeHtml(copy.locationLabel)}: <strong style="color:#ffffff;">${escapeHtml(displayPlace)}</strong></span>
              <span style="opacity:0.55;">·</span>
              <span class="timetable-mono" style="font-family:${monoStack};font-size:11px;direction:ltr;unicode-bidi:isolate;color:#d1fae5;">${escapeHtml(coordText)}</span>
              <span style="opacity:0.55;">·</span>
              <span>${escapeHtml(copy.standardLabel)}</span>
            </div>
          </div>
          <div style="background:#064e3b;border:1px solid #059669;border-radius:10px;padding:${isUrdu ? '6px 16px' : '8px 16px'};text-align:center;flex-shrink:0;">
            <div style="font-size:${isUrdu ? '22px' : '18px'};font-weight:800;color:#ffffff;line-height:${isUrdu ? '1.3' : '1.15'};white-space:nowrap;">
              ${escapeHtml(monthData.monthName)}
            </div>
            <div class="timetable-mono" style="font-family:${monoStack};font-size:12px;font-weight:700;color:#6ee7b7;direction:ltr;margin-top:2px;">
              ${monthData.year}
            </div>
          </div>
        </div>

        <!-- Daily Prayer Schedule Table -->
        <table style="width:100%;border-collapse:collapse;table-layout:fixed;border:1px solid #94a3b8;">
          <thead>
            <tr style="background:#047857;color:#ffffff;">
              <th style="width:13%;border:1px solid #065f46;padding:${isUrdu ? '5px 4px' : '7px 4px'};font-size:${headerFontSize};font-weight:700;text-align:center;line-height:1.3;">${escapeHtml(copy.columns.date)}</th>
              <th style="width:11%;border:1px solid #065f46;padding:${isUrdu ? '5px 4px' : '7px 4px'};font-size:${headerFontSize};font-weight:700;text-align:center;line-height:1.3;">${escapeHtml(copy.columns.day)}</th>
              <th style="width:12.6%;border:1px solid #065f46;padding:${isUrdu ? '5px 4px' : '7px 4px'};font-size:${headerFontSize};font-weight:700;text-align:center;line-height:1.3;">${escapeHtml(copy.columns.fajr)}</th>
              <th style="width:12.6%;border:1px solid #065f46;padding:${isUrdu ? '5px 4px' : '7px 4px'};font-size:${headerFontSize};font-weight:700;text-align:center;line-height:1.3;">${escapeHtml(copy.columns.sunrise)}</th>
              <th style="width:12.6%;border:1px solid #065f46;padding:${isUrdu ? '5px 4px' : '7px 4px'};font-size:${headerFontSize};font-weight:700;text-align:center;line-height:1.3;">${escapeHtml(copy.columns.dhuhr)}</th>
              <th style="width:13%;border:1px solid #065f46;padding:${isUrdu ? '5px 4px' : '7px 4px'};font-size:${headerFontSize};font-weight:700;text-align:center;line-height:1.3;">${escapeHtml(copy.columns.asr)}</th>
              <th style="width:12.6%;border:1px solid #065f46;padding:${isUrdu ? '5px 4px' : '7px 4px'};font-size:${headerFontSize};font-weight:700;text-align:center;line-height:1.3;">${escapeHtml(copy.columns.maghrib)}</th>
              <th style="width:12.6%;border:1px solid #065f46;padding:${isUrdu ? '5px 4px' : '7px 4px'};font-size:${headerFontSize};font-weight:700;text-align:center;line-height:1.3;">${escapeHtml(copy.columns.isha)}</th>
            </tr>
          </thead>
          <tbody>
            ${bodyRowsHtml}
          </tbody>
        </table>
      </div>

      <!-- Page Footer -->
      <div style="border-top:1px solid #cbd5e1;padding-top:8px;margin-top:8px;display:flex;align-items:center;justify-content:space-between;font-size:${isUrdu ? '13px' : '10.5px'};color:#475569;">
        <span style="font-weight:700;color:#065f46;">${escapeHtml(copy.pageOf(monthData.monthIndex + 1, 12))}</span>
        <span>${escapeHtml(copy.footerAlertNote)}</span>
        <span style="font-weight:600;color:#0f172a;">${escapeHtml(displayPlace)}</span>
      </div>
    </div>
  `;
}

export interface DownloadAnnualPdfOptions {
  year: number;
  coords: Coordinates;
  offsets?: PrayerTimeOffsets;
  mosqueNames?: MosqueNamesByLang | string;
  language: Language;
  onProgress?: (current: number, total: number, label: string) => void;
}

/**
 * Generates and downloads a complete 12-month Annual Namaz Timetable PDF
 * rendered crisply in Urdu (RTL Nastaleeq), Hindi (Devanagari), or English.
 */
export async function downloadAnnualNamazTimetablePdf(
  options: DownloadAnnualPdfOptions
): Promise<void> {
  const {
    year,
    coords,
    offsets = DEFAULT_PRAYER_OFFSETS,
    mosqueNames,
    language,
    onProgress,
  } = options;

  const copy = getAnnualTimetableCopy(language);
  const mosqueName = resolveLocalizedMosqueName(mosqueNames, language);
  const displayPlace = formatDisplayLocation(coords, language);

  // Wait briefly for web fonts (Jameel Noori Nastaleeq / Noto Sans Devanagari / Plus Jakarta Sans)
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed cleanly if fonts.ready rejects
    }
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Dedicated off-screen host positioned safely outside the viewport
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.width = '794px';
  host.style.height = '1123px';
  host.style.overflow = 'hidden';
  host.style.backgroundColor = '#ffffff';
  host.style.zIndex = '-1';
  host.style.pointerEvents = 'none';
  document.body.appendChild(host);

  try {
    for (let monthIdx = 0; monthIdx < 12; monthIdx++) {
      if (monthIdx > 0) {
        doc.addPage();
      }

      const monthData = buildAnnualTimetableMonth({
        year,
        monthIndex: monthIdx,
        coords,
        offsets,
        language,
      });

      if (onProgress) {
        onProgress(
          monthIdx + 1,
          12,
          copy.generatingProgress(monthIdx + 1, 12, monthData.monthName)
        );
      }

      host.innerHTML = buildA4MonthPageHtml({
        monthData,
        language,
        mosqueName,
        displayPlace,
        coords,
      });

      const pageNode = host.firstElementChild as HTMLElement;
      // Yield a frame so layout & progress UI paint smoothly
      await new Promise((resolve) => setTimeout(resolve, 25));

      const canvas = await html2canvas(pageNode, {
        scale: 1.5,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: 794,
        height: 1123,
        scrollX: 0,
        scrollY: 0,
        onclone: (clonedDoc) => {
          if (clonedDoc.documentElement) {
            clonedDoc.documentElement.lang = language;
            clonedDoc.documentElement.dir = copy.dir;
            clonedDoc.documentElement.style.fontSize = '100%';
          }
          if (clonedDoc.body) {
            clonedDoc.body.lang = language;
            clonedDoc.body.dir = copy.dir;
            clonedDoc.body.style.margin = '0';
            clonedDoc.body.style.padding = '0';
            clonedDoc.body.style.backgroundColor = '#ffffff';
          }
        },
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.9);
      doc.addImage(imgData, 'JPEG', 0, 0, 210, 297);

      // Immediately release canvas backing store to prevent mobile memory spikes
      canvas.width = 1;
      canvas.height = 1;
    }

    // Stamp unified Muawineen Unified Hub watermark + corner app logo on every month page
    await applyBrandWatermarkToJsPdf(doc);

    const safeSlug =
      (coords.locationName || 'daharpur')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 24) || 'location';

    const fileName = `Namaz_Timetable_${safeSlug}_${year}_${language}.pdf`;

    try {
      const pdfBlob = doc.output('blob');
      const blobUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      window.setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      }, 1500);
    } catch {
      doc.save(fileName);
    }
  } finally {
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}
