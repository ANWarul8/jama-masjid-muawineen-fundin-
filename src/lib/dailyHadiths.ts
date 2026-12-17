export type HadithPrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type HadithLanguage = 'ur' | 'hi' | 'en';

export interface LocalizedHadithText {
  highlightQuote: string;
  message: string;
  spoken: string;
  spokenRoman: string;
  reference: string;
}

export interface DailyHadithEntry {
  id: string;
  ur: LocalizedHadithText;
  hi: LocalizedHadithText;
  en: LocalizedHadithText;
}

export const DAILY_HADITH_BANK: DailyHadithEntry[] = [
  {
    id: 'h01',
    ur: {
      highlightQuote: 'اللہ کو سب سے محبوب عمل وقت پر نماز پڑھنا ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: اللہ تعالیٰ کے نزدیک سب سے پسندیدہ عمل نماز کو اس کے مقررہ وقت پر ادا کرنا ہے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری کی حدیثِ پاک ہے کہ رسول اللہ صلی اللہ علیہ وسلم نے فرمایا، اللہ تعالیٰ کے نزدیک سب سے محبوب عمل نماز کو اس کے وقت پر ادا کرنا ہے۔ آئیے وقتِ مقررہ پر رب کے حضور حاضری دیں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Bukhari ki hadees hai ke Allah ke nazdeek sabse mehboob amal namaz ko uske waqt par ada karna hai.',
      reference: 'صحیح البخاری: 527',
    },
    hi: {
      highlightQuote: 'अल्लाह को सबसे प्यारा अमल वक़्त पर नमाज़ पढ़ना है',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: अल्लाह तआला के नज़दीक सबसे पसंदीदा अमल नमाज़ को उसके वक़्त पर अदा करना है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी की हदीस है कि अल्लाह के नज़दीक सबसे महबूब अमल वक़्त पर नमाज़ पढ़ना है। आइए वक़्त पर नमाज़ की तैयारी करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Bukhari ki hadees hai ke Allah ke nazdeek sabse pasandida amal waqt par namaz padhna hai.',
      reference: 'सहीह बुख़ारी: 527',
    },
    en: {
      highlightQuote: 'Most beloved deed to Allah: Prayer offered on time',
      message:
        'The Messenger of Allah (peace be upon him) said: The deed most beloved to Allah is offering Salah at its stated time.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari, the Prophet peace be upon him taught that the most beloved deed to Allah is offering prayer on time. Prepare now for Salah.',
      spokenRoman:
        'Prayer time is approaching. Most beloved deed to Allah is offering Salah on time.',
      reference: 'Sahih al-Bukhari: 527',
    },
  },
  {
    id: 'h02',
    ur: {
      highlightQuote: 'باجماعت نماز اکیلے پڑھنے سے 27 درجے افضل ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: باجماعت نماز پڑھنا تنہا نماز پڑھنے سے ستائیس درجے زیادہ ثواب رکھتا ہے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری و صحیح مسلم کی حدیث ہے کہ جماعت کے ساتھ نماز پڑھنا اکیلے پڑھنے سے ستائیس درجے زیادہ فضیلت رکھتا ہے۔ مسجد کی جماعت میں شریک ہونے کی کوشش کیجیے۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Ba-jamaat namaz padhna akele padhne se sattais darje zyada sawab rakhta hai.',
      reference: 'صحیح البخاری: 645 · صحیح مسلم: 650',
    },
    hi: {
      highlightQuote: 'जमाअत से नमाज़ अकेले पढ़ने से 27 गुना अफ़ज़ल है',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: बा-जमाअत नमाज़ पढ़ना अकेले नमाज़ पढ़ने से सत्ताईस दर्जे ज़्यादा सवाब रखता है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी व मुस्लिम की हदीस है कि जमाअत के साथ नमाज़ पढ़ना अकेले पढ़ने से सत्ताईस दर्जे ज़्यादा सवाब रखता है। आइए जमाअत की तैयारी करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Jamaat ke saath namaz padhna akele padhne se sattais darje zyada sawab rakhta hai.',
      reference: 'सहीह बुख़ारी: 645 · सहीह मुस्लिम: 650',
    },
    en: {
      highlightQuote: 'Congregational prayer carries 27 times greater reward',
      message:
        'The Prophet (peace be upon him) said: Prayer in congregation is twenty-seven degrees superior in reward to prayer offered alone.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari and Muslim, praying in congregation carries twenty-seven times the reward of praying alone. Hasten toward the Masjid.',
      spokenRoman:
        'Congregational prayer carries twenty-seven degrees greater reward than praying alone.',
      reference: 'Sahih al-Bukhari: 645 · Sahih Muslim: 650',
    },
  },
  {
    id: 'h03',
    ur: {
      highlightQuote: 'پانچوں نمازیں گناہوں کو صاف کرنے والی نہر کی طرح ہیں',
      message:
        'نبی کریم صلی اللہ علیہ وسلم نے فرمایا: پانچوں نمازوں کی مثال گھر کے دروازے پر بہتی نہر جیسی ہے جس میں انسان روزانہ پانچ مرتبہ غسل کرے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری کی حدیثِ مبارکہ ہے کہ پانچ وقت کی نماز اس جاری نہر کی مانند ہے جو انسان کو ہر گناہ سے پاک کر دیتی ہے۔ آئیے وضو کر کے اپنے دل کو منور کریں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Pancho namazein us bahti nehar ki tarah hain jo gunahon ko dho kar saaf kar deti hain.',
      reference: 'صحیح البخاری: 528',
    },
    hi: {
      highlightQuote: 'पांचों नमाज़ें गुनाहों को साफ़ करने वाली बहती नहर हैं',
      message:
        'नबी करीम सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: पांचों नमाज़ों की मिसाल दरवाज़े पर बहती नहर जैसी है जो इंसान के गुनाहों को धो देती है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी की हदीस है कि पांच वक़्त की नमाज़ बहती हुई नहर की तरह इंसान के गुनाहों को पाक कर देती है। आइए वुज़ू करके नमाज़ की तैयारी करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Pancho namazein bahti nehar ki tarah gunahon ko saaf kar deti hain.',
      reference: 'सहीह बुख़ारी: 528',
    },
    en: {
      highlightQuote: 'Five daily prayers wash away sins like a flowing river',
      message:
        'The Prophet (peace be upon him) compared the five daily prayers to a clear river flowing by one’s door, washing away sins every day.',
      spoken:
        'Prayer time is approaching. The Prophet peace be upon him compared the five daily prayers to a flowing river that purifies a believer day after day. Prepare for Salah now.',
      spokenRoman:
        'The five daily prayers cleanse the heart and wash away sins like a flowing river.',
      reference: 'Sahih al-Bukhari: 528',
    },
  },
  {
    id: 'h04',
    ur: {
      highlightQuote: 'پاکیزگی نصف ایمان ہے اور نماز روشنی (نور) ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: طہارت و پاکیزگی آدھا ایمان ہے، الحمد للہ میزان کو بھر دیتا ہے اور نماز نور ہے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح مسلم کی حدیثِ پاک میں رسول اللہ صلی اللہ علیہ وسلم نے فرمایا، پاکیزگی آدھا ایمان ہے اور نماز ایک روشنی یعنی نور ہے۔ وضو کے ساتھ نماز کی تیاری فرمائیے۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Muslim ki hadees hai ke pakizgi aadha imaan hai aur namaz noor hai.',
      reference: 'صحیح مسلم: 223',
    },
    hi: {
      highlightQuote: 'पाकीज़गी आधा ईमान है और नमाज़ नूर (रोशनी) है',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: पाकीज़गी आधा ईमान है और नमाज़ नूर है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह मुस्लिम की हदीस में फ़रमाया गया है कि पाकीज़गी आधा ईमान है और नमाज़ रोशनी यानी नूर है। वुज़ू के साथ नमाज़ के लिए तैयार हों।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Pakizgi aadha imaan hai aur namaz noor hai.',
      reference: 'सहीह मुस्लिम: 223',
    },
    en: {
      highlightQuote: 'Purity is half of faith, and Salah is illumination',
      message:
        'The Messenger of Allah (peace be upon him) said: Purity is half of faith, Alhamdulillah fills the scale, and prayer (Salah) is light.',
      spoken:
        'Prayer time is approaching. In Sahih Muslim, the Prophet peace be upon him said that purity is half of faith and Salah is light. Make wudu and step toward the light of prayer.',
      spokenRoman:
        'Purity is half of faith and Salah is illumination for the believer.',
      reference: 'Sahih Muslim: 223',
    },
  },
  {
    id: 'h05',
    ur: {
      highlightQuote: 'مسجد کی طرف ہر قدم پر نیکی اور درجہ بلند ہوتا ہے',
      message:
        'نبی کریم صلی اللہ علیہ وسلم نے فرمایا: جو وضو کر کے مسجد کی طرف چلے تو اس کے ہر قدم پر ایک درجہ بلند ہوتا ہے اور ایک گناہ معاف ہوتا ہے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح مسلم کی حدیث ہے کہ گھر سے وضو کر کے مسجد کی طرف چلنے والے کے ہر قدم پر ایک گناہ مٹتا ہے اور ایک درجہ بلند ہوتا ہے۔ آئیے مسجد کا رخ کیجیے۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Ghar se wuzu kar ke masjid jane par har qadam par ek gunah mit-ta hai aur darja buland hota hai.',
      reference: 'صحیح مسلم: 666',
    },
    hi: {
      highlightQuote: 'मस्जिद की तरफ़ हर क़दम पर नेकी और दर्जा बुलंद होता है',
      message:
        'नबी करीम सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: घर से वुज़ू करके मस्जिद जाने पर हर क़दम पर एक दर्जा बुलंद होता है और एक गुनाह मिटता है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह मुस्लिम की हदीस है कि वुज़ू करके मस्जिद जाने पर हर क़दम पर एक गुनाह माफ़ होता है और दर्जा बढ़ता है। मस्जिद की तरफ़ क़दम बढ़ाएं।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Masjid ki taraf har qadam par ek gunah maaf hota hai aur darja badhta hai.',
      reference: 'सहीह मुस्लिम: 666',
    },
    en: {
      highlightQuote: 'Every step to the Masjid raises a rank and erases a sin',
      message:
        'The Prophet (peace be upon him) said: Whoever purifies himself at home and walks to a Masjid, every step raises him one degree and erases one sin.',
      spoken:
        'Prayer time is approaching. In Sahih Muslim, every step taken toward the Masjid after making wudu elevates a believer one rank and erases a sin.',
      spokenRoman:
        'Every step walked toward the Masjid elevates one rank and erases a sin.',
      reference: 'Sahih Muslim: 666',
    },
  },
  {
    id: 'h06',
    ur: {
      highlightQuote: 'جنت کی کنجی نماز ہے اور نماز کی کنجی وضو ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: جنت کی کنجی نماز ہے اور نماز کی کنجی اچھی طرح وضو کرنا ہے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ جامع ترمذی اور مسند احمد کی حدیث ہے کہ جنت کی کنجی نماز ہے اور نماز کی کنجی کامل وضو ہے۔ آئیے سنت کے مطابق وضو کر کے نماز کی تیاری کریں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Hadees e pak mein hai ke jannat ki kunji namaz hai aur namaz ki kunji wuzu hai.',
      reference: 'جامع الترمذی: 4',
    },
    hi: {
      highlightQuote: 'जन्नत की कुंजी नमाज़ है और नमाज़ की कुंजी वुज़ू है',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: जन्नत की चाबी नमाज़ है और नमाज़ की चाबी अच्छी तरह वुज़ू करना है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। हदीस शरीफ़ में है कि जन्नत की कुंजी नमाज़ है और नमाज़ की कुंजी वुज़ू है। आइए अच्छी तरह वुज़ू करके नमाज़ के लिए तैयार हों।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Jannat ki kunji namaz hai aur namaz ki kunji wuzu hai.',
      reference: 'जामि तिर्मिज़ी: 4',
    },
    en: {
      highlightQuote: 'The key to Paradise is Salah, and its key is Wudu',
      message:
        'The Messenger of Allah (peace be upon him) said: The key to Paradise is prayer (Salah), and the key to prayer is purification (Wudu).',
      spoken:
        'Prayer time is approaching. The Prophet peace be upon him said that the key to Paradise is Salah, and the key to Salah is Wudu. Prepare for prayer with calm devotion.',
      spokenRoman:
        'The key to Paradise is Salah and the key to Salah is Wudu.',
      reference: 'Jami at-Tirmidhi: 4',
    },
  },
  {
    id: 'h07',
    ur: {
      highlightQuote: 'ٹھنڈے وقت کی دو نمازوں کی پابندی جنت کی ضمانت ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: جو شخص دو ٹھنڈے وقتوں کی نمازوں (فجر اور عصر) کی پابندی کرے گا وہ جنت میں داخل ہوگا۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری کی حدیثِ پاک ہے کہ جو شخص فجر اور عصر کی نماز کی حفاظت کرتا ہے، اللہ تعالیٰ اسے جنت میں داخل فرمائے گا۔ اپنی تمام نمازوں کی حفاظت کیجیے۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Bukhari ki hadees hai ke jo shakhs Fajr aur Asr ki namaz ki pabandi kare woh jannat mein dakhil hoga.',
      reference: 'صحیح البخاری: 574',
    },
    hi: {
      highlightQuote: 'फ़ज्र और असर की पाबंदी जन्नत में दाखिले का ज़रिया है',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: जो दो ठंडे वक़्त की नमाज़ें (फ़ज्र व असर) पाबंदी से पढ़े वह जन्नत में दाख़िल होगा।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी की हदीस है कि जो व्यक्ति फ़ज्र और असर की नमाज़ की हिफ़ाज़त करता है वह जन्नत में जाएगा। हर नमाज़ की पाबंदी कीजिए।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Bukhari ki hadees hai ke Fajr aur Asr ki pabandi jannat mein dakhile ka zariya hai.',
      reference: 'सहीह बुख़ारी: 574',
    },
    en: {
      highlightQuote: 'Guarding Fajr and Asr promises entry into Paradise',
      message:
        'The Prophet (peace be upon him) said: Whoever offers the two cool prayers (Fajr and Asr) consistently shall enter Paradise.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari, whoever consistently guards the two cool prayers of Fajr and Asr is promised entry into Paradise.',
      spokenRoman:
        'Whoever guards Fajr and Asr prayers enters Paradise.',
      reference: 'Sahih al-Bukhari: 574',
    },
  },
  {
    id: 'h08',
    ur: {
      highlightQuote: 'عشاء و فجر باجماعت پڑھنا ساری رات کی عبادت کے برابر ہے',
      message:
        'نبی کریم صلی اللہ علیہ وسلم نے فرمایا: جس نے عشاء باجماعت پڑھی گویا اس نے آدھی رات عبادت کی، اور جس نے فجر باجماعت پڑھی گویا اس نے پوری رات عبادت کی۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح مسلم کی حدیث ہے کہ باجماعت عشاء کا ثواب آدھی رات کی عبادت اور باجماعت فجر کا ثواب ساری رات قیام کے برابر ہے۔ مسجد میں جماعت سے نماز کا اہتمام کیجیے۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Muslim ki hadees hai ke ba-jamaat Isha aadhi raat aur Fajr poori raat ki ibadat ke barabar hai.',
      reference: 'صحیح مسلم: 656',
    },
    hi: {
      highlightQuote: 'जमाअत से इशा व फ़ज्र पूरी रात की इबादत के बराबर है',
      message:
        'नबी करीम सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: जमाअत से इशा पढ़ना आधी रात और जमाअत से फ़ज्र पढ़ना पूरी रात की इबादत के बराबर है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह मुस्लिम की हदीस है कि जमाअत से इशा आधी रात और जमाअत से फ़ज्र पूरी रात की इबादत के बराबर सवाब रखती है। जमाअत से नमाज़ अदा करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Jamaat se Isha aadhi raat aur Fajr poori raat ki ibadat ke barabar hai.',
      reference: 'सहीह मुस्लिम: 656',
    },
    en: {
      highlightQuote: 'Isha & Fajr in congregation equal a full night of prayer',
      message:
        'The Prophet (peace be upon him) said: Praying Isha in congregation is like praying half the night, and Fajr in congregation is like praying the whole night.',
      spoken:
        'Prayer time is approaching. In Sahih Muslim, offering Isha in congregation equals half the night in worship, and Fajr equals the entire night.',
      spokenRoman:
        'Praying Isha and Fajr in congregation equals a full night of worship.',
      reference: 'Sahih Muslim: 656',
    },
  },
  {
    id: 'h09',
    ur: {
      highlightQuote: 'فجر پڑھنے والا اللہ تعالیٰ کی امان اور ذمہ میں رہتا ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: جس نے صبح کی نماز ادا کی وہ اللہ کی حفاظت اور ذمہ داری میں آ گیا۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح مسلم کی حدیثِ پاک ہے کہ جو شخص صبح یعنی فجر کی نماز پڑھتا ہے وہ اللہ تعالیٰ کی پناہ اور حفاظت میں رہتا ہے۔ رب کی رحمت حاصل کرنے کے لیے جلدی تیاری کریں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Muslim ki hadees hai ke jo shakhs Fajr padh leta hai woh Allah ki hifazat aur panah mein rehta hai.',
      reference: 'صحیح مسلم: 657',
    },
    hi: {
      highlightQuote: 'फ़ज्र पढ़ने वाला सारा दिन अल्लाह की हिफ़ाज़त में रहता है',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: जिसने सुबह की नमाज़ अदा की वह अल्लाह की हिफ़ाज़त और अमान में आ गया।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह मुस्लिम की हदीस है कि जिसने फ़ज्र की नमाज़ अदा की वह अल्लाह की सुरक्षा और पनाह में रहता है। नमाज़ की तैयारी करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Fajr padhne wala din bhar Allah ki hifazat mein rehta hai.',
      reference: 'सहीह मुस्लिम: 657',
    },
    en: {
      highlightQuote: 'Whoever prays Fajr enters Allah’s direct protection',
      message:
        'The Messenger of Allah (peace be upon him) said: Whoever offers the morning prayer is under the protection and guarantee of Allah.',
      spoken:
        'Prayer time is approaching. In Sahih Muslim, whoever prays the morning prayer enters the direct protection of Allah for the entire day.',
      spokenRoman:
        'Whoever prays Fajr is under Allahs protection all day.',
      reference: 'Sahih Muslim: 657',
    },
  },
  {
    id: 'h10',
    ur: {
      highlightQuote: 'دن اور رات کے فرشتے نماز کے وقت جمع ہو کر گواہی دیتے ہیں',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: رات اور دن کے فرشتے فجر اور عصر میں ایک ساتھ جمع ہوتے ہیں اور اللہ کے حضور بندے کی نماز کی گواہی دیتے ہیں۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری کی حدیث ہے کہ دن اور رات کے فرشتے نماز کے اوقات میں جمع ہوتے ہیں اور مومن کی نماز کی خبر رب کے حضور پیش کرتے ہیں۔ آئیے نماز میں شریک ہوں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Din aur raat ke farishte namaz ke waqt jama ho kar bande ki namaz ki gawahi dete hain.',
      reference: 'صحیح البخاری: 555',
    },
    hi: {
      highlightQuote: 'दिन व रात के फ़रिश्ते नमाज़ के वक़्त गवाही देने जमा होते हैं',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: रात और दिन के फ़रिश्ते फ़ज्र और असर में इकट्ठा होकर बंदे की नमाज़ की गवाही देते हैं।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी की हदीस है कि दिन और रात के फ़रिश्ते नमाज़ के वक़्त एकत्र होकर हमारी नमाज़ की गवाही अल्लाह के सामने देते हैं।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Din aur raat ke farishte namaz ki gawahi dene jama hote hain.',
      reference: 'सहीह बुख़ारी: 555',
    },
    en: {
      highlightQuote: 'Angels of day and night gather and witness our Salah',
      message:
        'The Prophet (peace be upon him) said: The angels of night and day take turns and gather at Fajr and Asr, bearing witness to those who pray.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari, the angels of day and night gather during prayer to witness those standing in devotion before Allah.',
      spokenRoman:
        'The angels of day and night gather to witness believers standing in Salah.',
      reference: 'Sahih al-Bukhari: 555',
    },
  },
  {
    id: 'h11',
    ur: {
      highlightQuote: 'اندھیرے میں مسجد جانے والوں کو قیامت کے دن مکمل نور ملے گا',
      message:
        'نبی اکرم صلی اللہ علیہ وسلم نے فرمایا: اندھیروں میں مساجد کی طرف چلنے والوں کو قیامت کے دن کامل نور کی خوشخبری سنا دو۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ سنن ابی داود اور جامع ترمذی کی حدیث ہے کہ رات کے اندھیرے میں مسجد جانے والوں کو قیامت کے دن مکمل روشنی اور نور عطا ہوگا۔ مسجد کی طرف قدم بڑھائیں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Andhere mein masjid jaane walon ko qayamat ke din mukammal noor ki khushkhabri di gayi hai.',
      reference: 'سنن أبی داود: 561 · جامع الترمذی: 223',
    },
    hi: {
      highlightQuote: 'अंधेरे में मस्जिद जाने वालों को क़यामत के दिन पूरा नूर मिलेगा',
      message:
        'नबी करीम सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: अंधेरों में मस्जिदों की तरफ़ जाने वालों को क़यामत के दिन मुकम्मल नूर की ख़ुशख़बरी दे दो।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। हदीस शरीफ़ में है कि अंधेरे में मस्जिद जाने वालों को क़यामत के दिन पूर्ण नूर मिलेगा। आइए मस्जिद का रुख़ करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Andhere mein masjid jaane walon ko qayamat ke din poora noor milega.',
      reference: 'सुनन अबी दाऊद: 561 · तिर्मिज़ी: 223',
    },
    en: {
      highlightQuote: 'Complete light on Judgment Day for walking in darkness to Masjid',
      message:
        'The Prophet (peace be upon him) said: Give glad tidings of complete light on the Day of Resurrection to those who walk to the Masajid in darkness.',
      spoken:
        'Prayer time is approaching. Give glad tidings of complete light on the Day of Judgment to those who walk to the Masjid even in the darkness of night.',
      spokenRoman:
        'Complete light awaits those who walk to the Masjid in darkness.',
      reference: 'Sunan Abi Dawud: 561 · at-Tirmidhi: 223',
    },
  },
  {
    id: 'h12',
    ur: {
      highlightQuote: 'وضو کرنے سے ہاتھ، منہ اور پاؤں کے تمام چھوٹے گناہ جھڑ جاتے ہیں',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: جب مسلمان وضو کرتا ہے تو پانی کے آخری قطرے کے ساتھ اس کے گناہ نکل جاتے ہیں۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح مسلم کی حدیث ہے کہ جب بندہِ مومن اچھی طرح وضو کرتا ہے تو پانی کے قطروں کے ساتھ اس کے خطائیں دھل جاتی ہیں۔ سنتِ نبوی کے مطابق وضو کیجیے۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Muslim ki hadees hai ke jab banda wuzu karta hai toh paani ke qatron ke saath gunah dhul jate hain.',
      reference: 'صحیح مسلم: 244',
    },
    hi: {
      highlightQuote: 'वुज़ू के आख़िरी क़तरे के साथ गुनाह धुल जाते हैं',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: जब मुसलमान वुज़ू करता है तो पानी के आख़िरी क़तरे के साथ उसके गुनाह निकल जाते हैं।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह मुस्लिम की हदीस है कि वुज़ू करते समय पानी के आख़िरी क़तरे के साथ छोटे गुनाह माफ़ हो जाते हैं। आइए वुज़ू करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Wuzu karne se paani ke qatron ke saath gunah dhul jate hain.',
      reference: 'सहीह मुस्लिम: 244',
    },
    en: {
      highlightQuote: 'Minor sins leave with the final drop of Wudu water',
      message:
        'The Prophet (peace be upon him) said: When a believer performs Wudu properly, his sins depart with the very last drop of water.',
      spoken:
        'Prayer time is approaching. In Sahih Muslim, when a believer makes Wudu carefully, sins depart with the final drop of water. Prepare cleanly for prayer.',
      spokenRoman:
        'Sins depart with the final drop of Wudu water.',
      reference: 'Sahih Muslim: 244',
    },
  },
  {
    id: 'h13',
    ur: {
      highlightQuote: 'نبی کریم ﷺ نے فرمایا: میری آنکھوں کی ٹھنڈک نماز میں رکھی گئی ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: دنیا میں میرے لیے خوشبو اور نیک بیویوں کی محبت رکھی گئی، اور میری آنکھوں کی ٹھنڈک نماز میں بنائی گئی ہے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ سنن نسائی کی حدیثِ پاک میں نبی کریم صلی اللہ علیہ وسلم نے فرمایا کہ میری آنکھوں کی ٹھنڈک اور دل کا سکون نماز میں رکھا گیا ہے۔ آئیے دل کے سکون کے لیے نماز پڑھیں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Nabi Kareem ne farmaya ke meri aankhon ki thandak namaz mein rakhi gayi hai.',
      reference: 'سنن النسائی: 3939',
    },
    hi: {
      highlightQuote: 'नबी करीम ﷺ ने फ़रमाया: मेरी आंखों की ठंडक नमाज़ में है',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: मेरी आंखों की ठंडक और दिल का सुकून नमाज़ में रखा गया है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सुनन नसाई की हदीस में नबी करीम ने फ़रमाया कि मेरी आंखों की ठंडक नमाज़ में रखी गई है। आइए दिल के सुकून के लिए नमाज़ अदा करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Nabi Kareem ne farmaya ke meri aankhon ki thandak namaz mein hai.',
      reference: 'सुनन नसाई: 3939',
    },
    en: {
      highlightQuote: 'The coolness of my eyes has been placed in Salah',
      message:
        'The Messenger of Allah (peace be upon him) said: And the coolness and delight of my eyes has been placed inside prayer (Salah).',
      spoken:
        'Prayer time is approaching. The Prophet peace be upon him said that the delight and coolness of his eyes was placed inside Salah. Find peace in prayer now.',
      spokenRoman:
        'The Prophet peace be upon him said the coolness of my eyes is in Salah.',
      reference: 'Sunan an-Nasa’i: 3939',
    },
  },
  {
    id: 'h14',
    ur: {
      highlightQuote: 'بندہ اپنے رب کے سب سے زیادہ قریب سجدے کی حالت میں ہوتا ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: بندہ اپنے رب کے سب سے زیادہ قریب سجدہ کی حالت میں ہوتا ہے، پس سجدے میں کثرت سے دعا کیا کرو۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح مسلم کی حدیث ہے کہ انسان اپنے رب کے سب سے زیادہ قریب سجدے میں ہوتا ہے، اس لیے سجدوں میں خوب دعا مانگیں۔ آئیے رب کے حضور سجدہ ریز ہوں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Muslim ki hadees hai ke banda apne Rab ke sabse zyada qareeb sajde mein hota hai.',
      reference: 'صحیح مسلم: 482',
    },
    hi: {
      highlightQuote: 'बंदा अपने रब के सबसे क़रीब सजदे की हालत में होता है',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: बंदा अपने रब के सबसे क़रीब सजदे में होता है, इसलिए सजदे में ख़ूब दुआ किया करो।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह मुस्लिम की हदीस है कि बंदा अल्लाह के सबसे क़रीब सजदे की हालत में होता है। आइए नमाज़ और सजदे की तैयारी करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Banda apne Rab ke sabse qareeb sajde ki halat mein hota hai.',
      reference: 'सहीह मुस्लिम: 482',
    },
    en: {
      highlightQuote: 'A servant is closest to Allah during prostration (Sujood)',
      message:
        'The Prophet (peace be upon him) said: The closest a servant comes to his Lord is while he is prostrating, so increase your supplication then.',
      spoken:
        'Prayer time is approaching. In Sahih Muslim, a believer is nearest to Allah during Sujood. Step toward prayer and pour out your heart in prostration.',
      spokenRoman:
        'A servant is closest to Allah while in prostration so make abundant dua.',
      reference: 'Sahih Muslim: 482',
    },
  },
  {
    id: 'h15',
    ur: {
      highlightQuote: 'مسجد میں باوضو نماز کے انتظار پر فرشتے مغفرت کی دعا کرتے ہیں',
      message:
        'نبی کریم صلی اللہ علیہ وسلم نے فرمایا: جب تک کوئی شخص باوضو مسجد میں نماز کا انتظار کرتا ہے فرشتے دعا کرتے ہیں: اے اللہ اسے بخش دے، اس پر رحم فرما۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری کی حدیث ہے کہ مسجد میں باوضو بیٹھ کر نماز کا انتظار کرنے والے کے لیے فرشتے بخشش اور رحمت کی دعا کرتے رہتے ہیں۔ جلدی مسجد پہنچنے کی کوشش کیجیے۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Masjid mein ba-wuzu namaz ka intezar karne wale ke liye farishte maghfirat ki dua karte hain.',
      reference: 'صحیح البخاری: 477',
    },
    hi: {
      highlightQuote: 'मस्जिद में वुज़ू से नमाज़ के इंतज़ार पर फ़रिश्ते दुआ करते हैं',
      message:
        'नबी करीम सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: जब तक कोई बा-वुज़ू मस्जिद में नमाज़ का इंतज़ार करता है, फ़रिश्ते उसके लिए मग़फ़िरत की दुआ करते हैं।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी की हदीस है कि मस्जिद में वुज़ू के साथ नमाज़ का इंतज़ार करने पर फ़रिश्ते रहमत और माफ़ी की दुआ करते हैं।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Masjid mein wuzu se namaz ke intezar par farishte maghfirat ki dua karte hain.',
      reference: 'सहीह बुख़ारी: 477',
    },
    en: {
      highlightQuote: 'Angels pray for forgiveness for those awaiting prayer in the Masjid',
      message:
        'The Prophet (peace be upon him) said: Angels continuously pray for the one sitting with Wudu awaiting prayer: O Allah, forgive him and have mercy on him.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari, angels continuously ask Allah to forgive and show mercy to anyone sitting in Wudu waiting for Salah.',
      spokenRoman:
        'Angels pray for forgiveness for everyone waiting in Wudu for Salah.',
      reference: 'Sahih al-Bukhari: 477',
    },
  },
  {
    id: 'h16',
    ur: {
      highlightQuote: 'قیامت کے دن سب سے پہلے نماز کا حساب لیا جائے گا',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: قیامت کے دن بندے کے اعمال میں سب سے پہلے نماز کا حساب ہوگا؛ اگر نماز درست ہوئی تو باقی اعمال بھی کامیاب ہوں گے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ جامع ترمذی کی حدیثِ پاک ہے کہ قیامت کے دن سب سے پہلے نماز کے بارے میں سوال ہوگا۔ اگر نماز سنور گئی تو ساری زندگی کامیاب ہو گئی۔ نماز کی پابندی فرمائیے۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Qayamat ke din sabse pehle namaz ka hisab liya jayega.',
      reference: 'جامع الترمذی: 413',
    },
    hi: {
      highlightQuote: 'क़यामत के दिन सबसे पहले नमाज़ का हिसाब होगा',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: क़यामत के दिन सबसे पहले नमाज़ का हिसाब होगा; अगर नमाज़ सही रही तो बाक़ी अमल भी कामयाब होंगे।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। जामि तिर्मिज़ी की हदीस है कि क़यामत के दिन सबसे पहला सवाल नमाज़ का होगा। आइए पूरी तवज्जो से नमाज़ की तैयारी करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Qayamat ke din sabse pehle namaz ka hisab liya jayega.',
      reference: 'जामि तिर्मिज़ी: 413',
    },
    en: {
      highlightQuote: 'The very first deed judged on the Last Day is Salah',
      message:
        'The Messenger of Allah (peace be upon him) said: The first matter a servant will be called to account for on Judgment Day is Salah; if it is sound, the rest succeeds.',
      spoken:
        'Prayer time is approaching. In Jami at-Tirmidhi, the first deed judged on the Day of Resurrection is Salah. If Salah is sound, every other deed flourishes.',
      spokenRoman:
        'The first deed judged on the Day of Resurrection is Salah.',
      reference: 'Jami at-Tirmidhi: 413',
    },
  },
  {
    id: 'h17',
    ur: {
      highlightQuote: 'جس کا دل مسجد میں لگا رہے اسے قیامت میں عرش کا سایہ ملے گا',
      message:
        'نبی کریم صلی اللہ علیہ وسلم نے فرمایا: سات خوش نصیبوں کو قیامت کے دن عرشِ الٰہی کا سایہ نصیب ہوگا، ان میں ایک وہ شخص ہے جس کا دل مسجدوں میں اٹکا رہتا ہے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری کی حدیث ہے کہ جس شخص کا دل مسجد اور نماز میں لگا رہتا ہے، قیامت کی سخت دھوپ میں اللہ تعالیٰ اسے اپنے عرش کا سایہ عطا فرمائے گا۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Bukhari ki hadees hai ke jiska dil masjid mein laga rahe use qayamat mein arsh ka saya milega.',
      reference: 'صحیح البخاری: 660',
    },
    hi: {
      highlightQuote: 'मस्जिद से दिल लगाने वाले को क़यामत में अर्श का साया मिलेगा',
      message:
        'नबी करीम सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: सात लोगों को क़यामत में अल्लाह के अर्श का साया मिलेगा, जिनमें एक वह है जिसका दिल मस्जिद में लगा रहता है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी की हदीस है कि जिसका दिल मस्जिद से जुड़ा रहता है उसे क़यामत के दिन अल्लाह अपने अर्श का साया देगा।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Jiska dil masjid mein laga rahe use qayamat mein arsh ka saya milega.',
      reference: 'सहीह बुख़ारी: 660',
    },
    en: {
      highlightQuote: 'A heart attached to the Masjid earns the Shade of the Throne',
      message:
        'The Prophet (peace be upon him) mentioned seven shaded by Allah on the Day when there is no shade except His—including a person whose heart is attached to the Masajid.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari, one of the seven granted Allahs shade on the Last Day is the believer whose heart remains attached to the Masjid.',
      spokenRoman:
        'A heart attached to the Masjid earns the Shade of Allahs Throne.',
      reference: 'Sahih al-Bukhari: 660',
    },
  },
  {
    id: 'h18',
    ur: {
      highlightQuote: 'اذان اور اقامت کے درمیان مانگی جانے والی دعا رد نہیں ہوتی',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: اذان اور اقامت کے درمیانی وقفے میں کی جانے والی دعا اللہ کے ہاں رد نہیں کی جاتی۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ سنن ابی داود اور ترمذی کی حدیثِ پاک ہے کہ اذان اور اقامت کے درمیان دعا رد نہیں ہوتی۔ مسجد جلد تشریف لا کر اپنے اور امت کے لیے دعا فرمائیں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Azan aur iqamat ke darmiyan maangi gayi dua radd nahi hoti.',
      reference: 'سنن أبی داود: 521 · جامع الترمذی: 212',
    },
    hi: {
      highlightQuote: 'अज़ान और इक़ामत के बीच मांगी गई दुआ रद्द नहीं होती',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: अज़ान और इक़ामत के बीच के वक़्त में की गई दुआ अल्लाह के यहां रद्द नहीं होती।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। हदीस शरीफ़ में है कि अज़ान और इक़ामत के बीच मांगी जाने वाली दुआ क़ुबूल होती है। जल्दी मस्जिद पहुंचकर दुआ करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Azan aur iqamat ke beech maangi gayi dua radd nahi hoti.',
      reference: 'सुनन अबी दाऊद: 521 · तिर्मिज़ी: 212',
    },
    en: {
      highlightQuote: 'Supplication between Azan and Iqamah is never rejected',
      message:
        'The Messenger of Allah (peace be upon him) said: A supplication made between the Azan and the Iqamah is not rejected.',
      spoken:
        'Prayer time is approaching. Arrive early so you do not miss the blessed window between Azan and Iqamah, when sincere supplications are never turned away.',
      spokenRoman:
        'Supplication between Azan and Iqamah is never rejected.',
      reference: 'Sunan Abi Dawud: 521 · at-Tirmidhi: 212',
    },
  },
  {
    id: 'h19',
    ur: {
      highlightQuote: 'روزانہ بارہ رکعت سنتوں کی پابندی پر جنت میں محل بنایا جاتا ہے',
      message:
        'نبی کریم صلی اللہ علیہ وسلم نے فرمایا: جو شخص فرض نمازوں کے علاوہ دن رات میں بارہ رکعت سنتیں ادا کرے، اللہ اس کے لیے جنت میں ایک گھر تعمیر فرماتا ہے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح مسلم کی حدیث ہے کہ فرضوں کے ساتھ بارہ رکعت سنتِ مؤکدہ پڑھنے والے کے لیے جنت میں گھر بنایا جاتا ہے۔ سنتوں کا بھی اہتمام فرمائیے۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Muslim ki hadees hai ke rozana barah rakat sunnat padhne wale ke liye jannat mein ghar banaya jata hai.',
      reference: 'صحیح مسلم: 728',
    },
    hi: {
      highlightQuote: 'रोज़ बारह रकअत सुन्नत पढ़ने वाले के लिए जन्नत में घर बनता है',
      message:
        'नबी करीम सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: जो दिन-रात में फ़र्ज़ के अलावा बारह रकअत सुन्नतें पढ़ता है, अल्लाह उसके लिए जन्नत में घर बनाता है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह मुस्लिम की हदीस है कि रोज़ाना बारह रकअत सुन्नत की पाबंदी करने वाले के लिए जन्नत में घर तैयार किया जाता है।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Roz barah rakat sunnat padhne wale ke liye jannat mein ghar banta hai.',
      reference: 'सहीह मुस्लिम: 728',
    },
    en: {
      highlightQuote: 'Twelve daily Sunnah rakaat build a home in Paradise',
      message:
        'The Prophet (peace be upon him) said: Whoever offers twelve voluntary Sunnah rakaat every day and night will have a house built for them in Paradise.',
      spoken:
        'Prayer time is approaching. In Sahih Muslim, whoever prays twelve daily Sunnah rakaat faithfully will have a home built for them in Paradise.',
      spokenRoman:
        'Offering twelve daily Sunnah rakaat builds a home in Paradise.',
      reference: 'Sahih Muslim: 728',
    },
  },
  {
    id: 'h20',
    ur: {
      highlightQuote: 'پہلی صف میں نماز پڑھنے کی فضیلت بے شمار ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: اگر لوگوں کو اذان اور پہلی صف کا ثواب معلوم ہو جائے تو اس کے لیے قرعہ اندازی کرنے لگیں۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری و مسلم کی حدیث ہے کہ اگر لوگوں کو پہلی صف کا اجر معلوم ہو جائے تو ہر شخص پہلی صف میں جگہ لینے کے لیے سبقت لے۔ جلدی مسجد تشریف لائیں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Agar logon ko pehli saff ka sawab maloom ho jaye toh qura andazi karne lagein.',
      reference: 'صحیح البخاری: 615 · صحیح مسلم: 437',
    },
    hi: {
      highlightQuote: 'अज़ान और पहली सफ़ में नमाज़ की फ़ज़ीलत बेमिसाल है',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: अगर लोगों को अज़ान और पहली सफ़ का सवाब पता चल जाए तो वे इसके लिए पर्चियां डालने लगें।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी व मुस्लिम की हदीस है कि पहली सफ़ में खड़े होने का बहुत बड़ा सवाब है। समय से पहले मस्जिद पहुंचें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Pehli saff mein namaz padhne ki fazilat bahut badi hai.',
      reference: 'सहीह बुख़ारी: 615 · सहीह मुस्लिम: 437',
    },
    en: {
      highlightQuote: 'If people knew the reward of the first row, they would draw lots',
      message:
        'The Messenger of Allah (peace be upon him) said: Were people to know the immense reward in the call to prayer and the first row, they would draw lots for it.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari and Muslim, if people knew the reward of the first row in prayer, they would draw lots to reach it early.',
      spokenRoman:
        'If people knew the reward of the first row they would draw lots for it.',
      reference: 'Sahih al-Bukhari: 615 · Sahih Muslim: 437',
    },
  },
  {
    id: 'h21',
    ur: {
      highlightQuote: 'اذان کا جواب دینے اور درود کے بعد دعا کرنے پر شفاعت ملے گی',
      message:
        'نبی کریم صلی اللہ علیہ وسلم نے فرمایا: جب مؤذن کی اذان سنو تو وہی کلمات دہراؤ، پھر مجھ پر درود بھیجو اور وسیلہ کی دعا مانگو، میرے لیے شفاعت واجب ہو جائے گی۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح مسلم کی حدیث ہے کہ اذان کے کلمات دہرانے اور اس کے بعد درود و دعا مانگنے والے کے لیے حضور صلی اللہ علیہ وسلم کی شفاعت نصیب ہوگی۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Azan ka jawab dene aur dua maangne par Huzoor ki shafaat milegi.',
      reference: 'صحیح مسلم: 384',
    },
    hi: {
      highlightQuote: 'अज़ान का जवाब देने और दुआ करने पर शफ़ाअत नसीब होगी',
      message:
        'नबी करीम सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: जब अज़ान सुनो तो वही कलिमात दोहराओ, फिर मुझ पर दुरूद भेजो और दुआ करो, तुम्हें मेरी शफ़ाअत मिलेगी।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह मुस्लिम की हदीस है कि अज़ान का जवाब देने और उसके बाद दुआ करने वाले को नबी की शफ़ाअत मिलेगी।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Azan ka jawab dene aur dua karne par shafaat naseeb hogi.',
      reference: 'सहीह मुस्लिम: 384',
    },
    en: {
      highlightQuote: 'Answering the Azan and sending Salawat earns the Prophet’s intercession',
      message:
        'The Prophet (peace be upon him) said: Repeat what the Muazzin says, send blessings upon me, and ask Allah for al-Wasilah—my intercession will be assured for you.',
      spoken:
        'Prayer time is approaching. In Sahih Muslim, answering the Azan sincerely and sending blessings upon the Prophet peace be upon him secures his intercession.',
      spokenRoman:
        'Answering the Azan and sending blessings earns the Prophets intercession.',
      reference: 'Sahih Muslim: 384',
    },
  },
  {
    id: 'h22',
    ur: {
      highlightQuote: 'جو صبح و شام مسجد جاتا ہے اللہ جنت میں اس کی مہمانی تیار فرماتا ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: جو شخص صبح یا شام کے وقت مسجد جاتا ہے، اللہ تعالیٰ اس کے ہر آنے جانے پر جنت میں ضیافت تیار فرماتا ہے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری و مسلم کی حدیث ہے کہ صبح و شام مسجد جانے والے مومن کے لیے اللہ جنت میں مہمان نوازی کا انتظام فرماتا ہے۔ مسجد کی طرف روانہ ہوں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Jo subah o shaam masjid jata hai Allah jannat mein uski mehmani tayyar farmata hai.',
      reference: 'صحیح البخاری: 662 · صحیح مسلم: 669',
    },
    hi: {
      highlightQuote: 'सुबह व शाम मस्जिद जाने वाले की जन्नत में मेहमाननवाज़ी होगी',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: जो सुबह या शाम मस्जिद जाता है, अल्लाह उसके हर चक्कर पर जन्नत में दावत तैयार करता है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी व मुस्लिम की हदीस है कि सुबह और शाम मस्जिद जाने वाले के लिए अल्लाह जन्नत में मेहमाननवाज़ी तैयार करता है।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Subah shaam masjid jaane wale ki jannat mein mehmani tayyar hoti hai.',
      reference: 'सहीह बुख़ारी: 662 · सहीह मुस्लिम: 669',
    },
    en: {
      highlightQuote: 'Allah prepares hospitality in Paradise for every trip to the Masjid',
      message:
        'The Prophet (peace be upon him) said: Whoever goes to the Masjid morning or evening, Allah prepares for him an honorable feast in Paradise every time he goes.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari and Muslim, Allah prepares hospitality in Paradise each morning and evening a believer walks to the Masjid.',
      spokenRoman:
        'Allah prepares hospitality in Paradise every morning and evening you go to the Masjid.',
      reference: 'Sahih al-Bukhari: 662 · Sahih Muslim: 669',
    },
  },
  {
    id: 'h23',
    ur: {
      highlightQuote: 'نماز میں صفیں سیدھی رکھو، صفوں کا سیدھا رکھنا اقامتِ نماز کا حصہ ہے',
      message:
        'نبی کریم صلی اللہ علیہ وسلم نے فرمایا: اپنی صفیں سیدھی رکھو کیونکہ صفوں کو سیدھا کرنا نماز کو اچھی طرح قائم کرنے کا حصہ ہے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری کی حدیثِ پاک ہے کہ جماعت کے وقت صفیں سیدھی رکھنا نماز کے حسن و کمال کا حصہ ہے۔ مسجد پہنچ کر صفوں کو برابر کیجیے۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Bukhari ki hadees hai ke jamaat mein saffein seedhi rakhna namaz ke kamal ka hissa hai.',
      reference: 'صحیح البخاری: 723',
    },
    hi: {
      highlightQuote: 'नमाज़ में सफ़ें सीधी रखना नमाज़ क़ायम करने का हिस्सा है',
      message:
        'नबी करीम सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: अपनी सफ़ें सीधी रखो क्योंकि सफ़ें सीधी करना नमाज़ को मुकम्मल तौर पर क़ायम करने का हिस्सा है।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी की हदीस है कि जमाअत में सफ़ें सीधी रखना नमाज़ की पूर्णता का हिस्सा है। सफ़ों का ध्यान रखें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Jamaat mein saffein seedhi rakhna namaz ko qayam karne ka hissa hai.',
      reference: 'सहीह बुख़ारी: 723',
    },
    en: {
      highlightQuote: 'Straightening the rows is part of establishing Salah properly',
      message:
        'The Messenger of Allah (peace be upon him) said: Straighten your rows, for straightening the rows is indeed part of perfecting and establishing prayer.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari, keeping the rows straight in congregation is part of perfecting Salah. Join the row with humility.',
      spokenRoman:
        'Straightening the rows in congregation is part of perfecting prayer.',
      reference: 'Sahih al-Bukhari: 723',
    },
  },
  {
    id: 'h24',
    ur: {
      highlightQuote: 'اگر لوگوں کو فجر و عشاء کا اجر پتہ چل جائے تو گھٹنوں کے بل بھی آئیں',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: اگر لوگ فجر اور عشاء کا ثواب جان لیں تو گھٹنوں کے بل گھسٹ کر بھی جماعت میں شریک ہوں۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری و مسلم کی حدیث ہے کہ فجر اور عشاء کا اجر اتنا عظیم ہے کہ اگر بندے کو معلوم ہو جائے تو وہ ہر حال میں مسجد پہنچے۔ سستی چھوڑ کر نماز کے لیے اٹھیں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Agar logon ko Fajr aur Isha ka sawab pata chal jaye toh woh har haal mein masjid pahunchein.',
      reference: 'صحیح البخاری: 657 · صحیح مسلم: 651',
    },
    hi: {
      highlightQuote: 'फ़ज्र व इशा का सवाब इतना बड़ा है कि लोग घुटनों के बल आएं',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: अगर लोग फ़ज्र और इशा की नमाज़ का सवाब जान लें तो घुटनों के बल चलकर भी जमाअत में शामिल हों।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी व मुस्लिम की हदीस है कि फ़ज्र और इशा का सवाब बहुत महान है। आइए सुस्ती छोड़कर नमाज़ की तैयारी करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Fajr aur Isha ka sawab bahut azim hai.',
      reference: 'सहीह बुख़ारी: 657 · सहीह मुस्लिम: 651',
    },
    en: {
      highlightQuote: 'Knowing Fajr & Isha’s reward, believers would come even crawling',
      message:
        'The Prophet (peace be upon him) said: If people truly knew the immense reward in Fajr and Isha prayers, they would come to join them even if they had to crawl.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari and Muslim, if people realized the reward of Fajr and Isha, they would attend even if crawling.',
      spokenRoman:
        'If people knew the reward of Fajr and Isha they would come even crawling.',
      reference: 'Sahih al-Bukhari: 657 · Sahih Muslim: 651',
    },
  },
  {
    id: 'h25',
    ur: {
      highlightQuote: 'پانچوں نمازیں اور ایک جمعہ دوسرے جمعہ تک کے گناہوں کا کفارہ ہیں',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: پانچوں نمازیں اور جمعہ سے جمعہ تک درمیانی صغیرہ گناہوں کا کفارہ بن جاتے ہیں جب تک کبیرہ گناہوں سے بچا جائے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح مسلم کی حدیثِ پاک ہے کہ پانچ وقت کی نمازیں دو نمازوں کے درمیان ہونے والی خطاؤں کا کفارہ بن جاتی ہیں۔ توبہ و استغفار کے ساتھ نماز ادا کریں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Muslim ki hadees hai ke pancho namazein darmiyani gunahon ka kaffara ban jati hain.',
      reference: 'صحیح مسلم: 233',
    },
    hi: {
      highlightQuote: 'पांचों नमाज़ें दरमियानी गुनाहों का कफ़्फ़ारा बन जाती हैं',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: पांचों नमाज़ें और एक जुमा दूसरे जुमे तक के छोटे गुनाहों का कफ़्फ़ारा बन जाते हैं।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह मुस्लिम की हदीस है कि पांच वक़्त की नमाज़ें आपस के छोटे गुनाहों को माफ़ करा देती हैं। तौबा के साथ नमाज़ अदा करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Pancho namazein darmiyani gunahon ka kaffara ban jati hain.',
      reference: 'सहीह मुस्लिम: 233',
    },
    en: {
      highlightQuote: 'The five daily prayers expiate sins committed between them',
      message:
        'The Prophet (peace be upon him) said: The five daily prayers, and Jumu’ah to Jumu’ah, expiate the minor sins between them so long as major sins are avoided.',
      spoken:
        'Prayer time is approaching. In Sahih Muslim, the five daily prayers continuously wash away minor sins committed between one prayer and the next.',
      spokenRoman:
        'The five daily prayers expiate sins committed between them.',
      reference: 'Sahih Muslim: 233',
    },
  },
  {
    id: 'h26',
    ur: {
      highlightQuote: 'نماز اطمینان، خشوع اور ٹھہراؤ کے ساتھ ادا کیجیے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے نماز سکھاتے ہوئے فرمایا: وضو کامل کرو اور رکوع و سجود پورے اطمینان اور سکون کے ساتھ ادا کرو۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری کی حدیثِ پاک میں نبی کریم صلی اللہ علیہ وسلم نے فرمایا کہ نماز میں رکوع اور سجدہ جلدی نہ کرو بلکہ پورے اطمینان اور خشوع سے ادا کرو۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Bukhari ki hadees hai ke namaz mein ruku aur sujood poore itminan aur khushu se ada karo.',
      reference: 'صحیح البخاری: 757',
    },
    hi: {
      highlightQuote: 'नमाज़ पूरे इत्मीनान, सुकून और ख़ुशू के साथ अदा कीजिए',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: अच्छी तरह वुज़ू करो और रुकू व सजदे पूरे इत्मीनान और सुकून के साथ अदा करो।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी की हदीस में नबी करीम ने फ़रमाया कि रुकू और सजदा जल्दबाज़ी में नहीं बल्कि पूरे सुकून से करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Ruku aur sujood poore itminan aur sukoon ke saath ada karein.',
      reference: 'सहीह बुख़ारी: 757',
    },
    en: {
      highlightQuote: 'Offer bowing and prostration with complete calmness and humility',
      message:
        'The Messenger of Allah (peace be upon him) instructed: Perform Wudu thoroughly and observe every bowing (ruku) and prostration (sujood) with full tranquility.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari, the Prophet peace be upon him taught us never to rush Salah, but to stand, bow, and prostrate in peace.',
      spokenRoman:
        'Observe every bowing and prostration in Salah with tranquility and focus.',
      reference: 'Sahih al-Bukhari: 757',
    },
  },
  {
    id: 'h27',
    ur: {
      highlightQuote: 'پانچ نمازوں کی حفاظت پر اللہ تعالیٰ کی طرف سے جنت کا وعدہ ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: اللہ نے پانچ نمازیں فرض کی ہیں؛ جو ان کے وضو، وقت اور خشوع کی حفاظت کرے اس کے لیے اللہ کا جنت کا عہد ہے۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ سنن ابی داود کی حدیث ہے کہ جو پانچوں نمازوں کا وقت اور وضو پر اہتمام کرتا ہے، اللہ تعالیٰ نے اس سے مغفرت اور جنت کا وعدہ فرمایا ہے۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Jo pancho namazon ke waqt aur wuzu ki hifazat kare uske liye Allah ki taraf se jannat ka wada hai.',
      reference: 'سنن أبی داود: 425',
    },
    hi: {
      highlightQuote: 'पांच नमाज़ों की हिफ़ाज़त पर अल्लाह की तरफ़ से जन्नत का वादा है',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: जिसने पांचों नमाज़ों के वक़्त, वुज़ू और ख़ुशू की हिफ़ाज़त की, अल्लाह का वादा है कि वह उसे जन्नत देगा।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सुनन अबी दाऊद की हदीस है कि पांचों नमाज़ों की पाबंदी करने वाले से अल्लाह ने जन्नत का वादा फ़रमाया है।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Pancho namazon ki hifazat par Allah ki taraf se jannat ka wada hai.',
      reference: 'सुनन अबी दाऊद: 425',
    },
    en: {
      highlightQuote: 'Guarding the five prayers carries Allah’s covenant of Paradise',
      message:
        'The Prophet (peace be upon him) said: Five prayers Allah has prescribed; whoever guards their Wudu, times, and humility has a promise from Allah to enter Paradise.',
      spoken:
        'Prayer time is approaching. In Sunan Abi Dawud, whoever safeguards the five daily prayers with proper Wudu and humility holds Allahs covenant of Paradise.',
      spokenRoman:
        'Guarding the five prayers carries Allahs promise of Paradise.',
      reference: 'Sunan Abi Dawud: 425',
    },
  },
  {
    id: 'h28',
    ur: {
      highlightQuote: 'اپنے گھروں کو قبرستان نہ بناؤ، ان میں نماز و تلاوت سے نور پھیلاؤ',
      message:
        'نبی اکرم صلی اللہ علیہ وسلم نے فرمایا: اپنے گھروں میں بھی نوافل و تلاوتِ قرآن کا اہتمام کرو اور انہیں قبرستان جیسا نہ بناؤ۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح مسلم کی حدیث ہے کہ جس گھر میں اللہ کا ذکر، تلاوت اور نفل نماز ہوتی ہے وہاں رحمت و برکت نازل ہوتی ہے۔ فرض باجماعت اور نوافل گھر میں ادا کریں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Muslim ki hadees hai ke apne gharon mein bhi namaz aur tilawat se barkat aur noor phailayein.',
      reference: 'صحیح مسلم: 780',
    },
    hi: {
      highlightQuote: 'अपने घरों में नमाज़ और तिलावत से रहमत व बरकत लाएं',
      message:
        'नबी करीम सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: अपने घरों को क़ब्रिस्तान न बनाओ, उनमें भी नफ़्ल नमाज़ और क़ुरआन की तिलावत किया करो।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह मुस्लिम की हदीस है कि जिस घर में अल्लाह का ज़िक्र और नमाज़ होती है वहां बरकत नाज़िल होती है।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Apne gharon mein bhi namaz aur tilawat se barkat laayein.',
      reference: 'सहीह मुस्लिम: 780',
    },
    en: {
      highlightQuote: 'Illuminate your homes with voluntary Salah and Quran recitation',
      message:
        'The Messenger of Allah (peace be upon him) said: Do not turn your homes into graves; enliven your houses with voluntary prayers and recitation of the Quran.',
      spoken:
        'Prayer time is approaching. In Sahih Muslim, fill your homes with voluntary prayers and Quran recitation so peace and mercy abide within them.',
      spokenRoman:
        'Illuminate your homes with voluntary prayers and recitation of Quran.',
      reference: 'Sahih Muslim: 780',
    },
  },
  {
    id: 'h29',
    ur: {
      highlightQuote: 'وقت نکلنے سے پہلے نماز ادا کرنے کی فکر ایمان کی علامت ہے',
      message:
        'رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: ہر نماز کا ایک اول اور آخری وقت مقرر ہے؛ کسی بھی نماز کو اس کے وقت سے مؤخر نہ کرو۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح بخاری کی حدیثِ پاک ہے کہ نماز کو ہمیشہ وقت کے اندر ہی ادا کرنا چاہیے اور وقت گزرنے کی سستی سے بچنا چاہیے۔ آئیے بروقت تیاری کریں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Har namaz ko waqt nikalne se pehle ada karne ki fikr imaan ki alamat hai.',
      reference: 'صحیح البخاری: 579',
    },
    hi: {
      highlightQuote: 'वक़्त निकलने से पहले नमाज़ अदा करना ईमान की निशानी है',
      message:
        'रसूलुल्लाह सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: हर नमाज़ का वक़्त तय है, किसी भी नमाज़ को उसके वक़्त से टालने की सुस्ती न करें।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह बुख़ारी की हदीस के अनुसार हमें हर नमाज़ को उसके वक़्त के भीतर ही अदा करने की फ़िक्र करनी चाहिए।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Waqt nikalne se pehle namaz ada karna imaan ki nishani hai.',
      reference: 'सहीह बुख़ारी: 579',
    },
    en: {
      highlightQuote: 'Promptly guarding each prayer window is a sign of living faith',
      message:
        'The Prophet (peace be upon him) reminded the Ummah never to delay any obligatory prayer beyond its appointed window.',
      spoken:
        'Prayer time is approaching. In Sahih al-Bukhari, guarding every prayer within its appointed time without delay is a hallmark of true faith.',
      spokenRoman:
        'Never delay obligatory prayer beyond its appointed window.',
      reference: 'Sahih al-Bukhari: 579',
    },
  },
  {
    id: 'h30',
    ur: {
      highlightQuote: 'ہر فرض نماز کے بعد تسبیحات پڑھنے سے سمندر کی جھاگ برابر گناہ معاف ہوتے ہیں',
      message:
        'نبی کریم صلی اللہ علیہ وسلم نے فرمایا: جو شخص ہر نماز کے بعد 33 بار سبحان اللہ، 33 بار الحمد للہ، 33 بار اللہ اکبر اور ایک بار کلمہ توحید پڑھے اس کے گناہ بخش دیے جاتے ہیں۔',
      spoken:
        'نماز کا وقت قریب آ رہا ہے۔ صحیح مسلم کی حدیث ہے کہ ہر فرض نماز کے بعد تسبیحِ فاطمی یعنی سبحان اللہ، الحمد للہ اور اللہ اکبر پڑھنے سے تمام خطائیں معاف کر دی جاتی ہیں۔ نماز اور اذکار کا اہتمام فرمائیں۔',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Sahih Muslim ki hadees hai ke har farz namaz ke baad tasbihat padhne se gunah maaf ho jate hain.',
      reference: 'صحیح مسلم: 597',
    },
    hi: {
      highlightQuote: 'हर फ़र्ज़ नमाज़ के बाद तस्बीहात पढ़ने से गुनाह माफ़ हो जाते हैं',
      message:
        'नबी करीम सल्लल्लाहु अलैहि वसल्लम ने फ़रमाया: जो हर नमाज़ के बाद 33 बार सुब्हानअल्लाह, 33 बार अलहम्दुलिल्लाह और 33 बार अल्लाहु अकबर पढ़े उसके गुनाह माफ़ होते हैं।',
      spoken:
        'नमाज़ का वक़्त क़रीब आ रहा है। सहीह मुस्लिम की हदीस है कि हर फ़र्ज़ नमाज़ के बाद तस्बीहात पढ़ने से गुनाह माफ़ कर दिए जाते हैं। नमाज़ और ज़िक्र का एहतिमाम करें।',
      spokenRoman:
        'Namaz ka waqt qareeb aa raha hai. Har farz namaz ke baad tasbihat padhne se gunah maaf ho jate hain.',
      reference: 'सहीह मुस्लिम: 597',
    },
    en: {
      highlightQuote: 'SubhanAllah, Alhamdulillah & Allahu Akbar after Salah wipe away sins',
      message:
        'The Prophet (peace be upon him) said: Whoever says SubhanAllah 33 times, Alhamdulillah 33 times, and Allahu Akbar 33 times after every prayer has their sins forgiven even if like sea foam.',
      spoken:
        'Prayer time is approaching. In Sahih Muslim, remembering Allah with Tasbih after every obligatory prayer brings immense forgiveness. Step toward Salah and dhikr.',
      spokenRoman:
        'Reciting Tasbih after every prayer brings forgiveness even like sea foam.',
      reference: 'Sahih Muslim: 597',
    },
  },
];

