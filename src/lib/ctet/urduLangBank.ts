import { CTET_2026_URDU_PAPERS, CtetPaperSet } from '../ctetUrdu2026Data';
import { CtetFullPassage, CtetRawQuestion } from './types';

export interface UrduLanguageComprehensionSet {
  passages: Record<string, CtetFullPassage>;
  comprehension: CtetRawQuestion[];
  pedagogy: CtetRawQuestion[];
}

/**
 * Adapts existing high-fidelity Urdu sets from ctetUrdu2026Data.ts
 * - paper1_2026 has 1 Prose (9 Qs) + 1 Poetry (6 Qs) -> official CBSE Language I (Q91-120)
 * - paper2_2026 has 2 Prose passages (8 Qs + 7 Qs) -> official CBSE Language II (Q121-150)
 */
function adaptExistingUrduSet(
  paper: CtetPaperSet,
  role: 'lang1_urdu' | 'lang2_urdu',
  level: 'p1' | 'p2'
): UrduLanguageComprehensionSet {
  const passages: Record<string, CtetFullPassage> = {};
  const isLang1 = role === 'lang1_urdu';

  Object.values(paper.passages).forEach((p, idx) => {
    const key = `${role}_${level}_${p.id}`;
    const qRange = isLang1
      ? idx === 0
        ? 'سوال 91 تا 99'
        : 'سوال 100 تا 105'
      : idx === 0
        ? 'سوال 121 تا 128'
        : 'سوال 129 تا 135';

    const cleanInstruction = isLang1
      ? idx === 0
        ? 'ہدایت (سوال 91 تا 99): نیچے دیے گئے نثری اقتباس کو غور سے پڑھیے اور سب سے مناسب جواب منتخب کیجیے۔'
        : 'ہدایت (سوال 100 تا 105): نیچے دیے گئے اشعار کو غور سے پڑھیے اور درست جواب منتخب کیجیے۔'
      : idx === 0
        ? 'ہدایت (سوال 121 تا 128): نیچے دیے گئے نثری اقتباس کو غور سے پڑھیے اور سب سے مناسب جواب منتخب کیجیے۔'
        : 'ہدایت (سوال 129 تا 135): نیچے دیے گئے دوسرے نثری اقتباس کو غور سے پڑھیے اور درست جواب منتخب کیجیے۔';

    passages[key] = {
      id: key,
      kind: p.kind,
      language: 'ur',
      title: p.titleUrdu,
      instruction: cleanInstruction,
      lines: p.lines,
      questionRangeLabel: qRange,
    };
  });

  const comprehension: CtetRawQuestion[] = [];
  const pedagogy: CtetRawQuestion[] = [];

  paper.questions.forEach((q) => {
    const adapted: CtetRawQuestion = {
      id: `${role}_${level}_${q.id}`,
      sectionId: role,
      topicTag: `اردو · ${q.topicUrdu}`,
      languageMode: 'ur',
      level,
      passageId: q.passageId ? `${role}_${level}_${q.passageId}` : undefined,
      questionUr: q.questionUrdu,
      optionsUr: q.options,
      correctIndex: q.correctIndex,
      wikhyaHi: q.wikhyaHindi,
      wikhyaUr: q.wikhyaUrdu,
    };
    if (q.section === 'comprehension') comprehension.push(adapted);
    else pedagogy.push(adapted);
  });

  return { passages, comprehension, pedagogy };
}

const p1Source = CTET_2026_URDU_PAPERS.find((p) => p.id === 'paper1_2026') || CTET_2026_URDU_PAPERS[0];
const p2Source = CTET_2026_URDU_PAPERS.find((p) => p.id === 'paper2_2026') || CTET_2026_URDU_PAPERS[1];

/**
 * Paper 1 — Urdu Language I (Q91–120): 1 Prose (9 Qs) + 1 Poetry (6 Qs) + 15 Pedagogy
 */
export const URDU_LANG1_P1_SET: UrduLanguageComprehensionSet = adaptExistingUrduSet(
  p1Source,
  'lang1_urdu',
  'p1'
);

/**
 * Paper 2 — Urdu Language II (Q121–150): 2 Prose Passages (8 + 7 Qs) + 15 Pedagogy
 */
export const URDU_LANG2_P2_SET: UrduLanguageComprehensionSet = adaptExistingUrduSet(
  p2Source,
  'lang2_urdu',
  'p2'
);

/**
 * Paper 2 — Urdu Language I (Q91–120): Fresh Upper Primary Prose (9 Qs) + Poetry (6 Qs)
 */
