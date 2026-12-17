export type HadithTopicId =
  | 'namaz'
  | 'quran'
  | 'roza'
  | 'zakat'
  | 'huqooq'
  | 'akhlaq'
  | 'parents'
  | 'dua';

export interface MultiTopicHadith {
  id: number;
  topicId: HadithTopicId;
  category: {
    hi: string;
    en: string;
    ur: string;
  };
  text: {
    hi: string;
    en: string;
    ur: string;
  };
  reference: {
    hi: string;
    en: string;
    ur: string;
  };
}

export const HADITH_TOPICS: Record<
  HadithTopicId,
  { hi: string; en: string; ur: string }
> = {
  namaz: { hi: 'नमाज़', en: 'Namaz (Prayer)', ur: 'نماز' },
  quran: { hi: 'क़ुरआन', en: 'Quran', ur: 'قرآن' },
  roza: { hi: 'रोज़ा', en: 'Roza (Fasting)', ur: 'روزہ' },
  zakat: { hi: 'ज़कात व सदक़ा', en: 'Zakat & Charity', ur: 'زکوٰۃ و صدقہ' },
  huqooq: { hi: 'हक़ूक़ुल इबाद', en: 'Huqooq-ul-Ibad', ur: 'حقوق العباد' },
  akhlaq: { hi: 'अख़लाक़ व अदब', en: 'Character & Manners', ur: 'اخلاق و آداب' },
  parents: { hi: 'वालिदैन व रिश्तेदार', en: 'Parents & Kinship', ur: 'والدین و صلہ رحمی' },
  dua: { hi: 'दुआ व ज़िक्र', en: 'Dua & Dhikr', ur: 'دعا و ذکر' },
};

/**
 * 36 authentic multi-topic Ahadith intentionally interleaved across all 8 topics
 * so consecutive calendar days automatically rotate through distinct Islamic themes.
 */
