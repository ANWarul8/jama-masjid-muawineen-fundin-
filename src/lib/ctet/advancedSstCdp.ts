import { CtetRawQuestion } from './types';

/**
 * 30 High-Level Child Development & Pedagogy (CDP) Questions (Q1–Q30)
 * Strictly aligned with CBSE CTET Paper 2 (Classes VI–VIII) Syllabus
 * Elevated analytical difficulty: Assertion-Reason, Multi-Statement, Matching & Case-Based
 * Every explanation includes NCERT Psychology / NCF 2005 / NEP 2020 / RPWD 2016 references.
 */
export const ADVANCED_SST_CDP_30: CtetRawQuestion[] = [
  {
    id: 'adv_sst_cdp_01',
    sectionId: 'cdp',
    topicTag: 'Development Principles · Cephalocaudal & Proximodistal',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'अभिकथन (A): विकास की दर सभी बालकों में एकसमान नहीं होती, किंतु विकास का क्रम (प्रतिमान) सार्वभौमिक होता है।\nकारण (R): आनुवंशिकता विकास की संभावित सीमा निर्धारित करती है और पर्यावरण उस सीमा के भीतर वास्तविक उपलब्धि को आकार देता है।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): The rate of development is not uniform across all children, yet the sequence (pattern) of development is universal.\nReason (R): Heredity sets the potential range of development while environment shapes the actual realization within that range.\nChoose the correct option:',
    optionsHi: [
      '(A) और (R) दोनों सही हैं और (R), (A) की सही व्याख्या करता है।',
      '(A) और (R) दोनों सही हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
      '(A) सही है, लेकिन (R) गलत है।',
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
      'संदर्भ: NCERT कक्षा 11 मनोविज्ञान (अध्याय 4: मानव विकास) एवं CBSE CTET पाठ्यक्रम। विकास शीर्षगामी व समीप-दूराभिमुख क्रम में सार्वभौमिक होता है, जबकि आनुवंशिकता व परिवेश की जटिल अंतःक्रिया के कारण प्रत्येक बालक में इसकी गति भिन्न होती है। अतः (A) और (R) दोनों सही हैं और (R) सही कारण है।',
    wikhyaEn:
      'Ref: NCERT Class 11 Psychology (Ch. 4: Human Development). Developmental sequence is universal, whereas individual rates differ because heredity establishes potential limits and environment shapes realization.',
  },
  {
    id: 'adv_sst_cdp_02',
    sectionId: 'cdp',
    topicTag: 'Piaget · Formal Operational Stage (Classes VI–VIII)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'जीन पियाजे के औपचारिक संक्रियात्मक चरण (11 वर्ष से अधिक) के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. किशोर परिकल्पनात्मक-निगमनात्मक चिंतन (Hypothetico-deductive reasoning) कर सकते हैं।\nII. वे केवल प्रत्यक्ष व मूर्त वस्तुओं की उपस्थिति में ही तार्किक निष्कर्ष निकाल पाते हैं।\nIII. उनमें अमूर्त न्याय, लोकतंत्र और आदर्शों पर समालोचनात्मक चिंतन की क्षमता विकसित होती है।\nकौन-सा/से कथन सही है/हैं?',
    questionEn:
      'Consider the following statements regarding Jean Piaget’s Formal Operational Stage (11+ years):\nI. Adolescents can engage in hypothetico-deductive reasoning.\nII. They can draw logical conclusions only when concrete physical objects are present.\nIII. They develop capacity for critical reflection on abstract concepts like justice and democracy.\nWhich statement(s) is/are correct?',
    optionsHi: ['केवल I और III', 'केवल I और II', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and III', 'Only I and II', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 11 मनोविज्ञान (अध्याय 4: संज्ञानात्मक विकास)। औपचारिक संक्रियात्मक अवस्था में किशोर परिकल्पनात्मक-निगमनात्मक व अमूर्त चिंतन (I व III) करते हैं। कथन II मूर्त संक्रियात्मक अवस्था (7–11 वर्ष) का लक्षण है, औपचारिक अवस्था का नहीं।',
    wikhyaEn:
      'Ref: NCERT Class 11 Psychology (Ch. 4). Formal operational thinkers handle hypothetico-deductive and abstract reasoning (I & III); dependence on concrete objects (II) belongs to the Concrete Operational stage.',
  },
  {
    id: 'adv_sst_cdp_03',
    sectionId: 'cdp',
    topicTag: 'Vygotsky · ZPD, Scaffolding & Private Speech',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'लेव वाइगोत्स्की के सामाजिक-सांस्कृतिक सिद्धांत की संकल्पनाओं को उनके सही कक्षागत उदाहरण से सुमेलित कीजिए:\nसूची-I (संकल्पना) — सूची-II (कक्षागत उदाहरण)\n(a) समीपस्थ विकास का क्षेत्र (ZPD) — (i) छात्र द्वारा कठिन मानचित्र हल करते समय स्वयं को बोलकर निर्देश देना\n(b) पाड़ / मचान (Scaffolding) — (ii) वह कार्य जिसे छात्र अकेले नहीं कर सकता, पर संकेत मिलने पर कर लेता है\n(c) निजी वाक् (Private Speech) — (iii) शिक्षक द्वारा पहले एक हल मॉडल दिखाकर धीरे-धीरे सहायता कम करना\n(d) अधिक ज्ञानी अन्य (MKO) — (iv) अधिक दक्ष सहपाठी जो समूह कार्य में मार्गदर्शक बने\nसही कूट चुनें:',
    questionEn:
      'Match Vygotsky’s sociocultural concepts with their correct classroom examples:\nList-I — List-II\n(a) Zone of Proximal Development (ZPD) — (i) Student talking aloud to self-regulate while solving a complex map\n(b) Scaffolding — (ii) Task a learner cannot do alone but accomplishes with guidance\n(c) Private Speech — (iii) Teacher modeling one step and gradually fading support\n(d) More Knowledgeable Other (MKO) — (iv) A more proficient peer guiding a collaborative group\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-iii, c-i, d-iv',
      'a-iii, b-ii, c-i, d-iv',
      'a-ii, b-i, c-iii, d-iv',
      'a-iv, b-iii, c-i, d-ii',
    ],
    optionsEn: [
      'a-ii, b-iii, c-i, d-iv',
      'a-iii, b-ii, c-i, d-iv',
      'a-ii, b-i, c-iii, d-iv',
      'a-iv, b-iii, c-i, d-ii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCF 2005 (अध्याय 2: सीखना और ज्ञान) एवं NCERT शिक्षाशास्त्र। ZPD संभावित व वास्तविक स्तर का अंतर है (ii), पाड़ अस्थायी सहायता को धीरे-धीरे घटाना है (iii), निजी वाक् स्व-नियमन का माध्यम है (i), और MKO कोई भी अधिक दक्ष सहपाठी या शिक्षक हो सकता है (iv)।',
    wikhyaEn:
      'Ref: NCF 2005 (Ch. 2: Learning & Knowledge). ZPD = (ii), Scaffolding = (iii), Private Speech = (i), and MKO = (iv).',
  },
  {
    id: 'adv_sst_cdp_04',
    sectionId: 'cdp',
    topicTag: 'Kohlberg · Moral Reasoning Stages',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'कक्षा 8 की एक छात्रा कहती है— "हमें विद्यालय के नियमों का पालन केवल सज़ा से बचने के लिए नहीं, बल्कि इसलिए करना चाहिए क्योंकि यदि नियम टूटेंगे तो पूरी व्यवस्था और सबके अधिकार खतरे में पड़ जाएंगे।" लॉरेंस कोहलबर्ग के नैतिक विकास सिद्धांत के अनुसार वह किस चरण में है?',
    questionEn:
      'A Class 8 student remarks, "We should follow school rules not merely to avoid punishment, but because if rules break down, the entire social order and everyone’s rights will collapse." According to Lawrence Kohlberg, she is at which stage?',
    optionsHi: [
      'सामाजिक व्यवस्था अभिविन्यास (चरण 4 — परंपरागत स्तर)',
      'दंड एवं आज्ञाकारिता अभिविन्यास (चरण 1 — पूर्व-परंपरागत स्तर)',
      'यांत्रिक सापेक्षिक अभिविन्यास (चरण 2 — पूर्व-परंपरागत स्तर)',
      'सार्वभौमिक नैतिक सिद्धांत अभिविन्यास (चरण 6 — उत्तर-परंपरागत स्तर)',
    ],
    optionsEn: [
      'Law and Social Order Orientation (Stage 4 — Conventional Level)',
      'Punishment and Obedience Orientation (Stage 1 — Pre-Conventional Level)',
      'Instrumental Purpose Orientation (Stage 2 — Pre-Conventional Level)',
      'Universal Ethical Principle Orientation (Stage 6 — Post-Conventional Level)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 11 मनोविज्ञान (अध्याय 4: नैतिक विकास)। जब नैतिक तर्क नियमों के पालन द्वारा सामाजिक व्यवस्था और कर्तव्य बनाए रखने पर आधारित हो, तो यह परंपरागत स्तर का चरण-4 (कानून एवं सामाजिक व्यवस्था अभिविन्यास) है। चरण-6 में व्यक्ति अन्यायपूर्ण कानून के विरुद्ध भी सार्वभौमिक मानवाधिकार चुनता है।',
    wikhyaEn:
      'Ref: NCERT Class 11 Psychology (Ch. 4). Justifying rules to uphold institutional and social order characterizes Stage 4 (Law and Order Orientation) of the Conventional Level.',
  },
  {
    id: 'adv_sst_cdp_05',
    sectionId: 'cdp',
    topicTag: 'Carol Gilligan · Critique of Kohlberg',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'अभिकथन (A): कैरोल गिलिगन ने कोहलबर्ग के नैतिक विकास सिद्धांत की आलोचना करते हुए तर्क दिया कि इसमें लैंगिक पूर्वाग्रह (Gender Bias) निहित है।\nकारण (R): कोहलबर्ग का न्याय-आधारित ढाँचा पुरुष प्रतिभागियों के नमूने पर अधिक आधारित था और इसमें संबंधों व देखभाल की नैतिकता (Ethics of Care) को पर्याप्त महत्व नहीं दिया गया।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): Carol Gilligan critiqued Kohlberg’s theory of moral development for containing gender bias.\nReason (R): Kohlberg’s justice-based framework relied heavily on male samples and underweighted the "Ethics of Care" and interpersonal responsibility.\nChoose the correct option:',
    optionsHi: [
      '(A) और (R) दोनों सही हैं और (R), (A) की सही व्याख्या करता है।',
      '(A) और (R) दोनों सही हैं, लेकिन (R), (A) की सही व्याख्या नहीं है।',
      '(A) सही है, परंतु (R) गलत है।',
      '(A) गलत है, परंतु (R) सही है।',
    ],
    optionsEn: [
      'Both (A) and (R) are true and (R) is the correct explanation of (A).',
      'Both (A) and (R) are true, but (R) is not the correct explanation of (A).',
      '(A) is true, but (R) is false.',
      '(A) is false, but (R) is true.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: CBSE CTET पेपर-2 CDP पाठ्यक्रम (कोहलबर्ग व समालोचना)। कैरोल गिलिगन ने अपनी कृति "In a Different Voice" में स्पष्ट किया कि कोहलबर्ग ने केवल पुरुष नमूनों के आधार पर न्याय की नैतिकता को सर्वोच्च माना और स्त्रियों में प्रमुख देखभाल व सहानुभूति की नैतिकता को कम आँका।',
    wikhyaEn:
      'Ref: CBSE CTET Paper 2 CDP Syllabus. Carol Gilligan argued that Kohlberg’s all-male sample prioritized an ethic of justice while overlooking an ethic of care and relational responsibility.',
  },
  {
    id: 'adv_sst_cdp_06',
    sectionId: 'cdp',
    topicTag: 'Howard Gardner · Multiple Intelligences',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'हावर्ड गार्डनर के बहुबुद्धि सिद्धांत (Multiple Intelligences) के अनुसार कक्षा 7 के सामाजिक विज्ञान शिक्षण में कौन-से कथन सत्य हैं?\nI. मानचित्र, स्थलाकृति और दिशा-दूरी की सटीक समझ स्थानिक (Spatial) बुद्धि को दर्शाती है।\nII. अपनी स्वयं की भावनाओं, पूर्वाग्रहों और सीखने की सीमाओं को समझना अंतर्वैयक्तिक (Interpersonal) बुद्धि है।\nIII. किसी एक बुद्धि का उच्च स्तर अन्य सभी बुद्धियों के उच्च स्तर की गारंटी नहीं देता।\nसही विकल्प चुनें:',
    questionEn:
      'According to Howard Gardner’s Theory of Multiple Intelligences, which statements are true in a Class 7 Social Science classroom?\nI. Accurate comprehension of maps, relief features, and spatial orientation reflects Spatial Intelligence.\nII. Understanding one’s own emotions, biases, and learning limits is Interpersonal Intelligence.\nIII. High ability in one intelligence does not guarantee high ability in all other intelligences.\nChoose the correct option:',
    optionsHi: ['केवल I और III', 'केवल I और II', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and III', 'Only I and II', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 12 मनोविज्ञान (अध्याय 1: मनोवैज्ञानिक गुणों में विभिन्नताएँ)। अपनी भावनाओं व विचारों की समझ "अंतःवैयक्तिक" (Intrapersonal) बुद्धि है, न कि "अंतर्वैयक्तिक" (Interpersonal—दूसरों को समझना)। अतः कथन II गलत है, जबकि I और III पूर्णतः सही हैं।',
    wikhyaEn:
      'Ref: NCERT Class 12 Psychology (Ch. 1: Variations in Psychological Attributes). Self-awareness is Intrapersonal intelligence (not Interpersonal), making II false while I and III are true.',
  },
  {
    id: 'adv_sst_cdp_07',
    sectionId: 'cdp',
    topicTag: 'Socialization · Primary vs Secondary Agents',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'एक किशोर छात्र घर में पारंपरिक भाषा व रीति-रिवाज सीखता है, किंतु विद्यालय की वाद-विवाद परिषद, मित्र-मंडली और डिजिटल समाचार माध्यमों से संवैधानिक मूल्यों पर बहस करना सीखता है। समाजीकरण के संदर्भ में यह उदाहरण क्या सिद्ध करता है?',
    questionEn:
      'An adolescent learns traditional customs at home, yet learns to debate constitutional values through school debate clubs, peer groups, and digital media. What does this illustrate about socialization?',
    optionsHi: [
      'समाजीकरण आजीवन प्रक्रिया है जिसमें प्राथमिक के साथ द्वितीयक अभिकरण जुड़ते हैं।',
      'विद्यालय केवल प्राथमिक समाजीकरण का स्थान है और परिवार द्वितीयक अभिकरण है।',
      'किशोरावस्था में परिवार का प्रभाव पूरी तरह समाप्त होकर केवल मीडिया बचता है।',
      'समाजीकरण एक एकतरफा प्रक्रिया है जिसमें बच्चा निष्क्रिय रूप से नियम ग्रहण करता है।',
    ],
    optionsEn: [
      'Socialization is lifelong, with secondary agents joining primary ones.',
      'School is the sole primary socializing agent while family is secondary.',
      'Family influence vanishes fully in adolescence, leaving only media.',
      'Socialization is a one-way process where children passively absorb rules.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT समाजशास्त्र व CBSE CTET CDP पाठ्यक्रम। परिवार प्राथमिक समाजीकरण का केंद्र है, जबकि विद्यालय, समवयस्क समूह (Peers) व मीडिया द्वितीयक अभिकरण हैं। बालक इनमें सक्रिय भागीदार होता है और यह प्रक्रिया जीवनपर्यन्त चलती है।',
    wikhyaEn:
      'Ref: NCERT Sociology & CTET CDP Syllabus. Family is the primary agent while school, peers, and media are secondary agents in an active, lifelong socialization process.',
  },
  {
    id: 'adv_sst_cdp_08',
    sectionId: 'cdp',
    topicTag: 'Gender as a Social Construct',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'एक पाठ्यपुस्तक में वैज्ञानिकों और स्वतंत्रता सेनानियों के लगभग सभी चित्र पुरुषों के हैं, जबकि नर्सों और गृह-प्रबंधन के चित्र केवल महिलाओं के हैं। एक जेंडर-संवेदनशील शिक्षक के रूप में सबसे प्रभावी कक्षागत हस्तक्षेप क्या होगा?',
    questionEn:
      'A textbook depicts almost all scientists and freedom fighters as men, while nurses and homemakers are shown exclusively as women. As a gender-sensitive teacher, what is the most effective classroom intervention?',
    optionsHi: [
      'छात्रों के साथ इस असंतुलन पर चर्चा करना और महिला वैज्ञानिकों के उदाहरण जोड़ना।',
      'उस अध्याय को पाठ्यक्रम से हटाकर सीधे वार्षिक परीक्षा की तैयारी शुरू करा देना।',
      'छात्रों को बताना कि ये जैविक अंतर हैं जिन्हें समाज में बदला नहीं जा सकता।',
      'लड़कियों और लड़कों के लिए अलग गृहकार्य व बैठने की अलग पंक्तियाँ तय करना।',
    ],
    optionsEn: [
      'Discussing this imbalance critically and adding real examples of women scientists.',
      'Skipping the entire chapter to save class time for annual exam preparation.',
      'Explaining to students that these reflect natural biological differences.',
      'Assigning separate homework and segregated seating rows for boys and girls.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7 सामाजिक एवं राजनीतिक जीवन-II (अध्याय 4 व 5) एवं NCF 2005 (जेंडर समानता)। जेंडर एक सामाजिक संरचना है, जैविक नियति नहीं। पाठ्यपुस्तकीय रूढ़िवादिता पर समालोचनात्मक संवाद और वैकल्पिक रोल मॉडल प्रस्तुत करना ही सर्वोत्तम शिक्षणशास्त्र है।',
    wikhyaEn:
      'Ref: NCERT Class 7 Social & Political Life-II (Ch. 4–5) & NCF 2005. Gender is a social construct; questioning textbook stereotypes and adding counter-stereotypical examples builds gender equity.',
  },
  {
    id: 'adv_sst_cdp_09',
    sectionId: 'cdp',
    topicTag: 'Progressive Education · John Dewey',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'जॉन डीवी की प्रगतिशील शिक्षा (Progressive Education) के सिद्धांतों के अनुरूप निम्नलिखित में से कौन-से कक्षागत अभ्यास हैं?\nI. कक्षा को लोकतांत्रिक समाज का लघु रूप मानकर सामूहिक समस्या-समाधान को बढ़ावा देना।\nII. मानकीकृत परीक्षाओं के अंकों के आधार पर छात्रों को स्थायी योग्यता समूहों (Ability Grouping) में बाँटना।\nIII. अनुभवात्मक अधिगम (Learning by Doing) और विद्यार्थी की जिज्ञासा को पाठ्यक्रम का केंद्र बनाना।\nसही विकल्प चुनें:',
    questionEn:
      'Which classroom practices align with John Dewey’s principles of Progressive Education?\nI. Treating the classroom as a miniature democratic community that promotes collaborative problem-solving.\nII. Dividing students into permanent ability groups based solely on standardized test scores.\nIII. Placing experiential learning ("learning by doing") and student inquiry at the center of the curriculum.\nChoose the correct option:',
    optionsHi: ['केवल I और III', 'केवल I और II', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and III', 'Only I and II', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCF 2005 (अध्याय 1 एवं 2) व जॉन डीवी का शिक्षा दर्शन। प्रगतिशील शिक्षा लोकतांत्रिक सहभागिता और अनुभवजन्य अधिगम (I व III) का समर्थन करती है, जबकि स्थायी योग्यता समूहन (Tracking/Ability Grouping) समावेशी व प्रगतिशील सिद्धांतों के विरुद्ध है।',
    wikhyaEn:
      'Ref: NCF 2005 (Ch. 1–2) & John Dewey. Progressive education champions democratic participation and experiential learning (I & III) while rejecting rigid ability tracking (II).',
  },
  {
    id: 'adv_sst_cdp_10',
    sectionId: 'cdp',
    topicTag: 'Inclusive Education · RPWD Act 2016',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'अधिगम अक्षमता/विविध आवश्यकता वाले शिक्षार्थियों को उनके लिए सर्वाधिक उपयुक्त कक्षागत समायोजन (Accommodation) से सुमेलित कीजिए:\n(a) डिस्लेक्सिया (पठन वैकल्य) — (i) स्पर्शनीय (Tactile) मानचित्र व ऑडियो पाठ\n(b) डिस्ग्राफिया (लेखन वैकल्य) — (ii) ध्वनि-संकेत, बड़े फ़ॉन्ट व मौखिक उत्तर का विकल्प\n(c) दृष्टिबाधिता (Visual Impairment) — (iii) ग्राफ़ पेपर, स्टेप-बाई-स्टेप विज़ुअल चार्ट\n(d) डिस्कैल्कुलिया (गणन वैकल्य) — (iv) पेंसिल ग्रिप, टाइपिंग या श्रुतलेखन (Scribe) की सुविधा\nसही कूट चुनें:',
    questionEn:
      'Match learners with specific disabilities/needs to the most appropriate classroom accommodation:\n(a) Dyslexia — (i) Tactile embossed maps and audio texts\n(b) Dysgraphia — (ii) Phonemic cues, large clear print, and oral response option\n(c) Visual Impairment — (iii) Graph paper and step-by-step visual math charts\n(d) Dyscalculia — (iv) Pencil grips, typing tools, or scribe support\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-iv, c-i, d-iii',
      'a-iv, b-ii, c-i, d-iii',
      'a-ii, b-iii, c-i, d-iv',
      'a-i, b-iv, c-ii, d-iii',
    ],
    optionsEn: [
      'a-ii, b-iv, c-i, d-iii',
      'a-iv, b-ii, c-i, d-iii',
      'a-ii, b-iii, c-i, d-iv',
      'a-i, b-iv, c-ii, d-iii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: RPWD अधिनियम 2016 एवं NCERT समावेशी शिक्षा मार्गदर्शिका। डिस्लेक्सिया (पठन) के लिए ध्वनि-संकेत व मौखिक विकल्प (ii), डिस्ग्राफिया (लेखन) के लिए ग्रिप/श्रुतलेखक (iv), दृष्टिबाधिता के लिए स्पर्शनीय मानचित्र व ऑडियो (i), और डिस्कैल्कुलिया (गणना) के लिए ग्राफ़ पेपर व विज़ुअल चार्ट (iii) उपयुक्त हैं।',
    wikhyaEn:
      'Ref: RPWD Act 2016 & NCERT Inclusive Education Guidelines. Dyslexia -> (ii), Dysgraphia -> (iv), Visual Impairment -> (i), Dyscalculia -> (iii).',
  },
  {
    id: 'adv_sst_cdp_11',
    sectionId: 'cdp',
    topicTag: 'Assessment FOR vs OF vs AS Learning',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'एक शिक्षिका कक्षा 8 के छात्रों को एक स्पष्ट रूब्रिक (Rubric) देती है और उनसे कहती है कि वे अपने सामाजिक विज्ञान प्रोजेक्ट की स्वयं समीक्षा करें तथा सुधार के दो बिंदु लिखें। यह अभ्यास मुख्यतः किस प्रकार के आकलन का उदाहरण है?',
    questionEn:
      'A teacher gives Class 8 students a clear rubric and asks them to review their own Social Science project and write two points for improvement. This practice primarily exemplifies:',
    optionsHi: [
      'स्व-समीक्षा हेतु अधिगम के रूप में आकलन',
      'सत्रांत उपलब्धि हेतु योगात्मक आकलन',
      'विद्यार्थियों का मानक-संदर्भित श्रेणीकरण',
      'कक्षा प्रवेश-पूर्व अभिक्षमता चयन परीक्षण',
    ],
    optionsEn: [
      'Self-Review Assessment AS Learning',
      'Summative Assessment OF Learning',
      'Norm-Referenced Student Ranking',
      'Pre-Entry Aptitude Screening Test',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NEP 2020 (पैरा 4.34: समग्र आकलन) एवं CBSE CCE/SBA दिशानिर्देश। जब विद्यार्थी रूब्रिक का उपयोग करके स्वयं अपने अधिगम की निगरानी व सुधार (स्व-आकलन / मेटाकॉग्निशन) करते हैं, तो उसे "अधिगम के रूप में आकलन" (Assessment AS Learning) कहा जाता है।',
    wikhyaEn:
      'Ref: NEP 2020 (Para 4.34) & CBSE SBA Guidelines. Self-assessment using rubrics to monitor and regulate one’s own learning is Assessment AS Learning.',
  },
  {
    id: 'adv_sst_cdp_12',
    sectionId: 'cdp',
    topicTag: 'NEP 2020 · Curricular & Pedagogical Structure',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'राष्ट्रीय शिक्षा नीति (NEP) 2020 के अंतर्गत मध्य चरण (Middle Stage: कक्षा 6 से 8) के विषय में निम्नलिखित में से कौन-से कथन सही हैं?\nI. इसमें सामाजिक विज्ञान, विज्ञान, गणित व कला में अनुभवात्मक अधिगम और विषय-आधारित अन्वेषण पर बल है।\nII. इसमें केवल रटंत स्मृति जाँचने हेतु वार्षिक बोर्ड परीक्षाओं को अनिवार्य किया गया है।\nIII. इसमें 360-डिग्री समग्र प्रगति कार्ड (Holistic Progress Card) और व्यावसायिक अनुभव (बैगलेस डेज़) का प्रावधान है।\nसही विकल्प चुनें:',
    questionEn:
      'Regarding the Middle Stage (Classes 6 to 8) under NEP 2020, which of the following statements are correct?\nI. It emphasizes experiential learning and subject-based inquiry across Social Sciences, Sciences, Math, and Arts.\nII. It mandates annual board exams focused strictly on rote memorization.\nIII. It introduces a 360-degree Holistic Progress Card and vocational exposure including bagless days.\nChoose the correct option:',
    optionsHi: ['केवल I और III', 'केवल I और II', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and III', 'Only I and II', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: राष्ट्रीय शिक्षा नीति (NEP) 2020 (पैरा 4.1, 4.26 एवं 4.35)। मध्य चरण (कक्षा 6–8) में अनुभवात्मक अधिगम, 10 बैगलेस डेज़ और 360-डिग्री समग्र प्रगति कार्ड प्रस्तावित हैं (I व III)। NEP 2020 रटंत स्मृति के विरुद्ध दक्षता-आधारित आकलन का समर्थन करती है।',
    wikhyaEn:
      'Ref: NEP 2020 (Paras 4.1, 4.26 & 4.35). Middle Stage promotes experiential learning, 10 bagless days, and 360-degree Holistic Progress Cards (I & III), opposing rote-based testing (II).',
  },
  {
    id: 'adv_sst_cdp_13',
    sectionId: 'cdp',
    topicTag: 'Constructivism · Alternative Conceptions / Errors',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'अभिकथन (A): संरचनावादी कक्षा में विद्यार्थियों की त्रुटियों और वैकल्पिक अवधारणाओं (Alternative Conceptions) को अधिगम प्रक्रिया का सार्थक हिस्सा माना जाता है।\nकारण (R): त्रुटियाँ शिक्षक को विद्यार्थी की चिंतन प्रक्रिया में झाँकने की खिड़की प्रदान करती हैं, जिससे सटीक निदानात्मक सहायता दी जा सकती है।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): In a constructivist classroom, students’ errors and alternative conceptions are treated as meaningful parts of the learning process.\nReason (R): Errors provide the teacher a window into the learner’s thinking process, enabling targeted diagnostic support.\nChoose the correct option:',
    optionsHi: [
      '(A) और (R) दोनों सही हैं और (R), (A) की सही व्याख्या करता है।',
      '(A) और (R) दोनों सही हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
      '(A) सही है, लेकिन (R) गलत है।',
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
      'संदर्भ: NCF 2005 (अध्याय 2: सीखना और ज्ञान)। संरचनावादी दृष्टिकोण में बच्चों की गलतियाँ उनकी अयोग्यता नहीं, बल्कि उनके सक्रिय अर्थ-निर्माण और चिंतन का संकेत हैं, जिन्हें समझकर शिक्षक सही पाड़ (Scaffolding) देता है।',
    wikhyaEn:
      'Ref: NCF 2005 (Ch. 2). Constructivism views errors as diagnostic windows into learners’ mental models rather than signs of failure.',
  },
  {
    id: 'adv_sst_cdp_14',
    sectionId: 'cdp',
    topicTag: 'Cognition & Emotion · Interdependence',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'एक कक्षा में छात्र प्रश्न पूछने से डरते हैं क्योंकि गलत उत्तर देने पर उनका मज़ाक उड़ाया जाता है। संज्ञान और संवेग (Cognition and Emotion) के अंतर्संबंध के संदर्भ में इसका सबसे संभावित परिणाम क्या होगा?',
    questionEn:
      'In a classroom, students hesitate to ask questions because wrong answers invite ridicule. Regarding the relationship between cognition and emotion, what is the most likely consequence?',
    optionsHi: [
      'नकारात्मक संवेग (भय व लज्जा) कार्यकारी स्मृति और उच्च-स्तरीय संज्ञानात्मक प्रसंस्करण को बाधित करेंगे।',
      'संवेग और संज्ञान पूरी तरह स्वतंत्र हैं, अतः सीखने की गुणवत्ता पर कोई प्रभाव नहीं पड़ेगा।',
      'भय से छात्रों में दीर्घकालिक आंतरिक अभिप्रेरणा और सृजनात्मकता बढ़ेगी।',
      'छात्रों की आलोचनात्मक चिंतन क्षमता बिना किसी सहायता के स्वतः विकसित हो जाएगी।',
    ],
    optionsEn: [
      'Negative emotions (fear and shame) will impair working memory and higher-order cognitive processing.',
      'Emotion and cognition are completely independent, so learning quality remains unaffected.',
      'Fear will strengthen long-term intrinsic motivation and creativity.',
      'Critical thinking will flourish automatically without psychological safety.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 11 मनोविज्ञान (अध्याय 9: अभिप्रेरणा एवं संवेग) एवं NCF 2005। संज्ञान और संवेग परस्पर गुँथे हुए (Intertwined) हैं; भय व अपमान से तनाव बढ़ता है जो ध्यान, स्मृति और समस्या-समाधान को नकारात्मक रूप से प्रभावित करता है।',
    wikhyaEn:
      'Ref: NCERT Class 11 Psychology (Ch. 9: Motivation & Emotion). Cognition and emotion are deeply intertwined; fear and shame hinder working memory and higher-order thinking.',
  },
  {
    id: 'adv_sst_cdp_15',
    sectionId: 'cdp',
    topicTag: 'Motivation · Mastery vs Performance-Avoidance Goals',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'अर्पिता इतिहास की कठिन अवधारणाओं को इसलिए गहराई से समझना चाहती है ताकि वह वर्तमान सामाजिक मुद्दों को बेहतर ढंग से विश्लेषित कर सके, जबकि रोहन केवल इतना पढ़ता है कि कक्षा में सबसे कम अंक न आएँ। उनकी अभिप्रेरणा का सटीक वर्गीकरण क्या है?',
    questionEn:
      'Arpita studies complex historical concepts deeply so she can better analyze current social issues, whereas Rohan studies just enough to avoid getting the lowest marks in class. How are their motivational orientations classified?',
    optionsHi: [
      'अर्पिता: निपुणता-उन्मुख लक्ष्य (Mastery Goal); रोहन: निष्पादन-परिहार लक्ष्य (Performance-Avoidance Goal)',
      'अर्पिता: बाह्य अभिप्रेरणा; रोहन: आंतरिक अभिप्रेरणा',
      'अर्पिता: निष्पादन-परिहार लक्ष्य; रोहन: निपुणता-उन्मुख लक्ष्य',
      'दोनों केवल बाह्य पुरस्कार-आधारित दंड परिहार से प्रेरित हैं',
    ],
    optionsEn: [
      'Arpita: Mastery-oriented goal; Rohan: Performance-avoidance goal',
      'Arpita: Extrinsic motivation; Rohan: Intrinsic motivation',
      'Arpita: Performance-avoidance goal; Rohan: Mastery-oriented goal',
      'Both are driven solely by extrinsic reward seeking',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: CBSE CTET CDP (अभिप्रेरणा एवं अधिगम — Achievement Goal Theory)। ज्ञान की गहरी समझ व दक्षता हेतु सीखना "निपुणता लक्ष्य" (Mastery-Approach) है, जबकि असफलता या शर्मिंदगी से बचने हेतु प्रयास करना "निष्पादन-परिहार लक्ष्य" (Performance-Avoidance) कहलाता है।',
    wikhyaEn:
      'Ref: CTET CDP Syllabus (Motivation & Goal Orientation). Seeking deep understanding is a Mastery goal, while studying merely to avoid looking incompetent is a Performance-Avoidance goal.',
  },
  {
    id: 'adv_sst_cdp_16',
    sectionId: 'cdp',
    topicTag: 'Attribution Theory · Weiner (Locus & Controllability)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'एक छात्र परीक्षा में कम अंक आने पर कहता है— "मेरी रणनीति सही नहीं थी और मैंने मानचित्र अभ्यास पर्याप्त नहीं किया, अगली बार बेहतर योजना बनाऊँगा।" वाइनर के गुणारोपण सिद्धांत (Attribution Theory) के अनुसार वह असफलता का कारण किसे मान रहा है?',
    questionEn:
      'After scoring low on a test, a student says, "My study strategy was weak and I did not practice maps enough; I will plan better next time." According to Weiner’s Attribution Theory, how is he attributing failure?',
    optionsHi: [
      'आंतरिक, अस्थिर और नियंत्रणीय कारक (Internal, Unstable, Controllable)',
      'आंतरिक, स्थिर और अनियंत्रणीय कारक (Internal, Stable, Uncontrollable)',
      'बाह्य, स्थिर और अनियंत्रणीय कारक (External, Stable, Uncontrollable)',
      'बाह्य, अस्थिर और अनियंत्रणीय कारक (External, Unstable, Uncontrollable)',
    ],
    optionsEn: [
      'Internal, unstable, and controllable factor',
      'Internal, stable, and uncontrollable factor',
      'External, stable, and uncontrollable factor',
      'External, unstable, and uncontrollable factor',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: CBSE CTET Paper-2 CDP (अभिप्रेरणा व असफलता का गुणारोपण)। प्रयास और अध्ययन-रणनीति विद्यार्थी के अपने भीतर (आंतरिक), परिवर्तनशील (अस्थिर) और उसके नियंत्रण में (नियंत्रणीय) होते हैं। यही गुणारोपण सीखने की लचीलापन व वृद्धि मानसिकता (Growth Mindset) बढ़ाता है।',
    wikhyaEn:
      'Ref: CTET CDP (Weiner’s Attribution Theory). Effort and strategy are internal, unstable (changeable), and controllable—the healthiest attribution for resilience and future improvement.',
  },
  {
    id: 'adv_sst_cdp_17',
    sectionId: 'cdp',
    topicTag: 'Metacognition · Self-Regulated Learning',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'अधिसंज्ञान (Metacognition) के संबंध में निम्नलिखित कथनों का परीक्षण कीजिए:\nI. यह "अपनी स्वयं की चिंतन और अधिगम प्रक्रिया के बारे में सोचने व उसे नियंत्रित करने" की क्षमता है।\nII. पढ़ने के दौरान स्वयं से प्रश्न पूछना कि "क्या मैं इस अनुच्छेद का तर्क समझ पा रहा हूँ?" अधिसंज्ञानात्मक निगरानी है।\nIII. अधिसंज्ञानात्मक कौशल जन्मजात होते हैं और उन्हें विद्यालय में सिखाया नहीं जा सकता।\nसही विकल्प चुनें:',
    questionEn:
      'Examine the following statements about Metacognition:\nI. It is the ability to think about, monitor, and regulate one’s own thinking and learning processes.\nII. Pausing while reading to ask oneself, "Am I following the argument of this paragraph?" is metacognitive monitoring.\nIII. Metacognitive skills are strictly innate and cannot be taught in school.\nChoose the correct option:',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 11 मनोविज्ञान (अध्याय 8: चिंतन) एवं NCF 2005। अधिसंज्ञान में योजना बनाना, निगरानी करना और मूल्यांकन करना शामिल है (I व II)। यह कौशल मॉडलिंग, रिफ्लेक्टिव जर्नल व स्व-प्रश्नोत्तरी के माध्यम से सिखाया जा सकता है, अतः कथन III गलत है।',
    wikhyaEn:
      'Ref: NCERT Class 11 Psychology (Ch. 8: Thinking) & NCF 2005. Metacognition involves planning, monitoring, and evaluating one’s own learning (I & II) and can definitely be taught (III is false).',
  },
  {
    id: 'adv_sst_cdp_18',
    sectionId: 'cdp',
    topicTag: 'Language & Thought · Piaget vs Vygotsky',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'भाषा और चिंतन के संबंध में जीन पियाजे और लेव वाइगोत्स्की के विचारों के बीच मुख्य सैद्धांतिक अंतर क्या है?',
    questionEn:
      'What is the key theoretical difference between Jean Piaget and Lev Vygotsky regarding the relationship between language and thought?',
    optionsHi: [
      'पियाजे चिंतन को भाषा से पूर्व मानते हैं; वाइगोत्स्की दोनों को आरंभ में स्वतंत्र व बाद में विलीन मानते हैं।',
      'दोनों मानते हैं कि भाषा केवल यांत्रिक अनुकरण व बाह्य पुनर्बलन से आती है और इसका चिंतन से संबंध नहीं है।',
      'पियाजे निजी वाक् को स्व-नियमन का मुख्य उपकरण मानते हैं, जबकि वाइगोत्स्की इसे अहंकेंद्रित अपरिपक्वता कहते हैं।',
      'वाइगोत्स्की के अनुसार विचार सदैव भाषा से पूर्णतः पूर्ववर्ती है और इसमें सामाजिक-सांस्कृतिक परिवेश की भूमिका नहीं है।',
    ],
    optionsEn: [
      'Piaget held that thought precedes language; Vygotsky held both start independently and merge around age 3.',
      'Both argued that language arises purely from mechanical reinforcement and has no link to cognitive thought.',
      'Piaget viewed private speech as a vital self-regulatory tool, whereas Vygotsky dismissed it as egocentrism.',
      'Vygotsky believed thought strictly precedes language with no role for social or cultural interactions.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 11 मनोविज्ञान (अध्याय 8: भाषा और चिंतन)। पियाजे ने चिंतन को प्राथमिक माना और बच्चे के स्वयं से बोलने को "अहंकेंद्रित वाक्" कहा, जबकि वाइगोत्स्की ने इसे "निजी वाक्" कहकर स्व-नियमन व चिंतन विकास का सशक्त साधन बताया।',
    wikhyaEn:
      'Ref: NCERT Class 11 Psychology (Ch. 8: Language & Thought). Piaget saw thought as preceding language (calling self-talk egocentric), while Vygotsky saw language merging with thought to drive self-regulation.',
  },
  {
    id: 'adv_sst_cdp_19',
    sectionId: 'cdp',
    topicTag: 'Gifted & Creative Learners · Enrichment vs Acceleration',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'प्रतिभाशाली (Gifted) एवं सृजनात्मक शिक्षार्थियों के शिक्षण हेतु निम्नलिखित में से कौन-सी रणनीतियाँ प्रभावी हैं?\nI. उच्च-स्तरीय मुक्त-अंत (Open-ended) परियोजनाएँ और स्वतंत्र अन्वेषण (Enrichment) प्रदान करना।\nII. अपसारी चिंतन (Divergent Thinking) और बहु-दृष्टिकोण समाधानों को प्रोत्साहित करना।\nIII. उन्हें अन्य छात्रों से अलग-थलग कर केवल दोहराव वाले अतिरिक्त अभ्यास प्रश्न देना।\nसही विकल्प चुनें:',
    questionEn:
      'Which strategies are effective for teaching gifted and creative learners?\nI. Providing open-ended enrichment projects and independent inquiry.\nII. Encouraging divergent thinking and multi-perspective problem solving.\nIII. Isolating them from peers and giving repetitive extra drill worksheets.\nChoose the correct option:',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 12 मनोविज्ञान (अध्याय 1: प्रतिभाशाली व सृजनात्मकता) एवं समावेशी शिक्षा। प्रतिभाशाली बच्चों को समृद्धिकरण (Enrichment) और अपसारी चिंतन के अवसर चाहिए (I व II)। दोहराव वाले अतिरिक्त कार्य व अलगाव (III) उनकी जिज्ञासा को कुंठित करते हैं।',
    wikhyaEn:
      'Ref: NCERT Class 12 Psychology (Ch. 1). Gifted learners thrive on open-ended enrichment and divergent inquiry (I & II), not repetitive drills or social isolation (III).',
  },
  {
    id: 'adv_sst_cdp_20',
    sectionId: 'cdp',
    topicTag: 'Attention Deficit & Hyperactivity (ADHD) · Support',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'कक्षा 6 का एक छात्र (ADHD से प्रभावित) लंबे व्याख्यान के दौरान ध्यान केंद्रित नहीं कर पाता और बार-बार अपनी सीट से उठ जाता है। समावेशी कक्षा में शिक्षक की सर्वोत्तम प्रतिक्रिया क्या होनी चाहिए?',
    questionEn:
      'A Class 6 student with ADHD struggles to sustain focus during long lectures and frequently leaves his seat. What is the teacher’s best response in an inclusive classroom?',
    optionsHi: [
      'कार्यों को छोटे खंडों में बाँटना, स्पष्ट दृश्य संकेत और संरचित गतिविधि-विराम देना।',
      'उसे कक्षा की सबसे पिछली पंक्ति में बैठाना और उठने पर गृहकार्य दोगुना कर देना।',
      'अभिभावकों को सलाह देना कि वे उसका दाखिला किसी अलग विशेष विद्यालय में करा दें।',
      'उसके पाठ्यक्रम से सभी विश्लेषणात्मक प्रश्न हटाकर केवल श्यामपट्ट से नकल लिखवाना।',
    ],
    optionsEn: [
      'Breaking tasks into smaller chunks with clear visual cues and movement breaks.',
      'Seating him at the very back and doubling his homework whenever he stands up.',
      'Advising parents to immediately transfer him to a segregated special school.',
      'Removing all analytical questions and asking him only to copy board notes.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT समावेशी शिक्षा हस्तपुस्तिका एवं RPWD 2016। ADHD वाले विद्यार्थियों के लिए कार्य-विखंडन (Chunking), स्पष्ट दिनचर्या, दृश्य संकेत और संरचित गतिविधि-विराम सबसे कारगर समायोजन हैं; दंड या अलगाव वर्जित हैं।',
    wikhyaEn:
      'Ref: NCERT Inclusive Education Handbook. Task chunking, clear visual prompts, and structured movement breaks effectively support learners with ADHD without stigmatization.',
  },
  {
    id: 'adv_sst_cdp_21',
    sectionId: 'cdp',
    topicTag: 'Problem Solving · Functional Fixedness vs Heuristics',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'जब एक छात्र किसी नई समस्या को हल करने के लिए केवल एक ही पारंपरिक तरीके पर अड़ा रहता है और किसी वस्तु या अवधारणा के वैकल्पिक उपयोग की कल्पना नहीं कर पाता, तो इस संज्ञानात्मक बाधा को क्या कहते हैं?',
    questionEn:
      'When a student remains stuck on a single conventional method to solve a new problem and cannot imagine alternative uses of an object or concept, this cognitive barrier is called:',
    optionsHi: [
      'प्रकार्यात्मक स्थिरता',
      'स्वतःशोध विधि',
      'साधन-साध्य विश्लेषण',
      'अनुरूप चिंतन',
    ],
    optionsEn: [
      'Functional Fixedness',
      'Heuristic Method',
      'Means-Ends Analysis',
      'Analogical Reasoning',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 11 मनोविज्ञान (अध्याय 8: समस्या-समाधान में बाधाएँ)। प्रकार्यात्मक स्थिरता (Functional Fixedness) व दृढ़ मानसिक विन्यास समस्या-समाधान में बाधा बनते हैं, जबकि स्वतःशोध (Heuristics), साधन-साध्य विश्लेषण व अनुरूप चिंतन सहायक रणनीतियाँ हैं।',
    wikhyaEn:
      'Ref: NCERT Class 11 Psychology (Ch. 8: Obstacles to Problem Solving). Functional fixedness and rigid mental sets impede creative problem solving, whereas heuristics and means-ends analysis facilitate it.',
  },
  {
    id: 'adv_sst_cdp_22',
    sectionId: 'cdp',
    topicTag: 'Memory & Meaningful Learning · Ausubel & Elaboration',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'अभिकथन (A): ऐतिहासिक घटनाओं को केवल तिथियों की सूची की तरह रटने की तुलना में उन्हें कारण-परिणाम और पूर्व ज्ञान से जोड़कर पढ़ना दीर्घकालिक स्मृति को मजबूत करता है।\nकारण (R): विस्तारण पूर्वाभ्यास (Elaborative Rehearsal) और अर्थपूर्ण कूटसंकेतन नई जानकारी को मौजूदा स्कीमा नेटवर्क में गहराई से संबद्ध करते हैं।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): Studying historical events through cause-effect links and prior knowledge produces stronger long-term retention than rote memorization of date lists.\nReason (R): Elaborative rehearsal and meaningful encoding integrate new information deeply into existing schema networks.\nChoose the correct option:',
    optionsHi: [
      '(A) और (R) दोनों सही हैं और (R), (A) की सही व्याख्या करता है।',
      '(A) और (R) दोनों सही हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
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
      'संदर्भ: NCERT कक्षा 11 मनोविज्ञान (अध्याय 7: मानव स्मृति — प्रक्रमण के स्तर व अर्थपूर्ण कूटसंकेतन)। गहन अर्थपूर्ण प्रक्रमण (Elaborative Rehearsal) नई संकल्पनाओं को पूर्व स्कीमा से जोड़कर दीर्घकालिक स्मृति को स्थायी बनाता है।',
    wikhyaEn:
      'Ref: NCERT Class 11 Psychology (Ch. 7: Human Memory — Levels of Processing). Deep elaborative rehearsal links new concepts to prior schemas for durable long-term memory.',
  },
  {
    id: 'adv_sst_cdp_23',
    sectionId: 'cdp',
    topicTag: 'Bronfenbrenner · Ecological Systems Theory',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'यूरी ब्रॉन्फेनब्रेनर के पारिस्थितिक तंत्र सिद्धांत (Ecological Systems Theory) के स्तरों को सही उदाहरण से सुमेलित कीजिए:\n(a) सूक्ष्म तंत्र (Microsystem) — (i) माता-पिता के कार्यस्थल की नीति जो बच्चे के साथ उनके समय को प्रभावित करे\n(b) मध्य तंत्र (Mesosystem) — (ii) परिवार, विद्यालय और सहपाठी जिनसे बच्चा प्रत्यक्ष जुड़ता है\n(c) बाह्य तंत्र (Exosystem) — (iii) समाज की व्यापक सांस्कृतिक मान्यताएँ व संवैधानिक कानून\n(d) बृहत् तंत्र (Macrosystem) — (iv) माता-पिता और शिक्षक के बीच संवाद (PTM संबंध)\nसही कूट चुनें:',
    questionEn:
      'Match Urie Bronfenbrenner’s ecological systems with the correct example:\n(a) Microsystem — (i) Parents’ workplace policy affecting their time with the child\n(b) Mesosystem — (ii) Family, school, and peers with whom the child interacts directly\n(c) Exosystem — (iii) Broad cultural beliefs, economic systems, and constitutional laws\n(d) Macrosystem — (iv) Communication and relationship between parents and teachers (PTM)\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-iv, c-i, d-iii',
      'a-ii, b-i, c-iv, d-iii',
      'a-iv, b-ii, c-i, d-iii',
      'a-ii, b-iv, c-iii, d-i',
    ],
    optionsEn: [
      'a-ii, b-iv, c-i, d-iii',
      'a-ii, b-i, c-iv, d-iii',
      'a-iv, b-ii, c-i, d-iii',
      'a-ii, b-iv, c-iii, d-i',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 11 मनोविज्ञान (अध्याय 4: विकास का संदर्भ — ब्रॉन्फेनब्रेनर मॉडल)। सूक्ष्म तंत्र प्रत्यक्ष परिवेश है (ii), मध्य तंत्र सूक्ष्म तंत्रों के आपसी संबंध हैं (iv), बाह्य तंत्र अप्रत्यक्ष संस्थाएँ हैं (i), और बृहत् तंत्र व्यापक संस्कृति व नीतियाँ हैं (iii)।',
    wikhyaEn:
      'Ref: NCERT Class 11 Psychology (Ch. 4: Context of Development). Microsystem = (ii), Mesosystem = (iv), Exosystem = (i), Macrosystem = (iii).',
  },
  {
    id: 'adv_sst_cdp_24',
    sectionId: 'cdp',
    topicTag: 'Adolescent Identity · Erikson & Imaginary Audience',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'कक्षा 8 का एक किशोर अपने कपड़ों पर मामूली दाग देखकर विद्यालय जाने से मना करता है और सोचता है कि पूरा विद्यालय केवल उसी को घूर रहा होगा। डेविड एल्काइंड के अनुसार किशोर अहंकेंद्रिता (Adolescent Egocentrism) का यह रूप क्या कहलाता है?',
    questionEn:
      'A Class 8 adolescent refuses to attend school because of a tiny stain on his shirt, convinced that the entire school will stare only at him. According to David Elkind, this form of adolescent egocentrism is called:',
    optionsHi: [
      'काल्पनिक दर्शक (Imaginary Audience)',
      'व्यक्तिगत दंतकथा (Personal Fable)',
      'वस्तु स्थायित्व (Object Permanence)',
      'जीववाद (Animism)',
    ],
    optionsEn: [
      'Imaginary Audience',
      'Personal Fable',
      'Object Permanence',
      'Animism',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 11 मनोविज्ञान (अध्याय 4: किशोरावस्था में संज्ञानात्मक विकास)। "काल्पनिक दर्शक" किशोरों का यह विश्वास है कि दूसरे लोग हमेशा उन पर ध्यान दे रहे हैं, जबकि "व्यक्तिगत दंतकथा" अपनी विशिष्टता व अजेयता का भ्रम है।',
    wikhyaEn:
      'Ref: NCERT Class 11 Psychology (Ch. 4: Adolescence). "Imaginary Audience" is the adolescent belief that others are constantly watching and evaluating them.',
  },
  {
    id: 'adv_sst_cdp_25',
    sectionId: 'cdp',
    topicTag: 'Universal Design for Learning (UDL)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'अधिगम के लिए सार्वभौमिक अभिकल्प (Universal Design for Learning — UDL) के तीन मूल सिद्धांतों में क्या शामिल है?\nI. प्रस्तुतीकरण के बहु-माध्यम (Multiple Means of Representation — पाठ, ऑडियो, मानचित्र, मॉडल)।\nII. अभिव्यक्ति व क्रिया के बहु-माध्यम (Multiple Means of Action & Expression)।\nIII. संलग्नता के बहु-माध्यम (Multiple Means of Engagement)।\nसही विकल्प चुनें:',
    questionEn:
      'Which of the following are included in the three core principles of Universal Design for Learning (UDL)?\nI. Multiple Means of Representation (text, audio, maps, models).\nII. Multiple Means of Action and Expression.\nIII. Multiple Means of Engagement.\nChoose the correct option:',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NEP 2020 एवं समावेशी शिक्षाशास्त्र (UDL Framework)। UDL एकल कठोर शिक्षण पद्धति के बजाय प्रस्तुतीकरण (What of learning), अभिव्यक्ति (How of learning) और संलग्नता (Why of learning) के बहुविध मार्ग उपलब्ध कराकर सभी शिक्षार्थियों को समाहित करता है।',
    wikhyaEn:
      'Ref: NEP 2020 & Inclusive Pedagogy. UDL rests on all three pillars: Multiple Means of Representation, Action & Expression, and Engagement.',
  },
  {
    id: 'adv_sst_cdp_26',
    sectionId: 'cdp',
    topicTag: 'Socio-Economic Diversity & First-Generation Learners',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'हाशिए पर स्थित और प्रथम-पीढ़ी (First-Generation) शिक्षार्थियों की सफलता सुनिश्चित करने के लिए एक शिक्षक को किस धारणा से बचना चाहिए?',
    questionEn:
      'To ensure the academic success of marginalized and first-generation learners, which belief/practice must a teacher strictly avoid?',
    optionsHi: [
      'यह मान लेना कि इनकी पृष्ठभूमि के कारण इनकी शैक्षणिक क्षमता स्वाभाविक रूप से कम है।',
      'उनके सामुदायिक अनुभवों व घरेलू भाषा को कक्षा के उदाहरणों में सम्मानपूर्वक जोड़ना।',
      'अतिरिक्त विद्यालयी संसाधन, सहपाठी सहयोग और सकारात्मक उच्च अपेक्षाएँ बनाए रखना।',
      'सांस्कृतिक रूप से संवेदनशील, विविध और लचीली कक्षागत आकलन विधियों का प्रयोग करना।',
    ],
    optionsEn: [
      'Assuming their background inherently limits their academic capacity.',
      'Integrating their community experiences and home language respectfully.',
      'Maintaining high expectations with peer support and school scaffolding.',
      'Using culturally responsive, diverse, and flexible assessment methods.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCF 2005 (अध्याय 4: विद्यालय एवं कक्षा का वातावरण) व RTE 2009। कमी-आधारित मॉडल (Deficit Perspective) तथा कम अपेक्षाएँ (Self-fulfilling Prophecy) वंचित पृष्ठभूमि के विद्यार्थियों को हानि पहुँचाती हैं; शिक्षक को उनकी सांस्कृतिक पूँजी को संसाधन मानना चाहिए।',
    wikhyaEn:
      'Ref: NCF 2005 (Ch. 4) & RTE 2009. Teachers must reject the deficit model and low expectations, instead viewing learners’ community knowledge as an educational asset.',
  },
  {
    id: 'adv_sst_cdp_27',
    sectionId: 'cdp',
    topicTag: 'Transfer of Learning · Positive vs Negative',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'कक्षा 7 के छात्र भूगोल में अक्षांश-देशांतर व समय-क्षेत्र सीखने के बाद इतिहास के समुद्री व्यापार मार्गों और मानसून पवन की दिशा को बेहतर समझ पाते हैं। यह किस प्रकार के अधिगम स्थानांतरण (Transfer of Learning) का उदाहरण है?',
    questionEn:
      'After learning latitudes, longitudes, and wind belts in Geography, Class 7 students better grasp maritime trade routes and monsoon navigation in History. This is an example of:',
    optionsHi: [
      'सकारात्मक पार्श्व स्थानांतरण',
      'नकारात्मक अधिगम स्थानांतरण',
      'शून्य अधिगम स्थानांतरण',
      'यांत्रिक शास्त्रीय अनुबंधन',
    ],
    optionsEn: [
      'Positive Lateral Transfer',
      'Negative Learning Transfer',
      'Zero Learning Transfer',
      'Classical Conditioning',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: CBSE CTET Paper-2 CDP (अधिगम का स्थानांतरण)। जब एक विषय में अर्जित ज्ञान व सिद्धांत दूसरे समान-स्तरीय विषय की समझ को सुगम बनाते हैं, तो इसे सकारात्मक पार्श्व स्थानांतरण कहते हैं।',
    wikhyaEn:
      'Ref: CTET CDP (Transfer of Learning). When concepts mastered in one subject aid comprehension in another subject at a comparable level, it is positive lateral transfer.',
  },
  {
    id: 'adv_sst_cdp_28',
    sectionId: 'cdp',
    topicTag: 'Cooperative Learning · Jigsaw & Positive Interdependence',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'सच्चे सहकारी अधिगम (Cooperative Learning — जैसे जिगसॉ तकनीक) के अनिवार्य तत्व कौन-से हैं?\nI. सकारात्मक अन्योन्याश्रयता (Positive Interdependence) — एक की सफलता समूह की सफलता से जुड़ी हो।\nII. व्यक्तिगत जवाबदेही (Individual Accountability) — प्रत्येक सदस्य का योगदान स्पष्ट हो।\nIII. केवल एक मेधावी छात्र द्वारा पूरा प्रोजेक्ट बना लेना और बाकी सदस्यों का निष्क्रिय रहना।\nसही विकल्प चुनें:',
    questionEn:
      'Which are essential elements of genuine Cooperative Learning (such as the Jigsaw technique)?\nI. Positive Interdependence — each member’s success is linked to the group’s success.\nII. Individual Accountability — every member’s learning and contribution is clear.\nIII. One high-achieving student completing the entire project while others remain passive.\nChoose the correct option:',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCF 2005 (सहयोगी अधिगम) एवं जॉनसन व जॉनसन मॉडल। सकारात्मक अन्योन्याश्रयता और व्यक्तिगत जवाबदेही सहकारी अधिगम की नींव हैं (I व II)। III "सोशल लोफ़िंग" (निष्क्रियता) का दोष है जिसे जिगसॉ विधि दूर करती है।',
    wikhyaEn:
      'Ref: NCF 2005 & Johnson & Johnson Cooperative Learning Model. Positive interdependence and individual accountability (I & II) prevent passive "social loafing" (III).',
  },
  {
    id: 'adv_sst_cdp_29',
    sectionId: 'cdp',
    topicTag: 'Social Learning Theory · Albert Bandura',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'अल्बर्ट बंडूरा के सामाजिक संज्ञानात्मक सिद्धांत के अनुसार प्रेक्षणात्मक अधिगम (Observational Learning) के चार चरणों का सही तार्किक क्रम कौन-सा है?',
    questionEn:
      'According to Albert Bandura’s Social Cognitive Theory, what is the correct logical sequence of the four processes of Observational Learning?',
    optionsHi: [
      'अवधान (Attention) → धारण (Retention) → पुनरुत्पादन (Reproduction) → अभिप्रेरणा (Motivation)',
      'धारण (Retention) → अवधान (Attention) → अभिप्रेरणा (Motivation) → पुनरुत्पादन (Reproduction)',
      'अभिप्रेरणा (Motivation) → पुनरुत्पादन (Reproduction) → अवधान (Attention) → धारण (Retention)',
      'अवधान (Attention) → पुनरुत्पादन (Reproduction) → धारण (Retention) → अभिप्रेरणा (Motivation)',
    ],
    optionsEn: [
      'Attention → Retention → Reproduction → Motivation',
      'Retention → Attention → Motivation → Reproduction',
      'Motivation → Reproduction → Attention → Retention',
      'Attention → Reproduction → Retention → Motivation',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 11 मनोविज्ञान (अध्याय 6: अधिगम — प्रेक्षणात्मक अधिगम)। बंडूरा के अनुसार मॉडल के व्यवहार को सीखने के लिए पहले उस पर ध्यान देना (Attention), फिर स्मृति में सहेजना (Retention), फिर व्यवहार में उतारना (Reproduction) और अंततः अभिप्रेरणा/पुनर्बलन (Motivation) आवश्यक है।',
    wikhyaEn:
      'Ref: NCERT Class 11 Psychology (Ch. 6: Learning). Bandura’s four sequential steps are Attention, Retention, Motor Reproduction, and Motivation.',
  },
  {
    id: 'adv_sst_cdp_30',
    sectionId: 'cdp',
    topicTag: 'Individual Differences · Differentiated Instruction',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · CDP',
    examTagEn: 'CTET SST High-Level · CDP',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · CDP',
    questionHi:
      'अभिकथन (A): वैयक्तिक विभिन्नताओं वाली कक्षा में "एक ही आकार सबके लिए" (One-size-fits-all) शिक्षण रणनीति अप्रभावी सिद्ध होती है।\nकारण (R): शिक्षार्थियों के पूर्व अनुभव, अधिगम गति, भाषाई पृष्ठभूमि और रुचियाँ भिन्न होती हैं, अतः विभेदित अनुदेशन (Differentiated Instruction) आवश्यक है।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): A "one-size-fits-all" teaching strategy proves ineffective in a classroom with individual differences.\nReason (R): Learners differ in prior experiences, learning pace, linguistic backgrounds, and interests, making differentiated instruction essential.\nChoose the correct option:',
    optionsHi: [
      '(A) और (R) दोनों सही हैं और (R), (A) की सही व्याख्या करता है।',
      '(A) और (R) दोनों सही हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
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
      'संदर्भ: NCF 2005 (अध्याय 2 व 4) एवं NEP 2020। विद्यार्थियों की विविध आवश्यकताओं और सीखने की गति के अनुरूप सामग्री, प्रक्रिया और प्रस्तुति में लचीलापन (Differentiated Instruction) लाना ही समतामूलक शिक्षा का आधार है।',
    wikhyaEn:
      'Ref: NCF 2005 & NEP 2020. Because learners vary in readiness, language, and interests, differentiated instruction is essential instead of uniform one-size-fits-all delivery.',
  },
];
