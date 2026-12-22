import type { JumuahSpeechBlueprint } from './jumuahTypes';

/**
 * 24 authentic Jumu'ah Special Bayan blueprints (30–40 min passionate style)
 * for Hijri Months 1–6 (Muharram through Jamadi-us-Sani), 4 Fridays per month.
 */
export const JUMUAH_CATALOG_1_TO_6: JumuahSpeechBlueprint[] = [
  // ── 01. محرم الحرام ──
  {
    id: 'jm-01-1',
    monthId: 'muharram',
    fridayNumber: 1,
    title: {
      ur: 'نیا ہجری سال: محاسبۂ نفس اور وقت کی قدر',
      roman: 'Naya Hijri Saal: Muhasiba-e-Nafs aur Waqt ki Qadr',
      hi: 'नया हिजरी साल: मुहासबा-ए-नफ़्स और वक़्त की क़द्र',
    },
    theme: {
      ur: 'ہجرتِ نبوی کا درس، گزری عمر کا حساب اور توبہ کے ساتھ نئی شروعات',
      roman: 'Hijrat-e-Nabawi ka dars, guzri umr ka hisab aur tauba ke saath nayi shuruat',
      hi: 'हिजरत-ए-नबवी का दर्स, गुज़री उम्र का हिसाब और तौबा से नई शुरुआत',
    },
    quranArabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَلْتَنظُرْ نَفْسٌ مَّا قَدَّمَتْ لِغَدٍ',
    quranRef: { ur: 'سورۃ الحشر: 18', roman: 'Surah Al-Hashr: 18', hi: 'सूरह अल-हश्र: 18' },
    quranTranslation: {
      ur: 'اے ایمان والو! اللہ سے ڈرو اور ہر جان یہ دیکھے کہ اس نے کل کے لیے کیا آگے بھیجا ہے۔',
      roman: 'Ai imaan walon! Allah se daro aur har jaan yeh dekhe ke us ne kal ke liye kya aage bheja hai.',
      hi: 'ऐ ईमान वालो! अल्लाह से डरो और हर शख़्स देखे कि उसने कल के लिए क्या आगे भेजा है।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'دو نعمتیں ایسی ہیں جن کے بارے میں اکثر لوگ خسارے میں رہتے ہیں: صحت اور فراغت۔',
      roman: 'Do nematein aisi hain jin ke baare mein aksar log khasare mein rehte hain: sehat aur faraghat.',
      hi: 'दो नेमतें ऐसी हैं जिनके बारे में ज़्यादातर लोग नुक़सान में रहते हैं: सेहत और फ़ुरसत।',
    },
    openingSher: {
      line1: { ur: 'غافل تجھے گھڑیال یہ دیتا ہے منادی', roman: 'Ghafil tujhe ghariyal yeh deta hai munadi', hi: 'ग़ाफ़िल तुझे घड़ियाल ये देता है मुनादी' },
      line2: { ur: 'گردوں نے گھڑی عمر کی اک اور گھٹا دی', roman: 'Gardoon ne ghari umr ki ik aur ghata di', hi: 'गर्दूं ने घड़ी उम्र की इक और घटा दी' },
    },
    openingSummary: {
      ur: 'سال کا بدلنا محض تاریخ کی تبدیلی نہیں بلکہ قبر اور آخرت کی طرف ایک اور قدم کی تنبیہ ہے۔',
      roman: 'Saal ka badalna mehaz tareekh ki tabdeeli nahi balki qabr aur aakhirat ki taraf ek aur qadam ki tanbeeh hai.',
      hi: 'साल का बदलना सिर्फ़ तारीख़ की तब्दीली नहीं बल्कि आख़िरत की तरफ़ एक और क़दम की चेतावनी है।',
    },
  },
  {
    id: 'jm-01-2',
    monthId: 'muharram',
    fridayNumber: 2,
    title: {
      ur: 'یومِ عاشوراء: حق و باطل کا معرکہ اور صبرِ عظیم',
      roman: 'Yaum-e-Ashura: Haq-o-Batil ka Marika aur Sabr-e-Azeem',
      hi: 'यौम-ए-आशूरा: हक़-ओ-बातिल का मारिका और सब्र-ए-अज़ीम',
    },
    theme: {
      ur: 'عاشوراء کی فضیلت، روزے کا اجر، موسیٰؑ کی نجات اور حسینؓ کی استقامت',
      roman: 'Ashura ki fazeelat, roze ka ajr, Musa AS ki nijaat aur Hussain RA ki istiqamat',
      hi: 'आशूरा की फ़ज़ीलत, रोज़े का अज्र, मूसाؑ की निजात और हुसैनؓ की इस्तिक़ामत',
    },
    quranArabic: 'وَلَنَبْلُوَنَّكُم بِشَيْءٍ مِّنَ الْخَوْفِ وَالْجُوعِ وَنَقْصٍ مِّنَ الْأَمْوَالِ وَالْأَنفُسِ وَالثَّمَرَاتِ ۗ وَبَشِّرِ الصَّابِرِينَ',
    quranRef: { ur: 'سورۃ البقرۃ: 155', roman: 'Surah Al-Baqarah: 155', hi: 'सूरह अल-बक़रह: 155' },
    quranTranslation: {
      ur: 'اور ہم تمہیں ضرور کچھ خوف، بھوک اور مال، جان و پھلوں کی کمی سے آزمائیں گے، اور صبر کرنے والوں کو خوشخبری دے دیجیے۔',
      roman: 'Aur hum tumhein zaroor kuch khauf, bhook aur maal, jaan o phalon ki kami se aazmaayenge, aur sabr karne walon ko khushkhabri de dijiye.',
      hi: 'और हम तुम्हें ज़रूर कुछ ख़ौफ़, भूख और माल-ओ-जान की कमी से आज़माएँगे, और सब्र करने वालों को ख़ुशख़बरी दे दो।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'مجھے اللہ سے امید ہے کہ عاشوراء کا روزہ گزرے ہوئے ایک سال کے گناہوں کا کفارہ بن جاتا ہے۔',
      roman: 'Mujhe Allah se ummeed hai ke Ashura ka roza guzre hue ek saal ke gunahon ka kaffara ban jaata hai.',
      hi: 'मुझे अल्लाह से उम्मीद है कि आशूरा का रोज़ा पिछले एक साल के गुनाहों का कफ़्फ़ारा बन जाता है।',
    },
    openingSher: {
      line1: { ur: 'قتلِ حسین اصل میں مرگِ یزید ہے', roman: 'Qatl-e-Hussain asl mein marg-e-Yazeed hai', hi: 'क़त्ल-ए-हुसैन अस्ल में मर्ग-ए-यज़ीद है' },
      line2: { ur: 'اسلام زندہ ہوتا ہے ہر کربلا کے بعد', roman: 'Islam zinda hota hai har Karbala ke baad', hi: 'इस्लाम ज़िंदा होता है हर कर्बला के बाद' },
    },
    openingSummary: {
      ur: 'آج کا جمعہ ہمیں سکھاتا ہے کہ طاقت اور کثرت نہیں بلکہ حق، سچائی اور صبر ہی ہمیشہ زندہ رہتا ہے۔',
      roman: 'Aaj ka Jumu’ah humein sikhata hai ke taqat aur kasrat nahi balki haq, sachai aur sabr hi hamesha zinda rehta hai.',
      hi: 'आज का जुमा हमें सिखाता है कि ताक़त नहीं बल्कि हक़, सच्चाई और सब्र ही हमेशा ज़िंदा रहता है।',
    },
  },
  {
    id: 'jm-01-3',
    monthId: 'muharram',
    fridayNumber: 3,
    title: {
      ur: 'قربانی و ایثار کی روح اور شہدائے حق کا پیغام',
      roman: 'Qurbani o Eesar ki Rooh aur Shuhada-e-Haq ka Paigham',
      hi: 'क़ुर्बानी व ईसार की रूह और शुहदा-ए-हक़ का पैग़ाम',
    },
    theme: {
      ur: 'دین پر استقامت، ظلم سے انکار اور حق کے لیے بے لوث قربانی',
      roman: 'Deen par istiqamat, zulm se inkar aur haq ke liye be-laus qurbani',
      hi: 'दीन पर इस्तिक़ामत, ज़ुल्म से इनकार और हक़ के लिए बे-लौस क़ुर्बानी',
    },
    quranArabic: 'وَلَا تَحْسَبَنَّ الَّذِينَ قُتِلُوا فِي سَبِيلِ اللَّهِ أَمْوَاتًا ۚ بَلْ أَحْيَاءٌ عِندَ رَبِّهِمْ يُرْزَقُونَ',
    quranRef: { ur: 'سورۃ آل عمران: 169', roman: 'Surah Aal-e-Imran: 169', hi: 'सूरह आल-ए-इमरान: 169' },
    quranTranslation: {
      ur: 'اور جو لوگ اللہ کی راہ میں قتل کیے جائیں انہیں مردہ نہ سمجھو بلکہ وہ اپنے رب کے پاس زندہ ہیں اور رزق پاتے ہیں۔',
      roman: 'Aur jo log Allah ki raah mein qatl kiye jaayein unhein murda na samjho balki woh apne Rab ke paas zinda hain aur rizq paate hain.',
      hi: 'और जो लोग अल्लाह की राह में शहीद किए जाएँ उन्हें मुर्दा न समझो बल्कि वे अपने रब के पास ज़िंदा हैं।',
    },
    hadithRef: { ur: 'سنن الترمذی', roman: 'Sunan Tirmidhi', hi: 'सुनन तिर्मिज़ी' },
    hadithText: {
      ur: 'بہترین جہاد ظالم بادشاہ کے سامنے حق بات کہنا ہے۔',
      roman: 'Behtareen jihad zalim badshah ke samne haq baat kehna hai.',
      hi: 'बेहतरीन जिहाद ज़ालिम बादशाह के सामने हक़ बात कहना है।',
    },
    openingSher: {
      line1: { ur: 'باطل سے دبنے والے اے آسماں نہیں ہم', roman: 'Batil se dabne wale ai aasmaan nahin hum', hi: 'बातिल से दबने वाले ऐ आसमाँ नहीं हम' },
      line2: { ur: 'سو بار کر چکا ہے تو امتحاں ہمارا', roman: 'Sau baar kar chuka hai tu imtihaan hamaara', hi: 'सौ बार कर चुका है तू इम्तिहाँ हमारा' },
    },
    openingSummary: {
      ur: 'مومن کا دل دنیا کے لالچ یا خوف سے نہیں جھکتا بلکہ صرف ربِ کائنات کے سامنے جھکتا ہے۔',
      roman: 'Momin ka dil duniya ke lalach ya khauf se nahi jhukta balki sirf Rab-e-Kainat ke samne jhukta hai.',
      hi: 'मोमिन का दिल दुनिया के लालच या ख़ौफ़ से नहीं बल्कि सिर्फ़ अपने रब के सामने झुकता है।',
    },
  },
  {
    id: 'jm-01-4',
    monthId: 'muharram',
    fridayNumber: 4,
    title: {
      ur: 'اسلامی بھائی چارہ، اتحادِ امت اور منافرت کا خاتمہ',
      roman: 'Islami Bhai Chara, Ittihad-e-Ummat aur Munafirat ka Khatma',
      hi: 'इस्लामी भाईचारा, इत्तिहाद-ए-उम्मत और नफ़रत का ख़ात्मा',
    },
    theme: {
      ur: 'باہمی اتفاق، اختلاف میں ادب اور مسجد کو محبت کا مرکز بنانا',
      roman: 'Bahami ittifaq, ikhtilaf mein adab aur masjid ko muhabbat ka markaz banana',
      hi: 'आपसी इत्तिफ़ाक़, इख़्तिलाफ़ में अदब और मस्जिद को मुहब्बत का केंद्र बनाना',
    },
    quranArabic: 'وَاعْتَصِمُوا بِحَبْلِ اللَّهِ جَمِيعًا وَلَا تَفَرَّقُوا',
    quranRef: { ur: 'سورۃ آل عمران: 103', roman: 'Surah Aal-e-Imran: 103', hi: 'सूरह आल-ए-इमरान: 103' },
    quranTranslation: {
      ur: 'اور سب مل کر اللہ کی رسی کو مضبوطی سے تھام لو اور آپس میں تفرقہ نہ ڈالو۔',
      roman: 'Aur sab mil kar Allah ki rassi ko mazbooti se thaam lo aur aapas mein tafriqa na daalo.',
      hi: 'और सब मिलकर अल्लाह की रस्सी को मज़बूती से थाम लो और आपस में फूट न डालो।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'مومن آپس میں محبت اور رحمت میں ایک جسم کی مانند ہیں؛ ایک عضو کو تکلیف ہو تو پورا جسم بے قرار ہو جاتا ہے۔',
      roman: 'Momin aapas mein muhabbat aur rahmat mein ek jism ki manind hain; ek azw ko takleef ho to poora jism be-qarar ho jata hai.',
      hi: 'मोमिन आपस में मुहब्बत में एक जिस्म की तरह हैं; एक अंग में दर्द हो तो पूरा जिस्म बेचैन हो जाता है।',
    },
    openingSher: {
      line1: { ur: 'بتوں سے تجھ کو امیدیں خدا سے نومیدی', roman: 'Buton se tujh ko ummeedein Khuda se na-ummeedi', hi: 'बुतों से तुझको उम्मीदें ख़ुदा से नाउम्मीदी' },
      line2: { ur: 'مجھے بتا تو سہی اور کافری کیا ہے', roman: 'Mujhe bata to sahi aur kafiri kya hai', hi: 'मुझे बता तो सही और काफ़िरी क्या है' },
    },
    openingSummary: {
      ur: 'امت کی طاقت اس کے اتحاد، محبت اور ایک دوسرے کے احترام میں پوشیدہ ہے۔',
      roman: 'Ummat ki taqat us ke ittihad, muhabbat aur ek doosre ke ehtiram mein posheeda hai.',
      hi: 'उम्मत की ताक़त उसके इत्तिहाद, मुहब्बत और एक-दूसरे के सम्मान में छिपी है।',
    },
  },

  // ── 02. صفر المظفر ──
  {
    id: 'jm-02-1',
    monthId: 'safar',
    fridayNumber: 1,
    title: {
      ur: 'توہم پرستی اور بدشگونی کا اسلام میں خاتمہ',
      roman: 'Tawahum Parasti aur Badshaguni ka Islam mein Khatma',
      hi: 'अंधविश्वास और बदशगूनी का इस्लाम में ख़ात्मा',
    },
    theme: {
      ur: 'صفر کے مہینے کی غلط فہمیاں اور خالص توکل کا عقیدہ',
      roman: 'Safar ke mahine ki ghalat fehmiyan aur khalis tawakkul ka aqeeda',
      hi: 'सफ़र महीने की ग़लतफ़हमियाँ और ख़ालिस तवक्कुल का अक़ीदा',
    },
    quranArabic: 'قُل لَّن يُصِيبَنَا إِلَّا مَا كَتَبَ اللَّهُ لَنَا هُوَ مَوْلَانَا',
    quranRef: { ur: 'سورۃ التوبۃ: 51', roman: 'Surah At-Taubah: 51', hi: 'सूरह अत-तौबह: 51' },
    quranTranslation: {
      ur: 'کہہ دیجیے ہمیں ہرگز کوئی چیز نہیں پہنچے گی مگر جو اللہ نے ہمارے لیے لکھ دی ہے، وہی ہمارا کارساز ہے۔',
      roman: 'Keh dijiye humein hargiz koi cheez nahi pahunchegi magar jo Allah ne hamare liye likh di hai, wohi hamara karsaaz hai.',
      hi: 'कह दो हमें हरगिज़ कोई चीज़ नहीं पहुँचेगी सिवाय उसके जो अल्लाह ने हमारे लिए लिख दी है।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'کوئی مرض خود سے متعدی نہیں ہوتا، نہ بدشگونی کی کوئی حقیقت ہے، نہ الو اور نہ صفر کے مہینے میں کوئی نحوست ہے۔',
      roman: 'Koi marz khud se muta’addi nahi hota, na badshaguni ki koi haqeeqat hai, na ullu aur na Safar ke mahine mein koi nahusat hai.',
      hi: 'कोई बदशगूनी नहीं, न उल्लू का अपशकुन और न सफ़र के महीने में कोई नहूसत है।',
    },
    openingSher: {
      line1: { ur: 'یقیں محکم عمل پیہم محبت فاتحِ عالم', roman: 'Yaqeen mohkam amal paiham muhabbat fateh-e-aalam', hi: 'यक़ीं मोहकम अमल पैहम मुहब्बत फ़ातेह-ए-आलम' },
      line2: { ur: 'جہادِ زندگانی میں ہیں یہ مردوں کی شمشیریں', roman: 'Jihad-e-zindagani mein hain yeh mardon ki shamsheerein', hi: 'जिहाद-ए-ज़िंदगानी में हैं ये मर्दों की शमशीरें' },
    },
    openingSummary: {
      ur: 'اللہ کے بنائے ہوئے کسی دن یا مہینے میں نحوست نہیں؛ اصل نحوست گناہ اور رب سے غفلت میں ہے۔',
      roman: 'Allah ke banaye hue kisi din ya mahine mein nahusat nahi; asl nahusat gunah aur Rab se ghaflat mein hai.',
      hi: 'अल्लाह के बनाए किसी दिन या महीने में नहूसत नहीं; असली नहूसत गुनाह और ग़फ़लत में है।',
    },
  },
  {
    id: 'jm-02-2',
    monthId: 'safar',
    fridayNumber: 2,
    title: {
      ur: 'توکل علی اللہ: ایمان کی اصل قوت',
      roman: 'Tawakkul Alallah: Imaan ki Asl Quwwat',
      hi: 'तवक्कुल अलल्लाह: ईमान की असली ताक़त',
    },
    theme: {
      ur: 'اسباب اختیار کرنے کے ساتھ مکمل بھروسہ صرف اللہ پر رکھنا',
      roman: 'Asbab ikhtiyar karne ke saath mukammal bharosa sirf Allah par rakhna',
      hi: 'असबाब अपनाने के साथ पूरा भरोसा सिर्फ़ अल्लाह पर रखना',
    },
    quranArabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    quranRef: { ur: 'سورۃ الطلاق: 3', roman: 'Surah At-Talaq: 3', hi: 'सूरह अत-तलाक़: 3' },
    quranTranslation: {
      ur: 'اور جو اللہ پر بھروسہ کرے تو اللہ اس کے لیے کافی ہے۔',
      roman: 'Aur jo Allah par bharosa kare to Allah us ke liye kaafi hai.',
      hi: 'और जो अल्लाह पर भरोसा करे तो अल्लाह उसके लिए काफ़ी है।',
    },
    hadithRef: { ur: 'سنن الترمذی', roman: 'Sunan Tirmidhi', hi: 'सुनन तिर्मिज़ी' },
    hadithText: {
      ur: 'اگر تم اللہ پر حقیقی توکل کرو تو وہ تمہیں اسی طرح رزق دے جیسے پرندوں کو دیتا ہے، جو صبح خالی پیٹ نکلتے ہیں اور شام کو بھرے پیٹ لوٹتے ہیں۔',
      roman: 'Agar tum Allah par haqeeqi tawakkul karo to woh tumhein isi tarah rizq de jaise parindon ko deta hai.',
      hi: 'अगर तुम अल्लाह पर सच्चा तवक्कुल करो तो वह तुम्हें परिंदों की तरह रिज़्क़ अता करेगा।',
    },
    openingSher: {
      line1: { ur: 'تندئ بادِ مخالف سے نہ گھبرا اے عقاب', roman: 'Tundi-e-baad-e-mukhalif se na ghabra ai uqaab', hi: 'तुंदी-ए-बाद-ए-मुख़ालिफ़ से न घबरा ऐ उक़ाब' },
      line2: { ur: 'یہ تو چلتی ہے تجھے اونچا اڑانے کے لیے', roman: 'Yeh to chalti hai tujhe ooncha udaane ke liye', hi: 'ये तो चलती है तुझे ऊँचा उड़ाने के लिए' },
    },
    openingSummary: {
      ur: 'مصیبت کی آندھی میں جو بندہ رب پر بھروسہ رکھتا ہے، اللہ اس کے لیے غیب سے راستے کھول دیتا ہے۔',
      roman: 'Museebat ki aandhi mein jo banda Rab par bharosa rakhta hai, Allah us ke liye ghaib se raaste khol deta hai.',
      hi: 'मुसीबत की आँधी में जो बंदा रब पर भरोसा रखता है, अल्लाह उसके लिए रास्ते खोल देता है।',
    },
  },
  {
    id: 'jm-02-3',
    monthId: 'safar',
    fridayNumber: 3,
    title: {
      ur: 'صدقہ اور دعا: بلائیں ٹالنے والے دو عظیم عمل',
      roman: 'Sadqa aur Dua: Balayein Taalne wale do Azeem Amal',
      hi: 'सदक़ा और दुआ: बलाएँ टालने वाले दो अज़ीम अमल',
    },
    theme: {
      ur: 'مال میں برکت، غریبوں کی مدد اور رات کی دعا کا اثر',
      roman: 'Maal mein barkat, ghareebon ki madad aur raat ki dua ka asar',
      hi: 'माल में बरकत, ग़रीबों की मदद और सच्ची दुआ का असर',
    },
    quranArabic: 'وَمَا أَنفَقْتُم مِّن شَيْءٍ فَهُوَ يُخْلِفُهُ ۖ وَهُوَ خَيْرُ الرَّازِقِينَ',
    quranRef: { ur: 'سورۃ سبأ: 39', roman: 'Surah Saba: 39', hi: 'सूरह सबा: 39' },
    quranTranslation: {
      ur: 'اور تم جو کچھ اللہ کی راہ میں خرچ کرتے ہو تو وہ اس کا بدلہ دے دیتا ہے، اور وہ بہترین رزق دینے والا ہے۔',
      roman: 'Aur tum jo kuch Allah ki raah mein kharch karte ho to woh us ka badla de deta hai.',
      hi: 'और तुम जो कुछ अल्लाह की राह में ख़र्च करते हो वह उसका बदला देता है।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'صدقہ مال کو گھٹاتا نہیں بلکہ اللہ اس کے ذریعے بندے کی عزت اور برکت میں اضافہ فرماتا ہے۔',
      roman: 'Sadqa maal ko ghatata nahi balki Allah us ke zariye bande ki izzat aur barkat mein izafa farmata hai.',
      hi: 'सदक़ा माल को कम नहीं करता बल्कि अल्लाह इससे इज़्ज़त और बरकत बढ़ाता है।',
    },
    openingSher: {
      line1: { ur: 'یہی ہے عبادت یہی دین و ایماں', roman: 'Yahi hai ibaadat yahi deen-o-eemaan', hi: 'यही है इबादत यही दीन-ओ-ईमाँ' },
      line2: { ur: 'کہ کام آئے دنیا میں انساں کے انساں', roman: 'Ke kaam aaye duniya mein insaan ke insaan', hi: 'कि काम आए दुनिया में इंसाँ के इंसाँ' },
    },
    openingSummary: {
      ur: 'جو ہاتھ کسی مجبور کے آنسو پونچھتا ہے، اللہ کی رحمت ہر مصیبت میں اس کا سایہ بنتی ہے۔',
      roman: 'Jo haath kisi majboor ke aansu ponchhta hai, Allah ki rahmat har museebat mein us ka saya banti hai.',
      hi: 'जो हाथ किसी मजबूर के आँसू पोंछता है, अल्लाह की रहमत हर मुश्किल में उसका साया बनती है।',
    },
  },
  {
    id: 'jm-02-4',
    monthId: 'safar',
    fridayNumber: 4,
    title: {
      ur: 'حسد، کینہ اور بدگمانی سے دل کی صفائی',
      roman: 'Hasad, Keena aur Badgumani se Dil ki Safai',
      hi: 'हसद, कीना और बदगुमानी से दिल की सफ़ाई',
    },
    theme: {
      ur: 'دل کی بیماریاں، نیکیوں کی حفاظت اور دوسروں کی بھلائی چاہنا',
      roman: 'Dil ki beemariyan, nekiyon ki hifazat aur doosron ki bhalai chahna',
      hi: 'दिल की बीमारियाँ, नेकियों की हिफ़ाज़त और दूसरों का भला चाहना',
    },
    quranArabic: 'يَوْمَ لَا يَنفَعُ مَالٌ وَلَا بَنُونَ ۝ إِلَّا مَنْ أَتَى اللَّهَ بِقَلْبٍ سَلِيمٍ',
    quranRef: { ur: 'سورۃ الشعراء: 88–89', roman: 'Surah Ash-Shuara: 88–89', hi: 'सूरह अश-शुअरा: 88–89' },
    quranTranslation: {
      ur: 'جس دن نہ مال کام آئے گا نہ اولاد، سوائے اس کے جو اللہ کے حضور سلامتی والا صاف دل لے کر آئے۔',
      roman: 'Jis din na maal kaam aayega na aulaad, siwaye us ke jo Allah ke huzoor salamat saaf dil le kar aaye.',
      hi: 'जिस दिन न माल काम आएगा न औलाद, सिवाय उसके जो अल्लाह के पास साफ़ दिल लेकर आए।',
    },
    hadithRef: { ur: 'سنن ابی داؤد', roman: 'Sunan Abi Dawud', hi: 'सुनन अबी दाऊद' },
    hadithText: {
      ur: 'حسد سے بچو، کیونکہ حسد نیکیوں کو اس طرح کھا جاتا ہے جیسے آگ خشک لکڑی کو کھا جاتی ہے۔',
      roman: 'Hasad se bacho, kyunki hasad nekiyon ko is tarah kha jaata hai jaise aag khushk lakri ko.',
      hi: 'हसद से बचो, क्योंकि हसद नेकियों को उसी तरह खा जाता है जैसे आग सूखी लकड़ी को।',
    },
    openingSher: {
      line1: { ur: 'خنجر چلے کسی پہ تڑپتے ہیں ہم امیر', roman: 'Khanjar chale kisi pe tadapte hain hum Amir', hi: 'ख़ंजर चले किसी पे तड़पते हैं हम अमीर' },
      line2: { ur: 'سارے جہاں کا درد ہمارے جگر میں ہے', roman: 'Saare jahaan ka dard hamaare jigar mein hai', hi: 'सारे जहाँ का दर्द हमारे जिगर में है' },
    },
    openingSummary: {
      ur: 'اگر ہم جنت کی طرف بڑھنا چاہتے ہیں تو ہمیں اپنے سینوں کو حسد اور کینے کے زہر سے پاک کرنا ہوگا۔',
      roman: 'Agar hum jannat ki taraf badhna chahte hain to humein apne seenon ko hasad aur keene ke zehr se paak karna hoga.',
      hi: 'जन्नत की राह के लिए हमें अपने दिलों को हसद और कीने से साफ़ करना होगा।',
    },
  },

  // ── 03. ربیع الاول ──
  {
    id: 'jm-03-1',
    monthId: 'rabi_ul_awwal',
    fridayNumber: 1,
    title: {
      ur: 'آپ ﷺ کی ولادت اور کائنات میں نورِ ہدایت',
      roman: 'Aap SAW ki Wiladat aur Kainat mein Noor-e-Hidayat',
      hi: 'आप ﷺ की विलादत और दुनिया में नूर-ए-हिदायत',
    },
    theme: {
      ur: 'جاہلیت کا اندھیرا، رحمت للعالمین ﷺ کی آمد اور انسانی وقار کی بحالی',
      roman: 'Jahiliyat ka andhera, Rahmat-ul-lil-Alameen SAW ki aamad aur insani waqar ki bahali',
      hi: 'जाहिलियत का अँधेरा, रहमतुल-लिल-आलमीन ﷺ की आमद और इंसानी इज़्ज़त',
    },
    quranArabic: 'وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّلْعَالَمِينَ',
    quranRef: { ur: 'سورۃ الانبیاء: 107', roman: 'Surah Al-Anbiya: 107', hi: 'सूरह अल-अंबिया: 107' },
    quranTranslation: {
      ur: 'اور ہم نے آپ کو تمام جہانوں کے لیے صرف رحمت بنا کر بھیجا ہے۔',
      roman: 'Aur hum ne Aap ko tamam jahanon ke liye sirf rahmat bana kar bheja hai.',
      hi: 'और हमने आपको तमाम जहानों के लिए रहमत बनाकर भेजा है।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'تم میں سے کوئی شخص اس وقت تک کامل مومن نہیں ہو سکتا جب تک میں اس کے والد، اولاد اور سب لوگوں سے زیادہ محبوب نہ ہو جاؤں۔',
      roman: 'Tum mein se koi kamil momin nahi ho sakta jab tak main us ke walid, aulaad aur sab logon se zyada mehboob na ho jaaun.',
      hi: 'तुम में से कोई कामिल मोमिन नहीं हो सकता जब तक मैं उसे सब लोगों से ज़्यादा महबूब न हो जाऊँ।',
    },
    openingSher: {
      line1: { ur: 'وہ نبیوں میں رحمت لقب پانے والا', roman: 'Woh Nabiyon mein Rahmat laqab paane waala', hi: 'वो नबियों में रहमत लक़ब पाने वाला' },
      line2: { ur: 'مرادیں غریبوں کی بر لانے والا', roman: 'Muraaden ghareebon ki bar laane waala', hi: 'मुरादें ग़रीबों की बर लाने वाला' },
    },
    openingSummary: {
      ur: 'سرورِ کونین ﷺ کی تشریف آوری سے ظلمت کی رات ختم ہوئی اور انسانیت کو جینے کا حقیقی نور ملا۔',
      roman: 'Sarwar-e-Kaunain SAW ki tashreef aawari se zulmat ki raat khatm hui aur insaniyat ko noor mila.',
      hi: 'नबी-ए-करीम ﷺ की आमद से ज़ुल्मत का अँधेरा मिटा और इंसानियत को हिदायत मिली।',
    },
  },
  {
    id: 'jm-03-2',
    monthId: 'rabi_ul_awwal',
    fridayNumber: 2,
    title: {
      ur: 'محبتِ رسول ﷺ کا اصل تقاضا: اتباعِ سنت',
      roman: 'Muhabbat-e-Rasool SAW ka Asl Taqaza: Ittiba-e-Sunnat',
      hi: 'मुहब्बत-ए-रसूल ﷺ का असली तक़ाज़ा: इत्तिबा-ए-सुन्नत',
    },
    theme: {
      ur: 'نماز، اخلاق، سچائی اور گھر کے معاملات میں نبی ﷺ کی پیروی',
      roman: 'Namaz, akhlaq, sachai aur ghar ke mamlaat mein Nabi SAW ki pairwi',
      hi: 'नमाज़, अख़लाक़, सच्चाई और घर के कामों में नबी ﷺ की पैरवी',
    },
    quranArabic: 'قُلْ إِن كُنتُمْ تُحِبُّونَ اللَّهَ فَاتَّبِعُونِي يُحْبِبْكُمُ اللَّهُ',
    quranRef: { ur: 'سورۃ آل عمران: 31', roman: 'Surah Aal-e-Imran: 31', hi: 'सूरह आल-ए-इमरान: 31' },
    quranTranslation: {
      ur: 'کہہ دیجیے اگر تم اللہ سے محبت کرتے ہو تو میری پیروی کرو، اللہ تم سے محبت کرے گا۔',
      roman: 'Keh dijiye agar tum Allah se muhabbat karte ho to meri pairwi karo, Allah tum se muhabbat karega.',
      hi: 'कह दो अगर तुम अल्लाह से मुहब्बत करते हो तो मेरी पैरवी करो, अल्लाह तुमसे मुहब्बत करेगा।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'جس نے میری سنت سے منہ موڑا وہ مجھ سے نہیں۔',
      roman: 'Jis ne meri sunnat se munh moda woh mujh se nahi.',
      hi: 'जिसने मेरी सुन्नत से मुँह मोड़ा वह मुझसे नहीं।',
    },
    openingSher: {
      line1: { ur: 'کی محمد سے وفا تُو نے تو ہم تیرے ہیں', roman: 'Ki Muhammad se wafa tu ne to hum tere hain', hi: 'की मुहम्मद से वफ़ा तूने तो हम तेरे हैं' },
      line2: { ur: 'یہ جہاں چیز ہے کیا لوح و قلم تیرے ہیں', roman: 'Yeh jahaan cheez hai kya lauh-o-qalam tere hain', hi: 'ये जहाँ चीज़ है क्या लौह-ओ-क़लम तेरे हैं' },
    },
    openingSummary: {
      ur: 'سچی محبت صرف دعوے کا نام نہیں بلکہ ہر قدم پر سنتِ نبوی ﷺ اپنانے کا نام ہے۔',
      roman: 'Sachhi muhabbat sirf daawe ka naam nahi balki har qadam par Sunnat-e-Nabawi SAW apnane ka naam hai.',
      hi: 'सच्ची मुहब्बत केवल दावे का नहीं बल्कि हर क़दम पर सुन्नत अपनाने का नाम है।',
    },
  },
  {
    id: 'jm-03-3',
    monthId: 'rabi_ul_awwal',
    fridayNumber: 3,
    title: {
      ur: 'نبی کریم ﷺ کے عظیم اخلاق اور دشمنوں سے معافی',
      roman: 'Nabi Kareem SAW ke Azeem Akhlaq aur Dushmanon se Maafi',
      hi: 'नबी-ए-करीम ﷺ के अज़ीम अख़लाक़ और दुश्मनों से माफ़ी',
    },
    theme: {
      ur: 'فتحِ مکہ، طائف کا صبر اور پڑوسیوں کے ساتھ حسنِ سلوک',
      roman: 'Fath-e-Makkah, Taif ka sabr aur padosiyon ke saath husn-e-sulook',
      hi: 'फ़तह-ए-मक्का, ताइफ़ का सब्र और पड़ोसियों से अच्छा बर्ताव',
    },
    quranArabic: 'وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ',
    quranRef: { ur: 'سورۃ القلم: 4', roman: 'Surah Al-Qalam: 4', hi: 'सूरह अल-क़लम: 4' },
    quranTranslation: {
      ur: 'اور بے شک آپ اخلاق کے نہایت بلند مرتبے پر فائز ہیں۔',
      roman: 'Aur beshak Aap akhlaq ke nihayat buland martabe par faiz hain.',
      hi: 'और बेशक आप अख़लाक़ के सबसे ऊँचे मर्तबे पर हैं।',
    },
    hadithRef: { ur: 'سنن الترمذی', roman: 'Sunan Tirmidhi', hi: 'सुनन तिर्मिज़ी' },
    hadithText: {
      ur: 'قیامت کے دن مومن کے ترازو میں سب سے بھاری چیز اس کے اچھے اخلاق ہوں گے۔',
      roman: 'Qayamat ke din momin ke tarazu mein sab se bhari cheez us ke achhe akhlaq honge.',
      hi: 'क़यामत के दिन मोमिन की मीज़ान में सबसे भारी चीज़ अच्छे अख़लाक़ होंगे।',
    },
    openingSher: {
      line1: { ur: 'خدا کی دین ہے دنیا میں ہر بھلائی ہے', roman: 'Khuda ki den hai duniya mein har bhalai hai', hi: 'ख़ुदा की देन है दुनिया में हर भलाई है' },
      line2: { ur: 'نبی کے خلق سے عالم میں روشنائی ہے', roman: 'Nabi ke khulq se aalam mein roshnai hai', hi: 'नबी के ख़ुल्क़ से आलम में रौशनाई है' },
    },
    openingSummary: {
      ur: 'اسلام تلوار سے نہیں بلکہ رسولِ اکرم ﷺ کے بے مثال اخلاق، عفو و درگزر اور صداقت سے پھیلا ہے۔',
      roman: 'Islam talwar se nahi balki Rasool-e-Akram SAW ke be-misaal akhlaq aur afw-o-darguzar se phaila hai.',
      hi: 'इस्लाम आप ﷺ के बेमिसाल अख़लाक़, माफ़ी और सच्चाई से दुनिया में फैला।',
    },
  },
  {
    id: 'jm-03-4',
    monthId: 'rabi_ul_awwal',
    fridayNumber: 4,
    title: {
      ur: 'درود شریف کی برکتیں اور آپ ﷺ کی شفاعت کا شوق',
      roman: 'Durood Shareef ki Barkatein aur Aap SAW ki Shafa’at ka Shauq',
      hi: 'दुरूद शरीफ़ की बरकतें और शफ़ाअत की उम्मीद',
    },
    theme: {
      ur: 'جمعہ کے دن کثرتِ درود، مشکلات کی آسانی اور قربِ نبوی ﷺ',
      roman: 'Jumu’ah ke din kasrat-e-Durood, mushkilat ki aasani aur qurb-e-Nabawi SAW',
      hi: 'जुमा के दिन ज़्यादा दुरूद पढ़ने की फ़ज़ीलत और बरकतें',
    },
    quranArabic: 'إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ ۚ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا',
    quranRef: { ur: 'سورۃ الاحزاب: 56', roman: 'Surah Al-Ahzab: 56', hi: 'सूरह अल-अहज़ाब: 56' },
    quranTranslation: {
      ur: 'بے شک اللہ اور اس کے فرشتے نبی ﷺ پر درود بھیجتے ہیں؛ اے ایمان والو! تم بھی ان پر درود اور خوب سلام بھیجو۔',
      roman: 'Beshak Allah aur us ke farishte Nabi SAW par durood bhejte hain; ai imaan walon! tum bhi un par durood aur salaam bhejo.',
      hi: 'बेशक अल्लाह और उसके फ़रिश्ते नबी ﷺ पर दुरूद भेजते हैं; ऐ ईमान वालो तुम भी दुरूद व सलाम भेजो।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'جو مجھ پر ایک بار درود بھیجتا ہے، اللہ اس پر دس رحمتیں نازل فرماتا ہے۔',
      roman: 'Jo mujh par ek baar durood bhejta hai, Allah us par das rahmatein nazil farmata hai.',
      hi: 'जो मुझ पर एक बार दुरूद भेजता है, अल्लाह उस पर दस रहमतें नाज़िल फ़रमाता है।',
    },
    openingSher: {
      line1: { ur: 'مصطفیٰ جانِ رحمت پہ لاکھوں سلام', roman: 'Mustafa jaan-e-rahmat pe laakhon salaam', hi: 'मुस्तफ़ा जान-ए-रहमत पे लाखों सलाम' },
      line2: { ur: 'شمعِ بزمِ ہدایت پہ لاکھوں سلام', roman: 'Shama-e-bazm-e-hidaayat pe laakhon salaam', hi: 'शम्अ-ए-बज़्म-ए-हिदायत पे लाखों सलाम' },
    },
    openingSummary: {
      ur: 'درود شریف ایک ایسا نور ہے جو غموں کو دور کرتا ہے، دلوں کو منور کرتا ہے اور رحمتِ الٰہی کو کھینچ لاتا ہے۔',
      roman: 'Durood Shareef ek aisa noor hai jo ghamon ko door karta hai aur rahmat-e-ilahi ko kheencha laata hai.',
      hi: 'दुरूद शरीफ़ वह नूर है जो ग़म दूर करता है और अल्लाह की रहमत लाता है।',
    },
  },

  // ── 04. ربیع الثانی ──
  {
    id: 'jm-04-1',
    monthId: 'rabi_us_sani',
    fridayNumber: 1,
    title: {
      ur: 'اخلاصِ نیت: اعمال کی قبولیت کی سب سے بڑی شرط',
      roman: 'Ikhlas-e-Niyat: Amaal ki Qubooliyat ki Sab se Badi Shart',
      hi: 'इख़्लास-ए-नियत: अमल की क़बूलियत की पहली शर्त',
    },
    theme: {
      ur: 'ریاکاری سے بچاؤ، صرف اللہ کی رضا کی طلب اور دل کی درستگی',
      roman: 'Riyakari se bachao, sirf Allah ki raza ki talab aur dil ki durustgi',
      hi: 'दिखावे से बचाव और सिर्फ़ अल्लाह की रज़ा के लिए अमल',
    },
    quranArabic: 'وَمَا أُمِرُوا إِلَّا لِيَعْبُدُوا اللَّهَ مُخْلِصِينَ لَهُ الدِّينَ',
    quranRef: { ur: 'سورۃ البینۃ: 5', roman: 'Surah Al-Bayyinah: 5', hi: 'सूरह अल-बय्यिनह: 5' },
    quranTranslation: {
      ur: 'اور انہیں صرف یہی حکم دیا گیا کہ خالص اللہ ہی کی عبادت کریں۔',
      roman: 'Aur unhein sirf yahi hukm diya gaya ke khalis Allah hi ki ibadat karein.',
      hi: 'और उन्हें बस यही हुक्म दिया गया कि ख़ालिस अल्लाह की इबादत करें।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'اعمال کا دارومدار نیتوں پر ہے، اور ہر شخص کو وہی ملے گا جس کی اس نے نیت کی۔',
      roman: 'Amaal ka daromadar niyaton par hai, aur har shakhs ko wohi milega jis ki us ne niyat ki.',
      hi: 'अमल का दारोमदार नियतों पर है, और हर किसी को वही मिलेगा जिसकी उसने नियत की।',
    },
    openingSher: {
      line1: { ur: 'اے ذوقِ عمل، سوزِ یقیں پیدا کر', roman: 'Ai zauq-e-amal, soz-e-yaqeen paida kar', hi: 'ऐ ज़ौक़-ए-अमल, सोज़-ए-यक़ीं पैदा कर' },
      line2: { ur: 'اخلاص کی دنیا میں امیں پیدا کر', roman: 'Ikhlas ki duniya mein ameen paida kar', hi: 'इख़्लास की दुनिया में अमीं पैदा कर' },
    },
    openingSummary: {
      ur: 'تھوڑا سا عمل بھی اگر خالص اللہ کے لیے ہو تو پہاڑوں سے بھاری ہے، اور دکھاوے کی بڑی عبادت بے وزن ہے۔',
      roman: 'Thoda sa amal bhi agar khalis Allah ke liye ho to pahadon se bhari hai.',
      hi: 'थोड़ा सा अमल भी ख़ालिस अल्लाह के लिए हो तो क़ीमती है, दिखावा सब मिटा देता है।',
    },
  },
  {
    id: 'jm-04-2',
    monthId: 'rabi_us_sani',
    fridayNumber: 2,
    title: {
      ur: 'تزکیۂ نفس اور نفسانی خواہشات پر قابو',
      roman: 'Tazkiya-e-Nafs aur Nafsani Khwahishat par Qabu',
      hi: 'तज़किया-ए-नफ़्स और नफ़्स पर क़ाबू',
    },
    theme: {
      ur: 'غضب، شہوت اور تکبر کا علاج اور روحانی بلندی',
      roman: 'Ghazab, shahwat aur takabbur ka ilaaj aur roohani bulandi',
      hi: 'ग़ुस्सा, तकब्बुर और ग़लत ख़्वाहिशों का इलाज',
    },
    quranArabic: 'قَدْ أَفْلَحَ مَن زَكَّاهَا ۝ وَقَدْ خَابَ مَن دَسَّاهَا',
    quranRef: { ur: 'سورۃ الشمس: 9–10', roman: 'Surah Ash-Shams: 9–10', hi: 'सूरह अश-शम्स: 9–10' },
    quranTranslation: {
      ur: 'بے شک کامیاب ہوا جس نے اپنے نفس کو پاک کیا، اور ناکام ہوا جس نے اسے گناہوں میں دبا دیا۔',
      roman: 'Beshak kamyab hua jis ne apne nafs ko paak kiya, aur nakaam hua jis ne use gunahon mein daba diya.',
      hi: 'बेशक कामयाब हुआ जिसने अपने नफ़्स को पाक किया, और नाकाम हुआ जिसने उसे बिगाड़ दिया।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'پہلوان وہ نہیں جو کسی کو پچھاڑ دے، بلکہ حقیقی بہادر وہ ہے جو غصے کے وقت اپنے آپ پر قابو رکھے۔',
      roman: 'Pehalwan woh nahi jo kisi ko pachhad de, balki haqeeqi bahadur woh hai jo ghusse mein apne aap par qabu rakhe.',
      hi: 'असली बहादुर वह है जो ग़ुस्से के वक़्त ख़ुद पर क़ाबू रखे।',
    },
    openingSher: {
      line1: { ur: 'اپنے من میں ڈوب کر پا جا سراغِ زندگی', roman: 'Apne man mein doob kar pa ja suraagh-e-zindagi', hi: 'अपने मन में डूब कर पा जा सुराग़-ए-ज़िंदगी' },
      line2: { ur: 'تو اگر میرا نہیں بنتا نہ بن اپنا تو بن', roman: 'Tu agar mera nahin banta na ban apna to ban', hi: 'तू अगर मेरा नहीं बनता न बन अपना तो बन' },
    },
    openingSummary: {
      ur: 'انسان کا سب سے بڑا معرکہ باہر نہیں بلکہ اپنے اندر کے نفس اور غفلت کے خلاف ہے۔',
      roman: 'Insaan ka sab se bada marika bahar nahi balki apne andar ke nafs aur ghaflat ke khilaf hai.',
      hi: 'इंसान की सबसे बड़ी लड़ाई अपने अंदर की बुराइयों के ख़िलाफ़ है।',
    },
  },
  {
    id: 'jm-04-3',
    monthId: 'rabi_us_sani',
    fridayNumber: 3,
    title: {
      ur: 'علمِ نافع کی عظمت اور امت کی تعلیمی ذمہ داری',
      roman: 'Ilm-e-Nafe ki Azmat aur Ummat ki Taleemi Zimmedari',
      hi: 'इल्म-ए-नाफ़े की अज़मत और तालीमी ज़िम्मेदारी',
    },
    theme: {
      ur: 'دینی و عصری علم کا حسین امتزاج اور بچوں کو تعلیم دلانا',
      roman: 'Deeni o asri ilm ka haseen imtizaj aur bachon ko taleem dilana',
      hi: 'दीनी व दुनियावी तालीम की अहमियत और बच्चों का भविष्य',
    },
    quranArabic: 'يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ',
    quranRef: { ur: 'سورۃ المجادلۃ: 11', roman: 'Surah Al-Mujadila: 11', hi: 'सूरह अल-मुजादिलह: 11' },
    quranTranslation: {
      ur: 'اللہ تم میں سے ایمان والوں اور جنہیں علم دیا گیا ان کے درجات بلند فرماتا ہے۔',
      roman: 'Allah tum mein se imaan walon aur jinhein ilm diya gaya un ke darjaat buland farmata hai.',
      hi: 'अल्लाह तुम में से ईमान वालों और इल्म वालों के दर्जे बुलंद करता है।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'جو شخص علم کی تلاش میں کسی راستے پر چلتا ہے، اللہ اس کے لیے جنت کا راستہ آسان فرما دیتا ہے۔',
      roman: 'Jo shakhs ilm ki talaash mein kisi raaste par chalta hai, Allah us ke liye jannat ka raasta aasaan kar deta hai.',
      hi: 'जो इल्म की तलाश में निकलता है, अल्लाह उसके लिए जन्नत का रास्ता आसान कर देता है।',
    },
    openingSher: {
      line1: { ur: 'زندگی ہو مری پروانے کی صورت یا رب', roman: 'Zindagi ho meri parwaane ki soorat Ya Rab', hi: 'ज़िंदगी हो मेरी परवाने की सूरत या रब' },
      line2: { ur: 'علم کی شمع سے ہو مجھ کو محبت یا رب', roman: 'Ilm ki shama se ho mujh ko muhabbat Ya Rab', hi: 'इल्म की शम्अ से हो मुझको मुहब्बत या रब' },
    },
    openingSummary: {
      ur: 'علم وہ دولت ہے جو کبھی ختم نہیں ہوتی؛ جہالت کا اندھیرا دور کیے بغیر قوم کی ترقی ممکن نہیں۔',
      roman: 'Ilm woh daulat hai jo kabhi khatm nahi hoti; ilm ke baghair qaum ki taraqqi mumkin nahi.',
      hi: 'इल्म वह दौलत है जो कभी ख़त्म नहीं होती और क़ौम को बुलंद करती है।',
    },
  },
  {
    id: 'jm-04-4',
    monthId: 'rabi_us_sani',
    fridayNumber: 4,
    title: {
      ur: 'اولیائے کرام اور صالحین کی صحبت کا اثر',
      roman: 'Awliya-e-Kiram aur Saliheen ki Suhbat ka Asar',
      hi: 'नेक लोगों की सोहबत और बुज़ुर्गों का रास्ता',
    },
    theme: {
      ur: 'اچھی صحبت، ذکرِ الٰہی اور تقویٰ کا عملی نمونہ',
      roman: 'Achhi suhbat, zikr-e-ilahi aur taqwa ka amali namuna',
      hi: 'अच्छी संगत, ज़िक्र-ए-इलाही और तक़वा की ज़िंदगी',
    },
    quranArabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَكُونُوا مَعَ الصَّادِقِينَ',
    quranRef: { ur: 'سورۃ التوبۃ: 119', roman: 'Surah At-Taubah: 119', hi: 'सूरह अत-तौबह: 119' },
    quranTranslation: {
      ur: 'اے ایمان والو! اللہ سے ڈرو اور سچے لوگوں کے ساتھ رہو۔',
      roman: 'Ai imaan walon! Allah se daro aur sachhe logon ke saath raho.',
      hi: 'ऐ ईमान वालो! अल्लाह से डरो और सच्चे लोगों के साथ रहो।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'اچھے اور برے ساتھی کی مثال عطر بیچنے والے اور لوہار کی بھٹی جیسی ہے۔',
      roman: 'Achhe aur bure saathi ki misaal itr bechne wale aur lohar ki bhatti jaisi hai.',
      hi: 'अच्छे और बुरे साथी की मिसाल इत्र बेचने वाले और लोहार जैसी है।',
    },
    openingSher: {
      line1: { ur: 'نگاہِ مردِ مومن سے بدل جاتی ہیں تقدیریں', roman: 'Nigah-e-mard-e-momin se badal jaati hain taqdeerein', hi: 'निगाह-ए-मर्द-ए-मोमिन से बदल जाती हैं तक़दीरें' },
      line2: { ur: 'جو ہو ذوقِ یقیں پیدا تو کٹ جاتی ہیں زنجیریں', roman: 'Jo ho zauq-e-yaqeen paida to kat jaati hain zanjeerein', hi: 'जो हो ज़ौक़-ए-यक़ीं पैदा तो कट जाती हैं ज़ंजीरें' },
    },
    openingSummary: {
      ur: 'انسان اپنے دوستوں اور صحبت سے پہچانا جاتا ہے؛ نیک صحبت مردہ دل کو بھی زندہ کر دیتی ہے۔',
      roman: 'Insaan apni suhbat se pehchana jata hai; nek suhbat murda dil ko zinda kar deti hai.',
      hi: 'इंसान अपनी संगत से पहचाना जाता है; नेक सोहबत दिल को रोशन कर देती है।',
    },
  },

  // ── 05. جمادی الاول ──
  {
    id: 'jm-05-1',
    monthId: 'jamadi_ul_awwal',
    fridayNumber: 1,
    title: {
      ur: 'نماز میں خشوع و خضوع اور باجماعت پابندی',
      roman: 'Namaz mein Khushu-o-Khuzu aur Bajamat Pabandi',
      hi: 'नमाज़ में ख़ुशू-ओ-ख़ुज़ू और जमात की पाबंदी',
    },
    theme: {
      ur: 'قیامت میں پہلا حساب، نماز کی حلاوت اور غفلت کا علاج',
      roman: 'Qayamat mein pehla hisab, namaz ki halawat aur ghaflat ka ilaaj',
      hi: 'क़यामत में पहला हिसाब और नमाज़ में दिल लगाना',
    },
    quranArabic: 'قَدْ أَفْلَحَ الْمُؤْمِنُونَ ۝ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ',
    quranRef: { ur: 'سورۃ المؤمنون: 1–2', roman: 'Surah Al-Mu’minun: 1–2', hi: 'सूरह अल-मुमिनून: 1–2' },
    quranTranslation: {
      ur: 'بے شک ایمان والے کامیاب ہو گئے، جو اپنی نماز میں خشوع کرنے والے ہیں۔',
      roman: 'Beshak imaan wale kamyab ho gaye, jo apni namaz mein khushu karne wale hain.',
      hi: 'बेशक ईमान वाले कामयाब हुए, जो अपनी नमाज़ में ख़ुशू रखते हैं।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'باجماعت نماز اکیلے نماز پڑھنے سے ستائیس درجے زیادہ فضیلت رکھتی ہے۔',
      roman: 'Bajamat namaz akele namaz padhne se sattais darje zyada fazeelat rakhti hai.',
      hi: 'जमात के साथ नमाज़ अकेले पढ़ने से सत्ताईस दर्जे ज़्यादा सवाब रखती है।',
    },
    openingSher: {
      line1: { ur: 'یہ ایک سجدہ جسے تو گراں سمجھتا ہے', roman: 'Yeh ek sajda jise tu giraan samajhta hai', hi: 'ये एक सज्दा जिसे तू गिराँ समझता है' },
      line2: { ur: 'ہزار سجدے سے دیتا ہے آدمی کو نجات', roman: 'Hazaar sajde se deta hai aadmi ko nijaat', hi: 'हज़ार सज्दे से देता है आदमी को निजात' },
    },
    openingSummary: {
      ur: 'جس دل میں نماز کی اہمیت بیٹھ جائے، اس کی زندگی، رزق اور گھر میں سکون اتر آتا ہے۔',
      roman: 'Jis dil mein namaz ki ahmiyat baith jaye, us ki zindagi aur ghar mein sukoon utar aata hai.',
      hi: 'जिस दिल में नमाज़ की क़द्र हो, उसकी ज़िंदगी और घर में सुकून आ जाता है।',
    },
  },
  {
    id: 'jm-05-2',
    monthId: 'jamadi_ul_awwal',
    fridayNumber: 2,
    title: {
      ur: 'والدین کی خدمت اور نافرمانی کے خطرناک انجام',
      roman: 'Walidain ki Khidmat aur Nafarmani ke Khatarnak Anjam',
      hi: 'वालिदैन की ख़िदमत और नाफ़रमानी का अंजाम',
    },
    theme: {
      ur: 'ماں کے قدموں تلے جنت، باپ کی رضا اور بڑھاپے میں دلجوئی',
      roman: 'Maa ke qadmon tale jannat, baap ki raza aur budhape mein diljoi',
      hi: 'माँ-बाप की दुआएँ और बुढ़ापे में उनकी सेवा',
    },
    quranArabic: 'فَلَا تَقُل لَّهُمَا أُفٍّ وَلَا تَنْهَرْهُمَا وَقُل لَّهُمَا قَوْلًا كَرِيمًا',
    quranRef: { ur: 'سورۃ الاسراء: 23', roman: 'Surah Al-Isra: 23', hi: 'सूरह अल-इसरा: 23' },
    quranTranslation: {
      ur: 'تو انہیں اُف تک نہ کہو اور نہ انہیں جھڑکو، اور ان سے ادب و احترام والی بات کرو۔',
      roman: 'To unhein uf tak na kaho aur na unhein jhidko, aur un se adab wali baat karo.',
      hi: 'उन्हें उफ़ तक न कहो और न झिड़को, और उनसे अदब से बात करो।',
    },
    hadithRef: { ur: 'سنن الترمذی', roman: 'Sunan Tirmidhi', hi: 'सुनन तिर्मिज़ी' },
    hadithText: {
      ur: 'رب کی رضا والد کی رضا میں ہے اور رب کی ناراضگی والد کی ناراضگی میں ہے۔',
      roman: 'Rab ki raza walid ki raza mein hai aur Rab ki narazgi walid ki narazgi mein hai.',
      hi: 'रब की रज़ा वालिद की रज़ा में है और नाराज़गी उनकी नाराज़गी में है।',
    },
    openingSher: {
      line1: { ur: 'کسی کو گھر ملا حصے میں یا کوئی دکاں آئی', roman: 'Kisi ko ghar mila hisse mein ya koi dukaan aayi', hi: 'किसी को घर मिला हिस्से में या कोई दुकाँ आई' },
      line2: { ur: 'میں گھر میں سب سے چھوٹا تھا مرے حصے میں ماں آئی', roman: 'Main ghar mein sab se chhota tha mere hisse mein maa aayi', hi: 'मैं घर में सबसे छोटा था मेरे हिस्से में माँ आई' },
    },
    openingSummary: {
      ur: 'دنیا کی ہر کامیابی ماں باپ کی دعا کے بغیر ادھوری ہے؛ ان کی خدمت جنت کا سب سے قریب دروازہ ہے۔',
      roman: 'Duniya ki har kamyabi maa-baap ki dua ke baghair adhoori hai.',
      hi: 'दुनिया की हर कामयाबी माँ-बाप की दुआ के बिना अधूरी है।',
    },
  },
  {
    id: 'jm-05-3',
    monthId: 'jamadi_ul_awwal',
    fridayNumber: 3,
    title: {
      ur: 'صلہ رحمی، رشتہ داروں کے حقوق اور قطع تعلق کی وعید',
      roman: 'Sila-Rahmi, Rishtedaron ke Huqooq aur Qata-Taalluq ki Waeed',
      hi: 'सिला-रहमी और रिश्तेदारों के हुक़ूक़',
    },
    theme: {
      ur: 'رشتوں کو جوڑنا، روٹھوں کو منانا اور عمر و رزق میں برکت',
      roman: 'Rishton ko jodna, roothon ko manana aur umr o rizq mein barkat',
      hi: 'रिश्ते जोड़ना, रूठे हुओं को मनाना और रिज़्क़ में बरकत',
    },
    quranArabic: 'وَاتَّقُوا اللَّهَ الَّذِي تَسَاءَلُونَ بِهِ وَالْأَرْحَامَ',
    quranRef: { ur: 'سورۃ النساء: 1', roman: 'Surah An-Nisa: 1', hi: 'सूरह अन-निसा: 1' },
    quranTranslation: {
      ur: 'اور اس اللہ سے ڈرو جس کا واسطہ دے کر تم ایک دوسرے سے سوال کرتے ہو اور رشتہ داریوں کا خیال رکھو۔',
      roman: 'Aur us Allah se daro jis ka wasta de kar tum ek doosre se sawal karte ho aur rishtedariyon ka khayal rakho.',
      hi: 'अल्लाह से डरो और रिश्तेदारियों का ख़याल रखो।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'جو چاہتا ہے کہ اس کے رزق میں کشادگی اور عمر میں برکت ہو، اسے چاہیے کہ صلہ رحمی کرے۔',
      roman: 'Jo chahta hai ke us ke rizq mein kushadgi aur umr mein barkat ho, use chahiye ke sila-rahmi kare.',
      hi: 'जो रिज़्क़ में बरकत और उम्र में इज़ाफ़ा चाहता है वह सिला-रहमी करे।',
    },
    openingSher: {
      line1: { ur: 'کچھ تو مرے پندارِ محبت کا بھرم رکھ', roman: 'Kuch to mere pindaar-e-muhabbat ka bharam rakh', hi: 'कुछ तो मेरे पिंदार-ए-मुहब्बत का भरम रख' },
      line2: { ur: 'تُو بھی تو کبھی مجھ کو منانے کے لیے آ', roman: 'Tu bhi to kabhi mujh ko manaane ke liye aa', hi: 'तू भी तो कभी मुझको मनाने के लिए आ' },
    },
    openingSummary: {
      ur: 'رشتے توڑنا آسان ہے مگر جوڑنے والے کو اللہ رزق اور برکت کا وعدہ عطا فرماتا ہے۔',
      roman: 'Rishte todna aasaan hai magar jodne wale ko Allah barkat ata farmata hai.',
      hi: 'रिश्ते जोड़ने वाले के लिए अल्लाह ने बरकत और जन्नत का वादा किया है।',
    },
  },
  {
    id: 'jm-05-4',
    monthId: 'jamadi_ul_awwal',
    fridayNumber: 4,
    title: {
      ur: 'پڑوسیوں اور یتیموں کے حقوق: اسلامی معاشرے کا آئینہ',
      roman: 'Padosiyon aur Yateemon ke Huqooq: Islami Muashre ka Aaina',
      hi: 'पड़ोसियों और यतीमों के हुक़ूक़',
    },
    theme: {
      ur: 'معاشرتی ہمدردی، یتیم کی کفالت اور پڑوسی کو تکلیف نہ دینا',
      roman: 'Muasharti hamdardi, yateem ki kafalat aur padosi ko takleef na dena',
      hi: 'पड़ोसियों का सम्मान और यतीम बच्चों की मदद',
    },
    quranArabic: 'وَاعْبُدُوا اللَّهَ وَلَا تُشْرِكُوا بِهِ شَيْئًا ۖ وَبِالْوَالِدَيْنِ إِحْسَانًا وَبِذِي الْقُرْبَىٰ وَالْيَتَامَىٰ وَالْمَسَاكِينِ وَالْجَارِ',
    quranRef: { ur: 'سورۃ النساء: 36', roman: 'Surah An-Nisa: 36', hi: 'सूरह अन-निसा: 36' },
    quranTranslation: {
      ur: 'اور اللہ کی عبادت کرو اور اس کے ساتھ کسی کو شریک نہ ٹھہراؤ، اور والدین، رشتہ داروں، یتیموں، مسکینوں اور پڑوسی کے ساتھ اچھا سلوک کرو۔',
      roman: 'Aur Allah ki ibadat karo aur walidain, rishtedaron, yateemon aur padosiyon ke saath achha sulook karo.',
      hi: 'अल्लाह की इबादत करो और माँ-बाप, यतीमों, ग़रीबों व पड़ोसियों से अच्छा बर्ताव करो।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'وہ شخص جنت میں داخل نہیں ہوگا جس کا پڑوسی اس کی شرارتوں سے محفوظ نہ ہو۔',
      roman: 'Woh shakhs jannat mein dakhil nahi hoga jis ka padosi us ki shararton se mehfooz na ho.',
      hi: 'वह जन्नत में नहीं जाएगा जिसका पड़ोसी उसकी तकलीफ़ों से महफ़ूज़ न हो।',
    },
    openingSher: {
      line1: { ur: 'دردِ دل کے واسطے پیدا کیا انسان کو', roman: 'Dard-e-dil ke waaste paida kiya insaan ko', hi: 'दर्द-ए-दिल के वास्ते पैदा किया इंसान को' },
      line2: { ur: 'ورنہ طاعت کے لیے کچھ کم نہ تھے کروبیاں', roman: 'Warna taa’at ke liye kuch kam na the karoobiyan', hi: 'वर्ना ताअत के लिए कुछ कम न थे करूबियाँ' },
    },
    openingSummary: {
      ur: 'سچا مسلمان صرف مسجد میں ہی نہیں بلکہ اپنے محلے، پڑوسی اور یتیموں کے ساتھ برتاؤ میں بھی پہچانا جاتا ہے۔',
      roman: 'Sacha musalman apne mahalle, padosi aur yateemon ke saath bartaao mein bhi pehchana jata hai.',
      hi: 'सच्चा मुसलमान पड़ोसियों और यतीमों की ख़िदमत से पहचाना जाता है।',
    },
  },

  // ── 06. جمادی الثانی ──
  {
    id: 'jm-06-1',
    monthId: 'jamadi_us_sani',
    fridayNumber: 1,
    title: {
      ur: 'رزقِ حلال کی برکت اور سود و رشوت کی تباہ کاریاں',
      roman: 'Rizq-e-Halal ki Barkat aur Sood-o-Rishwat ki Tabahkariyan',
      hi: 'रिज़्क़-ए-हलाल की बरकत और सूद-रिश्वत के नुक़सान',
    },
    theme: {
      ur: 'حلال کمائی، دیانتداری اور دعاؤں کی قبولیت کی بنیاد',
      roman: 'Halal kamai, diyanatdari aur duaon ki qubooliyat ki buniyad',
      hi: 'हलाल कमाई, ईमानदारी और दुआओं की क़बूलियत',
    },
    quranArabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا كُلُوا مِن طَيِّبَاتِ مَا رَزَقْنَاكُمْ',
    quranRef: { ur: 'سورۃ البقرۃ: 172', roman: 'Surah Al-Baqarah: 172', hi: 'सूरह अल-बक़रह: 172' },
    quranTranslation: {
      ur: 'اے ایمان والو! ان پاک چیزوں میں سے کھاؤ جو ہم نے تمہیں عطا کی ہیں۔',
      roman: 'Ai imaan walon! un paak cheezon mein se khao jo hum ne tumhein ata ki hain.',
      hi: 'ऐ ईमान वालो! हमने जो पाक रिज़्क़ दिया है उसमें से खाओ।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'بے شک اللہ پاک ہے اور صرف پاک چیز کو ہی قبول فرماتا ہے۔',
      roman: 'Beshak Allah paak hai aur sirf paak cheez ko hi qubool farmata hai.',
      hi: 'बेशक अल्लाह पाक है और सिर्फ़ पाक चीज़ ही क़बूल करता है।',
    },
    openingSher: {
      line1: { ur: 'رزقِ حلال چاہیے تو صبر سیکھ لے', roman: 'Rizq-e-halal chahiye to sabr seekh le', hi: 'रिज़्क़-ए-हलाल चाहिए तो सब्र सीख ले' },
      line2: { ur: 'حرص و ہوس میں عمر نہ بے کار پھینک دے', roman: 'Hirs-o-hawas mein umr na bekaar phenk de', hi: 'हिर्स-ओ-हवस में उम्र न बेकार फेंक दे' },
    },
    openingSummary: {
      ur: 'حلال کا ایک لقمہ عبادت میں نور اور دعا میں اثر پیدا کرتا ہے، جبکہ حرام کمائی گھر کا سکون چھین لیتی ہے۔',
      roman: 'Halal ka ek luqma ibadat mein noor aur dua mein asar paida karta hai.',
      hi: 'हलाल का एक निवाला इबादत में नूर और घर में बरकत लाता है।',
    },
  },
  {
    id: 'jm-06-2',
    monthId: 'jamadi_us_sani',
    fridayNumber: 2,
    title: {
      ur: 'زبان کی حفاظت: غیبت، چغلی اور جھوٹ سے نجات',
      roman: 'Zaban ki Hifazat: Gheebat, Chughli aur Jhoot se Nijaat',
      hi: 'ज़बान की हिफ़ाज़त: ग़ीबत, चुग़ली और झूठ से बचाव',
    },
    theme: {
      ur: 'سوچ کر بولنا، سوشل میڈیا کی ذمہ داری اور دل آزاری سے بچنا',
      roman: 'Soch kar bolna, social media ki zimmedari aur dil-aazari se bachna',
      hi: 'सोचकर बोलना और ग़ीबत व झूठ के गुनाह से बचना',
    },
    quranArabic: 'مَا يَلْفِظُ مِن قَوْلٍ إِلَّا لَدَيْهِ رَقِيبٌ عَتِيدٌ',
    quranRef: { ur: 'سورۃ ق: 18', roman: 'Surah Qaf: 18', hi: 'सूरह क़ाफ़: 18' },
    quranTranslation: {
      ur: 'انسان جو لفظ بھی زبان سے نکالتا ہے اس کے پاس ایک نگہبان فرشتہ لکھنے کے لیے تیار بیٹھا ہے۔',
      roman: 'Insaan jo lafz bhi zaban se nikalta hai us ke paas ek nigehban farishta likhne ko tayyar hai.',
      hi: 'इंसान जो भी लफ़्ज़ बोलता है उसके पास एक फ़रिश्ता लिखने को तैयार रहता है।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'جو اللہ اور آخرت پر ایمان رکھتا ہے وہ اچھی بات کہے یا خاموش رہے۔',
      roman: 'Jo Allah aur aakhirat par imaan rakhta hai woh achhi baat kahe ya khamosh rahe.',
      hi: 'जो अल्लाह और आख़िरत पर ईमान रखता है वह अच्छी बात कहे या ख़ामोश रहे।',
    },
    openingSher: {
      line1: { ur: 'زبانِ خلق کو نقارۂ خدا سمجھو', roman: 'Zaban-e-khalq ko naqqara-e-Khuda samjho', hi: 'ज़बान-ए-ख़ल्क़ को नक़्क़ारा-ए-ख़ुदा समझो' },
      line2: { ur: 'بڑے خیال سے ہر لفظ کو ادا سمجھو', roman: 'Bade khayal se har lafz ko ada samjho', hi: 'बड़े ख़याल से हर लफ़्ज़ को अदा समझो' },
    },
    openingSummary: {
      ur: 'آج کے دور میں زبان کے ساتھ ہماری انگلیاں اور موبائل پیغامات بھی قیامت کے دن گواہ ہوں گے۔',
      roman: 'Aaj ke daur mein zaban ke saath hamare paighamat bhi qayamat ke din gawah honge.',
      hi: 'ज़बान की हिफ़ाज़त और सच्ची बात आज के दौर की सबसे बड़ी ज़रूरत है।',
    },
  },
  {
    id: 'jm-06-3',
    monthId: 'jamadi_us_sani',
    fridayNumber: 3,
    title: {
      ur: 'اولاد کی اسلامی تربیت اور گھر کا دینی ماحول',
      roman: 'Aulad ki Islami Tarbiyat aur Ghar ka Deeni Mahaul',
      hi: 'औलाद की इस्लामी तरबियत और घर का दीनी माहौल',
    },
    theme: {
      ur: 'ماں باپ کی ذمہ داری، موبائل کے فتنے اور بچوں کو نماز و قرآن سے جوڑنا',
      roman: 'Maa-baap ki zimmedari, mobile ke fitne aur bachon ko namaz o Quran se jodna',
      hi: 'बच्चों की परवरिश, अच्छे संस्कार और क़ुरआन-नमाज़ की आदत',
    },
    quranArabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا قُوا أَنفُسَكُمْ وَأَهْلِيكُمْ نَارًا',
    quranRef: { ur: 'سورۃ التحریم: 6', roman: 'Surah At-Tahrim: 6', hi: 'सूरह अत-तहरीम: 6' },
    quranTranslation: {
      ur: 'اے ایمان والو! اپنے آپ کو اور اپنے گھر والوں کو جہنم کی آگ سے بچاؤ۔',
      roman: 'Ai imaan walon! apne aap ko aur apne ghar walon ko jahannam ki aag se bachao.',
      hi: 'ऐ ईमान वालो! अपने आप को और अपने घर वालों को आग से बचाओ।',
    },
    hadithRef: { ur: 'سنن الترمذی', roman: 'Sunan Tirmidhi', hi: 'सुनन तिर्मिज़ी' },
    hadithText: {
      ur: 'کسی باپ نے اپنی اولاد کو اچھے ادب و تربیت سے بہتر کوئی تحفہ نہیں دیا۔',
      roman: 'Kisi baap ne apni aulaad ko achhe adab o tarbiyat se behtar koi tohfa nahi diya.',
      hi: 'किसी वालिद ने अपनी औलाद को अच्छी तरबियत से बेहतर कोई तोहफ़ा नहीं दिया।',
    },
    openingSher: {
      line1: { ur: 'افراد کے ہاتھوں میں ہے اقوام کی تقدیر', roman: 'Afraad ke haathon mein hai aqwaam ki taqdeer', hi: 'अफ़राद के हाथों में है अक़वाम की तक़दीर' },
      line2: { ur: 'ہر فرد ہے ملت کے مقدر کا ستارہ', roman: 'Har fard hai millat ke muqaddar ka sitaara', hi: 'हर फ़र्द है मिल्लत के मुक़द्दर का सितारा' },
    },
    openingSummary: {
      ur: 'آج کے بچے کل کی امت ہیں؛ ان کے ہاتھ میں صرف موبائل نہیں بلکہ قرآن اور سیرتِ نبوی ﷺ بھی تھمائیے۔',
      roman: 'Aaj ke bache kal ki ummat hain; unhein Quran aur Seerat se jodiye.',
      hi: 'आज के बच्चे कल की उम्मीद हैं; उन्हें अच्छी तालीम और दीनी तहज़ीब दीजिए।',
    },
  },
  {
    id: 'jm-06-4',
    monthId: 'jamadi_us_sani',
    fridayNumber: 4,
    title: {
      ur: 'نوجوان نسل کی بیداری، حیا اور وقت کی حفاظت',
      roman: 'Naujawan Nasl ki Bedari, Haya aur Waqt ki Hifazat',
      hi: 'नौजवानों की बेदारी, हया और वक़्त की हिफ़ाज़त',
    },
    theme: {
      ur: 'جوانی کی عبادت کی فضیلت، نشے و فحاشی سے بچاؤ اور شاہین صفت عزم',
      roman: 'Jawani ki ibadat ki fazeelat, nashe se bachao aur shaheen sifat azm',
      hi: 'जवानी की इबादत की फ़ज़ीलत और बुरी आदतों से बचाव',
    },
    quranArabic: 'إِنَّهُمْ فِتْيَةٌ آمَنُوا بِرَبِّهِمْ وَزِدْنَاهُمْ هُدًى',
    quranRef: { ur: 'سورۃ الکہف: 13', roman: 'Surah Al-Kahf: 13', hi: 'सूरह अल-कहफ़: 13' },
    quranTranslation: {
      ur: 'بے شک وہ چند نوجوان تھے جو اپنے رب پر ایمان لائے اور ہم نے ان کی ہدایت میں اضافہ فرمایا۔',
      roman: 'Beshak woh chand naujawan the jo apne Rab par imaan laaye aur hum ne un ki hidayat mein izafa farmaya.',
      hi: 'बेशक वे नौजवान थे जो अपने रब पर ईमान लाए और हमने उन्हें हिदायत दी।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'قیامت کے دن عرش کے سائے میں وہ نوجوان بھی ہوگا جس نے اپنی جوانی اللہ کی عبادت میں گزاری۔',
      roman: 'Qayamat ke din arsh ke saaye mein woh naujawan bhi hoga jis ne jawani Allah ki ibadat mein guzari.',
      hi: 'क़यामत के दिन अर्श के साये में वह नौजवान होगा जिसने जवानी इबादत में गुज़ारी।',
    },
    openingSher: {
      line1: { ur: 'نہیں تیرا نشیمن قصرِ سلطانی کے گنبد پر', roman: 'Nahin tera nasheman qasr-e-sultaani ke gumbad par', hi: 'नहीं तेरा नशेमन क़स्र-ए-सुल्तानी के गुंबद पर' },
      line2: { ur: 'تُو شاہیں ہے بسیرا کر پہاڑوں کی چٹانوں میں', roman: 'Tu shaaheen hai basera kar pahaadon ki chattaanon mein', hi: 'तू शाहीं है बसेरा कर पहाड़ों की चट्टानों में' },
    },
    openingSummary: {
      ur: 'جس قوم کے نوجوان بیدار، باحیا اور سجدہ گزار ہو جائیں اسے دنیا کی کوئی طاقت شکست نہیں دے سکتی۔',
      roman: 'Jis qaum ke naujawan bedar aur sajda guzar hon use koi taqat shikast nahi de sakti.',
      hi: 'बा-किरदार और नमाज़ी नौजवान ही किसी भी समाज की असली ताक़त होते हैं।',
    },
  },
];
