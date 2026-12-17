import { Language } from '../types';

export type FazailBookId =
  | 'fazail_namaz'
  | 'fazail_quran'
  | 'fazail_ramzan'
  | 'fazail_zikr'
  | 'fazail_tabligh'
  | 'fazail_durood'
  | 'fazail_sadaqat'
  | 'hikayat_sahaba';

export interface FazailBookMeta {
  id: FazailBookId;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
}

export interface FazailChapter {
  id: string;
  bookId: FazailBookId;
  chapterNo: number;
  arabicQuote: string;
  reference: Record<Language, string>;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  body: Record<Language, string>;
  takeaway: Record<Language, string>;
}

export const FAZAIL_BOOKS: FazailBookMeta[] = [
  {
    id: 'fazail_namaz',
    title: { ur: 'فضائلِ نماز', hi: 'फ़ज़ाइल-ए-नमाज़', en: 'Fazail-e-Namaz' },
    subtitle: {
      ur: 'نماز کی اہمیت، جماعت، خشوع و خضوع اور ترکِ نماز کی وعید',
      hi: 'नमाज़ का महत्व, जमाअत, ख़ुशू व ख़ुज़ू और नमाज़ छोड़ने की वईद',
      en: 'Virtues of Salah, congregation, devotion & warnings',
    },
  },
  {
    id: 'fazail_quran',
    title: { ur: 'فضائلِ قرآن', hi: 'फ़ज़ाइल-ए-क़ुरआन', en: 'Fazail-e-Quran' },
    subtitle: {
      ur: 'تلاوتِ قرآن، حفظ، تعلیم و تعلم اور سورتوں کے فضائل',
      hi: 'क़ुरआन की तिलावत, हिफ़्ज़, तालीम और प्रमुख सूरतों की फ़ज़ीलत',
      en: 'Virtues of reciting, learning, memorizing & key Surahs',
    },
  },
  {
    id: 'fazail_ramzan',
    title: { ur: 'فضائلِ رمضان', hi: 'फ़ज़ाइल-ए-रमज़ान', en: 'Fazail-e-Ramzan' },
    subtitle: {
      ur: 'روزے، سحری و افطار، تراویح، شبِ قدر اور اعتکاف کی برکات',
      hi: 'रोज़े, सहरी व इफ़्तार, तरावीह, शब-ए-क़द्र और एतिकाफ़ की बरकतें',
      en: 'Blessings of fasting, Taraweeh, Laylatul Qadr & Itikaf',
    },
  },
  {
    id: 'fazail_zikr',
    title: { ur: 'فضائلِ ذکر', hi: 'फ़ज़ाइल-ए-ज़िक्र', en: 'Fazail-e-Zikr' },
    subtitle: {
      ur: 'ذکرِ الٰہی، کلمہ طیبہ، تسبیحات اور استغفار کی فضیلت',
      hi: 'ज़िक्र-ए-इलाही, कलिमा तैयिबा, तस्बीहात और इस्तिग़फ़ार',
      en: 'Remembrance of Allah, Kalima, Tasbihat & Istighfar',
    },
  },
  {
    id: 'fazail_tabligh',
    title: { ur: 'فضائلِ تبلیغ', hi: 'फ़ज़ाइल-ए-तब्लीग़', en: 'Fazail-e-Tabligh' },
    subtitle: {
      ur: 'امر بالمعروف، دعوتِ دین، اخلاص اور امت کی خیرخواہی',
      hi: 'अम्र बिल-मारूफ़, दावत-ए-दीन, इख़्लास और उम्मत की ख़ैरख़्वाही',
      en: 'Calling to goodness, sincerity & service to the Ummah',
    },
  },
  {
    id: 'fazail_durood',
    title: { ur: 'فضائلِ درود شریف', hi: 'फ़ज़ाइल-ए-दुरूद शरीफ़', en: 'Fazail-e-Durood' },
    subtitle: {
      ur: 'نبی کریم ﷺ پر درود و سلام بھیجنے کی عظمت اور برکتیں',
      hi: 'नबी करीम ﷺ पर दुरूद व सलाम भेजने की अज़मत और बरकतें',
      en: 'Sending blessings & Salawat upon Prophet Muhammad ﷺ',
    },
  },
  {
    id: 'fazail_sadaqat',
    title: { ur: 'فضائلِ صدقات', hi: 'फ़ज़ाइल-ए-सदक़ात', en: 'Fazail-e-Sadaqat' },
    subtitle: {
      ur: 'انفاق فی سبیل اللہ، زکوٰۃ، پوشیدہ صدقہ اور صدقہ جاریہ',
      hi: 'अल्लाह की राह में ख़र्च, ज़कात, गुप्त सदक़ा और सदक़ा-ए-जारिया',
      en: 'Charity, Zakat, secret giving & Sadaqah Jariyah',
    },
  },
  {
    id: 'hikayat_sahaba',
    title: { ur: 'حکایاتِ صحابہؓ', hi: 'हिकायत-ए-सहाबाؓ', en: 'Hikayat-e-Sahaba' },
    subtitle: {
      ur: 'صحابہ کرامؓ کا استقامت، ایثار، تقویٰ اور عشقِ رسول ﷺ',
      hi: 'सहाबा किरामؓ की इस्तिक़ामत, ईसार, तक़वा और इश्क़-ए-रसूल ﷺ',
      en: 'Inspiring stories of steadfastness, sacrifice & piety',
    },
  },
];

