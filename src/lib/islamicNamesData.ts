import { EXTRA_BOYS_NAMES_PART_1 } from './islamicNamesBoysPart1';
import { EXTRA_BOYS_NAMES_PART_2 } from './islamicNamesBoysPart2';
import { EXTRA_GIRLS_NAMES_PART_1 } from './islamicNamesGirlsPart1';
import { EXTRA_GIRLS_NAMES_PART_2 } from './islamicNamesGirlsPart2';

export type NameGender = 'boy' | 'girl';

export interface HurfOption {
  letter: string;
  urName: string;
  hiName: string;
  enName: string;
  aliases: string[];
}

export interface IslamicBabyName {
  id: string;
  letter: string; // Canonical Urdu Huroof-e-Tahajji letter (ا to ی)
  gender: NameGender;
  urdu: string;
  hindi: string;
  english: string;
  meaning: {
    ur: string;
    hi: string;
    en: string;
  };
}

/**
 * Complete Urdu Huroof-e-Tahajji index from Alif (ا) to Yaa (ی)
 * with Urdu, Hindi, and Roman aliases so searching by any Hurf works instantly.
 */
export const HUROOF_TAHAJJI: HurfOption[] = [
  { letter: 'ا', urName: 'الف', hiName: 'अलिफ़', enName: 'Alif', aliases: ['ا', 'آ', 'أ', 'إ', 'الف', 'الِف', 'alif', 'alef', 'अलिफ', 'अलिफ़'] },
  { letter: 'ب', urName: 'بے', hiName: 'बे', enName: 'Bey', aliases: ['ب', 'بے', 'bey', 'be', 'baa', 'बे'] },
  { letter: 'پ', urName: 'پے', hiName: 'पे', enName: 'Pey', aliases: ['پ', 'پے', 'pey', 'pe', 'paa', 'पे'] },
  { letter: 'ت', urName: 'تے', hiName: 'ते', enName: 'Tey', aliases: ['ت', 'تے', 'tey', 'te', 'taa', 'ते'] },
  { letter: 'ث', urName: 'ثے', hiName: 'से', enName: 'Sey', aliases: ['ث', 'ثے', 'sey', 'se', 'saa', 'tha', 'से'] },
  { letter: 'ج', urName: 'جیم', hiName: 'जीम', enName: 'Jeem', aliases: ['ج', 'جیم', 'jeem', 'jim', 'जीम'] },
  { letter: 'چ', urName: 'چے', hiName: 'चे', enName: 'Chey', aliases: ['چ', 'چے', 'chey', 'che', 'chay', 'चे'] },
  { letter: 'ح', urName: 'بڑی حے', hiName: 'बड़ी हे', enName: 'Hey', aliases: ['ح', 'حے', 'بڑی حے', 'hey', 'haa', 'ha', 'बड़ी हे'] },
  { letter: 'خ', urName: 'خے', hiName: 'ख़े', enName: 'Khey', aliases: ['خ', 'خے', 'khey', 'khe', 'khaa', 'ख़े', 'खे'] },
  { letter: 'د', urName: 'دال', hiName: 'दाल', enName: 'Daal', aliases: ['د', 'دال', 'daal', 'dal', 'दाल'] },
  { letter: 'ذ', urName: 'ذال', hiName: 'ज़ाल', enName: 'Zaal', aliases: ['ذ', 'ذال', 'zaal', 'zal', 'dhal', 'ज़ाल', 'जाल'] },
  { letter: 'ر', urName: 'رے', hiName: 'रे', enName: 'Rey', aliases: ['ر', 'رے', 'rey', 're', 'raa', 'रे'] },
  { letter: 'ز', urName: 'زے', hiName: 'ज़े', enName: 'Zey', aliases: ['ز', 'زے', 'zey', 'ze', 'zaa', 'ज़े', 'जे'] },
  { letter: 'ژ', urName: 'ژے', hiName: 'झे', enName: 'Zhey', aliases: ['ژ', 'ژے', 'zhey', 'zhe', 'झे'] },
  { letter: 'س', urName: 'سین', hiName: 'सीन', enName: 'Seen', aliases: ['س', 'سین', 'seen', 'sin', 'सीन'] },
  { letter: 'ش', urName: 'شین', hiName: 'शीन', enName: 'Sheen', aliases: ['ش', 'شین', 'sheen', 'shin', 'शीन'] },
  { letter: 'ص', urName: 'صاد', hiName: 'साद', enName: 'Suaad', aliases: ['ص', 'صاد', 'suaad', 'saad', 'sad', 'swad', 'साद'] },
  { letter: 'ض', urName: 'ضاد', hiName: 'ज़ाद', enName: 'Zuaad', aliases: ['ض', 'ضاد', 'zuaad', 'zaad', 'zad', 'zwad', 'dad', 'ज़ाद'] },
  { letter: 'ط', urName: 'طوئے', hiName: 'तोए', enName: 'Toey', aliases: ['ط', 'طوئے', 'طے', 'toey', 'toe', 'twa', 'तोए'] },
  { letter: 'ظ', urName: 'ظوئے', hiName: 'ज़ोए', enName: 'Zoey', aliases: ['ظ', 'ظوئے', 'ظے', 'zoey', 'zoe', 'zwa', 'ज़ोए'] },
  { letter: 'ع', urName: 'عین', hiName: 'ऐन', enName: 'Ain', aliases: ['ع', 'عین', 'ain', 'ayn', 'ऐन'] },
  { letter: 'غ', urName: 'غین', hiName: 'ग़ैन', enName: 'Ghain', aliases: ['غ', 'غین', 'ghain', 'ghayn', 'ग़ैन', 'गैन'] },
  { letter: 'ف', urName: 'فے', hiName: 'फ़े', enName: 'Fey', aliases: ['ف', 'فے', 'fey', 'fe', 'faa', 'फ़े', 'फे'] },
  { letter: 'ق', urName: 'قاف', hiName: 'क़ाफ़', enName: 'Qaaf', aliases: ['ق', 'قاف', 'qaaf', 'qaf', 'kaf', 'क़ाफ़', 'काफ'] },
  { letter: 'ک', urName: 'کاف', hiName: 'काफ़', enName: 'Kaaf', aliases: ['ک', 'ك', 'کاف', 'kaaf', 'काफ़', 'काफ'] },
  { letter: 'گ', urName: 'گاف', hiName: 'गाफ़', enName: 'Gaaf', aliases: ['گ', 'گاف', 'gaaf', 'gaf', 'गाफ़', 'गाफ'] },
  { letter: 'ل', urName: 'لام', hiName: 'लाम', enName: 'Laam', aliases: ['ل', 'لام', 'laam', 'lam', 'लाम'] },
  { letter: 'م', urName: 'میم', hiName: 'मीम', enName: 'Meem', aliases: ['م', 'میم', 'meem', 'mim', 'मीम'] },
  { letter: 'ن', urName: 'نون', hiName: 'नून', enName: 'Noon', aliases: ['ن', 'نون', 'noon', 'nun', 'नून'] },
  { letter: 'و', urName: 'واؤ', hiName: 'वाव', enName: 'Wao', aliases: ['و', 'واؤ', 'واو', 'wao', 'waw', 'vao', 'वाव'] },
  { letter: 'ہ', urName: 'چھوٹی ہے', hiName: 'छोटी हे', enName: 'Chhoti Hey', aliases: ['ہ', 'ھ', 'ه', 'ہے', 'چھوٹی ہے', 'chhoti hey', 'heh', 'छोटी हे', 'हे'] },
  { letter: 'ی', urName: 'یے', hiName: 'या / ये', enName: 'Yaa', aliases: ['ی', 'ے', 'ي', 'یے', 'یا', 'yaa', 'ya', 'ye', 'yey', 'या', 'ये'] },
];

export function normalizeHurfChar(char: string): string {
  const c = char.trim();
  if (c === 'آ' || c === 'أ' || c === 'إ' || c === 'ٱ') return 'ا';
  if (c === 'ك') return 'ک';
  if (c === 'ے' || c === 'ي' || c === 'ئ') return 'ی';
  if (c === 'ھ' || c === 'ه' || c === 'ة' || c === 'ۂ') return 'ہ';
  return c;
}

/**
 * Resolves a user search query into a canonical Huroof-e-Tahajji letter if the user typed
 * a single Urdu letter (e.g., "م", "آ", "س") or a Hurf name (e.g., "alif", "meem", "seen", "yaa", "अलिफ़").
 */
export function resolveHurfFromQuery(rawQuery: string): string | null {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return null;
  const normalized = normalizeHurfChar(q);
  for (const h of HUROOF_TAHAJJI) {
    if (h.letter === normalized) return h.letter;
    if (h.aliases.some((alias) => alias.toLowerCase() === q)) return h.letter;
  }
  return null;
}

export type RawNameTuple = [
  letter: string,
  gender: NameGender,
  urdu: string,
  hindi: string,
  english: string,
  urMeaning: string,
  hiMeaning: string,
  enMeaning: string
];

