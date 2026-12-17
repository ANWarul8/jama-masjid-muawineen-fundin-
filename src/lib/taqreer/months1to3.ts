import { TaqreerSpeech } from './types';

export const TAQREER_MONTHS_1_TO_3: TaqreerSpeech[] = [
  // =========================================================================
  // 01. MUHARRAM-UL-HARAM (3 Spirited 5-7 Minute Speeches)
  // =========================================================================
  {
    id: 'muharram-1',
    monthId: 'muharram',
    orderInMonth: 1,
    title: {
      ur: 'نیا اسلامی سال، ہجرت کا پیغام اور محاسبۂ نفس',
      roman: 'Naya Islami Saal, Hijrat ka Paigham aur Muhasaba-e-Nafs',
      hi: 'नया इस्लामी साल, हिजरत का पैग़ाम और मुहासबा-ए-नफ़्स',
    },
    occasion: {
      ur: 'محرم الحرام کا پہلا جمعہ · آغازِ سالِ ہجری اور بیداریِ ایمان',
      roman: 'Muharram-ul-Haram ka Pehla Juma · Aaghaz-e-Saal-e-Hijri aur Bedari-e-Imaan',
      hi: 'मुहर्रम-उल-हराम का पहला जुमा · आग़ाज़-ए-साल-ए-हिजरी और बेदारी-ए-ईमान',
    },
    quran: {
      arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَلْتَنظُرْ نَفْسٌ مَّا قَدَّمَتْ لِغَدٍ ۖ وَاتَّقُوا اللَّهَ ۚ إِنَّ اللَّهَ خَبِيرٌ بِمَا تَعْمَلُونَ',
      reference: {
        ur: 'سورۃ الحشر، آیت 18',
        roman: 'Surah Al-Hashr, Ayat 18',
        hi: 'सूरह अल-हश्र, आयत 18',
      },
      translation: {
        ur: 'اے ایمان والو! اللہ سے ڈرتے رہو، اور ہر شخص یہ دیکھے کہ اس نے کل (قیامت) کے لیے آگے کیا بھیجا ہے، اور اللہ سے ڈرتے رہو، بے شک اللہ تمہارے تمام اعمال سے خوب باخبر ہے۔',
        roman: 'Ae imaan walo! Allah se darte raho, aur har shakhs yeh dekhe ke usne kal (qiyamat) ke liye aage kya bheja hai, aur Allah se darte raho, beshak Allah tumhare tamam amaal se khoob ba-khabar hai.',
        hi: 'ऐ ईमान वालो! अल्लाह से डरते रहो, और हर शख़्स यह देखे कि उसने कल (क़ियामत) के लिए आगे क्या भेजा है, और अल्लाह से डरते रहो, बेशक अल्लाह तुम्हारे तमाम आमाल से ख़ूब बाख़बर है।',
      },
    },
    openingShers: [
      {
        line1: {
          ur: 'غفلت کی نیند چھوڑ کے بیدار ہو ذرا',
          roman: 'Ghaflat ki neend chhod ke bedar ho zara',
          hi: 'ग़फ़लत की नींद छोड़के बेदार हो ज़रा',
        },
        line2: {
          ur: 'گزرا ہے ایک سال، خبردار ہو ذرا',
          roman: 'Guzra hai ek saal, khabardaar ho zara',
          hi: 'गुज़रा है एक साल, ख़बरदार हो ज़रा',
        },
      },
      {
        line1: {
          ur: 'ہجرت کا درس یہ ہے کہ باطل کو چھوڑ دے',
          roman: 'Hijrat ka dars yeh hai ke batil ko chhod de',
          hi: 'हिजरत का दर्स यह है कि बातिल को छोड़ दे',
        },
        line2: {
          ur: 'ہر رشتۂ گناہ کو تو آج توڑ دے',
          roman: 'Har rishta-e-gunah ko tu aaj tod de',
          hi: 'हर रिश्ता-ए-गुनाह को तू आज तोड़ दे',
        },
      },
    ],
    opening: {
      ur: 'معزز بزرگو، نوجوانانِ ملت اور میرے ایمانی بھائیو! السلام علیکم ورحمۃ اللہ وبرکاتہ۔ آج محرم الحرام کا چاند ہمیں صرف تاریخ بدلنے کی خبر نہیں دے رہا، بلکہ یہ ہماری روح کو جھنجھوڑ کر پکار رہا ہے کہ اے ابنِ آدم! تیری قیمتی عمر کا ایک پورا سال برف کی طرح پگھل کر ختم ہو گیا ہے، اب بھی جاگ جا اور اپنے رب کی طرف پلٹ آ!',
      roman: 'Muazzaz buzurgo, naujawanan-e-millat aur mere imaani bhaiyo! Assalamu Alaikum wa Rahmatullahi wa Barakatuh. Aaj Muharram-ul-Haram ka chaand humein sirf tareekh badalne ki khabar nahi de raha, balki yeh hamari rooh ko jhanjhod kar pukar raha hai ke ae Ibn-e-Aadam! Teri qeemti umr ka ek poora saal barf ki tarah pighal kar khatm ho gaya hai, ab bhi jaag ja aur apne Rab ki taraf palat aa!',
      hi: 'मुअज़्ज़ज़ बुज़ुर्गो, नौजवानान-ए-मिल्लत और मेरे ईमानी भाइयो! अस्सलामु अलैकुम व रहमतुल्लाहि व बरकातुहू। आज मुहर्रम-उल-हराम का चाँद हमें सिर्फ़ तारीख़ बदलने की ख़बर नहीं दे रहा, बल्कि यह हमारी रूह को झंझोड़कर पुकार रहा है कि ऐ इब्न-ए-आदम! तेरी क़ीमती उम्र का एक पूरा साल बर्फ़ की तरह पिघलकर ख़त्म हो गया है, अब भी जाग जा और अपने रब की तरफ़ पलट आ!',
    },
    paragraphs: [
      {
        ur: 'سامعینِ کرام! دنیا کی قومیں نئے سال کا آغاز شور شرابے، ناچ گانے اور غفلت کے طوفان میں کرتی ہیں، مگر امتِ محمدیہ ﷺ کا نیا سال محرم الحرام کی عظمت، قربانی اور ہجرت کی لازوال یاد سے شروع ہوتا ہے۔ امیر المؤمنین حضرت عمر فاروقؓ نے اسلامی کیلنڈر کی بنیاد کسی بادشاہ کی تاج پوشی پر نہیں، بلکہ رسول اللہ ﷺ کی اس عظیم ہجرت پر رکھی جس نے دنیا کا نقشہ بدل دیا اور باطل کے ایوانوں میں زلزلہ برپا کر دیا۔',
        roman: 'Samieen-e-kiram! Duniya ki qaumein naye saal ka aaghaz shor-sharabe, naach-gaane aur ghaflat ke toofan mein karti hain, magar ummat-e-Muhammadiya (SAW) ka naya saal Muharram-ul-Haram ki azmat, qurbani aur hijrat ki la-zawal yaad se shuru hota hai. Ameer-ul-Momineen Hazrat Umar Farooq (RA) ne Islami calendar ki buniyad kisi badshah ki taaj-poshi par nahi, balki Rasoolullah (SAW) ki us azeem hijrat par rakhi jisne duniya ka naqsha badal diya aur batil ke aiwanon mein zalzala barpa kar diya.',
        hi: 'सामईन-ए-किराम! दुनिया की क़ौमें नए साल का आग़ाज़ शोर-शराबे, नाच-गाने और ग़फ़लत के तूफ़ान में करती हैं, मगर उम्मत-ए-मुहम्मदिया ﷺ का नया साल मुहर्रम-उल-हराम की अज़मत, क़ुर्बानी और हिजरत की लाज़वाल याद से शुरू होता है। अमीरुल-मोमिनीन हज़रत उमर फ़ारूक़ (रज़ि.) ने इस्लामी कैलेंडर की बुनियाद किसी बादशाह की ताजपोशी पर नहीं, बल्कि रसूलुल्लाह ﷺ की उस अज़ीम हिजरत पर रखी जिसने दुनिया का नक़्शा बदल दिया और बातिल के ऐवानों में ज़लज़ला बरपा कर दिया।',
      },
      {
        ur: 'ذرا تصور کیجیے! مکہ کی تپتی زمین، دشمنوں کی ننگی تلواریں، گھر بار اور کاروبار کی قربانی—مگر صحابہ کرامؓ نے اللہ اور اس کے رسول ﷺ کی خاطر اپنا سب کچھ لٹا دیا۔ کیوں؟ اس لیے کہ ایمان کا سودا دنیا کی راحتوں سے بہت بلند ہوتا ہے۔ ہجرت ہمیں یہ جرات دیتی ہے کہ حق کے راستے میں چاہے کتنی ہی کٹھن آندھیاں آئیں، مومن کبھی گھٹنے نہیں ٹیکتا بلکہ توکل کے پرچم کے ساتھ آگے بڑھتا ہے۔',
        roman: 'Zara tasawwur kijiye! Makkah ki tapti zameen, dushmanon ki nangi talwarein, ghar-baar aur karobar ki qurbani—magar Sahaba-e-Kiram (RA) ne Allah aur Uske Rasool (SAW) ki khatir apna sab kuch luta diya. Kyun? Is liye ke imaan ka sauda duniya ki rahaton se bahut buland hota hai. Hijrat humein yeh jurrat deti hai ke haq ke raaste mein chahe kitni hi kathin aandhiyan aayein, momin kabhi ghutne nahi tekta balki tawakkul ke parcham ke saath aage badhta hai.',
        hi: 'ज़रा तसव्वुर कीजिए! मक्का की तपती ज़मीन, दुश्मनों की नंगी तलवारें, घर-बार और कारोबार की क़ुर्बानी—मगर सहाबा-ए-किराम (रज़ि.) ने अल्लाह और उसके रसूल ﷺ की ख़ातिर अपना सब कुछ लुटा दिया। क्यों? इसलिए कि ईमान का सौदा दुनिया की राहतों से बहुत बुलंद होता है। हिजरत हमें यह जुर्रत देती है कि हक़ के रास्ते में चाहे कितनी ही कठिन आँधियाँ आएँ, मोमिन कभी घुटने नहीं टेकता बल्कि तवक्कुल के परचम के साथ आगे बढ़ता है।',
      },
      {
        ur: 'میرے بھائیو! آج ہمیں مکہ سے مدینہ کی جغرافیائی ہجرت نہیں کرنی، بلکہ آج سب سے بڑی ہجرت اپنے نفس کی اصلاح اور گناہوں سے دوری کی ہجرت ہے۔ جس طرح ایک تاجر سال کے اختتام پر اپنا کھاتہ کھول کر نفع اور نقصان کا حساب کرتا ہے، اسی طرح آج محرم کے آغاز پر ہر مومن کو اپنے ضمیر کے کٹہرے میں کھڑا ہو کر خود سے سوال کرنا ہوگا کہ پچھلے بارہ مہینوں میں کتنی نمازیں ضائع ہوئیں، کتنی بار زبان سے جھوٹ اور غیبت نکلی، اور آخرت کی تیاری کے لیے ہم نے کیا جمع کیا؟',
        roman: 'Mere bhaiyo! Aaj humein Makkah se Madinah ki jughrafiyai hijrat nahi karni, balki aaj sab se badi hijrat apne nafs ki islah aur gunahon se doori ki hijrat hai. Jis tarah ek tajir saal ke ikhtitam par apna khata khol kar nafa aur nuqsan ka hisab karta hai, usi tarah aaj Muharram ke aaghaz par har momin ko apne zameer ke kathere mein khada ho kar khud se sawal karna hoga ke pichle barah mahinon mein kitni namazein zaya huin, kitni baar zaban se jhoot aur gheebat nikli, aur aakhirat ki tayyari ke liye humne kya jama kiya?',
        hi: 'मेरे भाइयो! आज हमें मक्का से मदीना की जुग़राफ़ियाई हिजरत नहीं करनी, बल्कि आज सबसे बड़ी हिजरत अपने नफ़्स की इस्लाह और गुनाहों से दूरी की हिजरत है। जिस तरह एक ताजिर साल के इख़्तिताम पर अपना खाता खोलकर नफ़ा और नुक़सान का हिसाब करता है, उसी तरह आज मुहर्रम के आग़ाज़ पर हर मोमिन को अपने ज़मीर के कठघरे में खड़े होकर ख़ुद से सवाल करना होगा कि पिछले बारह महीनों में कितनी नमाज़ें ज़ाया हुईं, कितनी बार ज़बान से झूठ और ग़ीबत निकली, और आख़िरत की तैयारी के लिए हमने क्या जमा किया?',
      },
      {
        ur: 'میرے عزیزو! یہ حدیث ہمیں واضح راستہ دکھاتی ہے کہ سچا مہاجر وہ ہے جو اللہ کی نافرمانی کو چھوڑ دے۔ اگر آج ایک نوجوان بے حیائی اور موبائل کے غلط استعمال کو چھوڑ کر پاکیزگی کی طرف لوٹ آئے، اگر ایک تاجر ملاوٹ اور جھوٹ کو چھوڑ کر دیانتداری اختیار کر لے، اور اگر ایک گھرانہ غفلت کو چھوڑ کر تلاوتِ قرآن اور نماز سے آباد ہو جائے، تو یقین جانیے یہی اس دور کی سب سے عظیم ہجرت ہے۔',
        roman: 'Mere azizo! Yeh hadith humein wazeh raasta dikhati hai ke sacha muhajir woh hai jo Allah ki nafarmani ko chhod de. Agar aaj ek naujawan behayai aur mobile ke ghalat istemal ko chhod kar pakeezgi ki taraf laut aaye, agar ek tajir milawat aur jhoot ko chhod kar diyanatdari ikhtiyar kar le, aur agar ek gharana ghaflat ko chhod kar tilawat-e-Quran aur namaz se aabad ho jaaye, to yaqeen janiye yahi is daur ki sab se azeem hijrat hai.',
        hi: 'मेरे अज़ीज़ो! यह हदीस हमें वाज़ेह रास्ता दिखाती है कि सच्चा मुहाजिर वह है जो अल्लाह की नाफ़रमानी को छोड़ दे। अगर आज एक नौजवान बेहयाई और मोबाइल के ग़लत इस्तेमाल को छोड़कर पाकीज़गी की तरफ़ लौट आए, अगर एक ताजिर मिलावट और झूठ को छोड़कर दयानतदारी इख़्तियार कर ले, और अगर एक घराना ग़फ़लत को छोड़कर तिलावत-ए-क़ुरआन और नमाज़ से आबाद हो जाए, तो यक़ीन जानिए यही इस दौर की सबसे अज़ीम हिजरत है।',
      },
      {
        ur: 'یاد رکھیے! وقت کی تلوار کسی کا انتظار نہیں کرتی۔ آج ہمارے ہاتھ میں سانسوں کی مہلت ہے، کل یہی سانسیں تھم جائیں گی اور صرف ہمارے اعمال قبر کے اندھیرے میں ہمارے ساتھی بنیں گے۔ آئیے محرم الحرام کے اس بابرکت مہینے میں پرانی خطاؤں پر سچی ندامت کے آنسو بہائیں اور نئے اسلامی سال کو تقویٰ، اخلاص، والدین کی خدمت اور امت کی بھلائی کے عزم کے ساتھ شروع کریں۔',
        roman: 'Yaad rakhiye! Waqt ki talwar kisi ka intezar nahi karti. Aaj hamare haath mein saanson ki mohlat hai, kal yahi saansein tham jaayengi aur sirf hamare amaal qabr ke andhere mein hamare saathi banenge. Aaiye Muharram-ul-Haram ke is ba-barkat mahine mein purani khataon par sachi nadamat ke aansu bahayein aur naye Islami saal ko taqwa, ikhlas, walidain ki khidmat aur ummat ki bhalai ke azm ke saath shuru karein.',
        hi: 'याद रखिए! वक़्त की तलवार किसी का इंतज़ार नहीं करती। आज हमारे हाथ में साँसों की मोहलत है, कल यही साँसें थम जाएँगी और सिर्फ़ हमारे आमाल क़ब्र के अंधेरे में हमारे साथी बनेंगे। आइए मुहर्रम-उल-हराम के इस बा-बरकत महीने में पुरानी ख़ताओं पर सच्ची नदामत के आँसू बहाएँ और नए इस्लामी साल को तक़वा, इख़्लास, वालिदैन की ख़िदमत और उम्मत की भलाई के अज़्म के साथ शुरू करें।',
      },
    ],
    midSher: {
      line1: {
        ur: 'حساب اپنا کر لے حساب آنے سے پہلے',
        roman: 'Hisab apna kar le hisab aane se pehle',
        hi: 'हिसाब अपना कर ले हिसाब आने से पहले',
      },
      line2: {
        ur: 'سنبھل جا اے غافل، عذاب آنے سے پہلے',
        roman: 'Sambhal ja ae ghafil, azaab aane se pehle',
        hi: 'सँभल जा ऐ ग़ाफ़िल, अज़ाब आने से पहले',
      },
    },
    hadith: {
      reference: {
        ur: 'صحیح البخاری، کتاب الایمان، حدیث 10',
        roman: 'Sahih Al-Bukhari, Kitab-ul-Iman, Hadith 10',
        hi: 'सहीह अल-बुख़ारी, किताब-उल-ईमान, हदीस 10',
      },
      text: {
        ur: 'رسول اللہ ﷺ نے فرمایا: کامل مسلمان وہ ہے جس کی زبان اور ہاتھ سے دوسرے مسلمان محفوظ رہیں، اور حقیقی مہاجر وہ ہے جو ان تمام کاموں کو چھوڑ دے جن سے اللہ تعالیٰ نے منع فرمایا ہے۔',
        roman: 'Rasoolullah (SAW) ne farmaya: Kamil Musalman woh hai jiski zaban aur haath se doosre Musalman mehfooz rahein, aur haqeeqi muhajir woh hai jo un tamam kaamon ko chhod de jin se Allah Taala ne mana farmaya hai.',
        hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: कामिल मुसलमान वह है जिसकी ज़बान और हाथ से दूसरे मुसलमान महफ़ूज़ रहें, और हक़ीक़ी मुहाजिर वह है जो उन तमाम कामों को छोड़ दे जिनसे अल्लाह तआला ने मना फ़रमाया है।',
      },
    },
    takeaway: {
      ur: 'آج کا عملی عہد: آج رات سونے سے پہلے تنہائی میں اپنے پچھلے سال کا محاسبہ کریں، ہر چھوڑے ہوئے فرض پر سچی توبہ کریں، اور نئے ہجری سال میں پانچ وقت باجماعت نماز اور روزانہ تلاوتِ قرآن کا پختہ عہد باندھ لیں۔',
      roman: 'Aaj ka amali ahad: Aaj raat sone se pehle tanhai mein apne pichle saal ka muhasaba karein, har chhode hue farz par sachi tauba karein, aur naye Hijri saal mein paanch waqt ba-jamaat namaz aur rozana tilawat-e-Quran ka pukhta ahad baandh lein.',
      hi: 'आज का अमली अहद: आज रात सोने से पहले तन्हाई में अपने पिछले साल का मुहासबा करें, हर छोड़े हुए फ़र्ज़ पर सच्ची तौबा करें, और नए हिजरी साल में पाँच वक़्त बा-जमाअत नमाज़ और रोज़ाना तिलावत-ए-क़ुरआन का पुख़्ता अहद बाँध लें।',
    },
    dua: {
      ur: 'اے اللہ! اس نئے اسلامی سال کو ہمارے لیے، ہمارے اہلِ خانہ کے لیے اور پوری امتِ مسلمہ کے لیے امن، ایمان، برکت اور ہدایت کا سال بنا دے۔ ہمارے پچھلے گناہوں کو معاف فرما، ہمیں گناہوں سے سچی ہجرت نصیب فرما اور ہمارا خاتمہ ایمان پر فرما۔ آمین یا رب العالمین۔',
      roman: 'Ae Allah! Is naye Islami saal ko hamare liye, hamare ahl-e-khana ke liye aur poori ummat-e-muslima ke liye amn, imaan, barkat aur hidayat ka saal bana de. Hamare pichle gunahon ko maaf farma, humein gunahon se sachi hijrat naseeb farma aur hamara khatima imaan par farma. Aameen Ya Rabbal Aalameen.',
      hi: 'ऐ अल्लाह! इस नए इस्लामी साल को हमारे लिए, हमारे अहल-ए-ख़ाना के लिए और पूरी उम्मत-ए-मुस्लिमा के लिए अमन, ईमान, बरकत और हिदायत का साल बना दे। हमारे पिछले गुनाहों को माफ़ फ़रमा, हमें गुनाहों से सच्ची हिजरत नसीब फ़रमा और हमारा ख़ातिमा ईमान पर फ़रमा। आमीन या रब्बल आलमीन।',
    },
  },
  {
    id: 'muharram-2',
    monthId: 'muharram',
    orderInMonth: 2,
    title: {
      ur: 'یومِ عاشوراء کی عظمت، روزہ اور شکرِ الٰہی',
      roman: 'Yaum-e-Ashura ki Azmat, Roza aur Shukr-e-Ilahi',
      hi: 'यौम-ए-आशूरा की अज़मत, रोज़ा और शुक्र-ए-इलाही',
    },
    occasion: {
      ur: 'دس محرم الحرام · یومِ عاشوراء کے فضائل اور مسنون اعمال',
      roman: 'Das Muharram-ul-Haram · Yaum-e-Ashura ke Fazail aur Masnoon Amaal',
      hi: 'दस मुहर्रम-उल-हराम · यौम-ए-आशूरा के फ़ज़ाइल और मसनून आमाल',
    },
    quran: {
      arabic: 'وَإِذْ فَرَقْنَا بِكُمُ الْبَحْرَ فَأَنجَيْنَاكُمْ وَأَغْرَقْنَا آلَ فِرْعَوْنَ وَأَنتُمْ تَنظُرُونَ',
      reference: {
        ur: 'سورۃ البقرہ، آیت 50',
        roman: 'Surah Al-Baqarah, Ayat 50',
        hi: 'सूरह अल-बक़रा, आयत 50',
      },
      translation: {
        ur: 'اور یاد کرو جب ہم نے تمہارے لیے دریا کو پھاڑ دیا، پس ہم نے تمہیں نجات دی اور فرعون والوں کو غرق کر دیا اور تم دیکھ رہے تھے۔',
        roman: 'Aur yaad karo jab Humne tumhare liye dariya ko phaad diya, pas Humne tumhein najaat di aur Firaun walon ko gharq kar diya aur tum dekh rahe the.',
        hi: 'और याद करो जब हमने तुम्हारे लिए दरिया को फाड़ दिया, पस हमने तुम्हें नजात दी और फ़िरऔन वालों को ग़र्क़ कर दिया और तुम देख रहे थे।',
      },
    },
    openingShers: [
      {
        line1: {
          ur: 'جب ظلم کی طغیانی حد سے گزر گئی',
          roman: 'Jab zulm ki tughyani had se guzar gayi',
          hi: 'जब ज़ुल्म की तुग़यानी हद से गुज़र गई',
        },
        line2: {
          ur: 'دریا چیر کر حق کی نصرت اتر گئی',
          roman: 'Dariya cheer kar haq ki nusrat utar gayi',
          hi: 'दरिया चीर कर हक़ की नुसरत उतर गई',
        },
      },
      {
        line1: {
          ur: 'فرعون ڈوب جاتا ہے ہر دور میں یونہی',
          roman: 'Firaun doob jata hai har daur mein yunhi',
          hi: 'फ़िरऔन डूब जाता है हर दौर में यूँही',
        },
        line2: {
          ur: 'موسیٰ کا قافلہ تو ہمیشہ امر رہا',
          roman: 'Moosa ka qafila to hamesha amar raha',
          hi: 'मूसा का क़ाफ़िला तो हमेशा अमर रहा',
        },
      },
    ],
    opening: {
      ur: 'معزز بزرگو، عزیز بھائیو اور دین کے شیدائیو! السلام علیکم ورحمۃ اللہ وبرکاتہ۔ تاریخِ انسانیت میں کچھ دن ایسے ہوتے ہیں جن کی گونج صدیوں بعد بھی ایمان والوں کے دلوں کو گرما دیتی ہے۔ دس محرم الحرام یعنی یومِ عاشوراء وہی عظیم دن ہے جب اللہ رب العزت نے تکبر کے بت فرعون کو سمندر کی موجوں میں غرق کیا اور حق کے علمبردار حضرت موسیٰؑ کو شاندار فتح عطا فرمائی!',
      roman: 'Muazzaz buzurgo, aziz bhaiyo aur deen ke shaidaiyo! Assalamu Alaikum wa Rahmatullahi wa Barakatuh. Tareekh-e-insaniyat mein kuch din aise hote hain jinki goonj sadiyon baad bhi imaan walon ke dilon ko garma deti hai. Das Muharram-ul-Haram yaani Yaum-e-Ashura wahi azeem din hai jab Allah Rabbul Izzat ne takabbur ke but Firaun ko samandar ki maujon mein gharq kiya aur haq ke alambardar Hazrat Moosa (AS) ko shandaar fatah ata farmayi!',
      hi: 'मुअज़्ज़ज़ बुज़ुर्गो, अज़ीज़ भाइयो और दीन के शैदाइयो! अस्सलामु अलैकुम व रहमतुल्लाहि व बरकातुहू। तारीख़-ए-इंसानियत में कुछ दिन ऐसे होते हैं जिनकी गूँज सदियों बाद भी ईमान वालों के दिलों को गरमा देती है। दस मुहर्रम-उल-हराम यानी यौम-ए-आशूरा वही अज़ीम दिन है जब अल्लाह रब्बुल इज़्ज़त ने तकब्बुर के बुत फ़िरऔन को समंदर की मौजों में ग़र्क़ किया और हक़ के अलमबरदार हज़रत मूसा (अलै.) को शानदार फ़तह अता फ़रमाई!',
    },
    paragraphs: [
      {
        ur: 'سامعینِ گرامی! ذرا اس منظر کو آنکھوں کے سامنے لائیے! آگے ٹھاٹھیں مارتا ہوا نیل کا بپھرا دریا ہے اور پیچھے فرعون کا جرار لشکر تلواریں سونتے دوڑا چلا آ رہا ہے۔ ظاہری اسباب کے مطابق بچنے کا کوئی راستہ نہیں تھا۔ کمزور دل پکار اٹھے: "ہم تو پکڑے گئے!" مگر کلیم اللہ حضرت موسیٰؑ نے پہاڑ جیسا یقین دکھاتے ہوئے فرمایا: "کَلَّا إِنَّ مَعِيَ رَبِّي سَيَهْدِينِ — ہرگز نہیں! میرا رب میرے ساتھ ہے، وہی مجھے راستہ دکھائے گا!"',
        roman: 'Samieen-e-girami! Zara is manzar ko aankhon ke samne laaiye! Aage thaathein marta hua Neel ka biphra dariya hai aur peeche Firaun ka jarrar lashkar talwarein soonte dauda chala aa raha hai. Zahiri asbab ke mutabiq bachne ka koi raasta nahi tha. Kamzor dil pukar uthe: "Hum to pakde gaye!" Magar Kaleemullah Hazrat Moosa (AS) ne pahad jaisa yaqeen dikhate hue farmaya: "Kalla inna maiya Rabbi sayahdeen — Hargiz nahi! Mera Rab mere saath hai, wahi mujhe raasta dikhayega!"',
        hi: 'सामईन-ए-गिरामी! ज़रा इस मंज़र को आँखों के सामने लाइए! आगे ठाठें मारता हुआ नील का बिफरा दरिया है और पीछे फ़िरऔन का जर्रार लश्कर तलवारें सूँते दौड़ा चला आ रहा है। ज़ाहिरी असबाब के मुताबिक़ बचने का कोई रास्ता नहीं था। कमज़ोर दिल पुकार उठे: "हम तो पकड़े गए!" मगर कलीमुल्लाह हज़रत मूसा (अलै.) ने पहाड़ जैसा यक़ीन दिखाते हुए फ़रमाया: "कल्ला इन्ना मइया रब्बी सयहदीन — हरगिज़ नहीं! मेरा रब मेरे साथ है, वही मुझे रास्ता दिखाएगा!"',
      },
      {
        ur: 'پھر کائنات نے وہ معجزہ دیکھا کہ اللہ کے حکم سے موسیٰؑ نے عصا مارا اور بپھرا ہوا سمندر دو پہاڑوں کی طرح کھڑا ہو گیا! درمیان سے بارہ خشک راستے نکل آئے۔ بنی اسرائیل سلامتی کے ساتھ پار اتر گئے، اور جب غرور کے نشے میں چور فرعون اپنا لشکر لے کر اترا تو اللہ کے حکم سے وہی پانی آپس میں مل گیا اور ظلم کی سلطنت ہمیشہ کے لیے ڈوب گئی۔',
        roman: 'Phir kainat ne woh mojiza dekha ke Allah ke hukm se Moosa (AS) ne asa maara aur biphra hua samandar do pahadon ki tarah khada ho gaya! Darmiyan se barah khushk raaste nikal aaye. Bani Israel salamati ke saath paar utar gaye, aur jab ghuroor ke nashe mein choor Firaun apna lashkar le kar utra to Allah ke hukm se wahi pani aapas mein mil gaya aur zulm ki saltanat hamesha ke liye doob gayi.',
        hi: 'फिर क़ायनात ने वह मोजिज़ा देखा कि अल्लाह के हुक्म से मूसा (अलै.) ने असा मारा और बिफरा हुआ समंदर दो पहाड़ों की तरह खड़ा हो गया! दरमियान से बारह ख़ुश्क रास्ते निकल आए। बनी इस्राईल सलामती के साथ पार उतर गए, और जब ग़ुरूर के नशे में चूर फ़िरऔन अपना लश्कर लेकर उतरा तो अल्लाह के हुक्म से वही पानी आपस में मिल गया और ज़ुल्म की सल्तनत हमेशा के लिए डूब गई।',
      },
      {
        ur: 'جب ہمارے پیارے نبی ﷺ ہجرت کر کے مدینہ تشریف لائے تو دیکھا کہ یہودی اس دن روزہ رکھتے ہیں اور کہتے ہیں کہ اس دن اللہ نے موسیٰؑ کو نجات دی تھی۔ نبی کریم ﷺ نے فرمایا: "ہم موسیٰؑ کے زیادہ حقدار ہیں!" چنانچہ آپ ﷺ نے خود بھی عاشوراء کا روزہ رکھا اور امت کو بھی اس کا حکم دیا، بلکہ یہود کی مخالفت کے لیے نویں اور دسویں (یا دسویں اور گیارہویں) محرم کے دو روزے رکھنے کی تعلیم دی۔',
        roman: 'Jab hamare pyaare Nabi (SAW) hijrat kar ke Madinah tashreef laaye to dekha ke Yahoodi is din roza rakhte hain aur kehte hain ke is din Allah ne Moosa (AS) ko najaat di thi. Nabi Kareem (SAW) ne farmaya: "Hum Moosa (AS) ke zyada haqdaar hain!" Chunanche Aap (SAW) ne khud bhi Ashura ka roza rakha aur ummat ko bhi iska hukm diya, balki Yahood ki mukhalifat ke liye nauween aur dasween (ya dasween aur gyarahween) Muharram ke do roze rakhne ki taleem di.',
        hi: 'जब हमारे प्यारे नबी ﷺ हिजरत करके मदीना तशरीफ़ लाए तो देखा कि यहूदी इस दिन रोज़ा रखते हैं और कहते हैं कि इस दिन अल्लाह ने मूसा (अलै.) को नजात दी थी। नबी करीम ﷺ ने फ़रमाया: "हम मूसा (अलै.) के ज़्यादा हक़दार हैं!" चुनाँचे आप ﷺ ने ख़ुद भी आशूरा का रोज़ा रखा और उम्मत को भी इसका हुक्म दिया, बल्कि यहूद की मुख़ालिफ़त के लिए नौवीं और दसवीं (या दसवीं और ग्यारहवीं) मुहर्रम के दो रोज़े रखने की तालीम दी।',
      },
      {
        ur: 'بھائیو! غور کیجیے کہ ایک دن کا روزہ اور پورے ایک سال کے گناہوں کی معافی! اللہ رب العزت اپنے بندوں کو بخشنے کے کتنے آسان بہانے عطا فرماتا ہے۔ اسی طرح بزرگوں اور روایات میں اس دن اپنے اہلِ خانہ پر کشادگی اور خرچ کرنے، غریبوں و یتیموں کے سر پر دستِ شفقت رکھنے اور مساکین کو کھانا کھلانے کی بھی بڑی برکت بیان ہوئی ہے۔',
        roman: 'Bhaiyo! Ghaur kijiye ke ek din ka roza aur poore ek saal ke gunahon ki maafi! Allah Rabbul Izzat apne bandon ko bakhshne ke kitne aasaan bahane ata farmata hai. Isi tarah buzurgo aur riwayaat mein is din apne ahl-e-khana par kushadgi aur kharch karne, ghareebon o yateemon ke sar par dast-e-shafqat rakhne aur masakeen ko khana khilane ki bhi badi barkat bayan hui hai.',
        hi: 'भाइयो! ग़ौर कीजिए कि एक दिन का रोज़ा और पूरे एक साल के गुनाहों की माफ़ी! अल्लाह रब्बुल इज़्ज़त अपने बंदों को बख़्शने के कितने आसान बहाने अता फ़रमाता है। इसी तरह बुज़ुर्गों और रिवायात में इस दिन अपने अहल-ए-ख़ाना पर कुशादगी और ख़र्च करने, ग़रीबों व यतीमों के सर पर दस्त-ए-शफ़क़त रखने और मसाकीन को खाना खिलाने की भी बड़ी बरकत बयान हुई है।',
      },
      {
        ur: 'آج ضرورت اس بات کی ہے کہ ہم یومِ عاشوراء کو ہر طرح کی بدعت، خرافات اور دکھاوے سے پاک کر کے خالص سنتِ نبوی ﷺ کے مطابق منائیں۔ یہ دن ہمیں سکھاتا ہے کہ باطل کتنا ہی طاقتور کیوں نہ نظر آئے، انجام کار فتح صرف حق، صبر اور توکل علی اللہ ہی کی ہوتی ہے۔',
        roman: 'Aaj zaroorat is baat ki hai ke hum Yaum-e-Ashura ko har tarah ki bidat, khurafat aur dikhawe se paak kar ke khalis sunnat-e-Nabawi (SAW) ke mutabiq manayein. Yeh din humein sikhata hai ke batil kitna hi taaqatwar kyun na nazar aaye, anjam-kaar fatah sirf haq, sabr aur tawakkul alallah hi ki hoti hai.',
        hi: 'आज ज़रूरत इस बात की है कि हम यौम-ए-आशूरा को हर तरह की बिदअत, ख़ुराफ़ात और दिखावे से पाक करके ख़ालिस सुन्नत-ए-नबवी ﷺ के मुताबिक़ मनाएँ। यह दिन हमें सिखाता है कि बातिल कितना ही ताक़तवर क्यों न नज़र आए, अंजामकार फ़तह सिर्फ़ हक़, सब्र और तवक्कुल अलल्लाह ही की होती है।',
      },
    ],
    midSher: {
      line1: {
        ur: 'توکل ہو اگر کامل تو دریا راستہ دے گا',
        roman: 'Tawakkul ho agar kamil to dariya raasta dega',
        hi: 'तवक्कुल हो अगर कामिल तो दरिया रास्ता देगा',
      },
      line2: {
        ur: 'یقینِ حق کے آگے ہر طوفان جھک کے چلتا ہے',
        roman: 'Yaqeen-e-haq ke aage har toofan jhuk ke chalta hai',
        hi: 'यक़ीन-ए-हक़ के आगे हर तूफ़ान झुक के चलता है',
      },
    },
    hadith: {
      reference: {
        ur: 'صحیح مسلم، کتاب الصیام، حدیث 1162',
        roman: 'Sahih Muslim, Kitab-us-Siyam, Hadith 1162',
        hi: 'सहीह मुस्लिम, किताब-उस-सियाम, हदीस 1162',
      },
      text: {
        ur: 'رسول اللہ ﷺ نے فرمایا: یومِ عاشوراء (دس محرم) کے روزے کے بارے میں مجھے اللہ تعالیٰ سے امید ہے کہ وہ گزشتہ ایک سال کے گناہوں کا کفارہ بن جائے گا۔',
        roman: 'Rasoolullah (SAW) ne farmaya: Yaum-e-Ashura (das Muharram) ke roze ke bare mein mujhe Allah Taala se ummeed hai ke woh guzishta ek saal ke gunahon ka kaffara ban jaayega.',
        hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: यौम-ए-आशूरा (दस मुहर्रम) के रोज़े के बारे में मुझे अल्लाह तआला से उम्मीद है कि वह गुज़िश्ता एक साल के गुनाहों का कफ़्फ़ारा बन जाएगा।',
      },
    },
    takeaway: {
      ur: 'آج کا عملی عہد: نویں اور دسویں محرم (یا دسویں اور گیارہویں) کے روزے ضرور رکھیں، اپنے گھر والوں اور غریبوں پر کشادگی سے خرچ کریں اور کثرت سے استغفار و شکر ادا کریں۔',
      roman: 'Aaj ka amali ahad: Nauween aur dasween Muharram (ya dasween aur gyarahween) ke roze zaroor rakhein, apne ghar walon aur ghareebon par kushadgi se kharch karein aur kasrat se istighfar-o-shukr ada karein.',
      hi: 'आज का अमली अहद: नौवीं और दसवीं मुहर्रम (या दसवीं और ग्यारहवीं) के रोज़े ज़रूर रखें, अपने घर वालों और ग़रीबों पर कुशादगी से ख़र्च करें और कसरत से इस्तिग़फ़ार व शुक्र अदा करें।',
    },
    dua: {
      ur: 'اے اللہ! جس طرح تو نے یومِ عاشوراء کو حضرت موسیٰؑ کو ظالم فرعون سے نجات دی، اسی طرح آج بھی پوری دنیا کے مظلوموں کی مدد فرما۔ ہمارے روزوں کو قبول فرما، گزشتہ سال کے گناہوں کو معاف فرما اور ہمیں ہمیشہ حق پر ثابت قدم رکھ۔ آمین۔',
      roman: 'Ae Allah! Jis tarah Tu ne Yaum-e-Ashura ko Hazrat Moosa (AS) ko zalim Firaun se najaat di, usi tarah aaj bhi poori duniya ke mazloomon ki madad farma. Hamare rozon ko qubool farma, guzishta saal ke gunahon ko maaf farma aur humein hamesha haq par sabit-qadam rakh. Aameen.',
      hi: 'ऐ अल्लाह! जिस तरह तूने यौम-ए-आशूरा को हज़रत मूसा (अलै.) को ज़ालिम फ़िरऔन से नजात दी, उसी तरह आज भी पूरी दुनिया के मज़लूमों की मदद फ़रमा। हमारे रोज़ों को क़ुबूल फ़रमा, गुज़िश्ता साल के गुनाहों को माफ़ फ़रमा और हमें हमेशा हक़ पर साबित-क़दम रख। आमीन।',
    },
  },
  {
    id: 'muharram-3',
    monthId: 'muharram',
    orderInMonth: 3,
    title: {
      ur: 'شہادتِ امام حسینؓ — حق گوئی، صبر اور قربانی کا لازوال سبق',
      roman: 'Shahadat-e-Imam Husain (RA) — Haq-Goi, Sabr aur Qurbani ka La-Zawal Sabaq',
      hi: 'शहादत-ए-इमाम हुसैन (रज़ि.) — हक़-गोई, सब्र और क़ुर्बानी का लाज़वाल सबक़',
    },
    occasion: {
      ur: 'محرم الحرام · واقعۂ کربلا اور استقامت علی الحق',
      roman: 'Muharram-ul-Haram · Waqia-e-Karbala aur Istiqamat Alal-Haq',
      hi: 'मुहर्रम-उल-हराम · वाक़िआ-ए-करबला और इस्तिक़ामत अलल-हक़',
    },
    quran: {
      arabic: 'وَلَا تَحْسَبَنَّ الَّذِينَ قُتِلُوا فِي سَبِيلِ اللَّهِ أَمْوَاتًا ۚ بَلْ أَحْيَاءٌ عِندَ رَبِّهِمْ يُرْزَقُونَ',
      reference: {
        ur: 'سورہ آلِ عمران، آیت 169',
        roman: 'Surah Aal-e-Imran, Ayat 169',
        hi: 'सूरह आल-ए-इमरान, आयत 169',
      },
      translation: {
        ur: 'اور جو لوگ اللہ کی راہ میں شہید کر دیے گئے، انہیں ہرگز مردہ گمان نہ کرو، بلکہ وہ اپنے رب کے پاس زندہ ہیں اور انہیں رزق دیا جاتا ہے۔',
        roman: 'Aur jo log Allah ki raah mein shaheed kar diye gaye, unhein hargiz murda guman na karo, balki woh apne Rab ke paas zinda hain aur unhein rizq diya jata hai.',
        hi: 'और जो लोग अल्लाह की राह में शहीद कर दिए गए, उन्हें हरगिज़ मुर्दा गुमान न करो, बल्कि वह अपने रब के पास ज़िंदा हैं और उन्हें रिज़्क़ दिया जाता है।',
      },
    },
    openingShers: [
      {
        line1: {
          ur: 'قتلِ حسین اصل میں مرگِ یزید ہے',
          roman: 'Qatl-e-Husain asl mein marg-e-Yazeed hai',
          hi: 'क़त्ल-ए-हुसैन अस्ल में मर्ग-ए-यज़ीद है',
        },
        line2: {
          ur: 'اسلام زندہ ہوتا ہے ہر کربلا کے بعد',
          roman: 'Islam zinda hota hai har Karbala ke baad',
          hi: 'इस्लाम ज़िंदा होता है हर करबला के बाद',
        },
      },
      {
        line1: {
          ur: 'سر کٹا کر بھی نہ جھکنے دیا حق کا پرچم',
          roman: 'Sar kata kar bhi na jhukne diya haq ka parcham',
          hi: 'सर कटाकर भी न झुकने दिया हक़ का परचम',
        },
        line2: {
          ur: 'دشتِ غربت میں جلایا ہے وفا کا پرچم',
          roman: 'Dasht-e-ghurbat mein jalaya hai wafa ka parcham',
          hi: 'दश्त-ए-ग़ुर्बत में जलाया है वफ़ा का परचम',
        },
      },
    ],
    opening: {
      ur: 'عزیز بزرگو، غیور نوجوانو اور محبانِ اہلِ بیتؓ! السلام علیکم ورحمۃ اللہ وبرکاتہ۔ محرم کا مہینہ آتے ہی کربلا کی تپتی ریت سے صداقت، غیرت اور قربانی کی وہ عظیم صدا گونج اٹھتی ہے جس نے قیامت تک کے لیے حق اور باطل کے درمیان ایک اٹل لکیر کھینچ دی۔ نواسۂ رسول ﷺ حضرت امام حسینؓ کا کردار ہمیں سکھاتا ہے کہ مومن سر کٹا تو سکتا ہے مگر باطل کے سامنے جھکا نہیں سکتا!',
      roman: 'Aziz buzurgo, ghayyoor naujawano aur muhibban-e-Ahl-e-Bait (RA)! Assalamu Alaikum wa Rahmatullahi wa Barakatuh. Muharram ka mahina aate hi Karbala ki tapti rait se sadaqat, ghairat aur qurbani ki woh azeem sada goonj uthti hai jisne qiyamat tak ke liye haq aur batil ke darmiyan ek atal lakeer kheench di. Nawasa-e-Rasool (SAW) Hazrat Imam Husain (RA) ka kirdar humein sikhata hai ke momin sar kata to sakta hai magar batil ke samne jhuka nahi sakta!',
      hi: 'अज़ीज़ बुज़ुर्गो, ग़य्यूर नौजवानो और मुहिब्बान-ए-अहल-ए-बैत (रज़ि.)! अस्सलामु अलैकुम व रहमतुल्लाहि व बरकातुहू। मुहर्रम का महीना आते ही करबला की तपती रेत से सदाक़त, ग़ैरत और क़ुर्बानी की वह अज़ीम सदा गूँज उठती है जिसने क़ियामत तक के लिए हक़ और बातिल के दरमियान एक अटल लकीर खींच दी। नवासा-ए-रसूल ﷺ हज़रत इमाम हुसैन (रज़ि.) का किरदार हमें सिखाता है कि मोमिन सर कटा तो सकता है मगर बातिल के सामने झुका नहीं सकता!',
    },
    paragraphs: [
      {
        ur: 'سامعینِ محترم! حضرت امام حسینؓ کی جدوجہد کسی تخت و تاج یا ذاتی اقتدار کی جنگ نہیں تھی۔ آپؓ نے صاف اعلان فرمایا تھا کہ میں صرف اپنے نانا ﷺ کی امت کی اصلاح، امر بالمعروف اور نہی عن المنکر کے لیے نکلا ہوں۔ جب دین کی قدریں پامال کی جا رہی تھیں اور ظلم و جبر کو قانون بنایا جا رہا تھا، تو جگر گوشۂ بتولؓ نے کھڑے ہو کر اعلان کر دیا کہ حسینؓ کا ہاتھ کبھی ظالم کے ہاتھ میں نہیں جا سکتا!',
        roman: 'Samieen-e-mohtaram! Hazrat Imam Husain (RA) ki jadd-o-jehad kisi takht-o-taaj ya zaati iqtidar ki jang nahi thi. Aap (RA) ne saaf elan farmaya tha ke main sirf apne Nana (SAW) ki ummat ki islah, amr bil-maroof aur nahi anil-munkar ke liye nikla hoon. Jab deen ki qadrein paamaal ki ja rahi thin aur zulm-o-jabr ko qanoon banaya ja raha tha, to jigar-gosha-e-Batool (RA) ne khade ho kar elan kar diya ke Husain (RA) ka haath kabhi zalim ke haath mein nahi ja sakta!',
        hi: 'सामईन-ए-मोहतरम! हज़रत इमाम हुसैन (रज़ि.) की जद्दोजहद किसी तख़्त-ओ-ताज या ज़ाती इक़्तिदार की जंग नहीं थी। आप (रज़ि.) ने साफ़ ऐलान फ़रमाया था कि मैं सिर्फ़ अपने नाना ﷺ की उम्मत की इस्लाह, अम्र बिल-मारूफ़ और नही अनिल-मुनकर के लिए निकला हूँ। जब दीन की क़द्रें पामाल की जा रही थीं और ज़ुल्म-ओ-जब्र को क़ानून बनाया जा रहा था, तो जिगरगोशा-ए-बतूल (रज़ि.) ने खड़े होकर ऐलान कर दिया कि हुसैन (रज़ि.) का हाथ कभी ज़ालिम के हाथ में नहीं जा सकता!',
      },
      {
        ur: 'ذرا میدانِ کربلا کا وہ صبر آزما منظر دیکھیے! فرات کا پانی بند ہے، چھوٹے بچے پیاس سے تڑپ رہے ہیں، ایک ایک کر کے خاندانِ نبوت کے روشن چراغ شہید ہوتے جا رہے ہیں—مگر حضرت امام حسینؓ کے لبوں پر شکوہ نہیں بلکہ اللہ کی رضا اور شکر ہے۔ تیروں کی بارش کے دوران بھی جب ظہر کی نماز کا وقت ہوا تو امام عالی مقامؓ نے صف بندی کر کے نماز ادا فرمائی اور قیامت تک کے مسلمانوں کو پیغام دے دیا کہ نماز کسی حال میں معاف نہیں!',
        roman: 'Zara maidan-e-Karbala ka woh sabr-aazma manzar dekhiye! Furaat ka pani band hai, chhote bache pyaas se tadap rahe hain, ek ek kar ke khandan-e-nubuwwat ke roshan chiragh shaheed hote ja rahe hain—magar Hazrat Imam Husain (RA) ke labon par shikwa nahi balki Allah ki raza aur shukr hai. Teeron ki barish ke dauran bhi jab Zuhr ki namaz ka waqt hua to Imam-e-Aali Maqam (RA) ne saf-bandi kar ke namaz ada farmayi aur qiyamat tak ke Musalmanon ko paigham de diya ke namaz kisi haal mein maaf nahi!',
        hi: 'ज़रा मैदान-ए-करबला का वह सब्र-आज़मा मंज़र देखिए! फ़ुरात का पानी बंद है, छोटे बच्चे प्यास से तड़प रहे हैं, एक-एक करके ख़ानदान-ए-नुबुव्वत के रोशन चिराग़ शहीद होते जा रहे हैं—मगर हज़रत इमाम हुसैन (रज़ि.) के लबों पर शिकवा नहीं बल्कि अल्लाह की रज़ा और शुक्र है। तीरों की बारिश के दौरान भी जब ज़ुहर की नमाज़ का वक़्त हुआ तो इमाम-ए-आली मक़ाम (रज़ि.) ने सफ़-बंदी करके नमाज़ अदा फ़रमाई और क़ियामत तक के मुसलमानों को पैग़ाम दे दिया कि नमाज़ किसी हाल में माफ़ नहीं!',
      },
      {
        ur: 'پیارے دوستو! آج ہمیں اپنے گریبان میں جھانکنا چاہیے۔ ہم حضرت امام حسینؓ کی محبت کا دعویٰ تو کرتے ہیں، مگر کیا ہماری زندگی میں حسینی کردار کی جھلک ہے؟ امام حسینؓ نے تیروں کے سائے میں سجدہ کیا اور ہم آرام دہ بستروں پر سو کر فجر کی نماز قضا کر دیتے ہیں! امام حسینؓ نے سچائی پر اپنا کنبہ قربان کر دیا اور ہم معمولی دنیاوی فائدے کے لیے جھوٹ بول دیتے ہیں!',
        roman: 'Pyaare dosto! Aaj humein apne girebaan mein jhaankna chahiye. Hum Hazrat Imam Husain (RA) ki muhabbat ka dawa to karte hain, magar kya hamari zindagi mein Husaini kirdar ki jhalak hai? Imam Husain (RA) ne teeron ke saaye mein sajda kiya aur hum aaramdeh bistaron par so kar Fajr ki namaz qaza kar dete hain! Imam Husain (RA) ne sachai par apna kunba qurban kar diya aur hum mamooli dunyawi faide ke liye jhoot bol dete hain!',
        hi: 'प्यारे दोस्तो! आज हमें अपने गिरेबान में झाँकना चाहिए। हम हज़रत इमाम हुसैन (रज़ि.) की मुहब्बत का दावा तो करते हैं, मगर क्या हमारी ज़िंदगी में हुसैनी किरदार की झलक है? इमाम हुसैन (रज़ि.) ने तीरों के साए में सज्दा किया और हम आरामदेह बिस्तरों पर सोकर फ़ज्र की नमाज़ क़ज़ा कर देते हैं! इमाम हुसैन (रज़ि.) ने सच्चाई पर अपना कुनबा क़ुर्बान कर दिया और हम मामूली दुनियावी फ़ायदे के लिए झूठ बोल देते हैं!',
      },
      {
        ur: 'حضور اکرم ﷺ کی یہ بشارت بتاتی ہے کہ صحابہ کرامؓ اور اہلِ بیت اطہارؓ سے سچی محبت ایمان کی جان ہے۔ لیکن محبت کا تقاضا صرف آنسو بہانا نہیں بلکہ ان کے اسوہ پر چلنا ہے۔ سچا محب وہ ہے جو ظلم کے خلاف حق کی آواز بلند کرے، مظلوم کا سہارا بنے، اور مصیبت کی گھڑی میں جزع فزع کرنے کے بجائے صبر و رضا کا دامن تھامے رکھے۔',
        roman: 'Huzoor Akram (SAW) ki yeh bisharat batati hai ke Sahaba-e-Kiram (RA) aur Ahl-e-Bait-e-Athar (RA) se sachi muhabbat imaan ki jaan hai. Lekin muhabbat ka taqaza sirf aansu bahana nahi balki unke uswa par chalna hai. Sacha muhib woh hai jo zulm ke khilaf haq ki aawaz buland kare, mazloom ka sahara bane, aur museebat ki ghadi mein jaza-faza karne ke bajaye sabr-o-raza ka daman thaame rakhe.',
        hi: 'हुज़ूर अकरम ﷺ की यह बिशारत बताती है कि सहाबा-ए-किराम (रज़ि.) और अहल-ए-बैत-ए-अतहार (रज़ि.) से सच्ची मुहब्बत ईमान की जान है। लेकिन मुहब्बत का तक़ाज़ा सिर्फ़ आँसू बहाना नहीं बल्कि उनके उस्वा पर चलना है। सच्चा मुहिब वह है जो ज़ुल्म के ख़िलाफ़ हक़ की आवाज़ बुलंद करे, मज़लूम का सहारा बने, और मुसीबत की घड़ी में जज़ा-फ़ज़ा करने के बजाय सब्र-ओ-रज़ा का दामन थामे रखे।',
      },
      {
        ur: 'آج دنیا میں یزید کا نام لینے والا کوئی نہیں، کوئی اپنے بیٹے کا نام یزید نہیں رکھتا، مگر حضرت امام حسینؓ آج بھی کروڑوں دلوں کے بادشاہ ہیں! یہی تاریخ کا فیصلہ ہے کہ عزت تلوار یا تخت سے نہیں بلکہ اللہ کی اطاعت، سچائی اور قربانی سے ملتی ہے۔ آئیے ہم عہد کریں کہ ہماری نماز، ہمارا اخلاق اور ہماری حق گوئی حسینی پیغام کی زندہ تصویر ہوگی۔',
        roman: 'Aaj duniya mein Yazeed ka naam lene wala koi nahi, koi apne bete ka naam Yazeed nahi rakhta, magar Hazrat Imam Husain (RA) aaj bhi karodon dilon ke badshah hain! Yahi tareekh ka faisla hai ke izzat talwar ya takht se nahi balki Allah ki itaat, sachai aur qurbani se milti hai. Aaiye hum ahad karein ke hamari namaz, hamara akhlaq aur hamari haq-goi Husaini paigham ki zinda tasveer hogi.',
        hi: 'आज दुनिया में यज़ीद का नाम लेने वाला कोई नहीं, कोई अपने बेटे का नाम यज़ीद नहीं रखता, मगर हज़रत इमाम हुसैन (रज़ि.) आज भी करोड़ों दिलों के बादशाह हैं! यही तारीख़ का फ़ैसला है कि इज़्ज़त तलवार या तख़्त से नहीं बल्कि अल्लाह की इताअत, सच्चाई और क़ुर्बानी से मिलती है। आइए हम अहद करें कि हमारी नमाज़, हमारा अख़लाक़ और हमारी हक़-गोई हुसैनी पैग़ाम की ज़िंदा तस्वीर होगी।',
      },
    ],
    midSher: {
      line1: {
        ur: 'سجدہ کٹتے ہوئے سر نے بھی ادا کر ڈالا',
        roman: 'Sajda katte hue sar ne bhi ada kar daala',
        hi: 'सज्दा कटते हुए सर ने भी अदा कर डाला',
      },
      line2: {
        ur: 'یہ نمازِ عشق ہے، ہر دل کو جگا کر ڈالا',
        roman: 'Yeh namaz-e-ishq hai, har dil ko jaga kar daala',
        hi: 'यह नमाज़-ए-इश्क़ है, हर दिल को जगा कर डाला',
      },
    },
    hadith: {
      reference: {
        ur: 'جامع الترمذی، ابواب المناقب، حدیث 3768',
        roman: 'Jami At-Tirmidhi, Abwab-ul-Manaqib, Hadith 3768',
        hi: 'जामे अत-तिर्मिज़ी, अबवाब-उल-मनाक़िब, हदीस 3768',
      },
      text: {
        ur: 'رسول اللہ ﷺ نے فرمایا: حسن اور حسین (رضی اللہ عنہما) جنت کے نوجوانوں کے سردار ہیں۔ اور ایک اور روایت میں فرمایا: حسین مجھ سے ہے اور میں حسین سے ہوں، اللہ اس سے محبت کرے جو حسین سے محبت کرے۔',
        roman: 'Rasoolullah (SAW) ne farmaya: Hasan aur Husain (RA) jannat ke naujawanon ke sardaar hain. Aur ek aur riwayat mein farmaya: Husain mujh se hai aur main Husain se hoon, Allah us se muhabbat kare jo Husain se muhabbat kare.',
        hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: हसन और हुसैन (रज़ि.) जन्नत के नौजवानों के सरदार हैं। और एक और रिवायत में फ़रमाया: हुसैन मुझसे है और मैं हुसैन से हूँ, अल्लाह उससे मुहब्बत करे जो हुसैन से मुहब्बत करे।',
      },
    },
    takeaway: {
      ur: 'آج کا عملی عہد: ہر حال میں پانچ وقت کی نماز قائم رکھیں، ظلم و ناانصافی کا ساتھ کبھی نہ دیں، سچائی پر ڈٹے رہیں اور اپنے بچوں کو اہلِ بیتؓ و صحابہؓ کے روشن کردار سے روشناس کرائیں۔',
      roman: 'Aaj ka amali ahad: Har haal mein paanch waqt ki namaz qaim rakhein, zulm-o-na-insafi ka saath kabhi na dein, sachai par date rahein aur apne bachon ko Ahl-e-Bait (RA) o Sahaba (RA) ke roshan kirdar se roshnas karayein.',
      hi: 'आज का अमली अहद: हर हाल में पाँच वक़्त की नमाज़ क़ायम रखें, ज़ुल्म-ओ-नाइंसाफ़ी का साथ कभी न दें, सच्चाई पर डटे रहें और अपने बच्चों को अहल-ए-बैत (रज़ि.) व सहाबा (रज़ि.) के रोशन किरदार से रोशनास कराएँ।',
    },
    dua: {
      ur: 'اے اللہ! ہمارے دلوں کو اپنے حبیب ﷺ، تمام صحابہ کرامؓ اور اہلِ بیتِ اطہارؓ کی سچی محبت سے معمور فرما۔ ہمیں شہدائے کربلا کے صبر، نماز کی پابندی اور حق گوئی کا جذبہ عطا فرما اور جنت میں ان کا ساتھ نصیب فرما۔ آمین۔',
      roman: 'Ae Allah! Hamare dilon ko apne Habeeb (SAW), tamam Sahaba-e-Kiram (RA) aur Ahl-e-Bait-e-Athar (RA) ki sachi muhabbat se mamoor farma. Humein shuhada-e-Karbala ke sabr, namaz ki pabandi aur haq-goi ka jazba ata farma aur jannat mein unka saath naseeb farma. Aameen.',
      hi: 'ऐ अल्लाह! हमारे दिलों को अपने हबीब ﷺ, तमाम सहाबा-ए-किराम (रज़ि.) और अहल-ए-बैत-ए-अतहार (रज़ि.) की सच्ची मुहब्बत से मामूर फ़रमा। हमें शुहदा-ए-करबला के सब्र, नमाज़ की पाबंदी और हक़-गोई का जज़्बा अता फ़रमा और जन्नत में उनका साथ नसीब फ़रमा। आमीन।',
    },
  },

  // =========================================================================
  // 02. SAFAR-UL-MUZAFFAR (3 Spirited 5-7 Minute Speeches)
  // =========================================================================
  {
    id: 'safar-1',
    monthId: 'safar',
    orderInMonth: 1,
    title: {
      ur: 'ماہِ صفر اور بدشگونی کا خاتمہ — خالص توحید کی پکار',
      roman: 'Maah-e-Safar aur Badshaguni ka Khatma — Khalis Tauheed ki Pukar',
      hi: 'माह-ए-सफ़र और बदशगूनी का ख़ात्मा — ख़ालिस तौहीद की पुकार',
    },
    occasion: {
      ur: 'صفر المظفر کا پہلا جمعہ · توہم پرستی کا رد اور عقیدۂ توحید',
      roman: 'Safar-ul-Muzaffar ka Pehla Juma · Tawahhum-Parasti ka Rad aur Aqeeda-e-Tauheed',
      hi: 'सफ़र-उल-मुज़फ़्फ़र का पहला जुमा · तवह्हुम-परस्ती का रद्द और अक़ीदा-ए-तौहीद',
    },
    quran: {
      arabic: 'قُل لَّن يُصِيبَنَا إِلَّا مَا كَتَبَ اللَّهُ لَنَا هُوَ مَوْلَانَا ۚ وَعَلَى اللَّهِ فَلْيَتَوَكَّلِ الْمُؤْمِنُونَ',
      reference: {
        ur: 'سورۃ التوبہ، آیت 51',
        roman: 'Surah At-Tawbah, Ayat 51',
        hi: 'सूरह अत-तौबा, आयत 51',
      },
      translation: {
        ur: 'کہہ دیجیے: ہمیں ہرگز کوئی مصیبت نہیں پہنچے گی مگر وہی جو اللہ نے ہمارے لیے لکھ دی ہے، وہی ہمارا کارساز ہے، اور ایمان والوں کو اللہ ہی پر بھروسہ کرنا چاہیے۔',
        roman: 'Keh dijiye: Humein hargiz koi museebat nahi pahunchegi magar wahi jo Allah ne hamare liye likh di hai, wahi hamara kaarsaz hai, aur imaan walon ko Allah hi par bharosa karna chahiye.',
        hi: 'कह दीजिए: हमें हरगिज़ कोई मुसीबत नहीं पहुँचेगी मगर वही जो अल्लाह ने हमारे लिए लिख दी है, वही हमारा कारसाज़ है, और ईमान वालों को अल्लाह ही पर भरोसा करना चाहिए।',
      },
    },
    openingShers: [
      {
        line1: {
          ur: 'نہ کوئی دن منحوس ہے، نہ کوئی ماہ برا',
          roman: 'Na koi din manhoos hai, na koi maah bura',
          hi: 'न कोई दिन मनहूस है, न कोई माह बुरा',
        },
        line2: {
          ur: 'جس دل میں رب کا نام ہو وہ ہر لمحہ بھلا',
          roman: 'Jis dil mein Rab ka naam ho woh har lamha bhala',
          hi: 'जिस दिल में रब का नाम हो वह हर लम्हा भला',
        },
      },
      {
        line1: {
          ur: 'وہموں کی زنجیریں توڑ دے اے اہلِ ایمان',
          roman: 'Wehmon ki zanjeerein tod de ae ahl-e-imaan',
          hi: 'वहमों की ज़ंजीरें तोड़ दे ऐ अहल-ए-ईमान',
        },
        line2: {
          ur: 'نفع و ضرر کا مالک ہے صرف واحد رحمٰن',
          roman: 'Nafa-o-zarar ka maalik hai sirf wahid Rehman',
          hi: 'नफ़ा-ओ-ज़रर का मालिक है सिर्फ़ वाहिद रहमान',
        },
      },
    ],
    opening: {
      ur: 'معزز بزرگو، روشن ضمیر نوجوانو اور عزیز بھائیو! السلام علیکم ورحمۃ اللہ وبرکاتہ۔ آج ہم اسلامی سال کے دوسرے مہینے "صفر المظفر" میں کھڑے ہیں—اور افسوس کہ صدیوں بعد بھی بعض لوگ زمانۂ جاہلیت کی طرح اس بابرکت مہینے کو منحوس سمجھتے ہیں! آج ہمیں پورے ایمانی عزم کے ساتھ توہم پرستی کی ان زنجیروں کو توڑنا ہے اور خالص توحید کا پرچم بلند کرنا ہے!',
      roman: 'Muazzaz buzurgo, roshan-zameer naujawano aur aziz bhaiyo! Assalamu Alaikum wa Rahmatullahi wa Barakatuh. Aaj hum Islami saal ke doosre mahine "Safar-ul-Muzaffar" mein khade hain—aur afsos ke sadiyon baad bhi baaz log zamana-e-jahiliyat ki tarah is ba-barkat mahine ko manhoos samajhte hain! Aaj humein poore imaani azm ke saath tawahhum-parasti ki in zanjeeron ko todna hai aur khalis tauheed ka parcham buland karna hai!',
      hi: 'मुअज़्ज़ज़ बुज़ुर्गो, रोशन-ज़मीर नौजवानो और अज़ीज़ भाइयो! अस्सलामु अलैकुम व रहमतुल्लाहि व बरकातुहू। आज हम इस्लामी साल के दूसरे महीने "सफ़र-उल-मुज़फ़्फ़र" में खड़े हैं—और अफ़सोस कि सदियों बाद भी बाज़ लोग ज़माना-ए-जाहिलियत की तरह इस बा-बरकत महीने को मनहूस समझते हैं! आज हमें पूरे ईमानी अज़्म के साथ तवह्हुम-परस्ती की इन ज़ंजीरों को तोड़ना है और ख़ालिस तौहीद का परचम बुलंद करना है!',
    },
    paragraphs: [
      {
        ur: 'سامعینِ کرام! اسلام سے پہلے عرب کے مشرکین ماہِ صفر کو بلاؤں اور مصیبتوں کا مہینہ سمجھ کر اس میں شادیاں، سفر اور کاروبار روک دیتے تھے۔ جب رحمتِ عالم ﷺ تشریف لائے تو آپ ﷺ نے جاہلیت کے ہر وہم کو پیروں تلے روند ڈالا اور ببانگِ دہل اعلان فرمایا کہ "لَا صَفَرَ" یعنی ماہِ صفر میں کوئی نحوست نہیں! اسی لیے مسلمانوں نے اس مہینے کا لقب "صفر المظفر" یعنی کامیابی اور فتح والا صفر رکھا۔',
        roman: 'Samieen-e-kiram! Islam se pehle Arab ke mushrikeen Maah-e-Safar ko balaon aur museebaton ka mahina samajh kar is mein shadiyan, safar aur karobar rok dete the. Jab Rehmat-e-Aalam (SAW) tashreef laaye to Aap (SAW) ne jahiliyat ke har weham ko pairon tale raund daala aur ba-bang-e-dohol elan farmaya ke "La Safar" yaani Maah-e-Safar mein koi nahusat nahi! Isi liye Musalmanon ne is mahine ka laqab "Safar-ul-Muzaffar" yaani kamyabi aur fatah wala Safar rakha.',
        hi: 'सामईन-ए-किराम! इस्लाम से पहले अरब के मुश्रिकीन माह-ए-सफ़र को बलाओं और मुसीबतों का महीना समझकर इसमें शादियाँ, सफ़र और कारोबार रोक देते थे। जब रहमत-ए-आलम ﷺ तशरीफ़ लाए तो आप ﷺ ने जाहिलियत के हर वहम को पैरों तले रौंद डाला और बबांग-ए-दहल ऐलान फ़रमाया कि "ला सफ़र" यानी माह-ए-सफ़र में कोई नहूसत नहीं! इसीलिए मुसलमानों ने इस महीने का लक़ब "सफ़र-उल-मुज़फ़्फ़र" यानी कामयाबी और फ़तह वाला सफ़र रखा।',
      },
      {
        ur: 'تاریخِ اسلام گواہ ہے کہ اسی ماہِ صفر میں اللہ نے مسلمانوں کو عظیم کامیابیاں عطا فرمائیں۔ فتحِ خیبر اسی مہینے میں نصیب ہوئی، اور خود رسول اللہ ﷺ کا سیدہ خدیجۃ الکبریٰؓ کے ساتھ مبارک نکاح بھی اسی مہینے میں ہوا! سوچیے بھائیو! جس مہینے میں کائنات کے سردار کا نکاح ہو اور اسلام کو فتح نصیب ہو، بھلا وہ مہینہ منحوس کیسے ہو سکتا ہے؟',
        roman: 'Tareekh-e-Islam gawah hai ke isi Maah-e-Safar mein Allah ne Musalmanon ko azeem kamyabiyan ata farmayin. Fatah-e-Khaibar isi mahine mein naseeb hui, aur khud Rasoolullah (SAW) ka Sayyida Khadijat-ul-Kubra (RA) ke saath mubarak nikah bhi isi mahine mein hua! Sochiye bhaiyo! Jis mahine mein kainat ke sardaar ka nikah ho aur Islam ko fatah naseeb ho, bhala woh mahina manhoos kaise ho sakta hai?',
        hi: 'तारीख़-ए-इस्लाम गवाह है कि इसी माह-ए-सफ़र में अल्लाह ने मुसलमानों को अज़ीम कामयाबियाँ अता फ़रमाईं। फ़तह-ए-ख़ैबर इसी महीने में नसीब हुई, और ख़ुद रसूलुल्लाह ﷺ का सय्यिदा ख़दीजतुल-कुबरा (रज़ि.) के साथ मुबारक निकाह भी इसी महीने में हुआ! सोचिए भाइयो! जिस महीने में क़ायनात के सरदार का निकाह हो और इस्लाम को फ़तह नसीब हो, भला वह महीना मनहूस कैसे हो सकता है?',
      },
      {
        ur: 'افسوس کی بات یہ ہے کہ آج بھی ہمارے معاشرے میں کالی بلی کا راستہ کاٹنا، کوے کا بولنا، شیشے کا ٹوٹنا، صفر کے شروع کے تیرہ دن کو "تیرہ تیزی" کہہ کر بھاری سمجھنا، یا کسی تاریخ کو شادی کے لیے منحوس قرار دینا عام ہو گیا ہے۔ یاد رکھیے! یہ ساری باتیں کمزور ایمان اور جہالت کی علامت ہیں۔ ایک کلمہ گو مسلمان کا عقیدہ ہے کہ پوری کائنات کا ایک پتا بھی اللہ کے حکم کے بغیر نہیں ہل سکتا!',
        roman: 'Afsos ki baat yeh hai ke aaj bhi hamare muashre mein kaali billi ka raasta kaatna, kauwe ka bolna, sheeshe ka tootna, Safar ke shuru ke terah din ko "Terah Tezi" keh kar bhaari samajhna, ya kisi tareekh ko shadi ke liye manhoos qarar dena aam ho gaya hai. Yaad rakhiye! Yeh saari baatein kamzor imaan aur jahalat ki alamat hain. Ek kalima-go Musalman ka aqeeda hai ke poori kainat ka ek patta bhi Allah ke hukm ke baghair nahi hil sakta!',
        hi: 'अफ़सोस की बात यह है कि आज भी हमारे मुआशरे में काली बिल्ली का रास्ता काटना, कौवे का बोलना, शीशे का टूटना, सफ़र के शुरू के तेरह दिन को "तेरह तेज़ी" कहकर भारी समझना, या किसी तारीख़ को शादी के लिए मनहूस क़रार देना आम हो गया है। याद रखिए! यह सारी बातें कमज़ोर ईमान और जहालत की अलामत हैं। एक कलिमा-गो मुसलमान का अक़ीदा है कि पूरी क़ायनात का एक पत्ता भी अल्लाह के हुक्म के बग़ैर नहीं हिल सकता!',
      },
      {
        ur: 'بھائیو! اصل نحوست کسی مہینے، دن یا پرندے میں نہیں ہوتی—اصل نحوست ہمارے گناہوں، ہماری بداعمالیوں، سود خوری، جھوٹ، ماں باپ کی نافرمانی اور نماز چھوڑنے میں ہوتی ہے! جب بندہ اپنے رب کی نافرمانی کرتا ہے تو خیر و برکت اٹھ جاتی ہے، اور جب بندہ توبہ و استغفار کرتا ہے تو ہر دن اور ہر گھڑی اس کے لیے رحمت بن جاتی ہے۔',
        roman: 'Bhaiyo! Asal nahusat kisi mahine, din ya parinde mein nahi hoti—asal nahusat hamare gunahon, hamari bad-amaaliyon, sood-khori, jhoot, maa-baap ki nafarmani aur namaz chhodne mein hoti hai! Jab banda apne Rab ki nafarmani karta hai to khair-o-barkat uth jati hai, aur jab banda tauba-o-istighfar karta hai to har din aur har ghadi uske liye rehmat ban jati hai.',
        hi: 'भाइयो! असल नहूसत किसी महीने, दिन या परिंदे में नहीं होती—असल नहूसत हमारे गुनाहों, हमारी बद-आमालियों, सूदख़ोरी, झूठ, माँ-बाप की नाफ़रमानी और नमाज़ छोड़ने में होती है! जब बंदा अपने रब की नाफ़रमानी करता है तो ख़ैर-ओ-बरकत उठ जाती है, और जब बंदा तौबा-ओ-इस्तिग़फ़ार करता है तो हर दिन और हर घड़ी उसके लिए रहमत बन जाती है।',
      },
      {
        ur: 'نبی کریم ﷺ نے ہمیں بدشگونی کے مقابلے میں "فالِ حسن" یعنی اچھی امید اور مثبت سوچ کی تعلیم دی۔ اس لیے آج سے اپنے گھروں میں یہ پیغام عام کیجیے کہ ہر مہینہ اللہ کا بنایا ہوا ہے، ہر دن بابرکت ہے، اور جو شخص بسم اللہ پڑھ کر اللہ کے بھروسے پر قدم بڑھاتا ہے، اللہ تعالیٰ اس کے راستے آسان فرما دیتا ہے!',
        roman: 'Nabi Kareem (SAW) ne humein badshaguni ke muqable mein "Faal-e-Hasan" yaani achhi ummeed aur musbat soch ki taleem di. Is liye aaj se apne gharon mein yeh paigham aam kijiye ke har mahina Allah ka banaya hua hai, har din ba-barkat hai, aur jo shakhs Bismillah padh kar Allah ke bharose par qadam badhata hai, Allah Taala uske raaste aasaan farma deta hai!',
        hi: 'नबी करीम ﷺ ने हमें बदशगूनी के मुक़ाबले में "फ़ाल-ए-हसन" यानी अच्छी उम्मीद और मुसबत सोच की तालीम दी। इसलिए आज से अपने घरों में यह पैग़ाम आम कीजिए कि हर महीना अल्लाह का बनाया हुआ है, हर दिन बा-बरकत है, और जो शख़्स बिस्मिल्लाह पढ़कर अल्लाह के भरोसे पर क़दम बढ़ाता है, अल्लाह तआला उसके रास्ते आसान फ़रमा देता है!',
      },
    ],
    midSher: {
      line1: {
        ur: 'بلا کا خوف کیوں رکھے خدا کا ماننے والا',
        roman: 'Bala ka khauf kyun rakhe Khuda ka maanne wala',
        hi: 'बला का ख़ौफ़ क्यों रखे ख़ुदा का मानने वाला',
      },
      line2: {
        ur: 'کہ ساری کائنات اس کے اشاروں پر ہی چلتی ہے',
        roman: 'Ke saari kainat Uske isharon par hi chalti hai',
        hi: 'कि सारी क़ायनात उसके इशारों पर ही चलती है',
      },
    },
    hadith: {
      reference: {
        ur: 'صحیح البخاری، کتاب الطب، حدیث 5757',
        roman: 'Sahih Al-Bukhari, Kitab-ut-Tibb, Hadith 5757',
        hi: 'सहीह अल-बुख़ारी, किताब-उत-तिब्ब, हदीस 5757',
      },
      text: {
        ur: 'رسول اللہ ﷺ نے فرمایا: نہ کوئی بیماری اللہ کے حکم کے بغیر خودبخود لگتی ہے، نہ بدشگونی کی کوئی حقیقت ہے، نہ الو کا بولنا منحوس ہے اور نہ ماہِ صفر میں کوئی نحوست ہے۔',
        roman: 'Rasoolullah (SAW) ne farmaya: Na koi beemari Allah ke hukm ke baghair khud-bakhud lagti hai, na badshaguni ki koi haqeeqat hai, na ullu ka bolna manhoos hai aur na Maah-e-Safar mein koi nahusat hai.',
        hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: न कोई बीमारी अल्लाह के हुक्म के बग़ैर ख़ुद-ब-ख़ुद लगती है, न बदशगूनी की कोई हक़ीक़त है, न उल्लू का बोलना मनहूस है और न माह-ए-सफ़र में कोई नहूसत है।',
      },
    },
    takeaway: {
      ur: 'آج کا عملی عہد: اپنے گھر اور خاندان سے ماہِ صفر یا کسی بھی دن کے بارے میں بدشگونی اور "تیرہ تیزی" جیسے وہم کو جڑ سے ختم کریں، اور ہر نیک کام اللہ کا نام لے کر شروع کریں۔',
      roman: 'Aaj ka amali ahad: Apne ghar aur khandan se Maah-e-Safar ya kisi bhi din ke bare mein badshaguni aur "Terah Tezi" jaise weham ko jad se khatm karein, aur har nek kaam Allah ka naam le kar shuru karein.',
      hi: 'आज का अमली अहद: अपने घर और ख़ानदान से माह-ए-सफ़र या किसी भी दिन के बारे में बदशगूनी और "तेरह तेज़ी" जैसे वहम को जड़ से ख़त्म करें, और हर नेक काम अल्लाह का नाम लेकर शुरू करें।',
    },
    dua: {
      ur: 'اے اللہ! ہمارے دلوں کو خالص توحید کے نور سے منور فرما، ہمیں ہر قسم کے شرک، بدشگونی اور توہم پرستی سے محفوظ رکھ، اور ماہِ صفر المظفر کو ہمارے لیے خیر، فتح اور برکت کا مہینہ بنا دے۔ آمین۔',
      roman: 'Ae Allah! Hamare dilon ko khalis tauheed ke noor se munawwar farma, humein har qism ke shirk, badshaguni aur tawahhum-parasti se mehfooz rakh, aur Maah-e-Safar-ul-Muzaffar ko hamare liye khair, fatah aur barkat ka mahina bana de. Aameen.',
      hi: 'ऐ अल्लाह! हमारे दिलों को ख़ालिस तौहीद के नूर से मुनव्वर फ़रमा, हमें हर क़िस्म के शिर्क, बदशगूनी और तवह्हुम-परस्ती से महफ़ूज़ रख, और माह-ए-सफ़र-उल-मुज़फ़्फ़र को हमारे लिए ख़ैर, फ़तह और बरकत का महीना बना दे। आमीन।',
    },
  },
  {
    id: 'safar-2',
    monthId: 'safar',
    orderInMonth: 2,
    title: {
      ur: 'توکل علی اللہ — مشکل حالات میں مومن کی سب سے بڑی طاقت',
      roman: 'Tawakkul Alallah — Mushkil Haalat mein Momin ki Sab se Badi Taaqat',
      hi: 'तवक्कुल अलल्लाह — मुश्किल हालात में मोमिन की सबसे बड़ी ताक़त',
    },
    occasion: {
      ur: 'صفر المظفر · اللہ پر کامل بھروسہ اور بے خوف زندگی',
      roman: 'Safar-ul-Muzaffar · Allah par Kamil Bharosa aur Be-Khauf Zindagi',
      hi: 'सफ़र-उल-मुज़फ़्फ़र · अल्लाह पर कामिल भरोसा और बे-ख़ौफ़ ज़िंदगी',
    },
    quran: {
      arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ ۚ إِنَّ اللَّهَ بَالِغُ أَمْرِهِ',
      reference: {
        ur: 'سورۃ الطلاق، آیت 3',
        roman: 'Surah At-Talaq, Ayat 3',
        hi: 'सूरह अत-तलाक़, आयत 3',
      },
      translation: {
        ur: 'اور جو شخص اللہ پر بھروسہ کرتا ہے تو اللہ اس کے لیے کافی ہے، بے شک اللہ اپنا کام پورا کر کے رہتا ہے۔',
        roman: 'Aur jo shakhs Allah par bharosa karta hai to Allah uske liye kaafi hai, beshak Allah apna kaam poora kar ke rehta hai.',
        hi: 'और जो शख़्स अल्लाह पर भरोसा करता है तो अल्लाह उसके लिए काफ़ी है, बेशक अल्लाह अपना काम पूरा करके रहता है।',
      },
    },
    openingShers: [
      {
        line1: {
          ur: 'جسے ہو رب پہ بھروسہ وہ ہار کب مانا',
          roman: 'Jise ho Rab pe bharosa woh haar kab maana',
          hi: 'जिसे हो रब पे भरोसा वह हार कब माना',
        },
        line2: {
          ur: 'اسی کے دم سے چمکتا رہا ہے دیوانہ',
          roman: 'Usi ke dam se chamakta raha hai deewana',
          hi: 'उसी के दम से चमकता रहा है दीवाना',
        },
      },
      {
        line1: {
          ur: 'یہ موجیں کیا ہیں، یہ طوفان کیا بگاڑیں گے',
          roman: 'Yeh maujein kya hain, yeh toofan kya bigaadenge',
          hi: 'ये मौजें क्या हैं, ये तूफ़ान क्या बिगाड़ेंगे',
        },
        line2: {
          ur: 'جب اس کی کشتی کا خود ناخدا خدا ہوگا',
          roman: 'Jab uski kashti ka khud na-khuda Khuda hoga',
          hi: 'जब उसकी कश्ती का ख़ुद नाख़ुदा ख़ुदा होगा',
        },
      },
    ],
    opening: {
      ur: 'محترم بزرگو اور غیور بھائیو! السلام علیکم ورحمۃ اللہ وبرکاتہ۔ آج کے دور میں ہر طرف پریشانی، خوف، مہنگائی اور مایوسی کی باتیں سنائی دیتی ہیں۔ لوگ اندیشوں اور وسوسوں میں گھل رہے ہیں۔ ماہِ صفر میں جب بعض لوگ آفات کے خوف میں مبتلا ہو جاتے ہیں، تو قرآن ہمیں ایک ایسی چٹان جیسی طاقت عطا کرتا ہے جس کے سامنے دنیا کی ہر مشکل پاش پاش ہو جاتی ہے—اور اس طاقت کا نام ہے "توکل علی اللہ"!',
      roman: 'Mohtaram buzurgo aur ghayyoor bhaiyo! Assalamu Alaikum wa Rahmatullahi wa Barakatuh. Aaj ke daur mein har taraf pareshani, khauf, mehangai aur mayoosi ki baatein sunai deti hain. Log andeshon aur waswason mein ghul rahe hain. Maah-e-Safar mein jab baaz log aafaat ke khauf mein mubtala ho jate hain, to Quran humein ek aisi chattan jaisi taaqat ata karta hai jiske samne duniya ki har mushkil paash-paash ho jati hai—aur us taaqat ka naam hai "Tawakkul Alallah"!',
      hi: 'मोहतरम बुज़ुर्गो और ग़य्यूर भाइयो! अस्सलामु अलैकुम व रहमतुल्लाहि व बरकातुहू। आज के दौर में हर तरफ़ परेशानी, ख़ौफ़, महँगाई और मायूसी की बातें सुनाई देती हैं। लोग अंदेशों और वसवसों में घुल रहे हैं। माह-ए-सफ़र में जब बाज़ लोग आफ़ात के ख़ौफ़ में मुब्तला हो जाते हैं, तो क़ुरआन हमें एक ऐसी चट्टान जैसी ताक़त अता करता है जिसके सामने दुनिया की हर मुश्किल पाश-पाश हो जाती है—और उस ताक़त का नाम है "तवक्कुल अलल्लाह"!',
    },
    paragraphs: [
      {
        ur: 'سامعینِ کرام! توکل کا مطلب سست ہو کر بیٹھ جانا نہیں ہے، بلکہ جائز اسباب اور پوری محنت اختیار کرنے کے بعد نتیجہ اللہ کے سپرد کر دینے کا نام توکل ہے! ایک صحابیؓ نے حضور ﷺ سے پوچھا: کیا میں اپنا اونٹ کھلا چھوڑ کر توکل کروں؟ آپ ﷺ نے فرمایا: "اِعْقِلْهَا وَتَوَكَّلْ — پہلے اسے باندھ، پھر اللہ پر بھروسہ کر!" یہی اسلام کا متوازن اور زندہ فلسفہ ہے کہ ہاتھ اسباب پر ہوں اور دل مسبب الاسباب یعنی اللہ کی ذات پر لگا ہو۔',
        roman: 'Samieen-e-kiram! Tawakkul ka matlab sust ho kar baith jana nahi hai, balki jayaz asbab aur poori mehnat ikhtiyar karne ke baad nateeja Allah ke supurd kar dene ka naam tawakkul hai! Ek Sahabi (RA) ne Huzoor (SAW) se poocha: Kya main apna oont khula chhod kar tawakkul karoon? Aap (SAW) ne farmaya: "Iqilha wa tawakkal — Pehle use baandh, phir Allah par bharosa kar!" Yahi Islam ka mutawazin aur zinda falsafa hai ke haath asbab par hon aur dil Musabbib-ul-Asbab yaani Allah ki zaat par laga ho.',
        hi: 'सामईन-ए-किराम! तवक्कुल का मतलब सुस्त होकर बैठ जाना नहीं है, बल्कि जायज़ असबाब और पूरी मेहनत इख़्तियार करने के बाद नतीजा अल्लाह के सुपुर्द कर देने का नाम तवक्कुल है! एक सहाबी (रज़ि.) ने हुज़ूर ﷺ से पूछा: क्या मैं अपना ऊँट खुला छोड़कर तवक्कुल करूँ? आप ﷺ ने फ़रमाया: "इअक़िल्हा व तवक्कल — पहले उसे बाँध, फिर अल्लाह पर भरोसा कर!" यही इस्लाम का मुतवाज़िन और ज़िंदा फ़लसफ़ा है कि हाथ असबाब पर हों और दिल मुसब्बिबुल-असबाब यानी अल्लाह की ज़ात पर लगा हो।',
      },
      {
        ur: 'ذرا انبیائے کرامؑ کی زندگیاں دیکھیے! حضرت ابراہیمؑ کو نمرود کی دہکتی ہوئی آگ میں ڈالا جا رہا ہے، آسمان کے فرشتے مدد کو آتے ہیں، مگر خلیل اللہ فرماتے ہیں: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ — مجھے میرا اللہ کافی ہے اور وہ بہترین کارساز ہے!" نتیجہ کیا نکلا؟ اللہ نے آگ کو حکم دیا: "اے آگ! ابراہیم پر ٹھنڈی اور سلامتی والی ہو جا!" اور آگ گلزار بن گئی!',
        roman: 'Zara Ambiya-e-Kiram (AS) ki zindagiyan dekhiye! Hazrat Ibrahim (AS) ko Namrood ki dehakti hui aag mein daala ja raha hai, aasman ke farishte madad ko aate hain, magar Khaleelullah farmate hain: "Hasbunallahu wa nimal wakeel — Mujhe mera Allah kaafi hai aur Woh behtareen kaarsaz hai!" Nateeja kya nikla? Allah ne aag ko hukm diya: "Ae aag! Ibrahim par thandi aur salamati wali ho ja!" Aur aag gulzar ban gayi!',
        hi: 'ज़रा अंबिया-ए-किराम (अलै.) की ज़िंदगियाँ देखिए! हज़रत इब्राहीम (अलै.) को नमरूद की दहकती हुई आग में डाला जा रहा है, आसमान के फ़रिश्ते मदद को आते हैं, मगर ख़लीलुल्लाह फ़रमाते हैं: "हस्बुनल्लाहु व निअमल वकील — मुझे मेरा अल्लाह काफ़ी है और वह बेहतरीन कारसाज़ है!" नतीजा क्या निकला? अल्लाह ने आग को हुक्म दिया: "ऐ आग! इब्राहीम पर ठंडी और सलामती वाली हो जा!" और आग गुलज़ार बन गई!',
      },
      {
        ur: 'اسی طرح غارِ ثور کا وہ ایمان افروز منظر یاد کیجیے جب دشمن غار کے دہانے پر کھڑے تھے۔ حضرت ابوبکر صدیقؓ نے فکر مندی سے عرض کیا: یا رسول اللہ! اگر کسی نے اپنے قدموں کی طرف دیکھ لیا تو ہمیں دیکھ لے گا۔ تو رحمتِ عالم ﷺ نے تاریخ کا سب سے عظیم جملہ ارشاد فرمایا: "لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا — غم نہ کر، بے شک اللہ ہمارے ساتھ ہے!" جس کے ساتھ اللہ ہو، دنیا کی کوئی طاقت اس کا بال بھی بیکا نہیں کر سکتی!',
        roman: 'Isi tarah Ghaar-e-Saur ka woh imaan-afroz manzar yaad kijiye jab dushman ghaar ke dahane par khade the. Hazrat Abu Bakr Siddiq (RA) ne fikrmandi se arz kiya: Ya Rasoolullah! Agar kisi ne apne qadmon ki taraf dekh liya to humein dekh lega. To Rehmat-e-Aalam (SAW) ne tareekh ka sab se azeem jumla irshad farmaya: "La tahzan innallaha ma-ana — Gham na kar, beshak Allah hamare saath hai!" Jiske saath Allah ho, duniya ki koi taaqat uska baal bhi beeka nahi kar sakti!',
        hi: 'इसी तरह ग़ार-ए-सौर का वह ईमान-अफ़रोज़ मंज़र याद कीजिए जब दुश्मन ग़ार के दहाने पर खड़े थे। हज़रत अबू बक्र सिद्दीक़ (रज़ि.) ने फ़िक्रमंदी से अर्ज़ किया: या रसूलुल्लाह! अगर किसी ने अपने क़दमों की तरफ़ देख लिया तो हमें देख लेगा। तो रहमत-ए-आलम ﷺ ने तारीख़ का सबसे अज़ीम जुमला इरशाद फ़रमाया: "ला तहज़न इन्नल्लाहा मअना — ग़म न कर, बेशक अल्लाह हमारे साथ है!" जिसके साथ अल्लाह हो, दुनिया की कोई ताक़त उसका बाल भी बाँका नहीं कर सकती!',
      },
      {
        ur: 'میرے عزیزو! پرندوں کی مثال پر غور کیجیے! ان کے پاس نہ کوئی بینک بیلنس ہے، نہ گودام، نہ کل کا ذخیرہ—مگر وہ صبح سویرے اللہ پر بھروسہ کر کے گھونسلوں سے نکلتے ہیں، محنت سے اڑان بھرتے ہیں اور شام کو پیٹ بھر کر لوٹتے ہیں۔ تو پھر انسان جو اشرف المخلوقات ہے، رزق اور مستقبل کے خوف میں اپنا ایمان اور سکون کیوں برباد کر رہا ہے؟',
        roman: 'Mere azizo! Parindon ki misal par ghaur kijiye! Unke paas na koi bank balance hai, na godam, na kal ka zakheera—magar woh subah sawere Allah par bharosa kar ke ghonslon se nikalte hain, mehnat se udaan bharte hain aur shaam ko pait bhar kar lautte hain. To phir insaan jo ashraf-ul-makhlooqat hai, rizq aur mustaqbil ke khauf mein apna imaan aur sukoon kyun barbad kar raha hai?',
        hi: 'मेरे अज़ीज़ो! परिंदों की मिसाल पर ग़ौर कीजिए! उनके पास न कोई बैंक बैलेंस है, न गोदाम, न कल का ज़ख़ीरा—मगर वह सुबह सवेरे अल्लाह पर भरोसा करके घोंसलों से निकलते हैं, मेहनत से उड़ान भरते हैं और शाम को पेट भरकर लौटते हैं। तो फिर इंसान जो अशरफ़ुल-मख़लूक़ात है, रिज़्क़ और मुस्तक़बिल के ख़ौफ़ में अपना ईमान और सुकून क्यों बर्बाद कर रहा है?',
      },
      {
        ur: 'بھائیو! جب بندے کے دل میں توکل آ جاتا ہے تو اس کے اندر سے مخلوق کا خوف نکل جاتا ہے، وہ حرام کمائی سے بچ جاتا ہے، اور ہر مصیبت میں اس کا دل مطمئن رہتا ہے۔ آج سے ہر صبح گھر سے نکلتے وقت "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ" پڑھنے کی عادت ڈال لیجیے، پھر دیکھیے اللہ تعالیٰ کس طرح غیب سے آپ کی حفاظت اور کفایت فرماتا ہے!',
        roman: 'Bhaiyo! Jab bande ke dil mein tawakkul aa jata hai to uske andar se makhlooq ka khauf nikal jata hai, woh haram kamai se bach jata hai, aur har museebat mein uska dil mutmain rehta hai. Aaj se har subah ghar se nikalte waqt "Bismillahi tawakkaltu alallah" padhne ki aadat daal lijiye, phir dekhiye Allah Taala kis tarah ghaib se aapki hifazat aur kifayat farmata hai!',
        hi: 'भाइयो! जब बंदे के दिल में तवक्कुल आ जाता है तो उसके अंदर से मख़लूक़ का ख़ौफ़ निकल जाता है, वह हराम कमाई से बच जाता है, और हर मुसीबत में उसका दिल मुतमइन रहता है। आज से हर सुबह घर से निकलते वक़्त "बिस्मिल्लाहि तवक्कलतु अलल्लाह" पढ़ने की आदत डाल लीजिए, फिर देखिए अल्लाह तआला किस तरह ग़ैब से आपकी हिफ़ाज़त और किफ़ायत फ़रमाता है!',
      },
    ],
    midSher: {
      line1: {
        ur: 'اسباب تو بس نام کے پردے ہیں جہاں میں',
        roman: 'Asbab to bas naam ke parde hain jahan mein',
        hi: 'असबाब तो बस नाम के परदे हैं जहाँ में',
      },
      line2: {
        ur: 'مشکل کو تو حل کرتا ہے ہر حال میں مولا',
        roman: 'Mushkil ko to hal karta hai har haal mein Maula',
        hi: 'मुश्किल को तो हल करता है हर हाल में मौला',
      },
    },
    hadith: {
      reference: {
        ur: 'جامع الترمذی، کتاب الزہد، حدیث 2344',
        roman: 'Jami At-Tirmidhi, Kitab-uz-Zuhd, Hadith 2344',
        hi: 'जामे अत-तिर्मिज़ी, किताब-उज़-ज़ुह्द, हदीस 2344',
      },
      text: {
        ur: 'رسول اللہ ﷺ نے فرمایا: اگر تم اللہ پر اس طرح بھروسہ کرو جیسا کہ بھروسہ کرنے کا حق ہے، تو وہ تمہیں اسی طرح رزق عطا فرمائے گا جیسے پرندوں کو رزق دیتا ہے کہ وہ صبح خالی پیٹ نکلتے ہیں اور شام کو پیٹ بھر کر واپس لوٹتے ہیں۔',
        roman: 'Rasoolullah (SAW) ne farmaya: Agar tum Allah par is tarah bharosa karo jaisa ke bharosa karne ka haq hai, to Woh tumhein usi tarah rizq ata farmayega jaise parindon ko rizq deta hai ke woh subah khali pait nikalte hain aur shaam ko pait bhar kar wapas lautte hain.',
        hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: अगर तुम अल्लाह पर इस तरह भरोसा करो जैसा कि भरोसा करने का हक़ है, तो वह तुम्हें उसी तरह रिज़्क़ अता फ़रमाएगा जैसे परिंदों को रिज़्क़ देता है कि वह सुबह ख़ाली पेट निकलते हैं और शाम को पेट भरकर वापस लौटते हैं।',
      },
    },
    takeaway: {
      ur: 'آج کا عملی عہد: ہر صبح گھر سے نکلتے وقت "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ" پڑھیں، جائز محنت کریں اور مایوسی کو دل کے قریب نہ آنے دیں۔',
      roman: 'Aaj ka amali ahad: Har subah ghar se nikalte waqt "Bismillahi tawakkaltu alallah wa la haula wa la quwwata illa billah" padhein, jayaz mehnat karein aur mayoosi ko dil ke qareeb na aane dein.',
      hi: 'आज का अमली अहद: हर सुबह घर से निकलते वक़्त "बिस्मिल्लाहि तवक्कलतु अलल्लाह व ला हौला व ला क़ुव्वता इल्ला बिल्लाह" पढ़ें, जायज़ मेहनत करें और मायूसी को दिल के क़रीब न आने दें।',
    },
    dua: {
      ur: 'اے اللہ! ہمارے دلوں کو اپنے کامل توکل اور یقین سے بھر دے، ہماری تمام ظاہری و باطنی پریشانیاں دور فرما، ہمیں حلال و بابرکت رزق عطا فرما اور کبھی اپنے سوا کسی کا محتاج نہ بنا۔ آمین۔',
      roman: 'Ae Allah! Hamare dilon ko apne kamil tawakkul aur yaqeen se bhar de, hamari tamam zahiri-o-batini pareshaniyan door farma, humein halal-o-ba-barkat rizq ata farma aur kabhi apne siwa kisi ka mohtaj na bana. Aameen.',
      hi: 'ऐ अल्लाह! हमारे दिलों को अपने कामिल तवक्कुल और यक़ीन से भर दे, हमारी तमाम ज़ाहिरी व बातिनी परेशानियाँ दूर फ़रमा, हमें हलाल व बा-बरकत रिज़्क़ अता फ़रमा और कभी अपने सिवा किसी का मोहताज न बना। आमीन।',
    },
  },
  {
    id: 'safar-3',
    monthId: 'safar',
    orderInMonth: 3,
    title: {
      ur: 'صدقہ، دعا اور صبح و شام کے اذکار — بلاؤں سے حفاظت کا مضبوط قلعہ',
      roman: 'Sadqa, Dua aur Subah-o-Shaam ke Azkar — Balaon se Hifazat ka Mazboot Qila',
      hi: 'सदक़ा, दुआ और सुबह-ओ-शाम के अज़्कार — बलाओं से हिफ़ाज़त का मज़बूत क़िला',
    },
    occasion: {
      ur: 'صفر المظفر کا آخری عشرہ · مصیبتوں سے بچاؤ کا مسنون طریقہ',
      roman: 'Safar-ul-Muzaffar ka Aakhiri Ashra · Museebaton se Bachao ka Masnoon Tareeqa',
      hi: 'सफ़र-उल-मुज़फ़्फ़र का आख़िरी अशरा · मुसीबतों से बचाव का मसनून तरीक़ा',
    },
    quran: {
      arabic: 'وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ',
      reference: {
        ur: 'سورۃ المؤمن (غافر)، آیت 60',
        roman: 'Surah Al-Momin (Ghafir), Ayat 60',
        hi: 'सूरह अल-मोमिन (ग़ाफ़िर), आयत 60',
      },
      translation: {
        ur: 'اور تمہارے رب نے فرمایا: تم مجھ سے دعا مانگو، میں تمہاری دعا قبول کروں گا۔',
        roman: 'Aur tumhare Rab ne farmaya: Tum Mujh se dua maango, Main tumhari dua qubool karoonga.',
        hi: 'और तुम्हारे रब ने फ़रमाया: तुम मुझसे दुआ माँगो, मैं तुम्हारी दुआ क़ुबूल करूँगा।',
      },
    },
    openingShers: [
      {
        line1: {
          ur: 'بلا کو ٹال دیتا ہے خلوصِ دل کا اک صدقہ',
          roman: 'Bala ko taal deta hai khuloos-e-dil ka ik sadqa',
          hi: 'बला को टाल देता है ख़ुलूस-ए-दिल का इक सदक़ा',
        },
        line2: {
          ur: 'دعا کے ہاتھ اٹھ جائیں تو بدلتا ہے مقدر بھی',
          roman: 'Dua ke haath uth jaayein to badalta hai muqaddar bhi',
          hi: 'दुआ के हाथ उठ जाएँ तो बदलता है मुक़द्दर भी',
        },
      },
      {
        line1: {
          ur: 'حصارِ ذکر میں رہتا ہے جو ہر صبح اور ہر شام',
          roman: 'Hisaar-e-zikr mein rehta hai jo har subah aur har shaam',
          hi: 'हिसार-ए-ज़िक्र में रहता है जो हर सुबह और हर शाम',
        },
        line2: {
          ur: 'خدا کی رحمتیں کرتی ہیں اس کی پاسبانی بھی',
          roman: 'Khuda ki rehmatein karti hain uski paasbani bhi',
          hi: 'ख़ुदा की रहमतें करती हैं उसकी पासबानी भी',
        },
      },
    ],
    opening: {
      ur: 'عزیز بزرگو اور پیارے بھائیو! السلام علیکم ورحمۃ اللہ وبرکاتہ۔ ہر انسان کی فطری خواہش ہوتی ہے کہ اس کا گھر، اس کی اولاد، اس کا کاروبار اور اس کی صحت ہر آفت، بیماری اور حادثے سے محفوظ رہے۔ ماہِ صفر کے آخری ایام میں بعض لوگ حفاظت کے لیے من گھڑت رسمیں اختیار کر لیتے ہیں—آئیے آج ہم قرآن و سنت سے جانیں کہ اللہ نے مصیبتوں کو ٹالنے کا اصلی، مجرب اور طاقتور ہتھیار ہمیں کیا عطا فرمایا ہے!',
      roman: 'Aziz buzurgo aur pyaare bhaiyo! Assalamu Alaikum wa Rahmatullahi wa Barakatuh. Har insaan ki fitri khwahish hoti hai ke uska ghar, uski aulad, uska karobar aur uski sehat har aafat, beemari aur haadse se mehfooz rahe. Maah-e-Safar ke aakhiri ayyam mein baaz log hifazat ke liye man-ghadat rasmein ikhtiyar kar lete hain—aaiye aaj hum Quran-o-Sunnat se jaanein ke Allah ne museebaton ko taalne ka asli, mujarrab aur taaqatwar hathiyar humein kya ata farmaya hai!',
      hi: 'अज़ीज़ बुज़ुर्गो और प्यारे भाइयो! अस्सलामु अलैकुम व रहमतुल्लाहि व बरकातुहू। हर इंसान की फ़ितरी ख़्वाहिश होती है कि उसका घर, उसकी औलाद, उसका कारोबार और उसकी सेहत हर आफ़त, बीमारी और हादसे से महफ़ूज़ रहे। माह-ए-सफ़र के आख़िरी अय्याम में बाज़ लोग हिफ़ाज़त के लिए मनगढ़ंत रस्में इख़्तियार कर लेते हैं—आइए आज हम क़ुरआन-ओ-सुन्नत से जानें कि अल्लाह ने मुसीबतों को टालने का असली, मुजर्रब और ताक़तवर हथियार हमें क्या अता फ़रमाया है!',
    },
    paragraphs: [
      {
        ur: 'سامعینِ گرامی! سب سے پہلا اور زبردست ہتھیار "صدقہ" ہے! نبی کریم ﷺ نے فرمایا کہ پوشیدہ صدقہ اللہ کے غضب کو ٹھنڈا کر دیتا ہے اور بری موت اور ناگہانی بلاؤں سے بچاتا ہے۔ جب ایک مومن صبح سویرے کسی غریب، یتیم یا مسکین کی خاموشی سے مدد کرتا ہے تو اللہ کے فرشتے اس کے لیے برکت اور حفاظت کی دعائیں کرتے ہیں!',
        roman: 'Samieen-e-girami! Sab se pehla aur zabardast hathiyar "Sadqa" hai! Nabi Kareem (SAW) ne farmaya ke posheeda sadqa Allah ke ghazab ko thanda kar deta hai aur buri maut aur na-gahani balaon se bachata hai. Jab ek momin subah sawere kisi ghareeb, yateem ya miskeen ki khamoshi se madad karta hai to Allah ke farishte uske liye barkat aur hifazat ki duayein karte hain!',
        hi: 'सामईन-ए-गिरामी! सबसे पहला और ज़बरदस्त हथियार "सदक़ा" है! नबी करीम ﷺ ने फ़रमाया कि पोशीदा सदक़ा अल्लाह के ग़ज़ब को ठंडा कर देता है और बुरी मौत और नागहानी बलाओं से बचाता है। जब एक मोमिन सुबह सवेरे किसी ग़रीब, यतीम या मिस्कीन की ख़ामोशी से मदद करता है तो अल्लाह के फ़रिश्ते उसके लिए बरकत और हिफ़ाज़त की दुआएँ करते हैं!',
      },
      {
        ur: 'بھائیو! صدقہ صرف مالداروں کے لیے نہیں! اگر جیب میں زیادہ رقم نہ ہو تو دس روپے کا صدقہ، کسی بھوکے کو لقمہ کھلا دینا، کسی پیاسے کو پانی پلا دینا، راستے سے کانٹا یا پتھر ہٹا دینا، اور اپنے بھائی سے مسکرا کر مل لینا بھی صدقہ ہے۔ صدقے سے مال کبھی کم نہیں ہوتا بلکہ اللہ اس میں برکت اور بیماریوں سے شفا رکھ دیتا ہے!',
        roman: 'Bhaiyo! Sadqa sirf maaldaron ke liye nahi! Agar jeb mein zyada raqam na ho to das rupaye ka sadqa, kisi bhooke ko luqma khila dena, kisi pyaase ko pani pila dena, raaste se kaanta ya patthar hata dena, aur apne bhai se muskura kar mil lena bhi sadqa hai. Sadqe se maal kabhi kam nahi hota balki Allah us mein barkat aur beemariyon se shifa rakh deta hai!',
        hi: 'भाइयो! सदक़ा सिर्फ़ मालदारों के लिए नहीं! अगर जेब में ज़्यादा रक़म न हो तो दस रुपये का सदक़ा, किसी भूखे को लुक़्मा खिला देना, किसी प्यासे को पानी पिला देना, रास्ते से काँटा या पत्थर हटा देना, और अपने भाई से मुस्कुराकर मिल लेना भी सदक़ा है। सदक़े से माल कभी कम नहीं होता बल्कि अल्लाह उसमें बरकत और बीमारियों से शिफ़ा रख देता है!',
      },
      {
        ur: 'دوسرا عظیم قلعہ "دعا" ہے! رسول اللہ ﷺ نے فرمایا کہ دعا مومن کا ہتھیار ہے اور تقدیر کو صرف دعا ہی بدل سکتی ہے۔ جب بندہ آدھی رات کو یا فرض نماز کے بعد عاجزی کے ساتھ اپنے دونوں ہاتھ اللہ کے سامنے پھیلا دیتا ہے، تو ربِ کریم کو اس بات سے حیا آتی ہے کہ وہ اپنے بندے کے ہاتھ خالی لوٹا دے!',
        roman: 'Doosra azeem qila "Dua" hai! Rasoolullah (SAW) ne farmaya ke dua momin ka hathiyar hai aur taqdeer ko sirf dua hi badal sakti hai. Jab banda aadhi raat ko ya farz namaz ke baad aajizi ke saath apne donon haath Allah ke samne phaila deta hai, to Rab-e-Kareem ko is baat se haya aati hai ke Woh apne bande ke haath khali lauta de!',
        hi: 'दूसरा अज़ीम क़िला "दुआ" है! रसूलुल्लाह ﷺ ने फ़रमाया कि दुआ मोमिन का हथियार है और तक़दीर को सिर्फ़ दुआ ही बदल सकती है। जब बंदा आधी रात को या फ़र्ज़ नमाज़ के बाद आजिज़ी के साथ अपने दोनों हाथ अल्लाह के सामने फैला देता है, तो रब-ए-करीम को इस बात से हया आती है कि वह अपने बंदे के हाथ ख़ाली लौटा दे!',
      },
      {
        ur: 'تیسرا مضبوط حصار صبح و شام کے مسنون اذکار ہیں! حضرت عثمان غنیؓ کی بیان کردہ حدیث ہمیں بتاتی ہے کہ جو شخص صبح اور شام تین تین مرتبہ "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ..." پڑھ لے، اسے زمین و آسمان کی کوئی چیز نقصان نہیں پہنچا سکتی! اسی طرح آیت الکرسی اور آخری تین قل (سورہ اخلاص، فلق اور ناس) پڑھ کر اپنے اور اپنے بچوں پر دم کرنا جادو، نظرِ بد اور حسد سے مکمل حفاظت کی ضمانت ہے۔',
        roman: 'Teesra mazboot hisaar subah-o-shaam ke masnoon azkar hain! Hazrat Usman Ghani (RA) ki bayan karda hadith humein batati hai ke jo shakhs subah aur shaam teen teen martaba "Bismillahillazi la yazurru ma-asmihi shai-un..." padh le, use zameen-o-aasman ki koi cheez nuqsan nahi pahuncha sakti! Isi tarah Ayat-ul-Kursi aur aakhiri teen Qul (Surah Ikhlas, Falaq aur Naas) padh kar apne aur apne bachon par dam karna jadoo, nazar-e-bad aur hasad se mukammal hifazat ki zamanat hai.',
        hi: 'तीसरा मज़बूत हिसार सुबह-ओ-शाम के मसनून अज़्कार हैं! हज़रत उस्मान ग़नी (रज़ि.) की बयान कर्दा हदीस हमें बताती है कि जो शख़्स सुबह और शाम तीन-तीन मर्तबा "बिस्मिल्लाहिल्लज़ी ला यज़ुर्रु मअस्मिही शैउन..." पढ़ ले, उसे ज़मीन-ओ-आसमान की कोई चीज़ नुक़सान नहीं पहुँचा सकती! इसी तरह आयतुल-कुर्सी और आख़िरी तीन क़ुल (सूरह इख़्लास, फ़लक़ और नास) पढ़कर अपने और अपने बच्चों पर दम करना जादू, नज़र-ए-बद और हसद से मुकम्मल हिफ़ाज़त की ज़मानत है।',
      },
      {
        ur: 'میرے بھائیو! تعویذ گنڈوں، عاملوں اور جھوٹے ٹوٹکوں کے پیچھے بھاگنے کے بجائے اپنے گھروں کو قرآن کی تلاوت، صبح و شام کے اذکار، صدقے اور دعا سے آباد کیجیے! جس گھر میں یہ تین نور موجود ہوں، وہاں سکون و عافیت کا سایہ ہمیشہ برقرار رہتا ہے۔',
        roman: 'Mere bhaiyo! Taweez gandon, aamilon aur jhoote totkon ke peeche bhaagne ke bajaye apne gharon ko Quran ki tilawat, subah-o-shaam ke azkar, sadqe aur dua se aabad kijiye! Jis ghar mein yeh teen noor maujood hon, wahan sukoon-o-aafiyat ka saya hamesha barqarar rehta hai.',
        hi: 'मेरे भाइयो! तावीज़-गंडों, आमिलों और झूठे टोटकों के पीछे भागने के बजाय अपने घरों को क़ुरआन की तिलावत, सुबह-ओ-शाम के अज़्कार, सदक़े और दुआ से आबाद कीजिए! जिस घर में यह तीन नूर मौजूद हों, वहाँ सुकून-ओ-आफ़ियत का साया हमेशा बरक़रार रहता है।',
      },
    ],
    midSher: {
      line1: {
        ur: 'بندہ جب سجدے میں رو کر التجا کرتا رہا',
        roman: 'Banda jab sajde mein ro kar iltija karta raha',
        hi: 'बंदा जब सज्दे में रोकर इल्तिजा करता रहा',
      },
      line2: {
        ur: 'رحمتِ باری کا دریا موجزن ہوتا رہا',
        roman: 'Rehmat-e-Baari ka dariya maujzan hota raha',
        hi: 'रहमत-ए-बारी का दरिया मौजज़न होता रहा',
      },
    },
    hadith: {
      reference: {
        ur: 'سنن ابی داؤد، کتاب الادب، حدیث 5088 · جامع الترمذی، حدیث 2139',
        roman: 'Sunan Abi Dawood, Kitab-ul-Adab, Hadith 5088 · Jami At-Tirmidhi, Hadith 2139',
        hi: 'सुनन अबी दाऊद, किताब-उल-अदब, हदीस 5088 · जामे अत-तिर्मिज़ी, हदीस 2139',
      },
      text: {
        ur: 'رسول اللہ ﷺ نے فرمایا: جو شخص ہر صبح اور ہر شام تین مرتبہ "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ" پڑھ لے تو اسے کوئی چیز نقصان نہیں پہنچا سکتی۔ اور فرمایا: تقدیر کو صرف دعا ہی رد کر سکتی ہے اور صدقہ بلاؤں کو ٹال دیتا ہے۔',
        roman: 'Rasoolullah (SAW) ne farmaya: Jo shakhs har subah aur har shaam teen martaba "Bismillahillazi la yazurru ma-asmihi shai-un fil-arzi wa la fis-samaai wa huwas-sameeul aleem" padh le to use koi cheez nuqsan nahi pahuncha sakti. Aur farmaya: Taqdeer ko sirf dua hi rad kar sakti hai aur sadqa balaon ko taal deta hai.',
        hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: जो शख़्स हर सुबह और हर शाम तीन मर्तबा "बिस्मिल्लाहिल्लज़ी ला यज़ुर्रु मअस्मिही शैउन फ़िल-अर्ज़ि व ला फ़िस-समाइ व हुवस-समीउल अलीम" पढ़ ले तो उसे कोई चीज़ नुक़सान नहीं पहुँचा सकती। और फ़रमाया: तक़दीर को सिर्फ़ दुआ ही रद्द कर सकती है और सदक़ा बलाओं को टाल देता है।',
      },
    },
    takeaway: {
      ur: 'آج کا عملی عہد: ہر صبح اور شام آیت الکرسی، تین قل اور حفاظت کی مسنون دعا پابندی سے پڑھیں، اور ہر ہفتے اپنی استطاعت کے مطابق پوشیدہ صدقہ ضرور نکالیں۔',
      roman: 'Aaj ka amali ahad: Har subah aur shaam Ayat-ul-Kursi, teen Qul aur hifazat ki masnoon dua pabandi se padhein, aur har hafte apni istitaat ke mutabiq posheeda sadqa zaroor nikalein.',
      hi: 'आज का अमली अहद: हर सुबह और शाम आयतुल-कुर्सी, तीन क़ुल और हिफ़ाज़त की मसनून दुआ पाबंदी से पढ़ें, और हर हफ़्ते अपनी इस्तिताअत के मुताबिक़ पोशीदा सदक़ा ज़रूर निकालें।',
    },
    dua: {
      ur: 'اے اللہ! ہمیں، ہمارے اہلِ خانہ اور تمام مسلمانوں کو ہر ناگہانی آفت، بیماری، حادثے اور شر سے اپنی امان میں رکھ۔ ہمارے صدقات اور دعائیں قبول فرما اور ہمیں اپنے ذکر کی لذت عطا فرما۔ آمین۔',
      roman: 'Ae Allah! Humein, hamare ahl-e-khana aur tamam Musalmanon ko har na-gahani aafat, beemari, haadse aur shar se apni amaan mein rakh. Hamare sadqat aur duayein qubool farma aur humein apne zikr ki lazzat ata farma. Aameen.',
      hi: 'ऐ अल्लाह! हमें, हमारे अहल-ए-ख़ाना और तमाम मुसलमानों को हर नागहानी आफ़त, बीमारी, हादसे और शर से अपनी अमान में रख। हमारे सदक़ात और दुआएँ क़ुबूल फ़रमा और हमें अपने ज़िक्र की लज़्ज़त अता फ़रमा। आमीन।',
    },
  },

  // =========================================================================
  // 03. RABI-UL-AWWAL (3 Spirited 5-7 Minute Speeches)
  // =========================================================================
  {
    id: 'rabi_ul_awwal-1',
    monthId: 'rabi_ul_awwal',
    orderInMonth: 1,
    title: {
      ur: 'ولادتِ رحمتِ عالم ﷺ اور انسانیت کی نجات',
      roman: 'Wiladat-e-Rehmat-e-Aalam (SAW) aur Insaniyat ki Najaat',
      hi: 'विलादत-ए-रहमत-ए-आलम ﷺ और इंसानियत की नजात',
    },
    occasion: {
      ur: 'ربیع الاول کا پہلا جمعہ · آمدِ مصطفیٰ ﷺ اور رحمتِ عالم کا پیغام',
      roman: 'Rabi-ul-Awwal ka Pehla Juma · Aamad-e-Mustafa (SAW) aur Rehmat-e-Aalam ka Paigham',
      hi: 'रबी-उल-अव्वल का पहला जुमा · आमद-ए-मुस्तफ़ा ﷺ और रहमत-ए-आलम का पैग़ाम',
    },
    quran: {
      arabic: 'وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّلْعَالَمِينَ',
      reference: {
        ur: 'سورۃ الانبیاء، آیت 107',
        roman: 'Surah Al-Ambiya, Ayat 107',
        hi: 'सूरह अल-अंबिया, आयत 107',
      },
      translation: {
        ur: 'اور (اے محبوب ﷺ!) ہم نے آپ کو تمام جہانوں کے لیے سراپا رحمت بنا کر بھیجا ہے۔',
        roman: 'Aur (ae mehboob SAW!) Humne aap ko tamam jahanon ke liye sarapa rehmat bana kar bheja hai.',
        hi: 'और (ऐ महबूब ﷺ!) हमने आपको तमाम जहानों के लिए सरापा रहमत बनाकर भेजा है।',
      },
    },
    openingShers: [
      {
        line1: {
          ur: 'وہ آئے تو دنیا کا منظر بدل گیا',
          roman: 'Woh aaye to duniya ka manzar badal gaya',
          hi: 'वह आए तो दुनिया का मंज़र बदल गया',
        },
        line2: {
          ur: 'انسانیت کا ڈوبتا مقدر سنور گیا',
          roman: 'Insaniyat ka doobta muqaddar sanwar gaya',
          hi: 'इंसानियत का डूबता मुक़द्दर सँवर गया',
        },
      },
      {
        line1: {
          ur: 'تاریکیاں سمٹ گئیں نورِ سحر کھلا',
          roman: 'Tareekiyan simat gayin noor-e-sehar khila',
          hi: 'तारीकियाँ सिमट गईं नूर-ए-सहर खिला',
        },
        line2: {
          ur: 'دونوں جہاں کو رحمتِ عالم کا در ملا',
          roman: 'Donon jahan ko Rehmat-e-Aalam ka dar mila',
          hi: 'दोनों जहाँ को रहमत-ए-आलम का दर मिला',
        },
      },
    ],
    opening: {
      ur: 'عاشقانِ رسول ﷺ، معزز بزرگو اور پیارے نوجوانو! السلام علیکم ورحمۃ اللہ وبرکاتہ۔ آج ربیع الاول کی معطر فضاؤں میں ہر مومن کا دل وجد اور مسرت سے سرشار ہے۔ یہ وہی بابرکت بہار کا مہینہ ہے جس میں مکہ کی وادیوں سے وہ آفتابِ نبوت طلوع ہوا جس کی کرنوں نے کفر و ظلمت کے اندھیروں کو چیر کر رکھ دیا اور سسکتی ہوئی انسانیت کو نئی زندگی عطا کر دی!',
      roman: 'Aashiqan-e-Rasool (SAW), muazzaz buzurgo aur pyaare naujawano! Assalamu Alaikum wa Rahmatullahi wa Barakatuh. Aaj Rabi-ul-Awwal ki muattar fazaon mein har momin ka dil wajd aur masarrat se sarshar hai. Yeh wahi ba-barkat bahaar ka mahina hai jis mein Makkah ki wadiyon se woh aaftab-e-nubuwwat tuloo hua jiski kirnon ne kufr-o-zulmat ke andheron ko cheer kar rakh diya aur sisakti hui insaniyat ko nayi zindagi ata kar di!',
      hi: 'आशिक़ान-ए-रसूल ﷺ, मुअज़्ज़ज़ बुज़ुर्गो और प्यारे नौजवानो! अस्सलामु अलैकुम व रहमतुल्लाहि व बरकातुहू। आज रबी-उल-अव्वल की मुअत्तर फ़ज़ाओं में हर मोमिन का दिल वज्द और मसर्रत से सरशार है। यह वही बा-बरकत बहार का महीना है जिसमें मक्का की वादियों से वह आफ़ताब-ए-नुबुव्वत तुलू हुआ जिसकी किरणों ने कुफ़्र-ओ-ज़ुल्मत के अंधेरों को चीरकर रख दिया और सिसकती हुई इंसानियत को नई ज़िंदगी अता कर दी!',
    },
    paragraphs: [
      {
        ur: 'سامعینِ محترم! ذرا چشمِ تصور سے اس دنیا کو دیکھیے جو ولادتِ نبوی ﷺ سے پہلے موجود تھی! ہر طرف ظلم، شرک، شراب، جوا اور خون ریزی کا دور دورہ تھا۔ معصوم بچیوں کو زندہ زمین میں دفن کر دیا جاتا تھا، کمزوروں اور غلاموں کی کوئی قیمت نہ تھی، اور عورتوں کو انسان تک نہ سمجھا جاتا تھا۔ ساری دنیا جہالت کی گہری کھائی میں گرنے کو تھی کہ اللہ نے اپنے حبیب محمد مصطفیٰ ﷺ کو مبعوث فرما کر دنیا پر سب سے بڑا احسان فرمایا!',
        roman: 'Samieen-e-mohtaram! Zara chashm-e-tasawwur se us duniya ko dekhiye jo wiladat-e-Nabawi (SAW) se pehle maujood thi! Har taraf zulm, shirk, sharab, jua aur khoon-rezi ka daur daura tha. Masoom bachiyon ko zinda zameen mein dafn kar diya jata tha, kamzoron aur ghulamon ki koi qeemat na thi, aur auraton ko insaan tak na samjha jata tha. Saari duniya jahalat ki gehri khai mein girne ko thi ke Allah ne apne Habeeb Muhammad Mustafa (SAW) ko maboos farma kar duniya par sab se bada ehsaan farmaya!',
        hi: 'सामईन-ए-मोहतरम! ज़रा चश्म-ए-तसव्वुर से उस दुनिया को देखिए जो विलादत-ए-नबवी ﷺ से पहले मौजूद थी! हर तरफ़ ज़ुल्म, शिर्क, शराब, जुआ और ख़ूनरेज़ी का दौर-दौरा था। मासूम बच्चियों को ज़िंदा ज़मीन में दफ़्न कर दिया जाता था, कमज़ोरों और ग़ुलामों की कोई क़ीमत न थी, और औरतों को इंसान तक न समझा जाता था। सारी दुनिया जहालत की गहरी खाई में गिरने को थी कि अल्लाह ने अपने हबीब मुहम्मद मुस्तफ़ा ﷺ को मबऊस फ़रमाकर दुनिया पर सबसे बड़ा एहसान फ़रमाया!',
      },
      {
        ur: 'آپ ﷺ تشریف لائے تو کیا انقلاب برپا ہوا؟ جن بیٹیوں کو زندہ دفن کیا جاتا تھا، آپ ﷺ نے اعلان فرمایا کہ جو دو بیٹیوں کی اچھی تربیت کرے وہ جنت میں میرے ساتھ ہوگا! جس ماں کو حقیر سمجھا جاتا تھا، آپ ﷺ نے جنت اس کے قدموں کے نیچے رکھ دی! جس غلام بلالؓ کو تپتی ریت پر گھسیٹا جاتا تھا، آپ ﷺ نے انہیں کعبے کی چھت پر چڑھا کر اذان کا شرف عطا فرمایا!',
        roman: 'Aap (SAW) tashreef laaye to kya inqilab barpa hua? Jin betiyon ko zinda dafn kiya jata tha, Aap (SAW) ne elan farmaya ke jo do betiyon ki achhi tarbiyat kare woh jannat mein mere saath hoga! Jis maa ko haqeer samjha jata tha, Aap (SAW) ne jannat uske qadmon ke neeche rakh di! Jis ghulam Bilal (RA) ko tapti rait par ghaseeta jata tha, Aap (SAW) ne unhein Kaabe ki chhat par chadha kar azaan ka sharf ata farmaya!',
        hi: 'आप ﷺ तशरीफ़ लाए तो क्या इंक़िलाब बरपा हुआ? जिन बेटियों को ज़िंदा दफ़्न किया जाता था, आप ﷺ ने ऐलान फ़रमाया कि जो दो बेटियों की अच्छी तरबियत करे वह जन्नत में मेरे साथ होगा! जिस माँ को हक़ीर समझा जाता था, आप ﷺ ने जन्नत उसके क़दमों के नीचे रख दी! जिस ग़ुलाम बिलाल (रज़ि.) को तपती रेत पर घसीटा जाता था, आप ﷺ ने उन्हें काबे की छत पर चढ़ाकर अज़ान का शर्फ़ अता फ़रमाया!',
      },
      {
        ur: 'آپ ﷺ کی رحمت صرف انسانوں تک محدود نہ تھی بلکہ جانوروں، پرندوں اور درختوں تک پھیلی ہوئی تھی! ایک بھوکے اونٹ کی آنکھوں میں آنسو دیکھے تو مالک کو بلا کر سرزنش فرمائی۔ فتحِ مکہ کے دن جب تیرہ سال ظلم ڈھانے والے دشمن سر جھکائے کھڑے تھے، تو رحمتِ عالم ﷺ نے انتقام نہیں لیا بلکہ فرمایا: "جاؤ آج تم پر کوئی ملامت نہیں، تم سب آزاد ہو!" دنیا کی تاریخ میں ایسی رحمت کی کوئی دوسری مثال نہیں ملتی!',
        roman: 'Aap (SAW) ki rehmat sirf insaanon tak mehdood na thi balki janwaron, parindon aur darakhton tak phaili hui thi! Ek bhooke oont ki aankhon mein aansu dekhe to maalik ko bula kar sarzanish farmayi. Fatah-e-Makkah ke din jab terah saal zulm dhaane wale dushman sar jhukaye khade the, to Rehmat-e-Aalam (SAW) ne inteqam nahi liya balki farmaya: "Jaao aaj tum par koi malamat nahi, tum sab aazad ho!" Duniya ki tareekh mein aisi rehmat ki koi doosri misal nahi milti!',
        hi: 'आप ﷺ की रहमत सिर्फ़ इंसानों तक महदूद न थी बल्कि जानवरों, परिंदों और दरख़्तों तक फैली हुई थी! एक भूखे ऊँट की आँखों में आँसू देखे तो मालिक को बुलाकर सरज़निश फ़रमाई। फ़तह-ए-मक्का के दिन जब तेरह साल ज़ुल्म ढाने वाले दुश्मन सर झुकाए खड़े थे, तो रहमत-ए-आलम ﷺ ने इंतिक़ाम नहीं लिया बल्कि फ़रमाया: "जाओ आज तुम पर कोई मलामत नहीं, तुम सब आज़ाद हो!" दुनिया की तारीख़ में ऐसी रहमत की कोई दूसरी मिसाल नहीं मिलती!',
      },
      {
        ur: 'پیارے بھائیو! آج پوری دنیا بے چینی، ظلم اور نفرت کی آگ میں جل رہی ہے، اور اس کا واحد علاج رحمتِ عالم ﷺ کا پیغام ہے۔ ہمارا فرض ہے کہ ہم اپنے اخلاق، اپنی معاملہ فہمی، اپنی سچائی اور اپنے رحم دلانہ رویے سے دنیا کو دکھائیں کہ ہم کس عظیم اور رحیم نبی ﷺ کے امتی ہیں۔',
        roman: 'Pyaare bhaiyo! Aaj poori duniya becheni, zulm aur nafrat ki aag mein jal rahi hai, aur iska wahid ilaj Rehmat-e-Aalam (SAW) ka paigham hai. Hamara farz hai ke hum apne akhlaq, apni muamla-fehmi, apni sachai aur apne reham-dilana rawaiye se duniya ko dikhayein ke hum kis azeem aur raheem Nabi (SAW) ke ummati hain.',
        hi: 'प्यारे भाइयो! आज पूरी दुनिया बेचैनी, ज़ुल्म और नफ़रत की आग में जल रही है, और इसका वाहिद इलाज रहमत-ए-आलम ﷺ का पैग़ाम है। हमारा फ़र्ज़ है कि हम अपने अख़लाक़, अपनी मुआमला-फ़हमी, अपनी सच्चाई और अपने रहमदिलाना रवैये से दुनिया को दिखाएँ कि हम किस अज़ीम और रहीम नबी ﷺ के उम्मती हैं।',
      },
      {
        ur: 'آئیے ربیع الاول کے اس مبارک مہینے میں کثرت سے درود شریف پڑھیں، اپنے گھروں میں سیرتِ نبوی ﷺ کا مطالعہ کریں، اور اپنے دلوں کو مخلوقِ خدا کے لیے رحمت، ہمدردی اور خیرخواہی سے بھر لیں، کیونکہ رحم کرنے والوں پر ہی رحمٰن رحم فرماتا ہے!',
        roman: 'Aaiye Rabi-ul-Awwal ke is mubarak mahine mein kasrat se Durood Sharif padhein, apne gharon mein Seerat-e-Nabawi (SAW) ka mutala karein, aur apne dilon ko makhlooq-e-Khuda ke liye rehmat, hamdardi aur khairkhwahi se bhar lein, kyunki reham karne walon par hi Rehman reham farmata hai!',
        hi: 'आइए रबी-उल-अव्वल के इस मुबारक महीने में कसरत से दुरूद शरीफ़ पढ़ें, अपने घरों में सीरत-ए-नबवी ﷺ का मुताला करें, और अपने दिलों को मख़लूक़-ए-ख़ुदा के लिए रहमत, हमदर्दी और ख़ैरख़्वाही से भर लें, क्योंकि रहम करने वालों पर ही रहमान रहम फ़रमाता है!',
      },
    ],
    midSher: {
      line1: {
        ur: 'رحمتیں ان کی برسیں ہیں ہر اک انسان پر',
        roman: 'Rehmatein unki barsi hain har ik insaan par',
        hi: 'रहमतें उनकी बरसी हैं हर इक इंसान पर',
      },
      line2: {
        ur: 'ان کی آمد ہے بڑا احسان کل جہان پر',
        roman: 'Unki aamad hai bada ehsaan kul jahan par',
        hi: 'उनकी आमद है बड़ा एहसान कुल जहान पर',
      },
    },
    hadith: {
      reference: {
        ur: 'صحیح مسلم، کتاب الصلاۃ، حدیث 408',
        roman: 'Sahih Muslim, Kitab-us-Salat, Hadith 408',
        hi: 'सहीह मुस्लिम, किताब-उस-सलात, हदीस 408',
      },
      text: {
        ur: 'رسول اللہ ﷺ نے فرمایا: جو شخص مجھ پر ایک مرتبہ درود بھیجتا ہے، اللہ تعالیٰ اس پر دس رحمتیں نازل فرماتا ہے، اس کے دس گناہ معاف فرماتا ہے اور اس کے دس درجات بلند فرماتا ہے۔',
        roman: 'Rasoolullah (SAW) ne farmaya: Jo shakhs mujh par ek martaba durood bhejta hai, Allah Taala us par das rehmatein nazil farmata hai, uske das gunah maaf farmata hai aur uske das darajat buland farmata hai.',
        hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: जो शख़्स मुझ पर एक मर्तबा दुरूद भेजता है, अल्लाह तआला उस पर दस रहमतें नाज़िल फ़रमाता है, उसके दस गुनाह माफ़ फ़रमाता है और उसके दस दरजात बुलंद फ़रमाता है।',
      },
    },
    takeaway: {
      ur: 'آج کا عملی عہد: روزانہ کم از کم سو مرتبہ درودِ ابراہیمی پڑھنے کا معمول بنائیں، اپنے گھر والوں اور ماتحتوں کے ساتھ نرمی و رحمت کا برتاؤ کریں اور ہفتے میں ایک بار گھر میں سیرتِ طیبہ کا درس رکھیں۔',
      roman: 'Aaj ka amali ahad: Rozana kam az kam sau martaba Durood-e-Ibrahimi padhne ka mamool banayein, apne ghar walon aur matehton ke saath narmi-o-rehmat ka bartao karein aur hafte mein ek baar ghar mein Seerat-e-Tayyiba ka dars rakhein.',
      hi: 'आज का अमली अहद: रोज़ाना कम अज़ कम सौ मर्तबा दुरूद-ए-इब्राहीमी पढ़ने का मामूल बनाएँ, अपने घर वालों और मातहतों के साथ नरमी व रहमत का बर्ताव करें और हफ़्ते में एक बार घर में सीरत-ए-तय्यिबा का दर्स रखें।',
    },
    dua: {
      ur: 'اے اللہ! اپنے محبوب محمد مصطفیٰ ﷺ پر بے شمار درود و سلام نازل فرما، ہمیں آپ ﷺ کی سچی محبت، کامل اتباع اور کل قیامت کے دن حوضِ کوثر کا جام اور آپ ﷺ کی شفاعت نصیب فرما۔ آمین۔',
      roman: 'Ae Allah! Apne mehboob Muhammad Mustafa (SAW) par beshumar durood-o-salam nazil farma, humein Aap (SAW) ki sachi muhabbat, kamil ittiba aur kal qiyamat ke din Hauz-e-Kausar ka jaam aur Aap (SAW) ki shafaat naseeb farma. Aameen.',
      hi: 'ऐ अल्लाह! अपने महबूब मुहम्मद मुस्तफ़ा ﷺ पर बेशुमार दुरूद-ओ-सलाम नाज़िल फ़रमा, हमें आप ﷺ की सच्ची मुहब्बत, कामिल इत्तिबा और कल क़ियामत के दिन हौज़-ए-कौसर का जाम और आप ﷺ की शफ़ाअत नसीब फ़रमा। आमीन।',
    },
  },
  {
    id: 'rabi_ul_awwal-2',
    monthId: 'rabi_ul_awwal',
    orderInMonth: 2,
    title: {
      ur: 'اخلاقِ نبوی ﷺ — بہترین اسوۂ حسنہ',
      roman: 'Akhlaq-e-Nabawi (SAW) — Behtareen Uswa-e-Hasana',
      hi: 'अख़लाक़-ए-नबवी ﷺ — बेहतरीन उस्वा-ए-हसना',
    },
    occasion: {
      ur: 'ربیع الاول · سیرتِ طیبہ اور اعلیٰ اخلاق کی عملی تصویر',
      roman: 'Rabi-ul-Awwal · Seerat-e-Tayyiba aur Aala Akhlaq ki Amali Tasveer',
      hi: 'रबी-उल-अव्वल · सीरत-ए-तय्यिबा और आला अख़लाक़ की अमली तस्वीर',
    },
    quran: {
      arabic: 'لَّقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ لِّمَن كَانَ يَرْجُو اللَّهَ وَالْيَوْمَ الْآخِرَ',
      reference: {
        ur: 'سورۃ الاحزاب، آیت 21',
        roman: 'Surah Al-Ahzab, Ayat 21',
        hi: 'सूरह अल-अहज़ाब, आयत 21',
      },
      translation: {
        ur: 'بے شک تمہارے لیے اللہ کے رسول ﷺ کی زندگی میں بہترین نمونہ ہے، ہر اس شخص کے لیے جو اللہ اور آخرت کے دن کی امید رکھتا ہے۔',
        roman: 'Beshak tumhare liye Allah ke Rasool (SAW) ki zindagi mein behtareen namoona hai, har us shakhs ke liye jo Allah aur aakhirat ke din ki ummeed rakhta hai.',
        hi: 'बेशक तुम्हारे लिए अल्लाह के रसूल ﷺ की ज़िंदगी में बेहतरीन नमूना है, हर उस शख़्स के लिए जो अल्लाह और आख़िरत के दिन की उम्मीद रखता है।',
      },
    },
    openingShers: [
      {
        line1: {
          ur: 'اخلاقِ مصطفیٰ سے زمانہ مہک اٹھا',
          roman: 'Akhlaq-e-Mustafa se zamana mehak utha',
          hi: 'अख़लाक़-ए-मुस्तफ़ा से ज़माना महक उठा',
        },
        line2: {
          ur: 'پتھر دلوں میں پیار کا چشمہ ابل پڑا',
          roman: 'Patthar dilon mein pyaar ka chashma ubal pada',
          hi: 'पत्थर दिलों में प्यार का चश्मा उबल पड़ा',
        },
      },
      {
        line1: {
          ur: 'طائف کے پتھروں پہ دعاؤں کا سلسلہ',
          roman: 'Taif ke pattharon pe duaon ka silsila',
          hi: 'ताइफ़ के पत्थरों पे दुआओं का सिलसिला',
        },
        line2: {
          ur: 'ایسا کریم کون ہے آقا ﷺ کے سوا بھلا',
          roman: 'Aisa kareem kaun hai Aaqa (SAW) ke siwa bhala',
          hi: 'ऐसा करीम कौन है आक़ा ﷺ के सिवा भला',
        },
      },
    ],
    opening: {
      ur: 'معزز بزرگو اور عزیز بھائیو! السلام علیکم ورحمۃ اللہ وبرکاتہ۔ اللہ تعالیٰ نے اپنے نبی ﷺ کی تعریف میں جب گواہی دی تو نہ مال کی بات کی، نہ محلوں کی، بلکہ فرمایا: "وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ — بے شک آپ اخلاق کے سب سے بلند مرتبے پر فائز ہیں!" آج ربیع الاول میں ہم اس عظیم اخلاق کے چند ایسے تابناک موتی دیکھیں گے جنہوں نے دشمنوں کو بھی گرویدہ بنا لیا!',
      roman: 'Muazzaz buzurgo aur aziz bhaiyo! Assalamu Alaikum wa Rahmatullahi wa Barakatuh. Allah Taala ne apne Nabi (SAW) ki tareef mein jab gawahi di to na maal ki baat ki, na mehlon ki, balki farmaya: "Wa innaka la-ala khuluqin azeem — Beshak aap akhlaq ke sab se buland martabe par faiz hain!" Aaj Rabi-ul-Awwal mein hum us azeem akhlaq ke chand aise taabnaak moti dekhenge jinhon ne dushmanon ko bhi garweeda bana liya!',
      hi: 'मुअज़्ज़ज़ बुज़ुर्गो और अज़ीज़ भाइयो! अस्सलामु अलैकुम व रहमतुल्लाहि व बरकातुहू। अल्लाह तआला ने अपने नबी ﷺ की तारीफ़ में जब गवाही दी तो न माल की बात की, न महलों की, बल्कि फ़रमाया: "व इन्नका ल-अला ख़ुलुक़िन अज़ीम — बेशक आप अख़लाक़ के सबसे बुलंद मर्तबे पर फ़ाइज़ हैं!" आज रबी-उल-अव्वल में हम उस अज़ीम अख़लाक़ के चंद ऐसे ताबनाक मोती देखेंगे जिन्होंने दुश्मनों को भी गरवीदा बना लिया!',
    },
    paragraphs: [
      {
        ur: 'سامعینِ کرام! ام المؤمنین حضرت عائشہ صدیقہؓ سے جب کسی نے پوچھا کہ حضور ﷺ کا اخلاق کیسا تھا؟ تو آپؓ نے ایک جملے میں سمندر بند کر دیا اور فرمایا: "کَانَ خُلُقُهُ الْقُرْآنَ — آپ ﷺ کا اخلاق چلتا پھرتا قرآن تھا!" یعنی قرآن جس سچائی، امانت، عفو و درگزر اور حلم کا حکم دیتا ہے، حضور ﷺ اس کی جیتی جاگتی تصویر تھے۔',
        roman: 'Samieen-e-kiram! Umm-ul-Momineen Hazrat Aisha Siddiqa (RA) se jab kisi ne poocha ke Huzoor (SAW) ka akhlaq kaisa tha? To Aap (RA) ne ek jumle mein samandar band kar diya aur farmaya: "Kaana khuluquhul Quran — Aap (SAW) ka akhlaq chalta phirta Quran tha!" Yaani Quran jis sachai, amanat, afw-o-darguzar aur hilm ka hukm deta hai, Huzoor (SAW) uski jeeti jaagti tasveer the.',
        hi: 'सामईन-ए-किराम! उम्मुल-मोमिनीन हज़रत आइशा सिद्दीक़ा (रज़ि.) से जब किसी ने पूछा कि हुज़ूर ﷺ का अख़लाक़ कैसा था? तो आप (रज़ि.) ने एक जुमले में समंदर बंद कर दिया और फ़रमाया: "काना ख़ुलुक़ुहुल क़ुरआन — आप ﷺ का अख़लाक़ चलता-फिरता क़ुरआन था!" यानी क़ुरआन जिस सच्चाई, अमानत, अफ़्व-ओ-दरगुज़र और हिल्म का हुक्म देता है, हुज़ूर ﷺ उसकी जीती-जागती तस्वीर थे।',
      },
      {
        ur: 'ذرا طائف کی وادی کو یاد کیجیے! حضور ﷺ توحید کی دعوت دینے گئے تو اوباشوں نے آپ ﷺ پر پتھروں کی بارش کر دی، یہاں تک کہ نعلین مبارک خون سے بھر گئیں۔ پہاڑوں کے فرشتے نے آ کر عرض کیا: یا رسول اللہ! حکم دیجیے تو دونوں پہاڑوں کو ملا کر انہیں پیس دوں! مگر رحمتِ عالم ﷺ نے فرمایا: "نہیں! مجھے امید ہے کہ اللہ ان کی نسلوں سے ایسے لوگ پیدا فرمائے گا جو صرف ایک اللہ کی عبادت کریں گے!" بتائیے، کیا اتنا بلند حوصلہ کسی اور انسان میں ہو سکتا ہے؟',
        roman: 'Zara Taif ki waadi ko yaad kijiye! Huzoor (SAW) tauheed ki dawat dene gaye to aubashon ne Aap (SAW) par pattharon ki barish kar di, yahan tak ke nalain mubarak khoon se bhar gayin. Pahadon ke farishte ne aa kar arz kiya: Ya Rasoolullah! Hukm dijiye to donon pahadon ko mila kar inhein pees doon! Magar Rehmat-e-Aalam (SAW) ne farmaya: "Nahi! Mujhe ummeed hai ke Allah inki naslon se aise log paida farmayega jo sirf ek Allah ki ibadat karenge!" Bataiye, kya itna buland hausla kisi aur insaan mein ho sakta hai?',
        hi: 'ज़रा ताइफ़ की वादी को याद कीजिए! हुज़ूर ﷺ तौहीद की दावत देने गए तो औबाशों ने आप ﷺ पर पत्थरों की बारिश कर दी, यहाँ तक कि नअलैन मुबारक ख़ून से भर गईं। पहाड़ों के फ़रिश्ते ने आकर अर्ज़ किया: या रसूलुल्लाह! हुक्म दीजिए तो दोनों पहाड़ों को मिलाकर इन्हें पीस दूँ! मगर रहमत-ए-आलम ﷺ ने फ़रमाया: "नहीं! मुझे उम्मीद है कि अल्लाह इनकी नस्लों से ऐसे लोग पैदा फ़रमाएगा जो सिर्फ़ एक अल्लाह की इबादत करेंगे!" बताइए, क्या इतना बुलंद हौसला किसी और इंसान में हो सकता है?',
      },
      {
        ur: 'گھر کے اندر حضور ﷺ کا اخلاق ملاحظہ کیجیے! حضرت انسؓ فرماتے ہیں کہ میں نے دس سال آپ ﷺ کی خدمت کی، واللہ! کبھی آپ ﷺ نے مجھے اُف تک نہ کہا، کبھی نہ پوچھا کہ یہ کیوں کیا اور وہ کیوں نہ کیا! آپ ﷺ اپنے جوتے خود گانٹھ لیتے، گھر کے کاموں میں ازواجِ مطہراتؓ کا ہاتھ بٹاتے، بچوں کو سلام کرنے میں پہل فرماتے اور مسکرا کر گفتگو فرماتے۔',
        roman: 'Ghar ke andar Huzoor (SAW) ka akhlaq mulahiza kijiye! Hazrat Anas (RA) farmate hain ke maine das saal Aap (SAW) ki khidmat ki, Wallah! Kabhi Aap (SAW) ne mujhe uff tak na kaha, kabhi na poocha ke yeh kyun kiya aur woh kyun na kiya! Aap (SAW) apne joote khud gaanth lete, ghar ke kaamon mein azwaj-e-mutahharat (RA) ka haath batate, bachon ko salam karne mein pehel farmate aur muskura kar guftagu farmate.',
        hi: 'घर के अंदर हुज़ूर ﷺ का अख़लाक़ मुलाहिज़ा कीजिए! हज़रत अनस (रज़ि.) फ़रमाते हैं कि मैंने दस साल आप ﷺ की ख़िदमत की, वल्लाह! कभी आप ﷺ ने मुझे उफ़ तक न कहा, कभी न पूछा कि यह क्यों किया और वह क्यों न किया! आप ﷺ अपने जूते ख़ुद गाँठ लेते, घर के कामों में अज़वाज-ए-मुतह्हरात (रज़ि.) का हाथ बँटाते, बच्चों को सलाम करने में पहल फ़रमाते और मुस्कुराकर गुफ़्तगू फ़रमाते।',
      },
      {
        ur: 'آج ہمیں سوچنا چاہیے کہ ہمارے گھروں اور بازاروں میں غصہ، بدزبانی، تکبر اور گالی گلوچ کیوں بڑھ رہی ہے؟ یاد رکھیے! اسلام دنیا میں تلوار سے نہیں بلکہ مسلمانوں کے پاکیزہ اخلاق، سچائی اور حسنِ معاملہ سے پھیلا تھا۔ اگر ہمارا اخلاق خراب ہو تو ہماری عبادت کا نور بھی ماند پڑ جاتا ہے۔',
        roman: 'Aaj humein sochna chahiye ke hamare gharon aur bazaron mein ghussa, bad-zabani, takabbur aur gaali-galoch kyun badh rahi hai? Yaad rakhiye! Islam duniya mein talwar se nahi balki Musalmanon ke pakeeza akhlaq, sachai aur husn-e-muamla se phaila tha. Agar hamara akhlaq kharab ho to hamari ibadat ka noor bhi maand pad jata hai.',
        hi: 'आज हमें सोचना चाहिए कि हमारे घरों और बाज़ारों में ग़ुस्सा, बदज़बानी, तकब्बुर और गाली-गलौच क्यों बढ़ रही है? याद रखिए! इस्लाम दुनिया में तलवार से नहीं बल्कि मुसलमानों के पाकीज़ा अख़लाक़, सच्चाई और हुस्न-ए-मुआमला से फैला था। अगर हमारा अख़लाक़ ख़राब हो तो हमारी इबादत का नूर भी मंद पड़ जाता है।',
      },
      {
        ur: 'بھائیو! اگر ہم واقعی چاہتے ہیں کہ کل قیامت کے دن نبی کریم ﷺ کی مجلس میں سب سے قریب بیٹھنے کا شرف ملے، تو آج سے غصہ پی جانا، معاف کر دینا، سچ بولنا اور ہر چھوٹے بڑے کے ساتھ عزت و نرمی سے پیش آنا اپنی پہچان بنا لیں!',
        roman: 'Bhaiyo! Agar hum waqai chahte hain ke kal qiyamat ke din Nabi Kareem (SAW) ki majlis mein sab se qareeb baithne ka sharf mile, to aaj se ghussa pee jana, maaf kar dena, sach bolna aur har chhote bade ke saath izzat-o-narmi se pesh aana apni pehchan bana lein!',
        hi: 'भाइयो! अगर हम वाक़ई चाहते हैं कि कल क़ियामत के दिन नबी करीम ﷺ की मजलिस में सबसे क़रीब बैठने का शर्फ़ मिले, तो आज से ग़ुस्सा पी जाना, माफ़ कर देना, सच बोलना और हर छोटे-बड़े के साथ इज़्ज़त-ओ-नरमी से पेश आना अपनी पहचान बना लें!',
      },
    ],
    midSher: {
      line1: {
        ur: 'کردار اگر سچا ہو تو دل جیت لیتا ہے',
        roman: 'Kirdar agar sacha ho to dil jeet leta hai',
        hi: 'किरदार अगर सच्चा हो तो दिल जीत लेता है',
      },
      line2: {
        ur: 'اخلاقِ نبی ﷺ آج بھی دنیا کو جیتتا ہے',
        roman: 'Akhlaq-e-Nabi (SAW) aaj bhi duniya ko jeetta hai',
        hi: 'अख़लाक़-ए-नबी ﷺ आज भी दुनिया को जीतता है',
      },
    },
    hadith: {
      reference: {
        ur: 'جامع الترمذی، ابواب البر والصلۃ، حدیث 2018',
        roman: 'Jami At-Tirmidhi, Abwab-ul-Birr was-Silah, Hadith 2018',
        hi: 'जामे अत-तिर्मिज़ी, अबवाब-उल-बिर्र वस-सिला, हदीस 2018',
      },
      text: {
        ur: 'رسول اللہ ﷺ نے فرمایا: قیامت کے دن تم میں سے مجھے سب سے زیادہ محبوب اور مجلس کے اعتبار سے سب سے زیادہ قریب وہ لوگ ہوں گے جن کے اخلاق سب سے اچھے ہوں گے۔',
        roman: 'Rasoolullah (SAW) ne farmaya: Qiyamat ke din tum mein se mujhe sab se zyada mehboob aur majlis ke aitibar se sab se zyada qareeb woh log honge jinke akhlaq sab se achhe honge.',
        hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: क़ियामत के दिन तुममें से मुझे सबसे ज़्यादा महबूब और मजलिस के ऐतिबार से सबसे ज़्यादा क़रीब वह लोग होंगे जिनके अख़लाक़ सबसे अच्छे होंगे।',
      },
    },
    takeaway: {
      ur: 'آج کا عملی عہد: آج سے گھر کے اندر اور باہر نرم لہجہ اختیار کریں، غصے کی حالت میں خاموش ہو جائیں، سچائی و امانت کو لازم پکڑیں اور معاف کرنے کی سنت زندہ کریں۔',
      roman: 'Aaj ka amali ahad: Aaj se ghar ke andar aur bahar narm lehja ikhtiyar karein, ghusse ki halat mein khamosh ho jaayein, sachai-o-amanat ko lazim pakdein aur maaf karne ki sunnat zinda karein.',
      hi: 'आज का अमली अहद: आज से घर के अंदर और बाहर नर्म लहजा इख़्तियार करें, ग़ुस्से की हालत में ख़ामोश हो जाएँ, सच्चाई व अमानत को लाज़िम पकड़ें और माफ़ करने की सुन्नत ज़िंदा करें।',
    },
    dua: {
      ur: 'اے اللہ! ہمارے اخلاق کو اپنے حبیب ﷺ کے مبارک اخلاق کے سانچے میں ڈھال دے، ہمارے دلوں سے غصہ، تکبر اور سختی نکال دے، اور ہمیں قیامت کے دن حضور ﷺ کی قربت نصیب فرما۔ آمین۔',
      roman: 'Ae Allah! Hamare akhlaq ko apne Habeeb (SAW) ke mubarak akhlaq ke saanche mein dhaal de, hamare dilon se ghussa, takabbur aur sakhti nikaal de, aur humein qiyamat ke din Huzoor (SAW) ki qurbat naseeb farma. Aameen.',
      hi: 'ऐ अल्लाह! हमारे अख़लाक़ को अपने हबीब ﷺ के मुबारक अख़लाक़ के साँचे में ढाल दे, हमारे दिलों से ग़ुस्सा, तकब्बुर और सख़्ती निकाल दे, और हमें क़ियामत के दिन हुज़ूर ﷺ की क़ुर्बत नसीब फ़रमा। आमीन।',
    },
  },
  {
    id: 'rabi_ul_awwal-3',
    monthId: 'rabi_ul_awwal',
    orderInMonth: 3,
    title: {
      ur: 'سچی محبتِ رسول ﷺ اور اتباعِ سنت کا عملی تقاضا',
      roman: 'Sachi Muhabbat-e-Rasool (SAW) aur Ittiba-e-Sunnat ka Amali Taqaza',
      hi: 'सच्ची मुहब्बत-ए-रसूल ﷺ और इत्तिबा-ए-सुन्नत का अमली तक़ाज़ा',
    },
    occasion: {
      ur: 'ربیع الاول کا آخری جمعہ · عشقِ رسول ﷺ کی کسوٹی یعنی اطاعتِ سنت',
      roman: 'Rabi-ul-Awwal ka Aakhiri Juma · Ishq-e-Rasool (SAW) ki Kasauti yaani Itaat-e-Sunnat',
      hi: 'रबी-उल-अव्वल का आख़िरी जुमा · इश्क़-ए-रसूल ﷺ की कसौटी यानी इताअत-ए-सुन्नत',
    },
    quran: {
      arabic: 'قُلْ إِن كُنتُمْ تُحِبُّونَ اللَّهَ فَاتَّبِعُونِي يُحْبِبْكُمُ اللَّهُ وَيَغْفِرْ لَكُمْ ذُنُوبَكُمْ',
      reference: {
        ur: 'سورہ آلِ عمران، آیت 31',
        roman: 'Surah Aal-e-Imran, Ayat 31',
        hi: 'सूरह आल-ए-इमरान, आयत 31',
      },
      translation: {
        ur: 'کہہ دیجیے: اگر تم اللہ سے محبت کرتے ہو تو میری پیروی کرو، اللہ تم سے محبت کرے گا اور تمہارے گناہ معاف فرما دے گا۔',
        roman: 'Keh dijiye: Agar tum Allah se muhabbat karte ho to meri pairwi karo, Allah tum se muhabbat karega aur tumhare gunah maaf farma dega.',
        hi: 'कह दीजिए: अगर तुम अल्लाह से मुहब्बत करते हो तो मेरी पैरवी करो, अल्लाह तुमसे मुहब्बत करेगा और तुम्हारे गुनाह माफ़ फ़रमा देगा।',
      },
    },
    openingShers: [
      {
        line1: {
          ur: 'کی محمد ﷺ سے وفا تو نے تو ہم تیرے ہیں',
          roman: 'Ki Muhammad (SAW) se wafa tu ne to hum tere hain',
          hi: 'की मुहम्मद ﷺ से वफ़ा तूने तो हम तेरे हैं',
        },
        line2: {
          ur: 'یہ جہاں چیز ہے کیا لوح و قلم تیرے ہیں',
          roman: 'Yeh jahan cheez hai kya lauh-o-qalam tere hain',
          hi: 'यह जहाँ चीज़ है क्या लौह-ओ-क़लम तेरे हैं',
        },
      },
      {
        line1: {
          ur: 'سنتِ خیر الوریٰ ہے زندگی کا افتخار',
          roman: 'Sunnat-e-Khair-ul-Wara hai zindagi ka iftikhar',
          hi: 'सुन्नत-ए-ख़ैरुल-वरा है ज़िंदगी का इफ़्तिख़ार',
        },
        line2: {
          ur: 'عشق سچا وہ ہے جو ڈھل جائے ان کے رنگ میں',
          roman: 'Ishq sacha woh hai jo dhal jaaye unke rang mein',
          hi: 'इश्क़ सच्चा वह है जो ढल जाए उनके रंग में',
        },
      },
    ],
    opening: {
      ur: 'عاشقانِ مصطفیٰ ﷺ اور میرے پیارے بھائیو! السلام علیکم ورحمۃ اللہ وبرکاتہ۔ دنیا میں ہر مسلمان کے سینے میں رسول اللہ ﷺ کی محبت دھڑکتی ہے۔ لیکن آج ربیع الاول کے اس آخری جمعے میں ہمیں پوری دیانتداری کے ساتھ خود سے یہ سوال کرنا ہے کہ کیا ہماری محبت صرف نعروں اور محفلوں تک محدود ہے، یا ہماری چال ڈھال، کاروبار، لباس اور عبادت میں بھی سنتِ نبوی ﷺ کی خوشبو بسی ہوئی ہے؟',
      roman: 'Aashiqan-e-Mustafa (SAW) aur mere pyaare bhaiyo! Assalamu Alaikum wa Rahmatullahi wa Barakatuh. Duniya mein har Musalman ke seene mein Rasoolullah (SAW) ki muhabbat dhadakti hai. Lekin aaj Rabi-ul-Awwal ke is aakhiri Jume mein humein poori diyanatdari ke saath khud se yeh sawal karna hai ke kya hamari muhabbat sirf naaron aur mehfilon tak mehdood hai, ya hamari chaal-dhaal, karobar, libas aur ibadat mein bhi sunnat-e-Nabawi (SAW) ki khushbu basi hui hai?',
      hi: 'आशिक़ान-ए-मुस्तफ़ा ﷺ और मेरे प्यारे भाइयो! अस्सलामु अलैकुम व रहमतुल्लाहि व बरकातुहू। दुनिया में हर मुसलमान के सीने में रसूलुल्लाह ﷺ की मुहब्बत धड़कती है। लेकिन आज रबी-उल-अव्वल के इस आख़िरी जुमे में हमें पूरी दयानतदारी के साथ ख़ुद से यह सवाल करना है कि क्या हमारी मुहब्बत सिर्फ़ नारों और महफ़िलों तक महदूद है, या हमारी चाल-ढाल, कारोबार, लिबास और इबादत में भी सुन्नत-ए-नबवी ﷺ की ख़ुशबू बसी हुई है?',
    },
    paragraphs: [
      {
        ur: 'سامعینِ کرام! قرآنِ مجید نے محبت کی کسوٹی طے کر دی ہے—وہ کسوٹی ہے "اتباعِ سنت"! عربی شاعر نے سچ کہا کہ اگر تیری محبت سچی ہوتی تو تو اپنے محبوب کی اطاعت کرتا، کیونکہ محب اپنے محبوب کا فرماں بردار ہوتا ہے۔ صحابہ کرامؓ کا عشقِ رسول ﷺ دیکھنا ہو تو دیکھیے کہ وہ آپ ﷺ کے ہر اشارے پر اپنی جان، مال اور عادتیں قربان کر دیتے تھے!',
        roman: 'Samieen-e-kiram! Quran-e-Majeed ne muhabbat ki kasauti tay kar di hai—woh kasauti hai "Ittiba-e-Sunnat"! Arabi shayar ne sach kaha ke agar teri muhabbat sachi hoti to tu apne mehboob ki itaat karta, kyunki muhib apne mehboob ka farmanbardar hota hai. Sahaba-e-Kiram (RA) ka ishq-e-Rasool (SAW) dekhna ho to dekhiye ke woh Aap (SAW) ke har ishare par apni jaan, maal aur aadatein qurban kar dete the!',
        hi: 'सामईन-ए-किराम! क़ुरआन-ए-मजीद ने मुहब्बत की कसौटी तय कर दी है—वह कसौटी है "इत्तिबा-ए-सुन्नत"! अरबी शायर ने सच कहा कि अगर तेरी मुहब्बत सच्ची होती तो तू अपने महबूब की इताअत करता, क्योंकि मुहिब अपने महबूब का फ़रमाँबरदार होता है। सहाबा-ए-किराम (रज़ि.) का इश्क़-ए-रसूल ﷺ देखना हो तो देखिए कि वह आप ﷺ के हर इशारे पर अपनी जान, माल और आदतें क़ुर्बान कर देते थे!',
      },
      {
        ur: 'ایک مرتبہ حضور ﷺ مسجد میں خطبہ دے رہے تھے، آپ ﷺ نے فرمایا: "بیٹھ جاؤ!" حضرت عبداللہ بن مسعودؓ ابھی مسجد کے باہر گلی میں تھے، آواز کان میں پڑی تو وہیں راستے میں بیٹھ گئے! کسی نے پوچھا باہر کیوں بیٹھ گئے؟ فرمایا: میرے نبی ﷺ کا حکم کان میں پڑا، کیا معلوم اندر پہنچنے تک سانس باقی رہے یا نہ رہے، میں اپنے محبوب کے حکم کی تعمیل میں ایک لمحہ تاخیر گوارا نہیں کر سکتا! یہ تھی سچی محبت!',
        roman: 'Ek martaba Huzoor (SAW) masjid mein khutba de rahe the, Aap (SAW) ne farmaya: "Baith jaao!" Hazrat Abdullah bin Masood (RA) abhi masjid ke bahar gali mein the, aawaz kaan mein padi to wahin raaste mein baith gaye! Kisi ne poocha bahar kyun baith gaye? Farmaya: Mere Nabi (SAW) ka hukm kaan mein pada, kya maloom andar pahunchne tak saans baqi rahe ya na rahe, main apne mehboob ke hukm ki taameel mein ek lamha taakheer gawara nahi kar sakta! Yeh thi sachi muhabbat!',
        hi: 'एक मर्तबा हुज़ूर ﷺ मस्जिद में ख़ुत्बा दे रहे थे, आप ﷺ ने फ़रमाया: "बैठ जाओ!" हज़रत अब्दुल्लाह बिन मसऊद (रज़ि.) अभी मस्जिद के बाहर गली में थे, आवाज़ कान में पड़ी तो वहीं रास्ते में बैठ गए! किसी ने पूछा बाहर क्यों बैठ गए? फ़रमाया: मेरे नबी ﷺ का हुक्म कान में पड़ा, क्या मालूम अंदर पहुँचने तक साँस बाक़ी रहे या न रहे, मैं अपने महबूब के हुक्म की तामील में एक लम्हा ताख़ीर गवारा नहीं कर सकता! यह थी सच्ची मुहब्बत!',
      },
      {
        ur: 'آج ہمارے نوجوان غیروں کے فیشن، بالوں کے انداز اور طور طریقوں کی نقل تو بڑے شوق سے کرتے ہیں، مگر سنتِ نبوی ﷺ پر عمل کرتے ہوئے شرم محسوس کرتے ہیں! میرے نوجوان بھائیو! فخر کی بات غیروں کی نقل نہیں بلکہ دو جہاں کے سردار محمد مصطفیٰ ﷺ کی سنت کو سینے سے لگانا ہے۔ مسواک کرنا، دائیں ہاتھ سے کھانا پینا، سلام کو عام کرنا، والدین کی عزت کرنا اور نماز کو آنکھوں کی ٹھنڈک بنانا—یہ سب وہ سنتیں ہیں جو ہماری دنیا بھی سنوارتی ہیں اور آخرت بھی!',
        roman: 'Aaj hamare naujawan ghairon ke fashion, baalon ke andaz aur taur-tareeqon ki naql to bade shauq se karte hain, magar sunnat-e-Nabawi (SAW) par amal karte hue sharm mehsoos karte hain! Mere naujawan bhaiyo! Fakhr ki baat ghairon ki naql nahi balki do jahan ke sardaar Muhammad Mustafa (SAW) ki sunnat ko seene se lagana hai. Miswak karna, daayein haath se khana peena, salam ko aam karna, walidain ki izzat karna aur namaz ko aankhon ki thandak banana—yeh sab woh sunnatein hain jo hamari duniya bhi sanwarti hain aur aakhirat bhi!',
        hi: 'आज हमारे नौजवान ग़ैरों के फ़ैशन, बालों के अंदाज़ और तौर-तरीक़ों की नक़ल तो बड़े शौक़ से करते हैं, मगर सुन्नत-ए-नबवी ﷺ पर अमल करते हुए शर्म महसूस करते हैं! मेरे नौजवान भाइयो! फ़ख़्र की बात ग़ैरों की नक़ल नहीं बल्कि दो जहाँ के सरदार मुहम्मद मुस्तफ़ा ﷺ की सुन्नत को सीने से लगाना है। मिस्वाक करना, दाएँ हाथ से खाना-पीना, सलाम को आम करना, वालिदैन की इज़्ज़त करना और नमाज़ को आँखों की ठंडक बनाना—यह सब वह सुन्नतें हैं जो हमारी दुनिया भी सँवारती हैं और आख़िरत भी!',
      },
      {
        ur: 'یاد رکھیے! فتنوں اور غفلت کے اس دور میں جو شخص حضور ﷺ کی ایک مٹی ہوئی سنت کو زندہ کرے، اللہ تعالیٰ اسے غیر معمولی اجر عطا فرماتا ہے۔ جس طرح ہم ربیع الاول میں روشنی اور چراغاں کرتے ہیں، اسی طرح اپنے دلوں اور گھروں کو سنتِ رسول ﷺ کی روشنی سے جگمگانا ہمارا اصل مشن ہونا چاہیے!',
        roman: 'Yaad rakhiye! Fitnon aur ghaflat ke is daur mein jo shakhs Huzoor (SAW) ki ek miti hui sunnat ko zinda kare, Allah Taala use ghair-mamooli ajr ata farmata hai. Jis tarah hum Rabi-ul-Awwal mein roshni aur chiraghan karte hain, usi tarah apne dilon aur gharon ko sunnat-e-Rasool (SAW) ki roshni se jagmagana hamara asal mission hona chahiye!',
        hi: 'याद रखिए! फ़ितनों और ग़फ़लत के इस दौर में जो शख़्स हुज़ूर ﷺ की एक मिटी हुई सुन्नत को ज़िंदा करे, अल्लाह तआला उसे ग़ैर-मामूली अज्र अता फ़रमाता है। जिस तरह हम रबी-उल-अव्वल में रोशनी और चिराग़ाँ करते हैं, उसी तरह अपने दिलों और घरों को सुन्नत-ए-रसूल ﷺ की रोशनी से जगमगाना हमारा असल मिशन होना चाहिए!',
      },
      {
        ur: 'آئیے آج ہم سب یہ فیصلہ کر کے اٹھیں کہ ہم اپنی زندگی کے ہر شعبے—شادی بیاہ، تجارت، دوستی اور عبادت—سے ہر رسم و بدعت کو نکال کر سنتِ محمدی ﷺ کو اپنائیں گے۔ پھر اللہ کا وعدہ ہے کہ نہ صرف اللہ ہم سے محبت فرمائے گا بلکہ ہمارے سارے گناہ بھی بخش دے گا!',
        roman: 'Aaiye aaj hum sab yeh faisla kar ke uthein ke hum apni zindagi ke har shobe—shadi-biyah, tijarat, dosti aur ibadat—se har rasm-o-bidat ko nikaal kar sunnat-e-Muhammadi (SAW) ko apnayenge. Phir Allah ka wada hai ke na sirf Allah hum se muhabbat farmayega balki hamare saare gunah bhi bakhsh dega!',
        hi: 'आइए आज हम सब यह फ़ैसला करके उठें कि हम अपनी ज़िंदगी के हर शोबे—शादी-ब्याह, तिजारत, दोस्ती और इबादत—से हर रस्म-ओ-बिदअत को निकालकर सुन्नत-ए-मुहम्मदी ﷺ को अपनाएँगे। फिर अल्लाह का वादा है कि न सिर्फ़ अल्लाह हमसे मुहब्बत फ़रमाएगा बल्कि हमारे सारे गुनाह भी बख़्श देगा!',
      },
    ],
    midSher: {
      line1: {
        ur: 'دعویٰ نہیں عمل سے محبت کا حق ادا ہو',
        roman: 'Dawa nahi amal se muhabbat ka haq ada ho',
        hi: 'दावा नहीं अमल से मुहब्बत का हक़ अदा हो',
      },
      line2: {
        ur: 'سنت کا نور ہر اک قدم پر رفیق ہو',
        roman: 'Sunnat ka noor har ik qadam par rafeeq ho',
        hi: 'सुन्नत का नूर हर इक क़दम पर रफ़ीक़ हो',
      },
    },
    hadith: {
      reference: {
        ur: 'صحیح البخاری، کتاب الایمان، حدیث 15',
        roman: 'Sahih Al-Bukhari, Kitab-ul-Iman, Hadith 15',
        hi: 'सहीह अल-बुख़ारी, किताब-उल-ईमान, हदीस 15',
      },
      text: {
        ur: 'رسول اللہ ﷺ نے فرمایا: تم میں سے کوئی شخص اس وقت تک کامل مومن نہیں ہو سکتا جب تک کہ میں اس کے نزدیک اس کے والدین، اس کی اولاد اور تمام لوگوں سے زیادہ محبوب نہ ہو جاؤں۔',
        roman: 'Rasoolullah (SAW) ne farmaya: Tum mein se koi shakhs us waqt tak kamil momin nahi ho sakta jab tak ke main uske nazdeek uske walidain, uski aulad aur tamam logon se zyada mehboob na ho jaaoon.',
        hi: 'रसूलुल्लाह ﷺ ने फ़रमाया: तुममें से कोई शख़्स उस वक़्त तक कामिल मोमिन नहीं हो सकता जब तक कि मैं उसके नज़दीक उसके वालिदैन, उसकी औलाद और तमाम लोगों से ज़्यादा महबूब न हो जाऊँ।',
      },
    },
    takeaway: {
      ur: 'آج کا عملی عہد: آج ہی سے کم از کم تین مسنون اعمال—سلام میں پہل، مسواک کی پابندی اور کھانے پینے کی سنتیں—اپنی روزمرہ زندگی میں مضبوطی سے شامل کریں۔',
      roman: 'Aaj ka amali ahad: Aaj hi se kam az kam teen masnoon amaal—salam mein pehel, miswak ki pabandi aur khane peene ki sunnatein—apni rozmarra zindagi mein mazbooti se shamil karein.',
      hi: 'आज का अमली अहद: आज ही से कम अज़ कम तीन मसनून आमाल—सलाम में पहल, मिस्वाक की पाबंदी और खाने-पीने की सुन्नतें—अपनी रोज़मर्रा ज़िंदगी में मज़बूती से शामिल करें।',
    },
    dua: {
      ur: 'اے اللہ! ہمارے دلوں کو اپنے پیارے حبیب ﷺ کی سچی محبت سے سرشار فرما، ہمیں آپ ﷺ کی ہر سنت پر عمل کرنے کی توفیق دے، اور جنت الفردوس میں اپنے محبوب ﷺ کا پڑوس نصیب فرما۔ آمین۔',
      roman: 'Ae Allah! Hamare dilon ko apne pyaare Habeeb (SAW) ki sachi muhabbat se sarshar farma, humein Aap (SAW) ki har sunnat par amal karne ki taufiq de, aur Jannat-ul-Firdaus mein apne mehboob (SAW) ka pados naseeb farma. Aameen.',
      hi: 'ऐ अल्लाह! हमारे दिलों को अपने प्यारे हबीब ﷺ की सच्ची मुहब्बत से सरशार फ़रमा, हमें आप ﷺ की हर सुन्नत पर अमल करने की तौफ़ीक़ दे, और जन्नतुल-फ़िरदौस में अपने महबूब ﷺ का पड़ोस नसीब फ़रमा। आमीन।',
    },
  },
];
