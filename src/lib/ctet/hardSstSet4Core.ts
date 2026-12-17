import { CtetRawQuestion } from './types';

/**
 * HARD CTET PAPER 2 SST — SET 4 (LATEST PATTERN 2022–2026) · CORE SST (Q31–Q90 · 60 Qs)
 * - 14 History (NCERT VI–VIII) + 13 Geography (NCERT VI–VIII) + 13 Civics (NCERT VI–VIII) + 20 SST Pedagogy = 60 Qs
 * - 100% Brand-New Conceptual & Application-Based Bilingual Questions (0% overlap with Set 1, Set 2, Set 3 & archives)
 * - Detailed Hindi Explanation (`wikhyaHi`) on every question
 */

const TAG_H = {
  examTagEn: 'CTET Hard SST Set 4 (2022–2026) · History',
  examTagHi: 'CTET हार्ड SST सेट 4 (2022–2026) · इतिहास',
  examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ 4 (2022–2026) · تاریخ',
};
const TAG_G = {
  examTagEn: 'CTET Hard SST Set 4 (2022–2026) · Geography',
  examTagHi: 'CTET हार्ड SST सेट 4 (2022–2026) · भूगोल',
  examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ 4 (2022–2026) · جغرافیہ',
};
const TAG_C = {
  examTagEn: 'CTET Hard SST Set 4 (2022–2026) · Civics',
  examTagHi: 'CTET हार्ड SST सेट 4 (2022–2026) · नागरिक शास्त्र',
  examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ 4 (2022–2026) · شہریت',
};
const TAG_P = {
  examTagEn: 'CTET Hard SST Set 4 (2022–2026) · SST Pedagogy',
  examTagHi: 'CTET हार्ड SST सेट 4 (2022–2026) · SST शिक्षाशास्त्र',
  examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ 4 (2022–2026) · SST تدریس',
};

