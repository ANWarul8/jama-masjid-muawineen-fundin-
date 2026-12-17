import { CtetRawQuestion } from './types';

/**
 * 60 Brand-New Conceptual & Application-Based Social Science (SST) Questions for Hard SST Set 3 (Hard Set H3)
 * Latest CBSE CTET Paper 2 Pattern (2022–2026) · Strictly NCERT Classes VI–VIII Syllabus:
 * - History (14 Qs) + Geography (13 Qs) + Social & Political Life (13 Qs) = 40 Content Qs
 * - Social Science Pedagogy (20 Qs)
 * - Assertion-Reason, Multi-Statement, Matching, Chronology & Case-Study Application
 * - Tricky & confusing distractors + detailed Hindi explanations (wikhyaHi)
 */
export const HARD_SST_SET3_CORE_60: CtetRawQuestion[] = [
  // ============================================================================
  // PART A: HISTORY (14 QUESTIONS: Q31–Q44)
  // ============================================================================
  {
    id: 'hard3_sst_01',
    sectionId: 'sst',
    topicTag: 'History · Harappan Urbanism & Craft Specialization',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'हड़प्पा सभ्यता के नगर-नियोजन और शिल्प-उत्पादन के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n(I) अधिकांश हड़प्पा नगर दो भागों में विभाजित थे, किंतु धोलावीरा (गुजरात) तीन भागों में विभाजित था और प्रत्येक हिस्से के चारों ओर पत्थर की ऊँची दीवारें थीं।\n(II) लोथल में पत्थर, शंख और धातु की वस्तुएँ बनाने का महत्वपूर्ण केंद्र तथा एक ईंटों से बना गोदीवाड़ा (Dockyard) मिला है।\n(III) हड़प्पावासी लोहे के हल और लोहे की तलवारों के व्यापक प्रयोग के लिए जाने जाते थे।\nउपरोक्त में से कौन-से कथन सही हैं?',
    questionEn:
      'Consider the following statements regarding Harappan town planning and craft production:\n(I) Most Harappan cities were divided into two parts, whereas Dholavira (Gujarat) was divided into three parts surrounded by massive stone walls.\n(II) Lothal was an important center for making stone, shell, and metal objects and featured a brick-built dockyard.\n(III) Harappans were known for the widespread use of iron ploughs and iron swords.\nWhich of the above statements are correct?',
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
      'NCERT कक्षा 6 इतिहास (अध्याय 3: आरंभिक नगर) के अनुसार धोलावीरा तीन भागों में बंटा था (I सही) और लोथल में बंदरगाह/गोदीवाड़ा व मनका-निर्माण कारखाना मिला है (II सही)। हड़प्पा सभ्यता कांस्ययुगीन थी—लोहे का व्यापक प्रयोग लगभग 1000 ई.पू. (उत्तर वैदिक व महाजनपद काल) में हुआ, इसलिए (III) गलत है।',
  },
  {
    id: 'hard3_sst_02',
    sectionId: 'sst',
    topicTag: 'History · Mahajanapadas Taxation & Agricultural Shifts',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'अभिकथन (A): लगभग 2500 वर्ष पूर्व महाजनपदों के राजाओं ने आकस्मिक उपहारों पर निर्भर रहने के बजाय नियमित कर (जैसे कृषि उपज का 1/6वाँ भाग "भाग") वसूलना प्रारंभ किया।\nतर्क (R): विशाल किलों के निर्माण और नियमित वेतनभोगी स्थायी सेना के रखरखाव के लिए उन्हें अधिक संसाधनों व स्थायी आय की आवश्यकता थी।\nसही विकल्प चुनिए:',
    questionEn:
      'Assertion (A): Around 2500 years ago, rulers of Mahajanapadas shifted from relying on occasional gifts to collecting regular taxes (such as "Bhaga", 1/6th of agricultural produce).\nReason (R): Building huge fortified capitals and maintaining regular salaried standing armies required abundant and steady revenue.\nChoose the correct option:',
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
      'NCERT कक्षा 6 इतिहास (अध्याय 5: राज्य, राजा और एक प्राचीन गणराज्य) के अनुसार महाजनपदों में विशाल किलेबंदी और आहत सिक्कों से वेतन पाने वाली स्थायी सेना के खर्च को पूरा करने के लिए ही नियमित कर व्यवस्था ("भाग" = उपज का छठा हिस्सा, कारीगरों पर श्रम-कर आदि) शुरू की गई। अतः (A) और (R) दोनों सही हैं और (R), (A) की सटीक व्याख्या है।',
  },
  {
    id: 'hard3_sst_03',
    sectionId: 'sst',
    topicTag: 'History · Ashoka’s Dhamma vs Organized Religion',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'मौर्य सम्राट अशोक के "धम्म" (Dhamma) के स्वरूप के बारे में निम्नलिखित में से कौन-सा निष्कर्ष सर्वाधिक सटीक है?',
    questionEn:
      'Which of the following conclusions most accurately characterizes Mauryan Emperor Ashoka’s "Dhamma"?',
    optionsHi: [
      'इसमें किसी विशिष्ट देवता की पूजा और वैदिक यज्ञों को अनिवार्य राज्य-नियम के रूप में लागू किया गया था।',
      'यह एक सामाजिक-नैतिक संहिता थी जिसका उद्देश्य विविध साम्राज्य में सहिष्णुता, अहिंसा और सौहार्द बढ़ाना था।',
      'इसके संदेश केवल संस्कृत भाषा व खरोष्ठी लिपि में गुप्त रूप से राजदरबार के अधिकारियों तक सीमित रखे गए थे।',
      'यह केवल बौद्ध भिक्षुओं के मठ-जीवन का कठोर नियम था और सामान्य गृहस्थ प्रजा से इसका कोई संबंध नहीं था।',
    ],
    optionsEn: [
      'It enforced worship of a specific deity and Vedic sacrifices as mandatory state rules across the empire.',
      'It was a socio-ethical code of conduct promoting tolerance, non-violence, and harmony across a diverse empire.',
      'Its messages were kept secret among royal officials strictly in Sanskrit language and Kharosthi script.',
      'It served solely as a strict monastic manual for Buddhist monks unrelated to ordinary householders.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 6 इतिहास (अध्याय 7: अशोक: एक अनोखा सम्राट) में स्पष्ट है कि अशोक के धम्म में किसी देवता की पूजा या कर्मकांड की आवश्यकता नहीं थी। वे बुद्ध के उपदेशों से प्रेरित होकर विविध साम्राज्य की सामाजिक समस्याओं (धार्मिक टकराव, पशु-बलि, दासों से दुर्व्यवहार, पारिवारिक कलह) को सुलझाने के लिए प्राकृत भाषा व ब्राह्मी लिपि में जनसामान्य तक नैतिक संदेश पहुँचाते थे।',
  },
  {
    id: 'hard3_sst_04',
    sectionId: 'sst',
    topicTag: 'History · Prashastis, Samudragupta & Historical Source Criticism',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'समुद्रगुप्त की प्रयाग-प्रशस्ति (रचयिता: हरिषेण) जैसे प्राचीन अभिलेखों का इतिहासकार किस प्रकार समालोचनात्मक उपयोग करते हैं?',
    questionEn:
      'How do historians critically use ancient inscriptions like Samudragupta’s Prayag Prashasti (composed by Harishena)?',
    optionsHi: [
      'इन्हें पूर्णतः निष्पक्ष व अक्षरशः सत्य मानकर बिना किसी अन्य स्रोत से मिलाए स्वीकार कर लिया जाता है।',
      'इन्हें केवल काल्पनिक दरबारी काव्य मानकर ऐतिहासिक प्रमाण के रूप में पूरी तरह अस्वीकार कर दिया जाता है।',
      'दरबारी अतिशयोक्ति को ध्यान में रखकर इनसे राजनीतिक संबंधों, राज्यों की श्रेणियों व राजत्व को समझा जाता है।',
      'इनका उपयोग केवल आम किसानों और ग्रामीण कारीगरों की दैनिक मजदूरी का सटीक हिसाब निकालने के लिए होता है।',
    ],
    optionsEn: [
      'Accepting them as completely objective, literal facts without cross-checking any other historical sources.',
      'Rejecting them entirely as imaginative court poetry that holds no reliable historical evidence at all.',
      'Accounting for courtly exaggeration while examining political ties, ruler categories, and ideals of kingship.',
      'Using them solely to calculate the exact daily wages earned by common peasants and village artisans.',
    ],
    correctIndex: 2,
    wikhyaHi:
      'NCERT कक्षा 6 व 7 इतिहास में "प्रशस्ति" (प्रशंसा में लिखा अभिलेख) की सीमा व उपयोगिता दोनों बताई गई हैं। चूँकि दरबारी कवि (जैसे हरिषेण) राजा को अजेय और देवतुल्य दिखाने के लिए अतिशयोक्ति करते थे, इतिहासकार इन्हें अक्षरशः सत्य नहीं मानते बल्कि सावधानीपूर्वक विश्लेषण कर राजनीतिक नीतियों (आर्यावर्त, दक्षिणापथ, गणसंघ आदि से संबंध) को समझते हैं।',
  },
  {
    id: 'hard3_sst_05',
    sectionId: 'sst',
    topicTag: 'History · Chola Administration & Uttaramerur Inscription',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'तमिलनाडु के चिंगलपुट जिले के उत्तरमेरूर अभिलेख (चोल काल) में वर्णित "सभा" की समितियों की सदस्यता के लिए निम्नलिखित में से कौन-सी योग्यताएँ आवश्यक थीं?\n(I) सदस्य के पास ऐसी भूमि होनी चाहिए जिससे भू-राजस्व वसूला जाता हो और उसका अपना घर होना चाहिए।\n(II) उसकी आयु 35 से 70 वर्ष के बीच होनी चाहिए और उसे वेदों का ज्ञान होना चाहिए।\n(III) यदि किसी व्यक्ति ने अपने या अपने संबंधियों के खातों का हिसाब नहीं दिया है, तब भी वह चुनाव लड़ सकता था।\n(IV) सदस्यता का चयन मिट्टी के बर्तन से ताड़-पत्र की पर्चियाँ एक छोटे लड़के द्वारा निकलवाकर किया जाता था।',
    questionEn:
      'According to the Chola-era Uttaramerur inscription (Chingleput, Tamil Nadu), which qualifications were required for membership in the committees of the "Sabha"?\n(I) Members had to own land from which land revenue was collected and possess their own house.\n(II) They had to be aged between 35 and 70 years and have knowledge of the Vedas.\n(III) Even someone who had failed to submit accounts of themselves or their relatives could contest.\n(IV) Members were chosen by having a young boy draw palm-leaf tickets from an earthenware pot.',
    optionsHi: [
      'केवल (I), (II) और (IV)',
      'केवल (I) और (III)',
      'केवल (II), (III) और (IV)',
      '(I), (II), (III) और (IV) सभी',
    ],
    optionsEn: [
      'Only (I), (II), and (IV)',
      'Only (I) and (III)',
      'Only (II), (III), and (IV)',
      'All (I), (II), (III), and (IV)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 7 इतिहास (अध्याय 2: नए राजा और उनके राज्य) में उत्तरमेरूर अभिलेख का स्पष्ट उद्धरण है: भू-स्वामित्व, अपना घर, 35–70 वर्ष आयु, वेदों का ज्ञान और ईमानदारी आवश्यक थी तथा लॉटरी (पर्ची) प्रणाली से चयन होता था। जिसने अपने या संबंधियों के खातों का हिसाब नहीं दिया हो, वह चुनाव नहीं लड़ सकता था—अतः (III) गलत है।',
  },
  {
    id: 'hard3_sst_06',
    sectionId: 'sst',
    topicTag: 'History · Delhi Sultanate Iqta System & Muqtis',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'दिल्ली सल्तनत के खिलजी और तुगलक शासकों ने "मुक्तियों" (इक्तादारों) के अधिकार को सीमित और राज्य के प्रति जवाबदेह बनाए रखने के लिए कौन-सा प्रमुख प्रशासनिक कदम उठाया था?',
    questionEn:
      'What key administrative measure did the Khalji and Tughluq monarchs of the Delhi Sultanate adopt to keep "Muqtis" (Iqtadars) accountable and prevent them from becoming too powerful?',
    optionsHi: [
      'मुक्ति का पद वंशानुगत बना दिया गया ताकि वे पीढ़ी-दर-पीढ़ी एक ही इक्ता क्षेत्र पर स्थायी शासन करते रहें।',
      'उनका पद गैर-वंशानुगत रखकर समय-समय पर स्थानांतरण किया गया और लेखा-अधिकारियों से राजस्व की जाँच कराई गई।',
      'उन्हें अपनी इच्छानुसार किसी भी दर पर किसानों से कर वसूलने और असीमित निजी सेना रखने की पूर्ण छूट दी गई।',
      'उन्हें केवल राजधानी दिल्ली के भीतर रहकर ही राजस्व संग्रह करने और सैन्य टुकड़ियाँ रखने की अनुमति दी गई।',
    ],
    optionsEn: [
      'Making the office of Muqti hereditary so families governed one fixed territory across generations.',
      'Keeping the post non-hereditary with frequent transfers and state accountants auditing their revenue.',
      'Granting them full freedom to tax peasants at any rate and maintain unlimited private armies.',
      'Restricting them to remain inside Delhi to collect taxes and command small garrison units.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 7 इतिहास (अध्याय 3: दिल्ली के सुल्तान) के अनुसार अलाउद्दीन खिलजी और मुहम्मद तुगलक के काल में मुक्तियों पर कठोर नियंत्रण के लिए (1) उनका पद वंशानुगत नहीं था, (2) उन्हें अल्प अवधि के लिए ही इक्ता दिया जाता था फिर स्थानांतरण कर दिया जाता था, और (3) लेखा-अधिकारी यह जाँचते थे कि वे केवल निर्धारित कर ही वसूलें और तय संख्या में सैनिक रखें।',
  },
  {
    id: 'hard3_sst_07',
    sectionId: 'sst',
    topicTag: 'History · Mughal Mansabdari, Jagirdari & Zabt System',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'मुगल प्रशासन की प्रमुख शब्दावली (स्तंभ-I) को उनके सटीक अर्थ (स्तंभ-II) से सुमेलित कीजिए:\n(a) ज़ात (Zat) — (i) दस वर्षों की फसल पैदावार व कीमतों के सर्वेक्षण पर आधारित राजस्व प्रणाली\n(b) जागीर (Jagir) — (ii) मनसबदार का पद-क्रम और उसका व्यक्तिगत वेतन निर्धारित करने वाला संख्यात्मक मान\n(c) ज़ब्त (Zabt) — (iii) मनसबदार को वेतन के रूप में आवंटित राजस्व-संग्रह का इलाका\n(d) सुलह-ए-कुल — (iv) सर्वत्र शांति, सहिष्णुता व न्याय पर आधारित शासन-आदर्श\nसही कूट चुनिए:',
    questionEn:
      'Match key Mughal administrative terms (Column I) with their exact meanings (Column II):\n(a) Zat — (i) Revenue system based on a 10-year survey of crop yields and prices\n(b) Jagir — (ii) Numerical value determining a Mansabdar’s rank and personal salary\n(c) Zabt — (iii) Revenue assignment granted to a Mansabdar as salary\n(d) Sulh-i-Kul — (iv) Governance ideal based on universal peace, tolerance, and justice\nChoose the correct code:',
    optionsHi: [
      '(a)-(ii), (b)-(iii), (c)-(i), (d)-(iv)',
      '(a)-(iii), (b)-(ii), (c)-(i), (d)-(iv)',
      '(a)-(ii), (b)-(i), (c)-(iii), (d)-(iv)',
      '(a)-(i), (b)-(iii), (c)-(ii), (d)-(iv)',
    ],
    optionsEn: [
      '(a)-(ii), (b)-(iii), (c)-(i), (d)-(iv)',
      '(a)-(iii), (b)-(ii), (c)-(i), (d)-(iv)',
      '(a)-(ii), (b)-(i), (c)-(iii), (d)-(iv)',
      '(a)-(i), (b)-(iii), (c)-(ii), (d)-(iv)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 7 इतिहास (अध्याय 4: मुगल साम्राज्य) के अनुसार: "ज़ात" मनसबदार की श्रेणी व वेतन तय करता था (सवार से घुड़सवारों की संख्या तय होती थी); "जागीर" वेतन के बदले दिया गया राजस्व-क्षेत्र था; टोडरमल की "ज़ब्त" व्यवस्था 10-वर्षीय (1570–1580) सर्वेक्षण पर आधारित थी; और अकबर का "सुलह-ए-कुल" सर्वत्र शांति व गैर-भेदभावपूर्ण न्याय का सिद्धांत था।',
  },
  {
    id: 'hard3_sst_08',
    sectionId: 'sst',
    topicTag: 'History · Bhakti & Sufi Movements (Social Critique)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'मध्यकालीन भक्ति और सूफी परंपराओं के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\n(I) कर्नाटक के वीरशैव आंदोलन (बसवन्ना) ने जातिगत असमानता और नारी के प्रति भेदभावपूर्ण व्यवहार के विरुद्ध प्रबल तर्क प्रस्तुत किए।\n(II) महाराष्ट्र के वरकरी संतों (ज्ञानेश्वर, नामदेव, तुकाराम, सखूबाई) ने संन्यास के बजाय परिवार के साथ रहते हुए ज़रूरतमंदों की सेवा को सच्ची भक्ति माना।\n(III) सूफी संतों की खानकाहों में केवल शाही घराने और उच्च वर्ग के लोगों को ही प्रवेश की अनुमति थी।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the following statements regarding medieval Bhakti and Sufi traditions:\n(I) Karnataka’s Virashaiva movement (Basavanna) argued strongly against caste inequality and discrimination against women.\n(II) Maharashtra’s Varkari saints (Jnaneshwar, Namdev, Tukaram, Sakhubai) rejected renunciation and valued living with families while serving fellow humans.\n(III) Sufi Khanqahs permitted entry strictly to royal families and aristocratic elites.\nWhich statements are correct?',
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
      'NCERT कक्षा 7 इतिहास (अध्याय 8: ईश्वर से अनुराग) के अनुसार वीरशैव (I) और महाराष्ट्र के संत-कवि (II) दोनों सही हैं। कथन (III) गलत है क्योंकि सूफी खानकाहों (धर्मशालाओं) में शाही वर्ग से लेकर आम ग्रामीण, कारीगर और सभी पृष्ठभूमियों के लोग आध्यात्मिक संवाद व आशीर्वाद के लिए बेरोकटोक आते थे।',
  },
  {
    id: 'hard3_sst_09',
    sectionId: 'sst',
    topicTag: 'History · Permanent Settlement vs Mahalwari & Ryotwari',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'औपनिवेशिक भारत की "महालवारी व्यवस्था" (हॉल्ट मैकेंज़ी, 1822) को "स्थायी बंदोबस्त" (1793) से अलग करने वाली दो मुख्य विशेषताएँ क्या थीं?',
    questionEn:
      'What two key features distinguished the colonial "Mahalwari Settlement" (Holt Mackenzie, 1822) from the "Permanent Settlement" (1793)?',
    optionsHi: [
      'महालवारी में राजस्व दर स्थायी रूप से तय रखी गई और संग्रह का पूरा दायित्व ज़मींदारों को दिया गया।',
      'महालवारी में राजस्व का समय-समय पर पुनरीक्षण होता था और संग्रह का दायित्व गाँव के मुखिया को सौंपा गया।',
      'महालवारी केवल मद्रास क्षेत्र में लागू हुई और इसमें सीधे प्रत्येक व्यक्तिगत किसान से अनुबंध किया गया।',
      'महालवारी में किसानों को बिना किसी वार्षिक लगान के कृषि भूमि का पूर्ण व स्थायी स्वामित्व दे दिया गया।',
    ],
    optionsEn: [
      'Revenue demand stayed permanently fixed in Mahalwari and Zamindars remained the sole tax collectors.',
      'Revenue demand was revised periodically and the village headman collected revenue for the whole Mahal.',
      'Mahalwari applied solely in Madras Presidency with direct revenue contracts signed with each farmer.',
      'Mahalwari granted Indian peasants complete, permanent land ownership completely free of annual taxes.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 इतिहास (अध्याय 3: ग्रामीण क्षेत्र पर शासन चलाना) में तीनों व्यवस्थाओं का स्पष्ट अंतर है: (1) स्थायी बंदोबस्त (बंगाल, कॉर्नवालिस)—राजस्व स्थायी रूप से तय, ज़मींदार संग्राहक; (2) महालवारी (उत्तर-पश्चिम प्रांत, हॉल्ट मैकेंज़ी)—राजस्व परिवर्तनीय/पुनरीक्षित, गाँव का मुखिया (महाल) संग्राहक; (3) रैयतवारी (दक्षिण भारत, मुनरो/रीड)—सीधे रैयत (किसान) से समझौता।',
  },
  {
    id: 'hard3_sst_10',
    sectionId: 'sst',
    topicTag: 'History · Tribal Movements & Birsa Munda’s Ulgulan',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'अभिकथन (A): ब्रिटिश औपनिवेशिक सरकार ने भारत में झूम (स्थानांतरित) काश्तकारों को एक स्थान पर स्थायी रूप से बसाने और खेती करने के लिए विवश किया।\nतर्क (R): एक जगह बसे किसानों पर नियंत्रण रखना, भूमि की पैमाइश करना और नियमित भू-राजस्व वसूलना औपनिवेशिक प्रशासन के लिए अधिक सरल था।\nसही विकल्प चुनिए:',
    questionEn:
      'Assertion (A): The British colonial administration forced shifting (Jhum) cultivators in India to settle permanently and practice settled plough cultivation.\nReason (R): Settled peasants were far easier for the colonial state to control, survey landholdings, and extract regular land revenue from.\nChoose the correct option:',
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
      'NCERT कक्षा 8 इतिहास (अध्याय 4: आदिवासी, दीकु और एक स्वर्ण युग की कल्पना) के अनुसार अंग्रेज़ घूमंतू (झूम) किसानों से परेशान थे क्योंकि उनकी स्थायी आय तय करना कठिन था। नियमित राजस्व और प्रशासनिक नियंत्रण के लिए ही उन्हें स्थायी खेती हेतु बाध्य किया गया, यद्यपि जल व मिट्टी की कमी के कारण कई इलाकों में यह प्रयोग विफल रहा।',
  },
  {
    id: 'hard3_sst_11',
    sectionId: 'sst',
    topicTag: 'History · Revolt of 1857 & Post-1858 Policy Shifts',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      '1857 के महाविद्रोह के पश्चात् ब्रिटिश संसद द्वारा 1858 में किए गए प्रमुख नीतिगत परिवर्तनों में निम्नलिखित में से कौन-से शामिल थे?\n(I) ईस्ट इंडिया कंपनी के सारे अधिकार ब्रिटिश साम्राज्य (Crown) को सौंप दिए गए और भारत के गवर्नर-जनरल को "वायसराय" का पद दिया गया।\n(II) भारतीय शासकों को आश्वासन दिया गया कि भविष्य में उनके राज्य का विलय नहीं किया जाएगा और दत्तक पुत्रों को उत्तराधिकार की छूट होगी, बशर्ते वे ब्रिटिश रानी की अधीनता स्वीकार करें।\n(III) सेना में भारतीय सिपाहियों का अनुपात बढ़ाया गया और अवध व बिहार से भर्ती को दोगुना कर दिया गया।\n(IV) अंग्रेज़ों ने भारत के लोगों की धार्मिक व सामाजिक रीतियों का सम्मान करने का निर्णय लिया।',
    questionEn:
      'Which of the following major policy changes were introduced by the British Parliament in 1858 following the Revolt of 1857?\n(I) All powers of the East India Company were transferred to the British Crown and the Governor-General was given the title of "Viceroy".\n(II) Indian rulers were assured their territories would never be annexed and adopted sons could inherit, provided they acknowledged British paramountcy.\n(III) The proportion of Indian sepoys in the army was increased, doubling recruitment from Awadh and Bihar.\n(IV) The British decided to respect the customary religious and social practices of the people of India.',
    optionsHi: [
      'केवल (I), (II) और (IV)',
      'केवल (I) और (III)',
      'केवल (II), (III) और (IV)',
      '(I), (II), (III) और (IV) सभी',
    ],
    optionsEn: [
      'Only (I), (II), and (IV)',
      'Only (I) and (III)',
      'Only (II), (III), and (IV)',
      'All (I), (II), (III), and (IV)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 8 इतिहास (अध्याय 5: जब जनता बग़ावत करती है) के अनुसार 1858 के बाद सेना में **भारतीय सिपाहियों का अनुपात घटाया** गया व यूरोपीय सैनिकों की संख्या बढ़ाई गई, तथा अवध, बिहार व मध्य भारत के बजाय गोरखा, सिख और पठानों की भर्ती बढ़ाई गई—अतः (III) गलत है। शेष (I), (II) और (IV) पूर्णतः सत्य हैं।',
  },
  {
    id: 'hard3_sst_12',
    sectionId: 'sst',
    topicTag: 'History · 19th-Century Social Reformers & Texts',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      '19वीं–20वीं सदी के प्रमुख समाज-सुधारकों (स्तंभ-I) को उनके ऐतिहासिक योगदान/कृति (स्तंभ-II) से सुमेलित कीजिए:\n(a) ताराबाई शिंदे — (i) "गुलामगीरी" (1873) पुस्तक जो अमेरिकी गृहयुद्ध में दास-मुक्ति के समर्थकों को समर्पित थी\n(b) ज्योतिराव फुले — (ii) "स्त्रीपुरुषतुलना" नामक कृति जिसमें पुरुषों व महिलाओं के सामाजिक भेदभाव की तीव्र आलोचना थी\n(c) पंडिता रमाबाई — (iii) पुणे में विधवागृह की स्थापना कर महिलाओं को आर्थिक रूप से आत्मनिर्भर बनाने का प्रशिक्षण\n(d) बेगम रुकैया सखावत हुसैन — (iv) पटना और कलकत्ता में मुस्लिम लड़कियों के लिए विद्यालयों की स्थापना\nसही सुमेलन कूट चुनिए:',
    questionEn:
      'Match the 19th–20th century social reformers (Column I) with their historical contribution/work (Column II):\n(a) Tarabai Shinde — (i) Book "Gulamgiri" (1873) dedicated to Americans who fought to abolish slavery\n(b) Jyotirao Phule — (ii) "Stripurushtulna", a sharp critique of social double standards between men and women\n(c) Pandita Ramabai — (iii) Founded a widows’ home at Poona providing vocational training for economic independence\n(d) Begum Rokeya Sakhawat Hossain — (iv) Established schools for Muslim girls in Patna and Calcutta\nChoose the correct code:',
    optionsHi: [
      '(a)-(ii), (b)-(i), (c)-(iii), (d)-(iv)',
      '(a)-(i), (b)-(ii), (c)-(iii), (d)-(iv)',
      '(a)-(ii), (b)-(iii), (c)-(i), (d)-(iv)',
      '(a)-(iii), (b)-(i), (c)-(ii), (d)-(iv)',
    ],
    optionsEn: [
      '(a)-(ii), (b)-(i), (c)-(iii), (d)-(iv)',
      '(a)-(i), (b)-(ii), (c)-(iii), (d)-(iv)',
      '(a)-(ii), (b)-(iii), (c)-(i), (d)-(iv)',
      '(a)-(iii), (b)-(i), (c)-(ii), (d)-(iv)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 8 इतिहास (अध्याय 7: महिलाएँ, जाति एवं सुधार) में इन चारों सुधारकों का विशेष उल्लेख है: ताराबाई शिंदे की "स्त्रीपुरुषतुलना" (a-ii), ज्योतिराव फुले की "गुलामगीरी" (b-i), पंडिता रमाबाई का पुणे विधवागृह (c-iii), और बेगम रुकैया सखावत हुसैन के पटना व कलकत्ता में बालिका विद्यालय (d-iv)।',
  },
  {
    id: 'hard3_sst_13',
    sectionId: 'sst',
    topicTag: 'History · National Movement Chronology (1905–1942)',
    languageMode: 'bilingual',
    questionFormat: 'chronology',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'भारतीय राष्ट्रीय आंदोलन की निम्नलिखित घटनाओं को सही कालानुक्रम (पहले से बाद के क्रम) में व्यवस्थित कीजिए:\n(1) रॉलेट सत्याग्रह व जलियाँवाला बाग हत्याकांड\n(2) बंगाल विभाजन के विरुद्ध स्वदेशी आंदोलन (वंदेमातरम् आंदोलन)\n(3) लाहौर अधिवेशन में "पूर्ण स्वराज" का प्रस्ताव\n(4) इल्बर्ट बिल विवाद\nसही क्रम चुनिए:',
    questionEn:
      'Arrange the following events of the Indian National Movement in correct chronological order (earliest to latest):\n(1) Rowlatt Satyagraha and Jallianwala Bagh massacre\n(2) Swadeshi Movement (Vandemataram Movement) against the Partition of Bengal\n(3) "Purna Swaraj" resolution at the Lahore Session\n(4) Ilbert Bill controversy\nChoose the correct order:',
    optionsHi: [
      '(4) → (2) → (1) → (3)',
      '(2) → (4) → (1) → (3)',
      '(4) → (1) → (2) → (3)',
      '(2) → (1) → (4) → (3)',
    ],
    optionsEn: [
      '(4) → (2) → (1) → (3)',
      '(2) → (4) → (1) → (3)',
      '(4) → (1) → (2) → (3)',
      '(2) → (1) → (4) → (3)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'सही कालानुक्रम है: (4) इल्बर्ट बिल विवाद — 1883 (भारतीय न्यायाधीशों को यूरोपीय मुकदमों की सुनवाई का अधिकार देने पर नस्लीय विरोध, जिसने 1885 में कांग्रेस गठन की पृष्ठभूमि बनाई); (2) बंगाल विभाजन व स्वदेशी आंदोलन — 1905; (1) रॉलेट सत्याग्रह व जलियाँवाला बाग — 1919; (3) लाहौर अधिवेशन में पूर्ण स्वराज प्रस्ताव — दिसंबर 1929।',
  },
  {
    id: 'hard3_sst_14',
    sectionId: 'sst',
    topicTag: 'History · Post-Independence Linguistic States Debate',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'स्वतंत्रता के तुरंत बाद नेहरू और पटेल जैसे नेता भाषाई आधार पर राज्यों के पुनर्गठन से प्रारंभ में क्यों हिचक रहे थे, और बाद में इसके विपरीत क्या ऐतिहासिक अनुभव सामने आया?',
    questionEn:
      'Why were leaders like Nehru and Patel initially hesitant to reorganize Indian states on a linguistic basis right after Independence, and what historical reality actually unfolded later?',
    optionsHi: [
      'वे देश की भाषाई विविधता से अनभिज्ञ थे; बाद में भाषाई राज्यों के गठन से भारत अनेक छोटे देशों में बँट गया।',
      'विभाजन के बाद उन्हें नए अलगाववाद की आशंका थी; पर व्यवहार में भाषाई राज्यों ने क्षेत्रीय सम्मान व एकता बढ़ाई।',
      'संविधान सभा ने किसी भी नए भाषाई राज्य के गठन पर पचास वर्षों का कठोर संवैधानिक प्रतिबंध लगा दिया था।',
      'वे केवल अंग्रेज़ी भाषा को प्रत्येक भारतीय राज्य की एकमात्र प्रशासनिक और न्यायिक भाषा बनाना चाहते थे।',
    ],
    optionsEn: [
      'They ignored linguistic diversity; later, linguistic states fractured India into several separate nations.',
      'After Partition they feared separatism; in reality, linguistic states honored regional aspirations and unity.',
      'The Constituent Assembly imposed a strict fifty-year constitutional ban against creating any new states.',
      'They intended to establish English as the sole administrative and judicial language across every state.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 इतिहास (अध्याय 10: स्वतंत्रता के बाद) में यह प्रमुख विश्लेषणात्मक निष्कर्ष दिया गया है: 1947 के विभाजन के बाद राष्ट्रीय एकता को लेकर चिंता स्वाभाविक थी, पर 1953 में आंध्र प्रदेश और 1956 के राज्य पुनर्गठन आयोग के बाद भाषाई राज्यों ने देश को तोड़ा नहीं बल्कि लोकतांत्रिक भागीदारी व प्रशासनिक सुगमता बढ़ाकर एकता को सुदृढ़ किया।',
  },

  // ============================================================================
  // PART B: GEOGRAPHY (13 QUESTIONS: Q45–Q57)
  // ============================================================================
  {
    id: 'hard3_sst_15',
    sectionId: 'sst',
    topicTag: 'Geography · Longitude, Time Calculation & IST',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'जब ग्रीनविच (0° देशांतर) पर दोपहर के 2:00 बजे हैं, तो उसी समय 45° पश्चिमी देशांतर और भारतीय मानक समय (82°30′ पूर्व) पर क्रमशः क्या समय होगा?',
    questionEn:
      'When it is 2:00 PM at Greenwich (0° longitude), what will be the simultaneous time at 45° West longitude and at Indian Standard Time (82°30′ East) respectively?',
    optionsHi: [
      'सुबह 11:00 बजे और शाम 7:30 बजे',
      'शाम 5:00 बजे और सुबह 8:30 बजे',
      'सुबह 11:00 बजे और सुबह 8:30 बजे',
      'सुबह 10:30 बजे और शाम 7:30 बजे',
    ],
    optionsEn: [
      '11:00 AM and 7:30 PM',
      '5:00 PM and 8:30 AM',
      '11:00 AM and 8:30 AM',
      '10:30 AM and 7:30 PM',
    ],
    correctIndex: 0,
    wikhyaHi:
      'पृथ्वी 15° देशांतर घूमने में 1 घंटा (अर्थात् 1° = 4 मिनट) लेती है। ग्रीनविच से पश्चिम जाने पर समय घटता है और पूर्व जाने पर बढ़ता है। (1) 45° पश्चिम = 45 × 4 = 180 मिनट = 3 घंटे पीछे → दोपहर 2:00 बजे − 3 घंटे = **सुबह 11:00 बजे**। (2) भारत (82.5° पूर्व) = +5 घंटे 30 मिनट आगे → दोपहर 2:00 बजे + 5:30 घंटे = **शाम 7:30 बजे**।',
  },
  {
    id: 'hard3_sst_16',
    sectionId: 'sst',
    topicTag: 'Geography · Earth’s Tilt, Solstices & Seasonal Inversion',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'अभिकथन (A): यदि पृथ्वी अपने अक्ष पर 23½° झुकी न होती बल्कि कक्षीय तल पर बिल्कुल सीधी (लंबवत्) होती, तो विश्व के किसी भी हिस्से में ऋतु-परिवर्तन नहीं होता और हर जगह दिन-रात सदैव बराबर रहते।\nतर्क (R): पृथ्वी पर ऋतुओं का परिवर्तन मुख्य रूप से सूर्य से पृथ्वी की दूरी के कम या अधिक होने के कारण होता है।\nसही विकल्प चुनिए:',
    questionEn:
      'Assertion (A): If Earth were not tilted at 23½° on its axis and stood perpendicular to its orbital plane, there would be no change of seasons anywhere and day and night would always remain equal.\nReason (R): Change of seasons on Earth occurs primarily because Earth moves closer to or farther from the Sun.\nChoose the correct option:',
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
      'यह CTET का सर्वाधिक प्रचलित वैचारिक जाल है: ऋतुओं का परिवर्तन सूर्य से दूरी (उपसौर/अपसौर) के कारण नहीं, बल्कि पृथ्वी के अक्षीय झुकाव (23½°) और सूर्य के चारों ओर परिक्रमण (Revolution) के संयुक्त प्रभाव से होता है—इसलिए (R) गलत है (जनवरी में पृथ्वी सूर्य के सबसे करीब होती है फिर भी उत्तरी गोलार्ध में शीत ऋतु होती है)। झुकाव न होने पर सूर्य की सीधी किरणें सदैव विषुवत वृत्त पर ही पड़तीं—अतः (A) सही है।',
  },
  {
    id: 'hard3_sst_17',
    sectionId: 'sst',
    topicTag: 'Geography · Rock Cycle & Extrusive vs Intrusive Igneous Rocks',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'शैलों के प्रकार और शैल-चक्र के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\n(I) दक्कन पठार का निर्माण मुख्य रूप से बहिर्भेदी आग्नेय शैल "बेसाल्ट" से हुआ है, जिसकी संरचना बहुत महीन दानों वाली होती है क्योंकि लावा सतह पर आकर तेज़ी से ठंडा होता है।\n(II) ग्रेनाइट एक अंतर्भेदी आग्नेय शैल है जो भूपर्पटी के अंदर धीरे-धीरे ठंडा होने के कारण बड़े दानों का रूप लेता है।\n(III) जीवाश्म (Fossils) मुख्यतः आग्नेय शैलों की परतों के भीतर सुरक्षित पाए जाते हैं।\nसही विकल्प चुनिए:',
    questionEn:
      'Consider the following statements regarding rock types and the rock cycle:\n(I) The Deccan Plateau is largely made up of "Basalt", an extrusive igneous rock with a very fine-grained structure formed by rapid cooling of lava on the surface.\n(II) Granite is an intrusive igneous rock that cools slowly deep inside the crust, forming large grains.\n(III) Fossils are primarily preserved inside layers of igneous rocks.\nChoose the correct option:',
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
      'NCERT कक्षा 7 भूगोल (अध्याय 2: हमारी पृथ्वी के अंदर) के अनुसार बेसाल्ट बहिर्भेदी/महीन दानेदार (I सही) और ग्रेनाइट अंतर्भेदी/बड़े दानेदार आग्नेय शैल है (II सही)। जीवाश्म आग्नेय शैलों में नहीं (जहाँ अत्यधिक ताप से जैव अवशेष जल जाते हैं), बल्कि "अवसादी शैलों" (Sedimentary Rocks) में पाए जाते हैं—अतः (III) गलत है।',
  },
  {
    id: 'hard3_sst_18',
    sectionId: 'sst',
    topicTag: 'Geography · Landforms by Rivers, Glaciers, Waves & Wind',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'निम्नलिखित स्थलाकृतियों (स्तंभ-I) को उनके निर्माणकारी अपरदन/निक्षेपण कारक (स्तंभ-II) से सुमेलित कीजिए:\n(a) चापझील (Ox-bow Lake) व तटबंध (Levees) — (i) पवन (मरुस्थल)\n(b) छत्रक शैल (Mushroom Rock) व लोएस — (ii) हिमनद (Glacier)\n(c) हिमोढ़ (Moraines) — (iii) नदी (बाढ़कृत मैदान)\n(d) स्टैक (Stacks) व समुद्री भृगु (Sea Cliff) — (iv) समुद्री तरंगें\nसही कूट चुनिए:',
    questionEn:
      'Match the landforms (Column I) with their formative agents of erosion/deposition (Column II):\n(a) Ox-bow Lake & Levees — (i) Wind (Desert)\n(b) Mushroom Rock & Loess — (ii) Glacier\n(c) Moraines — (iii) River (Floodplain)\n(d) Stacks & Sea Cliff — (iv) Sea Waves\nChoose the correct code:',
    optionsHi: [
      '(a)-(iii), (b)-(i), (c)-(ii), (d)-(iv)',
      '(a)-(iii), (b)-(ii), (c)-(i), (d)-(iv)',
      '(a)-(iv), (b)-(i), (c)-(ii), (d)-(iii)',
      '(a)-(i), (b)-(iii), (c)-(ii), (d)-(iv)',
    ],
    optionsEn: [
      '(a)-(iii), (b)-(i), (c)-(ii), (d)-(iv)',
      '(a)-(iii), (b)-(ii), (c)-(i), (d)-(iv)',
      '(a)-(iv), (b)-(i), (c)-(ii), (d)-(iii)',
      '(a)-(i), (b)-(iii), (c)-(ii), (d)-(iv)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 7 भूगोल (अध्याय 3: हमारी बदलती पृथ्वी): विसर्प कटने से "चापझील" व नदी के उठे किनारे "तटबंध" (a-iii); मरुस्थल में पवन अपरदन से "छत्रक शैल" व महीन बालू के दूर निक्षेपण से "लोएस" (b-i); हिमनद द्वारा लाए गए शैल-अवसाद "हिमोढ़" (c-ii); तथा समुद्री तरंगों द्वारा मेहराब की छत टूटने पर बनी दीवार जैसी आकृति "स्टैक" कहलाती है (d-iv)।',
  },
  {
    id: 'hard3_sst_19',
    sectionId: 'sst',
    topicTag: 'Geography · Atmosphere Layers & Weather Phenomena',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'वायुमंडल की परतों के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\n(I) समतापमंडल (Stratosphere) बादलों और मौसम-संबंधी घटनाओं से लगभग मुक्त होता है, इसलिए यह हवाई जहाज़ उड़ाने के लिए आदर्श परिस्थितियाँ प्रदान करता है।\n(II) अंतरिक्ष से प्रवेश करने वाले उल्कापिंड मुख्यतः बहिर्मंडल (Exosphere) की बजाय मध्यमंडल (Mesosphere) में आने पर जल जाते हैं।\n(III) रेडियो तरंगों के पृथ्वी पर परावर्तन में बाह्य वायुमंडल (Thermosphere) का आयनमंडल भाग सहायक होता है।\nउपरोक्त में से कौन-से कथन सही हैं?',
    questionEn:
      'Consider the following statements regarding layers of the atmosphere:\n(I) The Stratosphere is almost free from clouds and associated weather phenomena, making conditions ideal for flying aeroplanes.\n(II) Meteorites entering from space burn up primarily in the Mesosphere rather than the Exosphere.\n(III) The Ionosphere within the Thermosphere helps reflect radio waves back to Earth.\nWhich of the above statements are correct?',
    optionsHi: [
      'केवल (I) और (II)',
      'केवल (I) और (III)',
      'केवल (II) और (III)',
      '(I), (II) और (III) सभी',
    ],
    optionsEn: [
      'Only (I) and (II)',
      'Only (I) and (III)',
      'Only (II) and (III)',
      'All (I), (II), and (III)',
    ],
    correctIndex: 3,
    wikhyaHi:
      'NCERT कक्षा 7 भूगोल (अध्याय 4: वायु) के अनुसार ये तीनों कथन पूर्णतः सत्य हैं: क्षोभमंडल में मौसम की सभी घटनाएँ होती हैं; समतापमंडल शांत व ओज़ोन-युक्त होने के कारण विमानों के लिए उपयुक्त है (I); मध्यमंडल में उल्कापिंड घर्षण से जलते हैं (II); और बाह्य वायुमंडल/आयनमंडल रेडियो संचार में सहायक है (III)।',
  },
  {
    id: 'hard3_sst_20',
    sectionId: 'sst',
    topicTag: 'Geography · Air Pressure, Winds & Temperature Relationship',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'वायुदाब और पवन की गति के संबंध में निम्नलिखित में से कौन-सा कारण-प्रभाव क्रम भौगोलिक रूप से सही है?',
    questionEn:
      'Which cause-and-effect sequence regarding air pressure and wind movement is geographically accurate?',
    optionsHi: [
      'अधिक तापमान से वायु भारी होकर नीचे बैठती है, उच्च दाब बनता है और बादल व नम मौसम छा जाता है।',
      'अधिक तापमान से वायु हल्की होकर ऊपर उठती है, निम्न दाब बनता है और उच्च दाब से पवन इधर बहती है।',
      'कम तापमान से वायु हल्की होकर ऊपर उठती है, निम्न दाब बनता है और आकाश सदैव स्पष्ट व स्वच्छ रहता है।',
      'पवन सदैव निम्न दाब से उच्च दाब की ओर बहती है और जिस दिशा की ओर जाती है उसी नाम से जानी जाती है।',
    ],
    optionsEn: [
      'High heat makes air heavy so it sinks, creating high pressure and bringing cloudy wet weather.',
      'High heat makes air light so it rises, creating low pressure toward which wind blows from high pressure.',
      'Low heat makes air light so it rises, creating low pressure and keeping the sky clear and sunny.',
      'Wind always blows from low to high pressure and is named after the direction toward which it moves.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'अधिक तापमान वाले क्षेत्रों में वायु गर्म होकर ऊपर उठती है जिससे "निम्न दाब" (बादलयुक्त व नम मौसम) बनता है। ठंडे क्षेत्रों में वायु भारी होकर नीचे बैठती है जिससे "उच्च दाब" (स्पष्ट व स्वच्छ आकाश) बनता है। पवन सदैव **उच्च दाब से निम्न दाब** की ओर बहती है और जिस दिशा से आती है उसी के नाम से जानी जाती है (जैसे पश्चिम से आने वाली पवन = पछुआ पवन)।',
  },
  {
    id: 'hard3_sst_21',
    sectionId: 'sst',
    topicTag: 'Geography · Ocean Currents & Fishing Grounds vs Navigation Fog',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'जापान के आसपास और उत्तरी अमेरिका के पूर्वी तट (न्यूफाउंडलैंड के समीप) के समुद्री क्षेत्र विश्व के सर्वोत्तम मत्स्यन (Fishing) क्षेत्र होने के साथ-साथ नौसंचालन के लिए कठिन क्यों माने जाते हैं?',
    questionEn:
      'Why are the seas around Japan and the eastern coast of North America (near Newfoundland) considered both the world’s richest fishing grounds and hazardous for navigation?',
    optionsHi: [
      'क्योंकि यहाँ केवल विशाल ध्रुवीय हिमखंड तैरते हैं और समुद्री जल का तापमान सदैव हिमांक से नीचे रहता है।',
      'क्योंकि यहाँ गर्म व ठंडी जलधाराएँ मिलती हैं, जिससे प्लैंकटन की प्रचुरता के साथ घना कोहरा भी बनता है।',
      'क्योंकि इन तटीय क्षेत्रों में ज्वार-भाटा बिल्कुल नहीं आता और महासागरीय जल वर्ष भर पूर्णतः स्थिर रहता है।',
      'क्योंकि इन समुद्री क्षेत्रों में जल की लवणता मृत सागर से अधिक होती है जिससे पोत आसानी से डूब जाते हैं।',
    ],
    optionsEn: [
      'Because massive polar icebergs drift there year-round and surface seawater stays permanently below freezing.',
      'Because warm and cold ocean currents meet there, creating abundant fish plankton alongside dense fog.',
      'Because tides never occur along these coastlines and ocean water remains completely motionless year-round.',
      'Because seawater salinity exceeds that of the Dead Sea, making ships unstable while boosting marine life.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 7 भूगोल (अध्याय 5: जल) के अनुसार जहाँ गर्म जलधारा (जैसे गल्फ स्ट्रीम / क्यूरोशियो) और ठंडी जलधारा (जैसे लैब्राडोर / ओयाशियो) मिलती हैं, वहाँ मछलियों के लिए सर्वोत्तम पोषक वातावरण बनता है, किंतु गर्म-ठंडी हवाओं के मिलन से अत्यधिक घना कोहरा बनता है जो नौसंचालन में बाधा डालता है।',
  },
  {
    id: 'hard3_sst_22',
    sectionId: 'sst',
    topicTag: 'Geography · Mediterranean Vegetation ("Orchards of the World")',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'भूमध्यसागरीय प्रदेश (Mediterranean Region) को "विश्व का फलोद्यान" कहा जाता है। इस प्रदेश की जलवायु और वनस्पति की विशिष्ट अनुकूलन क्षमता के संदर्भ में कौन-सा कथन सही है?',
    questionEn:
      'The Mediterranean region is known as the "Orchards of the World". Which statement correctly explains its climate and plant adaptation?',
    optionsHi: [
      'यहाँ वर्ष भर भारी संवहनीय वर्षा होती है और चौड़ी पत्तियों वाले सघन उष्णकटिबंधीय सदाबहार वन उगते हैं।',
      'यहाँ शुष्क ग्रीष्म व वर्षा वाली शीत ऋतु होती है; वाष्पोत्सर्जन रोकने हेतु छाल मोटी व पत्तियाँ मोमी होती हैं।',
      'यहाँ ग्रीष्म ऋतु में मूसलाधार मानसूनी वर्षा और शीत ऋतु में अत्यधिक शुष्कता के कारण पर्णपाती वन उगते हैं।',
      'यहाँ अत्यधिक हिमपात के कारण केवल कोमल काष्ठ वाले शंकुधारी टैगा वृक्ष और लाइकेन ही जीवित रह पाते हैं।',
    ],
    optionsEn: [
      'It receives heavy convectional rainfall year-round, supporting dense broadleaf tropical evergreen rainforests.',
      'It has dry summers and rainy winters; thick bark and waxy leaves help trees curb summer transpiration.',
      'It experiences torrential summer monsoons and arid winters, producing seasonal tropical deciduous forests.',
      'It endures harsh snowfall year-round, allowing only softwood coniferous taiga trees and lichens to grow.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 7 भूगोल के अनुसार भूमध्यसागरीय क्षेत्र महाद्वीपों के पश्चिमी व दक्षिण-पश्चिमी किनारों (कैलिफोर्निया, मध्य चिली, द. पश्चिमी अफ्रीका व ऑस्ट्रेलिया) पर पाए जाते हैं। इनकी अनूठी पहचान है—**गर्म शुष्क ग्रीष्म व वर्षा वाली शीत ऋतु**। शुष्क गर्मी में नमी बचाने के लिए यहाँ संतरा, अंजीर, जैतून व अंगूर जैसे पेड़ों की छाल मोटी और पत्तियाँ चिकनी/मोमी होती हैं।',
  },
  {
    id: 'hard3_sst_23',
    sectionId: 'sst',
    topicTag: 'Geography · Soil Conservation Techniques (Mulching, Contour, Terrace)',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'मृदा संरक्षण की विधियों (स्तंभ-I) को उनकी सटीक कार्यप्रणाली (स्तंभ-II) से सुमेलित कीजिए:\n(a) मल्च बनाना (Mulching) — (i) तटीय व शुष्क प्रदेशों में पवन गति रोकने हेतु वृक्षों की कतारें लगाना\n(b) वेदिका फार्म (Terrace Farming) — (ii) पौधों के बीच अनावरित भूमि को प्रवाल/पुआल जैसे जैव पदार्थ से ढककर आर्द्रता रोकना\n(c) रक्षक मेखलाएँ (Shelter Belts) — (iii) तीव्र ढालों पर चौड़े समतल सोपान बनाना ताकि पृष्ठीय प्रवाह व मृदा अपरदन घटे\n(d) समोच्चरेखीय जुताई — (iv) पहाड़ी ढाल पर समोच्च रेखाओं के समानांतर जुताई कर जल प्रवाह हेतु प्राकृतिक अवरोध बनाना\nसही कूट चुनिए:',
    questionEn:
      'Match soil conservation methods (Column I) with their exact mechanism (Column II):\n(a) Mulching — (i) Planting rows of trees in coastal/dry regions to check wind movement\n(b) Terrace Farming — (ii) Covering bare ground between plants with organic matter like straw to retain soil moisture\n(c) Shelter Belts — (iii) Creating broad flat steps on steep slopes to reduce surface runoff and erosion\n(d) Contour Ploughing — (iv) Ploughing parallel to the contours of a hill slope to form a natural barrier against water flow\nChoose the correct code:',
    optionsHi: [
      '(a)-(ii), (b)-(iii), (c)-(i), (d)-(iv)',
      '(a)-(iii), (b)-(ii), (c)-(i), (d)-(iv)',
      '(a)-(ii), (b)-(i), (c)-(iii), (d)-(iv)',
      '(a)-(iv), (b)-(iii), (c)-(i), (d)-(ii)',
    ],
    optionsEn: [
      '(a)-(ii), (b)-(iii), (c)-(i), (d)-(iv)',
      '(a)-(iii), (b)-(ii), (c)-(i), (d)-(iv)',
      '(a)-(ii), (b)-(i), (c)-(iii), (d)-(iv)',
      '(a)-(iv), (b)-(iii), (c)-(i), (d)-(ii)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 8 भूगोल (अध्याय 2: भूमि, मृदा, जल) से यह प्रश्न CTET में बार-बार अलग-अलग रूपों में पूछा जाता है: मल्चिंग = जैव पदार्थ से ढककर नमी रोकना (a-ii); वेदिका फार्म = तीव्र ढालों पर समतल सीढ़ीनुमा खेत (b-iii); रक्षक मेखलाएँ = पवन गति रोकने हेतु वृक्षों की कतारें (c-i); समोच्चरेखीय जुताई = ढाल के समानांतर जुताई (d-iv)।',
  },
  {
    id: 'hard3_sst_24',
    sectionId: 'sst',
    topicTag: 'Geography · Types of Farming (Intensive Subsistence vs Commercial vs Shifting)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'एक भौगोलिक केस-स्टडी में बताया गया है कि किसी क्षेत्र के किसान छोटे भूखंडों पर साधारण औज़ारों और अधिक श्रम के बल पर एक वर्ष में एक से अधिक फसलें (मुख्यतः चावल, गेहूँ, दलहन) उगाते हैं, और यहाँ की जलवायु में बड़ी संख्या में धूप वाले दिन तथा उपजाऊ मृदा उपलब्ध है। यह क्षेत्र किस प्रकार की कृषि का उदाहरण है?',
    questionEn:
      'A geographical case study describes a region where farmers cultivate small plots using simple tools and intensive labor to grow more than one crop annually (mainly rice, wheat, pulses) in a climate with abundant sunny days and fertile soil. This region exemplifies:',
    optionsHi: [
      'व्यापक मशीनी वाणिज्यिक अनाज कृषि',
      'सघन मानव-श्रम आधारित गहन निर्वाह कृषि',
      'वन-क्षेत्रों की पारंपरिक स्थानांतरी कृषि',
      'एकल नकदी फसल आधारित रोपण कृषि',
    ],
    optionsEn: [
      'Mechanized Commercial Grain Farming',
      'Intensive Subsistence Agriculture',
      'Traditional Shifting Cultivation',
      'Single-Crop Plantation Agriculture',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 भूगोल (अध्याय 4: कृषि) के अनुसार "गहन निर्वाह कृषि" (Intensive Subsistence Agriculture) दक्षिणी, दक्षिण-पूर्वी और पूर्वी एशिया के सघन जनसंख्या वाले मानसूनी प्रदेशों में की जाती है, जहाँ छोटे खेतों पर अधिक मानव श्रम से वर्ष में एकाधिक फसलें उगाई जाती हैं। वाणिज्यिक अनाज कृषि में सैकड़ों हेक्टेयर के विशाल खेत और भारी मशीनों का उपयोग होता है।',
  },
  {
    id: 'hard3_sst_25',
    sectionId: 'sst',
    topicTag: 'Geography · Non-Conventional Energy & Environmental Trade-Offs',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'गैर-परंपरागत ऊर्जा स्रोतों के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\n(I) भूतापीय ऊर्जा (Geothermal Energy) पृथ्वी के आंतरिक ताप से प्राप्त होती है; भारत में इसके प्रमुख संयंत्र हिमाचल प्रदेश के मणिकरण और लद्दाख की पूगा घाटी में स्थित हैं।\n(II) बायोगैस जैविक अपशिष्ट (मृत पौधे, गोबर, रसोई अपशिष्ट) के जीवाण्विक अपघटन से बनती है और अनिवार्यतः मीथेन व कार्बन डाइऑक्साइड का मिश्रण होती है।\n(III) ज्वारीय ऊर्जा (Tidal Energy) का उत्पादन केवल स्थलबद्ध रेगिस्तानी क्षेत्रों में संभव है।\nसही कथन चुनिए:',
    questionEn:
      'Consider the following statements regarding non-conventional sources of energy:\n(I) Geothermal energy is harnessed from Earth’s internal heat; major Indian sites include Manikaran (Himachal Pradesh) and Puga Valley (Ladakh).\n(II) Biogas is produced by bacterial decomposition of organic waste and is essentially a mixture of methane and carbon dioxide.\n(III) Tidal energy can only be generated in landlocked desert regions.\nChoose the correct statements:',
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
      'NCERT कक्षा 8 भूगोल (अध्याय 3: खनिज और शक्ति संसाधन) के अनुसार मणिकरण व पूगा घाटी भूतापीय ऊर्जा केंद्र हैं (I सही) और बायोगैस मीथेन + CO2 का मिश्रण है जो स्वच्छ ईंधन के साथ उत्तम जैविक खाद भी देती है (II सही)। ज्वारीय ऊर्जा समुद्र के संकरे मुहानों (जैसे कच्छ की खाड़ी) में बाँध बनाकर उत्पन्न की जाती है, रेगिस्तान में नहीं—अतः (III) गलत है।',
  },
  {
    id: 'hard3_sst_26',
    sectionId: 'sst',
    topicTag: 'Geography · Industrial Location Factors (TISCO Sakchi Case Study)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      '1907 में टाटा आयरन एंड स्टील कंपनी (TISCO) की स्थापना के लिए साकची (जमशेदपुर) का चयन भौगोलिक दृष्टि से अत्यंत रणनीतिक क्यों था?',
    questionEn:
      'Why was Sakchi (Jamshedpur) geographically such a strategic location for setting up Tata Iron and Steel Company (TISCO) in 1907?',
    optionsHi: [
      'क्योंकि यह अरब सागर के प्रमुख बंदरगाह के किनारे स्थित था जहाँ से कच्चा लौह-अयस्क सीधे आयात होता था।',
      'क्योंकि यह स्वर्णरेखा-खरकई नदियों, झरिया कोयला, ओडिशा लौह-अयस्क, रेलमार्ग और कलकत्ता बाज़ार के पास था।',
      'क्योंकि यहाँ हिमालयी हिमपात के कारण पूरे वर्ष प्रचुर जलविद्युत और स्वच्छ जल निःशुल्क उपलब्ध था।',
      'क्योंकि यहाँ केवल सूती वस्त्र और जूट उद्योग के कुशल कारीगर पहले से बड़ी संख्या में बसे हुए थे।',
    ],
    optionsEn: [
      'Because it lay beside an Arabian Sea port allowing direct overseas imports of raw iron ore.',
      'Because it stood near Subarnarekha-Kharkai rivers, Jharia coal, Odisha ore, railways, and Kolkata markets.',
      'Because Himalayan snowfall nearby supplied abundant free hydroelectric power and fresh water year-round.',
      'Because large communities of skilled cotton and jute weavers already lived throughout that valley.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 भूगोल (अध्याय 5: उद्योग) के अनुसार लौह-इस्पात एक भार-ह्रासी (Weight-losing) भारी उद्योग है जिसके लिए कोयला, लौह-अयस्क, मैंगनीज, चूना-पत्थर, पर्याप्त जल (स्वर्णरेखा व खरकई नदियाँ), रेलमार्ग (कालीमाटी स्टेशन से 32 किमी) और बड़ा बाज़ार (कोलकाता) निकट होना अनिवार्य था—साकची ने इन सभी भौगोलिक कारकों को एक साथ पूरा किया।',
  },
  {
    id: 'hard3_sst_27',
    sectionId: 'sst',
    topicTag: 'Geography · Population Pyramid Interpretation (Kenya vs India vs Japan)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'एक देश का जनसंख्या पिरामिड (Population Pyramid) आधार पर बहुत संकरा (Narrow Base) और मध्य व शीर्ष की ओर अपेक्षाकृत चौड़ा है। यह आकृति उस देश के जनसांख्यिकीय स्वरूप के बारे में क्या दर्शाती है?',
    questionEn:
      'A country’s population pyramid has a very narrow base and is relatively broader toward the middle and top. What does this shape indicate about its demographic profile?',
    optionsHi: [
      'वहाँ जन्म दर और शिशु मृत्यु दर दोनों अत्यधिक ऊँची हैं, जैसा कि केन्या जैसे देशों में दिखता है।',
      'वहाँ जन्म दर बहुत कम है और उच्च जीवन-प्रत्याशा से वृद्ध आबादी अधिक है, जैसा कि जापान में दिखता है।',
      'वहाँ युवा कार्यशील जनसंख्या की संख्या हर दशक विस्फोटक गति से बढ़कर आधार को अत्यंत चौड़ा बना रही है।',
      'वहाँ केवल पुरुषों की जनसंख्या महिलाओं से दोगुनी होने के कारण पिरामिड एक ओर अधिक झुका हुआ दिखता है।',
    ],
    optionsEn: [
      'Both birth rates and infant mortality rates remain extremely high, as seen in countries like Kenya.',
      'Birth rates are very low and high life expectancy yields a large elderly population, as in Japan.',
      'The young working-age group is expanding rapidly each decade, making the base exceptionally broad.',
      'The male population is double the female population, tilting one side of the pyramid outward.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 भूगोल (अध्याय 6: मानव संसाधन) में तीन पिरामिड तुलनात्मक रूप से दिए गए हैं: (1) केन्या—चौड़ा आधार, तेज़ी से संकरा शीर्ष (उच्च जन्म व उच्च मृत्यु दर); (2) भारत—चौड़ा मध्य भाग (घटती शिशु मृत्यु दर, बड़ा युवा कार्यशील वर्ग); (3) जापान—संकरा आधार (कम जन्म दर) और ऊपर तक चौड़ाई (उच्च जीवन-प्रत्याशा व अधिक वृद्ध आबादी)।',
  },

  // ============================================================================
  // PART C: SOCIAL & POLITICAL LIFE / CIVICS (13 QUESTIONS: Q58–Q70)
  // ============================================================================
  {
    id: 'hard3_sst_28',
    sectionId: 'sst',
    topicTag: 'Civics · Diversity vs Inequality Distinction',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'सामाजिक एवं राजनीतिक जीवन के दृष्टिकोण से "विविधता" (Diversity) और "असमानता" (Inequality) के बीच सही अंतर को कौन-सा उदाहरण सबसे स्पष्ट रूप से प्रकट करता है?',
    questionEn:
      'From the perspective of Social and Political Life, which example most clearly distinguishes "Diversity" from "Inequality"?',
    optionsHi: [
      'एक बच्चे का उर्दू व दूसरे का तमिल बोलना असमानता है, जबकि अमीर-गरीब का आर्थिक अंतर विविधता है।',
      'लद्दाख व केरल के अलग भोजन-त्योहार विविधता हैं, जबकि संसाधनों के अभाव में स्कूल न जा पाना असमानता है।',
      'पारंपरिक जाति व्यवस्था भारतीय सांस्कृतिक विविधता का एक सुंदर, न्यायपूर्ण और समतामूलक उदाहरण है।',
      'विविधता और असमानता पूर्णतः पर्यायवाची शब्द हैं जिन्हें संविधान में सदैव एक ही अर्थ में प्रयुक्त किया गया है।',
    ],
    optionsEn: [
      'One child speaking Urdu and another speaking Tamil is inequality, whereas rich-poor economic gaps are diversity.',
      'Distinct food and festivals in Ladakh and Kerala are diversity, whereas missing school from poverty is inequality.',
      'The traditional caste hierarchy serves as a harmonious, fair, and egalitarian example of cultural diversity.',
      'Diversity and inequality are exact synonyms used interchangeably with identical meaning across the Constitution.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 6 सामाजिक एवं राजनीतिक जीवन (अध्याय 1: विविधता की समझ — समीर एक और समीर दो की कहानी) में स्पष्ट अंतर बताया गया है: भाषा, धर्म, खानपान व संस्कृति की भिन्नता "विविधता" है जो समाज को समृद्ध करती है; जबकि गरीबी, जाति या लिंग के कारण संसाधनों व अवसरों से वंचित होना "असमानता" (अन्याय) है।',
  },
  {
    id: 'hard3_sst_29',
    sectionId: 'sst',
    topicTag: 'Civics · Panchayati Raj (Gram Sabha vs Gram Panchayat)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'पंचायती राज प्रणाली में "ग्राम सभा" और "ग्राम पंचायत" के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\n(I) ग्राम सभा उस पंचायत क्षेत्र में रहने वाले सभी वयस्क नागरिकों (18 वर्ष या अधिक, मतदाता सूची में दर्ज) से मिलकर बनती है।\n(II) ग्राम पंचायत का सचिव गाँव के लोगों द्वारा सीधे वोट देकर चुना जाता है।\n(III) ग्राम सभा, ग्राम पंचायत को मनमाने ढंग से काम करने व धन के दुरुपयोग से रोकने में प्रत्यक्ष लोकतांत्रिक निगरानी की भूमिका निभाती है।\nसही कथन चुनिए:',
    questionEn:
      'Consider the following statements regarding "Gram Sabha" and "Gram Panchayat" in Panchayati Raj:\n(I) The Gram Sabha consists of all adult residents (aged 18 or above, enrolled on the electoral roll) of the Panchayat area.\n(II) The Secretary of the Gram Panchayat is directly elected by the villagers through voting.\n(III) The Gram Sabha plays a direct democratic oversight role in preventing the Gram Panchayat from misusing funds or acting arbitrarily.\nChoose the correct statements:',
    optionsHi: [
      'केवल (I) और (III)',
      'केवल (I) और (II)',
      'केवल (II) और (III)',
      '(I), (II) और (III) सभी',
    ],
    optionsEn: [
      'Only (I) and (III)',
      'Only (I) and (II)',
      'Only (II) and (III)',
      'All (I), (II), and (III)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 6 नागरिक शास्त्र (अध्याय 5: पंचायती राज) के अनुसार ग्राम पंचायत का **सचिव** चुना नहीं जाता बल्कि **सरकार द्वारा नियुक्त** कर्मचारी होता है (जो बैठक बुलाने व कार्यवृत्त दर्ज करने का कार्य करता है)—इसलिए (II) गलत है। कथन (I) व (III) ग्राम सभा की संरचना और जवाबदेही सुनिश्चित करने की भूमिका को सही दर्शाते हैं।',
  },
  {
    id: 'hard3_sst_30',
    sectionId: 'sst',
    topicTag: 'Civics · Urban Administration (Ward Councillor vs Municipal Commissioner)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'किसी महानगर के एक मोहल्ले में कई दिनों से कूड़ा नहीं उठाया गया है और सड़क की लाइटें खराब हैं। नगर निगम के भीतर "वार्ड पार्षद" (Ward Councillor) और "नगर आयुक्त" (Municipal Commissioner) की भूमिकाओं का सही अंतर क्या है?',
    questionEn:
      'Garbage has not been collected for days and streetlights are broken in a city neighborhood. Within the Municipal Corporation, what accurately distinguishes the roles of the "Ward Councillor" and the "Municipal Commissioner"?',
    optionsHi: [
      'दोनों ही सरकार द्वारा नियुक्त स्थायी अधिकारी होते हैं जिनका स्थानीय चुनाव या जनता से सीधा संबंध नहीं होता।',
      'वार्ड पार्षद निर्वाचित प्रतिनिधि हैं जो बजट व नीति तय करते हैं, जबकि नियुक्त नगर आयुक्त उन्हें लागू करता है।',
      'नगर आयुक्त जनता द्वारा सीधे चुना जाता है जबकि वार्ड पार्षद की नियुक्ति राज्य सरकार और महापौर करते हैं।',
      'शहर की सफाई और सड़क की रोशनी का दायित्व नगर निगम का नहीं बल्कि केवल केंद्रीय शहरी मंत्रालय का होता है।',
    ],
    optionsEn: [
      'Both are government-appointed permanent bureaucrats with no direct electoral accountability to city residents.',
      'Ward Councillors are elected leaders setting budgets and policy, while the appointed Commissioner executes them.',
      'The Municipal Commissioner is directly elected by voters while Ward Councillors are appointed by the Mayor.',
      'City sanitation and street lighting fall entirely under the Central Ministry rather than the Municipal Corporation.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 6 नागरिक शास्त्र (अध्याय 7: नगर प्रशासन) के अनुसार निर्वाचित वार्ड पार्षद समितियाँ बनाकर शहर के बजट और विकास कार्यों (कहाँ पार्क या अस्पताल बनेगा, बजट आवंटन) पर निर्णय लेते हैं, जबकि सरकार द्वारा नियुक्त आयुक्त (Commissioner) व प्रशासनिक अमला उन निर्णयों को ज़मीन पर क्रियान्वित करता है।',
  },
  {
    id: 'hard3_sst_31',
    sectionId: 'sst',
    topicTag: 'Civics · State Government, Legislature & Accountability',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'एक राज्य की विधानसभा में कुल 120 सीटें हैं। चुनाव परिणाम में दल-A को 52, दल-B को 48 और दल-C को 20 सीटें मिलीं। लोकतांत्रिक व संवैधानिक प्रक्रिया के अनुसार राज्य में सरकार के गठन और विधानसभा की भूमिका के संबंध में कौन-सा कथन सही है?',
    questionEn:
      'A State Legislative Assembly has 120 seats. In elections, Party A wins 52, Party B wins 48, and Party C wins 20 seats. Under constitutional democratic practice, which statement about government formation and the Assembly’s role is correct?',
    optionsHi: [
      'दल-A सबसे बड़ा दल है इसलिए उसे बिना किसी अन्य दल के समर्थन के स्वतः पूर्ण बहुमत की सरकार मिल जाएगी।',
      'बहुमत हेतु 61 सीटें आवश्यक हैं; अतः गठबंधन सरकार बनेगी और मंत्री बने विधायकों पर दोहरी ज़िम्मेदारी होगी।',
      'विपक्ष के निर्वाचित विधायकों को विधानसभा की बहस में मंत्रियों के कामकाज पर प्रश्न पूछने का अधिकार नहीं होता।',
      'राज्यपाल अपनी व्यक्तिगत पसंद से बिना बहुमत वाले किसी भी छोटे दल को पाँच वर्ष की स्थायी सरकार दे सकता है।',
    ],
    optionsEn: [
      'Since Party A won the most seats, it automatically forms a majority government without needing allies.',
      'A majority needs 61 seats, so a coalition forms and minister-MLAs carry dual legislative-executive duties.',
      'Elected opposition MLAs hold no constitutional right to question ministers during Assembly debates.',
      'The Governor may permanently grant a five-year term to any minority party based on personal preference.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 7 नागरिक शास्त्र (अध्याय 3: राज्य शासन कैसे काम करता है) के अनुसार 120 के आधे से अधिक यानी **61 सीटें** बहुमत के लिए आवश्यक हैं। चूँकि किसी एक दल को 61 नहीं मिलीं, गठबंधन सरकार बनेगी। जो विधायक मंत्री बनते हैं उन पर दोहरी जिम्मेदारी (अपने निर्वाचन क्षेत्र के विधायक + विभाग के मंत्री) होती है और वे सामूहिक रूप से विधानसभा (सत्ता पक्ष व विपक्ष दोनों) के प्रति उत्तरदायी होते हैं।',
  },
  {
    id: 'hard3_sst_32',
    sectionId: 'sst',
    topicTag: 'Civics · Media, Agenda-Setting & Commercial Independence',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'अभिकथन (A): लोकतंत्र में मीडिया को तकनीकी रूप से "स्वतंत्र" कहा जाता है, फिर भी व्यवहार में बड़े व्यावसायिक घरानों के स्वामित्व और विज्ञापनों पर निर्भरता के कारण उसकी रिपोर्टिंग प्रायः संतुलित नहीं रह पाती।\nतर्क (R): मीडिया यह तय कर "एजेंडा सेट" करता है कि किन मुद्दों पर ध्यान केंद्रित किया जाए (जैसे फ़ैशन शो) और किन जन-समस्याओं (जैसे स्वच्छ पेयजल संकट) को हाशिये पर छोड़ दिया जाए।\nसही विकल्प चुनिए:',
    questionEn:
      'Assertion (A): Although media is formally described as "independent" in a democracy, ownership by big business houses and dependence on advertising often prevent balanced reporting in practice.\nReason (R): Media "sets the agenda" by choosing which issues receive spotlight (e.g., fashion shows) and which public concerns (e.g., safe drinking water crises) are sidelined.\nChoose the correct option:',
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
    correctIndex: 1,
    wikhyaHi:
      'ध्यान से विश्लेषण करें (यह CTET का प्रसिद्ध सूक्ष्म अंतर प्रश्न है!): दोनों कथन NCERT कक्षा 7 नागरिक शास्त्र (अध्याय 6: संचार माध्यमों को समझना) के अनुसार पूर्णतः सही हैं। परंतु (R) मीडिया के "एजेंडा तय करने की शक्ति" को बताता है, जबकि (A) व्यावसायिक स्वामित्व व विज्ञापन-निर्भरता के कारण संतुलित रिपोर्टिंग में बाधा की बात करता है—अर्थात् (R), (A) का प्रत्यक्ष कारण नहीं है, बल्कि मीडिया की एक अन्य समानांतर विशेषता है। अतः विकल्प B सही है।',
  },
  {
    id: 'hard3_sst_33',
    sectionId: 'sst',
    topicTag: 'Civics · Putting-Out System (दादन व्यवस्था) & Market Inequality',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'वस्त्र उद्योग में प्रचलित "दादन व्यवस्था" (Putting-Out System) में बुनकरों को जहाँ सूत खरीदने की पूँजी न लगाने की सुविधा मिलती है, वहीं इसके कारण उन पर कौन-सा गंभीर आर्थिक नुकसान थोपा जाता है?',
    questionEn:
      'In the "Putting-Out System" prevalent in the textile sector, while weavers are spared from investing capital in raw yarn, what severe economic disadvantage does it impose on them?',
    optionsHi: [
      'बुनकरों को अंतिम बाज़ार मूल्य व खरीदारों का ज्ञान नहीं रहता, जिससे व्यापारी उन्हें बहुत कम मजदूरी देता है।',
      'बुनकरों को विदेशी बाज़ार में सीधे निर्यात कर भारी लाभ कमाने और अंतर्राष्ट्रीय कर चुकाने का भार उठाना पड़ता है।',
      'बुनकर सहकारी समितियाँ बनाकर सूत सीधे सरकारी रियायती दर पर खरीदते हैं और व्यापारियों पर निर्भर नहीं रहते।',
      'व्यापारी बुनकरों को उनके द्वारा तैयार कपड़े का नब्बे प्रतिशत खुदरा लाभ तुरंत नकद रूप में सौंप देता है।',
    ],
    optionsEn: [
      'Weavers do not know final buyers or market prices, letting merchants dominate and pay very low wages.',
      'Weavers must export cloth directly to foreign buyers while bearing international customs duties alone.',
      'Weavers form cooperative societies to buy subsidized yarn directly and remain independent of merchants.',
      'Merchants promptly transfer ninety percent of the final retail profit to weavers in cash payments.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 7 नागरिक शास्त्र (अध्याय 8: बाज़ार में एक कमीज़) के अनुसार दादन व्यवस्था में व्यापारी कच्चा माल (सूत) देकर तैयार कपड़ा लेता है। इससे बुनकरों को कच्चे माल और बिक्री की निर्भरता व्यापारियों पर बढ़ जाती है—उन्हें पता ही नहीं चलता कि उनका कपड़ा कितने ऊँचे दाम पर बिक रहा है और उन्हें न्यूनतम मजदूरी मिलती है। इसका समाधान "बुनकर सहकारी संस्थाएँ" हैं।',
  },
  {
    id: 'hard3_sst_34',
    sectionId: 'sst',
    topicTag: 'Civics · Indian Secularism vs US Strict Separation',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'भारतीय धर्मनिरपेक्षता (Indian Secularism) संयुक्त राज्य अमेरिका की धर्मनिरपेक्षता से किस मौलिक बिंदु पर भिन्न है?',
    questionEn:
      'On what fundamental point does Indian Secularism differ from Secularism in the United States of America?',
    optionsHi: [
      'भारत में संविधान द्वारा एक आधिकारिक राज्य-धर्म घोषित किया गया है, जबकि अमेरिका में ऐसा नहीं है।',
      'अमेरिका में कठोर पृथक्करण है, जबकि भारतीय राज्य अस्पृश्यता जैसी कुप्रथा मिटाने हेतु सैद्धांतिक हस्तक्षेप करता है।',
      'भारतीय धर्मनिरपेक्षता नागरिकों को व्यक्तिगत धार्मिक आस्था व उपासना की स्वतंत्रता से पूरी तरह वंचित करती है।',
      'अमेरिका के सभी सरकारी विद्यालयों में धार्मिक शिक्षा अनिवार्य है, जबकि भारत में इसे पूर्णतः प्रतिबंधित रखा गया है।',
    ],
    optionsEn: [
      'India’s Constitution officially declares a single state religion, whereas the United States does not.',
      'The USA keeps strict separation, whereas India allows principled intervention to end evils like untouchability.',
      'Indian secularism completely deprives citizens of their personal freedom to practice and profess religion.',
      'Religious instruction is mandatory in all US public schools, whereas India bans all minority institutions.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 नागरिक शास्त्र (अध्याय 2: धर्मनिरपेक्षता की समझ) का यह केंद्रीय सिद्धांत है: भारतीय धर्मनिरपेक्षता "कठोर अलगाव" नहीं बल्कि "सैद्धांतिक दूरी" (Principled Distance) अपनाती है—अर्थात् राज्य किसी धर्म का पक्ष नहीं लेता, किंतु मौलिक अधिकारों की रक्षा के लिए धर्म के भीतर की कुप्रथाओं (जैसे छुआछूत) को समाप्त करने हेतु हस्तक्षेप कर सकता है और अल्पसंख्यक समुदायों को स्कूल-कॉलेज खोलने हेतु वित्तीय सहायता भी दे सकता है।',
  },
  {
    id: 'hard3_sst_35',
    sectionId: 'sst',
    topicTag: 'Civics · Parliamentary Control & Question Hour',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'भारतीय संसद की कार्यप्रणाली के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\n(I) प्रश्नकाल (Question Hour) एक महत्वपूर्ण व्यवस्था है जिसके माध्यम से सांसद सरकार के कामकाज के बारे में जानकारी हासिल करते हैं और कार्यपालिका को नियंत्रित करते हैं।\n(II) लोकसभा में बहुमत प्राप्त करने वाले दल या गठबंधन से ही प्रधानमंत्री का चयन होता है और वह मंत्रियों को विभिन्न विभाग सौंपता है।\n(III) राज्यसभा केवल राज्यों की विधानसभाओं द्वारा ही नहीं बल्कि देश के सभी वयस्क मतदाताओं द्वारा प्रत्यक्ष मतदान से चुनी जाती है।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the following statements regarding the functioning of the Indian Parliament:\n(I) Question Hour is a vital mechanism through which MPs elicit information about government functioning and hold the executive accountable.\n(II) The Prime Minister is selected from the party or coalition commanding a majority in the Lok Sabha and allocates portfolios to ministers.\n(III) Members of the Rajya Sabha are elected directly by all adult citizens of India rather than by State Legislative Assemblies.\nWhich statements are correct?',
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
      'NCERT कक्षा 8 नागरिक शास्त्र (अध्याय 3: हमें संसद क्यों चाहिए?) के अनुसार राज्यसभा के निर्वाचित सदस्यों का चुनाव विभिन्न राज्यों की **विधानसभाओं के निर्वाचित सदस्यों** द्वारा (अप्रत्यक्ष रूप से) किया जाता है, तथा 12 सदस्य राष्ट्रपति द्वारा मनोनीत होते हैं—इसलिए (III) गलत है। कथन (I) व (II) पूर्णतः सही हैं।',
  },
  {
    id: 'hard3_sst_36',
    sectionId: 'sst',
    topicTag: 'Civics · Integrated Judiciary, Appellate System & PIL',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      '1980 के दशक में सर्वोच्च न्यायालय द्वारा विकसित "जनहित याचिका" (PIL) प्रणाली ने भारतीय लोकतंत्र में न्याय तक पहुँच को किस प्रकार क्रांतिकारी रूप से विस्तारित किया?',
    questionEn:
      'How did the "Public Interest Litigation" (PIL) mechanism developed by the Supreme Court in the 1980s dramatically expand access to justice in Indian democracy?',
    optionsHi: [
      'इसने केवल उच्च आय वर्ग के नागरिकों को सीधे सर्वोच्च न्यायालय में व्यावसायिक कर-विवाद ले जाने की छूट दी।',
      'इसने किसी भी नागरिक या संस्था को वंचितों के मौलिक अधिकारों हेतु सरल पत्र द्वारा भी न्यायालय जाने का अधिकार दिया।',
      'इसने जिला व निचली अदालतों को समाप्त कर सभी दीवानी व फौजदारी मुकदमे केवल उच्च न्यायालयों को सौंप दिए।',
      'इसने पुलिस अधिकारियों को बिना न्यायिक वारंट किसी भी संदिग्ध को अनिश्चितकाल तक हिरासत में रखने की शक्ति दी।',
    ],
    optionsEn: [
      'It allowed only wealthy citizens to bring commercial tax disputes directly before the Supreme Court.',
      'It let any citizen or group petition High or Supreme Courts—even by letter—for others’ violated rights.',
      'It abolished district lower courts and transferred all civil and criminal trials solely to High Courts.',
      'It authorized police officers to detain suspects indefinitely without obtaining any judicial warrant.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 नागरिक शास्त्र (अध्याय 5: न्यायपालिका) के अनुसार गरीब और निरक्षर नागरिकों के लिए महँगी व जटिल अदालती प्रक्रिया बड़ी बाधा थी। जनहित याचिका (PIL) के ज़रिए कोई भी संवेदनशील नागरिक या संस्था वंचित वर्गों (जैसे बंधुआ मजदूर, विचाराधीन कैदी, मध्याह्न भोजन अधिकार) की ओर से न्यायालय का दरवाज़ा खटखटा सकती है।',
  },
  {
    id: 'hard3_sst_37',
    sectionId: 'sst',
    topicTag: 'Civics · Criminal Justice System (Article 22 & D.K. Basu Guidelines)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'भारतीय संविधान के अनुच्छेद 22 और सर्वोच्च न्यायालय के डी.के. बसु दिशानिर्देशों के अंतर्गत गिरफ्तार किए गए व्यक्ति को कौन-से मौलिक सुरक्षा-अधिकार प्राप्त हैं?\n(I) गिरफ्तारी के समय उसे यह जानने का अधिकार है कि उसे किस अपराध के लिए गिरफ्तार किया जा रहा है।\n(II) गिरफ्तारी के 24 घंटे के भीतर उसे मजिस्ट्रेट के समक्ष पेश किया जाना अनिवार्य है।\n(III) पुलिस हिरासत में दिया गया इकबालिया बयान (Confession) अदालत में आरोपी के विरुद्ध निर्णायक सबूत के रूप में मान्य होता है।\n(IV) 15 वर्ष से कम आयु के बालक और किसी भी महिला को केवल सवाल पूछने के लिए थाने में नहीं बुलाया जा सकता।',
    questionEn:
      'Under Article 22 of the Indian Constitution and the Supreme Court’s D.K. Basu Guidelines, which fundamental safeguards belong to an arrested person?\n(I) The right to be informed at the time of arrest of the offence for which they are being arrested.\n(II) The mandatory right to be presented before a magistrate within 24 hours of arrest.\n(III) Confessions made in police custody are automatically admissible as decisive evidence against the accused in court.\n(IV) A boy under 15 years of age and women cannot be called to the police station solely for questioning.',
    optionsHi: [
      'केवल (I), (II) और (IV)',
      'केवल (I) और (III)',
      'केवल (II), (III) और (IV)',
      '(I), (II), (III) और (IV) सभी',
    ],
    optionsEn: [
      'Only (I), (II), and (IV)',
      'Only (I) and (III)',
      'Only (II), (III), and (IV)',
      'All (I), (II), (III), and (IV)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'NCERT कक्षा 8 नागरिक शास्त्र (अध्याय 6: हमारी आपराधिक न्याय प्रणाली) के अनुसार **पुलिस हिरासत में दिए गए इकबालिया बयान को आरोपी के खिलाफ सबूत के तौर पर इस्तेमाल नहीं किया जा सकता** (ताकि पुलिस यातना देकर बयान न ले सके)—इसलिए (III) गलत है। कथन (I), (II) और (IV) संविधान के अनुच्छेद 22 के सीधे प्रावधान हैं।',
  },
  {
    id: 'hard3_sst_38',
    sectionId: 'sst',
    topicTag: 'Civics · Understanding Marginalisation & Ghettoisation',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'नागरिक शास्त्र की शब्दावली में "घेटोआइज़ेशन" (Ghettoisation) की प्रक्रिया किस सामाजिक परिघटना को दर्शाती है?',
    questionEn:
      'In Civics terminology, what social phenomenon does the process of "Ghettoisation" refer to?',
    optionsHi: [
      'ग्रामीण क्षेत्रों से किसानों का बेहतर रोजगार के लिए महानगरों के औद्योगिक क्षेत्रों में स्वेच्छा से प्रवास करना।',
      'सामाजिक-आर्थिक दबाव व असुरक्षा के कारण किसी समुदाय का अलग-थलग एक ही बस्ती में सिमटकर रहने को विवश होना।',
      'सरकार द्वारा विभिन्न सामाजिक समुदायों के लिए मिश्रित और समावेशी सार्वजनिक आवास परियोजनाओं का निर्माण करना।',
      'आदिवासी समुदायों को वनों के पारंपरिक उपज व निवास अधिकार लौटाने हेतु विशेष संवैधानिक कानून पारित करना।',
    ],
    optionsEn: [
      'Voluntary migration of rural farmers toward metropolitan industrial zones seeking higher urban wages.',
      'A community concentrating in an isolated locality due to exclusion and insecurity, reducing wider contact.',
      'Government planning mixed, inclusive public housing neighborhoods shared equally by all communities.',
      'Parliament enacting special legislation restoring traditional forest produce and land rights to Adivasis.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 नागरिक शास्त्र (अध्याय 7: हाशियाकरण की समझ — सच्चर समिति रिपोर्ट के संदर्भ में) में "घेटोआइज़ेशन" को परिभाषित किया गया है: जब भेदभाव या सुरक्षा की चिंता के चलते कोई समुदाय अलग-थलग बस्तियों में सिमट जाता है, तो अन्य समुदायों के प्रति पूर्वाग्रह और अलगाव दोनों बढ़ते हैं।',
  },
  {
    id: 'hard3_sst_39',
    sectionId: 'sst',
    topicTag: 'Civics · Public Facilities, Article 21 & Role of Government',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'अभिकथन (A): सुरक्षित पेयजल, स्वच्छता, प्राथमिक स्वास्थ्य और सार्वजनिक परिवहन जैसी जनसुविधाओं की सार्वभौमिक आपूर्ति की प्राथमिक जिम्मेदारी निजी कंपनियों के बजाय सरकार की होनी चाहिए।\nतर्क (R): निजी कंपनियाँ मुख्यतः मुनाफे के लिए कार्य करती हैं; यदि पेयजल जैसी बुनियादी सुविधा पूर्णतः निजी हाथों में हो, तो केवल भुगतान करने में सक्षम लोग ही इसे खरीद पाएँगे और गरीब जीवन के अधिकार (अनुच्छेद 21) से वंचित रह जाएँगे।\nसही विकल्प चुनिए:',
    questionEn:
      'Assertion (A): The primary responsibility for universal supply of public facilities like safe drinking water, sanitation, primary healthcare, and public transport must rest with the government rather than private companies.\nReason (R): Private companies operate primarily for profit; if essential services like water are wholly privatized, only those able to pay could afford them, depriving the poor of their Right to Life (Article 21).\nChoose the correct option:',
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
      'NCERT कक्षा 8 नागरिक शास्त्र (अध्याय 9: जनसुविधाएँ) में स्पष्ट है कि भारतीय संविधान के अनुच्छेद 21 के अंतर्गत पानी का अधिकार "जीवन के अधिकार" का हिस्सा है। जनसुविधाओं में मुनाफा बहुत कम या शून्य होता है, इसलिए निजी कंपनियाँ या तो इनमें रुचि नहीं लेतीं या बहुत ऊँची कीमत वसूलती हैं—अतः सरकार की भूमिका अनिवार्य है। (A) और (R) दोनों सही हैं और (R) सटीक व्याख्या है।',
  },
  {
    id: 'hard3_sst_40',
    sectionId: 'sst',
    topicTag: 'Civics · Law & Social Justice (Minimum Wages & Enforcement)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST',
    questionHi:
      'भोपाल गैस त्रासदी (1984) और न्यूनतम वेतन कानून के संदर्भ में सामाजिक न्याय सुनिश्चित करने के लिए केवल कानून बना देना पर्याप्त क्यों नहीं माना जाता?',
    questionEn:
      'In the context of the Bhopal Gas Tragedy (1984) and the Minimum Wages Act, why is merely enacting laws considered insufficient to guarantee social justice?',
    optionsHi: [
      'क्योंकि भारतीय न्यायालयों को श्रम अधिकारों और औद्योगिक पर्यावरण कानूनों की सुनवाई का कोई क्षेत्राधिकार नहीं है।',
      'क्योंकि नियमित निरीक्षण व सख्त क्रियान्वयन के बिना शक्तिशाली नियोक्ता लागत बचाने हेतु सुरक्षा नियम तोड़ते हैं।',
      'क्योंकि औद्योगिक मजदूर स्वयं अधिक रोजगार पाने के लिए कम वेतन और असुरक्षित कारखानों की माँग करते हैं।',
      'क्योंकि भारत में कार्यरत विदेशी बहुराष्ट्रीय कंपनियों पर स्थानीय पर्यावरण और सुरक्षा कानून लागू नहीं होते।',
    ],
    optionsEn: [
      'Because Indian courts hold no constitutional jurisdiction to adjudicate labor or environmental violations.',
      'Because without regular inspection and strict enforcement, powerful firms violate safety laws to cut costs.',
      'Because industrial workers voluntarily demand lower minimum wages and weaker safety checks to keep jobs.',
      'Because domestic labor and environmental protection laws do not legally apply to foreign multinationals.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 नागरिक शास्त्र (अध्याय 10: कानून और सामाजिक न्याय) का केंद्रीय संदेश यही है कि कानून बनाना पहला कदम है, किंतु सामाजिक न्याय तभी साकार होता है जब राज्य "कानून के सख्त क्रियान्वयन" (Enforcement) और नियमित सुरक्षा निरीक्षण के माध्यम से कमजोर वर्गों को शोषण से बचाए।',
  },

  // ============================================================================
  // PART D: SOCIAL SCIENCE PEDAGOGY (20 QUESTIONS: Q71–Q90)
  // ============================================================================
  {
    id: 'hard3_sst_41',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · NCF 2005 Shift from Civics to Social & Political Life',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'राष्ट्रीय पाठ्यचर्या की रूपरेखा (NCF) 2005 में उच्च प्राथमिक स्तर पर विषय का नाम "नागरिक शास्त्र" (Civics) से बदलकर "सामाजिक एवं राजनीतिक जीवन" (Social and Political Life) रखने के पीछे सबसे प्रमुख वैचारिक तर्क क्या था?',
    questionEn:
      'What was the primary conceptual rationale in NCF 2005 for renaming the upper-primary subject from "Civics" to "Social and Political Life"?',
    optionsHi: [
      'संविधान और सरकारी संस्थाओं का व्यवस्थित अध्ययन पूरी तरह हटाकर केवल मनोरंजक लोककथाएँ पढ़ाना।',
      'औपनिवेशिक आज्ञाकारिता वाले ढाँचे से हटकर समकालीन सामाजिक-राजनीतिक यथार्थ पर आलोचनात्मक चिंतन बढ़ाना।',
      'पुराने विषय-नाम में अंग्रेज़ी शब्दों का प्रयोग अधिक होने के कारण विद्यार्थियों को उसे याद करने में कठिनाई होना।',
      'इतिहास और भूगोल का पाठ्यक्रम सीमित कर केवल विभिन्न राजनीतिक दलों के चुनाव-चिह्नों का अध्ययन कराना।',
    ],
    optionsEn: [
      'Replacing systematic study of the Constitution and public institutions with light fictional stories.',
      'Moving beyond colonial obedience toward critical engagement with contemporary social and political realities.',
      'Simplifying the older subject title because students struggled to memorize its English terminology.',
      'Shrinking History and Geography syllabi to focus primarily on memorizing political party election symbols.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCF 2005 के अनुसार औपनिवेशिक दौर में "नागरिक शास्त्र" ब्रिटिश राज के प्रति आज्ञाकारी प्रजा तैयार करने और केवल सरकारी ढाँचे की रटंत परिभाषाओं तक सीमित था। "सामाजिक एवं राजनीतिक जीवन" वास्तविक जीवन के केस-स्टडी, विविधता, न्याय, समानता और लोकतांत्रिक संघर्षों के माध्यम से सजग व आलोचनात्मक नागरिक विकसित करने का प्रयास करता है।',
  },
  {
    id: 'hard3_sst_42',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Primary vs Secondary Historical Sources',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'कक्षा 8 के विद्यार्थियों को "1947 के विभाजन के सामाजिक प्रभाव" विषय पर परियोजना कार्य करते समय निम्नलिखित में से कौन-सा युग्म **प्राथमिक स्रोतों (Primary Sources)** का सटीक उदाहरण है?',
    questionEn:
      'While working on a Class 8 project on "Social Impact of the 1947 Partition", which pair accurately represents **Primary Sources**?',
    optionsHi: [
      'कक्षा 8 की वर्तमान NCERT इतिहास पाठ्यपुस्तक और ऑनलाइन विश्वकोश विकिपीडिया का सामान्य लेख',
      'विभाजन के प्रत्यक्षदर्शी बुजुर्गों के मौखिक साक्षात्कार और अगस्त 1947 के मूल समाचार-पत्र कतरनें',
      'वर्ष 2020 में प्रकाशित इतिहासकार की विभाजन समीक्षा-पुस्तक और उस पर आधारित आधुनिक वृत्तचित्र',
      'शिक्षक द्वारा श्यामपट्ट पर लिखवाए गए संक्षिप्त अध्याय-नोट्स और आधुनिक संदर्भ विश्वकोश की प्रविष्टि',
    ],
    optionsEn: [
      'A current Class 8 NCERT History textbook and an online Wikipedia overview article',
      'Oral-history interviews with Partition survivors and original August 1947 newspaper clippings',
      'A 2020 historian’s review book on Partition and a recent video documentary based on it',
      'Teacher’s blackboard summary notes and a modern reference encyclopedia entry on 1947',
    ],
    correctIndex: 1,
    wikhyaHi:
      'जो प्रमाण घटना के घटित होने के समय सीधे निर्मित हुए हों या प्रत्यक्षदर्शी द्वारा दिए गए हों (मूल समाचार-पत्र, पत्र, डायरियाँ, अभिलेख, सिक्के, प्रत्यक्षदर्शी का मौखिक इतिहास) वे **प्राथमिक स्रोत** हैं। पाठ्यपुस्तक, विश्वकोश और बाद में लिखी समीक्षा-पुस्तकें द्वितीयक (Secondary) स्रोत कहलाती हैं।',
  },
  {
    id: 'hard3_sst_43',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Handling Sensitive & Controversial Classroom Topics',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'कक्षा 8 में "जातिगत भेदभाव और हाशियाकरण" पढ़ाते समय दो विद्यार्थियों के बीच तीखी बहस छिड़ जाती है और एक छात्र किसी समुदाय के बारे में रूढ़िवादी टिप्पणी कर देता है। एक संवेदनशील सामाजिक विज्ञान शिक्षक को इस क्षण क्या करना चाहिए?',
    questionEn:
      'While teaching "Caste Discrimination and Marginalisation" in Class 8, a heated argument breaks out and one student makes a stereotypical remark about a community. How should a sensitive Social Science teacher respond in that moment?',
    optionsHi: [
      'विवाद से बचने के लिए उस अध्याय को तुरंत बंद कर देना और घोषणा करना कि यह परीक्षा में नहीं पूछा जाएगा।',
      'टिप्पणी करने वाले विद्यार्थी को पूरी कक्षा के सामने कठोर दंड देना और उस मुद्दे पर आगे चर्चा रोक देना।',
      'गरिमा के संवैधानिक मूल्य स्पष्ट कर शांत संवाद चलाना और साक्ष्यों से रूढ़ियों के कारण समझाना।',
      'कक्षा को दो विरोधी गुटों में बाँटकर बहुमत से मतदान करवाना कि कौन-सा सामाजिक समुदाय अधिक सही है।',
    ],
    optionsEn: [
      'Closing the chapter immediately to avoid conflict and declaring it excluded from upcoming exams.',
      'Punishing the student harshly in front of peers while stopping all further discussion of the topic.',
      'Upholding constitutional norms of dignity while guiding calm evidence-based dialogue on stereotypes.',
      'Dividing the class into two opposing camps to vote by majority on which community is right.',
    ],
    correctIndex: 2,
    wikhyaHi:
      'संवेदनशील सामाजिक मुद्दों को टालना (विकल्प A) या बहुमत की वोटिंग कराना (विकल्प D) सामाजिक विज्ञान शिक्षण के मूल उद्देश्य के विरुद्ध है। शिक्षक का दायित्व है कि वह किसी भी विद्यार्थी की गरिमा को ठेस पहुँचे बिना, संवैधानिक मूल्यों (समानता, बंधुत्व, गरिमा) के प्रकाश में साक्ष्य-आधारित और सहानुभूतिपूर्ण संवाद संचालित करे।',
  },
  {
    id: 'hard3_sst_44',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Fact vs Opinion vs Value Judgment',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'आलोचनात्मक चिंतन के अभ्यास के तहत एक शिक्षिका बोर्ड पर चार वाक्य लिखती है और विद्यार्थियों से "तथ्य" (Fact) और "राय/दृष्टिकोण" (Opinion) में अंतर करने को कहती है। निम्नलिखित में से कौन-सा वाक्य एक **मत/राय (Opinion)** है, न कि सत्यापन-योग्य तथ्य?',
    questionEn:
      'As a critical thinking exercise, a teacher writes four sentences on the board and asks students to distinguish "Fact" from "Opinion". Which of the following is an **Opinion** rather than a verifiable fact?',
    optionsHi: [
      'भारतीय संविधान आधिकारिक रूप से 26 जनवरी 1950 को पूरे देश में लागू किया गया था।',
      '2011 की राष्ट्रीय जनगणना के अनुसार भारत की कुल साक्षरता दर लगभग 74% दर्ज की गई थी।',
      'औपनिवेशिक काल की तुलना में आधुनिक शहरीकरण ने ग्रामीण जीवन को अधिक सुखी व तनावमुक्त बनाया है।',
      'कर्क रेखा, जो 23½° उत्तरी अक्षांश है, भारत के कुल आठ राज्यों के मध्य से होकर गुजरती है।',
    ],
    optionsEn: [
      'The Constitution of India officially came into force across the country on 26 January 1950.',
      'According to the 2011 national Census, India’s overall literacy rate was recorded at nearly 74%.',
      'Compared to the colonial era, modern urbanization has made rural life far happier and calmer.',
      'The Tropic of Cancer, at 23½° North latitude, passes across eight different Indian states.',
    ],
    correctIndex: 2,
    wikhyaHi:
      'विकल्प (A), (B) और (D) को ऐतिहासिक अभिलेखों, जनगणना रिपोर्ट या मानचित्र द्वारा वस्तुनिष्ठ रूप से सत्यापित किया जा सकता है—ये "तथ्य" हैं। विकल्प (C) में "अधिक सुखी और तनावमुक्त" एक व्यक्तिपरक मूल्यांकन है जिस पर भिन्न-भिन्न लोगों के अलग तर्क हो सकते हैं—इसलिए यह "राय/दृष्टिकोण" (Opinion) है।',
  },
  {
    id: 'hard3_sst_45',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Misconception That SST is "Non-Utilitarian"',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'अभिकथन (A): आम धारणा में सामाजिक विज्ञान को प्राकृतिक विज्ञान की तुलना में "गैर-उपयोगी" (Non-utilitarian) विषय मान लिया जाता है, जिससे विद्यार्थियों में इसके प्रति उदासीनता उत्पन्न होती है।\nतर्क (R): सामाजिक विज्ञान का मुख्य कार्य केवल अतीत के राजाओं की तिथियाँ और राजधानियाँ रटवाना है और इसका आधुनिक लोकतांत्रिक या आर्थिक समस्याओं के समाधान में कोई योगदान नहीं है।\nसही विकल्प चुनिए:',
    questionEn:
      'Assertion (A): Popular perception often treats Social Science as a "non-utilitarian" subject compared to natural sciences, generating low self-esteem and disinterest among learners.\nReason (R): Social Science’s sole function is memorizing dates of past kings and capitals, contributing nothing to solving modern democratic or economic challenges.\nChoose the correct option:',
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
      'NCF 2005 (Position Paper on Teaching of Social Sciences) ठीक इसी समस्या को रेखांकित करता है कि समाज में सामाजिक विज्ञान को गलत ढंग से "गैर-उपयोगी" समझ लिया जाता है—अतः (A) सही है। परंतु (R) पूरी तरह असत्य है क्योंकि सामाजिक विज्ञान मानवीय मूल्यों, नीति-विश्लेषण, संवैधानिक जागरूकता, आर्थिक समझ और सामाजिक समस्या-समाधान के लिए अत्यंत आवश्यक है।',
  },
  {
    id: 'hard3_sst_46',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Bloom’s Taxonomy (Evaluation / Synthesis Question)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'निम्नलिखित में से कौन-सा प्रश्न विद्यार्थियों के **मूल्यांकन (Evaluation)** एवं उच्च-स्तरीय आलोचनात्मक चिंतन कौशल का आकलन करता है?',
    questionEn:
      'Which of the following questions assesses students’ **Evaluation** and higher-order critical thinking skills?',
    optionsHi: [
      'भारतीय संविधान के भाग तीन में कितने मौलिक अधिकार सूचीबद्ध हैं? उन सभी के नाम क्रम से लिखिए।',
      'ग्लोब पर खींची जाने वाली प्रमुख अक्षांश और देशांतर रेखाओं की सटीक पाठ्यपुस्तकीय परिभाषा लिखिए।',
      'क्या बड़े बाँधों के लाभ स्थानीय विस्थापन की क्षति से अधिक हैं? दोनों पक्षों के तर्क से निर्णय दें।',
      'सन 1857 के भारतीय महाविद्रोह का नेतृत्व करने वाले किन्हीं तीन प्रमुख ऐतिहासिक नेताओं के नाम बताइए।',
    ],
    optionsEn: [
      'How many Fundamental Rights appear in Part III of the Indian Constitution? List each one in order.',
      'Write the exact textbook definitions of the major lines of latitude and longitude drawn on a globe.',
      'Do large dams’ benefits outweigh local displacement costs? Justify your verdict using both sides’ arguments.',
      'Name any three prominent historical leaders who led regional uprisings during the Revolt of 1857.',
    ],
    correctIndex: 2,
    wikhyaHi:
      'ब्लूम के वर्गीकरण में विकल्प (A), (B) और (D) केवल "स्मरण" (Remembering) स्तर के बंद-अंत (Closed-ended) प्रश्न हैं। विकल्प (C) में विद्यार्थी को दोनों पक्षों के साक्ष्य तौलकर, मानदंडों के आधार पर अपना तर्कसंगत निर्णय देना है—जो उच्च-स्तरीय **मूल्यांकन (Evaluation)** कौशल को परखता है।',
  },
  {
    id: 'hard3_sst_47',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Field Trip & Local Inquiry Planning',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'कक्षा 7 के विद्यार्थियों को "स्थानीय बाज़ार की शृंखला" पढ़ाने के लिए शिक्षक उन्हें पास की साप्ताहिक हाट (Weekly Market) के क्षेत्र-भ्रमण (Field Trip) पर ले जाता है। इस भ्रमण को महज़ पिकनिक बनने से रोककर सार्थक शैक्षिक अनुभव बनाने के लिए सबसे प्रभावी चरण कौन-सा होगा?',
    questionEn:
      'To teach "Chain of Markets" to Class 7, a teacher organizes a field trip to a nearby Weekly Market. Which step is most effective in turning the trip into meaningful academic inquiry rather than a casual picnic?',
    optionsHi: [
      'भ्रमण से पहले छात्रों संग अवलोकन-प्रश्न तैयार करना और बाद में कक्षा में एकत्र डेटा का विश्लेषण करना।',
      'भ्रमण के दौरान छात्रों को दुकानदारों से बातचीत करने से मना करना ताकि निर्धारित समय व्यर्थ न हो।',
      'भ्रमण से लौटकर हाट पर चर्चा किए बिना केवल पाठ्यपुस्तक के अभ्यास-प्रश्न रटने का गृहकार्य देना।',
      'केवल कक्षा के तीन शीर्ष विद्यार्थियों को प्रश्न पूछने देना और शेष को चुपचाप पीछे चलने को कहना।',
    ],
    optionsEn: [
      'Co-designing observation questions beforehand and analyzing collected market findings back in class.',
      'Forbidding students from interviewing any vendors during the visit so the schedule stays tight.',
      'Assigning textbook memorization exercises upon returning without debriefing the market experience.',
      'Letting only the top three students ask questions while the rest follow silently from behind.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'प्रभावी क्षेत्र-भ्रमण के तीन अनिवार्य शैक्षणिक चरण होते हैं: (1) पूर्व-तैयारी (उद्देश्य व अवलोकन प्रश्नावली निर्माण), (2) सक्रिय डेटा संग्रह व साक्षात्कार, और (3) भ्रमण-पश्चात् कक्षा में सामूहिक विश्लेषण व पाठ्यचर्या की अवधारणाओं से जुड़ाव। इसलिए विकल्प (A) सर्वश्रेष्ठ है।',
  },
  {
    id: 'hard3_sst_48',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Using Cartoons, Posters & Visual Sources',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'NCERT की सामाजिक एवं राजनीतिक जीवन की पाठ्यपुस्तकों में अनेक राजनीतिक कार्टून, स्टोरीबोर्ड और केस-स्टडी शामिल किए गए हैं। कक्षा में इनका उपयोग करने का प्रमुख शैक्षणिक उद्देश्य क्या है?',
    questionEn:
      'NCERT Social and Political Life textbooks feature numerous political cartoons, storyboards, and case studies. What is the primary pedagogical purpose of using them in class?',
    optionsHi: [
      'पाठ्यपुस्तक के पृष्ठों को अधिक रंगीन और मोटा दिखाना ताकि किताब बच्चों को आकर्षक लगे।',
      'अमूर्त सामाजिक-राजनीतिक अवधारणाओं को जीवंत संदर्भों से जोड़कर आलोचनात्मक व्याख्या कौशल बढ़ाना।',
      'विद्यार्थियों को मुख्य रूप से कला और कार्टून चित्रकला की प्रतियोगी परीक्षा हेतु तैयार करना।',
      'पाठ्यक्रम के मुख्य संवैधानिक अनुच्छेदों और कानूनी प्रावधानों को विस्तार से पढ़ाने से बचना।',
    ],
    optionsEn: [
      'Making textbook pages appear thicker and more colorful solely to boost surface visual appeal.',
      'Linking abstract socio-political concepts to lived contexts to build interpretive analysis skills.',
      'Preparing upper-primary students primarily for competitive art and cartoon-drawing examinations.',
      'Avoiding detailed instruction on real constitutional articles and formal democratic institutions.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'राजनीतिक कार्टून व स्टोरीबोर्ड अमूर्त अवधारणाओं (जैसे शक्ति-संतुलन, मीडिया पूर्वाग्रह, समानता, विज्ञापन प्रभाव) को दृश्य व संवादात्मक रूप देकर विद्यार्थियों में "दृश्य साक्षरता" (Visual Literacy), व्यंग्य-बोध और आलोचनात्मक व्याख्या का कौशल विकसित करते हैं।',
  },
  {
    id: 'hard3_sst_49',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Teaching Geography Map Skills & Spatial Reasoning',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'कक्षा 6 के कई विद्यार्थियों को यह भ्रांति है कि मानचित्र में "उत्तर दिशा" का अर्थ हमेशा "ऊपर की ओर (आकाश की तरफ)" और "दक्षिण" का अर्थ "नीचे की ओर (ज़मीन के अंदर)" होता है। इस स्थानिक भ्रांति को दूर करने का सबसे प्रभावी तरीका कौन-सा है?',
    questionEn:
      'Several Class 6 students hold the misconception that "North" on a map literally means "upward (toward the sky)" and "South" means "downward (into the ground)". What is the most effective way to address this spatial misconception?',
    optionsHi: [
      'उन्हें श्यामपट्ट से दस बार "उत्तर बराबर ऊपर" की परिभाषा कॉपी में लिखकर कंठस्थ करने को कहना।',
      'मानचित्र फ़र्श पर वास्तविक कम्पास दिशाओं में बिछाकर ग्लोब से तुलना और कक्षा का नक्शा बनवाना।',
      'कक्षा 6 में मानचित्र कौशल पढ़ाना स्थगित कर देना और सीधे कक्षा 9 के पाठ्यक्रम में आरंभ करना।',
      'बिना किसी प्रदर्शन के केवल मौखिक रूप से बता देना कि दिशाओं के बारे में उनकी समझ गलत है।',
    ],
    optionsEn: [
      'Having students copy and memorize "North equals up" ten times straight from the blackboard.',
      'Laying the map flat aligned to real compass directions, comparing a globe, and mapping class.',
      'Postponing all map-reading instruction in Class 6 and resuming it directly in Class 9.',
      'Telling students verbally that their directional idea is wrong without any hands-on activity.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'दीवार पर लंबवत् टंगे मानचित्र के कारण बच्चे "उत्तर = ऊपर" की सहज भ्रांति बना लेते हैं। मानचित्र को क्षैतिज रूप से फ़र्श पर रखकर वास्तविक दिशाओं (सूर्योदय/कम्पास) से जोड़ना और ग्लोब के त्रि-आयामी रूप से तुलना कराना मूर्त अनुभव द्वारा इस स्थानिक भ्रांति को जड़ से समाप्त करता है।',
  },
  {
    id: 'hard3_sst_50',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Portfolio & Rubric Assessment in Social Science',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'सामाजिक विज्ञान में "पोर्टफोलियो आकलन" (Portfolio Assessment) के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\n(I) यह एक निश्चित अवधि में विद्यार्थी के क्रमिक कार्यों (मानचित्र, सर्वेक्षण रिपोर्ट, निबंध प्रारूप, चिंतन-नोट्स) का उद्देश्यपूर्ण संग्रह है।\n(II) यह केवल सत्र के अंत में एक दिन की लिखित परीक्षा के अंकों को दर्ज करने का रजिस्टर है।\n(III) यह विद्यार्थी को अपने पूर्व और वर्तमान कार्य की तुलना कर स्वयं अपनी प्रगति देखने का अवसर देता है।\nसही कथन चुनिए:',
    questionEn:
      'Consider the following statements regarding "Portfolio Assessment" in Social Science:\n(I) It is a purposeful collection of a student’s evolving work over time (maps, survey reports, essay drafts, reflection notes).\n(II) It is merely a register recording marks from a single year-end written exam.\n(III) It gives students the opportunity to compare earlier and later work to monitor their own growth.\nChoose the correct statements:',
    optionsHi: [
      'केवल (I) और (III)',
      'केवल (I) और (II)',
      'केवल (II) और (III)',
      '(I), (II) और (III) सभी',
    ],
    optionsEn: [
      'Only (I) and (III)',
      'Only (I) and (II)',
      'Only (II) and (III)',
      'All (I), (II), and (III)',
    ],
    correctIndex: 0,
    wikhyaHi:
      'पोर्टफोलियो केवल एक-दिवसीय परीक्षा अंकों का रजिस्टर नहीं (II गलत), बल्कि समय के साथ विद्यार्थी की सृजनात्मक व अवधारणात्मक प्रगति का जीवंत प्रमाण (I सही) और स्व-आकलन का सशक्त माध्यम (III सही) है।',
  },
  {
    id: 'hard3_sst_51',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Avoiding Colonial Periodisation Bias in History',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'कक्षा 8 में जेम्स मिल द्वारा किए गए भारतीय इतिहास के "हिंदू, मुस्लिम और ब्रिटिश" काल-विभाजन पर चर्चा करते समय शिक्षक को विद्यार्थियों को किस आलोचनात्मक निष्कर्ष तक ले जाना चाहिए?',
    questionEn:
      'While discussing James Mill’s division of Indian history into "Hindu, Muslim, and British" periods in Class 8, to what critical understanding should the teacher guide students?',
    optionsHi: [
      'कि यह काल-विभाजन सर्वाधिक वैज्ञानिक है क्योंकि भारत के हर युग में केवल एक ही धर्म के लोग रहते थे।',
      'कि शासकों के धर्म पर युग बाँटना भ्रामक है; हर काल बहुधार्मिक था और यह विभाजन औपनिवेशिक पूर्वाग्रह था।',
      'कि इतिहासकारों को किसी भी सामाजिक-आर्थिक आधार पर काल-विभाजन का प्रयोग पूरी तरह बंद कर देना चाहिए।',
      'कि भारत में अंग्रेज़ों के आगमन से पहले किसी प्रकार का संगठित व्यापार, कला या विज्ञान मौजूद नहीं था।',
    ],
    optionsEn: [
      'That this periodisation is most scientific because only a single religion existed in each Indian era.',
      'That naming eras by rulers’ religion ignores coexistence and reflects colonial bias toward British rule.',
      'That historians should permanently stop using any socio-economic periodisation in historical writing.',
      'That no organized trade, technology, or scientific inquiry existed in India before British arrival.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 8 इतिहास (अध्याय 1: कैसे, कब और कहाँ) का यह अत्यंत महत्वपूर्ण इतिहासलेखन पाठ है। जेम्स मिल का धार्मिक काल-विभाजन न केवल ऐतिहासिक यथार्थ (बहुधार्मिक सह-अस्तित्व) की उपेक्षा करता है, बल्कि औपनिवेशिक श्रेष्ठता के पूर्वाग्रह से ग्रस्त है। इसीलिए आधुनिक इतिहासकार "प्राचीन, मध्यकालीन व औपनिवेशिक/आधुनिक" जैसे सामाजिक-आर्थिक आधारों पर विश्लेषण करते हैं।',
  },
  {
    id: 'hard3_sst_52',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Interdisciplinary Integration (History + Geography + Civics)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'एक शिक्षिका "नदी घाटी परियोजना और जल-संसाधन" विषय पढ़ाते समय विद्यार्थियों को (1) नदी बेसिन का मानचित्र बनवाती है, (2) प्राचीन नदी-घाटी सभ्यताओं से तुलना कराती है, और (3) अंतर-राज्यीय जल-विवाद सुलझाने की संवैधानिक प्रक्रिया पर बहस कराती है। यह शिक्षण उपागम क्या दर्शाता है?',
    questionEn:
      'While teaching "River Valley Projects and Water Resources", a teacher has students (1) map the river basin, (2) compare it with ancient river-valley civilizations, and (3) debate constitutional mechanisms for resolving inter-state water disputes. This instructional approach exemplifies:',
    optionsHi: [
      'सामाजिक विज्ञान विषय-वस्तु का असंबद्ध विखंडन',
      'अंतर्विषयक एवं एकीकृत सामाजिक विज्ञान उपागम',
      'निर्धारित वार्षिक पाठ्यक्रम से अनुचित भटकाव',
      'केवल भूगोल-केंद्रित पारंपरिक व्याख्यान विधि',
    ],
    optionsEn: [
      'Disconnected Fragmentation of Social Content',
      'Interdisciplinary Integrated Social Science Approach',
      'Unnecessary Deviation from Prescribed Syllabus',
      'Purely Geography-Centered Traditional Lecture Method',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCF 2005 और NCF-SE 2023 दोनों सामाजिक विज्ञान को अलग-थलग खाँचों में बाँटने के बजाय एकीकृत व अंतर्विषयक दृष्टि (भूगोल + इतिहास + नागरिक शास्त्र/अर्थशास्त्र) से पढ़ाने पर बल देते हैं, क्योंकि वास्तविक जीवन की समस्याएँ (जैसे जल संकट) बहुआयामी होती हैं।',
  },
  {
    id: 'hard3_sst_53',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Open-Book Examination & Competency-Based Evaluation',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'सामाजिक विज्ञान में "खुली पुस्तक परीक्षा" (Open-Book Examination) का प्रयोग करने के पीछे मुख्य शैक्षणिक तर्क क्या है?',
    questionEn:
      'What is the core pedagogical rationale for using "Open-Book Examinations" in Social Science?',
    optionsHi: [
      'ताकि छात्र बिना समझे किताब की पंक्तियाँ ज्यों की त्यों उतारकर आसानी से पूरे अंक प्राप्त कर सकें।',
      'रटने का तनाव घटाकर सूचना खोजने, स्रोतों का विश्लेषण करने और अवधारणाएँ लागू करने का आकलन करना।',
      'शिक्षकों का नया प्रश्नपत्र तैयार करने और उत्तरपुस्तिका जाँचने का अतिरिक्त परिश्रम कम करना।',
      'परीक्षा कक्ष में समय-प्रबंधन और शांत अनुशासन बनाए रखने की आवश्यकता को पूरी तरह समाप्त करना।',
    ],
    optionsEn: [
      'Letting students copy textbook lines verbatim without comprehension to obtain full scores easily.',
      'Reducing rote stress while assessing information retrieval, source analysis, and concept application.',
      'Saving teachers the extra effort required to design original questions and grade answer scripts.',
      'Eliminating the need for time management and fair supervision inside the examination hall.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'खुली पुस्तक परीक्षा में ऐसे प्रत्यक्ष प्रश्न नहीं पूछे जाते जिनका उत्तर किताब की एक पंक्ति में मिल जाए; बल्कि ऐसे अनुप्रयोग व विश्लेषण आधारित प्रश्न दिए जाते हैं जहाँ विद्यार्थी पाठ से साक्ष्य ढूँढ़कर तर्क निर्मित करता है। यह रटंत प्रवृत्ति तोड़कर उच्च-स्तरीय दक्षता (Competency) को परखती है।',
  },
  {
    id: 'hard3_sst_54',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Role-Play & Mock Parliament Simulation',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'कक्षा 8 में "कानून कैसे बनता है" (घरेलू हिंसा संरक्षण अधिनियम 2005 के उदाहरण सहित) पढ़ाने के लिए शिक्षिका कक्षा में "मॉक संसद" (Mock Parliament) आयोजित करती है जिसमें सत्ता पक्ष, विपक्ष, महिला संगठनों के प्रतिनिधि और लोकसभा अध्यक्ष की भूमिकाएँ छात्र निभाते हैं। इस विधि की सबसे बड़ी शक्ति क्या है?',
    questionEn:
      'To teach "How Laws Are Made" (citing the Domestic Violence Act, 2005) in Class 8, the teacher conducts a "Mock Parliament" with students role-playing ruling MPs, opposition, women’s groups, and the Speaker. What is the greatest strength of this method?',
    optionsHi: [
      'यह सीमित समय में संवैधानिक परिभाषाएँ लिखवाने और पाठ्यक्रम जल्दी पूरा करने की सबसे तेज़ विधि है।',
      'यह छात्रों को लोकतांत्रिक संवाद, असहमति के सम्मान और कानून-निर्माण का अनुभवात्मक बोध कराती है।',
      'इससे कक्षा में शोर पूरी तरह समाप्त हो जाता है और सभी छात्र शांत निष्क्रिय श्रोता बने रहते हैं।',
      'इसमें विद्यार्थियों को किसी भी प्रकार की पूर्व तैयारी, पठन या तथ्य-खोज की आवश्यकता नहीं होती।',
    ],
    optionsEn: [
      'It is the fastest method for dictating constitutional definitions and finishing the syllabus early.',
      'It builds experiential grasp of democratic debate, respectful dissent, and citizen-driven law-making.',
      'It removes all classroom noise and keeps learners seated silently as passive listeners throughout.',
      'It demands zero advance preparation, background reading, or factual research from participating learners.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'मॉक संसद व भूमिका-निर्वहन (Role-Play) अनुभवात्मक अधिगम (Experiential Learning) का जीवंत उदाहरण है। इससे विद्यार्थी केवल यह नहीं रटते कि विधेयक कैसे पारित होता है, बल्कि यह महसूस करते हैं कि जन-दबाव, मीडिया, विपक्ष के प्रश्न और सहमति-निर्माण लोकतंत्र की वास्तविक आत्मा हैं।',
  },
  {
    id: 'hard3_sst_55',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Diagnosing Historical Empathy vs Presentism',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'इतिहास शिक्षण में "ऐतिहासिक समानुभूति" (Historical Empathy) विकसित करने का सबसे सटीक अर्थ क्या है?',
    questionEn:
      'What is the most accurate meaning of developing "Historical Empathy" in History teaching?',
    optionsHi: [
      'अतीत के प्रत्येक शासक और सामाजिक व्यवस्था के हर निर्णय को बिना आलोचना के सही ठहराना।',
      'अतीत के लोगों के विचारों व निर्णयों को उन्हीं के युग की सामाजिक-आर्थिक परिस्थितियों में समझना।',
      'ऐतिहासिक घटनाओं को पढ़ते समय केवल भावुक प्रतिक्रिया देना और ठोस ऐतिहासिक साक्ष्यों की अनदेखी करना।',
      'केवल अपने क्षेत्र या समुदाय के इतिहास को सर्वश्रेष्ठ और अन्य संस्कृतियों को कमतर प्रदर्शित करना।',
    ],
    optionsEn: [
      'Justifying every decision of past rulers and historical institutions without any critical scrutiny.',
      'Understanding past people’s choices and beliefs within the social-economic context of their own era.',
      'Responding purely emotionally to historical narratives while overlooking verifiable primary evidence.',
      'Portraying one’s own region or community’s history as superior while dismissing other cultures.',
    ],
    correctIndex: 1,
    wikhyaHi:
      '"ऐतिहासिक समानुभूति" का अर्थ अंध-समर्थन (विकल्प A) या कोरी भावुकता (विकल्प C) नहीं है; बल्कि साक्ष्यों के आधार पर यह समझना है कि अतीत के सामान्य मनुष्यों, कारीगरों, स्त्रियों व शासकों के पास अपने युग में कौन-सी परिस्थितियाँ, विकल्प और सीमाएँ थीं।',
  },
  {
    id: 'hard3_sst_56',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Data Tables & Census Literacy in Classroom',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'एक शिक्षिका कक्षा 7 को भारत के दो राज्यों में लड़कों और लड़कियों की स्कूल छोड़ने की दर (Dropout Rate) की वास्तविक सारणी देती है और उनसे प्रवृत्तियाँ पहचानकर संभावित सामाजिक कारण सुझाने को कहती है। इस गतिविधि से विद्यार्थियों में कौन-सी दक्षताएँ विकसित हो रही हैं?',
    questionEn:
      'A teacher gives Class 7 students a real data table of school dropout rates for boys and girls across two Indian states and asks them to identify trends and hypothesize social causes. Which competencies does this activity cultivate?',
    optionsHi: [
      'केवल जनगणना के संख्यात्मक आंकड़ों को अक्षरशः कंठस्थ करने की स्मृति क्षमता',
      'डेटा-विश्लेषण, तुलनात्मक व्याख्या, परिकल्पना और साक्ष्य-आधारित सामाजिक तर्कशीलता',
      'केवल कॉपी में सुंदर रेखाचित्र व सारणी उतारने का सजावटी हस्तलेखन कौशल',
      'अभिसारी स्मरण द्वारा पाठ्यपुस्तक से एक निश्चित तकनीकी शब्द याद करने की आदत',
    ],
    optionsEn: [
      'Rote recall of exact statistical census figures without contextual interpretation',
      'Data analysis, comparative interpretation, hypothesis building, and social reasoning',
      'Purely neat table-drawing and decorative copy-formatting handwriting skills',
      'Convergent memorization of a single fixed technical definition from the textbook',
    ],
    correctIndex: 1,
    wikhyaHi:
      'वास्तविक जनगणना या शिक्षा-सर्वेक्षण सारणी से प्रवृत्तियाँ पढ़ना और उनके सामाजिक-आर्थिक कारणों (जैसे दूर विद्यालय, घरेलू श्रम, शौचालय/सुरक्षा सुविधा) पर तर्कसंगत परिकल्पना बनाना सामाजिक विज्ञान में वैज्ञानिक पूछताछ और डेटा-साक्षरता का उत्कृष्ट अभ्यास है।',
  },
  {
    id: 'hard3_sst_57',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Addressing Textbook Limitations & Local Context',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'अभिकथन (A): सामाजिक विज्ञान की पाठ्यपुस्तक को ज्ञान का अंतिम और एकमात्र स्रोत मानने के बजाय उसे एक "प्रस्थान-बिंदु" (Starting Point) के रूप में देखा जाना चाहिए।\nतर्क (R): स्थानीय समुदाय के अनुभव, समसामयिक समाचार, क्षेत्रीय हस्तशिल्प और मौखिक इतिहास पाठ्यपुस्तकीय अवधारणाओं को विद्यार्थियों के परिवेश से जोड़कर जीवंत बनाते हैं।\nसही विकल्प चुनिए:',
    questionEn:
      'Assertion (A): A Social Science textbook should be viewed as a "starting point" rather than the sole and final repository of knowledge.\nReason (R): Local community experiences, current news, regional crafts, and oral histories bring textbook concepts alive by connecting them to learners’ surroundings.\nChoose the correct option:',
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
      'NCF 2005 का पहला मार्गदर्शक सिद्धांत है—"ज्ञान को विद्यालय के बाहरी जीवन से जोड़ना।" इसलिए पाठ्यपुस्तक को एकमात्र अंतिम सत्य नहीं बल्कि अन्वेषण का प्रस्थान-बिंदु माना जाता है, जिसे स्थानीय समुदाय, समाचारों और अनुभवों से समृद्ध किया जाता है। (A) और (R) दोनों सही हैं और (R) सटीक व्याख्या है।',
  },
  {
    id: 'hard3_sst_58',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Project Method & Avoiding Parent-Made Projects',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'एक सामाजिक विज्ञान शिक्षक देखता है कि गृहकार्य में दिए जाने वाले अधिकांश चार्ट-प्रोजेक्ट बाज़ार से खरीदे गए या अभिभावकों द्वारा बनाए गए होते हैं। परियोजना विधि (Project Method) को प्रामाणिक और सार्थक बनाने के लिए शिक्षक को क्या बदलाव करना चाहिए?',
    questionEn:
      'A Social Science teacher notices most homework chart projects are store-bought or made by parents. What change should the teacher adopt to make the Project Method authentic and meaningful?',
    optionsHi: [
      'परियोजना कार्य पूरी तरह बंद कर केवल पचास अंकों की पारंपरिक लिखित परीक्षा आयोजित करना।',
      'सजावटी मॉडल के बजाय कक्षा में लघु-शोध कराकर प्रक्रिया और मौखिक प्रस्तुति का आकलन करना।',
      'बाज़ार से बने सबसे महँगे और चमकदार थर्मोकोल मॉडल लाने वाले छात्रों को अतिरिक्त अंक देना।',
      'सभी अभिभावकों से लिखित शपथ-पत्र मँगवाना कि उन्होंने प्रोजेक्ट निर्माण में कोई सहायता नहीं की।',
    ],
    optionsEn: [
      'Cancelling all project work permanently and grading solely through a fifty-mark written exam.',
      'Replacing store models with in-class mini-inquiries and assessing both process and oral sharing.',
      'Awarding bonus marks to students who submit the most expensive and glossy display models.',
      'Requiring every parent to sign a formal affidavit stating they offered no help at home.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'जब परियोजनाएँ सजावट और महँगे मॉडल पर आधारित होती हैं, तो वे सामाजिक-आर्थिक असमानता बढ़ाती हैं और सीखने का उद्देश्य खो देती हैं। इसके बजाय कक्षा-निगरानी में स्थानीय शोध, डेटा संग्रह और प्रक्रिया-आधारित रूब्रिक (खोज, विश्लेषण व मौखिक समझ) से आकलन करना परियोजना विधि को वास्तविक अर्थ देता है।',
  },
  {
    id: 'hard3_sst_59',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Diagnostic & Remedial Teaching in Geography',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'एक रचनात्मक आकलन में शिक्षिका पाती है कि कक्षा 7 के 40% विद्यार्थी "मौसम" (Weather) और "जलवायु" (Climate) के बीच अंतर नहीं कर पा रहे हैं और लिखते हैं कि "आज की जलवायु बहुत गर्म है।" शिक्षिका का अगला सबसे उपयुक्त कदम क्या होना चाहिए?',
    questionEn:
      'In a formative check, a teacher finds 40% of Class 7 students confuse "Weather" and "Climate", writing "Today’s climate is very hot." What should be the teacher’s next most appropriate step?',
    optionsHi: [
      'तुरंत अगले अध्याय पर बढ़ जाना क्योंकि निर्धारित समय पर पूरा पाठ्यक्रम समाप्त करना सबसे आवश्यक है।',
      'गलत उत्तर देने वाले छात्रों के अंक काटकर वही परिभाषा पाँच बार कॉपी में लिखने का दंड देना।',
      'निदानात्मक फीडबैक पर 7-दिन के दैनिक ताप की 30-वर्षीय औसत से तुलना करा उपचारात्मक शिक्षण करना।',
      'त्रुटि करने वाले उन चालीस प्रतिशत विद्यार्थियों को मुख्य कक्षा से हटाकर अलग सेक्शन में भेज देना।',
    ],
    optionsEn: [
      'Moving immediately to the next chapter because finishing the syllabus on schedule takes top priority.',
      'Deducting marks and making those students copy the textbook definitions five times as punishment.',
      'Using diagnostic feedback for remedial teaching comparing 7-day temperatures with 30-year averages.',
      'Removing those forty percent of learners from regular lessons into a separate lower section.',
    ],
    correctIndex: 2,
    wikhyaHi:
      'निदानात्मक आकलन (अवधारणात्मक त्रुटि के कारण की पहचान) का सार्थक परिणाम तभी मिलता है जब उसके तुरंत बाद **उपचारात्मक शिक्षण** (Remedial Teaching) किसी भिन्न, मूर्त व तुलनात्मक उदाहरण (दैनिक चार्ट बनाम 30-वर्षीय औसत) द्वारा किया जाए—न कि परिभाषा रटवाकर।',
  },
  {
    id: 'hard3_sst_60',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Critical Media Literacy & Evaluating News',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET नवीनतम पैटर्न (2022–2026) · सेट-3 SST पेडागोजी',
    examTagEn: 'CTET Latest Pattern (2022–2026) · Set-3 SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی جدید پیٹرن (2022–2026) · سیٹ-3 SST تدریس',
    questionHi:
      'कक्षा 8 के विद्यार्थियों में "आलोचनात्मक मीडिया साक्षरता" (Critical Media Literacy) विकसित करने के लिए कौन-सी कक्षा-गतिविधि सर्वाधिक उपयुक्त है?',
    questionEn:
      'Which classroom activity is most suitable for developing "Critical Media Literacy" among Class 8 students?',
    optionsHi: [
      'विद्यार्थियों को प्रतिदिन एक ही समाचार-पत्र की सुर्खियाँ बिना किसी टिप्पणी के कॉपी में उतारने को कहना।',
      'एक ही घटना पर दो भिन्न अखबारों की रिपोर्ट तुलना कराकर प्रमुख पक्ष और छूटी आवाज़ों की जाँच कराना।',
      'विद्यार्थियों को भ्रामक सूचना से बचने हेतु समाचार-पत्र और डिजिटल मीडिया पढ़ने से पूरी तरह दूर रखना।',
      'विद्यार्थियों में सभी प्रकाशित समाचार रिपोर्टों को बिना प्रश्न किए अक्षरशः सत्य मानने की आदत डालना।',
    ],
    optionsEn: [
      'Having students copy headlines daily from a single newspaper into notebooks without discussion.',
      'Comparing two newspapers’ reports on one civic event to spot highlighted angles and omitted voices.',
      'Advising students to stay completely away from newspapers and digital media to avoid bias.',
      'Training learners to accept every published news report as objective literal truth without question.',
    ],
    correctIndex: 1,
    wikhyaHi:
      'NCERT कक्षा 7 नागरिक शास्त्र (अध्याय 6: संचार माध्यमों को समझना — "न्यूज़ ऑफ़ इंडिया" बनाम "इंडिया डेली" केस स्टडी) ठीक यही रणनीति सिखाती है: एक ही घटना की दो भिन्न रिपोर्टों की तुलना करने से विद्यार्थी समझते हैं कि कोई भी समाचार पूर्णतः तटस्थ नहीं होता, और संतुलित समझ के लिए एकाधिक दृष्टिकोण व छूटी हुई आवाज़ों की जाँच ज़रूरी है।',
  },
];
