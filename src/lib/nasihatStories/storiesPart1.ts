import { NasihatStory } from './types';

/**
 * Stories 1–4 (one of each theme & one of each traditional setting):
 *  1. honesty      × bazaar_friends  — तराज़ू का एक दाना (A Single Grain on the Scale)
 *  2. parents      × home_mother     — माँ के ठंडे हाथ (Mother's Cold Hands)
 *  3. compassion   × village_mosque  — मस्जिद की सीढ़ियों पर रोटियाँ (Loaves on the Mosque Steps)
 *  4. prayer       × madrasa_group   — वज़ू का पानी और फ़ज्र की अज़ान (Wudu Water and the Call of Fajr)
 */
export const NASIHAT_STORIES_PART_1: NasihatStory[] = [
  {
    id: 'nasihat-01',
    episodeNumber: 1,
    isFlagshipFilm: true,
    theme: 'honesty',
    setting: 'bazaar_friends',
    durationSec: 180,
    title: {
      hi: 'तराज़ू का एक दाना',
      ur: 'ترازو کا ایک دانہ',
      en: 'A Single Grain on the Scale',
    },
    subtitle: {
      hi: 'ओरिजिनल मल्टी-वॉइस फ़िल्म · दादा, पोता, माँ और दो दोस्तों की दास्तान',
      ur: 'اوریجنل ملٹی وائس فلم · دادا، پوتا، ماں اور دو دوستوں کی داستان',
      en: 'Original multi-voice film · Grandfather, grandson, mother & two merchants',
    },
    summary: {
      hi: 'पुराने इस्लामी बाज़ार में दो दोस्त गेहूँ बेचते हैं। बारिश से भीगे एक दाने के इम्तिहान में दादा जान, नन्हे पोते हामिद और घर इंतज़ार करती अम्मी जान के संवाद मिलकर दिखाते हैं कि सच्ची ईमानदारी ही दिल का सुकून और रिज़्क़ की बरकत है।',
      ur: 'پرانے اسلامی بازار میں دو دوست گندم بیچتے ہیں۔ بارش سے بھیگی گندم کے امتحان میں دادا جان، ننھے پوتے حامد اور گھر منتظر امی جان کے مکالمے دکھاتے ہیں کہ سچائی اور دیانت داری ہی دل کا سکون اور رزق کی برکت ہے۔',
      en: 'In an old Islamic bazaar, two friends face the test of damp wheat after rain. Through the natural voices of Grandfather, young Hamid, Mother, and both merchants, the story reveals how honesty turns ordinary trade into lasting blessing.',
    },
    moral: {
      hi: 'जो शख़्स धोखा देकर कमाता है उसका मुनाफ़ा तो बढ़ सकता है, मगर बरकत और दिल का चैन मिट जाता है। सद्क़ और ईमानदारी ही सच्ची तिजारत है।',
      ur: 'جو شخص دھوکہ دے کر کماتا ہے اس کا نفع وقتی طور پر بڑھ سکتا ہے مگر برکت اور دل کا سکون ختم ہو جاتا ہے۔ سچائی اور دیانت داری ہی اصل تجارت ہے۔',
      en: 'What is gained by deceit may grow in number, yet loses its blessing and peace of heart. Honesty is the truest wealth in trade.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “जिसने हमें धोखा दिया, वह हममें से नहीं।” (सहीह मुस्लिम)',
      ur: 'نصیحت کا اصول: "جس نے ہمیں دھوکہ دیا وہ ہم میں سے نہیں۔" (صحیح مسلم)',
      en: 'Guiding principle: “Whoever deceives us is not one of us.” (Sahih Muslim)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'धीमी, पुरसुकून और रहमदिल आवाज़ जो बाज़ार से घर तक हर दृश्य को जीवंत करती है।',
          ur: 'نرم، پُرسکون اور دل کو چھو لینے والی داستان گو آواز۔',
          en: 'Calm, measured storyteller guiding the film with quiet warmth.',
        },
        voiceTone: 'narrator',
        studioVoice: 'Zephyr',
        roleColor: '#E5C168',
        sampleLine: {
          hi: 'अस्सलामु अलैकुम, आइए सुनते हैं ईमानदारी की एक दिल छू लेने वाली कहानी।',
          ur: 'السلام علیکم، آئیے سنتے ہیں سچائی اور دیانت کی ایک دل کو چھو لینے والی داستان۔',
          en: 'Assalamu Alaikum, welcome to a heartfelt tale of honesty and blessing.',
        },
      },
      {
        id: 'yusuf',
        name: { hi: 'यूसुफ़', ur: 'یوسف', en: 'Yusuf' },
        role: { hi: 'ईमानदार नौजवान पुरुष', ur: 'دیانت دار تاجر', en: 'Honest young merchant' },
        appearance: {
          hi: '24 साल का नौजवान, हल्की दाढ़ी, सफ़ेद कुर्ता और खाकी बाज़ार की सदरी, माथे पर सच्चाई और नरमी का नूर।',
          ur: '24 برس کا نوجوان، ہلکی داڑھی، سفید کرتا اور خاکی صدری، چہرے پر نرمی اور سچائی۔',
          en: 'A composed 24-year-old merchant in cream kurta and tan waistcoat.',
        },
        voiceTone: 'youth',
        studioVoice: 'Orus',
        roleColor: '#6EE7B7',
        sampleLine: {
          hi: 'तराज़ू पर सिर्फ़ अनाज नहीं तुलता, हमारा ईमान भी तुलता है।',
          ur: 'ترازو پر صرف اناج نہیں تُلتا، ہمارا ایمان بھی تُلتا ہے۔',
          en: 'Not only grain is weighed upon this scale—our faith is weighed too.',
        },
      },
      {
        id: 'bilal',
        name: { hi: 'बिलाल', ur: 'بلال', en: 'Bilal' },
        role: { hi: 'साथी दोस्त (पुरुष)', ur: 'دوست اور شریک کار', en: 'Friend & partner' },
        appearance: {
          hi: '25 साल का तेज़-तर्रार दोस्त, नीला कुर्ता, कंधे पर दुपट्टा और पहले मुनाफ़े की फ़िक्र में उलझी निगाह।',
          ur: '25 برس کا پرجوش دوست، ہلکا نیلا کرتا، کندھے پر رومال اور چہرے پر تجارت کی فکر۔',
          en: 'An energetic 25-year-old in muted indigo tunic learning the power of truth.',
        },
        voiceTone: 'friend',
        studioVoice: 'Fenrir',
        roleColor: '#93C5FD',
        sampleLine: {
          hi: 'भाई, आज अगर सच न बोलते तो हम भरोसा और सुकून दोनों खो देते।',
          ur: 'بھائی، آج سچ نہ بولتے تو ہم اعتماد اور سکون دونوں کھو دیتے۔',
          en: 'Brother, without honesty today we would have lost both trust and peace.',
        },
      },
      {
        id: 'dada',
        name: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
        role: { hi: 'बुज़ुर्ग दादा व ख़रीदार', ur: 'بزرگ دادا اور گاہک', en: 'Elderly grandfather' },
        appearance: {
          hi: '70 साल के रोशन चेहरे वाले दादा, सफ़ेद दाढ़ी, साफ़ पगड़ी, क्रीम लबादा और हाथ में लकड़ी की छड़ी।',
          ur: '70 برس کے نورانی چہرے والے دادا، سفید داڑھی، صاف پگڑی اور ہاتھ میں لکڑی کی چھڑی۔',
          en: 'A gentle 70-year-old elder with white beard, crisp turban, and wooden cane.',
        },
        voiceTone: 'elder',
        studioVoice: 'Charon',
        roleColor: '#FCD34D',
        sampleLine: {
          hi: 'जीते रहो बेटा! अल्लाह तुम्हारी सच्ची कमाई में ढेर सारी बरकत डाले।',
          ur: 'جیتے رہو بیٹا! اللہ تمہاری سچی کمائی میں ڈھیروں برکت عطا فرمائے۔',
          en: 'Bless you, my son! May Allah fill your honest earnings with abundance.',
        },
      },
      {
        id: 'pota',
        name: { hi: 'हामिद', ur: 'حامد', en: 'Hamid' },
        role: { hi: 'नन्हा पोता', ur: 'ننھا پوتا', en: 'Young grandson' },
        appearance: {
          hi: '9 साल का मासूम और जिज्ञासु पोता, हल्का हरा कुर्ता, सफ़ेद गोल टोपी और चमकती हुई आँखें।',
          ur: '9 برس کا معصوم اور متجسس پوتا، ہلکا سبز کرتا، سفید ٹوپی اور چمکتی آنکھیں۔',
          en: 'A bright 9-year-old boy in pale sage kurta and white cotton cap.',
        },
        voiceTone: 'child',
        studioVoice: 'Puck',
        roleColor: '#A7F3D0',
        sampleLine: {
          hi: 'दादा जान, ये भैया कितने अच्छे हैं—इन्होंने सच बात बिल्कुल नहीं छिपाई!',
          ur: 'دادا جان، یہ بھائی کتنے اچھے ہیں—انہوں نے سچی بات بالکل نہیں چھپائی!',
          en: 'Grandfather, how kind this brother is—he didn’t hide a single grain!',
        },
      },
      {
        id: 'ammi',
        name: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
        role: { hi: 'ममता भरी माँ (महिला)', ur: 'شفیق ماں (خاتون)', en: 'Loving mother' },
        appearance: {
          hi: '55 साल की शफ़ीक़ माँ, हल्के क्रीम रंग की सूती ओढ़नी, आँखों में ममता और गरम चाय व दुआओं के साथ स्वागत।',
          ur: '55 برس کی شفیق ماں، سفید سوتی دوپٹہ، آنکھوں میں ممتا اور دعاؤں کی گرمی۔',
          en: 'A tender 55-year-old mother in a cream cotton shawl welcoming her son home.',
        },
        voiceTone: 'mother',
        studioVoice: 'Kore',
        roleColor: '#FDBA74',
        sampleLine: {
          hi: 'मेरे लाल, हलाल की एक रोटी भी हराम की दावत से लाख गुना मीठी होती है।',
          ur: 'میرے لال، حلال کی ایک روٹی بھی حرام کی دعوت سے لاکھ گنا میٹھی ہوتی ہے۔',
          en: 'My child, a single honest loaf tastes far sweeter than a feast of deceit.',
        },
      },
    ],
    scenes: [
      {
        index: 1,
        startSec: 0,
        endSec: 30,
        title: {
          hi: 'सीन 1: पुराना बाज़ार और सुबह की पहली धूप',
          ur: 'منظر 1: پرانا بازار اور صبح کی پہلی دھوپ',
          en: 'Scene 1: The Old Bazaar at Golden Morning',
        },
        artKey: 'tarazu_scene1_bazaar',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'amber',
        cameraNote: {
          hi: 'वाइड एस्टेब्लिशिंग शॉट → धीरे-धीरे पीतल के तराज़ू और दोनों दोस्तों पर ज़ूम',
          ur: 'وسیع منظر → دھیرے دھیرے پیتل کے ترازو اور دونوں دوستوں پر زوم',
          en: 'Wide establishing shot slowly gliding toward the brass scale and both friends',
        },
        visual: {
          hi: 'पत्थर से बनी पुरानी इस्लामी गली में सुबह की सुनहरी धूप मेहराबों से छनकर गिर रही है। शामियानों के नीचे अनाज की भरी बोरियाँ सजी हैं और लकड़ी के तख़्त पर चमकदार पीतल का तराज़ू रखा है। यूसुफ़ सफ़ेद कुर्ते व सदरी में गेहूँ को तसल्ली से छान रहा है, जबकि बिलाल उसकी बगल में बैठकर कल की बारिश से भीगी एक बोरी को धीरे से देख रहा है।',
          ur: 'پتھر کی پرانی اسلامی گلی میں صبح کی سنہری دھوپ محرابوں سے چھن کر آ رہی ہے۔ کپڑے کے سائبانوں کے نیچے اناج کی بوریاں سجی ہیں اور لکڑی کے تختے پر پیتل کا ترازو دھرا ہے۔ یوسف اطمینان سے گندم صاف کر رہا ہے، جبکہ بلال پاس بیٹھ کر رات کی بارش سے بھیگی ہوئی ایک بوری دیکھ رہا ہے۔',
          en: 'Golden morning sunlight spills through carved limestone arches of an old Islamic bazaar. Burlap sacks of dry grain line the stall beneath woven awnings beside a gleaming brass scale. Yusuf calmly sifts dry wheat while Bilal crouches nervously by a bottom sack darkened from last night’s rain.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'पुराने शहर के इस बाज़ार में, जहाँ हर सौदे से किसी घर का चूल्हा जुड़ा था, दो दोस्त—यूसुफ़ और बिलाल—अनाज की दुकान चलाते थे।',
              ur: 'پرانے شہر کے اس بازار میں، جہاں ہر سودے سے کسی گھر کا چولہا جڑا تھا، دو دوست یوسف اور بلال اناج کی دکان چلاتے تھے۔',
              en: 'In this old town bazaar where every honest sale warmed a family’s hearth, two friends—Yusuf and Bilal—shared a humble grain stall.',
            },
          },
          {
            speakerId: 'bilal',
            speakerName: { hi: 'बिलाल', ur: 'بلال', en: 'Bilal' },
            emotion: 'reflective',
            text: {
              hi: 'यूसुफ़ भाई, रात की बौछार से नीचे की बोरी ज़रा सी नम हो गई है। आज बाज़ार में भीड़ है—इसे ऊपर के सूखे गेहूँ में मिला दें तो नुक़सान बच जाएगा।',
              ur: 'یوسف بھائی، رات کی بارش سے نیچے والی بوری ذرا سی نم ہو گئی ہے۔ آج بازار میں رش ہے، اسے خشک گندم کے نیچے ملا دیں تو نقصان سے بچ جائیں گے۔',
              en: 'Yusuf, last night’s drizzle dampened the bottom sack. The lane is busy—if we tuck it beneath the dry wheat, we avoid a loss.',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: तराज़ू के पास ठिठका हाथ',
          ur: 'منظر 2: ترازو کے پاس رُکا ہوا ہاتھ',
          en: 'Scene 2: A Hand Paused Over the Scale',
        },
        artKey: 'tarazu_scene2_scale',
        motionPreset: 'pan_right',
        lightingMood: 'amber',
        cameraNote: {
          hi: 'मीडियम क्लोज़-अप: यूसुफ़ की हथेली पर नम गेहूँ और धूप में चमकता पीतल का तराज़ू',
          ur: 'میڈیم کلوز اپ: یوسف کی ہتھیلی پر نم گندم اور دھوپ میں چمکتا ترازو',
          en: 'Intimate close-up of damp wheat in Yusuf’s open palm beside the gleaming scale',
        },
        visual: {
          hi: 'कैमरा अब तख़्त के क़रीब है। सूरज की किरणों में बारीक सुनहरे कण तैर रहे हैं। यूसुफ़ मुट्ठी भर गीले गेहूँ को हथेली पर उठाकर गंभीर और नरम चेहरे से देखता है। उसके पीछे बिलाल हिचकिचाता हुआ ठोड़ी पर उँगली रखे सोच रहा है।',
          ur: 'کیمرہ اب تختے کے قریب ہے۔ دھوپ کی کرنوں میں سنہرے ذرات تیر رہے ہیں۔ یوسف مٹھی بھر نم گندم ہتھیلی پر اٹھا کر سنجیدگی اور نرمی سے دیکھتا ہے جبکہ بلال تذبذب کے عالم میں کھڑا ہے۔',
          en: 'Closer now beside the counter where golden dust motes float in sunbeams. Yusuf lifts a handful of damp grain in his open palm with serene honesty, while Bilal pauses hesitantly behind him.',
        },
        dialogues: [
          {
            speakerId: 'yusuf',
            speakerName: { hi: 'यूसुफ़', ur: 'یوسف', en: 'Yusuf' },
            emotion: 'gentle',
            text: {
              hi: 'बिलाल, तराज़ू पर सिर्फ़ अनाज नहीं तुलता, हमारा ईमान भी तुलता है। जिस दाने का ऐब आँखों से छिपाया जाए, उसमें अल्लाह की बरकत नहीं ठहरती।',
              ur: 'بلال، ترازو پر صرف اناج نہیں تُلتا، ہمارا ایمان بھی تُلتا ہے۔ جو عیب نظروں سے چھپایا جائے اس میں اللہ کی برکت نہیں ٹھہرتی۔',
              en: 'Bilal, it is not only grain weighed on this scale—our faith is weighed too. Whatever flaw we hide drives away Allah’s blessing.',
            },
          },
          {
            speakerId: 'bilal',
            speakerName: { hi: 'बिलाल', ur: 'بلال', en: 'Bilal' },
            emotion: 'remorseful',
            text: {
              hi: 'मगर भाई, पूरा महीना मेहनत से पैसा जोड़ा था। अगर यह बोरी आधे दाम में जाएगी तो घर के ख़र्चे कैसे सँभालेंगे?',
              ur: 'مگر بھائی، پورا مہینہ محنت سے سرمایہ جوڑا تھا۔ اگر یہ بوری سستی بکی تو گھر کے اخراجات کیسے سنبھلیں گے؟',
              en: 'Yet brother, we saved all month for this stock. If we sell it at half price, how will we manage our homes?',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: दादा जान और नन्हे पोते का आना',
          ur: 'منظر 3: دادا جان اور ننھے پوتے کی آمد',
          en: 'Scene 3: Grandfather and Little Hamid Arrive',
        },
        artKey: 'tarazu_scene3_dada_pota',
        motionPreset: 'pan_left',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'वार्म वाइड शॉट: दादा जान पोते हामिद का हाथ थामे दुकान की तरफ़ बढ़ते हुए',
          ur: 'گرم جوشی بھرا وسیع منظر: دادا جان پوتے حامد کا ہاتھ تھامے دکان پر آتے ہوئے',
          en: 'Warm wide frame welcoming Grandfather and Hamid hand in hand into the stall',
        },
        visual: {
          hi: 'रोशन पत्थर की मेहराब के नीचे से सफ़ेद दाढ़ी और पगड़ी वाले दादा जान लकड़ी की छड़ी टेकते हुए दुकान पर आते हैं। उनके हाथ में नन्हे पोते हामिद का छोटा हाथ है जो चमकती आँखों से अनाज की बोरियाँ देख रहा है। दोनों दोस्त आदर से मुस्कराकर उनका स्वागत करते हैं।',
          ur: 'روشن محراب کے نیچے سے سفید داڑھی اور پگڑی والے دادا جان چھڑی ٹیکتے ہوئے دکان پر آتے ہیں۔ ان کے ساتھ ننھا پوتا حامد ہے جو خوشی اور تجسس سے بوریاں دیکھ رہا ہے۔ دونوں دوست ادب سے مسکرا کر سلام کرتے ہیں۔',
          en: 'Beneath the glowing archway, white-bearded Grandfather arrives with his walking stick, holding the hand of curious young Hamid. Both merchants greet them warmly with folded hands and respectful smiles.',
        },
        dialogues: [
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'warm',
            text: {
              hi: 'अस्सलामु अलैकुम मेरे बच्चों! अल्लाह तुम्हारी दुकान में बरकत दे। घर के लिए अच्छा सा गेहूँ चाहिए था।',
              ur: 'السلام علیکم میرے بچو! اللہ تمہاری دکان میں برکت دے۔ گھر کے لیے اچھا سا گندم چاہیے تھا۔',
              en: 'Assalamu Alaikum, my boys! May Allah bless your stall. We came seeking fine wheat for our family.',
            },
          },
          {
            speakerId: 'pota',
            speakerName: { hi: 'हामिद', ur: 'حامد', en: 'Hamid' },
            emotion: 'hopeful',
            text: {
              hi: 'दादा जान, देखिए यहाँ कितनी बड़ी-बड़ी बोरियाँ हैं! भैया, क्या ये वाला गेहूँ ताज़ा और मीठी रोटियों वाला है?',
              ur: 'دادا جان، دیکھیے کتنی پیاری بوریاں ہیں! بھائی، کیا یہ والا گندم تازہ اور میٹھی روٹیوں والا ہے؟',
              en: 'Grandfather, look at all those sacks! Brother, is this wheat fresh for sweet warm bread?',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: सच का एलान और दादा की दुआ',
          ur: 'منظر 4: سچ کا اعلان اور دادا کی دعا',
          en: 'Scene 4: Truth Spoken and a Heartfelt Blessing',
        },
        artKey: 'tarazu_scene4_honesty',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'amber',
        cameraNote: {
          hi: 'वार्म पोर्ट्रेट शॉट: दोनों बोरियाँ साफ़ दिखाता यूसुफ़, मुस्कराते दादा और झुकता बिलाल',
          ur: 'نرم پورٹریٹ شاٹ: دونوں بوریاں دکھاتا یوسف، خوش ہوتے دادا اور نادم بلال',
          en: 'Heartfelt medium-wide framing Yusuf’s openness, Grandfather’s gratitude, and Bilal’s quiet humility',
        },
        visual: {
          hi: 'शाम की लंबी सुनहरी छायाएँ दीवारों पर उतर रही हैं। यूसुफ़ एक हाथ दिल पर रखकर बिना कुछ छुपाए दाहिनी सूखी बोरी और बाईं नम बोरी दोनों को साफ़ दिखाता है। दादा जान ख़ुश होकर हामिद के कंधे पर हाथ रख देते हैं। पीछे खड़ा बिलाल शर्मिंदगी और इज़्ज़त से मुस्कुराते हुए नज़रें झुका लेता है।',
          ur: 'ڈھلتے سورج کی سنہری پرچھائیاں دیواروں پر اتر آئی ہیں۔ یوسف دل پر ہاتھ رکھ کر بغیر کچھ چھپائے خشک اور نم دونوں بوریاں واضح دکھاتا ہے۔ دادا جان محبت سے حامد کے کندھے پر ہاتھ رکھتے ہیں اور بلال احترام سے نظریں جھکا لیتا ہے۔',
          en: 'Long amber shadows stretch across the lane. With one hand on his heart, Yusuf openly points to both the dry golden sack and the damp one beside it. Grandfather smiles warmly with his hand on Hamid’s shoulder while Bilal bows his gaze in humbled respect.',
        },
        dialogues: [
          {
            speakerId: 'yusuf',
            speakerName: { hi: 'यूसुफ़', ur: 'یوسف', en: 'Yusuf' },
            emotion: 'warm',
            text: {
              hi: 'दादा जान, यह सुनहरी बोरी बिल्कुल सूखी है। बाईं बोरी में रात की नमी लग गई थी—अगर आज ही पिसवानी हो तो आधे दाम में ले लीजिए, पर मैंने बताना फ़र्ज़ समझा।',
              ur: 'دادا جان، یہ سنہری بوری بالکل خشک ہے۔ بائیں بوری میں رات کی نمی لگ گئی تھی—آج ہی پسوانی ہو تو آدھی قیمت پر لے لیں، لیکن بتانا میرا فرض ہے۔',
              en: 'Grandfather, this golden sack is perfectly dry. The one on the left caught last night’s rain—you may have it at half price if used today, yet honesty required telling you.',
            },
          },
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'hopeful',
            text: {
              hi: 'वाह मेरे लाल, तुमने आज बाज़ार का सबसे क़ीमती सौदा जीता है—भरोसा! सूखे गेहूँ की दोनों बोरियाँ बाँध दो, अल्लाह तुम्हारी रोज़ी में बेपनाह बरकत दे।',
              ur: 'واہ میرے بچے، آج تم نے سب سے قیمتی دولت جیت لی—اعتماد! خشک گندم کی دونوں بوریاں باندھ دو، اللہ تمہارے رزق میں بے پناہ برکت دے۔',
              en: 'Wonderful, my son! Today you won the bazaar’s rarest treasure—trust! Tie up two sacks of dry wheat; may Allah pour endless blessing upon your trade.',
            },
          },
          {
            speakerId: 'pota',
            speakerName: { hi: 'हामिद', ur: 'حامد', en: 'Hamid' },
            emotion: 'hopeful',
            text: {
              hi: 'दादा जान, अब हम हर बार इन्हीं सच्चे भैया की दुकान पर आएँगे!',
              ur: 'دادا جان، اب ہم ہمیشہ انہی سچے بھائی کی دکان سے گندم لیں گے!',
              en: 'Grandfather, from now on we will always come to this honest brother’s stall!',
            },
          },
          {
            speakerId: 'bilal',
            speakerName: { hi: 'बिलाल', ur: 'بلال', en: 'Bilal' },
            emotion: 'remorseful',
            text: {
              hi: 'अल्लाह का शुक्र है भाई! आज अगर मैं लालच करता तो एक सिक्के के चक्कर में भरोसा भी खो देता और रूह का चैन भी।',
              ur: 'اللہ کا شکر ہے بھائی! آج میں لالچ کرتا تو چند سکوں کے پیچھے اعتماد اور دل کا سکون دونوں کھو دیتا۔',
              en: 'Thank Allah, brother! Had I followed greed today, I would have traded trust and peace of soul for a few coins.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: घर के आँगन में माँ की दुआ',
          ur: 'منظر 5: گھر کے آنگن میں ماں کی دعا',
          en: 'Scene 5: Mother’s Welcome and Blessing at Dusk',
        },
        artKey: 'tarazu_scene5_mother_home',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'कोमल टू-शॉट: चाँदनी खिड़की और लालटेन के बीच माँ बेटे को दुआ देती हुई',
          ur: 'نرم ٹو شاٹ: چاندنی کھڑکی اور لالٹین کے بیچ ماں بیٹے کا استقبال کرتی ہوئی',
          en: 'Tender dusk courtyard framing mother welcoming Yusuf beside warm lantern light',
        },
        visual: {
          hi: 'नीली शांत शाम में घर के आँगन की खिड़की से पतला नया चाँद चमक रहा है। छोटी लकड़ी की मेज़ पर पीतल की लालटेन, लपेटी हुई जा-नमाज़ और दो भाप उड़ाते मिट्टी के चाय के कप रखे हैं। अम्मी जान सफ़ेद सूती ओढ़नी में मुस्कराकर अपने बेटे यूसुफ़ का कंधा थामे उसे हलाल कमाई पर दुआएँ दे रही हैं।',
          ur: 'نیلی پرسکون شام میں دریچے سے باریک ہلال جھلملا رہا ہے۔ لکڑی کی میز پر پیتل کی لالٹین، جائے نماز اور گرم چائے کے دو پیالے رکھے ہیں۔ امی جان محبت سے یوسف کے کندھے پر ہاتھ رکھ کر حلال کمائی پر دعا دے رہی ہیں۔',
          en: 'Against a tranquil indigo dusk framed by the slender crescent moon, Mother warmly lays her hands on Yusuf’s shoulders as he brings home a humble wrapped bundle. Beside them a glowing brass lantern warms the folded prayer mat and two steaming clay cups of tea.',
        },
        dialogues: [
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'warm',
            text: {
              hi: 'आ गए मेरे बेटे! तुम्हारे चेहरे का यह सुकून बता रहा है कि आज तुमने बाज़ार से सिर्फ़ कमाई नहीं, किसी की सच्ची दुआ भी लाई है।',
              ur: 'آ گئے میرے بیٹے! تمہارے چہرے کا یہ سکون بتا رہا ہے کہ آج تم بازار سے صرف رزق نہیں بلکہ کسی بزرگ کی دعا بھی لائے ہو۔',
              en: 'Welcome home, my son! The peace shining on your face tells me you brought home far more than wages tonight—you brought someone’s sincere prayer.',
            },
          },
          {
            speakerId: 'yusuf',
            speakerName: { hi: 'यूसुफ़', ur: 'یوسف', en: 'Yusuf' },
            emotion: 'gentle',
            text: {
              hi: 'जी अम्मी जान, बस आपके सिखाए उसूल पर चला—कि एक भी दाने में धोखा नहीं देना। दादा जान और उनके नन्हे पोते की दुआ मिल गई।',
              ur: 'جی امی جان، بس آپ کی دی ہوئی تربیت یاد رکھی کہ ایک دانے میں بھی دھوکہ نہیں دینا۔ دادا جان اور پوتے کی دعا نصیب ہوئی۔',
              en: 'Yes, Mother—I only kept what you taught me, never to hide even a single grain. Both Grandfather and his little grandson prayed for us.',
            },
          },
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'hopeful',
            text: {
              hi: 'जीते रहो मेरे लाल! याद रखना—हलाल की एक सादी रोटी भी हराम की पूरी दावत से लाख गुना मीठी होती है।',
              ur: 'جیتے رہو میرے لال! یاد رکھنا—حلال کی ایک سادہ روٹی بھی حرام کی پوری دعوت سے لاکھ گنا میٹھی ہوتی ہے۔',
              en: 'Bless you, my dear boy! Always remember—one simple loaf earned honestly is a thousand times sweeter than a banquet built on deceit.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: चिराग़ और सीधा तराज़ू',
          ur: 'منظر 6: چراغ اور سیدھا ترازو',
          en: 'Scene 6: The Balanced Scale by Lantern Light',
        },
        artKey: 'tarazu_scene6_lantern_moral',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'स्थिर और शांत क्लोज़-अप: लालटेन की लौ, बिल्कुल बराबर तराज़ू, हरी किताब और तस्बीह',
          ur: 'پُرسکون کلوز اپ: لالٹین کی لو، بالکل سیدھا ترازو، کھلی کتاب اور تسبیح',
          en: 'Peaceful final frame of the balanced brass scale, lantern flame, open book & tasbeeh',
        },
        visual: {
          hi: 'रात की जालीदार खिड़की के पार गाँव की छोटी मस्जिद का गुंबद और पतला चाँद चमक रहा है। अख़रोट की मेज़ पर पीतल की लालटेन से उठती स्थिर सुनहरी लौ के पास एक छोटा पीतल का तराज़ू बिल्कुल बराबर संतुलन में ठहरा है—पास में चाय की भाप, रहल पर हरी जिल्द वाली किताब और जैतून की लकड़ी की तस्बीह इस पूरी कहानी की रूह को दिल में उतारती हैं।',
          ur: 'رات کی جالی دار کھڑکی کے باہر مسجد کا گنبد اور باریک ہلال چمک رہا ہے۔ میز پر پیتل کی لالٹین کی لو کے قریب ایک چھوٹا ترازو بالکل سیدھے توازن میں دھرا ہے، ساتھ میں چائے کی بھاپ، رحل پر رکھی کتاب اور تسبیح پوری کہانی کے پیغام کو دل میں اتار دیتی ہیں۔',
          en: 'Beyond the carved wooden lattice window shines a moonlit village mosque beneath a silver crescent. Upon the walnut table beside the warm oil lantern rests a small brass scale in perfect equilibrium, framed by steaming tea, an emerald book on a rehal, and wooden tasbeeh beads.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'याद रखिए—इंसान से कोई ऐब छुपाया जा सकता है, मगर रब की निगाह से एक दाना भी नहीं छिपता। नबी ﷺ ने फ़रमाया: जिसने धोखा दिया, वह हममें से नहीं।',
              ur: 'یاد رکھیے—انسان سے کوئی عیب چھپایا جا سکتا ہے مگر رب کی نگاہ سے ایک دانہ بھی نہیں چھپتا۔ نبی کریم ﷺ نے فرمایا: جس نے دھوکہ دیا وہ ہم میں سے نہیں۔',
              en: 'Remember—a flaw may be hidden from human eyes, yet not a single grain escapes the sight of Allah. The Prophet ﷺ taught: whoever deceives us is not one of us.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'आइए, आज अपने हर काम, हर सौदे और हर वादे में सच्चाई का तराज़ू सीधा रखें। अल्लाह हमारी रोज़ी और दिलों में बरकत अता फ़रमाए। आमीन।',
              ur: 'آئیے آج اپنے ہر کام، ہر سودے اور ہر وعدے میں سچائی کا ترازو سیدھا رکھیں۔ اللہ ہمارے رزق اور دلوں میں برکت عطا فرمائے۔ آمین۔',
              en: 'Let us keep the scale of truth straight in every promise, sale, and deed today. May Allah bless our livelihood and hearts. Ameen.',
            },
          },
        ],
      },
    ],
  },

  // STORY 2 — Parents × Home Mother
  {
    id: 'nasihat-02',
    episodeNumber: 2,
    theme: 'parents',
    setting: 'home_mother',
    durationSec: 180,
    title: {
      hi: 'माँ के ठंडे हाथ',
      ur: 'ماں کے ٹھنڈے ہاتھ',
      en: 'Mother’s Cold Hands',
    },
    subtitle: {
      hi: 'वालिदैन की ख़िदमत और जन्नत की राह — माँ-बेटे की कहानी',
      ur: 'والدین کی خدمت اور جنت کا راستہ — ماں اور بیٹے کا قصہ',
      en: 'Serving parents with tenderness — a story of mother and son',
    },
    summary: {
      hi: 'दिन भर की थकान और दोस्तों के बुलावे के बीच एक नौजवान बेटा जब अपनी बूढ़ी माँ के ठंडे हाथ और धीमी ख़ामोशी को महसूस करता है, तब उसे अहसास होता है कि जन्नत बाहर नहीं बल्कि माँ की दुआओं के क़दमों में है।',
      ur: 'دن بھر کی مصروفیت اور دوستوں کی محفل کے درمیان جب ایک نوجوان اپنی بوڑھی ماں کی خاموش منتظر آنکھیں دیکھتا ہے، تب اسے احساس ہوتا ہے کہ جنت باہر نہیں بلکہ ماں کی دعاؤں اور قدموں میں ہے۔',
      en: 'Between busy hours and invitations from friends, a young son notices his mother’s quiet waiting and cold hands—discovering that Paradise lies nearest to her gentle prayer.',
    },
    moral: {
      hi: 'वालिदैन के सामने ऊँची आवाज़ से नहीं, बल्कि नरमी और मुहब्बत से बात करें। उनके साथ बिताए चन्द सुकून भरे लम्हे दुनिया की हर कामयाबी से बढ़कर हैं।',
      ur: 'والدین کے سامنے اونچی آواز سے نہیں بلکہ ادب، نرمی اور محبت سے بات کریں۔ ان کے ساتھ گزارے چند لمحے دنیا کی ہر کامیابی سے قیمتی ہیں۔',
      en: 'Speak to your parents with humility and tenderness. A single unhurried hour spent comforting them outweighs every worldly triumph.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “उनके लिए ‘उफ़’ भी न कहो और उनसे नरमी से बात करो।” (सूरह बनी इस्राईल: 23)',
      ur: 'نصیحت کا اصول: "ان سے اُف تک نہ کہو اور نرمی سے گفتگو کرو۔" (سورہ بنی اسرائیل: 23)',
      en: 'Guiding principle: “Do not say even ‘uff’ to them, and speak to them with gracious words.” (Surah Al-Isra 17:23)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'धीमी, भावुक और सुकून देने वाली आवाज़।',
          ur: 'نرم، جذباتی اور دل کو سکون بخشنے والی آواز۔',
          en: 'Gentle, tender narration honoring family warmth.',
        },
        voiceTone: 'narrator',
      },
      {
        id: 'ammi',
        name: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
        role: { hi: 'शफ़ीक़ और सब्र करने वाली माँ', ur: 'شفیق اور صابر ماں', en: 'Gentle, patient mother' },
        appearance: {
          hi: 'क़रीब 60 साल की बुज़ुर्ग माँ, हल्के क्रीम रंग की साफ़ सूती ओढ़नी, आँखों में ममता और हाथों में थकान भरी दुआएँ।',
          ur: 'تقریباً 60 برس کی بزرگ ماں، سادہ سفید سوتی دوپٹہ، آنکھوں میں ممتا اور ہاتھوں میں دعاؤں کی گرمی۔',
          en: 'A graceful mother around 60 in a soft cream cotton dupatta, quiet affection glowing in her eyes.',
        },
        voiceTone: 'mother',
      },
      {
        id: 'tariq',
        name: { hi: 'तारिक़', ur: 'طارق', en: 'Tariq' },
        role: { hi: 'नौजवान बेटा', ur: 'نوجوان بیٹا', en: 'Young son' },
        appearance: {
          hi: 'क़रीब 19 साल का नौजवान, साधारण जैतूनी कुर्ता, पहले जल्दबाज़ मगर दिल का बेहद साफ़ और संवेदनशील।',
          ur: 'تقریباً 19 برس کا نوجوان، سادہ زیتونی کرتا، ابتدا میں جلدی میں مگر دل کا صاف اور احساس مند۔',
          en: 'A 19-year-old wearing a muted olive kurta, hurried at first yet deeply kind at heart.',
        },
        voiceTone: 'youth',
      },
    ],
    scenes: [
      {
        index: 1,
        startSec: 0,
        endSec: 30,
        title: {
          hi: 'सीन 1: शाम का सादा आँगन',
          ur: 'منظر 1: شام کا سادہ آنگن',
          en: 'Scene 1: A Quiet Courtyard at Dusk',
        },
        artKey: 'home_mother',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'वाइड व्यू: खुले दरवाज़े से दिखता नीला शाम का आसमान और चटाई पर बैठी माँ',
          ur: 'وسیع منظر: دریچے سے دکھائی دیتا نیلا شام کا آسمان اور جائے نماز کے پاس بیٹھی ماں',
          en: 'Wide courtyard frame with crescent dusk beyond the arch and the mother by her prayer mat',
        },
        visual: {
          hi: 'साफ़-सुथरे मिट्टी के घर के आँगन में एक हल्की सी पीतल की लालटेन जल रही है। अम्मी जान सफ़ेद ओढ़नी में जा-नमाज़ के किनारे बैठकर धीमे-धीमे तस्बीह फेर रही हैं। मेज़ पर ढकी हुई गरम रोटी और एक प्याला चाय इंतज़ार में है। खिड़की के पार आसमान में शाम का तारा और पतला चाँद झिलमिला रहा है।',
          ur: 'صاف ستھرے سادہ گھر کے آنگن میں پیتل کی ہلکی لالٹین جل رہی ہے۔ امی جان سفید دوپٹہ اوڑھے جائے نماز کے کنارے بیٹھ کر دھیمے سے تسبیح پڑھ رہی ہیں۔ پاس ہی ڈھکی ہوئی روٹی اور چائے کا پیالہ انتظار کر رہا ہے۔ دریچے کے باہر شام کا چاند جھلملا رہا ہے۔',
          en: 'In a clean, modest courtyard home, a brass lantern casts a warm pool of light. The mother in a soft white dupatta sits beside her woven prayer mat counting tasbeeh beads. A covered plate of bread and a warm cup of tea wait beside her beneath the crescent twilight window.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'शाम की अज़ान को थोड़ा वक़्त गुज़र चुका था। घर के इस छोटे से आँगन में एक माँ हर रोज़ की तरह अपने बेटे के क़दमों की आहट सुन रही थी।',
              ur: 'مغرب کی اذان کو کچھ دیر گزر چکی تھی۔ گھر کے اس سادہ آنگن میں ایک ماں ہر روز کی طرح اپنے بیٹے کے قدموں کی آہٹ سن رہی تھی۔',
              en: 'A quiet while after the Maghrib call to prayer, in this modest courtyard home, a mother listened gently for the sound of her son’s footsteps.',
            },
          },
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'gentle',
            text: {
              hi: 'आ गए तारिक़ बेटा? हाथ-मुँह धो लो, तुम्हारे लिए चाय दोबारा गरम करके रखी है। आज बहुत थक गए लगते हो।',
              ur: 'آ گئے طارق بیٹا؟ ہاتھ منہ دھو لو، تمہارے لیے چائے دوبارہ گرم کر رکھی ہے۔ آج بہت تھکے ہوئے لگ رہے ہو۔',
              en: 'Are you home, Tariq? Wash your hands—I warmed the tea again for you. You look tired from the day.',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: जल्दबाज़ी के बोल',
          ur: 'منظر 2: جلد بازی کے لفظ',
          en: 'Scene 2: Hurried Words',
        },
        artKey: 'home_mother',
        motionPreset: 'pan_left',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'मीडियम शॉट: दहलीज़ पर खड़ा तारिक़ और उसकी तरफ़ देखती ख़ामोश माँ',
          ur: 'میڈیم شاٹ: دہلیز پر کھڑا طارق اور اسے دیکھتی ہوئی خاموش ماں',
          en: 'Medium frame contrasting Tariq poised near the doorway with his mother sitting quietly',
        },
        visual: {
          hi: 'तारिक़ ने दरवाज़े पर कदम रखा है मगर उसके हाथ में फिर से बाहर निकलने की चप्पल और कंधे पर चादर है। वह जल्दी में बिना बैठे ही बात कर रहा है। लालटेन की रोशनी उसके चेहरे के एक हिस्से पर पड़ रही है, जबकि अम्मी जान ने चुपचाप अपनी नज़रें प्याले की तरफ़ झुका ली हैं।',
          ur: 'طارق نے دہلیز پر قدم رکھا ہے مگر ہاتھ میں پھر سے باہر نکلنے کی چپل اور کندھے پر چادر ہے۔ وہ بیٹھے بغیر ہی جلدی میں بات کر رہا ہے۔ امی جان خاموشی سے اپنی نظریں چائے کے پیالے پر جھکا لیتی ہیں۔',
          en: 'Tariq stands halfway through the doorway, cloak still draped over his shoulder, speaking in haste without sitting down. The lantern lights half his face while his mother softly lowers her gaze toward the untouched teacup.',
        },
        dialogues: [
          {
            speakerId: 'tariq',
            speakerName: { hi: 'तारिक़', ur: 'طارق', en: 'Tariq' },
            emotion: 'calm',
            text: {
              hi: 'अम्मी, अभी चाय मत दीजिए, बाहर दोस्त बुला रहे हैं। मैं थोड़ी देर में लौटकर खा लूँगा—आप सो जाया कीजिए, रोज़ इंतज़ार क्यों करती हैं?',
              ur: 'امی، ابھی چائے نہ دیں، باہر دوست بلا رہے ہیں۔ میں کچھ دیر بعد آ کر کھا لوں گا—آپ سو جایا کریں، روز کیوں جاگتی رہتی ہیں؟',
              en: 'Mother, please leave the tea for now—my friends are calling outside. I will eat when I return. Why do you stay awake waiting every night?',
            },
          },
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'warm',
            text: {
              hi: 'कोई बात नहीं मेरे लाल, बस ठंड बढ़ गई है—चादर ठीक से ओढ़ लेना और जल्दी लौटना। अल्लाह तुम्हें हिफ़ाज़त में रखे।',
              ur: 'کوئی بات نہیں میرے لال، بس ٹھنڈ بڑھ گئی ہے—چادر ٹھیک سے اوڑھ لینا اور جلدی لوٹ آنا۔ اللہ تمہیں اپنی امان میں رکھے۔',
              en: 'That is alright, my child. Only the evening air is chilly—pull your shawl close and come home safely. May Allah protect you.',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: ठंडे हाथों का अहसास',
          ur: 'منظر 3: ٹھنڈے ہاتھوں کا احساس',
          en: 'Scene 3: Feeling the Cold Hands',
        },
        artKey: 'home_mother',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'night',
        cameraNote: {
          hi: 'क्लोज़-अप: लालटेन के पास माँ के काँपते ठंडे हाथ और रुकता हुआ तारिक़',
          ur: 'کلوز اپ: لالٹین کے قریب ماں کے ہلکے کانپتے ٹھنڈے ہاتھ اور رکتا ہوا طارق',
          en: 'Close-up on the mother’s weathered hands resting near the lantern as Tariq stops',
        },
        visual: {
          hi: 'जब तारिक़ अपनी चादर लेने आगे झुकता है, तभी अम्मी जान का हाथ उसके हाथ को हल्के से छू जाता है। उनका हाथ बर्फ़ की तरह ठंडा है—क्योंकि उन्होंने देर तक वज़ू और सिलाई-बुनाई के बाद भी अँगीठी नहीं जलाई थी ताकि बेटे के हिस्से का ईंधन बचा रहे। तारिक़ के क़दम वहीं जम जाते हैं और उसका दिल जैसे किसी आवाज़ से जाग उठता है।',
          ur: 'جیسے ہی طارق اپنی چادر لینے جھکتا ہے، امی جان کا ہاتھ اس کے ہاتھ کو چھو جاتا ہے۔ ان کے ہاتھ برف کی طرح ٹھنڈے ہیں۔ طارق کی نگاہ کونے میں پڑی ٹھنڈی چولہے کی راکھ اور اپنی امی کے سادہ شال پر جاتی ہے؛ اس کے قدم وہیں تھم جاتے ہیں۔',
          en: 'As Tariq leans down to straighten his shawl, his mother’s fingers brush against his own—strikingly cold from waiting patiently through the chilly evening without lighting the stove so fuel would last. Tariq freezes mid-step as recognition washes gently over him.',
        },
        dialogues: [
          {
            speakerId: 'tariq',
            speakerName: { hi: 'तारिक़', ur: 'طارق', en: 'Tariq' },
            emotion: 'remorseful',
            text: {
              hi: 'अम्मी... आपके हाथ तो इतने ठंडे हो रहे हैं! आप इतनी देर से इस सर्दी में मेरे लिए जागती बैठी हैं और मैंने एक बार भी आपका हाल नहीं पूछा?',
              ur: 'امی۔۔۔ آپ کے ہاتھ اتنے ٹھنڈے کیوں ہو رہے ہیں! آپ اتنی دیر سے اس سردی میں میرے لیے بیٹھی ہیں اور میں نے ایک بار بھی آپ کا حال نہ پوچھا؟',
              en: 'Mother… your hands are so cold! You have been sitting up in this chill waiting for me, and I did not even pause to ask how you felt?',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'उस एक पल में तारिक़ को अपने बचपन की सारी रातें याद आ गईं जब यही ठंडे हाथ उसका बुख़ार चूमकर गरम दुआएँ दिया करते थे।',
              ur: 'اس ایک لمحے میں طارق کو بچپن کی وہ تمام راتیں یاد آ گئیں جب یہی ہاتھ اس کے ماتھے پر رکھ کر شفا کی دعائیں دیا کرتے تھے۔',
              en: 'In that single heartbeat, Tariq remembered every feverish childhood night comforted by these very hands.',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: चटाई के क़रीब वापसी',
          ur: 'منظر 4: جائے نماز کے قریب واپسی',
          en: 'Scene 4: Sitting Beside Her Again',
        },
        artKey: 'home_mother',
        motionPreset: 'pan_right',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'वार्म टू-शॉट: तारिक़ माँ के पास बैठकर उनके कंधों पर गरम चादर डालता है',
          ur: 'گرم جوشی بھرا ٹو شاٹ: طارق ماں کے پاس بیٹھ کر ان کے کندھوں پر چادر اوڑھاتا ہے',
          en: 'Warm two-shot as Tariq drapes his shawl gently around his mother’s shoulders',
        },
        visual: {
          hi: 'तारिक़ ने बाहर जाने का इरादा छोड़ दिया। वह अपनी मोटी ऊनी चादर धीरे से अम्मी जान के कंधों पर उढ़ाता है, उनके दोनों ठंडे हाथों को अपनी हथेलियों में थामकर गरमाहट देता है और फिर मुस्कराकर चाय का प्याला आगे बढ़ाता है। अम्मी जान की आँखों के कोनों में खुशी का एक सच्चा मोती चमक उठता है।',
          ur: 'طارق نے باہر جانے کا ارادہ ترک کر دیا۔ وہ اپنی گرم چادر نہایت ادب سے امی جان کے کندھوں پر ڈالتا ہے، ان کے ٹھنڈے ہاتھ اپنی ہتھیلیوں میں تھام کر گرم کرتا ہے اور محبت سے چائے کا پیالہ آگے بڑھاتا ہے۔ امی کی آنکھوں میں خوشی کی نمی چمک اٹھتی ہے۔',
          en: 'Leaving the doorway behind, Tariq wraps his thick woolen shawl tenderly around his mother’s shoulders, warms her hands softly between his palms, and slides the teacup closer with a gentle smile. A quiet tear of gratitude glistens at the corner of her eye.',
        },
        dialogues: [
          {
            speakerId: 'tariq',
            speakerName: { hi: 'तारिक़', ur: 'طارق', en: 'Tariq' },
            emotion: 'warm',
            text: {
              hi: 'दोस्त तो कल भी मिल जाएँगे अम्मी, आज मुझे यहीं आपके पास बैठना है। मुझे माफ़ कर दीजिए—चलिए आज साथ बैठकर खाना खाते हैं।',
              ur: 'دوست تو کل بھی مل جائیں گے امی، آج میں یہیں آپ کے پاس بیٹھوں گا۔ مجھے معاف کر دیجیے—آئیے آج مل کر کھانا کھاتے ہیں۔',
              en: 'Friends will still be there tomorrow, Mother. Tonight I belong right here beside you. Forgive my haste—let us share dinner together.',
            },
          },
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'hopeful',
            text: {
              hi: 'अल्लाह तेरी उम्र में बरकत दे मेरे बच्चे। तेरी आवाज़ सुनते ही मेरी सारी थकान और ठंड दूर हो गई।',
              ur: 'اللہ تمہاری عمر میں برکت دے میرے بچے۔ تمہاری اتنی سی محبت نے میری ساری تھکن اور سردی دور کر دی۔',
              en: 'May Allah bless your years, my son. Just hearing such kindness from you has warmed away all my tiredness.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: घरों में जलती दुआओं के चिराग़',
          ur: 'منظر 5: گھروں میں روشن دعاؤں کے چراغ',
          en: 'Scene 5: Warm Lanterns Across the Village',
        },
        artKey: 'dusk_path',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'धीमा बाहरी शॉट: शांत बस्ती की खिड़कियों में चमकती हल्की रोशनी',
          ur: 'دھیما بیرونی منظر: خاموش بستی کے گھروں میں جلتی نرم روشنیاں',
          en: 'Gentle exterior pan over quiet village homes glowing softly beneath the crescent',
        },
        visual: {
          hi: 'कैमरा घर के बाहर की शांत गली में निकल आता है। रात की गहरी नीलिमा में कई घरों की खिड़कियों से सुनहरी रोशनी झांक रही है, जहाँ माँ-बाप अपने बच्चों के लिए दुआ में हाथ उठाए बैठे हैं। ऊपर पतला चाँद पूरे गाँव पर जैसे रहमत की चादर डाले हुए है।',
          ur: 'کیمرہ گھر کے باہر خاموش گلی پر آ جاتا ہے۔ رات کی نیلاہٹ میں کئی گھروں کے دریچوں سے سنہری روشنی جھانک رہی ہے جہاں والدین اپنی اولاد کے لیے دعا گو ہیں۔ اوپر باریک چاند جیسے رحمت بن کر چمک رہا ہے۔',
          en: 'The camera drifts softly outside onto the silent village lane. Warm golden windows shimmer beneath the slender crescent moon, reminding us how countless quiet prayers from parents shelter every home.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'दुनिया की महफ़िलें हमें पल भर की रौनक़ देती हैं, मगर वालिदैन के पास बिताया हुआ एक सुकून भरा लम्हा हमारी पूरी ज़िन्दगी को दुआओं से भर देता है।',
              ur: 'دنیا کی محفلیں پل بھر کی رونق دیتی ہیں مگر والدین کے پاس گزارا گیا ایک محبت بھرا لمحہ ہماری پوری زندگی کو دعاؤں سے سنوار دیتا ہے۔',
              en: 'Worldly gatherings give fleeting cheer, yet a single gentle hour beside our parents fills an entire lifetime with prayer.',
            },
          },
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'warm',
            text: {
              hi: 'या रब, मेरी औलाद और हर उस बच्चे को जिसका दिल नरम है, अपनी ख़ास रहमत और सुकून से नवाज़।',
              ur: 'یا رب، میری اولاد اور ہر اس بچے کو جس کا دل نرم ہے، اپنی خاص رحمت اور سکون سے نواز۔',
              en: 'O Lord, grace my child and every tender-hearted son and daughter with Your lasting mercy and peace.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: क़ुरआन की नसीहत',
          ur: 'منظر 6: قرآن کی نصیحت',
          en: 'Scene 6: Closing Reminder from the Qur’an',
        },
        artKey: 'lantern_reflection',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'धीमा क्लोज़-अप: लालटेन के क़रीब हरी किताब और तस्बीह',
          ur: 'دھیما کلوز اپ: لالٹین کے قریب کھلی سبز کتاب اور تسبیح',
          en: 'Calm close-up resting on the glowing lantern, open green book, and prayer beads',
        },
        visual: {
          hi: 'लकड़ी की मेज़ पर पीतल की लालटेन धैर्य से जल रही है। खुली किताब के पन्ने हल्की हवा से धीरे से हिलते हैं और तस्बीह की डोरी मानो किसी सच्ची दुआ की याद दिलाती है। पूरा दृश्य बेहद पारंपरिक, सादा और दिल को छू जाने वाला है।',
          ur: 'لکڑی کی میز پر پیتل کی لالٹین دھیمے سے روشن ہے۔ کھلی کتاب کے اوراق اور تسبیح کے دانے کسی پُرسکون دعا کی یاد دلاتے ہیں۔ پورا منظر سادہ، روایتی اور روح پر اثر کرنے والا ہے۔',
          en: 'Beside the lattice window, the brass lantern burns steadily. The open book and wooden tasbeeh beads evoke stillness, gratitude, and devotion to one’s parents.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'gentle',
            text: {
              hi: 'क़ुरआन पाक ने हमें याद दिलाया: अपने माँ-बाप से ‘उफ़’ तक न कहो, उनके आगे रहमत और विनम्रता के पर झुका दो और कहो—ऐ मेरे रब, इन पर रहम फ़रमा।',
              ur: 'قرآن پاک کا پیغام ہے: اپنے والدین سے اُف تک نہ کہو، ان کے سامنے عاجزی سے جھک جاؤ اور دعا کرو—اے میرے رب، ان پر رحم فرما۔',
              en: 'The Noble Qur’an reminds us: do not say even a word of impatience to your parents, lower the wing of mercy before them, and pray for their forgiveness.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'आज ही अपने अम्मी-अब्बू के पास पाँच मिनट बैठिए, उनका हाथ थामिए और मुस्कराकर उनका हाल पूछिए। अल्लाह सबको वालिदैन की ख़िदमत नसीब करे। आमीन।',
              ur: 'آج ہی اپنے والدین کے پاس چند منٹ بیٹھیے، ان کا ہاتھ تھامیے اور محبت سے حال پوچھیے۔ اللہ ہم سب کو ان کی خدمت کی توفیق دے۔ آمین۔',
              en: 'Today, pause for five unhurried minutes beside your mother and father. Hold their hand and ask gently how they are. May Allah grant us all the honor of serving them. Ameen.',
            },
          },
        ],
      },
    ],
  },

  // STORY 3 — Compassion × Village Mosque
  {
    id: 'nasihat-03',
    episodeNumber: 3,
    theme: 'compassion',
    setting: 'village_mosque',
    durationSec: 180,
    title: {
      hi: 'मस्जिद की सीढ़ियों पर रोटियाँ',
      ur: 'مسجد کی سیڑھیوں پر روٹیاں',
      en: 'Loaves on the Mosque Steps',
    },
    subtitle: {
      hi: 'रहमदिली और पड़ोसी का हक़ — दादा और पोते की कहानी',
      ur: 'رحم دلی اور ہمسائے کا حق — دادا اور پوتے کا قصہ',
      en: 'Mercy and caring for neighbors — grandfather and grandson',
    },
    summary: {
      hi: 'फ़ज्र के वक़्त गाँव की छोटी मस्जिद की सीढ़ियों पर जब पोता अपने दादा से पूछता है कि वे रोज़ एक एक्स्ट्रा रोटी की पोटली किसे देकर आते हैं, तो उसे सच्ची इबादत और रहमदिली का मतलब समझ आता है।',
      ur: 'فجر کے وقت گاؤں کی مسجد کی سیڑھیوں پر جب پوتا اپنے دادا سے پوچھتا ہے کہ وہ روز ایک اضافی روٹی کی پوٹلی کسے دے کر آتے ہیں، تو اسے حقیقی رحم دلی اور عبادت کا مفہوم سمجھ آتا ہے۔',
      en: 'Walking beside his grandfather to dawn prayer, a young boy wonders why he carries an extra warm bundle of bread—and learns how quiet mercy turns daily worship into living kindness.',
    },
    moral: {
      hi: 'रहमदिली दिखावे की चीज़ नहीं; सबसे ख़ूबसूरत नेकी वह है जो किसी ज़रूरतमंद की इज़्ज़त बचाते हुए चुपचाप की जाए।',
      ur: 'رحم دلی دکھاوے کی چیز نہیں؛ سب سے خوبصورت نیکی وہ ہے جو کسی ضرورت مند کی عزتِ نفس محفوظ رکھتے ہوئے خاموشی سے کی جائے۔',
      en: 'True compassion seeks no applause; the noblest charity is given quietly while protecting another person’s dignity.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “जो रहम नहीं करता, उस पर रहम नहीं किया जाता।” (सहीह बुख़ारी)',
      ur: 'نصیحت کا اصول: "جو رحم نہیں کرتا، اس پر رحم نہیں کیا جاتا۔" (صحیح بخاری)',
      en: 'Guiding principle: “He who does not show mercy will not be shown mercy.” (Sahih al-Bukhari)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'सुकून भरी, कोमल आवाज़ जो सुबह की ताज़गी बयाँ करे।',
          ur: 'پُرسکون اور دل کو چھو لینے والی آواز جو صبح کی تازگی سمیٹے۔',
          en: 'Warm, serene voice capturing the freshness of dawn.',
        },
        voiceTone: 'narrator',
      },
      {
        id: 'dada',
        name: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
        role: { hi: 'बूढ़े उस्ताद और दादा', ur: 'بزرگ استاد اور دادا', en: 'Wise village elder' },
        appearance: {
          hi: 'क़रीब 70 साल के रोशन चेहरे वाले दादा, सफ़ेद दाढ़ी, साफ़ सुफ़ेद पगड़ी व लबादा और हाथ में हल्की लकड़ी की छड़ी।',
          ur: 'تقریباً 70 برس کے نورانی چہرے والے دادا، سفید داڑھی، صاف پگڑی اور سفید کرتا، ہاتھ میں سادہ چھڑی۔',
          en: 'An elder of 70 with a gentle white beard, neatly wrapped turban, clean off-white robe, and wooden walking stick.',
        },
        voiceTone: 'elder',
      },
      {
        id: 'salman',
        name: { hi: 'सलमान', ur: 'سلمان', en: 'Salman' },
        role: { hi: 'जवान पोता', ur: 'نوجوان پوتا', en: 'Young grandson' },
        appearance: {
          hi: 'क़रीब 12 साल का मासूम और जिज्ञासु पोता, हल्के नीले कुर्ते व गोल टोपी में।',
          ur: 'تقریباً 12 برس کا معصوم اور متجسس پوتا، ہلکے نیلے کرتے اور سادہ ٹوپی میں۔',
          en: 'An inquisitive 12-year-old boy wearing a pale blue kurta and simple cotton cap.',
        },
        voiceTone: 'child',
      },
    ],
    scenes: [
      {
        index: 1,
        startSec: 0,
        endSec: 30,
        title: {
          hi: 'सीन 1: सुबह की ताज़गी और मस्जिद का आँगन',
          ur: 'منظر 1: صبح کی تازگی اور مسجد کا صحن',
          en: 'Scene 1: Dawn Light in the Mosque Courtyard',
        },
        artKey: 'village_mosque',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'वाइड शॉट: सुनहरी भोर में जैतून के पेड़ के नीचे मस्जिद की सीढ़ियाँ',
          ur: 'وسیع منظر: سنہری صبح میں زیتون کے درخت کے نیچے مسجد کی سیڑھیاں',
          en: 'Wide dawn shot of the sunlit olive tree and limestone mosque courtyard',
        },
        visual: {
          hi: 'पहाड़ियों से सटे छोटे गाँव की सफ़ेद पत्थर वाली मस्जिद पर पहली सुनहरी धूप पड़ रही है। हवा में सुबह की ठंडक है और परिंदे धीमे-धीमे चहचहा रहे हैं। दादा जान अपनी लकड़ी की छड़ी थामे और एक हाथ में कपड़े से ढकी गरम रोटियों की छोटी सी पोटली लिए पोते सलमान के साथ सीढ़ियों के पास खड़े हैं।',
          ur: 'گاؤں کی پرانی پتھر والی مسجد پر صبح کی پہلی سنہری کرنیں پڑ رہی ہیں۔ زیتون کے پتے ہلکی ہوا میں جھوم رہے ہیں۔ دادا جان چھڑی تھامے اور ہاتھ میں کپڑے میں لپٹی روٹیوں کی چھوٹی پوٹلی لیے اپنے پوتے سلمان کے ساتھ صحن میں کھڑے ہیں۔',
          en: 'First golden sunlight touches the cream stone arches of a quiet village mosque beside olive trees. Carrying his walking stick and a small cloth-wrapped bundle of warm bread, Grandfather stands peacefully in the courtyard with young Salman.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'फ़ज्र की नमाज़ से लौटते हुए गाँव की हवा में इत्र जैसी ख़ुशबू होती थी। मगर उस सुबह सलमान की निगाह दादा जान की छोटी सी पोटली पर अटक गई।',
              ur: 'فجر کی نماز کے بعد گاؤں کی ہوا میں ایک عجب سکون اور تازگی ہوتی تھی۔ مگر اس صبح سلمان کی نظر دادا جان کے ہاتھ میں دبی چھوٹی پوٹلی پر ٹھہر گئی۔',
              en: 'After dawn prayer the village air smelled crisp and serene—yet this morning Salman noticed the small cloth bundle tucked gently in his grandfather’s hand.',
            },
          },
          {
            speakerId: 'salman',
            speakerName: { hi: 'सलमान', ur: 'سلمان', en: 'Salman' },
            emotion: 'calm',
            text: {
              hi: 'दादा जान, मैं कई दिनों से देख रहा हूँ कि आप नमाज़ से पहले यह छोटी सी गरम पोटली साथ लाते हैं, फिर घर ख़ाली हाथ लौटते हैं। इसमें क्या होता है?',
              ur: 'دادا جان، میں کئی دن سے دیکھ رہا ہوں آپ نماز سے پہلے یہ چھوٹی سی پوٹلی لاتے ہیں اور واپسی پر ہاتھ خالی ہوتا ہے۔ اس میں کیا ہوتا ہے؟',
              en: 'Grandfather, for many mornings I have watched you bring this warm little bundle, yet return empty-handed. What is inside?',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: बिना बताए नेकी का राज़',
          ur: 'منظر 2: خاموش نیکی کا راز',
          en: 'Scene 2: The Secret of Quiet Kindness',
        },
        artKey: 'village_mosque',
        motionPreset: 'pan_right',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'मीडियम क्लोज़-अप: दादा की मुस्कान और सलमान के कान की तरफ़ झुककर बात करना',
          ur: 'میڈیم کلوز اپ: دادا کی مسکراہٹ اور سلمان کی طرف جھک کر محبت سے گفتگو',
          en: 'Medium close-up focusing on Grandfather’s gentle smile as he kneels slightly to talk',
        },
        visual: {
          hi: 'दादा जान आँगन के पत्थर वाले चबूतरे पर सलमान के क़रीब रुक जाते हैं। उनके चेहरे की झुर्रियों में गहरा सुकून और रहम झलकता है। वह दूर एक छोटे से मिट्टी के घर की तरफ़ इशारा न करते हुए सिर्फ़ आँखों के इशारे से बात समझाते हैं ताकि किसी की इज़्ज़त को ठेस न पहुँचे।',
          ur: 'دادا جان صحن میں ایک لمحہ ٹھہر کر سلمان کے قریب جھکتے ہیں۔ ان کی آنکھوں میں محبت اور حیا ہے۔ وہ دور گلی کے ایک سادہ گھر کی طرف بغیر انگلی اٹھائے آہستہ سے بتاتے ہیں تاکہ کسی غریب کا بھرم برقرار رہے۔',
          en: 'Grandfather pauses on the warm stone terrace and leans softly toward Salman, kindness etched in every line of his face. He speaks low without pointing toward any house, careful to protect his neighbor’s dignity.',
        },
        dialogues: [
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'gentle',
            text: {
              hi: 'बेटा, मस्जिद की पिछली गली में एक बुज़ुर्ग बेवा अम्मा अकेली रहती हैं। उनके पास आज खाने के लिए कम है, पर वो किसी के सामने हाथ नहीं फैलातीं।',
              ur: 'بیٹا، مسجد کے پیچھے والی گلی میں ایک بزرگ بیوہ تنہا رہتی ہیں۔ ان کے پاس رزق کم ہے مگر وہ کسی کے آگے ہاتھ نہیں پھیلاتیں۔',
              en: 'My child, in the lane behind the mosque lives an elderly widow alone. Her provision is scarce, yet she never asks anyone for help.',
            },
          },
          {
            speakerId: 'salman',
            speakerName: { hi: 'सलमान', ur: 'سلمان', en: 'Salman' },
            emotion: 'reflective',
            text: {
              hi: 'तो दादा, आप उनके दरवाज़े पर चुपचाप रख आते हैं? अगर मैं पुकारकर दे दूँ तो उन्हें पता भी चल जाएगा कि आपने मदद की है!',
              ur: 'تو دادا جان، آپ خاموشی سے دروازے پر رکھ آتے ہیں؟ اگر میں آواز دے کر دے دوں تو انہیں معلوم بھی ہو جائے کہ آپ نے مدد کی ہے!',
              en: 'So you leave it quietly at her door? If I called out and handed it over, she would know who helped her!',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: इज़्ज़त बचाकर की गई मदद',
          ur: 'منظر 3: عزت بچا کر کی گئی مدد',
          en: 'Scene 3: Charity That Protects Dignity',
        },
        artKey: 'village_mosque',
        motionPreset: 'pan_left',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'क्लोज़-अप: दादा जान के हाथ में रोटियों की साफ़ पोटली जो वह सलमान को सौंपते हैं',
          ur: 'کلوز اپ: دادا جان کی صاف کپڑے میں لپٹی روٹیوں کی پوٹلی سلمان کو سونپتے ہوئے',
          en: 'Gentle close-up as Grandfather places the warm cloth bundle into Salman’s hands',
        },
        visual: {
          hi: 'दादा जान स्नेह से सिर हिलाकर मुस्कुराते हैं और वह गरम पोटली सलमान के दोनों छोटे हाथों में थमा देते हैं। सुबह की धूप अब पूरे आँगन पर फैल चुकी है और पत्थर की मेहराबों के पीछे से मस्जिद का सादा गुंबद रोशन दिख रहा है।',
          ur: 'دادا جان شفقت سے مسکراتے ہیں اور روٹیوں کی وہ گرم پوٹلی سلمان کے چھوٹے ہاتھوں میں تھما دیتے ہیں۔ صبح کی نرم دھوپ پورے صحن میں پھیل چکی ہے اور پتھر کی محرابوں کے پیچھے مسجد کا سادہ گنبد چمک رہا ہے۔',
          en: 'Smiling warmly, Grandfather places the soft cloth bundle into Salman’s eager hands. Bright morning light spills across the courtyard arches and illuminates the quiet stone dome behind them.',
        },
        dialogues: [
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'warm',
            text: {
              hi: 'नहीं मेरे लाल! अगर दायाँ हाथ दे तो बाएँ को ख़बर न हो। हम किसी पर एहसान नहीं करते—हम तो बस अल्लाह की दी हुई अमानत आगे पहुँचाते हैं।',
              ur: 'نہیں میرے بچے! اگر دایاں ہاتھ دے تو بائیں کو خبر نہ ہو۔ ہم کسی پر احسان نہیں کرتے—ہم تو بس اللہ کی دی ہوئی امانت آگے پہنچاتے ہیں۔',
              en: 'No, my dear boy. When the right hand gives, the left should not know. We never grant favors—we simply pass forward a trust Allah placed with us.',
            },
          },
          {
            speakerId: 'salman',
            speakerName: { hi: 'सलमान', ur: 'سلمان', en: 'Salman' },
            emotion: 'hopeful',
            text: {
              hi: 'समझ गया दादा जान! आज मैं बिना नाम लिए, बिना आवाज़ दिए, सिर्फ़ चुपचाप दरवाज़े पर रख आऊँगा।',
              ur: 'سمجھ گیا دادا جان! آج میں بنا نام لیے، بنا آواز دیے خاموشی سے دروازے پر رکھ آؤں گا۔',
              en: 'Now I understand, Grandfather! Today I will place it softly by the door without calling out a word.',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: सच्चे दिल की ख़ुशी',
          ur: 'منظر 4: سچے دل کی خوشی',
          en: 'Scene 4: Joy Without Applause',
        },
        artKey: 'village_mosque',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'वाइड टू-शॉट: ख़ुश और शांत चेहरों के साथ दादा और पोता साथ चलते हुए',
          ur: 'وسیع ٹو شاٹ: مطمئن چہروں کے ساتھ دادا اور پوتے کا ایک ساتھ آگے بڑھنا',
          en: 'Warm wide frame of Grandfather and Salman reunited in the bright courtyard',
        },
        visual: {
          hi: 'कुछ पल बाद सलमान चुपचाप दौड़कर वापस आता है। उसके चेहरे पर अजीब सी चमक और दिल की हल्की सी ख़ुशी है। दादा जान अपना हाथ प्यार से उसके सिर पर फेरते हैं और दोनों मस्जिद की सीढ़ियों से उतरकर गाँव की गली में आगे बढ़ते हैं। एक बिल्ली आँगन के कोने में धूप सेंकती हुई शांत बैठी है।',
          ur: 'چند لمحے بعد سلمان دھیمے قدموں سے مسکراتا ہوا واپس آتا ہے۔ اس کے چہرے پر نیکی کی سچی چمک ہے۔ دادا جان پیار سے اس کے سر پر ہاتھ پھیرتے ہیں اور دونوں ایک ساتھ مسجد کے صحن سے نکلتے ہیں۔',
          en: 'Moments later Salman returns smiling quietly, eyes bright with the peaceful joy of unseen kindness. Grandfather rests an affectionate hand on his head as they step calmly from the courtyard steps.',
        },
        dialogues: [
          {
            speakerId: 'salman',
            speakerName: { hi: 'सलमान', ur: 'سلمان', en: 'Salman' },
            emotion: 'hopeful',
            text: {
              hi: 'दादा जान! अजीब बात है—बिना किसी से तारीफ़ सुने ही मेरा दिल बहुत हल्का और ख़ुश हो गया है।',
              ur: 'دادا جان! عجیب بات ہے—بنا کسی سے شکریہ سنے میرا دل بہت ہلکا اور خوش ہو گیا ہے۔',
              en: 'Grandfather, how strange—without hearing a single word of thanks, my heart feels so light and happy!',
            },
          },
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'warm',
            text: {
              hi: 'यही सच्चे सदक़े की निशानी है बेटा। जब नेकी सिर्फ़ अल्लाह के लिए होती है तो उसकी ख़ुशबू दिल के अंदर सबसे पहले उतरती है।',
              ur: 'یہی سچے صدقے کی نشانی ہے بیٹا۔ جب نیکی صرف اللہ کے لیے ہو تو اس کی خوشبو سب سے پہلے اپنے دل کو مہکاتی ہے۔',
              en: 'That is the mark of pure charity, my boy. When kindness is done solely for Allah, its fragrance fills your own heart first.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: गाँव भर पर रहमत का साया',
          ur: 'منظر 5: گاؤں بھر پر رحمت کا سایہ',
          en: 'Scene 5: Mercy Over the Quiet Village',
        },
        artKey: 'dusk_path',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'धीमा एरियल फील: शाम के चाँद के नीचे जुड़ी हुई गाँव की गलियाँ और मस्जिद',
          ur: 'پُرسکون منظر: شام کے چاند کے نیچے گاؤں کی خاموش گلی اور روشن مسجد',
          en: 'Quiet dusk landscape linking every modest cottage with the village mosque',
        },
        visual: {
          hi: 'दिन ढलने पर गाँव के सभी घर और छोटी मस्जिद एक ही ख़ामोश डोरी में बंधे नज़र आते हैं। हल्की नीली शाम में घरों से उठती रसोई की भाप और जलते चिराग़ मानो इस बात का गवाह बनते हैं कि किसी भी बस्ती की असली दौलत उसके लोगों की हमदर्दी होती है।',
          ur: 'دن ڈھلنے پر گاؤں کے تمام گھر اور چھوٹی مسجد ایک ہی محبت کے رشتے میں بندھے دکھائی دیتے ہیں۔ ہلکی نیلی شام میں روشن چراغ اس حقیقت کی گواہی دیتے ہیں کہ کسی بستی کی اصل دولت اس کے لوگوں کی ہمدردی ہے۔',
          en: 'At dusk the modest cottages and small stone mosque appear woven together beneath the crescent sky. Glowing home lanterns silently bear witness that a community’s true wealth is compassion.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'अगर हर घर अपने पड़ोस के एक भूखे या अकेले दिल का ख़याल रख ले, तो पूरी बस्ती से बे-सुकूनी और तन्हाई का अँधेरा मिट जाए।',
              ur: 'اگر ہر گھر اپنے پڑوس کے ایک ضرورت مند یا تنہا دل کا خیال رکھ لے تو پوری بستی سے اداسی اور بے سکونی مٹ جائے۔',
              en: 'If every home cared quietly for just one lonely or hungry neighbor, darkness and sorrow would vanish from the entire village.',
            },
          },
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'gentle',
            text: {
              hi: 'चलो बेटा, नमाज़ तो हमें अल्लाह से जोड़ती है—और रहमदिली हमें अल्लाह के बन्दों के दिल से जोड़ देती है।',
              ur: 'چلو بیٹا، نماز ہمیں اللہ سے جوڑتی ہے—اور رحم دلی ہمیں اللہ کے بندوں کے دل سے جوڑ دیتی ہے۔',
              en: 'Come, my child: prayer connects us with Allah, and mercy connects us with the hearts of His creation.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: आख़िरी पैग़ाम',
          ur: 'منظر 6: آخری پیغام',
          en: 'Scene 6: Closing Reminder of Mercy',
        },
        artKey: 'lantern_reflection',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'स्थिर और शांत फ्रेम: लालटेन, हरी जिल्द वाली किताब और तस्बीह',
          ur: 'پُرسکون کلوز اپ: پیتل کی لالٹین، کھلی کتاب اور تسبیح',
          en: 'Peaceful final frame of the glowing lantern, open book, and prayer beads',
        },
        visual: {
          hi: 'रात के सन्नाटे में लकड़ी की मेज़ पर रखी लालटेन नरम सुनहरी रोशनी फैला रही है। खुली किताब के पास रखी तस्बीह और चाय की हल्की भाप सुनने वाले को अपने आसपास किसी ज़रूरतमंद की मदद के बारे में सोचने पर मजबूर करती है।',
          ur: 'رات کی خاموشی میں پیتل کی لالٹین نرم روشنی بکھیر رہی ہے۔ کھلی کتاب اور تسبیح سننے والے کو اپنے اردگرد کسی ضرورت مند کی خاموش مدد کرنے کی ترغیب دیتی ہیں۔',
          en: 'In quiet night light, the brass lantern glows beside the open book and tasbeeh beads—gently inviting every listener to become someone’s unseen answer to prayer.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'हमारे नबी ﷺ ने फ़रमाया: ज़मीन वालों पर रहम करो, आसमान वाला तुम पर रहम फ़रमाएगा। छोटी सी मदद भी बड़ी नेकी बन सकती है।',
              ur: 'ہمارے نبی ﷺ نے فرمایا: زمین والوں پر رحم کرو، آسمان والا تم پر رحم فرمائے گا۔ ایک چھوٹی سی ہمدردی بھی بڑی نیکی بن جاتی ہے۔',
              en: 'Our Prophet ﷺ taught: show mercy to those upon the earth, and the One above the heavens will show mercy to you.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'आज एक मुस्कान, एक रोटी या एक मीठा बोल किसी ऐसे इंसान को दीजिए जिसे उसकी सच में ज़रूरत हो। अल्लाह हमारे दिलों को नरम रखे। आमीन।',
              ur: 'آج ایک مسکراہٹ، ایک روٹی یا ایک نرم لفظ کسی ایسے انسان کو دیجیے جسے اس کی ضرورت ہو۔ اللہ ہمارے دلوں کو نرم رکھے۔ آمین۔',
              en: 'Offer a warm smile, a meal, or a kind word today to someone who quietly needs it. May Allah keep our hearts tender. Ameen.',
            },
          },
        ],
      },
    ],
  },

  // STORY 4 — Prayer × Madrasa Group
  {
    id: 'nasihat-04',
    episodeNumber: 4,
    theme: 'prayer',
    setting: 'madrasa_group',
    durationSec: 180,
    title: {
      hi: 'वज़ू का पानी और फ़ज्र की अज़ान',
      ur: 'وضو کا پانی اور فجر کی اذان',
      en: 'Wudu Water and the Call of Fajr',
    },
    subtitle: {
      hi: 'नमाज़ की पाबंदी और ख़ुशू — मदरसे के बच्चों और उस्ताद की कहानी',
      ur: 'نماز کی پابندی اور خشوع — مدرسے کے بچوں اور استاد کا قصہ',
      en: 'Steadiness in prayer — students and their teacher in the madrasa courtyard',
    },
    summary: {
      hi: 'मदरसे के खुले आँगन में जब एक बच्चा पूछता है कि बार-बार पाँच बार नमाज़ पढ़ने से क्या बदलता है, तब उस्ताद एक मिट्टी के दीये और ठंडे वज़ू के पानी की मिसाल से दिल को सुकून देने वाली बात समझाते हैं।',
      ur: 'مدرسے کے صحن میں جب ایک بچہ پوچھتا ہے کہ دن میں پانچ بار نماز پڑھنے سے آخر کیا بدلتا ہے، تو استاد ایک سادہ چراغ اور وضو کے ٹھنڈے پانی کی مثال سے روحانی سکون کا راز بتاتے ہیں۔',
      en: 'When a curious student asks why we pause five times a day to pray, his gentle teacher answers with the living picture of a lantern and cool wudu water.',
    },
    moral: {
      hi: 'नमाज़ कोई बोझ नहीं, बल्कि दिन भर की भागदौड़ में थकी हुई रूह के लिए ठंडी छाँव और अल्लाह से सीधा मुलाक़ात का सबसे ख़ूबसूरत ज़रिया है।',
      ur: 'نماز کوئی بوجھ نہیں بلکہ دن بھر کی تھکن میں روح کے لیے ٹھنڈا سایہ اور اپنے رب سے گفتگو کا سب سے خوبصورت لمحہ ہے۔',
      en: 'Prayer is never a burden; it is cool shade for a weary soul and the closest meeting with Allah amidst a busy day.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “मेरी आँखों की ठंडक नमाज़ में रखी गई है।” (सुनन अन-नसाई)',
      ur: 'نصیحت کا اصول: "میری آنکھوں کی ٹھنڈک نماز میں رکھی گئی ہے۔" (سنن نسائی)',
      en: 'Guiding principle: “The coolness of my eyes has been placed in prayer.” (Sunan an-Nasa’i)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'सहज, प्रेरणादायक और साफ़ आवाज़।',
          ur: 'سادہ، پُرسکون اور دل پر اثر کرنے والی آواز۔',
          en: 'Warm, clear storytelling voice.',
        },
        voiceTone: 'narrator',
      },
      {
        id: 'ustad',
        name: { hi: 'उस्ताद जी', ur: 'استاد جی', en: 'Teacher' },
        role: { hi: 'मदरसे के रहमदिल उस्ताद', ur: 'مدرسے کے شفیق استاد', en: 'Kind madrasa teacher' },
        appearance: {
          hi: 'क़रीब 48 साल के शांत उस्ताद, सफ़ेद कुर्ता और हल्की दाढ़ी, हाथ में लकड़ी का रेहल।',
          ur: 'تقریباً 48 برس کے پُروقار استاد، سفید کرتا، ہلکی داڑھی اور چہرے پر نرمی۔',
          en: 'A composed teacher around 48 wearing a clean cream kurta with gentle, attentive eyes.',
        },
        voiceTone: 'elder',
      },
      {
        id: 'zaid',
        name: { hi: 'ज़ैद', ur: 'زید', en: 'Zaid' },
        role: { hi: 'जिज्ञासु बच्चा', ur: 'متجسس طالب علم', en: 'Curious student' },
        appearance: {
          hi: 'क़रीब 10 साल का मासूम बच्चा, गोल टोपी और ख़ुशमिज़ाज चेहरा।',
          ur: 'تقریباً 10 برس کا معصوم بچہ، سفید ٹوپی اور پرجوش آنکھیں۔',
          en: 'A bright 10-year-old wearing a simple white cap and neatly pressed kurta.',
        },
        voiceTone: 'child',
      },
      {
        id: 'amina',
        name: { hi: 'आमिना', ur: 'آمنہ', en: 'Amina' },
        role: { hi: 'समझदार सहपाठी', ur: 'ذہین ہم جماعت', en: 'Thoughtful classmate' },
        appearance: {
          hi: '11 साल की बच्ची, साफ़ सफ़ेद हिजाब व शांत मुस्कान।',
          ur: '11 برس کی باادب طالبہ، صاف سفید دوپٹہ اور شائستہ مسکراہٹ۔',
          en: 'An attentive 11-year-old student dressed modestly in a neat cream headscarf.',
        },
        voiceTone: 'child',
      },
    ],
    scenes: [
      {
        index: 1,
        startSec: 0,
        endSec: 30,
        title: {
          hi: 'सीन 1: मदरसे का धूप भरा आँगन',
          ur: 'منظر 1: مدرسے کا روشن صحن',
          en: 'Scene 1: Morning Lesson in the Madrasa Courtyard',
        },
        artKey: 'madrasa_group',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'वाइड शॉट: चूना पत्थर की मेहराबों के नीचे गोल दरी पर बैठे बच्चे और उस्ताद',
          ur: 'وسیع منظر: محرابوں کے نیچے قالین پر بیٹھے بچے اور شفیق استاد',
          en: 'Wide shot beneath limestone arches framing the teacher and children in a quiet circle',
        },
        visual: {
          hi: 'सुबह की साफ़ रोशनी मदरसे की पत्थर वाली मेहराबों से होकर आँगन की दरी पर पड़ रही है। पाँच-छह छोटे बच्चे रेहल के सामने बैठे हैं, और पास के बगीचे में गुलाब व चमेली के पौधे हवा में लहरा रहे हैं। उस्ताद जी मुस्कराते हुए बच्चों के बीच बैठे हैं और ज़ैद धीरे से अपना हाथ उठाकर सवाल पूछता है।',
          ur: 'صبح کی روشن دھوپ مدرسے کی پتھر کی محرابوں سے صحن کے قالین پر اتر رہی ہے۔ بچے رحل کے سامنے بیٹھے ہیں اور باغیچے کے پھول ہوا میں جھوم رہے ہیں۔ استاد جی مسکراتے ہوئے بیٹھے ہیں کہ زید ادب سے ہاتھ اٹھا کر سوال کرتا ہے۔',
          en: 'Fresh morning sun spills through scalloped arches onto a woven courtyard carpet. Children gather happily around carved wooden rehals beside blooming garden beds. Teacher smiles as young Zaid raises his hand with an earnest question.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'मदरसे के उस खुले आँगन में जहाँ किताबों के साथ-साथ दिलों की सफाई सिखाई जाती थी, उस सुबह एक मासूम सवाल ने सबको ख़ामोश कर दिया।',
              ur: 'مدرسے کے اس روشن صحن میں جہاں کتابوں کے ساتھ دلوں کی صفائی سکھائی جاتی تھی، ایک معصوم سوال نے سب کو غور کرنے پر مجبور کر دیا۔',
              en: 'In that sunlit courtyard where both books and tender hearts were nurtured, a simple question made every child pause.',
            },
          },
          {
            speakerId: 'zaid',
            speakerName: { hi: 'ज़ैद', ur: 'زید', en: 'Zaid' },
            emotion: 'calm',
            text: {
              hi: 'उस्ताद जी, हम तो खेलते या पढ़ते समय बहुत ख़ुश रहते हैं, फिर हमें दिन में पाँच बार सब छोड़कर वज़ू और नमाज़ के लिए क्यों रुकना पड़ता है?',
              ur: 'استاد جی، ہم کھیلنے اور پڑھنے میں مصروف ہوتے ہیں، پھر دن میں پانچ بار سب کام چھوڑ کر وضو اور نماز کے لیے کیوں رکنا پڑتا ہے؟',
              en: 'Teacher, why must we stop our games and lessons five times every single day just to make wudu and pray?',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: उस्ताद की ख़ूबसूरत मिसाल',
          ur: 'منظر 2: استاد کی خوبصورت مثال',
          en: 'Scene 2: The Teacher’s Gentle Example',
        },
        artKey: 'madrasa_group',
        motionPreset: 'pan_right',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'मीडियम शॉट: उस्ताद जी और आगे झुककर सुनते हुए सभी बच्चों के चेहरे',
          ur: 'میڈیم شاٹ: استاد جی اور توجہ سے سنتے ہوئے بچوں کے چہرے',
          en: 'Medium frame of the teacher speaking gently as the circle of children leans in',
        },
        visual: {
          hi: 'उस्ताद जी ने ज़ैद की बात पर ज़रा भी नाराज़गी नहीं दिखाई, बल्कि उनकी आँखों में और भी मिठास उतर आई। वह बच्चों की ओर झुकते हैं और पास रखी पानी की चमकदार पीतल की सुराही की तरफ़ हल्का इशारा करते हैं। आमिना और बाक़ी बच्चे पूरी दिलचस्पी से सुन रहे हैं।',
          ur: 'استاد جی کے چہرے پر ذرا سی بھی ناگواری نہیں بلکہ محبت اور مسکراہٹ پھیل جاتی ہے۔ وہ قریب رکھے پیتل کے پانی کے لوٹے کی طرف اشارہ کر کے نرم لہجے میں مثال دیتے ہیں۔ آمنہ اور باقی بچے بڑی توجہ سے سن رہے ہیں۔',
          en: 'Without a trace of scolding, the teacher smiles even more warmly and gestures toward a small brass water pitcher resting beside the courtyard step. Amina and the other children lean forward eagerly.',
        },
        dialogues: [
          {
            speakerId: 'ustad',
            speakerName: { hi: 'उस्ताद जी', ur: 'استاد جی', en: 'Teacher' },
            emotion: 'warm',
            text: {
              hi: 'बहुत अच्छा सवाल है ज़ैद! बताओ बच्चों, अगर तुम्हारे घर के सामने साफ़ पानी की एक ठंडी नहर बह रही हो और तुम उसमें दिन में पाँच बार हाथ-मुँह धोओ, तो क्या मैल बचेगा?',
              ur: 'بہت اچھا سوال ہے زید! بتاؤ بچو، اگر تمہارے گھر کے سامنے صاف پانی کی نہر بہتی ہو اور تم دن میں پانچ بار دھو لو تو کیا میل باقی رہے گا؟',
              en: 'What a thoughtful question, Zaid! Tell me, children—if a clear cool river flowed outside your door and you washed in it five times a day, would any dust remain?',
            },
          },
          {
            speakerId: 'amina',
            speakerName: { hi: 'आमिना', ur: 'آمنہ', en: 'Amina' },
            emotion: 'hopeful',
            text: {
              hi: 'नहीं उस्ताद जी! चेहरा और हाथ बिल्कुल साफ़ और तरोताज़ा हो जाएँगे!',
              ur: 'نہیں استاد جی! چہرہ اور ہاتھ بالکل صاف اور تروتازہ ہو جائیں گے!',
              en: 'No, Teacher! Everything would stay clean, bright, and refreshed!',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: दिल की धूल धोने का वक़्त',
          ur: 'منظر 3: دل کی گرد دھونے کا وقت',
          en: 'Scene 3: Washing Dust From the Heart',
        },
        artKey: 'madrasa_group',
        motionPreset: 'pan_left',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'क्लोज़-अप: रेहल पर रखी किताब, धूप की किरणें और बच्चों की आँखों में समझ',
          ur: 'کلوز اپ: رحل، صبح کی کرنیں اور بچوں کے چہروں پر سمجھ کی چمک',
          en: 'Close framing on bright eyes and sunlit wooden rehals around the circle',
        },
        visual: {
          hi: 'हल्की हवा से बच्चों के पन्ने फड़फड़ाते हैं। ज़ैद के चेहरे की उलझन अब मुस्कान में बदलने लगी है। उस्ताद जी बड़ी नरमी से अपनी हथेली अपने सीने पर रखकर समझाते हैं कि असली धूल कपड़ों पर नहीं बल्कि कभी-कभी गुस्से, थकान या जल्दबाज़ी से हमारे दिल पर बैठ जाती है।',
          ur: 'ہلکی ہوا میں کتابوں کے ورق ہلتے ہیں۔ زید کے چہرے کی الجھن اب مسکراہٹ میں بدل رہی ہے۔ استاد جی نرمی سے اپنا ہاتھ دل پر رکھ کر بتاتے ہیں کہ اصل گرد کپڑوں پر نہیں بلکہ تھکن، غصے اور جلدی سے ہمارے دل پر بیٹھ جاتی ہے۔',
          en: 'Pages rustle softly in the garden breeze. Zaid’s puzzled frown gives way to quiet wonder as the teacher rests a palm gently over his heart, explaining how worry and anger leave invisible dust upon the soul.',
        },
        dialogues: [
          {
            speakerId: 'ustad',
            speakerName: { hi: 'उस्ताद जी', ur: 'استاد جی', en: 'Teacher' },
            emotion: 'gentle',
            text: {
              hi: 'बिल्कुल सही आमिना! पाँच वक़्त की नमाज़ उसी पाकीज़ा नहर की तरह है—वज़ू चेहरे को ताज़ा करता है, और सजदा दिन भर की थकान व ग़ुस्से की धूल दिल से धो देता है।',
              ur: 'بالکل ٹھیک آمنہ! پانچ وقت کی نماز اسی پاکیزہ نہر کی طرح ہے—وضو چہرہ تروتازہ کرتا ہے اور سجدہ دل سے غصے و تھکن کی گرد دھو دیتا ہے۔',
              en: 'Exactly right, Amina! The five daily prayers are that pure river—wudu refreshes your face, and prostration washes worry and anger from your heart.',
            },
          },
          {
            speakerId: 'zaid',
            speakerName: { hi: 'ज़ैद', ur: 'زید', en: 'Zaid' },
            emotion: 'hopeful',
            text: {
              hi: 'वाह! इसका मतलब नमाज़ हमें रोकने के लिए नहीं, बल्कि हमें फिर से हल्का और मज़बूत बनाने के लिए है!',
              ur: 'واہ! اس کا مطلب نماز ہمیں روکنے کے لیے نہیں بلکہ ہمیں ہلکا اور مضبوط بنانے کے لیے ہے!',
              en: 'Oh! So prayer isn’t meant to hold us back—it helps us stand back up lighter and stronger!',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: मिलकर दुआ और अज़ान का अहसास',
          ur: 'منظر 4: دعا اور اذان کا احساس',
          en: 'Scene 4: Together in Quiet Gratitude',
        },
        artKey: 'madrasa_group',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'वाइड सर्कल शॉट: सभी बच्चे आदर के साथ हाथ उठाकर छोटी सी दुआ माँगते हैं',
          ur: 'وسیع منظر: تمام بچے ادب سے ہاتھ اٹھا کر دعا میں شریک ہوتے ہیں',
          en: 'Peaceful wide view of the teacher and students raising their hands together in brief du’a',
        },
        visual: {
          hi: 'दूर मीनार से जैसे ज़ुहर की शांत अज़ान की गूँज शुरू होती है। सभी बच्चे अपनी किताबें सहेजकर रेहल बंद करते हैं। उस्ताद जी और बच्चे सुकून से एक साथ उठकर वज़ूख़ाने की तरफ़ जाने को तैयार होते हैं—उनके चेहरों पर अब नमाज़ को बोझ नहीं, बल्कि ख़ुशी की मुलाक़ात जैसा रंग है।',
          ur: 'دور مینار سے جیسے ظہر کی پُرسکون اذان کی صدا آتی ہے۔ بچے ادب سے کتابیں سمیٹ کر رحل بند کرتے ہیں۔ اب ان کے چہروں پر نماز کا بوجھ نہیں بلکہ اپنے رب سے ملاقات کی خوشی نظر آتی ہے۔',
          en: 'As a serene call to prayer drifts from afar, the children gently close their books on the rehals. Now there is no reluctance in their posture—only the bright calm of going to meet their Lord.',
        },
        dialogues: [
          {
            speakerId: 'ustad',
            speakerName: { hi: 'उस्ताद जी', ur: 'استاد جی', en: 'Teacher' },
            emotion: 'warm',
            text: {
              hi: 'शाबाश मेरे बच्चों! जब भी अज़ान सुनो, दिल में यही सोचो—अल्लाह मुझे दुनिया की फ़िक्र छोड़कर सुकून देने बुला रहा है।',
              ur: 'شاباش بچو! جب بھی اذان سنو تو دل میں یہی سوچو—میرا رب مجھے دنیا کی فکر چھوڑ کر سکون دینے کے لیے بلا رہا ہے۔',
              en: 'Well done, my children! Whenever you hear the Adhan, tell your heart: Allah is calling me away from noise to give me peace.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'उस दिन ज़ैद पहली बार बिना कहे सबसे पहले वज़ू के लिए दौड़ा—क्योंकि अब उसके लिए नमाज़ इबादत के साथ एक प्यारी सी राहत बन गई थी।',
              ur: 'اس دن زید پہلی بار بنا کہے سب سے پہلے وضو کے لیے اٹھا—کیونکہ اب نماز اس کے لیے ایک بوجھ نہیں بلکہ پیاری سی راحت بن چکی تھی۔',
              en: 'That day Zaid hurried first to make wudu without being reminded—because prayer had finally turned into beloved relief.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: मस्जिद की राह पर शांत क़दम',
          ur: 'منظر 5: مسجد کی راہ پر پرسکون قدم',
          en: 'Scene 5: Walking Toward the Mosque at Dusk',
        },
        artKey: 'dusk_path',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'धीमा बाहरी व्यू: पतले चाँद के नीचे रोशन मस्जिद की तरफ़ जाता रास्ता',
          ur: 'خاموش منظر: پتلے چاند کے نیچے روشن مسجد کی جانب جاتا راستہ',
          en: 'Gentle dusk scene looking along the quiet lane toward the softly lit mosque',
        },
        visual: {
          hi: 'शाम का नीला आसमान और ऊपर चमकता नया चाँद। मस्जिद की मेहराबों से सुनहरी रोशनी बाहर रास्ते पर बिखर रही है, जैसे थके हुए मुसाफ़िर को पुकार रही हो कि आओ और थोड़ी देर के लिए सारा बोझ सजदे में रख दो।',
          ur: 'شام کا پرسکون آسمان اور اوپر باریک ہلال۔ مسجد کے دروازے سے نکلتی نرم روشنی ہر تھکے ہوئے دل کو گویا پکار رہی ہے کہ آؤ اور کچھ لمحے سجدے میں سکون پا لو۔',
          en: 'Beneath a serene twilight crescent, warm light spills gently from the village mosque doorway onto the stone lane—beckoning every weary traveler to lay down their worries in prostration.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'चाहे सुबह का शोर हो या शाम की थकान—जो इंसान पाँच बार अल्लाह के सामने झुकना सीख लेता है, वह दुनिया के किसी तूफ़ान में नहीं टूटता।',
              ur: 'چاہے صبح کی جلدی ہو یا شام کی تھکن—جو انسان دن میں پانچ بار اللہ کے حضور جھکنا سیکھ لے وہ دنیا کے کسی طوفان میں نہیں ٹوٹتا۔',
              en: 'Whether facing morning rush or evening fatigue, whoever learns to bow before Allah five times a day never breaks beneath life’s storms.',
            },
          },
          {
            speakerId: 'amina',
            speakerName: { hi: 'आमिना', ur: 'آمنہ', en: 'Amina' },
            emotion: 'calm',
            text: {
              hi: 'मैं तो अब हर वक़्त अज़ान होते ही सबसे पहले अपनी अम्मी और भाई के साथ सफ़ में खड़ी होऊँगी।',
              ur: 'میں اب ہر اذان پر سب سے پہلے اپنی امی اور بھائی کے ساتھ نماز کے لیے تیار ہو جاؤں گی۔',
              en: 'From today, whenever the call sounds, I will stand ready for prayer beside my mother and brother.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: आँखों की ठंडक',
          ur: 'منظر 6: آنکھوں کی ٹھنڈک',
          en: 'Scene 6: Coolness of the Eyes',
        },
        artKey: 'lantern_reflection',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'शांत क्लोज़-अप: लालटेन, तस्बीह और खुली हुई किताब',
          ur: 'پُرسکون کلوز اپ: لالٹین، تسبیح اور کھلی کتاب',
          en: 'Contemplative final frame of the brass lantern, open book, and tasbeeh',
        },
        visual: {
          hi: 'लकड़ी की मेज़ पर पीतल की लालटेन से निकलती स्थिर लौ मानो उस रोशनी की मिसाल है जो नमाज़ हर दिन मोमिन के दिल में जगाती है। खुली किताब और तस्बीह एक सुकून भरा विराम देते हैं।',
          ur: 'لکڑی کی میز پر پیتل کی لالٹین کی پرسکون لو اس نور کی یاد دلاتی ہے جو نماز ہر روز دل میں روشن کرتی ہے۔ کھلی کتاب اور تسبیح پر پورا منظر نرمی سے ٹھہر جاتا ہے۔',
          en: 'The steady flame of the brass lantern echoes the calm light that prayer kindles within a believer’s heart every day, framed beside the open book and tasbeeh beads.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'रसूलुल्लाह ﷺ को नमाज़ से सबसे ज़्यादा सुकून मिलता था। आप फ़रमाते थे—मेरी आँखों की ठंडक नमाज़ में रखी गई है।',
              ur: 'رسول اللہ ﷺ نے فرمایا—میری آنکھوں کی ٹھنڈک نماز میں رکھی گئی ہے۔',
              en: 'The Messenger of Allah ﷺ found his deepest comfort in prayer, saying: “The coolness of my eyes has been placed in Salah.”',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'आज एक नमाज़ ख़ुशू और ठहराव से अदा कीजिए। अल्लाह हमें और हमारे बच्चों को नमाज़ की पाबंदी अता फ़रमाए। आमीन।',
              ur: 'آج ایک نماز سکون اور خشوع کے ساتھ ادا کیجیے۔ اللہ ہمیں اور ہماری نسلوں کو نماز کی پابندی عطا فرمائے۔ آمین۔',
              en: 'Offer a single prayer today slowly and wholeheartedly. May Allah grant us and our children steadfastness in Salah. Ameen.',
            },
          },
        ],
      },
    ],
  },
];