const URDU_L1_P2_PASSAGES: Record<string, CtetFullPassage> = {
  ur_l1_p2_prose: {
    id: 'ur_l1_p2_prose',
    kind: 'prose',
    language: 'ur',
    title: 'اقتباس اول (نثر — زبان اول): ہندوستان کی مشترکہ تہذیب اور اردو زبان',
    instruction:
      'ہدایت (سوال 91 تا 99): نیچے دیے گئے نثری اقتباس کو غور سے پڑھیے اور دیے گئے متبادل میں سے درست جواب چنیے۔',
    questionRangeLabel: 'سوال 91 تا 99',
    lines: [
      'ہندوستان صدیوں سے مختلف زبانوں، تہذیبوں اور روایتوں کا حسین سنگم رہا ہے۔ اردو زبان اسی مشترکہ گنگا جمنی تہذیب کی سب سے خوبصورت علامت ہے، جس نے امیر خسرو کی پہیلیوں سے لے کر غالب، اقبال اور پریم چند کے ادب تک انسان دوستی اور محبت کا پیغام عام کیا۔',
      'زبان محض خیالات کے تبادلے کا آلہ نہیں بلکہ وہ کسی قوم کی تاریخ، اخلاقی قدروں اور اجتماعی شعور کی امین ہوتی ہے۔ جب مختلف علاقوں کے لوگ ایک دوسرے کی زبان اور ادب کو احترام کی نگاہ سے دیکھتے ہیں تو معاشرے میں ہم آہنگی اور رواداری کی جڑیں مضبوط ہوتی ہیں۔',
      'آج کے طلبہ کو چاہیے کہ وہ جدید علوم و سائنس کے ساتھ ساتھ اپنی مادری اور ادبی زبانوں سے بھی گہرا رشتہ استوار رکھیں، کیونکہ تہذیبی جڑوں سے جڑا ہوا انسان ہی حقیقی معنوں میں روشن خیال اور باوقار شہری بن سکتا ہے۔',
    ],
  },
  ur_l1_p2_poetry: {
    id: 'ur_l1_p2_poetry',
    kind: 'poetry',
    language: 'ur',
    title: 'اقتباس دوم (نظم — زبان اول): علم اور حوصلے کا سفر',
    instruction:
      'ہدایت (سوال 100 تا 105): نیچے دیے گئے اشعار کو توجہ سے پڑھیے اور ان پر مبنی سوالات کے درست جواب منتخب کیجیے۔',
    questionRangeLabel: 'سوال 100 تا 105',
    lines: [
      'چراغِ علم جلا کر اندھیرا دور کرو',
      'عمل کے نور سے دنیا کو تم پُر نور کرو',
      'سمندروں کی تہوں میں چھپے ہیں موتی سب',
      'جو ہمتیں ہوں جواں تو سفر ضرور کرو',
      'قدم قدم پہ ملیں گی نئی چٹانیں مگر',
      'ارادہ پختہ ہو تو مشکلیں بھی چور کرو',
    ],
  },
};

