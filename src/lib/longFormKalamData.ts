/**
 * Fresh Curated Long-form Kalam Library (4 to 6 deeply emotional, spiritually
 * impactful Urdu lines per Kalam). Lightweight text-first collection designed
 * for reflective reading, styled poster downloads, and effortless sharing.
 */

export type KalamCategoryId =
  | 'hamd'
  | 'naat'
  | 'sabr'
  | 'taubah'
  | 'waldain'
  | 'aakhirat';

export interface KalamCategoryMeta {
  id: KalamCategoryId;
  ur: string;
  hi: string;
  en: string;
}

export interface LongFormKalam {
  id: string;
  index: number;
  category: KalamCategoryId;
  titleUr: string;
  titleHi: string;
  titleEn: string;
  /** 4 to 6 cohesive, emotional Urdu Nastaliq verse lines */
  lines: string[];
  reflectionUr: string;
  reflectionHi: string;
  reflectionEn: string;
  authorUr: string;
  authorEn: string;
  featured?: boolean;
}

export const KALAM_CATEGORIES: KalamCategoryMeta[] = [
  { id: 'hamd', ur: 'حمد و شکر', hi: 'हम्द व शुक्र', en: 'Hamd & Shukr' },
  { id: 'naat', ur: 'نعت و ادب', hi: 'नात व अदब', en: 'Naat & Adab' },
  { id: 'sabr', ur: 'صبر و توکل', hi: 'सब्र व तवक्कुल', en: 'Sabr & Tawakkul' },
  { id: 'taubah', ur: 'توبہ و دعا', hi: 'तौबा व दुआ', en: 'Taubah & Dua' },
  { id: 'waldain', ur: 'والدین', hi: 'वालिदैन', en: 'Parents' },
  { id: 'aakhirat', ur: 'زندگی و آخرت', hi: 'ज़िंदगी व आख़िरत', en: 'Life & Hereafter' },
];

export const KALAM_CATEGORY_MAP = new Map<KalamCategoryId, KalamCategoryMeta>(
  KALAM_CATEGORIES.map((c) => [c.id, c])
);

const DEFAULT_AUTHOR_UR = 'معاونین یونیفائیڈ ہب';
const DEFAULT_AUTHOR_EN = 'Muawineen Unified Hub';