export const HARD_SST_SET4_CORE_60: CtetRawQuestion[] = [
  // ======================== HISTORY (14 Qs · Q31–Q44) ========================
  {
    id: 'hard4_sst_01',
    sectionId: 'sst',
    topicTag: 'History — Neolithic Sites (Mehrgarh & Burzahom)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    questionHi:
      'नवपाषाणकालीन पुरास्थलों के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n(i) बुर्ज़होम (वर्तमान कश्मीर) में लोग गड्ढे के नीचे घर (गर्तवास) बनाते थे, जिनमें उतरने के लिए सीढ़ियाँ होती थीं।\n(ii) मेहरगढ़ में पुरातत्वविदों को चौकोर व आयताकार घरों के अवशेष तथा कब्रों में मृतक के साथ बकरियाँ दफ़नाए जाने के प्रमाण मिले हैं।\n(iii) नवपाषाण युग के सभी स्थलों पर लोग केवल शिकार करते थे और कृषि अभी प्रारंभ नहीं हुई थी।',
    questionEn:
      'Consider the following statements regarding Neolithic archaeological sites:\n(i) At Burzahom (present-day Kashmir), people built pit-houses dug into the ground with steps leading into them.\n(ii) At Mehrgarh, archaeologists found remains of square/rectangular houses and burials where goats were buried with the dead.\n(iii) Across all Neolithic sites, people practiced only hunting and agriculture had not yet begun.',
    optionsHi: [
      'केवल (i) और (ii)',
      'केवल (ii) और (iii)',
      'केवल (i) और (iii)',
      '(i), (ii) और (iii) सभी',
    ],
    optionsEn: [
      'Only (i) and (ii)',
      'Only (ii) and (iii)',
      'Only (i) and (iii)',
      'All (i), (ii), and (iii)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 6 इतिहास के अनुसार बुर्ज़होम में ठंड से बचने के लिए गर्तवास (pit-houses) बनाए जाते थे [कथन (i) सत्य] और बोलन दर्रे के पास मेहरगढ़ में गेहूँ-जौ की खेती, चौकोर घर तथा कब्र में बकरी दफ़नाने के साक्ष्य मिले हैं [कथन (ii) सत्य]। नवपाषाण युग कृषि व पशुपालन के आरंभ का ही युग था, अतः कथन (iii) असत्य है।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_02',
    sectionId: 'sst',
    topicTag: 'History — Sangam Age Muvendar & Arikamedu Indo-Roman Trade',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    questionHi:
      'दक्षिण भारत के संगम काल और अरिकामेडु (पुडुचेरी) बंदरगाह के पुरातात्विक साक्ष्यों के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\n(i) संगम कविताओं में "मुवेंदर" शब्द का प्रयोग तीन राजवंशों — चोल, चेर और पांड्य — के मुखियाओं के लिए किया गया है।\n(ii) अरिकामेडु की खुदाई में भूमध्यसागरीय क्षेत्र के "एम्फोरा" (दोनों तरफ हत्थेदार जार) और इटली के "एरेटाइन वेयर" (मोहर लगे लाल चमकदार बर्तन) मिले हैं।\n(iii) मुवेंदर शासक किसानों और व्यापारियों से नियमित भू-राजस्व कर वसूलते थे और उपहार लेने की प्रथा बिल्कुल नहीं थी।',
    questionEn:
      'Consider the following statements regarding the Sangam Age and archaeological findings at Arikamedu (Puducherry):\n(i) Sangam poems use the Tamil term "Muvendar" to refer to the heads of three ruling families: the Cholas, Cheras, and Pandyas.\n(ii) Excavations at Arikamedu yielded Mediterranean "amphorae" (double-handled jars) and Italian "Arretine Ware" (stamped red-glazed pottery).\n(iii) Muvendar chiefs collected regular land revenue taxes and never relied on gifts or tribute.',
    optionsHi: [
      'केवल (i) और (ii)',
      'केवल (ii) और (iii)',
      'केवल (i) और (iii)',
      '(i), (ii) और (iii) सभी',
    ],
    optionsEn: [
      'Only (i) and (ii)',
      'Only (ii) and (iii)',
      'Only (i) and (iii)',
      'All (i), (ii), and (iii)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 6 इतिहास (खुशहाल गाँव और समृद्ध शहर / व्यापारी, राजा और तीर्थयात्री) के अनुसार: मुवेंदर चोल (पुहार/कावेरीपट्टिनम), चेर व पांड्य (मदुरै) थे और अरिकामेडु से एम्फोरा व एरेटाइन वेयर मिले जो भारत-रोम समुद्री व्यापार सिद्ध करते हैं। किंतु मुवेंदर शासक नियमित कर नहीं वसूलते थे, बल्कि लोगों से उपहार व भेंट माँगते थे और सैन्य अभियानों से शुल्क एकत्र करते थे [अतः (iii) असत्य]।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_03',
    sectionId: 'sst',
    topicTag: 'History — Magadha vs Vajji Gana-Sangha',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    questionHi:
      'नीचे दिए गए अभिकथन (A) और कारण (R) को पढ़कर सही विकल्प चुनिए:\nअभिकथन (A): लगभग 200 वर्षों के भीतर मगध सबसे शक्तिशाली महाजनपद बनकर उभरा।\nकारण (R): गंगा और सोन नदियों ने यातायात, जल-वितरण व उपजाऊ भूमि प्रदान की, जबकि पास के घने जंगलों से हाथी तथा लौह-अयस्क की खदानों से मजबूत औज़ार व हथियार उपलब्ध हुए।',
    questionEn:
      'Read Assertion (A) and Reason (R) and choose the correct option:\nAssertion (A): Within about 200 years, Magadha emerged as the most powerful Mahajanapada.\nReason (R): Rivers Ganga and Son ensured transport, water, and fertile land, while nearby dense forests supplied elephants and iron-ore mines enabled strong tools and weapons.',
    optionsHi: [
      '(A) और (R) दोनों सत्य हैं तथा (R), (A) की सही व्याख्या है।',
      '(A) और (R) दोनों सत्य हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
      '(A) सत्य है, किंतु (R) असत्य है।',
      '(A) और (R) दोनों असत्य हैं।',
    ],
    optionsEn: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A).',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
      '(A) is true, but (R) is false.',
      'Both (A) and (R) are false.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 6 के अनुसार मगध के उत्कर्ष के प्रमुख भौगोलिक-आर्थिक कारण थे: गंगा व सोन नदियों का उपजाऊ मैदान व जलमार्ग, जंगलों से सेना हेतु हाथी व रथ-निर्माण की लकड़ी, तथा क्षेत्र में लौह-अयस्क की खदानों से मज़बूत कृषि औज़ार व हथियार। साथ ही बिंबिसार, अजातशत्रु और महापद्मनंद जैसे सक्षम शासक थे।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_04',
    sectionId: 'sst',
    topicTag: 'History — Ashoka’s Dhamma Conceptual Analysis',
    languageMode: 'bilingual',
    questionHi:
      'सम्राट अशोक के "धम्म" के संदर्भ में निम्नलिखित में से कौन-सा कथन भ्रामक / असत्य है?',
    questionEn:
      'Which of the following statements about Emperor Ashoka’s "Dhamma" is misleading / incorrect?',
    optionsHi: [
      'अशोक के धम्म में किसी विशिष्ट देवता की पूजा या कर्मकांडीय यज्ञ की आवश्यकता नहीं थी।',
      'अशोक ने धम्म के संदेश को जनसाधारण तक पहुँचाने के लिए अधिकांश अभिलेख प्राकृत भाषा और ब्राह्मी लिपि में खुदवाए।',
      'धम्म की शिक्षा देने हेतु "धम्म-महामात्त" नामक अधिकारियों की नियुक्ति की गई थी।',
      'अशोक ने अपने अभिलेखों में अन्य सभी धर्मों की आलोचना कर केवल एक ही संप्रदाय को अनिवार्य घोषित किया।',
    ],
    optionsEn: [
      'Ashoka’s Dhamma did not involve worship of a specific god or performance of ritual sacrifices.',
      'To reach ordinary people, most of Ashoka’s inscriptions were inscribed in Prakrit language and Brahmi script.',
      'Officials called "Dhamma Mahamattas" were appointed to teach and spread Dhamma.',
      'In his inscriptions, Ashoka criticized all other religions and mandated a single sect.',
    ],
    correctIndex: 3,
    wikhyaHi:
      'अशोक के अभिलेखों में स्पष्ट कहा गया है कि जो व्यक्ति अपने धर्म की प्रशंसा करते हुए दूसरों के धर्म की निंदा करता है, वह वास्तव में अपने ही धर्म को हानि पहुँचाता है। अशोक ने सभी धर्मों के सम्मान, दासों-सेवकों के प्रति दया और अहिंसा पर बल दिया। अतः विकल्प (4) असत्य है।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_05',
    sectionId: 'sst',
    topicTag: 'History — Sangam Period & Silk Route',
    languageMode: 'bilingual',
    questionHi:
      'संगम साहित्य में प्रयुक्त तमिल शब्द "मुवेंदर" (Muvendar) किन तीन शासक परिवारों के मुखियाओं के लिए प्रयुक्त होता था, और रेशम मार्ग पर नियंत्रण रखने वाला सबसे प्रसिद्ध शासक वंश कौन-सा था?',
    questionEn:
      'In Sangam literature, the Tamil word "Muvendar" referred to the chiefs of which three ruling families, and which dynasty was most famous for controlling the Silk Route?',
    optionsHi: [
      'पल्लव, चालुक्य व राष्ट्रकूट — तथा सातवाहन वंश',
      'चोल, चेर व पांड्य — तथा कुषाण वंश',
      'चोल, गुप्त व मौर्य — तथा शुंग वंश',
      'पांड्य, सातवाहन व शक — तथा गुप्त वंश',
    ],
    optionsEn: [
      'Pallavas, Chalukyas, and Rashtrakutas — and Satavahana dynasty',
      'Cholas, Cheras, and Pandyas — and Kushana dynasty',
      'Cholas, Guptas, and Mauryas — and Shunga dynasty',
      'Pandyas, Satavahanas, and Shakas — and Gupta dynasty',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 6 (व्यापारी, राजा और तीर्थयात्री) के अनुसार "मुवेंदर" का अर्थ है तीन मुखिया — चोल (तटीय केंद्र पुहार/कावेरीपट्टिनम), चेर और पांड्य (राजधानी मदुरै)। रेशम मार्ग की शाखा पर नियंत्रण रखने वाले सर्वाधिक प्रसिद्ध शासक कुषाण (प्रमुख शासक कनिष्क, पेशावर व मथुरा केंद्र) थे, जिन्होंने भारत में सबसे पहले सोने के सिक्के जारी करने वालों में स्थान पाया।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_06',
    sectionId: 'sst',
    topicTag: 'History — Gupta Prashasti & Harshavardhana',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    questionHi:
      'गुप्तकाल और हर्षवर्धन के काल के ऐतिहासिक स्रोतों के संबंध में निम्नलिखित कथनों का परीक्षण कीजिए:\n(i) समुद्रगुप्त की इलाहाबाद (प्रयाग) प्रशस्ति की रचना उनके दरबारी कवि हरिषेण ने संस्कृत काव्य में की थी।\n(ii) बाणभट्ट ने हर्षवर्धन की जीवनी "हर्षचरित" संस्कृत में लिखी थी।\n(iii) समुद्रगुप्त ने दक्षिणापथ के 12 शासकों को पराजित कर उनके राज्यों को सीधे अपने साम्राज्य में मिला लिया और उन्हें शासन करने की अनुमति नहीं दी।',
    questionEn:
      'Examine the following statements regarding sources of the Gupta and Harshavardhana periods:\n(i) Samudragupta’s Allahabad (Prayag) Prashasti was composed in Sanskrit verse by his court poet Harishena.\n(ii) Banabhatta wrote Harshavardhana’s biography "Harshacharita" in Sanskrit.\n(iii) Samudragupta defeated the 12 rulers of Dakshinapatha, annexed their kingdoms directly, and barred them from ruling again.',
    optionsHi: [
      'केवल (i) और (ii)',
      'केवल (ii) और (iii)',
      'केवल (i) और (iii)',
      '(i), (ii) और (iii) सभी',
    ],
    optionsEn: [
      'Only (i) and (ii)',
      'Only (ii) and (iii)',
      'Only (i) and (iii)',
      'All (i), (ii), and (iii)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'हरिषेण की प्रयाग प्रशस्ति में समुद्रगुप्त की नीति का स्पष्ट अंतर बताया गया है: आर्यावर्त के 9 शासकों को हराकर उनके राज्य साम्राज्य में मिला लिए गए, परंतु दक्षिणापथ के 12 शासकों ने हार मानकर समर्पण किया और समुद्रगुप्त ने उन्हें पुनः शासन करने की अनुमति दे दी! अतः कथन (iii) असत्य है और केवल (i) व (ii) सत्य हैं।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_07',
    sectionId: 'sst',
    topicTag: 'History — Chola Local Self-Government (Uttaramerur)',
    languageMode: 'bilingual',
    questionHi:
      'तमिलनाडु के उत्तरमेरूर अभिलेख में चोल साम्राज्य की "सभा" की समितियों का सदस्य बनने हेतु निर्धारित अर्हताओं के संबंध में कौन-सा कथन सही नहीं है?',
    questionEn:
      'Regarding the eligibility qualifications for committee membership in the Chola "Sabha" recorded in the Uttaramerur inscription (Tamil Nadu), which statement is NOT correct?',
    optionsHi: [
      'सदस्य को ऐसी उपजाऊ भूमि का स्वामी होना चाहिए जहाँ से राज्य को नियमित भू-राजस्व प्राप्त होता हो।',
      'सदस्य का अपना निजी घर होना चाहिए और उसकी आयु 35 से 70 वर्ष के बीच निर्धारित होनी चाहिए।',
      'सदस्य को वेदों का पर्याप्त ज्ञान और स्थानीय प्रशासनिक कार्यों की अच्छी व्यावहारिक जानकारी होनी चाहिए।',
      'यदि किसी ने अपने या संबंधियों के खातों का हिसाब न दिया हो, तब भी वह लॉटरी से चुनाव लड़ सकता था।',
    ],
    optionsEn: [
      'The candidate had to own taxable land from which regular land revenue was collected by the state.',
      'The candidate had to own a private home and fall strictly within the age group of 35 to 70 years.',
      'The candidate had to possess knowledge of the Vedas and sound experience in administrative affairs.',
      'Even someone who failed to submit personal or relatives’ financial accounts could contest by lottery.',
    ],
    correctIndex: 3,
    wikhyaHi:
      'NCERT कक्षा 7 इतिहास (नए राजा और उनके राज्य) के अनुसार उत्तरमेरूर अभिलेख में स्पष्ट नियम था कि जिसने अपने या अपने संबंधियों के खातों का हिसाब जमा नहीं कराया है, वह चुनाव नहीं लड़ सकता। सदस्य चुनने के लिए ताड़-पत्र के टिकट मिट्टी के बर्तन में डालकर छोटे बालक से निकलवाए जाते थे। अतः विकल्प (4) असत्य है।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_08',
    sectionId: 'sst',
    topicTag: 'History — Delhi Sultanate Tawarikh & Raziyya Sultan',
    languageMode: 'bilingual',
    questionHi:
      'दिल्ली सल्तनत के इतिहासकारों द्वारा फ़ारसी में लिखी गई "तवारीख़" (Tawarikh) का ऐतिहासिक स्रोत के रूप में अध्ययन करते समय कौन-सी सीमा (Limitation) ध्यान में रखना आवश्यक है?',
    questionEn:
      'When using "Tawarikh" written in Persian by Delhi Sultanate chroniclers as historical sources, which critical limitation must be kept in mind?',
    optionsHi: [
      'तवारीख़ के लेखक दूरस्थ गाँवों में रहते थे और केवल किसानों के दैनिक कृषि-संघर्षों का ब्यौरा लिखते थे।',
      'तवारीख़ के लेखक शहरी दरबारी थे जो इनाम की आशा में जन्मसिद्ध अधिकार व लिंगभेद की वकालत करते थे।',
      'तवारीख़ के समकालीन विवरणों में रज़िया सुल्तान की शासकीय योग्यता का कहीं कोई उल्लेख नहीं मिलता।',
      'तवारीख़ को केवल संस्कृत शिलालेखों के रूप में मंदिरों और किलों की पत्थर की दीवारों पर उकेरा गया था।',
    ],
    optionsEn: [
      'Authors of Tawarikh resided in remote villages and recorded only peasants’ everyday agrarian struggles.',
      'Authors of Tawarikh were urban courtiers seeking rewards who favored birthright and gender hierarchy.',
      'Contemporary Tawarikh chronicles contain zero mention of Raziyya Sultan’s administrative abilities.',
      'Tawarikh were carved exclusively as formal Sanskrit inscriptions on stone temple and fort walls.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 7 (दिल्ली के सुल्तान) के अनुसार मिन्हाज-ए-सिराज जैसे तवारीख़ लेखक शहर-निवासी दरबारी थे जो सुल्तानों से पुरस्कार की अपेक्षा रखते थे तथा "जन्मसिद्ध अधिकार" (Birthright) व "लिंगभेद" (Gender Distinction) की सामाजिक व्यवस्था के समर्थक थे — यद्यपि मिन्हाज ने स्वीकार किया कि रज़िया अपने सभी भाइयों से अधिक योग्य थीं, फिर भी वह रानी के शासन को सहज नहीं मान पाए।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_09',
    sectionId: 'sst',
    topicTag: 'History — Mughal Mansabdari & Jagirdari',
    languageMode: 'bilingual',
    questionHi:
      'मुग़ल प्रशासन की "मनसबदारी" और "जागीरदारी" व्यवस्था के संदर्भ में निम्नलिखित में से कौन-सा विश्लेषण सबसे सटीक है?',
    questionEn:
      'Which analysis of the Mughal "Mansabdari" and "Jagirdari" systems is most accurate?',
    optionsHi: [
      '"ज़ात" पद से घुड़सवारों की संख्या तय होती थी जबकि "सवार" पद से मनसबदार का वेतन व दरबारी दर्जा तय होता था।',
      'वेतन-भूमि को "जागीर" कहते थे; अधिकतर मनसबदार वहाँ स्वयं न रहकर अपने सेवकों से राजस्व वसूलवाते थे।',
      'अकबर के शासनकाल की तुलना में औरंगज़ेब के समय जागीरों की संख्या अधिक और मनसबदार बहुत कम हो गए थे।',
      'जागीर और सल्तनत की इक़्ता व्यवस्था में कोई अंतर नहीं था क्योंकि दोनों में अधिकारी क्षेत्र में ही रहते थे।',
    ],
    optionsEn: [
      '"Zat" fixed the count of cavalrymen whereas "Sawar" fixed the mansabdar’s salary and court rank.',
      'Salary assignments were called "jagirs"; most mansabdars served elsewhere while agents collected revenue.',
      'Compared to Akbar’s reign, under Aurangzeb available jagirs outnumbered appointed mansabdars widely.',
      'Jagir and Sultanate Iqta were identical because officers always resided permanently in their territories.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 7 (मुग़ल साम्राज्य) के अनुसार "ज़ात" से मनसबदार का दर्जा व वेतन तय होता था और "सवार" से घुड़सवारों की संख्या (विकल्प 1 में उल्टा लिखा है)। मनसबदारों को जागीरें मिलती थीं, पर मुक्तियों (इक़्तेदारों) के विपरीत अधिकांश मनसबदार स्वयं जागीर में न रहकर साम्राज्य के अन्य भागों में सेवारत रहते थे। औरंगज़ेब के समय मनसबदारों की संख्या बहुत बढ़ने से जागीर मिलने में लंबा इंतज़ार और किसान-शोषण बढ़ा (जागीरदारी संकट)।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_10',
    sectionId: 'sst',
    topicTag: 'History — Bhakti & Sufi Traditions Matching',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    questionHi:
      'मध्यकालीन भक्ति और सूफ़ी परंपराओं के संतों व उनसे जुड़ी प्रमुख अवधारणाओं का सही मिलान कीजिए:\n(A) बसवन्ना (कर्नाटक) — (1) "ख़ानक़ाह" व "सिलसिला"\n(B) शंकरदेव (असम) — (2) वीरशैव आंदोलन और जाति व नारी-असमानता का विरोध\n(C) ख्वाजा मुईनुद्दीन चिश्ती — (3) "नामघर" (कविता पाठ और प्रार्थना गृह)\n(D) बाबा गुरु नानक — (4) "धर्मसाल" व "लंगर" (साझा रसोई)',
    questionEn:
      'Match the medieval Bhakti and Sufi figures with their associated institutions/ideas:\n(A) Basavanna (Karnataka) — (1) "Khanqah" and "Silsila"\n(B) Shankaradeva (Assam) — (2) Virashaiva movement opposing caste & gender inequality\n(C) Khwaja Muinuddin Chishti — (3) "Namghar" (houses of recitation and prayer)\n(D) Baba Guru Nanak — (4) "Dharmsal" and "Langar" (common kitchen)',
    optionsHi: [
      'A-2, B-3, C-1, D-4',
      'A-3, B-2, C-4, D-1',
      'A-2, B-1, C-3, D-4',
      'A-4, B-3, C-1, D-2',
    ],
    optionsEn: [
      'A-2, B-3, C-1, D-4',
      'A-3, B-2, C-4, D-1',
      'A-2, B-1, C-3, D-4',
      'A-4, B-3, C-1, D-2',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 7 (ईश्वर से अनुराग) के अनुसार: बसवन्ना, अल्लामा प्रभु व अक्कमहादेवी ने कर्नाटक में वीरशैव आंदोलन चलाया (A-2); शंकरदेव ने असम में विष्णु भक्ति व "नामघर" स्थापित किए (B-3); चिश्ती सूफ़ी परंपरा ख़ानक़ाह व सिलसिला से जुड़ी है (C-1); और बाबा गुरु नानक ने "धर्मसाल" (बाद में गुरुद्वारा) व "लंगर" की परंपरा आरंभ की (D-4)।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_11',
    sectionId: 'sst',
    topicTag: 'History — 18th Century Regional States',
    languageMode: 'bilingual',
    questionHi:
      'अठारहवीं शताब्दी में पुराने मुग़ल प्रांतों से उभरे तीन स्वायत्त राज्यों — अवध, बंगाल और हैदराबाद — में कौन-सी सामान्य प्रशासनिक विशेषता पाई जाती थी?',
    questionEn:
      'Which shared administrative feature characterized the three autonomous states carved out of old Mughal provinces in the 18th century — Awadh, Bengal, and Hyderabad?',
    optionsHi: [
      'तीनों ने औपचारिक रूप से मुग़ल बादशाह से सभी संबंध तोड़कर स्वयं को तुरंत स्वतंत्र सम्राट घोषित कर दिया।',
      'तीनों ने जागीरदारी पर अंकुश लगाकर राजस्व ठेकेदारी "इजारेदारी" बढ़ाई और महाजनों व बैंकरों से गठजोड़ किया।',
      'तीनों ने कृषि भूमि पर सभी स्थानीय कर समाप्त कर केवल समुद्री व्यापार को राज्य की एकमात्र आय बनाया।',
      'तीनों स्वायत्त राज्यों की स्थापना दक्कन से आए मराठा सरदारों ने मुग़ल सूबेदारों को हटाकर की थी।',
    ],
    optionsEn: [
      'All three formally severed Mughal ties immediately and proclaimed themselves independent sovereign emperors.',
      'All three curbed jagirdari, expanded revenue farming called ijaradari, and allied with rich bankers.',
      'All three abolished all agricultural land taxes and depended solely on overseas maritime customs duties.',
      'All three regional states were established by Maratha commanders who replaced old Mughal governors.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 7 (अठारहवीं शताब्दी में नए राजनीतिक गठन) के अनुसार अवध (बुरहान-उल-मुल्क सआदत ख़ान), बंगाल (मुर्शिद कुली ख़ान) और हैदराबाद (निज़ाम-उल-मुल्क आसफ़ जाह) ने औपचारिक रूप से मुग़ल बादशाह की सत्ता को चुनौती नहीं दी, परंतु जागीरदारी पर अंकुश लगाकर "इजारेदारी" (राजस्व ठेकेदारी) और महाजनों-बैंकरों के साथ नए वित्तीय संबंध बनाए।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_12',
    sectionId: 'sst',
    topicTag: 'History — Colonial Land Revenue Systems Matching',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    questionHi:
      'ब्रिटिश कालीन भू-राजस्व व्यवस्थाओं और उनसे जुड़े प्रमुख अधिकारियों/विशेषताओं का सही मिलान कीजिए:\n(A) स्थायी बंदोबस्त (1793) — (1) हॉल्ट मैकेंज़ी; राजस्व संग्रह की ज़िम्मेदारी गाँव के मुखिया को\n(B) महालवारी व्यवस्था (1822) — (2) लॉर्ड कॉर्नवालिस; ज़मींदारों द्वारा तय स्थायी राजस्व\n(C) रैयतवारी / मुनरो व्यवस्था — (3) थॉमस मुनरो व अलेक्जेंडर रीड; सीधे किसानों (रैयतों) से बंदोबस्त',
    questionEn:
      'Match the British colonial land revenue systems with their architects and core features:\n(A) Permanent Settlement (1793) — (1) Holt Mackenzie; village headman collected revenue\n(B) Mahalwari Settlement (1822) — (2) Lord Cornwallis; fixed permanent revenue through zamindars\n(C) Ryotwari / Munro System — (3) Thomas Munro & Alexander Read; direct settlement with cultivators (ryots)',
    optionsHi: [
      'A-2, B-1, C-3',
      'A-1, B-2, C-3',
      'A-2, B-3, C-1',
      'A-3, B-1, C-2',
    ],
    optionsEn: [
      'A-2, B-1, C-3',
      'A-1, B-2, C-3',
      'A-2, B-3, C-1',
      'A-3, B-1, C-2',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 8 इतिहास (ग्रामीण क्षेत्र पर शासन चलाना) के अनुसार: स्थायी बंदोबस्त (1793) कॉर्नवालिस ने बंगाल में ज़मींदारों के साथ लागू किया (A-2); महालवारी व्यवस्था (1822) हॉल्ट मैकेंज़ी ने उत्तर-पश्चिमी प्रांतों में तैयार की जहाँ राजस्व समय-समय पर संशोधित होता था और मुखिया वसूलता था (B-1); तथा रैयतवारी व्यवस्था दक्षिण भारत में रीड व मुनरो ने सीधे रैयतों (किसानों) के साथ लागू की (C-3)।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_13',
    sectionId: 'sst',
    topicTag: 'History — 19th Century Social Reformers',
    languageMode: 'bilingual',
    questionHi:
      'उन्नीसवीं सदी के समाज सुधार आंदोलनों के संदर्भ में निम्नलिखित युग्मों में से कौन-सा सही सुमेलित नहीं है?',
    questionEn:
      'In the context of 19th-century social reform movements, which of the following pairs is NOT correctly matched?',
    optionsHi: [
      'ज्योतिराव फुले — "गुलामगिरी" (1873) पुस्तक, जो अमेरिकी गृहयुद्ध में दासों की मुक्ति के संघर्ष को समर्पित थी',
      'ताराबाई शिंदे — "स्त्रीपुरुषतुलना", जिसमें स्त्रियों व पुरुषों के बीच सामाजिक भेदभाव की तीखी आलोचना की गई',
      'पंडिता रमाबाई — पुणे में विधवागृह की स्थापना जहाँ ससुराल में अत्याचार झेलने वाली महिलाओं को आश्रय व कौशल मिलता था',
      'ईश्वरचंद्र विद्यासागर — 1829 में सती प्रथा पर प्रतिबंध लगवाने वाले और ब्रह्म समाज के संस्थापक',
    ],
    optionsEn: [
      'Jyotirao Phule — "Gulamgiri" (1873), dedicated to Americans who fought to abolish slavery',
      'Tarabai Shinde — "Stripurushtulna", criticizing social differences between men and women',
      'Pandita Ramabai — Founded a widows’ home at Poona providing shelter and vocational training',
      'Ishwarchandra Vidyasagar — Founder of Brahmo Samaj who led the 1829 ban on Sati',
    ],
    correctIndex: 3,
    wikhyaHi:
      'NCERT कक्षा 8 (महिलाएँ, जाति एवं सुधार) के अनुसार ब्रह्म समाज के संस्थापक और 1829 में सती प्रथा पर प्रतिबंध लगवाने के प्रमुख प्रणेता राजा राममोहन राय थे। ईश्वरचंद्र विद्यासागर ने प्राचीन ग्रंथों के प्रमाण देकर 1856 का "विधवा पुनर्विवाह अधिनियम" पारित करवाने और कलकत्ता में बालिका विद्यालय खोलने में ऐतिहासिक भूमिका निभाई। अतः विकल्प (4) गलत सुमेलित है।',
    ...TAG_H,
  },
  {
    id: 'hard4_sst_14',
    sectionId: 'sst',
    topicTag: 'History — Colonial Tribal & Peasant Uprisings Chronology',
    languageMode: 'bilingual',
    questionFormat: 'chronology',
    questionHi:
      'औपनिवेशिक भारत में हुए निम्नलिखित जनजातीय और किसान आंदोलनों को उनके घटित होने के सही कालानुक्रम में व्यवस्थित कीजिए:\n(1) बंगाल का नील विद्रोह (Blue Rebellion)\n(2) संथाल हूल (विद्रोह)\n(3) मध्य भारत का बस्तर विद्रोह\n(4) छोटानागपुर में बिरसा मुंडा का उलगुलान आंदोलन',
    questionEn:
      'Arrange the following colonial-era tribal and peasant uprisings in India in chronological order:\n(1) Indigo / Blue Rebellion in Bengal\n(2) Santhal Hul (Rebellion)\n(3) Bastar Rebellion in Central India\n(4) Birsa Munda’s Ulgulan movement in Chotanagpur',
    optionsHi: [
      '(2) → (1) → (4) → (3)',
      '(1) → (2) → (4) → (3)',
      '(2) → (4) → (1) → (3)',
      '(4) → (2) → (1) → (3)',
    ],
    optionsEn: [
      '(2) → (1) → (4) → (3)',
      '(1) → (2) → (4) → (3)',
      '(2) → (4) → (1) → (3)',
      '(4) → (2) → (1) → (3)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 8 इतिहास (आदिवासी, दीकु और एक स्वर्ण युग की कल्पना) के अनुसार: (2) संथाल विद्रोह — 1855; (1) नील विद्रोह — मार्च 1859; (4) बिरसा मुंडा आंदोलन (उलगुलान) — 1895–1900 (मुख्य विद्रोह 1899); और (3) बस्तर विद्रोह — 1910। अतः सही कालक्रम (2) → (1) → (4) → (3) है।',
    ...TAG_H,
  },

  // ======================== GEOGRAPHY (13 Qs · Q45–Q57) ========================
  {
    id: 'hard4_sst_15',
    sectionId: 'sst',
    topicTag: 'Geography — Earth Motions & Circle of Illumination',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    questionHi:
      'पृथ्वी की गतियों के संदर्भ में अभिकथन (A) और कारण (R) का विश्लेषण कीजिए:\nअभिकथन (A): ग्लोब पर दिन और रात को विभाजित करने वाला "प्रदीप्ति वृत्त" (Circle of Illumination) पृथ्वी के अक्ष (Axis) से नहीं मिलता है।\nकारण (R): पृथ्वी का अक्ष अपने कक्षीय तल (Orbital Plane) से 66½° का कोण बनाते हुए झुका हुआ है।',
    questionEn:
      'Analyze Assertion (A) and Reason (R) regarding motions of the Earth:\nAssertion (A): The "Circle of Illumination" that divides day from night on the globe does not coincide with the Earth’s axis.\nReason (R): The Earth’s axis is inclined at an angle of 66½° to its orbital plane.',
    optionsHi: [
      '(A) और (R) दोनों सत्य हैं तथा (R), (A) की सही व्याख्या है।',
      '(A) और (R) दोनों सत्य हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
      '(A) सत्य है, किंतु (R) असत्य है।',
      '(A) और (R) दोनों असत्य हैं।',
    ],
    optionsEn: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A).',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
      '(A) is true, but (R) is false.',
      'Both (A) and (R) are false.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 6 भूगोल (पृथ्वी की गतियाँ) के अनुसार पृथ्वी का अक्ष अपने कक्षीय समतल से 66½° (और लंबवत से 23½°) झुका हुआ है। इसी झुकाव के कारण दिन-रात को अलग करने वाला "प्रदीप्ति वृत्त" अक्ष के संपाती नहीं होता, और वर्ष भर दिन-रात की लंबाई तथा ऋतुओं में परिवर्तन होता है।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_16',
    sectionId: 'sst',
    topicTag: 'Geography — International Date Line (180° Meridian)',
    languageMode: 'bilingual',
    questionHi:
      'अंतर्राष्ट्रीय तिथि रेखा (180° देशांतर) को सीधी रेखा न खींचकर प्रशांत महासागर में कुछ स्थानों पर टेढ़ा-मेढ़ा क्यों बनाया गया है, और इसे पश्चिम से पूर्व की ओर पार करने पर यात्री के कैलेंडर में क्या परिवर्तन आता है?',
    questionEn:
      'Why does the International Date Line (approx. 180° longitude) zig-zag across the Pacific Ocean rather than follow a straight line, and what calendar change occurs when crossing it from West to East (Asia toward the Americas)?',
    optionsHi: [
      'महासागरीय धाराओं से बचने के लिए इसे मोड़ा गया है; पश्चिम से पूर्व पार करने पर एक पूरा दिन घट जाता है।',
      'एक ही देश या द्वीप समूह में दो तिथियाँ रोकने हेतु इसे मोड़ा गया है; पश्चिम से पूर्व जाने पर एक दिन लाभ होता है।',
      'क्योंकि 180° देशांतर पृथ्वी के अक्ष से टकराता है; इसे पार करने पर यात्री की तिथि में कोई बदलाव नहीं होता।',
      'ताकि सभी महाद्वीपों में एक समान मानक समय लागू रहे; पश्चिम से पूर्व जाने पर कैलेंडर दो दिन आगे बढ़ता है।',
    ],
    optionsEn: [
      'It bends to bypass ocean currents; crossing from West to East causes travelers to lose one calendar day.',
      'It bends to avoid splitting one nation into two dates; crossing West to East gains one full calendar day.',
      'It bends because 180° longitude meets Earth’s axis; crossing it brings no calendar date change at all.',
      'It bends to keep uniform continental time; crossing from West to East moves the calendar ahead two days.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'अंतर्राष्ट्रीय तिथि रेखा (180° देशांतर) के पूर्वी गोलार्द्ध (एशिया/जापान) का समय पश्चिमी गोलार्द्ध (अमेरिका/अलास्का) से 24 घंटे आगे होता है। किसी एक देश या द्वीप समूह को दो अलग तिथियों में बँटने से बचाने हेतु इसे जलभाग से मोड़कर (zig-zag) खींचा गया है। एशिया से अमेरिका (पश्चिम से पूर्व) पार करने पर यात्री एक दिन पीछे जाता है यानी उसे एक अतिरिक्त दिन मिल जाता है।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_17',
    sectionId: 'sst',
    topicTag: 'Geography — Rock Types & Fossils',
    languageMode: 'bilingual',
    questionHi:
      'शैलों (Rocks) के निर्माण और गुणों के संदर्भ में कौन-सा कथन सही है?',
    questionEn:
      'Which statement regarding the formation and properties of rocks is correct?',
    optionsHi: [
      'जब द्रवित मैग्मा पृथ्वी की सतह के बाहर आकर तेज़ी से ठंडा होता है तो बड़े दानों वाला ग्रेनाइट बनता है।',
      'अंतर्भेदी ग्रेनाइट अंदर धीरे ठंडा होकर बड़े दाने बनाता है, जबकि बहिर्भेदी बेसाल्ट सतह पर महीन दाने बनाता है।',
      'पौधों, जानवरों व अन्य सूक्ष्म जीवों के जीवाश्म मुख्यतः पिघले लावा से बनी आग्नेय शैलों में सुरक्षित रहते हैं।',
      'अवसादी शैलें अत्यधिक उच्च ताप व दाब के संपर्क में आने पर भी कभी कायांतरित शैलों में परिवर्तित नहीं होतीं।',
    ],
    optionsEn: [
      'When molten magma reaches Earth’s surface and cools rapidly, it crystallizes into coarse-grained granite.',
      'Intrusive granite cools slowly inside to form large grains, while extrusive basalt cools fast into fine grains.',
      'Fossils of ancient plants, animals, and microbes are preserved primarily inside molten igneous rock layers.',
      'Sedimentary rocks remain unchanged and never transform into metamorphic rocks under intense heat and pressure.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 7 भूगोल (हमारी पृथ्वी के अंदर) के अनुसार: बेसाल्ट बहिर्भेदी आग्नेय शैल है (दक्कन पठार बेसाल्ट से बना है) जो सतह पर तेज़ी से ठंडी होने से महीन दानों वाली होती है, जबकि ग्रेनाइट अंतर्भेदी आग्नेय शैल है जो धीरे ठंडी होकर बड़े दाने बनाती है। जीवाश्म अवसादी (Sedimentary) शैलों में पाए जाते हैं और उच्च ताप-दाब से आग्नेय व अवसादी दोनों कायांतरित शैल बनती हैं।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_18',
    sectionId: 'sst',
    topicTag: 'Geography — Exogenic Landforms Matching',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    questionHi:
      'स्थलाकृतियों और उनके निर्माणकारी बाह्य बलों का सही मिलान कीजिए:\n(A) चापझील (Ox-bow Lake) व तटबंध — (1) पवन (Wind)\n(B) छत्रक शैल (Mushroom Rock) व लोएस — (2) समुद्री तरंगें (Sea Waves)\n(C) हिमोढ़ (Glacial Moraines) — (3) नदी (River)\n(D) स्टैक (Stack) व तटीय मेहराब — (4) हिमनद (Glacier)',
    questionEn:
      'Match the landforms with their primary exogenic geomorphic agents:\n(A) Ox-bow Lake & Levees — (1) Wind\n(B) Mushroom Rock & Loess — (2) Sea Waves\n(C) Glacial Moraines — (3) River\n(D) Stacks & Sea Arches — (4) Glacier',
    optionsHi: [
      'A-3, B-1, C-4, D-2',
      'A-1, B-3, C-4, D-2',
      'A-3, B-2, C-1, D-4',
      'A-4, B-1, C-3, D-2',
    ],
    optionsEn: [
      'A-3, B-1, C-4, D-2',
      'A-1, B-3, C-4, D-2',
      'A-3, B-2, C-1, D-4',
      'A-4, B-1, C-3, D-2',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 7 भूगोल (हमारी बदलती पृथ्वी) के अनुसार: नदी विसर्पों से चापझील व बाढ़कृत मैदान/तटबंध बनाती है (A-3); रेगिस्तान में पवन अपरदन से छत्रक शैल और निक्षेपण से बालू टिब्बे व लोएस बनते हैं (B-1); हिमनद के निक्षेपण से हिमोढ़ बनता है (C-4); तथा समुद्री तरंगों से समुद्री गुफा, तटीय मेहराब और स्टैक बनते हैं (D-2)।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_19',
    sectionId: 'sst',
    topicTag: 'Geography — Types of Rainfall & Rain-Shadow Effect',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    questionHi:
      'वर्षा के प्रकारों के संदर्भ में अभिकथन (A) और कारण (R) का विश्लेषण कीजिए:\nअभिकथन (A): पश्चिमी घाट के पवनविमुखी ढाल (Leeward Side) पर स्थित पुणे में महाबलेश्वर की तुलना में अत्यंत कम वर्षा होती है।\nकारण (R): आर्द्र मानसूनी पवनें पर्वत के पवनाभिमुखी ढाल पर ऊपर उठकर ठंडी होती हैं और पर्वतीय वर्षा (Orographic Rainfall) करती हैं, किंतु दूसरी ओर उतरते समय वे अपेक्षाकृत शुष्क व गर्म होकर वृष्टि-छाया क्षेत्र (Rain-Shadow Area) बनाती हैं।',
    questionEn:
      'Analyze Assertion (A) and Reason (R) regarding rainfall mechanisms:\nAssertion (A): Pune, situated on the leeward side of the Western Ghats, receives far less rainfall than Mahabaleshwar.\nReason (R): Moisture-laden monsoon winds rise and cool along the windward slope causing orographic rainfall, but descend on the opposite slope as drier, warming air creating a rain-shadow zone.',
    optionsHi: [
      '(A) और (R) दोनों सत्य हैं तथा (R), (A) की सही व्याख्या है।',
      '(A) और (R) दोनों सत्य हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
      '(A) सत्य है, किंतु (R) असत्य है।',
      '(A) और (R) दोनों असत्य हैं।',
    ],
    optionsEn: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A).',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
      '(A) is true, but (R) is false.',
      'Both (A) and (R) are false.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 7 भूगोल (वायु) में वर्षा के तीन प्रकार बताए गए हैं — संवहनीय, पर्वतीय (Orographic) और चक्रवाती। जब नमीयुक्त पवनें पश्चिमी घाट जैसी पर्वत बाधा से टकराकर ऊपर उठती हैं तो पवनाभिमुखी ढाल (महाबलेश्वर/मुंबई) पर भारी वर्षा होती है, जबकि पवनविमुखी ढाल (पुणे/दक्कन का आंतरिक भाग) वृष्टि-छाया (Rain-Shadow) में होने से कम वर्षा पाता है।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_20',
    sectionId: 'sst',
    topicTag: 'Geography — Wind Systems Classification',
    languageMode: 'bilingual',
    questionHi:
      'पवनों के प्रकारों (स्थायी, मौसमी एवं स्थानीय पवनें) के संदर्भ में निम्नलिखित में से कौन-सा युग्म गलत सुमेलित है?',
    questionEn:
      'Regarding types of winds (permanent, seasonal, and local winds), which pair is INCORRECTLY matched?',
    optionsHi: [
      'व्यापारिक पवनें और पछुआ पवनें — वर्ष भर निश्चित दिशा में बहने वाली स्थायी पवनें',
      'भारत की मानसूनी पवनें — विभिन्न ऋतुओं के अनुसार दिशा बदलने वाली मौसमी पवनें',
      'उत्तर भारत के मैदानों की ग्रीष्मकालीन लू — छोटे क्षेत्र व विशेष समय की स्थानीय पवन',
      'स्थल समीर और समुद्री समीर — वर्ष भर एक ही दिशा में चलने वाली स्थायी पवनें',
    ],
    optionsEn: [
      'Trade Winds and Westerlies — Permanent winds blowing steadily all year',
      'Indian Monsoon winds — Seasonal winds reversing direction across seasons',
      'Northern Indian summer Loo — Local wind blowing in a limited season',
      'Land and Sea Breeze — Permanent winds blowing one direction all year',
    ],
    correctIndex: 3,
    wikhyaHi:
      'NCERT कक्षा 7 (वायु) के अनुसार स्थल समीर व समुद्री समीर (Land & Sea Breeze) तथा "लू" स्थानीय पवनें (Local Winds) हैं जो छोटे क्षेत्र में दिन या वर्ष के विशेष समय में चलती हैं — स्थायी पवनें नहीं! स्थायी पवनें वे हैं जो वर्ष भर निश्चित दिशा में चलती हैं (व्यापारिक, पछुआ व पूर्वी पवनें)। अतः विकल्प (4) असत्य है।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_21',
    sectionId: 'sst',
    topicTag: 'Geography — Ocean Currents & Fishing Grounds',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    questionHi:
      'महासागरीय धाराओं के संदर्भ में अभिकथन (A) और कारण (R) पढ़िए:\nअभिकथन (A): जापान के आसपास और उत्तरी अमेरिका के पूर्वी तट के समुद्र विश्व के सर्वोत्तम मत्स्यन (Fishing) क्षेत्र हैं, पर वहाँ नौसंचालन में कठिनाई भी आती है।\nकारण (R): इन क्षेत्रों में गर्म और ठंडी महासागरीय धाराएँ आपस में मिलती हैं, जिससे प्लवक (मछलियों का भोजन) प्रचुर मात्रा में पनपते हैं और साथ ही घना कोहरा भी बनता है।',
    questionEn:
      'Read Assertion (A) and Reason (R) about ocean currents:\nAssertion (A): Seas around Japan and the eastern coast of North America are the world’s richest fishing grounds, yet also pose navigation hazards.\nReason (R): Warm and cold ocean currents meet in these regions, promoting abundant plankton growth for fish while also producing dense fog.',
    optionsHi: [
      '(A) और (R) दोनों सत्य हैं तथा (R), (A) की सही व्याख्या है।',
      '(A) और (R) दोनों सत्य हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
      '(A) सत्य है, किंतु (R) असत्य है।',
      '(A) और (R) दोनों असत्य हैं।',
    ],
    optionsEn: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A).',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
      '(A) is true, but (R) is false.',
      'Both (A) and (R) are false.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 7 भूगोल (जल) के अनुसार जहाँ गर्म धारा (जैसे गल्फ स्ट्रीम / क्यूरोशियो) और ठंडी धारा (जैसे लैब्राडोर / ओयाशियो) मिलती हैं, वहाँ उत्कृष्ट मत्स्यन क्षेत्र बनते हैं (जैसे न्यूफ़ाउंडलैंड व जापान तट), किंतु गर्म व ठंडी वायु के मिलन से कोहरा भरा मौसम बनता है जो नौसंचालन में बाधा डालता है।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_22',
    sectionId: 'sst',
    topicTag: 'Geography — Cold Desert of Ladakh Ecology',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    questionHi:
      'लद्दाख के शीत मरुस्थल (Cold Desert) की भौगोलिक और पारिस्थितिक विशेषताओं के संबंध में निम्नलिखित कथनों का परीक्षण कीजिए:\n(i) हिमालय के वृष्टि-छाया क्षेत्र (Rain-Shadow Area) में स्थित होने के कारण यहाँ वार्षिक वर्षा मुश्किल से 10 सेंटीमीटर होती है।\n(ii) अधिक ऊँचाई पर वायु अत्यंत विरल होती है, जिससे सूर्य की तीव्र गर्मी और ठंडी हवा का अनुभव एक साथ (धूप में ऊष्माघात व छाया में तुषारपात) संभव है।\n(iii) लद्दाख की नदी घाटियों में "सरपत" (विलो) के उपवन पाए जाते हैं, जिनसे विश्व के श्रेष्ठ क्रिकेट के बल्ले बनाए जाते हैं।',
    questionEn:
      'Examine the following statements regarding the Cold Desert of Ladakh:\n(i) Lying in the rain-shadow region of the Himalayas, it receives as little as 10 cm of rainfall annually.\n(ii) Because the air at high altitude is extremely thin, intense sun heat and freezing shade can occur simultaneously (sunstroke and frostbite).\n(iii) Groves of willow trees grow in Ladakh’s valleys, providing the finest wood for cricket bats.',
    optionsHi: [
      'केवल (i) और (ii)',
      'केवल (ii) और (iii)',
      'केवल (i) और (iii)',
      '(i), (ii) और (iii) सभी',
    ],
    optionsEn: [
      'Only (i) and (ii)',
      'Only (ii) and (iii)',
      'Only (i) and (iii)',
      'All (i), (ii), and (iii)',
    ],
    correctIndex: 3,
    wikhyaHi:
      'NCERT कक्षा 7 भूगोल (रेगिस्तान में जीवन) के अनुसार लद्दाख (खापा-चान — हिमभूमि) के विषय में तीनों कथन सत्य हैं: यह हिमालय की वृष्टि-छाया में स्थित है (~10 सेमी वर्षा), विरल वायु के कारण धूप व छाया में तापमान का तीव्र विषमता-प्रभाव दिखता है, और इसकी घाटियों में सरपत (Willow) व पॉप्लर के वृक्ष मिलते हैं।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_23',
    sectionId: 'sst',
    topicTag: 'Geography — Shifting Cultivation Regional Names Matching',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    questionHi:
      'विश्व के विभिन्न भागों में प्रचलित "स्थानांतरी कृषि" (Shifting Cultivation — कर्तन एवं दहन प्रणाली) के स्थानीय नामों का सही मिलान कीजिए:\n(A) झूमिंग (Jhumming) — (1) ब्राज़ील\n(B) मिल्पा (Milpa) — (2) मलेशिया\n(C) रोका (Roca) — (3) उत्तर-पूर्वी भारत\n(D) लदांग (Ladang) — (4) मेक्सिको',
    questionEn:
      'Match the regional names of "Shifting Cultivation" (Slash-and-Burn Agriculture) with their corresponding regions:\n(A) Jhumming — (1) Brazil\n(B) Milpa — (2) Malaysia\n(C) Roca — (3) North-East India\n(D) Ladang — (4) Mexico',
    optionsHi: [
      'A-3, B-4, C-1, D-2',
      'A-4, B-3, C-1, D-2',
      'A-3, B-1, C-4, D-2',
      'A-2, B-4, C-1, D-3',
    ],
    optionsEn: [
      'A-3, B-4, C-1, D-2',
      'A-4, B-3, C-1, D-2',
      'A-3, B-1, C-4, D-2',
      'A-2, B-4, C-1, D-3',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 8 भूगोल (कृषि) के अनुसार भारी वर्षा व वनस्पति के तीव्र पुनर्जनन वाले क्षेत्रों में प्रचलित स्थानांतरी कृषि को उत्तर-पूर्वी भारत में "झूमिंग" (A-3), मेक्सिको में "मिल्पा" (B-4), ब्राज़ील में "रोका" (C-1) और मलेशिया में "लदांग" (D-2) कहा जाता है।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_24',
    sectionId: 'sst',
    topicTag: 'Geography — Non-Conventional Energy Resources',
    languageMode: 'bilingual',
    questionHi:
      'गैर-परंपरागत ऊर्जा स्रोतों के संदर्भ में निम्नलिखित में से कौन-सा कथन सही है?',
    questionEn:
      'Which statement regarding non-conventional energy sources is correct?',
    optionsHi: [
      'भूतापीय ऊर्जा का उपयोग केवल महासागर के ज्वार-भाटे से तटीय बिजली बनाने के लिए किया जाता है।',
      'बायोगैस जैविक अपशिष्ट के जीवाणु-अपघटन से बनती है और यह मुख्यतः मीथेन व कार्बन डाइऑक्साइड का मिश्रण है।',
      'भारत में हिमाचल प्रदेश का मणिकरण और लद्दाख की पूगा घाटी प्रमुख ज्वारीय ऊर्जा उत्पादन केंद्र हैं।',
      'कोयला और पेट्रोलियम को अनंत नवीकरणीय एवं प्रदूषण-रहित गैर-परंपरागत ऊर्जा स्रोत माना जाता है।',
    ],
    optionsEn: [
      'Geothermal energy is harnessed exclusively from coastal ocean tides to generate tidal electricity.',
      'Biogas forms via bacterial decay of organic waste and consists mainly of methane and carbon dioxide.',
      'Manikaran in Himachal Pradesh and Puga Valley in Ladakh are India’s primary tidal power centers.',
      'Coal and petroleum are categorized as inexhaustible renewable non-conventional energy resources.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 भूगोल के अनुसार बायोगैस जैविक अपशिष्ट के अपघटन से बनती है (मीथेन + CO₂) और खाना पकाने व जैविक खाद दोनों देती है। मणिकरण (हिमाचल) और पूगा घाटी (लद्दाख) भारत के प्रमुख "भूतापीय ऊर्जा" (Geothermal) केंद्र हैं (ज्वारीय नहीं — ज्वारीय ऊर्जा कच्छ की खाड़ी में है)। कोयला व पेट्रोलियम अनवीकरणीय परंपरागत स्रोत हैं।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_25',
    sectionId: 'sst',
    topicTag: 'Geography — Classification of Industries by Raw Materials',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    questionHi:
      'कच्चे माल के आधार पर उद्योगों के प्रकार (स्तंभ-I) को उनके सटीक उदाहरणों (स्तंभ-II) से सुमेलित कीजिए:\n(A) कृषि-आधारित उद्योग — (1) कागज़, लुगदी और फ़र्नीचर निर्माण\n(B) खनिज-आधारित उद्योग — (2) समुद्री खाद्य प्रसंस्करण व मत्स्य तेल निर्माण\n(C) समुद्र-आधारित उद्योग — (3) सूती वस्त्र, डेयरी उत्पाद और वनस्पति तेल\n(D) वन-आधारित उद्योग — (4) लौह-इस्पात और भारी मशीनरी निर्माण',
    questionEn:
      'Match the classification of industries by raw material (Column I) with their accurate examples (Column II):\n(A) Agro-based industries — (1) Pulp, paper, and furniture manufacturing\n(B) Mineral-based industries — (2) Seafood processing and fish-oil manufacturing\n(C) Marine-based industries — (3) Cotton textiles, dairy products, and vegetable oil\n(D) Forest-based industries — (4) Iron and steel and heavy machinery manufacturing',
    optionsHi: [
      'A-3, B-4, C-2, D-1',
      'A-3, B-2, C-4, D-1',
      'A-4, B-3, C-2, D-1',
      'A-3, B-4, C-1, D-2',
    ],
    optionsEn: [
      'A-3, B-4, C-2, D-1',
      'A-3, B-2, C-4, D-1',
      'A-4, B-3, C-2, D-1',
      'A-3, B-4, C-1, D-2',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 8 भूगोल (अध्याय: उद्योग) के अनुसार कच्चे माल के आधार पर उद्योग चार प्रकार के होते हैं: कृषि-आधारित (सूती वस्त्र, डेयरी, वनस्पति तेल: A-3), खनिज-आधारित (लौह-इस्पात व भारी मशीनरी: B-4), समुद्र-आधारित (समुद्री खाद्य व मत्स्य तेल: C-2), तथा वन-आधारित (कागज़, लुगदी व फ़र्नीचर: D-1)।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_26',
    sectionId: 'sst',
    topicTag: 'Geography — Industrial Location (TISCO Jamshedpur)',
    languageMode: 'bilingual',
    questionHi:
      '1907 में जमशेदपुर (साकची) में टिस्को (TISCO) लौह-इस्पात संयंत्र स्थापित करने के लिए स्थानीय भौगोलिक लाभों के संबंध में कौन-सा कथन सही नहीं है?',
    questionEn:
      'Which statement regarding the geographic locational advantages of setting up TISCO iron and steel plant at Sakchi (Jamshedpur) in 1907 is NOT correct?',
    optionsHi: [
      'यह स्थान सुवर्णरेखा और खरकई नदियों के संगम के समीप स्थित था जिससे पर्याप्त जल आपूर्ति सुनिश्चित हुई।',
      'झरिया के कोयला क्षेत्र तथा ओडिशा व छत्तीसगढ़ से लौह-अयस्क, चूना-पत्थर और मैंगनीज़ निकट उपलब्ध थे।',
      'कोलकाता ने इस्पात उत्पादों के लिए एक विशाल क्षेत्रीय बाज़ार और समुद्री बंदरगाह की सुविधा उपलब्ध कराई।',
      'यह क्षेत्र समुद्री तट पर स्थित था इसलिए सारा कोयला केवल जहाज़ों द्वारा इंग्लैंड से आयात किया जाता था।',
    ],
    optionsEn: [
      'It stood near the confluence of Subarnarekha and Kharkai rivers ensuring a steady industrial water supply.',
      'Jharia coalfields plus iron ore, limestone, and manganese from Odisha and Chhattisgarh lay close by.',
      'Nearby Kolkata provided both a vast commercial market for steel and direct access to a major seaport.',
      'Being located directly on the sea coast, all coal had to be imported solely from England by cargo ship.',
    ],
    correctIndex: 3,
    wikhyaHi:
      'NCERT कक्षा 8 (उद्योग) के अनुसार साकची (जमशेदपुर) एक अंतर्देशीय स्थल (झारखंड) है, समुद्री तट नहीं! इसकी सफलता का कारण सुवर्णरेखा-खरकई नदियाँ, झरिया का कोयला, ओडिशा-छत्तीसगढ़ से लौह अयस्क व चूना-पत्थर, बंगाल-नागपुर रेलवे की कालीमाटी स्टेशन से निकटता और कोलकाता का बड़ा बाज़ार था। अतः विकल्प (4) असत्य है।',
    ...TAG_G,
  },
  {
    id: 'hard4_sst_27',
    sectionId: 'sst',
    topicTag: 'Geography — Population Pyramid Interpretation',
    languageMode: 'bilingual',
    questionHi:
      'किसी देश के "जनसंख्या पिरामिड" (Population Pyramid) का आधार बहुत चौड़ा है, किंतु ऊपर की ओर बढ़ते हुए यह बहुत तेज़ी से संकरा (पतला) होता जाता है। जनसांख्यिकी की दृष्टि से यह आकृति क्या दर्शाती है?',
    questionEn:
      'A country’s population pyramid has a very broad base that narrows sharply toward the top. Demographically, what does this shape indicate?',
    optionsHi: [
      'निम्न जन्म दर और अत्यंत उच्च जीवन प्रत्याशा जिससे वृद्ध आबादी अधिक है, जैसे जापान में',
      'उच्च जन्म दर और उच्च बाल मृत्यु दर जिससे बहुत कम लोग वृद्धावस्था तक पहुँचते हैं, जैसे केन्या में',
      'युवा कार्यशील जनसंख्या की सर्वाधिक अधिकता और लगभग शून्य जन्म दर के साथ स्थिर विकास',
      'अंतर्राष्ट्रीय प्रवास के कारण देश में केवल वृद्ध नागरिकों और आश्रितों का स्थायी निवास',
    ],
    optionsEn: [
      'Low birth rate and very high life expectancy yielding many elderly citizens, as in Japan',
      'High birth rate paired with high infant mortality so few survive to old age, as in Kenya',
      'Peak proportion of working-age youth combined with near-zero annual national birth rates',
      'A population composed almost exclusively of elderly retirees due to outward youth migration',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 भूगोल (मानव संसाधन) में तीन जनसंख्या पिरामिड समझाए गए हैं: (1) केन्या — चौड़ा आधार + तेज़ी से संकरा शीर्ष = उच्च जन्म दर और उच्च मृत्यु दर; (2) भारत — चौड़ा मध्य भाग = कम होती शिशु मृत्यु दर और बड़ा युवा कार्यबल; (3) जापान — संकरा आधार = घटती जन्म दर और अधिक वृद्ध जनसंख्या।',
    ...TAG_G,
  },

  // ======================== CIVICS / SOCIAL & POLITICAL LIFE (13 Qs · Q58–Q70) ========================
  {
    id: 'hard4_sst_28',
    sectionId: 'sst',
    topicTag: 'Civics — Diversity vs Inequality',
    languageMode: 'bilingual',
    questionHi:
      'सामाजिक एवं राजनीतिक जीवन की पाठ्यपुस्तक के अनुसार "विविधता" (Diversity) और "असमानता" (Inequality) के बीच मूलभूत अंतर क्या है?',
    questionEn:
      'According to the Social and Political Life curriculum, what is the fundamental distinction between "Diversity" and "Inequality"?',
    optionsHi: [
      'भाषा, खान-पान और त्योहारों का अंतर असमानता है, जबकि शिक्षा व संसाधनों से वंचित होना विविधता है।',
      'विविधता भाषा व संस्कृति से जीवन समृद्ध करती है, जबकि संसाधनों व अवसरों का अभाव असमानता पैदा करता है।',
      'पारंपरिक जाति व्यवस्था को भारतीय सांस्कृतिक विविधता का एक सकारात्मक व समतामूलक उदाहरण माना जाता है।',
      'विविधता और असमानता एक ही सामाजिक प्रक्रिया के दो पूर्णतः पर्यायवाची व समानार्थी तकनीकी शब्द हैं।',
    ],
    optionsEn: [
      'Differences in language, food, and festivals are inequality, while lacking education and wealth is diversity.',
      'Diversity enriches life through cultural variety, whereas inequality stems from unequal access to resources.',
      'The traditional caste hierarchy is regarded as a positive and egalitarian example of Indian diversity.',
      'Diversity and inequality are completely synonymous terms describing the exact same social phenomenon.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 6 (विविधता की समझ) में समीर एक और समीर दो की कहानी के माध्यम से स्पष्ट किया गया है कि धर्म, भाषा व क्षेत्र का अंतर "विविधता" है, किंतु एक बच्चे को स्कूल जाने का अवसर मिलना और दूसरे को अखबार बेचने पर मजबूर होना (तथा जातिगत पदानुक्रम) "असमानता" है, विविधता नहीं।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_29',
    sectionId: 'sst',
    topicTag: 'Civics — Prejudice, Stereotype & Discrimination',
    languageMode: 'bilingual',
    questionHi:
      'यदि कोई व्यक्ति पहले से मान लेता है कि "गाँव से आए विद्यार्थी अंग्रेज़ी व तकनीक में हमेशा कमजोर होते हैं" और इसी धारणा के कारण ग्रामीण छात्र को विद्यालय की विज्ञान प्रदर्शनी टीम से बाहर कर दिया जाता है — तो ये दोनों चरण क्रमशः क्या कहलाते हैं?',
    questionEn:
      'If someone assumes in advance that "students from villages are always weak in English and technology" and therefore excludes a rural student from the school science exhibition team, these two steps respectively represent:',
    optionsHi: [
      'सामाजिक भेदभाव और शैक्षणिक समता का उदाहरण',
      'रूढ़िबद्ध पूर्वाग्रह और प्रत्यक्ष भेदभाव का उदाहरण',
      'सांस्कृतिक विविधता और सकारात्मक कार्यवाही का उदाहरण',
      'व्यक्तिगत पसंद जिसका सामाजिक न्याय से संबंध नहीं',
    ],
    optionsEn: [
      'Social discrimination followed by educational equity',
      'Stereotypical prejudice followed by direct discrimination',
      'Cultural diversity followed by affirmative action',
      'Merely personal preference unrelated to social justice',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 6 (विविधता एवं भेदभाव) के अनुसार पूरे समूह को एक ही छवि में बाँधना "रूढ़िबद्ध धारणा" (Stereotype) तथा नकारात्मक पूर्व-मान्यता "पूर्वाग्रह" (Prejudice) है। जब इस मानसिक पूर्वाग्रह को व्यवहार में उतारकर किसी को अवसर से वंचित किया जाता है, तो वह "भेदभाव" (Discrimination) बन जाता है।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_30',
    sectionId: 'sst',
    topicTag: 'Civics — Gram Sabha vs Gram Panchayat',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    questionHi:
      'पंचायती राज व्यवस्था के संबंध में निम्नलिखित कथनों की जाँच कीजिए:\n(i) ग्राम सभा के सदस्य उस पंचायत क्षेत्र में रहने वाले 18 वर्ष या उससे अधिक आयु के सभी पंजीकृत मतदाता होते हैं।\n(ii) ग्राम पंचायत का सचिव (Secretary) गाँव के लोगों द्वारा सीधे वोट देकर चुना जाता है।\n(iii) ग्राम सभा, ग्राम पंचायत के कार्यों की समीक्षा करती है और धन के दुरुपयोग को रोकने में महत्वपूर्ण भूमिका निभाती है।',
    questionEn:
      'Examine the following statements regarding the Panchayati Raj system:\n(i) Members of the Gram Sabha are all registered voters aged 18 years or above living in that Panchayat area.\n(ii) The Secretary of the Gram Panchayat is directly elected by the villagers through voting.\n(iii) The Gram Sabha reviews the Gram Panchayat’s work and plays a crucial role in preventing misuse of funds.',
    optionsHi: [
      'केवल (i) और (ii)',
      'केवल (i) और (iii)',
      'केवल (ii) और (iii)',
      '(i), (ii) और (iii) सभी',
    ],
    optionsEn: [
      'Only (i) and (ii)',
      'Only (i) and (iii)',
      'Only (ii) and (iii)',
      'All (i), (ii), and (iii)',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 6 (पंचायती राज) के अनुसार ग्राम पंचायत का सचिव (Secretary) चुना नहीं जाता, बल्कि उसकी नियुक्ति सरकार द्वारा की जाती है [कथन (ii) असत्य]। उसका कार्य ग्राम सभा व ग्राम पंचायत की बैठक बुलाना व कार्यवाही का रिकॉर्ड रखना है। कथन (i) और (iii) पूर्णतः सत्य हैं।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_31',
    sectionId: 'sst',
    topicTag: 'Civics — Rural Land Administration (Patwari, Tehsildar) & Hindu Succession Act 2005',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    questionHi:
      'ग्रामीण प्रशासन और "हिंदू उत्तराधिकार (संशोधन) अधिनियम, 2005" के संदर्भ में निम्नलिखित कथनों का परीक्षण कीजिए:\n(i) ज़मीन नापने और उसका रिकॉर्ड (खसरा) अद्यतन रखने का प्राथमिक उत्तरदायित्व पटवारी (या लेखपाल/कानूनगो) का होता है, जिसकी निगरानी तहसीलदार करता है।\n(ii) तहसीलदार के दफ़्तर में ज़मीन से जुड़े विवादों की सुनवाई होती है और किसानों को जाति प्रमाण-पत्र व भूमि रिकॉर्ड की नकल आसानी से मिल जाती है।\n(iii) हिंदू उत्तराधिकार संशोधन अधिनियम, 2005 के तहत केवल पुत्रों को ही कृषि भूमि में उत्तराधिकार मिला है, पुत्रियों व माता को नहीं।',
    questionEn:
      'Examine the following statements regarding rural administration and the Hindu Succession (Amendment) Act, 2005:\n(i) Measuring land and maintaining updated land records (Khasra) is the primary duty of the Patwari (Lekhpal), supervised by the Tehsildar.\n(ii) The Tehsildar’s office hears land disputes and enables farmers to obtain copies of land records and caste certificates.\n(iii) Under the Hindu Succession Amendment Act, 2005, only sons—not daughters or mothers—receive a share in agricultural land.',
    optionsHi: [
      'केवल (i) और (ii)',
      'केवल (ii) और (iii)',
      'केवल (i) और (iii)',
      '(i), (ii) और (iii) सभी',
    ],
    optionsEn: [
      'Only (i) and (ii)',
      'Only (ii) and (iii)',
      'Only (i) and (iii)',
      'All (i), (ii), and (iii)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 6 (गाँव का प्रशासन) के अनुसार कथन (i) और (ii) पूर्णतः सत्य हैं। कथन (iii) असत्य है क्योंकि हिंदू उत्तराधिकार संशोधन अधिनियम, 2005 ने बेटों के साथ-साथ बेटियों और उनकी माँ को भी पैतृक व कृषि भूमि में बराबर का कानूनी हिस्सा (समान उत्तराधिकार) प्रदान किया है।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_32',
    sectionId: 'sst',
    topicTag: 'Civics — State Government Accountability',
    languageMode: 'bilingual',
    questionHi:
      'राज्य शासन प्रणाली में निम्नलिखित में से कौन-सा कथन संवैधानिक व्यवस्था के अनुरूप सबसे सटीक है?',
    questionEn:
      'Which statement about state government functioning is most accurate according to the constitutional framework?',
    optionsHi: [
      'मुख्यमंत्री और मंत्री केवल राज्यपाल के प्रति व्यक्तिगत रूप से उत्तरदायी होते हैं, विधानसभा के प्रति नहीं।',
      'कुछ विधायक मंत्री के रूप में दोहरी भूमिका निभाते हैं और कार्यपालिका विधानसभा के प्रति उत्तरदायी होती है।',
      'विपक्षी दल के निर्वाचित विधायकों को विधानसभा की बहस में मंत्रियों से प्रश्न पूछने का कोई अधिकार नहीं होता।',
      'प्रत्येक राज्य के राज्यपाल का चयन राज्य के सभी वयस्क नागरिकों द्वारा प्रत्यक्ष मतदान के माध्यम से होता है।',
    ],
    optionsEn: [
      'The Chief Minister and cabinet remain accountable solely to the Governor rather than the Assembly.',
      'Some MLAs hold dual roles as ministers, and the Executive remains accountable to the Legislative Assembly.',
      'Elected opposition MLAs have no constitutional right to question government policies in Assembly debates.',
      'Every State Governor is chosen directly by the state’s adult citizens through general public voting.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 7 (राज्य शासन कैसे काम करता है) के अनुसार संसदीय प्रणाली में मुख्यमंत्री व मंत्री विधायकों में से ही बनते हैं (दोहरी भूमिका) और मंत्रिपरिषद सामूहिक रूप से विधानसभा के प्रति उत्तरदायी होती है। राज्यपाल की नियुक्ति केंद्र सरकार (राष्ट्रपति) द्वारा की जाती है और विपक्षी विधायक बहस व प्रश्न पूछकर सरकार को जवाबदेह बनाते हैं।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_33',
    sectionId: 'sst',
    topicTag: 'Civics — Media Independence & Agenda Setting',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    questionHi:
      'लोकतंत्र में संचार माध्यमों (Media) के संदर्भ में अभिकथन (A) और कारण (R) पढ़िए:\nअभिकथन (A): वर्तमान में अधिकांश बड़े समाचार चैनल और अखबार पूर्णतः स्वतंत्र नहीं रह गए हैं।\nकारण (R): एक ओर सरकार द्वारा सेंसरशिप का प्रभाव हो सकता है, तो दूसरी ओर बड़े व्यापारिक प्रतिष्ठानों का स्वामित्व और विज्ञापनों से आय की निर्भरता मीडिया के "एजेंडा तय करने" (Agenda Setting) को प्रभावित करती है।',
    questionEn:
      'Read Assertion (A) and Reason (R) regarding media in a democracy:\nAssertion (A): Most major news channels and newspapers today are rarely completely independent.\nReason (R): Besides possible government censorship, ownership by large business houses and financial dependence on advertising strongly shape media’s "agenda setting."',
    optionsHi: [
      '(A) और (R) दोनों सत्य हैं तथा (R), (A) की सही व्याख्या है।',
      '(A) और (R) दोनों सत्य हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
      '(A) सत्य है, किंतु (R) असत्य है।',
      '(A) और (R) दोनों असत्य हैं।',
    ],
    optionsEn: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A).',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
      '(A) is true, but (R) is false.',
      'Both (A) and (R) are false.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 7 (संचार माध्यमों को समझना) स्पष्ट रूप से बताता है कि मीडिया की स्वतंत्रता केवल सरकारी सेंसरशिप से ही नहीं, बल्कि बड़े कॉर्पोरेट घरानों के स्वामित्व और विज्ञापन राजस्व की निर्भरता से भी सीमित होती है — जिससे गरीबों के मुद्दों (जैसे स्वच्छ पेयजल) के बजाय फैशन शो या कॉर्पोरेट हित की खबरें मुख्य एजेंडा बन जाती हैं।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_34',
    sectionId: 'sst',
    topicTag: 'Civics — Putting-Out System (Dadni) in Markets',
    languageMode: 'bilingual',
    questionHi:
      'NCERT की "बाज़ार में एक कमीज़" इकाई में वर्णित "दादन व्यवस्था" (Putting-Out System) में बुनकरों की स्थिति की सबसे सटीक व्याख्या क्या है?',
    questionEn:
      'In the "Putting-Out System" (Dadni) described in the NCERT chapter "A Shirt in the Market," which description of the weavers’ position is most accurate?',
    optionsHi: [
      'बुनकरों को सूत खरीदने व बिक्री की चिंता नहीं रहती, पर व्यापारियों पर निर्भरता बढ़कर मज़दूरी बहुत कम मिलती है।',
      'बुनकरों को वैश्विक बाज़ार में बिकने वाली कमीज़ के अंतिम खुदरा मूल्य का सत्तर प्रतिशत से अधिक लाभ मिलता है।',
      'व्यापारी केवल कच्चा सूत उधार देते हैं और तैयार कपड़ा कहीं भी किसी दाम पर बेचने का अधिकार बुनकर का होता है।',
      'दादन व्यवस्था में बुनकर सहकारी समितियाँ कच्चे माल पर एकाधिकार बनाकर छोटे बुनकरों का आर्थिक शोषण करती हैं।',
    ],
    optionsEn: [
      'Weavers avoid buying yarn or finding buyers, yet become reliant on merchants and earn very low wages.',
      'Weavers earn over seventy percent of the final retail price of shirts sold across global markets.',
      'Merchants only lend yarn while weavers keep full freedom to sell finished cloth anywhere at any price.',
      'Weavers’ cooperatives monopolize raw yarn in this system and financially exploit small rural weavers.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 7 (बाज़ार में एक कमीज़) के अनुसार दादन व्यवस्था में व्यापारी बुनकरों को सूत देता है और तैयार कपड़ा ले लेता है। यद्यपि बुनकरों को सूत खरीदने व बाज़ार खोजने से राहत मिलती है, लेकिन उन्हें कपड़ों के वास्तविक मूल्य की जानकारी नहीं होती और व्यापारी बहुत कम मज़दूरी देते हैं। बुनकर सहकारी समितियाँ इसी निर्भरता को कम करने का उपाय हैं।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_35',
    sectionId: 'sst',
    topicTag: 'Civics — Key Features of Indian Constitution Matching',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    questionHi:
      'भारतीय संविधान के मुख्य लक्षणों और उनके लोकतांत्रिक उद्देश्य का सही मिलान कीजिए:\n(A) संघवाद (Federalism) — (1) किसी एक अंग द्वारा सत्ता के दुरुपयोग को रोकने हेतु विधायिका, कार्यपालिका व न्यायपालिका में शक्ति का बँटवारा\n(B) शक्तियों का बँटवारा (Separation of Powers) — (2) देश में एक से अधिक स्तर की सरकारें (केंद्र, राज्य, पंचायती राज)\n(C) मौलिक अधिकार — (3) राज्य की मनमानी व निरंकुश सत्ता के प्रयोग से नागरिकों की रक्षा ("संविधान की अंतरात्मा")\n(D) संसदीय शासन पद्धति — (4) सार्वभौमिक वयस्क मताधिकार द्वारा चुने गए प्रतिनिधियों के प्रति सरकार की जवाबदेही',
    questionEn:
      'Match key features of the Indian Constitution with their democratic rationale:\n(A) Federalism — (1) Dividing power across Legislature, Executive & Judiciary to prevent misuse by any single organ\n(B) Separation of Powers — (2) Existence of more than one level of government (Centre, State, Panchayati Raj)\n(C) Fundamental Rights — (3) Protecting citizens against arbitrary/absolute exercise of state power ("Conscience of the Constitution")\n(D) Parliamentary Form — (4) Universal adult suffrage and accountability of representatives to the people',
    optionsHi: [
      'A-2, B-1, C-3, D-4',
      'A-1, B-2, C-3, D-4',
      'A-2, B-3, C-1, D-4',
      'A-4, B-1, C-3, D-2',
    ],
    optionsEn: [
      'A-2, B-1, C-3, D-4',
      'A-1, B-2, C-3, D-4',
      'A-2, B-3, C-1, D-4',
      'A-4, B-1, C-3, D-2',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 8 (भारतीय संविधान) के अनुसार: संघवाद = बहु-स्तरीय सरकारें (A-2); शक्तियों का बँटवारा = विधायिका, कार्यपालिका, न्यायपालिका के बीच नियंत्रण व संतुलन (B-1); मौलिक अधिकार = "संविधान की अंतरात्मा" (C-3); तथा संसदीय शासन = सार्वभौमिक वयस्क मताधिकार व जवाबदेह प्रतिनिधि (D-4)।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_36',
    sectionId: 'sst',
    topicTag: 'Civics — Indian Secularism vs US Secularism',
    languageMode: 'bilingual',
    questionHi:
      'भारतीय धर्मनिरपेक्षता (Indian Secularism) और संयुक्त राज्य अमेरिका की धर्मनिरपेक्षता के बीच सबसे प्रमुख संवैधानिक अंतर क्या है?',
    questionEn:
      'What is the most significant constitutional difference between Indian secularism and American (US) secularism?',
    optionsHi: [
      'अमेरिका में राज्य धार्मिक मामलों में सक्रिय सुधार करता है, जबकि भारत में राज्य व धर्म का कठोर अलगाव है।',
      'अमेरिका में राज्य व धर्म का कठोर अलगाव है, जबकि भारतीय राज्य छुआछूत मिटाने हेतु सैद्धांतिक हस्तक्षेप करता है।',
      'भारतीय धर्मनिरपेक्षता में संविधान द्वारा केवल एक बहुसंख्यक धर्म को आधिकारिक राज्य-संरक्षण प्रदान किया गया है।',
      'अमेरिका के सभी सरकारी विद्यालयों में धार्मिक शिक्षा अनिवार्य रखी गई है, जबकि भारत में यह पूर्णतः वर्जित है।',
    ],
    optionsEn: [
      'The US state actively reforms religious customs, whereas India maintains strict state-religion separation.',
      'The US enforces strict separation, whereas India allows constitutional intervention like banning untouchability.',
      'Indian secularism grants official constitutional status and protection exclusively to one majority religion.',
      'Religious instruction is compulsory across US public schools, whereas India strictly bans minority schools.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 (धर्मनिरपेक्षता की समझ) के अनुसार अमेरिकी संविधान में राज्य व धर्म का "कठोर पृथक्करण" है। इसके विपरीत भारतीय धर्मनिरपेक्षता में राज्य धर्म से सैद्धांतिक दूरी रखते हुए भी समानता व गरिमा के संवैधानिक मूल्यों हेतु हस्तक्षेप (जैसे छुआछूत पर रोक) और अहस्तक्षेप/सहायता (जैसे सिखों को पगड़ी हेतु हेलमेट नियम में छूट) दोनों रणनीतियाँ अपनाता है।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_37',
    sectionId: 'sst',
    topicTag: 'Civics — Parliament & Law-Making by Citizens',
    languageMode: 'bilingual',
    questionHi:
      'घरेलू हिंसा से महिला संरक्षण अधिनियम (2005) के बनने की प्रक्रिया लोकतंत्र में कानून-निर्माण के किस महत्वपूर्ण पहलू को उजागर करती है?',
    questionEn:
      'The making of the Protection of Women from Domestic Violence Act (2005) highlights which crucial aspect of law-making in a democracy?',
    optionsHi: [
      'कानून केवल संसद के बंद कमरों में बनते हैं और सामान्य नागरिकों की उसमें कोई सक्रिय भूमिका नहीं होती।',
      'नागरिकों, महिला समूहों, जन-सुनवाइयों और संसदीय समितियों की सहभागिता से न्यायसंगत कानून बनते हैं।',
      'यह कानून केवल सर्वोच्च न्यायालय के एक आदेश से बिना किसी संसदीय बहस के सीधे लागू कर दिया गया था।',
      'एक बार संसद में विधेयक पेश होने के बाद जनता या संगठनों को उस पर सुझाव देने का अधिकार नहीं होता।',
    ],
    optionsEn: [
      'Laws are drafted solely behind closed parliamentary doors without any active role from ordinary citizens.',
      'Participation of citizens, women’s groups, public hearings, and parliamentary committees shapes just laws.',
      'This statute entered force purely through a Supreme Court order without any parliamentary deliberation.',
      'Once a bill is introduced in Parliament, neither citizens nor civil groups may submit recommendations.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 (कानूनों की समझ) में घरेलू हिंसा अधिनियम 2005 की पूरी यात्रा (1990 के दशक की जन-सुनवाइयों, लॉयर्स कलेक्टिव द्वारा मसौदा, 2002 के अपूर्ण विधेयक का विरोध, संसदीय स्थायी समिति की सिफारिशें और 2005 में पारित कानून) यह दर्शाती है कि लोकतंत्र में कानून बनाने में नागरिकों की आवाज़ निर्णायक होती है।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_38',
    sectionId: 'sst',
    topicTag: 'Civics — Independent Judiciary & PIL',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    questionHi:
      'भारतीय न्यायपालिका और जनहित याचिका (PIL) के संदर्भ में सही कथनों की पहचान कीजिए:\n(i) भारत में एकीकृत न्यायिक व्यवस्था (Integrated Judicial System) है, जिसका अर्थ है कि ऊपरी अदालतों के फैसले निचली सभी अदालतों को मानने होते हैं।\n(ii) 1980 के दशक में सर्वोच्च न्यायालय द्वारा प्रारंभ की गई जनहित याचिका (PIL) ने गरीब व वंचित वर्गों तक न्याय की पहुँच आसान बनाई — यहाँ तक कि न्यायालय को भेजे गए एक पत्र या तार को भी PIL माना गया।\n(iii) न्यायपालिका को मौलिक अधिकारों के उल्लंघन पर संसद द्वारा पारित किसी कानून को रद्द करने (न्यायिक समीक्षा) का अधिकार नहीं है।',
    questionEn:
      'Identify the correct statements regarding the Indian Judiciary and Public Interest Litigation (PIL):\n(i) India has an integrated judicial system, meaning decisions made by higher courts are binding on lower courts.\n(ii) Introduced by the Supreme Court in the 1980s, PIL expanded access to justice for poor and marginalized groups — even a letter or telegram addressed to the court was treated as a PIL.\n(iii) The Judiciary has no power of Judicial Review to strike down parliamentary laws that violate Fundamental Rights.',
    optionsHi: [
      'केवल (i) और (ii)',
      'केवल (ii) और (iii)',
      'केवल (i) और (iii)',
      '(i), (ii) और (iii) सभी',
    ],
    optionsEn: [
      'Only (i) and (ii)',
      'Only (ii) and (iii)',
      'Only (i) and (iii)',
      'All (i), (ii), and (iii)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 8 (न्यायपालिका) के अनुसार कथन (i) और (ii) पूर्णतः सत्य हैं (मध्याह्न भोजन योजना भी PIL के माध्यम से सुदृढ़ हुई)। कथन (iii) असत्य है क्योंकि भारतीय न्यायपालिका को "न्यायिक समीक्षा" (Judicial Review) का अधिकार प्राप्त है, जिसके तहत वह संविधान के मूल ढाँचे या मौलिक अधिकारों के विरुद्ध कानूनों को रद्द कर सकती है।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_39',
    sectionId: 'sst',
    topicTag: 'Civics — Criminal Justice System Roles',
    languageMode: 'bilingual',
    questionHi:
      'भारतीय आपराधिक न्याय प्रणाली (Criminal Justice System) में चार प्रमुख भूमिकाओं (पुलिस, सरकारी वकील, बचाव पक्ष का वकील और न्यायाधीश) के संबंध में कौन-सा कथन संवैधानिक रूप से गलत है?',
    questionEn:
      'Regarding the four key roles in the Indian Criminal Justice System (Police, Public Prosecutor, Defence Lawyer, Judge), which statement is constitutionally INCORRECT?',
    optionsHi: [
      'पुलिस का कार्य अपराध की जाँच करना और पर्याप्त साक्ष्य मिलने पर न्यायालय में आरोप-पत्र (Chargesheet) दायर करना है; किसी को दोषी या निर्दोष तय करना पुलिस का काम नहीं है।',
      'संविधान के अनुच्छेद 22 के अनुसार पुलिस हिरासत में दिया गया इकबालिया बयान (Confession) आरोपी के विरुद्ध न्यायालय में पर्याप्त सबूत के रूप में मान्य होता है।',
      'सरकारी वकील (Public Prosecutor) राज्य का प्रतिनिधित्व करता है और उसका कर्तव्य निष्पक्ष रूप से न्यायालय के समक्ष सभी तथ्य व साक्ष्य प्रस्तुत करना है।',
      'संविधान के अनुच्छेद 39A के तहत राज्य का कर्तव्य है कि वह गरीब या असमर्थ आरोपी को निःशुल्क कानूनी सहायता (वकील) उपलब्ध कराए।',
    ],
    optionsEn: [
      'The police’s role is to investigate crimes and file a chargesheet if evidence exists; deciding guilt or innocence is not the police’s job.',
      'Under Article 22, a confession made in police custody is admissible as sufficient evidence against the accused in court.',
      'The Public Prosecutor represents the state and has a duty to act impartially, placing all full facts and evidence before the court.',
      'Under Article 39A, the state has a duty to provide free legal aid (a lawyer) to an accused unable to engage one due to poverty.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 (हमारी आपराधिक न्याय प्रणाली) और अनुच्छेद 22 के स्पष्ट संवैधानिक प्रावधान के अनुसार पुलिस हिरासत में दिया गया इकबालिया बयान (Confession) आरोपी के विरुद्ध सबूत के तौर पर इस्तेमाल नहीं किया जा सकता (ताकि यातना या दबाव से जबरन कबूलनामा न कराया जा सके)। अतः विकल्प (2) गलत है।',
    ...TAG_C,
  },
  {
    id: 'hard4_sst_40',
    sectionId: 'sst',
    topicTag: 'Civics — Social Justice, Marginalization & Article 21',
    languageMode: 'bilingual',
    questionHi:
      'संवैधानिक संरक्षण और जनसुविधाओं के संदर्भ में निम्नलिखित में से कौन-सा कथन सही है?',
    questionEn:
      'Which statement regarding constitutional safeguards for marginalized groups and public facilities is correct?',
    optionsHi: [
      'अनुच्छेद 17 अस्पृश्यता समाप्त करता है और न्यायालय ने स्वच्छ पेयजल को अनुच्छेद 21 का हिस्सा माना है।',
      'अनुसूचित जाति एवं जनजाति अत्याचार निवारण अधिनियम 1989 केवल ग्रामीण क्षेत्रों के भूमि विवादों तक सीमित है।',
      'भारतीय संविधान का अनुच्छेद 15 केवल आर्थिक रूप से संपन्न नागरिकों को ही भेदभाव से सुरक्षा प्रदान करता है।',
      'स्वच्छ जल व स्वास्थ्य जैसी जनसुविधाएँ निजी लाभ-केंद्रित कंपनियों को सौंपना समान पहुँच की गारंटी देता है।',
    ],
    optionsEn: [
      'Article 17 abolishes untouchability, and courts recognize safe water as part of Article 21.',
      'The SC/ST Prevention of Atrocities Act 1989 applies exclusively to rural agricultural land disputes.',
      'Article 15 of the Constitution safeguards only economically affluent citizens against public discrimination.',
      'Handing public facilities like safe water to profit-seeking private firms guarantees equal access.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 8 (हाशियाकरण से निपटना एवं जनसुविधाएँ) के अनुसार: अनुच्छेद 17 छुआछूत को दंडनीय अपराध घोषित करता है, और सर्वोच्च न्यायालय ने सुभाष कुमार बनाम बिहार राज्य तथा अन्य मामलों में स्वच्छ जल व स्वच्छ पर्यावरण को अनुच्छेद 21 (जीवन के अधिकार) का मौलिक हिस्सा माना है। जनसुविधाएँ मुनाफ़े के लिए नहीं बल्कि सभी की समान पहुँच हेतु सरकार की प्राथमिक ज़िम्मेदारी हैं।',
    ...TAG_C,
  },

  // ======================== SST PEDAGOGY (20 Qs · Q71–Q90) ========================
  {
    id: 'hard4_sst_41',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Handling Sensitive & Controversial Social Issues in Class',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 8 की सामाजिक विज्ञान कक्षा में "जातिगत भेदभाव या सामुदायिक विस्थापन" जैसे संवेदनशील व समकालीन सामाजिक मुद्दे पर चर्चा करते समय एक शिक्षक की सबसे परिपक्व शिक्षाशास्त्रीय रणनीति क्या होनी चाहिए?',
    questionEn:
      'When addressing sensitive contemporary social issues such as caste discrimination or community displacement in a Class 8 Social Science classroom, what is the teacher’s most mature pedagogical strategy?',
    optionsHi: [
      'कक्षा में विवाद से बचने हेतु अध्याय छोड़कर छात्रों से केवल परीक्षा-उपयोगी परिभाषाएँ रटने को कहना।',
      'गरिमा व समता के संवैधानिक मूल्यों पर सुरक्षित संवाद मंच देकर साक्ष्यों व विविध मतों की जाँच कराना।',
      'केवल एक ही सामाजिक पक्ष का खुलकर समर्थन करके असहमत विचार रखने वाले विद्यार्थियों को चुप करा देना।',
      'किसी वंचित समुदाय के विद्यार्थी को पूरी कक्षा के सामने व्यक्तिगत उदाहरण के रूप में खड़ा करवाना।',
    ],
    optionsEn: [
      'Skipping the chapter to avoid conflict and asking students to memorize only exam definitions.',
      'Using constitutional values of dignity and equality to guide safe, evidence-based dialogue.',
      'Endorsing only one social perspective openly while silencing any students who hold differing views.',
      'Singling out a student from a marginalized community as a personal example before the whole class.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'सामाजिक विज्ञान शिक्षाशास्त्र के अनुसार संवेदनशील मुद्दों से बचना ("Avoidance") लोकतांत्रिक चेतना को कुंठित करता है, जबकि किसी छात्र को चिह्नित करना उसकी गरिमा का हनन है। सर्वश्रेष्ठ रणनीति यह है कि शिक्षक संवैधानिक मूल्यों (समानता, बंधुत्व, न्याय) के ढाँचे में प्रमाण-आधारित व संवेदनशील बहु-परिप्रेक्ष्य संवाद संचालित करे।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_42',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Primary vs Secondary Sources',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 8 में "1857 का विद्रोह" पढ़ाते समय एक शिक्षिका चार शिक्षण संसाधन लाती है। इनमें से कौन-सा युग्म "प्राथमिक स्रोतों" (Primary Sources) का सही प्रतिनिधित्व करता है?',
    questionEn:
      'While teaching the "Revolt of 1857" in Class 8, a teacher brings four resources. Which pair accurately represents "Primary Sources"?',
    optionsHi: [
      '1857 पर 2020 में प्रकाशित आधुनिक इतिहास की पाठ्यपुस्तक और ऑनलाइन विश्वकोश विकिपीडिया का लेख',
      '1857 में एक सिपाही द्वारा परिवार को लिखा मूल पत्र और उस वर्ष प्रकाशित तत्कालीन समाचार-पत्र प्रति',
      '1857 की घटनाओं पर आधारित आधुनिक ऐतिहासिक फ़िल्म और परीक्षा हेतु तैयार कोचिंग नोट्स पुस्तिका',
      'शिक्षक द्वारा कक्षा हेतु बनाई गई प्रमुख घटनाओं की समय-रेखा और आधुनिक संदर्भ विश्वकोश की प्रविष्टि',
    ],
    optionsEn: [
      'A modern history textbook published in 2020 on 1857 and an online Wikipedia overview article',
      'An original 1857 letter written by a sepoy to family and a newspaper printed during 1857',
      'A modern historical feature film on 1857 events and a printed exam-coaching summary booklet',
      'A chronological timeline prepared by the teacher and a modern reference encyclopedia entry',
    ],
    correctIndex: 1,
    wikhyaHi:
      '"प्राथमिक स्रोत" (Primary Sources) वे प्रत्यक्ष और समकालीन साक्ष्य होते हैं जो उस ऐतिहासिक घटना के समय ही रचे गए हों — जैसे तत्कालीन पत्र, डायरी, सरकारी फरमान, सिक्के, शिलालेख या उस काल के अखबार। पाठ्यपुस्तकें, आधुनिक इतिहासकारों की किताबें और विश्वकोश "द्वितीयक स्रोत" (Secondary Sources) हैं।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_43',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Teaching Sensitive & Controversial Issues',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 7 में "लैंगिक असमानता" या "जातिगत भेदभाव" जैसे संवेदनशील सामाजिक विषयों को पढ़ाते समय एक सामाजिक विज्ञान शिक्षक के लिए सबसे उचित शिक्षाशास्त्रीय दृष्टिकोण क्या है?',
    questionEn:
      'When teaching sensitive social issues like "gender inequality" or "caste discrimination" in Class 7, what is the most appropriate pedagogical stance for a Social Science teacher?',
    optionsHi: [
      'संवेदनशील अध्यायों को पूरी तरह छोड़ देना ताकि कक्षा में किसी प्रकार की असहज चर्चा उत्पन्न न हो।',
      'समानता व न्याय के संवैधानिक ढाँचे में सुरक्षित संवाद, बहुल दृष्टिकोण और साक्ष्य-आधारित चिंतन बढ़ाना।',
      'अपनी व्यक्तिगत राजनीतिक राय विद्यार्थियों पर थोपना और असहमति जताने वाले छात्रों को चुप करा देना।',
      'केवल अध्याय के पीछे दिए गए अभ्यास-प्रश्नोत्तर लिखवाकर बिना किसी सार्थक चर्चा के आगे बढ़ जाना।',
    ],
    optionsEn: [
      'Skipping sensitive chapters completely so no uncomfortable classroom conversation ever takes place.',
      'Guiding safe dialogue rooted in constitutional equality, multiple views, and evidence-based reflection.',
      'Imposing personal political opinions on students while immediately silencing all dissenting voices.',
      'Dictating textbook back-exercise answers verbatim and moving ahead without any reflective discussion.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'सामाजिक विज्ञान के संवेदनशील मुद्दों से बचना नहीं चाहिए; बल्कि शिक्षक को गरिमा, समानता और न्याय के संवैधानिक मूल्यों को आधार बनाकर एक सुरक्षित व सम्मानजनक कक्षा-संवाद का संचालन करना चाहिए, जहाँ विद्यार्थी पूर्वाग्रहों पर साक्ष्य व तर्क से विचार कर सकें।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_44',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Developing Map & Spatial Skills',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 6 के विद्यार्थियों में "मानचित्र कौशल" (Map Skills) और स्थानिक चिंतन (Spatial Thinking) विकसित करने की सबसे प्रभावी प्रारंभिक गतिविधि कौन-सी होगी?',
    questionEn:
      'Which introductory activity is most effective for developing "Map Skills" and spatial thinking among Class 6 students?',
    optionsHi: [
      'विश्व के सभी एक सौ पचानवे देशों और उनकी राजधानियों की विस्तृत सूची कंठस्थ करवाना।',
      'कक्षा या घर से विद्यालय मार्ग का नक्शा बनवाकर दिशा, दूरी और स्वयं के प्रतीक अंकित करवाना।',
      'मानचित्र पर केवल शिक्षक द्वारा बिंदुओं को चिह्नित करना और छात्रों से बिना समझे रंग भरवाना।',
      'अक्षांश और देशांतर के जटिल त्रिकोणमितीय सूत्र श्यामपट्ट पर हल करवाकर कॉपी में उतरवाना।',
    ],
    optionsEn: [
      'Having students memorize an alphabetical list of all 195 world nations and capital cities.',
      'Having students sketch their classroom or school route with direction, distance, and custom symbols.',
      'Having the teacher mark map points while students shade colored regions without interpretation.',
      'Solving advanced trigonometric formulas of latitude and longitude on the blackboard for copying.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'मानचित्र कौशल रटने से नहीं, बल्कि परिचित परिवेश (कक्षा या घर से विद्यालय का मार्ग) को द्वि-आयामी आरेख में बदलने से विकसित होता है। इससे छात्र "पैमाना" (Scale), "दिशा" (Direction) और "रूढ़ प्रतीक" (Conventional Symbols) का अर्थ प्रत्यक्ष अनुभव से समझते हैं ("ज्ञात से अज्ञात की ओर")।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_45',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Field Visit Planning',
    languageMode: 'bilingual',
    questionHi:
      'एक सामाजिक विज्ञान शिक्षक कक्षा 7 के छात्रों को स्थानीय साप्ताहिक बाज़ार (Weekly Market) के शैक्षणिक भ्रमण पर ले जाना चाहता है। इस क्षेत्र-भ्रमण को केवल सैर-सपाटे के बजाय सार्थक अधिगम अनुभव बनाने के लिए क्या सर्वाधिक आवश्यक है?',
    questionEn:
      'A Social Science teacher plans a field visit to a local weekly market for Class 7. What is most essential to make it a meaningful learning experience rather than a casual outing?',
    optionsHi: [
      'बिना किसी पूर्व-योजना के छात्रों को स्वतंत्र रूप से घूमने देना और बाद में कोई चर्चा न करना।',
      'भ्रमण से पहले अवलोकन-प्रश्न तैयार करना, साक्ष्य नोट करना और कक्षा में लौटकर सामूहिक विश्लेषण करना।',
      'भ्रमण से लौटते ही केवल सभी स्थानीय दुकानदारों के नामों और वस्तुओं की शुद्ध वर्तनी परीक्षा लेना।',
      'अनुशासन के नाम पर विद्यार्थियों को किसी भी स्थानीय दुकानदार से बात करने से सख्ती से रोकना।',
    ],
    optionsEn: [
      'Letting students wander freely without advance planning or any structured post-visit debriefing.',
      'Co-designing observation questions beforehand, recording field notes, and analyzing findings in class.',
      'Conducting a quick spelling test of local shopkeepers’ names and products immediately afterward.',
      'Strictly forbidding students from interviewing or speaking with any vendors during the market visit.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'एक सफल शैक्षणिक क्षेत्र-भ्रमण (Field Trip) के तीन अनिवार्य चरण होते हैं: (1) पूर्व-तैयारी (उद्देश्य व अवलोकन प्रश्नावली तय करना), (2) सक्रिय क्षेत्र-अवलोकन व साक्षात्कार, और (3) कक्षा में अनुवर्ती चर्चा व संश्लेषण। इसके बिना क्षेत्र-भ्रमण का शैक्षणिक उद्देश्य अधूरा रह जाता है।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_46',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Mock Parliament & Role-Play',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 8 में "संसद कैसे कानून बनाती है" विषय पर "युवा संसद" (Mock Parliament) के आयोजन का सबसे बड़ा शिक्षाशास्त्रीय मूल्य क्या है?',
    questionEn:
      'What is the highest pedagogical value of organizing a "Mock Parliament" in Class 8 for the topic "How Parliament Makes Laws"?',
    optionsHi: [
      'इससे छात्रों को अंतर-विद्यालयी भाषण प्रतियोगिता में पुरस्कार व ट्रॉफी जीतने का सीधा अभ्यास मिलता है।',
      'छात्र प्रश्नकाल, विधेयक पर बहस, सत्ता-विपक्ष की भूमिका और लोकतांत्रिक जवाबदेही का जीवंत अनुभव करते हैं।',
      'इससे शिक्षक को कक्षा में पूरा संसदीय अध्याय विस्तार से पढ़ाने और नोट्स बनवाने की मेहनत नहीं करनी पड़ती।',
      'इससे विद्यार्थियों को भारतीय संविधान के सभी तीन सौ पचानवे अनुच्छेद और संशोधन शब्दशः याद हो जाते हैं।',
    ],
    optionsEn: [
      'It trains students directly to win trophies and medals in inter-school elocution competitions.',
      'Students directly experience Question Hour, legislative debate, ruling-opposition roles, and accountability.',
      'It relieves the teacher from explaining the parliamentary chapter and checking student notebooks.',
      'It helps students memorize all 395 Indian constitutional articles and amendments word for word.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'अनुकरणीय भूमिका-निर्वाह (Role-Play / Mock Parliament) अमूर्त राजनीतिक प्रक्रियाओं को मूर्त अनुभव में बदल देता है। छात्र प्रश्नकाल, बहस, असहमति के सम्मान और विधायी जवाबदेही को केवल पढ़ते नहीं बल्कि जीकर समझते हैं।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_47',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Concept Mapping in Geography',
    languageMode: 'bilingual',
    questionHi:
      'भूगोल शिक्षण में "संकल्पना मानचित्रण" (Concept Mapping) का उपयोग करते समय जब विद्यार्थी "हिमालय की स्थिति → मानसूनी पवनों का अवरोध → पर्वतीय वर्षा → उत्तरी मैदान की उपजाऊ नदियाँ → सघन जनसंख्या" को परस्पर जोड़ते हैं, तो वे मुख्यतः किस कौशल का अभ्यास कर रहे हैं?',
    questionEn:
      'When students build a concept map linking "Location of Himalayas → Obstruction of Monsoon Winds → Orographic Rainfall → Fertile Northern Rivers → Dense Population," which cognitive skill are they primarily practicing?',
    optionsHi: [
      'पृथक भौगोलिक तथ्यों का रेखीय व यांत्रिक कंठस्थीकरण',
      'भौगोलिक कारण-परिणाम संबंधों और अंतर्संबंधित प्रणालियों का संश्लेषण',
      'केवल सुंदर रेखाचित्र बनाने की चित्रकला और सौंदर्यबोध दक्षता',
      'प्राचीन ऐतिहासिक घटनाओं के सटीक कालक्रम का क्रमिक निर्धारण',
    ],
    optionsEn: [
      'Linear rote memorization of isolated geographical facts',
      'Synthesizing geographic cause-effect links and interconnected systems',
      'Purely neat diagram drawing and decorative aesthetic skill',
      'Establishing chronological timelines of ancient historical events',
    ],
    correctIndex: 1,
    wikhyaHi:
      'संकल्पना मानचित्र (Concept Map — जोसेफ नोवाक) विभिन्न अवधारणाओं के बीच के तार्किक व कारण-परिणाम संबंधों को दृश्य रूप में प्रकट करता है। भूगोल में यह भौतिक कारकों (उच्चावच, जलवायु) और मानवीय जीवन (कृषि, जनसंख्या) के गहरे अंतर्संबंध को स्पष्ट करता है।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_48',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Interdisciplinary Approach',
    languageMode: 'bilingual',
    questionHi:
      'सामाजिक विज्ञान के शिक्षक ने "जल संकट" विषय को पढ़ाने के लिए निम्नलिखित चार पहलुओं को एकीकृत किया: (1) प्राचीन बावड़ियों का इतिहास, (2) भूजल स्तर व वर्षा वितरण, (3) पेयजल का निजीकरण व लागत, और (4) अनुच्छेद 21 के तहत जल का मौलिक अधिकार। यह दृष्टिकोण क्या कहलाता है?',
    questionEn:
      'To teach "Water Crisis," a Social Science teacher integrates: (1) history of traditional stepwells, (2) groundwater & rainfall distribution, (3) cost and privatization of water, and (4) Right to Water under Article 21. This approach is called:',
    optionsHi: [
      'खंडित विषय-केंद्रित शिक्षण उपागम',
      'अंतःविषयी एवं समेकित शिक्षण उपागम',
      'व्याख्यान-मात्र पारंपरिक शिक्षण उपागम',
      'यांत्रिक अभ्यास एवं पुनरावृत्ति उपागम',
    ],
    optionsEn: [
      'Compartmentalized Subject-Centered Approach',
      'Interdisciplinary and Integrated Approach',
      'Traditional Lecture-Only Teaching Approach',
      'Mechanical Drill and Repetition Approach',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCF 2005 और NCF-SE 2023 सामाजिक विज्ञान को इतिहास, भूगोल, अर्थशास्त्र और राजनीति विज्ञान के अलग-अलग बंद खाँचों में नहीं, बल्कि "अंतःविषयी उपागम" (Interdisciplinary Approach) के तहत वास्तविक सामाजिक समस्याओं से जोड़कर पढ़ाने की अनुशंसा करते हैं।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_49',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Critical Media Literacy',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 7 में "विज्ञापनों को समझना" पढ़ाते हुए शिक्षिका छात्रों से दो अलग-अलग ब्रांड के सौंदर्य क्रीम और दाल के विज्ञापनों की तुलना करवाती है और पूछती है — "ये विज्ञापन किन भावनाओं को भुना रहे हैं और कौन-से समूह इनमें अदृश्य हैं?" इस गतिविधि का मुख्य उद्देश्य क्या है?',
    questionEn:
      'While teaching "Understanding Advertising" in Class 7, a teacher asks students to compare two brand ads and reflect: "Which emotions are these ads exploiting, and which social groups remain invisible?" The primary aim is:',
    optionsHi: [
      'विद्यार्थियों को स्थानीय वस्तुओं की बजाय महँगे ब्रांडेड उत्पाद खरीदने के लिए प्रेरित करना।',
      'आलोचनात्मक मीडिया साक्षरता बढ़ाना ताकि छात्र विज्ञापनों के छिपे मूल्यों व असमानता को परख सकें।',
      'देश की प्रमुख विज्ञापन कंपनियों के वार्षिक राजस्व और शेयर बाज़ार मूल्य की गणना करवाना।',
      'केवल पाठ्यपुस्तक से हटकर हिंदी और अंग्रेज़ी भाषा के नए विशेषण शब्द याद करवाना।',
    ],
    optionsEn: [
      'Persuading students to prefer expensive branded consumer goods over local neighborhood products.',
      'Building critical media literacy so learners uncover hidden values and inequality in ads.',
      'Having students calculate annual revenues and stock-market valuations of major advertising firms.',
      'Teaching students to memorize lists of persuasive Hindi and English adjectives for grammar tests.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'आलोचनात्मक मीडिया साक्षरता (Critical Media Literacy) छात्रों को मीडिया संदेशों का निष्क्रिय उपभोक्ता बनने के बजाय यह विश्लेषण करने में सक्षम बनाती है कि विज्ञापन किस प्रकार व्यक्तिगत असुरक्षा, लैंगिक रूढ़ियों और ब्रांड-श्रेष्ठता की छवि गढ़कर छोटे उत्पादकों को हाशिए पर धकेलते हैं।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_50',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Historical Empathy & Context',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    questionHi:
      'इतिहास शिक्षण में "ऐतिहासिक समानुभूति" (Historical Empathy) के संदर्भ में अभिकथन (A) और कारण (R) पढ़िए:\nअभिकथन (A): इतिहास के विद्यार्थियों को अतीत के लोगों के निर्णयों को केवल आज के आधुनिक मानकों से आँककर तुरंत उपहास या निंदा नहीं करनी चाहिए।\nकारण (R): ऐतिहासिक समानुभूति का अर्थ अतीत के अन्यायों का समर्थन करना नहीं, बल्कि यह समझना है कि उस युग की सामाजिक, आर्थिक व वैचारिक परिस्थितियों ने लोगों के विकल्पों को कैसे आकार दिया।',
    questionEn:
      'Read Assertion (A) and Reason (R) on "Historical Empathy" in history teaching:\nAssertion (A): History students should not immediately mock or judge past people’s decisions solely by modern standards.\nReason (R): Historical empathy does not mean endorsing past injustices, but understanding how the social, economic, and ideological conditions of that era shaped people’s choices.',
    optionsHi: [
      '(A) और (R) दोनों सत्य हैं तथा (R), (A) की सही व्याख्या है।',
      '(A) और (R) दोनों सत्य हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
      '(A) सत्य है, किंतु (R) असत्य है।',
      '(A) और (R) दोनों असत्य हैं।',
    ],
    optionsEn: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A).',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
      '(A) is true, but (R) is false.',
      'Both (A) and (R) are false.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'इतिहास शिक्षण में "वर्तमानवाद" (Presentism — आज के मूल्यों से अतीत को सतही तौर पर आँकना) एक बड़ी त्रुटि है। "ऐतिहासिक समानुभूति" विद्यार्थियों को साक्ष्य के आधार पर उस कालखंड की परिस्थितियों व मानसिकता को समझने की गहरी अंतर्दृष्टि देती है, जबकि वे अन्यायपूर्ण प्रथाओं का आलोचनात्मक मूल्यांकन भी कर पाते हैं।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_51',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Project Method Sequence',
    languageMode: 'bilingual',
    questionHi:
      'सामाजिक विज्ञान शिक्षण में डब्ल्यू. एच. किलपैट्रिक की "प्रायोजना विधि" (Project Method) के चरणों का सबसे तार्किक और मानक क्रम कौन-सा है?',
    questionEn:
      'What is the most logical and standard sequence of steps in W. H. Kilpatrick’s "Project Method" for Social Science teaching?',
    optionsHi: [
      'मूल्यांकन → उद्देश्य चयन → क्रियान्वयन → योजना बनाना → परिस्थिति निर्माण',
      'परिस्थिति निर्माण → उद्देश्य चयन → योजना बनाना → क्रियान्वयन → मूल्यांकन व अभिलेखन',
      'शिक्षक द्वारा रिपोर्ट बाँटना → छात्र द्वारा नकल → सजावट → अंतिम ग्रेडिंग देना',
      'योजना बनाना → परिस्थिति निर्माण → अभिलेखन → क्रियान्वयन → उद्देश्य का चयन करना',
    ],
    optionsEn: [
      'Evaluating → Purposing → Executing → Planning → Providing a situation',
      'Providing situation → Purposing → Planning → Executing → Evaluating & recording',
      'Distributing teacher’s report → Copying neatly → Decorating → Final grading',
      'Planning → Providing situation → Recording → Executing → Choosing a purpose',
    ],
    correctIndex: 1,
    wikhyaHi:
      'जॉन डीवी के प्रयोजनवाद पर आधारित किलपैट्रिक की प्रोजेक्ट विधि के छह क्रमिक सोपान हैं: (1) परिस्थिति प्रदान करना, (2) उद्देश्य/प्रोजेक्ट का चयन, (3) योजना निर्माण, (4) क्रियान्वयन (Execution), (5) मूल्यांकन (Evaluation), और (6) अभिलेखन (Recording)।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_52',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Role of Fictionalized Case Studies in NCERT',
    languageMode: 'bilingual',
    questionHi:
      'NCERT की सामाजिक एवं राजनीतिक जीवन की पुस्तकों में कांता (घरेलू कामगार), हकीम शेख (सार्वजनिक स्वास्थ्य) और स्वप्ना (छोटी कपास किसान) जैसी कथात्मक केस-स्टडीज़ (Case Studies) क्यों शामिल की गई हैं?',
    questionEn:
      'Why do NCERT Social and Political Life textbooks include narrative case studies such as Kanta (domestic worker), Hakim Sheik (public healthcare), and Swapna (small cotton farmer)?',
    optionsHi: [
      'ताकि पाठ्यपुस्तक के पन्नों की संख्या बढ़ाकर उसे केवल मनोरंजक कहानी की किताब जैसा बनाया जा सके।',
      'क्योंकि जीवंत कथात्मक उदाहरण अमूर्त संवैधानिक व आर्थिक अवधारणाओं को मूर्त व चिंतनयोग्य बनाते हैं।',
      'ताकि विद्यार्थी इन काल्पनिक पात्रों के नाम, गाँव और पारिवारिक पते वार्षिक परीक्षा में रटकर लिख सकें।',
      'क्योंकि उच्च प्राथमिक स्तर की पाठ्यचर्या में संवैधानिक प्रावधानों का कोई प्रत्यक्ष उल्लेख नहीं होता।',
    ],
    optionsEn: [
      'To expand textbook page length and turn it into an entertaining storybook for light reading.',
      'Because realistic cases make abstract constitutional and economic ideas concrete and thought-provoking.',
      'So students can memorize these fictional characters’ names and villages for final examinations.',
      'Because actual constitutional provisions are omitted completely at the upper primary school level.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT स्पष्ट निर्देश देती है कि इन कथात्मक केस-स्टडीज़ को रटने के लिए नहीं, बल्कि अमूर्त अवधारणाओं को मूर्त मानवीय अनुभवों से जोड़ने, समानुभूति जगाने और कक्षा में तर्कपूर्ण बहस शुरू करने हेतु शामिल किया गया है।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_53',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Open-Book Assessment Purpose',
    languageMode: 'bilingual',
    questionHi:
      'सामाजिक विज्ञान में "खुली पुस्तक मूल्यांकन" (Open-Book Examination) आयोजित करने का सबसे सार्थक शैक्षणिक उद्देश्य क्या है?',
    questionEn:
      'What is the most meaningful educational purpose of conducting an "Open-Book Examination" in Social Science?',
    optionsHi: [
      'विद्यार्थियों को पाठ्यपुस्तक के अनुच्छेद ज्यों के त्यों उत्तर-पुस्तिका में उतारने का आसान अवसर देना।',
      'रटने का दबाव हटाकर स्रोत-व्याख्या, विश्लेषण और नई परिस्थिति में अवधारणा लागू करने का आकलन करना।',
      'कमज़ोर विद्यार्थियों को बिना अवधारणा समझे केवल किताब देखकर उच्च अंक प्राप्त करने में मदद करना।',
      'नए रचनात्मक प्रश्न-पत्र तैयार करने और उत्तर जाँचने में सामाजिक विज्ञान शिक्षक का समय बचाना।',
    ],
    optionsEn: [
      'Giving students an easy chance to copy textbook paragraphs verbatim onto their answer sheets.',
      'Removing rote pressure to assess source interpretation, analysis, and applying concepts anew.',
      'Helping struggling learners obtain high examination scores without comprehending the subject matter.',
      'Saving teachers’ time and effort when drafting fresh test questions and grading scripts.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCF 2005 के अनुसार खुली पुस्तक परीक्षा (Open-Book Test) रटने की प्रवृत्ति को तोड़ती है। इसमें सीधे तथ्य नहीं पूछे जाते, बल्कि ऐसे अनुप्रयोग व विश्लेषण आधारित प्रश्न होते हैं जहाँ छात्र पुस्तक से संदर्भ लेकर तर्कसंगत उत्तर गढ़ते हैं।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_54',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Formative vs Summative Assessment',
    languageMode: 'bilingual',
    questionHi:
      'सामाजिक विज्ञान कक्षा में निम्नलिखित में से कौन-सी गतिविधि "रचनात्मक आकलन" (Formative Assessment) का सबसे उपयुक्त उदाहरण है?',
    questionEn:
      'Which classroom activity is the most appropriate example of "Formative Assessment" in Social Science?',
    optionsHi: [
      'सत्र के अंत में सौ अंकों की वार्षिक लिखित परीक्षा लेकर विद्यार्थियों को पास या फेल घोषित करना।',
      'इकाई के दौरान समूह वाद-विवाद का अवलोकन कर भ्रांतियाँ दूर करने हेतु तत्काल वर्णनात्मक प्रतिपुष्टि देना।',
      'जिला स्तर पर सभी विद्यालयों के छात्रों के अंतिम अंकों की तुलनात्मक योग्यता रैंक सूची जारी करना।',
      'पूरा पाठ्यक्रम समाप्त होने के बाद केवल वस्तुनिष्ठ बहुविकल्पीय परीक्षा के आधार पर प्रमाण-पत्र देना।',
    ],
    optionsEn: [
      'Conducting a hundred-mark year-end written exam to declare final pass or fail promotion.',
      'Observing a mid-unit group debate and offering immediate descriptive feedback to clear misconceptions.',
      'Publishing a district-wide comparative merit ranking list of every school’s final scores.',
      'Issuing course certificates solely from a single end-of-term multiple-choice objective test.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'रचनात्मक आकलन (Formative Assessment — Assessment FOR Learning) शिक्षण-अधिगम प्रक्रिया के दौरान निरंतर चलता है और इसका उद्देश्य ग्रेडिंग/रैंकिंग नहीं, बल्कि विद्यार्थियों की समझ की कमियों को पहचानकर शिक्षण व सीखने में तत्काल सुधार करना होता है।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_55',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Bloom’s Taxonomy Higher-Order Question',
    languageMode: 'bilingual',
    questionHi:
      'संशोधित ब्लूम वर्गिकी (Revised Bloom’s Taxonomy) के अनुसार निम्नलिखित सामाजिक विज्ञान प्रश्नों में से कौन-सा प्रश्न "मूल्यांकन" (Evaluating) स्तर के चिंतन का आकलन करता है?',
    questionEn:
      'According to Revised Bloom’s Taxonomy, which of the following Social Science questions assesses the "Evaluating" level of thinking?',
    optionsHi: [
      'स्वतंत्र भारत का नया संविधान किस ऐतिहासिक तिथि को पूरे देश में आधिकारिक रूप से लागू हुआ था?',
      'भारतीय संविधान के भाग तीन में वर्णित सभी छह प्रमुख मौलिक अधिकारों की श्रेणियों के नाम लिखिए।',
      'क्या बड़े बाँधों के लाभ आदिवासी विस्थापन की लागत से अधिक हैं? अपने मत के पक्ष में दो साक्ष्य दें।',
      'भारत के रिक्त राजनीतिक मानचित्र पर पश्चिम की ओर बहने वाली नर्मदा और तापी नदियों को दर्शाइए।',
    ],
    optionsEn: [
      'On which exact historical date did the Constitution of independent India officially enter force?',
      'List the exact names of all six categories of Fundamental Rights written in Part III.',
      'Do large dams’ benefits outweigh tribal displacement costs? Justify your stance with two evidences.',
      'Locate and label the westward-flowing Narmada and Tapi rivers on an outline map of India.',
    ],
    correctIndex: 2,
    wikhyaHi:
      'संशोधित ब्लूम वर्गिकी में: तिथि बताना व सूची लिखना = स्मरण (Remembering); मानचित्र पर दर्शाना = अनुप्रयोग/पहचान; जबकि किसी जटिल सामाजिक-पर्यावरणीय मुद्दे के पक्ष-विपक्ष को तौलकर साक्ष्य सहित तर्कपूर्ण निर्णय (Judgement) देना उच्च-स्तरीय "मूल्यांकन" (Evaluating) कौशल है।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_56',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Addressing Geography Misconception',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 6 के अधिकांश विद्यार्थियों की यह भ्रांति है कि "जून में भारत में गर्मी इसलिए पड़ती है क्योंकि पृथ्वी सूर्य के सबसे निकट आ जाती है।" इसे दूर करने के लिए भूगोल शिक्षक का सबसे प्रभावी प्रयोग कौन-सा होगा?',
    questionEn:
      'Most Class 6 students mistakenly believe "India has summer in June because Earth comes closest to the Sun." Which demonstration is most effective for correcting this misconception?',
    optionsHi: [
      'केवल पाठ्यपुस्तक से ऋतु-परिवर्तन की मानक परिभाषा दो बार बुलवाकर कॉपी में साफ-साफ लिखवाना।',
      'टॉर्च व 23½° झुके ग्लोब से दिखाना कि जून में उत्तर में सीधी किरणें व दक्षिण में शीत ऋतु होती है।',
      'विद्यार्थियों को मौखिक रूप से बता देना कि सूर्य और पृथ्वी की दूरी वर्ष भर सदैव समान रहती है।',
      'इस कठिन खगोलीय अवधारणा को कक्षा 6 के पाठ्यक्रम से हटाकर सीधे उच्च कक्षाओं के लिए छोड़ देना।',
    ],
    optionsEn: [
      'Having students repeat the standard textbook definition of seasons twice and copy it neatly.',
      'Using a torch and 23½°-tilted globe to show direct June rays in the North alongside Southern winter.',
      'Telling students verbally without models that Earth’s distance from the Sun never varies all year.',
      'Dropping this challenging astronomical concept from Class 6 and deferring it to senior grades.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'यदि ऋतुओं का कारण सूर्य से निकटता होता, तो पूरी पृथ्वी पर एक साथ गर्मी पड़ती — जबकि जून में भारत (उत्तरी गोलार्ध) में ग्रीष्म और ऑस्ट्रेलिया (दक्षिणी गोलार्ध) में शीत ऋतु होती है! झुके ग्लोब व टॉर्च के मूर्त प्रदर्शन से अक्षीय झुकाव व किरणों के कोण का प्रभाव स्वतः स्पष्ट हो जाता है। (वास्तव में पृथ्वी जुलाई में सूर्य से सबसे दूर — अपसौर — होती है।)',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_57',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Inclusive Geography for Visually Impaired',
    languageMode: 'bilingual',
    questionHi:
      'एक समावेशी कक्षा में जहाँ दो दृष्टिबाधित (Visually Impaired) विद्यार्थी हैं, "भारत के प्रमुख भौतिक प्रदेश" (हिमालय, मैदान, पठार, तटीय क्षेत्र) पढ़ाने हेतु सबसे उपयुक्त शिक्षण-अधिगम सामग्री (TLM) कौन-सी होगी?',
    questionEn:
      'In an inclusive classroom with two visually impaired learners, which teaching-learning material (TLM) is most appropriate for teaching "Major Physical Divisions of India" (Himalayas, Plains, Plateau, Coasts)?',
    optionsHi: [
      'केवल स्मार्टबोर्ड पर भौतिक प्रदेशों की रंगीन डिजिटल स्लाइड्स और फ़ोटो बारी-बारी से दिखाना।',
      'स्पर्शनीय उभरे मानचित्र, ब्रेल लेबल, मिट्टी के त्रि-आयामी मॉडल और स्पष्ट मौखिक विवरण का उपयोग।',
      'दृष्टिबाधित विद्यार्थियों को अलग बैठाकर उन्हें भूगोल के मानचित्र आधारित प्रश्नों से छूट दे देना।',
      'कक्षा के सभी विद्यार्थियों के बीच केवल छोटे अक्षरों वाला मानक मुद्रित एटलस वितरित कर देना।',
    ],
    optionsEn: [
      'Displaying colorful digital photo slides of Indian terrain exclusively on a classroom smartboard.',
      'Using tactile raised-relief maps, Braille labels, 3D clay terrain models, and rich descriptions.',
      'Seating visually impaired learners separately and exempting them from all geography map topics.',
      'Distributing only standard small-print classroom atlases uniformly to every student in class.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'समावेशी सामाजिक विज्ञान कक्षा में दृष्टिबाधित विद्यार्थियों के लिए स्पर्शनीय (Tactile) उभरे हुए मानचित्र, 3D उच्चावच मॉडल (पर्वत, पठार, मैदान की ऊँचाई महसूस करने हेतु), ब्रेल संकेतक और समृद्ध मौखिक व्याख्या सर्वोत्तम बहु-संवेदी संसाधन हैं — जो पूरी कक्षा की समझ भी गहरा करते हैं।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_58',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Cooperative Learning (Jigsaw Method)',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 7 की शिक्षिका "विश्व के चार प्रमुख घासस्थल" (प्रेयरी, वेल्ड, स्टेपी, पंपास) पढ़ाने के लिए "जिगसॉ विधि" (Jigsaw Cooperative Learning) अपनाती है: प्रत्येक गृह-समूह का एक सदस्य अपने हिस्से का घासस्थल "विशेषज्ञ समूह" में गहराई से पढ़ता है और लौटकर अपने गृह-समूह को सिखाता है। इसका मुख्य शैक्षणिक लाभ क्या है?',
    questionEn:
      'To teach four major grasslands (Prairies, Veld, Steppes, Pampas), a Class 7 teacher uses the "Jigsaw Method": one member from each home group masters one grassland in an "expert group" and returns to teach their home group. What is its key educational benefit?',
    optionsHi: [
      'कक्षा के केवल सबसे तेज़ छात्र ही सारा कार्य करते हैं और बाकी साथी निष्क्रिय बने रहते हैं।',
      'प्रत्येक छात्र में सकारात्मक अंतर्निर्भरता, व्यक्तिगत उत्तरदायित्व और सहयोगात्मक संप्रेषण बढ़ता है।',
      'विद्यार्थियों के बीच व्यक्तिगत अंकों की होड़ और कड़ी आपसी प्रतिस्पर्धा को बढ़ावा मिलता है।',
      'पूरे लंबे अध्याय को बिना गहराई से पढ़े ही मात्र पाँच मिनट में समाप्त किया जा सकता है।',
    ],
    optionsEn: [
      'Only the fastest students complete the entire task while other group members remain passive.',
      'Every learner builds positive interdependence, personal accountability, and collaborative sharing.',
      'It intensifies individual grade rivalry and fierce competition among students in the classroom.',
      'It allows the entire geography chapter to be rushed through in five minutes without reading.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'एलियट एरनसन की "जिगसॉ विधि" (Jigsaw Technique) सहयोगात्मक अधिगम का श्रेष्ठ मॉडल है। इसमें हर छात्र "विशेषज्ञ" बनकर अपने समूह के लिए अनिवार्य कड़ी बन जाता है, जिससे सकारात्मक अंतर्निर्भरता (Positive Interdependence) और व्यक्तिगत जवाबदेही दोनों सुनिश्चित होती हैं।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_59',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Open-Ended Probing Questions',
    languageMode: 'bilingual',
    questionHi:
      'सामाजिक विज्ञान कक्षा में आलोचनात्मक चिंतन (Critical Thinking) को बढ़ावा देने के लिए निम्नलिखित में से कौन-सा प्रश्न सबसे अधिक उपयुक्त है?',
    questionEn:
      'Which of the following questions is most effective for fostering Critical Thinking in a Social Science classroom?',
    optionsHi: [
      'भारत की सबसे लंबी नदी कौन-सी है और उसका उद्गम किस पर्वत शृंखला से होता है?',
      'मुग़ल सम्राट अकबर के दरबार के सभी प्रमुख नवरत्नों के नाम क्रमवार बताइए।',
      'स्थानीय नदी पर बड़ा कारखाना लगने से किसानों, मछुआरों व युवाओं पर क्या भिन्न प्रभाव पड़ेंगे?',
      'भारतीय संसद के निचले सदन लोकसभा के निर्वाचित सदस्यों का सामान्य कार्यकाल कितने वर्ष का होता है?',
    ],
    optionsEn: [
      'Which is the longest river in India and from which mountain range does it originate?',
      'List in order the names of all prominent Navaratnas of Emperor Akbar’s royal court.',
      'How would a large riverside factory differently affect local farmers, fishers, and urban youth?',
      'What is the standard constitutional term of elected members in the Lok Sabha of Parliament?',
    ],
    correctIndex: 2,
    wikhyaHi:
      'विकल्प (1), (2) और (4) बंद-अंत (Closed-ended) तथ्यात्मक प्रश्न हैं जिनका एक निश्चित रटा हुआ उत्तर है। विकल्प (3) एक मुक्त-अंत (Open-ended) अनुप्रयोग व बहु-परिप्रेक्ष्य प्रश्न है जो विद्यार्थियों को विकास, आजीविका और पर्यावरण के बीच के तनावों पर आलोचनात्मक चिंतन के लिए प्रेरित करता है।',
    ...TAG_P,
  },
  {
    id: 'hard4_sst_60',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy — Data & Census Graph Interpretation',
    languageMode: 'bilingual',
    questionHi:
      'सामाजिक विज्ञान शिक्षक कक्षा 8 में 1951 से 2011 तक भारत की पुरुष और महिला साक्षरता दर का दंड-आलेख (Bar Graph) दिखाकर विद्यार्थियों से प्रवृत्तियाँ, अंतर और संभावित सामाजिक कारण निकालने को कहता है। यह गतिविधि विद्यार्थियों में किन कौशलों को एक साथ विकसित करती है?',
    questionEn:
      'A Social Science teacher shows a 1951–2011 Bar Graph of male and female literacy rates in India and asks Class 8 students to identify trends, gaps, and probable social causes. Which competencies does this develop together?',
    optionsHi: [
      'केवल अंकगणितीय पहाड़े याद रखने और शुद्ध वर्तनी लिखने की दक्षता',
      'आँकड़ा निर्वचन, साक्ष्य-आधारित निष्कर्ष और सामाजिक-लैंगिक विश्लेषण',
      'केवल ग्राफ़ पेपर पर सुंदर रंग भरने की मनोगत्यात्मक चित्रकला दक्षता',
      'राष्ट्रीय जनगणना की सभी संख्याओं को बिना समझे कंठस्थ करने की क्षमता',
    ],
    optionsEn: [
      'Purely recalling arithmetic multiplication tables and accurate spelling',
      'Data interpretation, evidence-based inference, and socio-gender analysis',
      'Only the psychomotor drawing skill of neatly coloring bar charts',
      'Memorizing all historical national census figures without interpretation',
    ],
    correctIndex: 1,
    wikhyaHi:
      'जनगणना सारणियों, दंड-आलेखों और वृत्त-चित्रों का विश्लेषण विद्यार्थियों में मात्रात्मक साक्षरता (आँकड़ा निर्वचन) को सामाजिक यथार्थ (जैसे महिला शिक्षा में बाधाएँ व प्रगति) से जोड़ता है, जिससे वे राय के बजाय ठोस प्रमाणों के आधार पर तर्क देना सीखते हैं।',
    ...TAG_P,
  },
];
