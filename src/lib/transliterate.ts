/**
 * Intelligent Multilingual Transliteration & Translation Utility
 * Supports bi-directional script conversion between Urdu (Perso-Arabic), Hindi (Devanagari), and English (Latin)
 * Designed for Islamic names, South Asian naming conventions, mosque terminology, and accounting records.
 */

export type TargetLanguage = 'ur' | 'hi' | 'en';

// Comprehensive dictionary for high-frequency names, honorifics, titles, and accounting categories
interface NameMapping {
  ur: string;
  hi: string;
  en: string;
}

const COMMON_TERMS_DICTIONARY: NameMapping[] = [
  // Titles & Honorifics
  { ur: 'حاجی', hi: 'हाजी', en: 'Haji' },
  { ur: 'مولانا', hi: 'मौलाना', en: 'Maulana' },
  { ur: 'قاری', hi: 'क़ारी', en: 'Qari' },
  { ur: 'حافظ', hi: 'हाफ़िज़', en: 'Hafiz' },
  { ur: 'مفتی', hi: 'मुफ़्ती', en: 'Mufti' },
  { ur: 'ڈاکٹر', hi: 'डॉक्टर', en: 'Doctor' },
  { ur: 'ماسٹر', hi: 'मास्टर', en: 'Master' },
  { ur: 'چوہدری', hi: 'चौधरी', en: 'Chaudhary' },
  { ur: 'شیخ', hi: 'शेख़', en: 'Sheikh' },
  { ur: 'سید', hi: 'सैयद', en: 'Syed' },
  { ur: 'خان', hi: 'ख़ान', en: 'Khan' },
  { ur: 'پٹھان', hi: 'पठान', en: 'Pathan' },
  { ur: 'انصاری', hi: 'अंसारी', en: 'Ansari' },
  { ur: 'صدیقی', hi: 'सिद्दीक़ी', en: 'Siddiqui' },
  { ur: 'عثمانی', hi: 'उस्मानी', en: 'Usmani' },
  { ur: 'فاروقی', hi: 'फ़ारूक़ी', en: 'Farooqui' },
  { ur: 'قریشی', hi: 'कुरैशी', en: 'Qureshi' },
  { ur: 'شاہ', hi: 'शाह', en: 'Shah' },
  { ur: 'میر', hi: 'मीर', en: 'Mir' },
  { ur: 'بیگم', hi: 'बेगम', en: 'Begum' },
  { ur: 'مرحوم', hi: 'मरहूम', en: 'Late' },
  { ur: 'مرحومہ', hi: 'मरहूमा', en: 'Late' },
  { ur: 'صاحب', hi: 'साहब', en: 'Sahab' },
  { ur: 'بابو', hi: 'बाबू', en: 'Babu' },
  { ur: 'بھائی', hi: 'भाई', en: 'Bhai' },

  // Islamic and Common Names
  { ur: 'محمد', hi: 'मोहम्मद', en: 'Mohammad' },
  { ur: 'احمد', hi: 'अहमद', en: 'Ahmad' },
  { ur: 'علی', hi: 'अली', en: 'Ali' },
  { ur: 'حسن', hi: 'हसन', en: 'Hasan' },
  { ur: 'حسین', hi: 'हुसैन', en: 'Husain' },
  { ur: 'عبد اللہ', hi: 'अब्दुल्लाह', en: 'Abdullah' },
  { ur: 'عبداللہ', hi: 'अब्दुल्लाह', en: 'Abdullah' },
  { ur: 'عبد الرحمن', hi: 'अब्दुल रहमान', en: 'Abdul Rahman' },
  { ur: 'عبدالرحمن', hi: 'अब्दुल रहमान', en: 'Abdul Rahman' },
  { ur: 'عبد الرحیم', hi: 'अब्दुल रहीम', en: 'Abdul Raheem' },
  { ur: 'عبد الکریم', hi: 'अब्दुल करीम', en: 'Abdul Kareem' },
  { ur: 'عبد الخالق', hi: 'अब्दुल ख़ालिक़', en: 'Abdul Khaliq' },
  { ur: 'عبد المجید', hi: 'अब्दुल मजीद', en: 'Abdul Majeed' },
  { ur: 'عبد الحمید', hi: 'अब्दुल हमीद', en: 'Abdul Hameed' },
  { ur: 'عبد الرشید', hi: 'अब्दुल रशीद', en: 'Abdul Rasheed' },
  { ur: 'عبد الواحد', hi: 'अब्दुल वाहिद', en: 'Abdul Wahid' },
  { ur: 'عبد الجبار', hi: 'अब्दुल जब्बार', en: 'Abdul Jabbar' },
  { ur: 'عبد الغفار', hi: 'अब्दुल ग़फ़्फ़ार', en: 'Abdul Ghaffar' },
  { ur: 'عبد الغفور', hi: 'अब्दुल ग़फ़ूर', en: 'Abdul Ghafoor' },
  { ur: 'عبد القادر', hi: 'अब्दुल क़ादिर', en: 'Abdul Qadir' },
  { ur: 'عبد الصمد', hi: 'अब्दुल समद', en: 'Abdul Samad' },
  { ur: 'عبد الرزاق', hi: 'अब्दुल रज़्ज़ाक़', en: 'Abdul Razzaq' },
  { ur: 'ابراہیم', hi: 'इब्राहिम', en: 'Ibrahim' },
  { ur: 'اسماعیل', hi: 'इस्माईल', en: 'Ismail' },
  { ur: 'اسحاق', hi: 'इसहाक़', en: 'Ishaq' },
  { ur: 'یعقوب', hi: 'याक़ूब', en: 'Yaqoob' },
  { ur: 'یوسف', hi: 'यूसुफ़', en: 'Yusuf' },
  { ur: 'یونس', hi: 'यूनुस', en: 'Yunus' },
  { ur: 'ایوب', hi: 'अय्यूब', en: 'Ayyub' },
  { ur: 'داؤد', hi: 'दाऊद', en: 'Dawood' },
  { ur: 'سلیمان', hi: 'सुलेमान', en: 'Suleman' },
  { ur: 'موسیٰ', hi: 'मूसा', en: 'Musa' },
  { ur: 'عیسیٰ', hi: 'ईसा', en: 'Isa' },
  { ur: 'ہارون', hi: 'हारून', en: 'Haroon' },
  { ur: 'یحییٰ', hi: 'यह्या', en: 'Yahya' },
  { ur: 'زکریا', hi: 'ज़करिया', en: 'Zakariya' },
  { ur: 'بلال', hi: 'बिलाल', en: 'Bilal' },
  { ur: 'عمر', hi: 'उमर', en: 'Umar' },
  { ur: 'عثمان', hi: 'उस्मान', en: 'Usman' },
  { ur: 'ابوبکر', hi: 'अबू बकर', en: 'Abu Bakr' },
  { ur: 'ابو بکر', hi: 'अबू बकर', en: 'Abu Bakr' },
  { ur: 'خالد', hi: 'ख़ालिद', en: 'Khalid' },
  { ur: 'طارق', hi: 'तारिक़', en: 'Tariq' },
  { ur: 'سلمان', hi: 'सलमान', en: 'Salman' },
  { ur: 'عرفان', hi: 'इरफ़ान', en: 'Irfan' },
  { ur: 'عمران', hi: 'इमरान', en: 'Imran' },
  { ur: 'رضوان', hi: 'रिज़वान', en: 'Rizwan' },
  { ur: 'کامران', hi: 'कामरान', en: 'Kamran' },
  { ur: 'ارشد', hi: 'अरशद', en: 'Arshad' },
  { ur: 'راشد', hi: 'राशिद', en: 'Rashid' },
  { ur: 'ساجد', hi: 'साजिद', en: 'Sajid' },
  { ur: 'ماجد', hi: 'माजिद', en: 'Majid' },
  { ur: 'شاہد', hi: 'शाहिद', en: 'Shahid' },
  { ur: 'زاہد', hi: 'ज़ाहिद', en: 'Zahid' },
  { ur: 'عابد', hi: 'आबिद', en: 'Abid' },
  { ur: 'طاہر', hi: 'ताहिर', en: 'Tahir' },
  { ur: 'ناصر', hi: 'नासिर', en: 'Nasir' },
  { ur: 'منصور', hi: 'मंसूर', en: 'Mansoor' },
  { ur: 'مقصود', hi: 'मक़सूद', en: 'Maqsood' },
  { ur: 'محمود', hi: 'महमूद', en: 'Mehmood' },
  { ur: 'مسعود', hi: 'मसूद', en: 'Masood' },
  { ur: 'شفیق', hi: 'शफ़ीक़', en: 'Shafiq' },
  { ur: 'رفیق', hi: 'रफ़ीक़', en: 'Rafiq' },
  { ur: 'توفیق', hi: 'तौफ़ीक़', en: 'Taufiq' },
  { ur: 'صادق', hi: 'सादिक़', en: 'Sadiq' },
  { ur: 'فاروق', hi: 'फ़ारूक़', en: 'Farooq' },
  { ur: 'زبیر', hi: 'ज़ुबैर', en: 'Zubair' },
  { ur: 'عمیر', hi: 'उमैर', en: 'Umair' },
  { ur: 'سهیل', hi: 'सुहैल', en: 'Suhail' },
  { ur: 'سہیل', hi: 'सुहैल', en: 'Suhail' },
  { ur: 'نوید', hi: 'नवेद', en: 'Naved' },
  { ur: 'جاوید', hi: 'जावेद', en: 'Javed' },
  { ur: 'ندیم', hi: 'नदीम', en: 'Nadeem' },
  { ur: 'نعیم', hi: 'नईम', en: 'Naeem' },
  { ur: 'وسیم', hi: 'वसीम', en: 'Waseem' },
  { ur: 'عظیم', hi: 'अज़ीम', en: 'Azeem' },
  { ur: 'کلیم', hi: 'कलीम', en: 'Kaleem' },
  { ur: 'رحیم', hi: 'रहीम', en: 'Raheem' },
  { ur: 'کریم', hi: 'करीम', en: 'Kareem' },
  { ur: 'حلیم', hi: 'हलीम', en: 'Haleem' },
  { ur: 'عالم', hi: 'आलम', en: 'Alam' },
  { ur: 'اقبال', hi: 'इक़बाल', en: 'Iqbal' },
  { ur: 'اختر', hi: 'अख़्तर', en: 'Akhtar' },
  { ur: 'اصغر', hi: 'असग़र', en: 'Asghar' },
  { ur: 'اکبر', hi: 'अकबर', en: 'Akbar' },
  { ur: 'امجد', hi: 'अमजद', en: 'Amjad' },
  { ur: 'असलम', hi: 'असलम', en: 'Aslam' },
  { ur: 'اسلم', hi: 'असलम', en: 'Aslam' },
  { ur: 'اکرم', hi: 'अकरम', en: 'Akram' },
  { ur: 'اشرف', hi: 'अशरफ़', en: 'Ashraf' },
  { ur: 'افضل', hi: 'अफ़ज़ल', en: 'Afzal' },
  { ur: 'الطاف', hi: 'अलताफ़', en: 'Altaf' },
  { ur: 'احسن', hi: 'अहसन', en: 'Ahsan' },
  { ur: 'ارشاد', hi: 'इरशाद', en: 'Irshad' },
  { ur: 'اعجاز', hi: 'एजाज़', en: 'Aijaz' },
  { ur: 'امتیاز', hi: 'इम्तियाज़', en: 'Imtiaz' },
  { ur: 'مشتاق', hi: 'मुश्ताक़', en: 'Mushtaq' },
  { ur: 'مختار', hi: 'मुख़्तार', en: 'Mukhtar' },
  { ur: 'ممتاز', hi: 'मुमताज़', en: 'Mumtaz' },
  { ur: 'افتخار', hi: 'इफ़्तिख़ार', en: 'Iftikhar' },
  { ur: 'اشتیاق', hi: 'इश्तियाक़', en: 'Ishtiaq' },
  { ur: 'شہزاد', hi: 'शहज़ाद', en: 'Shahzad' },
  { ur: 'دلشاد', hi: 'दिलशाद', en: 'Dilshad' },
  { ur: 'نوشاد', hi: 'नौशाद', en: 'Naushad' },
  { ur: 'ارمان', hi: 'अरमान', en: 'Arman' },
  { ur: 'ریحان', hi: 'रेहान', en: 'Rehan' },
  { ur: 'فرحان', hi: 'फ़रहान', en: 'Farhan' },
  { ur: 'فیضان', hi: 'फ़ैज़ान', en: 'Faizan' },
  { ur: 'شیر خان', hi: 'शेर ख़ान', en: 'Sher Khan' },
  { ur: 'گلزار', hi: 'गुलज़ार', en: 'Gulzar' },
  { ur: 'بشیر', hi: 'बशीर', en: 'Basheer' },
  { ur: 'نذیر', hi: 'नज़ीर', en: 'Nazeer' },
  { ur: 'منیر', hi: 'मुनीर', en: 'Muneer' },
  { ur: 'ظہیر', hi: 'ज़हीर', en: 'Zaheer' },
  { ur: 'شبیر', hi: 'शब्बीर', en: 'Shabbir' },
  { ur: 'تنویر', hi: 'तनवीर', en: 'Tanveer' },
  { ur: 'شکیل', hi: 'शकील', en: 'Shakeel' },
  { ur: 'جمیل', hi: 'जमील', en: 'Jameel' },
  { ur: 'خلیل', hi: 'ख़लील', en: 'Khaleel' },
  { ur: 'عقیل', hi: 'अक़ील', en: 'Aqeel' },
  { ur: 'شفیع', hi: 'शफ़ीई', en: 'Shafi' },
  { ur: 'شمس', hi: 'शम्स', en: 'Shams' },
  { ur: 'قمر', hi: 'क़मर', en: 'Qamar' },
  { ur: 'ضیاء', hi: 'ज़िया', en: 'Zia' },
  { ur: 'نور', hi: 'नूर', en: 'Noor' },
  { ur: 'سراج', hi: 'सिराज', en: 'Siraj' },
  { ur: 'معراج', hi: 'मेराज', en: 'Meraj' },
  { ur: 'شمیم', hi: 'शमीम', en: 'Shamim' },
  { ur: 'نسیم', hi: 'नसीम', en: 'Naseem' },
  { ur: 'سلیم', hi: 'सलीम', en: 'Saleem' },
  { ur: 'علیم', hi: 'अलीम', en: 'Aleem' },
  { ur: 'فہیم', hi: 'फ़हीम', en: 'Faheem' },
  { ur: 'رحمان', hi: 'रहमान', en: 'Rahman' },
  { ur: 'سبحان', hi: 'सुब्हान', en: 'Subhan' },
  { ur: 'فرقان', hi: 'फ़ुरक़ान', en: 'Furqan' },
  { ur: 'عدنان', hi: 'अदनान', en: 'Adnan' },
  { ur: 'سفیان', hi: 'सुफ़ियान', en: 'Sufiyan' },
  { ur: 'حسان', hi: 'हस्सान', en: 'Hassan' },
  { ur: 'احسان', hi: 'एहसान', en: 'Ehsan' },
  { ur: 'انیس', hi: 'अनीस', en: 'Anees' },
  { ur: 'نفیس', hi: 'नफ़ीस', en: 'Nafees' },
  { ur: 'رئیس', hi: 'रईस', en: 'Raees' },
  { ur: 'اویس', hi: 'उवैस', en: 'Owais' },
  { ur: 'قاسم', hi: 'क़ासिम', en: 'Qasim' },
  { ur: 'ہاشم', hi: 'हाशिम', en: 'Hashim' },
  { ur: 'عاصم', hi: 'आसिम', en: 'Asim' },
  { ur: 'ناظم', hi: 'नाज़िम', en: 'Nazim' },
  { ur: 'کاظم', hi: 'काज़िम', en: 'Kazim' },
  { ur: 'حبیب', hi: 'हबीब', en: 'Habeeb' },
  { ur: 'مجیب', hi: 'मुजीब', en: 'Mujeeb' },
  { ur: 'شعیب', hi: 'शुऐब', en: 'Shoaib' },
  { ur: 'سعید', hi: 'सईद', en: 'Saeed' },
  { ur: 'وحید', hi: 'वहीद', en: 'Waheed' },
  { ur: 'حمید', hi: 'हमीद', en: 'Hameed' },
  { ur: 'مجید', hi: 'मजीद', en: 'Majeed' },
  { ur: 'رشید', hi: 'रशीद', en: 'Rasheed' },
  { ur: 'فرید', hi: 'फ़रीद', en: 'Fareed' },
  { ur: 'پرویز', hi: 'परवेज़', en: 'Parvez' },
  { ur: 'شہناز', hi: 'शहनाज़', en: 'Shahnaz' },
  { ur: 'فاطمہ', hi: 'फ़ातिमा', en: 'Fatima' },
  { ur: 'عائشہ', hi: 'आयशा', en: 'Ayesha' },
  { ur: 'خدیجہ', hi: 'ख़दीजा', en: 'Khadija' },
  { ur: 'زینب', hi: 'ज़ैनब', en: 'Zainab' },
  { ur: 'مریم', hi: 'मरियम', en: 'Maryam' },
  { ur: 'آمنہ', hi: 'आमिना', en: 'Amina' },
  { ur: 'مسجد کمیٹی', hi: 'मस्जिद कमेटी', en: 'Mosque Committee' },
  { ur: 'جامع مسجد', hi: 'जामा मस्जिद', en: 'Jama Masjid' },
  { ur: 'ڈہرپور', hi: 'डहरपुर', en: 'Daharpur' },
  { ur: 'معاونین', hi: 'मुआविनीन', en: 'Muawineen' },
  { ur: 'خزانچی', hi: 'ख़ज़ांची', en: 'Treasurer' },
  { ur: 'صدر', hi: 'सदर', en: 'President' },
  { ur: 'نائب صدر', hi: 'उपाध्यक्ष', en: 'Vice President' },
  { ur: 'سیکریٹری', hi: 'सचिव', en: 'Secretary' },
  { ur: 'ممبر', hi: 'सदस्य', en: 'Member' },
  { ur: 'امام صاحب', hi: 'इमाम साहब', en: 'Imam Sahib' },
  { ur: 'مؤذن صاحب', hi: 'मुअज़्ज़िन साहब', en: 'Muezzin Sahib' },
  { ur: 'دکان', hi: 'दुकान', en: 'Shop' },
  { ur: 'راشن', hi: 'राशन', en: 'Ration' },
  { ur: 'ہارڈ ویئر', hi: 'हार्डवेयर', en: 'Hardware' },
  { ur: 'الیکٹرک', hi: 'इलेक्ट्रिक', en: 'Electric' },

  // Accounting & Transaction Category terms
  { ur: 'امام صاحب کا مشاہرہ', hi: 'इमाम साहब का मानदेय', en: 'Imam Honorarium' },
  { ur: 'مؤذن صاحب کا مشاہرہ', hi: 'मुअज़्ज़िन साहब का मानदेय', en: 'Muezzin Honorarium' },
  { ur: 'بجلی کا بل', hi: 'बिजली का बिल', en: 'Electricity Bill' },
  { ur: 'پانی اور پلمبنگ', hi: 'पानी व प्लंबिंग', en: 'Water & Plumbing' },
  { ur: 'صفائی ستھرائی', hi: 'साफ़-सफ़ाई', en: 'Cleaning & Maintenance' },
  { ur: 'رنگ و روغن', hi: 'रंगाई व पुताई', en: 'Painting & Repairs' },
  { ur: 'تعمیراتی چندہ', hi: 'निर्माण चंदा', en: 'Construction Donation' },
  { ur: 'جمعہ چندہ بکس', hi: 'जुमा चंदा पेटी', en: 'Friday Collection Box' },
  { ur: 'عام عطیہ', hi: 'सामान्य दान', en: 'General Donation' },
  { ur: 'معاونین کا ماہانہ تعاون', hi: 'मुआविनीन मासिक सहयोग', en: 'Muawineen Monthly Pledge' },
  { ur: 'زکوٰۃ فنڈ', hi: 'ज़कात फ़ंड', en: 'Zakat Fund' },
  { ur: 'نفلی صدقات', hi: 'सदक़ात', en: 'Sadaqah' },
  { ur: 'قالین اور صفیں', hi: 'क़ालीन व सफ़ें', en: 'Carpets & Mats' },
  { ur: 'ساؤنڈ سسٹم اور مائیک', hi: 'साउंड सिस्टम व माइक', en: 'Sound System & Mic' },
  { ur: 'جنریٹر اور ڈیزل', hi: 'जनरेटर व डीज़ल', en: 'Generator & Diesel' },
  { ur: 'افطار و سحری', hi: 'इफ़्तार व सेहरी', en: 'Iftar & Ramadan' },
  { ur: 'متفرق اخراجات', hi: 'विविध ख़र्च', en: 'Miscellaneous Expense' },
  { ur: 'دیگر آمدنی', hi: 'अन्य आय', en: 'Other Income' },
  { ur: 'نقد', hi: 'नक़द', en: 'Cash' },
  { ur: 'آن لائن', hi: 'ऑनलाइन', en: 'Online UPI' },
  { ur: 'چیک', hi: 'चेक', en: 'Cheque' },
  { ur: 'بینک ٹرانسفر', hi: 'बैंक ट्रांसफर', en: 'Bank Transfer' }
];

