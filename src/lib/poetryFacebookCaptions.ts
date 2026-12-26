import type { PoetryVideoItem } from './urduPoetryVideoCatalog';
import type { VideoPoetryCategoryId } from './poetryVideos';

export type FacebookCaptionLang = 'ur' | 'hi' | 'en';

export interface FacebookCaptionBundle {
  /** 1-line emotional question hook for Facebook Reels / feed */
  question: string;
  /** Prompt encouraging viewers to save or share with loved ones */
  cta: string;
  /** 3–5 focused niche hashtags (no surrounding pill boxes in UI) */
  hashtags: string[];
  /** Ready-to-paste full Facebook caption text */
  fullText: string;
}

interface LocalizedCaptionSet {
  ur: Omit<FacebookCaptionBundle, 'fullText'>;
  hi: Omit<FacebookCaptionBundle, 'fullText'>;
  en: Omit<FacebookCaptionBundle, 'fullText'>;
}

const FEATURED_CAPTIONS: Record<string, LocalizedCaptionSet> = {
  'vp-tawakkul-story': {
    ur: {
      question: 'جب تمام راستے بند لگیں، کیا تب بھی آپ چابی گھمانے کی ہمت رکھتے ہیں؟',
      cta: 'یہ ایمان افروز کہانی دوستوں اور گھر والوں کے ساتھ شیئر کریں — کیونکہ چلانا رب کا کام ہے۔',
      hashtags: ['#Tawakkul', '#IslamicStory', '#UrduStory', '#MoralReels', '#MuawineenHub'],
    },
    hi: {
      question: 'जब सारे रास्ते बंद लगें, क्या तब भी आप यक़ीन के साथ चाबी घुमाने की हिम्मत रखते हैं?',
      cta: 'यह दिल छू लेने वाली तवक्कुल कहानी अपने दोस्तों व परिवार के साथ शेयर ज़रूर करें।',
      hashtags: ['#Tawakkul', '#IslamicStory', '#HindiStory', '#MoralReels', '#MuawineenHub'],
    },
    en: {
      question: 'Jab saare raaste band lagein, kya tab bhi aap bharose se chabi ghumane ki himmat rakhte hain?',
      cta: 'Apka kaam sirf chabi ghumana hai — gaadi chalana Rab ka kaam hai. Is kahani ko zaroor Share karein!',
      hashtags: ['#Tawakkul', '#IslamicStory', '#MoralStory', '#UrduReels', '#MuawineenHub'],
    },
  },
  'vp-maa-original': {
    ur: {
      question: 'آخری بار آپ نے اپنی ماں سے خاموشی سے دعا لینے کی کب کوشش کی تھی؟',
      cta: 'اگر ماں کی یاد دل کو چھو گئی تو اس ویڈیو کو محفوظ کریں اور ان کے نام ایک دعا شیئر کریں۔',
      hashtags: ['#MaaKiDua', '#UrduPoetry', '#EmotionalReels', '#UrduShayari', '#IslamicReminders'],
    },
    hi: {
      question: 'आख़िरी बार आपने अपनी माँ से दिल खोलकर दुआ कब ली थी?',
      cta: 'अगर माँ की याद दिल को छू गई हो, तो इसे सेव करें और अपने अपनों के साथ शेयर करें।',
      hashtags: ['#MaaKiDua', '#UrduPoetry', '#EmotionalReels', '#UrduShayari', '#Maa'],
    },
    en: {
      question: 'Aaj aapne apni Maa ko "Ameen" keh kar kitni dafa yaad kiya?',
      cta: 'Agar yeh sher dil ko chhoo gaya ho, to ise Save karein aur apne doston/family ko Share karein.',
      hashtags: ['#MaaKiDua', '#UrduPoetry', '#EmotionalShayari', '#MotherLove', '#UrduReels'],
    },
  },
  'vp-walid-original': {
    ur: {
      question: 'کیا ہم اپنے ابو کی خاموش قربانیوں کا شکریہ وقت رہتے ادا کر پاتے ہیں؟',
      cta: 'اس کلام کو اپنے بھائیوں، دوستوں اور گھر والوں کے ساتھ شیئر کریں اور محفوظ رکھیں۔',
      hashtags: ['#WalidKiAzmat', '#Abbu', '#UrduShayari', '#EmotionalNazm', '#IslamicReminders'],
    },
    hi: {
      question: 'क्या हम अपने अब्बू की ख़ामोश क़ुर्बानियों का शुक्रिया वक़्त रहते अदा कर पाते हैं?',
      cta: 'वालिद की याद में इस वीडियो को सेव करें और किसी एक क़रीबी के साथ शेयर ज़रूर करें।',
      hashtags: ['#WalidKiAzmat', '#Abbu', '#UrduShayari', '#EmotionalReels', '#FathersLove'],
    },
    en: {
      question: 'Kya hum apne Abbu ki khamosh mehnat ka shukriya waqt rehte ada kar paate hain?',
      cta: 'Is emotional nazm ko Save karein aur apne bhaiyon ya doston ko zaroor Share karein.',
      hashtags: ['#WalidKiAzmat', '#Abbu', '#UrduPoetry', '#EmotionalNazm', '#UrduReels'],
    },
  },
  'vp-yeh-dil-original': {
    ur: {
      question: 'کبھی آپ نے محسوس کیا ہے کہ دنیا کی بھیڑ میں دل کو صرف ہدایت کی ہوا سکون دیتی ہے؟',
      cta: 'جب بھی دل بے چین ہو تو دوبارہ سننے کے لیے اسے محفوظ کریں اور دوستوں کو شیئر کریں۔',
      hashtags: ['#UrduTypography', '#Hidayat', '#Sukoon', '#Munajat', '#IslamicPoetry'],
    },
    hi: {
      question: 'क्या कभी आपको लगा है कि दुनिया की भीड़ में दिल को सिर्फ़ हिदायत का सुकून चाहिए?',
      cta: 'इस दुआइया कलाम को सेव करें और जिस दोस्त को सुकून की ज़रूरत हो उसे शेयर करें।',
      hashtags: ['#UrduTypography', '#Hidayat', '#Sukoon', '#Munajat', '#UrduPoetry'],
    },
    en: {
      question: 'Kabhi laga hai ke is duniya ke shor mein dil ko sirf Hidayat ki hawa sukoon deti hai?',
      cta: 'Jab bhi dil bechain ho to sunne ke liye is reel ko Save karein aur kisi azeez ko Share karein.',
      hashtags: ['#UrduTypography', '#Hidayat', '#Munajat', '#IslamicPoetry', '#PeacefulLines'],
    },
  },
  'vp-raaton-ko-original': {
    ur: {
      question: 'کیا آپ کا بھی کوئی ایسا درد ہے جو رات کی خاموشی میں صرف اللہ سے کہا جاتا ہے؟',
      cta: 'تھکے ہوئے دل کے لیے اس مناجات کو محفوظ کریں اور کسی اپنوں تک پہنچانے کے لیے شیئر کریں۔',
      hashtags: ['#Tahajjud', '#UrduTypography', '#DardShayari', '#Dua', '#IslamicReels'],
    },
    hi: {
      question: 'क्या आपका भी कोई ऐसा दर्द है जो रात की ख़ामोशी में सिर्फ़ अल्लाह से कहा जाता है?',
      cta: 'इसे अपने लिए सेव करें और किसी ज़रूरतमंद दिल तक पहुँचाने के लिए शेयर करें।',
      hashtags: ['#Tahajjud', '#UrduTypography', '#DardShayari', '#Dua', '#UrduReels'],
    },
    en: {
      question: 'Kya aapke paas bhi koi aisi baat hai jo raat ki tanhai mein sirf Allah se ki jaati hai?',
      cta: 'Is roohani iltija ko Save karein aur un doston ko Share karein jinhe sukoon chahiye.',
      hashtags: ['#Tahajjud', '#UrduTypography', '#Munajat', '#PeacefulLines', '#UrduPoetry'],
    },
  },
  'vp-alvida-original': {
    ur: {
      question: 'زندگی میں وہ کون سا دوست ہے جس سے بچھڑنے کا لمحہ آج بھی یاد آتا ہے؟',
      cta: 'اس الوداعی کلام کو محفوظ کریں اور اس دوست کو شیئر کریں جس کی کمی آج بھی محسوس ہوتی ہے۔',
      hashtags: ['#Alvida', '#Dosti', '#UrduPoetry', '#EmotionalReels', '#Yaadein'],
    },
    hi: {
      question: 'ज़िन्दगी में वह कौन सा दोस्त है जिससे बिछड़ने का पल आज भी याद आता है?',
      cta: 'इस विदाई कलाम को सेव करें और अपने ख़ास दोस्तों के साथ शेयर करें।',
      hashtags: ['#Alvida', '#Dosti', '#UrduPoetry', '#EmotionalReels', '#UrduShayari'],
    },
    en: {
      question: 'Zindagi mein woh kaun sa dost hai jisse alvida kehne ka lamha aaj bhi yaad aata hai?',
      cta: 'Is yaadgar video ko Save karein aur apne puraane saathiyon ke saath Share karein.',
      hashtags: ['#Alvida', '#Dosti', '#UrduPoetry', '#EmotionalShayari', '#Memories'],
    },
  },
};

