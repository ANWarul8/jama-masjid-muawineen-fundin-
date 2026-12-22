import { NasihatStory } from './types';

/**
 * Stories 5–8:
 *  5. honesty    × madrasa_group  — खोया हुआ चाँदी का सिक्का
 *  6. parents    × village_mosque — अब्बू के क़दमों की आहट
 *  7. compassion × home_mother    — पड़ोसिन के लिए गरम शोरबा
 *  8. prayer     × bazaar_friends — अज़ान के वक़्त खुली दुकान
 */
export const NASIHAT_STORIES_PART_2: NasihatStory[] = [
  // STORY 5 — Honesty × Madrasa Group
  {
    id: 'nasihat-05',
    episodeNumber: 5,
    theme: 'honesty',
    setting: 'madrasa_group',
    durationSec: 180,
    title: {
      hi: 'खोया हुआ चाँदी का सिक्का',
      ur: 'کھویا ہوا چاندی کا سکہ',
      en: 'The Lost Silver Coin',
    },
    subtitle: {
      hi: 'अमानत और सच्चाई — मदरसे के बच्चों की कहानी',
      ur: 'امانت اور سچائی — مدرسے کے بچوں کا قصہ',
      en: 'Trust and honesty — a courtyard tale from the madrasa',
    },
    summary: {
      hi: 'मदरसे के आँगन में खेलते वक़्त हमज़ा को एक चमकीला सिक्का मिलता है। कोई नहीं देख रहा, फिर भी वह अपनी अमानत लौटाने का फ़ैसला कैसे करता है—और उस्ताद उसे कैसे सराहते हैं, यही इस कहानी की रूह है।',
      ur: 'مدرسے کے صحن میں حمزہ کو ایک چمکدار سکہ ملتا ہے۔ کوئی نہیں دیکھ رہا، مگر وہ اسے اصل مالک کو لوٹانے کا فیصلہ کیسے کرتا ہے اور استاد اس کے کردار کو کیسے سراہتے ہیں، یہی اس کہانی کا درس ہے۔',
      en: 'Hamza finds a gleaming coin in the madrasa courtyard while no one is looking. Choosing integrity over secrecy teaches every student that Allah sees what hidden corners cannot.',
    },
    moral: {
      hi: 'असली ईमानदारी वह है जब कोई देखने वाला न हो, तब भी हम सही और सच्चा फ़ैसला करें।',
      ur: 'حقیقی دیانت داری یہ ہے کہ جب کوئی دیکھنے والا نہ ہو تب بھی ہم سچا اور درست فیصلہ کریں۔',
      en: 'True honesty shines brightest when no one is watching except Allah.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “तुम अल्लाह की इबादत इस तरह करो जैसे तुम उसे देख रहे हो।” (सहीह मुस्लिम)',
      ur: 'نصیحت کا اصول: "اللہ کی عبادت یوں کرو گویا تم اسے دیکھ رہے ہو۔" (صحیح مسلم)',
      en: 'Guiding principle: “Worship Allah as though you see Him, for though you do not see Him, He sees you.” (Sahih Muslim)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'कोमल, सुकून भरी कहानी सुनाने वाली आवाज़।',
          ur: 'نرم اور پُراثر داستان گو کی آواز۔',
          en: 'Warm, reassuring storytelling voice.',
        },
        voiceTone: 'narrator',
      },
      {
        id: 'hamza',
        name: { hi: 'हमज़ा', ur: 'حمزہ', en: 'Hamza' },
        role: { hi: 'मदरसे का छात्र', ur: 'مدرسے کا طالب علم', en: 'Young student' },
        appearance: {
          hi: '11 साल का सादा बच्चा, हल्का हरा कुर्ता, सफ़ेद गोल टोपी और आँखों में सच्चाई।',
          ur: '11 برس کا سادہ بچہ، ہلکا سبز کرتا، سفید ٹوپی اور آنکھوں میں دیانت کا نور۔',
          en: 'An 11-year-old in a muted sage kurta and cotton cap with honest, thoughtful eyes.',
        },
        voiceTone: 'child',
      },
      {
        id: 'ustad',
        name: { hi: 'उस्ताद जी', ur: 'استاد جی', en: 'Teacher' },
        role: { hi: 'मदरसे के बुज़ुर्ग उस्ताद', ur: 'مدرسے کے بزرگ استاد', en: 'Wise teacher' },
        appearance: {
          hi: '50 साल के शांत उस्ताद, सफ़ेद कुर्ता और कंधे पर शाल, हमेशा नरम मुस्कान के साथ।',
          ur: '50 برس کے شفیق استاد، سفید کرتا اور کندھے پر چادر، ہونٹوں پر نرم مسکراہٹ۔',
          en: 'A gentle teacher around 50 wearing a cream kurta and draped shawl.',
        },
        voiceTone: 'elder',
      },
      {
        id: 'farhan',
        name: { hi: 'फ़रहान', ur: 'فرحان', en: 'Farhan' },
        role: { hi: 'छोटा सहपाठी', ur: 'چھوٹا ہم جماعت', en: 'Young classmate' },
        appearance: {
          hi: '9 साल का मासूम बच्चा जिसका ख़र्च का सिक्का खो गया है।',
          ur: '9 برس کا معصوم بچہ جس کا سکہ کھو گیا ہے۔',
          en: 'A worried 9-year-old classmate searching near the courtyard carpet.',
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
          hi: 'सीन 1: दरी के कोने में चमकता सिक्का',
          ur: 'منظر 1: چٹائی کے کونے میں چمکتا سکہ',
          en: 'Scene 1: A Glint Beside the Courtyard Mat',
        },
        artKey: 'madrasa_group',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'वाइड शॉट: मदरसे का आँगन → धीरे से दरी के किनारे चमकती रोशनी पर ज़ूम',
          ur: 'وسیع منظر: مدرسے کا صحن → دھیرے سے چٹائی کے کنارے چمکتے سکے پر زوم',
          en: 'Wide sunlit courtyard gliding softly toward a tiny glint beside the woven rug',
        },
        visual: {
          hi: 'सुबह का सबक़ ख़त्म होने पर सभी बच्चे बाहर बाग़ में गए हुए हैं। ख़ाली आँगन में हल्की धूप फ़र्श पर बिछी दरी पर गिर रही है। हमज़ा अपनी किताब समेट ही रहा होता है कि तभी पत्थर के कोने के पास एक चमकदार चाँदी का सिक्का उसे नज़र आता है। पूरा आँगन शांत है—वहाँ कोई और नहीं देख रहा।',
          ur: 'سبق ختم ہونے پر باقی بچے باغیچے میں کھیلنے گئے ہیں۔ خاموش صحن میں چٹائی کے کنارے دھوپ پڑ رہی ہے۔ حمزہ اپنی کتاب سمیٹ رہا ہوتا ہے کہ ایک چمکدار چاندی کا سکہ دکھائی دیتا ہے۔ پورے صحن میں کوئی دوسرا موجود نہیں۔',
          en: 'As the morning lesson breaks, most students step out to the garden. In the quiet courtyard, a beam of light catches a small silver coin resting beside the edge of the woven mat. Nobody else is watching.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'मदरसे का आँगन थोड़ी देर के लिए ख़ाली था। तभी हमज़ा की नज़र एक ऐसे सिक्के पर पड़ी जिससे वह कई दिनों से एक अच्छी सी किताब ख़रीदने का सपना देख रहा था।',
              ur: 'مدرسے کا صحن چند لمحوں کے لیے خالی تھا۔ تبھی حمزہ کی نظر ایک ایسے سکے پر پڑی جس سے وہ اپنی پسند کی کہانی کی کتاب خرید سکتا تھا۔',
              en: 'For a quiet moment the courtyard stood empty—and Hamza spotted a coin gleaming just beside his wooden rehal.',
            },
          },
          {
            speakerId: 'hamza',
            speakerName: { hi: 'हमज़ा', ur: 'حمزہ', en: 'Hamza' },
            emotion: 'reflective',
            text: {
              hi: 'अरे... यह तो किसी का बहुत क़ीमती सिक्का है! यहाँ तो कोई भी नहीं है... अगर मैं इसे रख लूँ तो कौन जानेगा?',
              ur: 'ارے۔۔۔ یہ تو کسی کا قیمتی سکہ ہے! یہاں تو کوئی بھی نہیں دیکھ رہا۔۔۔ اگر میں اسے جیب میں رکھ لوں تو کون جانے گا؟',
              en: 'Oh… this belongs to someone! Nobody is standing here… if I slip it into my pocket, who would ever know?',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: दिल की आवाज़',
          ur: 'منظر 2: دل کی آواز',
          en: 'Scene 2: The Quiet Voice Within',
        },
        artKey: 'madrasa_group',
        motionPreset: 'pan_left',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'क्लोज़-अप: हमज़ा की मुट्ठी में बंद सिक्का और उसके ऊपर खुले नीले आसमान का अहसास',
          ur: 'کلوز اپ: حمزہ کے ہاتھ میں سکہ اور کھلے آسمان کی طرف اٹھتی ہوئی نظریں',
          en: 'Close framing on Hamza’s hand resting over the coin as he glances skyward',
        },
        visual: {
          hi: 'हमज़ा सिक्के को हथेली पर रखकर थोड़ी देर चुपचाप खड़ा रहता है। तभी उसकी निगाह ऊपर मेहराब से दिखते साफ़ नीले आसमान की तरफ़ उठती है। उसे उस्ताद की पुरानी बात याद आती है—कि इंसान की आँखें बंद हो सकती हैं, मगर अल्लाह की निगाह कभी बंद नहीं होती। उसके चेहरे से हिचकिचाहट मिटकर पक्का इरादा आ जाता है।',
          ur: 'حمزہ سکے کو ہتھیلی پر رکھ کر چند پل ٹھہرتا ہے۔ اس کی نگاہ محراب کے اوپر صاف نیلے آسمان کی جانب اٹھتی ہے۔ اسے استاد کا درس یاد آتا ہے کہ انسان نہیں دیکھ رہا مگر اللہ سب دیکھ رہا ہے۔ اس کے چہرے پر پختہ یقین آ جاتا ہے۔',
          en: 'Holding the coin softly in his palm, Hamza pauses and looks upward toward the clear blue sky above the arches. His teacher’s lesson returns to him: though human eyes may turn away, Allah always sees.',
        },
        dialogues: [
          {
            speakerId: 'hamza',
            speakerName: { hi: 'हमज़ा', ur: 'حمزہ', en: 'Hamza' },
            emotion: 'gentle',
            text: {
              hi: 'तौबा अल्लाह! मुझे क्या हो गया था? चाहे कोई बच्चा न देखे, मेरा अल्लाह तो ऊपर से सब देख रहा है। मैं इसे हरगिज़ नहीं रखूँगा।',
              ur: 'توبہ اللہ! مجھے کیا خیال آ گیا تھا؟ چاہے کوئی دوست نہ دیکھے، میرا اللہ تو سب دیکھ رہا ہے۔ یہ امانت ہے، میں اسے واپس دوں گا۔',
              en: 'Astaghfirullah! What was I thinking? Even if no classmate is here, Allah is watching over everything. This is a trust, and I will return it.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'उसी पल दूर कोने में छोटा फ़रहान रुआँसी आँखों के साथ फ़र्श और दरी के नीचे कुछ ढूँढता हुआ दिखाई दिया।',
              ur: 'اسی وقت ایک کونے میں چھوٹا فرحان اداس آنکھوں کے ساتھ فرش اور چٹائی کے نیچے کچھ ڈھونڈتا نظر آیا۔',
              en: 'At that very instant, little Farhan appeared with misty eyes, searching frantically along the stone ledge.',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: अमानत की वापसी',
          ur: 'منظر 3: امانت کی واپسی',
          en: 'Scene 3: Returning the Trust',
        },
        artKey: 'madrasa_group',
        motionPreset: 'pan_right',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'मीडियम टू-शॉट: हमज़ा सीधे उस्ताद और परेशान फ़रहान के पास पहुँचता है',
          ur: 'میڈیم ٹو شاٹ: حمزہ استاد اور پریشان فرحان کے پاس جاتا ہے',
          en: 'Medium two-shot as Hamza walks straight to the teacher and anxious Farhan',
        },
        visual: {
          hi: 'हमज़ा आगे बढ़ता है जहाँ उस्ताद जी बैठी हुई छोटी सी तख़्ती पर फ़रहान को तसल्ली दे रहे हैं। फ़रहान की आँखों में आँसू हैं क्योंकि यह सिक्का उसकी माँ ने दोपहर की दवा और खाने के लिए दिया था। हमज़ा अदब के साथ सलाम करके चाँदी का सिक्का उस्ताद जी की तरफ़ बढ़ा देता है।',
          ur: 'حمزہ آگے بڑھتا ہے جہاں استاد جی فرحان کو تسلی دے رہے ہیں۔ فرحان کی آنکھیں نم ہیں کیونکہ یہ سکہ اس کی امی نے ضرورت کے لیے دیا تھا۔ حمزہ ادب سے سلام کر کے سکہ استاد جی کے ہاتھ پر رکھ دیتا ہے۔',
          en: 'Hamza approaches where the teacher is gently comforting tearful Farhan. That single coin was meant for his mother’s medicine and bread. With quiet respect, Hamza greets them and places it safely into his teacher’s palm.',
        },
        dialogues: [
          {
            speakerId: 'farhan',
            speakerName: { hi: 'फ़रहान', ur: 'فرحان', en: 'Farhan' },
            emotion: 'remorseful',
            text: {
              hi: 'उस्ताद जी, अम्मी ने वह सिक्का घर के आटे और दवा के लिए दिया था... अगर नहीं मिला तो अम्मी क्या कहेंगी?',
              ur: 'استاد جی، امی نے وہ سکہ گھر کے آٹے اور دوا کے لیے دیا تھا۔۔۔ اگر نہ ملا تو امی پریشان ہو جائیں گی۔',
              en: 'Teacher, my mother gave me that coin for flour and medicine… if I lose it, how will she manage tonight?',
            },
          },
          {
            speakerId: 'hamza',
            speakerName: { hi: 'हमज़ा', ur: 'حمزہ', en: 'Hamza' },
            emotion: 'warm',
            text: {
              hi: 'रो मत फ़रहान! अस्सलामु अलैकुम उस्ताद जी, यह सिक्का मुझे दरी के किनारे पड़ा मिला था—लीजिए, अपनी अमानत सँभाल लीजिए।',
              ur: 'مت روؤ فرحان! السلام علیکم استاد جی، یہ سکہ مجھے چٹائی کے کنارے ملا تھا—لیجیے، اپنی امانت واپس لے لیجیے۔',
              en: 'Don’t cry, Farhan! Assalamu Alaikum, Teacher—I found this coin beside the courtyard mat. Please take back what belongs to you.',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: असली इनाम',
          ur: 'منظر 4: اصلی انعام',
          en: 'Scene 4: The Real Reward',
        },
        artKey: 'madrasa_group',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'वाइड ग्रुप शॉट: सभी बच्चे खुश होकर हमज़ा की तरफ़ देख रहे हैं',
          ur: 'وسیع گروپ شاٹ: تمام بچے خوشی اور احترام سے حمزہ کو دیکھ رہے ہیں',
          en: 'Wide group frame radiating joy as classmates gather in admiration',
        },
        visual: {
          hi: 'फ़रहान के आँसू तुरंत एक बड़ी सी मुस्कान में बदल जाते हैं और वह हमज़ा के गले लग जाता है। उस्ताद जी भी पूरे दिल से मुस्कराते हुए सभी बच्चों को पास बुलाते हैं। वे समझाते हैं कि जो सिक्का बाज़ार में चन्द चीजें ख़रीद सकता था, उसे लौटाकर हमज़ा ने उससे कहीं बड़ा रब का राज़ी होना जीत लिया है।',
          ur: 'فرحان کے آنسو خوشی کی مسکراہٹ میں بدل جاتے ہیں اور وہ حمزہ سے لپٹ جاتا ہے۔ استاد جی شفقت سے تمام بچوں کو قریب بلا کر سمجھاتے ہیں کہ چند چیزیں خریدنے والے سکے سے کئی گنا بڑی دولت اللہ کی رضا اور اچھا کردار ہے۔',
          en: 'Farhan’s tears break into relieved laughter as he hugs Hamza warmly. The teacher gathers the circle close, reminding every child that earning Allah’s pleasure outweighs anything money can buy.',
        },
        dialogues: [
          {
            speakerId: 'ustad',
            speakerName: { hi: 'उस्ताद जी', ur: 'استاد جی', en: 'Teacher' },
            emotion: 'warm',
            text: {
              hi: 'अल्लाह तुम पर रहम करे हमज़ा! तुमने आज किताब से पढ़ा नहीं, बल्कि उसे ज़िन्दगी में जीकर दिखाया है। सच्चे अमीन को अल्लाह दुनिया और आख़िरत में इज़्ज़त देता है।',
              ur: 'اللہ تم پر رحم فرمائے حمزہ! تم نے آج سبق صرف کتاب سے نہیں پڑھا بلکہ عمل کر کے دکھایا ہے۔ سچے امین کو اللہ دنیا اور آخرت میں عزت دیتا ہے۔',
              en: 'May Allah bless you, Hamza! Today you did not merely recite a lesson from a page—you lived it. Allah honors the trustworthy in both worlds.',
            },
          },
          {
            speakerId: 'farhan',
            speakerName: { hi: 'फ़रहान', ur: 'فرحان', en: 'Farhan' },
            emotion: 'hopeful',
            text: {
              hi: 'जज़ाकल्लाह हमज़ा भाई! मैं घर जाकर अम्मी को ज़रूर बताऊँगा—और वे आपके लिए बहुत सारी दुआएँ करेंगी।',
              ur: 'جزاک اللہ حمزہ بھائی! میں گھر جا کر امی کو بتاؤں گا، وہ آپ کے لیے بہت دعائیں کریں گی۔',
              en: 'JazakAllah, Hamza! I will tell my mother tonight—she will pray so warmly for you.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: चाँदनी के नीचे सुकून भरी शाम',
          ur: 'منظر 5: چاند کے نیچے پرسکون شام',
          en: 'Scene 5: Peace Beneath the Crescent',
        },
        artKey: 'dusk_path',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'धीमा टिल्ट: गाँव का रास्ता और ऊपर रोशन पतला चाँद',
          ur: 'دھیما منظر: خاموش راستہ اور آسمان پر روشن ہلال',
          en: 'Peaceful dusk lane beneath the glowing crescent sky',
        },
        visual: {
          hi: 'शाम ढलने पर गाँव की गलियाँ ख़ामोश हो चुकी हैं। हर घर के दरवाज़े पर धीमी लालटेन जल रही है और फ़रहान के घर के चूल्हे की रोशनी भी मानो इस नेकी पर मुस्करा रही है।',
          ur: 'شام ڈھلنے پر گاؤں کی گلیاں خاموش اور پرسکون ہو چکی ہیں۔ گھروں کے دریچوں میں روشن چراغ گویا اس سچائی اور امانت کی گواہی دے رہے ہیں۔',
          en: 'As evening settles softly over the cottages, warm window lights shimmer across the lane—a quiet portrait of trust keeping a neighborhood peaceful.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'सोचिए—एक छोटे बच्चे के सच्चे फ़ैसले ने उस शाम न सिर्फ़ एक माँ की परेशानी दूर की, बल्कि खुद हमज़ा को रात भर चैन की नींद भी दी।',
              ur: 'سوچیے—ایک بچے کے سچے فیصلے نے نہ صرف ایک ماں کی پریشانی دور کی بلکہ خود حمزہ کو بھی دل کی بے پناہ راحت عطا کی۔',
              en: 'Consider how a single honest choice spared a mother’s worry that evening and gifted Hamza the sweetest sleep.',
            },
          },
          {
            speakerId: 'hamza',
            speakerName: { hi: 'हमज़ा', ur: 'حمزہ', en: 'Hamza' },
            emotion: 'calm',
            text: {
              hi: 'जब दिल साफ़ होता है तो रात का अँधेरा भी प्यारा और सुकून भरा लगता है।',
              ur: 'جب دل صاف ہو تو رات کا اندھیرا بھی پرسکون اور روشن محسوس ہوتا ہے۔',
              en: 'When the conscience is clear, even the quiet night feels bright and peaceful.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: अल्लाह देख रहा है',
          ur: 'منظر 6: اللہ دیکھ رہا ہے',
          en: 'Scene 6: Allah Sees All',
        },
        artKey: 'lantern_reflection',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'स्थिर क्लोज़-अप: लालटेन, हरी किताब और तस्बीह',
          ur: 'پُرسکون کلوز اپ: پیتل کی لالٹین، کھلی کتاب اور تسبیح',
          en: 'Still contemplative frame of lantern light, open book, and tasbeeh',
        },
        visual: {
          hi: 'खिड़की के पास जलती पीतल की लालटेन से निकलती साफ़ सुनहरी रोशनी जैसे उस एहसान की गवाही देती है जहाँ इंसान तन्हाई में भी सच्चाई से नहीं हटता।',
          ur: 'دریچے کے پاس روشن لالٹین گویا اس تقوے کی علامت ہے جہاں انسان تنہائی میں بھی سچائی اور امانت کا دامن نہیں چھوڑتا۔',
          en: 'Beside the lattice window, the brass lantern burns with steady clarity—symbolizing integrity cherished even in complete solitude.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'एहसान का मतलब यही है कि अल्लाह की बंदगी और अमानत यूँ निभाओ जैसे तुम उसे देख रहे हो—और वह तुम्हें हर हाल में देख रहा है।',
              ur: 'احسان یہی ہے کہ سچائی اور امانت اس طرح نبھاؤ گویا تم اللہ کو دیکھ رہے ہو—کیونکہ وہ ہر حال میں تمہیں دیکھ رہا ہے۔',
              en: 'Excellence in faith means living with honesty as though you see Allah—knowing with certainty that He sees you.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'चाहे छोटी सी चीज़ हो या बड़ी ज़िम्मेदारी—हर अमानत को सँभालकर रखिए। अल्लाह हमें सच्चा अमीन बनाए। आमीन।',
              ur: 'چاہے چھوٹی سی چیز ہو یا بڑی ذمہ داری—ہر امانت کی حفاظت کیجیے۔ اللہ ہمیں سچا امین بنائے۔ آمین۔',
              en: 'Whether entrusted with a coin or a promise, guard every trust faithfully. May Allah make us steadfast in honesty. Ameen.',
            },
          },
        ],
      },
    ],
  },

  // STORY 6 — Parents × Village Mosque
  {
    id: 'nasihat-06',
    episodeNumber: 6,
    theme: 'parents',
    setting: 'village_mosque',
    durationSec: 180,
    title: {
      hi: 'अब्बू के क़दमों की आहट',
      ur: 'ابو کے قدموں کی آہٹ',
      en: 'The Sound of Father’s Steps',
    },
    subtitle: {
      hi: 'पिता की मेहनत और अदब — दादा-पोते की मस्जिद वाली मुलाक़ात',
      ur: 'والد کی محنت اور ادب — دادا اور پوتے کا سبق آموز قصہ',
      en: 'Honoring a father’s quiet sacrifice — grandfather and grandson at the mosque',
    },
    summary: {
      hi: 'मस्जिद की सीढ़ियों पर जब एक नौजवान अपने अब्बू की पुरानी चप्पलों पर हँसकर शर्मिंदा होता है, तब दादा जान उसे बताते हैं कि उन्हीं घिसी हुई चप्पलों ने उसके लिए नए रास्ते कैसे बनाए।',
      ur: 'مسجد کی سیڑھیوں پر جب ایک نوجوان اپنے والد کے پرانے جوتوں پر جھینپ جاتا ہے، تو دادا اسے بتاتے ہیں کہ انہی پرانے قدموں نے اس کی تعلیم اور عزت کا راستہ ہموار کیا تھا۔',
      en: 'Ashamed for a moment by his father’s worn shoes on the mosque steps, a boy hears from his grandfather what quiet sacrifices those steps carried for him.',
    },
    moral: {
      hi: 'माँ-बाप की सादगी और पुरानी चीज़ों पर शर्म नहीं, बल्कि फ़ख़्र करें—क्योंकि अक्सर हमारी चमक उनकी चुपचाप की गई क़ुर्बानियों की वजह से होती है।',
      ur: 'والدین کی سادگی پر شرم نہیں بلکہ فخر کیجیے—اکثر ہماری خوشحالی انہی کی خاموش قربانیوں کا ثمر ہوتی ہے۔',
      en: 'Never blush at your parents’ simple attire; your comfort was often bought by their quiet sacrifices.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “रब की राज़ी होने में वालिद की राज़ी शामिल है।” (जामे तिर्मिज़ी)',
      ur: 'نصیحت کا اصول: "رب کی رضا والد کی رضا میں ہے اور رب کی ناراضگی والد کی ناراضگی میں۔" (جامع ترمذی)',
      en: 'Guiding principle: “The pleasure of the Lord lies in the pleasure of the parent.” (Jami‘ at-Tirmidhi)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'ठहरी हुई, भावुक और नसीहत भरी आवाज़।',
          ur: 'ٹھہری ہوئی، پُرسوز اور دل کو چھو لینے والی آواز۔',
          en: 'Composed, tender voice carrying deep gratitude.',
        },
        voiceTone: 'narrator',
      },
      {
        id: 'dada',
        name: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
        role: { hi: 'बूढ़े उस्ताद और दादा', ur: 'بزرگ دادا', en: 'Wise grandfather' },
        appearance: {
          hi: '72 साल के बुज़ुर्ग, साफ़ सफ़ेद पगड़ी, नर्मी और तजुर्बे से भरी आँखें।',
          ur: '72 برس کے بزرگ، سفید پگڑی اور تجربے سے روشن آنکھیں۔',
          en: 'A gentle 72-year-old elder in white robes and crisp turban.',
        },
        voiceTone: 'elder',
      },
      {
        id: 'imran',
        name: { hi: 'इमरान', ur: 'عمران', en: 'Imran' },
        role: { hi: 'नौजवान पोता', ur: 'نوجوان پوتا', en: 'Teenage grandson' },
        appearance: {
          hi: '16 साल का लड़का, नए सफ़ेद कुर्ते में और पहले थोड़ा दिखावे से प्रभावित।',
          ur: '16 برس کا نوجوان، نئے صاف کرتے میں اور ابتدا میں ظاہری چمک سے متاثر۔',
          en: 'A 16-year-old wearing a crisp new kurta, learning humility.',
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
          hi: 'सीन 1: जुमा की सुबह का आँगन',
          ur: 'منظر 1: جمعہ کی صبح کا صحن',
          en: 'Scene 1: Friday Morning at the Courtyard',
        },
        artKey: 'village_mosque',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'वाइड व्यू: सुनहरी धूप में सजी हुई मस्जिद की सीढ़ियाँ और दादा-पोता',
          ur: 'وسیع منظر: سنہری دھوپ میں روشن مسجد کا صحن اور دادا پوتا',
          en: 'Wide sunlit courtyard framing grandfather and grandson after prayer',
        },
        visual: {
          hi: 'मस्जिद के पत्थर वाले आँगन में सुबह की उजली धूप फैली है। इमरान ने नया सफ़ेद कुर्ता और चमकदार चप्पल पहन रखी है। दादा जान उसकी बगल में सीढ़ियों के पास बैठकर अपनी छड़ी टिकाते हैं। इमरान की निगाह पास ही रखी अपने अब्बू की पुरानी, सिली हुई चप्पलों पर जाती है और उसका चेहरा ज़रा उतर जाता है।',
          ur: 'مسجد کے پتھر کے صحن میں صبح کی صاف دھوپ پھیلی ہے۔ عمران نیا سفید کرتا اور چمکدار جوتے پہنے کھڑا ہے۔ اس کی نگاہ قریب رکھے اپنے والد کے پرانے، مرمت شدہ جوتوں پر پڑتی ہے تو اس کے چہرے پر ہلکی جھینپ آ جاتی ہے۔',
          en: 'Bright Friday sunlight warms the limestone steps of the village mosque. Dressed in a new kurta and polished shoes, Imran notices his father’s worn, mended sandals waiting beside the wall and feels a flash of embarrassment.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'कई बार उम्र के नएपन में हम चीज़ों की चमक तो देख लेते हैं, मगर उनके पीछे छुपे हुए किसी इंसान के पसीने को नहीं देख पाते।',
              ur: 'کئی بار کم عمری میں ہم چیزوں کی چمک دیکھ لیتے ہیں مگر ان کے پیچھے چھپی محبت اور محنت کو نہیں دیکھ پاتے۔',
              en: 'In youth we often notice how brightly something gleams, while missing the quiet sweat behind it.',
            },
          },
          {
            speakerId: 'imran',
            speakerName: { hi: 'इमरान', ur: 'عمران', en: 'Imran' },
            emotion: 'calm',
            text: {
              hi: 'दादा जान, अब्बू ने आज भी वही पुरानी सिली हुई चप्पल पहन ली... मेरे दोस्तों के सामने मुझे थोड़ा अजीब लगता है।',
              ur: 'دادا جان، ابو نے آج بھی وہی پرانی سلی ہوئی چپل پہن لی۔۔۔ میرے دوستوں کے سامنے مجھے تھوڑی شرم آتی ہے۔',
              en: 'Grandfather, Father wore those old mended sandals again… I feel embarrassed when my friends walk past.',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: दादा की शांत निगाह',
          ur: 'منظر 2: دادا کی گہری نگاہ',
          en: 'Scene 2: Grandfather’s Quiet Wisdom',
        },
        artKey: 'village_mosque',
        motionPreset: 'pan_left',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'मीडियम क्लोज़-अप: दादा जान का गंभीर मगर ममता भरा चेहरा',
          ur: 'میڈیم کلوز اپ: دادا جان کا سنجیدہ مگر شفیق چہرہ',
          en: 'Medium close-up focusing on Grandfather’s steady, affectionate expression',
        },
        visual: {
          hi: 'दादा जान एक पल चुप रहते हैं। फिर वे बड़े प्यार से इमरान के नए कुर्ते और चमकदार चप्पलों की ओर देखते हैं और धीमी मुस्कान से सिर हिलाते हैं। जैतून के पेड़ की छाया दोनों के ऊपर हौले-हौले हिल रही है।',
          ur: 'دادا جان چند لمحے خاموش رہتے ہیں۔ پھر وہ پیار سے عمران کے نئے کرتے اور چمکدار جوتوں کو دیکھ کر دھیمے سے مسکراتے ہیں۔ زیتون کے درخت کا سایہ دونوں پر پھیلا ہوا ہے۔',
          en: 'Grandfather rests in silence for a heartbeat, then softly looks down at Imran’s crisp new kurta and gleaming shoes beneath the shifting shadow of the olive tree.',
        },
        dialogues: [
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'gentle',
            text: {
              hi: 'इमरान बेटा, क्या तुम जानते हो कि तुम्हारे पाँव में यह नई चप्पल और बदन पर यह चमकदार कुर्ता कहाँ से आया है?',
              ur: 'عمران بیٹا، کیا تم جانتے ہو کہ تمہارے پاؤں میں یہ نئی چپل اور جسم پر یہ نیا کرتا کیسے آیا؟',
              en: 'Imran, do you know how those new shoes reached your feet and that fine kurta reached your shoulders?',
            },
          },
          {
            speakerId: 'imran',
            speakerName: { hi: 'इमरान', ur: 'عمران', en: 'Imran' },
            emotion: 'reflective',
            text: {
              hi: 'जी दादा, अब्बू ने बाज़ार से लाकर दिया था... पिछले महीने की कमाई से।',
              ur: 'جی دادا، ابو نے پچھلے مہینے کی کمائی سے خرید کر دیا تھا۔',
              en: 'Yes, Grandfather… Father bought them for me from last month’s wages.',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: एक चुप क़ुर्बानी की याद',
          ur: 'منظر 3: خاموش قربانی کی یاد',
          en: 'Scene 3: Remembering a Quiet Sacrifice',
        },
        artKey: 'village_mosque',
        motionPreset: 'pan_right',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'क्लोज़-अप: दादा जान हाथ की छड़ी से ज़मीन पर धीरे लकीर खींचकर सच बताते हैं',
          ur: 'کلوز اپ: دادا جان دھیمی آواز میں ماضی کا وہ سچا واقعہ بیان کرتے ہیں',
          en: 'Close intimate shot as Grandfather recounts the hidden memory',
        },
        visual: {
          hi: 'अब इमरान का चेहरा शांत हो गया है। दादा जान उसे बताते हैं कि पिछले जाड़े में जब उसके अब्बू दुकान से अपने लिए नई चप्पल लेने गए थे, ठीक तभी रास्ते में उन्होंने इमरान की किताबें और फटी हुई पुरानी चप्पल याद की—और खुद के बजाय बेटे की ख़ुशी ख़रीदकर वापस लौटे। इमरान की आँखें नम हो जाती हैं।',
          ur: 'اب عمران خاموشی سے سن رہا ہے۔ دادا بتاتے ہیں کہ پچھلی سردی میں جب اس کے والد اپنے لیے نئے جوتے لینے گئے تھے، تو راستے میں انہیں عمران کی کتابوں اور پرانے جوتوں کا خیال آ گیا—اور وہ اپنے بجائے بیٹے کی خوشی لے کر لوٹے۔ عمران کی آنکھیں بھیگ جاتی ہیں۔',
          en: 'Imran listens motionless as Grandfather recalls last winter, when his father walked to market to buy himself sturdy shoes—yet returned instead with Imran’s books and sandals. Moisture gathers softly in Imran’s eyes.',
        },
        dialogues: [
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'warm',
            text: {
              hi: 'जो चप्पल आज तुम्हें पुरानी दिख रही है न, वही चप्पल पहनकर तुम्हारे अब्बू सर्दी-गर्मी में मीलों चले हैं—ताकि तुम सीना तानकर और मुस्कराते हुए स्कूल और मस्जिद जा सको।',
              ur: 'جو چپل آج تمہیں پرانی لگ رہی ہے، اسی کو پہن کر تمہارے ابو گرمی سردی میں چلتے رہے ہیں—تاکہ تم مسکراتے ہوئے اسکول اور مسجد جا سکو۔',
              en: 'Those worn sandals have walked miles through heat and winter so that you could walk to school and the mosque smiling with pride.',
            },
          },
          {
            speakerId: 'imran',
            speakerName: { hi: 'इमरान', ur: 'عمران', en: 'Imran' },
            emotion: 'remorseful',
            text: {
              hi: 'या अल्लाह... मुझे माफ़ कर दीजिए दादा जान। मैं कितना नाशुक्रा हो गया था। आज पहली बार मुझे अपनी सोच पर शर्म आ रही है।',
              ur: 'یا اللہ۔۔۔ مجھے معاف کر دیجیے دادا جان۔ میں کتنا ناشکرا تھا! آج مجھے اپنی سوچ پر شرم آ رہی ہے۔',
              en: 'O Allah… forgive me, Grandfather. How ungrateful I was! Now I feel ashamed only of my own thoughts.',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: अदब से झुका हुआ सर',
          ur: 'منظر 4: ادب سے جھکا ہوا سر',
          en: 'Scene 4: Pride Replaced With Respect',
        },
        artKey: 'village_mosque',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'वाइड टू-शॉट: इमरान अपने अब्बू की चप्पलें सँभालकर सीधी रखते हुए',
          ur: 'وسیع منظر: عمران ادب سے اپنے والد کے جوتے سیدھے کر کے رکھتا ہے',
          en: 'Warm courtyard shot showing Imran gently aligning his father’s sandals with honor',
        },
        visual: {
          hi: 'इमरान चुपचाप आगे बढ़ता है, पूरी इज़्ज़त के साथ अपने अब्बू की पुरानी चप्पलें उठाकर सीढ़ी के साफ़ किनारे पर सलीक़े से सीधी रखता है। उसे अब अपने अब्बू की सादगी पर शर्म नहीं, बल्कि फ़ख़्र है। दादा जान का चेहरा सुकून से खिल उठता है।',
          ur: 'عمران آگے بڑھتا ہے اور نہایت ادب سے اپنے والد کے پرانے جوتے اٹھا کر صاف جگہ پر سلیقے سے سیدھے رکھ دیتا ہے۔ اب اسے شرم نہیں بلکہ اپنے باپ کی سادگی پر فخر ہے۔ دادا جان خوشی سے مسکرا اٹھتے ہیں۔',
          en: 'Quietly Imran steps over, lifts his father’s worn sandals with deep reverence, and sets them neatly side by side in the shade. Shame has transformed entirely into gratitude and pride.',
        },
        dialogues: [
          {
            speakerId: 'imran',
            speakerName: { hi: 'इमरान', ur: 'عمران', en: 'Imran' },
            emotion: 'hopeful',
            text: {
              hi: 'दादा जान, अब मैं दिल लगाकर मेहनत करूँगा—और अपनी पहली हलाल कमाई से सबसे पहले अब्बू और अम्मी के लिए सुकून भरी चीज़ें लाऊँगा।',
              ur: 'دادا جان، اب میں خوب محنت کروں گا—اور اپنی پہلی حلال کمائی سے سب سے پہلے ابو اور امی کے لیے نئی چیزیں لاؤں گا۔',
              en: 'Grandfather, I will work hard and honestly—and my very first earnings will bring comfort to my father and mother.',
            },
          },
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'warm',
            text: {
              hi: 'जीते रहो मेरे लाल! याद रखो—बाप की ख़ामोश मेहनत का क़र्ज़ कोई नहीं चुका सकता, मगर अदब और दुआ से उसका दिल ज़रूर रोशन किया जा सकता है।',
              ur: 'جیتے رہو میرے بچے! باپ کی خاموش محنت کا قرض کوئی نہیں اتار سکتا، مگر ادب اور دعا سے ان کا دل ضرور خوش کیا جا سکتا ہے۔',
              en: 'Bless you, my child! Nobody can repay a father’s silent labor, yet honor and prayer light his heart.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: घर लौटती दो परछाइयाँ',
          ur: 'منظر 5: گھر لوٹتے ہوئے سائے',
          en: 'Scene 5: Walking Home Side by Side',
        },
        artKey: 'dusk_path',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'धीमा पैन: शांत गाँव का रास्ता और मस्जिद की रोशनी',
          ur: 'دھیما پین: گاؤں کی خاموش گلی اور روشن مسجد',
          en: 'Evening pathway connecting the mosque and glowing family homes',
        },
        visual: {
          hi: 'शाम के पतले चाँद के नीचे गाँव के मिट्टी के रास्ते पर ठंडी हवा चल रही है। रोशन मस्जिद से लौटते क़दम मानो इस सच को दुआ बनाकर आसमान तक ले जा रहे हैं कि जिस घर में वालिदैन की क़द्र होती है, वहाँ अल्लाह की रहमत कभी कम नहीं होती।',
          ur: 'شام کے باریک چاند کے نیچے ٹھنڈی ہوا چل رہی ہے۔ مسجد سے گھروں کو لوٹتے قدم گویا یہ پیغام دیتے ہیں کہ جس گھر میں والدین کی قدر ہو وہاں رحمت برستی ہے۔',
          en: 'Cool evening air drifts along the crescent-lit lane where homes glow softly—a tribute to families sheltered by honoring their elders.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'जो बच्चे अपने वालिदैन की थकी हुई परछाई को भी ताज की तरह सिर पर रखते हैं, अल्लाह उनके रास्ते की सारी मुश्किलें आसान कर देता है।',
              ur: 'جو بچے اپنے والدین کی سادگی اور محنت کو سر آنکھوں پر رکھتے ہیں، اللہ ان کے راستے آسان فرما دیتا ہے۔',
              en: 'Those who hold their parents’ tired shoulders in highest honor find Allah smoothing every path before them.',
            },
          },
          {
            speakerId: 'imran',
            speakerName: { hi: 'इमरान', ur: 'عمران', en: 'Imran' },
            emotion: 'gentle',
            text: {
              hi: 'अब्बू की सादगी मेरा मान है—कभी उनके आगे मेरी आवाज़ ऊँची न हो।',
              ur: 'ابو کی سادگی میرا فخر ہے—کبھی ان کے سامنے میری آواز بلند نہ ہو۔',
              en: 'My father’s humility is my honor—may my voice never rise above his.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: दुआ का चिराग़',
          ur: 'منظر 6: دعا کا چراغ',
          en: 'Scene 6: A Prayer for Every Father',
        },
        artKey: 'lantern_reflection',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'स्थिर क्लोज़-अप: मेज़ पर लालटेन, हरी किताब और तस्बीह',
          ur: 'پُرسکون کلوز اپ: لالٹین، کھلی کتاب اور تسبیح',
          en: 'Final warm close-up on the lantern, open book, and prayer beads',
        },
        visual: {
          hi: 'ख़ामोश कमरे में जलती लालटेन की लौ उन सभी वालिदैन की तरह है जो खुद जलकर भी बच्चों के रास्तों को उजला रखते हैं।',
          ur: 'خاموش کمرے میں روشن لالٹین گویا ان تمام والدین کی مانند ہے جو خود تھک کر بھی اولاد کی راہوں کو منور رکھتے ہیں۔',
          en: 'The quiet lantern flame mirrors every parent who endures quietly so their children’s road remains bright.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'नबी करीम ﷺ ने फ़रमाया: रब की ख़ुशी वालिदैन की ख़ुशी में है। और वालिद जन्नत के दरवाज़ों में से बीच का सबसे बड़ा दरवाज़ा है।',
              ur: 'نبی کریم ﷺ نے فرمایا: رب کی رضا والد کی رضا میں ہے، اور والد جنت کا درمیانی سب سے بڑا دروازہ ہے۔',
              en: 'The Prophet ﷺ reminded us: the pleasure of the Lord rests in the pleasure of the parent.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'आज अपने अब्बू को गले लगाइए या फ़ोन करके दुआ लीजिए—अल्लाह हर वालिद और वालिदा को लंबी सेहत और सुकून दे। आमीन।',
              ur: 'آج اپنے والد کو محبت سے سلام کریں اور دعا لیں—اللہ تمام والدین کو صحت اور سکون عطا فرمائے۔ آمین۔',
              en: 'Greet your father tenderly today and ask for his prayer. May Allah grant every parent health, mercy, and peace. Ameen.',
            },
          },
        ],
      },
    ],
  },

  // STORY 7 — Compassion × Home Mother
  {
    id: 'nasihat-07',
    episodeNumber: 7,
    theme: 'compassion',
    setting: 'home_mother',
    durationSec: 180,
    title: {
      hi: 'पड़ोसिन के लिए गरम शोरबा',
      ur: 'پڑوسن کے لیے گرم شوربہ',
      en: 'A Warm Bowl of Soup',
    },
    subtitle: {
      hi: 'पड़ोसी का हक़ और हमदर्दी — माँ-बेटी की कहानी',
      ur: 'ہمسائے کا حق اور ہمدردی — ماں اور بیٹی کا قصہ',
      en: 'Kindness to neighbors — a warm kitchen lesson between mother and daughter',
    },
    summary: {
      hi: 'बारिश और ठंड की शाम घर में बस थोड़ा सा ही शोरबा बना था, मगर माँ ने सबसे पहला कटोरा बीमार पड़ोसिन के लिए निकालकर अपनी बेटी को इस्लाम का सबसे प्यारा उसूल सिखाया।',
      ur: 'سردی کی شام گھر میں بس تھوڑا سا شوربہ بنا تھا، مگر ماں نے سب سے پہلا پیالہ بیمار پڑوسن کے لیے نکال کر اپنی بیٹی کو ہمسایہ نوازی کا سنہری درس دیا۔',
      en: 'On a chilly evening with just a modest pot of soup, a mother ladles out the first warm bowl for her ill neighbor—teaching her daughter true generosity.',
    },
    moral: {
      hi: 'जो शख़्स खुद पेट भरकर सो जाए और उसका पड़ोसी भूखा रह जाए, उसका ईमान पूरा नहीं होता। थोड़ी सी चीज़ को बाँटकर खाने में ही बरकत है।',
      ur: 'جو شخص خود پیٹ بھر کر سو جائے اور اس کا ہمسایہ بھوکا رہے، اس کا ایمان مکمل نہیں۔ تھوڑا کھانا بانٹنے سے ہی برکت بڑھتی ہے۔',
      en: 'Sharing even from a little multiplies its blessing; never let a neighbor go cold while your hearth glows warm.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “जब शोरबा पकाओ तो उसमें पानी ज़्यादा कर लो और पड़ोसियों का ख़याल रखो।” (सहीह मुस्लिम)',
      ur: 'نصیحت کا اصول: "جب سالن پکاؤ تو پانی زیادہ کر لو اور اپنے پڑوسیوں کا خیال رکھو۔" (صحیح مسلم)',
      en: 'Guiding principle: “When you cook broth, add extra water and care for your neighbors.” (Sahih Muslim)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'नरम और अपनापन भरी आवाज़।',
          ur: 'نرم اور محبت بھری آواز۔',
          en: 'Gentle, affectionate storytelling voice.',
        },
        voiceTone: 'narrator',
      },
      {
        id: 'ammi',
        name: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
        role: { hi: 'रहमदिल माँ', ur: 'رحم دل ماں', en: 'Compassionate mother' },
        appearance: {
          hi: 'क़रीब 45 साल की सादी और मुस्कराती हुई माँ, हल्की सफ़ेद-भूरी ओढ़नी में।',
          ur: 'تقریباً 45 برس کی سادہ اور مسکراتی ماں، ہلکے رنگ کی چادر اوڑھے ہوئے۔',
          en: 'A kind mother of 45 in a simple light shawl radiating quiet calm.',
        },
        voiceTone: 'mother',
      },
      {
        id: 'zainab',
        name: { hi: 'ज़ैनब', ur: 'زینب', en: 'Zainab' },
        role: { hi: 'समझदार बेटी', ur: 'سمجھدار بیٹی', en: 'Thoughtful daughter' },
        appearance: {
          hi: 'क़रीब 14 साल की मासूम लड़की, सादे सूती लिबास और दुपट्टे में।',
          ur: 'تقریباً 14 برس کی باادب لڑکی، سادہ سوتی لباس اور دوپٹے میں۔',
          en: 'An attentive 14-year-old girl dressed simply in cotton headscarf and tunic.',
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
          hi: 'सीन 1: सर्दी की शाम और गरम चूल्हा',
          ur: 'منظر 1: سردی کی شام اور گرم چولہا',
          en: 'Scene 1: A Chilly Evening at Home',
        },
        artKey: 'home_mother',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'वाइड शॉट: सादे आँगन में जलती लालटेन और भाप उड़ाता छोटा सा प्याला',
          ur: 'وسیع منظر: سادہ آنگن میں لالٹین کی روشنی اور بھاپ اڑاتا شوربے کا پیالہ',
          en: 'Cozy dusk home lit by brass lantern with soft steam rising from a warm bowl',
        },
        visual: {
          hi: 'बाहर हल्की सर्द हवा चल रही है। आँगन में लालटेन की पीली रोशनी में अम्मी जान और ज़ैनब छोटी सी दस्तरख़्वान की तैयारी कर रही हैं। मिट्टी के बर्तन से मसालेदार गरम शोरबे की भीनी ख़ुशबू उठ रही है। मगर आज बर्तन में बस दो-तीन कटोरे भर ही शोरबा है।',
          ur: 'باہر خنک ہوا چل رہی ہے۔ لالٹین کے نرم اجالے میں امی جان اور زینب دسترخوان بچھا رہی ہیں۔ برتن سے گرم شوربے کی خوشبو اٹھ رہی ہے، مگر مقدار بہت محدود ہے۔',
          en: 'A crisp evening breeze sighs outside the courtyard window. Under soft lantern light, Mother and Zainab prepare a simple meal. Fragrant steam rises from a small earthen pot—barely enough for their own dinner.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'सर्द शाम थी और घर में राशन थोड़ा कम था। फिर भी अम्मी जान के चेहरे पर शिकायत नहीं, बल्कि अल्लाह के शुक्र की मीठी मुस्कान थी।',
              ur: 'سرد شام تھی اور گھر میں سامان کم تھا، پھر بھی امی جان کے چہرے پر شکوہ نہیں بلکہ شکر اور سکون کی مسکراہٹ تھی۔',
              en: 'Though the pantry was nearly bare on that chilly night, Mother’s face carried gratitude rather than complaint.',
            },
          },
          {
            speakerId: 'zainab',
            speakerName: { hi: 'ज़ैनब', ur: 'زینب', en: 'Zainab' },
            emotion: 'calm',
            text: {
              hi: 'अम्मी, आज तो शोरबा बहुत कम है। क्या आप उस बगल वाले कटोरे में किसी और के लिए भी निकाल रही हैं?',
              ur: 'امی، آج تو شوربہ بہت کم بنا ہے۔ کیا آپ الگ پیالے میں کسی اور کے لیے نکال رہی ہیں؟',
              en: 'Mother, there is barely enough soup tonight. Are you setting aside another bowl for someone else?',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: नबी की प्यारी हदीस',
          ur: 'منظر 2: نبی ﷺ کی پیاری نصیحت',
          en: 'Scene 2: The Prophet’s Advice on Broth',
        },
        artKey: 'home_mother',
        motionPreset: 'pan_right',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'मीडियम शॉट: माँ बड़े प्यार से ज़ैनब को गरम शोरबा डालने की वजह समझाते हुए',
          ur: 'میڈیم شاٹ: ماں محبت سے زینب کو ہمسائے کے حق کی بات سمجھاتے ہوئے',
          en: 'Medium frame of Mother pouring gently while sharing a beloved Hadith',
        },
        visual: {
          hi: 'अम्मी जान कटोरे में थोड़ा गरम पानी मिलाकर शोरबे को बढ़ाती हैं और एक पूरा कटोरा साफ़ कपड़े से ढक देती हैं। ज़ैनब हैरानी से देख रही है कि कम होने के बाद भी माँ के हाथ में कितनी आसानी और तसल्ली है।',
          ur: 'امی جان شوربے میں تھوڑا گرم پانی ملا کر مقدار بڑھاتی ہیں اور پہلا بھرا پیالہ صاف کپڑے سے ڈھانپ دیتی ہیں۔ زینب حیرت اور محبت سے ماں کی سخاوت دیکھ رہی ہے۔',
          en: 'Calmly adding warm water to stretch the broth, Mother fills a clean bowl first and covers it neatly with cotton cloth. Zainab watches in quiet wonder.',
        },
        dialogues: [
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'warm',
            text: {
              hi: 'हाँ बेटा, बगल के घर में ख़ाला की तबीयत कल से ठीक नहीं है। हमारे प्यारे नबी ﷺ ने फ़रमाया था—जब शोरबा बनाओ तो उसमें थोड़ा पानी बढ़ा लो और पड़ोसी को ज़रूर भेजो।',
              ur: 'ہاں بیٹی، پڑوس میں خالہ کی طبیعت کل سے ناساز ہے۔ ہمارے پیارے نبی ﷺ نے فرمایا تھا—جب شوربہ پکاؤ تو پانی زیادہ کر لو اور ہمسائے کی خبرگیری کرو۔',
              en: 'Yes, my dear—our neighbor aunt has been unwell since yesterday. Our beloved Prophet ﷺ told us: when you make broth, add more water and remember your neighbor.',
            },
          },
          {
            speakerId: 'zainab',
            speakerName: { hi: 'ज़ैनब', ur: 'زینب', en: 'Zainab' },
            emotion: 'reflective',
            text: {
              hi: 'मगर अम्मी, फिर तो हमारे हिस्से में बहुत कम बचेगा न? क्या आपका पेट भर जाएगा?',
              ur: 'مگر امی، پھر ہمارے لیے تو کم بچے گا؟ کیا اس سے ہمارا پیٹ بھر جائے گا؟',
              en: 'Yet Mother, won’t that leave less for us? Will it be enough?',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: बाँटने से बढ़ता रिज़्क़',
          ur: 'منظر 3: بانٹنے سے بڑھتی برکت',
          en: 'Scene 3: Blessing Grows When Shared',
        },
        artKey: 'home_mother',
        motionPreset: 'pan_left',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'क्लोज़-अप: माँ बेटी के हाथ में ढका हुआ गरम कटोरा थमाती हैं',
          ur: 'کلوز اپ: ماں بیٹی کے ہاتھ میں ڈھکا ہوا گرم پیالہ دیتی ہیں',
          en: 'Close-up as Mother gently places the warm covered bowl in Zainab’s hands',
        },
        visual: {
          hi: 'अम्मी जान हल्के से मुस्कराती हैं और वह गरम कटोरा ज़ैनब को थमाती हैं। बाहर खिड़की से पड़ोस के मकान में अँधेरा सा दिखता है, जैसे वहाँ कोई थकी हुई बूढ़ी जान अकेली बैठी हो। ज़ैनब अब दिल से ख़ुश होकर जाने के लिए तैयार होती है।',
          ur: 'امی جان نرم مسکراہٹ سے گرم پیالہ زینب کو تھماتی ہیں۔ دریچے سے پڑوس کا خاموش گھر دکھائی دیتا ہے۔ اب زینب کے دل میں بھی محبت کی گرمی اتر آتی ہے۔',
          en: 'With a tranquil smile, Mother places the steaming bowl carefully in Zainab’s palms. Beyond the window, the quiet house next door sits dimly lit—and Zainab gladly steps forward.',
        },
        dialogues: [
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'gentle',
            text: {
              hi: 'मेरी जान, रोटी की संख्या से पेट नहीं भरता—अल्लाह की बरकत से भरता है। किसी भूखे या बीमार की दुआ उस रात हमारे घर को सबसे गरम रखेगी।',
              ur: 'میری جان، پیٹ مقدار سے نہیں بلکہ اللہ کی برکت سے بھرتا ہے۔ کسی بیمار یا تنہا ہمسائے کی دعا آج کی رات ہمارے گھر کو سب سے زیادہ گرم رکھے گی۔',
              en: 'Sweetheart, fullness comes from blessing, not portion size. A grateful neighbor’s prayer will warm our home tonight far more than soup.',
            },
          },
          {
            speakerId: 'zainab',
            speakerName: { hi: 'ज़ैनब', ur: 'زینب', en: 'Zainab' },
            emotion: 'hopeful',
            text: {
              hi: 'मैं अभी देकर आती हूँ अम्मी—और ख़ाला को प्यार से सलाम करके पूछ भी आऊँगी कि उन्हें दवा तो मिल गई न!',
              ur: 'میں ابھی دے کر آتی ہوں امی—اور خالہ سے محبت سے پوچھ بھی لوں گی کہ ان کی طبیعت اب کیسی ہے۔',
              en: 'I will take it right away, Mother—and greet her gently to ask if she has her medicine.',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: दुआ और लौटती बरकत',
          ur: 'منظر 4: دعا اور لوٹتی برکت',
          en: 'Scene 4: A Prayer Returned in Warmth',
        },
        artKey: 'home_mother',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'मीडियम टू-शॉट: ख़ुश होकर लौटी ज़ैनब और मुस्कुराती माँ',
          ur: 'میڈیم ٹو شاٹ: خوشی سے لوٹتی زینب اور مطمئن ماں',
          en: 'Warm reunion at the courtyard mat as Zainab returns smiling brightly',
        },
        visual: {
          hi: 'ज़ैनब मुस्कुराती हुई लौटती है। उसने बताया कि ख़ाला बहुत ख़ुश हुईं और उनके होंठों से ढेर सारी दुआएँ निकलीं। तभी बाहर दस्तक होती है और पड़ोस के दूसरे घर से किसी ने ताज़ी पकी गरम रोटियाँ भिजवाई हैं। माँ और बेटी एक-दूसरे को देखकर शुक्र के आँसू छिपा नहीं पातीं।',
          ur: 'زینب مسکراتی ہوئی واپس آتی ہے اور بتاتی ہے کہ خالہ بہت خوش ہوئیں اور ڈھیروں دعائیں دیں۔ دونوں ماں بیٹی سکون کے ساتھ دسترخوان پر بیٹھتی ہیں—ان کی تھوڑی سی روٹی اور شوربہ آج شہد سے زیادہ میٹھا لگتا ہے۔',
          en: 'Zainab returns glowing, sharing how the elderly neighbor smiled with relief and poured out prayers. Sitting together at their simple cloth, their shared bowl tastes sweeter than any banquet.',
        },
        dialogues: [
          {
            speakerId: 'zainab',
            speakerName: { hi: 'ज़ैनब', ur: 'زینب', en: 'Zainab' },
            emotion: 'hopeful',
            text: {
              hi: 'अम्मी! ख़ाला तो गरम शोरबा देखकर रो पड़ीं—बोलीं कि सुबह से कोई पूछने भी नहीं आया था। आज मुझे लगा जैसे मेरा दिल भी बहुत भर गया है।',
              ur: 'امی! خالہ گرم شوربہ دیکھ کر آبدیدہ ہو گئیں—کہنے لگیں صبح سے کسی نے خبر نہ لی تھی۔ آج میرا اپنا دل بھی اطمینان سے بھر گیا۔',
              en: 'Mother! Auntie’s eyes filled with tears—she said nobody had checked on her since morning. Somehow I don’t even feel hungry anymore.',
            },
          },
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'warm',
            text: {
              hi: 'बस यही इस्लाम की ख़ूबसूरती है बेटा—जब हम किसी के दुख में शरीक होते हैं, अल्लाह हमारे दिल को सुकून से भर देता है।',
              ur: 'یہی اسلام کا حسن ہے بیٹی—جب ہم کسی کا دکھ بانٹتے ہیں تو اللہ ہمارے دل کو سکون سے بھر دیتا ہے۔',
              en: 'That is the beauty of Islam, my child—when we share another’s burden, Allah fills our own heart with peace.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: मुहल्ले के चिराग़',
          ur: 'منظر 5: محلے کے روشن چراغ',
          en: 'Scene 5: Warmth Across Every Doorstep',
        },
        artKey: 'dusk_path',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'धीमा एस्टैब्लिशिंग शॉट: चाँदनी में चमकती बस्ती की खिड़कियाँ',
          ur: 'پُرسکون منظر: چاند کی روشنی میں جھلملاتی بستی کے گھروں کی کھڑکیاں',
          en: 'Peaceful dusk village path glowing softly window by window',
        },
        visual: {
          hi: 'अब पड़ोसिन के छोटे घर की खिड़की में भी एक हल्का दिया जल उठा है। पूरे मुहल्ले पर रात की चाँदनी और हमदर्दी का सुकून बिखरा हुआ है।',
          ur: 'اب پڑوسن کے خاموش گھر کے دریچے میں بھی ایک نرم دیا روشن ہو گیا ہے۔ پوری گلی پر محبت اور ہمدردی کی چاندنی پھیلی ہوئی ہے۔',
          en: 'Now even the neighbor’s small window glows warmly beneath the crescent moon—evidence that kindness lights dark corners effortlessly.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'मुहल्ला सिर्फ़ ईंटों की दीवारों से नहीं बनता—वह एक कटोरा शोरबा, एक सलाम और एक दूसरे की फ़िक्र करने से बनता है।',
              ur: 'محلہ صرف اینٹوں کی دیواروں سے نہیں بنتا—وہ ایک پیالہ شوربہ، ایک مسکراہٹ اور ایک دوسرے کی خبر لینے سے آباد ہوتا ہے۔',
              en: 'A neighborhood is built not by stone walls, but by a bowl of warm soup, a greeting, and caring quietly for one another.',
            },
          },
          {
            speakerId: 'zainab',
            speakerName: { hi: 'ज़ैनब', ur: 'زینب', en: 'Zainab' },
            emotion: 'calm',
            text: {
              hi: 'इंशाअल्लाह कल सुबह भी मैं ख़ाला के घर जाकर चाय और रोटी दे आऊँगी।',
              ur: 'ان شاء اللہ کل صبح بھی میں خالہ کی خیریت پوچھنے جاؤں گی۔',
              en: 'God willing, tomorrow morning I will stop by again to greet her warmly.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: पड़ोसी का हक़',
          ur: 'منظر 6: ہمسائے کا حق',
          en: 'Scene 6: Closing Reminder on Neighbors',
        },
        artKey: 'lantern_reflection',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'शांत क्लोज़-अप: गरम चाय की भाप, लालटेन और खुली किताब',
          ur: 'پُرسکون کلوز اپ: چائے کی بھاپ، لالٹین اور رحل پر کھلی کتاب',
          en: 'Contemplative still frame with steaming tea cup, lantern flame, and open book',
        },
        visual: {
          hi: 'मेज़ पर रखे गरम प्याले से उठती हल्की भाप और लालटेन का सुकून मानो कह रहा हो कि इंसानियत की सबसे पहली इबादत अपने पड़ोस का दर्द समझना है।',
          ur: 'میز پر رکھے چائے کے گرم پیالے سے اٹھتی بھاپ اور لالٹین کا سکون یاد دلاتا ہے کہ ہمسائے کا خیال رکھنا ایمان کی نشانی ہے۔',
          en: 'Soft steam curling beside the warm lantern flame quietly echoes the Prophetic duty of honoring our neighbors.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'हज़रत जिब्रईल अलैहिस्सलाम ने पड़ोसी के हक़ की इतनी ताकीद की कि हमारे नबी ﷺ फ़रमाने लगे—मुझे लगा शायद पड़ोसी को वारिस ही बना दिया जाएगा।',
              ur: 'جبرائیل علیہ السلام نے ہمسائے کے حق کی اتنی تاکید فرمائی کہ نبی ﷺ کو خیال گزرا شاید ہمسائے کو وارث ہی مقرر کر دیا جائے۔',
              en: 'Angel Jibreel emphasized the rights of neighbors so repeatedly that the Prophet ﷺ thought they might be granted a share in inheritance.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'आज अपने दाएँ-बाएँ किसी पड़ोसी का हाल ज़रूर पूछिए। अल्लाह हमें हमदर्द दिल अता फ़रमाए। आमीन।',
              ur: 'آج اپنے ہمسائے کی خیریت ضرور دریافت کیجیے۔ اللہ ہمارے دلوں میں محبت اور رحم پیدا فرمائے۔ آمین۔',
              en: 'Check in gently with a neighbor today. May Allah bless us with tender, generous hearts. Ameen.',
            },
          },
        ],
      },
    ],
  },

  // STORY 8 — Prayer × Bazaar Friends
  {
    id: 'nasihat-08',
    episodeNumber: 8,
    theme: 'prayer',
    setting: 'bazaar_friends',
    durationSec: 180,
    title: {
      hi: 'अज़ान के वक़्त खुली दुकान',
      ur: 'اذان کے وقت کھلی دکان',
      en: 'The Adhan and the Half-Closed Stall',
    },
    subtitle: {
      hi: 'रिज़्क़ और नमाज़ पर भरोसा — दो दोस्तों की बाज़ार वाली कहानी',
      ur: 'رزق اور نماز پر توکل — بازار کے دو دوستوں کا قصہ',
      en: 'Putting prayer above worldly rush — two friends in the afternoon bazaar',
    },
    summary: {
      hi: 'जब बाज़ार में सबसे तेज़ बिक्री का वक़्त था और ज़ुहर की अज़ान गूँज उठी, तो एक दोस्त ग्राहक छूटने के डर से रुका रह गया जबकि दूसरा अल्लाह पर तवक्कुल कर मस्जिद चला गया—आगे जो हुआ वह सबक़ बन गया।',
      ur: 'جب بازار میں سب سے زیادہ گاہک تھے اور ظہر کی اذان گونج اٹھی، تو ایک دوست نفع چھوٹنے کے ڈر سے رک گیا جبکہ دوسرا توکل کے ساتھ مسجد چلا گیا۔ پھر دل کو سکون اور رزق میں برکت کیسے ملی، یہی اس کہانی کا درس ہے۔',
      en: 'When peak trade collides with the call to Dhuhr, one friend fears losing a sale while the other trusts Allah and closes his stall for Salah—discovering where lasting peace truly lives.',
    },
    moral: {
      hi: 'नमाज़ के लिए काम छोड़ने से रोज़ी कभी कम नहीं होती—बल्कि अल्लाह उस आदमी की मेहनत और वक़्त दोनों में ख़ास बरकत डाल देता है।',
      ur: 'نماز کے لیے کاروبار چند منٹ روکنے سے رزق کم نہیں ہوتا، بلکہ اللہ اس بندے کے وقت اور کمائی میں برکت عطا فرما دیتا ہے۔',
      en: 'Pausing trade for Allah never shrinks your provision—He fills both your time and earnings with unseen blessing.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “जब जुमा/नमाज़ की पुकार दी जाए तो अल्लाह के ज़िक्र की तरफ़ दौड़ो और ख़रीद-फ़रोख़्त छोड़ दो।” (सूरह अल-जुमुआ: 9)',
      ur: 'نصیحت کا اصول: "جب نماز کے لیے پکارا جائے تو اللہ کے ذکر کی طرف آؤ اور خرید و فروخت چھوڑ دو۔" (سورہ الجمعہ: 9)',
      en: 'Guiding principle: “When the call to prayer is made, hasten to the remembrance of Allah and leave off trade.” (Surah Al-Jumu’ah 62:9)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'सशक्त मगर सुकून देने वाली दास्तानगो आवाज़।',
          ur: 'متوازن اور پُرسکون داستان گو کی آواز۔',
          en: 'Steady, heartfelt storytelling voice.',
        },
        voiceTone: 'narrator',
      },
      {
        id: 'amir',
        name: { hi: 'आमिर', ur: 'عامر', en: 'Amir' },
        role: { hi: 'नमाज़ के पाबंद दोस्त', ur: 'نماز کا پابند دوست', en: 'Devoted merchant' },
        appearance: {
          hi: '28 साल का ताजिर, सफ़ेद कुर्ता और शांत भरोसे से भरा चेहरा।',
          ur: '28 برس کا تاجر، سادہ سفید کرتا اور مطمئن چہرہ۔',
          en: 'A serene 28-year-old merchant in cream tunic with steady faith.',
        },
        voiceTone: 'youth',
      },
      {
        id: 'rashid',
        name: { hi: 'राशिद', ur: 'راشد', en: 'Rashid' },
        role: { hi: 'जल्दबाज़ दोस्त', ur: 'فکرمند دوست', en: 'Anxious friend' },
        appearance: {
          hi: '27 साल का मेहनती दोस्त जो हमेशा ग्राहक जाने के डर में रहता है।',
          ur: '27 برس کا محنتی دوست جو ہمیشہ نقصان کے اندیشے میں رہتا ہے۔',
          en: 'A hardworking 27-year-old often distracted by fear of missing a sale.',
        },
        voiceTone: 'friend',
      },
    ],
    scenes: [
      {
        index: 1,
        startSec: 0,
        endSec: 30,
        title: {
          hi: 'सीन 1: बाज़ार का शोर और अज़ान',
          ur: 'منظر 1: بازار کا ہجوم اور اذان',
          en: 'Scene 1: The Adhan Over a Busy Bazaar',
        },
        artKey: 'bazaar_friends',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'amber',
        cameraNote: {
          hi: 'वाइड शॉट: सुनहरी धूप से भरी बाज़ार की गली जहाँ लोग आ-जा रहे हैं',
          ur: 'وسیع منظر: سنہری دھوپ سے بھرا بازار اور دونوں دوستوں کی دکان',
          en: 'Wide bustling bazaar bathed in golden afternoon sun as the call rings out',
        },
        visual: {
          hi: 'दोपहर के वक़्त पुराने इस्लामी बाज़ार में अच्छी चहल-पहल है। मेहराबों के नीचे आमिर और राशिद की कपड़ों व अनाज की दुकानें सजी हैं। तभी दूर मस्जिद के मीनार से ज़ुहर की दिल को छू लेने वाली अज़ान गूँजती है—‘हय्या अलस्सलाह!’ आमिर तुरंत अपने हाथ का सामान रखकर चटाई समेटने लगता है।',
          ur: 'دوپہر کے وقت پرانے بازار میں خوب رونق ہے۔ عامر اور راشد اپنی دکانوں پر مصروف ہیں۔ اچانک دور مینار سے ظہر کی اذان گونجتی ہے—حی علی الصلوٰۃ! عامر فوراً کام روک کر کپڑے کا پردہ گرانے لگتا ہے۔',
          en: 'Afternoon commerce hums beneath the vaulted bazaar arches. Suddenly the melodic call to Dhuhr echoes across the stone roofs. Amir immediately sets aside his brass weights and reaches to drape the stall curtain.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'बाज़ार का सबसे व्यस्त वक़्त था। तभी मीनार की मीठी आवाज़ ने पूरे शहर को याद दिलाया कि हर कमाई से ऊपर किसी और का बुलावा आ चुका है।',
              ur: 'بازار میں سب سے زیادہ گاہکوں کا وقت تھا۔ تبھی اذان کی پُرسکون صدا نے یاد دلایا کہ دنیا کے ہر سودے سے بڑا بلاوا آ گیا ہے۔',
              en: 'It was the busiest hour of trade—yet the gentle call from the minaret reminded the lane of a greater appointment.',
            },
          },
          {
            speakerId: 'amir',
            speakerName: { hi: 'आमिर', ur: 'عامر', en: 'Amir' },
            emotion: 'warm',
            text: {
              hi: 'उठो राशिद भाई, ज़ुहर की अज़ान हो गई! दुकान पर कपड़ा डाल दो, चलो पहले अल्लाह के दरबार में हाज़िरी दे आएँ।',
              ur: 'اٹھو راشد بھائی، ظہر کی اذان ہو گئی! دکان پر چادر ڈال دو، پہلے مسجد چل کر نماز ادا کر آئیں۔',
              en: 'Come on, Rashid, Dhuhr has been called! Drape the stall cloth and let us go stand before Allah first.',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: बेचैनी बनाम तवक्कुल',
          ur: 'منظر 2: بے چینی بمقابلہ توکل',
          en: 'Scene 2: Worry Versus Trust',
        },
        artKey: 'bazaar_friends',
        motionPreset: 'pan_right',
        lightingMood: 'amber',
        cameraNote: {
          hi: 'मीडियम टू-शॉट: हिसाब की किताब में उलझा राशिद और शांत खड़ा आमिर',
          ur: 'میڈیم ٹو شاٹ: حساب میں الجھا راشد اور مطمئن کھڑا عامر',
          en: 'Medium two-shot contrasting Rashid’s hunched ledger work with Amir’s peaceful posture',
        },
        visual: {
          hi: 'राशिद अभी भी पैसे गिन रहा है और दूर से आती ग्राहक की टोली की तरफ़ देख रहा है। उसके माथे पर पसीने की बूँदें और बेचैनी साफ़ दिखती है। आमिर उसके कंधे पर नरमी से हाथ रखकर मुस्कराता है।',
          ur: 'راشد ابھی تک حساب اور گاہکوں کے انتظار میں جھکا ہوا ہے؛ اس کے ماتھے پر فکر کی لکیریں ہیں۔ عامر نرمی سے اس کے کندھے پر ہاتھ رکھ کر مسکراتا ہے۔',
          en: 'Rashid remains bent over his ledger, glancing anxiously toward approaching shoppers. Beads of tension line his brow while Amir offers a calm, steady hand on his shoulder.',
        },
        dialogues: [
          {
            speakerId: 'rashid',
            speakerName: { hi: 'राशिद', ur: 'راشد', en: 'Rashid' },
            emotion: 'calm',
            text: {
              hi: 'अरे आमिर, तुम जाओ—मैं बस दस मिनट में आ जाऊँगा। देखो न, वो बड़ा ग्राहक मेरी तरफ़ ही आ रहा है! अगर चला गया तो आज की पूरी कमाई मारी जाएगी।',
              ur: 'ارے عامر، تم چلو—میں دس منٹ میں آتا ہوں۔ دیکھو بڑا گاہک میری جانب آ رہا ہے! چلا گیا تو آج کی کمائی ہاتھ سے نکل جائے گی۔',
              en: 'You go ahead, Amir—I’ll join in ten minutes. Look, that wealthy buyer is heading here! If I close, I lose the whole day’s profit.',
            },
          },
          {
            speakerId: 'amir',
            speakerName: { hi: 'आमिर', ur: 'عامر', en: 'Amir' },
            emotion: 'gentle',
            text: {
              hi: 'राशिद, रोज़ी ग्राहक के क़दमों में नहीं, अल्लाह के हुक्म में लिखी है। जिस रब ने दुकान दी है, क्या वो पंद्रह मिनट तेरा हिस्सा किसी और को दे देगा?',
              ur: 'راشد، رزق گاہک کے ہاتھ میں نہیں اللہ کے خزانے میں ہے۔ جس رب نے یہ دکان دی ہے کیا وہ پندرہ منٹ میں تیرا رزق چھین لے گا؟',
              en: 'Rashid, provision is written by Allah, not carried in a buyer’s pocket. Will the Lord who opened this stall take your share away while you answer His call?',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: पंद्रह मिनट का सन्नाटा',
          ur: 'منظر 3: پندرہ منٹ کی خاموشی',
          en: 'Scene 3: A Quiet Pause in the Lane',
        },
        artKey: 'bazaar_friends',
        motionPreset: 'pan_left',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'वाइड व्यू: आमिर की ढकी हुई शांत दुकान और राशिद के पास बे-चैनी भरा सौदा',
          ur: 'وسیع منظر: عامر کی سکون بھری بند دکان اور راشد کے پاس الجھن بھرا انتظار',
          en: 'Quiet contrast of Amir’s neatly draped stall beside Rashid’s hurried waiting',
        },
        visual: {
          hi: 'आमिर सुकून से वज़ू करके मस्जिद चला जाता है। उधर वह ग्राहक आकर थोड़ी देर मोल-भाव करता है, मगर फिर बिना कुछ ख़रीदे आगे निकल जाता है। राशिद थका हुआ सिर पकड़कर बैठ जाता है—उसका दिल भी उलझा रह गया और नमाज़ भी देर से हो गई।',
          ur: 'عامر اطمینان سے مسجد چلا جاتا ہے۔ ادھر گاہک آتا ہے مگر صرف بھاؤ پوچھ کر آگے نکل جاتا ہے۔ راشد تھک کر بیٹھ جاتا ہے—نہ سودا ہوا اور نہ نماز وقت پر ادا ہو سکی۔',
          en: 'Amir walks serenely toward the mosque. The buyer stops briefly at Rashid’s counter, haggles without buying, and drifts away. Rashid sinks onto his stool tired—having lost both the sale and the peaceful hour of Salah.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'वक़्त ने दिखा दिया कि जिसे राशिद बड़ा मौक़ा समझ रहा था, वह सिर्फ़ एक बे-चैन इंतज़ार निकला।',
              ur: 'وقت نے بتا دیا کہ جس فائدے کے پیچھے راشد رکا رہا، وہ محض ایک تھکا دینے والا انتظار ثابت ہوا۔',
              en: 'Minutes later the bustling hope vanished, leaving only hurried fatigue.',
            },
          },
          {
            speakerId: 'rashid',
            speakerName: { hi: 'राशिद', ur: 'راشد', en: 'Rashid' },
            emotion: 'remorseful',
            text: {
              hi: 'काश मैंने आमिर की बात मान ली होती... न ग्राहक रुका, न दिल को चैन मिला और अज़ान का सुकून भी हाथ से छूट गया।',
              ur: 'کاش میں عامر کی بات مان لیتا۔۔۔ نہ گاہک ٹکا اور نہ دل کو اطمینان نصیب ہوا۔',
              en: 'If only I had walked beside Amir… neither did the buyer stay nor did my heart find peace.',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: तरोताज़ा वापसी और बरकत',
          ur: 'منظر 4: پرسکون واپسی اور برکت',
          en: 'Scene 4: Returning Refreshed From Prayer',
        },
        artKey: 'bazaar_friends',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'amber',
        cameraNote: {
          hi: 'वार्म पोर्ट्रेट: आमिर के चेहरे पर वज़ू की ताज़गी और शांत मुस्कान',
          ur: 'نرم پورٹریٹ: عامر کے چہرے پر وضو کی تازگی اور مطمئن مسکراہٹ',
          en: 'Warm golden light across Amir’s peaceful face as he returns to reopen his stall',
        },
        visual: {
          hi: 'मस्जिद से लौटे आमिर के चेहरे पर अलग ही नूर और ताज़गी है। वह अभी अपनी दुकान का कपड़ा हटा ही रहा होता है कि एक भला सौदागर सीधे उसके भरोसे पर बड़ा ऑर्डर लेने आता है। आमिर तुरंत राशिद को भी बुला लेता है और दोनों मिलकर खुशी-खुशी काम बाँट लेते हैं।',
          ur: 'مسجد سے لوٹنے پر عامر کا چہرہ وضو کی تازگی سے روشن ہے۔ وہ ابھی پردہ ہٹا ہی رہا ہوتا ہے کہ ایک اچھا تاجر آتا ہے۔ عامر محبت سے راشد کو بھی شریک کر لیتا ہے اور دونوں مل کر سکون سے کام کرتے ہیں۔',
          en: 'Returning fresh from wudu and prostration, Amir unwraps his stall curtain just as a courteous traveler arrives with a generous order. Amir immediately invites Rashid to share the work so neither friend feels left behind.',
        },
        dialogues: [
          {
            speakerId: 'amir',
            speakerName: { hi: 'आमिर', ur: 'عامر', en: 'Amir' },
            emotion: 'warm',
            text: {
              hi: 'चलो राशिद, पहले जाकर सुकून से ज़ुहर अदा कर आओ—तुम्हारे आने तक इस सौदे को मैं खुद सँभाल लेता हूँ।',
              ur: 'چلو راشد، پہلے جا کر اطمینان سے نماز ادا کر آؤ—تمہارے آنے تک میں یہ سودا خود سنبھال لیتا ہوں۔',
              en: 'Go pray calmly now, Rashid—I will look after your stall until you return.',
            },
          },
          {
            speakerId: 'rashid',
            speakerName: { hi: 'राशिद', ur: 'راشد', en: 'Rashid' },
            emotion: 'hopeful',
            text: {
              hi: 'शुक्रिया दोस्त! आज तुमने मेरी आँखें खोल दीं—असर से अब मैं ख़ुद सबसे पहले दुकान पर पर्दा डालूँगा।',
              ur: 'شکریہ دوست! آج مجھے سمجھ آ گیا—اب عصر سے میں خود سب سے پہلے نماز کے لیے نکلوں گا۔',
              en: 'Thank you, friend! Today my eyes opened—starting at Asr, I will be the first to close the curtain.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: मस्जिद से जुड़ा हर रास्ता',
          ur: 'منظر 5: مسجد کی طرف کھلتی راہیں',
          en: 'Scene 5: Walking Calmly to Maghrib',
        },
        artKey: 'dusk_path',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'धीमा टिल्ट: शाम के पतले चाँद के नीचे रोशन मस्जिद',
          ur: 'دھیما منظر: ہلال کے نیچے روشن مسجد اور خاموش راستہ',
          en: 'Serene village lane leading peacefully to the softly lit evening mosque',
        },
        visual: {
          hi: 'अब शाम की हल्की हवा में बाज़ार बंद हो चुका है। दुनिया के शोर से दूर मस्जिद के अंदर दोनों दोस्त कंधे से कंधा मिलाकर सफ़ में खड़े हैं—उनकी चिंताओं का बोझ उतर चुका है।',
          ur: 'شام کے وقت بازار بند ہو چکا ہے۔ دونوں دوست دنیا کی فکر سے آزاد ہو کر مسجد کی طرف بڑھ رہے ہیں اور ان کے دلوں میں گہرا سکون ہے۔',
          en: 'By dusk the busy lane rests silent. Shoulder to shoulder, the friends walk peacefully toward the glowing mosque—their restlessness entirely lifted.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'याद रखिए—अल्लाह से मिलने के लिए किया गया छोटा सा विराम कभी नुक़सान नहीं देता; वही विराम पूरी दिनचर्या में जान डाल देता है।',
              ur: 'یاد رکھیے—اللہ کی یاد میں لیا گیا یہ چھوٹا سا وقفہ کبھی نقصان نہیں دیتا بلکہ پورے دن کی محنت میں برکت بھر دیتا ہے۔',
              en: 'Remember—a short pause to remember Allah never costs you; it breathes blessing into every remaining hour.',
            },
          },
          {
            speakerId: 'amir',
            speakerName: { hi: 'आमिर', ur: 'عامر', en: 'Amir' },
            emotion: 'calm',
            text: {
              hi: 'अल्हम्दुलिल्लाह, जब बंदा रब का काम पहले कर देता है, रब बंदे के सारे काम आसान कर देता है।',
              ur: 'الحمدللہ، جب بندہ رب کے حق کو مقدم رکھتا ہے، رب بندے کے سارے کام آسان بنا دیتا ہے۔',
              en: 'Alhamdulillah—when a servant puts Allah’s call first, Allah eases every worldly affair.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: क़ुरआन की हिदायत',
          ur: 'منظر 6: قرآن کی ہدایت',
          en: 'Scene 6: Prayer Above All Trade',
        },
        artKey: 'lantern_reflection',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'शांत क्लोज़-अप: लालटेन, हरी किताब और तस्बीह',
          ur: 'پُرسکون کلوز اپ: لالٹین، کھلی کتاب اور تسبیح',
          en: 'Peaceful close-up on the steady brass lantern and open book',
        },
        visual: {
          hi: 'पीतल की लालटेन की स्थिर लौ और खुली हुई किताब इस यक़ीन पर मोहर लगाती है कि सच्ची बरकत दौड़भाग में नहीं, बल्कि अल्लाह के हुक्म के आगे ठहरने में है।',
          ur: 'پیتل کی لالٹین کی مستحکم روشنی اس یقین کی علامت ہے کہ اصل برکت دوڑ دھوپ میں نہیں بلکہ اللہ کے حکم پر ٹھہرنے میں ہے۔',
          en: 'The steady lantern beside the open book affirms that real prosperity flows from answering Allah before chasing haste.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'अल्लाह तआला फ़रमाता है: जो अल्लाह से डरता है, अल्लाह उसके लिए निकलने का रास्ता बना देता है और उसे वहाँ से रिज़्क़ देता है जहाँ से उसका गुमान भी न हो।',
              ur: 'اللہ تعالیٰ فرماتا ہے: جو اللہ سے ڈرے وہ اس کے لیے نکلنے کی راہ بنا دیتا ہے اور ایسی جگہ سے رزق عطا کرتا ہے جہاں سے اسے گمان بھی نہ ہو۔',
              en: 'Allah promises: whoever is mindful of Him, He opens a way out and provides from sources never imagined.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'अगली अज़ान होते ही सब काम दो पल के लिए थाम लीजिए। अल्लाह हमारे रिज़्क़ और नमाज़ दोनों में बरकत दे। आमीन।',
              ur: 'اگلی اذان پر چند لمحے سب کام روک دیجیے۔ اللہ ہمارے رزق اور نماز دونوں میں برکت عطا فرمائے۔ آمین۔',
              en: 'When the next call sounds, pause your work with trust. May Allah bless both our livelihood and our prayers. Ameen.',
            },
          },
        ],
      },
    ],
  },
];