const URDU_L1_P2_COMPREHENSION: CtetRawQuestion[] = [
  {
    id: 'ur_l1_p2_c01',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو نثر · فہم (زبان اول)',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_prose',
    questionUr: 'اقتباس کے مطابق اردو زبان کس چیز کی سب سے خوبصورت علامت ہے؟',
    optionsUr: [
      'مشترکہ گنگا جمنی تہذیب کی',
      'صرف ایک علاقے کے رواج کی',
      'قدیم تجارتی نظام اور منڈی کی',
      'باہمی سیاسی اختلافات کی',
    ],
    correctIndex: 0,
    wikhyaUr: 'اقتباس کے پہلے پیراگراف میں واضح کیا گیا ہے کہ اردو زبان ہندوستان کی مشترکہ گنگا جمنی تہذیب کی خوبصورت علامت ہے۔',
    wikhyaHi: 'गद्यांश के पहले अनुच्छेद में स्पष्ट है कि उर्दू भारत की साझा गंगा-जमुनी तहज़ीब का सुंदर प्रतीक है।',
  },
  {
    id: 'ur_l1_p2_c02',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو نثر · فہم',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_prose',
    questionUr: 'امیر خسرو، غالب، اقبال اور پریم چند کے ادب نے کس پیغام کو عام کیا؟',
    optionsUr: [
      'انسان دوستی اور محبت کے پیغام کو',
      'تنہائی اور گوشہ نشینی کے پیغام کو',
      'باہمی عداوت اور نفرت کے پیغام کو',
      'صرف جدید سائنسی فارمولوں کے علم کو',
    ],
    correctIndex: 0,
    wikhyaUr: 'پہلے پیراگراف کے مطابق ان ادیبوں اور شعرا نے انسان دوستی اور محبت کا پیغام عام کیا۔',
    wikhyaHi: 'गद्यांश के अनुसार इन साहित्यकारों ने मानवता और प्रेम का संदेश फैलाया।',
  },
  {
    id: 'ur_l1_p2_c03',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو نثر · فہم',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_prose',
    questionUr: 'مصنف کے نزدیک زبان محض خیالات کے تبادلے کا آلہ نہیں بلکہ اور کیا ہے؟',
    optionsUr: [
      'قوم کی تاریخ، اخلاقی قدروں اور اجتماعی شعور کی امین',
      'صرف اسکول اور کالج کے امتحانات میں کامیابی کا ذریعہ',
      'محض مشکل قواعد اور صرف و نحو کی خشک کتاب کا مجموعہ',
      'صرف فرصت کے لمحات میں دل بہلانے اور تفریح کا سامان',
    ],
    correctIndex: 0,
    wikhyaUr: 'دوسرے پیراگراف میں زبان کو قوم کی تاریخ، اخلاقی قدروں اور اجتماعی شعور کی امین کہا گیا ہے۔',
    wikhyaHi: 'दूसरे अनुच्छेद में भाषा को राष्ट्र के इतिहास, नैतिक मूल्यों और सामूहिक चेतना की धरोहर बताया गया है।',
  },
  {
    id: 'ur_l1_p2_c04',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو نثر · فہم',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_prose',
    questionUr: 'معاشرے میں ہم آہنگی اور رواداری کی جڑیں کب مضبوط ہوتی ہیں؟',
    optionsUr: [
      'جب لوگ ایک دوسرے کی زبان اور ادب کو احترام کی نگاہ سے دیکھتے ہیں',
      'جب پورے ملک میں صرف ایک ہی زبان بولنے کا سخت قانون نافذ کیا جائے',
      'جب اسکولوں اور کالجوں میں ادبی کتابوں کا مطالعہ بند کر دیا جائے',
      'جب مختلف علاقوں کے لوگ ایک دوسرے کی تہذیب سے بالکل دور رہیں',
    ],
    correctIndex: 0,
    wikhyaUr: 'اقتباس کے مطابق ایک دوسرے کی زبان و ادب کا احترام معاشرے میں ہم آہنگی اور رواداری کو مضبوط کرتا ہے۔',
    wikhyaHi: 'गद्यांश के अनुसार एक-दूसरे की भाषा और साहित्य का सम्मान समाज में सद्भाव व सहिष्णुता को मजबूत करता है।',
  },
  {
    id: 'ur_l1_p2_c05',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو نثر · فہم',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_prose',
    questionUr: 'آج کے طلبہ کو جدید علوم و سائنس کے ساتھ اور کس سے گہرا رشتہ رکھنا چاہیے؟',
    optionsUr: [
      'اپنی مادری اور ادبی زبانوں سے',
      'صرف غیر ملکی اخبار و رسالوں سے',
      'بے سوچے سمجھے رٹنے کی عادت سے',
      'صرف فنی اور حسابی کتابوں سے',
    ],
    correctIndex: 0,
    wikhyaUr: 'آخری پیراگراف میں طلبہ کو جدید علوم کے ساتھ اپنی مادری اور ادبی زبانوں سے جڑے رہنے کی تلقین کی گئی ہے۔',
    wikhyaHi: 'अंतिम अनुच्छेद में छात्रों को आधुनिक विज्ञान के साथ अपनी मातृभाषा व साहित्य से जुड़े रहने की सलाह दी गई है।',
  },
  {
    id: 'ur_l1_p2_c06',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو قواعد · متضاد',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_prose',
    questionUr: 'اقتباس میں استعمال ہونے والے لفظ "جدید" کا درست متضاد (الٹ) کیا ہے؟',
    optionsUr: ['نیا', 'قدیم', 'روشن', 'مضبوط'],
    correctIndex: 1,
    wikhyaUr: '"جدید" (نیا) کا درست متضاد لفظ "قدیم" (پرانا) ہے۔',
    wikhyaHi: '"जदीद" (आधुनिक/नया) का सही विलोम "क़दीम" (प्राचीन/पुराना) है।',
  },
  {
    id: 'ur_l1_p2_c07',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو قواعد · واحد جمع',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_prose',
    questionUr: 'لفظ "علوم" کس واحد لفظ کی جمع ہے؟',
    optionsUr: ['عالم', 'علم', 'معلم', 'تعلیم'],
    correctIndex: 1,
    wikhyaUr: '"علم" کی جمع "علوم" ہوتی ہے (اور عالم کی جمع علماء)۔',
    wikhyaHi: '"इल्म" (ज्ञान) का बहुवचन "उलूम" होता है।',
  },
  {
    id: 'ur_l1_p2_c08',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو قواعد · صفت',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_prose',
    questionUr: '"باوقار شہری" میں لفظ "باوقار" قواعد کی رو سے کیا ہے؟',
    optionsUr: ['صفت', 'فعل', 'ضمیر', 'حرفِ جار'],
    correctIndex: 0,
    wikhyaUr: '"باوقار" اسم "شہری" کی خوبی بیان کر رہا ہے، لہٰذا یہ اسمِ صفت ہے۔',
    wikhyaHi: '"बावक़ार" शब्द "शहरी" संज्ञा की विशेषता बता रहा है, अतः यह विशेषण (सिफ़त) है।',
  },
  {
    id: 'ur_l1_p2_c09',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو قواعد · مترادف',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_prose',
    questionUr: '"رواداری" کا سب سے قریبی مفہوم کیا ہے؟',
    optionsUr: ['تنگ نظری اور تعصب', 'برداشت اور وسعتِ قلبی', 'تکبر اور خودپسندی', 'خاموشی اور بے حسی'],
    correctIndex: 1,
    wikhyaUr: 'رواداری کے معنی دوسروں کے عقائد و خیالات کو کھلے دل سے برداشت اور احترام کرنے کے ہیں۔',
    wikhyaHi: '"रवादारी" का अर्थ सहिष्णुता और उदारता (दूसरों के विचारों का सम्मान) होता है।',
  },
  // Poetry (6 Qs: Q100–105)
  {
    id: 'ur_l1_p2_c10',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو نظم · فہم',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_poetry',
    questionUr: 'شاعر نے اندھیرا دور کرنے کے لیے کون سا چراغ جلانے کی تلقین کی ہے؟',
    optionsUr: ['چراغِ علم', 'مٹی کا چراغ صرف', 'غصے کی آگ', 'خواہش کا چراغ'],
    correctIndex: 0,
    wikhyaUr: 'پہلے مصرعے میں شاعر کہتا ہے: "چراغِ علم جلا کر اندھیرا دور کرو۔"',
    wikhyaHi: 'पहले मिसरे में शायर ने "चिराग़-ए-इल्म" (ज्ञान का दीपक) जलाकर अंधकार दूर करने को कहा है।',
  },
  {
    id: 'ur_l1_p2_c11',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو نظم · فہم',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_poetry',
    questionUr: 'نظم کے مطابق موتی کہاں چھپے ہوتے ہیں؟',
    optionsUr: ['سمندروں کی تہوں میں', 'آسمان کے بادلوں میں', 'صحرا کی ریت میں', 'درختوں کی شاخوں پر'],
    correctIndex: 0,
    wikhyaUr: 'تیسرے مصرعے کے مطابق "سمندروں کی تہوں میں چھپے ہیں موتی سب" — یعنی قیمتی کامیابی گہری محنت سے ملتی ہے۔',
    wikhyaHi: 'कविता के अनुसार मोती समुद्र की गहराइयों में छिपे हैं (अर्थात् बड़ी सफलता गहरे परिश्रम से मिलती है)।',
  },
  {
    id: 'ur_l1_p2_c12',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو نظم · فہم',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_poetry',
    questionUr: 'مشکلات کو شکست دینے کے لیے شاعر نے کس چیز کو شرط قرار دیا ہے؟',
    optionsUr: ['پختہ ارادے کو', 'خوف کو', 'رک جانے کو', 'محض انتظار کو'],
    correctIndex: 0,
    wikhyaUr: 'آخری شعر کے مطابق اگر ارادہ پختہ ہو تو راستے کی ہر چٹان اور مشکل کو چور کیا جا سکتا ہے۔',
    wikhyaHi: 'अंतिम शेर के अनुसार दृढ़ संकल्प (पुख़्ता इरादा) होने पर सारी कठिनाइयाँ परास्त हो जाती हैं।',
  },
  {
    id: 'ur_l1_p2_c13',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو نظم · قواعد',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_poetry',
    questionUr: 'نظم میں "دور، پُر نور، ضرور، چور" الفاظ کیا کہلاتے ہیں؟',
    optionsUr: ['قافیہ', 'ردیف', 'مقطع', 'تخلص'],
    correctIndex: 0,
    wikhyaUr: 'ہم آواز الفاظ جو ردیف ("کرو") سے پہلے آتے ہیں، "قافیہ" کہلاتے ہیں۔',
    wikhyaHi: 'रदीफ़ ("करो") से ठीक पहले आने वाले तुकांत शब्द "क़ाफ़िया" कहलाते हैं।',
  },
  {
    id: 'ur_l1_p2_c14',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو قواعد · متضاد',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_poetry',
    questionUr: 'لفظ "پختہ" کا درست متضاد کیا ہے؟',
    optionsUr: ['خام', 'بلند', 'روشن', 'گہرا'],
    correctIndex: 0,
    wikhyaUr: '"پختہ" کا درست متضاد "خام" یا "کچا" ہوتا ہے۔',
    wikhyaHi: '"पुख़्ता" (पक्का/मजबूत) का विलोम "ख़ाम" या "कच्चा" होता है।',
  },
  {
    id: 'ur_l1_p2_c15',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو نظم · مرکزی خیال',
    languageMode: 'ur',
    level: 'p2',
    passageId: 'ur_l1_p2_poetry',
    questionUr: 'اس نظم کا مرکزی پیغام کیا ہے؟',
    optionsUr: [
      'علم، عمل اور مضبوط عزم سے ہر مشکل پر فتح پائی جا سکتی ہے',
      'گہرے سمندر اور طوفانی لہروں کے سفر سے ہمیشہ ڈرنا چاہیے',
      'راستے میں بڑی مشکلیں آنے پر اپنا سفر فوراً چھوڑ دینا چاہیے',
      'محنت اور جدوجہد کے بجائے صرف پرسکون آرام کرنا بہتر ہے',
    ],
    correctIndex: 0,
    wikhyaUr: 'پوری نظم علم کی روشنی، مسلسل عمل اور پختہ ارادے سے کامیابی حاصل کرنے کی ترغیب دیتی ہے۔',
    wikhyaHi: 'संपूर्ण कविता ज्ञान, कर्म और दृढ़ संकल्प से हर बाधा पर विजय पाने की प्रेरणा देती है।',
  },
];