// Helper to determine the dominant script of a text string
export function detectScript(text: string): 'ur' | 'hi' | 'en' {
  if (!text) return 'en';
  // Perso-Arabic range: \u0600-\u06FF, \u0750-\u077F, \uFB50-\uFDFF, \uFE70-\uFEFF
  const urduMatches = text.match(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g);
  // Devanagari range: \u0900-\u097F
  const hindiMatches = text.match(/[\u0900-\u097F]/g);

  const urCount = urduMatches ? urduMatches.length : 0;
  const hiCount = hindiMatches ? hindiMatches.length : 0;

  if (urCount > hiCount && urCount > 0) return 'ur';
  if (hiCount > urCount && hiCount > 0) return 'hi';
  return 'en';
}

// Urdu character to Hindi / English phonetic mappings
const URDU_CHAR_MAP: Record<string, { hi: string; en: string }> = {
  'ا': { hi: 'अ', en: 'a' },
  'آ': { hi: 'आ', en: 'aa' },
  'ب': { hi: 'ब', en: 'b' },
  'پ': { hi: 'प', en: 'p' },
  'ت': { hi: 'त', en: 't' },
  'ٹ': { hi: 'ट', en: 't' },
  'ث': { hi: 'स', en: 's' },
  'ج': { hi: 'ज', en: 'j' },
  'چ': { hi: 'च', en: 'ch' },
  'ح': { hi: 'ह', en: 'h' },
  'خ': { hi: 'ख़', en: 'kh' },
  'د': { hi: 'द', en: 'd' },
  'ڈ': { hi: 'ड', en: 'd' },
  'ذ': { hi: 'ज़', en: 'z' },
  'ر': { hi: 'र', en: 'r' },
  'ڑ': { hi: 'ड़', en: 'r' },
  'ز': { hi: 'ज़', en: 'z' },
  'ژ': { hi: 'झ़', en: 'zh' },
  'س': { hi: 'स', en: 's' },
  'ش': { hi: 'श', en: 'sh' },
  'ص': { hi: 'स', en: 's' },
  'ض': { hi: 'ज़', en: 'z' },
  'ط': { hi: 'त', en: 't' },
  'ظ': { hi: 'ज़', en: 'z' },
  'ع': { hi: 'अ', en: 'a' },
  'غ': { hi: 'ग़', en: 'gh' },
  'ف': { hi: 'फ़', en: 'f' },
  'ق': { hi: 'क़', en: 'q' },
  'ک': { hi: 'क', en: 'k' },
  'گ': { hi: 'ग', en: 'g' },
  'ل': { hi: 'ल', en: 'l' },
  'م': { hi: 'म', en: 'm' },
  'ن': { hi: 'न', en: 'n' },
  'ں': { hi: 'ँ', en: 'n' },
  'و': { hi: 'व', en: 'w' },
  'ہ': { hi: 'ह', en: 'h' },
  'ھ': { hi: 'ह', en: 'h' },
  'ء': { hi: '', en: '' },
  'ی': { hi: 'ी', en: 'i' },
  'ے': { hi: 'े', en: 'e' },
  'ئ': { hi: 'इ', en: 'i' }
};