export const HADITH_CYCLE_LENGTH = DAILY_HADITH_BANK.length;

const PRAYER_CYCLE_OFFSETS: Record<HadithPrayerKey, number> = {
  fajr: 0,
  dhuhr: 6,
  asr: 12,
  maghrib: 18,
  isha: 24,
};

/**
 * Computes a deterministic 0..29 cycle index anchored to the user's local calendar day
 * so every day rolls cleanly at local midnight and rotates across 30 days.
 */
export function getCycleDayIndex(date: Date = new Date()): number {
  const localDayEpoch = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
  const len = DAILY_HADITH_BANK.length;
  return ((localDayEpoch % len) + len) % len;
}

/**
 * Returns today's unique authentic Hadith for a given prayer on a 30-day non-repeating cycle.
 */
export function getDailyHadithForPrayer(
  prayerKey: HadithPrayerKey,
  dateOrDayIndex: Date | number = new Date()
): { dayIndex: number; entry: DailyHadithEntry } {
  const len = DAILY_HADITH_BANK.length;
  const rawDay =
    typeof dateOrDayIndex === 'number' && Number.isFinite(dateOrDayIndex)
      ? Math.floor(dateOrDayIndex)
      : getCycleDayIndex(dateOrDayIndex instanceof Date ? dateOrDayIndex : new Date());

  const dayIndex = ((rawDay % len) + len) % len;
  const shift = PRAYER_CYCLE_OFFSETS[prayerKey] ?? 0;
  const slot = (dayIndex + shift) % len;

  return {
    dayIndex,
    entry: DAILY_HADITH_BANK[slot],
  };
}
