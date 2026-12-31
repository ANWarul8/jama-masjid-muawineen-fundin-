/**
 * Flagship 1:20 Viral NoorFrame / Muawineen Unified Hub Story Edition:
 * "صبر، یقین اور والدین کی دعا" (Sabr, Yaqeen & Parents' Dua)
 *
 * 12 cinematic animated shots (~80s) with:
 *  - Scroll-stopping hook (0:00–0:06)
 *  - Natural 0.5–1.0s emotional pauses
 *  - Word-by-word procedural nature scenes (پہاڑ، دریا، رات، نور، دعا، باغ، سفر)
 *  - STRICT silhouette-only human figures (NO clear faces or eyes ever)
 *  - Viral ending Call-to-Action (CTA)
 */

import type { NoorFrameShotCue } from './noorFrameVisualEngine';

export const NOORFRAME_PARENTS_DUA_STANZAS: Array<[string, string]> = [
  [
    'جب پوری دنیا کے دروازے بند ہو جائیں…',
    'پھر کون سا ہاتھ آپ کی تقدیر کھولتا ہے؟',
  ],
  [
    'کبھی کبھی ہم تھک کر کہہ دیتے ہیں، اب کچھ باقی نہیں',
    'اس تنہا سفر میں راستہ دھندلا ہو جاتا ہے',
  ],
  [
    'سامنے پہاڑ جتنی مشکلات کھڑی دکھائی دیتی ہیں',
    'اور دل کا حوصلہ بادلوں کی طرح بکھر جاتا ہے',
  ],
  [
    'آنکھوں میں دریا کی طرح خاموش آنسو بہتے ہیں',
    'مگر دنیا کو ان آنسوؤں کی آواز سنائی نہیں دیتی',
  ],
  [
    'اسی گہری رات کے اندھیرے میں ایک چراغ جلتا ہے',
    'جہاں خاموش سجدے تقدیر کی لکیریں بدلتے ہیں',
  ],
  [
    'وہ آپ کی ماں کی لرزتی ہوئی دعا ہوتی ہے',
    'جو ہر اندھیری رات میں آسمان تک جاتی ہے',
  ],
  [
    'اور وہ باپ کی خاموش محنت اور پیار ہے',
    'جو دھوپ میں خود جل کر آپ کو سایہ دیتا ہے',
  ],
  [
    'پھر اچانک یقین کا ایک نور پھوٹ پڑتا ہے',
    'اور روشنی کی کرنیں ہر غم کو مٹا دیتی ہیں',
  ],
  [
    'صبر کا ہر بیج ایک دن خوبصورت باغ بنتا ہے',
    'اور ہر آنسو شکر کے پھول کی طرح کھلتا ہے',
  ],
  [
    'یاد رکھیں آپ کبھی تنہا نہیں ہوتے',
    'والدین کی دعا اور اللہ پر یقین کبھی ضائع نہیں جاتا',
  ],
  [
    'قدم بڑھائیں، صبح کا نیا راستہ منتظر ہے',
    'یقین رکھیے، آپ کا بہترین وقت بہت قریب ہے',
  ],
  [
    'اگر یہ بات آپ کے دل کو چھو گئی ہو تو لائک کریں',
    'کمنٹ میں «آمین» لکھیں اور اپنوں کے ساتھ شیئر کریں',
  ],
];

export const NOORFRAME_PARENTS_DUA_CAPTIONS_HI: string[] = [
  'जब पूरी दुनिया के दरवाज़े बंद हो जाएं… फिर कौन सा हाथ आपकी तक़दीर खोलता है?',
  'कभी-कभी हम थक कर कहते हैं अब कुछ बाकी नहीं, इस तन्हा सफ़र में रास्ता धुंधला हो जाता है।',
  'सामने पहाड़ जितनी मुश्किलें खड़ी दिखती हैं और दिल का हौसला बिखरने लगता है।',
  'आँखों में दरिया की तरह ख़ामोश आँसू बहते हैं, पर दुनिया को आवाज़ नहीं आती।',
  'उसी गहरी रात के अंधेरे में एक चिराग़ जलता है, जहाँ ख़ामोश सजदे तक़दीर बदलते हैं।',
  'वह आपकी माँ की काँपती हुई दुआ होती है, जो हर अंधेरी रात आसमान तक जाती है।',
  'और वह पिता की ख़ामोश मेहनत है, जो धूप में ख़ुद जल कर आपको साया देता है।',
  'फिर अचानक यक़ीन का एक नूर फूट पड़ता है और रोशनी हर ग़म मिटा देती है।',
  'सब्र का हर बीज एक दिन खूबसूरत बाग़ बनता है और हर आँसू फूल की तरह खिलता है।',
  'याद रखें आप कभी तन्हा नहीं होते — माँ-बाप की दुआ और अल्लाह पर यक़ीन कभी ज़ाया नहीं जाता।',
  'क़दम बढ़ाएं, सुबह का नया रास्ता इंतज़ार कर रहा है — आपका बेहतरीन वक़्त क़रीब है।',
  'अगर यह बात दिल को छू गई हो, तो लाइक करें, कमेंट में «आमीन» लिखें और शेयर करें।',
];