export const MULTI_TOPIC_HADITHS: MultiTopicHadith[] = [
  {
    id: 1,
    topicId: 'namaz',
    category: HADITH_TOPICS.namaz,
    text: {
      hi: 'क़यामत के दिन बंदे से सबसे पहले जिस अमल का हिसाब लिया जाएगा, वह नमाज़ है। अगर नमाज़ दुरुस्त हुई तो वह कामयाब और निजात पाने वाला होगा।',
      en: 'The first deed for which a servant will be brought to account on the Day of Resurrection is Salah (prayer). If it is sound, he will succeed and prosper.',
      ur: 'قیامت کے دن بندے سے سب سے پہلے جس عمل کا حساب لیا جائے گا وہ نماز ہے۔ اگر نماز درست ہوئی تو وہ کامیاب اور نجات پانے والا ہوگا۔',
    },
    reference: {
      hi: 'जामे तिरमिज़ी: 413',
      en: "Jami' at-Tirmidhi: 413",
      ur: 'جامع ترمذی: 413',
    },
  },
  {
    id: 2,
    topicId: 'quran',
    category: HADITH_TOPICS.quran,
    text: {
      hi: 'तुम में सबसे बेहतरीन वह है जो क़ुरआन सीखे और दूसरों को सिखाए।',
      en: 'The best among you are those who learn the Quran and teach it to others.',
      ur: 'تم میں سب سے بہترین وہ ہے جو قرآن سیکھے اور دوسروں کو سکھائے۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 5027',
      en: 'Sahih al-Bukhari: 5027',
      ur: 'صحیح بخاری: 5027',
    },
  },
  {
    id: 3,
    topicId: 'roza',
    category: HADITH_TOPICS.roza,
    text: {
      hi: 'रोज़ा एक ढाल है। जब तुम में से किसी का रोज़ा हो तो वह न तो बेहुदा बात करे और न ही शोर मचाए; अगर कोई झगड़े तो कह दे कि मैं रोज़े से हूँ।',
      en: 'Fasting is a shield. When any one of you is fasting, he should neither indulge in obscene speech nor shout; if someone quarrels with him, let him say: Indeed, I am fasting.',
      ur: 'روزہ ایک ڈھال ہے۔ جب تم میں سے کسی کا روزہ ہو تو وہ نہ بے ہودہ بات کرے اور نہ شور مچائے؛ اگر کوئی جھگڑے تو کہہ دے کہ میں روزے سے ہوں۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 1904',
      en: 'Sahih al-Bukhari: 1904',
      ur: 'صحیح بخاری: 1904',
    },
  },
  {
    id: 4,
    topicId: 'zakat',
    category: HADITH_TOPICS.zakat,
    text: {
      hi: 'सदक़ा देने से माल कभी कम नहीं होता, और माफ़ करने से अल्लाह बंदे की इज़्ज़त और बढ़ा देता है।',
      en: 'Charity never decreases wealth, and Allah only increases the honor of a servant who forgives.',
      ur: 'صدقہ دینے سے مال کبھی کم نہیں ہوتا، اور معاف کرنے سے اللہ بندے کی عزت مزید بڑھا دیتا ہے۔',
    },
    reference: {
      hi: 'सहीह मुस्लिम: 2588',
      en: 'Sahih Muslim: 2588',
      ur: 'صحیح مسلم: 2588',
    },
  },
  {
    id: 5,
    topicId: 'huqooq',
    category: HADITH_TOPICS.huqooq,
    text: {
      hi: 'मुसलमान वह है जिसकी ज़बान और हाथ से दूसरे मुसलमान महफ़ूज़ रहें।',
      en: 'A true Muslim is one from whose tongue and hands other Muslims are safe.',
      ur: 'مسلمان وہ ہے جس کی زبان اور ہاتھ سے دوسرے مسلمان محفوظ رہیں۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 10',
      en: 'Sahih al-Bukhari: 10',
      ur: 'صحیح بخاری: 10',
    },
  },
  {
    id: 6,
    topicId: 'akhlaq',
    category: HADITH_TOPICS.akhlaq,
    text: {
      hi: 'मोमिनों में ईमान के ऐतबार से सबसे कामिल वह है जिसका अख़लाक़ सबसे अच्छा हो।',
      en: 'The most complete of the believers in faith are those with the best character and manners.',
      ur: 'مومنوں میں ایمان کے اعتبار سے سب سے کامل وہ ہے جس کا اخلاق سب سے اچھا ہو۔',
    },
    reference: {
      hi: 'सुनन अबू दाऊद: 4682',
      en: 'Sunan Abu Dawud: 4682',
      ur: 'سنن ابو داؤد: 4682',
    },
  },
  {
    id: 7,
    topicId: 'parents',
    category: HADITH_TOPICS.parents,
    text: {
      hi: 'रब की रज़ामंदी वालिद (पिता) की रज़ामंदी में है और रब की नाराज़गी वालिद की नाराज़गी में है।',
      en: 'The pleasure of the Lord lies in the pleasure of the parent, and the displeasure of the Lord lies in the displeasure of the parent.',
      ur: 'رب کی رضامندی والد کی رضامندی میں ہے اور رب کی ناراضگی والد کی ناراضگی میں ہے۔',
    },
    reference: {
      hi: 'जामे तिरमिज़ी: 1899',
      en: "Jami' at-Tirmidhi: 1899",
      ur: 'جامع ترمذی: 1899',
    },
  },
  {
    id: 8,
    topicId: 'dua',
    category: HADITH_TOPICS.dua,
    text: {
      hi: 'दो कलिमे ज़बान पर हल्के, मीज़ान (तराज़ू) में भारी और रहमान को बेहद महबूब हैं: सुब्हानल्लाहि व बिहम्दिही, सुब्हानल्लाहिल अज़ीम।',
      en: 'Two phrases are light on the tongue, heavy on the Scale, and beloved to the Most Merciful: SubhanAllahi wa bihamdihi, SubhanAllahil-Azim.',
      ur: 'دو کلمے زبان پر ہلکے، میزان میں بھاری اور رحمٰن کو بے حد محبوب ہیں: سبحان اللہ و بحمدہ، سبحان اللہ العظیم۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 6406',
      en: 'Sahih al-Bukhari: 6406',
      ur: 'صحیح بخاری: 6406',
    },
  },
  {
    id: 9,
    topicId: 'namaz',
    category: HADITH_TOPICS.namaz,
    text: {
      hi: 'जमात के साथ नमाज़ पढ़ना अकेले नमाज़ पढ़ने से सत्ताईस (27) दर्जे ज़्यादा अफ़ज़ल है।',
      en: 'Prayer offered in congregation is twenty-seven times more rewarding than prayer offered alone.',
      ur: 'جماعت کے ساتھ نماز پڑھنا اکیلے نماز پڑھنے سے ستائیس (27) درجے زیادہ افضل ہے۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 645',
      en: 'Sahih al-Bukhari: 645',
      ur: 'صحیح بخاری: 645',
    },
  },
  {
    id: 10,
    topicId: 'quran',
    category: HADITH_TOPICS.quran,
    text: {
      hi: 'क़ुरआन पढ़ा करो, क्योंकि क़यामत के दिन यह अपने पढ़ने वालों के लिए सिफ़ारिश बनकर आएगा।',
      en: 'Recite the Quran, for on the Day of Resurrection it will come as an intercessor for its companions.',
      ur: 'قرآن پڑھا کرو، کیونکہ قیامت کے دن یہ اپنے پڑھنے والوں کے لیے شفاعت بن کر آئے گا۔',
    },
    reference: {
      hi: 'सहीह मुस्लिम: 804',
      en: 'Sahih Muslim: 804',
      ur: 'صحیح مسلم: 804',
    },
  },
  {
    id: 11,
    topicId: 'roza',
    category: HADITH_TOPICS.roza,
    text: {
      hi: 'सहरी खाया करो, क्योंकि सहरी खाने में बरकत है।',
      en: 'Take Suhoor (the pre-dawn meal), for indeed there is blessing in Suhoor.',
      ur: 'سحری کھایا کرو، کیونکہ سحری کھانے میں برکت ہے۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 1923',
      en: 'Sahih al-Bukhari: 1923',
      ur: 'صحیح بخاری: 1923',
    },
  },
  {
    id: 12,
    topicId: 'zakat',
    category: HADITH_TOPICS.zakat,
    text: {
      hi: 'आग से बचो, चाहे खजूर का एक टुकड़ा सदक़ा करके ही क्यों न हो, और अगर यह भी न मिले तो अच्छी बात कहकर।',
      en: 'Protect yourself from the Fire even with half a date in charity; and if you cannot find that, then with a kind word.',
      ur: 'آگ سے بچو، چاہے کھجور کا ایک ٹکڑا صدقہ کر کے ہی کیوں نہ ہو، اور اگر یہ بھی نہ ملے تو اچھی بات کہہ کر۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 6540',
      en: 'Sahih al-Bukhari: 6540',
      ur: 'صحیح بخاری: 6540',
    },
  },
  {
    id: 13,
    topicId: 'huqooq',
    category: HADITH_TOPICS.huqooq,
    text: {
      hi: 'जो शख़्स अल्लाह और आख़िरत के दिन पर ईमान रखता है, उसे चाहिए कि अपने पड़ोसी को तकलीफ़ न दे और अपने मेहमान की इज़्ज़त करे।',
      en: 'Whoever believes in Allah and the Last Day should not harm his neighbor and should honor his guest.',
      ur: 'جو شخص اللہ اور آخرت کے دن پر ایمان رکھتا ہے، اسے چاہیے کہ اپنے پڑوسی کو تکلیف نہ دے اور اپنے مہمان کی عزت کرے۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 6018',
      en: 'Sahih al-Bukhari: 6018',
      ur: 'صحیح بخاری: 6018',
    },
  },
  {
    id: 14,
    topicId: 'akhlaq',
    category: HADITH_TOPICS.akhlaq,
    text: {
      hi: 'ताक़तवर वह नहीं जो कुश्ती में दूसरे को पछाड़ दे, बल्कि असली ताक़तवर वह है जो ग़ुस्से के वक़्त ख़ुद पर क़ाबू रखे।',
      en: 'The strong person is not the one who overcomes others in wrestling; rather, the strong person is the one who controls himself when angry.',
      ur: 'طاقتور وہ نہیں جو کشتی میں دوسرے کو پچھاڑ دے، بلکہ اصل طاقتور وہ ہے جو غصے کے وقت خود پر قابو رکھے۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 6114',
      en: 'Sahih al-Bukhari: 6114',
      ur: 'صحیح بخاری: 6114',
    },
  },
  {
    id: 15,
    topicId: 'parents',
    category: HADITH_TOPICS.parents,
    text: {
      hi: 'जो चाहता है कि उसके रिज़्क़ में बरकत हो और उसकी उम्र दराज़ हो, उसे चाहिए कि वह रिश्तेदारों के साथ अच्छा सुलूक (सिला-रहमी) करे।',
      en: 'Whoever wishes that his sustenance be expanded and his lifespan be blessed should maintain good ties of kinship.',
      ur: 'جو چاہتا ہے کہ اس کے رزق میں برکت ہو اور اس کی عمر دراز ہو، اسے چاہیے کہ وہ رشتہ داروں کے ساتھ صلہ رحمی کرے۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 5986',
      en: 'Sahih al-Bukhari: 5986',
      ur: 'صحیح بخاری: 5986',
    },
  },
  {
    id: 16,
    topicId: 'dua',
    category: HADITH_TOPICS.dua,
    text: {
      hi: 'दुआ ही असल इबादत है। अपने रब से यक़ीन के साथ माँगो।',
      en: 'Supplication (Dua) is the very essence of worship. Call upon your Lord with certainty.',
      ur: 'دعا ہی اصل عبادت ہے۔ اپنے رب سے یقین کے ساتھ مانگو۔',
    },
    reference: {
      hi: 'सुनन अबू दाऊद: 1479',
      en: 'Sunan Abu Dawud: 1479',
      ur: 'سنن ابو داؤد: 1479',
    },
  },
  {
    id: 17,
    topicId: 'namaz',
    category: HADITH_TOPICS.namaz,
    text: {
      hi: 'पाँचों वक़्त की नमाज़ें और एक जुमा से दूसरे जुमे तक के बीच के छोटे गुनाह मिटा दिए जाते हैं, जब तक बड़े गुनाहों से बचा जाए।',
      en: 'The five daily prayers and from one Friday prayer to the next expiate minor sins committed between them, so long as major sins are avoided.',
      ur: 'پانچوں وقت کی نمازیں اور ایک جمعہ سے دوسرے جمعہ تک کے درمیان کے چھوٹے گناہ مٹا دیے جاتے ہیں، جب تک کبیرہ گناہوں سے بچا جائے۔',
    },
    reference: {
      hi: 'सहीह मुस्लिम: 233',
      en: 'Sahih Muslim: 233',
      ur: 'صحیح مسلم: 233',
    },
  },
  {
    id: 18,
    topicId: 'quran',
    category: HADITH_TOPICS.quran,
    text: {
      hi: 'जिसने अल्लाह की किताब (क़ुरआन) का एक हर्फ़ पढ़ा, उसके लिए एक नेकी है और हर नेकी दस गुना बढ़ाकर दी जाती है।',
      en: 'Whoever recites a single letter from the Book of Allah earns a good deed, and every good deed is multiplied tenfold.',
      ur: 'جس نے اللہ کی کتاب (قرآن) کا ایک حرف پڑھا، اس کے لیے ایک نیکی ہے اور ہر نیکی دس گنا بڑھا کر دی جاتی ہے۔',
    },
    reference: {
      hi: 'जामे तिरमिज़ी: 2910',
      en: "Jami' at-Tirmidhi: 2910",
      ur: 'جامع ترمذی: 2910',
    },
  },
  {
    id: 19,
    topicId: 'roza',
    category: HADITH_TOPICS.roza,
    text: {
      hi: 'जिसने ईमान और सवाब की नीयत से रमज़ान के रोज़े रखे, उसके पिछले सारे गुनाह माफ़ कर दिए जाते हैं।',
      en: 'Whoever fasts during Ramadan with faith and seeking reward from Allah will have his past sins forgiven.',
      ur: 'جس نے ایمان اور ثواب کی نیت سے رمضان کے روزے رکھے، اس کے پچھلے سارے گناہ معاف کر دیے جاتے ہیں۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 38',
      en: 'Sahih al-Bukhari: 38',
      ur: 'صحیح بخاری: 38',
    },
  },
  {
    id: 20,
    topicId: 'zakat',
    category: HADITH_TOPICS.zakat,
    text: {
      hi: 'अपने भाई को देखकर मुस्कुराना भी सदक़ा है, और भलाई की बात कहना व बुराई से रोकना भी सदक़ा है।',
      en: 'Smiling in the face of your brother is charity, and enjoining what is good and forbidding what is wrong is also charity.',
      ur: 'اپنے بھائی کو دیکھ کر مسکرانا بھی صدقہ ہے، اور بھلائی کی بات کہنا اور برائی سے روکنا بھی صدقہ ہے۔',
    },
    reference: {
      hi: 'जामे तिरमिज़ी: 1956',
      en: "Jami' at-Tirmidhi: 1956",
      ur: 'جامع ترمذی: 1956',
    },
  },
  {
    id: 21,
    topicId: 'huqooq',
    category: HADITH_TOPICS.huqooq,
    text: {
      hi: 'तुम में से कोई उस वक़्त तक कामिल मोमिन नहीं हो सकता जब तक अपने भाई के लिए वही पसंद न करे जो अपने लिए पसंद करता है।',
      en: 'None of you truly believes until he loves for his brother what he loves for himself.',
      ur: 'تم میں سے کوئی اس وقت تک کامل مومن نہیں ہو سکتا جب تک اپنے بھائی کے لیے وہی پسند نہ کرے جو اپنے لیے پسند کرتا ہے۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 13',
      en: 'Sahih al-Bukhari: 13',
      ur: 'صحیح بخاری: 13',
    },
  },
  {
    id: 22,
    topicId: 'akhlaq',
    category: HADITH_TOPICS.akhlaq,
    text: {
      hi: 'हमेशा सच बोला करो, क्योंकि सच्चाई नेकी की तरफ़ ले जाती है और नेकी जन्नत की तरफ़ ले जाती है।',
      en: 'Adhere to truthfulness, for truthfulness leads to righteousness, and righteousness leads to Paradise.',
      ur: 'ہمیشہ سچ بولا کرو، کیونکہ سچائی نیکی کی طرف لے جاتی ہے اور نیکی جنت کی طرف لے جاتی ہے۔',
    },
    reference: {
      hi: 'सहीह मुस्लिम: 2607',
      en: 'Sahih Muslim: 2607',
      ur: 'صحیح مسلم: 2607',
    },
  },
  {
    id: 23,
    topicId: 'parents',
    category: HADITH_TOPICS.parents,
    text: {
      hi: 'जब एक शख़्स ने पूछा कि मेरे अच्छे सुलूक का सबसे ज़्यादा हक़दार कौन है? आप ﷺ ने तीन बार फ़रमाया: तुम्हारी माँ, फिर चौथी बार फ़रमाया: तुम्हारे पिता।',
      en: 'When asked who is most deserving of good companionship, the Prophet (PBUH) replied three times: Your mother, and the fourth time: Your father.',
      ur: 'جب ایک شخص نے پوچھا کہ میرے حسنِ سلوک کا سب سے زیادہ حقدار کون ہے؟ آپ ﷺ نے تین بار فرمایا: تمہاری ماں، پھر چوتھی بار فرمایا: تمہارا باپ۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 5971',
      en: 'Sahih al-Bukhari: 5971',
      ur: 'صحیح بخاری: 5971',
    },
  },
  {
    id: 24,
    topicId: 'dua',
    category: HADITH_TOPICS.dua,
    text: {
      hi: 'अज़ान और इक़ामत के बीच की जाने वाली दुआ रद्द नहीं की जाती।',
      en: 'The supplication made between the Adhan and the Iqamah is never rejected.',
      ur: 'اذان اور اقامت کے درمیان کی جانے والی دعا رد نہیں کی جاتی۔',
    },
    reference: {
      hi: 'सुनन अबू दाऊद: 521',
      en: 'Sunan Abu Dawud: 521',
      ur: 'سنن ابو داؤد: 521',
    },
  },
  {
    id: 25,
    topicId: 'namaz',
    category: HADITH_TOPICS.namaz,
    text: {
      hi: 'जो शख़्स सुबह या शाम मस्जिद की तरफ़ जाता है, अल्लाह हर बार जाने पर उसके लिए जन्नत में मेहमानी तैयार फ़रमाता है।',
      en: 'Whoever goes to the mosque in the morning or evening, Allah prepares for him an honorable feast in Paradise for every single trip.',
      ur: 'جو شخص صبح یا شام مسجد کی طرف جاتا ہے، اللہ ہر بار جانے پر اس کے لیے جنت میں مہمانی تیار فرماتا ہے۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 662',
      en: 'Sahih al-Bukhari: 662',
      ur: 'صحیح بخاری: 662',
    },
  },
  {
    id: 26,
    topicId: 'quran',
    category: HADITH_TOPICS.quran,
    text: {
      hi: 'जो क़ुरआन को माहिर होकर पढ़ता है वह मुकर्रब फ़रिश्तों के साथ होगा, और जो अटक-अटक कर मशक़्क़त से पढ़ता है उसके लिए दोहरा सवाब है।',
      en: 'One who recites the Quran proficiently will be with the noble scribes, and one who recites it with difficulty while striving will receive a double reward.',
      ur: 'جو قرآن کو ماہر ہو کر پڑھتا ہے وہ معزز فرشتوں کے ساتھ ہوگا، اور جو اٹک اٹک کر مشقت سے پڑھتا ہے اس کے لیے دوہرا ثواب ہے۔',
    },
    reference: {
      hi: 'सहीह मुस्लिम: 798',
      en: 'Sahih Muslim: 798',
      ur: 'صحیح مسلم: 798',
    },
  },
  {
    id: 27,
    topicId: 'roza',
    category: HADITH_TOPICS.roza,
    text: {
      hi: 'जन्नत में एक दरवाज़ा है जिसे "रय्यान" कहा जाता है, क़यामत के दिन उससे सिर्फ़ रोज़ेदार ही दाख़िल होंगे।',
      en: 'In Paradise there is a gate called Ar-Rayyan through which only those who fasted will enter on the Day of Resurrection.',
      ur: 'جنت میں ایک دروازہ ہے جسے "ریان" کہا جاتا ہے، قیامت کے دن اس سے صرف روزے دار ہی داخل ہوں گے۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 1896',
      en: 'Sahih al-Bukhari: 1896',
      ur: 'صحیح بخاری: 1896',
    },
  },
  {
    id: 28,
    topicId: 'zakat',
    category: HADITH_TOPICS.zakat,
    text: {
      hi: 'ऊपर वाला हाथ (देने वाला) नीचे वाले हाथ (माँगने वाले) से बेहतर है, और ख़र्च की शुरुआत अपने घरवालों से करो।',
      en: 'The upper hand (the one that gives) is better than the lower hand (the one that receives), and begin spending with those under your care.',
      ur: 'اوپر والا ہاتھ (دینے والا) نیچے والے ہاتھ (مانگنے والے) سے بہتر ہے، اور خرچ کی شروعات اپنے گھر والوں سے کرو۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 1427',
      en: 'Sahih al-Bukhari: 1427',
      ur: 'صحیح بخاری: 1427',
    },
  },
  {
    id: 29,
    topicId: 'huqooq',
    category: HADITH_TOPICS.huqooq,
    text: {
      hi: 'ज़मीन वालों पर रहम करो, आसमान वाला (अल्लाह) तुम पर रहम फ़रमाएगा।',
      en: 'Show mercy to those on earth, and the One in the heavens will show mercy to you.',
      ur: 'زمین والوں پر رحم کرو، آسمان والا (اللہ) تم پر رحم فرمائے گا۔',
    },
    reference: {
      hi: 'जामे तिरमिज़ी: 1924',
      en: "Jami' at-Tirmidhi: 1924",
      ur: 'جامع ترمذی: 1924',
    },
  },
  {
    id: 30,
    topicId: 'akhlaq',
    category: HADITH_TOPICS.akhlaq,
    text: {
      hi: 'आसानी पैदा करो और मुश्किल में न डालो, खुशखबरी सुनाओ और नफ़रत न फैलाओ।',
      en: 'Make things easy and do not make them difficult; give glad tidings and do not drive people away.',
      ur: 'آسانی پیدا کرو اور مشکل میں نہ ڈالو، خوشخبری سناؤ اور نفرت نہ پھیلاؤ۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 69',
      en: 'Sahih al-Bukhari: 69',
      ur: 'صحیح بخاری: 69',
    },
  },
  {
    id: 31,
    topicId: 'huqooq',
    category: HADITH_TOPICS.huqooq,
    text: {
      hi: 'जो किसी मोमिन की दुनिया की एक तकलीफ़ दूर कर दे, अल्लाह क़यामत के दिन उसकी तकलीफ़ों में से एक तकलीफ़ दूर फ़रमाएगा।',
      en: 'Whoever relieves a believer of a hardship of this world, Allah will relieve him of one of the hardships of the Day of Resurrection.',
      ur: 'جو کسی مومن کی دنیا کی ایک تکلیف دور کر دے، اللہ قیامت کے دن اس کی تکلیفوں میں سے ایک تکلیف دور فرمائے گا۔',
    },
    reference: {
      hi: 'सहीह मुस्लिम: 2699',
      en: 'Sahih Muslim: 2699',
      ur: 'صحیح مسلم: 2699',
    },
  },
  {
    id: 32,
    topicId: 'dua',
    category: HADITH_TOPICS.dua,
    text: {
      hi: 'जो शख़्स अल्लाह का ज़िक्र करता है और जो ज़िक्र नहीं करता, उनकी मिसाल ज़िंदा और मुर्दा जैसी है।',
      en: 'The example of the one who remembers his Lord and the one who does not is like that of the living and the dead.',
      ur: 'جو شخص اللہ کا ذکر کرتا ہے اور جو ذکر نہیں کرتا، ان کی مثال زندہ اور مردہ جیسی ہے۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 6407',
      en: 'Sahih al-Bukhari: 6407',
      ur: 'صحیح بخاری: 6407',
    },
  },
  {
    id: 33,
    topicId: 'namaz',
    category: HADITH_TOPICS.namaz,
    text: {
      hi: 'बंदा अपने रब के सबसे ज़्यादा क़रीब सज्दे की हालत में होता है, लिहाज़ा सज्दे में ख़ूब दुआ किया करो।',
      en: 'The closest a servant comes to his Lord is while he is in prostration, so increase your supplication in it.',
      ur: 'بندہ اپنے رب کے سب سے زیادہ قریب سجدے کی حالت میں ہوتا ہے، لہٰذا سجدے میں خوب دعا کیا کرو۔',
    },
    reference: {
      hi: 'सहीह मुस्लिम: 482',
      en: 'Sahih Muslim: 482',
      ur: 'صحیح مسلم: 482',
    },
  },
  {
    id: 34,
    topicId: 'zakat',
    category: HADITH_TOPICS.zakat,
    text: {
      hi: 'इंसान के हर जोड़ पर हर रोज़ सदक़ा वाजिब है; दो लोगों में इंसाफ़ कराना सदक़ा है और रास्ते से तकलीफ़देह चीज़ हटाना भी सदक़ा है।',
      en: 'Every joint of a person must perform a charity each day the sun rises: acting justly between two people is charity, and removing a harmful thing from the path is charity.',
      ur: 'انسان کے ہر جوڑ پر ہر روز صدقہ واجب ہے؛ دو لوگوں کے درمیان انصاف کرانا صدقہ ہے اور راستے سے تکلیف دہ چیز ہٹانا بھی صدقہ ہے۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 2989',
      en: 'Sahih al-Bukhari: 2989',
      ur: 'صحیح بخاری: 2989',
    },
  },
  {
    id: 35,
    topicId: 'roza',
    category: HADITH_TOPICS.roza,
    text: {
      hi: 'रोज़ेदार के लिए दो ख़ुशियाँ हैं: एक ख़ुशी इफ़्तार के वक़्त और दूसरी ख़ुशी जब वह अपने रब से मुलाक़ात करेगा।',
      en: 'There are two moments of joy for the fasting person: one when he breaks his fast, and the other when he meets his Lord.',
      ur: 'روزے دار کے لیے دو خوشیاں ہیں: ایک خوشی افطار کے وقت اور دوسری خوشی جب وہ اپنے رب سے ملاقات کرے گا۔',
    },
    reference: {
      hi: 'सहीह बुख़ारी: 1904',
      en: 'Sahih al-Bukhari: 1904',
      ur: 'صحیح بخاری: 1904',
    },
  },
  {
    id: 36,
    topicId: 'parents',
    category: HADITH_TOPICS.parents,
    text: {
      hi: 'जब इंसान का इंतिक़ाल हो जाता है तो उसके अमल बंद हो जाते हैं सिवाय तीन चीज़ों के: सदक़ा-ए-जारिया, फ़ायदेमंद इल्म, या नेक औलाद जो उसके लिए दुआ करे।',
      en: 'When a person passes away, his deeds end except for three: ongoing charity, beneficial knowledge, or a righteous child who prays for him.',
      ur: 'جب انسان کا انتقال ہو جاتا ہے تو اس کے اعمال بند ہو جاتے ہیں سوائے تین چیزوں کے: صدقہ جاریہ، نفع بخش علم، یا نیک اولاد جو اس کے لیے دعا کرے۔',
    },
    reference: {
      hi: 'सहीह मुस्लिम: 1631',
      en: 'Sahih Muslim: 1631',
      ur: 'صحیح مسلم: 1631',
    },
  },
];

/**
 * Computes local calendar day number so rotation triggers cleanly at local midnight.
 */
export function getLocalDayNumber(date: Date = new Date()): number {
  const utcDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor(utcDay / 86400000);
}

/**
 * Returns the daily rotating multi-topic Hadith for a given local date + optional day offset.
 */
export function getDailyTopicHadith(
  date: Date = new Date(),
  dayOffset: number = 0
): {
  hadith: MultiTopicHadith;
  displayDate: Date;
  index: number;
  total: number;
} {
  const displayDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + dayOffset
  );
  const total = MULTI_TOPIC_HADITHS.length;
  const dayNum = getLocalDayNumber(displayDate);
  const index = ((dayNum % total) + total) % total;
  return {
    hadith: MULTI_TOPIC_HADITHS[index],
    displayDate,
    index,
    total,
  };
}