const RAW_ISLAMIC_NAMES: RawNameTuple[] = [
  // ───────── ا (Alif) ─────────
  ['ا', 'boy', 'احمد', 'अहमद', 'Ahmad', 'سب سے زیادہ تعریف کیا گیا (نبی ﷺ کا مبارک نام)', 'सबसे अधिक प्रशंसित (नबी ﷺ का मुबारक नाम)', 'Most praised; noble name of Prophet Muhammad ﷺ'],
  ['ا', 'boy', 'ابراہیم', 'इब्राहीम', 'Ibrahim', 'قوموں کا باپ، اللہ کے جلیل القدر پیغمبر', 'क़ौमों का पिता, अल्लाह के महान पैग़ंबर', 'Father of nations; Prophet Ibrahim (AS)'],
  ['ا', 'boy', 'اسماعیل', 'इस्माईल', 'Ismail', 'اللہ کی سننے والا، حضرت اسماعیل علیہ السلام', 'अल्लाह का आज्ञाकारी, हज़रत इस्माईल (अ.स.)', 'Heard by Allah; Prophet Ismail (AS)'],
  ['ا', 'boy', 'اسحاق', 'इसहाक़', 'Ishaq', 'مسکرانے والا، حضرت اسحاق علیہ السلام', 'मुस्कुराने वाला, हज़रत इसहाक़ (अ.स.)', 'One who smiles; Prophet Ishaq (AS)'],
  ['ا', 'boy', 'انس', 'अनस', 'Anas', 'محبت، الفت اور دوستی (مشہور صحابی)', 'मोहब्बत, अपनापन और दोस्ती (प्रसिद्ध सहाबी)', 'Affection, love and friendliness; companion Anas (RA)'],
  ['ا', 'boy', 'اویس', 'उवैस', 'Owais', 'تحفہ، بہادر (حضرت اویس قرنی رحمۃ اللہ علیہ)', 'उपहार, बहादुर (हज़रत उवैस क़रनी रह.)', 'Gift, brave; renowned pious tabi’i Owais Qarni'],
  ['ا', 'boy', 'ارسلان', 'अरसलान', 'Arsalan', 'شیر، بہادر اور نڈر', 'शेर, बहादुर और निडर', 'Lion, courageous and fearless'],
  ['ا', 'boy', 'اذان', 'अज़ान', 'Azaan', 'نماز کی پکار، خیر کی دعوت', 'नमाज़ की पुकार, नेकी का बुलावा', 'Call to prayer; invitation to goodness'],
  ['ا', 'boy', 'ایان', 'अयान', 'Ayaan', 'اللہ کا انعام، خوش نصیبی کا وقت', 'अल्लाह का इनाम, सौभाग्य का समय', 'Gift of Allah; blessed time'],
  ['ا', 'boy', 'اسد', 'असद', 'Asad', 'شیر، دلیر اور طاقتور', 'शेर, दिलेर और शक्तिशाली', 'Lion, brave and strong'],
  ['ا', 'boy', 'احسان', 'एहसान', 'Ahsan', 'نیکی، بھلائی اور بہترین عمل', 'नेकी, भलाई और सर्वोत्तम आचरण', 'Kindness, excellence and generosity'],
  ['ا', 'boy', 'آدم', 'आदम', 'Adam', 'پہلے نبی اور تمام انسانوں کے والد', 'प्रथम नबी और मानवता के पिता', 'First Prophet and father of humanity'],
  ['ا', 'boy', 'ایوب', 'अय्यूब', 'Ayyub', 'صبر کرنے والا، اللہ کی طرف رجوع کرنے والا نبی', 'सब्र करने वाला, अल्लाह की ओर लौटने वाला नबी', 'Patient and returning to Allah; Prophet Ayyub (AS)'],
  ['ا', 'boy', 'ادریس', 'इदरीस', 'Idris', 'علم سکھانے والا، اللہ کے نبی', 'ज्ञान सिखाने वाला, अल्लाह के नबी', 'Studious teacher; Prophet Idris (AS)'],
  ['ا', 'boy', 'آصف', 'आसिफ़', 'Asif', 'عقل مند، بخشش طلب کرنے والا، نیک مشیر', 'बुद्धिमान, क्षमाशील, नेक सलाहकार', 'Wise, forgiving, capable counselor'],
  ['ا', 'boy', 'امین', 'अमीन', 'Amin', 'امانت دار، سچا اور قابلِ اعتماد', 'अमानतदार, सच्चा और विश्वसनीय', 'Trustworthy, honest and faithful'],
  ['ا', 'boy', 'انور', 'अनवर', 'Anwar', 'نورانی، زیادہ روشن اور چمکدار', 'नूरानी, अत्यंत प्रकाशमान और उज्ज्वल', 'Most radiant, luminous and bright'],
  ['ا', 'boy', 'اکرم', 'अकरम', 'Akram', 'نہایت کریم، عزت دار اور سخی', 'अत्यंत उदार, सम्मानित और दानी', 'Most generous, noble and honorable'],
  ['ا', 'girl', 'آمنہ', 'आमना', 'Amina', 'امن و امان والی (حضور ﷺ کی والدہ محترمہ)', 'शांति और सुरक्षा वाली (हुज़ूर ﷺ की वालिदा)', 'Peaceful and trustworthy; mother of Prophet Muhammad ﷺ'],
  ['ا', 'girl', 'آسیہ', 'आसिया', 'Asiya', 'دکھیوں کا سہارا، جنت کی عظیم خاتون', 'दुखियों का सहारा, जन्नत की महान महिला', 'One who comforts the weak; noble woman of Paradise'],
  ['ا', 'girl', 'آیہ', 'आया', 'Ayah', 'قرآن کی آیت، اللہ کی نشانی', 'क़ुरआन की आयत, अल्लाह की निशानी', 'Verse of the Quran; sign of Allah'],
  ['ا', 'girl', 'اقصیٰ', 'अक़्सा', 'Aqsa', 'بلند ترین، مسجدِ اقصیٰ کی نسبت سے بابرکت', 'सर्वोच्च, मस्जिद-ए-अक़्सा की निस्बत से पाक', 'Farthest, highest; blessed like Masjid al-Aqsa'],
  ['ا', 'girl', 'انعم', 'अनम', 'Anam', 'اللہ کا انعام و تحفہ', 'अल्लाह का इनाम और उपहार', 'Blessing and gift from Allah'],
  ['ا', 'girl', 'اریبا', 'अरीबा', 'Areeba', 'عقلمند، سمجھدار اور دانا', 'बुद्धिमान, समझदार और ज्ञानी', 'Wise, intelligent and insightful'],
  ['ا', 'girl', 'ارم', 'इरम', 'Iram', 'جنت کا خوبصورت باغ', 'जन्नत का सुंदर बाग़', 'Garden in Paradise'],
  ['ا', 'girl', 'انشراح', 'इंशिराह', 'Inshirah', 'دل کا سکون، خوشی اور کشادگی', 'दिल का सुकून, खुशी और शांति', 'Peace of heart, joy and relief'],
  ['ا', 'girl', 'ادیبہ', 'अदीबा', 'Adeeba', 'باادب، مہذب اور علمی ذوق رکھنے والی', 'सुशील, सभ्य और साहित्यिक रुचि वाली', 'Well-mannered, cultured and literary'],
  ['ا', 'girl', 'افرا', 'अफ़रा', 'Afra', 'سفید اور پاکیزہ، خوش رنگ زمین', 'उजली, पाकीज़ा और शुद्ध', 'Pure white, fair and radiant'],
  ['ا', 'girl', 'آرزو', 'आरज़ू', 'Aarzoo', 'نیک تمنا، امید اور خواہش', 'नेक तमन्ना, आशा और इच्छा', 'Pure wish, hope and aspiration'],
  ['ا', 'girl', 'آفرین', 'आफ़रीन', 'Aafreen', 'قابلِ تعریف، مبارک اور خوبصورت', 'प्रशंसनीय, मुबारक और सुंदर', 'Praiseworthy, blessed and admirable'],
  ['ا', 'girl', 'امیمہ', 'उमैमा', 'Umaima', 'ننھی ماں، پیاری اور شفیق (صحابیہ کا نام)', 'प्यारी और स्नेही (सहाबिया का नाम)', 'Little mother; affectionate companion name'],
  ['ا', 'girl', 'افشاں', 'अफ़्शां', 'Afshan', 'روشنی اور ستارے بکھیرنے والی', 'रोशनी और सितारे बिखेरने वाली', 'Scattering sparkle and light'],

  // ───────── ب (Bey) ─────────
  ['ب', 'boy', 'بلال', 'बिलाल', 'Bilal', 'تازگی، اسلام کے پہلے مؤذن حضرت بلالؓ', 'ताज़गी, इस्लाम के पहले मुअज़्ज़िन हज़रत बिलाल (रज़ि.)', 'Freshness; first Muezzin of Islam, Bilal (RA)'],
  ['ب', 'boy', 'برہان', 'बुरहान', 'Burhan', 'روشن دلیل، سچائی کی نشانی', 'स्पष्ट प्रमाण, सच्चाई की निशानी', 'Clear proof, evidence of truth'],
  ['ب', 'boy', 'بدر', 'बद्र', 'Badr', 'چودھویں کا پورا چاند', 'चौदहवीं का पूरा चाँद', 'Full moon; radiant'],
  ['ب', 'boy', 'باسط', 'बासित', 'Basit', 'کشادگی دینے والا، فراخ دل', 'विस्तार देने वाला, उदार हृदय', 'Expander, generous and kind-hearted'],
  ['ب', 'boy', 'باسل', 'बासिल', 'Basil', 'بہادر، دلیر اور نڈر', 'बहादुर, दिलेर और निडर', 'Brave, valiant and fearless'],
  ['ب', 'boy', 'بشار', 'बशार', 'Bashar', 'خوشخبری لانے والا', 'खुशखबरी लाने वाला', 'Bringer of glad tidings'],
  ['ب', 'boy', 'بشارت', 'बशारत', 'Basharat', 'خوشخبری، اچھا پیغام', 'शुभ समाचार, अच्छा पैग़ाम', 'Good news, glad tidings'],
  ['ب', 'girl', 'بتول', 'बतूल', 'Batool', 'پاکیزہ اور عبادت گزار (حضرت فاطمہؓ کا لقب)', 'पाकीज़ा और इबादत गुज़ार (हज़रत फ़ातिमा का लकब)', 'Pure and devoted worshipper; title of Sayyida Fatima (RA)'],
  ['ب', 'girl', 'بشریٰ', 'बुशरा', 'Bushra', 'خوشخبری، نیک فال', 'खुशखबरी, शुभ संकेत', 'Good news, glad tidings'],
  ['ب', 'girl', 'بسمہ', 'बिस्मा', 'Bisma', 'پیاری مسکراہٹ', 'प्यारी मुस्कान', 'Gentle smile'],
  ['ب', 'girl', 'بریرہ', 'बरीरा', 'Bareera', 'نیک، پرہیزگار اور وفا شعار (صحابیہ)', 'नेक, परहेज़गार और वफ़ादार (सहाबिया)', 'Pious, faithful and charitable companion'],
  ['ب', 'girl', 'بلقیس', 'बिल्क़ीस', 'Bilqis', 'عقلمند اور باوقار ملکہ', 'बुद्धिमान और सम्मानित रानी', 'Wise and dignified queen'],
  ['ب', 'girl', 'بینش', 'बीनिश', 'Beenish', 'بصیرت، ذہانت اور سوجھ بوجھ', 'दूरदर्शिता, बुद्धिमत्ता और समझ', 'Insight, cleverness and clarity'],
  ['ب', 'girl', 'بہار', 'बहार', 'Bahar', 'موسمِ گل، تازگی اور رونق', 'वसंत ऋतु, ताज़गी और रौनक', 'Springtime, blossom and freshness'],

  // ───────── پ (Pey) ─────────
  ['پ', 'boy', 'پرویز', 'परवेज़', 'Parvez', 'کامیاب، خوش نصیب اور باوقار', 'सफल, सौभाग्यशाली और सम्मानित', 'Fortunate, victorious and dignified'],
  ['پ', 'boy', 'پیام', 'पयाम', 'Payam', 'خیر کا پیغام، خوشخبری', 'भलाई का संदेश, शुभ पैग़ाम', 'Message of goodness'],
  ['پ', 'boy', 'پارس', 'पारस', 'Paras', 'پاکیزہ، قیمتی اور پاکباز', 'पवित्र, अनमोल और नेक', 'Pure, pious and precious'],
  ['پ', 'boy', 'پیمان', 'पैमान', 'Paiman', 'عہد، وعدے کا پکا', 'वादे का पक्का, निष्ठावान', 'Promise, steadfast commitment'],
  ['پ', 'girl', 'پاکیزہ', 'पाकीज़ा', 'Pakeeza', 'پاک صاف، نیک سیرت اور مقدس', 'पवित्र, शुद्ध और नेक चरित्र वाली', 'Pure, virtuous and chaste'],
  ['پ', 'girl', 'پروین', 'परवीन', 'Parveen', 'ستاروں کا جھرمٹ (ثریا)', 'तारों का समूह (सुरैया)', 'Cluster of stars (Pleiades)'],
  ['پ', 'girl', 'پریشے', 'परीशे', 'Pareeshey', 'خوبصورت، پری جیسا حسین چہرہ', 'खूबसूरत, परी जैसा सुंदर चेहरा', 'Angelic, graceful and radiant face'],
  ['پ', 'girl', 'پلوَشہ', 'पलवशा', 'Palwasha', 'چاند کی کرن، چاندنی', 'चाँद की किरण, चाँदनी', 'Beam of moonlight'],
  ['پ', 'girl', 'پرنیا', 'परनिया', 'Parniya', 'نفیس، نرم دل اور قیمتی', 'नाज़ुक, कोमल हृदय और अनमोल', 'Delicate, fine silk and gentle'],

  // ───────── ت (Tey) ─────────
  ['ت', 'boy', 'توفیق', 'तौफ़ीक़', 'Taufiq', 'اللہ کی طرف سے نیکی کی ہمت و کامیابی', 'अल्लाह की ओर से नेकी की शक्ति व सफलता', 'Divine guidance, success and prosperity'],
  ['ت', 'boy', 'تنویر', 'तनवीर', 'Tanveer', 'روشنی، نور اور تابندگی', 'रोशनी, नूर और चमक', 'Illumination, radiance and light'],
  ['ت', 'boy', 'تیمور', 'तैमूर', 'Taimur', 'مضبوط، بہادر اور باہمت', 'मज़बूत, बहादुर और साहसी', 'Strong as iron, courageous'],
  ['ت', 'boy', 'تحسین', 'तहसीन', 'Tehseen', 'تعریف، خوبصورتی اور اچھائی', 'प्रशंसा, सुंदरता और अच्छाई', 'Praise, beauty and adornment'],
  ['ت', 'boy', 'توصیف', 'तौसीफ़', 'Tauseef', 'خوبی بیان کرنا، قابلِ تعریف', 'गुणगान, प्रशंसनीय', 'Praise and commendation'],
  ['ت', 'boy', 'تقی', 'तक़ी', 'Taqi', 'پرہیزگار، اللہ سے ڈرنے والا', 'परहेज़गार, अल्लाह से डरने वाला', 'God-fearing, pious and righteous'],
  ['ت', 'boy', 'تابش', 'ताबिश', 'Tabish', 'چمک، روشنی اور تابانی', 'चमक, प्रकाश और तेज', 'Brilliance, radiance and warmth'],
  ['ت', 'girl', 'تحریم', 'तहरीम', 'Tehreem', 'عزت، احترام اور پاکیزگی', 'इज़्ज़त, सम्मान और पवित्रता', 'Respect, honor and sanctity'],
  ['ت', 'girl', 'تسنیم', 'तस्नीम', 'Tasneem', 'جنت کا ایک پاکیزہ چشمہ', 'जन्नत का एक पवित्र झरना', 'A heavenly fountain in Paradise'],
  ['ت', 'girl', 'تبسم', 'तबस्सुम', 'Tabassum', 'مسکراہٹ، خوش مزاجی', 'मुस्कान, खुशमिज़ाजी', 'Warm smile and cheerfulness'],
  ['ت', 'girl', 'تنزیلہ', 'तंज़ीला', 'Tanzila', 'اتاری گئی نعمت، مہمان نوازی', 'उतारी गई नेमत, मेहमाननवाज़ी', 'Revelation, blessing and hospitality'],
  ['ت', 'girl', 'تہمینہ', 'तहमीना', 'Tehmina', 'عقلمند، باوقار اور مضبوط کردار', 'बुद्धिमान, सम्मानित और दृढ़ चरित्र', 'Wise, dignified and strong'],
  ['ت', 'girl', 'تقدیس', 'तक़दीस', 'Taqdees', 'پاکیزگی، تقدس اور عظمت', 'पवित्रता, शुद्धता और महिमा', 'Purity, sanctity and holiness'],
  ['ت', 'girl', 'تمنا', 'तमन्ना', 'Tamanna', 'نیک خواہش، دل کی آرزو', 'नेक इच्छा, दिल की आरज़ू', 'Pure desire and hope'],

  // ───────── ث (Sey) ─────────
  ['ث', 'boy', 'ثاقب', 'साक़िब', 'Saqib', 'چمکتا ہوا ستارہ، تیز فہم', 'चमकता हुआ तारा, तेज़ बुद्धि वाला', 'Shining bright star; sharp-minded'],
  ['ث', 'boy', 'ثقلین', 'सक़लैन', 'Saqlain', 'دونوں جہان، عظیم اور وزنی', 'दोनों जहान, महान और प्रतिष्ठित', 'Two weighty blessings; noble'],
  ['ث', 'boy', 'ثوبان', 'सौबान', 'Sauban', 'نیکی کی طرف لوٹنے والا (مشہور صحابی)', 'नेकी की ओर लौटने वाला (सहाबी)', 'One who returns to Allah; companion name'],
  ['ث', 'boy', 'ثناء اللہ', 'सनाउल्लाह', 'Sanaullah', 'اللہ کی حمد و ثنا کرنے والا', 'अल्लाह की प्रशंसा करने वाला', 'Praiser of Allah'],
  ['ث', 'boy', 'ثابت', 'साबित', 'Sabit', 'مضبوط، ثابت قدم اور پختہ', 'मज़बूत, दृढ़ और अटल', 'Steadfast, firm and unwavering'],
  ['ث', 'girl', 'ثناء', 'सना', 'Sana', 'تعریف، بلندی اور روشنی', 'प्रशंसा, ऊँचाई और चमक', 'Praise, brilliance and elegance'],
  ['ث', 'girl', 'ثمرین', 'समरीन', 'Samreen', 'پھلدار، کامیاب اور فائدہ مند', 'फलदार, सफल और लाभदायक', 'Fruitful, rewarding and graceful'],
  ['ث', 'girl', 'ثریا', 'सुरैया', 'Suraiya', 'آسمان کے روشن ستاروں کا جھرمٹ', 'आसमान के चमकते तारों का समूह', 'Bright constellation of stars'],
  ['ث', 'girl', 'ثمینہ', 'समीना', 'Samina', 'قیمتی، بیش بہا اور عزت دار', 'क़ीमती, अनमोल और सम्मानित', 'Precious, valuable and treasured'],
  ['ث', 'girl', 'ثانیہ', 'सानिया', 'Sania', 'بلند مرتبہ، روشن اور چمکدار', 'ऊँचे दर्जे वाली, उज्ज्वल और चमकदार', 'Radiant, elevated and brilliant'],
  ['ث', 'girl', 'ثوبیہ', 'सोबिया', 'Sobia', 'نیک اور پاکیزہ، انعام یافتہ', 'नेक और पाकीज़ा, पुरस्कृत', 'Good, rewarded and virtuous'],

  // ───────── ج (Jeem) ─────────
  ['ج', 'boy', 'جعفر', 'जाफ़र', 'Jafar', 'چھوٹی نہر، جاری چشمہ (حضرت جعفر طیارؓ)', 'बहता झरना, छोटी नहर (हज़रत जाफ़र तय्यार)', 'Flowing stream; noble companion Jafar (RA)'],
  ['ج', 'boy', 'جنید', 'जुनैद', 'Junaid', 'ننھا مجاہد، بہادر (حضرت جنید بغدادی رح.)', 'बहादुर सिपाही (हज़रत जुनैद बग़दादी रह.)', 'Young warrior; famed scholar Junaid Baghdadi'],
  ['ج', 'boy', 'جمیل', 'जमील', 'Jameel', 'خوبصورت، حسین اور خوش اخلاق', 'खूबसूरत, सुंदर और अच्छे चरित्र वाला', 'Handsome, graceful and good-natured'],
  ['ج', 'boy', 'جواد', 'जव्वाद', 'Jawad', 'نہایت سخی، فیاض اور فراخ دل', 'अत्यंत उदार, दानी और दयालु', 'Generous, open-handed and noble'],
  ['ج', 'boy', 'جلال', 'जलाल', 'Jalal', 'عظمت، شان اور دبدبہ', 'महानता, शान और गौरव', 'Majesty, grandeur and greatness'],
  ['ج', 'boy', 'جابر', 'जाबिर', 'Jabir', 'دکھیوں کا غم بانٹنے والا (مشہور صحابی)', 'दुखियों का सहारा (प्रसिद्ध सहाबी)', 'Comforter, consoler; companion Jabir (RA)'],
  ['ج', 'boy', 'جاوید', 'जावेद', 'Javed', 'ہمیشہ رہنے والا، پائیدار', 'सदा रहने वाला, अमर', 'Eternal, enduring and timeless'],
  ['ج', 'girl', 'جویریہ', 'जुवैरिया', 'Juwairiya', 'خوشیاں بانٹنے والی (ام المؤمنین کا نام)', 'खुशियाँ बाँटने वाली (उम्मुल मोमिनीन)', 'Bringer of joy; Mother of the Believers (RA)'],
  ['ج', 'girl', 'جنت', 'जन्नत', 'Jannat', 'بہشت، سدا بہار باغ', 'स्वर्ग, सदाबहार बाग़', 'Paradise, heavenly garden'],
  ['ج', 'girl', 'جمیلہ', 'जमीला', 'Jamila', 'خوبصورت، حسین اور خوش سیرت', 'सुंदर, हसीन और नेक स्वभाव वाली', 'Beautiful, graceful and radiant'],
  ['ج', 'girl', 'جمانہ', 'जुमाना', 'Jumana', 'چاندی کا قیمتی موتی', 'चाँदी का क़ीमती मोती', 'Silver pearl'],
  ['ج', 'girl', 'جزیلہ', 'जज़ीला', 'Jazeela', 'ذہین، فصیح اور باوقار', 'बुद्धिमान, स्पष्टवादी और सम्मानित', 'Eloquent, wise and dignified'],
  ['ج', 'girl', 'جبین', 'जबीन', 'Jabeen', 'روشن پیشانی، خوش نصیب', 'उज्ज्वल माथा, सौभाग्यशाली', 'Radiant forehead; blessed'],

  // ───────── چ (Chey) ─────────
  ['چ', 'boy', 'چراغ', 'चिराग़', 'Chiragh', 'روشن دیا، راہ دکھانے والا نور', 'रोशन दीया, राह दिखाने वाला प्रकाश', 'Guiding lamp, source of light'],
  ['چ', 'boy', 'چاند', 'चाँद', 'Chand', 'چمکتا ہوا چاند، روشن چہرہ', 'चमकता हुआ चाँद, उज्ज्वल चेहरा', 'Moon, radiant and serene'],
  ['چ', 'boy', 'چمن', 'चमन', 'Chaman', 'خوشبو دار باغ، ہریالی', 'खुशबूदार बाग़, हरियाली', 'Blooming garden'],
  ['چ', 'girl', 'چاندنی', 'चाँदनी', 'Chandni', 'چاند کی ٹھنڈی اور پاکیزہ روشنی', 'चाँद की शीतल और उजली रोशनी', 'Moonlight, calm radiance'],
  ['چ', 'girl', 'چمن آرا', 'चमन आरा', 'Chaman Ara', 'باغ کو سجانے والی، خوش نما', 'बाग़ की शोभा बढ़ाने वाली', 'Adornment of the garden'],
  ['چ', 'girl', 'چشمہ', 'चश्मा', 'Chashma', 'پانی کا صاف اور میٹھا چشمہ', 'पानी का साफ़ और मीठा झरना', 'Pure spring of water'],

  // ───────── ح (Badi Hey) ─────────
  ['ح', 'boy', 'حسن', 'हसन', 'Hasan', 'حسین، نیک اور خوبصورت (نواسۂ رسول ﷺ)', 'सुंदर, नेक और श्रेष्ठ (नवासा-ए-रसूल ﷺ)', 'Handsome, virtuous; grandson of Prophet ﷺ'],
  ['ح', 'boy', 'حسین', 'हुसैन', 'Hussain', 'بہت حسین اور نیک سیرت (نواسۂ رسول ﷺ)', 'अत्यंत सुंदर और नेक (नवासा-ए-रसूल ﷺ)', 'Good, handsome and noble; grandson of Prophet ﷺ'],
  ['ح', 'boy', 'حمزہ', 'हमज़ा', 'Hamza', 'شیر، بہادر (حضرت حمزہ سید الشہداءؓ)', 'शेर, बहादुर (हज़रत हमज़ा रज़ि.)', 'Lion, steadfast; uncle of Prophet ﷺ'],
  ['ح', 'boy', 'حذیفہ', 'हुज़ैफ़ा', 'Huzaifa', 'ذہین اور دانا (حضور ﷺ کے رازدار صحابی)', 'बुद्धिमान व समझदार (प्रसिद्ध सहाबी)', 'Wise and perceptive; companion Huzaifa (RA)'],
  ['ح', 'boy', 'حارث', 'हारिस', 'Haris', 'محافظ، نگہبان اور محنتی', 'रक्षक, पहरेदार और परिश्रमी', 'Guardian, protector and diligent'],
  ['ح', 'boy', 'حیدر', 'हैदर', 'Haider', 'شیر، بے مثال بہادر (حضرت علیؓ کا لقب)', 'शेर, अद्वितीय बहादुर (हज़रत अली का लकब)', 'Lion, courageous; title of Sayyiduna Ali (RA)'],
  ['ح', 'boy', 'حبیب', 'हबीब', 'Habib', 'پیارا، محبوب اور دوست', 'प्यारा, प्रिय और मित्र', 'Beloved, dear friend'],
  ['ح', 'boy', 'حامد', 'हामिद', 'Hamid', 'اللہ کی تعریف کرنے والا', 'अल्लाह की प्रशंसा करने वाला', 'Praiser of Allah'],
  ['ح', 'boy', 'حسان', 'हस्सान', 'Hassaan', 'انتہائی خوبصورت اور نیک (شاعرِ رسول ﷺ)', 'अत्यंत सुंदर और नेक (शायर-ए-रसूल ﷺ)', 'Very handsome; poet companion of Prophet ﷺ'],
  ['ح', 'boy', 'حنیف', 'हनीफ़', 'Hanif', 'سیدھے راستے پر چلنے والا، سچا موحد', 'सच्चे मार्ग पर चलने वाला, निष्ठावान', 'True believer, upright'],
  ['ح', 'boy', 'حفیظ', 'हफ़ीज़', 'Hafeez', 'حفاظت کرنے والا، نگہبان', 'रक्षा करने वाला, संरक्षक', 'Protector and guardian'],
  ['ح', 'girl', 'حفصہ', 'हफ़्सा', 'Hafsa', 'شیرنی، باوقار (ام المؤمنین حضرت حفصہؓ)', 'शेरनी, सम्मानित (उम्मुल मोमिनीन)', 'Young lioness; Mother of the Believers (RA)'],
  ['ح', 'girl', 'حلیمہ', 'हलीमा', 'Halima', 'بردبار، نرم دل اور شفیق (رضاعی والدہ رسول ﷺ)', 'धैर्यवान, कोमल और स्नेही', 'Gentle, patient and kind-hearted'],
  ['ح', 'girl', 'حبیبہ', 'हबीबा', 'Habiba', 'محبوبہ، بہت پیاری اور عزیز', 'प्रिय, बहुत प्यारी और स्नेही', 'Beloved, dear and cherished'],
  ['ح', 'girl', 'حیا', 'हया', 'Haya', 'شرم و حیا، پاکیزگی اور وقار', 'शर्म व हया, पवित्रता और शालीनता', 'Modesty, grace and purity'],
  ['ح', 'girl', 'حور', 'हूर', 'Hoor', 'جنت کی حسین اور پاکیزہ پری', 'जन्नत की सुंदर और पवित्र हूर', 'Radiant maiden of Paradise'],
  ['ح', 'girl', 'حوریہ', 'हूरिया', 'Hooriya', 'جنت کی حور جیسی خوبصورت', 'जन्नत की हूर जैसी सुंदर', 'Heavenly, graceful beauty'],
  ['ح', 'girl', 'حمیرا', 'हुमैरा', 'Humaira', 'سرخ و سفید حسینہ (حضرت عائشہؓ کا پیارا لقب)', 'गुलाबी रंगत वाली सुंदर (हज़रत आइशा का लकब)', 'Rosy-cheeked; affectionate title of Aisha (RA)'],
  ['ح', 'girl', 'حریم', 'हरीम', 'Hareem', 'مقدس، محترم اور پاکیزہ جگہ', 'पवित्र, सम्मानित और सुरक्षित स्थान', 'Sacred, respected and pure'],
  ['ح', 'girl', 'حنا', 'हिना', 'Hina', 'مہندی، خوشبو اور خوبصورتی', 'मेहंदी, खुशबू और सुंदरता', 'Henna, fragrance and elegance'],
  ['ح', 'girl', 'حجاب', 'हिजाब', 'Hijab', 'پردہ، عزت و حفاظت کی چادر', 'पर्दा, सम्मान और सुरक्षा', 'Modest covering, dignity and protection'],

  // ───────── خ (Khey) ─────────
  ['خ', 'boy', 'خالد', 'ख़ालिद', 'Khalid', 'ہمیشہ رہنے والا (سیف اللہ حضرت خالد بن ولیدؓ)', 'सदा रहने वाला (हज़रत ख़ालिद बिन वलीद)', 'Eternal; legendary companion Khalid ibn Walid (RA)'],
  ['خ', 'boy', 'خلیل', 'ख़लील', 'Khalil', 'سچا اور قریبی دوست', 'सच्चा और घनिष्ठ मित्र', 'Close, sincere friend'],
  ['خ', 'boy', 'خبیب', 'ख़ुबैब', 'Khubaib', 'تیز چلنے والا، ثابت قدم صحابی', 'दृढ़ निश्चयी और साहसी सहाबी', 'Steadfast; noble companion Khubaib (RA)'],
  ['خ', 'boy', 'خضر', 'ख़िज़्र', 'Khizr', 'سرسبز، علمِ لدنی اور رہنمائی کی علامت', 'हरा-भरा, ज्ञान और मार्गदर्शन का प्रतीक', 'Green, guided and wise'],
  ['خ', 'boy', 'خرم', 'ख़ुर्रम', 'Khurram', 'خوش حال، ہنس مکھ اور تازہ دم', 'खुशहाल, हँसमुख और प्रसन्न', 'Cheerful, happy and prosperous'],
  ['خ', 'boy', 'خورشید', 'ख़ुर्शीद', 'Khursheed', 'چمکتا ہوا سورج، روشن', 'चमकता हुआ सूरज, उज्ज्वल', 'Radiant sun'],
  ['خ', 'girl', 'خدیجہ', 'ख़दीजा', 'Khadija', 'پہلی ایمان لانے والی (ام المؤمنین حضرت خدیجۃ الکبریٰؓ)', 'प्रथम ईमान लाने वाली (उम्मुल मोमिनीन)', 'First believer; beloved wife of Prophet ﷺ'],
  ['خ', 'girl', 'خولہ', 'ख़ौला', 'Khawla', 'ہرنی، بہادر اور دانا صحابیہ', 'हिरनी, बहादुर और बुद्धिमान सहाबिया', 'Gazelle; brave companion Khawla (RA)'],
  ['خ', 'girl', 'خنساء', 'ख़ंसा', 'Khansa', 'خوبصورت اور فصیح شاعرہ صحابیہ', 'सुंदर और प्रख्यात सहाबिया', 'Graceful; renowned companion poetess'],
  ['خ', 'girl', 'خوش بخت', 'ख़ुशबख़्त', 'Khushbakht', 'خوش نصیب، بابرکت اور نیک بخت', 'सौभाग्यशाली और बरकत वाली', 'Fortunate and blessed'],
  ['خ', 'girl', 'خوشبو', 'ख़ुशबू', 'Khushboo', 'معطر مہک، پاکیزہ خوشبو', 'सुगंध, पाकीज़ा महक', 'Pleasant fragrance'],
  ['خ', 'girl', 'خالصہ', 'ख़ालिसा', 'Khalisa', 'خالص، بے عیب اور پاکیزہ', 'शुद्ध, निश्छल और पवित्र', 'Pure, genuine and spotless'],

  // ───────── د (Daal) ─────────
  ['د', 'boy', 'داؤد', 'दाऊद', 'Dawood', 'محبوب، اللہ کے جلیل القدر پیغمبر', 'प्रिय, अल्लाह के महान पैग़ंबर', 'Beloved; Prophet Dawood (AS)'],
  ['د', 'boy', 'دانیال', 'दानियाल', 'Daniyal', 'عقل مند، ذہین اور انصاف پسند', 'बुद्धिमान, समझदार और न्यायप्रिय', 'Intelligent, wise and just'],
  ['د', 'boy', 'دانش', 'दानिश', 'Danish', 'علم، عقل اور دانائی', 'ज्ञान, बुद्धि और समझदारी', 'Wisdom, knowledge and intellect'],
  ['د', 'boy', 'دلشاد', 'दिलशाद', 'Dilshad', 'خوش دل، مسرور اور مطمئن', 'खुशदिल, प्रसन्न और संतुष्ट', 'Happy-hearted and joyful'],
  ['د', 'boy', 'دلاور', 'दिलावर', 'Dilawar', 'بہادر، جرات مند اور دلیر', 'बहादुर, साहसी और निडर', 'Brave, bold and stout-hearted'],
  ['د', 'boy', 'دبیر', 'दबीर', 'Dabeer', 'لکھنے والا، عالم اور مدبر', 'लेखक, विद्वान और समझदार', 'Scribe, scholar and wise mentor'],
  ['د', 'girl', 'دعا', 'दुआ', 'Dua', 'اللہ سے التجا، مناجات اور برکت', 'अल्लाह से प्रार्थना और बरकत', 'Supplication, prayer and blessing'],
  ['د', 'girl', 'دانیہ', 'दानिया', 'Dania', 'قریب، نرم دل اور پیاری', 'क़रीब, कोमल हृदय और प्यारी', 'Close, gentle and endearing'],
  ['د', 'girl', 'درِشہوار', 'दुर्र-ए-शहवार', 'Durr-e-Shahwar', 'شاہی اور نایاب موتی', 'शाही और अनमोल मोती', 'Royal, priceless pearl'],
  ['د', 'girl', 'درِفشاں', 'दुर्र-ए-फ़िशां', 'Dur-e-Fishan', 'موتی بکھیرنے والی، خوش گفتار', 'मोती बिखेरने वाली, मधुर भाषी', 'Scattering pearls; eloquent'],
  ['د', 'girl', 'دل آرا', 'दिल आरा', 'Dilara', 'دل کو سکون اور خوشی دینے والی', 'दिल को सुकून और खुशी देने वाली', 'Delight of the heart'],
  ['د', 'girl', 'دردانہ', 'दुरदाना', 'Durdana', 'یکتا اور قیمتی موتی', 'एकमात्र अनमोल मोती', 'Single precious pearl'],

  // ───────── ذ (Zaal) ─────────
  ['ذ', 'boy', 'ذیشان', 'ज़ीशान', 'Zeeshan', 'بلند شان والا، عظیم المرتبت', 'ऊँची शान वाला, अत्यंत सम्मानित', 'Dignified, high-status and noble'],
  ['ذ', 'boy', 'ذاکر', 'ज़ाकिर', 'Zakir', 'اللہ کا ذکر کرنے والا، شکر گزار', 'अल्लाह का ज़िक्र करने वाला', 'One who remembers Allah'],
  ['ذ', 'boy', 'ذکی', 'ज़की', 'Zaki', 'ذہین، پاکباز اور تیز فہم', 'बुद्धिमान, पवित्र और तेज़ समझ वाला', 'Intelligent, pure and sharp-witted'],
  ['ذ', 'boy', 'ذوالقرنین', 'ज़ुलक़रनैन', 'Zulqarnain', 'عادل و عظیم بادشاہ (قرآن میں مذکور)', 'न्यायी और महान शासक (क़ुरआन में वर्णित)', 'Righteous ruler mentioned in the Quran'],
  ['ذ', 'boy', 'ذوالفقار', 'ज़ुलफ़िक़ार', 'Zulfiqar', 'حضرت علیؓ کی مشہور تلوار، حق کی علامت', 'हज़रत अली की प्रसिद्ध तलवार, सत्य का प्रतीक', 'Legendary sword of Sayyiduna Ali (RA)'],
  ['ذ', 'boy', 'ذکوان', 'ज़कवान', 'Zakwan', 'نہایت ذہین اور عقلمند', 'अत्यंत बुद्धिमान और समझदार', 'Highly intelligent and perceptive'],
  ['ذ', 'girl', 'ذکیہ', 'ज़किया', 'Zakiya', 'ذہین، پاکیزہ اور سمجھدار', 'बुद्धिमान, पवित्र और समझदार', 'Intelligent, pure and virtuous'],
  ['ذ', 'girl', 'ذکریٰ', 'ज़िक्रा', 'Zikra', 'اللہ کی یاد، نصیحت (قرآنی لفظ)', 'अल्लाह की याद, नसीहत (क़ुरआनी शब्द)', 'Remembrance of Allah; reminder'],
  ['ذ', 'girl', 'ذاکرہ', 'ज़ाकिरा', 'Zakira', 'اللہ کا ذکر کرنے والی عبادت گزار', 'अल्लाह का ज़िक्र करने वाली', 'Devout woman who remembers Allah'],
  ['ذ', 'girl', 'ذہین', 'ज़हीन', 'Zaheen', 'عقل مند، فہیم اور ذی شعور', 'बुद्धिमान, तेज़ और समझदार', 'Clever, sharp and insightful'],

  // ───────── ر (Rey) ─────────
  ['ر', 'boy', 'ریان', 'रयान', 'Rayan', 'جنت کا خاص دروازہ (روزہ داروں کے لیے)', 'जन्नत का ख़ास दरवाज़ा (रोज़ेदारों के लिए)', 'Gate of Paradise reserved for those who fast'],
  ['ر', 'boy', 'ریحان', 'रेहान', 'Rehan', 'جنت کا خوشبودار پھول، اللہ کا رزق', 'जन्नत का खुशबूदार फूल, अल्लाह का रिज़्क़', 'Sweet basil of Paradise; sustenance'],
  ['ر', 'boy', 'راشد', 'राशिद', 'Rashid', 'ہدایت یافتہ، سیدھے راستے پر چلنے والا', 'सही राह पर चलने वाला, समझदार', 'Rightly guided, wise and mature'],
  ['ر', 'boy', 'رضوان', 'रिज़वान', 'Rizwan', 'اللہ کی خوشنودی، جنت کے دربان فرشتے کا نام', 'अल्लाह की रज़ा, जन्नत के फ़रिश्ते का नाम', 'Goodwill of Allah; keeper of Paradise'],
  ['ر', 'boy', 'رافع', 'राफ़े', 'Rafay', 'بلند مرتبہ کرنے والا، عزت دار', 'ऊँचा दर्जा देने वाला, सम्मानित', 'Exalted, elevating and noble'],
  ['ر', 'boy', 'رفیق', 'रफ़ीक़', 'Rafiq', 'سچا ساتھی، مہربان اور شفیق', 'सच्चा साथी, दयालु और स्नेही', 'Kind companion, gentle friend'],
  ['ر', 'boy', 'رحیم', 'रहीम', 'Raheem', 'رحم کرنے والا، مہربان دل', 'दया करने वाला, करुणामय', 'Merciful and compassionate'],
  ['ر', 'boy', 'رمیز', 'रमीज़', 'Rameez', 'عقل مند، باوقار اور معزز', 'बुद्धिमान, सम्मानित और शालीन', 'Wise, dignified and honorable'],
  ['ر', 'girl', 'رقیہ', 'रुक़ैया', 'Ruqayya', 'بلند مرتبہ، پیاری (نبی ﷺ کی صاحبزادی)', 'ऊँचे दर्जे वाली (नबी ﷺ की बेटी)', 'Elevated, gentle; daughter of Prophet ﷺ'],
  ['ر', 'girl', 'رابعہ', 'राबिया', 'Rabia', 'بہار، نیک اور عبادت گزار (حضرت رابعہ بصری)', 'वसंत, नेक और इबादत गुज़ार', 'Springtime; renowned pious woman Rabia Basri'],
  ['ر', 'girl', 'رمشاء', 'रमशा', 'Ramsha', 'پھولوں کا گلدستہ، چاند جیسا چہرہ', 'फूलों का गुलदस्ता, चाँद सा चेहरा', 'Bouquet of flowers; moon-faced'],
  ['ر', 'girl', 'ردا', 'रिदा', 'Rida', 'اللہ کی رضا، باحیا چادر', 'अल्लाह की रज़ा, शालीनता की चादर', 'Contentment, pious modesty'],
  ['ر', 'girl', 'رومیصہ', 'रुमैसा', 'Rumaisa', 'پھولوں کا گلدستہ، پاکیزہ (جلیل القدر صحابیہ)', 'फूलों का गुलदस्ता, पाकीज़ा सहाबिया', 'Bouquet of flowers; noble companion'],
  ['ر', 'girl', 'ریحانہ', 'रेहाना', 'Rehana', 'خوشبودار پھول، جنت کی مہک', 'खुशबूदार फूल, जन्नत की महक', 'Fragrant sweet basil flower'],
  ['ر', 'girl', 'رباب', 'रबाब', 'Rubab', 'سفید بادل، پاکیزہ اور دلکش', 'सफ़ेद बादल, निर्मल और मनमोहक', 'Pure white cloud'],
  ['ر', 'girl', 'رخسار', 'रुख़सार', 'Rukhsar', 'روشن چہرہ، خوبصورت رخ', 'चमकता चेहरा, सुंदर रूप', 'Radiant cheek, graceful countenance'],

  // ───────── ز (Zey) ─────────
  ['ز', 'boy', 'زید', 'ज़ैद', 'Zaid', 'اضافہ، برکت اور ترقی (قرآن میں مذکور صحابی)', 'वृद्धि, बरकत और उन्नति (प्रसिद्ध सहाबी)', 'Growth, abundance; companion Zaid (RA)'],
  ['ز', 'boy', 'زبیر', 'ज़ुबैर', 'Zubair', 'طاقتور، عقلمند اور بہادر (عشرہ مبشرہ صحابی)', 'शक्तिशाली, बुद्धिमान और बहादुर सहाबी', 'Strong, wise and brave; companion Zubair (RA)'],
  ['ز', 'boy', 'زین', 'ज़ैन', 'Zain', 'خوبصورتی، زینت اور شائستگی', 'सुंदरता, शोभा और शालीनता', 'Beauty, grace and adornment'],
  ['ز', 'boy', 'زین العابدین', 'ज़ैनुल आबिदीन', 'Zain-ul-Abideen', 'عبادت گزاروں کی زینت', 'इबादत गुज़ारों की शोभा', 'Adornment of the worshippers'],
  ['ز', 'boy', 'زاہد', 'ज़ाहिद', 'Zahid', 'پرہیزگار، عبادت گزار اور قناعت پسند', 'परहेज़गार, संयमी और इबादत गुज़ार', 'Devout, pious and self-restrained'],
  ['ز', 'boy', 'زکریا', 'ज़करिया', 'Zakariya', 'اللہ کو یاد کرنے والا، اللہ کے جلیل القدر نبی', 'अल्लाह को याद करने वाला, अल्लाह के नबी', 'Remembered by Allah; Prophet Zakariya (AS)'],
  ['ز', 'boy', 'زہیر', 'ज़ुहैर', 'Zuhair', 'چمکدار، روشن اور کھلتا ہوا پھول', 'चमकदार, उज्ज्वल और खिलता फूल', 'Bright, radiant and blossoming'],
  ['ز', 'boy', 'زوہیب', 'ज़ोहेब', 'Zohaib', 'رہنما، بادشاہ اور روشن', 'नेता, प्रमुख और उज्ज्वल', 'Leader, luminous and noble'],
  ['ز', 'girl', 'زینب', 'ज़ैनब', 'Zainab', 'خوشبودار پھول (نبی ﷺ کی صاحبزادی و نواسہ)', 'खुशबूदार फूल (नबी ﷺ की बेटी व नवासी)', 'Fragrant flowering tree; daughter of Prophet ﷺ'],
  ['ز', 'girl', 'زہرہ', 'ज़हरा', 'Zahra', 'چمکدار، روشن اور پھول (حضرت فاطمۃ الزہراءؓ)', 'चमकदार, उज्ज्वल (हज़रत फ़ातिमा ज़हरा)', 'Radiant, shining flower; title of Fatima (RA)'],
  ['ز', 'girl', 'زویا', 'ज़ोया', 'Zoya', 'محبت کرنے والی، زندہ دل اور خوش مزاج', 'प्रेममयी, ज़िंदादिल और खुशमिज़ाज', 'Loving, affectionate and full of life'],
  ['ز', 'girl', 'زارا', 'ज़ारा', 'Zara', 'کھلتا ہوا پھول، شہزادی اور روشنی', 'खिलता हुआ फूल, शहज़ादी और चमक', 'Blooming flower, radiance and grace'],
  ['ز', 'girl', 'زبیدہ', 'ज़ुबैदा', 'Zubaida', 'اعلیٰ، منتخب اور بہترین خاتون', 'उत्कृष्ट, श्रेष्ठ और सम्मानित महिला', 'Elite, finest and noble'],
  ['ز', 'girl', 'زرمینہ', 'ज़रमीना', 'Zarmina', 'سونے جیسی قیمتی اور پیاری', 'सोने जैसी क़ीमती और प्यारी', 'Golden, precious and lovely'],
  ['ز', 'girl', 'زاہدہ', 'ज़ाहिदा', 'Zahida', 'عبادت گزار، متقی اور پرہیزگار', 'इबादत गुज़ार और परहेज़गार', 'Pious, devout and ascetic'],
  ['ز', 'girl', 'زرنش', 'ज़रनिश', 'Zarnish', 'سونے کے نقش و نگار، خوبصورت', 'सोने की नक़्क़ाशी, सुंदर', 'Golden ornament, graceful'],

  // ───────── ژ (Zhey) ─────────
  ['ژ', 'boy', 'ژرف', 'झर्फ़', 'Zharf', 'گہری سمجھ بوجھ رکھنے والا، دانا', 'गहरी समझ रखने वाला, बुद्धिमान', 'Deep-thinking, wise and profound'],
  ['ژ', 'girl', 'ژالہ', 'झाला', 'Zhala', 'صبح کی شبنم، تازگی اور پاکیزگی', 'सुबह की ओस, ताज़गी और निर्मलता', 'Morning dew; fresh and pure'],
  ['ژ', 'girl', 'ژمینہ', 'झमीना', 'Zhamina', 'پاکیزہ، قیمتی اور دلکش', 'पवित्र, अनमोल और सुंदर', 'Precious, graceful and serene'],

  // ───────── س (Seen) ─────────
  ['س', 'boy', 'سعد', 'सअद', 'Saad', 'خوش بختی، کامیابی (حضرت سعد بن ابی وقاصؓ)', 'सौभाग्य, सफलता (प्रसिद्ध सहाबी)', 'Good fortune, prosperity; companion Saad (RA)'],
  ['س', 'boy', 'سلمان', 'सलमान', 'Salman', 'سلامتی والا، مخلص (حضرت سلمان فارسیؓ)', 'सलामती वाला, निष्ठावान (हज़रत सलमान फ़ारसी)', 'Safe, peaceful and sincere; companion Salman (RA)'],
  ['س', 'boy', 'سفیان', 'सुफ़ियान', 'Sufyan', 'تیز چلنے والا، ذہین اور باہمت', 'तेज़, बुद्धिमान और साहसी', 'Swift, dedicated and noble'],
  ['س', 'boy', 'سلیمان', 'सुलेमान', 'Sulaiman', 'امن و سلامتی والا، حکمت والے عظیم نبی', 'शांति और हिकमत वाले महान नबी', 'Man of peace and wisdom; Prophet Sulaiman (AS)'],
  ['س', 'boy', 'سعید', 'सईद', 'Saeed', 'خوش نصیب، مبارک اور مسرور', 'सौभाग्यशाली, मुबारक और प्रसन्न', 'Blessed, happy and fortunate'],
  ['س', 'boy', 'ساجد', 'साजिद', 'Sajid', 'اللہ کے حضور سجدہ کرنے والا', 'अल्लाह को सजदा करने वाला', 'One who prostrates to Allah'],
  ['س', 'boy', 'سمیر', 'समीर', 'Sameer', 'خوش گفتار، دلکش ہم نشین', 'मधुर भाषी, आकर्षक साथी', 'Pleasant, charming companion'],
  ['س', 'boy', 'سہیل', 'सुहैल', 'Suhail', 'چمکدار ستارہ، نرم مزاج اور آسان', 'चमकदार तारा, सौम्य स्वभाव वाला', 'Canopus star; gentle and easygoing'],
  ['س', 'boy', 'سیف', 'सैफ़', 'Saif', 'حق کی تلوار، بہادر اور طاقتور', 'सत्य की तलवार, बहादुर', 'Sword of truth; courageous'],
  ['س', 'boy', 'سراج', 'सिराज', 'Siraj', 'روشن چراغ، ہدایت کی روشنی', 'रोशन चिराग़, मार्गदर्शन का प्रकाश', 'Shining lamp, beacon of light'],
  ['س', 'girl', 'سارہ', 'सारा', 'Sarah', 'شہزادی، پاکیزہ اور خوشی (حضرت ابراہیمؑ کی زوجہ)', 'शहज़ादी, पवित्र और खुशी (हज़रत इब्राहीम की पत्नी)', 'Noble lady, joy; wife of Prophet Ibrahim (AS)'],
  ['س', 'girl', 'سمیہ', 'सुमैया', 'Sumaiya', 'بلند مرتبہ، اسلام کی پہلی شہید خاتون', 'उच्च दर्जे वाली, इस्लाम की प्रथम शहीद महिला', 'High above, exalted; first martyr of Islam'],
  ['س', 'girl', 'سعدیہ', 'सादिया', 'Sadia', 'خوش نصیب، بابرکت اور نیک بخت', 'सौभाग्यशाली और बरकत वाली', 'Fortunate, blessed and happy'],
  ['س', 'girl', 'سدرہ', 'सिदरा', 'Sidra', 'جنت کا عظیم درخت (سدرۃ المنتہیٰ)', 'जन्नत का महान वृक्ष (सिदरतुल मुंतहा)', 'Lote tree in the highest heavens'],
  ['س', 'girl', 'سلمیٰ', 'सलमा', 'Salma', 'محفوظ، پرسکون اور سلامتی والی', 'सुरक्षित, शांत और सलामती वाली', 'Peaceful, safe and pure'],
  ['س', 'girl', 'سکینہ', 'सकीना', 'Sakina', 'دل کا سکون، اطمینان اور وقار', 'दिल का सुकून, शांति और गरिमा', 'Tranquility, peace of mind and grace'],
  ['س', 'girl', 'سحر', 'सहर', 'Sahar', 'صبحِ صادق، فجر کا پاکیزہ وقت', 'सुबह का पाक समय, भोर', 'Dawn, peaceful early morning'],
  ['س', 'girl', 'سحرش', 'सहरिश', 'Sehrish', 'طلوعِ آفتاب، صبح کی خوبصورتی', 'सूर्योदय, सुबह की सुंदरता', 'Sunrise, morning radiance'],
  ['س', 'girl', 'ساجدہ', 'साजिदा', 'Sajida', 'اللہ کو سجدہ کرنے والی عبادت گزار', 'अल्लाह को सजदा करने वाली', 'Devout woman who prostrates to Allah'],
  ['س', 'girl', 'سنبل', 'सुंबुल', 'Sumbul', 'خوشبودار پھول اور بالی', 'खुशबूदार फूल और बाली', 'Fragrant hyacinth flower'],

  // ───────── ش (Sheen) ─────────
  ['ش', 'boy', 'شعیب', 'शोएब', 'Shoaib', 'سیدھا راستہ دکھانے والا (اللہ کے پیغمبر)', 'सही राह दिखाने वाला (अल्लाह के पैग़ंबर)', 'Guide to the right path; Prophet Shoaib (AS)'],
  ['ش', 'boy', 'شاہد', 'शाहिद', 'Shahid', 'گواہ، سچا اور حاضر', 'गवाह, सच्चा और निष्ठावान', 'Witness, truthful'],
  ['ش', 'boy', 'شاکر', 'शाकिर', 'Shakir', 'اللہ کا شکر ادا کرنے والا', 'अल्लाह का शुक्र अदा करने वाला', 'Grateful and thankful to Allah'],
  ['ش', 'boy', 'شفیق', 'शफ़ीक़', 'Shafiq', 'مہربان، رحم دل اور ہمدرد', 'दयालु, कोमल हृदय और हमदर्द', 'Compassionate, affectionate and kind'],
  ['ش', 'boy', 'شہباز', 'शहबाज़', 'Shahbaz', 'شاہی باز، بلند پرواز اور بہادر', 'शाही बाज़, ऊँची उड़ान वाला', 'Royal falcon; noble and brave'],
  ['ش', 'boy', 'شہریار', 'शहरयार', 'Shahryar', 'بادشاہ، حاکم اور باوقار', 'बादशाह, सम्मानित और उदार', 'Sovereign, noble leader'],
  ['ش', 'boy', 'شارق', 'शारिक़', 'Shariq', 'چمکتا ہوا، طلوع ہونے والا آفتاب', 'चमकता हुआ, उगता हुआ सूरज', 'Radiant, shining sun'],
  ['ش', 'boy', 'شمس', 'शम्स', 'Shams', 'سورج، روشنی اور تابندگی', 'सूरज, प्रकाश और तेज', 'Sun, brilliance'],
  ['ش', 'girl', 'شفاء', 'शिफ़ा', 'Shifa', 'تندرستی، رحمت اور سکون', 'स्वास्थ्य, रहमत और उपचार', 'Healing, cure and mercy'],
  ['ش', 'girl', 'شائستہ', 'शाइस्ता', 'Shaista', 'باادب، مہذب اور شائستہ مزاج', 'सुशील, सभ्य और विनम्र', 'Polite, courteous and graceful'],
  ['ش', 'girl', 'شازیہ', 'शाज़िया', 'Shazia', 'نایاب، خوشبودار اور منفرد', 'अनमोल, सुगंधित और अद्वितीय', 'Rare, fragrant and wonderful'],
  ['ش', 'girl', 'شگفتہ', 'शगुफ़्ता', 'Shagufta', 'کھلا ہوا پھول، ہنس مکھ', 'खिला हुआ फूल, प्रसन्नचित्त', 'Blossoming, cheerful'],
  ['ش', 'girl', 'شبنم', 'शबनम', 'Shabnam', 'صبح کی اوس، تازہ اور نازک', 'सुबह की ओस, ताज़ा और कोमल', 'Morning dewdrop'],
  ['ش', 'girl', 'شہناز', 'शहनाज़', 'Shahnaz', 'بادشاہ کا فخر، باوقار خاتون', 'शाही गौरव, सम्मानित महिला', 'Pride of the king; dignified'],
  ['ش', 'girl', 'شمسہ', 'शम्सा', 'Shamsa', 'سورج کی کرن، روشن اور تابناک', 'सूरज की किरण, उज्ज्वल', 'Sunbeam, radiant'],
  ['ش', 'girl', 'شہلا', 'शहला', 'Shehla', 'خوبصورت آنکھوں والی، دلکش پھول', 'सुंदर आँखों वाली, आकर्षक फूल', 'Dark-eyed beauty; delicate flower'],

  // ───────── ص (Suaad) ─────────
  ['ص', 'boy', 'صہیب', 'सोहैब', 'Suhaib', 'سرخ و سفید حسین (مشہور صحابی حضرت صہیب رومیؓ)', 'गोरा और सुंदर (प्रसिद्ध सहाबी)', 'Reddish-haired; noble companion Suhaib (RA)'],
  ['ص', 'boy', 'صادق', 'सादिक़', 'Sadiq', 'سچا، راست باز اور مخلص', 'सच्चा, ईमानदार और निष्ठावान', 'Truthful, sincere and loyal'],
  ['ص', 'boy', 'صابر', 'साबिर', 'Sabir', 'صبر و تحمل کرنے والا', 'सब्र और धैर्य रखने वाला', 'Patient, steadfast and persevering'],
  ['ص', 'boy', 'صالح', 'सालेह', 'Salih', 'نیک، پارسا اور پرہیزگار (اللہ کے نبی)', 'नेक, सदाचारी और परहेज़गार (अल्लाह के नबी)', 'Righteous, pious; Prophet Salih (AS)'],
  ['ص', 'boy', 'صدیق', 'सिद्दीक़', 'Siddiq', 'نہایت سچا (حضرت ابوبکر صدیقؓ کا لقب)', 'अत्यंत सच्चा (हज़रत अबू बक्र का लकब)', 'Exceedingly truthful; title of Abu Bakr (RA)'],
  ['ص', 'boy', 'صفوان', 'सफ़वान', 'Safwan', 'صاف شفاف چٹان، مضبوط (مشہور صحابی)', 'मज़बूत और साफ़ चट्टान (सहाबी)', 'Smooth solid rock; pure and strong'],
  ['ص', 'boy', 'صلاح الدین', 'सलाहुद्दीन', 'Salahuddin', 'دین کی بھلائی اور درستی', 'दीन की भलाई और न्याय', 'Righteousness of the faith'],
  ['ص', 'boy', 'صائم', 'साइम', 'Saim', 'روزہ رکھنے والا، عبادت گزار', 'रोज़ा रखने वाला, इबादत गुज़ार', 'One who fasts; devout'],
  ['ص', 'girl', 'صفیہ', 'सफ़िया', 'Safiya', 'پاکیزہ اور مخلص (ام المؤمنین حضرت صفیہؓ)', 'पाकीज़ा और निष्ठावान (उम्मुल मोमिनीन)', 'Pure, serene; Mother of the Believers (RA)'],
  ['ص', 'girl', 'صالحہ', 'सालेहा', 'Saliha', 'نیک سیرت، پارسا اور پرہیزگار', 'नेक चरित्र, सदाचारी और परहेज़गार', 'Virtuous, righteous and pious'],
  ['ص', 'girl', 'صائمہ', 'साइमा', 'Saima', 'روزہ دار، متقی اور عبادت گزار', 'रोज़ा रखने वाली और इबादत गुज़ार', 'Fasting, pious woman'],
  ['ص', 'girl', 'صدیقہ', 'सिद्दीक़ा', 'Siddiqa', 'انتہائی سچی اور امانت دار', 'अत्यंत सच्ची और ईमानदार', 'Most truthful and faithful'],
  ['ص', 'girl', 'صبا', 'सबा', 'Saba', 'صبح کی خوشگوار ٹھنڈی ہوا', 'सुबह की सुहानी और ठंडी हवा', 'Gentle morning breeze'],
  ['ص', 'girl', 'صدف', 'सदफ़', 'Sadaf', 'موتی کا سیپ، قیمتی اور حسین', 'मोती की सीप, क़ीमती और सुंदर', 'Pearl shell; precious'],
  ['ص', 'girl', 'صبیحہ', 'सबीहा', 'Sabiha', 'حسین، روشن اور خوش رو', 'सुंदर, उज्ज्वल और मनोहर', 'Beautiful, radiant morning glow'],
  ['ص', 'girl', 'صابرہ', 'साबिरा', 'Sabira', 'صبر کرنے والی، بردبار خاتون', 'धैर्यवान और सहनशील महिला', 'Patient and steadfast'],

  // ───────── ض (Zuaad) ─────────
  ['ض', 'boy', 'ضیاء', 'ज़िया', 'Zia', 'روشنی، نور اور چمک', 'रोशनी, नूर और प्रकाश', 'Light, splendor and glow'],
  ['ض', 'boy', 'ضیاء الرحمن', 'ज़ियाउर रहमान', 'Zia-ur-Rehman', 'رحمان (اللہ) کا نور', 'रहमान (अल्लाह) का प्रकाश', 'Light of the Most Merciful'],
  ['ض', 'boy', 'ضرار', 'ज़र्रार', 'Zarrar', 'بہادر، جرات مند اور نڈر صحابی', 'बहादुर और निडर सहाबी', 'Brave, courageous companion'],
  ['ض', 'boy', 'ضمیر', 'ज़मीर', 'Zameer', 'دل، وجدان اور پاک باطن', 'अंतरात्मा, शुद्ध हृदय', 'Conscience, heart and pure mind'],
  ['ض', 'boy', 'ضیغم', 'ज़ैग़म', 'Zaigham', 'شیر، قوی اور بہادر', 'शेर, शक्तिशाली और बहादुर', 'Lion, powerful and brave'],
  ['ض', 'girl', 'ضحیٰ', 'ज़ुहा', 'Zuha', 'چاشت کا روشن وقت (قرآن کی سورت)', 'सुबह का उजला समय (क़ुरआन की सूरत)', 'Bright forenoon; name of a Quranic Surah'],
  ['ض', 'girl', 'ضوفشاں', 'ज़ौफ़िशां', 'Zaufishan', 'نور اور روشنی بکھیرنے والی', 'प्रकाश और रोशनी बिखेरने वाली', 'Radiating light and brilliance'],
  ['ض', 'girl', 'ضمیرہ', 'ज़मीरा', 'Zameera', 'پاک دل، نیک نیت اور سمجھدار', 'शुद्ध हृदय और नेक नीयत वाली', 'Pure-hearted and conscientious'],
  ['ض', 'girl', 'ضیاء', 'ज़िया', 'Ziya', 'چمک، روشنی اور تابانی', 'चमक, रोशनी और तेज', 'Radiance and light'],

  // ───────── ط (Toey) ─────────
  ['ط', 'boy', 'طارق', 'तारिक़', 'Tariq', 'صبح کا چمکتا ستارہ (قرآن کی سورت)', 'सुबह का चमकता तारा (क़ुरआन की सूरत)', 'Morning star; name of a Quranic Surah'],
  ['ط', 'boy', 'طلحہ', 'तलहा', 'Talha', 'جنت کا پھلدار درخت (عشرہ مبشرہ صحابی)', 'जन्नत का फलदार वृक्ष (महान सहाबी)', 'Fruitful tree; noble companion Talha (RA)'],
  ['ط', 'boy', 'طہٰ', 'ताहा', 'Taha', 'قرآن کے حروفِ مقطعات، حضور ﷺ کا مبارک نام', 'क़ुरआन की सूरत, हुज़ूर ﷺ का पाक नाम', 'Quranic Surah; beloved epithet of Prophet ﷺ'],
  ['ط', 'boy', 'طاہر', 'ताहिर', 'Tahir', 'پاک، صاف ستھرا اور نیک کردار', 'पवित्र, स्वच्छ और नेक चरित्र वाला', 'Pure, clean and chaste'],
  ['ط', 'boy', 'طیب', 'तैयब', 'Tayyab', 'پاکیزہ، عمدہ اور نیک سیرت', 'पाकीज़ा, उत्तम और नेक', 'Pure, good and virtuous'],
  ['ط', 'boy', 'طلال', 'तलाल', 'Talal', 'خوبصورت، خوشنما اور قابلِ تعریف', 'सुंदर, मनोहर और प्रशंसनीय', 'Graceful, admirable and pleasant'],
  ['ط', 'boy', 'طفیل', 'तुफ़ैल', 'Tufail', 'ذریعہ، مہربان (مشہور صحابی کا نام)', 'माध्यम, दयालु (प्रसिद्ध सहाबी)', 'Intercessor; companion Tufail (RA)'],
  ['ط', 'girl', 'طوبیٰ', 'तूबा', 'Tooba', 'جنت کا خوبصورت درخت، خوشخبری و برکت', 'जन्नत का सुंदर वृक्ष, खुशखबरी व बरकत', 'Blessed tree in Paradise; goodness and joy'],
  ['ط', 'girl', 'طاہرہ', 'ताहिरा', 'Tahira', 'پاک دامن، پاکیزہ اور مقدس', 'पवित्र, पाक दामन और शुद्ध', 'Pure, virtuous and chaste'],
  ['ط', 'girl', 'طیبہ', 'तैयबा', 'Tayyaba', 'نیک، پاکیزہ اور عمدہ اخلاق والی', 'नेक, पाकीज़ा और अच्छे स्वभाव वाली', 'Pure, good and pleasant'],
  ['ط', 'girl', 'طہورہ', 'तहूरा', 'Tahoora', 'نہایت پاک و صاف، جنت کی پاکیزگی', 'अत्यंत पवित्र और शुद्ध', 'Purest, spotless and sacred'],
  ['ط', 'girl', 'طارقہ', 'तारिक़ा', 'Tariqa', 'صبح کا روشن ستارہ', 'सुबह का चमकता तारा', 'Shining morning star'],

  // ───────── ظ (Zoey) ─────────
  ['ظ', 'boy', 'ظفر', 'ज़फ़र', 'Zafar', 'فتح، کامیابی اور نصرت', 'विजय, सफलता और जीत', 'Victory, triumph and success'],
  ['ظ', 'boy', 'ظہیر', 'ज़हीर', 'Zaheer', 'مددگار، حمایتی اور روشن', 'मददगार, सहायक और उज्ज्वल', 'Helper, supporter and bright'],
  ['ظ', 'boy', 'ظہور', 'ज़ुहूर', 'Zahoor', 'روشن ہونا، ظاہر ہونا اور ابھرنا', 'प्रकट होना, चमकना और उभरना', 'Appearance, manifestation and prominence'],
  ['ظ', 'boy', 'ظریف', 'ज़रीफ़', 'Zareef', 'خوش مزاج، ذہین اور شائستہ', 'खुशमिज़ाज, बुद्धिमान और शालीन', 'Witty, graceful and pleasant'],
  ['ظ', 'girl', 'ظفرین', 'ज़फ़रीन', 'Zafreen', 'کامیاب، فاتح اور بلند مرتبہ', 'सफल, विजयी और सम्मानित', 'Victorious and successful'],
  ['ظ', 'girl', 'ظریفہ', 'ज़रीफ़ा', 'Zareefa', 'شائستہ، لطیف اور خوش اخلاق', 'शालीन, कोमल और मधुर स्वभाव वाली', 'Graceful, elegant and charming'],
  ['ظ', 'girl', 'ظہیرہ', 'ज़हीरा', 'Zaheera', 'مددگار، روشن اور واضح', 'सहायक, उज्ज्वल और स्पष्ट', 'Helper, supportive and radiant'],
  ['ظ', 'girl', 'ظلِ ہما', 'ज़िल्ल-ए-हुमा', 'Zill-e-Huma', 'خوش نصیبی اور برکت کا سایہ', 'सौभाग्य और बरकत की छाया', 'Shadow of good fortune and blessing'],

  // ───────── ع (Ain) ─────────
  ['ع', 'boy', 'عبد اللہ', 'अब्दुल्लाह', 'Abdullah', 'اللہ کا بندہ (اللہ کے نزدیک محبوب ترین نام)', 'अल्लाह का बंदा (सबसे प्रिय नाम)', 'Servant of Allah; most beloved name'],
  ['ع', 'boy', 'عبد الرحمن', 'अब्दुर रहमान', 'Abdul Rahman', 'نہایت مہربان اللہ کا بندہ', 'अत्यंत दयालु अल्लाह का बंदा', 'Servant of the Most Merciful'],
  ['ع', 'boy', 'علی', 'अली', 'Ali', 'بلند مرتبہ، عظیم (چوتھے خلیفۂ راشد)', 'ऊँचे दर्जे वाला, महान (हज़रत अली रज़ि.)', 'Exalted, noble; fourth Caliph Ali (RA)'],
  ['ع', 'boy', 'عمر', 'उमर', 'Umar', 'دراز عمر، آباد (دوسرے خلیفۂ راشد حضرت عمر فاروقؓ)', 'दीर्घायु, न्यायप्रिय (हज़रत उमर फ़ारूक़)', 'Long-lived, flourishing; Caliph Umar (RA)'],
  ['ع', 'boy', 'عثمان', 'उस्मान', 'Usman', 'نیک و سخی (تیسرے خلیفۂ راشد حضرت عثمان غنیؓ)', 'नेक व दानी (हज़रत उस्मान ग़नी)', 'Righteous and generous; Caliph Usman (RA)'],
  ['ع', 'boy', 'عمار', 'अम्मार', 'Ammar', 'پختہ ایمان والا، آباد کرنے والا (مشہور صحابی)', 'मज़बूत ईमान वाला (प्रसिद्ध सहाबी)', 'Strong in faith, builder; companion Ammar (RA)'],
  ['ع', 'boy', 'عدنان', 'अदनान', 'Adnan', 'جنت میں مقیم، آباد رہنے والا', 'जन्नत में बसने वाला, स्थायी', 'Settler in Paradise; noble ancestor'],
  ['ع', 'boy', 'عفان', 'अफ़्फ़ान', 'Affan', 'پاک دامن، درگزر کرنے والا', 'पवित्र और क्षमाशील', 'Forgiving, pure and virtuous'],
  ['ع', 'boy', 'عمیر', 'उमैर', 'Umair', 'ذہین، سمجھدار اور خوش حال', 'बुद्धिमान, समझदार और खुशहाल', 'Intelligent, prosperous'],
  ['ع', 'boy', 'عادل', 'आदिल', 'Adil', 'انصاف کرنے والا، منصف مزاج', 'न्याय करने वाला, ईमानदार', 'Just, fair and righteous'],
  ['ع', 'boy', 'عاصم', 'आसिम', 'Asim', 'حفاظت کرنے والا، گناہوں سے بچنے والا', 'रक्षक, बुराइयों से बचने वाला', 'Protector, guardian of virtue'],
  ['ع', 'boy', 'عاطف', 'आतिफ़', 'Atif', 'مہربان، شفیق اور ہمدرد', 'दयालु, स्नेही और हमदर्द', 'Kind, affectionate and caring'],
  ['ع', 'boy', 'عرفان', 'इरफ़ान', 'Irfan', 'معرفت، علم اور شکر گزاری', 'ज्ञान, पहचान और कृतज्ञता', 'Wisdom, spiritual awareness and gratitude'],
  ['ع', 'boy', 'عزیر', 'उज़ैर', 'Uzair', 'مددگار، مضبوط (قرآن میں مذکور نیک بندے)', 'मददगार, मज़बूत (क़ुरआन में वर्णित)', 'Helper, precious; mentioned in the Quran'],
  ['ع', 'boy', 'عکاشہ', 'उकाशा', 'Ukasha', 'مضبوط عزم والا (جنت کی بشارت پانے والے صحابی)', 'दृढ़ निश्चयी (प्रसिद्ध सहाबी)', 'Resolute; noble companion Ukasha (RA)'],
  ['ع', 'girl', 'عائشہ', 'आइशा', 'Aisha', 'خوش حال اور زندہ دل (ام المؤمنین حضرت عائشہ صدیقہؓ)', 'खुशहाल और जीवंत (उम्मुल मोमिनीन)', 'Living, prosperous; Mother of the Believers (RA)'],
  ['ع', 'girl', 'عالیہ', 'आलिया', 'Aliya', 'بلند مرتبہ، عظیم اور باوقار', 'ऊँचे दर्जे वाली, महान और सम्मानित', 'Exalted, high-ranking and noble'],
  ['ع', 'girl', 'عنایہ', 'इनाया', 'Inaya', 'اللہ کی عنایت، توجہ اور رحمت', 'अल्लाह की इनायत, कृपा और देखभाल', 'Care, concern and gift from Allah'],
  ['ع', 'girl', 'عریشہ', 'अरीशा', 'Arisha', 'بلند تخت، عظمت اور شان والی', 'ऊँचा सिंहासन, महान और सम्मानित', 'High throne, noble and lofty'],
  ['ع', 'girl', 'علیزہ', 'अलीज़ा', 'Aliza', 'خوشی، مسرت اور شادمانی', 'खुशी, आनंद और प्रसन्नता', 'Joyful, radiant and blessed'],
  ['ع', 'girl', 'عروہ', 'उरवा', 'Urwa', 'مضبوط سہارا، بھروسہ مند', 'मज़बूत सहारा, भरोसेमंद', 'Strong support, firm handle'],
  ['ع', 'girl', 'عفت', 'इफ़्फ़त', 'Iffat', 'پاک دامنی، حیا اور عزت', 'पवित्रता, शालीनता और सम्मान', 'Chastity, modesty and purity'],
  ['ع', 'girl', 'عابدہ', 'आबिदा', 'Abida', 'اللہ کی عبادت کرنے والی', 'अल्लाह की इबादत करने वाली', 'Devout worshipper of Allah'],
  ['ع', 'girl', 'عظمیٰ', 'उज़्मा', 'Uzma', 'سب سے بڑی، عظیم المرتبت', 'सबसे बड़ी, अत्यंत महान', 'Greatest, supreme and noble'],
  ['ع', 'girl', 'عنبرین', 'अंबरीन', 'Ambreen', 'خوشبودار عنبر، دلکش مہک', 'सुगंधित अंबर, मधुर महक', 'Fragrant as ambergris'],
  ['ع', 'girl', 'عذرا', 'अज़रा', 'Azra', 'پاکیزہ، پاک دامن اور نایاب موتی', 'पवित्र, पाक दामन और अनमोल मोती', 'Pure, chaste and unpierced pearl'],

  // ───────── غ (Ghain) ─────────
  ['غ', 'boy', 'غفران', 'ग़ुफ़रान', 'Ghufran', 'مغفرت، اللہ کی بخشش', 'क्षमा, अल्लाह की बख़्शिश', 'Forgiveness and pardon from Allah'],
  ['غ', 'boy', 'غازی', 'ग़ाज़ी', 'Ghazi', 'فاتح، بہادر مجاہد', 'विजेता, बहादुर योद्धा', 'Victorious warrior, champion'],
  ['غ', 'boy', 'غیاث', 'ग़ियास', 'Ghiyas', 'مدد، فریاد رسی اور رحمت کی بارش', 'मदद, सहायता और रहमत की बारिश', 'Succor, help and relieving rain'],
  ['غ', 'boy', 'غالب', 'ग़ालिब', 'Ghalib', 'فتح پانے والا، بلند اور بااثر', 'विजय पाने वाला, श्रेष्ठ', 'Victorious, dominant'],
  ['غ', 'boy', 'غضنفر', 'ग़ज़नफ़र', 'Ghazanfar', 'شیر، دلیر اور جرات مند', 'शेर, दिलेर और साहसी', 'Lion, courageous'],
  ['غ', 'girl', 'غزالہ', 'ग़ज़ाला', 'Ghazala', 'خوبصورت ہرنی، طلوع ہوتا سورج', 'सुंदर हिरनी, उगता हुआ सूरज', 'Graceful gazelle; rising sun'],
  ['غ', 'girl', 'غنیہ', 'ग़निया', 'Ghaniya', 'بے نیاز، خوش حال اور خوبصورت', 'समृद्ध, आत्मनिर्भर और सुंदर', 'Prosperous, graceful and rich in virtue'],
  ['غ', 'girl', 'غالیہ', 'ग़ालिया', 'Ghaliya', 'قیمتی، عزیز اور خوشبودار', 'क़ीमती, प्रिय और सुगंधित', 'Precious, dear and fragrant'],
  ['غ', 'girl', 'غوثیہ', 'ग़ौसिया', 'Ghausia', 'مددگار، ہمدرد اور رحم دل', 'मददगार, दयालु और संवेदनशील', 'Helpful, compassionate'],

  // ───────── ف (Fey) ─────────
  ['ف', 'boy', 'فیضان', 'फ़ैज़ान', 'Faizan', 'کثرتِ فیض، سخاوت اور فائدہ', 'अत्यधिक कृपा, उदारता और लाभ', 'Abundant grace, generosity and beneficence'],
  ['ف', 'boy', 'فرحان', 'फ़रहान', 'Farhan', 'خوش، مسرور اور شادمان', 'खुश, प्रसन्न और हर्षित', 'Joyful, glad and cheerful'],
  ['ف', 'boy', 'فیصل', 'फ़ैसल', 'Faisal', 'حق و باطل میں فیصلہ کرنے والا، عادل', 'सत्य और असत्य का निर्णय करने वाला', 'Decisive judge, arbitrator of truth'],
  ['ف', 'boy', 'فاروق', 'फ़ारूक़', 'Farooq', 'حق اور باطل میں فرق کرنے والا (حضرت عمرؓ کا لقب)', 'सत्य व असत्य में अंतर करने वाला', 'Distinguisher between truth and falsehood'],
  ['ف', 'boy', 'فرقان', 'फ़ुरक़ान', 'Furqan', 'حق و باطل کی کسوٹی (قرآنِ مجید کا نام)', 'सत्य की कसौटी (क़ुरआन का नाम)', 'Criterion between right and wrong'],
  ['ف', 'boy', 'فہد', 'फ़हद', 'Fahad', 'چیتا، تیز رفتار اور بہادر', 'चीता, फुर्तीला और बहादुर', 'Panther, swift and strong'],
  ['ف', 'boy', 'فواد', 'फ़वाद', 'Fawad', 'دل، نرم اور پاک قلب', 'दिल, कोमल और शुद्ध हृदय', 'Heart, sincere soul'],
  ['ف', 'boy', 'فہیم', 'फ़हीम', 'Faheem', 'سمجھدار، عقلمند اور ذہین', 'समझदार, बुद्धिमान और ज्ञानी', 'Intelligent, perceptive and wise'],
  ['ف', 'girl', 'فاطمہ', 'फ़ातिमा', 'Fatima', 'دوزخ سے محفوظ (جگر گوشۂ رسول ﷺ، سیدہ نساء العالمین)', 'नबी ﷺ की लाडली बेटी, जन्नत की सरदार', 'Captivating, protected; beloved daughter of Prophet ﷺ'],
  ['ف', 'girl', 'فرح', 'फ़रह', 'Farah', 'خوشی، مسرت اور دل کا سکون', 'खुशी, आनंद और प्रसन्नता', 'Joy, happiness and delight'],
  ['ف', 'girl', 'فریحہ', 'फ़रीहा', 'Fariha', 'خوش مزاج، مسرور اور زندہ دل', 'खुशमिज़ाज, प्रसन्न और जीवंत', 'Happy, cheerful and joyful'],
  ['ف', 'girl', 'فضہ', 'फ़िज़्ज़ा', 'Fizza', 'چاندی، پاکیزہ اور فطری حسن', 'चाँदी, निर्मल और प्राकृतिक सौंदर्य', 'Silver; pure and gentle'],
  ['ف', 'girl', 'فوزیہ', 'फ़ौज़िया', 'Fauzia', 'کامیاب، فتح یاب اور بامراد', 'सफल, विजयी और सौभाग्यशाली', 'Successful, victorious'],
  ['ف', 'girl', 'فائزہ', 'फ़ाइज़ा', 'Faiza', 'کامیاب، جیتنے والی اور خوش نصیب', 'सफल, विजयी और भाग्यशाली', 'Victorious, achiever'],
  ['ف', 'girl', 'فریال', 'फ़रियाल', 'Faryal', 'فرشتہ صفت، حسین اور باوقار', 'फ़रिश्ता स्वभाव, सुंदर और सम्मानित', 'Angelic, graceful and noble'],
  ['ف', 'girl', 'فرزانہ', 'फ़रज़ाना', 'Farzana', 'دانا، عقلمند اور سمجھدار', 'बुद्धिमान, समझदार और ज्ञानी', 'Wise, intelligent and prudent'],

  // ───────── ق (Qaaf) ─────────
  ['ق', 'boy', 'قاسم', 'क़ासिम', 'Qasim', 'تقسیم کرنے والا، سخی (حضور ﷺ کے صاحبزادے)', 'बाँटने वाला, उदार (हुज़ूर ﷺ के पुत्र)', 'Distributor, generous; son of Prophet ﷺ'],
  ['ق', 'boy', 'قدیر', 'क़दीर', 'Qadeer', 'طاقتور، باہمت اور قادر', 'शक्तिशाली, सक्षम और साहसी', 'Capable, powerful and strong'],
  ['ق', 'boy', 'قمر', 'क़मर', 'Qamar', 'چمکتا ہوا چاند', 'चमकता हुआ चाँद', 'Shining moon'],
  ['ق', 'boy', 'قیصر', 'क़ैसर', 'Qaiser', 'بادشاہ، باوقار اور سربلند', 'सम्राट, सम्मानित और श्रेष्ठ', 'Emperor, dignified leader'],
  ['ق', 'boy', 'قیوم', 'क़य्यूम', 'Qayyum', 'قائم رہنے والا، مضبوط اور ثابت قدم', 'स्थिर, मज़बूत और दृढ़', 'Enduring, steadfast'],
  ['ق', 'girl', 'قرۃ العین', 'क़ुर्रतुल ऐन', 'Qurat-ul-Ain', 'آنکھوں کی ٹھنڈک، دل کا قرار', 'आँखों की ठंडक, दिल का सुकून', 'Coolness and delight of the eyes'],
  ['ق', 'girl', 'قدسیہ', 'क़ुदसिया', 'Qudsia', 'پاک، مقدس اور روحانی', 'पवित्र, शुद्ध और आध्यात्मिक', 'Sacred, pure and heavenly'],
  ['ق', 'girl', 'قندیل', 'क़ंदील', 'Qandeel', 'روشن چراغ، نورانی فانوس', 'रोशन दीया, उजाला फैलाने वाली', 'Luminous lantern, source of light'],
  ['ق', 'girl', 'قانتہ', 'क़ानिता', 'Qanita', 'اللہ کی فرمانبردار اور عبادت گزار', 'अल्लाह की आज्ञाकारी और इबादत गुज़ार', 'Obedient, devout worshipper'],
  ['ق', 'girl', 'قنوت', 'क़ुनूत', 'Qunoot', 'عاجزی، خشوع اور اللہ کی اطاعت', 'विनम्रता और अल्लाह की आज्ञाकारिता', 'Humility and devotion to Allah'],

  // ───────── ک (Kaaf) ─────────
  ['ک', 'boy', 'کامران', 'कामरान', 'Kamran', 'کامیاب، خوش نصیب اور بامراد', 'सफल, सौभाग्यशाली और समृद्ध', 'Successful, blessed and fortunate'],
  ['ک', 'boy', 'کریم', 'करीम', 'Kareem', 'سخی، عزت دار اور مہربان', 'उदार, सम्मानित और दयालु', 'Generous, noble and gracious'],
  ['ک', 'boy', 'کاشف', 'काशिफ़', 'Kashif', 'حقیقت کھولنے والا، ذہین اور دانا', 'सत्य उजागर करने वाला, बुद्धिमान', 'Discoverer, insightful'],
  ['ک', 'boy', 'کبیر', 'कबीर', 'Kabir', 'عظیم، بڑا اور بلند مرتبہ', 'महान, बड़ा और ऊँचे दर्जे वाला', 'Great, noble and grand'],
  ['ک', 'boy', 'کلیم', 'कलीम', 'Kaleem', 'خوش گفتار، کلام کرنے والا', 'मधुर भाषी, श्रेष्ठ वक्ता', 'Eloquent speaker'],
  ['ک', 'boy', 'کامل', 'कामिल', 'Kamil', 'مکمل، باکمال اور حسین کردار والا', 'संपूर्ण, गुणी और उत्तम चरित्र वाला', 'Complete, accomplished and noble'],
  ['ک', 'boy', 'کعب', 'कअब', 'Kaab', 'عزت، بلندی اور عظمت (مشہور صحابی)', 'सम्मान, ऊँचाई और गौरव (सहाबी)', 'Honor, glory; companion Kaab (RA)'],
  ['ک', 'girl', 'کلثوم', 'कुलसूम', 'Kulsoom', 'حسین و پاکیزہ (نبی ﷺ کی صاحبزادی ام کلثومؓ)', 'सुंदर व पाकीज़ा (नबी ﷺ की बेटी)', 'Graceful, radiant; daughter of Prophet ﷺ'],
  ['ک', 'girl', 'کوثر', 'कौसर', 'Kausar', 'خیرِ کثیر، جنت کی مبارک نہر', 'अपार भलाई, जन्नत की पाक नहर', 'Abundance; blessed river of Paradise'],
  ['ک', 'girl', 'کنزہ', 'कंज़ा', 'Kinza', 'چھپا ہوا خزانہ، نایاب اور قیمتی', 'छिपा हुआ ख़ज़ाना, अनमोल', 'Hidden treasure; precious'],
  ['ک', 'girl', 'کشف', 'कशफ़', 'Kashaf', 'روشنی، بصیرت اور حقیقت کا انکشاف', 'रोशनी, अंतर्दृष्टि और सत्य का प्रकाश', 'Revelation, clarity and insight'],
  ['ک', 'girl', 'کہکشاں', 'कहकशां', 'Kehkashan', 'ستاروں کی کہکشاں، روشن', 'तारों की आकाशगंगा, उज्ज्वल', 'Galaxy of stars; radiant'],
  ['ک', 'girl', 'کریمہ', 'करीमा', 'Kareema', 'سخی، مہربان اور عزت دار', 'उदार, दयालु और सम्मानित', 'Generous, noble and kind'],
  ['ک', 'girl', 'کاملہ', 'कामिला', 'Kamila', 'مکمل، باکمال اور شائستہ', 'संपूर्ण, गुणी और शालीन', 'Complete, graceful and accomplished'],

  // ───────── گ (Gaaf) ─────────
  ['گ', 'boy', 'گلزار', 'गुलज़ार', 'Gulzar', 'پھولوں کا باغ، شاداب اور خوشحال', 'फूलों का बाग़, हरा-भरा और खुशहाल', 'Flourishing rose garden'],
  ['گ', 'boy', 'گلریز', 'गुलरेज़', 'Gulrez', 'پھول برسانے والا، خوش مزاج', 'फूल बरसाने वाला, खुशमिज़ाज', 'Scattering flowers; joyful'],
  ['گ', 'boy', 'گوہر', 'गौहर', 'Gohar', 'قیمتی موتی، نایاب جوہر', 'अनमोल मोती, दुर्लभ रत्न', 'Precious pearl, rare jewel'],
  ['گ', 'boy', 'گلشیر', 'गुलशेर', 'Gulsher', 'پھول جیسا نرم اور شیر جیسا بہادر', 'फूल सा कोमल और शेर सा बहादुर', 'Gentle as a flower, brave as a lion'],
  ['گ', 'girl', 'گلناز', 'गुलनाज़', 'Gulnaz', 'پھول کی طرح نازک اور خوبصورت', 'फूल की तरह कोमल और सुंदर', 'Delicate and lovely as a rose'],
  ['گ', 'girl', 'گلشن', 'गुलशन', 'Gulshan', 'پھولوں کا مہکتا باغ', 'फूलों का महकता बाग़', 'Fragrant garden of flowers'],
  ['گ', 'girl', 'گلفشاں', 'गुलफ़िशां', 'Gulfishan', 'پھول اور خوشبو بکھیرنے والی', 'फूल और खुशबू बिखेरने वाली', 'Scattering blossoms and grace'],
  ['گ', 'girl', 'گل بانو', 'गुल बानो', 'Gul Bano', 'پھول جیسی معزز خاتون', 'फूल जैसी सम्मानित और प्यारी', 'Graceful lady like a flower'],

  // ───────── ل (Laam) ─────────
  ['ل', 'boy', 'لقمان', 'लुक़मान', 'Luqman', 'حکمت و دانائی والے بزرگ (قرآن کی سورت)', 'ज्ञान और बुद्धि के धनी (क़ुरआन की सूरत)', 'Wise sage; name of a Quranic Surah'],
  ['ل', 'boy', 'لطیف', 'लतीफ़', 'Lateef', 'نرم مزاج، مہربان اور شفیق', 'कोमल स्वभाव, दयालु और सौम्य', 'Gentle, kind and subtle'],
  ['ل', 'boy', 'لیاقت', 'लियाक़त', 'Liaquat', 'قابلیت، صلاحیت اور اہلیت', 'योग्यता, प्रतिभा और क्षमता', 'Worthiness, merit and capability'],
  ['ل', 'boy', 'لبیب', 'लबीब', 'Labib', 'عقل مند، فہیم اور ذہین', 'बुद्धिमान, समझदार और ज्ञानी', 'Intelligent, sensible and wise'],
  ['ل', 'boy', 'لیث', 'लैस', 'Laith', 'شیر، بہادر اور نڈر', 'शेर, बहादुर और निडर', 'Lion, courageous'],
  ['ل', 'girl', 'لائبہ', 'लाइबा', 'Laiba', 'جنت کی حسین ترین حور', 'जन्नत की सबसे सुंदर हूर', 'Loveliest maiden of Paradise'],
  ['ل', 'girl', 'لاریب', 'लारैब', 'Laraib', 'بے شک، پاکیزہ اور بے عیب (قرآنی لفظ)', 'निःसंदेह, पवित्र और दोषरहित (क़ुरआनी शब्द)', 'Without doubt, pure and flawless'],
  ['ل', 'girl', 'لبنیٰ', 'लुबना', 'Lubna', 'خوشبودار درخت، نازک اور حسین', 'सुगंधित वृक्ष, कोमल और सुंदर', 'Fragrant storax tree; graceful'],
  ['ل', 'girl', 'لیلٰی', 'लैला', 'Laila', 'سہانی رات، دلکش اور باوقار', 'सुहानी रात, आकर्षक और शांत', 'Serene night; graceful'],
  ['ل', 'girl', 'لمیا', 'लमिया', 'Lamia', 'چمکدار، روشن اور حسین', 'चमकदार, उज्ज्वल और सुंदर', 'Radiant, shining and graceful'],
  ['ل', 'girl', 'لطیفہ', 'लतीफ़ा', 'Lateefa', 'نرم دل، مہربان اور شائستہ', 'कोमल हृदय, दयालु और शालीन', 'Gentle, kind and refined'],

  // ───────── م (Meem) ─────────
  ['م', 'boy', 'محمد', 'मुहम्मद', 'Muhammad', 'بے حد تعریف کیا گیا (آخری نبی ﷺ کا اسمِ گرامی)', 'अत्यधिक प्रशंसित (अंतिम नबी ﷺ का पाक नाम)', 'Most praiseworthy; sacred name of Prophet ﷺ'],
  ['م', 'boy', 'مصطفیٰ', 'मुस्तफ़ा', 'Mustafa', 'منتخب اور چنا ہوا (حضور ﷺ کا مبارک لقب)', 'चयनित और श्रेष्ठ (हुज़ूर ﷺ का लकब)', 'The Chosen One; noble title of Prophet ﷺ'],
  ['م', 'boy', 'محمود', 'महमूद', 'Mahmood', 'قابلِ تعریف، نیک سیرت', 'प्रशंसनीय, नेक चरित्र वाला', 'Praised, commendable'],
  ['م', 'boy', 'معاذ', 'मुआज़', 'Muaz', 'محفوظ، پناہ یافتہ (عالم صحابی حضرت معاذ بن جبلؓ)', 'सुरक्षित, संरक्षित (विद्वान सहाबी)', 'Protected; learned companion Muaz (RA)'],
  ['م', 'boy', 'مصعب', 'मुसअब', 'Musab', 'مضبوط، ثابت قدم (اسلام کے پہلے سفیر صحابی)', 'मज़बूत और दृढ़ (इस्लाम के प्रथम दूत सहाबी)', 'Steadfast; first ambassador of Islam Musab (RA)'],
  ['م', 'boy', 'مزمل', 'मुज़म्मिल', 'Muzammil', 'چادر اوڑھنے والا (قرآن کی سورت، نبی ﷺ کا لقب)', 'चादर ओढ़ने वाला (क़ुरआन की सूरत)', 'Wrapped in cloak; Surah & title of Prophet ﷺ'],
  ['م', 'boy', 'مدثر', 'मुदस्सिर', 'Mudassir', 'کمبل اوڑھنے والا (قرآن کی سورت، نبی ﷺ کا لقب)', 'कंबल ओढ़ने वाला (क़ुरआन की सूरत)', 'Enveloped one; Surah & title of Prophet ﷺ'],
  ['م', 'boy', 'محسن', 'मोहसिन', 'Mohsin', 'احسان کرنے والا، نیکوکار اور ہمدرد', 'भलाई करने वाला, उदार और नेक', 'Benefactor, kind and charitable'],
  ['م', 'boy', 'منصور', 'मंसूर', 'Mansoor', 'اللہ کی مدد سے کامیاب اور فتح یاب', 'अल्लाह की मदद से विजयी', 'Divinely aided, victorious'],
  ['م', 'boy', 'ماجد', 'माजिद', 'Majid', 'بزرگ، عزت دار اور عالی شان', 'सम्मानित, महान और गौरवशाली', 'Glorious, noble and honorable'],
  ['م', 'boy', 'مرتضیٰ', 'मुर्तज़ा', 'Murtaza', 'پسندیدہ، چنا ہوا (حضرت علیؓ کا لقب)', 'पसंदीदा, श्रेष्ठ (हज़रत अली का लकब)', 'The Chosen, pleasing to Allah'],
  ['م', 'boy', 'مبشر', 'मुबश्शिर', 'Mubashir', 'خوشخبری سنانے والا', 'खुशखबरी सुनाने वाला', 'Bringer of good news'],
  ['م', 'boy', 'منیب', 'मुनीब', 'Muneeb', 'اللہ کی طرف رجوع کرنے والا، متقی', 'अल्लाह की ओर लौटने वाला, नेक', 'Repentant, turning toward Allah'],
  ['م', 'boy', 'مسعود', 'मसूद', 'Masood', 'خوش بخت، بابرکت اور کامیاب', 'सौभाग्यशाली, बरकत वाला और सफल', 'Fortunate, blessed and prosperous'],
  ['م', 'girl', 'مریم', 'मरियम', 'Maryam', 'پاکیزہ اور عبادت گزار (حضرت عیسیٰؑ کی والدہ، قرآن کی سورت)', 'पवित्र और इबादत गुज़ार (क़ुरआन की सूरत)', 'Pure, pious; revered mother of Prophet Isa (AS)'],
  ['م', 'girl', 'ماہ نور', 'माहनूर', 'Mahnoor', 'چاند کی روشنی، پاکیزہ چاندنی', 'चाँद का नूर, पाकीज़ा चाँदनी', 'Glow of the moon; moonlight'],
  ['م', 'girl', 'مناہل', 'मनाहिल', 'Minahil', 'جنت کا میٹھا اور تازہ چشمہ', 'जन्नत का मीठा और ताज़ा झरना', 'Spring of fresh water in Paradise'],
  ['م', 'girl', 'ملائکہ', 'मलायका', 'Malaika', 'فرشتہ صفت، معصوم اور پاکیزہ', 'फ़रिश्ता स्वभाव, मासूम और पवित्र', 'Angelic, pure and gentle'],
  ['م', 'girl', 'مدیحہ', 'मदीहा', 'Madiha', 'قابلِ تعریف، نیک اور باوقار', 'प्रशंसनीय, नेक और सम्मानित', 'Praiseworthy and admirable'],
  ['م', 'girl', 'میمونہ', 'मैमूना', 'Maimoona', 'بابرکت اور خوش نصیب (ام المؤمنین کا نام)', 'बरकत वाली व सौभाग्यशाली (उम्मुल मोमिनीन)', 'Blessed and auspicious; Mother of Believers (RA)'],
  ['م', 'girl', 'مصباح', 'मिस्बाह', 'Misbah', 'روشن چراغ، ہدایت کا نور', 'रोशन चिराग़, प्रकाश देने वाली', 'Shining lamp, beacon'],
  ['م', 'girl', 'منتہا', 'मुंतहा', 'Muntaha', 'بلند ترین مقام، آخری حد (سدرۃ المنتہیٰ)', 'सर्वोच्च स्थान, श्रेष्ठतम दर्जा', 'Highest rank, ultimate goal'],
  ['م', 'girl', 'مہوش', 'महविश', 'Mehwish', 'چاند جیسی حسین اور روشن', 'चाँद जैसी सुंदर और उज्ज्वल', 'Beautiful as the moon'],
  ['م', 'girl', 'مہک', 'महक', 'Mehak', 'دلکش خوشبو، پاکیزہ مہک', 'मनमोहक सुगंध, मधुर खुशबू', 'Sweet fragrance'],
  ['م', 'girl', 'مقدس', 'मुक़द्दस', 'Muqaddas', 'پاک، مقدس اور بابرکت', 'पवित्र, पाक और पूज्य', 'Sacred, pure and holy'],
  ['م', 'girl', 'ماریہ', 'मारिया', 'Maria', 'پاکیزہ اور سفید موتی (حضرت ماریہ قبطیہؓ)', 'पवित्र और उज्ज्वल (हज़रत मारिया रज़ि.)', 'Pure, bright and serene'],
  ['م', 'girl', 'مسرت', 'मुसर्रत', 'Musarrat', 'خوشی، مسرت اور شادمانی', 'खुशी, आनंद और प्रसन्नता', 'Happiness, delight and joy'],

  // ───────── ن (Noon) ─────────
  ['ن', 'boy', 'نعمان', 'नोमान', 'Noman', 'اللہ کی نعمت، سرخ پھول (امام ابو حنیفہ رح. کا نام)', 'अल्लाह की नेमत (इमाम अबू हनीफ़ा का नाम)', 'Blessing of Allah; name of Imam Abu Hanifa'],
  ['ن', 'boy', 'نوح', 'नूह', 'Nuh', 'سکون و راحت، اللہ کے عظیم نبی حضرت نوحؑ', 'शांति और सुकून, हज़रत नूह (अ.स.)', 'Rest, comfort; Prophet Nuh (AS)'],
  ['ن', 'boy', 'ناصر', 'नासिर', 'Nasir', 'مددگار، حمایتی اور نصرت کرنے والا', 'मददगार, सहायक और रक्षक', 'Helper, supporter and protector'],
  ['ن', 'boy', 'نبیل', 'नबील', 'Nabeel', 'شریف، نجیب اور ذہین', 'शरीफ़, कुलीन और बुद्धिमान', 'Noble, honorable and intelligent'],
  ['ن', 'boy', 'نعیم', 'नईम', 'Naeem', 'نعمت، راحت اور سکون (جنت النعیم)', 'नेमत, सुख और शांति (जन्नतुल नईम)', 'Blessing, ease and comfort of Paradise'],
  ['ن', 'boy', 'نوید', 'नवीद', 'Naveed', 'خوشخبری، اچھا اور مبارک پیغام', 'शुभ समाचार, खुशी का पैग़ाम', 'Good news, glad tidings'],
  ['ن', 'boy', 'ندیم', 'नदीम', 'Nadeem', 'اچھا ساتھی، مخلص دوست', 'अच्छा साथी, सच्चा मित्र', 'Sincere companion and friend'],
  ['ن', 'boy', 'نفیس', 'नफ़ीस', 'Nafees', 'پاکیزہ، عمدہ اور قیمتی', 'उत्तम, शुद्ध और अनमोल', 'Refined, precious and pure'],
  ['ن', 'boy', 'نجم', 'नज्म', 'Najam', 'روشن ستارہ، چمکتا ہوا', 'चमकता हुआ तारा', 'Shining star'],
  ['ن', 'girl', 'نور', 'नूर', 'Noor', 'روشنی، الٰہی نور اور چمک', 'प्रकाश, ईश्वरीय नूर और चमक', 'Divine light, radiance'],
  ['ن', 'girl', 'نورین', 'नूरीन', 'Noreen', 'نورانی، دوہری روشنی والی', 'नूरानी, अत्यंत प्रकाशमान', 'Luminous, radiant'],
  ['ن', 'girl', 'نمرہ', 'निमरा', 'Nimra', 'پاک صاف پانی، عرفات کی بابرکت مسجد', 'निर्मल जल, अराफ़ात की पाक मस्जिद', 'Pure water; blessed Masjid Namirah'],
  ['ن', 'girl', 'نایاب', 'नायाब', 'Nayab', 'بے مثال، نایاب اور انمول', 'अद्वितीय, दुर्लभ और अनमोल', 'Rare, precious and matchless'],
  ['ن', 'girl', 'نادیہ', 'नादिया', 'Nadia', 'خیر کی طرف بلانے والی، شبنم جیسی تازہ', 'भलाई की पुकार, ओस जैसी ताज़ा', 'Caller to goodness; fresh as dew'],
  ['ن', 'girl', 'نائلہ', 'नायला', 'Naila', 'کامیابی اور انعام پانے والی', 'सफलता और इनाम पाने वाली', 'Achiever, successful'],
  ['ن', 'girl', 'نجمہ', 'नजमा', 'Najma', 'چمکتا ہوا روشن ستارہ', 'चमकता हुआ उज्ज्वल तारा', 'Bright star'],
  ['ن', 'girl', 'نفیسہ', 'नफ़ीसा', 'Nafeesa', 'قیمتی، پاکیزہ اور نازک مزاج', 'अनमोल, पवित्र और सौम्य', 'Precious, refined and gem-like'],
  ['ن', 'girl', 'ندا', 'निदा', 'Nida', 'پیاری آواز، خیر کی پکار', 'मधुर आवाज़, भलाई की पुकार', 'Call, gentle voice'],
  ['ن', 'girl', 'نوشین', 'नौशीन', 'Nosheen', 'میٹھی، خوشگوار اور پیاری', 'मधुर, सुखद और प्यारी', 'Sweet, pleasant and charming'],
  ['ن', 'girl', 'نسرین', 'नसरीन', 'Nasreen', 'جنگلی سفید گلاب، خوشبودار', 'सफ़ेद गुलाब, सुगंधित', 'Wild white rose'],

  // ───────── و (Wao) ─────────
  ['و', 'boy', 'ولید', 'वलीद', 'Waleed', 'نوزائیدہ، تروتازہ اور بابرکت', 'नवजात, ताज़ा और बरकत वाला', 'Newborn, fresh and blessed'],
  ['و', 'boy', 'وقاص', 'वक़्क़ास', 'Waqas', 'بہادر، جرات مند اور سپاہی', 'बहादुर, साहसी और योद्धा', 'Brave warrior, resolute'],
  ['و', 'boy', 'وسیم', 'वसीम', 'Waseem', 'خوبصورت، حسین اور خوش رو', 'सुंदर, आकर्षक और सौम्य', 'Handsome, graceful'],
  ['و', 'boy', 'وقار', 'वक़ार', 'Waqar', 'عزت، سنجیدگی اور عظمت', 'सम्मान, गरिमा और गौरव', 'Dignity, majesty and poise'],
  ['و', 'boy', 'وحید', 'वहीद', 'Waheed', 'یکتا، بے مثال اور منفرد', 'अद्वितीय, बेमिसाल और अनोखा', 'Unique, matchless'],
  ['و', 'boy', 'واصف', 'वासिफ़', 'Wasif', 'خوبیاں بیان کرنے والا، قابلِ تعریف', 'गुणवान, प्रशंसनीय', 'One who praises virtues'],
  ['و', 'boy', 'وہاب', 'वहाब', 'Wahab', 'سخی، عطا کرنے والا', 'उदार, दानशील', 'Generous giver'],
  ['و', 'girl', 'وردہ', 'वरदा', 'Warda', 'گلاب کا خوبصورت پھول', 'गुलाब का सुंदर फूल', 'Rose blossom'],
  ['و', 'girl', 'وانیہ', 'वानिया', 'Wania', 'اللہ کا خوبصورت تحفہ، نرم ہوا', 'अल्लाह का सुंदर उपहार, कोमल पवन', 'Gracious gift of Allah'],
  ['و', 'girl', 'وجیہہ', 'वजीहा', 'Wajiha', 'باوقار، حسین اور عزت دار', 'सम्मानित, सुंदर और गरिमामयी', 'Dignified, noble and radiant'],
  ['و', 'girl', 'وفا', 'वफ़ा', 'Wafa', 'وفاداری، سچائی اور عہد کی پابندی', 'वफ़ादारी, सच्चाई और निष्ठा', 'Loyalty, faithfulness and devotion'],
  ['و', 'girl', 'وحیدہ', 'वहीदा', 'Waheeda', 'یکتا، نایاب اور بے مثال', 'अद्वितीय, अनमोल और बेमिसाल', 'Unique, one of a kind'],
  ['و', 'girl', 'وسیمہ', 'वसीमा', 'Waseema', 'خوبصورت، حسین اور خوش شکل', 'सुंदर, आकर्षक और मनोहर', 'Graceful, charming and pretty'],

  // ───────── ہ (Chhoti Hey) ─────────
  ['ہ', 'boy', 'ہارون', 'हारून', 'Haroon', 'بلند پہاڑ، مضبوط رہنما (اللہ کے پیغمبر)', 'ऊँचा पर्वत, मज़बूत नेता (अल्लाह के नबी)', 'Lofty mountain, noble leader; Prophet Haroon (AS)'],
  ['ہ', 'boy', 'ہاشم', 'हाशिम', 'Hashim', 'سخی، مہمان نواز (حضور ﷺ کے پر دادا)', 'उदार, मेहमाननवाज़ (हुज़ूर ﷺ के पूर्वज)', 'Generous host; noble ancestor of Prophet ﷺ'],
  ['ہ', 'boy', 'ہادی', 'हादी', 'Hadi', 'سیدھا راستہ دکھانے والا، رہنما', 'सही राह दिखाने वाला, मार्गदर्शक', 'Guide to righteousness'],
  ['ہ', 'boy', 'ہلال', 'हिलाल', 'Hilal', 'پہلی تاریخ کا چاند، نئی روشنی', 'पहली तारीख़ का चाँद, नई शुरुआत', 'Crescent moon, new light'],
  ['ہ', 'boy', 'ہشام', 'हिशाम', 'Hisham', 'سخی، فیاض اور بلند حوصلہ', 'उदार, दानी और ऊँचे हौसले वाला', 'Generous, magnanimous'],
  ['ہ', 'boy', 'ہمایوں', 'हुमायूँ', 'Humayun', 'مبارک، خوش بخت اور باوقار', 'मुबारक, सौभाग्यशाली और सम्मानित', 'Blessed, auspicious and royal'],
  ['ہ', 'girl', 'ہاجرہ', 'हाजरा', 'Hajra', 'ہجرت کرنے والی، صابر (حضرت اسماعیلؑ کی والدہ)', 'धैर्यवान, महान (हज़रत इस्माईल की वालिदा)', 'Steadfast; revered mother of Prophet Ismail (AS)'],
  ['ہ', 'girl', 'ہانیہ', 'हानिया', 'Hania', 'خوش حال، پرسکون اور مطمئن', 'खुशहाल, शांत और संतुष्ट', 'Happy, pleased and content'],
  ['ہ', 'girl', 'ہدیٰ', 'हुदा', 'Huda', 'سیدھی راہ، اللہ کی ہدایت', 'सही राह, अल्लाह का मार्गदर्शन', 'Right guidance'],
  ['ہ', 'girl', 'ہبہ', 'हिबा', 'Hiba', 'اللہ کا خاص تحفہ اور عطیہ', 'अल्लाह का ख़ास उपहार और देन', 'Gift and blessing from Allah'],
  ['ہ', 'girl', 'ہادیہ', 'हादिया', 'Hadia', 'نیکی کی راہ دکھانے والی، تحفہ', 'नेकी की राह दिखाने वाली, उपहार', 'Guide to righteousness; gift'],
  ['ہ', 'girl', 'ہما', 'हुमा', 'Huma', 'خوش بختی اور کامیابی کا پرندہ', 'सौभाग्य और सफलता का प्रतीक', 'Bird of paradise; symbol of good fortune'],
  ['ہ', 'girl', 'ہالہ', 'हाला', 'Hala', 'چاند کے گرد نور کا ہالہ', 'चाँद के चारों ओर प्रकाश का घेरा', 'Luminous halo around the moon'],

  // ───────── ی (Yaa) ─────────
  ['ی', 'boy', 'یوسف', 'यूसुफ़', 'Yusuf', 'اللہ برکت میں اضافہ کرے (حسین ترین پیغمبر)', 'अल्लाह बरकत बढ़ाए (हज़रत यूसुफ़ अ.स.)', 'Allah increases in goodness; Prophet Yusuf (AS)'],
  ['ی', 'boy', 'یونس', 'यूनुस', 'Yunus', 'محبت اور امن کی علامت (اللہ کے جلیل القدر نبی)', 'प्रेम और शांति के प्रतीक (हज़रत यूनुस अ.स.)', 'Dove of peace; Prophet Yunus (AS)'],
  ['ی', 'boy', 'یحییٰ', 'यहया', 'Yahya', 'زندہ دل، بابرکت (اللہ کے برگزیدہ نبی)', 'जीवंत, बरकत वाले (हज़रत यहया अ.स.)', 'Alive, compassionate; Prophet Yahya (AS)'],
  ['ی', 'boy', 'یعقوب', 'याक़ूब', 'Yaqub', 'ثابت قدم، اللہ کے عظیم پیغمبر', 'दृढ़ निश्चयी, अल्लाह के महान पैग़ंबर', 'Steadfast follower; Prophet Yaqub (AS)'],
  ['ی', 'boy', 'یاسین', 'यासीन', 'Yasin', 'قرآنِ مجید کا دل، حضور ﷺ کا مبارک نام', 'क़ुरआन का दिल, हुज़ूर ﷺ का पाक नाम', 'Heart of the Quran; noble title of Prophet ﷺ'],
  ['ی', 'boy', 'یاسر', 'यासिर', 'Yasir', 'آسانی پیدا کرنے والا، خوش حال (صحابی کا نام)', 'आसानी देने वाला, समृद्ध (सहाबी)', 'Ease, wealth and gentle; companion Yasir (RA)'],
  ['ی', 'boy', 'یزدان', 'यज़दान', 'Yazdan', 'رحم دل، مہربان اور نیک', 'दयालु, करुणामय और नेक', 'Merciful, kind and benevolent'],
  ['ی', 'boy', 'یمین', 'यमीन', 'Yameen', 'مبارک، بابرکت اور دائیں ہاتھ والا', 'मुबारक, बरकत वाला और शुभ', 'Blessed, auspicious and righteous'],
  ['ی', 'girl', 'یاسمین', 'यासमीन', 'Yasmeen', 'چنبیلی کا سفید خوشبودار پھول', 'चमेली का सफ़ेद सुगंधित फूल', 'Fragrant white jasmine flower'],
  ['ی', 'girl', 'یسرا', 'युसरा', 'Yusra', 'آسانی، راحت اور خوشحالی (قرآنی لفظ)', 'आसानी, सुख और समृद्धि (क़ुरआनी शब्द)', 'Ease, prosperity and comfort'],
  ['ی', 'girl', 'یمنیٰ', 'युमना', 'Yumna', 'بابرکت، خوش نصیب اور کامیاب', 'बरकत वाली, सौभाग्यशाली और सफल', 'Blessed, fortunate and auspicious'],
  ['ی', 'girl', 'یشفع', 'यशफ़ा', 'Yashfa', 'شفاعت اور بھلائی کرنے والی', 'सिफ़ारिश और भलाई करने वाली', 'Intercessor, bringer of goodness'],
  ['ی', 'girl', 'یاقوت', 'याक़ूत', 'Yaqoot', 'قیمتی اور نایاب لعل موتی', 'क़ीमती और दुर्लभ रत्न', 'Precious ruby gemstone'],
  ['ی', 'girl', 'یقین', 'यक़ीन', 'Yaqeen', 'پختہ ایمان، سچا بھروسہ', 'अटूट विश्वास, सच्चा ईमान', 'Certainty, steadfast faith'],
];

