export type HijriMonthId =
  | 'muharram'
  | 'safar'
  | 'rabi_ul_awwal'
  | 'rabi_us_sani'
  | 'jamadi_ul_awwal'
  | 'jamadi_us_sani'
  | 'rajab'
  | 'shaban'
  | 'ramadan'
  | 'shawwal'
  | 'zul_qadah'
  | 'zul_hijjah';

export type TaqreerScript = 'ur' | 'roman' | 'hi';

export type TaqreerDuration = '8-10' | '10-12' | '15';

export interface TrilingualText {
  ur: string;
  roman: string;
  hi: string;
}

export interface TaqreerQuranVerse {
  arabic: string;
  reference: TrilingualText;
  translation: TrilingualText;
}

export interface TaqreerHadith {
  reference: TrilingualText;
  text: TrilingualText;
}

export interface TaqreerCouplet {
  line1: TrilingualText;
  line2: TrilingualText;
}

export interface TaqreerWaqiah {
  title: TrilingualText;
  paragraphs: [TrilingualText, TrilingualText];
}

export interface TaqreerSpeechExtension {
  tier8to10Paragraphs: [TrilingualText, TrilingualText];
  waqiah: TaqreerWaqiah;
  secondQuran: TaqreerQuranVerse;
  climaxSher: TaqreerCouplet;
  secondHadith: TaqreerHadith;
  tier10to12Paragraphs: [TrilingualText, TrilingualText];
  tier15Paragraphs: [TrilingualText, TrilingualText];
  closingSher: TaqreerCouplet;
}

export const MUKHTASAR_KHUTBA_ARABIC =
  'نَحْمَدُهُ وَنُصَلِّي عَلَىٰ رَسُولِهِ الْكَرِيمِ، أَمَّا بَعْدُ! فَأَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ، بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ';

export const MUKHTASAR_KHUTBA_LABEL: TrilingualText = {
  ur: 'خطبۂ مسنونہ (مختصر حمد و صلوٰۃ)',
  roman: 'Khutba-e-Masnoona (Mukhtasar Hamd-o-Salat)',
  hi: 'ख़ुत्बा-ए-मसनूना (मुख़्तसर हम्द-ओ-सलात)',
};

export const TAQREER_DURATION_OPTIONS: {
  id: TaqreerDuration;
  label: TrilingualText;
  shortLabel: TrilingualText;
}[] = [
  {
    id: '8-10',
    label: {
      ur: '8 تا 10 منٹ',
      roman: '8–10 Min',
      hi: '8–10 मिनट',
    },
    shortLabel: {
      ur: '8-10 منٹ',
      roman: '8–10 min',
      hi: '8–10 मि.',
    },
  },
  {
    id: '10-12',
    label: {
      ur: '10 تا 12 منٹ',
      roman: '10–12 Min',
      hi: '10–12 मिनट',
    },
    shortLabel: {
      ur: '10-12 منٹ',
      roman: '10–12 min',
      hi: '10–12 मि.',
    },
  },
  {
    id: '15',
    label: {
      ur: '15 منٹ (مکمل جلسہ)',
      roman: '15 Min (Full Jalsa)',
      hi: '15 मिनट (मुकम्मल)',
    },
    shortLabel: {
      ur: '15 منٹ',
      roman: '15 min',
      hi: '15 मि.',
    },
  },
];

export interface TaqreerSpeech {
  id: string;
  monthId: HijriMonthId;
  orderInMonth: 1 | 2 | 3;
  title: TrilingualText;
  occasion: TrilingualText;
  quran: TaqreerQuranVerse;
  openingShers: [TaqreerCouplet, TaqreerCouplet];
  opening: TrilingualText;
  midSher: TaqreerCouplet;
  hadith: TaqreerHadith;
  paragraphs: TrilingualText[];
  takeaway: TrilingualText;
  dua: TrilingualText;
  extension?: TaqreerSpeechExtension;
}

export interface FullTaqreerSpeech extends TaqreerSpeech {
  extension: TaqreerSpeechExtension;
}

export interface HijriMonthFolderMeta {
  id: HijriMonthId;
  monthNumber: number;
  code: string;
  name: TrilingualText;
  subtitle: TrilingualText;
}

