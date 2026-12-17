import React, { useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { HADITH_CYCLE_LENGTH } from '../lib/dailyHadiths';
import {
  ArrowRight,
  BookA,
  BookMarked,
  BookOpen,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  ScrollText,
  Users,
} from 'lucide-react';

import { DailyAhadithWidget } from './DailyAhadithWidget';

export type LibraryBookId =
  | 'hadith'
  | 'taqreer'
  | 'fazail'
  | 'names'
  | 'lughat'
  | 'khutbat_shaheed';

interface LibraryHomeShowcaseProps {
  onOpenBook: (bookId: LibraryBookId) => void;
  onOpenCalendar?: () => void;
}

interface BookShowcaseItem {
  id: LibraryBookId;
  number: string;
  positionClass: string;
  spokeX: number;
  spokeY: number;
  icon: React.ComponentType<{ className?: string }>;
  accentBg: string;
  accentText: string;
  shortTitleUr: string;
  shortTitleHi: string;
  shortTitleEn: string;
  titleUr: string;
  titleHi: string;
  titleEn: string;
  arabicSubtitle: string;
  descUr: string;
  descHi: string;
  descEn: string;
  metaUr: string;
  metaHi: string;
  metaEn: string;
}

/**
 * 6 books placed on a true 6-point hexagon orbit (radius 36%, 60deg intervals starting at -90deg top)
 * around the central Islamic Round Table hub so every circular medallion has generous clearance
 * on both 360px smartphones and 1440px desktops.
 */
const LIBRARY_BOOKS: BookShowcaseItem[] = [
  {
    id: 'hadith',
    number: '01',
    positionClass: 'left-[50%] top-[14%]',
    spokeX: 50,
    spokeY: 14,
    icon: BookOpenText,
    accentBg: 'bg-emerald-950',
    accentText: 'text-amber-300',
    shortTitleUr: 'احادیثِ مبارکہ',
    shortTitleHi: 'हदीस संग्रह',
    shortTitleEn: 'Ahadis',
    titleUr: 'احادیثِ مبارکہ',
    titleHi: 'हदीस संग्रह (अहादीस-ए-मुबारका)',
    titleEn: 'Ahadis-e-Mubarka',
    arabicSubtitle: 'أَحَادِيثُ النَّبِيِّ ﷺ',
    descUr: 'صحیح بخاری، مسلم اور مستند کتبِ حدیث سے منتخب احادیث مع اردو آڈیو اور پنج وقتہ نماز کی فضیلت۔',
    descHi: 'सहीह बुख़ारी, मुस्लिम व प्रामाणिक किताबों से चुनिंदा हदीसें, पाँच वक़्त की नमाज़ की फ़ज़ीलत और उर्दू ऑडियो।',
    descEn: 'Authentic Hadiths from Sahih Bukhari & Muslim with 5 daily prayer virtues and Urdu audio playback.',
    metaUr: `${HADITH_CYCLE_LENGTH} مستند احادیث · 5 نمازوں کی فضیلت · اردو آواز`,
    metaHi: `${HADITH_CYCLE_LENGTH} प्रामाणिक हदीसें · 5 नमाज़ों की फ़ज़ीलत · उर्दू ऑडियो`,
    metaEn: `${HADITH_CYCLE_LENGTH} Authentic Hadiths · 5 Prayer Virtues · Urdu Audio`,
  },
  {
    id: 'taqreer',
    number: '02',
    positionClass: 'left-[81.18%] top-[32%]',
    spokeX: 81.18,
    spokeY: 32,
    icon: ScrollText,
    accentBg: 'bg-[#114232]',
    accentText: 'text-amber-300',
    shortTitleUr: '12 ماہ تقریریں',
    shortTitleHi: '12 माह तक़रीरें',
    shortTitleEn: '12 Months',
    titleUr: '12 مہینوں کی تقریریں',
    titleHi: '12 महीनों की तक़रीरें',
    titleEn: '12 Months Islamic Speeches',
    arabicSubtitle: 'خُطَبُ الشُّهُورِ الْإِسْلَامِيَّةِ',
    descUr: 'محرم تا ذوالحجہ تمام 12 اسلامی مہینوں کے پُرجوش بیانات، قرآنی آیات، اشعار اور صاف پرنٹ / PDF سہولت۔',
    descHi: 'मुहर्रम से ज़िलहिज्जा तक सभी 12 इस्लामी महीनों के जोशीले बयान (8–15 मिनट), क़ुरआनी आयतें, शेर व प्रिंट/PDF।',
    descEn: 'Detailed 8–15 min speeches for all 12 Hijri months with Qur’anic ayats, Urdu poetry, and clean PDF export.',
    metaUr: '12 اسلامی مہینے · 8 تا 15 منٹ بیانات · پرنٹ و PDF',
    metaHi: '12 इस्लामी महीने · 8–15 मिनट बयान · प्रिंट व PDF',
    metaEn: '12 Hijri Months · 8–15 Min Speeches · Print & PDF',
  },
  {
    id: 'fazail',
    number: '03',
    positionClass: 'left-[81.18%] top-[68%]',
    spokeX: 81.18,
    spokeY: 68,
    icon: BookOpen,
    accentBg: 'bg-stone-900',
    accentText: 'text-amber-300',
    shortTitleUr: 'فضائلِ اعمال',
    shortTitleHi: 'फ़ज़ाइल-ए-आमाल',
    shortTitleEn: 'Fazail-e-Amaal',
    titleUr: 'فضائلِ اعمال (مکمل)',
    titleHi: 'फ़ज़ाइल-ए-आमाल (मुकम्मल)',
    titleEn: 'Fazail-e-Amaal',
    arabicSubtitle: 'فَضَائِلُ الْأَعْمَالِ',
    descUr: 'حکایاتِ صحابہ، فضائلِ نماز، قرآن، ذکر، تبلیغ، رمضان، درود اور پستی کا واحد علاج — مکمل 8 کتب۔',
    descHi: 'हिकायात-ए-सहाबा, फ़ज़ाइल-ए-नमाज़, क़ुरआन, ज़िक्र, तब्लीग़, रमज़ान व दुरूद — पूरी 8 किताबें अलग-अलग अध्यायों में।',
    descEn: 'Complete 8 books including Hikayat-e-Sahaba, Fazail-e-Namaz, Qur’an, Zikr, Ramadan, and Durood.',
    metaUr: '8 مکمل کتب · باب وار مطالعہ · بُک مارک',
    metaHi: '8 संपूर्ण किताबें · अध्यायवार पठन · बुकमार्क',
    metaEn: '8 Complete Books · Chapter Reader · Bookmarks',
  },
  {
    id: 'names',
    number: '04',
    positionClass: 'left-[50%] top-[86%]',
    spokeX: 50,
    spokeY: 86,
    icon: Users,
    accentBg: 'bg-amber-900',
    accentText: 'text-amber-200',
    shortTitleUr: 'اسلامی نام',
    shortTitleHi: 'इस्लामी नाम',
    shortTitleEn: 'Islamic Names',
    titleUr: 'اسلامی نام (ا تا ی)',
    titleHi: 'इस्लामी नाम (अलिफ़ से या)',
    titleEn: 'Islamic Names (ا–ی)',
    arabicSubtitle: 'الْأَسْمَاءُ الْإِسْلَامِيَّةُ',
    descUr: 'لڑکوں اور لڑکیوں کے خوبصورت بامعنی اسلامی نام، اردو حروفِ تہجی (ا تا ی) اور ہندی و انگریزی معانی کے ساتھ۔',
    descHi: 'लड़कों व लड़कियों के खूबसूरत बा-मानी इस्लामी नाम, अलिफ़ से या तक खोज और हिंदी-उर्दू अर्थ के साथ।',
    descEn: 'Meaningful Islamic names for boys & girls indexed from Alif to Yaa with Urdu, Hindi & English meanings.',
    metaUr: '1,740+ لڑکے و لڑکیوں کے نام · حروفِ تہجی · معانی سمیت',
    metaHi: '1,740+ लड़के व लड़कियों के नाम · अलिफ़–या · अर्थ सहित',
    metaEn: '1,740+ Boys & Girls Names · Alif–Yaa · Meanings',
  },
  {
    id: 'lughat',
    number: '05',
    positionClass: 'left-[18.82%] top-[68%]',
    spokeX: 18.82,
    spokeY: 68,
    icon: BookA,
    accentBg: 'bg-teal-900',
    accentText: 'text-amber-200',
    shortTitleUr: 'فیروز اللغات',
    shortTitleHi: 'फ़ीरोज़ुल लुग़ात',
    shortTitleEn: 'Feerozul Lughat',
    titleUr: 'فیروز اللغات',
    titleHi: 'फ़ीरोज़ुल लुग़ात (उर्दू शब्दकोश)',
    titleEn: 'Feerozul Lughat',
    arabicSubtitle: 'فِيرُوزُ اللُّغَاتِ',
    descUr: 'دینی، شرعی، اخلاقی، علمی اور کلاسیکی اردو الفاظ کے مستند معانی، تلفظ اور اردو آواز کے ساتھ۔',
    descHi: 'दीनी, शरई, नैतिक, इल्मी और क्लासिकी उर्दू शब्दों के प्रामाणिक अर्थ, उच्चारण व उर्दू ऑडियो।',
    descEn: 'Classic Urdu dictionary with Islamic, literary & scholarly words, clear meanings and Urdu pronunciation.',
    metaUr: 'دینی و ادبی الفاظ · تلفظ و آواز · محفوظ فہرست',
    metaHi: 'दीनी व साहित्यिक शब्द · उच्चारण · बुकमार्क',
    metaEn: 'Islamic & Literary Words · Audio · Bookmarks',
  },
  {
    id: 'khutbat_shaheed',
    number: '06',
    positionClass: 'left-[18.82%] top-[32%]',
    spokeX: 18.82,
    spokeY: 32,
    icon: BookMarked,
    accentBg: 'bg-zinc-900',
    accentText: 'text-amber-200',
    shortTitleUr: 'خطباتِ شہید',
    shortTitleHi: 'ख़ुत्बाते शहीद',
    shortTitleEn: 'Khutbat-e-Shaheed',
    titleUr: 'خُطُبَاتِ شَہِید (مکمل عربی کتاب)',
    titleHi: 'ख़ुत्बाते शहीद (मुकम्मल अरबी किताब)',
    titleEn: 'Khutbat-e-Shaheed (Complete Arabic)',
    arabicSubtitle: 'خُطُبَاتُ الشَّهِيدِ',
    descUr: 'جمعہ، عیدین، نکاح اور 12 اسلامی مہینوں کے مکمل عربی خطبات مع اعراب، صاف تلفظ، بُک مارک اور سفید کتاب پرنٹ۔',
    descHi: 'जुमा, ईदैन, निकाह और 12 इस्लामी महीनों के मुकम्मल अरबी ख़ुत्बे (हरकात व साफ़ उच्चारण), बुकमार्क व सफेद प्रिंट/PDF।',
    descEn: 'Complete Arabic Khutbahs with full Harkat & pronunciation for Jumu’ah, Eidain, Nikah & all 12 Hijri months.',
    metaUr: '27 مکمل عربی خطبات · اعراب و تلفظ · سفید کتاب و PDF',
    metaHi: '27 मुकम्मल अरबी ख़ुत्बे · हरकात व उच्चारण · सफेद प्रिंट/PDF',
    metaEn: '27 Arabic Sermons · Full Harkat & Pronunciation · White Print/PDF',
  },
];

const IslamicStarCrest: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
    <polygon
      points="18,2 22.5,13.5 34,18 22.5,22.5 18,34 13.5,22.5 2,18 13.5,13.5"
      stroke="#064E3B"
      strokeWidth="1.4"
      fill="#F5ECD9"
    />
    <rect
      x="10.5"
      y="10.5"
      width="15"
      height="15"
      transform="rotate(45 18 18)"
      stroke="#B45309"
      strokeOpacity="0.7"
      strokeWidth="1.1"
      fill="none"
    />
    <circle cx="18" cy="18" r="2.6" fill="#064E3B" />
  </svg>
);