const HURF_ORDER_MAP = new Map<string, number>(
  HUROOF_TAHAJJI.map((h, i) => [h.letter, i])
);

function buildUnifiedIslamicNames(): IslamicBabyName[] {
  const combined: RawNameTuple[] = [
    ...RAW_ISLAMIC_NAMES,
    ...EXTRA_BOYS_NAMES_PART_1,
    ...EXTRA_BOYS_NAMES_PART_2,
    ...EXTRA_GIRLS_NAMES_PART_1,
    ...EXTRA_GIRLS_NAMES_PART_2,
  ];

  const seenUrdu = new Set<string>();
  const seenEnglish = new Set<string>();
  const uniqueRows: RawNameTuple[] = [];

  for (const row of combined) {
    const [rawLetter, gender, urdu, hindi, english] = row;
    const letter = normalizeHurfChar(rawLetter);
    const urKey = `${gender}:${urdu.trim().replace(/\s+/g, ' ')}`;
    const enKey = `${gender}:${english.trim().toLowerCase().replace(/[^a-z0-9]+/g, '')}`;
    if (seenUrdu.has(urKey) || seenEnglish.has(enKey)) continue;
    seenUrdu.add(urKey);
    seenEnglish.add(enKey);
    uniqueRows.push([letter, gender, urdu.trim(), hindi.trim(), english.trim(), row[5], row[6], row[7]]);
  }

  // Sort cleanly by canonical Urdu Huroof-e-Tahajji order (ا to ی), preserving curated order within each letter
  uniqueRows.sort((a, b) => {
    const orderA = HURF_ORDER_MAP.get(a[0]) ?? 999;
    const orderB = HURF_ORDER_MAP.get(b[0]) ?? 999;
    if (orderA !== orderB) return orderA - orderB;
    if (a[1] !== b[1]) return a[1] === 'boy' ? -1 : 1;
    return 0;
  });

  return uniqueRows.map(([letter, gender, urdu, hindi, english, ur, hi, en], idx) => ({
    id: `name_${idx + 1}_${english.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    letter,
    gender,
    urdu,
    hindi,
    english,
    meaning: { ur, hi, en },
  }));
}

export const ISLAMIC_BABY_NAMES: IslamicBabyName[] = buildUnifiedIslamicNames();