// Two-character Urdu ligatures with aspiration / diphthongs
const URDU_LIGATURES: Record<string, { hi: string; en: string }> = {
  'بھ': { hi: 'भ', en: 'bh' },
  'پھ': { hi: 'फ', en: 'ph' },
  'تھ': { hi: 'थ', en: 'th' },
  'ٹھ': { hi: 'ठ', en: 'th' },
  'جھ': { hi: 'झ', en: 'jh' },
  'چھ': { hi: 'छ', en: 'chh' },
  'دھ': { hi: 'ध', en: 'dh' },
  'ڈھ': { hi: 'ढ', en: 'dh' },
  'کھ': { hi: 'ख', en: 'kh' },
  'گھ': { hi: 'घ', en: 'gh' },
  'لہ': { hi: 'ल्लाह', en: 'llah' },
  'ال': { hi: 'अल ', en: 'Al ' }
};

// Hindi Devanagari to Urdu / English phonetic mapping
const HINDI_CHAR_MAP: Record<string, { ur: string; en: string }> = {
  'अ': { ur: 'ا', en: 'a' },
  'आ': { ur: 'آ', en: 'aa' },
  'इ': { ur: 'اِ', en: 'i' },
  'ई': { ur: 'ای', en: 'ee' },
  'उ': { ur: 'اُ', en: 'u' },
  'ऊ': { ur: 'او', en: 'oo' },
  'ए': { ur: 'اے', en: 'e' },
  'ऐ': { ur: 'اے', en: 'ai' },
  'ओ': { ur: 'او', en: 'o' },
  'औ': { ur: 'او', en: 'au' },
  'क': { ur: 'ک', en: 'k' },
  'क़': { ur: 'ق', en: 'q' },
  'ख': { ur: 'کھ', en: 'kh' },
  'ख़': { ur: 'خ', en: 'kh' },
  'ग': { ur: 'گ', en: 'g' },
  'ग़': { ur: 'غ', en: 'gh' },
  'घ': { ur: 'گھ', en: 'gh' },
  'च': { ur: 'چ', en: 'ch' },
  'छ': { ur: 'چھ', en: 'chh' },
  'ज': { ur: 'ج', en: 'j' },
  'ज़': { ur: 'ز', en: 'z' },
  'झ': { ur: 'جھ', en: 'jh' },
  'ट': { ur: 'ٹ', en: 't' },
  'ठ': { ur: 'ٹھ', en: 'th' },
  'ड': { ur: 'ڈ', en: 'd' },
  'ड़': { ur: 'ڑ', en: 'r' },
  'ढ': { ur: 'ڈھ', en: 'dh' },
  'त': { ur: 'ت', en: 't' },
  'थ': { ur: 'تھ', en: 'th' },
  'द': { ur: 'د', en: 'd' },
  'ध': { ur: 'دھ', en: 'dh' },
  'न': { ur: 'ن', en: 'n' },
  'प': { ur: 'پ', en: 'p' },
  'फ': { ur: 'پھ', en: 'ph' },
  'फ़': { ur: 'ف', en: 'f' },
  'ब': { ur: 'ب', en: 'b' },
  'भ': { ur: 'بھ', en: 'bh' },
  'म': { ur: 'م', en: 'm' },
  'य': { ur: 'ی', en: 'y' },
  'र': { ur: 'ر', en: 'r' },
  'ल': { ur: 'ل', en: 'l' },
  'व': { ur: 'و', en: 'w' },
  'श': { ur: 'ش', en: 'sh' },
  'ष': { ur: 'ش', en: 'sh' },
  'स': { ur: 'س', en: 's' },
  'ह': { ur: 'ہ', en: 'h' },
  'ा': { ur: 'ا', en: 'a' },
  'ि': { ur: 'ِ', en: 'i' },
  'ी': { ur: 'ی', en: 'ee' },
  'ु': { ur: 'ُ', en: 'u' },
  'ू': { ur: 'و', en: 'oo' },
  'े': { ur: 'ے', en: 'e' },
  'ै': { ur: 'ے', en: 'ai' },
  'ो': { ur: 'و', en: 'o' },
  'ौ': { ur: 'و', en: 'au' },
  'ं': { ur: 'ن', en: 'n' },
  'ँ': { ur: 'ں', en: 'n' },
  '्': { ur: '', en: '' }
};