export const NOORFRAME_PARENTS_DUA_SHOTS: NoorFrameShotCue[] = [
  {
    scene: 'night',
    silhouette: 'traveler',
    zoomFrom: 1.0,
    zoomTo: 1.06,
    labelUr: 'ہُک: تنہا رات اور سوال',
    labelHi: 'हुक: तन्हा रात और सवाल',
    labelEn: 'Hook: Lonely Night',
  },
  {
    scene: 'journey',
    silhouette: 'traveler',
    zoomFrom: 1.0,
    zoomTo: 1.05,
    labelUr: 'تنہا سفر اور دھندلا راستہ',
    labelHi: 'तन्हा सफ़र और धुंधला रास्ता',
    labelEn: 'Misty Journey Path',
  },
  {
    scene: 'mountain',
    silhouette: 'none',
    zoomFrom: 1.04,
    zoomTo: 1.0,
    labelUr: 'پہاڑ جیسی مشکلات',
    labelHi: 'पहाड़ जैसी मुश्किलें',
    labelEn: 'Misty Mountain Peaks',
  },
  {
    scene: 'river',
    silhouette: 'none',
    zoomFrom: 1.0,
    zoomTo: 1.05,
    labelUr: 'خاموش دریا اور آنسو',
    labelHi: 'ख़ामोश दरिया और आँसू',
    labelEn: 'Moonlit River',
  },
  {
    scene: 'night',
    silhouette: 'shukr_sajda',
    zoomFrom: 1.0,
    zoomTo: 1.04,
    labelUr: 'تہجد کی رات اور چراغ',
    labelHi: 'तहज्जुद की रात और चिराग़',
    labelEn: 'Night Prayer Silhouette',
  },
  {
    scene: 'dua',
    silhouette: 'mother_prayer',
    zoomFrom: 1.0,
    zoomTo: 1.06,
    labelUr: 'ماں کی لرزتی دعا',
    labelHi: 'माँ की काँपती दुआ',
    labelEn: 'Mother Dua Silhouette',
  },
  {
    scene: 'light',
    silhouette: 'parent_child',
    zoomFrom: 1.02,
    zoomTo: 1.06,
    labelUr: 'والد کا مضبوط سایہ',
    labelHi: 'पिता का मज़बूत साया',
    labelEn: 'Parent & Child Silhouette',
  },
  {
    scene: 'light',
    silhouette: 'none',
    zoomFrom: 1.0,
    zoomTo: 1.07,
    labelUr: 'یقین کی روشنی اور نور',
    labelHi: 'यक़ीन की रोशनी और नूर',
    labelEn: 'Golden Sunbeams',
  },
  {
    scene: 'garden',
    silhouette: 'none',
    zoomFrom: 1.04,
    zoomTo: 1.0,
    labelUr: 'صبر کا باغ اور پھول',
    labelHi: 'सब्र का बाग़ और फूल',
    labelEn: 'Blooming Garden Arches',
  },
  {
    scene: 'dua',
    silhouette: 'shukr_sajda',
    zoomFrom: 1.0,
    zoomTo: 1.05,
    labelUr: 'شکر اور نورانی افق',
    labelHi: 'शुक्र और नूरानी उफ़ुक़',
    labelEn: 'Climax: Gratitude & Dawn',
  },
  {
    scene: 'journey',
    silhouette: 'traveler',
    zoomFrom: 1.0,
    zoomTo: 1.06,
    labelUr: 'امید کا روشن راستہ',
    labelHi: 'उम्मीद का रोशन रास्ता',
    labelEn: 'Bright Path Ahead',
  },
  {
    scene: 'light',
    silhouette: 'dua_hands',
    zoomFrom: 1.0,
    zoomTo: 1.05,
    labelUr: 'اختتامی پیغام اور دعا',
    labelHi: 'आख़िरी संदेश और दुआ (CTA)',
    labelEn: 'Closing Dua & CTA',
  },
];