export const FAZAIL_CHAPTERS: FazailChapter[] = [
  // ── 1. FAZAIL-E-NAMAZ ──
  {
    id: 'namaz_01',
    bookId: 'fazail_namaz',
    chapterNo: 1,
    arabicQuote: 'إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ ۗ وَلَذِكْرُ اللَّهِ أَكْبَرُ',
    reference: {
      ur: 'سورۃ العنکبوت: 45 · صحیح البخاری 528',
      hi: 'सूरह अल-अंकबूत: 45 · सहीह बुख़ारी 528',
      en: 'Surah Al-Ankabut 29:45 · Sahih al-Bukhari 528',
    },
    title: {
      ur: 'پانچ وقت کی نماز گناہوں کا کفارہ اور دین کا ستون ہے',
      hi: 'पाँच वक़्त की नमाज़ गुनाहों का कफ़्फ़ारा और दीन का स्तंभ है',
      en: 'Five Daily Prayers Wash Away Sins and Uphold Faith',
    },
    summary: {
      ur: 'نماز مومن کی معراج ہے جو دل کو پاک کرتی ہے اور انسان کو بے حیائی و برائی سے روکتی ہے۔',
      hi: 'नमाज़ मोमिन की मिराज है जो दिल को पाक करती है और बुराई व बेहयाई से रोकती है।',
      en: 'Salah purifies the heart and shields the believer from indecency and wrongdoing.',
    },
    body: {
      ur: 'نبی کریم ﷺ نے صحابہ کرامؓ سے فرمایا: بتاؤ اگر تم میں سے کسی کے دروازے پر نہر بہتی ہو اور وہ اس میں روزانہ پانچ مرتبہ غسل کرے تو کیا اس کے بدن پر کوئی میل باقی رہے گا؟ صحابہؓ نے عرض کیا: بالکل نہیں۔ آپ ﷺ نے فرمایا: یہی مثال پانچ وقت کی نمازوں کی ہے کہ اللہ تعالیٰ ان کے ذریعے خطاؤں اور گناہوں کو مٹا دیتا ہے۔ شیخ الحدیث حضرت مولانا محمد زکریاؒ فضائلِ نماز میں فرماتے ہیں کہ نماز اسلام کا سب سے اہم رکن ہے اور قیامت کے دن سب سے پہلے نماز ہی کا حساب لیا جائے گا؛ اگر نماز درست ہوئی تو باقی تمام اعمال بھی کامیاب ہوں گے۔',
      hi: 'नबी करीम ﷺ ने सहाबा किरामؓ से फ़रमाया: बताओ अगर तुम में से किसी के दरवाज़े पर नहर बहती हो और वह उसमें रोज़ाना पाँच बार नहाए, तो क्या उसके शरीर पर कोई मैल बाकी रहेगा? सहाबाؓ ने अर्ज़ किया: बिल्कुल नहीं। आप ﷺ ने फ़रमाया: यही मिसाल पाँच वक़्त की नमाज़ों की है, अल्लाह तआला इनके ज़रिए गुनाहों को मिटा देता है। फ़ज़ाइल-ए-नमाज़ में बयान है कि क़ियामत के दिन सबसे पहले नमाज़ का हिसाब होगा; यदि नमाज़ दुरुस्त रही तो बाक़ी आमाल भी कामयाब होंगे।',
      en: 'The Prophet ﷺ asked his companions: "If there were a river at the door of any of you and he bathed in it five times a day, would any dirt remain on him?" They replied, "No." He ﷺ said: "That is the likeness of the five daily prayers, through which Allah wipes away sins." In Fazail-e-Namaz, it is emphasized that Salah is the pillar of Islam and the very first deed to be accounted for on the Day of Judgement; when Salah is sound, the rest of a believer’s deeds prosper.',
    },
    takeaway: {
      ur: 'عملی سبق: ہر نماز کو اس کے اول وقت پر ادا کرنے کی پختہ نیت کریں۔',
      hi: 'अमली सबक़: हर नमाज़ को उसके अव्वल वक़्त पर अदा करने की पक्की नीयत करें।',
      en: 'Practical takeaway: Commit to praying every Salah promptly at its earliest time.',
    },
  },
  {
    id: 'namaz_02',
    bookId: 'fazail_namaz',
    chapterNo: 2,
    arabicQuote: 'صَلَاةُ الْجَمَاعَةِ تَفْضُلُ صَلَاةَ الْفَذِّ بِسَبْعٍ وَعِشْرِينَ دَرَجَةً',
    reference: {
      ur: 'صحیح البخاری 645 · جامع الترمذی 241',
      hi: 'सहीह बुख़ारी 645 · जामे तिरमिज़ी 241',
      en: 'Sahih al-Bukhari 645 · Jami at-Tirmidhi 241',
    },
    title: {
      ur: 'باجماعت نماز اور چالیس دن تکبیرِ اولیٰ کی عظیم فضیلت',
      hi: 'बाजमाअत नमाज़ और चालीस दिन तकबीर-ए-ऊला की अज़ीम फ़ज़ीलत',
      en: 'Congregational Salah & Forty Days with the First Takbeer',
    },
    summary: {
      ur: 'مسجد میں باجماعت نماز پڑھنے کا ثواب تنہا نماز سے ستائیس گنا زیادہ ہے اور تکبیرِ اولیٰ پر دو براتیں ملتی ہیں۔',
      hi: 'मस्जिद में जमाअत के साथ नमाज़ का सवाब अकेले पढ़ने से सत्ताईस गुना ज़्यादा है और तकबीर-ए-ऊला पर दो आज़ादियाँ मिलती हैं।',
      en: 'Praying in congregation multiplies reward twenty-seven times, and forty days with Takbeer-e-Ula grants two protections.',
    },
    body: {
      ur: 'حضور اکرم ﷺ کا ارشاد ہے کہ باجماعت نماز اکیلے نماز پڑھنے سے ستائیس درجے زیادہ فضیلت رکھتی ہے۔ مزید فرمایا کہ جو شخص چالیس دن تک اخلاص کے ساتھ اللہ کے لیے باجماعت نماز اس طرح ادا کرے کہ تکبیرِ اولیٰ (پہلی تکبیر) اس سے فوت نہ ہو، تو اس کے لیے دو براتیں لکھ دی جاتی ہیں: ایک جہنم کی آگ سے نجات اور دوسری نفاق سے براءت۔ مسجد کی طرف اٹھنے والے ہر قدم پر ایک نیکی لکھی جاتی ہے، ایک درجہ بلند ہوتا ہے اور ایک گناہ معاف کیا جاتا ہے۔',
      hi: 'हुज़ूर अकरम ﷺ का इरशाद है कि जमाअत के साथ नमाज़ अकेले पढ़ने से सत्ताईस दर्जे अधिक फ़ज़ीलत रखती है। एक अन्य हदीस में फ़रमाया कि जो व्यक्ति चालीस दिन तक इख़्लास से जमाअत के साथ इस तरह नमाज़ पढ़े कि पहली तकबीर (तकबीर-ए-ऊला) न छूटे, उसके लिए दो आज़ादियाँ लिख दी जाती हैं—एक जहन्नम की आग से और दूसरी निफ़ाक़ से। मस्जिद की ओर उठने वाले हर क़दम पर नेकी लिखी जाती है और गुनाह माफ़ होते हैं।',
      en: 'The Prophet ﷺ taught that congregational prayer excels individual prayer by twenty-seven degrees. Furthermore, whoever prays in congregation for forty consecutive days sincerely for Allah, catching the opening Takbeer (Takbeer-e-Ula), is granted two immunities: freedom from the Hellfire and freedom from hypocrisy. Every step walked toward the mosque elevates a believer’s rank and erases a sin.',
    },
    takeaway: {
      ur: 'عملی سبق: اذان سنتے ہی وضو کر کے مسجد پہنچنے اور پہلی صف میں شامل ہونے کا اہتمام کریں۔',
      hi: 'अमली सबक़: अज़ान सुनते ही वुज़ू करके मस्जिद पहुँचने और पहली सफ़ में शामिल होने की कोशिश करें।',
      en: 'Practical takeaway: Make Wudu at the Adhan and aim to reach the mosque before Iqamah for Takbeer-e-Ula.',
    },
  },
  {
    id: 'namaz_03',
    bookId: 'fazail_namaz',
    chapterNo: 3,
    arabicQuote: 'قَدْ أَفْلَحَ الْمُؤْمِنُونَ ۝ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ',
    reference: {
      ur: 'سورۃ المؤمنون: 1–2 · صحیح مسلم 228',
      hi: 'सूरह अल-मोमिनून: 1–2 · सहीह मुस्लिम 228',
      en: 'Surah Al-Mu’minun 23:1–2 · Sahih Muslim 228',
    },
    title: {
      ur: 'نماز میں خشوع، خضوع اور اطمینانِ قلب کی حقیقت',
      hi: 'नमाज़ में ख़ुशू, ख़ुज़ू और दिल के इत्मीनान की हक़ीक़त',
      en: 'Khushu (Humility) and Presence of Heart in Prayer',
    },
    summary: {
      ur: 'کامیاب مومن وہ ہیں جو اپنی نمازوں میں کامل توجہ، عاجزی اور سکون کے ساتھ اللہ کے حضور کھڑے ہوتے ہیں۔',
      hi: 'कामयाब मोमिन वे हैं जो अपनी नमाज़ों में पूरी तवज्जोह, आजीज़ी और सुकून के साथ अल्लाह के हुज़ूर खड़े होते हैं।',
      en: 'Successful believers stand before Allah with deep focus, stillness, and sincere humility.',
    },
    body: {
      ur: 'قرآنِ مجید نے فلاح پانے والے مومنین کی پہلی صفت یہ بیان فرمائی ہے کہ وہ اپنی نماز میں خشوع و خضوع اختیار کرتے ہیں۔ فضائلِ نماز میں بیان کیا گیا ہے کہ خشوع کی روح یہ ہے کہ نمازی یہ تصور کرے کہ وہ اللہ رب العزت کے سامنے کھڑا ہے اور اللہ اسے دیکھ رہا ہے۔ رکوع اور سجدے کو اطمینان سے ادا کرنا، قرآن کی آیات اور تسبیحات کے معنی پر غور کرنا اور دنیاوی خیالات کو جھٹک دینا نماز کو زندہ کر دیتا ہے۔ رسول اللہ ﷺ نے فرمایا کہ بندہ اپنے رب کے سب سے زیادہ قریب سجدے کی حالت میں ہوتا ہے، لہٰذا سجدے میں خوب دعا مانگو۔',
      hi: 'क़ुरआन मजीद ने कामयाब मोमिनों की पहली पहचान यह बताई है कि वे अपनी नमाज़ में ख़ुशू और आजिज़ी रखते हैं। ख़ुशू की रूह यह है कि नमाज़ी यह एहसास करे कि वह अल्लाह रब्बुल इज़्ज़त के सामने खड़ा है और अल्लाह उसे देख रहा है। रुकू व सजदे को इत्मीनान से अदा करना और आयतों के मानी पर ध्यान देना नमाज़ में जान डाल देता है। नबी ﷺ ने फ़रमाया कि बंदा अपने रब के सबसे ज़्यादा क़रीब सजदे की हालत में होता है।',
      en: 'The Noble Quran declares that the foremost quality of truly successful believers is humility and concentration (Khushu) in Salah. Fazail-e-Namaz explains that Khushu begins by realizing you stand directly before the Almighty while He watches over your heart. Performing Ruku and Sujood calmly without rushing, reflecting on the recited verses, and lengthening supplication in prostration—when a servant is closest to Allah—transforms routine prayer into spiritual ascent.',
    },
    takeaway: {
      ur: 'عملی سبق: رکوع اور سجدے میں جلدی نہ کریں؛ ہر تسبیح ٹھہر کر دل کی توجہ سے پڑھیں۔',
      hi: 'अमली सबक़: रुकू और सजदे में जल्दबाज़ी न करें; हर तस्बीह ठहरकर दिल की तवज्जोह से पढ़ें।',
      en: 'Practical takeaway: Slow down every Ruku and Sujood so each Tasbih is spoken with presence of heart.',
    },
  },
  {
    id: 'namaz_04',
    bookId: 'fazail_namaz',
    chapterNo: 4,
    arabicQuote: 'وَمِنَ اللَّيْلِ فَتَهَجَّدْ بِهِ نَافِلَةً لَّكَ عَسَىٰ أَن يَبْعَثَكَ رَبُّكَ مَقَامًا مَّحْمُودًا',
    reference: {
      ur: 'سورۃ بنی اسرائیل: 79 · صحیح مسلم 728',
      hi: 'सूरह बनी इस्राईल: 79 · सहीह मुस्लिम 728',
      en: 'Surah Al-Isra 17:79 · Sahih Muslim 728',
    },
    title: {
      ur: 'سننِ مؤکدہ، اشراق، چاشت اور تہجد کی برکتیں',
      hi: 'सुन्नत-ए-मुअक्कदा, इशराक़, चाश्त और तहज्जुद की बरकतें',
      en: 'Virtues of Sunnah Prayers, Ishraq, Chasht & Tahajjud',
    },
    summary: {
      ur: 'بارہ رکعت سننِ مؤکدہ پر جنت میں گھر اور تہجد کی نماز پر اللہ کی خصوصی قربت حاصل ہوتی ہے۔',
      hi: 'बारह रकात सुन्नत-ए-मुअक्कदा पर जन्नत में घर और तहज्जुद पर अल्लाह की विशेष क़ुर्बत मिलती है।',
      en: 'Twelve daily Sunnah Rakaat build a home in Paradise, while Tahajjud brings unmatched closeness to Allah.',
    },
    body: {
      ur: 'ام المؤمنین حضرت ام حبیبہؓ سے روایت ہے کہ رسول اللہ ﷺ نے فرمایا: جو مسلمان روزانہ فرضوں کے علاوہ بارہ رکعت سنتیں (فجر سے پہلے 2، ظہر سے پہلے 4 اور بعد 2، مغرب کے بعد 2، عشاء کے بعد 2) پابندی سے پڑھے، اللہ تعالیٰ اس کے لیے جنت میں ایک محل تعمیر فرما دیتا ہے۔ اسی طرح فجر کے بعد ذکر میں بیٹھ کر اشراق پڑھنے پر کامل حج و عمرہ کا ثواب ملتا ہے، اور رات کے آخری حصے میں تہجد پڑھنا نیک بندوں کا شعار، گناہوں کا کفارہ اور دعاؤں کی قبولیت کا بہترین وقت ہے۔',
      hi: 'हज़रत उम्म हबीबाؓ से रिवायत है कि रसूलुल्लाह ﷺ ने फ़रमाया: जो मुसलमान रोज़ाना फ़र्ज़ों के अलावा बारह रकात सुन्नतें पाबंदी से पढ़े, अल्लाह उसके लिए जन्नत में एक घर बना देता है। इसी तरह फ़ज्र के बाद ज़िक्र करके इशराक़ पढ़ने पर कामिल हज व उमराह का सवाब मिलता है, और रात के आख़िरी हिस्से में तहज्जुद पढ़ना नेक बंदों की पहचान और दुआ क़ुबूल होने का सबसे बेहतरीन वक़्त है।',
      en: 'Umm Habibah (RA) narrated that the Prophet ﷺ said: "Whoever regularly prays twelve voluntary Sunnah Rakaat each day—two before Fajr, four before and two after Dhuhr, two after Maghrib, and two after Isha—Allah builds for them a house in Paradise." Likewise, remaining in remembrance after Fajr until Ishraq carries the reward of a complete Hajj and Umrah, and standing for Tahajjud in the last third of the night is the hallmark of the righteous and the hour of answered prayers.',
    },
    takeaway: {
      ur: 'عملی سبق: فرضوں کے ساتھ بارہ سنتوں کی حفاظت کریں اور فجر سے دس منٹ پہلے دو رکعت تہجد کی عادت ڈالیں۔',
      hi: 'अमली सबक़: फ़र्ज़ों के साथ बारह सुन्नतों की पाबंदी करें और फ़ज्र से 10 मिनट पहले दो रकात तहज्जुद की आदत डालें।',
      en: 'Practical takeaway: Guard the 12 daily Sunnah Rakaat and wake just 10 minutes before Fajr for 2 Rakaat of Tahajjud.',
    },
  },
  {
    id: 'namaz_05',
    bookId: 'fazail_namaz',
    chapterNo: 5,
    arabicQuote: 'فَخَلَفَ مِن بَعْدِهِمْ خَلْفٌ أَضَاعُوا الصَّلَاةَ وَاتَّبَعُوا الشَّهَوَاتِ فَسَوْفَ يَلْقَوْنَ غَيًّا',
    reference: {
      ur: 'سورۃ مریم: 59 · مسند احمد 6576',
      hi: 'सूरह मरयम: 59 · मुसनद अहमद 6576',
      en: 'Surah Maryam 19:59 · Musnad Ahmad 6576',
    },
    title: {
      ur: 'نماز میں سستی اور ترکِ نماز کی سخت وعیدیں',
      hi: 'नमाज़ में सुस्ती और नमाज़ छोड़ने की सख़्त चेतावनी',
      en: 'Severe Warnings Against Neglecting or Delaying Salah',
    },
    summary: {
      ur: 'نماز کی پابندی کرنے والے کے لیے قیامت کے دن نور اور نجات ہوگی، جبکہ جان بوجھ کر چھوڑنے پر سخت وعید ہے۔',
      hi: 'नमाज़ की पाबंदी करने वाले के लिए क़ियामत में नूर व निजात होगी, जबकि जानबूझकर छोड़ने पर सख़्त वईद है।',
      en: 'Regular Salah becomes light and salvation on Judgement Day, while deliberate neglect brings grave peril.',
    },
    body: {
      ur: 'حضرت عبداللہ بن عمروؓ سے روایت ہے کہ ایک دن نبی کریم ﷺ نے نماز کا ذکر کرتے ہوئے فرمایا: جو شخص نماز کی پابندی کرے گا تو یہ نماز قیامت کے دن اس کے لیے نور، دلیل اور نجات کا سبب ہوگی؛ اور جو اس کی حفاظت نہ کرے گا تو اس کے لیے نہ نور ہوگا، نہ دلیل اور نہ نجات۔ قرآنِ کریم میں ان لوگوں کے لیے سخت عذاب کا ذکر آیا ہے جو نمازوں کو ضائع کرتے ہیں اور خواہشاتِ نفس کے پیچھے لگ جاتے ہیں۔ لہٰذا ہر مسلمان پر لازم ہے کہ وہ خود بھی پابندی سے نماز پڑھے اور اپنے گھر والوں کو بھی محبت اور نرمی سے نماز کی تلقین کرے۔',
      hi: 'हज़रत अब्दुल्लाह बिन अम्रؓ से रिवायत है कि नबी करीम ﷺ ने फ़रमाया: जो व्यक्ति नमाज़ की पाबंदी करेगा, वह क़ियामत के दिन उसके लिए नूर, दलील और निजात का ज़रिया होगी; और जो इसकी हिफ़ाज़त नहीं करेगा उसके लिए न नूर होगा, न दलील और न निजात। क़ुरआन मजीद में नमाज़ ज़ाया करने वालों के लिए सख़्त अज़ाब का ज़िक्र है। इसलिए हर मुसलमान का फ़र्ज़ है कि वह स्वयं नमाज़ पढ़े और अपने परिवार को भी प्रेम से नमाज़ की ताकीद करे।',
      en: 'Abdullah ibn Amr (RA) reported that the Prophet ﷺ said regarding Salah: "Whoever guards it carefully, it will be a light, a proof, and salvation for him on the Day of Resurrection; and whoever neglects it will have no light, no proof, and no salvation." The Quran warns starkly against those who squander Salah in pursuit of desires. Every believer must therefore safeguard their own five prayers and gently encourage their household to establish Salah.',
    },
    takeaway: {
      ur: 'عملی سبق: اگر کبھی کوئی نماز قضا ہو جائے تو فوراً توبہ کر کے اس کی قضا ادا کریں اور گھر میں نماز کا ماحول بنائیں۔',
      hi: 'अमली सबक़: यदि कभी कोई नमाज़ छूट जाए तो तुरंत तौबा करके क़ज़ा अदा करें और घर में नमाज़ का माहौल बनाएं।',
      en: 'Practical takeaway: Never leave a missed prayer uncompensated—repent promptly, make it up, and nurture Salah at home.',
    },
  },

  // ── 2. FAZAIL-E-QURAN ──
  {
    id: 'quran_01',
    bookId: 'fazail_quran',
    chapterNo: 1,
    arabicQuote: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    reference: {
      ur: 'صحیح البخاری 5027',
      hi: 'सहीह बुख़ारी 5027',
      en: 'Sahih al-Bukhari 5027',
    },
    title: {
      ur: 'تم میں سب سے بہترین وہ ہے جو قرآن سیکھے اور سکھائے',
      hi: 'तुम में सबसे बेहतरीन वह है जो क़ुरआन सीखे और सिखाए',
      en: 'The Best Among You Learn and Teach the Quran',
    },
    summary: {
      ur: 'قرآنِ پاک کو تجوید و ادب سے سیکھنا اور دوسروں کو سکھانا تمام مشاغل میں سب سے بلند شرف ہے۔',
      hi: 'क़ुरआन पाक को सही तजवीद व अदब से सीखना और दूसरों को सिखाना सबसे बड़ा सम्मान है।',
      en: 'Learning the Noble Quran with accuracy and teaching it to others is the highest honor in this life.',
    },
    body: {
      ur: 'حضرت عثمان بن عفانؓ روایت کرتے ہیں کہ حضور نبی کریم ﷺ نے ارشاد فرمایا: تم میں سے سب سے بہتر شخص وہ ہے جو خود قرآن سیکھے اور دوسروں کو سکھائے۔ حضرت ابوعبدالرحمن سلمیؒ نے اسی حدیث کی بنا پر چالیس سال سے زائد عرصہ مسجد کوفہ میں لوگوں کو قرآن کی تعلیم دی۔ فضائلِ قرآن میں حضرت شیخ الحدیثؒ فرماتے ہیں کہ قرآن اللہ تعالیٰ کا زندہ کلام ہے؛ جو گھر تلاوتِ قرآن سے آباد ہوتا ہے وہاں رحمت کے فرشتے اترتے ہیں اور برکتیں نازل ہوتی ہیں۔',
      hi: 'हज़रत उस्मान बिन अफ़्फ़ानؓ रिवायत करते हैं कि रसूलुल्लाह ﷺ ने फ़रमाया: तुम में से सबसे बेहतर व्यक्ति वह है जो क़ुरआन सीखे और दूसरों को सिखाए। हज़रत अबू अब्दुर्रहमान सुलमीؒ ने इसी हदीस के कारण चालीस वर्ष से अधिक समय तक मस्जिद में क़ुरआन की तालीम दी। जिस घर में क़ुरआन की तिलावत होती है, वहाँ रहमत के फ़रिश्ते उतरते हैं और बरकतें आती हैं।',
      en: 'Uthman ibn Affan (RA) narrated that the Prophet ﷺ said: "The best among you are those who learn the Quran and teach it." Inspired by this Hadith, Abu Abdur-Rahman as-Sulami taught the Quran in the mosque of Kufa for over forty years. Fazail-e-Quran reminds us that the Quran is the living Word of Allah; homes illuminated by its recitation draw angels of mercy and abundant blessings.',
    },
    takeaway: {
      ur: 'عملی سبق: روزانہ تھوڑا ہی سہی مگر تجوید کے ساتھ قرآن پڑھیں اور اپنے بچوں کی دینی تعلیم کا اہتمام کریں۔',
      hi: 'अमली सबक़: रोज़ाना थोड़ा ही सही पर सही तजवीद से क़ुरआन पढ़ें और बच्चों की दीनी तालीम का ध्यान रखें।',
      en: 'Practical takeaway: Recite even a short portion daily with care and invest in teaching the Quran to your family.',
    },
  },
  {
    id: 'quran_02',
    bookId: 'fazail_quran',
    chapterNo: 2,
    arabicQuote: 'مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ وَالْحَسَنَةُ بِعَشْرِ أَمْثَالِهَا',
    reference: {
      ur: 'جامع الترمذی 2910',
      hi: 'जामे तिरमिज़ी 2910',
      en: 'Jami at-Tirmidhi 2910',
    },
    title: {
      ur: 'قرآنِ کریم کے ہر ایک حرف پر دس نیکیاں',
      hi: 'क़ुरआन करीम के हर एक अक्षर (हर्फ़) पर दस नेकियाँ',
      en: 'Ten Rewards for Every Single Letter Recited',
    },
    summary: {
      ur: 'قرآن پڑھنے والے کو ہر ایک حرف کے بدلے دس نیکیاں ملتی ہیں اور اٹک کر پڑھنے والے کے لیے دگنا اجر ہے۔',
      hi: 'क़ुरआन पढ़ने वाले को हर एक हर्फ़ पर दस नेकियाँ मिलती हैं और अटक-अटक कर पढ़ने वाले को दोगुना सवाब मिलता है।',
      en: 'Every letter recited earns ten rewards, and those who struggle while learning receive a double reward.',
    },
    body: {
      ur: 'حضرت عبداللہ بن مسعودؓ سے روایت ہے کہ نبی کریم ﷺ نے فرمایا: جس شخص نے اللہ کی کتاب کا ایک حرف پڑھا اس کے لیے ایک نیکی ہے اور ہر نیکی دس گنا کر کے دی جاتی ہے۔ میں یہ نہیں کہتا کہ "الم" ایک حرف ہے، بلکہ الف ایک حرف ہے، لام ایک حرف ہے اور میم ایک حرف ہے۔ یعنی صرف "الم" پڑھنے پر تیس نیکیاں ملتی ہیں۔ اور حضرت عائشہؓ کی روایت میں ہے کہ جو شخص قرآن ماہرانہ انداز سے پڑھتا ہے وہ معزز فرشتوں کے ساتھ ہے، اور جو مشکل سے اٹک اٹک کر پڑھتا ہے اس کے لیے دوہرا اجر ہے: ایک تلاوت کا اور دوسرا مشقت کا۔',
      hi: 'हज़रत अब्दुल्लाह बिन मसऊदؓ से रिवायत है कि नबी ﷺ ने फ़रमाया: जिसने अल्लाह की किताब का एक हर्फ़ पढ़ा, उसे एक नेकी मिलती है और हर नेकी का सवाब दस गुना है। मैं यह नहीं कहता कि "अलिफ़-लाम-मीम" एक हर्फ़ है, बल्कि अलिफ़ एक हर्फ़, लाम एक हर्फ़ और मीम एक हर्फ़ है—अर्थात् केवल "अलिफ़-लाम-मीम" पर तीस नेकियाँ मिलती हैं। और जो अटक-अटक कर मेहनत से पढ़ता है, उसे दोगुना सवाब मिलता है।',
      en: 'Abdullah ibn Mas’ud (RA) narrated that the Prophet ﷺ said: "Whoever recites one letter from the Book of Allah receives one good deed, and each good deed is multiplied tenfold. I do not say Alif-Lam-Meem is one letter; rather Alif is a letter, Lam is a letter, and Meem is a letter." And Aishah (RA) reported that the fluent reciter is with the noble angels, while one who recites with difficulty receives a double reward—one for reading and one for the effort.',
    },
    takeaway: {
      ur: 'عملی سبق: تلاوت میں کبھی مایوس نہ ہوں؛ روزانہ کم از کم ایک رکوع یا ایک صفحہ ضرور تلاوت کریں۔',
      hi: 'अमली सबक़: तिलावत में कभी निराश न हों; रोज़ाना कम से कम एक रुकू या एक पन्ना ज़रूर पढ़ें।',
      en: 'Practical takeaway: Never feel discouraged if you read slowly—make at least one page of Quran part of your daily routine.',
    },
  },
  {
    id: 'quran_03',
    bookId: 'fazail_quran',
    chapterNo: 3,
    arabicQuote: 'اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ',
    reference: {
      ur: 'صحیح مسلم 804 · سنن ابی داؤد 1453',
      hi: 'सहीह मुस्लिम 804 · सुनन अबू दाऊद 1453',
      en: 'Sahih Muslim 804 · Sunan Abi Dawud 1453',
    },
    title: {
      ur: 'قیامت کے دن قرآن کی شفاعت اور حافظِ قرآن کے والدین کا تاج',
      hi: 'क़ियामत के दिन क़ुरआन की शफ़ाअत और हाफ़िज़ के माता-पिता का ताज',
      en: 'Intercession of the Quran & Crown of Light for Parents of a Hafiz',
    },
    summary: {
      ur: 'قرآن اپنے پڑھنے والوں کی شفاعت کرے گا اور عمل کرنے والے حافظ کے والدین کو نور کا تاج پہنایا جائے گا۔',
      hi: 'क़ुरआन अपने पढ़ने वालों की सिफ़ारिश करेगा और अमल करने वाले हाफ़िज़ के माता-पिता को नूर का ताज पहनाया जाएगा।',
      en: 'The Quran will intercede for its companions, and parents of a practicing Hafiz will be crowned with light.',
    },
    body: {
      ur: 'نبی کریم ﷺ نے فرمایا: قرآن پڑھا کرو، کیونکہ وہ قیامت کے دن اپنے پڑھنے والوں کے لیے شفاعت کرنے والا بن کر آئے گا۔ اور ایک حدیث میں فرمایا کہ جس شخص نے قرآن پڑھا اور اس پر عمل کیا، قیامت کے دن اس کے والدین کو ایسا تاج پہنایا جائے گا جس کی روشنی دنیا کے سورج کی روشنی سے بھی زیادہ خوبصورت ہوگی۔ پس خود اس شخص کے ثواب کا کیا عالم ہوگا جس نے اس پر عمل کیا! فضائلِ قرآن میں آتا ہے کہ صاحبِ قرآن سے جنت میں کہا جائے گا: پڑھتا جا اور درجے چڑھتا جا، تیرا مقام آخری آیت کے پاس ہوگا۔',
      hi: 'नबी करीम ﷺ ने फ़रमाया: क़ुरआन पढ़ा करो, क्योंकि यह क़ियामत के दिन अपने पढ़ने वालों के लिए शफ़ाअत (सिफ़ारिश) बनकर आएगा। और जिसने क़ुरआन पढ़ा और उस पर अमल किया, क़ियामत में उसके माता-पिता को ऐसा ताज पहनाया जाएगा जिसकी रोशनी दुनिया के सूरज से भी अधिक सुंदर होगी। जन्नत में साहिब-ए-क़ुरआन से कहा जाएगा: पढ़ते जाओ और दर्जे चढ़ते जाओ।',
      en: 'The Prophet ﷺ urged: "Recite the Quran, for on the Day of Resurrection it will come as an intercessor for its companions." He ﷺ also promised that for one who learns the Quran and acts upon it, their parents will be adorned on Judgement Day with a crown whose radiance surpasses the sun of this world. In Paradise, the companion of the Quran will be told: "Recite and ascend—your rank is at the very last verse you recite."',
    },
    takeaway: {
      ur: 'عملی سبق: صرف تلاوت پر اکتفا نہ کریں بلکہ قرآن کے احکام کو زندگی میں نافذ کرنے کی فکر کریں۔',
      hi: 'अमली सबक़: केवल पढ़ने तक सीमित न रहें, बल्कि क़ुरआन के पैग़ाम को अपने अमल में उतारें।',
      en: 'Practical takeaway: Pair daily recitation with understanding and acting upon the Quran’s guidance.',
    },
  },
  {
    id: 'quran_04',
    bookId: 'fazail_quran',
    chapterNo: 4,
    arabicQuote: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',
    reference: {
      ur: 'صحیح البخاری 5006 · سنن النسائی الکبریٰ 9928 · جامع الترمذی 2891',
      hi: 'सहीह बुख़ारी 5006 · सुनन नसाई 9928 · तिरमिज़ी 2891',
      en: 'Sahih al-Bukhari 5006 · Sunan an-Nasa’i 9928 · Tirmidhi 2891',
    },
    title: {
      ur: 'سورۃ الفاتحہ، آیۃ الکرسی، سورۃ یٰسین اور سورۃ الملک کے فضائل',
      hi: 'सूरह फ़ातिहा, आयतुल कुर्सी, सूरह यासीन और सूरह मुल्क की फ़ज़ीलतें',
      en: 'Virtues of Surah Al-Fatihah, Ayat-ul-Kursi, Yaseen & Al-Mulk',
    },
    summary: {
      ur: 'ہر فرض نماز کے بعد آیۃ الکرسی، رات کو سورۃ الملک، اور صبح سورۃ یٰسین پڑھنے کی عظیم برکات۔',
      hi: 'हर फ़र्ज़ नमाज़ के बाद आयतुल कुर्सी, रात को सूरह मुल्क और सुबह सूरह यासीन पढ़ने की अज़ीम बरकतें।',
      en: 'Ayat-ul-Kursi after every Salah, Surah Al-Mulk before sleep, and Surah Al-Fatihah carry extraordinary protection.',
    },
    body: {
      ur: 'فضائلِ قرآن میں مخصوص سورتوں کے بے شمار فضائل بیان کیے گئے ہیں: سورۃ الفاتحہ قرآن کی سب سے عظیم سورت اور ہر بیماری کے لیے شفا ہے۔ جو شخص ہر فرض نماز کے بعد آیۃ الکرسی پڑھے، اس کے اور جنت کے درمیان صرف موت حائل رہتی ہے۔ سورۃ الملک (تبارک الذی) تیس آیات پر مشتمل ایسی سورت ہے جو اپنے پڑھنے والے کی قبر کے عذاب سے حفاظت کرتی اور شفاعت کرتی ہے۔ سورۃ الاخلاص (قل ہو اللہ احد) تہائی قرآن کے برابر ہے، اور سورۃ الکہف جمعہ کے دن پڑھنے سے اگلے جمعہ تک نور عطا ہوتا ہے۔',
      hi: 'फ़ज़ाइल-ए-क़ुरआन में विशेष सूरतों की अज़ीम फ़ज़ीलतें आई हैं: सूरह फ़ातिहा क़ुरआन की सबसे बड़ी सूरत और हर रोग के लिए शिफ़ा है। जो हर फ़र्ज़ नमाज़ के बाद आयतुल कुर्सी पढ़े, उसके और जन्नत के बीच केवल मौत का फ़ासला रहता है। सूरह मुल्क रात को पढ़ने वाले की क़ब्र के अज़ाब से हिफ़ाज़त करती है। सूरह इख़्लास एक तिहाई क़ुरआन के बराबर है और जुमा के दिन सूरह कहफ़ पढ़ने से अगले जुमा तक नूर मिलता है।',
      en: 'Fazail-e-Quran highlights extraordinary rewards for specific Surahs: Surah Al-Fatihah is the greatest Surah and a spiritual cure; reciting Ayat-ul-Kursi after every obligatory Salah leaves only death between the believer and Paradise; Surah Al-Mulk (30 verses) shields its nightly reciter from the punishment of the grave; Surah Al-Ikhlas equals one-third of the Quran in reward; and Surah Al-Kahf on Friday illuminates the believer until the next Friday.',
    },
    takeaway: {
      ur: 'عملی سبق: ہر فرض نماز کے بعد آیۃ الکرسی اور سونے سے پہلے سورۃ الملک پڑھنے کا معمول بنائیں۔',
      hi: 'अमली सबक़: हर फ़र्ज़ नमाज़ के बाद आयतुल कुर्सी और सोने से पहले सूरह मुल्क पढ़ने का नियम बनाएं।',
      en: 'Practical takeaway: Make Ayat-ul-Kursi after every Salah and Surah Al-Mulk before sleep unbreakable daily habits.',
    },
  },
  {
    id: 'quran_05',
    bookId: 'fazail_quran',
    chapterNo: 5,
    arabicQuote: 'وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا',
    reference: {
      ur: 'سورۃ المزمل: 4 · فضائلِ قرآن (آدابِ تلاوت)',
      hi: 'सूरह अल-मुज़म्मिल: 4 · फ़ज़ाइल-ए-क़ुरआन (आदाब-ए-तिलावत)',
      en: 'Surah Al-Muzzammil 73:4 · Fazail-e-Quran (Etiquettes)',
    },
    title: {
      ur: 'تلاوتِ قرآنِ مجید کے ظاہری اور باطنی آداب',
      hi: 'क़ुरआन मजीद की तिलावत के ज़ाहिरी व बातिनी आदाब',
      en: 'Outward and Inward Etiquettes of Reciting the Quran',
    },
    summary: {
      ur: 'باوضو، قبلہ رخ، مسواک کر کے ٹھہر ٹھہر کر اور دل کی عظمت کے ساتھ تلاوت کرنا قرآن کا حق ہے۔',
      hi: 'बावुज़ू, क़िब्ला रुख़, मिस्वाक करके ठहर-ठहर कर और दिल के अदब के साथ तिलावत करना क़ुरआन का हक़ है।',
      en: 'Reciting in Wudu, facing Qiblah, slowly with Tajweed and heartfelt awe honors the Word of Allah.',
    },
    body: {
      ur: 'فضائلِ قرآن کے خاتمے میں تلاوت کے آداب بیان کیے گئے ہیں: قرآنِ پاک کو باوضو ہو کر، مسواک کر کے، پاک جگہ پر قبلہ رخ بیٹھ کر اور نہایت وقار کے ساتھ پڑھنا چاہیے۔ شروع میں اعوذ باللہ اور بسم اللہ پڑھیں، جلدی جلدی پڑھنے کے بجائے ترتیل (ٹھہر ٹھہر کر اور صحیح مخارج کے ساتھ) تلاوت کریں۔ جہاں رحمت کی آیات آئیں وہاں اللہ سے رحمت کی دعا کریں، اور جہاں عذاب کا ذکر ہو وہاں پناہ مانگیں۔ مصحفِ شریف کو بلند اور پاک جگہ پر رکھیں اور اس کے اوپر کوئی دوسری کتاب یا چیز نہ رکھیں۔',
      hi: 'फ़ज़ाइल-ए-क़ुरआन में तिलावत के प्रमुख आदाब बताए गए हैं: क़ुरआन को बावुज़ू, मिस्वाक करके, पाक जगह पर क़िब्ला रुख़ बैठकर और पूर्ण अदब से पढ़ें। शुरू में अऊज़ुबिल्लाह व बिस्मिल्लाह पढ़ें और जल्दबाज़ी के बजाय तरतील (ठहर-ठहर कर सही उच्चारण) से पढ़ें। रहमत की आयतों पर दुआ करें और अज़ाब के ज़िक्र पर पनाह माँगें। मुसहफ़ शरीफ़ को ऊँची व पाक जगह पर रखें।',
      en: 'Fazail-e-Quran concludes with timeless etiquettes of recitation: perform Wudu, use Miswak, sit respectfully facing the Qiblah in a clean place, begin with Ta’awwudh and Bismillah, and recite measuredly (Tartil) rather than rushing. Pause to ask Allah for mercy at verses of mercy and seek refuge at verses of warning, and always keep the Mushaf elevated with dignity.',
    },
    takeaway: {
      ur: 'عملی سبق: تلاوت کے وقت موبائل خاموش رکھیں تاکہ دس منٹ بھی کامل ادب اور سکون سے گزرے۔',
      hi: 'अमली सबक़: तिलावत के समय फ़ोन साइलेंट रखें ताकि दस मिनट भी पूरे अदब और सुकून से बीतें।',
      en: 'Practical takeaway: Silence distractions during recitation so even ten minutes are spent in complete serenity.',
    },
  },

  // ── 3. FAZAIL-E-RAMZAN ──
  {
    id: 'ramzan_01',
    bookId: 'fazail_ramzan',
    chapterNo: 1,
    arabicQuote: 'شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ هُدًى لِّلنَّاسِ',
    reference: {
      ur: 'سورۃ البقرۃ: 185 · صحیح البخاری 1899',
      hi: 'सूरह अल-बक़रा: 185 · सहीह बुख़ारी 1899',
      en: 'Surah Al-Baqarah 2:185 · Sahih al-Bukhari 1899',
    },
    title: {
      ur: 'ماہِ رمضان کی عظمت، جنت کے دروازوں کا کھلنا اور رحمت کی بارش',
      hi: 'माह-ए-रमज़ान की अज़मत, जन्नत के दरवाज़ों का खुलना और रहमत की बारिश',
      en: 'Majesty of Ramadan: Gates of Paradise Opened & Mercy Poured',
    },
    summary: {
      ur: 'رمضان آتے ہی جنت کے دروازے کھول دیے جاتے ہیں، جہنم کے دروازے بند اور سرکش شیاطین قید کر دیے جاتے ہیں۔',
      hi: 'रमज़ान आते ही जन्नत के दरवाज़े खुल जाते हैं, जहन्नम के दरवाज़े बंद और सरकश शैतान क़ैद कर दिए जाते हैं।',
      en: 'When Ramadan enters, the gates of Paradise swing open, Hellfire is shut, and rebellious devils are chained.',
    },
    body: {
      ur: 'حضرت ابوہریرہؓ سے روایت ہے کہ رسول اللہ ﷺ نے فرمایا: جب رمضان المبارک کا مہینہ آتا ہے تو جنت کے دروازے کھول دیے جاتے ہیں، جہنم کے دروازے بند کر دیے جاتے ہیں اور شیاطین کو زنجیروں میں جکڑ دیا جاتا ہے۔ فضائلِ رمضان میں شعبان کے آخر میں حضور ﷺ کا مشہور خطبہ نقل ہے کہ یہ صبر، ہمدردی اور رزق میں برکت کا مہینہ ہے؛ اس کا پہلا عشرہ رحمت، درمیانی عشرہ مغفرت اور آخری عشرہ جہنم کی آگ سے آزادی کا ہے۔ اس ماہ میں ایک نفل کا ثواب فرض کے برابر اور ایک فرض کا ثواب ستر فرضوں کے برابر کر دیا جاتا ہے۔',
      hi: 'हज़रत अबू हुरैराؓ से रिवायत है कि रसूलुल्लाह ﷺ ने फ़रमाया: जब रमज़ान का महीना आता है तो जन्नत के दरवाज़े खोल दिए जाते हैं, जहन्नम के दरवाज़े बंद कर दिए जाते हैं और शैतानों को ज़ंजीरों में जकड़ दिया जाता है। यह सब्र, हमदर्दी और रिज़्क़ में बरकत का महीना है; इसका पहला अशरा रहमत, दूसरा मग़फ़िरत और तीसरा जहन्नम से आज़ादी का है। इसमें एक नफ़्ल का सवाब फ़र्ज़ के बराबर और एक फ़र्ज़ का सवाब सत्तर फ़र्ज़ों के बराबर होता है।',
      en: 'Abu Hurairah (RA) narrated that the Prophet ﷺ said: "When the month of Ramadan arrives, the gates of Paradise are opened, the gates of Hell are closed, and the devils are chained." Fazail-e-Ramzan quotes the Prophet’s ﷺ celebrated sermon welcoming Ramadan as a month of patience, compassion, and increased sustenance—its first ten days are mercy, its middle ten forgiveness, and its final ten emancipation from the Fire.',
    },
    takeaway: {
      ur: 'عملی سبق: رمضان کا ہر لمحہ قیمتی ہے؛ غیبت، فضول گوئی اور وقت کے ضیاع سے مکمل پرہیز کریں۔',
      hi: 'अमली सबक़: रमज़ान का हर पल अनमोल है; ग़ीबत, फ़िज़ूल बातों और समय की बर्बादी से पूरी तरह बचें।',
      en: 'Practical takeaway: Treat every hour of Ramadan as priceless—guard your tongue, eyes, and schedule.',
    },
  },
  {
    id: 'ramzan_02',
    bookId: 'fazail_ramzan',
    chapterNo: 2,
    arabicQuote: 'كُلُّ عَمَلِ ابْنِ آدَمَ لَهُ إِلَّا الصِّيَامَ فَإِنَّهُ لِي وَأَنَا أَجْزِي بِهِ',
    reference: {
      ur: 'صحیح البخاری 1904 · صحیح البخاری 1896',
      hi: 'सहीह बुख़ारी 1904 · सहीह बुख़ारी 1896',
      en: 'Sahih al-Bukhari 1904 & 1896',
    },
    title: {
      ur: 'روزے کا بے حساب اجر اور جنت کا خاص دروازہ "ریّان"',
      hi: 'रोज़े का बेहिसाब अज्र और जन्नत का ख़ास दरवाज़ा "रय्यान"',
      en: 'Allah’s Direct Reward for Fasting & the Gate of Ar-Rayyan',
    },
    summary: {
      ur: 'اللہ فرماتا ہے: روزہ خالص میرے لیے ہے اور میں ہی اس کی جزا دوں گا؛ روزے داروں کے لیے جنت کا خاص دروازہ ریّان ہے۔',
      hi: 'अल्लाह फ़रमाता है: रोज़ा ख़ालिस मेरे लिए है और मैं ही इसका बदला दूँगा; रोज़ेदारों के लिए जन्नत का ख़ास दरवाज़ा रय्यान है।',
      en: 'Allah declares fasting is exclusively for Him and He Himself rewards it, honoring fasters through the Gate of Ar-Rayyan.',
    },
    body: {
      ur: 'حدیثِ قدسی میں اللہ رب العزت فرماتا ہے: ابنِ آدم کا ہر عمل اسی کے لیے ہے سوائے روزے کے، کیونکہ روزہ خاص میرے لیے ہے اور میں ہی اس کا بدلہ دوں گا۔ روزہ ڈھال ہے؛ جب تم میں سے کسی کا روزہ ہو تو وہ بے ہودہ بات نہ کرے اور نہ شور مچائے۔ اگر کوئی جھگڑا کرے تو کہہ دے کہ میں روزے سے ہوں۔ روزے دار کے منہ کی بو اللہ کے نزدیک مشک کی خوشبو سے زیادہ پاکیزہ ہے۔ جنت میں "ریّان" نامی ایک خاص دروازہ ہے جس سے قیامت کے دن صرف روزے دار داخل ہوں گے۔',
      hi: 'हदीस-ए-क़ुदसी में अल्लाह फ़रमाता है: इंसान का हर अमल उसके लिए है सिवाय रोज़े के, क्योंकि रोज़ा ख़ास मेरे लिए है और मैं ही इसका इनाम दूँगा। रोज़ा ढाल है; रोज़े की हालत में बुरे बोल और झगड़े से बचो। यदि कोई उलझे तो कह दो कि मैं रोज़े से हूँ। जन्नत में "रय्यान" नाम का एक ख़ास दरवाज़ा है जिससे क़ियामत के दिन केवल रोज़ेदार ही दाख़िल होंगे।',
      en: 'In a Hadith Qudsi, Allah declares: "Every deed of the son of Adam is for him except fasting—it is solely for Me, and I Myself will reward it." Fasting is a shield; whoever is fasting must abstain from foul speech and quarreling, replying simply, "I am fasting." Moreover, Paradise holds an exclusive gate named Ar-Rayyan through which only those who fasted will enter on the Day of Resurrection.',
    },
    takeaway: {
      ur: 'عملی سبق: روزے کو صرف بھوک پیاس نہ بنائیں بلکہ آنکھ، کان، زبان اور دل کا بھی روزہ رکھیں۔',
      hi: 'अमली सबक़: रोज़े को सिर्फ़ भूख-प्यास न बनाएं, बल्कि आँख, कान, ज़बान और दिल का भी रोज़ा रखें।',
      en: 'Practical takeaway: Fast not only from food and drink, but also from anger, gossip, and harmful sights.',
    },
  },
  {
    id: 'ramzan_03',
    bookId: 'fazail_ramzan',
    chapterNo: 3,
    arabicQuote: 'تَسَحَّرُوا فَإِنَّ فِي السَّحُورِ بَرَكَةً',
    reference: {
      ur: 'صحیح البخاری 1923 · جامع الترمذی 807',
      hi: 'सहीह बुख़ारी 1923 · जामे तिरमिज़ी 807',
      en: 'Sahih al-Bukhari 1923 · Jami at-Tirmidhi 807',
    },
    title: {
      ur: 'سحری کی برکت، افطار کی قبولیتِ دعا اور روزہ افطار کرانے کا ثواب',
      hi: 'सहरी की बरकत, इफ़्तार में दुआ की क़ुबूलियत और रोज़ा इफ़्तार कराने का सवाब',
      en: 'Blessings of Sehri, Accepted Dua at Iftar & Feeding the Fasting',
    },
    summary: {
      ur: 'سحری میں برکت ہے، افطار کے وقت روزے دار کی دعا رد نہیں ہوتی اور کسی کا روزہ افطار کرانے پر برابر کا اجر ملتا ہے۔',
      hi: 'सहरी में बरकत है, इफ़्तार के समय रोज़ेदार की दुआ रद्द नहीं होती और किसी को इफ़्तार कराने पर बराबर सवाब मिलता है।',
      en: 'Sehri brings divine blessing, Dua at Iftar is accepted, and feeding a fasting person earns an equal reward.',
    },
    body: {
      ur: 'نبی کریم ﷺ نے ارشاد فرمایا: سحری کھایا کرو کیونکہ سحری کھانے میں بڑی برکت ہے۔ ایک اور روایت میں فرمایا کہ اللہ اور اس کے فرشتے سحری کرنے والوں پر رحمت بھیجتے ہیں۔ افطار میں جلدی کرنا (غروبِ آفتاب کے یقین ہوتے ہی افطار کر لینا) سنت اور خیر کا باعث ہے۔ روزے دار کے لیے دو خوشیاں ہیں: ایک افطار کے وقت اور دوسری اپنے رب سے ملاقات کے وقت۔ اور جو شخص کسی روزے دار کو افطار کرائے—چاہے ایک کھجور یا پانی کے گھونٹ ہی سے—تو اسے بھی روزے دار کے برابر ثواب ملتا ہے بغیر اس کے کہ روزے دار کے ثواب میں کوئی کمی ہو۔',
      hi: 'नबी करीम ﷺ ने फ़रमाया: सहरी खाया करो क्योंकि सहरी में बड़ी बरकत है। अल्लाह और उसके फ़रिश्ते सहरी करने वालों पर रहमत भेजते हैं। सूरज डूबते ही इफ़्तार में जल्दी करना सुन्नत है और इफ़्तार के समय रोज़ेदार की दुआ क़ुबूल होती है। जो किसी रोज़ेदार को इफ़्तार कराए—भले ही एक खजूर या पानी से—उसे भी रोज़ेदार के बराबर सवाब मिलता है।',
      en: 'The Prophet ﷺ advised: "Eat Sehri, for indeed there is blessing in Sehri," noting that Allah and His angels send mercy upon those who rise for it. Breaking the fast promptly at sunset is Sunnah, and the fasting person’s Dua at Iftar is never turned away. Furthermore, whoever provides Iftar for a fasting person—even a single date or sip of water—receives the same reward as the faster without diminishing the faster’s reward in the least.',
    },
    takeaway: {
      ur: 'عملی سبق: افطار سے چند منٹ پہلے دسترخوان پر بیٹھ کر امت، مسجد اور اپنے گھرانے کے لیے خصوصی دعا کریں۔',
      hi: 'अमली सबक़: इफ़्तार से पाँच मिनट पहले हाथ उठाकर पूरे परिवार, मस्जिद और उम्मत के लिए दुआ करें।',
      en: 'Practical takeaway: Spend the final five minutes before Iftar in focused, heartfelt Dua rather than rushing.',
    },
  },
  {
    id: 'ramzan_04',
    bookId: 'fazail_ramzan',
    chapterNo: 4,
    arabicQuote: 'مَنْ قَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ',
    reference: {
      ur: 'صحیح البخاری 37 · صحیح مسلم 759',
      hi: 'सहीह बुख़ारी 37 · सहीह मुस्लिम 759',
      en: 'Sahih al-Bukhari 37 · Sahih Muslim 759',
    },
    title: {
      ur: 'قیامِ رمضان (تراویح) اور رمضان میں ختمِ قرآن کی برکتیں',
      hi: 'क़ियाम-ए-रमज़ान (तरावीह) और रमज़ान में ख़त्म-ए-क़ुरआन की बरकतें',
      en: 'Taraweeh (Night Prayer) & Completing the Quran in Ramadan',
    },
    summary: {
      ur: 'ایمان اور ثواب کی نیت سے رمضان کی راتوں میں قیام (تراویح) کرنے سے پچھلے تمام صغیرہ گناہ معاف ہو جاتے ہیں۔',
      hi: 'ईमान और सवाब की नीयत से रमज़ान की रातों में तरावीह पढ़ने से पिछले गुनाह माफ़ हो जाते हैं।',
      en: 'Standing in Ramadan night prayers (Taraweeh) with faith and hope for reward erases past sins.',
    },
    body: {
      ur: 'رسول اللہ ﷺ نے فرمایا: جس شخص نے ایمان اور ثواب کی امید کے ساتھ رمضان میں قیام (تراویح) کیا اس کے پچھلے گناہ بخش دیے جاتے ہیں۔ حضرت جبرائیلؑ ہر رمضان میں نبی کریم ﷺ کے ساتھ قرآنِ مجید کا دور فرمایا کرتے تھے۔ فضائلِ رمضان میں اکابر امت کے واقعات بیان ہیں کہ وہ رمضان کی راتوں کو تراویح، قرآن سننے اور تلاوت میں گزارتے تھے۔ تراویح میں قرآنِ مجید اطمینان سے سننا اور مکمل ختمِ قرآن میں شریک ہونا بے پناہ نورانیت کا باعث ہے۔',
      hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: जिसने ईमान और सवाब की उम्मीद के साथ रमज़ान की रातों में क़ियाम (तरावीह) किया, उसके पिछले गुनाह माफ़ कर दिए जाते हैं। हर रमज़ान में हज़रत जिब्रीलؑ नबी ﷺ के साथ क़ुरआन मजीद का दौर करते थे। तरावीह में सुकून से क़ुरआन सुनना और पूरा ख़त्म-ए-क़ुरआन करना दिल को नूर से भर देता है।',
      en: 'The Prophet ﷺ promised: "Whoever stands in prayer during the nights of Ramadan (Taraweeh) out of sincere faith and hoping for reward will have their past sins forgiven." Angel Jibril (AS) reviewed the entire Quran with the Prophet ﷺ every Ramadan. Attending Taraweeh calmly and listening to a complete recitation of the Quran fills the heart with light and spiritual renewal.',
    },
    takeaway: {
      ur: 'عملی سبق: رمضان کی ہر رات امام کے ساتھ مکمل تراویح اور وتر ادا کرنے کی پابندی کریں۔',
      hi: 'अमली सबक़: रमज़ान की हर रात इमाम के साथ पूरी तरावीह और वित्र अदा करने की पाबंदी करें।',
      en: 'Practical takeaway: Stay through the entire Taraweeh and Witr with the Imam for the reward of praying all night.',
    },
  },
  {
    id: 'ramzan_05',
    bookId: 'fazail_ramzan',
    chapterNo: 5,
    arabicQuote: 'لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ',
    reference: {
      ur: 'سورۃ القدر: 3 · صحیح البخاری 2026 · جامع الترمذی 3513',
      hi: 'सूरह अल-क़द्र: 3 · सहीह बुख़ारी 2026 · तिरमिज़ी 3513',
      en: 'Surah Al-Qadr 97:3 · Sahih al-Bukhari 2026 · Tirmidhi 3513',
    },
    title: {
      ur: 'شبِ قدر (ہزار مہینوں سے بہتر رات) اور آخری عشرے کا اعتکاف',
      hi: 'शब-ए-क़द्र (हज़ार महीनों से बेहतर रात) और आख़िरी अशरे का एतिकाफ़',
      en: 'Laylatul Qadr (Better Than 1,000 Months) & Last Ten Nights Itikaf',
    },
    summary: {
      ur: 'شبِ قدر کی عبادت تراسی سال سے زیادہ عبادت سے بہتر ہے اور اعتکاف دل کو دنیا سے کاٹ کر اللہ سے جوڑ دیتا ہے۔',
      hi: 'शब-ए-क़द्र की इबादत 83 वर्षों से अधिक की इबादत से बेहतर है और एतिकाफ़ दिल को पूरी तरह अल्लाह से जोड़ देता है।',
      en: 'Worship on Laylatul Qadr outweighs over 83 years of devotion, and Itikaf devotes the heart fully to Allah.',
    },
    body: {
      ur: 'قرآنِ پاک نے شبِ قدر کو ہزار مہینوں (تقریباً 83 سال 4 ماہ) سے بہتر قرار دیا ہے۔ نبی کریم ﷺ نے فرمایا کہ شبِ قدر کو رمضان کے آخری عشرے کی طاق راتوں (21، 23، 25، 27، 29) میں تلاش کرو۔ حضرت عائشہؓ نے پوچھا کہ اگر مجھے شبِ قدر مل جائے تو کیا دعا مانگوں؟ آپ ﷺ نے یہ جامع دعا سکھائی: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي" (اے اللہ! تو بہت معاف کرنے والا ہے، معافی کو پسند فرماتا ہے، پس مجھے معاف فرما دے)۔ حضور ﷺ ہر سال آخری دس دن مسجد میں اعتکاف فرمایا کرتے تھے تاکہ پوری یکسوئی سے شبِ قدر کی برکات حاصل ہوں۔',
      hi: 'क़ुरआन ने शब-ए-क़द्र को हज़ार महीनों (लगभग 83 साल 4 महीने) से बेहतर बताया है। नबी ﷺ ने इसे रमज़ान के आख़िरी अशरे की ताक़ रातों (21, 23, 25, 27, 29) में तलाशने का हुक्म दिया और यह विशेष दुआ सिखाई: "अल्लाहुम्मा इन्नका अफ़ुव्वुन तुहिब्बुल अफ़्वा फ़अफ़ु अन्नी" (ऐ अल्लाह! तू बहुत माफ़ करने वाला है, माफ़ी को पसंद करता है, मुझे माफ़ फ़रमा दे)। नबी ﷺ हर साल आख़िरी दस दिन मस्जिद में एतिकाफ़ फ़रमाते थे।',
      en: 'The Quran proclaims Laylatul Qadr to be better than a thousand months (over 83 years). The Prophet ﷺ instructed believers to seek it in the odd nights of the last ten days (21st, 23rd, 25th, 27th, 29th) and taught Aishah (RA) the golden supplication: "Allahumma innaka ‘Afuwwun tuhibbul-‘afwa fa‘fu ‘anni" ("O Allah, You are Most Forgiving and love to forgive, so forgive me"). Observing Itikaf in the mosque during these ten days was the unbroken Sunnah of the Prophet ﷺ.',
    },
    takeaway: {
      ur: 'عملی سبق: آخری عشرے کی پانچوں طاق راتوں میں عبادت، تلاوت اور عفو و درگزر کی دعا کا خاص اہتمام کریں۔',
      hi: 'अमली सबक़: आख़िरी अशरे की पाँचों ताक़ रातों में इबादत, तिलावत और माफ़ी की दुआ का ख़ास एहतिमाम करें।',
      en: 'Practical takeaway: Dedicate all five odd nights of the last ten days to worship, Quran, and seeking Allah’s pardon.',
    },
  },

  // ── 4. FAZAIL-E-ZIKR ──
  {
    id: 'zikr_01',
    bookId: 'fazail_zikr',
    chapterNo: 1,
    arabicQuote: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    reference: {
      ur: 'سورۃ البقرۃ: 152 · سورۃ الرعد: 28 · صحیح البخاری 6407',
      hi: 'सूरह अल-बक़रा: 152 · सूरह अर-रअद: 28 · सहीह बुख़ारी 6407',
      en: 'Surah Al-Baqarah 2:152 · Surah Ar-Ra’d 13:28 · Bukhari 6407',
    },
    title: {
      ur: 'ذکرِ الٰہی دلوں کا اطمینان اور روح کی زندگی ہے',
      hi: 'ज़िक्र-ए-इलाही दिलों का सुकून और रूह की ज़िंदगी है',
      en: 'Remembrance of Allah Brings Tranquility & Spiritual Life',
    },
    summary: {
      ur: 'ذکر کرنے والے اور غافل کی مثال زندہ اور مردہ کی سی ہے؛ اللہ کے ذکر ہی سے دلوں کو حقیقی سکون ملتا ہے۔',
      hi: 'ज़िक्र करने वाले और ग़ाफ़िल की मिसाल ज़िंदा और मुर्दा जैसी है; अल्लाह के ज़िक्र से ही दिलों को सुकून मिलता है।',
      en: 'The difference between one who remembers Allah and one who does not is like the living and the dead.',
    },
    body: {
      ur: 'اللہ تعالیٰ کا ارشاد ہے: پس تم مجھے یاد کرو، میں تمہیں یاد کروں گا۔ اور فرمایا: خبردار! اللہ کے ذکر ہی سے دلوں کو اطمینان نصیب ہوتا ہے۔ نبی کریم ﷺ نے فرمایا کہ اپنے رب کا ذکر کرنے والے اور ذکر نہ کرنے والے کی مثال زندہ اور مردہ کی سی ہے۔ فضائلِ ذکر میں بیان ہے کہ ذکرِ الٰہی ایسا آسان اور عظیم عمل ہے جس کے لیے نہ کسی خاص وقت کی قید ہے اور نہ مال خرچ ہوتا ہے؛ اٹھتے بیٹھتے، چلتے پھرتے زبان کو اللہ کی یاد سے تر رکھا جا سکتا ہے۔',
      hi: 'अल्लाह तआला का इरशाद है: तुम मुझे याद करो, मैं तुम्हें याद करूँगा। और सुन लो, अल्लाह के ज़िक्र से ही दिलों को सुकून मिलता है। नबी करीम ﷺ ने फ़रमाया कि अपने रब का ज़िक्र करने वाले और न करने वाले की मिसाल ज़िंदा और मुर्दा जैसी है। ज़िक्र ऐसा आसान अमल है जिसे चलते-फिरते, उठते-बैठते हर हाल में किया जा सकता है।',
      en: 'Allah declares: "Remember Me, and I will remember you," and reassures believers: "Verily, in the remembrance of Allah do hearts find rest." The Prophet ﷺ compared the one who remembers his Lord and the one who does not to the living and the dead. Dhikr requires no wealth or fixed venue—a believer can keep their tongue moist with Allah’s remembrance while walking, working, or resting.',
    },
    takeaway: {
      ur: 'عملی سبق: کام کاج اور سفر کے دوران خالی وقت کو خاموش ذکرِ الٰہی سے آباد کریں۔',
      hi: 'अमली सबक़: काम और सफ़र के दौरान खाली समय को ख़ामोश ज़िक्र-ए-इलाही से आबाद करें।',
      en: 'Practical takeaway: Fill idle moments during commutes and chores with quiet remembrance of Allah.',
    },
  },
  {
    id: 'zikr_02',
    bookId: 'fazail_zikr',
    chapterNo: 2,
    arabicQuote: 'أَفْضَلُ الذِّكْرِ لَا إِلَٰهَ إِلَّا اللَّهُ',
    reference: {
      ur: 'جامع الترمذی 3383 · مسند احمد 8710',
      hi: 'जामे तिरमिज़ी 3383 · मुसनद अहमद 8710',
      en: 'Jami at-Tirmidhi 3383 · Musnad Ahmad 8710',
    },
    title: {
      ur: 'کلمہ طیبہ "لا الہ الا اللہ" کی عظیم فضیلت اور ایمان کی تجدید',
      hi: 'कलिमा तैयिबा "ला इलाहा इल्लल्लाह" की अज़ीम फ़ज़ीलत और ईमान की ताज़गी',
      en: 'Virtues of Kalima Tayyibah & Renewing Faith',
    },
    summary: {
      ur: 'تمام اذکار میں سب سے افضل "لا الہ الا اللہ" ہے جو ساتوں آسمانوں اور زمین سے بھی زیادہ وزنی ہے۔',
      hi: 'सभी अज़कार में सबसे अफ़ज़ल "ला इलाहा इल्लल्लाह" है जो सातों आसमान और ज़मीन से भी भारी है।',
      en: 'The supreme remembrance is "La ilaha illallah", outweighing the seven heavens and the earth.',
    },
    body: {
      ur: 'رسول اللہ ﷺ نے فرمایا: سب سے افضل ذکر "لا الہ الا اللہ" ہے اور سب سے افضل دعا "الحمد للہ" ہے۔ ایک اور حدیث میں فرمایا: اپنے ایمان کو تازہ کرتے رہا کرو۔ صحابہؓ نے عرض کیا: یا رسول اللہ ﷺ! ایمان کو کیسے تازہ کریں؟ فرمایا: کثرت سے "لا الہ الا اللہ" کہا کرو۔ حضرت موسیٰؑ نے اللہ سے خاص ذکر مانگا تو اللہ تعالیٰ نے فرمایا: اے موسیٰ! اگر ساتوں آسمان اور ساتوں زمینیں ایک پلڑے میں رکھی جائیں اور "لا الہ الا اللہ" دوسرے پلڑے میں، تو لا الہ الا اللہ والا پلڑا بھاری ہو جائے گا۔',
      hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: सबसे अफ़ज़ल ज़िक्र "ला इलाहा इल्लल्लाह" है और सबसे अफ़ज़ल दुआ "अल्हम्दुलिल्लाह" है। एक हदीस में फ़रमाया: अपने ईमान को ताज़ा करते रहो। सहाबाؓ ने पूछा कैसे? फ़रमाया: कसरत से "ला इलाहा इल्लल्लाह" कहा करो। यदि सातों आसमान व ज़मीन एक पलड़े में रखे जाएं और यह कलिमा दूसरे पलड़े में, तो कलिमा का पलड़ा भारी होगा।',
      en: 'The Prophet ﷺ declared: "The best remembrance is La ilaha illallah, and the best supplication is Alhamdulillah." He ﷺ also advised: "Renew your faith frequently." When asked how, he replied: "Say La ilaha illallah abundantly." In another narration, Prophet Musa (AS) was told that if the seven heavens and seven earths were placed on one pan of a scale and "La ilaha illallah" on the other, the Kalima would outweigh them all.',
    },
    takeaway: {
      ur: 'عملی سبق: روزانہ صبح و شام سو مرتبہ اخلاص و دھیان کے ساتھ "لا الہ الا اللہ" کا ورد کریں۔',
      hi: 'अमली सबक़: रोज़ाना सुबह-शाम सौ बार इख़्लास के साथ "ला इलाहा इल्लल्लाह" का ज़िक्र करें।',
      en: 'Practical takeaway: Recite "La ilaha illallah" sincerely every morning and evening to keep faith vibrant.',
    },
  },
  {
    id: 'zikr_03',
    bookId: 'fazail_zikr',
    chapterNo: 3,
    arabicQuote: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    reference: {
      ur: 'صحیح البخاری 6406 · صحیح مسلم 597',
      hi: 'सहीह बुख़ारी 6406 · सहीह मुस्लिम 597',
      en: 'Sahih al-Bukhari 6406 · Sahih Muslim 597',
    },
    title: {
      ur: 'تسبیحِ فاطمہؓ اور میزان میں بھاری دو محبوب کلمے',
      hi: 'तस्बीह-ए-फ़ातिमाؓ और मीज़ान में भारी दो महबूब कलिमे',
      en: 'Tasbih-e-Fatimah & Two Words Heavy on the Scales',
    },
    summary: {
      ur: 'سبحان اللہ وبحمدہ، سبحان اللہ العظیم زبان پر ہلکے، ترازو میں بھاری اور رحمان کو نہایت محبوب ہیں۔',
      hi: 'सुब्हानल्लाहि व बिहम्दिही, सुब्हानल्लाहिल अज़ीम ज़बान पर हल्के, तराज़ू में भारी और रहमान को बेहद प्रिय हैं।',
      en: '"SubhanAllahi wa bihamdihi, SubhanAllahil-Adheem" are light on the tongue, heavy on the scale, and beloved to Allah.',
    },
    body: {
      ur: 'نبی کریم ﷺ نے فرمایا: دو کلمے ایسے ہیں جو زبان پر نہایت ہلکے، قیامت کے میزان میں بہت بھاری اور اللہ رحمان کو بہت محبوب ہیں: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ"۔ اسی طرح ہر فرض نماز کے بعد 33 بار سبحان اللہ، 33 بار الحمد للہ، 34 بار اللہ اکبر (تسبیحِ فاطمہؓ) پڑھنے والے کے صغیرہ گناہ معاف کر دیے جاتے ہیں چاہے وہ سمندر کی جھاگ کے برابر ہی کیوں نہ ہوں۔',
      hi: 'नबी करीम ﷺ ने फ़रमाया: दो कलिमे ऐसे हैं जो ज़बान पर बहुत हल्के, क़ियामत के तराज़ू में बहुत भारी और अल्लाह रहमान को बेहद महबूब हैं: "सुब्हानल्लाहि व बिहम्दिही, सुब्हानल्लाहिल अज़ीम"। इसी तरह हर फ़र्ज़ नमाज़ के बाद 33 बार सुब्हानल्लाह, 33 बार अल्हम्दुलिल्लाह और 34 बार अल्लाहु अकबर (तस्बीह-ए-फ़ातिमाؓ) पढ़ने से गुनाह माफ़ हो जाते हैं।',
      en: 'The Prophet ﷺ said: "Two phrases are light on the tongue, heavy on the Scales of Deeds, and deeply beloved to the Most Merciful: SubhanAllahi wa bihamdihi, SubhanAllahil-Adheem." Likewise, reciting SubhanAllah 33 times, Alhamdulillah 33 times, and Allahu Akbar 34 times (Tasbih-e-Fatimah) after every obligatory prayer wipes away minor sins even if they were like the foam of the sea.',
    },
    takeaway: {
      ur: 'عملی سبق: ہر فرض نماز کے بعد سلام پھیر کر جلدی نہ اٹھیں؛ تسبیحِ فاطمہؓ ضرور مکمل کریں۔',
      hi: 'अमली सबक़: हर फ़र्ज़ नमाज़ के बाद तुरंत न उठें; तस्बीह-ए-फ़ातिमाؓ ज़रूर पूरी करें।',
      en: 'Practical takeaway: Stay seated two extra minutes after every Salah to complete Tasbih-e-Fatimah.',
    },
  },
  {
    id: 'zikr_04',
    bookId: 'fazail_zikr',
    chapterNo: 4,
    arabicQuote: 'فَقُلْتُ اسْتَغْفِرُوا رَبَّكُمْ إِنَّهُ كَانَ غَفَّارًا',
    reference: {
      ur: 'سورۃ نوح: 10–12 · سنن ابی داؤد 1518',
      hi: 'सूरह नूह: 10–12 · सुनन अबू दाऊद 1518',
      en: 'Surah Nuh 71:10–12 · Sunan Abi Dawud 1518',
    },
    title: {
      ur: 'استغفار کی برکات: غموں سے نجات اور رزق میں کشادگی',
      hi: 'इस्तिग़फ़ार की बरकतें: ग़मों से निजात और रिज़्क़ में बरकत',
      en: 'Miracles of Istighfar: Relief from Distress & Abundant Sustenance',
    },
    summary: {
      ur: 'کثرتِ استغفار کرنے والے کے لیے اللہ ہر تنگی سے راستہ، ہر غم سے کشادگی اور غیب سے رزق عطا فرماتا ہے۔',
      hi: 'अधिक इस्तिग़फ़ार करने वाले को अल्लाह हर तंगी से रास्ता, हर ग़म से राहत और ग़ैब से रिज़्क़ देता है।',
      en: 'Consistent Istighfar opens a way out of every hardship, eases anxiety, and brings sustenance from unexpected places.',
    },
    body: {
      ur: 'حضرت عبداللہ بن عباسؓ سے روایت ہے کہ حضور ﷺ نے فرمایا: جو شخص استغفار کو لازم پکڑ لے، اللہ تعالیٰ اس کے لیے ہر تنگی سے نکلنے کا راستہ بنا دیتا ہے، ہر غم و فکر سے اسے کشادگی عطا فرماتا ہے اور اسے ایسی جگہ سے رزق دیتا ہے جہاں اس کا گمان بھی نہیں ہوتا۔ خود نبی کریم ﷺ معصوم ہونے کے باوجود روزانہ ستر سے سو مرتبہ استغفار فرمایا کرتے تھے۔ صبح و شام سید الاستغفار پڑھنے والا اگر اسی دن یا رات وفات پا جائے تو جنتی ہے۔',
      hi: 'हज़रत अब्दुल्लाह बिन अब्बासؓ से रिवायत है कि रसूलुल्लाह ﷺ ने फ़रमाया: जो व्यक्ति इस्तिग़फ़ार को पाबंदी से अपना ले, अल्लाह उसके लिए हर मुश्किल से निकलने का रास्ता बना देता है, हर ग़म को दूर कर देता है और ऐसी जगह से रिज़्क़ देता है जहाँ उसका गुमान भी न हो। स्वयं नबी ﷺ रोज़ाना सत्तर से सौ बार इस्तिग़फ़ार फ़रमाते थे।',
      en: 'Ibn Abbas (RA) narrated that the Prophet ﷺ said: "Whoever continually seeks Allah’s forgiveness (Istighfar), Allah makes for them a way out of every distress, relief from every grief, and provides for them from sources they never imagined." Even though sinless, the Prophet ﷺ sought forgiveness seventy to a hundred times daily, and taught Sayyid-ul-Istighfar for morning and evening protection.',
    },
    takeaway: {
      ur: 'عملی سبق: ہر روز صبح و شام کم از کم 100 مرتبہ "استغفر اللہ" اور سید الاستغفار پڑھنے کی عادت بنائیں۔',
      hi: 'अमली सबक़: रोज़ाना सुबह और शाम "अस्तग़फ़िरुल्लाह" व सय्यिदुल-इस्तिग़फ़ार पढ़ने की आदत डालें।',
      en: 'Practical takeaway: Recite Istighfar daily—especially in times of financial worry or inner restlessness.',
    },
  },

  // ── 5. FAZAIL-E-TABLIGH ──
  {
    id: 'tabligh_01',
    bookId: 'fazail_tabligh',
    chapterNo: 1,
    arabicQuote: 'كُنتُمْ خَيْرَ أُمَّةٍ أُخْرِجَتْ لِلنَّاسِ تَأْمُرُونَ بِالْمَعْرُوفِ وَتَنْهَوْنَ عَنِ الْمُنكَرِ',
    reference: {
      ur: 'سورۃ آل عمران: 110 · صحیح مسلم 2674',
      hi: 'सूरह आल-इमरान: 110 · सहीह मुस्लिम 2674',
      en: 'Surah Aal-e-Imran 3:110 · Sahih Muslim 2674',
    },
    title: {
      ur: 'نیکی کی دعوت (امر بالمعروف) امتِ محمدیہ ﷺ کا عظیم شرف',
      hi: 'नेकी की दावत (अम्र बिल-मारूफ़) उम्मत-ए-मुहम्मदिया ﷺ का सबसे बड़ा सम्मान',
      en: 'Inviting to Goodness: The Noble Mission of the Ummah',
    },
    summary: {
      ur: 'جو شخص کسی کو ہدایت اور نیکی کی طرف بلائے اسے عمل کرنے والوں کے برابر پورا ثواب ملتا ہے۔',
      hi: 'जो किसी को हिदायत और नेकी की राह दिखाए उसे अमल करने वालों के बराबर पूरा सवाब मिलता है।',
      en: 'Whoever invites another to guidance receives the full reward of everyone who acts upon it.',
    },
    body: {
      ur: 'قرآنِ پاک نے امتِ محمدیہ ﷺ کو "خیرِ امت" (سب سے بہترین امت) اس بنیاد پر قرار دیا ہے کہ وہ لوگوں کو بھلائی کا حکم دیتی ہے، برائی سے روکتی ہے اور اللہ پر ایمان رکھتی ہے۔ رسول اللہ ﷺ نے فرمایا: جو شخص کسی کو ہدایت کی طرف بلائے تو اس کے لیے ان سب لوگوں کے اجر کے برابر ثواب ہے جو اس کی پیروی کریں، بغیر اس کے کہ ان کے اجر میں کوئی کمی آئے۔ فضائلِ تبلیغ میں تاکید کی گئی ہے کہ دعوت کا انداز ہمیشہ حکمت، نرمی، محبت اور خیرخواہی پر مبنی ہونا چاہیے۔',
      hi: 'क़ुरआन ने इस उम्मत को "ख़ैर-ए-उम्मत" (सर्वश्रेष्ठ उम्मत) इसलिए कहा क्योंकि वह लोगों को भलाई की दावत देती और बुराई से रोकती है। नबी ﷺ ने फ़रमाया: जो किसी को हिदायत की तरफ़ बुलाए, उसे उस पर अमल करने वाले सभी लोगों के बराबर सवाब मिलता है। फ़ज़ाइल-ए-तब्लीग़ में सिखाया गया है कि दावत का तरीक़ा हमेशा हिकमत, नरमी और मोहब्बत से भरा होना चाहिए।',
      en: 'The Quran honors this Ummah as the best community raised for humanity because it calls to goodness, discourages wrong, and believes in Allah. The Prophet ﷺ said: "Whoever calls to guidance will have a reward equal to the rewards of all who follow it, without diminishing their rewards at all." Fazail-e-Tabligh stresses that inviting others must always be rooted in wisdom, gentleness, and genuine compassion.',
    },
    takeaway: {
      ur: 'عملی سبق: روزانہ کم از کم ایک ساتھی یا گھر کے فرد کو محبت سے نماز یا نیکی کی ترغیب دیں۔',
      hi: 'अमली सबक़: रोज़ाना कम से कम एक साथी या परिजन को प्रेमपूर्वक नमाज़ या नेकी की दावत दें।',
      en: 'Practical takeaway: Gently encourage at least one friend or family member toward Salah or a good deed each day.',
    },
  },
  {
    id: 'tabligh_02',
    bookId: 'fazail_tabligh',
    chapterNo: 2,
    arabicQuote: 'وَمَنْ أَحْسَنُ قَوْلًا مِّمَّن دَعَا إِلَى اللَّهِ وَعَمِلَ صَالِحًا',
    reference: {
      ur: 'سورۃ حٰم السجدۃ: 33 · صحیح البخاری 2792',
      hi: 'सूरह हा-मीम सज्दा: 33 · सहीह बुख़ारी 2792',
      en: 'Surah Fussilat 41:33 · Sahih al-Bukhari 2792',
    },
    title: {
      ur: 'اللہ کے راستے میں محنت اور وقت لگانے کی فضیلت',
      hi: 'अल्लाह के रास्ते में मेहनत और समय लगाने की फ़ज़ीलत',
      en: 'Virtue of Striving and Dedicating Time in Allah’s Path',
    },
    summary: {
      ur: 'اللہ کے راستے میں ایک صبح یا ایک شام نکلنا دنیا اور اس کی تمام چیزوں سے بہتر ہے۔',
      hi: 'अल्लाह के रास्ते में एक सुबह या एक शाम निकालना दुनिया और उसकी तमाम चीज़ों से बेहतर है।',
      en: 'A single morning or evening spent striving for Allah’s Deen is better than the entire world and all within it.',
    },
    body: {
      ur: 'اللہ تعالیٰ فرماتا ہے: اور اس شخص کی بات سے بہتر کس کی بات ہو سکتی ہے جو اللہ کی طرف بلائے اور خود بھی نیک عمل کرے۔ حدیثِ پاک میں آیا ہے کہ اللہ کے راستے میں ایک صبح یا ایک شام کا نکلنا دنیا اور جو کچھ دنیا میں ہے ان سب سے بہتر ہے، اور جس کے قدم اللہ کے راستے میں گرد آلود ہو جائیں، اللہ اس پر جہنم کی آگ حرام فرما دیتا ہے۔ دین کی محنت سے خود اپنے ایمان، اخلاق اور نمازوں کی بھی اصلاح ہوتی ہے۔',
      hi: 'अल्लाह फ़रमाता है: उस व्यक्ति की बात से बेहतर किसकी बात हो सकती है जो अल्लाह की तरफ़ बुलाए और स्वयं भी नेक अमल करे। हदीस में आया है कि अल्लाह के रास्ते में एक सुबह या शाम निकालना दुनिया और उसमें जो कुछ है उससे बेहतर है, और जिसके क़दम अल्लाह की राह में धूल से सन जाएं, उस पर जहन्नम की आग हराम कर दी जाती है।',
      en: 'Allah asks: "And who is better in speech than one who invites to Allah and does righteous deeds?" The Prophet ﷺ taught that a morning or evening spent in Allah’s path outweighs the world and everything in it, and feet dusted in the service of Allah’s path are protected from Hellfire. Serving the Deen simultaneously reforms one’s own character, humility, and devotion.',
    },
    takeaway: {
      ur: 'عملی سبق: اپنی روزمرہ مصروفیات میں سے کچھ وقت مسجد کی آبادی اور دینی تعلیم و تذکیر کے لیے ضرور نکالیں۔',
      hi: 'अमली सबक़: अपनी व्यस्तता में से कुछ समय मस्जिद की आबादी और दीनी तालीम के लिए ज़रूर निकालें।',
      en: 'Practical takeaway: Dedicate regular weekly hours to learning, serving your mosque, and encouraging community faith.',
    },
  },
  {
    id: 'tabligh_03',
    bookId: 'fazail_tabligh',
    chapterNo: 3,
    arabicQuote: 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ',
    reference: {
      ur: 'صحیح البخاری 1 · صحیح مسلم 2564',
      hi: 'सहीह बुख़ारी 1 · सहीह मुस्लिम 2564',
      en: 'Sahih al-Bukhari 1 · Sahih Muslim 2564',
    },
    title: {
      ur: 'اخلاصِ نیت، عاجزی اور مسلمانوں کا اکرام',
      hi: 'इख़्लास-ए-नीयत, आजिज़ी और मुसलमानों का इकराम',
      en: 'Sincerity of Intention, Humility & Respect for Fellow Believers',
    },
    summary: {
      ur: 'ہر دینی خدمت کی قبولیت کا دارومدار خالص اللہ کی رضا، تواضع اور لوگوں کی عزت کرنے پر ہے۔',
      hi: 'हर दीनी सेवा की क़ुबूलियत का आधार ख़ालिस अल्लाह की रज़ा, विनम्रता और लोगों के सम्मान पर है।',
      en: 'Acceptance of every service rests on pure sincerity for Allah, humility, and honoring others.',
    },
    body: {
      ur: 'نبی کریم ﷺ نے فرمایا کہ تمام اعمال کا دارومدار نیتوں پر ہے۔ فضائلِ تبلیغ میں یہ سنہرا اصول بیان کیا گیا ہے کہ دعوت و خدمت کا کام نمود و نمائش یا کسی کو حقیر سمجھنے کے لیے نہیں، بلکہ خالص اللہ کی رضا اور اپنے آپ کو سب سے کم تر سمجھ کر کیا جائے۔ جو شخص اللہ کے لیے عاجزی اختیار کرتا ہے اللہ اسے بلندی عطا فرماتا ہے، اور جو کسی مسلمان کی تکلیف دور کرتا ہے اللہ قیامت کے دن اس کی تکلیف دور فرمائے گا۔',
      hi: 'नबी करीम ﷺ ने फ़रमाया कि सभी आमाल का दारोमदार नीयतों पर है। फ़ज़ाइल-ए-तब्लीग़ का सुनहरा उसूल यह है कि दीन की सेवा दिखावे के लिए नहीं, बल्कि केवल अल्लाह की रज़ा, आजिज़ी और हर इंसान की इज़्ज़त करते हुए की जाए। जो अल्लाह के लिए झुकता है, अल्लाह उसे बुलंदी अता फ़रमाता है।',
      en: 'The Prophet ﷺ declared that deeds are judged strictly by intentions. Fazail-e-Tabligh emphasizes that religious and community work must never carry arrogance or desire for praise; rather, whoever humbles themselves for Allah is elevated by Him, and whoever relieves a fellow believer’s burden will have their own distress relieved on the Day of Resurrection.',
    },
    takeaway: {
      ur: 'عملی سبق: ہر نیکی اور مسجد کی خدمت سے پہلے دل میں نیت خالص کر لیں کہ یہ صرف اللہ کی رضا کے لیے ہے۔',
      hi: 'अमली सबक़: हर नेकी और मस्जिद की सेवा से पहले दिल में नीयत साफ़ करें कि यह केवल अल्लाह की रज़ा के लिए है।',
      en: 'Practical takeaway: Pause before every good deed to purify your intention purely for Allah’s pleasure.',
    },
  },

  // ── 6. FAZAIL-E-DUROOD ──
  {
    id: 'durood_01',
    bookId: 'fazail_durood',
    chapterNo: 1,
    arabicQuote: 'إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ ۚ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا',
    reference: {
      ur: 'سورۃ الاحزاب: 56 · صحیح مسلم 408',
      hi: 'सूरह अल-अहज़ाब: 56 · सहीह मुस्लिम 408',
      en: 'Surah Al-Ahzab 33:56 · Sahih Muslim 408',
    },
    title: {
      ur: 'ایک مرتبہ درود شریف پڑھنے پر اللہ کی دس رحمتیں',
      hi: 'एक बार दुरूद शरीफ़ पढ़ने पर अल्लाह की दस रहमतें',
      en: 'Ten Mercies of Allah for Every Single Durood Recited',
    },
    summary: {
      ur: 'جو شخص حضور ﷺ پر ایک بار درود بھیجتا ہے اللہ اس پر دس رحمتیں نازل فرماتا، دس گناہ مٹاتا اور دس درجے بلند فرماتا ہے۔',
      hi: 'जो हुज़ूर ﷺ पर एक बार दुरूद भेजता है, अल्लाह उस पर दस रहमतें भेजता, दस गुनाह मिटाता और दस दर्जे बढ़ाता है।',
      en: 'Sending one blessing upon the Prophet ﷺ brings ten mercies from Allah, erases ten sins, and raises ten ranks.',
    },
    body: {
      ur: 'قرآنِ کریم میں اللہ تعالیٰ نے خود فرمایا کہ اللہ اور اس کے فرشتے نبی ﷺ پر درود بھیجتے ہیں، اے ایمان والو! تم بھی ان پر درود اور خوب سلام بھیجا کرو۔ رسول اللہ ﷺ نے فرمایا: جو مجھ پر ایک مرتبہ درود بھیجے گا اللہ تعالیٰ اس پر دس رحمتیں نازل فرمائے گا، اس کے دس گناہ معاف کر دے گا اور اس کے دس درجے بلند فرما دے گا۔ فضائلِ درود شریف میں بیان ہے کہ دعا کے شروع اور آخر میں درود شریف پڑھنے سے دعا ضرور قبول ہوتی ہے۔',
      hi: 'क़ुरआन मजीद में अल्लाह फ़रमाता है कि अल्लाह और उसके फ़रिश्ते नबी ﷺ पर दुरूद भेजते हैं, ऐ ईमान वालो! तुम भी उन पर दुरूद व सलाम भेजो। नबी ﷺ ने फ़रमाया: जो मुझ पर एक बार दुरूद भेजेगा, अल्लाह उस पर दस रहमतें नाज़िल फ़रमाएगा, उसके दस गुनाह मिटाएगा और दस दर्जे बुलंद करेगा। दुआ के शुरू और आख़िर में दुरूद पढ़ने से दुआ ज़रूर क़ुबूल होती है।',
      en: 'Allah Himself commands believers in the Quran to send blessings and peace upon the Prophet ﷺ. The Prophet ﷺ promised: "Whoever sends blessings upon me once, Allah sends ten mercies upon him, erases ten of his sins, and elevates him ten degrees." Fazail-e-Durood highlights that opening and closing every Dua with Durood Sharif becomes a guaranteed bridge for its acceptance.',
    },
    takeaway: {
      ur: 'عملی سبق: ہر دعا کے شروع اور آخر میں درودِ ابراہیمی ضرور پڑھیں۔',
      hi: 'अमली सबक़: हर दुआ के शुरू और अंत में दुरूद-ए-इब्राहीमी ज़रूर पढ़ें।',
      en: 'Practical takeaway: Begin and conclude every personal Dua with Durood-e-Ibrahimi.',
    },
  },
  {
    id: 'durood_02',
    bookId: 'fazail_durood',
    chapterNo: 2,
    arabicQuote: 'أَكْثِرُوا عَلَيَّ مِنَ الصَّلَاةِ فِي يَوْمِ الْجُمُعَةِ وَلَيْلَةِ الْجُمُعَةِ',
    reference: {
      ur: 'سنن ابی داؤد 1047 · سنن الکبریٰ للبیہقی 5994',
      hi: 'सुनन अबू दाऊद 1047 · सुनन बैहक़ी 5994',
      en: 'Sunan Abi Dawud 1047 · Al-Bayhaqi 5994',
    },
    title: {
      ur: 'جمعہ کے دن اور رات میں کثرتِ درود کی خاص فضیلت',
      hi: 'जुमा के दिन और रात में अधिक दुरूद पढ़ने की विशेष फ़ज़ीलत',
      en: 'Special Virtues of Abundant Durood on Friday',
    },
    summary: {
      ur: 'جمعہ کے دن پڑھا جانے والا درود خاص طور پر حضور اکرم ﷺ کی خدمت میں پیش کیا جاتا ہے۔',
      hi: 'जुमा के दिन पढ़ा जाने वाला दुरूद विशेष रूप से हुज़ूर अकरम ﷺ की ख़िदमत में पेश किया जाता है।',
      en: 'Blessings recited on Friday and its eve are specially presented directly to the Prophet ﷺ.',
    },
    body: {
      ur: 'حضور نبی کریم ﷺ نے فرمایا: تمہارے دنوں میں سب سے افضل دن جمعہ کا دن ہے، پس اس دن مجھ پر کثرت سے درود بھیجا کرو کیونکہ تمہارا درود مجھ پر پیش کیا جاتا ہے۔ ایک اور روایت میں فرمایا کہ جو شخص جمعہ کے دن عصر کی نماز کے بعد اسی جگہ بیٹھے ہوئے اسی (80) مرتبہ درود شریف پڑھے، اللہ تعالیٰ اس کے اسی سال کے صغیرہ گناہ معاف فرما دیتا ہے اور اسی سال کی عبادت کا ثواب لکھتا ہے۔',
      hi: 'हुज़ूर ﷺ ने फ़रमाया: तुम्हारे दिनों में सबसे अफ़ज़ल दिन जुमा का दिन है, इसलिए इस दिन मुझ पर कसरत से दुरूद भेजो क्योंकि तुम्हारा दुरूद मुझ पर पेश किया जाता है। जुमा की रात और दिन में दुरूद की कसरत से दिल को सुकून, रिज़्क़ में बरकत और गुनाहों की माफ़ी मिलती है।',
      en: 'The Prophet ﷺ declared: "Among the best of your days is Friday, so send abundant blessings upon me on this day, for your blessings are presented to me." Scholars in Fazail-e-Durood emphasize dedicating Thursday evening through Friday sunset to abundant Salawat for forgiveness, serenity, and spiritual closeness to the Messenger of Allah ﷺ.',
    },
    takeaway: {
      ur: 'عملی سبق: ہر جمعہ کے دن کم از کم 100 مرتبہ محبت و عقیدت سے درود شریف پڑھنے کا معمول بنائیں۔',
      hi: 'अमली सबक़: हर जुमा के दिन कम से कम 100 बार प्रेम व श्रद्धा से दुरूद शरीफ़ पढ़ने का नियम बनाएं।',
      en: 'Practical takeaway: Set a Friday habit of sending at least 100 heartfelt Salawat upon the Prophet ﷺ.',
    },
  },
  {
    id: 'durood_03',
    bookId: 'fazail_durood',
    chapterNo: 3,
    arabicQuote: 'أَوْلَى النَّاسِ بِي يَوْمَ الْقِيَامَةِ أَكْثَرُهُمْ عَلَيَّ صَلَاةً',
    reference: {
      ur: 'جامع الترمذی 484 · جامع الترمذی 2457',
      hi: 'जामे तिरमिज़ी 484 · जामे तिरमिज़ी 2457',
      en: 'Jami at-Tirmidhi 484 & 2457',
    },
    title: {
      ur: 'قیامت کے دن قربِ نبوی ﷺ اور تمام فکروں کی کفایت',
      hi: 'क़ियामत के दिन नबी ﷺ की क़ुर्बत और सभी चिंताओं का समाधान',
      en: 'Closeness to the Prophet ﷺ & Sufficiency for All Worries',
    },
    summary: {
      ur: 'قیامت میں حضور ﷺ کے سب سے قریب وہ ہوگا جو دنیا میں سب سے زیادہ درود پڑھتا تھا؛ درود تمام فکروں کے لیے کافی ہے۔',
      hi: 'क़ियामत में हुज़ूर ﷺ के सबसे क़रीब वह होगा जो सबसे ज़्यादा दुरूद पढ़ता था; दुरूद सभी चिंताओं को दूर करता है।',
      en: 'The closest to the Prophet ﷺ on Judgement Day are those who sent the most Durood; it resolves worries and forgives sins.',
    },
    body: {
      ur: 'نبی کریم ﷺ کا ارشاد ہے: قیامت کے دن لوگوں میں میرے سب سے زیادہ قریب وہ شخص ہوگا جو مجھ پر سب سے زیادہ درود بھیجتا ہوگا۔ حضرت ابی بن کعبؓ نے عرض کیا: یا رسول اللہ ﷺ! میں اپنی ساری دعا کا وقت آپ پر درود پڑھنے کے لیے مقرر کر دوں؟ آپ ﷺ نے فرمایا: تب تو تمہارے تمام غموں اور فکروں کی کفایت ہو جائے گی اور تمہارے گناہ بخش دیے جائیں گے۔ یہی وجہ ہے کہ اولیائے کرام اور اکابرین ہر مشکل وقت میں کثرتِ درود کو سب سے بڑا سہارا بناتے تھے۔',
      hi: 'नबी ﷺ ने फ़रमाया: क़ियामत के दिन मेरे सबसे अधिक क़रीब वे होंगे जो मुझ पर सबसे ज़्यादा दुरूद भेजते हैं। जब हज़रत उबय्य बिन काबؓ ने अपनी पूरी दुआ का समय दुरूद के लिए समर्पित करने की बात कही, तो आप ﷺ ने फ़रमाया: तब तो तुम्हारी हर चिंता दूर कर दी जाएगी और तुम्हारे गुनाह बख़्श दिए जाएंगे।',
      en: 'The Prophet ﷺ said: "The people nearest to me on the Day of Resurrection will be those who sent the most blessings upon me." When Ubayy ibn Ka’b (RA) asked about devoting his entire supplication time to Durood, the Prophet ﷺ replied: "Then your worries will be taken care of, and your sins will be forgiven."',
    },
    takeaway: {
      ur: 'عملی سبق: پریشانی یا مشکل کے وقت گھبرانے کے بجائے کثرت سے "صلی اللہ علیہ وسلم" پڑھیں۔',
      hi: 'अमली सबक़: परेशानी के समय घबराने के बजाय लगातार "सल्लल्लाहु अलैहि वसल्लम" का ज़िक्र करें।',
      en: 'Practical takeaway: Whenever anxiety strikes, turn immediately to abundant Salawat upon the Prophet ﷺ.',
    },
  },

  // ── 7. FAZAIL-E-SADAQAT ──
  {
    id: 'sadaqat_01',
    bookId: 'fazail_sadaqat',
    chapterNo: 1,
    arabicQuote: 'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ',
    reference: {
      ur: 'صحیح مسلم 2588 · سورۃ البقرۃ: 261',
      hi: 'सहीह मुस्लिम 2588 · सूरह अल-बक़रा: 261',
      en: 'Sahih Muslim 2588 · Surah Al-Baqarah 2:261',
    },
    title: {
      ur: 'صدقہ مال کو گھٹاتا نہیں بلکہ سات سو گنا تک بڑھاتا ہے',
      hi: 'सदक़ा माल को घटाता नहीं बल्कि सात सौ गुना तक बढ़ाता है',
      en: 'Charity Never Decreases Wealth—It Multiplies Seven Hundredfold',
    },
    summary: {
      ur: 'اللہ کی راہ میں خرچ کرنے سے مال میں برکت آتی ہے، مصیبتیں ٹلتی ہیں اور گناہ آگ پر پانی کی طرح بجھ جاتے ہیں۔',
      hi: 'अल्लाह की राह में ख़र्च करने से माल में बरकत आती है, मुसीबतें टलती हैं और गुनाह मिट जाते हैं।',
      en: 'Giving in Allah’s path brings Barakah, averts calamities, and extinguishes sins like water puts out fire.',
    },
    body: {
      ur: 'قرآنِ پاک میں اللہ کی راہ میں خرچ کرنے والوں کی مثال اس دانے سے دی گئی ہے جس سے سات بالیاں اگیں اور ہر بالی میں سو دانے ہوں (یعنی سات سو گنا تک اضافہ)۔ نبی کریم ﷺ نے قسم کھا کر فرمایا کہ صدقے سے مال کبھی کم نہیں ہوتا، بلکہ اللہ تعالیٰ صدقہ کرنے والے کے مال میں برکت اور عزت میں اضافہ فرماتا ہے۔ اور فرمایا کہ صدقہ گناہوں کو اس طرح بجھا دیتا ہے جیسے پانی آگ کو بجھا دیتا ہے اور یہ اللہ کے غصے کو ٹھنڈا کرتا اور بری موت سے بچاتا ہے۔',
      hi: 'क़ुरआन में अल्लाह की राह में ख़र्च करने की मिसाल उस बीज से दी गई है जिससे सात बालियाँ उगती हैं और हर बाली में सौ दाने होते हैं। नबी ﷺ ने फ़रमाया कि सदक़े से माल कभी कम नहीं होता, बल्कि बरकत और इज़्ज़त बढ़ती है। सदक़ा गुनाहों को वैसे ही बुझा देता है जैसे पानी आग को बुझाता है।',
      en: 'The Quran likens spending in Allah’s path to a single grain that sprouts seven ears, each bearing a hundred grains. The Prophet ﷺ swore emphatically that charity never decreases wealth; rather, it brings Barakah, cools divine displeasure, averts hardship, and extinguishes sins just as water extinguishes fire.',
    },
    takeaway: {
      ur: 'عملی سبق: اپنی کمائی سے ایک مقررہ حصہ باقاعدگی سے مسجد، مدرسہ اور مستحقین کے لیے نکالیں۔',
      hi: 'अमली सबक़: अपनी कमाई का एक निश्चित हिस्सा नियमित रूप से मस्जिद, मदरसा और ज़रूरतमंदों के लिए निकालें।',
      en: 'Practical takeaway: Set aside a consistent portion of every income for your mosque, madrasa, and those in need.',
    },
  },
  {
    id: 'sadaqat_02',
    bookId: 'fazail_sadaqat',
    chapterNo: 2,
    arabicQuote: 'رَجُلٌ تَصَدَّقَ بِصَدَقَةٍ فَأَخْفَاهَا حَتَّى لَا تَعْلَمَ شِمَالُهُ مَا تُنْفِقُ يَمِينُهُ',
    reference: {
      ur: 'صحیح البخاری 1423 · سورۃ البقرۃ: 271',
      hi: 'सहीह बुख़ारी 1423 · सूरह अल-बक़रा: 271',
      en: 'Sahih al-Bukhari 1423 · Surah Al-Baqarah 2:271',
    },
    title: {
      ur: 'پوشیدہ صدقہ، عرش کا سایہ اور احسان جتانے سے پرہیز',
      hi: 'गुप्त सदक़ा, अर्श का साया और एहसान जताने से बचाव',
      en: 'Secret Charity, Shade of the Throne & Avoiding Boasting',
    },
    summary: {
      ur: 'جو شخص اتنی خاموشی سے صدقہ دے کہ بائیں ہاتھ کو دائیں کے خرچ کی خبر نہ ہو، وہ قیامت میں عرش کے سائے میں ہوگا۔',
      hi: 'जो इतनी ख़ामोशी से सदक़ा दे कि बाएँ हाथ को दाएँ के ख़र्च की ख़बर न हो, वह क़ियामत में अर्श के साये में होगा।',
      en: 'Whoever gives so privately that their left hand does not know what their right gave will stand under Allah’s Shade.',
    },
    body: {
      ur: 'قیامت کے دن جب اللہ کے عرش کے سائے کے سوا کوئی سایہ نہ ہوگا، ان سات خوش نصیب لوگوں میں ایک وہ شخص ہوگا جس نے اتنے چھپا کر صدقہ کیا کہ اس کے بائیں ہاتھ کو بھی معلوم نہ ہوا کہ دائیں ہاتھ نے کیا خرچ کیا۔ فضائلِ صدقات میں قرآنِ کریم کی تنبیہ نقل کی گئی ہے کہ احسان جتا کر یا کسی کا دل دکھا کر اپنے صدقات کو برباد نہ کرو۔ حلال کمائی سے ایک کھجور کا صدقہ بھی اللہ تعالیٰ اپنے دستِ قدرت سے قبول فرما کر پہاڑ کے برابر بڑھا دیتا ہے۔',
      hi: 'क़ियामत के दिन जब अल्लाह के अर्श के साये के अलावा कोई साया नहीं होगा, उन सात ख़ुशनसीब लोगों में एक वह होगा जिसने इतनी गुप्तता से सदक़ा दिया कि बाएँ हाथ को भी पता न चला कि दाएँ ने क्या दिया। क़ुरआन चेतावनी देता है कि एहसान जताकर या दिल दुखाकर अपने सदक़े को बर्बाद न करो।',
      en: 'Among the seven categories sheltered under Allah’s Shade on the Day of Resurrection is the person who gives charity so discreetly that their left hand does not know what their right hand spent. Fazail-e-Sadaqat reminds believers never to nullify charity through reminders or hurtful words, noting that even a single date given from lawful earnings is nurtured by Allah until it grows like a mountain.',
    },
    takeaway: {
      ur: 'عملی سبق: کسی غریب یا مستحق کی مدد کرتے وقت اس کی عزتِ نفس کا پورا خیال رکھیں اور کسی پر احسان نہ جتائیں۔',
      hi: 'अमली सबक़: किसी ज़रूरतमंद की मदद करते समय उसके आत्मसम्मान की रक्षा करें और कभी एहसान न जताएं।',
      en: 'Practical takeaway: Protect the dignity of recipients—give quietly and never mention your favor afterward.',
    },
  },
  {
    id: 'sadaqat_03',
    bookId: 'fazail_sadaqat',
    chapterNo: 3,
    arabicQuote: 'إِذَا مَاتَ الإِنْسَانُ انْقَطَعَ عَمَلُهُ إِلَّا مِنْ ثَلَاثٍ: صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ',
    reference: {
      ur: 'صحیح مسلم 1631',
      hi: 'सहीह मुस्लिम 1631',
      en: 'Sahih Muslim 1631',
    },
    title: {
      ur: 'صدقہ جاریہ: مسجد، مدرسہ، علمِ نافع اور نیک اولاد کا دائم ثواب',
      hi: 'सदक़ा-ए-जारिया: मस्जिद, मदरसा, लाभदायक ज्ञान और नेक संतान का निरंतर सवाब',
      en: 'Sadaqah Jariyah: Ongoing Charity That Outlives Us',
    },
    summary: {
      ur: 'انسان کے انتقال کے بعد بھی صدقہ جاریہ، نفع بخش علم اور نیک اولاد کی دعا کا ثواب مسلسل قبر میں پہنچتا رہتا ہے۔',
      hi: 'इंसान के जाने के बाद भी सदक़ा-ए-जारिया, फ़ायदेमंद इल्म और नेक औलाद की दुआ का सवाब लगातार मिलता रहता है।',
      en: 'Even after passing away, ongoing charity, beneficial knowledge, and righteous children’s prayers continue earning reward.',
    },
    body: {
      ur: 'رسول اللہ ﷺ نے ارشاد فرمایا: جب انسان وفات پا جاتا ہے تو اس کے تمام اعمال کا سلسلہ منقطع ہو جاتا ہے سوائے تین چیزوں کے: اول صدقہ جاریہ (جیسے مسجد کی تعمیر، مدرسے کا تعاون، پینے کے پانی کا انتظام یا دینی کتب وقف کرنا)، دوم ایسا علم جس سے لوگ فائدہ اٹھاتے رہیں، اور سوم نیک اولاد جو اس کے لیے دعا کرتی رہے۔ جس شخص نے اللہ کی رضا کے لیے مسجد بنائی—خواہ چھوٹی ہی کیوں نہ ہو—اللہ تعالیٰ اس کے لیے جنت میں گھر بنا دیتا ہے۔',
      hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: जब इंसान का इंतक़ाल हो जाता है तो उसके आमाल का सिलसिला रुक जाता है सिवाय तीन चीज़ों के—सदक़ा-ए-जारिया (जैसे मस्जिद व मदरसे में योगदान, पानी का इंतज़ाम), लाभदायक ज्ञान, और नेक औलाद जो उसके लिए दुआ करे। जिसने अल्लाह की रज़ा के लिए मस्जिद बनाई, अल्लाह उसके लिए जन्नत में घर बना देता है।',
      en: 'The Prophet ﷺ said: "When a person dies, all their deeds come to an end except three: ongoing charity (Sadaqah Jariyah such as building/supporting a mosque, madrasa, or water well), beneficial knowledge, or a righteous child who prays for them." Whoever contributes sincerely to building or sustaining a House of Allah has a home built for them in Paradise.',
    },
    takeaway: {
      ur: 'عملی سبق: اپنی زندگی میں اور اپنے مرحوم والدین کے ایصالِ ثواب کے لیے مسجد و مدرسہ کے کاموں میں حصہ ضرور لیں۔',
      hi: 'अमली सबक़: अपने जीवन में और अपने दिवंगत बुज़ुर्गों के नाम पर मस्जिद व मदरसा के कामों में ज़रूर योगदान दें।',
      en: 'Practical takeaway: Contribute regularly to lasting community causes—mosques, education, and clean water—for yourself and loved ones.',
    },
  },

  // ── 8. HIKAYAT-E-SAHABA ──
  {
    id: 'sahaba_01',
    bookId: 'hikayat_sahaba',
    chapterNo: 1,
    arabicQuote: 'أَحَدٌ أَحَدٌ',
    reference: {
      ur: 'حکایاتِ صحابہؓ (باب اول: دین پر استقامت) · سنن ابن ماجہ 150',
      hi: 'हिकायत-ए-सहाबाؓ (पहला बाब: दीन पर इस्तिक़ामत) · इब्न माजा 150',
      en: 'Hikayat-e-Sahaba (Chapter 1: Steadfastness) · Ibn Majah 150',
    },
    title: {
      ur: 'حضرت بلالؓ اور حضرت خبابؓ کی دین پر بے مثال استقامت',
      hi: 'हज़रत बिलालؓ और हज़रत ख़ब्बाबؓ की दीन पर बेमिसाल इस्तिक़ामत',
      en: 'Unshakeable Steadfastness of Hazrat Bilal & Hazrat Khabbab (RA)',
    },
    summary: {
      ur: 'تپتی ریت اور بھاری چٹان کے نیچے بھی حضرت بلالؓ کی زبان پر صرف "احد، احد" (اللہ ایک ہے) جاری رہا۔',
      hi: 'तपती रेत और भारी चट्टान के नीचे भी हज़रत बिलालؓ की ज़बान पर केवल "अहद, अहद" (अल्लाह एक है) जारी रहा।',
      en: 'Even beneath scorching sand and heavy boulders, Hazrat Bilal (RA) whispered only "Ahad, Ahad" (The One Allah).',
    },
    body: {
      ur: 'حکایاتِ صحابہؓ کے پہلے باب میں حضرت بلالؓ کی عظیم قربانی بیان کی گئی ہے کہ مکہ کی جھلسا دینے والی دوپہر میں ان کا مالک امیہ بن خلف انہیں تپتی ہوئی ریت پر لٹا کر سینے پر بھاری پتھر رکھ دیتا تاکہ وہ اسلام چھوڑ دیں، مگر حضرت بلالؓ کی زبان پر ہر تکلیف کے جواب میں صرف "احد، احد" (میرا رب ایک ہے) جاری رہتا۔ بعد میں حضرت ابوبکر صدیقؓ نے انہیں خرید کر آزاد فرمایا اور وہ اسلام کے پہلے مؤذن بنے۔ یہ واقعہ ہمیں سکھاتا ہے کہ ایمان کی حفاظت دنیا کی ہر راحت سے زیادہ قیمتی ہے۔',
      hi: 'हिकायत-ए-सहाबाؓ के पहले अध्याय में हज़रत बिलालؓ की अज़ीम क़ुर्बानी दर्ज है। मक्का की झुलसा देने वाली धूप में उन्हें तपती रेत पर लिटाकर सीने पर भारी पत्थर रखा जाता था, फिर भी उनकी ज़बान पर केवल "अहद, अहद" (मेरा रब एक है) जारी रहता। बाद में हज़रत अबू बक्र सिद्दीक़ؓ ने उन्हें आज़ाद कराया और वे इस्लाम के पहले मुअज़्ज़िन बने।',
      en: 'The opening chapter of Hikayat-e-Sahaba recounts how Hazrat Bilal (RA) was laid upon the blazing desert sand of Makkah at noon with a massive boulder placed on his chest to force him to renounce Islam. Yet his only reply remained "Ahad, Ahad"—Allah is One. Later freed by Hazrat Abu Bakr (RA), he rose to become the first Mu’azzin of Islam, teaching every generation that fidelity to faith surpasses every worldly comfort.',
    },
    takeaway: {
      ur: 'عملی سبق: حالات کیسے ہی مشکل ہوں، دین کے اصولوں، سچائی اور نماز پر کبھی سمجھوتہ نہ کریں۔',
      hi: 'अमली सबक़: हालात कितने भी कठिन हों, दीन के उसूलों, सच्चाई और नमाज़ से कभी समझौता न करें।',
      en: 'Practical takeaway: Stand firm on truth, honesty, and your prayers regardless of social pressure or hardship.',
    },
  },
  {
    id: 'sahaba_02',
    bookId: 'hikayat_sahaba',
    chapterNo: 2,
    arabicQuote: 'وَيُؤْثِرُونَ عَلَىٰ أَنفُسِهِمْ وَلَوْ كَانَ بِهِمْ خَصَاصَةٌ',
    reference: {
      ur: 'سورۃ الحشر: 9 · صحیح البخاری 3798 · حکایاتِ صحابہؓ',
      hi: 'सूरह अल-हश्र: 9 · सहीह बुख़ारी 3798 · हिकायत-ए-सहाबाؓ',
      en: 'Surah Al-Hashr 59:9 · Sahih al-Bukhari 3798 · Hikayat-e-Sahaba',
    },
    title: {
      ur: 'انصاری صحابیؓ کی مہمان نوازی اور بے مثال ایثار',
      hi: 'अंसारी सहाबीؓ की मेहमाननवाज़ी और बेमिसाल ईसार (त्याग)',
      en: 'Selfless Hospitality & Sacrifice (Eesar) of an Ansari Companion',
    },
    summary: {
      ur: 'خود اور بچے بھوکے سو گئے، چراغ بجھا کر مہمان کو پیٹ بھر کھلایا—جس پر اللہ تعالیٰ نے قرآن کی آیت نازل فرمائی۔',
      hi: 'स्वयं और बच्चे भूखे सो गए, चिराग़ बुझाकर मेहमान को पेट भर खिलाया—जिस पर अल्लाह ने क़ुरआन की आयत उतारी।',
      en: 'Putting their own children to sleep hungry so a guest could eat in dignity earned eternal praise in the Quran.',
    },
    body: {
      ur: 'ایک مرتبہ ایک بھوکے مہمان نبی کریم ﷺ کی خدمت میں حاضر ہوئے۔ ایک انصاری صحابیؓ (حضرت ابو طلحہؓ) انہیں اپنے گھر لے گئے۔ گھر میں صرف بچوں کے کھانے کے برابر تھوڑا سا کھانا تھا۔ انہوں نے اپنی اہلیہ سے مشورہ کیا کہ بچوں کو بہلا کر سلا دو، مہمان کے سامنے کھانا رکھ دو اور چراغ درست کرنے کے بہانے اسے بجھا دو تاکہ ہم اندھیرے میں ہاتھ چلاتے رہیں اور مہمان یہ سمجھ کر پیٹ بھر کر کھا لے کہ ہم بھی ساتھ کھا رہے ہیں۔ صبح جب حضور ﷺ کی خدمت میں پہنچے تو آپ ﷺ مسکرا کر فرمانے لگے: اللہ تعالیٰ تم دونوں میاں بیوی کے اس عمل سے بے حد خوش ہوا اور سورۃ الحشر کی آیت نازل فرمائی۔',
      hi: 'एक बार एक भूखे मेहमान नबी ﷺ के पास आए तो एक अंसारी सहाबीؓ उन्हें घर ले गए। घर में केवल बच्चों के लायक थोड़ा सा भोजन था। उन्होंने पत्नी से कहा कि बच्चों को सुला दो, मेहमान के सामने खाना रखकर चिराग़ ठीक करने के बहाने बुझा दो ताकि मेहमान संकोच के बिना पेट भर खा ले। सुबह नबी ﷺ ने मुस्कुराकर बताया कि अल्लाह इस निस्वार्थ त्याग से बेहद प्रसन्न हुआ और सूरह हश्र की आयत नाज़िल फ़रमाई।',
      en: 'When a hungry traveler came to the Prophet ﷺ, an Ansari companion brought him home where only enough food for the children remained. He and his wife gently put the children to sleep, served the meal to their guest, and dimmed the lamp while pretending to eat in the dark so the guest would eat fully without embarrassment. The next morning, the Prophet ﷺ smiled and shared that Allah Himself praised their selfless sacrifice (Eesar) in Surah Al-Hashr.',
    },
    takeaway: {
      ur: 'عملی سبق: مہمان، پڑوسی اور ضرورت مند کی خدمت کھلے دل اور عزت کے ساتھ کریں۔',
      hi: 'अमली सबक़: मेहमान, पड़ोसी और ज़रूरतमंद की सेवा खुले दिल और सम्मान के साथ करें।',
      en: 'Practical takeaway: Practice quiet generosity toward guests, neighbors, and anyone in need without making them feel indebted.',
    },
  },
  {
    id: 'sahaba_03',
    bookId: 'hikayat_sahaba',
    chapterNo: 3,
    arabicQuote: 'إِنَّ أَكْرَمَكُمْ عِندَ اللَّهِ أَتْقَاكُمْ',
    reference: {
      ur: 'سورۃ الحجرات: 13 · حکایاتِ صحابہؓ (تقویٰ و خوفِ خدا)',
      hi: 'सूरह अल-हुजुरात: 13 · हिकायत-ए-सहाबाؓ (तक़वा व ख़ौफ़-ए-ख़ुदा)',
      en: 'Surah Al-Hujurat 49:13 · Hikayat-e-Sahaba (Piety & Accountability)',
    },
    title: {
      ur: 'حضرت ابوبکر صدیقؓ اور حضرت عمر فاروقؓ کا تقویٰ و امانت داری',
      hi: 'हज़रत अबू बक्र सिद्दीक़ؓ और हज़रत उमर फ़ारूक़ؓ का तक़वा व ईमानदारी',
      en: 'God-Consciousness & Trustworthiness of Hazrat Abu Bakr & Hazrat Umar (RA)',
    },
    summary: {
      ur: 'بیت المال کے ایک ایک پیسے کی امانت اور اللہ کے خوف نے خلفائے راشدین کو پوری دنیا کے لیے عدل کا مینار بنایا۔',
      hi: 'बैतुल-माल के एक-एक पैसे की अमानत और अल्लाह के डर ने ख़ुलफ़ा-ए-राशिदीन को न्याय की मिसाल बनाया।',
      en: 'Scrupulous honesty with public funds and deep awe of Allah made the Rightly Guided Caliphs timeless models of justice.',
    },
    body: {
      ur: 'حکایاتِ صحابہؓ میں حضرت عمر فاروقؓ کی امانت داری کا ایمان افروز واقعہ ہے کہ جب آپ رات کو بیت المال (سرکاری کام) کرتے تو سرکاری چراغ جلاتے، اور جیسے ہی کوئی ذاتی گفتگو یا مہمان آتا تو وہ چراغ بجھا کر اپنا ذاتی چراغ جلا لیتے تاکہ امت کا ایک قطرہ تیل بھی ذاتی کام میں صرف نہ ہو۔ حضرت ابوبکر صدیقؓ نے وفات سے قبل اپنی خلافت کے دوران لیا گیا تمام وظیفہ اپنی جائیداد بیچ کر بیت المال میں واپس کروا دیا۔ یہی امانت و دیانت آج مساجد و مدارس کے منتظمین کے لیے بہترین نمونہ ہے۔',
      hi: 'हिकायत-ए-सहाबाؓ में हज़रत उमर फ़ारूक़ؓ की ईमानदारी का प्रेरणादायक प्रसंग है कि रात को सरकारी (बैतुल-माल) काम करते समय वे सरकारी चिराग़ जलाते, और जैसे ही कोई निजी बात होती उसे बुझाकर अपना निजी चिराग़ जला लेते। हज़रत अबू बक्र सिद्दीक़ؓ ने भी अपने समय का पूरा वज़ीफ़ा वापस बैतुल-माल में जमा करवा दिया। यही अमानतदारी आज मस्जिद व मदरसों के ट्रस्टियों के लिए सर्वश्रेष्ठ आदर्श है।',
      en: 'Hikayat-e-Sahaba narrates how Caliph Hazrat Umar (RA) kept two separate lamps: while handling public treasury work he used the state lamp, and the moment a personal conversation began he extinguished it and lit his own personal lamp so not a single drop of public oil went to private use. Likewise, Hazrat Abu Bakr (RA) directed that all stipends he had taken be returned to the public treasury—setting the gold standard of financial trusteeship for mosque committees today.',
    },
    takeaway: {
      ur: 'عملی سبق: قوم اور مسجد کے ایک ایک روپے کی امانت داری اور شفافیت کو عبادت سمجھ کر نبھائیں۔',
      hi: 'अमली सबक़: समुदाय और मस्जिद के एक-एक रुपये की ईमानदारी व पारदर्शिता को इबादत समझकर निभाएं।',
      en: 'Practical takeaway: Guard every single rupee of community and mosque funds with complete honesty and transparency.',
    },
  },
  {
    id: 'sahaba_04',
    bookId: 'hikayat_sahaba',
    chapterNo: 4,
    arabicQuote: 'تَتَجَافَىٰ جُنُوبُهُمْ عَنِ الْمَضَاجِعِ يَدْعُونَ رَبَّهُمْ خَوْفًا وَطَمَعًا',
    reference: {
      ur: 'سورۃ السجدۃ: 16 · حکایاتِ صحابہؓ (شوقِ نماز و عبادت)',
      hi: 'सूरह अस-सज्दा: 16 · हिकायत-ए-सहाबाؓ (शौक़-ए-नमाज़ व इबादत)',
      en: 'Surah As-Sajdah 32:16 · Hikayat-e-Sahaba (Devotion to Salah)',
    },
    title: {
      ur: 'صحابہ کرامؓ کا شوقِ نماز اور تلاوتِ قرآن سے والہانہ تعلق',
      hi: 'सहाबा किरामؓ का नमाज़ के प्रति प्रेम और क़ुरआन से गहरा लगाव',
      en: 'The Sahaba’s Deep Love for Salah and Nightly Recitation',
    },
    summary: {
      ur: 'صحابہؓ کے لیے نماز بوجھ نہیں بلکہ آنکھوں کی ٹھنڈک اور مصیبتوں میں سب سے بڑا سہارا تھی۔',
      hi: 'सहाबाؓ के लिए नमाज़ बोझ नहीं बल्कि आँखों की ठंडक और हर मुश्किल में सबसे बड़ा सहारा थी।',
      en: 'For the Sahaba, prayer was never a burden—it was the coolness of their eyes and refuge in every trial.',
    },
    body: {
      ur: 'حکایاتِ صحابہؓ میں حضرت عباد بن بشرؓ کا مشہور واقعہ بیان ہے کہ ایک غزوے میں رات کو پہرے کے دوران آپ نماز میں کھڑے ہو کر سورۃ الکہف کی تلاوت کرنے لگے۔ دشمن کا تیر آ کر جسم میں پیوست ہوا مگر تلاوت کی لذت اور خشوع کی وجہ سے آپ نے نماز نہ توڑی؛ دوسرا اور تیسرا تیر لگنے پر رکوع و سجدہ مکمل کر کے ساتھی کو جگایا اور فرمایا: اگر مجھے پہرے کے ضائع ہونے کا اندیشہ نہ ہوتا تو میں سورت مکمل کیے بغیر رکوع نہ کرتا۔ صحابہ کرامؓ کا یہی ذوقِ عبادت ان کی کامیابی اور نصرتِ الٰہی کا راز تھا۔',
      hi: 'हिकायत-ए-सहाबाؓ में हज़रत अब्बाद बिन बिश्रؓ का प्रसिद्ध प्रसंग है कि रात में पहरे के दौरान वे नमाज़ में सूरह कहफ़ की तिलावत कर रहे थे। दुश्मन का तीर लगने के बावजूद तिलावत के आनंद व ख़ुशू के कारण उन्होंने नमाज़ नहीं तोड़ी और पूरा रुकू-सजदा करके साथी को जगाया। सहाबाؓ का यही इबादत का जज़्बा उनकी कामयाबी का राज़ था।',
      en: 'Hikayat-e-Sahaba recounts how Hazrat Abbad ibn Bishr (RA), while keeping night watch, stood in Salah reciting Surah Al-Kahf. Even when struck by arrows in the dark, he was so absorbed in the sweetness of reciting Allah’s words that he finished his prayer with composure before waking his companion, saying he hated to cut short the Surah. Their deep love for Salah was the true secret of their strength and divine support.',
    },
    takeaway: {
      ur: 'عملی سبق: نماز کو بوجھ نہیں بلکہ اللہ سے گفتگو اور دل کے سکون کا ذریعہ سمجھ کر ادا کریں۔',
      hi: 'अमली सबक़: नमाज़ को बोझ नहीं, बल्कि अल्लाह से गुफ़्तगू और दिल के सुकून का माध्यम मानकर पढ़ें।',
      en: 'Practical takeaway: Approach every prayer not as a chore to rush through, but as a cherished conversation with Allah.',
    },
  },
];