/**
 * Phonetically transliterate an Urdu word into Hindi Devanagari
 */
function phoneticUrduToHindi(word: string): string {
  let result = '';
  let i = 0;
  while (i < word.length) {
    // Check 2-char ligature first
    if (i + 1 < word.length) {
      const twoChar = word.slice(i, i + 2);
      if (URDU_LIGATURES[twoChar]) {
        result += URDU_LIGATURES[twoChar].hi;
        i += 2;
        continue;
      }
    }

    const ch = word[i];
    if (URDU_CHAR_MAP[ch]) {
      result += URDU_CHAR_MAP[ch].hi;
    } else {
      result += ch;
    }
    i++;
  }
  return result;
}

/**
 * Phonetically transliterate an Urdu word into Latin English
 */
function phoneticUrduToEnglish(word: string): string {
  let result = '';
  let i = 0;
  while (i < word.length) {
    if (i + 1 < word.length) {
      const twoChar = word.slice(i, i + 2);
      if (URDU_LIGATURES[twoChar]) {
        result += URDU_LIGATURES[twoChar].en;
        i += 2;
        continue;
      }
    }

    const ch = word[i];
    if (URDU_CHAR_MAP[ch]) {
      result += URDU_CHAR_MAP[ch].en;
    } else {
      result += ch;
    }
    i++;
  }

  // Capitalize first letter of word
  if (result.length > 0) {
    return result.charAt(0).toUpperCase() + result.slice(1).toLowerCase();
  }
  return result;
}

