import React, { useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { HADITH_CYCLE_LENGTH } from '../lib/dailyHadiths';
import {
  URDU_POETRY_MULTILINE_COUNT,
  URDU_POETRY_TOTAL_COUNT,
} from '../lib/urduPoetryTypes';
import {
  ArrowRight,
  BookA,
  BookMarked,
  BookOpen,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Feather,
  Film,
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
  | 'khutbat_shaheed'
  | 'urdu_poetry'
  | 'nasihat_stories';

interface LibraryHomeShowcaseProps {
  onOpenBook: (bookId: LibraryBookId) => void;
  onOpenCalendar?: () => void;
  sectionPreviews?: React.ReactNode;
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
 * 8 books placed on a true 8-point octagon orbit (radius 38.5%, 45deg intervals starting at -90deg top)
 * around the central Islamic Round Table hub echoing classic 8-point Islamic geometric symmetry.
 */
const LIBRARY_BOOKS: BookShowcaseItem[] = [
  {
    id: 'hadith',
    number: '01',
    positionClass: 'left-[50%] top-[11.5%]',
    spokeX: 50,
    spokeY: 11.5,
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
    positionClass: 'left-[77.22%] top-[22.78%]',
    spokeX: 77.22,
    spokeY: 22.78,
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
    positionClass: 'left-[88.5%] top-[50%]',
    spokeX: 88.5,
    spokeY: 50,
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
    positionClass: 'left-[77.22%] top-[77.22%]',
    spokeX: 77.22,
    spokeY: 77.22,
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
    positionClass: 'left-[50%] top-[88.5%]',
    spokeX: 50,
    spokeY: 88.5,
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
    positionClass: 'left-[22.78%] top-[77.22%]',
    spokeX: 22.78,
    spokeY: 77.22,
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
  {
    id: 'urdu_poetry',
    number: '07',
    positionClass: 'left-[11.5%] top-[50%]',
    spokeX: 11.5,
    spokeY: 50,
    icon: Feather,
    accentBg: 'bg-[#78350F]',
    accentText: 'text-amber-200',
    shortTitleUr: 'اُردو شاعری',
    shortTitleHi: 'उर्दू शायरी',
    shortTitleEn: 'Urdu Poetry',
    titleUr: 'اُردو شاعری (منتخب دیوان)',
    titleHi: 'उर्दू शायरी (चुनिंदा दीवान)',
    titleEn: 'Urdu Poetry Anthology',
    arabicSubtitle: 'مُخْتَارَاتُ الشِّعْرِ الْأُرْدِيِّ',
    descUr: `حمد، نعت، اقبال، غالب اور مشہور شعراء کے ${URDU_POETRY_TOTAL_COUNT} اشعار، رباعیات، قطعات اور نظمیں مع تحت اللفظ و ترنم آڈیو۔`,
    descHi: `हम्द, नात, इक़बाल, ग़ालिब व मशहूर शायरों के ${URDU_POETRY_TOTAL_COUNT} शेर, रुबाई व नज़्में — मुशायरा ऑडियो सहित।`,
    descEn: `${URDU_POETRY_TOTAL_COUNT} classic Urdu couplets & ${URDU_POETRY_MULTILINE_COUNT} Rubaiyat, Qit’at & Nazm poems with Mushaira audio.`,
    metaUr: `${URDU_POETRY_TOTAL_COUNT} اشعار و نظمیں · ${URDU_POETRY_MULTILINE_COUNT} طویل کلام · تحت اللفظ و ترنم`,
    metaHi: `${URDU_POETRY_TOTAL_COUNT} शेर व नज़्में · ${URDU_POETRY_MULTILINE_COUNT} लंबी रचनाएँ · मुशायरा ऑडियो`,
    metaEn: `${URDU_POETRY_TOTAL_COUNT} Works · ${URDU_POETRY_MULTILINE_COUNT} Multi-line Poems · Mushaira Audio`,
  },
  {
    id: 'nasihat_stories',
    number: '08',
    positionClass: 'left-[22.78%] top-[22.78%]',
    spokeX: 22.78,
    spokeY: 22.78,
    icon: Film,
    accentBg: 'bg-[#0F4C3A]',
    accentText: 'text-[#F3DDA0]',
    shortTitleUr: 'نصیحت کہانیاں',
    shortTitleHi: 'नसीहत कहानियाँ',
    shortTitleEn: 'Nasihat Stories',
    titleUr: '3 منٹ کی اسلامی نصیحتیں (اسٹوری بورڈ)',
    titleHi: '3 मिनट की इस्लामी नसीहतें (स्टोरीबोर्ड)',
    titleEn: '3-Min Islamic Nasihat Stories',
    arabicSubtitle: 'قِصَصٌ وَنَصَائِحُ إِسْلَامِيَّةٌ',
    descUr: '12 روزانہ 3 منٹ کی مکمل سین بائی سین اسلامی کہانیاں مع خوبصورت تصاویر، آڈیو بیان اور پرنٹ / PDF۔',
    descHi: '12 रोज़ाना 3 मिनट की पूरी सीन-बाय-सीन इस्लामी कहानियाँ, चित्र, ऑडियो नैरेशन व प्रिंट/PDF सहित।',
    descEn: '12 daily 3-minute animated storyboard scripts with traditional illustrations, audio narration & PDF export.',
    metaUr: '12 روزانہ کہانیاں · 72 مناظر · آڈیو و PDF',
    metaHi: '12 रोज़ाना कहानियाँ · 72 दृश्य · ऑडियो व PDF',
    metaEn: '12 Daily Stories · 72 Scenes · Audio & PDF',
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
  sectionPreviews,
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
      className={`rounded-2xl sm:rounded-3xl bg-[#FBF9F5] border border-stone-200/90 p-2.5 sm:p-3.5 lg:p-4 shadow-xs ${
        isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans'
      }`}
    >
      {/* Single-Screen Cockpit Grid: Left (Hadith + Previews on lg+), Right (Circular 6-Book Wheel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-3 lg:gap-4 items-stretch">
        {/* Left Column: Compact Daily Hadith + Desktop Section Previews */}
        <div className="lg:col-span-5 flex flex-col gap-2.5 sm:gap-3 justify-between min-w-0">
          <DailyAhadithWidget onOpenCalendar={onOpenCalendar} embedded compact />

          {sectionPreviews && (
            <div className="hidden lg:block no-print">{sectionPreviews}</div>
          )}
        </div>

        {/* Right Column: Circular 7-Book Round Table Library Stage */}
        <div className="lg:col-span-7 min-w-0 rounded-2xl bg-[#FBF6EC] border border-[#D8C9AA] px-2.5 py-2.5 sm:px-4 sm:py-3 flex flex-col justify-between">
          {/* Compact Editorial Caption */}
          <div className="text-center mb-1.5 sm:mb-2">
            <p className="text-[11px] sm:text-xs font-bold text-[#064E3B] tracking-tight leading-snug">
              {isUrdu
                ? '8 مستند اسلامی کتب، دیوان و نصیحت کہانیاں · گول میز فہرست'
                : isHindi
                  ? '8 प्रमुख इस्लामी किताबें, दीवान व नसीहत कहानियाँ · गोल मेज़ फ़ेहरिस्त'
                  : '8 Authentic Islamic Books, Poetry & Stories · Round Table Library'}
            </p>
          </div>

          {/* True Circular Round Table Container scaled to fit above the fold on mobile & desktop */}
          <div
            dir="ltr"
            className="relative mx-auto w-full max-w-[276px] sm:max-w-[356px] lg:max-w-[368px] xl:max-w-[398px] aspect-square select-none"
          >
            {/* Decorative Archival Round Table Surface & Radial Spokes */}
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <circle cx="50" cy="50" r="48.6" fill="#F5ECD9" fillOpacity="0.48" />
              <circle
                cx="50"
                cy="50"
                r="48.6"
                fill="none"
                stroke="#064E3B"
                strokeOpacity="0.35"
                strokeWidth="0.45"
              />
              <circle
                cx="50"
                cy="50"
                r="46.9"
                fill="none"
                stroke="#B45309"
                strokeOpacity="0.4"
                strokeWidth="0.28"
              />
              <circle
                cx="50"
                cy="50"
                r="37.5"
                fill="none"
                stroke="#C9B794"
                strokeWidth="0.45"
                strokeDasharray="1.4 1.4"
              />
              <circle
                cx="50"
                cy="50"
                r="22.5"
                fill="none"
                stroke="#B45309"
                strokeOpacity="0.32"
                strokeWidth="0.28"
              />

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

            {/* Center Round Table Hub */}
            <div
              dir={dir}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[94px] h-[94px] sm:w-[130px] sm:h-[130px] lg:w-[136px] lg:h-[136px] xl:w-[144px] xl:h-[144px] rounded-full bg-[#FBF6EC] border-2 border-[#064E3B] ring-1 ring-[#B45309]/50 ring-offset-2 ring-offset-[#FBF6EC] shadow-[0_10px_24px_-12px_rgba(6,78,59,0.35)] flex flex-col items-center justify-center text-center px-2 sm:px-3 py-1.5 sm:py-2 transition-colors"
            >
              <IslamicStarCrest className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 mb-0.5" />

              <span
                lang="ar"
                dir="rtl"
                className="font-quran text-[9.5px] sm:text-[11px] xl:text-xs text-[#064E3B] font-semibold leading-snug line-clamp-1"
              >
                {activeBook.arabicSubtitle}
              </span>

              <button
                type="button"
                onClick={() => onOpenBook(activeBook.id)}
                className="mt-0.5 flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-md px-1"
              >
                <span
                  className={`block font-black text-[#1C1917] leading-tight line-clamp-1 ${
                    isUrdu
                      ? 'text-[12.5px] sm:text-[15px] xl:text-base leading-[1.45]'
                      : 'text-[10.5px] sm:text-xs xl:text-[13px]'
                  }`}
                >
                  {activeShortTitle}
                </span>
                <span className="mt-1 hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#064E3B] hover:bg-emerald-950 text-white text-[10px] font-bold transition-colors whitespace-nowrap">
                  <span>
                    {isUrdu ? 'کھولیں' : isHindi ? 'खोलें' : 'Open'}
                  </span>
                  <ArrowRight
                    className={`w-2.5 h-2.5 shrink-0 ${isUrdu ? 'rotate-180' : ''}`}
                  />
                </span>
                <span className="sm:hidden text-[9px] font-bold text-[#064E3B] mt-0.5">
                  {isUrdu ? 'کھولیں' : isHindi ? 'खोलें' : 'Open'}
                </span>
              </button>
            </div>

            {/* 7 Circular Book Folder Medallions evenly orbiting the Round Table */}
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
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 z-20 ${book.positionClass} w-[60px] h-[60px] sm:w-[82px] sm:h-[82px] lg:w-[86px] lg:h-[86px] xl:w-[90px] xl:h-[90px] rounded-full flex flex-col items-center justify-center text-center px-1 sm:px-1.5 transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 ${
                    isSelected
                      ? 'bg-[#FFFDF9] border-2 border-[#064E3B] shadow-[0_10px_22px_-10px_rgba(6,78,59,0.4)] scale-[1.04]'
                      : 'bg-[#FFFDF9] border border-[#C9B794] hover:border-[#064E3B] shadow-xs hover:shadow-md hover:scale-[1.04]'
                  }`}
                >
                  <span className="hidden sm:block font-mono text-[8.5px] font-black tracking-widest text-[#B45309] mb-0.5 leading-none">
                    {book.number}
                  </span>

                  <span
                    className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full ${book.accentBg} ${book.accentText} flex items-center justify-center shrink-0 shadow-xs mb-0.5 sm:mb-1 transition-transform duration-150 group-hover:scale-105`}
                  >
                    <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                  </span>

                  <span
                    className={`font-black text-[#1C1917] group-hover:text-[#064E3B] transition-colors line-clamp-2 ${
                      isUrdu
                        ? 'text-[10.5px] sm:text-[13px] leading-[1.35]'
                        : isHindi
                          ? 'text-[9px] sm:text-[10.5px] leading-[1.15]'
                          : 'text-[9px] sm:text-[10.5px] leading-[1.15]'
                    }`}
                  >
                    {shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Compact Focused Book Archival Summary Strip */}
          <div className="mt-2 pt-2 border-t border-[#D8C9AA] flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1 text-start">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#064E3B] min-w-0">
                <span className="font-mono tabular-nums shrink-0">{activeBook.number}</span>
                <span aria-hidden="true" className="text-[#B45309]/70 shrink-0">
                  ·
                </span>
                <span
                  className={`truncate ${
                    isUrdu ? 'text-[14px] leading-[1.5]' : 'text-[11.5px] sm:text-xs'
                  }`}
                >
                  {activeTitle}
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] font-medium text-[#6B5B45] truncate">
                {activeMeta} · <span className="hidden sm:inline">{activeDesc}</span>
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleCycleBook(-1)}
                aria-label={isUrdu ? 'پچھلی کتاب' : isHindi ? 'पिछली किताब' : 'Previous book'}
                className="min-w-[34px] min-h-[34px] rounded-lg bg-[#F5ECD9] hover:bg-[#EDE0C6] border border-[#D8C9AA] text-[#064E3B] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => onOpenBook(activeBook.id)}
                className="min-h-[34px] px-2.5 sm:px-3 rounded-lg bg-[#064E3B] hover:bg-emerald-950 text-white inline-flex items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className={isUrdu ? 'text-sm leading-none' : ''}>
                  {isUrdu ? 'کھولیں' : isHindi ? 'खोलें' : 'Open'}
                </span>
                <ArrowRight className={`w-3 h-3 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => handleCycleBook(1)}
                aria-label={isUrdu ? 'اگلی کتاب' : isHindi ? 'अगली किताब' : 'Next book'}
                className="min-w-[34px] min-h-[34px] rounded-lg bg-[#F5ECD9] hover:bg-[#EDE0C6] border border-[#D8C9AA] text-[#064E3B] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Section Previews directly beneath the 7-book wheel */}
      {sectionPreviews && (
        <div className="lg:hidden mt-2.5 no-print">{sectionPreviews}</div>
      )}
    </section>
  );
};
