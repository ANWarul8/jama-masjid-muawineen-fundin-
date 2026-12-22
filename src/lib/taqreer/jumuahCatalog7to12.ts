import type { JumuahSpeechBlueprint } from './jumuahTypes';

/**
 * 24 authentic Jumu'ah Special Bayan blueprints (30–40 min passionate style)
 * for Hijri Months 7–12 (Rajab through Zul-Hijjah), 4 Fridays per month.
 */
export const JUMUAH_CATALOG_7_TO_12: JumuahSpeechBlueprint[] = [
  // ── 07. رجب المرجب ──
  {
    id: 'jm-07-1',
    monthId: 'rajab',
    fridayNumber: 1,
    title: {
      ur: 'رجب المرجب: حرمت والا مہینہ اور دل میں ایمان کی بوائی',
      roman: 'Rajab-ul-Murajjab: Hurmat wala Mahina aur Imaan ki Buwai',
      hi: 'रजब-उल-मुरज्जब: हुरमत वाला महीना और तौबा की तैयारी',
    },
    theme: {
      ur: 'حرمت والے مہینے کا احترام، گناہوں سے دوری اور رمضان کی آمد کا استقبال',
      roman: 'Hurmat wale mahine ka ehtiram, gunahon se doori aur Ramazan ka istaqbal',
      hi: 'रजब की अज़मत, गुनाहों से तौबा और रमज़ान का इस्तक़बाल',
    },
    quranArabic: 'إِنَّ عِدَّةَ الشُّهُورِ عِندَ اللَّهِ اثْنَا عَشَرَ شَهْرًا... مِنْهَا أَرْبَعَةٌ حُرُمٌ',
    quranRef: { ur: 'سورۃ التوبۃ: 36', roman: 'Surah At-Taubah: 36', hi: 'सूरह अत-तौबह: 36' },
    quranTranslation: {
      ur: 'بے شک اللہ کے نزدیک مہینوں کی گنتی بارہ ہے، ان میں سے چار حرمت والے مہینے ہیں۔',
      roman: 'Beshak Allah ke nazdeek mahinon ki ginti barah hai, un mein chaar hurmat wale hain.',
      hi: 'अल्लाह के नज़दीक महीने बारह हैं, जिनमें चार हुरमत वाले महीने हैं।',
    },
    hadithRef: { ur: 'مسند احمد', roman: 'Musnad Ahmad', hi: 'मुसनद अहमद' },
    hadithText: {
      ur: 'اے اللہ! ہمارے لیے رجب اور شعبان میں برکت عطا فرما اور ہمیں رمضان تک پہنچا دے۔',
      roman: 'Ai Allah! hamare liye Rajab aur Shaban mein barkat ata farma aur humein Ramazan tak pahuncha de.',
      hi: 'ऐ अल्लाह! हमारे लिए रजब व शाबान में बरकत दे और हमें रमज़ान तक पहुँचा दे।',
    },
    openingSher: {
      line1: { ur: 'غفلت کی نیند چھوڑ کے بیدار ہو ذرا', roman: 'Ghaflat ki neend chhor ke bedar ho zara', hi: 'ग़फ़लत की नींद छोड़ के बेदार हो ज़रा' },
      line2: { ur: 'رحمت کے مہینوں کی صدا آ رہی ہے آج', roman: 'Rahmat ke mahinon ki sada aa rahi hai aaj', hi: 'रहमत के महीनों की सदा आ रही है आज' },
    },
    openingSummary: {
      ur: 'رجب نیکیوں کی فصل بونے کا مہینہ ہے تاکہ رمضان میں مغفرت کا پھل سمیٹا جا سکے۔',
      roman: 'Rajab nekiyon ki fasal bone ka mahina hai taake Ramazan mein maghfirat mile.',
      hi: 'रजब नेकियों का बीज बोने का महीना है ताकि रमज़ान में बरकतें मिलें।',
    },
  },
  {
    id: 'jm-07-2',
    monthId: 'rajab',
    fridayNumber: 2,
    title: {
      ur: 'معراجِ مصطفیٰ ﷺ: آسمانوں کا سفر اور پانچ نمازوں کا تحفہ',
      roman: 'Meraj-e-Mustafa SAW: Aasmanon ka Safar aur 5 Namazon ka Tohfa',
      hi: 'मेराज-ए-मुस्तफ़ा ﷺ: आसमानों का सफ़र और पाँच नमाज़ें',
    },
    theme: {
      ur: 'اسراء و معراج کے عظیم مشاہدات اور نماز مومن کی معراج',
      roman: 'Isra-o-Meraj ke mushahidat aur namaz momin ki meraj',
      hi: 'शब-ए-मेराज की अज़मत और नमाज़ का तोहफ़ा',
    },
    quranArabic: 'سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِّنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى',
    quranRef: { ur: 'سورۃ الاسراء: 1', roman: 'Surah Al-Isra: 1', hi: 'सूरह अल-इसरा: 1' },
    quranTranslation: {
      ur: 'پاک ہے وہ ذات جو اپنے بندے کو رات کے ایک حصے میں مسجدِ حرام سے مسجدِ اقصیٰ تک لے گئی۔',
      roman: 'Paak hai woh zaat jo apne bande ko raat mein Masjid-e-Haram se Masjid-e-Aqsa le gayi.',
      hi: 'पाक है वह ज़ात जो अपने बंदे को रात में मस्जिद-ए-हराम से मस्जिद-ए-अक़्सा ले गई।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'پانچ نمازیں گنتی میں پانچ ہیں اور ثواب کے اعتبار سے پوری پچاس نمازوں کے برابر ہیں۔',
      roman: 'Paanch namazein ginti mein paanch hain aur sawab mein pachaas ke barabar hain.',
      hi: 'पाँच नमाज़ें गिनती में पाँच हैं और सवाब में पचास के बराबर हैं।',
    },
    openingSher: {
      line1: { ur: 'شبِ اسریٰ کے دولہا پہ دائم درود', roman: 'Shab-e-Israa ke doolha pe daaim durood', hi: 'शब-ए-इसरा के दूल्हा पे दाइम दुरूद' },
      line2: { ur: 'نوشۂ بزمِ جنت پہ لاکھوں سلام', roman: 'Nausha-e-bazm-e-jannat pe laakhon salaam', hi: 'नौशा-ए-बज़्म-ए-जन्नत पे लाखों सलाम' },
    },
    openingSummary: {
      ur: 'تمام احکامات زمین پر اترے، مگر نماز وہ عظیم تحفہ ہے جسے لینے کے لیے نبی ﷺ کو عرش تک بلایا گیا۔',
      roman: 'Tamam ahkaam zameen par utre, magar namaz ke liye Nabi SAW ko arsh tak bulaya gaya.',
      hi: 'बाक़ी हुक्म ज़मीन पर आए, मगर नमाज़ वह तोहफ़ा है जिसके लिए आप ﷺ को मेराज पर बुलाया गया।',
    },
  },
  {
    id: 'jm-07-3',
    monthId: 'rajab',
    fridayNumber: 3,
    title: {
      ur: 'مسجدِ اقصیٰ اور حرمتِ قبلۂ اول کی عظمت',
      roman: 'Masjid-e-Aqsa aur Hurmat-e-Qibla-e-Awwal ki Azmat',
      hi: 'मस्जिद-ए-अक़्सा और क़िबला-ए-अव्वल की अज़मत',
    },
    theme: {
      ur: 'انبیاءؑ کی سرزمین، قبلۂ اول سے ایمانی رشتہ اور امت کی بیداری',
      roman: 'Ambiya ki sarzameen, Qibla-e-Awwal se imani rishta aur bedari',
      hi: 'मस्जिद-ए-अक़्सा से ईमानी रिश्ता और दुआ की ताक़त',
    },
    quranArabic: 'إِلَى الْمَسْجِدِ الْأَقْصَى الَّذِي بَارَكْنَا حَوْلَهُ لِنُرِيَهُ مِنْ آيَاتِنَا',
    quranRef: { ur: 'سورۃ الاسراء: 1', roman: 'Surah Al-Isra: 1', hi: 'सूरह अल-इसरा: 1' },
    quranTranslation: {
      ur: 'مسجدِ اقصیٰ کی طرف جس کے اردگرد ہم نے برکت رکھی ہے تاکہ ہم انہیں اپنی نشانیاں دکھائیں۔',
      roman: 'Masjid-e-Aqsa ki taraf jis ke ird-gird hum ne barkat rakhi hai.',
      hi: 'मस्जिद-ए-अक़्सा जिसके चारों ओर हमने बरकत रखी है।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'تین مسجدوں کے سوا کسی کے لیے سفر نہ کیا جائے: مسجدِ حرام، مسجدِ نبوی ﷺ اور مسجدِ اقصیٰ۔',
      roman: 'Teen masjidon ke siwa kisi ke liye safar na kiya jaye: Masjid-e-Haram, Nabawi aur Aqsa.',
      hi: 'तीन मस्जिदों के अलावा ख़ास सफ़र न किया जाए: मस्जिद-ए-हराम, नबवी और अक़्सा।',
    },
    openingSher: {
      line1: { ur: 'پاسباں مل گئے کعبے کو صنم خانے سے', roman: 'Paasbaan mil gaye Kaabe ko sanam-khaane se', hi: 'पासबाँ मिल गए काबे को सनमख़ाने से' },
      line2: { ur: 'پھر وہی ذوقِ شہادت ہو دلوں میں پیدا', roman: 'Phir wohi zauq-e-shahadat ho dilon mein paida', hi: 'फिर वही ज़ौक़-ए-शहादत हो दिलों में पैदा' },
    },
    openingSummary: {
      ur: 'قبلۂ اول ہمارے عقیدے، تاریخ اور دعاؤں کا اٹوٹ حصہ ہے؛ ہر جمعہ مظلوموں کے لیے دعا کیجیے۔',
      roman: 'Qibla-e-Awwal hamare aqeede aur duaon ka atoot hissa hai.',
      hi: 'क़िबला-ए-अव्वल हमारे ईमान और दुआओं का हिस्सा है।',
    },
  },
  {
    id: 'jm-07-4',
    monthId: 'rajab',
    fridayNumber: 4,
    title: {
      ur: 'توبہ و استغفار کا دروازہ: کبھی مایوس نہ ہوں',
      roman: 'Tauba-o-Istighfar ka Darwaza: Kabhi Mayoos na Hon',
      hi: 'तौबा व इस्तिग़फ़ार: अल्लाह की रहमत से मायूस न हों',
    },
    theme: {
      ur: 'اللہ کی رحمت کی وسعت، سچی توبہ کی شرائط اور نئی زندگی کا آغاز',
      roman: 'Allah ki rahmat ki wus’at, sachi tauba aur nayi zindagi ka aaghaz',
      hi: 'सच्ची तौबा की शर्तें और अल्लाह की मग़फ़िरत',
    },
    quranArabic: 'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ',
    quranRef: { ur: 'سورۃ الزمر: 53', roman: 'Surah Az-Zumar: 53', hi: 'सूरह अज़-ज़ुमर: 53' },
    quranTranslation: {
      ur: 'کہہ دیجیے اے میرے بندو جنہوں نے اپنی جانوں پر زیادتی کی، اللہ کی رحمت سے مایوس نہ ہو۔',
      roman: 'Keh dijiye ai mere bando, Allah ki rahmat se mayoos na ho.',
      hi: 'ऐ मेरे बंदो! अल्लाह की रहमत से कभी निराश न होना।',
    },
    hadithRef: { ur: 'سنن ابن ماجہ', roman: 'Sunan Ibn Majah', hi: 'सुनन इब्न माजा' },
    hadithText: {
      ur: 'گناہ سے سچی توبہ کرنے والا ایسا ہے جیسے اس نے کوئی گناہ کیا ہی نہ ہو۔',
      roman: 'Gunah se sachi tauba karne waala aisa hai jaise us ne koi gunah kiya hi na ho.',
      hi: 'गुनाह से सच्ची तौबा करने वाला ऐसा है जैसे उसने गुनाह किया ही न हो।',
    },
    openingSher: {
      line1: { ur: 'نہ ہو نومید نومیدی زوالِ علم و عرفاں ہے', roman: 'Na ho na-umeed na-umeedi zawal-e-ilm-o-irfaan hai', hi: 'न हो नौमीद नौमीदी ज़वाल-ए-इल्म-ओ-इरफ़ाँ है' },
      line2: { ur: 'امیدِ مردِ مومن ہے خدا کے رازدانوں میں', roman: 'Umeed-e-mard-e-momin hai Khuda ke raazdaanon mein', hi: 'उम्मीद-ए-मर्द-ए-मोमिन है ख़ुदा के राज़दानों में' },
    },
    openingSummary: {
      ur: 'گناہ چاہے سمندر کی جھاگ کے برابر ہوں، سچی توبہ کا ایک آنسو سب کچھ مٹا سکتا ہے۔',
      roman: 'Gunah chahe kitne bade hon, sachi tauba ka ek aansu sab mita sakta hai.',
      hi: 'गुनाह कितने भी बड़े हों, सच्ची तौबा अल्लाह की रहमत जगा देती है।',
    },
  },

  // ── 08. شعبان المعظم ──
  {
    id: 'jm-08-1',
    monthId: 'shaban',
    fridayNumber: 1,
    title: {
      ur: 'شعبان المعظم: نبی ﷺ کے روزوں اور تلاوت کا مہینہ',
      roman: 'Shaban-ul-Muazzam: Nabi SAW ke Rozon aur Tilawat ka Mahina',
      hi: 'शाबान-उल-मुअज़्ज़म: नफ़्ली रोज़ों और क़ुरआन का महीना',
    },
    theme: {
      ur: 'اعمال کی پیشی، شعبان کے نفلی روزے اور رمضان کی عملی مشق',
      roman: 'Amaal ki peshi, Shaban ke roze aur Ramazan ki amali mashq',
      hi: 'आमाल की पेशी और रमज़ान से पहले तिलावत की तैयारी',
    },
    quranArabic: 'وَفِي ذَٰلِكَ فَلْيَتَنَافَسِ الْمُتَنَافِسُونَ',
    quranRef: { ur: 'سورۃ المطففین: 26', roman: 'Surah Al-Mutaffifin: 26', hi: 'सूरह अल-मुतफ़्फ़िफ़ीन: 26' },
    quranTranslation: {
      ur: 'اور اسی میں رغبت رکھنے والوں کو ایک دوسرے سے آگے بڑھنا چاہیے۔',
      roman: 'Aur isi mein raghbat rakhne walon ko aage badhna chahiye.',
      hi: 'और नेकी के कामों में एक-दूसरे से आगे बढ़ना चाहिए।',
    },
    hadithRef: { ur: 'سنن النسائی', roman: 'Sunan Nasai', hi: 'सुनन नसाई' },
    hadithText: {
      ur: 'شعبان وہ مہینہ ہے جس میں رب العالمین کی طرف اعمال اٹھائے جاتے ہیں، اور میں پسند کرتا ہوں کہ میرا عمل روزے کی حالت میں پیش ہو۔',
      roman: 'Shaban mein Rab-ul-Alameen ki taraf amaal uthaye jaate hain.',
      hi: 'शाबान में बंदों के आमाल अल्लाह के सामने पेश किए जाते हैं।',
    },
    openingSher: {
      line1: { ur: 'اُٹھ کہ وقتِ سحر ہو چکا ہے غافل', roman: 'Uth ke waqt-e-sahar ho chuka hai ghafil', hi: 'उठ कि वक़्त-ए-सहर हो चुका है ग़ाफ़िल' },
      line2: { ur: 'اپنے نامے کو نیکی سے بھر لے آج', roman: 'Apne naame ko neki se bhar le aaj', hi: 'अपने नामे को नेकी से भर ले आज' },
    },
    openingSummary: {
      ur: 'شعبان نیکیوں کی ریہرسل ہے؛ جو آج قرآن اور روزے سے جڑے گا وہی رمضان کا اصل حق ادا کر سکے گا۔',
      roman: 'Shaban Ramazan ki tayyari ka mahina hai.',
      hi: 'शाबान रमज़ान की रूहानी तैयारी का सुनहरा मौक़ा है।',
    },
  },
  {
    id: 'jm-08-2',
    monthId: 'shaban',
    fridayNumber: 2,
    title: {
      ur: 'شبِ برات: مغفرت کی عظیم رات اور دو بدبخت محروم لوگ',
      roman: 'Shab-e-Barat: Maghfirat ki Raat aur Mahroomiyat se Bachao',
      hi: 'शब-ए-बरात: मग़फ़िरत की रात और दिलों की सफ़ाई',
    },
    theme: {
      ur: 'مشرک اور کینہ پرور کی محرومی، معافی مانگنا اور خالص عبادت',
      roman: 'Mushrik aur keena parwar ki mahroomi, maafi aur ibadat',
      hi: 'कीना व नफ़रत मिटाना और ख़ुसूसी दुआ-इबादत',
    },
    quranArabic: 'إِنَّا أَنزَلْنَاهُ فِي لَيْلَةٍ مُّبَارَكَةٍ',
    quranRef: { ur: 'سورۃ الدخان: 3', roman: 'Surah Ad-Dukhan: 3', hi: 'सूरह अद-दुख़ान: 3' },
    quranTranslation: {
      ur: 'بے شک ہم نے اسے ایک برکت والی رات میں نازل فرمایا۔',
      roman: 'Beshak hum ne ise ek barkat wali raat mein nazil farmaya.',
      hi: 'बेशक हमने इसे एक बरकत वाली रात में उतारा।',
    },
    hadithRef: { ur: 'سنن ابن ماجہ', roman: 'Sunan Ibn Majah', hi: 'सुनन इब्न माजा' },
    hadithText: {
      ur: 'اللہ شعبان کی پندرہویں شب کو تمام مخلوق کو معاف فرما دیتا ہے سوائے مشرک اور کینہ رکھنے والے کے۔',
      roman: 'Allah pandrahween shab ko sab ko maaf karta hai siwaye mushrik aur keena rakhne wale ke.',
      hi: 'अल्लाह पंद्रहवीं रात सबको माफ़ करता है सिवाय मुश्रिक और कीना रखने वाले के।',
    },
    openingSher: {
      line1: { ur: 'دلوں کے زنگ کو دھو لے کہ رحمت آئی ہے', roman: 'Dilon ke zang ko dho le ke rahmat aayi hai', hi: 'दिलों के ज़ंग को धो ले कि रहमत आई है' },
      line2: { ur: 'معافی مانگ لے اب راتِ برأت آئی ہے', roman: 'Maafi maang le ab raat-e-baraat aayi hai', hi: 'माफ़ी माँग ले अब रात-ए-बरात आई है' },
    },
    openingSummary: {
      ur: 'اس رات پٹاخوں اور شور کی نہیں بلکہ آنسوؤں، معافی مانگنے اور دلوں کو صاف کرنے کی ضرورت ہے۔',
      roman: 'Shab-e-Barat shor ki nahi balki aansuon aur maafi ki raat hai.',
      hi: 'यह रात शोर-शराबे की नहीं बल्कि दुआ, तौबा और माफ़ी की रात है।',
    },
  },
  {
    id: 'jm-08-3',
    monthId: 'shaban',
    fridayNumber: 3,
    title: {
      ur: 'موت کی یاد اور قبر کی تیاری: غفلت سے بیداری',
      roman: 'Maut ki Yaad aur Qabr ki Tayyari: Ghaflat se Bedari',
      hi: 'मौत की याद और आख़िरत की तैयारी',
    },
    theme: {
      ur: 'فانی دنیا، قبر کے سوالات اور نیک عمل کی دائمی پونجی',
      roman: 'Fani duniya, qabr ke sawalat aur nek amal ki daimi punji',
      hi: 'दुनिया की फ़ना और क़ब्र व आख़िरत की फ़िक्र',
    },
    quranArabic: 'كُلُّ نَفْسٍ ذَائِقَةُ الْمَوْتِ ۗ وَإِنَّمَا تُوَفَّوْنَ أُجُورَكُمْ يَوْمَ الْقِيَامَةِ',
    quranRef: { ur: 'سورۃ آل عمران: 185', roman: 'Surah Aal-e-Imran: 185', hi: 'सूरह आल-ए-इमरान: 185' },
    quranTranslation: {
      ur: 'ہر جان کو موت کا مزہ چکھنا ہے اور تمہیں تمہارے پورے بدلے قیامت کے دن دیے جائیں گے۔',
      roman: 'Har jaan ko maut ka maza chakhna hai.',
      hi: 'हर जान को मौत का मज़ा चखना है और बदला क़यामत के दिन मिलेगा।',
    },
    hadithRef: { ur: 'سنن الترمذی', roman: 'Sunan Tirmidhi', hi: 'सुनन तिर्मिज़ी' },
    hadithText: {
      ur: 'لذتوں کو توڑنے والی یعنی موت کو کثرت سے یاد کیا کرو۔',
      roman: 'Lazzaton ko todne wali yani maut ko kasrat se yaad karo.',
      hi: 'मौत को ज़्यादा याद किया करो।',
    },
    openingSher: {
      line1: { ur: 'آگاہ اپنی موت سے کوئی بشر نہیں', roman: 'Aagaah apni maut se koi bashar nahin', hi: 'आगाह अपनी मौत से कोई बशर नहीं' },
      line2: { ur: 'سامان سو برس کا ہے پل کی خبر نہیں', roman: 'Saamaan sau baras ka hai pal ki khabar nahin', hi: 'सामान सौ बरस का है पल की ख़बर नहीं' },
    },
    openingSummary: {
      ur: 'دنیا کی دوڑ میں ہم بھول گئے کہ کفن میں جیب نہیں ہوتی اور ساتھ صرف ہمارا عمل جائے گا۔',
      roman: 'Kafan mein jeb nahi hoti; saath sirf hamara nek amal jayega.',
      hi: 'कफ़न में जेब नहीं होती; आख़िरत में केवल नेक अमल साथ जाएगा।',
    },
  },
  {
    id: 'jm-08-4',
    monthId: 'shaban',
    fridayNumber: 4,
    title: {
      ur: 'رمضان کا استقبال: دل، گھر اور وقت کو کیسے تیار کریں',
      roman: 'Ramazan ka Istaqbal: Dil, Ghar aur Waqt ko Kaise Tayyar Karein',
      hi: 'रमज़ान का इस्तक़बाल: आख़िरी जुमा में मुकम्मल तैयारी',
    },
    theme: {
      ur: 'رمضان کا ٹائم ٹیبل، قرآن کا ہدف، زکوٰۃ کا حساب اور قرضوں کی ادائیگی',
      roman: 'Ramazan ka schedule, Quran ka hadaf aur zakat ka hisab',
      hi: 'रमज़ान से पहले क़ुरआन, नमाज़ व ज़कात का प्रोग्राम',
    },
    quranArabic: 'شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ هُدًى لِّلنَّاسِ',
    quranRef: { ur: 'سورۃ البقرۃ: 185', roman: 'Surah Al-Baqarah: 185', hi: 'सूरह अल-बक़रह: 185' },
    quranTranslation: {
      ur: 'رمضان وہ مہینہ ہے جس میں قرآن نازل کیا گیا جو لوگوں کے لیے ہدایت ہے۔',
      roman: 'Ramazan woh mahina hai jis mein Quran nazil kiya gaya.',
      hi: 'रमज़ान वह महीना है जिसमें लोगों की हिदायत के लिए क़ुरआन उतारा गया।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'جب رمضان آتا ہے تو جنت کے دروازے کھول دیے جاتے ہیں اور جہنم کے دروازے بند کر دیے جاتے ہیں۔',
      roman: 'Jab Ramazan aata hai to jannat ke darwaze khol diye jaate hain.',
      hi: 'जब रमज़ान आता है तो जन्नत के दरवाज़े खोल दिए जाते हैं।',
    },
    openingSher: {
      line1: { ur: 'لو آ گیا رمضان کا ماہِ کریم پھر', roman: 'Lo aa gaya Ramazan ka maah-e-kareem phir', hi: 'लो आ गया रमज़ान का माह-ए-करीम फिर' },
      line2: { ur: 'بخشش کی ہو رہی ہے فضا اب عظیم تر', roman: 'Bakhshish ki ho rahi hai fiza ab azeem tar', hi: 'बख़्शिश की हो रही है फ़िज़ा अब अज़ीम तर' },
    },
    openingSummary: {
      ur: 'مہمانِ عزیز رمضان آ رہا ہے؛ ایسا نہ ہو کہ یہ مہینہ بازاروں اور سستی میں گزر جائے۔',
      roman: 'Mehman-e-azeez Ramazan aa raha hai; is ki qadr karein.',
      hi: 'रमज़ान का क़ीमती महीना आ रहा है; अभी से तैयारी शुरू करें।',
    },
  },

  // ── 09. رمضان المبارک ──
  {
    id: 'jm-09-1',
    monthId: 'ramadan',
    fridayNumber: 1,
    title: {
      ur: 'پہلا عشرہ: رحمت کا سمندر اور روزے کی حقیقی روح',
      roman: 'Pehla Ashra: Rahmat ka Samandar aur Roze ki Haqeeqi Rooh',
      hi: 'पहला अशरा: रहमत का समंदर और रोज़े की हक़ीक़त',
    },
    theme: {
      ur: 'تقویٰ کا حصول، آنکھ کان و زبان کا روزہ اور سحری و افطار کی برکت',
      roman: 'Taqwa ka husool, zaban ka roza aur sahri o iftar ki barkat',
      hi: 'तक़वा, आँख-ज़बान का रोज़ा और सहरी-इफ़्तार की बरकत',
    },
    quranArabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِن قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ',
    quranRef: { ur: 'سورۃ البقرۃ: 183', roman: 'Surah Al-Baqarah: 183', hi: 'सूरह अल-बक़रह: 183' },
    quranTranslation: {
      ur: 'اے ایمان والو! تم پر روزے فرض کیے گئے ہیں تاکہ تم متقی اور پرہیزگار بن جاؤ۔',
      roman: 'Ai imaan walon! tum par roze farz kiye gaye hain taake tum muttaqi ban jao.',
      hi: 'ऐ ईमान वालो! तुम पर रोज़े फ़र्ज़ किए गए हैं ताकि तुम तक़वा वाले बन जाओ।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'جس نے ایمان اور ثواب کی نیت سے رمضان کے روزے رکھے اس کے پچھلے گناہ معاف کر دیے جاتے ہیں۔',
      roman: 'Jis ne imaan aur sawab ki niyat se Ramazan ke roze rakhe us ke pichhle gunah maaf ho jaate hain.',
      hi: 'जिसने ईमान और सवाब की नियत से रोज़े रखे उसके पिछले गुनाह माफ़ हो जाते हैं।',
    },
    openingSher: {
      line1: { ur: 'رمضان کی آمد سے منور ہے زمانہ', roman: 'Ramazan ki aamad se munawwar hai zamana', hi: 'रमज़ान की आमद से मुनव्वर है ज़माना' },
      line2: { ur: 'کھلنے کو ہے رحمت کا اب اک اور خزانہ', roman: 'Khulne ko hai rahmat ka ab ik aur khazana', hi: 'खुलने को है रहमत का अब इक और ख़ज़ाना' },
    },
    openingSummary: {
      ur: 'روزہ صرف بھوک پیاس کا نام نہیں بلکہ دل، نگاہ، زبان اور کردار کو رب کی مرضی میں ڈھالنے کا نام ہے۔',
      roman: 'Roza sirf bhook pyaas nahi balki poori zindagi ki islah hai.',
      hi: 'रोज़ा केवल भूख-प्यास नहीं बल्कि पूरे किरदार को सँवारने की इबादत है।',
    },
  },
  {
    id: 'jm-09-2',
    monthId: 'ramadan',
    fridayNumber: 2,
    title: {
      ur: 'قرآنِ کریم کا مہینہ اور غزوہ بدر کی یادگار فتح',
      roman: 'Quran-e-Kareem ka Mahina aur Ghazwa-e-Badr ki Fath',
      hi: 'क़ुरआन का महीना और ग़ज़वा-ए-बद्र की अज़ीम फ़तह',
    },
    theme: {
      ur: 'نزولِ قرآن، تلاوت و تدبر اور 17 رمضان کے مجاہدین کا ایمان',
      roman: 'Nuzool-e-Quran, tilawat o tadabbur aur Badr ke mujahideen ka imaan',
      hi: 'क़ुरआन की तिलावत व समझ और बद्र का पैग़ाम',
    },
    quranArabic: 'وَلَقَدْ نَصَرَكُمُ اللَّهُ بِبَدْرٍ وَأَنتُمْ أَذِلَّةٌ',
    quranRef: { ur: 'سورۃ آل عمران: 123', roman: 'Surah Aal-e-Imran: 123', hi: 'सूरह आल-ए-इमरान: 123' },
    quranTranslation: {
      ur: 'اور بے شک اللہ نے بدر میں تمہاری مدد کی حالانکہ تم کمزور تھے۔',
      roman: 'Aur beshak Allah ne Badr mein tumhari madad ki.',
      hi: 'अल्लाह ने बद्र में तुम्हारी मदद की जबकि तुम कमज़ोर थे।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'قرآن پڑھا کرو کیونکہ یہ قیامت کے دن اپنے پڑھنے والوں کے لیے شفاعت کرے گا۔',
      roman: 'Quran padha karo kyunki yeh qayamat ke din shafa’at karega.',
      hi: 'क़ुरआन पढ़ा करो क्योंकि यह क़यामत के दिन सिफ़ारिश करेगा।',
    },
    openingSher: {
      line1: { ur: 'فضائے بدر پیدا کر فرشتے تیری نصرت کو', roman: 'Fiza-e-Badr paida kar farishte teri nusrat ko', hi: 'फ़िज़ा-ए-बद्र पैदा कर फ़रिश्ते तेरी नुसरत को' },
      line2: { ur: 'اتر سکتے ہیں گردوں سے قطار اندر قطار اب بھی', roman: 'Utar sakte hain gardoon se qatar andar qatar ab bhi', hi: 'उतर सकते हैं गर्दूं से क़तार अंदर क़तार अब भी' },
    },
    openingSummary: {
      ur: '313 بے سروسامان مومنوں نے صرف توکل اور قرآن کے نور سے تاریخ بدل دی۔',
      roman: '313 mominon ne tawakkul aur Quran ke noor se tareekh badal di.',
      hi: 'सच्चा ईमान और अल्लाह की मदद बड़ी से बड़ी ताक़त पर भारी पड़ती है।',
    },
  },
  {
    id: 'jm-09-3',
    monthId: 'ramadan',
    fridayNumber: 3,
    title: {
      ur: 'آخری عشرہ، اعتکاف اور شبِ قدر کی تلاش',
      roman: 'Aakhri Ashra, Itikaf aur Shab-e-Qadr ki Talaash',
      hi: 'आख़िरी अशरा, एतिकाफ़ और शब-ए-क़द्र की तलाश',
    },
    theme: {
      ur: 'ہزار مہینوں سے بہتر رات، طاق راتوں کا قیام اور جہنم سے آزادی',
      roman: 'Hazaar mahinon se behtar raat, taaq raaton ka qiyam aur azaadi',
      hi: 'हज़ार महीनों से बेहतर रात और एतिकाफ़ की बरकत',
    },
    quranArabic: 'لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ',
    quranRef: { ur: 'سورۃ القدر: 3', roman: 'Surah Al-Qadr: 3', hi: 'सूरह अल-क़द्र: 3' },
    quranTranslation: {
      ur: 'شبِ قدر ہزار مہینوں سے بہتر ہے۔',
      roman: 'Shab-e-Qadr hazaar mahinon se behtar hai.',
      hi: 'शब-ए-क़द्र हज़ार महीनों से बेहतर है।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'شبِ قدر کو رمضان کے آخری عشرے کی طاق راتوں میں تلاش کرو۔',
      roman: 'Shab-e-Qadr ko aakhri ashre ki taaq raaton mein talaash karo.',
      hi: 'शब-ए-क़द्र को आख़िरी अशरे की ताक़ रातों में तलाश करो।',
    },
    openingSher: {
      line1: { ur: 'شبِ قدر کی نور باراں گھڑی ہے', roman: 'Shab-e-Qadr ki noor baran ghadi hai', hi: 'शब-ए-क़द्र की नूर बरसाने वाली घड़ी है' },
      line2: { ur: 'مقدر سنوارو دعا کی گھڑی ہے', roman: 'Muqaddar sanwaro dua ki ghadi hai', hi: 'मुक़द्दर सँवारो दुआ की घड़ी है' },
    },
    openingSummary: {
      ur: 'کمر کس لیجیے! آخری عشرے کی ایک رات پوری زندگی سے بہتر عبادت کا خزانہ لے کر آئی ہے۔',
      roman: 'Aakhri ashre ki ek raat hazaar mahinon se badh kar hai.',
      hi: 'आख़िरी अशरे को बाज़ारों में नहीं बल्कि इबादत और दुआ में गुज़ारें।',
    },
  },
  {
    id: 'jm-09-4',
    monthId: 'ramadan',
    fridayNumber: 4,
    title: {
      ur: 'جمعۃ الوداع، زکوٰۃ، صدقۂ فطر اور غریبوں کی عید',
      roman: 'Jumat-ul-Wida, Zakat, Sadqa-e-Fitr aur Ghareebon ki Eid',
      hi: 'जुमातुल विदा, ज़कात, फ़ित्रा और ग़रीबों की ईद',
    },
    theme: {
      ur: 'الوداعی پیغام، زکوٰۃ کی فرضیت، صدقۂ فطر اور مستحقین کی دلجوئی',
      roman: 'Alwidaai paigham, zakat ki farziyat, fitra aur ghareebon ki madad',
      hi: 'ज़कात और सदक़ा-ए-फ़ित्र की अदायगी व रमज़ान की विदाई',
    },
    quranArabic: 'وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ',
    quranRef: { ur: 'سورۃ البقرۃ: 43', roman: 'Surah Al-Baqarah: 43', hi: 'सूरह अल-बक़रह: 43' },
    quranTranslation: {
      ur: 'اور نماز قائم کرو اور زکوٰۃ ادا کرو۔',
      roman: 'Aur namaz qaim karo aur zakat ada karo.',
      hi: 'नमाज़ क़ायम करो और ज़कात अदा करो।',
    },
    hadithRef: { ur: 'سنن ابی داؤد', roman: 'Sunan Abi Dawud', hi: 'सुनन अबी दाऊद' },
    hadithText: {
      ur: 'صدقۂ فطر روزے دار کے بے ہودہ کلام کی پاکی اور مساکین کی خوراک کا ذریعہ ہے۔',
      roman: 'Sadqa-e-Fitr rozadar ki paaki aur masakeen ki khurak ka zariya hai.',
      hi: 'सदक़ा-ए-फ़ित्र रोज़े की कमी पूरी करता है और ग़रीबों की मदद बनता है।',
    },
    openingSher: {
      line1: { ur: 'الوداع اے ماہِ رحمت الوداع', roman: 'Alwida ai maah-e-rahmat alwida', hi: 'अलविदा ऐ माह-ए-रहमत अलविदा' },
      line2: { ur: 'دل تڑپتا ہے ترے جانے سے آج', roman: 'Dil tadapta hai tere jaane se aaj', hi: 'दिल तड़पता है तेरे जाने से आज' },
    },
    openingSummary: {
      ur: 'آئیے رمضان کو الوداع کہتے ہوئے عہد کریں کہ سال بھر نیکی، نماز اور غریب پروری باقی رہے گی۔',
      roman: 'Ramazan ko alwida kehte hue saal bhar neki par qaim rehne ka ahd karein.',
      hi: 'रमज़ान की नेकियाँ और ग़रीबों की मदद साल भर ज़ारी रखने का अहद करें।',
    },
  },

  // ── 10. شوال المکرم ──
  {
    id: 'jm-10-1',
    monthId: 'shawwal',
    fridayNumber: 1,
    title: {
      ur: 'عید الفطر کا اصل پیغام: شکر، مساوات اور دلوں کی صفائی',
      roman: 'Eid-ul-Fitr ka Asl Paigham: Shukr, Musawat aur Dilon ki Safai',
      hi: 'ईद-उल-फ़ित्र का पैग़ाम: शुक्र और आपसी मुहब्बत',
    },
    theme: {
      ur: 'حقیقی عید، یتیموں کی خوشی اور شکرگزاری کا سلیقہ',
      roman: 'Haqeeqi Eid, yateemon ki khushi aur shukrguzari',
      hi: 'सच्ची ईद, माफ़ी और ग़रीबों को ख़ुशी में शामिल करना',
    },
    quranArabic: 'وَلِتُكَبِّرُوا اللَّهَ عَلَىٰ مَا هَدَاكُمْ وَلَعَلَّكُمْ تَشْكُرُونَ',
    quranRef: { ur: 'سورۃ البقرۃ: 185', roman: 'Surah Al-Baqarah: 185', hi: 'सूरह अल-बक़रह: 185' },
    quranTranslation: {
      ur: 'اور اللہ کی بڑائی بیان کرو اس پر کہ اس نے تمہیں ہدایت دی اور تاکہ تم شکر گزار بنو۔',
      roman: 'Aur Allah ki badaai bayan karo ke us ne hidayat di.',
      hi: 'अल्लाह की बड़ाई बयान करो और उसका शुक्र अदा करो।',
    },
    hadithRef: { ur: 'سنن الترمذی', roman: 'Sunan Tirmidhi', hi: 'सुनन तिर्मिज़ी' },
    hadithText: {
      ur: 'تم میں سے سب سے بہتر وہ ہے جو پہلے سلام اور صلح کرے۔',
      roman: 'Tum mein se sab se behtar woh hai jo pehle salaam aur sulah kare.',
      hi: 'तुम में सबसे बेहतर वह है जो पहले सलाम और सुलह करे।',
    },
    openingSher: {
      line1: { ur: 'عید کا دن ہے گلے آج تو مل لے ظالم', roman: 'Eid ka din hai gale aaj to mil le zalim', hi: 'ईद का दिन है गले आज तो मिल ले ज़ालिम' },
      line2: { ur: 'رسمِ دنیا بھی ہے موقع بھی ہے دستور بھی ہے', roman: 'Rasm-e-duniya bhi hai mauqa bhi hai dastoor bhi hai', hi: 'रस्म-ए-दुनिया भी है मौक़ा भी है दस्तूर भी है' },
    },
    openingSummary: {
      ur: 'حقیقی عید نئے کپڑوں کا نام نہیں بلکہ گناہوں کی معافی اور اللہ کی رضا پانے کا نام ہے۔',
      roman: 'Haqeeqi Eid naye kapde nahi balki gunahon ki maafi aur sukoon hai.',
      hi: 'सच्ची ईद नए लिबास नहीं बल्कि दिल की पाकीज़गी और अल्लाह की रज़ा है।',
    },
  },
  {
    id: 'jm-10-2',
    monthId: 'shawwal',
    fridayNumber: 2,
    title: {
      ur: 'شوال کے چھ روزے: پورے سال کے روزوں کا عظیم ثواب',
      roman: 'Shawwal ke Chheh Roze: Poore Saal ke Rozon ka Azeem Sawab',
      hi: 'शव्वाल के छह रोज़े: पूरे साल के रोज़ों का सवाब',
    },
    theme: {
      ur: 'شوال کے نفلی روزوں کی فضیلت اور رمضان کے بعد استقامت',
      roman: 'Shawwal ke chheh rozon ki fazeelat aur istiqamat',
      hi: 'शव्वाल के रोज़ों की फ़ज़ीलत और लगातार नेकी',
    },
    quranArabic: 'مَن جَاءَ بِالْحَسَنَةِ فَلَهُ عَشْرُ أَمْثَالِهَا',
    quranRef: { ur: 'سورۃ الانعام: 160', roman: 'Surah Al-Anam: 160', hi: 'सूरह अल-अनआम: 160' },
    quranTranslation: {
      ur: 'جو ایک نیکی لے کر آئے گا اس کے لیے اس جیسی دس نیکیاں ہیں۔',
      roman: 'Jo ek neki le kar aayega us ke liye das nekiyan hain.',
      hi: 'जो एक नेकी लाएगा उसे उसका दस गुना बदला मिलेगा।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'جس نے رمضان کے روزے رکھے پھر اس کے بعد شوال کے چھ روزے رکھے تو وہ پورے سال کے روزوں کی مانند ہے۔',
      roman: 'Jis ne Ramazan ke baad Shawwal ke chheh roze rakhe to woh poore saal ke barabar hai.',
      hi: 'रमज़ान के बाद शव्वाल के छह रोज़े रखना पूरे साल के रोज़ों के बराबर है।',
    },
    openingSher: {
      line1: { ur: 'رہِ وفا میں کبھی رک نہ جائے تیرا قدم', roman: 'Rah-e-wafa mein kabhi ruk na jaye tera qadam', hi: 'रह-ए-वफ़ा में कभी रुक न जाए तेरा क़दम' },
      line2: { ur: 'جو استقامت ملی ہے سنبھال کر رکھنا', roman: 'Jo istiqamat mili hai sambhal kar rakhna', hi: 'जो इस्तिक़ामत मिली है सँभाल कर रखना' },
    },
    openingSummary: {
      ur: 'رمضان ختم ہو گیا مگر رمضان کا رب زندہ ہے؛ شوال کے چھ روزے ہماری ایمانی استقامت کا ثبوت ہیں۔',
      roman: 'Ramazan khatm hua magar Ramazan ka Rab hamesha baaqi hai.',
      hi: 'रमज़ान के बाद भी नमाज़ और रोज़ों से रिश्ता मज़बूत रखना ज़रूरी है।',
    },
  },
  {
    id: 'jm-10-3',
    monthId: 'shawwal',
    fridayNumber: 3,
    title: {
      ur: 'نیکی پر استقامت: رمضان کے بعد مسجدیں ویران نہ ہوں',
      roman: 'Neki par Istiqamat: Ramazan ke baad Masjidein Veeran na Hon',
      hi: 'नेकी पर इस्तिक़ामत: रमज़ान के बाद भी मस्जिद आबाद रखें',
    },
    theme: {
      ur: 'ہمیشہ کا مسلمان بننا، چھوٹے مگر مستقل اعمال اور غفلت سے بچاؤ',
      roman: 'Hamesha ka musalman banna aur mustaqil nek amaal',
      hi: 'मस्जिद से हमेशा का रिश्ता और मुस्तक़िल नेकी',
    },
    quranArabic: 'إِنَّ الَّذِينَ قَالُوا رَبُّنَا اللَّهُ ثُمَّ اسْتَقَامُوا تَتَنَزَّلُ عَلَيْهِمُ الْمَلَائِكَةُ',
    quranRef: { ur: 'سورۃ فصلت: 30', roman: 'Surah Fussilat: 30', hi: 'सूरह फ़ुस्सिलत: 30' },
    quranTranslation: {
      ur: 'بے شک جنہوں نے کہا ہمارا رب اللہ ہے پھر اس پر جم گئے، ان پر فرشتے اترتے ہیں۔',
      roman: 'Beshak jinhein ne kaha hamara Rab Allah hai phir is par jam gaye.',
      hi: 'जिन्होंने कहा हमारा रब अल्लाह है और फिर उसी पर डट गए, उन पर फ़रिश्ते उतरते हैं।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'اللہ کو وہ عمل سب سے زیادہ پسند ہے جو ہمیشہ کیا جائے خواہ وہ تھوڑا ہی کیوں نہ ہو۔',
      roman: 'Allah ko woh amal pasand hai jo hamesha kiya jaye chaahe thoda hi ho.',
      hi: 'अल्लाह को वह अमल सबसे ज़्यादा पसंद है जो लगातार किया जाए।',
    },
    openingSher: {
      line1: { ur: 'عمل سے زندگی بنتی ہے جنت بھی جہنم بھی', roman: 'Amal se zindagi banti hai jannat bhi jahannam bhi', hi: 'अमल से ज़िंदगी बनती है जन्नत भी जहन्नम भी' },
      line2: { ur: 'یہ خاکی اپنی فطرت میں نہ نوری ہے نہ ناری ہے', roman: 'Yeh khaaki apni fitrat mein na noori hai na naari hai', hi: 'ये ख़ाकी अपनी फ़ितरत में न नूरी है न नारी है' },
    },
    openingSummary: {
      ur: 'جو صرف رمضان کے نمازی تھے وہ سوچیں کہ رب کی بندگی بارہ مہینوں کے لیے ہے۔',
      roman: 'Rab ki bandagi sirf ek mahine nahi balki barah mahinon ke liye hai.',
      hi: 'अल्लाह की इबादत केवल एक महीने नहीं बल्कि पूरी ज़िंदगी के लिए है।',
    },
  },
  {
    id: 'jm-10-4',
    monthId: 'shawwal',
    fridayNumber: 4,
    title: {
      ur: 'شکرگزاری اور قناعت: بے چینی اور ڈپریشن کا قرآنی علاج',
      roman: 'Shukrguzari aur Qanaat: Bechaini ka Qurani Ilaaj',
      hi: 'शुक्रगुज़ारी और क़नाअत: दिली सुकून का राज़',
    },
    theme: {
      ur: 'نعمتوں کا شکر، قناعت کی دولت اور ناشکری کے نقصانات',
      roman: 'Nematon ka shukr, qanaat ki daulat aur nashukri ke nuqsan',
      hi: 'अल्लाह की नेमतों का शुक्र और सुकून भरी ज़िंदगी',
    },
    quranArabic: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ ۖ وَلَئِن كَفَرْتُمْ إِنَّ عَذَابِي لَشَدِيدٌ',
    quranRef: { ur: 'سورۃ ابراہیم: 7', roman: 'Surah Ibrahim: 7', hi: 'सूरह इब्राहीम: 7' },
    quranTranslation: {
      ur: 'اگر تم شکر کرو گے تو میں تمہیں ضرور اور زیادہ عطا کروں گا۔',
      roman: 'Agar tum shukr karoge to main tumhein zaroor aur zyada dunga.',
      hi: 'अगर तुम शुक्र करोगे तो मैं तुम्हें और ज़्यादा अता करूँगा।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'مال و دولت میں اپنے سے نیچے والوں کو دیکھو، اس سے اللہ کی نعمتیں حقیر نہ لگیں گی۔',
      roman: 'Maal mein apne se neeche walon ko dekho taake shukr baqi rahe.',
      hi: 'दुनिया के माल में अपने से कम वालों को देखो ताकि शुक्र अदा हो।',
    },
    openingSher: {
      line1: { ur: 'دنیا میں ہوں دنیا کا طلبگار نہیں ہوں', roman: 'Duniya mein hoon duniya ka talabgaar nahin hoon', hi: 'दुनिया में हूँ दुनिया का तलबगार नहीं हूँ' },
      line2: { ur: 'بازار سے گزرا ہوں خریدار نہیں ہوں', roman: 'Baazaar se guzra hoon khareedaar nahin hoon', hi: 'बाज़ार से गुज़रा हूँ ख़रीदार नहीं हूँ' },
    },
    openingSummary: {
      ur: 'کامیاب وہ نہیں جس کے پاس سب کچھ ہے، بلکہ خوش نصیب وہ ہے جو اللہ کے دیے پر شکر گزار ہے۔',
      roman: 'Khushnaseeb woh hai jo Allah ke diye par shukrguzar ho.',
      hi: 'असली सुकून ज़्यादा माल में नहीं बल्कि शुक्र और क़नाअत में है।',
    },
  },

  // ── 11. ذوالقعدہ ──
  {
    id: 'jm-11-1',
    monthId: 'zul_qadah',
    fridayNumber: 1,
    title: {
      ur: 'ذوالقعدہ: امن و احترام والا مہینہ اور ظلم سے توبہ',
      roman: 'Zul-Qadah: Amn-o-Ehtiram wala Mahina aur Zulm se Tauba',
      hi: 'ज़ुल-क़ादा: अमन व हुरमत वाला महीना और इंसाफ़',
    },
    theme: {
      ur: 'حرمت والے مہینے کی اہمیت، جھگڑوں کا خاتمہ اور معاشرتی امن',
      roman: 'Hurmat wale mahine ki ahmiyat aur muasharti amn',
      hi: 'अमन, भाईचारे और ज़ुल्म से दूर रहने का पैग़ाम',
    },
    quranArabic: 'وَلَا تَظْلِمُوا فِيهِنَّ أَنفُسَكُمْ',
    quranRef: { ur: 'سورۃ التوبۃ: 36', roman: 'Surah At-Taubah: 36', hi: 'सूरह अत-तौबह: 36' },
    quranTranslation: {
      ur: 'پس ان حرمت والے مہینوں میں اپنی جانوں پر ظلم نہ کرو۔',
      roman: 'Pas in mahinon mein apni jaanon par zulm na karo.',
      hi: 'इन हुरमत वाले महीनों में अपने ऊपर ज़ुल्म न करो।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'ظلم سے بچو کیونکہ ظلم قیامت کے دن اندھیروں کا سبب بنے گا۔',
      roman: 'Zulm se bacho kyunki zulm qayamat ke din andheron ka sabab hoga.',
      hi: 'ज़ुल्म से बचो क्योंकि यह क़यामत के दिन अँधेरे लाएगा।',
    },
    openingSher: {
      line1: { ur: 'ان کا جو کام ہے وہ اہلِ سیاست جانیں', roman: 'Un ka jo kaam hai woh ahl-e-siyaasat jaanen', hi: 'उनका जो काम है वो अहल-ए-सियासत जानें' },
      line2: { ur: 'میرا پیغام محبت ہے جہاں تک پہنچے', roman: 'Mera paighaam muhabbat hai jahaan tak pahunche', hi: 'मेरा पैग़ाम मुहब्बत है जहाँ तक पहुँचे' },
    },
    openingSummary: {
      ur: 'اسلام سراسر امن اور انصاف کا دین ہے؛ کسی کا حق مارنا سب سے بڑا گناہ ہے۔',
      roman: 'Islam sarasar amn aur insaf ka deen hai.',
      hi: 'इस्लाम अमन और इंसाफ़ का मज़हब है।',
    },
  },
  {
    id: 'jm-11-2',
    monthId: 'zul_qadah',
    fridayNumber: 2,
    title: {
      ur: 'حجِ بیت اللہ کا شوق اور روحانی تیاری',
      roman: 'Hajj-e-Baitullah ka Shauq aur Roohani Tayyari',
      hi: 'हज-ए-बैतुल्लाह का शौक़ और रूहानी तैयारी',
    },
    theme: {
      ur: 'کعبہ کی عظمت، احرام کی مساوات اور استطاعت والوں پر حج کی فرضیت',
      roman: 'Kaaba ki azmat, ihram ki musawat aur Hajj ki farziyat',
      hi: 'काबा की अज़मत और हज की फ़ज़ीलत',
    },
    quranArabic: 'وَلِلَّهِ عَلَى النَّاسِ حِجُّ الْبَيْتِ مَنِ اسْتَطَاعَ إِلَيْهِ سَبِيلًا',
    quranRef: { ur: 'سورۃ آل عمران: 97', roman: 'Surah Aal-e-Imran: 97', hi: 'सूरह आल-ए-इमरान: 97' },
    quranTranslation: {
      ur: 'اور اللہ کے لیے لوگوں پر اس گھر کا حج فرض ہے جو اس تک پہنچنے کی طاقت رکھتا ہو۔',
      roman: 'Aur Allah ke liye us ghar ka hajj farz hai jo taqat rakhta ho.',
      hi: 'ताक़त रखने वाले हर मुसलमान पर हज फ़र्ज़ है।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'مقبول حج کا بدلہ صرف جنت ہے۔',
      roman: 'Maqbool Hajj ka badla sirf jannat hai.',
      hi: 'मक़बूल हज का बदला सिर्फ़ जन्नत है।',
    },
    openingSher: {
      line1: { ur: 'دیارِ عشق میں اپنا مقام پیدا کر', roman: 'Diyaar-e-ishq mein apna maqaam paida kar', hi: 'दयार-ए-इश्क़ में अपना मक़ाम पैदा कर' },
      line2: { ur: 'نیا زمانہ نئے صبح و شام پیدا کر', roman: 'Naya zamana naye subh-o-shaam paida kar', hi: 'नया ज़माना नए सुब्ह-ओ-शाम पैदा कर' },
    },
    openingSummary: {
      ur: 'حج محض سفر نہیں بلکہ تکبر اتار کر اللہ کی بندگی کا سفید کفن اوڑھنے کی مشق ہے۔',
      roman: 'Hajj takabbur utar kar bandagi ka libas pehenne ka naam hai.',
      hi: 'हज बराबरी और ख़ालिस बंदगी की सबसे बड़ी इबादत है।',
    },
  },
  {
    id: 'jm-11-3',
    monthId: 'zul_qadah',
    fridayNumber: 3,
    title: {
      ur: 'عدل و انصاف، امانتداری اور وعدے کی پابندی',
      roman: 'Adl-o-Insaf, Amanatdari aur Waade ki Pabandi',
      hi: 'इंसाफ़, अमानतदारी और वादे की पाबंदी',
    },
    theme: {
      ur: 'کاروباری دیانت، ناپ تول میں انصاف اور سچے مومن کی پہچان',
      roman: 'Karobari diyanat aur sache momin ki pehchan',
      hi: 'कारोबार में ईमानदारी और वादा निभाना',
    },
    quranArabic: 'إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا',
    quranRef: { ur: 'سورۃ النساء: 58', roman: 'Surah An-Nisa: 58', hi: 'सूरह अन-निसा: 58' },
    quranTranslation: {
      ur: 'بے شک اللہ تمہیں حکم دیتا ہے کہ امانتیں ان کے حق داروں کے سپرد کرو۔',
      roman: 'Beshak Allah hukm deta hai ke amanatein un ke haqdaaron ko lautao.',
      hi: 'अल्लाह हुक्म देता है कि अमानतें उनके हक़दारों को अदा करो।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'سچا اور امانتدار تاجر قیامت کے دن انبیاء، صدیقین اور شہداء کے ساتھ ہوگا۔',
      roman: 'Sacha aur amanatdar tajir qayamat mein ambiya aur shuhada ke saath hoga.',
      hi: 'ईमानदार और सच्चा व्यापारी क़यामत में नबियों और शहीदों के साथ होगा।',
    },
    openingSher: {
      line1: { ur: 'سبق پھر پڑھ صداقت کا عدالت کا شجاعت کا', roman: 'Sabaq phir padh sadaqat ka adalat ka shuja’at ka', hi: 'सबक़ फिर पढ़ सदाक़त का अदालत का शुजाअत का' },
      line2: { ur: 'لیا جائے گا تجھ سے کام دنیا کی امامت کا', roman: 'Liya jayega tujh se kaam duniya ki imamat ka', hi: 'लिया जाएगा तुझसे काम दुनिया की इमामत का' },
    },
    openingSummary: {
      ur: 'اگر مسلمان اپنے لین دین میں سچے ہو جائیں تو پورا سماج ان کا معترف ہو جائے۔',
      roman: 'Musalman len-den mein sacha ho to poora samaj izzat kare.',
      hi: 'सच्चाई और अमानतदारी ही असली इज़्ज़त और बरकत लाती है।',
    },
  },
  {
    id: 'jm-11-4',
    monthId: 'zul_qadah',
    fridayNumber: 4,
    title: {
      ur: 'خواتین کا وقار، پردہ اور گھر کی عزت کی حفاظت',
      roman: 'Khwateen ka Waqar, Parda aur Ghar ki Izzat ki Hifazat',
      hi: 'ख़वातीन की इज़्ज़त, हया और घर की हिफ़ाज़त',
    },
    theme: {
      ur: 'اسلام نے عورت کو جو عزت دی، حیا کا مفہوم اور باہمی احترام',
      roman: 'Islam mein aurat ka maqam, haya aur izzat',
      hi: 'इस्लाम में माँ, बहन और बेटी का ऊँचा मर्तबा',
    },
    quranArabic: 'وَلَهُنَّ مِثْلُ الَّذِي عَلَيْهِنَّ بِالْمَعْرُوفِ',
    quranRef: { ur: 'سورۃ البقرۃ: 228', roman: 'Surah Al-Baqarah: 228', hi: 'सूरह अल-बक़रह: 228' },
    quranTranslation: {
      ur: 'اور عورتوں کے بھی اسی طرح حقوق ہیں جس طرح ان پر معروف طریقے سے ذمہ داریاں ہیں۔',
      roman: 'Aur aurton ke bhi maaroof tareeqe se huqooq hain.',
      hi: 'औरतों के भी बराबर और सम्मानजनक हुक़ूक़ हैं।',
    },
    hadithRef: { ur: 'سنن الترمذی', roman: 'Sunan Tirmidhi', hi: 'सुनन तिर्मिज़ी' },
    hadithText: {
      ur: 'تم میں سب سے بہتر وہ ہیں جو اپنی بیویوں کے ساتھ سب سے اچھے ہیں۔',
      roman: 'Tum mein sab se behtar woh hain jo apni biwiyon ke saath achhe hain.',
      hi: 'तुम में सबसे बेहतर वह हैं जो अपने परिवार के साथ अच्छे हैं।',
    },
    openingSher: {
      line1: { ur: 'وجودِ زن سے ہے تصویرِ کائنات میں رنگ', roman: 'Wujood-e-zan se hai tasveer-e-kainat mein rang', hi: 'वजूद-ए-ज़न से है तस्वीर-ए-कायनात में रंग' },
      line2: { ur: 'اسی کے ساز سے ہے زندگی کا سوزِ دروں', roman: 'Isi ke saaz se hai zindagi ka soz-e-daroon', hi: 'इसी के साज़ से है ज़िंदगी का सोज़-ए-दरूँ' },
    },
    openingSummary: {
      ur: 'جس گھر میں خواتین کی عزت، پردے کی حفاظت اور نرمی ہو وہاں اللہ کی رحمت اترتی ہے۔',
      roman: 'Jis ghar mein izzat aur narmi ho wahan rahmat utarti hai.',
      hi: 'परिवार में इज़्ज़त और मुहब्बत ही सुकून की बुनियाद है।',
    },
  },

  // ── 12. ذوالحجہ ──
  {
    id: 'jm-12-1',
    monthId: 'zul_hijjah',
    fridayNumber: 1,
    title: {
      ur: 'عشرۂ ذوالحجہ: دنیا کے سب سے عظیم اور بابرکت دس دن',
      roman: 'Ashra-e-Zul-Hijjah: Duniya ke Sab se Azeem Das Din',
      hi: 'अशरा-ए-ज़ुल-हिज्जा: साल के सबसे मुबारक दस दिन',
    },
    theme: {
      ur: 'پہلے دس دنوں کی قسم، تکبیر و تہلیل اور نفلی روزوں کی برکت',
      roman: 'Pehle das dinon ki qasam, takbeer aur rozon ki barkat',
      hi: 'पहले दस दिनों की फ़ज़ीलत, ज़िक्र और रोज़ों का सवाब',
    },
    quranArabic: 'وَالْفَجْرِ ۝ وَلَيَالٍ عَشْرٍ',
    quranRef: { ur: 'سورۃ الفجر: 1–2', roman: 'Surah Al-Fajr: 1–2', hi: 'सूरह अल-फ़ज्र: 1–2' },
    quranTranslation: {
      ur: 'قسم ہے فجر کی اور قسم ہے دس مبارک راتوں کی۔',
      roman: 'Qasam hai fajr ki aur das mubarak raaton ki.',
      hi: 'क़सम है फ़ज्र की और दस मुबारक रातों की।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'ان دس دنوں کے نیک عمل سے بڑھ کر اللہ کو کسی اور دن کا عمل محبوب نہیں۔',
      roman: 'In das dinon ke nek amal se badh kar Allah ko koi amal mehboob nahi.',
      hi: 'इन दस दिनों की नेकियाँ अल्लाह को सबसे ज़्यादा प्यारी हैं।',
    },
    openingSher: {
      line1: { ur: 'لبوں پہ آج تکبیروں کی گونج ہے باقی', roman: 'Labon pe aaj takbeeron ki goonj hai baqi', hi: 'लबों पे आज तकबीरों की गूँज है बाक़ी' },
      line2: { ur: 'خلیل و ذبیح کی سنت کی موج ہے باقی', roman: 'Khaleel-o-Zabeeh ki sunnat ki mauj hai baqi', hi: 'ख़लील व ज़बीह की सुन्नत अभी ज़िंदा है' },
    },
    openingSummary: {
      ur: 'ذوالحجہ کے یہ دس دن رمضان کے آخری عشرے کی طرح غنیمت ہیں؛ ذکر، تکبیر اور صدقہ بڑھائیے۔',
      roman: 'Zul-Hijjah ke das din ibadat ke liye sunehra mauqa hain.',
      hi: 'इन दस मुबारक दिनों में ज़िक्र, तिलावत और नेकी खूब बढ़ाएँ।',
    },
  },
  {
    id: 'jm-12-2',
    monthId: 'zul_hijjah',
    fridayNumber: 2,
    title: {
      ur: 'یومِ عرفہ اور خطبۂ حجۃ الوداع کا عالمگیر پیغام',
      roman: 'Yaum-e-Arafah aur Khutba-e-Hajjat-ul-Wida ka Paigham',
      hi: 'यौम-ए-अरफ़ा और हज्जतुल विदा का आलमी पैग़ाम',
    },
    theme: {
      ur: 'تکمیلِ دین، انسانی حقوق کا چارٹر اور عرفہ کے روزے کی فضیلت',
      roman: 'Takmeel-e-deen, insani huqooq aur Arafa ke roze ki fazeelat',
      hi: 'हज्जतुल विदा का इंसानी हुक़ूक़ पैग़ाम और अरफ़ा का रोज़ा',
    },
    quranArabic: 'الْيَوْمَ أَكْمَلْتُ لَكُمْ دِينَكُمْ وَأَتْمَمْتُ عَلَيْكُمْ نِعْمَتِي',
    quranRef: { ur: 'سورۃ المائدۃ: 3', roman: 'Surah Al-Maidah: 3', hi: 'सूरह अल-माइदह: 3' },
    quranTranslation: {
      ur: 'آج میں نے تمہارے لیے تمہارا دین مکمل کر دیا اور تم پر اپنی نعمت پوری کر دی۔',
      roman: 'Aaj maine tumhare liye tumhara deen mukammal kar diya.',
      hi: 'आज मैंने तुम्हारे लिए तुम्हारा दीन मुकम्मल कर दिया।',
    },
    hadithRef: { ur: 'صحیح مسلم', roman: 'Sahih Muslim', hi: 'सहीह मुस्लिम' },
    hadithText: {
      ur: 'مجھے امید ہے کہ عرفہ کا روزہ پچھلے ایک سال اور آنے والے ایک سال کے گناہوں کا کفارہ ہے۔',
      roman: 'Arafah ka roza pichhle aur aane wale saal ke gunahon ka kaffara hai.',
      hi: 'अरफ़ा का रोज़ा पिछले और अगले एक साल के गुनाहों का कफ़्फ़ारा है।',
    },
    openingSher: {
      line1: { ur: 'ایک ہی صف میں کھڑے ہو گئے محمود و ایاز', roman: 'Ek hi saf mein khade ho gaye Mahmood-o-Ayaz', hi: 'एक ही सफ़ में खड़े हो गए महमूद-ओ-अयाज़' },
      line2: { ur: 'نہ کوئی بندہ رہا اور نہ کوئی بندہ نواز', roman: 'Na koi banda raha aur na koi banda-nawaz', hi: 'न कोई बंदा रहा और न कोई बंदा-नवाज़' },
    },
    openingSummary: {
      ur: 'میدانِ عرفات میں نبی ﷺ نے نسل، رنگ اور امیری غریبی کی تمام دیواریں گرا دی تھیں۔',
      roman: 'Arafat mein Nabi SAW ne tamam insani barabari ka elan farmaya.',
      hi: 'मैदान-ए-अरफ़ात का ख़ुत्बा पूरी इंसानियत के लिए बराबरी का दर्स है।',
    },
  },
  {
    id: 'jm-12-3',
    monthId: 'zul_hijjah',
    fridayNumber: 3,
    title: {
      ur: 'عید الاضحیٰ اور سنتِ ابراہیمیؑ: اطاعت و تسلیم کی معراج',
      roman: 'Eid-ul-Azha aur Sunnat-e-Ibrahimi: Ita’at o Tasleem ki Meraj',
      hi: 'ईद-उल-अज़्हा और सुन्नत-ए-इब्राहीमी: क़ुर्बानी की रूह',
    },
    theme: {
      ur: 'ابراہیمؑ و اسماعیلؑ کی قربانی، خلوصِ نیت اور غریبوں کا حصہ',
      roman: 'Ibrahim o Ismail AS ki qurbani aur khuloos-e-niyat',
      hi: 'क़ुर्बानी में तक़वा और ज़रूरतमंदों का ख़याल',
    },
    quranArabic: 'لَن يَنَالَ اللَّهَ لُحُومُهَا وَلَا دِمَاؤُهَا وَلَٰكِن يَنَالُهُ التَّقْوَىٰ مِنكُمْ',
    quranRef: { ur: 'سورۃ الحج: 37', roman: 'Surah Al-Hajj: 37', hi: 'सूरह अल-हज: 37' },
    quranTranslation: {
      ur: 'اللہ کو نہ ان کے گوشت پہنچتے ہیں اور نہ خون، بلکہ اسے تمہارے دلوں کا تقویٰ پہنچتا ہے۔',
      roman: 'Allah ko na gosht pahunchte hain na khoon, balki tumhara taqwa pahunchta hai.',
      hi: 'अल्लाह को न गोश्त पहुँचता है न ख़ून, बल्कि तुम्हारा तक़वा पहुँचता है।',
    },
    hadithRef: { ur: 'سنن الترمذی', roman: 'Sunan Tirmidhi', hi: 'सुनन तिर्मिज़ी' },
    hadithText: {
      ur: 'قربانی کے دنوں میں اللہ کو سب سے پسندیدہ عمل قربانی کا خون بہانا ہے، اور ہر بال کے بدلے نیکی ملتی ہے۔',
      roman: 'Qurbani ke har baal ke badle ek neki likhi jaati hai.',
      hi: 'क़ुर्बानी के जानवर के हर बाल के बदले एक नेकी मिलती है।',
    },
    openingSher: {
      line1: { ur: 'آج بھی ہو جو براہیم کا ایماں پیدا', roman: 'Aaj bhi ho jo Baraahim ka imaan paida', hi: 'आज भी हो जो बराहीम का ईमाँ पैदा' },
      line2: { ur: 'آگ کر سکتی ہے اندازِ گلستاں پیدا', roman: 'Aag kar sakti hai andaaz-e-gulsitaan paida', hi: 'आग कर सकती है अंदाज़-ए-गुलसिताँ पैदा' },
    },
    openingSummary: {
      ur: 'قربانی صرف جانور ذبح کرنا نہیں بلکہ اپنی انا، ضد اور خواہشات کو رب کے حکم پر قربان کرنا ہے۔',
      roman: 'Qurbani apni ana aur khwahishat ko Rab par qurban karne ka naam hai.',
      hi: 'क़ुर्बानी अपने अहंकार को छोड़कर अल्लाह के हुक्म के आगे झुकने का नाम है।',
    },
  },
  {
    id: 'jm-12-4',
    monthId: 'zul_hijjah',
    fridayNumber: 4,
    title: {
      ur: 'سال کا اختتام: زندگی کا احتساب اور اچھا خاتمہ بالخیر',
      roman: 'Saal ka Ikhtitam: Zindagi ka Ehtisab aur Khatima-bil-Khair',
      hi: 'साल का आख़िरी जुमा: ज़िंदगी का हिसाब और दुआ-ए-ख़ैर',
    },
    theme: {
      ur: 'بارہ مہینوں کا جائزہ، حقوق العباد کی معافی اور ایمان پر خاتمے کی دعا',
      roman: '12 mahinon ka jaiza, huqooq-ul-ibad aur khatima-bil-khair ki dua',
      hi: 'पूरे साल का जायज़ा, माफ़ी और अच्छे अंजाम की दुआ',
    },
    quranArabic: 'وَتَزَوَّدُوا فَإِنَّ خَيْرَ الزَّادِ التَّقْوَىٰ',
    quranRef: { ur: 'سورۃ البقرۃ: 197', roman: 'Surah Al-Baqarah: 197', hi: 'सूरह अल-बक़रह: 197' },
    quranTranslation: {
      ur: 'اور سفر کا سامان ساتھ رکھو کہ بے شک بہترین زادِ راہ تقویٰ ہے۔',
      roman: 'Aur behtareen zaad-e-raah taqwa hai.',
      hi: 'सफ़र का सामान रखो, बेशक सबसे बेहतर सामान तक़वा है।',
    },
    hadithRef: { ur: 'صحیح البخاری', roman: 'Sahih Bukhari', hi: 'सहीह बुख़ारी' },
    hadithText: {
      ur: 'اعمال کا اعتبار خاتمے پر ہوتا ہے۔',
      roman: 'Amaal ka aitbaar khatime par hota hai.',
      hi: 'आमाल का एतबार आख़िरी अंजाम पर होता है।',
    },
    openingSher: {
      line1: { ur: 'عمرِ دراز مانگ کے لائے تھے چار دن', roman: 'Umr-e-daraaz maang ke laaye the chaar din', hi: 'उम्र-ए-दराज़ माँग के लाए थे चार दिन' },
      line2: { ur: 'دو آرزو میں کٹ گئے دو انتظار میں', roman: 'Do aarzoo mein kat gaye do intezaar mein', hi: 'दो आरज़ू में कट गए दो इंतज़ार में' },
    },
    openingSummary: {
      ur: 'ایک اور ہجری سال رخصت ہو رہا ہے؛ آئیں رب کے حضور توبہ اور حقوق العباد کی معافی مانگ کر اگلے سال میں قدم رکھیں۔',
      roman: 'Ek aur Hijri saal rukhsat ho raha hai; tauba aur maafi ke saath naye saal ka aaghaz karein.',
      hi: 'एक और साल विदा हो रहा है; तौबा और अच्छी नियतों से नए साल की शुरुआत करें।',
    },
  },
];