/**
 * Phonetically transliterate a Hindi word into Urdu Perso-Arabic
 */
function phoneticHindiToUrdu(word: string): string {
  let result = '';
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    if (HINDI_CHAR_MAP[ch]) {
      result += HINDI_CHAR_MAP[ch].ur;
    } else {
      result += ch;
    }
  }
  return result;
}

/**
 * Phonetically transliterate a Hindi word into Latin English
 */
function phoneticHindiToEnglish(word: string): string {
  let result = '';
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    if (HINDI_CHAR_MAP[ch]) {
      result += HINDI_CHAR_MAP[ch].en;
    } else {
      result += ch;
    }
  }
  if (result.length > 0) {
    return result.charAt(0).toUpperCase() + result.slice(1).toLowerCase();
  }
  return result;
}

/**
 * Match a multi-word or single-word phrase against our curated dictionary
 */
function findInDictionary(text: string, targetLang: TargetLanguage): string | null {
  const clean = text.trim();
  for (const entry of COMMON_TERMS_DICTIONARY) {
    if (
      entry.ur === clean ||
      entry.hi === clean ||
      entry.en.toLowerCase() === clean.toLowerCase()
    ) {
      return entry[targetLang];
    }
  }
  return null;
}

/**
 * Main Public Function:
 * Transliterates/translates any arbitrary name, note, or text into the target language.
 */