const CATEGORY_TEMPLATES: Record<VideoPoetryCategoryId, LocalizedCaptionSet> = {
  hamd: {
    ur: {
      question: 'آج اللہ کی کون سی چھوٹی سی نعمت نے آپ کے دل کو شکر سے بھر دیا؟',
      cta: 'اس حمدیہ کلام کو محفوظ کریں اور خیر پھیلانے کے لیے شیئر کریں۔',
      hashtags: ['#Hamd', '#Shukr', '#IslamicPoetry', '#UrduNazm'],
    },
    hi: {
      question: 'आज अल्लाह की कौन सी छोटी सी नेमत ने आपके दिल को शुक्र से भर दिया?',
      cta: 'इस हम्दिया कलाम को सेव करें और अपनों के साथ शेयर करें।',
      hashtags: ['#Hamd', '#Shukr', '#IslamicPoetry', '#UrduShayari'],
    },
    en: {
      question: 'Aaj Allah ki kaun si chhoti si ne’mat par dil ne sabse pehle Alhamdulillah kaha?',
      cta: 'Ise Save karein aur khair baantne ke liye family aur doston ko Share karein.',
      hashtags: ['#Hamd', '#Alhamdulillah', '#IslamicPoetry', '#UrduReels'],
    },
  },
  naat: {
    ur: {
      question: 'درودِ پاک پڑھ کر دل کو جو سکون ملتا ہے، کیا آپ نے آج وہ محسوس کیا؟',
      cta: 'درود و سلام کے ساتھ اس نعتیہ کلام کو محفوظ کریں اور شیئر کریں۔',
      hashtags: ['#Naat', '#Madinah', '#DuroodShareef', '#UrduPoetry'],
    },
    hi: {
      question: 'दुरूद-ए-पाक पढ़कर जो सुकून मिलता है, क्या आपने आज उसे महसूस किया?',
      cta: 'दुरूद व सलाम के साथ इसे सेव करें और ज़्यादा से ज़्यादा शेयर करें।',
      hashtags: ['#Naat', '#Madinah', '#DuroodShareef', '#IslamicReels'],
    },
    en: {
      question: 'Durood-e-Pak padhne se dil mein jo thandak utarti hai, kya aapne aaj mehsoos ki?',
      cta: 'Durood ke saath is video ko Save karein aur sawab ki niyat se Share karein.',
      hashtags: ['#Naat', '#DuroodShareef', '#IslamicPoetry', '#UrduReels'],
    },
  },
  taubah: {
    ur: {
      question: 'کیا آج رات ہم ایک سچا آنسو بہا کر اللہ کی طرف لوٹ نہیں سکتے؟',
      cta: 'دل نرم کرنے کے لیے اسے محفوظ کریں اور کسی دوست کو شیئر کریں۔',
      hashtags: ['#Taubah', '#Istighfar', '#IslamicReminders', '#UrduPoetry'],
    },
    hi: {
      question: 'क्या आज रात हम एक सच्चा आँसू बहाकर अल्लाह की तरफ़ नहीं लौट सकते?',
      cta: 'जब भी दिल भटके तो सुनने के लिए इसे सेव करें और शेयर करें।',
      hashtags: ['#Taubah', '#Istighfar', '#IslamicReminders', '#UrduReels'],
    },
    en: {
      question: 'Kya aaj ki raat ek sachche aansoo se Rabb ki taraf wapsi ka naya safar shuru karein?',
      cta: 'Is paigham ko Save karein aur apne azeezon ko Share karna na bhoolein.',
      hashtags: ['#Taubah', '#Istighfar', '#IslamicReminders', '#UrduPoetry'],
    },
  },
  sabr: {
    ur: {
      question: 'کیا آپ نے کبھی دیکھا ہے کہ مشکل رات کے بعد صبر کی صبح کتنی روشن ہوتی ہے؟',
      cta: 'حوصلہ برقرار رکھنے کے لیے اسے محفوظ کریں اور کسی پریشان دوست کو شیئر کریں۔',
      hashtags: ['#Sabr', '#Sukoon', '#UrduShayari', '#IslamicWisdom'],
    },
    hi: {
      question: 'क्या आपने देखा है कि मुश्किल रात के बाद सब्र की सुबह कितनी रोशन होती है?',
      cta: 'हौसला बढ़ाने के लिए इसे सेव करें और किसी ज़रूरतमंद दोस्त को शेयर करें।',
      hashtags: ['#Sabr', '#Sukoon', '#UrduShayari', '#PositiveReels'],
    },
    en: {
      question: 'Kya aapne kabhi dekha hai ke mushkil raat ke baad sabr ki subah kitni khoobsurat hoti hai?',
      cta: 'Apne dil ko tasalli dene ke liye Save karein aur kisi pareshan dost ko Share karein.',
      hashtags: ['#Sabr', '#Tawakkul', '#UrduPoetry', '#PeacefulLines'],
    },
  },
  dard: {
    ur: {
      question: 'کون سا ایسا احساس ہے جو لفظوں میں نہیں، صرف خاموش آنسوؤں میں بیان ہوتا ہے؟',
      cta: 'اگر یہ شعر آپ کے دل کی بات ہے تو اسے محفوظ کریں اور اپنے کسی قریبی کو شیئر کریں۔',
      hashtags: ['#DardShayari', '#UrduPoetry', '#EmotionalReels', '#HeartfeltLines'],
    },
    hi: {
      question: 'कौन सा ऐसा एहसास है जो लफ़्ज़ों में नहीं, सिर्फ़ ख़ामोश आँसुओं में बयान होता है?',
      cta: 'अगर यह शेर आपके दिल की बात है तो इसे सेव करें और अपनों को शेयर करें।',
      hashtags: ['#DardShayari', '#UrduPoetry', '#EmotionalReels', '#SadLines'],
    },
    en: {
      question: 'Kaun sa aisa ehsaas hai jo lafzon mein nahi, sirf khamosh aansoo mein bayan hota hai?',
      cta: 'Agar yeh line dil ko chhoo gayi to Save karein aur kisi khaas dost ko Share karein.',
      hashtags: ['#DardShayari', '#UrduPoetry', '#EmotionalReels', '#UrduLines'],
    },
  },
  akhlaq: {
    ur: {
      question: 'اچھا اخلاق اور میٹھا لہجہ آج کی دنیا کی سب سے بڑی دولت نہیں ہے کیا؟',
      cta: 'اس خوبصورت نصیحت کو محفوظ کریں اور دوسروں کے ساتھ شیئر کریں۔',
      hashtags: ['#Akhlaq', '#Adab', '#UrduQuotes', '#IslamicWisdom'],
    },
    hi: {
      question: 'अच्छा अख़लाक़ और मीठा लहजा आज की दुनिया की सबसे बड़ी दौलत नहीं है क्या?',
      cta: 'इस ख़ूबसूरत सीख को सेव करें और अपनों के साथ शेयर करें।',
      hashtags: ['#Akhlaq', '#Adab', '#UrduShayari', '#LifeLessons'],
    },
    en: {
      question: 'Kya naram lehja aur achha akhlaq aaj ki duniya ki sabse badi daulat nahi hai?',
      cta: 'Is khubsurat paigham ko Save karein aur apne doston ko zaroor Share karein.',
      hashtags: ['#Akhlaq', '#IslamicWisdom', '#UrduPoetry', '#GoodManners'],
    },
  },
  hosla: {
    ur: {
      question: 'جب راستہ کٹھن لگے، تو کون سی ایک امید آپ کو دوبارہ کھڑا کر دیتی ہے؟',
      cta: 'نئی امید کے لیے اس کلام کو محفوظ کریں اور کسی ایسے دوست کو شیئر کریں جسے اس کی ضرورت ہو۔',
      hashtags: ['#Hosla', '#Umeed', '#UrduMotivation', '#PoetryReels'],
    },
    hi: {
      question: 'जब रास्ता कठिन लगे, तो कौन सी एक उम्मीद आपको फिर से खड़ा कर देती है?',
      cta: 'नई उम्मीद के लिए इसे सेव करें और किसी ज़रूरतमंद दोस्त को शेयर करें।',
      hashtags: ['#Hosla', '#Umeed', '#UrduMotivation', '#InspirationalReels'],
    },
    en: {
      question: 'Jab rasta mushkil lage, to kaun si ek umeed aapko dubara khada kar deti hai?',
      cta: 'Nayi taaqat ke liye is video ko Save karein aur apne doston ke saath Share karein.',
      hashtags: ['#Hosla', '#Umeed', '#UrduPoetry', '#MotivationReels'],
    },
  },
};

/**
 * Returns a ready-to-paste Facebook post caption kit (1-line emotional question,
 * share/save prompt, and 3–5 niche hashtags) for every video in the Sher Video Folder.
 */
export function buildFacebookCaption(
  video: PoetryVideoItem,
  lang: FacebookCaptionLang
): FacebookCaptionBundle {
  const source =
    FEATURED_CAPTIONS[video.id] ||
    CATEGORY_TEMPLATES[video.category] ||
    CATEGORY_TEMPLATES.dard;
  const pick = source[lang];
  const fullText = `${pick.question}\n\n${pick.cta}\n\n${pick.hashtags.join(' ')}`;
  return {
    ...pick,
    fullText,
  };
}
