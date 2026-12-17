import { CtetRawQuestion } from './types';

/**
 * 30 Brand-New Conceptual & Application-Based CDP Questions for Hard SST Mock Test Set 3 (Hard Set H3)
 * Latest CBSE CTET Paper 2 Pattern (2022–2026):
 * - Assertion-Reason, Multi-Statement, Matching & Classroom Application Case-Studies
 * - Tricky & close distractors requiring deep pedagogical reasoning
 * - Detailed Hindi explanations (wikhyaHi) for every question
 * - Zero overlap with Set H1, Set H2, and all archive papers
 */
export const HARD_SST_SET3_CDP_30: CtetRawQuestion[] = [
  {
    id: 'hard3_cdp_01',
    sectionId: 'cdp',
    topicTag: 'Development Principles · Cephalocaudal vs Proximodistal & Plasticity',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'बाल विकास के सिद्धांतों के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n(I) विकास के सभी क्षेत्र—शारीरिक, संज्ञानात्मक, सामाजिक व संवेगात्मक—स्वतंत्र रूप से समानांतर चलते हैं और एक-दूसरे को प्रभावित नहीं करते।\n(II) मस्तिष्क की सुनम्यता (Neuroplasticity) दर्शाती है कि प्रारंभिक प्रतिकूल अनुभवों के बावजूद उपयुक्त परिवेशीय हस्तक्षेप से विकास की दिशा में सकारात्मक सुधार संभव है।\n(III) समीप-दूराभिमुख (Proximodistal) सिद्धांत के अनुसार बालक पहले अपनी उँगलियों की सूक्ष्म गतियों पर और बाद में बाहों व कंधों पर नियंत्रण प्राप्त करता है।\nउपरोक्त में से कौन-सा/से कथन सही है/हैं?',
    questionEn:
      'Consider the following statements regarding principles of child development:\n(I) All domains of development—physical, cognitive, social, and emotional—operate independently in parallel without influencing each other.\n(II) Neuroplasticity indicates that despite early adverse experiences, positive developmental recovery is possible through appropriate environmental interventions.\n(III) According to the proximodistal principle, a child gains fine motor control of the fingers before controlling the arms and shoulders.\nWhich of the above statements is/are correct?',
    optionsHi: [
      'केवल (II)',
      'केवल (II) और (III)',
      'केवल (I) और (II)',
      '(I), (II) और (III) सभी',
    ],
    optionsEn: [
      'Only (II)',
      'Only (II) and (III)',
      'Only (I) and (II)',
      'All (I), (II), and (III)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'केवल कथन (II) सही है। विकास के सभी क्षेत्र (शारीरिक, संज्ञानात्मक, सामाजिक-संवेगात्मक) परस्पर अंतर्संबंधित होते हैं, स्वतंत्र नहीं—इसलिए (I) गलत है। समीप-दूराभिमुख (Proximodistal) सिद्धांत के अनुसार नियंत्रण शरीर के केंद्र (रीढ़/कंधे/बाहों) से बाहर की ओर (हाथ/उँगलियों) बढ़ता है, न कि पहले उँगलियों से—इसलिए (III) भी उल्टा व गलत है। कथन (II) मस्तिष्क की सुनम्यता (plasticity) और विकास के लचीलेपन को सही रूप से दर्शाता है।',
  },
  {
    id: 'hard3_cdp_02',
    sectionId: 'cdp',
    topicTag: 'Piaget · Assimilation vs Accommodation & Equilibration',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'कक्षा 7 का विद्यार्थी अयान मानता था कि "सभी लोकतांत्रिक देशों में चुनाव सीधे जनता द्वारा राष्ट्रपति चुनने के लिए होते हैं।" जब उसकी शिक्षिका ने भारतीय संसदीय प्रणाली समझाई कि यहाँ जनता सांसद चुनती है और वे सरकार बनाते हैं, तो अयान को पहले उलझन हुई, फिर उसने अपनी मानसिक संरचना को संशोधित कर "संसदीय व अध्यक्षीय लोकतंत्र" की दो अलग श्रेणियाँ बना लीं। जीन पियाजे के अनुसार अयान की अंतिम प्रक्रिया क्या कहलाती है?',
    questionEn:
      'Ayan, a Class 7 student, believed that "all democratic nations elect their president directly by popular vote." When his teacher explained India’s parliamentary system where citizens elect MPs who form the government, Ayan initially felt confused and then modified his mental framework into two distinct categories: parliamentary and presidential democracy. According to Jean Piaget, Ayan’s final process is called:',
    optionsHi: [
      'आत्मसात्करण (Assimilation), क्योंकि उसने नई सूचना को पुराने स्कीमा में ज्यों का त्यों जोड़ लिया',
      'समायोजन (Accommodation), क्योंकि संज्ञानात्मक असंतुलन के बाद उसने अपने पूर्व-स्कीमा में संरचनात्मक संशोधन किया',
      'संरक्षण (Conservation), क्योंकि उसने राजनीतिक रूप बदलने पर भी लोकतंत्र का मूल तत्व सुरक्षित रखा',
      'केंद्रीकरण (Centration), क्योंकि उसने अपना पूरा ध्यान केवल संसदीय प्रणाली के एक ही पहलू पर केंद्रित कर लिया',
    ],
    optionsEn: [
      'Assimilation, because he added the new information unchanged into his old schema',
      'Accommodation, because after cognitive disequilibrium he structurally modified his existing schema',
      'Conservation, because he preserved the core concept of democracy despite changing political forms',
      'Centration, because he focused solely on one aspect of the parliamentary system',
    ],
    correctIndex: 1,
    wikhyaHi:
      'जब किसी नई सूचना के कारण संज्ञानात्मक असंतुलन (Disequilibrium) उत्पन्न होता है और विद्यार्थी उस नई जानकारी को समझने के लिए अपने पुराने स्कीमा में बदलाव या नई श्रेणियाँ निर्मित करता है, तो पियाजे इसे "समायोजन" (Accommodation) कहते हैं। "आत्मसात्करण" (विकल्प A) तब होता है जब बिना स्कीमा बदले नई जानकारी पुराने ढाँचे में फिट कर दी जाए, जो यहाँ नहीं हुआ।',
  },
  {
    id: 'hard3_cdp_03',
    sectionId: 'cdp',
    topicTag: 'Vygotsky · Private Speech vs Piaget Egocentric Speech',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'अभिकथन (A): लेव वाइगोत्स्की के अनुसार किसी जटिल मानचित्र पहेली को हल करते समय विद्यार्थी का धीरे-धीरे स्वयं से बोलना (निजी वाक् / Private Speech) उसके संज्ञानात्मक अपरिपक्वता का नहीं, बल्कि स्व-नियमन (Self-regulation) का प्रमाण है।\nतर्क (R): वाइगोत्स्की का मानना था कि भाषा पहले संज्ञानात्मक विकास के परिणामस्वरूप अंतर्मन में उत्पन्न होती है और बाद में सामाजिक संवाद के लिए बाहरी रूप लेती है।\nसही विकल्प चुनिए:',
    questionEn:
      'Assertion (A): According to Lev Vygotsky, a student speaking softly to themselves (Private Speech) while solving a complex map puzzle is evidence of self-regulation rather than cognitive immaturity.\nReason (R): Vygotsky believed that language originates internally as a consequence of cognitive development and later takes an external form for social communication.\nChoose the correct option:',
    optionsHi: [
      '(A) और (R) दोनों सही हैं तथा (R), (A) की सही व्याख्या करता है।',
      '(A) और (R) दोनों सही हैं, किंतु (R), (A) की सही व्याख्या नहीं करता।',
      '(A) सही है, परंतु (R) गलत है।',
      '(A) और (R) दोनों गलत हैं।',
    ],
    optionsEn: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A).',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
      '(A) is true, but (R) is false.',
      'Both (A) and (R) are false.',
    ],
    correctIndex: 2,
    wikhyaHi:
      'अभिकथन (A) पूर्णतः सही है: वाइगोत्स्की ने निजी वाक् को स्व-निर्देशन और समस्या-समाधान का महत्वपूर्ण संज्ञानात्मक उपकरण माना है (जबकि पियाजे ने इसे अहंकेंद्रित वाक् कहा था)। परंतु तर्क (R) गलत है क्योंकि वाइगोत्स्की के अनुसार भाषा की दिशा ठीक विपरीत होती है—भाषा पहले "सामाजिक वाक्" (बाहरी/अंतर-मनोवैज्ञानिक) के रूप में सीखी जाती है और फिर निजी वाक् से होते हुए "आंतरिक वाक्" (Inner Speech) में परिवर्तित होती है।',
  },
  {
    id: 'hard3_cdp_04',
    sectionId: 'cdp',
    topicTag: 'Kohlberg · Post-Conventional Stage 5 vs Stage 4 & Carol Gilligan',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'एक कक्षा चर्चा में आठवीं की छात्रा रश्मि कहती है: "यदि किसी नगर का पुराना नियम गरीब रेहड़ी-पटरी वालों की आजीविका छीनता है, तो नागरिकों को लोकतांत्रिक संवाद और याचिका के माध्यम से उस नियम को बदलवाना चाहिए क्योंकि कानून मानव कल्याण के लिए बने हैं, न कि मनुष्य कानून के लिए।" लॉरेंस कोहलबर्ग के नैतिक विकास सिद्धांत में रश्मि का तर्क किस चरण को दर्शाता है?',
    questionEn:
      'In a classroom discussion, Class 8 student Rashmi argues: "If an outdated municipal bylaw strips poor street vendors of their livelihood, citizens should push to amend it through democratic dialogue and petitions because laws exist for human welfare, not humans for laws." In Lawrence Kohlberg’s moral development theory, Rashmi’s reasoning reflects which stage?',
    optionsHi: [
      'सामाजिक व्यवस्था बनाए रखने का अभिविन्यास — कानून व व्यवस्था',
      'सामाजिक अनुबंध एवं व्यक्तिगत अधिकार अभिविन्यास — उत्तर-परंपरागत',
      'अच्छा लड़का–अच्छी लड़की अभिविन्यास — पारस्परिक सामाजिक सहमति',
      'साधनात्मक उद्देश्य एवं विनिमय अभिविन्यास — पूर्व-परंपरागत स्तर',
    ],
    optionsEn: [
      'Social-order maintaining orientation — Law and Order stage',
      'Social contract and rights orientation — Post-conventional',
      'Good boy–nice girl orientation — Interpersonal concordance',
      'Instrumental purpose and exchange — Pre-conventional level',
    ],
    correctIndex: 1,
    wikhyaHi:
      'चरण 4 (कानून और व्यवस्था) में नियम को अपरिवर्तनीय और हर हाल में पालन योग्य माना जाता है। इसके विपरीत, चरण 5 (सामाजिक अनुबंध अभिविन्यास — उत्तर-परंपरागत स्तर) में व्यक्ति यह समझता है कि कानून लोकतांत्रिक सहमति से बने सामाजिक समझौते हैं और यदि वे न्याय या जनकल्याण के विरुद्ध हों तो उन्हें वैध लोकतांत्रिक प्रक्रिया से संशोधित किया जाना चाहिए। यही रश्मि के तर्क का मूल है।',
  },
  {
    id: 'hard3_cdp_05',
    sectionId: 'cdp',
    topicTag: 'NEP 2020 & NCF-SE 2023 · Holistic Progress Card & Assessment',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'राष्ट्रीय शिक्षा नीति (NEP) 2020 द्वारा प्रस्तावित "समग्र प्रगति पत्रक" (Holistic Progress Card - HPC) के संबंध में निम्नलिखित में से कौन-से कथन सही हैं?\n(I) यह 360-डिग्री बहुआयामी रिपोर्ट है जिसमें शिक्षक के मूल्यांकन के साथ स्व-आकलन और सहपाठी-आकलन (Peer Assessment) भी शामिल होता है।\n(II) इसका मुख्य उद्देश्य विद्यार्थियों को उनके अंकों के आधार पर कक्षा में प्रथम, द्वितीय व अंतिम रैंक आवंटित कर स्वस्थ प्रतिस्पर्धा बढ़ाना है।\n(III) यह संज्ञानात्मक, भावात्मक और मनोगत्यात्मक क्षेत्रों में विद्यार्थी की विशिष्ट प्रगति और परियोजना-आधारित अधिगम को दर्ज करता है।\n(IV) यह घर और विद्यालय के बीच सतत संवाद का सेतु बनाने हेतु अभिभावकों की प्रतिक्रिया को भी स्थान देता है।',
    questionEn:
      'Which of the following statements are correct regarding the "Holistic Progress Card" (HPC) proposed by NEP 2020?\n(I) It is a 360-degree multidimensional report incorporating self-assessment and peer assessment alongside teacher evaluation.\n(II) Its primary goal is to assign first, second, and last class ranks based on marks to promote healthy competition.\n(III) It records a learner’s unique progress across cognitive, affective, and psychomotor domains including project-based learning.\n(IV) It includes parent feedback to build an active bridge between home and school.',
    optionsHi: [
      'केवल (I) और (III)',
      'केवल (I), (III) और (IV)',
      'केवल (II), (III) और (IV)',
      '(I), (II), (III) और (IV) सभी',
    ],
    optionsEn: [
      'Only (I) and (III)',
      'Only (I), (III), and (IV)',
      'Only (II), (III), and (IV)',
      'All (I), (II), (III), and (IV)',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NEP 2020 का समग्र प्रगति पत्रक (HPC) एक 360-डिग्री बहुआयामी आकलन प्रणाली है जो स्व-आकलन, सहपाठी-आकलन, शिक्षक-आकलन व अभिभावक संवाद को जोड़ती है—अतः (I), (III) और (IV) बिल्कुल सही हैं। कथन (II) गलत है क्योंकि NEP 2020 मानक-संदर्भित रैंकिंग या बच्चों की आपसी तुलना को हतोत्साहित करती है और प्रत्येक विद्यार्थी की व्यक्तिगत वृद्धि पर बल देती है।',
  },
  {
    id: 'hard3_cdp_06',
    sectionId: 'cdp',
    topicTag: 'Vygotsky · Scaffolding & Zone of Proximal Development (ZPD)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'कक्षा 6 में एक विद्यार्थी ऐतिहासिक समय-रेखा (Timeline) पर ईसा पूर्व (BCE) और ईस्वी (CE) की तिथियाँ लगाने में अटक जाता है। शिक्षिका उसे पूरा उत्तर बताने के बजाय संख्या-रेखा (Number Line) के शून्य से उसकी तुलना करने का संकेत देती है और जैसे ही वह पैटर्न समझ लेता है, शिक्षिका धीरे-धीरे संकेत देना बंद कर देती है। यह शिक्षण व्यवहार किस अवधारणा का सटीक उदाहरण है?',
    questionEn:
      'A Class 6 student struggles to place BCE and CE dates on a historical timeline. Instead of giving the answer directly, the teacher prompts them to compare it with zero on a number line, and gradually withdraws hints as the student grasps the pattern. This instructional behavior is an exact example of:',
    optionsHi: [
      'सकारात्मक पुनर्बलन, जिसमें पुरस्कार से अनुबंधित व्यवहार गढ़ा जाता है',
      'पाड़, जिसमें आवश्यकता अनुसार अस्थायी व क्रमशः घटता सहयोग मिलता है',
      'प्रत्यक्ष अनुदेशन, जिसमें शिक्षिका कार्य का एकमात्र सही मॉडल दिखाती है',
      'अभिक्रमित अनुदेशन, जिसमें छोटे-छोटे यांत्रिक अभ्यास क्रमशः कराए जाते हैं',
    ],
    optionsEn: [
      'Positive Reinforcement, shaping conditioned habits through steady rewards',
      'Scaffolding, providing temporary and gradually fading learner support',
      'Direct Instruction, where the teacher models one single fixed procedure',
      'Programmed Instruction, guiding students via small mechanical drill steps',
    ],
    correctIndex: 1,
    wikhyaHi:
      'वाइगोत्स्की और ब्रूनर द्वारा वर्णित "पाड़" (Scaffolding) की दो प्रमुख शर्तें हैं: (1) समीपस्थ विकास के क्षेत्र (ZPD) में उपयुक्त संकेत/संकेतक देना, और (2) विद्यार्थी की दक्षता बढ़ने पर सहयोग को धीरे-धीरे हटाना (Fading) ताकि विद्यार्थी स्वायत्त हो सके। यहाँ उत्तर सीधे न बताकर संख्या-रेखा का संकेत देना और फिर सहायता कम करना पाड़ का सर्वोत्तम उदाहरण है।',
  },
  {
    id: 'hard3_cdp_07',
    sectionId: 'cdp',
    topicTag: 'Inclusive Education · Equity vs Equality & UDL',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'एक समावेशी कक्षा में विभिन्न सीखने की आवश्यकताओं वाले विद्यार्थी हैं—जिनमें एक अल्पदृष्टि वाला छात्र, एक डिस्लेक्सिया से प्रभावित छात्रा और प्रथम-पीढ़ी के शिक्षार्थी शामिल हैं। निम्नलिखित में से कौन-सा व्यवहार "समानता" (Equality) के बजाय "समता" (Equity) और "अधिगम के सार्वभौमिक अभिकल्प" (UDL) को दर्शाता है?',
    questionEn:
      'An inclusive classroom has diverse learners including a student with low vision, a student with dyslexia, and first-generation learners. Which practice demonstrates "Equity" and "Universal Design for Learning (UDL)" rather than rigid "Equality"?',
    optionsHi: [
      'निष्पक्षता सुनिश्चित करने के लिए सभी विद्यार्थियों को एक ही फ़ॉन्ट आकार वाला समान मुद्रित प्रश्नपत्र और समान समय देना',
      'विविध शिक्षार्थियों के लिए अलग कमरा बनाना ताकि सामान्य विद्यार्थियों की गति बाधित न हो',
      'विषयवस्तु को ऑडियो, बड़े प्रिंट, दृश्य ग्राफिक ऑर्गनाइज़र और मौखिक/लिखित अभिव्यक्ति के अनेक विकल्पों में उपलब्ध कराना',
      'अल्पदृष्टि व डिस्लेक्सिया वाले विद्यार्थियों के लिए पाठ्यक्रम के कठिन अध्यायों को पूरी तरह हटाकर केवल सरल प्रश्न पूछना',
    ],
    optionsEn: [
      'Giving every student the exact same printed font-size test paper and time to ensure fairness',
      'Creating a separate room for diverse learners so regular students’ pace is not slowed down',
      'Presenting content via audio, large print, graphic organizers, and offering multiple modes of expression',
      'Completely deleting complex syllabus chapters for low-vision and dyslexic learners and asking only easy questions',
    ],
    correctIndex: 2,
    wikhyaHi:
      '"समानता" (Equality) सबको एक जैसा साधन देती है (विकल्प A), जो विविध आवश्यकताओं वाले बच्चों के लिए बाधा बन सकती है। इसके विपरीत, "समता" (Equity) व UDL (Universal Design for Learning) हर शिक्षार्थी को उसकी आवश्यकता के अनुरूप पहुँच, प्रतिनिधित्व और अभिव्यक्ति के बहुविध माध्यम उपलब्ध कराते हैं (विकल्प C), बिना उनकी शैक्षिक अपेक्षाओं या गरिमा को घटाए (विकल्प D गलत है क्योंकि यह कम अपेक्षाओं का प्रतीक है)।',
  },
  {
    id: 'hard3_cdp_08',
    sectionId: 'cdp',
    topicTag: 'Assessment · Assessment FOR vs OF vs AS Learning',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'आकलन के रूपों (स्तंभ-I) को उनके सटीक कक्षा-उदाहरणों (स्तंभ-II) से सुमेलित कीजिए:\n(a) अधिगम के लिए आकलन (Assessment FOR Learning) — (i) सत्र के अंत में ग्रेड व प्रमाण-पत्र प्रदान करने हेतु वार्षिक परीक्षा\n(b) अधिगम का आकलन (Assessment OF Learning) — (ii) शिक्षण के दौरान अवधारणात्मक भ्रांतियाँ पहचानकर पाठ-योजना में तुरंत सुधार करना\n(c) अधिगम के रूप में आकलन (Assessment AS Learning) — (iii) विद्यार्थी द्वारा रूब्रिक की मदद से अपने निबंध की स्वयं समीक्षा कर सुधार लक्ष्य तय करना\nसही सुमेलन कूट चुनिए:',
    questionEn:
      'Match the forms of assessment (Column I) with their exact classroom examples (Column II):\n(a) Assessment FOR Learning — (i) Annual examination at term-end to award grades and certificates\n(b) Assessment OF Learning — (ii) Identifying conceptual misconceptions during teaching to adjust the lesson immediately\n(c) Assessment AS Learning — (iii) A student self-reviewing their own essay using a rubric to set improvement goals\nChoose the correct matching code:',
    optionsHi: [
      '(a)-(ii), (b)-(i), (c)-(iii)',
      '(a)-(iii), (b)-(i), (c)-(ii)',
      '(a)-(ii), (b)-(iii), (c)-(i)',
      '(a)-(i), (b)-(ii), (c)-(iii)',
    ],
    optionsEn: [
      '(a)-(ii), (b)-(i), (c)-(iii)',
      '(a)-(iii), (b)-(i), (c)-(ii)',
      '(a)-(ii), (b)-(iii), (c)-(i)',
      '(a)-(i), (b)-(ii), (c)-(iii)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'CTET 2022–2026 का यह सर्वाधिक पूछा जाने वाला सूक्ष्म अंतर है: (a) अधिगम के लिए आकलन (FOR) रचनात्मक होता है—शिक्षक शिक्षण के मध्य प्रतिपुष्टि लेकर अपनी विधि सुधारता है (ii); (b) अधिगम का आकलन (OF) योगात्मक होता है—सत्रांत में उपलब्धि प्रमाणित करता है (i); (c) अधिगम के रूप में आकलन (AS) परासंज्ञानात्मक स्व-नियमन है—विद्यार्थी स्वयं अपनी प्रगति का मूल्यांकन करता है (iii)।',
  },
  {
    id: 'hard3_cdp_09',
    sectionId: 'cdp',
    topicTag: 'Howard Gardner · Multiple Intelligences & Misconceptions',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'अभिकथन (A): हावर्ड गार्डनर के बहु-बुद्धि सिद्धांत का तात्पर्य है कि एक ही अवधारणा को कक्षा में कहानियों, मानचित्रों, भूमिका-निर्वहन और तार्किक चर्चा जैसे बहुविध प्रवेश-द्वारों (Multiple Entry Points) से पढ़ाया जाना चाहिए।\nतर्क (R): गार्डनर ने सुझाव दिया कि प्रत्येक विद्यार्थी को केवल उसकी एक प्रमुख "लर्निंग स्टाइल" के खाँचे में बाँधकर सदैव उसी एक माध्यम से पढ़ाना चाहिए।\nसही विकल्प चुनिए:',
    questionEn:
      'Assertion (A): Howard Gardner’s Theory of Multiple Intelligences implies that a single concept should be taught through multiple entry points such as stories, maps, role-plays, and logical discussions.\nReason (R): Gardner proposed labeling each student with a single fixed "learning style" and instructing them exclusively through that one channel.\nChoose the correct option:',
    optionsHi: [
      '(A) और (R) दोनों सही हैं तथा (R), (A) की सही व्याख्या करता है।',
      '(A) और (R) दोनों सही हैं, किंतु (R), (A) की सही व्याख्या नहीं करता।',
      '(A) सही है, परंतु (R) गलत है।',
      '(A) और (R) दोनों गलत हैं।',
    ],
    optionsEn: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A).',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
      '(A) is true, but (R) is false.',
      'Both (A) and (R) are false.',
    ],
    correctIndex: 2,
    wikhyaHi:
      'हावर्ड गार्डनर ने स्वयं स्पष्ट किया है कि "बहु-बुद्धि" (Multiple Intelligences) और "लर्निंग स्टाइल्स" (Learning Styles) एक नहीं हैं। वे बच्चों को किसी एक बुद्धि के लेबल में कैद करने के सख्त विरुद्ध थे—इसलिए (R) गलत है। उनका वास्तविक शैक्षिक निहितार्थ यही है कि किसी विषय को विविध माध्यमों (Multiple Entry Points) से प्रस्तुत किया जाए ताकि सभी विद्यार्थियों की विभिन्न क्षमताओं का विकास हो सके—अतः (A) सही है।',
  },
  {
    id: 'hard3_cdp_10',
    sectionId: 'cdp',
    topicTag: 'Motivation · Mastery-Oriented vs Performance-Avoidance Goals',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'कक्षा 8 का छात्र सलीम कठिन ऐतिहासिक विश्लेषण वाले प्रश्नों को चुनने से कतराता है और केवल वही सरल कार्य करता है जिनमें उससे गलती न हो, क्योंकि उसे डर रहता है कि गलती करने पर सहपाठी उसे "कमज़ोर" समझेंगे। अभिप्रेरणा के लक्ष्य-अभिविन्यास सिद्धांत के अनुसार सलीम किस प्रकार के लक्ष्य से संचालित है और शिक्षिका को क्या करना चाहिए?',
    questionEn:
      'Salim, a Class 8 student, avoids challenging historical analysis questions and only picks easy tasks where he will not make mistakes, fearing classmates will view him as "weak". Under Goal Orientation theory, what drives Salim and how should the teacher respond?',
    optionsHi: [
      'महारत-उन्मुख लक्ष्य; शिक्षिका को उसे कठिन प्रश्नों पर अतिरिक्त अंक देने का प्रलोभन देना चाहिए',
      'प्रदर्शन-परिहार लक्ष्य; शिक्षिका को त्रुटियों को स्वाभाविक मानकर सुरक्षित कक्षा परिवेश बनाना चाहिए',
      'प्रदर्शन-उन्मुख लक्ष्य; शिक्षिका को कक्षा में शीर्ष पाँच छात्रों की सूची बोर्ड पर लगानी चाहिए',
      'अर्जित असहायता; शिक्षिका को केवल सरल कार्यपत्रक देते रहना चाहिए ताकि आत्मविश्वास न टूटे',
    ],
    optionsEn: [
      'Mastery-approach goal; teacher should lure him with bonus marks for hard questions',
      'Performance-avoidance goal; teacher should normalize errors and create a safe climate',
      'Performance-approach goal; teacher should display a top-five leaderboard on the board',
      'Learned helplessness; teacher should keep giving only easy worksheets for confidence',
    ],
    correctIndex: 1,
    wikhyaHi:
      'दूसरों के सामने अयोग्य या कमज़ोर दिखने के भय से चुनौतियों से बचना "प्रदर्शन-परिहार लक्ष्य" (Performance-Avoidance Goal) कहलाता है। रैंकिंग बोर्ड (विकल्प C) या केवल आसान कार्य देना (विकल्प D) इस भय को और बढ़ाता है। सही शिक्षण रणनीति यह है कि कक्षा में त्रुटियों को सीखने की स्वाभाविक प्रक्रिया के रूप में स्वीकारा जाए और बुद्धि को स्थिर नहीं बल्कि प्रयास से बढ़ने वाली (Growth Mindset) दर्शाया जाए।',
  },
  {
    id: 'hard3_cdp_11',
    sectionId: 'cdp',
    topicTag: 'Attribution Theory · Weiner (Internal-Controllable vs Uncontrollable)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'बर्नार्ड वीनर के कारण-आरोपण सिद्धांत (Attribution Theory) के अनुसार, यदि कोई विद्यार्थी किसी परीक्षा में असफल होने के बाद नीचे दिए गए चार कारणों में से एक चुनता है, तो कौन-सा आरोपण उसमें दीर्घकालिक लचीलापन (Resilience) और अगली बार बेहतर प्रयास की आंतरिक प्रेरणा सर्वाधिक बढ़ाएगा?',
    questionEn:
      'According to Bernard Weiner’s Attribution Theory, if a student picks one of the four explanations below after failing a test, which attribution will best foster long-term resilience and intrinsic effort next time?',
    optionsHi: [
      '"मेरी जन्मजात बुद्धि ही सामाजिक विज्ञान समझने के लिए पर्याप्त नहीं है।"',
      '"इस बार मेरी अध्ययन रणनीति व समय-प्रबंधन अधूरा था, जिसे मैं सुधार लूँगा।"',
      '"प्रश्नपत्र बनाने वाले ने जानबूझकर बहुत कठिन व अन्यायपूर्ण सवाल रखे थे।"',
      '"उस दिन मेरी किस्मत खराब थी कि मेरे पढ़े हुए पाठ से कम सवाल आए थे।"',
    ],
    optionsEn: [
      '"My fixed intelligence simply is not strong enough for Social Science exams."',
      '"My study strategy and time plan were weak this time, and I can improve them."',
      '"The paper setter deliberately made these test questions unfairly difficult."',
      '"It was just my bad luck that fewer questions came from the topics I revised."',
    ],
    correctIndex: 1,
    wikhyaHi:
      'वीनर के अनुसार असफलता को "आंतरिक, अस्थिर और नियंत्रणीय" कारणों (जैसे—प्रयास में कमी या अनुपयुक्त अध्ययन रणनीति) से जोड़ने पर विद्यार्थी को विश्वास रहता है कि वह अपनी रणनीति बदलकर भविष्य में सफल हो सकता है। इसके विपरीत, "बुद्धि की कमी" (आंतरिक-स्थिर-अनियंत्रणीय) अर्जित असहायता (Learned Helplessness) उत्पन्न करती है।',
  },
  {
    id: 'hard3_cdp_12',
    sectionId: 'cdp',
    topicTag: 'Learning Disabilities · Dyscalculia, Dysgraphia, Dyslexia, ADHD',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'कक्षा 7 की छात्रा ज़ोया मौखिक चर्चा में अत्यंत तार्किक और समृद्ध विचार रखती है, किंतु जब वही विचार कॉपी में लिखने को कहा जाता है तो उसके अक्षरों का आकार असमान होता है, पंक्तियों के बीच अंतराल बिगड़ जाता है और वह पेन पकड़ने में शारीरिक थकान महसूस करती है। यह मुख्यतः किस अधिगम वैकल्य का संकेत है और इसके लिए कौन-सा समायोजन सर्वोत्तम होगा?',
    questionEn:
      'Zoya, a Class 7 student, expresses highly logical and rich ideas orally, but when asked to write them in her notebook, her letter sizes are erratic, line spacing breaks down, and she experiences hand fatigue holding the pen. This primarily indicates which learning disability, and what accommodation is most appropriate?',
    optionsHi: [
      'डिस्लेक्सिया; उसे प्रतिदिन दो पृष्ठ सुलेख लिखने का अनिवार्य गृहकार्य देना',
      'डिस्ग्राफिया; उसे वाक्-से-पाठ उपकरण, ग्रिप सहायता व मौखिक विकल्प देना',
      'डिस्कैलकुलिया; उसे केवल बहुविकल्पीय गणना वाले लिखित अभ्यास कार्य देना',
      'स्वलीनता; उसे कक्षा की सभी सामूहिक चर्चाओं और लेखन से अलग रखना',
    ],
    optionsEn: [
      'Dyslexia; assigning her two pages of daily cursive handwriting homework',
      'Dysgraphia; offering speech-to-text tools, pencil grips, and oral options',
      'Dyscalculia; giving her only multiple-choice numerical written tasks',
      'Autism Spectrum; excusing her from all group discussions and writing',
    ],
    correctIndex: 1,
    wikhyaHi:
      'मौखिक अभिव्यक्ति उत्कृष्ट होने के बावजूद लेखन की सूक्ष्म-मोटर क्रिया, अक्षर-निर्माण, स्थानिक अंतराल और लिखित संगठन में लगातार कठिनाई "डिस्ग्राफिया" (लेखन वैकल्य) का स्पष्ट लक्षण है। प्रतिदिन सुलेख का दबाव (विकल्प A) उसकी थकान व कुंठा बढ़ाएगा। सही समायोजन सहायक तकनीक (Speech-to-Text/टाइपिंग), अतिरिक्त समय और मौखिक अभिव्यक्ति के अवसर देना है।',
  },
  {
    id: 'hard3_cdp_13',
    sectionId: 'cdp',
    topicTag: 'Gender as Social Construct · Hidden Curriculum & Stereotypes',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'एक विद्यालय की वार्षिक प्रदर्शनी में शिक्षक स्वतः ही विज्ञान मॉडल की वायरिंग और मंच के भारी उपकरण लगाने का कार्य लड़कों को सौंपते हैं, जबकि रंगोली, स्वागत-गीत और अतिथि-सत्कार की ज़िम्मेदारी लड़कियों को देते हैं। पाठ्यपुस्तक में लैंगिक समानता पढ़ाए जाने के बावजूद यह व्यवहार किसका उदाहरण है?',
    questionEn:
      'During a school’s annual exhibition, teachers automatically assign science-model wiring and heavy stage equipment to boys, while assigning rangoli, welcome songs, and hospitality to girls. Despite teaching gender equality in textbooks, this practice exemplifies:',
    optionsHi: [
      'जैविक लिंग अंतर का वैज्ञानिक व स्वाभाविक सम्मान करना',
      'प्रच्छन्न पाठ्यचर्या द्वारा जेंडर रूढ़िवादिता का पुनर्बलन करना',
      'सकारात्मक विभेदन द्वारा विद्यालय की कार्य-दक्षता बढ़ाना',
      'जेंडर तटस्थ और समतामूलक समाजीकरण को बढ़ावा देना',
    ],
    optionsEn: [
      'Scientific respect for biological sex differentiation',
      'Reinforcement of gender stereotypes via hidden curriculum',
      'Enhancing school task efficiency through affirmative action',
      'Promoting gender-neutral and equitable socialization',
    ],
    correctIndex: 1,
    wikhyaHi:
      'विद्यालय में अनकहे नियमों, भूमिकाओं के वितरण और दैनिक व्यवहारों से जो अघोषित संदेश विद्यार्थियों तक पहुँचते हैं, उन्हें "प्रच्छन्न पाठ्यचर्या" (Hidden Curriculum) कहते हैं। औपचारिक रूप से समानता पढ़ाने के बावजूद तकनीकी/शक्ति वाले कार्य लड़कों को और सजावट/सेवा कार्य लड़कियों को सौंपना प्रच्छन्न पाठ्यचर्या द्वारा जेंडर रूढ़िवादिता को अनजाने में मजबूत करता है।',
  },
  {
    id: 'hard3_cdp_14',
    sectionId: 'cdp',
    topicTag: 'Metacognition · Self-Monitoring & Thinking About Thinking',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'एक सामाजिक विज्ञान की शिक्षिका अध्याय समाप्त होने पर विद्यार्थियों से तीन प्रश्न अपनी चिंतन-डायरी में लिखने को कहती है: (1) इस पाठ का कौन-सा हिस्सा मुझे सबसे कठिन लगा और क्यों? (2) उसे समझने के लिए मैंने कौन-सी रणनीति अपनाई? (3) अगली बार मैं अपनी रणनीति में क्या बदलाव करूँगा? यह गतिविधि मुख्य रूप से किसका विकास करती है?',
    questionEn:
      'At the end of a chapter, a Social Science teacher asks students to write three reflections in a learning journal: (1) Which part did I find hardest and why? (2) What strategy did I use to understand it? (3) What will I change in my strategy next time? This activity primarily fosters:',
    optionsHi: [
      'रटंत स्मृति और यांत्रिक पुनरावृत्ति अभ्यास कौशल',
      'परासंज्ञान और स्व-नियमित अधिगम की जागरूकता',
      'अभिसारी चिंतन द्वारा एक निश्चित उत्तर खोजना',
      'यांत्रिक अनुबंधन द्वारा नियमित गृहकार्य की आदत',
    ],
    optionsEn: [
      'Rote memory and repetitive recall rehearsal',
      'Metacognition and self-regulated learning',
      'Convergent thinking toward one fixed answer',
      'Operant conditioning of rigid homework habits',
    ],
    correctIndex: 1,
    wikhyaHi:
      'अपने स्वयं के चिंतन, समझ की सीमाओं और अधिगम रणनीतियों की योजना, निगरानी व मूल्यांकन करना "परासंज्ञान" (Metacognition — Thinking about one’s own thinking) कहलाता है। चिंतन-डायरी के ये तीनों प्रश्न विद्यार्थियों को अपनी सीखने की प्रक्रिया पर सचेत नियंत्रण (Self-Regulated Learning) विकसित करने में मदद करते हैं।',
  },
  {
    id: 'hard3_cdp_15',
    sectionId: 'cdp',
    topicTag: 'Constructivism · Alternative Conceptions (Misconceptions)',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'अभिकथन (A): सामाजिक-संरचनावादी कक्षा में विद्यार्थियों की "वैकल्पिक अवधारणाओं" (Alternative Conceptions / सहज भ्रांतियों) को शिक्षण के लिए उपयोगी संसाधन मानकर उन पर खुले संवाद व प्रयोग द्वारा कार्य किया जाना चाहिए।\nतर्क (R): विद्यार्थियों की वैकल्पिक अवधारणाएँ उनके पूर्व अनुभवों के आधार पर दुनिया को अर्थ देने के सक्रिय प्रयासों को दर्शाती हैं, न कि उनकी अयोग्यता को।\nसही विकल्प चुनिए:',
    questionEn:
      'Assertion (A): In a socio-constructivist classroom, students’ "alternative conceptions" (intuitive misconceptions) should be treated as valuable instructional resources and addressed through open dialogue and inquiry.\nReason (R): Students’ alternative conceptions reflect their active attempts to make sense of the world based on prior experiences, rather than a lack of ability.\nChoose the correct option:',
    optionsHi: [
      '(A) और (R) दोनों सही हैं तथा (R), (A) की सही व्याख्या करता है।',
      '(A) और (R) दोनों सही हैं, किंतु (R), (A) की सही व्याख्या नहीं करता।',
      '(A) सही है, परंतु (R) गलत है।',
      '(A) और (R) दोनों गलत हैं।',
    ],
    optionsEn: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A).',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
      '(A) is true, but (R) is false.',
      'Both (A) and (R) are false.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'CTET 2022–2026 में वैकल्पिक अवधारणाओं (Alternative/Naive Conceptions) पर लगातार ऐसे ही अभिकथन-तर्क प्रश्न पूछे जाते हैं। बच्चे कोरी स्लेट नहीं होते; वे अपने अनुभवों से सहज सिद्धांत गढ़ते हैं (R सही है)। इसलिए शिक्षक को उन्हें डाँटने या अनदेखा करने के बजाय संज्ञानात्मक द्वंद्व और संवाद के ज़रिए वैज्ञानिक अवधारणा तक ले जाना चाहिए (A सही है और R उसकी सटीक व्याख्या है)।',
  },
  {
    id: 'hard3_cdp_16',
    sectionId: 'cdp',
    topicTag: 'Cognition & Emotion · Interdependence & Test Anxiety',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'संज्ञान (Cognition) और संवेग (Emotion) के आपसी संबंध के संदर्भ में निम्नलिखित में से कौन-सा कथन आधुनिक शैक्षिक मनोविज्ञान के सर्वाधिक अनुरूप है?',
    questionEn:
      'Regarding the relationship between Cognition and Emotion, which of the following statements best aligns with modern educational psychology?',
    optionsHi: [
      'प्रभावी तार्किक चिंतन के लिए संवेगों को कक्षा से बाहर रखना आवश्यक है क्योंकि संवेग सदैव बाधा डालते हैं।',
      'संज्ञान और संवेग परस्पर गुँथे हैं; जिज्ञासा व सुरक्षा स्मृति बढ़ाते हैं जबकि अत्यधिक भय उसे बाधित करता है।',
      'संवेग केवल संज्ञान को प्रभावित करते हैं, पर किसी स्थिति का संज्ञानात्मक मूल्यांकन संवेग नहीं बदल सकता।',
      'अत्यधिक परीक्षा-दुश्चिंता विद्यार्थियों में सर्वोत्तम शैक्षणिक प्रदर्शन और सृजनात्मकता को प्रेरित करती है।',
    ],
    optionsEn: [
      'Emotions must be kept out of classrooms for logical thought because emotions always disrupt learning.',
      'Cognition and emotion are intertwined; curiosity aids memory whereas excessive fear impairs working memory.',
      'Emotions influence cognition, yet a learner’s cognitive appraisal of a situation cannot change emotions.',
      'High levels of extreme examination anxiety consistently stimulate peak academic performance and creativity.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'संज्ञान और संवेग एक-दूसरे से स्वतंत्र नहीं बल्कि द्विदिशात्मक (Bidirectional) रूप से जुड़े होते हैं। सकारात्मक संवेग (जिज्ञासा, अपनेपन की भावना) गहरे प्रसंस्करण को बढ़ावा देते हैं, जबकि अत्यधिक भय या अपमान का डर कार्यशील स्मृति (Working Memory) के संसाधनों को घेरकर सीखने को बाधित कर देता है। विकल्प (A), (C) और (D) इसी कारण भ्रामक व गलत हैं।',
  },
  {
    id: 'hard3_cdp_17',
    sectionId: 'cdp',
    topicTag: 'Bronfenbrenner · Ecological Systems Theory',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'यूरी ब्रॉन्फेनब्रेनर के पारिस्थितिक तंत्र सिद्धांत के अनुसार, यदि किसी छात्र के पिता के कारखाने में अचानक वेतन कटौती व काम के घंटे बढ़ जाने से घर में तनाव बढ़ता है और इसका अप्रत्यक्ष असर छात्र की पढ़ाई पर पड़ता है (जबकि छात्र स्वयं उस कारखाने में कभी नहीं गया), तो पिता का कार्यस्थल छात्र के किस तंत्र का हिस्सा है?',
    questionEn:
      'In Urie Bronfenbrenner’s Ecological Systems Theory, if sudden wage cuts and longer hours at a student’s father’s factory create stress at home that indirectly affects the student’s academics (even though the student never visits the factory), the father’s workplace belongs to which system?',
    optionsHi: [
      'सूक्ष्म तंत्र (Microsystem)',
      'मध्य तंत्र (Mesosystem)',
      'बाह्य तंत्र (Exosystem)',
      'वृहत् तंत्र (Macrosystem)',
    ],
    optionsEn: [
      'Microsystem',
      'Mesosystem',
      'Exosystem',
      'Macrosystem',
    ],
    correctIndex: 2,
    wikhyaHi:
      'ब्रॉन्फेनब्रेनर के मॉडल में "बाह्य तंत्र" (Exosystem) उन परिवेशों को दर्शाता है जिनमें बच्चा प्रत्यक्ष रूप से भाग नहीं लेता, किंतु वहाँ होने वाले निर्णय या घटनाएँ उसके निकटस्थ परिवेश (परिवार/विद्यालय) को प्रभावित कर उस पर अप्रत्यक्ष असर डालती हैं—जैसे माता-पिता का कार्यस्थल या स्थानीय स्कूल बोर्ड। (सूक्ष्म तंत्र = प्रत्यक्ष परिवेश जैसे घर/कक्षा; मध्य तंत्र = दो सूक्ष्म तंत्रों जैसे अभिभावक-शिक्षक का आपसी संबंध; वृहत् तंत्र = सांस्कृतिक मूल्य व कानून)।',
  },
  {
    id: 'hard3_cdp_18',
    sectionId: 'cdp',
    topicTag: 'RPwD Act 2016 · Rights & Reasonable Accommodation',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'दिव्यांगजन अधिकार अधिनियम (RPwD Act) 2016 के शैक्षिक प्रावधानों के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\n(I) यह अधिनियम दिव्यांगता को "चिकित्सीय कमी" (Medical Deficit) के बजाय सामाजिक बाधाओं और व्यक्ति की क्षति की अंतःक्रिया के रूप में देखता है।\n(II) यह 6 से 18 वर्ष की आयु के बेंचमार्क दिव्यांग बच्चों को पड़ोस के विद्यालय या विशेष विद्यालय में निःशुल्क शिक्षा का अधिकार देता है।\n(III) इसमें केवल 7 दिव्यांगताओं को मान्यता दी गई है और "विशिष्ट अधिगम अक्षमता" (SLD) को इससे बाहर रखा गया है।\nकौन-सा/से कथन सही है/हैं?',
    questionEn:
      'Consider the following statements regarding educational provisions of the Rights of Persons with Disabilities (RPwD) Act, 2016:\n(I) It views disability through a social-rights lens (interaction of impairment with societal barriers) rather than purely a medical deficit.\n(II) It entitles children with benchmark disabilities aged 6 to 18 years to free education in a neighborhood or special school.\n(III) It recognizes only 7 disabilities and excludes Specific Learning Disabilities (SLD).\nWhich of the above statements is/are correct?',
    optionsHi: [
      'केवल (I) और (II)',
      'केवल (II) और (III)',
      'केवल (I)',
      '(I), (II) और (III) सभी',
    ],
    optionsEn: [
      'Only (I) and (II)',
      'Only (II) and (III)',
      'Only (I)',
      'All (I), (II), and (III)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'RPwD अधिनियम 2016 ने 1995 के पुराने अधिनियम की 7 श्रेणियों को बढ़ाकर **21 दिव्यांगताओं** में विस्तृत किया और विशिष्ट अधिगम अक्षमता (SLD), स्वलीनता (Autism), थैलेसीमिया व एसिड अटैक सर्वाइवर्स को भी शामिल किया—इसलिए (III) गलत है। कथन (I) अधिकार-आधारित सामाजिक मॉडल और (II) 6–18 वर्ष तक निःशुल्क शिक्षा के प्रावधान को सही दर्शाते हैं।',
  },
  {
    id: 'hard3_cdp_19',
    sectionId: 'cdp',
    topicTag: 'Problem Solving · Functional Fixedness & Heuristics',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'एक विज्ञान-प्रोजेक्ट के दौरान विद्यार्थियों को एक ढीला पेंच कसना था, पर पेचकस नहीं मिला। उनकी मेज़ पर एक धातु का सिक्का रखा था, फिर भी अधिकांश विद्यार्थी केवल इस सोच में अटक गए कि "सिक्का तो केवल पैसे देने के काम आता है।" समस्या-समाधान में यह मानसिक अवरोध क्या कहलाता है?',
    questionEn:
      'During a project, students needed to tighten a loose screw without a screwdriver. Although a metal coin was lying on their desk, most students got stuck thinking "a coin is only meant for spending money." This cognitive barrier in problem-solving is known as:',
    optionsHi: [
      'एल्गोरिद्म अनुप्रयोग विधि',
      'प्रकार्यात्मक स्थिरता बाधा',
      'अनुरूपक तार्किक चिंतन',
      'अपसारी सृजनात्मक चिंतन',
    ],
    optionsEn: [
      'Algorithmic Application',
      'Functional Fixedness',
      'Analogical Reasoning',
      'Divergent Thinking',
    ],
    correctIndex: 1,
    wikhyaHi:
      'जब कोई व्यक्ति किसी वस्तु को केवल उसके पारंपरिक या सामान्य उपयोग तक सीमित मान लेता है और नई परिस्थिति में उसके वैकल्पिक उपयोग की कल्पना नहीं कर पाता, तो इस संज्ञानात्मक बाधा को "प्रकार्यात्मक स्थिरता" (Functional Fixedness) कहते हैं। इसके विपरीत, सिक्के को पेचकस की तरह उपयोग कर लेना अपसारी व सृजनात्मक चिंतन होता।',
  },
  {
    id: 'hard3_cdp_20',
    sectionId: 'cdp',
    topicTag: 'Memory & Information Processing · Elaborative Rehearsal & Dual Coding',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'कक्षा 8 के विद्यार्थियों को "असहयोग आंदोलन" की घटनाएँ दीर्घकालिक स्मृति में गहराई से संजोने में कौन-सी रणनीति सबसे अधिक प्रभावी होगी?',
    questionEn:
      'Which strategy will be most effective in helping Class 8 students encode the events of the "Non-Cooperation Movement" deeply into long-term memory?',
    optionsHi: [
      'अध्याय के मुख्य वर्षों और नामों को बीस बार एक ही क्रम में ज़ोर-ज़ोर से दोहराना',
      'घटनाओं को कारण-प्रभाव मानचित्र, स्थानीय उदाहरणों व दृश्य-मौखिक व्याख्या से जोड़ना',
      'परीक्षा से ठीक एक रात पहले लगातार चार घंटे बिना विराम पूरा अध्याय रटकर पढ़ना',
      'पाठ्यपुस्तक की प्रत्येक पंक्ति को रंगीन हाइलाइटर से रेखांकित करते हुए दोहराना',
    ],
    optionsEn: [
      'Repeating key years and names aloud twenty times in the exact same order',
      'Linking events via cause-effect maps, local examples, and dual visual cues',
      'Studying the entire chapter nonstop for four hours the night before exams',
      'Highlighting every single sentence in the textbook with a bright marker',
    ],
    correctIndex: 1,
    wikhyaHi:
      'क्रेक और लॉकहार्ट के "प्रसंस्करण के स्तर" (Levels of Processing) सिद्धांत के अनुसार "विस्तारित पुनरावृत्ति" (Elaborative Rehearsal)—अर्थात् नए ज्ञान को पूर्व ज्ञान, कारण-प्रभाव संबंधों और दृश्य-मौखिक रूपों से जोड़ना—गहरा अर्थगत कूटलेखन (Semantic Encoding) करता है। रटकर दोहराना (संधारण पुनरावृत्ति) या परीक्षा की रात रटना (Massed Practice) अल्पकालिक व सतही होता है।',
  },
  {
    id: 'hard3_cdp_21',
    sectionId: 'cdp',
    topicTag: 'Gifted & Creative Learners · Enrichment vs Repetitive Drill',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'कक्षा 7 में एक प्रतिभाशाली (Gifted) छात्रा नियमित अभ्यास-प्रश्न 10 मिनट में हल कर लेती है और फिर कक्षा में ऊब महसूस करने लगती है। शिक्षिका के लिए सबसे उपयुक्त समावेशी रणनीति कौन-सी है?',
    questionEn:
      'A gifted student in Class 7 finishes regular practice exercises in 10 minutes and begins feeling bored in class. What is the most appropriate inclusive strategy for the teacher?',
    optionsHi: [
      'उसे उसी स्तर के पच्चीस अतिरिक्त अभ्यास प्रश्न दे देना ताकि वह शांत बैठी रहे',
      'उसे उसी विषय से जुड़ा मुक्त-अंत शोध कार्य, स्रोत विश्लेषण या समृद्धिकरण देना',
      'उसे सहपाठियों की कॉपियाँ जाँचने और कक्षा अनुशासन सँभालने का स्थायी कार्य देना',
      'उसे बताना कि बाकी बच्चों के कार्य पूरा करने तक वह चुपचाप पाठ दोबारा पढ़े',
    ],
    optionsEn: [
      'Giving her twenty-five additional drill questions of the exact same level',
      'Assigning an open-ended inquiry task, source analysis, or topic enrichment',
      'Permanently making her check classmates’ notebooks and monitor discipline',
      'Telling her to silently re-read the chapter until everyone else finishes',
    ],
    correctIndex: 1,
    wikhyaHi:
      'प्रतिभाशाली विद्यार्थियों को समान स्तर के अतिरिक्त सवाल देना (विकल्प A) या उनसे लिपिकीय काम करवाना (विकल्प C) उनकी क्षमता का दुरुपयोग है। सही रणनीति "पाठ्यचर्या समृद्धिकरण" (Curriculum Enrichment) है—जहाँ वे उसी विषय की गहराई, आलोचनात्मक विश्लेषण और मौलिक अनुसंधान की ओर आगे बढ़ें।',
  },
  {
    id: 'hard3_cdp_22',
    sectionId: 'cdp',
    topicTag: 'Cooperative Learning · Reciprocal Teaching & Positive Interdependence',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'प्रभावी सहयोगात्मक अधिगम (Cooperative Learning) और केवल विद्यार्थियों को एक साथ समूह में बैठा देने के बीच अंतर को कौन-से तत्व स्पष्ट करते हैं?\n(I) सकारात्मक अन्योन्याश्रयता (Positive Interdependence) — जहाँ पूरे समूह की सफलता प्रत्येक सदस्य के योगदान पर निर्भर हो।\n(II) व्यक्तिगत उत्तरदायित्व (Individual Accountability) — ताकि कोई एक छात्र पूरा कार्य न करे और बाकी निष्क्रिय न रहें।\n(III) समजातीय (Homogeneous) समूहन — जहाँ केवल उच्च अंक वाले छात्रों का अलग और कमज़ोर छात्रों का अलग समूह बनाया जाए।\nसही विकल्प चुनिए:',
    questionEn:
      'Which elements distinguish effective Cooperative Learning from merely seating students together in a group?\n(I) Positive Interdependence — where the group’s success depends on every member’s contribution.\n(II) Individual Accountability — ensuring one student does not do all the work while others remain passive.\n(III) Homogeneous grouping — separating high scorers into one group and low scorers into another.\nChoose the correct option:',
    optionsHi: [
      'केवल (I) और (II)',
      'केवल (II) और (III)',
      'केवल (I) और (III)',
      '(I), (II) और (III) सभी',
    ],
    optionsEn: [
      'Only (I) and (II)',
      'Only (II) and (III)',
      'Only (I) and (III)',
      'All (I), (II), and (III)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'जॉनसन और जॉनसन के अनुसार प्रभावी सहयोगात्मक अधिगम के मूल स्तंभ "सकारात्मक अन्योन्याश्रयता" (I) और "व्यक्तिगत उत्तरदायित्व" (II) हैं। साथ ही सहयोगात्मक अधिगम में "विषमजातीय" (Heterogeneous—मिश्रित क्षमताओं वाले) समूह बनाए जाते हैं ताकि सहपाठी-शिक्षण हो सके, न कि क्षमता के आधार पर अलग-थलग समजातीय समूह (III गलत है)।',
  },
  {
    id: 'hard3_cdp_23',
    sectionId: 'cdp',
    topicTag: 'Piaget · Formal Operational Thought & Adolescent Egocentrism',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'कक्षा 8 की छात्रा निधि के चेहरे पर एक छोटा-सा दाना निकल आने पर वह विद्यालय जाने से मना करती है और कहती है, "आज पूरा स्कूल सिर्फ़ मेरे चेहरे को ही घूरेगा और मेरा मज़ाक उड़ाएगा!" डेविड एल्काइंड ने पियाजे के औपचारिक संक्रियात्मक चरण में किशोरों की इस प्रवृत्ति को क्या नाम दिया है?',
    questionEn:
      'After developing a tiny pimple, Class 8 student Nidhi refuses to go to school saying, "The whole school is going to stare only at my face and laugh at me!" David Elkind named this tendency in Piaget’s formal operational stage as:',
    optionsHi: [
      'किशोर व्यक्तिगत दंतकथा भ्रम',
      'किशोर काल्पनिक दर्शक प्रवृत्ति',
      'निर्जीव वस्तुओं में जीववाद बोध',
      'अदृश्य वस्तु स्थायित्व का अभाव',
    ],
    optionsEn: [
      'Adolescent Personal Fable',
      'Adolescent Imaginary Audience',
      'Pre-operational Animism',
      'Lack of Object Permanence',
    ],
    correctIndex: 1,
    wikhyaHi:
      'डेविड एल्काइंड ने किशोर अहंकेंद्रिता (Adolescent Egocentrism) के दो रूप बताए: (1) "काल्पनिक दर्शक" (Imaginary Audience)—जहाँ किशोर को लगता है कि हर व्यक्ति लगातार उसी पर ध्यान दे रहा है (जैसा निधि के मामले में है); और (2) "व्यक्तिगत दंतकथा" (Personal Fable)—जहाँ किशोर खुद को अद्वितीय या अजेय मानता है ("मेरे साथ कुछ बुरा नहीं हो सकता")। विकल्प A और B अत्यंत भ्रमित करने वाले हैं, पर यहाँ सही उत्तर "काल्पनिक दर्शक" है।',
  },
  {
    id: 'hard3_cdp_24',
    sectionId: 'cdp',
    topicTag: 'Progressive Education · John Dewey & Democratic Classroom',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'जॉन डीवी की "प्रगतिशील शिक्षा" (Progressive Education) के सिद्धांतों के अनुरूप एक उच्च प्राथमिक कक्षा का सबसे प्रामाणिक लक्षण निम्नलिखित में से कौन-सा है?',
    questionEn:
      'Which of the following is the most authentic hallmark of an upper-primary classroom aligned with John Dewey’s "Progressive Education"?',
    optionsHi: [
      'पाठ्यक्रम को बिना किसी संरचना के केवल बच्चों की तात्कालिक रुचि पर छोड़ देना',
      'विद्यालय को लोकतांत्रिक समाज मानकर वास्तविक समस्याओं पर सहयोगात्मक अन्वेषण कराना',
      'कठोर मानकीकृत परीक्षणों से सभी बच्चों को एक ही गति से समान सामग्री कंठस्थ कराना',
      'शिक्षक की भूमिका को केवल श्यामपट्ट पर व्याख्यान देने और अनुशासन रखने तक सीमित करना',
    ],
    optionsEn: [
      'Leaving the curriculum to children’s momentary whims without pedagogical structure',
      'Running school as a miniature democracy with collaborative real-life inquiry',
      'Using rigid standardized tests to make all children memorize identical content',
      'Limiting the teacher’s role solely to blackboard lecturing and strict discipline',
    ],
    correctIndex: 1,
    wikhyaHi:
      'ध्यान दें कि विकल्प (A) एक प्रचलित भ्रांति है—जॉन डीवी ने कभी "संरचना-रहित अराजक स्वतंत्रता" का समर्थन नहीं किया; बल्कि उन्होंने सार्थक अनुभव (Experiential Learning), समस्या-समाधान, और विद्यालय को "लोकतांत्रिक समाज के लघु-रूप" के तौर पर देखने पर बल दिया जहाँ शिक्षक एक सुगमकर्ता व मार्गदर्शक होता है।',
  },
  {
    id: 'hard3_cdp_25',
    sectionId: 'cdp',
    topicTag: 'Language & Thought · Sapir-Whorf, Piaget & Vygotsky Comparison',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'भाषा और चिंतन के संबंध पर विभिन्न मनोवैज्ञानिकों के दृष्टिकोणों को सुमेलित कीजिए:\n(a) जीन पियाजे — (i) प्रारंभ में भाषा और विचार स्वतंत्र रूप से विकसित होते हैं और लगभग 2–3 वर्ष की आयु में विलीन होकर मौखिक चिंतन बनाते हैं।\n(b) लेव वाइगोत्स्की — (ii) भाषा की संरचना और शब्दावली व्यक्ति के चिंतन और विश्व-दृष्टि को आकार देती है (भाषाई सापेक्षता)।\n(c) बेंजामिन व्होर्फ़ — (iii) चिंतन पहले आता है और संज्ञानात्मक विकास भाषा के विकास को निर्धारित करता है।\nसही कूट चुनिए:',
    questionEn:
      'Match the psychological perspectives on the relationship between Language and Thought:\n(a) Jean Piaget — (i) Initially language and thought develop independently and merge around age 2–3 to form verbal thought.\n(b) Lev Vygotsky — (ii) The structure and vocabulary of language shape a person’s thought and worldview (Linguistic Relativity).\n(c) Benjamin Whorf — (iii) Thought precedes language and cognitive development determines language development.\nChoose the correct code:',
    optionsHi: [
      '(a)-(iii), (b)-(i), (c)-(ii)',
      '(a)-(i), (b)-(iii), (c)-(ii)',
      '(a)-(iii), (b)-(ii), (c)-(i)',
      '(a)-(ii), (b)-(i), (c)-(iii)',
    ],
    optionsEn: [
      '(a)-(iii), (b)-(i), (c)-(ii)',
      '(a)-(i), (b)-(iii), (c)-(ii)',
      '(a)-(iii), (b)-(ii), (c)-(i)',
      '(a)-(ii), (b)-(i), (c)-(iii)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'पियाजे के अनुसार विचार (संज्ञान) पहले विकसित होता है और भाषा का नेतृत्व करता है (a-iii)। वाइगोत्स्की के अनुसार प्रारंभ के 2 वर्षों में भाषा व विचार अलग-अलग चलते हैं और फिर लगभग 2–3 वर्ष की आयु में एक-दूसरे से जुड़कर उच्चतर संज्ञानात्मक विकास को दिशा देते हैं (b-i)। सपीर-व्होर्फ़ परिकल्पना (भाषाई सापेक्षता) मानती है कि भाषा चिंतन को आकार देती है (c-ii)।',
  },
  {
    id: 'hard3_cdp_26',
    sectionId: 'cdp',
    topicTag: 'ADHD & Executive Functioning · Classroom Management',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'कक्षा 6 में अवधान-न्यूनता अतिसक्रियता विकार (ADHD) से जूझ रहे छात्र कबीर को लंबे लिखित कार्यों पर ध्यान टिकाने में कठिनाई होती है और वह बार-बार बीच में बोल पड़ता है। शिक्षिका के लिए निम्नलिखित में से कौन-सा कक्षा-हस्तक्षेप सर्वाधिक प्रभावशाली है?',
    questionEn:
      'Kabir, a Class 6 student with ADHD, struggles to sustain attention on long written tasks and frequently blurts out answers. Which classroom intervention is most effective for the teacher?',
    optionsHi: [
      'उसे कक्षा की पिछली खिड़की के पास बैठाना ताकि बाकी बच्चों का ध्यान न भटके',
      'लंबे कार्यों को छोटे चरणों में बाँटना, संक्षिप्त विराम व तुरंत प्रतिपुष्टि देना',
      'जब तक वह पूरा लिखित कार्य समाप्त न करे तब तक उसका मध्यावकाश रद्द करना',
      'उसके लिए सभी कक्षा-निर्देश एक ही बार में लंबे मौखिक अनुच्छेद में बोलकर देना',
    ],
    optionsEn: [
      'Seating him by the back window so his movement does not distract classmates',
      'Breaking tasks into small chunks with brief breaks and immediate feedback',
      'Cancelling his recess break completely until he finishes the entire task',
      'Delivering all classroom instructions at once in one long verbal paragraph',
    ],
    correctIndex: 1,
    wikhyaHi:
      'ADHD वाले विद्यार्थियों के लिए कार्य को छोटे-छोटे सुगम खंडों (Chunking) में विभाजित करना, स्पष्ट दृश्य चेकलिस्ट देना, संक्षिप्त संरचित गतिविधि-विराम और त्वरित सकारात्मक प्रतिपुष्टि देना सर्वाधिक कारगर होता है। खिड़की के पास बैठाने से विकर्षण बढ़ता है और मध्यावकाश रद्द करने से उसकी अतिरिक्त ऊर्जा निकलने का रास्ता बंद होकर बेचैनी और बढ़ जाती है।',
  },
  {
    id: 'hard3_cdp_27',
    sectionId: 'cdp',
    topicTag: 'Bandura · Social Cognitive Theory & Self-Efficacy',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'अल्बर्ट बंडूरा के सामाजिक-संज्ञानात्मक सिद्धांत के अनुसार, एक शिक्षिका उन विद्यार्थियों में "आत्म-प्रभावकारिता" (Self-Efficacy) कैसे सर्वाधिक सशक्त रूप से विकसित कर सकती है जिन्हें लगता है कि वे मानचित्र-अध्ययन कभी नहीं सीख पाएँगे?',
    questionEn:
      'According to Albert Bandura’s Social Cognitive Theory, how can a teacher most powerfully build "Self-Efficacy" in students who believe they can never master map-reading?',
    optionsHi: [
      'केवल बार-बार सामान्य प्रशंसा करते रहना जैसे "तुम बहुत होशियार हो", भले कार्य अधूरा हो',
      'क्रमबद्ध छोटे लक्ष्यों पर सफलता के अनुभव दिलाना व समान सहपाठियों के उदाहरण दिखाना',
      'उन्हें ऐसे अत्यंत कठिन मानचित्र देना जिन्हें केवल विशेषज्ञ हल कर सकें ताकि वे गंभीर बनें',
      'कक्षा के शीर्ष छात्र से उनकी तुलना करते हुए कहना कि वे भी ठीक उसी की तरह बनें',
    ],
    optionsEn: [
      'Offering repeated generic praise like "You are smart" even without task completion',
      'Structuring small mastery successes and showing similar peers succeeding by effort',
      'Giving them extremely tough expert-level maps so they take the challenge seriously',
      'Comparing them with the class topper and telling them to perform just like them',
    ],
    correctIndex: 1,
    wikhyaHi:
      'बंडूरा के अनुसार आत्म-प्रभावकारिता (किसी विशेष कार्य को कर सकने का विश्वास) का सबसे शक्तिशाली स्रोत "महारत के वास्तविक अनुभव" (Mastery Experiences) और दूसरा प्रमुख स्रोत "परोक्ष अनुभव" (Vicarious Experiences—अपने जैसे सहपाठी को प्रयास कर सफल होते देखना) है। खोखली प्रशंसा (विकल्प A) या शीर्ष छात्र से तुलना (विकल्प D) आत्म-प्रभावकारिता नहीं बढ़ाती।',
  },
  {
    id: 'hard3_cdp_28',
    sectionId: 'cdp',
    topicTag: 'Carol Dweck · Entity vs Incremental View of Intelligence',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'अभिकथन (A): जो शिक्षक विद्यार्थियों के प्रदर्शन पर "तुम्हारा यह विश्लेषण-तरीका बहुत प्रभावी रहा" जैसी प्रक्रिया-केंद्रित प्रशंसा देते हैं, वे बुद्धि के "वार्धिक दृष्टिकोण" (Incremental / Growth Mindset) को बढ़ावा देते हैं।\nतर्क (R): बुद्धि का "सत्तात्मक दृष्टिकोण" (Entity View) रखने वाले विद्यार्थी चुनौतीपूर्ण कार्य को सीखने का अवसर मानकर उत्साहपूर्वक स्वीकार करते हैं।\nसही विकल्प चुनिए:',
    questionEn:
      'Assertion (A): Teachers who give process-focused praise like "Your analytical strategy worked really well here" nurture an "Incremental View" (Growth Mindset) of intelligence.\nReason (R): Students who hold an "Entity View" of intelligence eagerly embrace challenging tasks as opportunities to learn.\nChoose the correct option:',
    optionsHi: [
      '(A) और (R) दोनों सही हैं तथा (R), (A) की सही व्याख्या करता है।',
      '(A) और (R) दोनों सही हैं, किंतु (R), (A) की सही व्याख्या नहीं करता।',
      '(A) सही है, परंतु (R) गलत है।',
      '(A) और (R) दोनों गलत हैं।',
    ],
    optionsEn: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A).',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
      '(A) is true, but (R) is false.',
      'Both (A) and (R) are false.',
    ],
    correctIndex: 2,
    wikhyaHi:
      'कैरोल ड्वेक के अनुसार प्रयास व रणनीति की प्रशंसा से बुद्धि का वार्धिक/विकासशील दृष्टिकोण (Growth Mindset) बनता है—इसलिए (A) सही है। परंतु "सत्तात्मक दृष्टिकोण" (Entity/Fixed View) रखने वाले विद्यार्थी बुद्धि को जन्मजात व अपरिवर्तनीय मानते हैं और असफलता के डर से कठिन चुनौतियों से भागते हैं—इसलिए (R) गलत है।',
  },
  {
    id: 'hard3_cdp_29',
    sectionId: 'cdp',
    topicTag: 'Multicultural & Socially Disadvantaged Learners · Funds of Knowledge',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'एक ग्रामीण विद्यालय में कई विद्यार्थी कृषि, हस्तशिल्प और स्थानीय बाज़ार के व्यावहारिक अनुभव लेकर कक्षा में आते हैं, पर मानक पाठ्यपुस्तकीय भाषा में उन्हें कठिनाई होती है। सांस्कृतिक रूप से उत्तरदायी शिक्षाशास्त्र (Culturally Responsive Pedagogy) के अनुसार शिक्षक को क्या करना चाहिए?',
    questionEn:
      'In a rural school, many students bring rich practical experience of agriculture, crafts, and local markets to class, but struggle with formal textbook register. According to Culturally Responsive Pedagogy, what should the teacher do?',
    optionsHi: [
      'विद्यार्थियों के घरेलू ज्ञान को अवैज्ञानिक बताकर केवल पाठ्यपुस्तकीय परिभाषाएँ रटवाना',
      'स्थानीय अनुभवों व ज्ञान-कोष को सेतु बनाकर औपचारिक अवधारणाओं और भाषा से जोड़ना',
      'सामाजिक विज्ञान के स्थान पर उनकी शिक्षा केवल सरल व्यावसायिक कौशल तक सीमित करना',
      'अभिभावकों को चेतावनी देना कि वे घर पर अपनी स्थानीय बोली बोलना पूरी तरह बंद करें',
    ],
    optionsEn: [
      'Dismissing home knowledge as unscientific and enforcing textbook memorization',
      'Using local experiences and Funds of Knowledge to bridge into formal concepts',
      'Limiting their schooling to basic vocational tasks instead of Social Science',
      'Warning parents to completely stop speaking their local dialect at home',
    ],
    correctIndex: 1,
    wikhyaHi:
      'सांस्कृतिक रूप से उत्तरदायी शिक्षाशास्त्र और NCF-SE 2023 वंचित या ग्रामीण पृष्ठभूमि के बच्चों के अनुभवों को "कमी" (Deficit) नहीं बल्कि "ज्ञान-कोष" (Funds of Knowledge) मानता है। स्थानीय कृषि, बाज़ार व शिल्प के अनुभवों को कक्षा के औपचारिक सिद्धांतों से जोड़कर पढ़ाने से सार्थक अधिगम और आत्मसम्मान दोनों बढ़ते हैं।',
  },
  {
    id: 'hard3_cdp_30',
    sectionId: 'cdp',
    topicTag: 'Transfer of Learning & Analogical Reasoning',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 CDP',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 CDP',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 CDP',
    questionHi:
      'कक्षा 8 के विद्यार्थियों ने नागरिक शास्त्र में "संविधान के अंतर्गत शक्तियों के पृथक्करण और नियंत्रण-संतुलन" (Checks and Balances) का सिद्धांत सीखा। एक सप्ताह बाद, विद्यालय की छात्र-परिषद के नियम बनाते समय उन्होंने स्वतः ही सुझाव दिया कि खेल बजट तय करने वाली समिति और उसका हिसाब जाँचने वाली समिति अलग-अलग होनी चाहिए। यह किसका सर्वोत्तम उदाहरण है?',
    questionEn:
      'Class 8 students learned the principle of "Separation of Powers and Checks and Balances" in Civics. A week later, while drafting rules for the school student council, they independently proposed that the committee deciding the sports budget and the committee auditing expenses should be separate. This best illustrates:',
    optionsHi: [
      'नकारात्मक अधिगम अंतरण',
      'दूरस्थ सकारात्मक अंतरण',
      'शून्य अधिगम अंतरण',
      'यांत्रिक बाह्य अनुकरण',
    ],
    optionsEn: [
      'Negative Learning Transfer',
      'Far Positive Transfer',
      'Zero Learning Transfer',
      'Mechanical External Imitation',
    ],
    correctIndex: 1,
    wikhyaHi:
      'जब किसी एक संदर्भ (नागरिक शास्त्र की कक्षा) में सीखे गए गहरे वैचारिक सिद्धांत को किसी भिन्न और वास्तविक जीवन की नई परिस्थिति (छात्र-परिषद के बजट नियम) में सफलतापूर्वक लागू किया जाता है, तो इसे "सार्थक दूरस्थ सकारात्मक अधिगम अंतरण" (Far Positive Transfer) कहा जाता है। यह रटने के बजाय वास्तविक वैचारिक समझ का उच्चतम प्रमाण है।',
  },
];