export const URDU_LANG1_P2_SET: UrduLanguageComprehensionSet = {
  passages: URDU_L1_P2_PASSAGES,
  comprehension: URDU_L1_P2_COMPREHENSION,
  pedagogy: p2Source.questions
    .filter((q) => q.section === 'pedagogy')
    .map((q) => ({
      id: `lang1_urdu_p2_${q.id}`,
      sectionId: 'lang1_urdu',
      topicTag: `اردو · ${q.topicUrdu}`,
      languageMode: 'ur',
      level: 'p2',
      questionUr: q.questionUrdu,
      optionsUr: q.options,
      correctIndex: q.correctIndex,
      wikhyaHi: q.wikhyaHindi,
      wikhyaUr: q.wikhyaUrdu,
    })),
};

/**
 * Paper 1 — Urdu Language II (Q121–150): Fresh Primary Two-Prose Passages (8 + 7 Qs)
 */
const URDU_L2_P1_PASSAGES: Record<string, CtetFullPassage> = {
  ur_l2_p1_prose1: {
    id: 'ur_l2_p1_prose1',
    kind: 'prose',
    language: 'ur',
    title: 'اقتباس اول (نثر — زبان دوم): گاؤں کا باغ اور بچوں کی محنت',
    instruction:
      'ہدایت (سوال 121 تا 128): نیچے دیے گئے نثری اقتباس کو غور سے پڑھیے اور درست متبادل کا انتخاب کیجیے۔',
    questionRangeLabel: 'سوال 121 تا 128',
    lines: [
      'ہمارے اسکول کے پیچھے ایک خالی میدان تھا جہاں گرمیوں میں گرد و غبار اڑتا رہتا تھا۔ ایک دن استاد نے جماعت پنجم کے بچوں سے مشورہ کیا کہ کیوں نہ مل کر یہاں ایک خوبصورت پھلدار اور سایہ دار باغ لگایا جائے۔',
      'بچوں نے بڑے شوق سے زمین صاف کی، کیاریاں بنائیں اور آم، امرود، نیم اور گلاب کے پودے لگائے۔ ہر جماعت نے اپنے پودوں کو پانی دینے اور ان کی حفاظت کرنے کی ذمہ داری خوشی خوشی سنبھال لی۔',
      'دو سال بعد وہی ویران میدان ہرے بھرے درختوں اور خوشبودار پھولوں سے لہلہانے لگا۔ اب پرندے وہاں چہچہاتے ہیں اور بچے دوپہر کے وقفے میں درختوں کی ٹھنڈی چھاؤں میں بیٹھ کر کہانیاں پڑھتے ہیں۔',
    ],
  },
  ur_l2_p1_prose2: {
    id: 'ur_l2_p1_prose2',
    kind: 'prose',
    language: 'ur',
    title: 'اقتباس دوم (نثر — زبان دوم): صفائی اور صحت کا گہرا رشتہ',
    instruction:
      'ہدایت (سوال 129 تا 135): نیچے دیے گئے دوسرے نثری اقتباس کو غور سے پڑھیے اور درست جواب چنیے۔',
    questionRangeLabel: 'سوال 129 تا 135',
    lines: [
      'تندرستی ہزار نعمت ہے اور اچھی صحت کا سب سے بڑا راز صفائی ستھرائی میں پوشیدہ ہے۔ اگر ہم اپنے جسم، لباس، گھر اور محلے کو صاف رکھیں تو مچھر، مکھیاں اور جراثیم پیدا نہیں ہوتے۔',
      'کھانا کھانے سے پہلے صابن سے ہاتھ دھونا، تازہ اور ڈھکا ہوا کھانا کھانا اور صاف ابلا یا فلٹر شدہ پانی پینا ہمیں بہت سی بیماریوں سے محفوظ رکھتا ہے۔',
      'صفائی صرف کسی ایک شخص کا کام نہیں بلکہ پورے معاشرے کی مشترکہ ذمہ داری ہے؛ صاف ماحول میں ہی صحت مند ذہن اور خوشحال زندگی پروان چڑھتی ہے۔',
    ],
  },
};