export function transliterateText(text: string | undefined | null, targetLang: TargetLanguage): string {
  if (!text) return '';
  const trimmed = text.trim();
  if (!trimmed) return '';

  const sourceScript = detectScript(trimmed);

  // If already in target language, return as is
  if (sourceScript === targetLang) {
    return trimmed;
  }

  // 1. Direct full string dictionary match
  const fullMatch = findInDictionary(trimmed, targetLang);
  if (fullMatch) return fullMatch;

  // 2. Tokenize into words and translate/transliterate word by word
  const words = trimmed.split(/(\s+|[-/.,()]+)/);
  const translatedWords = words.map(part => {
    // Keep delimiters / spaces unchanged
    if (/^(\s+|[-/.,()]+)$/.test(part)) return part;

    // Check dictionary for individual word
    const dictWord = findInDictionary(part, targetLang);
    if (dictWord) return dictWord;

    const wordScript = detectScript(part);
    if (wordScript === targetLang) return part;

    // Convert from Urdu
    if (wordScript === 'ur') {
      if (targetLang === 'hi') {
        return phoneticUrduToHindi(part);
      } else if (targetLang === 'en') {
        return phoneticUrduToEnglish(part);
      }
    }

    // Convert from Hindi
    if (wordScript === 'hi') {
      if (targetLang === 'ur') {
        return phoneticHindiToUrdu(part);
      } else if (targetLang === 'en') {
        return phoneticHindiToEnglish(part);
      }
    }

    // Convert from English / Latin script
    if (wordScript === 'en') {
      // Check if word maps to a known English dictionary entry
      const engEntry = COMMON_TERMS_DICTIONARY.find(
        e => e.en.toLowerCase() === part.toLowerCase()
      );
      if (engEntry) return engEntry[targetLang];
      
      return part;
    }

    return part;
  });

  return translatedWords.join('');
}