export const LibraryHomeShowcase: React.FC<LibraryHomeShowcaseProps> = ({
  onOpenBook,
  onOpenCalendar,
}) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const dir = isUrdu ? 'rtl' : 'ltr';

  const [activeBookId, setActiveBookId] = useState<LibraryBookId>('hadith');

  const activeIndex = Math.max(
    0,
    LIBRARY_BOOKS.findIndex((book) => book.id === activeBookId)
  );
  const activeBook = LIBRARY_BOOKS[activeIndex] || LIBRARY_BOOKS[0];

  const handleCycleBook = (delta: number) => {
    const nextIdx = (activeIndex + delta + LIBRARY_BOOKS.length) % LIBRARY_BOOKS.length;
    setActiveBookId(LIBRARY_BOOKS[nextIdx].id);
  };

  const activeTitle = isUrdu
    ? activeBook.titleUr
    : isHindi
      ? activeBook.titleHi
      : activeBook.titleEn;
  const activeShortTitle = isUrdu
    ? activeBook.shortTitleUr
    : isHindi
      ? activeBook.shortTitleHi
      : activeBook.shortTitleEn;
  const activeDesc = isUrdu
    ? activeBook.descUr
    : isHindi
      ? activeBook.descHi
      : activeBook.descEn;
  const activeMeta = isUrdu
    ? activeBook.metaUr
    : isHindi
      ? activeBook.metaHi
      : activeBook.metaEn;

  return (
    <section
      dir={dir}
      aria-label={
        isUrdu
          ? 'روزانہ حدیث اور اسلامی کتب'
          : isHindi
            ? 'दैनिक हदीस व इस्लामी किताबें'
            : 'Daily Hadith & Islamic Books'
      }
      className={`rounded-3xl bg-[#FBF9F5] border border-stone-200/90 p-3.5 sm:p-6 lg:p-8 shadow-xs space-y-6 ${
        isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans'
      }`}
    >
      {/* Top Masthead: Daily Rotating Hadith */}
      <DailyAhadithWidget onOpenCalendar={onOpenCalendar} embedded />

      {/* Circular Round Table Library Stage */}
      <div className="rounded-2xl sm:rounded-3xl bg-[#FBF6EC] border border-[#D8C9AA] px-3 py-5 sm:px-6 sm:py-8 md:py-10">
        {/* Subtle Editorial Caption above Round Table */}
        <div className="text-center mb-3 sm:mb-4 space-y-0.5">
          <p className="text-xs sm:text-sm font-bold text-[#064E3B] tracking-tight">
            {isUrdu
              ? 'کسی بھی کتاب پر کلک کریں اور مکمل کتابی صفحہ کھولیں'
              : isHindi
                ? 'किसी भी किताब के फ़ोल्डर पर क्लिक करें और किताब के पन्ने की तरह पढ़ें'
                : 'Select any book medallion around the table to open its classic book page'}
          </p>
          <p className="text-[11px] sm:text-xs font-semibold text-[#6B5B45] tabular-nums">
            {isUrdu
              ? '6 مستند اسلامی کتب · گول میز فہرست'
              : isHindi
                ? '6 प्रमुख इस्लामी किताबें · गोल मेज़ फ़ेहरिस्त'
                : '6 Authentic Islamic Books · Round Table Library'}
          </p>
        </div>

        {/* True Circular Round Table Container (always circular on mobile & desktop) */}
        <div
          dir="ltr"
          className="relative mx-auto w-full max-w-[348px] sm:max-w-[540px] md:max-w-[610px] aspect-square select-none"
        >
          {/* Decorative Archival Round Table Surface & Radial Spokes */}
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {/* Warm Radial Table Backing Circle */}
            <circle cx="50" cy="50" r="48.6" fill="#F5ECD9" fillOpacity="0.48" />
            {/* Outer Deep Emerald Rim */}
            <circle
              cx="50"
              cy="50"
              r="48.6"
              fill="none"
              stroke="#064E3B"
              strokeOpacity="0.35"
              strokeWidth="0.45"
            />
            {/* Inner Antique Brass Rim */}
            <circle
              cx="50"
              cy="50"
              r="46.9"
              fill="none"
              stroke="#B45309"
              strokeOpacity="0.4"
              strokeWidth="0.28"
            />
            {/* Circular Orbit Guide Ring connecting the 5 books */}
            <circle
              cx="50"
              cy="50"
              r="36"
              fill="none"
              stroke="#C9B794"
              strokeWidth="0.45"
              strokeDasharray="1.4 1.4"
            />
            {/* Inner Halo Ring around Central Hub */}
            <circle
              cx="50"
              cy="50"
              r="22.5"
              fill="none"
              stroke="#B45309"
              strokeOpacity="0.32"
              strokeWidth="0.28"
            />

            {/* 5 Radial Spokes from Center Hub to each Book Medallion */}
            {LIBRARY_BOOKS.map((book) => {
              const isSelected = book.id === activeBook.id;
              return (
                <line
                  key={`spoke-${book.id}`}
                  x1="50"
                  y1="50"
                  x2={book.spokeX}
                  y2={book.spokeY}
                  stroke={isSelected ? '#064E3B' : '#C9B794'}
                  strokeWidth={isSelected ? '0.68' : '0.35'}
                  strokeOpacity={isSelected ? '0.82' : '0.7'}
                />
              );
            })}
          </svg>

          {/* Center Round Table Hub: Islamic Emblem + Highlighted Book Summary & Open CTA */}
          <div
            dir={dir}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[114px] h-[114px] sm:w-[216px] sm:h-[216px] md:w-[244px] md:h-[244px] rounded-full bg-[#FBF6EC] border-2 border-[#064E3B] ring-1 ring-[#B45309]/50 ring-offset-2 ring-offset-[#FBF6EC] shadow-[0_12px_30px_-14px_rgba(6,78,59,0.35)] flex flex-col items-center justify-center text-center px-2.5 sm:px-5 py-2 sm:py-4 transition-colors"
          >
            <IslamicStarCrest className="w-5 h-5 sm:w-7 sm:h-7 shrink-0 mb-0.5 sm:mb-1" />

            <span
              lang="ar"
              dir="rtl"
              className="font-quran text-[11px] sm:text-sm md:text-base text-[#064E3B] font-semibold leading-snug line-clamp-1"
            >
              {activeBook.arabicSubtitle}
            </span>

            {/* Mobile compact title inside center medallion (tap center to open highlighted book) */}
            <button
              type="button"
              onClick={() => onOpenBook(activeBook.id)}
              className="sm:hidden mt-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-md px-1"
            >
              <span
                className={`block font-black text-[#1C1917] leading-tight ${
                  isUrdu ? 'text-[14px] leading-[1.6]' : 'text-[11px]'
                }`}
              >
                {activeShortTitle}
              </span>
              <span className="block text-[9.5px] font-bold text-[#064E3B] mt-0.5">
                {isUrdu ? 'کھولیں' : isHindi ? 'खोलें' : 'Open'}
              </span>
            </button>

            {/* Tablet / Desktop Full Center Preview + Direct Open CTA */}
            <div className="hidden sm:flex flex-col items-center mt-1 space-y-1.5">
              <h2
                className={`font-black text-[#1C1917] line-clamp-1 ${
                  isUrdu
                    ? 'text-xl md:text-2xl leading-[1.65]'
                    : 'text-sm md:text-base leading-snug'
                }`}
              >
                {activeShortTitle}
              </h2>

              <p
                className={`text-[#57534E] line-clamp-2 max-w-[180px] md:max-w-[200px] ${
                  isUrdu
                    ? 'text-sm leading-[1.85]'
                    : 'text-[11.5px] md:text-xs leading-relaxed'
                }`}
              >
                {activeDesc}
              </p>

              <button
                type="button"
                onClick={() => onOpenBook(activeBook.id)}
                className="min-h-[36px] md:min-h-[40px] px-3.5 md:px-4 rounded-full bg-[#064E3B] hover:bg-emerald-950 text-white inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
              >
                <span className={isUrdu ? 'text-base leading-none' : ''}>
                  {isUrdu ? 'کتاب کھولیں' : isHindi ? 'किताब खोलें' : 'Open Book'}
                </span>
                <ArrowRight
                  className={`w-3.5 h-3.5 shrink-0 ${isUrdu ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          </div>

          {/* 5 Circular Book Folder Medallions evenly orbiting the Round Table */}
          {LIBRARY_BOOKS.map((book) => {
            const Icon = book.icon;
            const isSelected = book.id === activeBook.id;
            const shortTitle = isUrdu
              ? book.shortTitleUr
              : isHindi
                ? book.shortTitleHi
                : book.shortTitleEn;
            const fullTitle = isUrdu ? book.titleUr : isHindi ? book.titleHi : book.titleEn;

            return (
              <button
                key={book.id}
                type="button"
                dir={dir}
                aria-label={fullTitle}
                onMouseEnter={() => setActiveBookId(book.id)}
                onFocus={() => setActiveBookId(book.id)}
                onClick={() => {
                  setActiveBookId(book.id);
                  onOpenBook(book.id);
                }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 z-20 ${book.positionClass} w-[86px] h-[86px] sm:w-[134px] sm:h-[134px] md:w-[148px] md:h-[148px] rounded-full flex flex-col items-center justify-center text-center px-1.5 sm:px-3 transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 ${
                  isSelected
                    ? 'bg-[#FFFDF9] border-2 border-[#064E3B] shadow-[0_12px_26px_-10px_rgba(6,78,59,0.4)] scale-[1.04]'
                    : 'bg-[#FFFDF9] border border-[#C9B794] hover:border-[#064E3B] shadow-xs hover:shadow-md hover:scale-[1.04]'
                }`}
              >
                {/* Book Index Number (visible on sm+) */}
                <span className="hidden sm:block font-mono text-[10px] font-black tracking-widest text-[#B45309] mb-1 leading-none">
                  {book.number}
                </span>

                {/* Circular Icon Disc */}
                <span
                  className={`w-7 h-7 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full ${book.accentBg} ${book.accentText} flex items-center justify-center shrink-0 shadow-xs mb-1 sm:mb-1.5 transition-transform duration-150 group-hover:scale-105`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                </span>

                {/* Book Folder Title */}
                <span
                  className={`font-black text-[#1C1917] group-hover:text-[#064E3B] transition-colors line-clamp-2 ${
                    isUrdu
                      ? 'text-[12.5px] sm:text-base md:text-lg leading-[1.6]'
                      : isHindi
                        ? 'text-[10px] sm:text-xs md:text-[13px] leading-tight'
                        : 'text-[10px] sm:text-xs md:text-[13px] leading-tight'
                  }`}
                >
                  {shortTitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Focused Book Archival Summary Strip (provides full summary + prev/next browse on mobile, clean metadata bar on desktop) */}
        <div className="mt-5 sm:mt-6 pt-4 border-t border-[#D8C9AA] max-w-2xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1 min-w-0 text-center sm:text-start">
              <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-bold text-[#064E3B]">
                <span className="font-mono tabular-nums">{activeBook.number}</span>
                <span aria-hidden="true" className="text-[#B45309]/70">
                  ·
                </span>
                <span className={isUrdu ? 'text-lg leading-[1.6]' : 'text-sm'}>
                  {activeTitle}
                </span>
              </div>
              <p
                className={`sm:hidden text-[#57534E] ${
                  isUrdu ? 'text-base leading-[2.0]' : 'text-xs leading-relaxed'
                }`}
              >
                {activeDesc}
              </p>
              <p className="text-xs font-semibold text-[#6B5B45]">{activeMeta}</p>
            </div>

            {/* Compact Prev / Next + Open Controls */}
            <div className="flex items-center justify-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCycleBook(-1)}
                aria-label={isUrdu ? 'پچھلی کتاب' : isHindi ? 'पिछली किताब' : 'Previous book'}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#F5ECD9] hover:bg-[#EDE0C6] border border-[#D8C9AA] text-[#064E3B] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => onOpenBook(activeBook.id)}
                className="min-h-[44px] px-4 rounded-xl bg-[#064E3B] hover:bg-emerald-950 text-white inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className={isUrdu ? 'text-lg leading-none' : ''}>
                  {isUrdu ? 'کتاب کھولیں' : isHindi ? 'किताब खोलें' : 'Open Book'}
                </span>
                <ArrowRight className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => handleCycleBook(1)}
                aria-label={isUrdu ? 'اگلی کتاب' : isHindi ? 'अगली किताब' : 'Next book'}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#F5ECD9] hover:bg-[#EDE0C6] border border-[#D8C9AA] text-[#064E3B] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