const URDU_L2_P1_COMPREHENSION: CtetRawQuestion[] = [
  {
    id: 'ur_l2_p1_c01',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو زبان دوم · اقتباس اول',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose1',
    questionUr: 'اسکول کے پیچھے خالی میدان کی حالت پہلے کیسی تھی؟',
    optionsUr: [
      'وہاں گرمیوں میں گرد و غبار اڑتا رہتا تھا',
      'وہاں برسات کا بہت بڑا تالاب بھرا رہتا تھا',
      'وہاں پہلے سے گھنا سایہ دار جنگل موجود تھا',
      'وہاں ہر ہفتے گاؤں کا بڑا بازار لگتا تھا',
    ],
    correctIndex: 0,
    wikhyaUr: 'پہلی سطر میں واضح ہے کہ اسکول کے پیچھے خالی میدان میں گرمیوں کے دوران گرد و غبار اڑتا تھا۔',
    wikhyaHi: 'पहली पंक्ति में स्पष्ट है कि स्कूल के पीछे खाली मैदान में गर्मियों में धूल उड़ती रहती थी।',
  },
  {
    id: 'ur_l2_p1_c02',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو زبان دوم · اقتباس اول',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose1',
    questionUr: 'استاد نے بچوں کو کیا مشورہ دیا؟',
    optionsUr: [
      'مل کر پھلدار اور سایہ دار باغ لگانے کا',
      'میدان کے چاروں طرف اونچی دیوار بنانے کا',
      'اسکول میں روزانہ کے کھیل بند کرنے کا',
      'اس خالی میدان کو جوں کا توں چھوڑ دینے کا',
    ],
    correctIndex: 0,
    wikhyaUr: 'استاد نے جماعت پنجم کے بچوں کے ساتھ مل کر پھلدار اور سایہ دار باغ لگانے کا مشورہ دیا۔',
    wikhyaHi: 'शिक्षक ने बच्चों को मिलकर फलदार व छायादार बगीचा लगाने का सुझाव दिया।',
  },
  {
    id: 'ur_l2_p1_c03',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو زبان دوم · اقتباس اول',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose1',
    questionUr: 'بچوں نے باغ میں کن کن پودوں کو لگایا؟',
    optionsUr: [
      'آم، امرود، نیم اور گلاب کے پودے',
      'صرف کانٹے دار جنگلی جھاڑیاں اور گھاس',
      'صرف گندم، چاول اور مکئی کی فصلیں',
      'صرف ناریل اور کھجور کے لمبے درخت',
    ],
    correctIndex: 0,
    wikhyaUr: 'دوسرے پیراگراف کے مطابق بچوں نے آم، امرود، نیم اور گلاب کے پودے لگائے۔',
    wikhyaHi: 'दूसरे अनुच्छेद में आम, अमरूद, नीम और गुलाब के पौधे लगाने का उल्लेख है।',
  },
  {
    id: 'ur_l2_p1_c04',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو زبان دوم · اقتباس اول',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose1',
    questionUr: 'دو سال بعد بچے دوپہر کے وقفے میں باغ میں کیا کرتے ہیں؟',
    optionsUr: [
      'درختوں کی ٹھنڈی چھاؤں میں بیٹھ کر کہانیاں پڑھتے ہیں',
      'باغ میں لگے ہوئے چھوٹے پودے اور پھول اکھاڑتے ہیں',
      'میدان میں شور مچا کر چہچہاتے پرندوں کو بھگاتے ہیں',
      'گرمی کی وجہ سے اس خالی میدان کی طرف نہیں جاتے ہیں',
    ],
    correctIndex: 0,
    wikhyaUr: 'تیسرے پیراگراف میں ذکر ہے کہ بچے درختوں کی ٹھنڈی چھاؤں میں بیٹھ کر کہانیاں پڑھتے ہیں۔',
    wikhyaHi: 'तीसरे अनुच्छेद के अनुसार बच्चे पेड़ों की ठंडी छाँव में बैठकर कहानियाँ पढ़ते हैं।',
  },
  {
    id: 'ur_l2_p1_c05',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو قواعد · متضاد',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose1',
    questionUr: 'لفظ "ویران" کا درست متضاد کیا ہوگا؟',
    optionsUr: ['آباد', 'خالی', 'سنسان', 'خشک'],
    correctIndex: 0,
    wikhyaUr: '"ویران" کا درست متضاد "آباد" ہوتا ہے۔',
    wikhyaHi: '"वीरान" (उजाड़) का सही विलोम "आबाद" होता है।',
  },
  {
    id: 'ur_l2_p1_c06',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو قواعد · واحد جمع',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose1',
    questionUr: 'لفظ "کیاریاں" کا واحد کیا ہے؟',
    optionsUr: ['کیاری', 'کیار', 'کار', 'کیارو'],
    correctIndex: 0,
    wikhyaUr: '"کیاری" واحد مؤنث اسم ہے اور اس کی جمع "کیاریاں" بنتی ہے۔',
    wikhyaHi: '"क्यारियाँ" का एकवचन "क्यारी" होता है।',
  },
  {
    id: 'ur_l2_p1_c07',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو قواعد · صفت',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose1',
    questionUr: '"خوشبودار پھول" میں "خوشبودار" کیا ہے؟',
    optionsUr: ['صفت', 'فعل', 'حرف', 'ضمیر'],
    correctIndex: 0,
    wikhyaUr: '"خوشبودار" پھول کی خوبی بیان کر رہا ہے، لہٰذا یہ اسمِ صفت ہے۔',
    wikhyaHi: '"ख़ुशबूदार" फूल का गुण बता रहा है, इसलिए यह विशेषण (सिफ़त) है।',
  },
  {
    id: 'ur_l2_p1_c08',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو زبان دوم · سبق',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose1',
    questionUr: 'اس اقتباس سے ہمیں کیا اہم سبق ملتا ہے؟',
    optionsUr: [
      'باہمی تعاون اور محنت سے ویران جگہ کو بھی سرسبز بنایا جا سکتا ہے',
      'پودے لگانے اور سینچنے کی ذمہ داری صرف اسکول کے مالی کی ہوتی ہے',
      'چھوٹے بچوں کو ماحول اور درختوں کی حفاظت کے کام میں نہیں لگنا چاہیے',
      'خالی میدان میں باغ لگانے سے طلبہ کی تعلیم کو کوئی فائدہ نہیں ہوتا',
    ],
    correctIndex: 0,
    wikhyaUr: 'یہ واقعہ باہمی تعاون، شجرکاری اور ماحولیاتی ذمہ داری کی شاندار مثال ہے۔',
    wikhyaHi: 'यह गद्यांश सामूहिक सहयोग, वृक्षारोपण और पर्यावरण संरक्षण की सीख देता है।',
  },
  // Passage II (7 Qs: Q129–135)
  {
    id: 'ur_l2_p1_c09',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو زبان دوم · اقتباس دوم',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose2',
    questionUr: 'اقتباس کے مطابق اچھی صحت کا سب سے بڑا راز کس چیز میں پوشیدہ ہے؟',
    optionsUr: ['صفائی ستھرائی میں', 'زیادہ دیر سونے میں', 'بازاری کھانوں میں', 'صرف دوائیوں میں'],
    correctIndex: 0,
    wikhyaUr: 'پہلے جملے میں کہا گیا ہے کہ تندرستی ہزار نعمت ہے اور اچھی صحت کا راز صفائی ستھرائی میں پوشیدہ ہے۔',
    wikhyaHi: 'पहली पंक्ति के अनुसार अच्छे स्वास्थ्य का सबसे बड़ा रहस्य स्वच्छता में छिपा है।',
  },
  {
    id: 'ur_l2_p1_c10',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو زبان دوم · اقتباس دوم',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose2',
    questionUr: 'کھانا کھانے سے پہلے کون سی عادت ہمیں بیماریوں سے محفوظ رکھتی ہے؟',
    optionsUr: [
      'صابن سے ہاتھ دھونا اور ڈھکا ہوا تازہ کھانا کھانا',
      'بازار کا کھلا ہوا اور باسی کھانا شوق سے کھانا',
      'بغیر ہاتھ دھوئے جلدی جلدی کھانا شروع کر دینا',
      'بغیر چھنا ہوا اور آلودہ پانی باقاعدگی سے پینا',
    ],
    correctIndex: 0,
    wikhyaUr: 'دوسرے پیراگراف کے مطابق صابن سے ہاتھ دھونا، ڈھکا ہوا تازہ کھانا اور صاف پانی پینا بیماریوں سے بچاتا ہے۔',
    wikhyaHi: 'दूसरे अनुच्छेद के अनुसार साबुन से हाथ धोना, ढका हुआ ताज़ा भोजन और स्वच्छ पानी बीमारियों से बचाते हैं।',
  },
  {
    id: 'ur_l2_p1_c11',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو زبان دوم · اقتباس دوم',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose2',
    questionUr: 'مصنف کے مطابق صفائی کس کی ذمہ داری ہے؟',
    optionsUr: [
      'پورے معاشرے کی مشترکہ ذمہ داری',
      'صرف بلدیہ کے صفائی ملازمین کی',
      'صرف اسکول جانے والے بچوں کی',
      'گھر کے صرف ایک فرد کی ذمہ داری',
    ],
    correctIndex: 0,
    wikhyaUr: 'آخری پیراگراف میں واضح ہے کہ صفائی پورے معاشرے کی مشترکہ ذمہ داری ہے۔',
    wikhyaHi: 'अंतिम अनुच्छेद के अनुसार स्वच्छता पूरे समाज की साझा जिम्मेदारी है।',
  },
  {
    id: 'ur_l2_p1_c12',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو قواعد · واحد جمع',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose2',
    questionUr: 'لفظ "جراثیم" کا واحد کیا ہے؟',
    optionsUr: ['جرثومہ', 'جرم', 'جسم', 'رسم'],
    correctIndex: 0,
    wikhyaUr: 'عربی الاصل اردو لفظ "جرثومہ" کی جمع "جراثیم" ہے۔',
    wikhyaHi: '"जरासीम" (कीटाणुओं) का एकवचन "जरसूमा" होता है।',
  },
  {
    id: 'ur_l2_p1_c13',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو قواعد · متضاد',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose2',
    questionUr: 'لفظ "تازہ" کا درست متضاد کیا ہے؟',
    optionsUr: ['باسی', 'گرم', 'میٹھا', 'صاف'],
    correctIndex: 0,
    wikhyaUr: '"تازہ" کا درست متضاد "باسی" ہوتا ہے۔',
    wikhyaHi: '"ताज़ा" का सही विलोम "बासी" होता है।',
  },
  {
    id: 'ur_l2_p1_c14',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو قواعد · مفہوم',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose2',
    questionUr: 'لفظ "پوشیدہ" کا صحیح معنی کیا ہے؟',
    optionsUr: ['ظاہر', 'چھپا ہوا', 'کھلا ہوا', 'دور'],
    correctIndex: 1,
    wikhyaUr: '"پوشیدہ" فارسی لفظ ہے جس کے معنی "چھپا ہوا" (مخفی) کے ہیں۔',
    wikhyaHi: '"पोशीदा" का अर्थ "छिपा हुआ" होता है।',
  },
  {
    id: 'ur_l2_p1_c15',
    sectionId: 'lang2_urdu',
    topicTag: 'اردو زبان دوم · فہم',
    languageMode: 'ur',
    level: 'p1',
    passageId: 'ur_l2_p1_prose2',
    questionUr: 'صحت مند ذہن اور خوشحال زندگی کہاں پروان چڑھتی ہے؟',
    optionsUr: ['صاف ماحول میں', 'گندے محلے میں', 'بیماریوں میں', 'آلودہ پانی کے قریب'],
    correctIndex: 0,
    wikhyaUr: 'اقتباس کے آخری جملے کے مطابق صاف ماحول میں ہی صحت مند ذہن اور خوشحال زندگی پروان چڑھتی ہے۔',
    wikhyaHi: 'अंतिम पंक्ति के अनुसार स्वच्छ वातावरण में ही स्वस्थ मस्तिष्क और खुशहाल जीवन पनपता है।',
  },
];