/**
 * Maps known financial / category head keys or custom category text to target language
 */
export function getLocalizedCategoryName(categoryKey: string, targetLang: TargetLanguage): string {
  if (!categoryKey) return '';

  // Direct dictionary check first
  const dict = findInDictionary(categoryKey, targetLang);
  if (dict) return dict;

  // Built-in standard keys mapping
  const categoryMap: Record<string, { ur: string; hi: string; en: string }> = {
    'cat_muawin_pledge': { ur: 'معاونین کا ماہانہ تعاون', hi: 'मुआविनीन मासिक सहयोग', en: 'Muawineen Monthly Pledge' },
    'cat_jumuah_box': { ur: 'جمعہ چندہ بکس', hi: 'जुमा चंदा पेटी', en: 'Friday Collection Box' },
    'cat_direct_donation': { ur: 'عام عطیہ و نذرانہ', hi: 'सामान्य दान व सहयोग', en: 'General Donation' },
    'cat_zakat': { ur: 'زکوٰۃ فنڈ', hi: 'ज़कात फ़ंड', en: 'Zakat Fund' },
    'cat_sadaqah': { ur: 'نفلی صدقات', hi: 'सदक़ात', en: 'Sadaqah' },
    'cat_construction_donation': { ur: 'تعمیراتی چندہ', hi: 'निर्माण चंदा', en: 'Construction Donation' },
    'cat_ramadan_taraweeh': { ur: 'رمضان و تراویح چندہ', hi: 'रमज़ान व तरावीह चंदा', en: 'Ramadan & Taraweeh' },
    'cat_water_cooler': { ur: 'کولر و صفائی تعاون', hi: 'कूलर व स्वच्छता सहयोग', en: 'Water Cooler & Cleaning' },
    'cat_other_income': { ur: 'دیگر آمدنی', hi: 'अन्य आमदनी', en: 'Other Income' },
    'cat_imam_honorarium': { ur: 'امام صاحب کا مشاہرہ', hi: 'इमाम साहब का मानदेय', en: 'Imam Honorarium' },
    'cat_muezzin_honorarium': { ur: 'مؤذن صاحب کا مشاہرہ', hi: 'मुअज़्ज़िन साहब का मानदेय', en: 'Muezzin Honorarium' },
    'cat_electricity_bill': { ur: 'بجلی کا بل', hi: 'बिजली का बिल', en: 'Electricity Bill' },
    'cat_water_plumbing': { ur: 'پانی، موٹر و پلمبنگ', hi: 'पानी व प्लंबिंग ख़र्च', en: 'Water & Plumbing' },
    'cat_cleaning_supplies': { ur: 'صفائی ستھرائی و سامان', hi: 'साफ़-सफ़ाई सामग्री', en: 'Cleaning Supplies' },
    'cat_sound_electronics': { ur: 'ساؤنڈ سسٹم، مائیک و پنکھے', hi: 'साउंड सिस्टम व पंखे', en: 'Sound System & Electronics' },
    'cat_building_repairs': { ur: 'عمارت و رنگ و روغن', hi: 'रंगाई व भवन मरम्मत', en: 'Building Repairs & Paint' },
    'cat_carpets_mats': { ur: 'صفیں اور قالین', hi: 'क़ालीन व सफ़ें', en: 'Carpets & Mats' },
    'cat_ramadan_iftar': { ur: 'افطار و سحری انتظامات', hi: 'इफ़्तार व सेहरी व्यवस्था', en: 'Ramadan Iftar & Meals' },
    'cat_generator_fuel': { ur: 'جنریٹر و ڈیزل', hi: 'जनरेटर व डीज़ल', en: 'Generator & Fuel' },
    'cat_misc_expense': { ur: 'متفرق اخراجات', hi: 'विविध ख़र्च', en: 'Miscellaneous Expense' },
    'cat_goods_donation': { ur: 'سامان / اشیاء کا عطیہ', hi: 'सामान / सामग्री का दान', en: 'In-Kind Goods Donation' },
    'cat_madrasa_tickets': { ur: 'ٹکٹ / کوپن چندہ', hi: 'टिकट / कूपन चंदा', en: 'Tickets & Coupon Chanda' },
    'cat_madrasa_fees': { ur: 'طلبہ فیس و داخلہ', hi: 'छात्र फ़ीस व दाख़िला', en: 'Student Fees & Admission' },
    'cat_madrasa_donation': { ur: 'مدرسہ عام چندہ و عطیات', hi: 'मदरसा आम चंदा व दान', en: 'Madrasa General Donation' },
    'cat_madrasa_qurbani': { ur: 'چرمِ قربانی و موسمی فنڈ', hi: 'क़ुर्बानी खाल व मौसमी फ़ंड', en: 'Qurbani & Seasonal Fund' },
    'cat_madrasa_tax_bills': { ur: 'ٹیکس، بجلی و سرکاری بل', hi: 'टैक्स, बिजली व सरकारी बिल', en: 'Tax & Government/Utility Bills' },
    'cat_madrasa_ticket_printing': { ur: 'ٹکٹ بک چھپائی و رسیدات', hi: 'टिकट बुक छपाई व रसीदें', en: 'Ticket Book Printing & Slips' },
    'cat_madrasa_salaries': { ur: 'اساتذہ و عملہ تنخواہ', hi: 'उस्ताद व स्टाफ़ तनख़्वाह', en: 'Teachers & Staff Salaries' },
    'cat_madrasa_mess': { ur: 'دارالاقامہ و طعامِ طلبہ', hi: 'छात्रावास व भोजन व्यवस्था', en: 'Hostel & Student Mess' },
    'cat_madrasa_books_repairs': { ur: 'کتب، فرنیچر و تعمیرات', hi: 'किताबें, फ़र्नीचर व निर्माण', en: 'Books, Furniture & Repairs' }
  };

  if (categoryMap[categoryKey]) {
    return categoryMap[categoryKey][targetLang];
  }

  // Fallback to text transliteration
  return transliterateText(categoryKey, targetLang);
}