export const HIJRI_MONTH_FOLDERS: HijriMonthFolderMeta[] = [
  {
    id: 'muharram',
    monthNumber: 1,
    code: '01',
    name: {
      ur: 'محرم الحرام',
      roman: 'Muharram-ul-Haram',
      hi: 'मुहर्रम-उल-हराम',
    },
    subtitle: {
      ur: 'نیا اسلامی سال، یومِ عاشوراء اور صبر و قربانی کا پیغام',
      roman: 'Naya Islami Saal, Yaum-e-Ashura aur Sabr-o-Qurbani ka Paigham',
      hi: 'नया इस्लामी साल, यौम-ए-आशूरा और सब्र-ओ-क़ुर्बानी का पैग़ाम',
    },
  },
  {
    id: 'safar',
    monthNumber: 2,
    code: '02',
    name: {
      ur: 'صفر المظفر',
      roman: 'Safar-ul-Muzaffar',
      hi: 'सफ़र-उल-मुज़फ़्फ़र',
    },
    subtitle: {
      ur: 'بدشگونی کا خاتمہ، توکل علی اللہ اور صدقہ و دعا کی برکتیں',
      roman: 'Badshaguni ka Khatma, Tawakkul Alallah aur Sadqa-o-Dua ki Barkatein',
      hi: 'बदशगूनी का ख़ात्मा, तवक्कुल अलल्लाह और सदक़ा-ओ-दुआ की बरकतें',
    },
  },
  {
    id: 'rabi_ul_awwal',
    monthNumber: 3,
    code: '03',
    name: {
      ur: 'ربیع الاول',
      roman: 'Rabi-ul-Awwal',
      hi: 'रबी-उल-अव्वल',
    },
    subtitle: {
      ur: 'ولادتِ نبوی ﷺ، سیرتِ طیبہ اور محبت و اتباعِ سنت',
      roman: 'Wiladat-e-Nabawi (SAW), Seerat-e-Tayyiba aur Muhabbat-o-Ittiba-e-Sunnat',
      hi: 'विलादत-ए-नबवी ﷺ, सीरत-ए-तय्यिबा और मुहब्बत-ओ-इत्तिबा-ए-सुन्नत',
    },
  },
  {
    id: 'rabi_us_sani',
    monthNumber: 4,
    code: '04',
    name: {
      ur: 'ربیع الثانی',
      roman: 'Rabi-us-Sani',
      hi: 'रबी-उस-सानी',
    },
    subtitle: {
      ur: 'تزکیۂ نفس، اخلاصِ نیت اور علم و عمل کی پختگی',
      roman: 'Tazkiya-e-Nafs, Ikhlas-e-Niyat aur Ilm-o-Amal ki Pukhtagi',
      hi: 'तज़किया-ए-नफ़्स, इख़्लास-ए-नियत और इल्म-ओ-अमल की पुख़्तगी',
    },
  },
  {
    id: 'jamadi_ul_awwal',
    monthNumber: 5,
    code: '05',
    name: {
      ur: 'جمادی الاول',
      roman: 'Jamadi-ul-Awwal',
      hi: 'जमादि-उल-अव्वल',
    },
    subtitle: {
      ur: 'نماز میں خشوع، والدین کی خدمت اور صلہ رحمی کے حقوق',
      roman: 'Namaz mein Khushu, Walidain ki Khidmat aur Sila-Rahmi ke Huqooq',
      hi: 'नमाज़ में ख़ुशू, वालिदैन की ख़िदमत और सिला-रहमी के हुक़ूक़',
    },
  },
  {
    id: 'jamadi_us_sani',
    monthNumber: 6,
    code: '06',
    name: {
      ur: 'جمادی الثانی',
      roman: 'Jamadi-us-Sani',
      hi: 'जमादि-उस-सानी',
    },
    subtitle: {
      ur: 'رزقِ حلال، زبان کی حفاظت اور اولاد کی اسلامی تربیت',
      roman: 'Rizq-e-Halal, Zaban ki Hifazat aur Aulad ki Islami Tarbiyat',
      hi: 'रिज़्क़-ए-हलाल, ज़बान की हिफ़ाज़त और औलाद की इस्लामी तरबियत',
    },
  },
  {
    id: 'rajab',
    monthNumber: 7,
    code: '07',
    name: {
      ur: 'رجب المرجب',
      roman: 'Rajab-ul-Murajjab',
      hi: 'रजब-उल-मुरज्जब',
    },
    subtitle: {
      ur: 'حرمت والا مہینہ، شبِ معراج کا تحفہ اور رمضان کی تیاری',
      roman: 'Hurmat wala Mahina, Shab-e-Meraj ka Tohfa aur Ramazan ki Tayyari',
      hi: 'हुर्मत वाला महीना, शब-ए-मेराज का तोहफ़ा और रमज़ान की तैयारी',
    },
  },
  {
    id: 'shaban',
    monthNumber: 8,
    code: '08',
    name: {
      ur: 'شعبان المعظم',
      roman: 'Shaban-ul-Muazzam',
      hi: 'शाबान-उल-मुअज़्ज़म',
    },
    subtitle: {
      ur: 'شعبان کے نفلی روزے، شبِ برات کی مغفرت اور دلوں کی صفائی',
      roman: 'Shaban ke Nafli Roze, Shab-e-Barat ki Maghfirat aur Dilon ki Safai',
      hi: 'शाबान के नफ़्ली रोज़े, शब-ए-बरात की मग़फ़िरत और दिलों की सफ़ाई',
    },
  },
  {
    id: 'ramadan',
    monthNumber: 9,
    code: '09',
    name: {
      ur: 'رمضان المبارک',
      roman: 'Ramazan-ul-Mubarak',
      hi: 'रमज़ान-उल-मुबारक',
    },
    subtitle: {
      ur: 'روزے کی فرضیت، نزولِ قرآن اور شبِ قدر و صدقۂ فطر',
      roman: 'Roze ki Farziyat, Nuzool-e-Quran aur Shab-e-Qadr o Sadqa-e-Fitr',
      hi: 'रोज़े की फ़र्ज़ियत, नुज़ूल-ए-क़ुरआन और शब-ए-क़द्र व सदक़ा-ए-फ़ित्र',
    },
  },
  {
    id: 'shawwal',
    monthNumber: 10,
    code: '10',
    name: {
      ur: 'شوال المکرم',
      roman: 'Shawwal-ul-Mukarram',
      hi: 'शव्वाल-उल-मुकर्रम',
    },
    subtitle: {
      ur: 'عید الفطر کا پیغام، شوال کے چھ روزے اور نیکی پر استقامت',
      roman: 'Eid-ul-Fitr ka Paigham, Shawwal ke Chheh Roze aur Neki par Istiqamat',
      hi: 'ईद-उल-फ़ित्र का पैग़ाम, शव्वाल के छह रोज़े और नेकी पर इस्तिक़ामत',
    },
  },
  {
    id: 'zul_qadah',
    monthNumber: 11,
    code: '11',
    name: {
      ur: 'ذوالقعدہ',
      roman: 'Zul-Qadah',
      hi: 'ज़ुल-क़ादा',
    },
    subtitle: {
      ur: 'امن و حرمت کا مہینہ، حج کی تیاری اور قناعت و شکرگزاری',
      roman: 'Amn-o-Hurmat ka Mahina, Hajj ki Tayyari aur Qanaat-o-Shukrguzari',
      hi: 'अमन-ओ-हुर्मत का महीना, हज की तैयारी और क़नाअत-ओ-शुक्रगुज़ारी',
    },
  },
  {
    id: 'zul_hijjah',
    monthNumber: 12,
    code: '12',
    name: {
      ur: 'ذوالحجہ',
      roman: 'Zul-Hijjah',
      hi: 'ज़ुल-हिज्जा',
    },
    subtitle: {
      ur: 'عشرۂ ذوالحجہ، حجِ بیت اللہ اور عید الاضحیٰ و قربانی کی روح',
      roman: 'Ashra-e-Zul-Hijjah, Hajj-e-Baitullah aur Eid-ul-Azha o Qurbani ki Rooh',
      hi: 'अशरा-ए-ज़ुल-हिज्जा, हज-ए-बैतुल्लाह और ईद-उल-अज़्हा व क़ुर्बानी की रूह',
    },
  },
];