export const URDU_LANG2_P1_SET: UrduLanguageComprehensionSet = {
  passages: URDU_L2_P1_PASSAGES,
  comprehension: URDU_L2_P1_COMPREHENSION,
  pedagogy: p1Source.questions
    .filter((q) => q.section === 'pedagogy')
    .map((q) => ({
      id: `lang2_urdu_p1_${q.id}`,
      sectionId: 'lang2_urdu',
      topicTag: `اردو · ${q.topicUrdu}`,
      languageMode: 'ur',
      level: 'p1',
      questionUr: q.questionUrdu,
      optionsUr: q.options,
      correctIndex: q.correctIndex,
      wikhyaHi: q.wikhyaHindi,
      wikhyaUr: q.wikhyaUrdu,
    })),
};

/**
 * Extra Urdu Pedagogy bank for session variety across 2024 & 2026 exams
 */
export const EXTRA_URDU_PEDAGOGY: CtetRawQuestion[] = [
  {
    id: 'ur_extra_01',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو تدریس · مادری زبان',
    languageMode: 'ur',
    level: 'both',
    questionUr: 'قومی تعلیمی پالیسی (NEP 2020) کے مطابق ابتدائی درجات میں تعلیم کا ذریعہ (Medium of Instruction) کیا ہونا چاہیے؟',
    optionsUr: [
      'مادری زبان یا علاقائی زبان',
      'صرف غیر ملکی زبان',
      'صرف قواعد کی کتابیں',
      'بغیر کسی زبان کے صرف اشارے',
    ],
    correctIndex: 0,
    wikhyaUr: 'NEP 2020 کے مطابق کم از کم جماعت پنجم (اور ممکن ہو تو ہشتم) تک تعلیم مادری یا گھریلو زبان میں دی جانی چاہیے کیونکہ بچے اپنی زبان میں تصورات تیزی سے سمجھتے ہیں۔',
    wikhyaHi: 'NEP 2020 के अनुसार कम से कम कक्षा 5 (और संभव हो तो कक्षा 8) तक शिक्षण का माध्यम मातृभाषा या क्षेत्रीय भाषा होना चाहिए।',
  },
  {
    id: 'ur_extra_02',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو تدریس · زبان کی مہارتیں',
    languageMode: 'ur',
    level: 'both',
    questionUr: 'زبان کی چار بنیادی مہارتوں میں سے "اخذی مہارتیں" (Receptive Skills) کون سی ہیں؟',
    optionsUr: ['بولنا اور لکھنا', 'سننا اور پڑھنا', 'سننا اور بولنا', 'پڑھنا اور لکھنا'],
    correctIndex: 1,
    wikhyaUr: 'سننا (Listening) اور پڑھنا (Reading) اخذی/استقبالی مہارتیں ہیں جن کے ذریعے ہم معنی وصول کرتے ہیں، جبکہ بولنا اور لکھنا اظہاری (Productive) مہارتیں ہیں۔',
    wikhyaHi: 'सुनना और पढ़ना ग्रहणात्मक (Receptive) कौशल हैं, जबकि बोलना और लिखना अभिव्यक्तात्मक/उत्पादक (Productive) कौशल हैं।',
  },
  {
    id: 'ur_extra_03',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو تدریس · تشخیص',
    languageMode: 'ur',
    level: 'both',
    questionUr: 'اردو کی کلاس میں طلبہ کی املا اور تلفظ کی مخصوص کمزوریوں کا پتہ لگانے کے لیے کون سا امتحان لیا جاتا ہے؟',
    optionsUr: [
      'تشخیصی امتحان (Diagnostic Test)',
      'سالانہ بورڈ امتحان',
      'مسابقتی امتحان',
      'صرف زبانی حاضری',
    ],
    correctIndex: 0,
    wikhyaUr: 'تشخیصی امتحان (Diagnostic Test) طلبہ کی سیکھنے کی مخصوص دشواریوں کی نشاندہی کرتا ہے تاکہ ان کے مطابق اصلاحی تدریس (Remedial Teaching) کی جا سکے۔',
    wikhyaHi: 'निदानात्मक परीक्षण (Diagnostic Test) छात्रों की विशिष्ट वर्तनी व उच्चारण त्रुटियों की पहचान करता है, जिसके बाद उपचारात्मक शिक्षण दिया जाता है।',
  },
  {
    id: 'ur_extra_04',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو تدریس · پورٹ فولیو',
    languageMode: 'ur',
    level: 'both',
    questionUr: 'اردو زبان کی مسلسل تشخیص (Continuous Assessment) کے لیے "پورٹ فولیو" (Portfolio) سے کیا مراد ہے؟',
    optionsUr: [
      'ایک مقررہ مدت کے دوران طالب علم کے منتخب تحریری و تخلیقی کاموں کا منظم مجموعہ',
      'صرف حاضری رجسٹر',
      'صرف آخری امتحان کا پرچہ',
      'استاد کی تنخواہ کا ریکارڈ',
    ],
    correctIndex: 0,
    wikhyaUr: 'پورٹ فولیو میں طالب علم کی تحریریں، کہانیاں، املا اور تخلیقی سرگرمیاں جمع کی جاتی ہیں جس سے اس کی بتدریج ترقی کا مستند اندازہ ہوتا ہے۔',
    wikhyaHi: 'पोर्टफोलियो समय के साथ विद्यार्थी के चयनित रचनात्मक व लिखित कार्यों का क्रमबद्ध संग्रह है जो उसकी भाषाई प्रगति दर्शाता है।',
  },
  {
    id: 'ur_extra_05',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو تدریس · کثیر لسانی کلاس',
    languageMode: 'ur',
    level: 'both',
    questionUr: 'ایک کثیر لسانی (Multilingual) کمرۂ جماعت میں اردو استاد کو بچوں کی گھریلو زبانوں کے ساتھ کیسا رویہ رکھنا چاہیے؟',
    optionsUr: [
      'انہیں سیکھنے کے ایک قیمتی وسیلے (Resource) کے طور پر استعمال کرنا چاہیے',
      'انہیں کلاس میں بولنے پر سزا دینی چاہیے',
      'انہیں نظر انداز کر دینا چاہیے',
      'بچوں کو الگ کمرے میں بٹھا دینا چاہیے',
    ],
    correctIndex: 0,
    wikhyaUr: 'کثیر لسانیت بچوں کی ذہنی لچک اور تخلیقی صلاحیت کو بڑھاتی ہے؛ استاد کو بچوں کی مادری زبانوں کو پل (Bridge) کے طور پر استعمال کرنا چاہیے۔',
    wikhyaHi: 'बहुभाषिक कक्षा में बच्चों की घरेलू भाषाओं को अधिगम के समृद्ध संसाधन के रूप में सम्मान और स्थान देना चाहिए।',
  },
  {
    id: 'ur_extra_06',
    sectionId: 'lang1_urdu',
    topicTag: 'اردو تدریس · مطالعہ کی اقسام',
    languageMode: 'ur',
    level: 'both',
    questionUr: 'کسی اردو مضمون کا مرکزی خیال (Main Idea / Gist) جاننے کے لیے سرسری طور پر پڑھنے کو کیا کہتے ہیں؟',
    optionsUr: [
      'سرسری مطالعہ / اسکمنگ (Skimming)',
      'باریک بینی سے تلاش / اسکیننگ (Scanning)',
      'حفظ کرنا',
      'نقل نویسی',
    ],
    correctIndex: 0,
    wikhyaUr: 'مضمون کا خلاصہ یا مرکزی خیال تیزی سے جاننا "اسکمنگ" (Skimming) کہلاتا ہے، جبکہ کسی خاص تاریخ یا نام کو ڈھونڈنا "اسکیننگ" (Scanning) ہے۔',
    wikhyaHi: 'पाठ का मुख्य भाव या सारांश जानने हेतु सरसरी तौर पर पढ़ना स्किमिंग (Skimming) कहलाता है।',
  },
];
