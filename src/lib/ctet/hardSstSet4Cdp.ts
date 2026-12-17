import { CtetRawQuestion } from './types';

/**
 * HARD CTET PAPER 2 SST — SET 4 (LATEST PATTERN 2022–2026) · CDP (Q1–Q30)
 * - 30 Brand-New Conceptual & Classroom Application Bilingual Questions (Hindi + English)
 * - 0% overlap with Hard Set 1, Set 2, Set 3, and all archive CDP banks
 * - Tricky & confusing distractors + Detailed Hindi Explanation (`wikhyaHi`) on every question
 */

const TAG = {
  examTagEn: 'CTET Hard SST Set 4 (2022–2026) · CDP',
  examTagHi: 'CTET हार्ड SST सेट 4 (2022–2026) · बाल विकास',
  examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ 4 (2022–2026) · سی ڈی پی',
};

export const HARD_SST_SET4_CDP_30: CtetRawQuestion[] = [
  {
    id: 'hard4_cdp_01',
    sectionId: 'cdp',
    topicTag: 'Principles of Development — Proximodistal',
    languageMode: 'bilingual',
    questionHi:
      'एक शिशु पहले अपने धड़ और कंधों पर नियंत्रण पाता है, उसके बाद पूरे हाथ से किसी खिलौने को पकड़ता है और अंत में अँगूठे व तर्जनी की सहायता से (पिंसर ग्रिप) छोटे दाने उठा पाता है। यह गत्यात्मक क्रम विकास के किस सिद्धांत का उदाहरण है?',
    questionEn:
      'An infant first gains control over the torso and shoulders, then grasps a toy using the whole hand, and finally picks up tiny beads using thumb and forefinger (pincer grasp). This motor sequence exemplifies which principle of development?',
    optionsHi: [
      'सिर से पैर की ओर शीर्षगामी विकास सिद्धांत',
      'केंद्र से परिधि की ओर समीपदूराभिमुख सिद्धांत',
      'समस्त बालकों में समान प्रतिमान का सिद्धांत',
      'विशिष्ट से सामान्य की ओर विकास का सिद्धांत',
    ],
    optionsEn: [
      'Cephalocaudal Principle of head-to-toe growth',
      'Proximodistal Principle of center-to-outward growth',
      'Principle of Uniform Pattern across development',
      'Principle of development from specific to general',
    ],
    correctIndex: 1,
    wikhyaHi:
      'समीपदूराभिमुख (Proximodistal) सिद्धांत के अनुसार विकास शरीर के केंद्र (रीढ़/धड़) से बाहर की परिधि (कंधे → हाथ → उंगलियाँ) की ओर होता है। इसके विपरीत शीर्षगामी (Cephalocaudal) सिद्धांत सिर से पैर की दिशा को दर्शाता है, तथा विकास सदैव सामान्य से विशिष्ट की ओर चलता है, न कि विशिष्ट से सामान्य की ओर।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_02',
    sectionId: 'cdp',
    topicTag: 'Sensitive Period vs Critical Period',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    questionHi:
      'नीचे दिए गए अभिकथन (A) और कारण (R) को पढ़कर सही विकल्प चुनिए:\nअभिकथन (A): प्रारंभिक बाल्यावस्था को भाषा विकास का "संवेदनशील काल" (Sensitive Period) माना जाता है।\nकारण (R): इस अवधि में मस्तिष्क की नम्यता (Plasticity) उच्च होने के कारण बच्चा समृद्ध परिवेश में भाषा को सहजता से अर्जित कर लेता है, यद्यपि बाद के वर्षों में भी प्रयास से नई भाषा सीखी जा सकती है।',
    questionEn:
      'Read Assertion (A) and Reason (R) and choose the correct option:\nAssertion (A): Early childhood is considered a "sensitive period" for language development.\nReason (R): Due to high brain plasticity during this phase, children acquire language effortlessly in rich environments, although new languages can still be learned later with effort.',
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
      'संवेदनशील काल (Sensitive Period) वह अनुकूल अवधि है जब विशिष्ट कौशल (जैसे भाषा) सर्वाधिक सहजता से विकसित होता है, परंतु इसके बीत जाने पर भी सीखना असंभव नहीं होता (जबकि "क्रांतिक काल" या Critical Period कठोर जैविक सीमा मानता है)। अतः (A) और (R) दोनों सत्य हैं और (R), (A) की सटीक व्याख्या है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_03',
    sectionId: 'cdp',
    topicTag: 'Bronfenbrenner Ecological Systems — Exosystem',
    languageMode: 'bilingual',
    questionHi:
      'राहुल के पिता के कार्यालय में कार्य के घंटे अचानक बढ़ा दिए जाते हैं, जिसके कारण पिता थके हुए घर लौटते हैं और राहुल के साथ संवाद कम हो जाता है। यूरी ब्रॉनफेनब्रेनर के पारिस्थितिक तंत्र सिद्धांत के अनुसार पिता का कार्यस्थल राहुल के किस तंत्र का हिस्सा है?',
    questionEn:
      'Rahul’s father’s workplace suddenly extends working hours, causing him to return exhausted and interact less with Rahul. According to Urie Bronfenbrenner’s Ecological Systems Theory, the father’s workplace belongs to which system for Rahul?',
    optionsHi: [
      'सूक्ष्म तंत्र (Microsystem)',
      'मध्य तंत्र (Mesosystem)',
      'बाह्य तंत्र (Exosystem)',
      'वृहत तंत्र (Macrosystem)',
    ],
    optionsEn: [
      'Microsystem',
      'Mesosystem',
      'Exosystem',
      'Macrosystem',
    ],
    correctIndex: 2,
    wikhyaHi:
      'ब्रॉनफेनब्रेनर के अनुसार "बाह्य तंत्र" (Exosystem) में वे सामाजिक परिवेश आते हैं जिनमें बच्चा प्रत्यक्ष रूप से भाग नहीं लेता (जैसे माता-पिता का कार्यस्थल या विद्यालय प्रबंधन समिति), किंतु वहाँ लिए गए निर्णय बच्चे के तात्कालिक वातावरण (Microsystem) को अप्रत्यक्ष रूप से प्रभावित करते हैं। मध्य तंत्र (Mesosystem) दो सूक्ष्म तंत्रों (जैसे घर व स्कूल) के सीधे संबंध को दर्शाता है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_04',
    sectionId: 'cdp',
    topicTag: 'Piaget — Pre-operational Animism',
    languageMode: 'bilingual',
    questionHi:
      'पाँच वर्षीय अयाज़ मेज़ से टकराकर गिर जाता है और रोते हुए मेज़ पर हाथ मारकर कहता है — "यह गंदी मेज़ जानबूझकर मुझे चोट पहुँचाती है!" जीन पियाजे के संज्ञानात्मक विकास सिद्धांत में यह चिंतन क्या कहलाता है?',
    questionEn:
      'Five-year-old Ayaz bumps into a table, falls, and hits the table saying, "This naughty table hurt me on purpose!" In Jean Piaget’s cognitive development theory, this thinking is called:',
    optionsHi: [
      'अदृश्य वस्तु के अस्तित्व का वस्तु स्थायित्व बोध',
      'निर्जीव वस्तुओं में चेतना मानने वाला जीववाद',
      'औपचारिक अवस्था का परिकल्पनात्मक-निगमनात्मक तर्क',
      'मानसिक क्रिया को उलटने वाला प्रतिवर्ती चिंतन',
    ],
    optionsEn: [
      'Object Permanence of hidden physical things',
      'Pre-operational Animism toward lifeless objects',
      'Hypothetico-deductive logical reasoning ability',
      'Reversible operational thinking across states',
    ],
    correctIndex: 1,
    wikhyaHi:
      'पूर्व-संक्रियात्मक अवस्था (2–7 वर्ष) में बच्चे निर्जीव वस्तुओं (मेज़, चाँद, गुड़िया) में जीवन, भावना और इरादे की कल्पना करते हैं — इसे पियाजे ने "जीववाद" (Animism) कहा है। वस्तु स्थायित्व संवेदी-गामक अवस्था में और प्रतिवर्ती चिंतन मूर्त संक्रियात्मक अवस्था में विकसित होता है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_05',
    sectionId: 'cdp',
    topicTag: 'Piaget — Concrete Operational Transitivity & Seriation',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 5 की छात्रा को बताया गया कि "छड़ी P, छड़ी Q से लंबी है और छड़ी Q, छड़ी R से लंबी है।" बिना तीनों छड़ियों को एक साथ देखे वह तुरंत निष्कर्ष निकाल लेती है कि "छड़ी P, छड़ी R से लंबी है।" पियाजे के अनुसार उसने किस तार्किक कौशल में दक्षता प्राप्त कर ली है?',
    questionEn:
      'A Class 5 student is told that "Stick P is longer than Stick Q, and Stick Q is longer than Stick R." Without seeing all three together, she immediately infers that "Stick P is longer than Stick R." According to Piaget, which logical skill has she mastered?',
    optionsHi: [
      'सकर्मक तार्किक संबंध क्षमता',
      'एकांगी संज्ञानात्मक केंद्रीकरण',
      'प्रतीकात्मक खेल की प्रवृत्ति',
      'आत्म-केंद्रित मानसिक दृष्टिकोण',
    ],
    optionsEn: [
      'Transitive Reasoning',
      'Cognitive Centration',
      'Symbolic Play Mode',
      'Egocentric Viewpoint',
    ],
    correctIndex: 0,
    wikhyaHi:
      'मूर्त संक्रियात्मक अवस्था (7–11 वर्ष) में बालक क्रमबद्धता (Seriation) के साथ "सकर्मकता" (Transitivity) अर्जित कर लेता है — अर्थात् यदि A > B और B > C है, तो तार्किक रूप से A > C होगा। केंद्रीकरण और आत्म-केंद्रितता पूर्व-संक्रियात्मक अवस्था की सीमाएँ हैं।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_06',
    sectionId: 'cdp',
    topicTag: 'Piaget — Formal Operational Pendulum Task',
    languageMode: 'bilingual',
    questionHi:
      'एक विज्ञान प्रयोग में यह पता लगाने के लिए कि लोलक (Pendulum) के दोलन की गति किस कारक पर निर्भर करती है, कक्षा 8 की छात्रा एक समय में केवल धागे की लंबाई बदलती है और भार व धक्के के बल को स्थिर रखती है। यह व्यवहार पियाजे की किस अवस्था और तर्क को दर्शाता है?',
    questionEn:
      'In a science experiment to determine what controls a pendulum’s oscillation rate, a Class 8 student varies only string length at a time while keeping weight and push force constant. This reflects which Piagetian stage and reasoning?',
    optionsHi: [
      'मूर्त संक्रियात्मक अवस्था — आगमनात्मक सामान्यीकरण',
      'औपचारिक संक्रियात्मक अवस्था — परिकल्पनात्मक-निगमनात्मक तर्क (Hypothetico-deductive reasoning)',
      'पूर्व-संक्रियात्मक अवस्था — अंतर्दर्शी चिंतन (Intuitive Thought)',
      'संवेदी-गामक अवस्था — तृतीयक वृत्तीय प्रतिक्रिया',
    ],
    optionsEn: [
      'Concrete Operational Stage — Inductive generalization',
      'Formal Operational Stage — Hypothetico-deductive reasoning',
      'Pre-operational Stage — Intuitive thought',
      'Sensorimotor Stage — Tertiary circular reaction',
    ],
    correctIndex: 1,
    wikhyaHi:
      'पियाजे के प्रसिद्ध "पेंडुलम कार्य" (Pendulum Task) में एक चर को बदलकर अन्य चरों को नियंत्रित करना तथा व्यवस्थित परिकल्पनाओं का परीक्षण करना "औपचारिक संक्रियात्मक अवस्था" (11+ वर्ष) के परिकल्पनात्मक-निगमनात्मक चिंतन (Hypothetico-deductive reasoning) की पहचान है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_07',
    sectionId: 'cdp',
    topicTag: 'Vygotsky vs Piaget — Private Speech',
    languageMode: 'bilingual',
    questionHi:
      'छह वर्षीय सना एक कठिन पहेली जोड़ते समय अपने आप से बोलती है — "नीला टुकड़ा कोने में नहीं फिट हो रहा, चलो पहले किनारे वाले सीधे टुकड़े ढूँढती हूँ।" पियाजे और वाइगोत्स्की इस वाक् की व्याख्या क्रमशः किस प्रकार करेंगे?',
    questionEn:
      'Six-year-old Sana talks aloud to herself while solving a puzzle: "The blue piece doesn’t fit the corner; let me find straight edge pieces first." How would Piaget and Vygotsky respectively interpret this speech?',
    optionsHi: [
      'पियाजे: स्व-नियमन का उच्च साधन; वाइगोत्स्की: अपरिपक्व आत्म-केंद्रितता का संकेत',
      'पियाजे: आत्म-केंद्रित वाक्; वाइगोत्स्की: चिंतन व स्व-नियमन का निजी वाक् उपकरण',
      'दोनों इसे सामाजिक संप्रेषण की गंभीर विफलता और अवांछित ध्यान-भटकाव मानेंगे',
      'दोनों इसे वयस्कों की यांत्रिक नकल मानकर कक्षा में सख्ती से हतोत्साहित करेंगे',
    ],
    optionsEn: [
      'Piaget: Tool of self-regulation; Vygotsky: Sign of immature egocentric speech',
      'Piaget: Egocentric speech; Vygotsky: Private speech guiding thought and self-regulation',
      'Both view it as a failure of social communication and disruptive distraction',
      'Both treat it as mechanical imitation of adults to be discouraged in class',
    ],
    correctIndex: 1,
    wikhyaHi:
      'यह CTET का सर्वाधिक महत्वपूर्ण सैद्धांतिक अंतर है: पियाजे बच्चे के स्व-संवाद को "आत्म-केंद्रित वाक्" (Egocentric Speech) कहकर संज्ञानात्मक अपरिपक्वता का लक्षण मानते थे, जबकि वाइगोत्स्की इसे "निजी वाक्" (Private Speech) कहते हैं जो बच्चे के आत्म-नियमन (self-regulation), योजना बनाने और कठिन कार्य सुलझाने का प्रमुख संज्ञानात्मक साधन है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_08',
    sectionId: 'cdp',
    topicTag: 'Vygotsky — Dynamic Assessment & ZPD',
    languageMode: 'bilingual',
    questionHi:
      'वाइगोत्स्की के "समीपस्थ विकास क्षेत्र" (ZPD) पर आधारित "गत्यात्मक आकलन" (Dynamic Assessment) पारंपरिक मानकीकृत परीक्षणों से किस प्रकार भिन्न है?',
    questionEn:
      'How does "Dynamic Assessment" grounded in Vygotsky’s Zone of Proximal Development (ZPD) differ from traditional static standardized tests?',
    optionsHi: [
      'यह केवल विद्यार्थी की पूर्व-अर्जित जानकारी को बिना किसी संकेत या सहायता के मापता है।',
      'यह परीक्षण के दौरान नियंत्रित संकेत देकर सहायता के साथ सीखने की संभाव्यता मापता है।',
      'यह विद्यार्थियों की बुद्धि-लब्धि को एक स्थायी व अपरिवर्तनीय संख्यात्मक अंक मानता है।',
      'यह केवल बहुविकल्पीय OMR शीट के माध्यम से उत्तर देने की यांत्रिक गति की जाँच करता है।',
    ],
    optionsEn: [
      'It measures only previously acquired knowledge without offering any hints or support.',
      'It gives calibrated prompts during testing to measure potential to learn with support.',
      'It classifies every student’s intelligence as a fixed, unchangeable numerical score.',
      'It evaluates only mechanical answer speed using multiple-choice OMR sheets.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'पारंपरिक "स्थैतिक आकलन" (Static Assessment) केवल यह बताता है कि बच्चा अकेले क्या कर सकता है (वर्तमान स्तर)। इसके विपरीत वाइगोत्स्की-प्रेरित "गत्यात्मक आकलन" (Dynamic Assessment) में परीक्षक/शिक्षक चरणबद्ध संकेत देकर यह मापता है कि बच्चा निर्देशित सहायता के साथ किस स्तर तक पहुँच सकता है — अर्थात् उसकी सीखने की संभाव्यता (ZPD)।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_09',
    sectionId: 'cdp',
    topicTag: 'Kohlberg — Stage 3 vs Stage 4 Distinction',
    languageMode: 'bilingual',
    questionHi:
      'विद्यालय के नियमों पर चर्चा के दौरान अमन कहता है — "यदि हर व्यक्ति अपनी सुविधा के अनुसार कानून तोड़ने लगेगा तो समाज में अराजकता फैल जाएगी, इसलिए नियम सब पर समान रूप से लागू होने चाहिए।" कोल्हबर्ग के नैतिक विकास सिद्धांत में अमन किस चरण पर है?',
    questionEn:
      'During a discussion on school rules, Aman says, "If everyone starts breaking laws for personal convenience, chaos will spread in society; therefore rules must apply equally to all." In Kohlberg’s moral development theory, Aman is at which stage?',
    optionsHi: [
      'अच्छा लड़का–अच्छी लड़की पारस्परिक स्वीकृति अभिविन्यास',
      'सामाजिक व्यवस्था व कानून बनाए रखने का अभिविन्यास',
      'बाह्य दंड से बचाव और आज्ञाकारिता अभिविन्यास',
      'यांत्रिक सापेक्षवादी व पारस्परिक अदला-बदली अभिविन्यास',
    ],
    optionsEn: [
      'Good boy–good girl interpersonal approval orientation',
      'Social-order maintaining law and order orientation',
      'External punishment avoidance and obedience orientation',
      'Instrumental-relativist mutual exchange orientation',
    ],
    correctIndex: 1,
    wikhyaHi:
      'परंपरागत स्तर (Conventional Level) के चरण-3 में बच्चा मित्रों/बड़ों की प्रशंसा पाने के लिए अच्छा व्यवहार करता है, जबकि चरण-4 (सामाजिक व्यवस्था / Law & Order Orientation) में व्यक्ति कानून के पालन को समाज की स्थिरता और व्यवस्था बनाए रखने के कर्तव्य के रूप में देखता है। अमन का तर्क स्पष्टतः चरण-4 का है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_10',
    sectionId: 'cdp',
    topicTag: 'Bronfenbrenner — Ecological Systems Theory (Mesosystem vs Exosystem)',
    languageMode: 'bilingual',
    questionHi:
      'यूरी ब्रॉनफेनब्रेनर के पारिस्थितिक तंत्र सिद्धांत (Ecological Systems Theory) के अनुसार, यदि किसी छात्र के माता-पिता के कार्यस्थल पर अचानक शिफ्ट बदल जाने और वेतन कटने से घर में तनाव बढ़ता है, जिसका अप्रत्यक्ष असर बच्चे की स्कूल एकाग्रता पर पड़ता है, तो माता-पिता का कार्यस्थल किस तंत्र के अंतर्गत आएगा?',
    questionEn:
      'According to Urie Bronfenbrenner’s Ecological Systems Theory, if a sudden shift change and pay cut at a parent’s workplace creates stress at home that indirectly affects the child’s school focus, the parent’s workplace belongs to which system?',
    optionsHi: [
      'सूक्ष्म तंत्र — जहाँ बच्चा परिवार व स्कूल में प्रतिदिन प्रत्यक्ष रहता है',
      'मध्य तंत्र — घर और विद्यालय जैसे दो सूक्ष्म तंत्रों की सीधी अंतःक्रिया',
      'बाह्य तंत्र — जहाँ बच्चा प्रत्यक्ष नहीं है, पर वह अप्रत्यक्ष असर डालता है',
      'वृहत तंत्र — व्यापक समाज के सांस्कृतिक मूल्य, परंपराएँ और प्रमुख कानून',
    ],
    optionsEn: [
      'Microsystem — immediate settings where the child lives directly daily',
      'Mesosystem — direct interactions connecting the child’s home and school',
      'Exosystem — external setting indirectly affecting the child’s environment',
      'Macrosystem — overarching societal cultural values, customs, and laws',
    ],
    correctIndex: 2,
    wikhyaHi:
      'ब्रॉनफेनब्रेनर के मॉडल में: सूक्ष्म तंत्र (Microsystem) में परिवार, स्कूल व मित्र आते हैं; मध्य तंत्र (Mesosystem) दो सूक्ष्म तंत्रों का आपसी संबंध है (जैसे PTM में शिक्षक-अभिभावक संवाद); जबकि बाह्य तंत्र (Exosystem) में वे संस्थाएँ आती हैं जिनका हिस्सा बच्चा स्वयं नहीं होता (जैसे माता-पिता का कार्यस्थल या स्कूल बोर्ड की नीति), फिर भी वे बच्चे के विकास को अप्रत्यक्ष रूप से प्रभावित करती हैं।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_11',
    sectionId: 'cdp',
    topicTag: 'Erikson — Psychosocial Crisis in Upper Primary',
    languageMode: 'bilingual',
    questionHi:
      'एरिक एरिक्सन के मनोसामाजिक विकास सिद्धांत के अनुसार, कक्षा 6 से 8 के किशोर विद्यार्थियों (12–15 वर्ष) के सामने प्रमुख मनोसामाजिक द्वंद्व कौन-सा होता है और शिक्षक इसमें कैसे सहायक हो सकते हैं?',
    questionEn:
      'According to Erik Erikson’s psychosocial theory, what is the primary psychosocial crisis facing adolescents in Classes 6–8 (ages 12–15), and how can teachers support them?',
    optionsHi: [
      'विश्वास बनाम अविश्वास — कक्षा में कठोर नियम व दंडात्मक अनुशासन लागू करके',
      'स्वायत्तता बनाम लज्जा — किशोरों के सभी शैक्षणिक व निजी निर्णय स्वयं लेकर',
      'पहचान बनाम भूमिका भ्रांति — आत्म-अभिव्यक्ति व भूमिका-अन्वेषण के सुरक्षित अवसर देकर',
      'उत्पादकता बनाम स्थिरता — केवल वार्षिक परीक्षा की तुलनात्मक रैंकिंग दिखाकर',
    ],
    optionsEn: [
      'Trust vs. Mistrust — by enforcing strict classroom rules and punitive discipline',
      'Autonomy vs. Shame — by making every academic and personal decision for them',
      'Identity vs. Role Confusion — by offering safe spaces for self-expression and roles',
      'Generativity vs. Stagnation — by displaying comparative annual exam rankings',
    ],
    correctIndex: 2,
    wikhyaHi:
      'किशोरावस्था (लगभग 12–18 वर्ष) में एरिक्सन का प्रमुख द्वंद्व "पहचान बनाम भूमिका भ्रांति" (Identity vs. Role Confusion) होता है — "मैं कौन हूँ और भविष्य में क्या बनना चाहता हूँ?"। शिक्षक सुरक्षित अभिव्यक्ति, रुचियों की खोज और सम्मानजनक मार्गदर्शन देकर स्वस्थ पहचान निर्माण में सहायता करते हैं। (6–11 वर्ष में परिश्रम बनाम हीनता होता है।)',
    ...TAG,
  },
  {
    id: 'hard4_cdp_12',
    sectionId: 'cdp',
    topicTag: 'Jerome Bruner — Modes of Representation & Spiral Curriculum',
    languageMode: 'bilingual',
    questionHi:
      'जेरोम ब्रूनर के "सर्पिलाकार पाठ्यक्रम" (Spiral Curriculum) और संज्ञानात्मक प्रतिनिधित्व के तीन चरणों के संबंध में कौन-सा कथन सर्वाधिक उपयुक्त है?',
    questionEn:
      'Which statement best captures Jerome Bruner’s "Spiral Curriculum" and three modes of cognitive representation?',
    optionsHi: [
      'एक अवधारणा को एक ही कक्षा में अंतिम रूप से पढ़ाकर आगे कभी न दोहराया जाए।',
      'मूल अवधारणा को बढ़ती जटिलता में पुनः पढ़ाकर क्रियात्मक से प्रतीकात्मक क्रम जोड़ना।',
      'छात्रों को पहले अमूर्त सूत्र रटवाए जाएँ और बाद में ठोस वस्तुओं से परिचय कराएँ।',
      'संकेतात्मक व अमूर्त चिंतन का शिक्षण केवल अठारह वर्ष की आयु के बाद शुरू हो।',
    ],
    optionsEn: [
      'A concept is taught once in a single grade and never revisited in higher grades.',
      'Core concepts return with deeper complexity across Enactive, Iconic, Symbolic modes.',
      'Students first memorize abstract formulas and only later handle concrete objects.',
      'Symbolic and abstract representation should begin only after reaching age eighteen.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'जेरोम ब्रूनर के अनुसार किसी भी विषय की बुनियादी अवधारणा को बौद्धिक रूप से ईमानदार रूप में हर आयु स्तर पर पढ़ाया जा सकता है और अगली कक्षाओं में उसे अधिक जटिलता के साथ पुनः जोड़ा जाता है — यही "सर्पिलाकार पाठ्यक्रम" (Spiral Curriculum) है। उनके तीन प्रतिनिधित्व स्तर हैं: क्रियात्मक (Enactive), चित्रात्मक/प्रतिबिंबात्मक (Iconic) और प्रतीकात्मक (Symbolic)।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_13',
    sectionId: 'cdp',
    topicTag: 'Howard Gardner — Intrapersonal vs Interpersonal Intelligence',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 7 की छात्रा मेहा नियमित रूप से अपनी डायरी में लिखती है कि किस परिस्थिति में उसे क्रोध या घबराहट होती है, उसकी सीखने की शक्तियाँ व सीमाएँ क्या हैं और वह अपने लक्ष्यों के लिए स्वयं को कैसे प्रेरित रखे। हॉवर्ड गार्डनर के बहुबुद्धि सिद्धांत के अनुसार मेहा में कौन-सी बुद्धि प्रबल है?',
    questionEn:
      'Class 7 student Meha regularly journals about what triggers her anger or anxiety, what her learning strengths and limits are, and how to keep herself motivated toward her goals. According to Howard Gardner’s Multiple Intelligences theory, which intelligence is strong in Meha?',
    optionsHi: [
      'अंतर्वैयक्तिक सामाजिक बुद्धि',
      'अंतःवैयक्तिक आत्म-बोध बुद्धि',
      'स्थानिक दृश्य-मानचित्र बुद्धि',
      'शारीरिक-गतिक कौशल बुद्धि',
    ],
    optionsEn: [
      'Interpersonal Social Intelligence',
      'Intrapersonal Self Intelligence',
      'Visual-Spatial Map Intelligence',
      'Bodily-Kinesthetic Intelligence',
    ],
    correctIndex: 1,
    wikhyaHi:
      'अभ्यर्थी अक्सर इन दोनों शब्दों में भ्रमित होते हैं: "अंतःवैयक्तिक" (Intrapersonal) का अर्थ है स्वयं की भावनाओं, उद्देश्यों, शक्तियों और कमजोरियों की गहरी समझ; जबकि "अंतर्वैयक्तिक" (Interpersonal) का अर्थ है दूसरों की मनःस्थिति, इरादों और भावनाओं को समझकर प्रभावी संबंध बनाना। यहाँ मेहा आत्म-चिंतन कर रही है, अतः सही उत्तर अंतःवैयक्तिक बुद्धि है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_14',
    sectionId: 'cdp',
    topicTag: 'Sternberg Triarchic Theory of Intelligence',
    languageMode: 'bilingual',
    questionHi:
      'रॉबर्ट स्टर्नबर्ग के त्रिचापीय बुद्धि सिद्धांत (Triarchic Theory of Intelligence) में जब कोई विद्यार्थी वास्तविक दैनिक जीवन की नई समस्याओं को सुलझाने के लिए अपने परिवेश के अनुसार खुद को ढालता है या परिवेश में व्यावहारिक बदलाव करता है, तो वह किस घटक का प्रयोग कर रहा है?',
    questionEn:
      'In Robert Sternberg’s Triarchic Theory of Intelligence, when a student adapts to, shapes, or selects everyday environments to solve real-world problems, which component is being used?',
    optionsHi: [
      'विश्लेषणात्मक और घटकीय बुद्धि',
      'सृजनात्मक और आनुभविक बुद्धि',
      'व्यावहारिक और संदर्भगत बुद्धि',
      'स्पीयरमैन का सामान्य मानसिक कारक',
    ],
    optionsEn: [
      'Analytical and Componential Intelligence',
      'Creative and Experiential Intelligence',
      'Practical and Contextual Intelligence',
      'Spearman’s General Intelligence Factor',
    ],
    correctIndex: 2,
    wikhyaHi:
      'स्टर्नबर्ग के त्रिचापीय सिद्धांत के तीन आयाम हैं: (1) घटकीय/विश्लेषणात्मक (अकादमिक तर्क व मूल्यांकन), (2) आनुभविक/सृजनात्मक (नए विचार व पूर्व अनुभवों का अनूठा संश्लेषण), और (3) संदर्भगत/व्यावहारिक (दैनिक जीवन में पर्यावरण के अनुकूलन, परिवर्तन व व्यावहारिक सूझबूझ या "Street Smarts")।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_15',
    sectionId: 'cdp',
    topicTag: 'Gender Bias & Hidden Curriculum',
    languageMode: 'bilingual',
    questionHi:
      'एक विद्यालय में गणित और कंप्यूटर प्रयोगशाला की ज़िम्मेदारी अनौपचारिक रूप से हमेशा लड़कों को दी जाती है, जबकि स्वागत-गीत और अतिथियों को जलपान परोसने का काम केवल लड़कियों को सौंपा जाता है। यह व्यवहार किस अवधारणा का उदाहरण है?',
    questionEn:
      'In a school, managing the math and computer lab is informally always assigned to boys, whereas welcome songs and serving refreshments to guests are assigned exclusively to girls. This practice illustrates:',
    optionsHi: [
      'विद्यालय में जेंडर समता व अवसर समानता का पालन',
      'प्रच्छन्न पाठ्यक्रम द्वारा जेंडर रूढ़िवादिता का सुदृढ़ीकरण',
      'जेंडर-तटस्थ व लोकतांत्रिक समाजीकरण की प्रक्रिया',
      'जैविक लिंग अंतर का स्वाभाविक और वैज्ञानिक अनुपालन',
    ],
    optionsEn: [
      'Practicing gender equity and equal opportunity in school',
      'Reinforcing gender stereotypes via the hidden curriculum',
      'Promoting gender-neutral and democratic socialization',
      'Following natural and scientific biological sex differences',
    ],
    correctIndex: 1,
    wikhyaHi:
      '"प्रच्छन्न पाठ्यक्रम" (Hidden Curriculum) वे अनकहे नियम, अपेक्षाएँ और विद्यालयी प्रथाएँ हैं जो औपचारिक पुस्तकों में न होते हुए भी छात्रों की सोच गढ़ती हैं। तकनीकी कार्य लड़कों को और सेवा-सत्कार लड़कियों को सौंपना जेंडर रूढ़िवादिता (सामाजिक संरचना) को सुदृढ़ करता है, जो जेंडर समता के विरुद्ध है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_16',
    sectionId: 'cdp',
    topicTag: 'John Dewey — Progressive Education',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    questionHi:
      'जॉन डीवी (John Dewey) की प्रगतिशील शिक्षा (Progressive Education) के संदर्भ में निम्नलिखित कथनों का परीक्षण कीजिए:\n(i) विद्यालय समाज का एक लघु रूप (Miniature Society) है जहाँ लोकतांत्रिक सहभागिता का अभ्यास होना चाहिए।\n(ii) ज्ञान की रचना केवल शिक्षक के एकतरफा व्याख्यान को निष्क्रिय रूप से सुनने से होती है।\n(iii) "करके सीखना" (Learning by Doing) और समस्या-समाधान आधारित अनुभव पाठ्यक्रम के केंद्र में होने चाहिए।',
    questionEn:
      'Examine the following statements regarding John Dewey’s Progressive Education:\n(i) School is a miniature society where democratic participation should be practiced.\n(ii) Knowledge is constructed solely through passively listening to one-way teacher lectures.\n(iii) "Learning by Doing" and problem-solving experiences should be central to the curriculum.',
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
      'जॉन डीवी प्रगतिशील शिक्षा और अनुभवजन्य अधिगम के प्रणेता हैं। वे विद्यालय को लोकतांत्रिक लघु समाज मानते हैं [कथन (i) सत्य] और सक्रिय अनुभव व समस्या-समाधान पर बल देते हैं [कथन (iii) सत्य]। निष्क्रिय व्याख्यान-आधारित रटंत प्रगतिशील शिक्षा का घोर विरोधी है [कथन (ii) असत्य]।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_17',
    sectionId: 'cdp',
    topicTag: 'NEP 2020 — 360-Degree Holistic Progress Card',
    languageMode: 'bilingual',
    questionHi:
      'राष्ट्रीय शिक्षा नीति (NEP) 2020 में प्रस्तावित "समग्र प्रगति पत्र" (360-Degree Holistic Progress Card) की सबसे विशिष्ट विशेषता क्या है?',
    questionEn:
      'What is the most distinctive feature of the "360-Degree Holistic Progress Card" proposed in NEP 2020?',
    optionsHi: [
      'यह केवल वार्षिक लिखित परीक्षा के अंकों से छात्रों की तुलनात्मक रैंक सूची बनाता है।',
      'यह बहुआयामी प्रगति के साथ स्व-आकलन, सहपाठी-आकलन व शिक्षक-आकलन को जोड़ता है।',
      'इसमें विद्यार्थियों के दैनिक गृहकार्य की तुलना केवल राष्ट्रीय औसत से की जाती है।',
      'यह आकलन व्यवस्था केवल कक्षा 10 और 12 की अंतिम बोर्ड परीक्षाओं तक सीमित है।',
    ],
    optionsEn: [
      'It builds a comparative class rank list strictly from annual written exam marks.',
      'It tracks multidimensional growth combining self, peer, and teacher assessment.',
      'It compares students’ daily homework strictly against national grade averages.',
      'This assessment format is restricted exclusively to Class 10 and 12 board exams.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NEP 2020 का 360-डिग्री समग्र प्रगति पत्र (HPC) केवल अंक-आधारित रिपोर्ट कार्ड को बदलकर विद्यार्थी की संज्ञानात्मक, भावात्मक, सामाजिक और मनोगत्यात्मक प्रगति का विवरण देता है — जिसमें स्व-आकलन (Self), सहपाठी-आकलन (Peer), शिक्षक अवलोकन और अभिभावक संवाद सभी शामिल होते हैं।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_18',
    sectionId: 'cdp',
    topicTag: 'Assessment AS Learning vs FOR & OF Learning',
    languageMode: 'bilingual',
    questionHi:
      'एक विज्ञान प्रोजेक्ट तैयार करते समय विद्यार्थी स्वयं एक चेकलिस्ट और रूब्रिक के आधार पर अपने कार्य की समीक्षा करते हैं, अपनी त्रुटियाँ पहचानते हैं और अपनी सीखने की रणनीति में सुधार करते हैं। यह किस प्रकार के आकलन का सबसे सटीक उदाहरण है?',
    questionEn:
      'While developing a science project, students review their own work against a checklist and rubric, identify their own errors, and adjust their learning strategy. This is the most accurate example of:',
    optionsHi: [
      'सत्रांत उपलब्धि हेतु अधिगम का आकलन',
      'स्व-समीक्षा आधारित अधिगम के रूप में आकलन',
      'मानक-संदर्भित योगात्मक तुलनात्मक आकलन',
      'बाह्य मानकीकृत प्रमाणन परीक्षण प्रणाली',
    ],
    optionsEn: [
      'Term-End Assessment OF Learning',
      'Self-Regulated Assessment AS Learning',
      'Norm-Referenced Summative Assessment',
      'External Standardized Testing System',
    ],
    correctIndex: 1,
    wikhyaHi:
      'आकलन के तीनों रूपों का सूक्ष्म अंतर: (1) अधिगम का आकलन (OF) = अंत में ग्रेड/प्रमाणन हेतु योगात्मक परीक्षा; (2) अधिगम के लिए आकलन (FOR) = शिक्षण के दौरान शिक्षक द्वारा सुधार हेतु रचनात्मक आकलन; (3) अधिगम के रूप में आकलन (AS) = जब विद्यार्थी स्वयं स्व-आकलन व परासंज्ञान (Metacognition) के माध्यम से अपनी सीख की निगरानी व सुधार करे।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_19',
    sectionId: 'cdp',
    topicTag: 'Constructivism — Addressing Alternative Conceptions',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 6 के कई विद्यार्थियों की वैकल्पिक अवधारणा (Alternative Conception) है कि "भारी वस्तु हमेशा हल्की वस्तु की तुलना में बहुत तेज़ी से नीचे गिरती है।" एक संरचनावादी शिक्षक के लिए सबसे प्रभावी रणनीति क्या होगी?',
    questionEn:
      'Many Class 6 students hold an alternative conception that "a heavier object always falls much faster than a lighter object." What is the most effective strategy for a constructivist teacher?',
    optionsHi: [
      'इस विचार को गलत बताकर श्यामपट्ट पर सही नियम लिखवाना और उसे रटने को कहना।',
      'पूर्वानुमान लगवाकर प्रयोग का प्रत्यक्ष अवलोकन कराना और संज्ञानात्मक द्वंद्व पर चर्चा करना।',
      'इस अवधारणा को कक्षा 11 तक टाल देना क्योंकि माध्यमिक छात्र इसे नहीं समझ सकते।',
      'गलत अनुमान लगाने वाले विद्यार्थियों के अंक काटना ताकि वे दोबारा गलती न करें।',
    ],
    optionsEn: [
      'Dismiss the idea as wrong, write the rule on the board, and assign rote memorization.',
      'Elicit predictions, drop balls for direct observation, and discuss cognitive conflict.',
      'Postpone the concept until Class 11 because middle schoolers cannot comprehend it.',
      'Deduct marks from students giving wrong predictions so they avoid future mistakes.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'संरचनावाद में बच्चों की वैकल्पिक अवधारणाओं (Naive Theories) को त्रुटि या अज्ञानता नहीं बल्कि अर्थ-निर्माण की प्रक्रिया माना जाता है। इन्हें केवल मौखिक खंडन से नहीं बदला जा सकता; प्रयोग, प्रत्यक्ष अवलोकन और "संज्ञानात्मक द्वंद्व" (Cognitive Conflict / असंतुलन) उत्पन्न कर ही स्थायी अवधारणात्मक परिवर्तन (Conceptual Change) होता है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_20',
    sectionId: 'cdp',
    topicTag: 'Bandura — Social Learning & Self-Efficacy',
    languageMode: 'bilingual',
    questionHi:
      'अल्बर्ट बंडूरा के सामाजिक अधिगम सिद्धांत में जब एक संकोची छात्रा देखती है कि उसके जैसी ही एक सहपाठी ने कक्षा में प्रश्न पूछने पर शिक्षक से प्रशंसा पाई, और इसके बाद वह स्वयं भी प्रश्न पूछने का साहस जुटाती है — तो यह प्रक्रिया क्या कहलाती है?',
    questionEn:
      'In Albert Bandura’s Social Learning Theory, when a shy student watches a peer similar to her receive teacher praise for asking a question, and consequently gathers courage to ask a question herself, this process is called:',
    optionsHi: [
      'शास्त्रीय अनुबंधन और उद्दीपक सामान्यीकरण',
      'प्रत्यक्ष दंड-आधारित व्यवहार रूपांतरण',
      'प्रतिनिधिक पुनर्बलन और आत्म-प्रभावकारिता',
      'अंतर्दृष्टि अधिगम और संज्ञानात्मक मानचित्र',
    ],
    optionsEn: [
      'Classical Conditioning and Stimulus Generalization',
      'Direct Punishment-Based Behavior Modification',
      'Vicarious Reinforcement and Self-Efficacy',
      'Insight Learning and Cognitive Mapping',
    ],
    correctIndex: 2,
    wikhyaHi:
      'बंडूरा के अनुसार किसी मॉडल (विशेषकर अपने समान सहपाठी) को पुरस्कृत होते देखकर सीखने वाले में उसी व्यवहार के प्रति प्रेरणा उत्पन्न होना "प्रतिनिधिक पुनर्बलन" (Vicarious Reinforcement) कहलाता है। इससे छात्रा का यह विश्वास भी बढ़ता है कि "मैं भी यह कर सकती हूँ" — जिसे "आत्म-प्रभावकारिता" (Self-Efficacy) कहते हैं।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_21',
    sectionId: 'cdp',
    topicTag: 'Attribution Theory & Learned Helplessness',
    languageMode: 'bilingual',
    questionHi:
      'गणित की परीक्षा में कम अंक आने पर एक विद्यार्थी कहता है — "मुझमें जन्म से ही गणित का दिमाग नहीं है, चाहे जितनी मेहनत कर लूँ, मैं कभी पास नहीं हो सकता।" बर्नार्ड वाइनर के गुणारोपण सिद्धांत (Attribution Theory) के अनुसार यह सोच विद्यार्थी को किस ओर ले जाएगी?',
    questionEn:
      'After scoring low in a math test, a student says, "I simply wasn’t born with a math brain; no matter how hard I try, I can never pass." According to Bernard Weiner’s Attribution Theory, this attribution leads toward:',
    optionsHi: [
      'महारत-अभिमुखी लक्ष्य, उच्च लचीलापन और सतत प्रयास',
      'अर्जित असहायता, क्योंकि कारण आंतरिक व अनियंत्रणीय है',
      'बाह्य-नियंत्रणीय अभिप्रेरणा और सक्रिय रणनीति संशोधन',
      'आंतरिक अभिप्रेरणा और आत्म-प्रभावकारिता में वृद्धि',
    ],
    optionsEn: [
      'Mastery-oriented goals, resilience, and sustained effort',
      'Learned helplessness from internal, uncontrollable attribution',
      'External-controllable motivation and active strategy shift',
      'Immediate surge in intrinsic motivation and self-efficacy',
    ],
    correctIndex: 1,
    wikhyaHi:
      'वाइनर के गुणारोपण सिद्धांत के अनुसार जब छात्र असफलता को "आंतरिक, स्थिर (Fixed) और अनियंत्रणीय" (जैसे जन्मजात कम बुद्धि) मान लेता है, तो वह प्रयास करना छोड़ देता है — यही "अर्जित असहायता" (Learned Helplessness) है। इसके विपरीत असफलता को "नियंत्रणीय" कारणों (जैसे रणनीति या पर्याप्त अभ्यास की कमी) से जोड़ने पर छात्र दोबारा प्रयास करता है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_22',
    sectionId: 'cdp',
    topicTag: 'Intrinsic Motivation & Overjustification Effect',
    languageMode: 'bilingual',
    questionHi:
      'एक छात्रा स्वाभाविक आनंद के लिए खाली समय में कहानियाँ लिखती है। शिक्षक हर कहानी पर उसे नकद इनाम या चॉकलेट देने लगते हैं और कुछ सप्ताह बाद इनाम बंद कर देते हैं; परिणामस्वरूप छात्रा की कहानी लिखने में रुचि पहले से भी कम हो जाती है। यह मनोवैज्ञानिक घटना क्या दर्शाती है?',
    questionEn:
      'A student enjoys writing stories in her free time for sheer pleasure. The teacher starts giving her cash/chocolates for every story and stops after a few weeks; consequently, her interest drops below her original level. This psychological phenomenon demonstrates:',
    optionsHi: [
      'अति-औचित्य प्रभाव और आंतरिक रुचि का क्षरण',
      'सकारात्मक अधिगम अंतरण और कौशल सुदृढ़ीकरण',
      'संज्ञानात्मक स्कीमा का सफल समायोजन',
      'मैस्लो की आत्म-सिद्धि व स्वायत्तता अवस्था',
    ],
    optionsEn: [
      'Overjustification effect undermining intrinsic interest',
      'Positive learning transfer and skill reinforcement',
      'Successful accommodation of cognitive schemas',
      'Maslow’s self-actualization and autonomy stage',
    ],
    correctIndex: 0,
    wikhyaHi:
      'जब किसी ऐसे कार्य के लिए जिसमें शिक्षार्थी पहले से ही आंतरिक रूप से अभिप्रेरित हो, बार-बार बाह्य भौतिक पुरस्कार (इनाम/चॉकलेट) दिए जाते हैं, तो छात्र कार्य को आनंद के बजाय केवल पुरस्कार का साधन मानने लगता है। पुरस्कार हटते ही रुचि गिर जाती है — इसे "अति-औचित्य प्रभाव" (Overjustification Effect) कहते हैं।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_23',
    sectionId: 'cdp',
    topicTag: 'Metacognition — Conditional Knowledge & Self-Monitoring',
    languageMode: 'bilingual',
    questionHi:
      'परीक्षा की तैयारी करते समय एक छात्रा यह निर्णय लेती है कि "इतिहास की घटनाओं का कालक्रम याद रखने के लिए समय-रेखा (Timeline) बनाना बेहतर होगा, जबकि भूगोल की जलवायु पेटियाँ समझने के लिए मानचित्र बनाना ज्यादा उपयोगी है।" यह किस संज्ञानात्मक कौशल को दर्शाता है?',
    questionEn:
      'While preparing for exams, a student decides: "Drawing a timeline works best for history chronology, whereas sketching maps is far better for understanding geography climate belts." This demonstrates which cognitive capability?',
    optionsHi: [
      'यांत्रिक कंठस्थीकरण और पुनरावृत्ति अभ्यास',
      'परासंज्ञान और उपयुक्त रणनीति का स्व-नियमन',
      'कार्यात्मक स्थिरता और एकरेखीय मानसिक ढाँचा',
      'प्रतिक्रियात्मक अनुबंधन और बाह्य पुनर्बलन',
    ],
    optionsEn: [
      'Rote memorization and repetitive mechanical drill',
      'Metacognition and strategic self-regulation',
      'Functional fixedness and rigid mental set',
      'Respondent conditioning and external reinforcement',
    ],
    correctIndex: 1,
    wikhyaHi:
      '"परासंज्ञान" (Metacognition) का अर्थ है "अपने चिंतन के बारे में चिंतन" (Thinking about thinking)। इसमें योजना बनाना, किस कार्य के लिए कौन-सी रणनीति कब उपयुक्त है यह तय करना (Conditional Knowledge) और अपनी समझ की निगरानी करना शामिल है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_24',
    sectionId: 'cdp',
    topicTag: 'Transfer of Learning — Negative vs Positive Transfer',
    languageMode: 'bilingual',
    questionHi:
      'यदि बाएँ हाथ की लेन में कार चलाने का वर्षों का अभ्यास रखने वाला व्यक्ति किसी ऐसे देश में जाता है जहाँ दाएँ हाथ की लेन में गाड़ी चलाई जाती है और प्रारंभ में वह बार-बार गलत लेन की ओर मुड़ जाता है, तो यह अधिगम के किस अंतरण का उदाहरण है?',
    questionEn:
      'If a driver with years of practice driving on the left lane moves to a country with right-lane traffic and initially keeps turning into the wrong lane, this is an example of which type of transfer of learning?',
    optionsHi: [
      'सकारात्मक अंतरण (Positive Transfer)',
      'नकारात्मक अंतरण (Negative Transfer)',
      'शून्य अंतरण (Zero Transfer)',
      'पार्श्विक अंतरण (Lateral Transfer)',
    ],
    optionsEn: [
      'Positive Transfer',
      'Negative Transfer',
      'Zero Transfer',
      'Lateral Transfer',
    ],
    correctIndex: 1,
    wikhyaHi:
      'जब पूर्व में सीखा गया ज्ञान या कौशल किसी नए कार्य को सीखने में बाधा या हस्तक्षेप उत्पन्न करता है, तो उसे "नकारात्मक अंतरण" (Negative Transfer) कहते हैं। जब पूर्व ज्ञान नए कार्य को सुगम बनाए तो सकारात्मक अंतरण, और कोई प्रभाव न पड़े तो शून्य अंतरण होता है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_25',
    sectionId: 'cdp',
    topicTag: 'Problem Solving — Functional Fixedness',
    languageMode: 'bilingual',
    questionHi:
      'एक विज्ञान गतिविधि में पेंच कसने के लिए पेचकस (Screwdriver) उपलब्ध नहीं है। एक विद्यार्थी के पास एक सिक्का है, परंतु वह यह नहीं सोच पाता कि सिक्के के किनारे से पेंच कसा जा सकता है, क्योंकि वह सिक्के को केवल "खरीददारी के माध्यम" के रूप में ही देखता है। समस्या-समाधान की यह बाधा क्या कहलाती है?',
    questionEn:
      'In a science activity, no screwdriver is available to tighten a screw. A student has a coin but fails to realize its edge can tighten the screw because he views a coin solely as a "medium of purchase." This barrier to problem solving is called:',
    optionsHi: [
      'अपसारी सृजनात्मक चिंतन',
      'कार्यात्मक स्थिरता बाधा',
      'स्वतःशोध अनुमान विधि',
      'समीपस्थ विकास क्षेत्र',
    ],
    optionsEn: [
      'Divergent Creative Thinking',
      'Functional Fixedness Barrier',
      'Heuristic Problem Solving',
      'Zone of Proximal Development',
    ],
    correctIndex: 1,
    wikhyaHi:
      '"कार्यात्मक स्थिरता" (Functional Fixedness) समस्या-समाधान की वह मानसिक बाधा है जिसमें व्यक्ति किसी वस्तु को केवल उसके पारंपरिक या सामान्य उपयोग तक ही सीमित करके देखता है और उसके वैकल्पिक सृजनात्मक उपयोग नहीं सोच पाता।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_26',
    sectionId: 'cdp',
    topicTag: 'Creativity — Divergent Thinking Components',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 7 के विद्यार्थियों को "प्लास्टिक कचरे को कम करने के अनूठे तरीके" सोचने का कार्य दिया गया। एक विद्यार्थी पाँच अलग-अलग क्षेत्रों (विद्यालय कैंटीन, पैकेजिंग, बाज़ार, खेती, कला) से जुड़े बिल्कुल नए व मौलिक विचार प्रस्तुत करता है। जे. पी. गिलफोर्ड के अनुसार यह मुख्यतः किन दो सृजनात्मक आयामों को दर्शाता है?',
    questionEn:
      'Class 7 students are asked for unusual ways to reduce plastic waste. One student offers novel ideas spanning five distinct domains (school canteen, packaging, markets, farming, art). According to J. P. Guilford, this primarily reflects which two dimensions of creativity?',
    optionsHi: [
      'अभिसारी चिंतन और यांत्रिक स्मृति',
      'विविध लचीलापन और नवीन मौलिकता',
      'केवल पठन गति और शुद्ध वर्तनी बोध',
      'यांत्रिक अनुकरण और कठोर नियम-पालन',
    ],
    optionsEn: [
      'Convergent thinking and rote memory',
      'Category flexibility and originality',
      'Reading speed and accurate spelling',
      'Mechanical imitation and rule compliance',
    ],
    correctIndex: 1,
    wikhyaHi:
      'गिलफोर्ड व टॉरेंस के अनुसार अपसारी चिंतन (सृजनात्मकता) के चार प्रमुख तत्व हैं: (1) धाराप्रवाहिता (Fluency — विचारों की संख्या), (2) लचीलापन (Flexibility — अलग-अलग श्रेणियों/दृष्टिकोणों में सोचना), (3) मौलिकता (Originality — अनूठे/असामान्य विचार), और (4) विस्तारण (Elaboration)। यहाँ पाँच अलग-अलग श्रेणियाँ "लचीलापन" और नवीन विचार "मौलिकता" को दर्शाते हैं।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_27',
    sectionId: 'cdp',
    topicTag: 'RPwD Act 2016 — Reasonable Accommodation & Specific Learning Disability',
    languageMode: 'bilingual',
    questionHi:
      'दिव्यांगजन अधिकार अधिनियम, 2016 (RPwD Act 2016) के "उचित समायोजन" (Reasonable Accommodation) प्रावधान के संदर्भ में, यदि कक्षा 7 के एक छात्र को "डिस्कैलकुलिया" (Dyscalculia) की पहचान हुई है, तो विद्यालय द्वारा कौन-सा कदम सबसे अधिक विधिसम्मत और शिक्षाशास्त्रीय रूप से उचित होगा?',
    questionEn:
      'Under the "Reasonable Accommodation" mandate of the RPwD Act 2016, if a Class 7 student is identified with Dyscalculia, which school measure is most legally compliant and pedagogically sound?',
    optionsHi: [
      'उसे नियमित विद्यालय से हटाकर केवल गैर-शैक्षणिक व्यावसायिक प्रशिक्षण केंद्र में भेज देना।',
      'समान पाठ्यक्रम लक्ष्य रखते हुए उसे ग्राफ पेपर, संख्या-रेखा (number line), गणना-चार्ट, अतिरिक्त समय और मूर्त सहायक सामग्री (manipulatives) उपलब्ध कराना।',
      'उसे गणित के सभी अंक बिना मूल्यांकन किए स्वतः उत्तीर्ण घोषित कर देना और सीखने के अवसर बंद कर देना।',
      'अभिभावकों से लिखित शपथ-पत्र लेना कि विद्यालय उसकी शैक्षणिक प्रगति के लिए उत्तरदायी नहीं होगा।',
    ],
    optionsEn: [
      'Remove him from regular school and transfer him solely to a non-academic vocational center.',
      'Retain grade-level goals while providing graph paper, number lines, reference charts, extra time, and concrete manipulatives.',
      'Automatically award passing marks without assessment and stop providing math instruction.',
      'Require parents to sign an undertaking absolving the school of academic responsibility.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'RPwD अधिनियम 2016 (जिसमें 21 दिव्यांगताएँ, जिनमें विशिष्ट अधिगम अक्षमता भी शामिल है, सूचीबद्ध हैं) विद्यालयों को "उचित समायोजन" (Reasonable Accommodation) का विधिक दायित्व देता है। इसका अर्थ पाठ्यक्रम का स्तर गिराना या बहिष्करण नहीं, बल्कि बाधाएँ हटाने हेतु अतिरिक्त समय, दृश्य/मूर्त उपकरण और उपयुक्त मूल्यांकन सहायता प्रदान करना है।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_28',
    sectionId: 'cdp',
    topicTag: 'ADHD vs ASD — Classroom Accommodations',
    languageMode: 'bilingual',
    questionHi:
      'कक्षा 6 में एक विद्यार्थी को ध्यानाभाव एवं अतिसक्रियता विकार (ADHD) है — वह लंबे व्याख्यान के दौरान बेचैन हो जाता है, बार-बार सीट से उठता है और बड़े कार्यों के बीच में भटक जाता है। शिक्षक के लिए सबसे प्रभावी समावेशी समायोजन क्या होगा?',
    questionEn:
      'A Class 6 student with ADHD becomes restless during long lectures, frequently leaves his seat, and loses track midway through lengthy tasks. What is the most effective inclusive accommodation for the teacher?',
    optionsHi: [
      'उसे कक्षा के कोने में खड़ा रखकर सख्त चेतावनी देना ताकि वह शांत बैठना सीखे।',
      'बड़े कार्य को छोटे चरणों में बाँटना, संक्षिप्त विराम व दृश्य चेकलिस्ट उपलब्ध कराना।',
      'उसे सभी समूह गतिविधियों से बाहर रखकर केवल सबसे आसान प्रश्न हल करवाना।',
      'उसके अभिभावकों को किसी अलग विशेष विद्यालय में स्थानांतरण की सलाह देना।',
    ],
    optionsEn: [
      'Make him stand alone in the corner with strict warnings to sit quietly.',
      'Break tasks into brief chunks, offer movement breaks, and give visual checklists.',
      'Exclude him from all group activities and assign only very simple tasks.',
      'Advise his parents to transfer him immediately to a separate special school.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'ADHD (Attention-Deficit/Hyperactivity Disorder) एक तंत्रिका-विकासात्मक भिन्नता है, अनुशासनहीनता नहीं। कार्य को छोटे खंडों (chunking) में बाँटना, स्पष्ट दृश्य संकेत/चेकलिस्ट, कम विकर्षण वाली सीट और संरचित गतिविधि विराम (movement breaks) उनकी कार्यकारी कार्यप्रणाली (Executive Functioning) को सशक्त समर्थन देते हैं।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_29',
    sectionId: 'cdp',
    topicTag: 'Gifted & Talented Learners — Enrichment',
    languageMode: 'bilingual',
    questionHi:
      'एक प्रतिभाशाली (Gifted) विद्यार्थी कक्षा के सामान्य अभ्यास कार्य को अन्य छात्रों से आधे समय में पूरा कर लेता है और शेष समय में ऊबने लगता है। निम्नलिखित में से कौन-सी रणनीति सबसे उपयुक्त है?',
    questionEn:
      'A gifted student finishes standard class assignments in half the time and begins feeling bored during the remaining period. Which strategy is most appropriate?',
    optionsHi: [
      'उसे उसी स्तर के बीस अतिरिक्त दोहराव वाले प्रश्न हल करने को देना ताकि वह व्यस्त रहे।',
      'पाठ्यक्रम संवर्धन, मुक्त-अंत शोध प्रोजेक्ट और उच्च-स्तरीय अन्वेषण के अवसर देना।',
      'उसे चुपचाप सिर नीचे रखकर बैठने का निर्देश देना ताकि कक्षा की शांति बनी रहे।',
      'उससे प्रतिदिन अन्य सहपाठियों की कॉपियाँ जाँचने का लिपिकीय काम नियमित करवाना।',
    ],
    optionsEn: [
      'Assign twenty more repetitive drill questions of the exact same level to stay busy.',
      'Provide curriculum enrichment, open-ended inquiry projects, and deeper challenges.',
      'Instruct him to sit quietly with his head down to maintain classroom silence.',
      'Use him daily for clerical work such as checking classmates’ regular notebooks.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'प्रतिभाशाली शिक्षार्थियों को उसी स्तर का अतिरिक्त दोहराव कार्य देना ("More of the same") उनकी रचनात्मकता को कुंठित करता है। उनके लिए "पाठ्यक्रम संवर्धन" (Enrichment), पाठ्यक्रम संकुचन (Compacting) और उच्च-स्तरीय मुक्त-अंत अन्वेषण कार्य सर्वाधिक उपयुक्त रणनीतियाँ हैं।',
    ...TAG,
  },
  {
    id: 'hard4_cdp_30',
    sectionId: 'cdp',
    topicTag: 'Emotion & Cognition Interdependence',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    questionHi:
      'नीचे दिए गए अभिकथन (A) और तर्क (R) को पढ़कर सही विकल्प चुनिए:\nअभिकथन (A): संवेग (Emotions) और संज्ञान (Cognition) एक-दूसरे से गहराई से जुड़े और परस्पर निर्भर होते हैं।\nतर्क (R): कक्षा में अत्यधिक भय और अपमान की चिंता कार्यशील स्मृति (Working Memory) के संसाधनों को बाधित करती है, जबकि जिज्ञासा और भावनात्मक सुरक्षा गहन अर्थ-निर्माण को बढ़ावा देती है।',
    questionEn:
      'Read Assertion (A) and Reason (R) and select the correct option:\nAssertion (A): Emotions and cognition are deeply intertwined and interdependent.\nReason (R): Severe fear and fear of humiliation in class disrupt working memory resources, whereas curiosity and emotional safety foster deep meaning-making.',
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
      'आधुनिक संज्ञानात्मक तंत्रिका-विज्ञान और शिक्षा मनोविज्ञान सिद्ध करते हैं कि संवेग और संज्ञान अलग नहीं बल्कि परस्पर सन्निहित (intertwined) हैं। तीव्र डर या लज्जा का तनाव कार्यशील स्मृति (Working Memory) की क्षमता घटा देता है, जबकि सुरक्षित व जिज्ञासा-पूर्ण वातावरण सार्थक अधिगम को गहरा करता है। अतः दोनों कथन सत्य हैं और (R), (A) की सही व्याख्या है।',
    ...TAG,
  },
];