export const LONG_FORM_KALAMS: LongFormKalam[] = [
  // ── 1. HAMD & SHUKR (4 Kalams) ──
  {
    id: 'kalam-01',
    index: 1,
    category: 'hamd',
    featured: true,
    titleUr: 'جب ہر دروازہ بند ہو جائے',
    titleHi: 'जब हर दरवाज़ा बंद हो जाए',
    titleEn: 'When Every Door Closes',
    lines: [
      'جب سارے سہارے ٹوٹ گئے اور ہاتھ دعا کو اٹھ پائے،',
      'تب اک ہی صدا نے سینے میں امید کے دیپ جلائے ہیں۔',
      'وہ سنتا ہے وہ خاموشی جو آنسو بن کر بہتی ہے،',
      'وہ جانتا ہے وہ بوجھ جو جاں تنہائی میں سہتی ہے۔',
      'اے ربِّ جہاں تیرا دامن رحمت سے کبھی خالی نہ رہا،',
      'جس دل نے تجھے پکار لیا، وہ ٹوٹ کر بھی تو نہ ٹوٹا۔',
    ],
    reflectionUr: 'اللہ کے در سے مایوس نہ ہوں؛ خاموش دعا بھی وہ سنتا ہے۔',
    reflectionHi: 'अल्लाह के दर से मायूस न हों; ख़ामोश दुआ भी वह सुनता है।',
    reflectionEn: 'Never despair at the door of Allah; He hears even silent prayers.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-02',
    index: 2,
    category: 'hamd',
    titleUr: 'شکر کی روشنی',
    titleHi: 'शुक्र की रोशनी',
    titleEn: 'The Light of Gratitude',
    lines: [
      'جو مل گیا اس پر شکر ادا، جو رہ گیا اس پر صبر مرا،',
      'اس ایک یقیں کے سائے میں اب روشن ہے ہر اک سفر مرا۔',
      'میں گننے لگا جب نعمتیں تو گنتی بھی تھک کر بیٹھ گئی،',
      'بس سانس کی اک امانت پر ہر مشکل میری مٹتی گئی۔',
      'اے خالقِ شب، اے مالکِ صبح، یہ عجز مرا منظور رہے۔',
    ],
    reflectionUr: 'شکر نعمتوں میں برکت اور دل میں اطمینان لے آتا ہے۔',
    reflectionHi: 'शुक्र नेमतों में बरकत और दिल में सुकून लाता है।',
    reflectionEn: 'Gratitude brings blessing to sustenance and peace to the heart.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-03',
    index: 3,
    category: 'hamd',
    titleUr: 'رات کے آنسو اور تیرا کرم',
    titleHi: 'रात के आँसू और तेरा करम',
    titleEn: 'Tears of the Night & Mercy',
    lines: [
      'تہجد کی خاموش فضا میں جب لب سے نکلے نام تیرا،',
      'ہر زخمِ نہاں پر اترتا ہے بارش بن کر پیغام تیرا۔',
      'دنیا نے جہاں منہ پھیر لیا، تو نے وہیں سے تھام لیا،',
      'میں گر کے بھی پھر سنبھل گیا، اک بار لیا جب نام تیرا۔',
      'تیرا کرم تو بے حد ہے، میری طلب بس تھوڑی سی ہے۔',
    ],
    reflectionUr: 'سجدے میں گرا ایک آنسو ہزار دکھوں کا مداوا ہے۔',
    reflectionHi: 'सजदे में गिरा एक आँसू हज़ार दुखों की दवा है।',
    reflectionEn: 'One tear shed in prostration heals a thousand hidden wounds.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-04',
    index: 4,
    category: 'hamd',
    titleUr: 'تیری رضا میں عافیت',
    titleHi: 'तेरी रज़ा में आफ़ियत',
    titleEn: 'Peace in Divine Will',
    lines: [
      'ہم اپنے لیے جو مانگتے ہیں، وہ خواب ادھورا ہو سکتا ہے،',
      'پر تیرا لکھا ہر فیصلہ خیر کا دریا ہو سکتا ہے۔',
      'کبھی دھوپ دکھا کر سائے کی قیمت ہم کو سکھاتا ہے،',
      'کبھی دیر سے دے کر نعمت کی قدر دلوں میں جگاتا ہے۔',
    ],
    reflectionUr: 'اللہ کا فیصلہ دیر سے آئے تو بھی بہترین ہوتا ہے۔',
    reflectionHi: 'अल्लाह का फ़ैसला देर से आए तब भी बेहतरीन होता है।',
    reflectionEn: 'Even when delayed, what Allah writes is always the finest good.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },

  // ── 2. NAAT & ADAB (4 Kalams) ──
  {
    id: 'kalam-05',
    index: 5,
    category: 'naat',
    featured: true,
    titleUr: 'درود کی خوشبو',
    titleHi: 'दुरूद की ख़ुशबू',
    titleEn: 'Fragrance of Salawat',
    lines: [
      'جب یاد مدینے کی آئے اور آنکھ میں آنسو آ جائیں،',
      'لب پر درودِ پاک سجے اور دل کے موسم کھل جائیں۔',
      'وہ رحمتِ عالم آئے تھے ٹوٹے دلوں کا مرہم بن کر،',
      'سکھایا پیار، حیا اور صبر، ظلمت میں روشن شبنم بن کر۔',
      'اے کاش ہماری زندگیوں پر ان کے اخلاق کا رنگ چڑھے،',
      'ہم ان کی سنت پر چلتے رہیں، جب تک سانس کا سفر رہے۔',
    ],
    reflectionUr: 'کثرتِ درود غموں کو دور اور دل کو نورانی کرتا ہے۔',
    reflectionHi: 'दुरूद की कसरत ग़मों को दूर और दिल को नूरानी करती है।',
    reflectionEn: 'Abundant salawat lifts sorrow and illuminates the heart.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-06',
    index: 6,
    category: 'naat',
    titleUr: 'اخلاقِ نبوی کا آئینہ',
    titleHi: 'अख़लाक़-ए-नबवी का आईना',
    titleEn: 'Mirror of Prophetic Grace',
    lines: [
      'محبت ان سے صرف زبان کی میٹھی بات نہیں ہوتی،',
      'ان کے نقشِ قدم بغیر کوئی روشن رات نہیں ہوتی۔',
      'سچائی، نرمی، عجز و وفا ان کا ہر ایک پیغام رہا،',
      'جو سب کے کام آیا وہی امتی کا انعام رہا۔',
      'یا رب ہمیں وہ دل دے دے جو ادب اور الفت سے بھرپور رہے۔',
    ],
    reflectionUr: 'سچی محبت اتباعِ سنت اور حسنِ اخلاق میں نظر آتی ہے۔',
    reflectionHi: 'सच्ची मुहब्बत सुन्नत की पैरवी और अच्छे अख़लाक़ में दिखती है।',
    reflectionEn: 'True love shines through following the Sunnah with noble character.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-07',
    index: 7,
    category: 'naat',
    titleUr: 'مدینے کی ہوا',
    titleHi: 'मदीने की हवा',
    titleEn: 'Breeze of Madinah',
    lines: [
      'بے چین روحوں کو مل جائے ٹھنڈک ایک سلام کے ساتھ،',
      'کٹ جاتی ہے ہر کٹھن گھڑی پیارے نبی کے نام کے ساتھ۔',
      'دور رہ کر بھی یہ دل وہاں کی گلیوں میں بس جاتا ہے،',
      'جب بھی سنا جائے ذکرِ نبی، چہرہ گلاب کھل جاتا ہے۔',
      'صلی اللہ علیہ وسلم کی گونج سے گھر اپنا آباد رہے۔',
    ],
    reflectionUr: 'ذکرِ مصطفیٰ ﷺ دل کے ویرانے کو بہار بنا دیتا ہے۔',
    reflectionHi: 'ज़िक्र-ए-मुस्तफ़ा ﷺ दिल के वीराने को बहार बना देता है।',
    reflectionEn: 'Remembrance of the Prophet ﷺ turns a weary heart into a garden.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-08',
    index: 8,
    category: 'naat',
    titleUr: 'رحمت کا سایہ',
    titleHi: 'रहमत का साया',
    titleEn: 'Shade of Mercy',
    lines: [
      'یتیموں کا سہارا بنے، غریبوں کا قرار بنے،',
      'اندھیروں سے بھری بستی میں وہ نور کی بہار بنے۔',
      'دشمن کو بھی دعا دے گئے، کیسا اعلیٰ وہ دل تھا،',
      'ان کے اسوہ میں ہر ٹوٹے انسان کا حل شامل تھا۔',
    ],
    reflectionUr: 'نرمی اور درگزر سب سے بڑی روحانی طاقت ہیں۔',
    reflectionHi: 'नरमी और दरगुज़र सबसे बड़ी रूहानी ताक़त हैं।',
    reflectionEn: 'Gentleness and forgiveness remain the highest spiritual strength.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },

  // ── 3. SABR & TAWAKKUL (4 Kalams) ──
  {
    id: 'kalam-09',
    index: 9,
    category: 'sabr',
    featured: true,
    titleUr: 'صبر، یقین اور صبحِ نو',
    titleHi: 'सब्र, यक़ीन और नई सुबह',
    titleEn: 'Patience, Faith & New Dawn',
    lines: [
      'وہ جو چپ چاپ سہتا ہے ہر اک وارِ زمانہ دل پر،',
      'اللہ لکھ دیتا ہے اس کے حق میں سکون کا خزانہ دل پر۔',
      'کالی راتوں کا مقدر نہیں کہ ہمیشہ چھائی رہیں،',
      'فجر آتی ہے خاموشی سے مگر روشنی لائی رہیں۔',
      'توکل کا دیا جلائے رکھ، ہوا چاہے جتنی تیز چلے،',
      'جو رب کے بھروسے چل نکلا، اسے منزل ضرور ملے۔',
    ],
    reflectionUr: 'ہر مشکل کے ساتھ آسانی ہے؛ اپنا توکل مضبوط رکھیں۔',
    reflectionHi: 'हर मुश्किल के साथ आसानी है; अपना तवक्कुल मज़बूत रखें।',
    reflectionEn: 'With every hardship comes ease; hold firmly to your trust in Allah.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-10',
    index: 10,
    category: 'sabr',
    titleUr: 'وقت بدلتا ہے',
    titleHi: 'वक़्त बदलता है',
    titleEn: 'Seasons Turn With Grace',
    lines: [
      'آج جو بات تجھے رُلا رہی ہے، کل وہی سببِ دعا بنے گی،',
      'تیری ٹوٹی ہوئی امید ہی اک دن تیری رہنما بنے گی۔',
      'درخت بھی خزاں کا صبر کر کے پھر ہرے ہو جاتے ہیں،',
      'دل جو رب کے حوالے ہوں، وہ ٹوٹ کر نکھر جاتے ہیں۔',
      'گھبرا نہیں، تیرا خالق تجھے کبھی تنہا نہیں چھوڑتا۔',
    ],
    reflectionUr: 'خزاں ہمیشہ نہیں رہتی؛ صبر کے بعد بہار ضرور آتی ہے۔',
    reflectionHi: 'पतझड़ हमेशा नहीं रहता; सब्र के बाद बहार ज़रूर आती है।',
    reflectionEn: 'Autumn never lasts forever; spring always follows patient faith.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-11',
    index: 11,
    category: 'sabr',
    titleUr: 'خاموش صبر کی قیمت',
    titleHi: 'ख़ामोश सब्र की क़ीमत',
    titleEn: 'The Value of Quiet Sabr',
    lines: [
      'ہر کسی کے سامنے اپنا دکھ سنانے سے بوجھ کم نہیں ہوتا،',
      'رب سے بات کر لو تو کوئی بھی غم مستقل غم نہیں ہوتا۔',
      'لوگ دیکھتے ہیں صرف مسکراہٹ، رب دیکھتا ہے زخمِ جگر،',
      'اس کی بارگاہ میں پہنچ جاتی ہے ہر ٹھنڈی آہِ سحر۔',
      'جو رب کے لیے چپ رہتا ہے، اسے آسمان سے جواب ملتا ہے۔',
    ],
    reflectionUr: 'خاموش صبر وہ عبادت ہے جس کا بدلہ بے حساب ہے۔',
    reflectionHi: 'ख़ामोश सब्र वह इबादत है जिसका बदला बेहिसाब है।',
    reflectionEn: 'Silent patience is worship rewarded beyond all human measure.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-12',
    index: 12,
    category: 'sabr',
    titleUr: 'توکل کی کشتی',
    titleHi: 'तवक्कुल की कश्ती',
    titleEn: 'Vessel of Trust',
    lines: [
      'سمندر کی لہریں جتنی اونچی ہوں، خوف نہ کھانا اے مسافر،',
      'کشتی اگر یقین کی ہو تو مل ہی جاتا ہے ساحلِ آخر۔',
      'اپنی کوشش کر دے پوری، نتیجہ اس کے نام چھوڑ دے،',
      'بے جا فکر کے سب دھاگے اللہ کی رحمت سے جوڑ دے۔',
    ],
    reflectionUr: 'محنت ہمارا فرض ہے اور کامیابی اللہ کا عطا کردہ تحفہ ہے۔',
    reflectionHi: 'मेहनत हमारा फ़र्ज़ है और कामयाबी अल्लाह का दिया तोहफ़ा है।',
    reflectionEn: 'Effort is our duty; the outcome is a trust placed with Allah.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },

  // ── 4. TAUBAH & DUA (4 Kalams) ──
  {
    id: 'kalam-13',
    index: 13,
    category: 'taubah',
    featured: true,
    titleUr: 'آؤ پھر لوٹ چلیں',
    titleHi: 'आओ फिर लौट चलें',
    titleEn: 'Let Us Return Again',
    lines: [
      'کتنے ہی گناہ ہوں دامن میں، پھر بھی اس کا در کھلا ہے،',
      'نادم ہو کر جو پلٹ آئے، اس کے لیے کرم ملا ہے۔',
      'یہ نہ سوچ کہ تو بہت دور جا چکا ہے اب روشنی سے،',
      'اک سچا آنسو توبہ کا، دھوتا ہے داغ ہر زندگی سے۔',
      'اے غفور و رحیم، ہمیں اپنے سائے میں پھر سے بلا لے،',
      'بھٹکے ہوئے اس دل کو اپنی محبت کے نور سے بچا لے۔',
    ],
    reflectionUr: 'توبہ کا دروازہ ہر دم کھلا ہے؛ سچی واپسی کبھی دیر نہیں ہوتی۔',
    reflectionHi: 'तौबा का दरवाज़ा हर पल खुला है; सच्ची वापसी कभी देर नहीं होती।',
    reflectionEn: 'The door of repentance stays open; returning sincerely is never too late.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-14',
    index: 14,
    category: 'taubah',
    titleUr: 'دعاؤں کا خزانہ',
    titleHi: 'दुआओं का ख़ज़ाना',
    titleEn: 'Treasure of Supplication',
    lines: [
      'مانگو اس سے جو خزانوں کا مالک، کبھی تھکتا نہیں دینے سے،',
      'بہتر بدلہ دے دیتا ہے ٹوٹے ہوئے ہر سپنے سے۔',
      'کبھی فوراً، کبھی وقت پر، کبھی آنے والے شر سے بچا کر،',
      'ہر اک دعا لوٹتی ہے بندے تک رحمت کا پھول کھلا کر۔',
      'بس یقین رکھو، کوئی بھی مانگی ہوئی دعا ضائع نہیں جاتی۔',
    ],
    reflectionUr: 'اللہ ہر دعا سنتا ہے اور بہترین صورت میں عطا فرماتا ہے۔',
    reflectionHi: 'अल्लाह हर दुआ सुनता है और बेहतरीन रूप में अता करता है।',
    reflectionEn: 'Allah hears every prayer and answers it in the wisest form.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-15',
    index: 15,
    category: 'taubah',
    titleUr: 'ندامت کے سجدے',
    titleHi: 'नदामत के सजदे',
    titleEn: 'Prostrations of Remorse',
    lines: [
      'دن بھر کی خطاؤں کے بعد جب پیشانی زمین پر جھک جائے،',
      'وہیں سے گنہگار دل کا نیا اور اجلا سفر شروع ہو جائے۔',
      'نہ کسی سفارش کی حاجت، نہ لفظوں کے بھاری بوجھ،',
      'بس سچی ندامت کافی ہے، مل جائے رحمت کی ہر کھوج۔',
      'یا اللہ ہماری لغزشیں بخش دے، دلوں کو پاک کر دے۔',
    ],
    reflectionUr: 'ندامت کا اک پل عمر بھر کے بوجھ ہلکا کر دیتا ہے۔',
    reflectionHi: 'पछतावे का एक पल उम्र भर का बोझ हल्का कर देता है।',
    reflectionEn: 'One honest moment of remorse lifts a lifetime of heaviness.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-16',
    index: 16,
    category: 'taubah',
    titleUr: 'یا رب سکون عطا فرما',
    titleHi: 'या रब सुकून अता फ़रमा',
    titleEn: 'Grant Us Peace, O Lord',
    lines: [
      'بھیڑ بہت ہے دنیا میں، پر اندر تنہائی گہری ہے،',
      'ہر چہرے پر مسکراہٹ، پر روح ذرا سی ٹھہری ہے۔',
      'یا رب ہمیں وہ ایمان دے جس میں خوف اور غم مٹ جائیں،',
      'تیرے ذکر کی میٹھی بارش میں سارے دکھ بھیگ کے جائیں۔',
    ],
    reflectionUr: 'اصلی اطمینان صرف اللہ کے ذکر اور دعا میں ملتا ہے۔',
    reflectionHi: 'असली सुकून सिर्फ़ अल्लाह के ज़िक्र और दुआ में मिलता है।',
    reflectionEn: 'True serenity lives only in remembrance of Allah and quiet prayer.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },

  // ── 5. WALDAIN (4 Kalams) ──
  {
    id: 'kalam-17',
    index: 17,
    category: 'waldain',
    featured: true,
    titleUr: 'ماں کی دعا کا سایہ',
    titleHi: 'माँ की दुआ का साया',
    titleEn: 'Shade of a Mother’s Prayer',
    lines: [
      'ہم نے سوچا اپنی محنت سے ہم نے منزل پا لی ہے،',
      'پھر یاد آیا ماں نے ہر شب اپنے ہاتھ دعا کو اٹھائے تھے۔',
      'جن طوفانوں سے ہم بچ کر یوں ہی ہنستے نکل آئے،',
      'ان سب کے آگے ماں کے آنسو بن کر ڈھال کھڑے پائے۔',
      'جب تک سایہ ہے والدین کا، ان کی قدر کو سینے سے لگا لو،',
      'ان کی مسکراہٹ کی دولت سے اپنی دونوں جہاں سجا لو۔',
    ],
    reflectionUr: 'والدین کی خدمت اور دعا دنیا و آخرت کی کامیابی کی کنجی ہے۔',
    reflectionHi: 'माँ-बाप की खिदमत और दुआ दोनों जहान की कामयाबी की कुंजी है।',
    reflectionEn: 'Serving parents and earning their prayer unlocks blessing in both worlds.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-18',
    index: 18,
    category: 'waldain',
    titleUr: 'والد کی خاموش محبت',
    titleHi: 'वालिद की ख़ामोश मुहब्बत',
    titleEn: 'A Father’s Quiet Love',
    lines: [
      'کبھی دھوپ میں جلے ان کے قدم، کبھی کندھوں پر بوجھ رہا،',
      'اپنی خواہشیں دفن کر کے اولاد کی خوشیوں کا سوچ رہا۔',
      'وہ لفظوں میں پیار جتاتے نہیں، بس عمل سے سب کچھ دیتے ہیں،',
      'ہمارے کل کو روشن کرنے اپنا ہر آج بیتے ہیں۔',
      'یا رب ہر باپ کی عمر میں برکت، صحت اور سکون عطا فرما۔',
    ],
    reflectionUr: 'والد کی خاموش قربانیاں ہر کامیابی کی بنیاد ہیں۔',
    reflectionHi: 'वालिद की ख़ामोश क़ुर्बानियाँ हर कामयाबी की बुनियाद हैं।',
    reflectionEn: 'A father’s silent sacrifices build the foundation of every triumph.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-19',
    index: 19,
    category: 'waldain',
    titleUr: 'بچ جانے والے لمحے',
    titleHi: 'बच जाने वाले लम्हे',
    titleEn: 'Precious Remaining Moments',
    lines: [
      'مصروفیت کے شور میں ہم ان کی آواز بھول نہ جائیں،',
      'جو آج پاس ہیں ہمارے، کل یادوں میں نہ کھو جائیں۔',
      'چند منٹ بیٹھ کر ان کے ساتھ ان کی کہانیاں سن لو،',
      'ان کے بوڑھے ہاتھوں کو تھام کر ان کی دعائیں چن لو۔',
      'جنت اگر دیکھنی ہو زمین پر، تو ان کے قدموں کے پاس ہے۔',
    ],
    reflectionUr: 'آج والدین کو وقت اور عزت دیں؛ یہی سب سے قیمتی تحفہ ہے۔',
    reflectionHi: 'आज माँ-बाप को वक़्त और इज़्ज़त दें; यही सबसे क़ीमती तोहफ़ा है।',
    reflectionEn: 'Give parents your time and tenderness today—it is priceless.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-20',
    index: 20,
    category: 'waldain',
    titleUr: 'رخصت شدہ والدین کے نام',
    titleHi: 'गुज़र चुके वालिदैन के नाम',
    titleEn: 'In Memory of Departed Parents',
    lines: [
      'جو چلے گئے ہیں دنیا سے، پر دعاؤں میں زندہ رہتے ہیں،',
      'ہر نماز کے بعد جب ہاتھ اٹھیں، آنکھوں میں وہی بستے ہیں۔',
      'اے اللہ ان کی قبروں کو نورِ رحمت سے بھر دے،',
      'جنت الفردوس میں ان کا ٹھکانہ اونچا اور پرنور کر دے۔',
    ],
    reflectionUr: 'ان کے لیے صدقہ جاریہ اور ہر نماز میں دعا بھیجتے رہیں۔',
    reflectionHi: 'उनके लिए सदक़ा-ए-जारिया और हर नमाज़ में दुआ भेजते रहें।',
    reflectionEn: 'Keep sending ongoing charity and sincere prayers for them.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },

  // ── 6. ZINDAGI & AAKHIRAT (4 Kalams) ──
  {
    id: 'kalam-21',
    index: 21,
    category: 'aakhirat',
    featured: true,
    titleUr: 'عمر کا مختصر سفر',
    titleHi: 'उम्र का मुख़्तसर सफ़र',
    titleEn: 'This Brief Journey',
    lines: [
      'یہ دنیا ایک مسافر خانہ، ہم سب چند دن کے مہمان ہیں،',
      'جس شے پہ غرور کریں ہم لوگ، وہ سب آنی جانی شان ہیں۔',
      'ساتھ صرف دو چیزیں جائیں گی — دل کی صفائی اور نیک عمل،',
      'باقی محل، خزانے اور دعوے، مٹ جائیں گے سب کل۔',
      'کچھ ایسا بو جاؤ دھرتی پر جو سایہ دے اور پھل دے،',
      'مرنے کے بعد بھی تمہارا ذکر لوگوں کے لبوں پہ دعا بنے۔',
    ],
    reflectionUr: 'آج کے اچھے اخلاق اور نیک عمل ہی کل کا اصلی سرمایہ ہیں۔',
    reflectionHi: 'आज के अच्छे अख़लाक़ और नेक अमल ही कल का असली ख़ज़ाना हैं।',
    reflectionEn: 'Good character and kind deeds today are our true lasting wealth.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-22',
    index: 22,
    category: 'aakhirat',
    titleUr: 'دلوں کو جوڑ کر جیو',
    titleHi: 'दिलों को जोड़कर जियो',
    titleEn: 'Live by Mending Hearts',
    lines: [
      'نہ کسی کا دل دکھاؤ یہاں، نہ غرور کا سر بلند رکھو،',
      'زندگی چھوٹی سی ہے دوستو، بس رشتوں میں مٹھاس رکھو۔',
      'معاف کر دینے سے قد کم نہیں، اور اونچا ہو جاتا ہے،',
      'دعا بن کر کسی کا پیار ہر مشکل میں کام آتا ہے۔',
      'انسانیت کا چراغ جلاتے رہو، اندھیرے خود ہار جائیں گے۔',
    ],
    reflectionUr: 'دل توڑنا آسان ہے، مگر جوڑنا ہی سچی بزرگی ہے۔',
    reflectionHi: 'दिल तोड़ना आसान है, मगर जोड़ना ही सच्ची महानता है।',
    reflectionEn: 'Breaking hearts is easy; mending them is true nobility.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-23',
    index: 23,
    category: 'aakhirat',
    titleUr: 'نیکی کا چھوٹا سا بیج',
    titleHi: 'नेकी का छोटा सा बीज',
    titleEn: 'A Small Seed of Kindness',
    lines: [
      'کسی بھوکے کو لقمہ، کسی روتے کو سہارا دینا،',
      'کسی تھکے مسافر کو ٹھنڈا پانی اور سایہ دینا۔',
      'ہم سمجھتے ہیں چھوٹی سی بات ہے، پر رب لکھتا ہے بڑی نیکی،',
      'شاید یہی ایک لمحہ بن جائے آخرت کی روشنی کی کنجی۔',
      'خیر کا ہر موقع غنیمت جانو، کل کا کسی کو علم نہیں۔',
    ],
    reflectionUr: 'کوئی بھی نیکی چھوٹی نہ جانو؛ شاید وہی نجات کا سبب بن جائے۔',
    reflectionHi: 'किसी भी नेकी को छोटा न समझें; शायद वही निजात का ज़रिया बन जाए।',
    reflectionEn: 'Never belittle a small kindness; it may open the gate of mercy.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
  {
    id: 'kalam-24',
    index: 24,
    category: 'aakhirat',
    titleUr: 'تیاریِ سفر',
    titleHi: 'सफ़र की तैयारी',
    titleEn: 'Preparing for the Return',
    lines: [
      'کل کی فکر میں آج کی نمازیں، نہ یوں ہی ضائع کر بیٹھو،',
      'جو وقت امانت ہے ہاتھوں میں، اسے غفلت میں نہ کھو بیٹھو۔',
      'حساب کا دن دور نہیں، پر رحمت اس سے بھی بڑھ کر ہے،',
      'جو سنبھل جائے ابھی زندگی میں، اس کی راہ بہت روشن ہے۔',
    ],
    reflectionUr: 'ہر سانس قیمتی ہے؛ اسے اللہ کی رضا اور خدمتِ خلق میں لگائیں۔',
    reflectionHi: 'हर साँस क़ीमती है; इसे अल्लाह की रज़ा और सेवा में लगाएँ।',
    reflectionEn: 'Every breath is precious—spend it in faith and service.',
    authorUr: DEFAULT_AUTHOR_UR,
    authorEn: DEFAULT_AUTHOR_EN,
  },
];

export function formatKalamPlainText(
  kalam: LongFormKalam,
  platform: 'plain' | 'whatsapp' | 'facebook' | 'youtube' = 'plain'
): string {
  const cat = KALAM_CATEGORY_MAP.get(kalam.category);
  const body = kalam.lines.join('\n');
  const header = `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n\n${kalam.titleUr}`;
  const footer = `— ${kalam.authorUr}`;

  if (platform === 'whatsapp') {
    return [
      `*${kalam.titleUr}*`,
      '',
      body,
      '',
      `_${kalam.reflectionUr}_`,
      '',
      `${footer} · ${cat?.ur || ''}`.trim(),
    ].join('\n');
  }

  if (platform === 'facebook') {
    return [
      `${kalam.titleUr}`,
      '',
      body,
      '',
      `${kalam.reflectionUr}`,
      `${kalam.reflectionHi}`,
      '',
      `${footer} (${kalam.authorEn})`,
      '#UrduPoetry #LongFormKalam #IslamicReminders #Sabr #Dua #MuawineenHub',
    ].join('\n');
  }

  if (platform === 'youtube') {
    return [
      `${kalam.titleUr} | ${kalam.titleEn}`,
      '',
      body,
      '',
      `${kalam.reflectionUr}`,
      `${kalam.reflectionEn}`,
      '',
      `اگر یہ کلام آپ کے دل کو چھو گیا ہو تو لائک کریں، کمنٹ میں «آمین» لکھیں اور اپنوں کے ساتھ شیئر کریں۔`,
      `${footer} (${kalam.authorEn})`,
      '#UrduKalam #HeartTouchingPoetry #IslamicQuotes #UrduShayari #Sabr #Dua',
    ].join('\n');
  }

  return [
    header,
    '────────────────────────',
    '',
    body,
    '',
    '────────────────────────',
    `${kalam.reflectionUr}`,
    `${kalam.reflectionHi}`,
    `${kalam.reflectionEn}`,
    '',
    `${cat ? `${cat.ur} · ${cat.en}` : ''}`,
    `${footer} (${kalam.authorEn})`,
  ]
    .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
    .join('\n');
}
