import { NasihatStory } from './types';

/**
 * Stories 9–12:
 *  9. honesty    × home_mother    — अमानत की तालीम और मिट्टी का संदूक़
 * 10. parents    × bazaar_friends — पहली कमाई का तोहफ़ा
 * 11. compassion × madrasa_group  — नया दोस्त और आधी रोटी
 * 12. prayer     × village_mosque — आँधियों के बीच सफ़
 */
export const NASIHAT_STORIES_PART_3: NasihatStory[] = [
  // STORY 9 — Honesty × Home Mother
  {
    id: 'nasihat-09',
    episodeNumber: 9,
    theme: 'honesty',
    setting: 'home_mother',
    durationSec: 180,
    title: {
      hi: 'अमानत का संदूक़',
      ur: 'امانت کا صندوقچہ',
      en: 'The Box of Trust',
    },
    subtitle: {
      hi: 'सच बोलने की हिम्मत — माँ और बेटे का सबक़',
      ur: 'سچ بولنے کی ہمت — ماں اور بیٹے کا سبق',
      en: 'The courage to speak truth — a quiet evening with mother',
    },
    summary: {
      hi: 'खेलते वक़्त घर का कीमती मिट्टी का बर्तन टूट जाने पर छोटा बेटा पहले झूठ का बहाना सोचता है, फिर माँ की नरमी और नसीहत उसे सच्चाई की ताक़त समझाती है।',
      ur: 'کھیل کے دوران گھر کا ایک قیمتی برتن ٹوٹنے پر بیٹا پہلے بہانہ سوچتا ہے، لیکن ماں کی شفقت اور نصیحت اسے سچائی کی اصل طاقت سکھاتی ہے۔',
      en: 'After accidentally breaking a cherished earthen jar, a young boy weighs a convenient excuse against the truth—and discovers how honesty frees the heart.',
    },
    moral: {
      hi: 'झूठ एक पल को बचा सकता है मगर भीतर डर पैदा करता है। सच्चाई चाहे थोड़ी कठिन लगे, आख़िर में वही सुकून और इज़्ज़त देती है।',
      ur: 'جھوٹ وقتی طور پر بچا سکتا ہے مگر دل میں خوف پیدا کرتا ہے۔ سچائی تھوڑی مشکل سہی مگر آخرکار سکون اور عزت دیتی ہے۔',
      en: 'A lie hides you only for a moment while sowing fear inside. Truth, even when hard, brings lasting relief and trust.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “सच्चाई नेकी की ओर ले जाती है और नेकी जन्नत की ओर।” (सहीह बुख़ारी)',
      ur: 'نصیحت کا اصول: "سچائی نیکی کی طرف لے جاتی ہے اور نیکی جنت کی طرف۔" (صحیح بخاری)',
      en: 'Guiding principle: “Truthfulness leads to righteousness, and righteousness leads to Paradise.” (Sahih al-Bukhari)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'धीमी, स्नेही और प्रेरणादायक आवाज़।',
          ur: 'نرم، شفیق اور دل پر اثر کرنے والی آواز۔',
          en: 'Warm, reassuring storytelling voice.',
        },
        voiceTone: 'narrator',
      },
      {
        id: 'ammi',
        name: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
        role: { hi: 'समझदार और सब्र वाली माँ', ur: 'عقلمند اور شفیق ماں', en: 'Gentle mother' },
        appearance: {
          hi: 'सादी सफ़ेद-बादामी ओढ़नी में शांत मुस्कान वाली माँ।',
          ur: 'سادہ بادامی چادر میں پرسکون اور مہربان ماں۔',
          en: 'A composed, loving mother wearing a soft neutral cotton shawl.',
        },
        voiceTone: 'mother',
      },
      {
        id: 'saad',
        name: { hi: 'साद', ur: 'سعد', en: 'Saad' },
        role: { hi: 'मासूम बेटा', ur: 'معصوم بیٹا', en: 'Young son' },
        appearance: {
          hi: '11 साल का बच्चा जो दिल से सच्चा है मगर डाँट से डर रहा है।',
          ur: '11 برس کا بچہ جو دل کا سچا ہے مگر ڈانٹ سے سہما ہوا ہے۔',
          en: 'An 11-year-old boy torn briefly between fear of scolding and honesty.',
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
          hi: 'सीन 1: टूटे हुए बर्तन के टुकड़े',
          ur: 'منظر 1: ٹوٹے ہوئے برتن کے ٹکڑے',
          en: 'Scene 1: Broken Clay on the Floor',
        },
        artKey: 'home_mother',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'वाइड शॉट: सादे आँगन में ठिठककर खड़ा साद और माँ की आने की आहट',
          ur: 'وسیع منظر: سادہ آنگن میں خاموش کھڑا سعد اور ماں کی آمد',
          en: 'Wide home courtyard shot framing hesitant Saad beside the clay corner',
        },
        visual: {
          hi: 'शाम के धुँधले उजाले में आँगन की एक तरफ़ दादी की निशानी वाला छोटा मिट्टी का बर्तन ज़मीन पर गिरकर टूट गया है। साद के चेहरे पर घबराहट है। दरवाज़े के पास बिल्ली भी टहल रही है—अचानक उसके मन में बहाना बनाने का ख़याल आता है।',
          ur: 'شام کی نرم روشنی میں دادی کی نشانی والا مٹی کا خوبصورت برتن ٹوٹ گیا ہے۔ سعد سہما ہوا کھڑا ہے اور قریب سے گزرتی بلی کو دیکھ کر بہانہ سوچ رہا ہے۔',
          en: 'In the quiet dusk courtyard, a treasured heirloom clay pot lies broken beside the step. Saad freezes in panic as a courtyard cat pads lazily past—tempting him to shift the blame.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'गलती इंसान से हो जाती है, मगर इम्तिहान इस बात का होता है कि गलती के बाद वह झूठ का पर्दा डालता है या सच का सामना करता है।',
              ur: 'غلطی انسان سے ہو جاتی ہے، مگر امتحان اس کا ہوتا ہے کہ وہ جھوٹ کا سہارا لیتا ہے یا سچائی سے اعتراف کرتا ہے۔',
              en: 'Anyone can make a mistake; the true test comes in whether we hide behind a lie or stand humbly in truth.',
            },
          },
          {
            speakerId: 'saad',
            speakerName: { hi: 'साद', ur: 'سعد', en: 'Saad' },
            emotion: 'remorseful',
            text: {
              hi: 'उफ़... अगर अम्मी पूछें तो कह दूँगा कि बिल्ली कूद गई थी... नहीं, मगर अम्मी को मुझ पर कितना भरोसा है!',
              ur: 'اف۔۔۔ اگر امی پوچھیں تو کہہ دوں گا کہ بلی نے گرایا تھا۔۔۔ نہیں، مگر امی مجھ پر کتنا اعتماد کرتی ہیں!',
              en: 'Oh no… I could tell Mother the cat jumped on it… yet she trusts me so completely!',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: सच बोलने की हिम्मत',
          ur: 'منظر 2: سچ بولنے کی ہمت',
          en: 'Scene 2: Choosing the Hard Truth',
        },
        artKey: 'home_mother',
        motionPreset: 'pan_left',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'मीडियम टू-शॉट: अम्मी का शांत चेहरा और झिझकता साद',
          ur: 'میڈیم ٹو شاٹ: امی جان کا نرم چہرہ اور ادب سے کھڑا سعد',
          en: 'Medium two-shot as Mother steps calmly into the lantern glow before Saad',
        },
        visual: {
          hi: 'अम्मी जान लालटेन लेकर आँगन में आती हैं। साद एक पल चुप रहता है, लंबी साँस लेता है और डर छोड़कर अपनी माँ की आँखों में सच्चाई के साथ देखता है। वह पूरी सादगी से सच बता देता है।',
          ur: 'امی جان لالٹین لیے آنگن میں آتی ہیں۔ سعد گہری سانس لیتا ہے اور ڈر پر قابو پا کر سارا واقعہ سچ سچ بتا دیتا ہے۔',
          en: 'Mother walks softly out carrying the lantern. Taking a steadying breath, Saad refuses the easy excuse and tells the whole truth straight from the heart.',
        },
        dialogues: [
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'calm',
            text: {
              hi: 'साद बेटा, यह क्या आवाज़ हुई थी? यह बर्तन कैसे टूट गया?',
              ur: 'سعد بیٹا، یہ آواز کیسی تھی؟ یہ برتن کیسے ٹوٹ گیا؟',
              en: 'Saad, what was that sound? How did the jar break?',
            },
          },
          {
            speakerId: 'saad',
            speakerName: { hi: 'साद', ur: 'سعد', en: 'Saad' },
            emotion: 'remorseful',
            text: {
              hi: 'मुझे माफ़ कर दीजिए अम्मी... गेंद खेलते वक़्त मुझसे गलती से लग गया और टूट गया। बिल्ली का नाम लेना झूठ होता, इसलिए मैंने सच बता दिया।',
              ur: 'مجھے معاف کر دیجیے امی۔۔۔ گیند کھیلتے ہوئے مجھ سے غلطی سے ٹوٹ گیا۔ بلی کا نام لینا جھوٹ ہوتا اس لیے میں نے سچ کہہ دیا۔',
              en: 'Forgive me, Mother… my ball struck it by accident. Blaming the cat would have been a lie, so I chose to tell you the truth.',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: डाँट के बजाय दुआ',
          ur: 'منظر 3: ڈانٹ کے بجائے دعا',
          en: 'Scene 3: Mercy Over Anger',
        },
        artKey: 'home_mother',
        motionPreset: 'pan_right',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'क्लोज़-अप: माँ स्नेह से साद के कंधे थपथपाती हुई',
          ur: 'کلوز اپ: امی جان محبت سے سعد کے سر پر ہاتھ پھیرتی ہوئی',
          en: 'Warm close-up as Mother smiles gently instead of scolding',
        },
        visual: {
          hi: 'डाँट पड़ने का डर अचानक उड़ जाता है। अम्मी जान का चेहरा बेहद नरम हो जाता है। वे झुककर साद के दोनों कंधों को प्यार से थामती हैं और कहती हैं कि मिट्टी का बर्तन तो फिर आ सकता है, मगर सच्चाई एक बार टूटे तो जल्दी नहीं जुड़ती।',
          ur: 'امی جان کے چہرے پر غصہ نہیں بلکہ فخر کی نرمی آ جاتی ہے۔ وہ سعد کے کندھے تھام کر کہتی ہیں کہ مٹی کا برتن دوبارہ بن سکتا ہے مگر ٹوٹا ہوا بھروسہ بہت مشکل سے جڑتا ہے۔',
          en: 'Instead of anger, quiet pride lights Mother’s eyes. Holding Saad’s shoulders warmly, she whispers that clay can always be replaced, while broken trust is far harder to mend.',
        },
        dialogues: [
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'warm',
            text: {
              hi: 'शाबाश मेरे सच्चे बच्चे! मुझे बर्तन टूटने का ज़रा ग़म नहीं—मुझे तो इस बात की बेहद ख़ुशी है कि तुमने डर के बावजूद सच का साथ नहीं छोड़ा।',
              ur: 'شاباش میرے سچے بیٹے! مجھے برتن ٹوٹنے کا اتنا دکھ نہیں جتنی خوشی اس بات کی ہے کہ تم نے ڈر کے باوجود سچ بولا۔',
              en: 'Well done, my truthful child! I am not saddened by a jar—I am overjoyed that even in fear, you stood by the truth.',
            },
          },
          {
            speakerId: 'saad',
            speakerName: { hi: 'साद', ur: 'سعد', en: 'Saad' },
            emotion: 'hopeful',
            text: {
              hi: 'अम्मी, सच बोलने के बाद सीने का सारा बोझ एकदम हल्का हो गया है!',
              ur: 'امی، سچ بولنے کے بعد میرے دل کا سارا ڈر اور بوجھ ختم ہو گیا!',
              en: 'Mother, the moment I spoke the truth, all the weight vanished from my chest!',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: अमानत का संदूक़',
          ur: 'منظر 4: امانت کا صندوقچہ',
          en: 'Scene 4: Keeping the Heart Like a Treasure Box',
        },
        artKey: 'home_mother',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'वार्म टू-शॉट: माँ और बेटा साथ मिलकर आँगन साफ़ करते हुए',
          ur: 'گرم جوشی بھرا منظر: ماں اور بیٹا مل کر آنگن صاف کرتے ہوئے',
          en: 'Warm collaborative frame as mother and son gently clear the courtyard together',
        },
        visual: {
          hi: 'अम्मी जान और साद दोनों साथ मिलकर टुकड़े समेटकर साफ़ कोने में रखते हैं ताकि किसी के पाँव में न चुभें। अब साद के चेहरे पर नई हिम्मत और इत्मीनान है।',
          ur: 'ماں اور بیٹا مل کر ٹکڑے سنبھالتے ہیں تاکہ کسی کے پاؤں میں نہ چبھیں۔ سعد کے چہرے پر نئی ہمت اور اطمینان چمک رہا ہے۔',
          en: 'Together they sweep every shard safely aside so nobody gets hurt, smiling with restored closeness.',
        },
        dialogues: [
          {
            speakerId: 'ammi',
            speakerName: { hi: 'अम्मी जान', ur: 'امی جان', en: 'Mother' },
            emotion: 'gentle',
            text: {
              hi: 'हमारा दिल एक छोटा सा संदूक़ है बेटा। उसमें सच रखोगे तो हमेशा ख़ुशबू आएगी, झूठ रखोगे तो बेचैनी भर जाएगी।',
              ur: 'ہمارا دل ایک صندوقچے کی طرح ہے بیٹا؛ سچ رکھو گے تو خوشبو آئے گی، جھوٹ رکھو گے تو بے چینی پھیل جائے گی۔',
              en: 'Our heart is like a small cedar box: fill it with truth and it stays fragrant; fill it with deceit and restlessness creeps in.',
            },
          },
          {
            speakerId: 'saad',
            speakerName: { hi: 'साद', ur: 'سعد', en: 'Saad' },
            emotion: 'warm',
            text: {
              hi: 'इंशाअल्लाह अम्मी, अब चाहे कोई भी गलती हो, मैं हमेशा सच ही कहूँगा।',
              ur: 'ان شاء اللہ امی، اب میں ہمیشہ سچ ہی کہوں گا۔',
              en: 'God willing, Mother, I will always stand by the truth no matter what happens.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: सच्चे घर की रात',
          ur: 'منظر 5: سچے گھر کی پُرسکون رات',
          en: 'Scene 5: Nightfall Over a Trusting Home',
        },
        artKey: 'dusk_path',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'धीमा बाहरी शॉट: शांत आसमान के नीचे रोशन बस्ती',
          ur: 'دھیما بیرونی منظر: چاند کی روشنی میں پرسکون بستی',
          en: 'Quiet exterior lane reflecting warmth beneath the crescent moon',
        },
        visual: {
          hi: 'रात का पतला चाँद पूरे गाँव पर ठंडी रोशनी बिखेर रहा है। सच बोलने वाले घरों के दरवाज़ों पर मानो भरोसे के चिराग़ हमेशा जले रहते हैं।',
          ur: 'باریک چاند پوری بستی پر ٹھنڈا نور بکھیر رہا ہے اور گھروں میں اعتماد و محبت کے چراغ روشن ہیں۔',
          en: 'Under the quiet crescent moon, every home built on honesty glows steadily with peace.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'बच्चों को सिर्फ़ सच बोलना सिखाने के बजाय जब उन्हें सच बोलने का भरोसा दिया जाता है, तब वे सारी ज़िन्दगी ईमानदारी पर क़ायम रहते हैं।',
              ur: 'بچوں کو جب سچ بولنے پر پیار اور اعتماد ملتا ہے تو وہ زندگی بھر دیانت داری کے راستے پر قائم رہتے ہیں۔',
              en: 'When children are met with gentle grace for speaking the truth, they grow into adults who guard honesty for life.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'याद रखिए—सच्चाई में थोड़ी देर का डर हो सकता है, मगर आख़िर में सुकून हमेशा उसी के पास होता है।',
              ur: 'یاد رکھیے—سچ میں وقتی گھبراہٹ ہو سکتی ہے مگر دائمی سکون صرف سچائی میں ہے۔',
              en: 'Truth may tremble for a moment, yet peace always abides inside it.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: सच्चाई की रौशनी',
          ur: 'منظر 6: سچائی کی روشنی',
          en: 'Scene 6: The Light of Truthfulness',
        },
        artKey: 'lantern_reflection',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'स्थिर क्लोज़-अप: लालटेन, हरी किताब और तस्बीह',
          ur: 'پُرسکون کلوز اپ: لالٹین، کھلی کتاب اور تسبیح',
          en: 'Calm still frame highlighting the glowing lantern and open book',
        },
        visual: {
          hi: 'अँधेरे कमरे में एक छोटी सी लालटेन जिस तरह पूरा कोना रोशन कर देती है, उसी तरह एक सच्चा लफ़्ज़ पूरी ज़िन्दगी में उजाला भर देता है।',
          ur: 'جس طرح ایک چھوٹی سی لالٹین اندھیرے کمرے کو منور کر دیتی ہے اسی طرح ایک سچا بول زندگی میں اجالا بھر دیتا ہے۔',
          en: 'Just as one small brass lantern warms an entire room, one honest word brightens an entire life.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'हमारे नबी ﷺ ने फ़रमाया: सच्चाई का दामन थामे रहो, क्योंकि सच्चाई नेकी की ओर और नेकी जन्नत की ओर ले जाती है।',
              ur: 'ہمارے نبی ﷺ نے فرمایا: سچائی لازم پکڑ لو، کیونکہ سچائی نیکی کی طرف اور نیکی جنت کی طرف لے جاتی ہے۔',
              en: 'The Prophet ﷺ urged: hold fast to truthfulness, for truth guides to goodness and goodness guides to Paradise.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'अल्लाह हमारी ज़बानों को सच्चा और दिलों को पाक रखे। आमीन।',
              ur: 'اللہ ہماری زبانوں کو سچا اور دلوں کو صاف رکھے۔ آمین۔',
              en: 'May Allah keep our tongues truthful and our hearts pure. Ameen.',
            },
          },
        ],
      },
    ],
  },

  // STORY 10 — Parents × Bazaar Friends
  {
    id: 'nasihat-10',
    episodeNumber: 10,
    theme: 'parents',
    setting: 'bazaar_friends',
    durationSec: 180,
    title: {
      hi: 'पहली कमाई का तोहफ़ा',
      ur: 'پہلی کمائی کا تحفہ',
      en: 'Gift From the First Earnings',
    },
    subtitle: {
      hi: 'माँ-बाप की ख़ुशी पहले — बाज़ार में दो दोस्तों की बातचीत',
      ur: 'والدین کی خوشی مقدم — بازار میں دو دوستوں کا مکالمہ',
      en: 'Putting parents before luxuries — a warm bazaar conversation',
    },
    summary: {
      hi: 'महीने भर की मेहनत के बाद पहली कमाई हाथ में आते ही एक दोस्त नया लिबास लेने की सोचता है, जबकि दूसरा अपनी अम्मी की पुरानी शाल और अब्बू के चश्मे का ख़याल करके असली फ़र्ज की याद दिलाता है।',
      ur: 'مہینے بھر کی محنت سے پہلی کمائی ملنے پر ایک دوست اپنے لیے قیمتی لباس کا سوچتا ہے، جبکہ دوسرا اپنی امی کے لیے گرم شال اور ابو کے لیے چشمے کا انتخاب کر کے حقیقی محبت کی مثال پیش کرتا ہے۔',
      en: 'With their first hard-earned wages in hand, one friend plans to indulge himself while the other recalls his mother’s thin shawl—turning a market stroll into a lesson in filial love.',
    },
    moral: {
      hi: 'अपनी ज़रूरतें पूरी करना ठीक है, मगर पहली ख़ुशी में वालिदैन को याद रखना दिल को बेपनाह बरकत और सुकून से भर देता है।',
      ur: 'اپنی ضرورت پوری کرنا جائز ہے، مگر پہلی خوشی میں والدین کو شریک کرنا رزق اور دل میں برکت کی ضمانت ہے۔',
      en: 'Sharing your very first blessings with your parents brings joy far richer than anything bought for yourself.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “सबसे अच्छा ख़र्च वह है जो इंसान अपने घर वालों और वालिदैन पर करे।” (सहीह मुस्लिम)',
      ur: 'نصیحت کا اصول: "تم اپنے اہل و عیال اور والدین پر جو خرچ کرو وہ بہترین صدقہ ہے۔" (صحیح مسلم)',
      en: 'Guiding principle: “The best wealth you spend is upon your family and those in your care.” (Sahih Muslim)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'उत्साह और नरमी का संतुलन लिए हुए आवाज़।',
          ur: 'محبت اور خوشی سے بھرپور نرم آواز۔',
          en: 'Warm, encouraging storytelling voice.',
        },
        voiceTone: 'narrator',
      },
      {
        id: 'haris',
        name: { hi: 'हारिस', ur: 'حارث', en: 'Haris' },
        role: { hi: 'फ़र्ज़ شناس दोस्त', ur: 'وفادار اور باادب دوست', en: 'Devoted son and friend' },
        appearance: {
          hi: '22 साल का नौजवान, साफ़ हल्के कुर्ते में और मुस्कराती हुई आँखें।',
          ur: '22 برس کا نوجوان، صاف کرتے میں اور چہرے پر والدین کی محبت کا نور۔',
          en: 'A thoughtful 22-year-old wearing a neat linen kurta.',
        },
        voiceTone: 'youth',
      },
      {
        id: 'omar',
        name: { hi: 'उमर', ur: 'عمر', en: 'Omar' },
        role: { hi: 'साथी दोस्त', ur: 'ہم عمر دوست', en: 'Fellow apprentice' },
        appearance: {
          hi: '22 साल का नौजवान, पहले अपने शौक़ के लिए उत्साहित और फिर संजीदा।',
          ur: '22 برس کا دوست، ابتدا میں اپنی خریداری پر خوش اور پھر متاثر۔',
          en: 'A bright 22-year-old eager to celebrate his first wage.',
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
          hi: 'सीन 1: बाज़ार की चमक और पहली कमाई',
          ur: 'منظر 1: بازار کی رونق اور پہلی کمائی',
          en: 'Scene 1: First Wages in the Old Bazaar',
        },
        artKey: 'bazaar_friends',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'amber',
        cameraNote: {
          hi: 'वाइड शॉट: सुनहरी शाम में रंगीन शाल और इत्र की दुकानों से सजा बाज़ार',
          ur: 'وسیع منظر: سنہری شام میں شال اور خوشبو کی دکانوں سے سجا بازار',
          en: 'Golden sunlit bazaar lane glowing with woven shawls and craft stalls',
        },
        visual: {
          hi: 'महीने के आख़िर में दोनों दोस्तों की जेब में अपनी मेहनत की पहली कमाई है। पुराने बाज़ार की मेहराबों के नीचे हाथ से बुनी गरम शालें, चप्पलें और इत्र की शीशियाँ सजी हैं। उमर ख़ुशी से नई पगड़ी की ओर देख रहा है जबकि हारिस एक मोटी ऊनी शाल को प्यार से छूकर देख रहा है।',
          ur: 'مہینے کے آخر میں دونوں دوستوں کے ہاتھ اپنی محنت کی پہلی کمائی آئی ہے۔ بازار میں شالیں، عطر اور سادہ کپڑے سجے ہیں۔ عمر اپنے لیے نئے لباس کا سوچ رہا ہے جبکہ حارث ایک نرم گرم شال چھو کر دیکھ رہا ہے۔',
          en: 'At month’s end both young friends walk the warm bazaar lane holding their very first wages. Omar admires bright new headwear while Haris quietly feels the soft edge of a thick woven shawl.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'पहली कमाई की ख़ुशी सबसे अनोखी होती है। मगर उस दिन बाज़ार की उसी गली ने दिखाया कि असली ख़ुशी अपने शौक़ में है या किसी की दुआ में।',
              ur: 'پہلی کمائی کی خوشی سب سے خاص ہوتی ہے۔ مگر اس دن ان دونوں دوستوں کی پسند نے اصل محبت کا فرق دکھا دیا۔',
              en: 'There is no joy quite like earning your very first wage—and no mirror clearer than how you choose to spend it.',
            },
          },
          {
            speakerId: 'omar',
            speakerName: { hi: 'उमर', ur: 'عمر', en: 'Omar' },
            emotion: 'hopeful',
            text: {
              hi: 'अरे हारिस, यह रेशमी सदरी देखो! आज मैं अपने लिए शानदार कपड़े और ख़ुशबू लूँगा। तुम किसके लिए यह सादी सी ऊनी शाल देख रहे हो?',
              ur: 'ارے حارث، یہ خوبصورت صدری دیکھو! آج میں اپنے لیے بہترین لباس لوں گا۔ تم یہ سادہ شال کس کے لیے دیکھ رہے ہو؟',
              en: 'Look at that handsome waistcoat, Haris! I’m treating myself to fine clothes and perfume today. Who is that plain woolen shawl for?',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: अम्मी की पुरानी शाल की याद',
          ur: 'منظر 2: امی کی پرانی شال کا خیال',
          en: 'Scene 2: Remembering Mother’s Thin Shawl',
        },
        artKey: 'bazaar_friends',
        motionPreset: 'pan_right',
        lightingMood: 'amber',
        cameraNote: {
          hi: 'मीडियम क्लोज़-अप: हारिस के चेहरे पर ममता भरी मुस्कान',
          ur: 'میڈیم کلوز اپ: حارث کے چہرے پر ماں کی یاد کی نرم مسکراہٹ',
          en: 'Close affectionate frame as Haris holds the warm shawl softly',
        },
        visual: {
          hi: 'हारिस हल्के से मुस्कराता है। वह शाल को मोड़कर प्यार से अपने पास रखता है और पास में रखे सादे चश्मे के डिब्बे की ओर भी देखता है। उसके लफ़्ज़ सुनकर उमर की चंचल मुस्कान धीमे-धीमे शांत और गहरी हो जाती है।',
          ur: 'حارث نرمی سے مسکراتا ہے اور شال تہ کر کے ہاتھ میں لے لیتا ہے۔ اس کی سادہ مگر گہری بات سن کر عمر کی بے تاب مسکراہٹ سنجیدہ ہو جاتی ہے۔',
          en: 'Haris smiles tenderly as he folds the soft wool carefully in his arms, glancing too toward a modest wooden eyeglasses case. Omar’s lighthearted grin settles into quiet thought.',
        },
        dialogues: [
          {
            speakerId: 'haris',
            speakerName: { hi: 'हारिस', ur: 'حارث', en: 'Haris' },
            emotion: 'warm',
            text: {
              hi: 'यह मेरी अम्मी के लिए है उमर। पिछली दो सर्दियों में उनकी पुरानी शाल पतली हो गई, पर उन्होंने मुझे पढ़ाने के चक्कर में कभी नई नहीं माँगी।',
              ur: 'یہ میری امی کے لیے ہے عمر۔ پچھلی دو سردیوں سے ان کی شال پرانی ہو گئی مگر میری تعلیم کے لیے انہوں نے کبھی نئی نہ مانگی۔',
              en: 'It is for my mother, Omar. Her shawl wore thin two winters ago, yet she never once asked for a new one while paying for my schooling.',
            },
          },
          {
            speakerId: 'omar',
            speakerName: { hi: 'उमर', ur: 'عمر', en: 'Omar' },
            emotion: 'reflective',
            text: {
              hi: 'सच कहा यार... मेरी भी अम्मी का दुपट्टा किनारों से उधड़ गया है, और अब्बू की छड़ी भी हिलने लगी है। मैंने तो सोचा ही नहीं था!',
              ur: 'سچ کہا دوست۔۔۔ میری امی کا دوپٹہ بھی پرانا ہو چکا ہے اور ابو کی عینک کا شیشہ بھی دھندلا ہے! میں نے تو یہ سوچا ہی نہیں تھا۔',
              en: 'You are right, friend… my mother’s dupatta is frayed too, and my father needs stronger reading lenses. I hadn’t even thought of them!',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: बाज़ार का सबसे ख़ूबसूरत सौदा',
          ur: 'منظر 3: بازار کا سب سے پیارا سودا',
          en: 'Scene 3: The Finest Purchase in the Market',
        },
        artKey: 'bazaar_friends',
        motionPreset: 'pan_left',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'टू-शॉट: दोनों दोस्त अब एक साथ अपने माँ-बाप के लिए गरम तोहफ़े चुनते हुए',
          ur: 'ٹو شاٹ: دونوں دوست اب محبت سے اپنے والدین کے لیے تحائف منتخب کرتے ہوئے',
          en: 'Joyful two-shot as both friends select modest gifts for their parents side by side',
        },
        visual: {
          hi: 'उमर तुरंत वह चमकदार रेशमी सदरी वापस रख देता है और बड़े प्यार से अपनी अम्मी के लिए मुलायम शाल व अब्बू के लिए खजूर और इत्र की छोटी शीशी चुनता है। दोनों दोस्तों की आँखों में आज अमीरी से बड़ी ख़ुशी चमक रही है।',
          ur: 'عمر اپنی ریشمی صدری واپس رکھ دیتا ہے اور محبت سے والدہ کے لیے نرم شال اور والد کے لیے کھجور اور سادہ عطر چن لیتا ہے۔ دونوں کے چہروں پر آج حقیقی خوشی دمک رہی ہے۔',
          en: 'Omar gladly sets the silk waistcoat back on the shelf and chooses a soft shawl for his mother along with dates and a small bottle of attar for his father. Both walk lighter than ever.',
        },
        dialogues: [
          {
            speakerId: 'omar',
            speakerName: { hi: 'उमर', ur: 'عمر', en: 'Omar' },
            emotion: 'hopeful',
            text: {
              hi: 'शुक्रिया हारिस भाई! जो ख़ुशी मुझे अपनी सदरी पहनकर दो दिन मिलती, वह अम्मी-अब्बू की मुस्कान देखकर सारी उम्र मेरे साथ रहेगी।',
              ur: 'شکریہ حارث! جو خوشی مجھے نئے لباس سے چند دن ملتی وہ والدین کی مسکراہٹ سے ساری زندگی میرے ساتھ رہے گی۔',
              en: 'Thank you, Haris! Fancy clothes fade in days, yet my parents’ smiles will stay warm inside my heart forever.',
            },
          },
          {
            speakerId: 'haris',
            speakerName: { hi: 'हारिस', ur: 'حارث', en: 'Haris' },
            emotion: 'warm',
            text: {
              hi: 'अरे भाई, जब वे हमारे लाए तोहफ़े पर सिर चूमकर दुआ देंगे, वही दुआ अगली सारी कमाई में बरकत ले आएगी।',
              ur: 'بھائی، جب وہ ہمارے تحفے پر سر چوم کر دعا دیں گے تو وہی دعا ہماری اگلی کمائی میں برکت لے آئے گی۔',
              en: 'When they kiss our foreheads and pray over these small gifts, those prayers will bless everything we ever earn.',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: दुआओं से भरी शाम',
          ur: 'منظر 4: دعاؤں سے بھری شام',
          en: 'Scene 4: Carrying Blessings Home',
        },
        artKey: 'bazaar_friends',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'amber',
        cameraNote: {
          hi: 'वाइड शॉट: साफ़ काग़ज़ में बँधी पोटलियाँ लिए मुस्कराते हुए दोनों दोस्त',
          ur: 'وسیع منظر: صاف کپڑے میں لپٹے تحائف تھامے مسکراتے دونوں دوست',
          en: 'Warm wide parting shot as both friends carry neat cloth-wrapped gifts home',
        },
        visual: {
          hi: 'बाज़ार के सुनहरे उजाले में दोनों दोस्त कपड़े की साफ़ पोटलियाँ सँभालते हुए खुशी-खुशी निकलते हैं। एक बूढ़ा दुकानदार भी उनके चेहरे की रौनक़ देखकर दिल से मुस्करा उठता है।',
          ur: 'سنہری روشنی میں دونوں دوست محبت کی پوٹلیاں تھامے گھر کی طرف روانہ ہوتے ہیں؛ دکاندار بھی ان کی سعادت مندی دیکھ کر مسکرا اٹھتا ہے۔',
          en: 'In glowing amber dusk both friends carry carefully wrapped gifts home while the old shopkeeper watches with a quiet approving smile.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'उनकी कमाई चाहे छोटी थी, मगर उस दिन उनकी सोच ने उस कमाई को आसमान जितना बड़ा बना दिया।',
              ur: 'ان کی کمائی چھوٹی تھی مگر ان کی سوچ اور نیت نے اسے برکتوں سے بھر کر بہت بڑا بنا دیا۔',
              en: 'Though their first wages were modest, their gratitude made them immeasurably rich.',
            },
          },
          {
            speakerId: 'haris',
            speakerName: { hi: 'हारिस', ur: 'حارث', en: 'Haris' },
            emotion: 'gentle',
            text: {
              hi: 'चलो अब जल्दी घर चलें—अम्मी इंतज़ार कर रही होंगी।',
              ur: 'چلو اب جلدی گھر چلیں—امی انتظار کر رہی ہوں گی۔',
              en: 'Let us hurry home—Mother will be waiting.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: घरों में लौटती ख़ुशी',
          ur: 'منظر 5: گھروں میں لوٹتی خوشیاں',
          en: 'Scene 5: Warm Windows at Twilight',
        },
        artKey: 'dusk_path',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'धीमा पैन: नीली शाम में गाँव का रास्ता और जलती लालटेनें',
          ur: 'دھیما منظر: نیلی شام میں روشن گھر اور ہلال',
          en: 'Quiet twilight lane beneath the crescent moon toward warm home windows',
        },
        visual: {
          hi: 'शाम के पतले चाँद के नीचे घर की खिड़कियों में सुनहरी रोशनी और भी चमक रही है जैसे वहाँ किसी बच्चे के लौट आने से ख़ुशियों का मौसम आ गया हो।',
          ur: 'باریک چاند کے نیچے گھروں کی روشن کھڑکیاں اس خوشی کا پتا دے رہی ہیں جو نیک اولاد کی واپسی پر آتی ہے۔',
          en: 'Warm cottage lanterns glow brighter beneath the crescent moon as dutiful sons bring home gratitude.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'कोई भी तोहफ़ा महंगा या सस्ता नहीं होता—असली क़ीमत इस बात की है कि उसे देते वक़्त आपके दिल में कितनी इज़्ज़त और मुहब्बत थी।',
              ur: 'کوئی تحفہ سستا یا مہنگا نہیں ہوتا—اصل قیمت اس ادب اور محبت کی ہے جس سے وہ پیش کیا جائے۔',
              en: 'No gift is small when placed into a parent’s hands with love and reverence.',
            },
          },
          {
            speakerId: 'omar',
            speakerName: { hi: 'उमर', ur: 'عمر', en: 'Omar' },
            emotion: 'calm',
            text: {
              hi: 'मेरी हर कामयाबी में पहले मेरे वालिदैन का हिस्सा हो—या अल्लाह, मुझे यही तौफ़ीक़ दे।',
              ur: 'میری ہر خوشی میں پہلے والدین کا حصہ ہو—یا اللہ مجھے یہی توفیق عطا فرما۔',
              en: 'O Allah, let my parents always share first in every blessing You grant me.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: बरकत का पैग़ाम',
          ur: 'منظر 6: برکت کا پیغام',
          en: 'Scene 6: Blessing Beyond Price',
        },
        artKey: 'lantern_reflection',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'शांत क्लोज़-अप: लालटेन, हरी किताब और तस्बीह',
          ur: 'پُرسکون کلوز اپ: لالٹین، کھلی کتاب اور تسبیح',
          en: 'Final still glow of the brass lantern, open book, and tasbeeh',
        },
        visual: {
          hi: 'लालटेन की सुनहरी आभा और चाय की मीठी भाप उस दुआ की याद दिलाती है जो वालिदैन ख़ुश होकर अपने बच्चों के लिए माँगते हैं।',
          ur: 'لالٹین کی سنہری روشنی اور تسبیح ان دعاؤں کی علامت ہے جو والدین خوش ہو کر اولاد کے حق میں مانگتے ہیں۔',
          en: 'The gentle lantern glow mirrors the enduring warmth of a parent’s heartfelt prayer.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'अपने माँ-बाप के लिए कोई छोटा सा तोहफ़ा या उनकी पसंद की एक चीज़ ले जाना भी बड़ी इबादत और सदक़ा है।',
              ur: 'والدین کی خوشی کے لیے ایک چھوٹا سا تحفہ یا ان کی پسندیدہ چیز لے جانا بھی بہترین صدقہ اور عبادت ہے۔',
              en: 'Bringing even a simple thoughtful gift to delight your parents is an act of blessed charity.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'अल्लाह हमें अपनी हलाल कमाई से वालिदैन की आँखों में ख़ुशी के आँसू लाने की तौफ़ीक़ दे। आमीन।',
              ur: 'اللہ ہمیں اپنی حلال کمائی سے والدین کو خوش رکھنے کی توفیق عطا فرمائے۔ آمین۔',
              en: 'May Allah honor us to bring smiles to our parents through honest provision. Ameen.',
            },
          },
        ],
      },
    ],
  },

  // STORY 11 — Compassion × Madrasa Group
  {
    id: 'nasihat-11',
    episodeNumber: 11,
    theme: 'compassion',
    setting: 'madrasa_group',
    durationSec: 180,
    title: {
      hi: 'नया दोस्त और आधी रोटी',
      ur: 'نیا دوست اور آدھی روٹی',
      en: 'The New Friend and Half a Loaf',
    },
    subtitle: {
      hi: 'भाईचारा और अपनापन — मदरसे के बच्चों की कहानी',
      ur: 'اخوت اور ہمدردی — مدرسے کے بچوں کا قصہ',
      en: 'Brotherhood and welcoming strangers — a courtyard story',
    },
    summary: {
      hi: 'दूसरे गाँव से आए नए बच्चे को जब कोई साथ नहीं बैठाता और उसका टिफ़िन ख़ाली होता है, तो मदरसे के बच्चे कैसे अपनी आधी रोटी बाँटकर उसे अपना भाई बना लेते हैं, यही इस कहानी की जान है।',
      ur: 'دوسرے گاؤں سے آئے نئے بچے کو جب تنہائی کا احساس ہوتا ہے، تو مدرسے کے بچے اپنی آدھی روٹی بانٹ کر اور محبت سے بٹھا کر اخوت کی بہترین مثال قائم کرتے ہیں۔',
      en: 'When a shy newcomer from a distant village sits quietly with an empty cloth during break, classmates learn to turn isolation into brotherhood by sharing half a loaf.',
    },
    moral: {
      hi: 'किसी का मज़ाक़ उड़ाना या उसे अकेला छोड़ देना इस्लाम का तरीका नहीं; सच्चा भाईचारा सबको प्यार और बराबरी से साथ बिठाने में है।',
      ur: 'کسی کو تنہا چھوڑنا یا اس کا مذاق اڑانا اسلام کا طریقہ نہیں؛ سچی اخوت سب کو محبت اور مساوات سے ساتھ بٹھانے میں ہے۔',
      en: 'No believer should ever sit lonely beside others; true brotherhood welcomes every newcomer as family.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “मोमिन आपस में एक-दूसरे के भाई हैं।” (सूरह अल-हुजुरात: 10)',
      ur: 'نصیحت کا اصول: "بے شک تمام مومن آپس میں بھائی بھائی ہیں۔" (سورہ الحجرات: 10)',
      en: 'Guiding principle: “The believers are but brothers.” (Surah Al-Hujurat 49:10)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'सहज, अपनापन भरी और उत्साहजनक आवाज़।',
          ur: 'نرم، محبت بھری اور پرخلوص آواز۔',
          en: 'Kind, welcoming storytelling voice.',
        },
        voiceTone: 'narrator',
      },
      {
        id: 'khalid',
        name: { hi: 'ख़ालिद', ur: 'خالد', en: 'Khalid' },
        role: { hi: 'मदरसे का छात्र', ur: 'مدرسے کا طالب علم', en: 'Kind classmate' },
        appearance: {
          hi: '11 साल का मुस्कराता बच्चा, हल्का कुर्ता और दूसरों की फ़िक्र करने वाला दिल।',
          ur: '11 برس کا ہمدرد بچہ، سادہ کرتا اور دوسروں کا خیال رکھنے والا مزاج۔',
          en: 'An empathetic 11-year-old wearing a simple kurta and cotton cap.',
        },
        voiceTone: 'child',
      },
      {
        id: 'adil',
        name: { hi: 'आदिल', ur: 'عادل', en: 'Adil' },
        role: { hi: 'नया बच्चा', ur: 'نیا طالب علم', en: 'Newcomer from another village' },
        appearance: {
          hi: '10 साल का संकोची बच्चा, कुछ पुराने मगर साफ़ कपड़ों में एक कोने में बैठा हुआ।',
          ur: '10 برس کا شرمیلا بچہ، سادہ مگر صاف لباس میں الگ بیٹھا ہوا۔',
          en: 'A quiet 10-year-old newcomer seated nervously apart from the group.',
        },
        voiceTone: 'child',
      },
      {
        id: 'ustad',
        name: { hi: 'उस्ताद जी', ur: 'استاد جی', en: 'Teacher' },
        role: { hi: 'मदरसे के उस्ताद', ur: 'مدرسے کے شفیق استاد', en: 'Madrasa teacher' },
        appearance: {
          hi: 'शफ़ीक़ और समझदार उस्ताद, बच्चों की छोटी से छोटी नेकी पर खुश होने वाले।',
          ur: 'شفیق اور محبت کرنے والے استاد جو بچوں کے اچھے اخلاق کو سراہتے ہیں۔',
          en: 'A gentle teacher celebrating every small act of kindness.',
        },
        voiceTone: 'elder',
      },
    ],
    scenes: [
      {
        index: 1,
        startSec: 0,
        endSec: 30,
        title: {
          hi: 'सीन 1: कोने में अकेला बैठा आदिल',
          ur: 'منظر 1: کونے میں تنہا بیٹھا عادل',
          en: 'Scene 1: The Quiet Newcomer in the Corner',
        },
        artKey: 'madrasa_group',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'वाइड शॉट: बीच में हँसते बच्चों का गोल घेरा और किनारे चुपचाप बैठा आदिल',
          ur: 'وسیع منظر: صحن میں ہنستے بچے اور ایک کونے میں خاموش بیٹھا عادل',
          en: 'Wide courtyard contrasting the laughing circle with quiet Adil near the pillar',
        },
        visual: {
          hi: 'मदरसे के आँगन में छुट्टी के वक़्त बच्चे दरी पर बैठकर रोटी और खजूर बाँटकर खा रहे हैं। पत्थर के खंभे के पास दूसरा गाँव छोड़कर आया नया बच्चा आदिल अकेला बैठा है। उसकी गोद में सिर्फ़ एक पुरानी सी किताब है, कोई खाना नहीं।',
          ur: 'تفریح کے وقت بچے صحن کے قالین پر مل کر ناشتہ کر رہے ہیں۔ ستون کے قریب دوسرے گاؤں سے آیا نیا بچہ عادل تنہا اور خاموش بیٹھا ہے؛ اس کے پاس کھانے کی کوئی چیز نہیں۔',
          en: 'During morning break, children gather happily on the woven rug sharing bread and dates. Beside a limestone pillar sits shy newcomer Adil alone, clutching a worn notebook with no snack in his lap.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'अक्सर हम अपनी दोस्ती की रौनक़ में यह देखना भूल जाते हैं कि हमारे पास ही कोई नया दिल ख़ामोशी से अपनेपन का इंतज़ार कर रहा है।',
              ur: 'اکثر ہم اپنی محفل کی رونق میں بھول جاتے ہیں کہ قریب ہی کوئی خاموش دل اپنائیت کا منتظر ہے۔',
              en: 'In the warmth of familiar friends, it is easy to miss a quiet newcomer waiting simply to be welcomed.',
            },
          },
          {
            speakerId: 'khalid',
            speakerName: { hi: 'ख़ालिद', ur: 'خالد', en: 'Khalid' },
            emotion: 'reflective',
            text: {
              hi: 'दोस्तों, देखो न—वह नया लड़का सुबह से एक कोने में चुपचाप बैठा है और उसके पास खाना भी नहीं दिख रहा।',
              ur: 'دوستو، دیکھو تو—وہ نیا ساتھی صبح سے ایک کونے میں چپ چاپ بیٹھا ہے اور اس کے پاس کھانے کو کچھ نہیں۔',
              en: 'Friends, look over there—the new boy has sat quietly alone all morning, and he doesn’t have anything to eat.',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: दोस्ती का पहला सलाम',
          ur: 'منظر 2: دوستی کا پہلا سلام',
          en: 'Scene 2: The First Greeting',
        },
        artKey: 'madrasa_group',
        motionPreset: 'pan_right',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'मीडियम शॉट: ख़ालिद मुस्कराकर आदिल के क़रीब बैठता है',
          ur: 'میڈیم شاٹ: خالد مسکراتا ہوا عادل کے پاس بیٹھتا ہے',
          en: 'Medium frame as Khalid approaches warmly with his simple lunch cloth',
        },
        visual: {
          hi: 'ख़ालिद अपनी साफ़ रुमाल में लिपटी रोटी लेकर आदिल के पास जाता है। वह सीधे आदिल के बगल में बैठता है, प्यार से सलाम करता है और रोटी के दो बराबर टुकड़े कर देता है। आदिल की झिझक धीरे-धीरे हैरानी में बदल जाती है।',
          ur: 'خالد اپنی روٹی لے کر عادل کے پاس بیٹھ جاتا ہے، پیار سے سلام کرتا ہے اور روٹی دو برابر حصوں میں تقسیم کر کے اس کی طرف بڑھاتا ہے۔ عادل کی جھجک محبت میں بدلنے لگتی ہے۔',
          en: 'Khalid walks over carrying his simple lunch cloth, greets Adil cheerfully with Salam, and breaks his warm bread cleanly into two equal halves.',
        },
        dialogues: [
          {
            speakerId: 'khalid',
            speakerName: { hi: 'ख़ालिद', ur: 'خالد', en: 'Khalid' },
            emotion: 'warm',
            text: {
              hi: 'अस्सलामु अलैकुम दोस्त! मेरा नाम ख़ालिद है। तुम अकेले क्यों बैठे हो? आओ, आज साथ बैठकर खाते हैं—मेरी आधी रोटी तुम्हारी है।',
              ur: 'السلام علیکم بھائی! میرا نام خالد ہے۔ تم اکیلے کیوں بیٹھے ہو؟ آؤ مل کر کھاتے ہیں، یہ آدھی روٹی تمہاری ہے۔',
              en: 'Assalamu Alaikum, brother! I’m Khalid. Why sit all alone? Come share lunch with me—half of this bread is yours.',
            },
          },
          {
            speakerId: 'adil',
            speakerName: { hi: 'आदिल', ur: 'عادل', en: 'Adil' },
            emotion: 'gentle',
            text: {
              hi: 'वालैकुम अस्सलाम... शुक्रिया ख़ालिद। नया शहर है, मैं डर रहा था कि पता नहीं कोई मुझसे बात भी करेगा या नहीं।',
              ur: 'وعلیکم السلام۔۔۔ شکریہ خالد۔ نیا گاؤں ہے، میں جھجک رہا تھا کہ شاید کوئی مجھے دوست نہ بنائے۔',
              en: 'Wa Alaikum Assalam… thank you, Khalid. It’s a new town, and I worried no one would want to sit with me.',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: एक से अनेक हाथ',
          ur: 'منظر 3: سب مل کر ایک دائرے میں',
          en: 'Scene 3: A Circle That Opens Wide',
        },
        artKey: 'madrasa_group',
        motionPreset: 'pan_left',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'वाइड सर्कल शॉट: बाकी बच्चे भी खजूर और फल लेकर आदिल के इर्द-गिर्द बैठ जाते हैं',
          ur: 'وسیع منظر: باقی بچے بھی کھجوریں اور پھل لے کر عادل کے گرد بیٹھ جاتے ہیں',
          en: 'Warm widening frame as other children gather joyfully around Adil',
        },
        visual: {
          hi: 'ख़ालिद की नरमी देखकर दो-तीन और बच्चे भी झट से अपनी खजूरें और पानी की सुराही लेकर वहीं आ बैठते हैं। थोड़ी देर पहले जहाँ सूनापन था, अब वहाँ हँसी और अपनेपन की गर्माहट गूँज रही है। उस्ताद जी दूर से यह नज़ारा देखकर ख़ुशी से सिर हिलाते हैं।',
          ur: 'خالد کو دیکھ کر باقی بچے بھی اپنی کھجوریں اور پانی لے کر وہاں بیٹھ جاتے ہیں۔ جہاں کچھ دیر پہلے خاموشی تھی وہاں اب محبت اور اخوت کا سماں ہے۔ استاد جی دور سے مسکرا کر دیکھ رہے ہیں۔',
          en: 'Inspired by Khalid, classmates hurry over carrying dates and cool water. Moments after loneliness weighed heavy, laughter and belonging brighten the whole corner as the teacher smiles proudly from the archway.',
        },
        dialogues: [
          {
            speakerId: 'adil',
            speakerName: { hi: 'आदिल', ur: 'عادل', en: 'Adil' },
            emotion: 'hopeful',
            text: {
              hi: 'अल्लाह आप सबको ख़ुश रखे! आज पहली बार लगा जैसे मैं अपने पुराने घर में अपनों के बीच बैठकर खा रहा हूँ।',
              ur: 'اللہ آپ سب کو خوش رکھے! آج پہلی بار محسوس ہوا جیسے میں اپنوں کے بیچ بیٹھا ہوں۔',
              en: 'May Allah keep you all happy! For the first time here, I feel just like I’m sitting among family.',
            },
          },
          {
            speakerId: 'ustad',
            speakerName: { hi: 'उस्ताद जी', ur: 'استاد جی', en: 'Teacher' },
            emotion: 'warm',
            text: {
              hi: 'माशाल्लाह मेरे बच्चों! आज तुमने इल्म से पहले इस्लामी भाईचारे का सबसे ख़ूबसूरत सबक़ पेश किया है।',
              ur: 'ماشاء اللہ بچو! آج تم نے کتاب سے پہلے اسلامی اخوت کا سب سے خوبصورت عملی درس پیش کیا ہے۔',
              en: 'MashaAllah, children! Today you demonstrated the finest lesson of Islamic brotherhood before opening a single page.',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: आधी रोटी, दुगना स्वाद',
          ur: 'منظر 4: آدھی روٹی، دگنی خوشی',
          en: 'Scene 4: Half a Loaf, Twice the Joy',
        },
        artKey: 'madrasa_group',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'वाइड टू-शॉट: अब आदिल मुस्कुराता हुआ बाकी बच्चों के साथ रेहल पर पढ़ रहा है',
          ur: 'وسیع منظر: عادل اب اعتماد کے ساتھ دوستوں کے بیچ رحل پر پڑھ رہا ہے',
          en: 'Bright sunlit circle showing Adil happily studying among his new brothers',
        },
        visual: {
          hi: 'छुट्टी के बाद अब आदिल भी गोल घेरे में बैठकर उस्ताद से सबक़ पढ़ रहा है। उसके चेहरे का डर बिल्कुल ख़त्म हो गया है। ख़ालिद और आदिल साथ बैठकर एक ही किताब से दोहरा रहे हैं।',
          ur: 'وقفے کے بعد عادل اعتماد اور خوشی سے سب کے درمیان بیٹھ کر پڑھ رہا ہے۔ اس کے چہرے کی اداسی ختم ہو چکی ہے اور خالد اس کے ساتھ کتاب شریک کر رہا ہے۔',
          en: 'After break, Adil sits confidently within the circle sharing a book beside Khalid, his shyness replaced by bright belonging.',
        },
        dialogues: [
          {
            speakerId: 'khalid',
            speakerName: { hi: 'ख़ालिद', ur: 'خالد', en: 'Khalid' },
            emotion: 'hopeful',
            text: {
              hi: 'देखा आदिल—पूरी रोटी अकेले खाने से पेट भरता है, मगर आधी रोटी दोस्त के साथ बाँटने से दिल भी भर जाता है!',
              ur: 'دیکھا عادل—پوری روٹی اکیلے کھانے سے پیٹ بھرتا ہے، مگر آدھی روٹی بانٹ کر کھانے سے دل بھی بھر جاتا ہے۔',
              en: 'See, Adil—eating alone fills only your stomach, while sharing half a loaf fills your whole heart!',
            },
          },
          {
            speakerId: 'ustad',
            speakerName: { hi: 'उस्ताद जी', ur: 'استاد جی', en: 'Teacher' },
            emotion: 'gentle',
            text: {
              hi: 'और याद रखना बच्चों, अजनबी को दोस्त बना लेना भी नबी ﷺ की बहुत प्यारी सुन्नत है।',
              ur: 'اور یاد رکھنا بچو، اجنبی کو محبت سے اپنا لینا ہمارے نبی ﷺ کی بہت پیاری سنت ہے۔',
              en: 'Remember always: welcoming a stranger like family is among the dearest traditions of our Prophet ﷺ.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: बस्ती में भाईचारे की ख़ुशबू',
          ur: 'منظر 5: بستی میں اخوت کی خوشبو',
          en: 'Scene 5: Warmth Through the Village Lane',
        },
        artKey: 'dusk_path',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'धीमा पैन: शांत शाम में मस्जिद की तरफ़ जुड़ी हुई गलियाँ',
          ur: 'دھیما منظر: شام کے ہلال کے نیچے روشن راستہ',
          en: 'Serene crescent dusk uniting every cottage along the village path',
        },
        visual: {
          hi: 'शाम के वक़्त पूरे गाँव में अमन और अपनेपन का साया है। कोई अजनबी अब अकेला नहीं—जब दिल मिल जाते हैं तो पराए गाँव भी घर बन जाते हैं।',
          ur: 'شام کے وقت پوری بستی پر اپنائیت اور سکون چھایا ہوا ہے۔ جب دل جڑ جائیں تو اجنبی شہر بھی گھر لگتا ہے۔',
          en: 'Peace settles softly over the lane as warm home lights glow together—where hearts open wide, no village ever feels strange.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'कई बार किसी के लिए बस इतना कह देना काफ़ी होता है—आओ, मेरे साथ बैठो। एक छोटा सा सलाम पूरी ज़िन्दगी की उदासी मिटा सकता है।',
              ur: 'بعض اوقات کسی کے لیے بس یہ کہہ دینا کافی ہوتا ہے—آؤ، میرے ساتھ بیٹھو۔ ایک محبت بھرا سلام ساری تنہائی مٹا دیتا ہے۔',
              en: 'Sometimes three gentle words—come sit with me—are enough to erase a whole season of loneliness.',
            },
          },
          {
            speakerId: 'adil',
            speakerName: { hi: 'आदिल', ur: 'عادل', en: 'Adil' },
            emotion: 'warm',
            text: {
              hi: 'अब मैं भी जब किसी नए साथी को अकेला देखूँगा, तो सबसे पहले उसे अपने पास बिठाऊँगा।',
              ur: 'اب میں بھی کسی نئے ساتھی کو تنہا دیکھوں گا تو سب سے پہلے اسے اپنے قریب بٹھاؤں گا۔',
              en: 'Whenever I see someone new sitting alone, I will be the first to welcome them.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: क़ुरआन का भाईचारा',
          ur: 'منظر 6: قرآن کا درسِ اخوت',
          en: 'Scene 6: Closing Lesson on Brotherhood',
        },
        artKey: 'lantern_reflection',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'शांत क्लोज़-अप: लालटेन, हरी किताब और तस्बीह',
          ur: 'پُرسکون کلوز اپ: لالٹین، کھلی کتاب اور تسبیح',
          en: 'Final warm still of brass lantern, open emerald book, and tasbeeh',
        },
        visual: {
          hi: 'रात के सन्नाटे में जलती लालटेन की लौ की तरह आपस की मुहब्बत हर दिल को गरमाहट देती है।',
          ur: 'رات کے اندھیرے میں روشن لالٹین کی طرح آپس کی محبت اور ہمدردی دلوں کو گرماہٹ دیتی ہے۔',
          en: 'Steady lantern light gently recalls how welcoming love warms every room it enters.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'क़ुरआन पाक ने फ़रमाया: तमाम मोमिन आपस में भाई-भाई हैं। और अपने भाई से मुस्कराकर मिलना भी सदक़ा है।',
              ur: 'قرآن کریم کا ارشاد ہے: تمام مومن آپس میں بھائی بھائی ہیں۔ اور اپنے بھائی سے مسکرا کر ملنا بھی صدقہ ہے۔',
              en: 'The Qur’an declares: believers are truly brothers. Even meeting your brother with a warm smile is charity.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'आज किसी अकेले साथी या अजनबी को दिल से सलाम कीजिए और अपनापन बाँटिए। आमीन।',
              ur: 'آج کسی تنہا یا نئے ساتھی کو دل سے سلام کیجیے اور محبت بانٹیے۔ آمین۔',
              en: 'Offer a warm greeting to someone standing quietly apart today. Ameen.',
            },
          },
        ],
      },
    ],
  },

  // STORY 12 — Prayer × Village Mosque
  {
    id: 'nasihat-12',
    episodeNumber: 12,
    theme: 'prayer',
    setting: 'village_mosque',
    durationSec: 180,
    title: {
      hi: 'आँधियों के बीच सफ़',
      ur: 'آندھی کے باوجود صف',
      en: 'Standing in Row Through the Storm',
    },
    subtitle: {
      hi: 'सबर और नमाज़ की ताक़त — दादा और पोते की प्रेरणादायक कहानी',
      ur: 'صبر اور نماز کی طاقت — دادا اور پوتے کا سبق آموز قصہ',
      en: 'Steadiness in prayer during hard days — grandfather and grandson',
    },
    summary: {
      hi: 'तेज़ हवा और मुश्किल वक़्त में जब पोते का दिल घबराकर निराश होने लगता है, तो दादा उसे मस्जिद के मज़बूत स्तंभों और नमाज़ में मिलने वाले रूहानी सहारे से हिम्मत लौटाते हैं।',
      ur: 'مشکل حالات اور آندھی جیسی گھبراہٹ میں جب نوجوان پوتا مایوس ہونے لگتا ہے، تو دادا اسے مسجد کے مضبوط ستونوں اور نماز سے ملنے والے حوصلے کا راز سمجھاتے ہیں۔',
      en: 'When sudden worries rattle a young man’s heart like an evening windstorm, his grandfather guides him to the mosque—showing how Salah anchors the soul in peace.',
    },
    moral: {
      hi: 'ज़िन्दगी में जब हर रास्ता बंद दिखे, तो मायूस न हों—सब्र और नमाज़ के ज़रिए अल्लाह से मदद माँगें, वही सबसे बड़ा सहारा है।',
      ur: 'جب زندگی میں مشکلیں گھیر لیں تو مایوس نہ ہوں—صبر اور نماز کے ذریعے اللہ سے مدد مانگیے، وہی سب سے بڑا سہارا ہے۔',
      en: 'When worry shakes the ground beneath you, seek strength through patience and prayer—Allah is the firmest shelter.',
    },
    sourceNote: {
      hi: 'नसीहत का उसूल: “सब्र और नमाज़ के ज़रिए मदद हासिल करो।” (सूरह अल-बक़रह: 153)',
      ur: 'نصیحت کا اصول: "صبر اور نماز کے ذریعے اللہ سے مدد مانگو۔" (سورہ البقرہ: 153)',
      en: 'Guiding principle: “Seek help through patience and prayer.” (Surah Al-Baqarah 2:153)',
    },
    characters: [
      {
        id: 'narrator',
        name: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
        role: { hi: 'कहानी सुनाने वाला', ur: 'داستان گو', en: 'Storyteller' },
        appearance: {
          hi: 'ठहरी हुई, हौसला बढ़ाने वाली आवाज़।',
          ur: 'ٹھہری ہوئی، پُروقار اور حوصلہ بخش آواز۔',
          en: 'Steady, comforting storytelling voice.',
        },
        voiceTone: 'narrator',
      },
      {
        id: 'dada',
        name: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
        role: { hi: 'अनुभवी बूढ़े उस्ताद', ur: 'صابر بزرگ اور استاد', en: 'Steadfast elder' },
        appearance: {
          hi: 'क़रीब 70 साल के शांत चेहरे वाले दादा, सफ़ेद पगड़ी और पक्के ईमान की चमक।',
          ur: 'تقریباً 70 برس کے مطمئن بزرگ، سفید پگڑی اور پختہ توکل کا وقار۔',
          en: 'A serene 70-year-old elder whose quiet presence calms every storm.',
        },
        voiceTone: 'elder',
      },
      {
        id: 'hassan',
        name: { hi: 'हसन', ur: 'حسن', en: 'Hassan' },
        role: { hi: 'परेशान नौजवान पोता', ur: 'پریشان نوجوان پوتا', en: 'Worried young grandson' },
        appearance: {
          hi: '18 साल का नौजवान जो इम्तिहान और घर की फ़िक्र से थोड़ा मायूस है।',
          ur: '18 برس کا نوجوان جو زندگی کی مشکلات سے تھوڑا گھبرایا ہوا ہے۔',
          en: 'An 18-year-old worn down by uncertainty and worry.',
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
          hi: 'सीन 1: हवा में हिलती शाख़ें और भारी दिल',
          ur: 'منظر 1: تیز ہوا اور بوجھل دل',
          en: 'Scene 1: Restless Wind in the Courtyard',
        },
        artKey: 'village_mosque',
        motionPreset: 'slow_zoom_in',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'वाइड शॉट: सुबह की बदलती हवा में भी अटल खड़ी गाँव की मस्जिद',
          ur: 'وسیع منظر: ہوا کے جھونکوں میں بھی مضبوط کھڑی گاؤں کی مسجد',
          en: 'Wide courtyard framing the steadfast stone arches against shifting light',
        },
        visual: {
          hi: 'तेज़ हवा से जैतून के पत्ते हिल रहे हैं। मस्जिद की सीढ़ियों पर हसन सिर झुकाए बैठा है—उसके चेहरे पर नुक़सान और नाकामी की फ़िक्र है। पास में दादा जान अपनी लकड़ी की छड़ी लिए अडिग और शांत खड़े हैं।',
          ur: 'تیز ہوا سے زیتون کے پتے لرز رہے ہیں۔ مسجد کی سیڑھیوں پر حسن سر جھکائے پریشان بیٹھا ہے۔ اس کے پاس دادا جان اپنی چھڑی تھامے نہایت مطمئن اور پُروقار کھڑے ہیں۔',
          en: 'Brisk wind rustles the olive branches above the mosque courtyard. Young Hassan sits with bowed head burdened by recent setbacks, while Grandfather stands serenely beside the limestone arch.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'calm',
            text: {
              hi: 'ज़िन्दगी में कभी-कभी हवाएँ अचानक तेज़ हो जाती हैं—तब सबसे पहले हमारा सब्र और हौसला डगमगाता है।',
              ur: 'زندگی میں کبھی کبھی آندھی جیسے حالات آ جاتے ہیں، تب سب سے پہلے انسان کا دل گھبرانے لگتا ہے۔',
              en: 'There are days when sudden winds shake our plans—and worry feels heavier than the storm itself.',
            },
          },
          {
            speakerId: 'hassan',
            speakerName: { hi: 'हसन', ur: 'حسن', en: 'Hassan' },
            emotion: 'remorseful',
            text: {
              hi: 'दादा जान, मैंने इतनी मेहनत की फिर भी सब काम रुक गए... अब मेरा दिल बहुत थक गया है। समझ नहीं आता क्या करूँ।',
              ur: 'دادا جان، میں نے اتنی کوشش کی پھر بھی سب کچھ رک گیا۔۔۔ میرا دل تھک چکا ہے، سمجھ نہیں آتا کیا کروں۔',
              en: 'Grandfather, I tried so hard yet everything stalled… my heart feels exhausted and I don’t know where to turn.',
            },
          },
        ],
      },
      {
        index: 2,
        startSec: 30,
        endSec: 60,
        title: {
          hi: 'सीन 2: मज़बूत स्तंभ की मिसाल',
          ur: 'منظر 2: مضبوط ستون کی مثال',
          en: 'Scene 2: Strength Like the Mosque Pillars',
        },
        artKey: 'village_mosque',
        motionPreset: 'pan_left',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'मीडियम शॉट: दादा जान पत्थर की मज़बूत मेहराब पर हाथ रखकर हौसला देते हैं',
          ur: 'میڈیم شاٹ: دادا جان مضبوط ستون پر ہاتھ رکھ کر حسن کو حوصلہ دیتے ہیں',
          en: 'Medium shot as Grandfather rests a steady hand on the old limestone pillar',
        },
        visual: {
          hi: 'दादा जान बड़ी नरमी से पत्थर की पुरानी मेहराब पर हाथ रखते हैं और हसन को उसे छूकर महसूस करने को कहते हैं। बाहर चाहे हवा कितनी तेज़ हो, मस्जिद की दीवारें और भीतर का सुकून ज़रा भी नहीं हिलता।',
          ur: 'دادا جان محبت سے پتھر کے پرانے ستون پر ہاتھ رکھتے ہیں۔ باہر ہوا کتنی ہی تیز ہو مگر مسجد کی مضبوط دیواریں اور اندر کا سکون ذرا بھی نہیں ہلتا۔',
          en: 'Grandfather lays a steady palm against the thick limestone pillar and invites Hassan to notice how unmoved the sanctuary remains despite the gusting wind.',
        },
        dialogues: [
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'gentle',
            text: {
              hi: 'देखो हसन, इस हवा ने पत्तों को हिलाया मगर क्या यह मस्जिद के इन पत्थरों को हिला सकी? इसी तरह मुसीबत इंसान के हालात बदलती है—ईमान नहीं हिला सकती।',
              ur: 'دیکھو حسن، اس ہوا نے پتوں کو ہلایا مگر کیا مسجد کے ستون ہلے؟ اسی طرح مشکل حالات انسان کا حوصلہ نہیں ہلا سکتے اگر وہ اللہ سے جڑا ہو۔',
              en: 'Look, Hassan—the wind bends thin leaves, yet can it move these stone pillars? Trials shake circumstances, never a heart anchored in Allah.',
            },
          },
          {
            speakerId: 'hassan',
            speakerName: { hi: 'हसन', ur: 'حسن', en: 'Hassan' },
            emotion: 'reflective',
            text: {
              hi: 'मगर दादा, मैं यह मज़बूती अपने दिल में कहाँ से लाऊँ?',
              ur: 'مگر دادا جان، میں یہ مضبوطی اور سکون اپنے دل میں کہاں سے لاؤں؟',
              en: 'Yet Grandfather, how do I find that stillness inside my own anxious heart?',
            },
          },
        ],
      },
      {
        index: 3,
        startSec: 60,
        endSec: 90,
        title: {
          hi: 'सीन 3: सजदे में उतरता बोझ',
          ur: 'منظر 3: سجدے میں اترتا بوجھ',
          en: 'Scene 3: Setting Down Burdens in Sujood',
        },
        artKey: 'village_mosque',
        motionPreset: 'pan_right',
        lightingMood: 'dawn',
        cameraNote: {
          hi: 'क्लोज़-अप: दादा जान के शांत हाथ हसन के कंधे पर और चेहरे पर यक़ीन',
          ur: 'کلوز اپ: دادا جان کی پرنور مسکراہٹ اور حسن کے چہرے پر لوٹتا حوصلہ',
          en: 'Intimate close-up of Grandfather’s reassuring words restoring calm to Hassan’s eyes',
        },
        visual: {
          hi: 'दादा जान हसन को वज़ू करने और दो रकअत नफ़िल पढ़कर रब के आगे खुलकर दिल हल्का करने की नसीहत देते हैं। जैसे-जैसे वे बात करते हैं, हसन की साँस धीमी और चेहरे की सिकन हल्की होती जाती है।',
          ur: 'دادا جان حسن کو وضو کر کے دو رکعت نماز پڑھنے اور اپنے رب کے حضور دل کا حال کہنے کی نصیحت کرتے ہیں۔ حسن کی بے چینی کم ہونے لگتی ہے۔',
          en: 'Grandfather invites Hassan to make cool wudu, pray two quiet rak’ahs, and whisper every worry directly to Allah. Slow calm returns to Hassan’s breathing.',
        },
        dialogues: [
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'warm',
            text: {
              hi: 'सजदे से बेटा! जो ग़म इंसानों को बताने में भारी लगता है, वही ग़म नमाज़ में अल्लाह के आगे रखने से रुई जैसा हल्का हो जाता है।',
              ur: 'سجدے سے بیٹا! جو غم انسانوں کو سنانے میں بھاری لگتا ہے وہ اللہ کے حضور رکھنے سے ہلکا ہو جاتا ہے۔',
              en: 'From prostration, my boy! Worries too heavy for human ears lift effortlessly the moment you place them before Allah.',
            },
          },
          {
            speakerId: 'hassan',
            speakerName: { hi: 'हसन', ur: 'حسن', en: 'Hassan' },
            emotion: 'hopeful',
            text: {
              hi: 'सही कहा दादा... मैं लोगों के पीछे भागता रहा और रब के सामने झुकना भूल गया। चलिए, अभी वज़ू करते हैं।',
              ur: 'درست فرمایا دادا۔۔۔ میں پریشانی میں سب جگہ بھاگتا رہا اور رب کے سامنے جھکنا بھول گیا۔ آئیے وضو کرتے ہیں۔',
              en: 'You are right… I ran everywhere seeking relief and forgot to bow before my Lord. Come, let us make wudu.',
            },
          },
        ],
      },
      {
        index: 4,
        startSec: 90,
        endSec: 120,
        title: {
          hi: 'सीन 4: दुआ और नई सुबह की उम्मीद',
          ur: 'منظر 4: دعا اور نئی امید',
          en: 'Scene 4: Renewed Hope After Prayer',
        },
        artKey: 'village_mosque',
        motionPreset: 'slow_zoom_out',
        lightingMood: 'courtyard',
        cameraNote: {
          hi: 'वाइड व्यू: धूप छँट चुकी है और दादा-पोता सुकून के साथ आँगन में खड़े हैं',
          ur: 'وسیع منظر: بادل چھٹ چکے ہیں اور دادا پوتا مطمئن چہروں کے ساتھ صحن میں کھڑے ہیں',
          en: 'Golden sunlight pours clean across the courtyard as calm returns',
        },
        visual: {
          hi: 'नमाज़ से लौटने पर हवा शांत हो चुकी है और बादलों के बीच से सुनहरी धूप मस्जिद के आँगन में चमक रही है। हसन के चेहरे पर अब डर नहीं, बल्कि नए हौसले और शुक्र की चमक है।',
          ur: 'نماز کے بعد ہوا تھم چکی ہے اور دھوپ پورے صحن میں چمک اٹھی ہے۔ حسن کے چہرے پر اب خوف نہیں بلکہ حوصلے اور شکر کی روشنی ہے۔',
          en: 'After prayer the restless wind settles and warm morning light floods the courtyard. Hassan stands upright with calm courage shining in his eyes.',
        },
        dialogues: [
          {
            speakerId: 'hassan',
            speakerName: { hi: 'हसन', ur: 'حسن', en: 'Hassan' },
            emotion: 'hopeful',
            text: {
              hi: 'अल्हम्दुलिल्लाह दादा जान! हालात अभी वही हैं, पर अंदर से मैं बिल्कुल शांत और ताक़तवर महसूस कर रहा हूँ।',
              ur: 'الحمدللہ دادا جان! حالات ابھی وہی ہیں مگر میرے دل کو عجیب سکون اور حوصلہ مل گیا ہے۔',
              en: 'Alhamdulillah, Grandfather! Nothing outside changed yet, yet inside my heart feels peaceful and strong.',
            },
          },
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'warm',
            text: {
              hi: 'यही नमाज़ का मोजिज़ा है बेटा—पहले वह तुम्हारा दिल सँभालती है, और फिर अल्लाह तुम्हारे हालात भी सँवार देता है।',
              ur: 'یہی نماز کی برکت ہے بیٹا—پہلے وہ دل سنبھالتی ہے اور پھر اللہ حالات بھی سنوار دیتا ہے۔',
              en: 'That is the miracle of Salah, my son—first it steadies your heart, and then Allah eases the road ahead.',
            },
          },
        ],
      },
      {
        index: 5,
        startSec: 120,
        endSec: 150,
        title: {
          hi: 'सीन 5: शांत शाम और अटूट यक़ीन',
          ur: 'منظر 5: پرسکون شام اور پختہ یقین',
          en: 'Scene 5: Calm Twilight Over the Mosque',
        },
        artKey: 'dusk_path',
        motionPreset: 'gentle_rise',
        lightingMood: 'dusk',
        cameraNote: {
          hi: 'धीमा टिल्ट: शांत नीले आसमान में चमकता पतला चाँद और मस्जिद के चिराग़',
          ur: 'دھیما منظر: نیلے آسمان میں چمکتا ہلال اور مسجد کے چراغ',
          en: 'Serene evening landscape with glowing mosque doorway under the crescent moon',
        },
        visual: {
          hi: 'शाम अब बिल्कुल ख़ामोश और सुहावनी हो चुकी है। पतले चाँद के नीचे छोटी पत्थर की मस्जिद हर बेचैन दिल के लिए सुकून की पनाहगाह बनी खड़ी है।',
          ur: 'شام نہایت پرسکون ہو چکی ہے اور چاند کے نیچے مسجد ہر گھبرائے ہوئے دل کے لیے امن کا گہوارہ بنی کھڑی ہے۔',
          en: 'Evening calm rests softly across the stone lane—the lit mosque standing as a quiet refuge for every anxious soul.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'reflective',
            text: {
              hi: 'चाहे कैसी भी आँधी आए, अगर आपकी सफ़ और दुआ क़ायम है, तो इंशाअल्लाह आपकी सुबह फिर से सुनहरी होगी।',
              ur: 'چاہے کیسی ہی مشکل آئے، اگر صبر اور نماز قائم ہے تو ان شاء اللہ ہر رات کے بعد روشن صبح ضرور آئے گی۔',
              en: 'No matter how fierce the wind, whoever stays steadfast in prayer will greet a brighter dawn.',
            },
          },
          {
            speakerId: 'dada',
            speakerName: { hi: 'दादा जान', ur: 'دادا جان', en: 'Grandfather' },
            emotion: 'calm',
            text: {
              hi: 'सब्र थक जाने का नाम नहीं—सब्र अल्लाह की रहमत पर मुस्कराकर इंतज़ार करने का नाम है।',
              ur: 'صبر مایوسی نہیں بلکہ اللہ کی رحمت پر یقین کے ساتھ انتظار کرنے کا نام ہے۔',
              en: 'Patience is never defeat—it is trusting quietly in Allah’s mercy.',
            },
          },
        ],
      },
      {
        index: 6,
        startSec: 150,
        endSec: 180,
        title: {
          hi: 'सीन 6: सब्र और नमाज़',
          ur: 'منظر 6: صبر اور نماز کا سہارا',
          en: 'Scene 6: Patience and Prayer',
        },
        artKey: 'lantern_reflection',
        motionPreset: 'lantern_drift',
        lightingMood: 'lantern',
        cameraNote: {
          hi: 'स्थिर और शांत फ्रेम: लालटेन, हरी किताब और तस्बीह',
          ur: 'پُرسکون کلوز اپ: لالٹین، کھلی کتاب اور تسبیح',
          en: 'Peaceful closing frame of brass lantern, emerald book, and tasbeeh',
        },
        visual: {
          hi: 'खिड़की के पास जलती लालटेन की स्थिर लौ इस पूरे सफ़र को एक ख़ूबसूरत दुआ पर ख़त्म करती है—कि हर मुश्किल के साथ यक़ीनन आसानी है।',
          ur: 'دریچے کے پاس روشن لالٹین کی لو اس قرآنی وعدے کی گواہی دیتی ہے کہ ہر مشکل کے ساتھ آسانی ہے۔',
          en: 'The steady lantern flame closes the story upon the Qur’anic promise that truly with every hardship comes ease.',
        },
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'warm',
            text: {
              hi: 'क़ुरआन पाक ने हमें हौसला दिया: ऐ ईमान वालों! सब्र और नमाज़ के ज़रिए मदद माँगो—बेशक अल्लाह सब्र करने वालों के साथ है।',
              ur: 'قرآن پاک کا پیغام ہے: اے ایمان والو! صبر اور نماز کے ذریعے مدد مانگو، بے شک اللہ صبر کرنے والوں کے ساتھ ہے۔',
              en: 'The Noble Qur’an reassures us: O believers, seek help through patience and prayer—indeed Allah is with the patient.',
            },
          },
          {
            speakerId: 'narrator',
            speakerName: { hi: 'रावी', ur: 'راوی', en: 'Narrator' },
            emotion: 'hopeful',
            text: {
              hi: 'जब भी दिल भारी लगे, वज़ू कीजिए और सजदे में सब कुछ अल्लाह को सौंप दीजिए। आमीन या रब्बल आलमीन।',
              ur: 'جب بھی دل گھبرائے تو وضو کیجیے اور سجدے میں سب کچھ اللہ کے سپرد کر دیجیے۔ آمین یا رب العالمین۔',
              en: 'Whenever life feels heavy, make wudu and place it gently in sujood. Ameen.',
            },
          },
        ],
      },
    ],
  },
];
