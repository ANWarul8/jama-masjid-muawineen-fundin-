import { CtetRawQuestion } from './types';

/**
 * 60 High-Level Social Studies / Social Science (SST) Questions (Q31–Q90)
 * Strictly within CBSE CTET Paper 2 Syllabus (NCERT Classes VI–VIII + NCF 2005 Pedagogy):
 * - History (15 Qs: NCERT Our Pasts I, II, III)
 * - Geography (15 Qs: NCERT Class 6, 7, 8)
 * - Social & Political Life (10 Qs: NCERT SPL I, II, III)
 * - SST Pedagogy (20 Qs: NCF 2005 & CBSE Pedagogical Issues)
 */
export const ADVANCED_SST_CORE_60: CtetRawQuestion[] = [
  // ======================== HISTORY (15 Qs: 01–15) ========================
  {
    id: 'adv_sst_hist_01',
    sectionId: 'sst',
    topicTag: 'History · Harappan Raw Materials & Trade',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 6)',
    examTagEn: 'CTET SST High-Level · History (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'हड़प्पा सभ्यता के शिल्पकारों द्वारा आयातित कच्चे माल को उनके प्रमुख प्राप्ति-स्थलों से सुमेलित कीजिए:\n(a) ताँबा (Copper) — (i) वर्तमान कर्नाटक\n(b) टिन (Tin) — (ii) वर्तमान राजस्थान और ओमान\n(c) सोना (Gold) — (iii) वर्तमान अफगानिस्तान और ईरान\n(d) बहुमूल्य पत्थर (Precious Stones) — (iv) वर्तमान गुजरात, ईरान और अफगानिस्तान\nसही कूट चुनें:',
    questionEn:
      'Match the raw materials procured by Harappan craftspersons with their primary source regions:\n(a) Copper — (i) Present-day Karnataka\n(b) Tin — (ii) Present-day Rajasthan and Oman\n(c) Gold — (iii) Present-day Afghanistan and Iran\n(d) Precious Stones — (iv) Present-day Gujarat, Iran, and Afghanistan\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-iii, c-i, d-iv',
      'a-iii, b-ii, c-i, d-iv',
      'a-ii, b-iv, c-i, d-iii',
      'a-i, b-iii, c-ii, d-iv',
    ],
    optionsEn: [
      'a-ii, b-iii, c-i, d-iv',
      'a-iii, b-ii, c-i, d-iv',
      'a-ii, b-iv, c-i, d-iii',
      'a-i, b-iii, c-ii, d-iv',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 3 (आरंभिक नगर)। हड़प्पावासी ताँबा राजस्थान व पश्चिम एशियाई देश ओमान से, काँसा बनाने हेतु टिन अफगानिस्तान व ईरान से, सोना कर्नाटक से तथा बहुमूल्य पत्थर गुजरात, ईरान व अफगानिस्तान से मँगाते थे।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 3 (In the Earliest Cities). Copper came from Rajasthan & Oman, Tin from Afghanistan & Iran, Gold from Karnataka, and Precious Stones from Gujarat, Iran & Afghanistan.',
  },
  {
    id: 'adv_sst_hist_02',
    sectionId: 'sst',
    topicTag: 'History · Mahajanapadas Taxation System',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 6)',
    examTagEn: 'CTET SST High-Level · History (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'लगभग 2500 वर्ष पूर्व महाजनपदों की कर-प्रणाली के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\nI. फसलों पर लगाया जाने वाला नियमित कर "भाग" (Bhaga) कहलाता था, जो उपज का 1/6वाँ हिस्सा होता था।\nII. कारीगरों पर कर श्रम के रूप में लगाया जाता था, जैसे बुनकर या लोहार को महीने में एक दिन राजा के लिए काम करना पड़ता था।\nIII. आखेटकों तथा संग्राहकों को करों से पूर्णतः मुक्त रखा गया था और वे राजा को कुछ नहीं देते थे।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the following statements regarding the taxation system of the Mahajanapadas (~2500 years ago):\nI. The regular tax on crops was called "Bhaga", fixed at 1/6th of the produce.\nII. Taxes on craftspersons could be in the form of labour, such as a weaver or smith working one day a month for the king.\nIII. Hunters and gatherers were completely exempt and paid nothing to the raja.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 5 (राज्य, राजा और एक प्राचीन गणराज्य)। फसलों पर 1/6 भाग और कारीगरों पर मासिक श्रम-कर सही हैं (I व II)। कथन III गलत है क्योंकि आखेटकों व संग्राहकों को जंगल से प्राप्त वस्तुएँ राजा को देनी होती थीं।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 5. Statements I and II are accurate, while III is false because hunters and gatherers had to provide forest produce to the raja.',
  },
  {
    id: 'adv_sst_hist_03',
    sectionId: 'sst',
    topicTag: 'History · Ashoka’s Dhamma',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 6)',
    examTagEn: 'CTET SST High-Level · History (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'अभिकथन (A): सम्राट अशोक के "धम्म" में किसी देवता की पूजा अथवा किसी कर्मकांड या बलि की आवश्यकता नहीं थी।\nकारण (R): अशोक ने अपने साम्राज्य के विभिन्न धर्मों व समुदायों के बीच सामाजिक सौहार्द और नैतिक कर्तव्य के प्रसार हेतु "धम्म महामात्त" नामक अधिकारियों की नियुक्ति की।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): Emperor Ashoka’s "Dhamma" did not involve the worship of a god or the performance of a sacrifice.\nReason (R): Ashoka appointed officials called "Dhamma Mahamattas" to spread moral duty and social harmony across diverse religious groups in his empire.\nChoose the correct option:',
    optionsHi: [
      '(A) और (R) दोनों सही हैं और (R), (A) की सही व्याख्या करता है।',
      '(A) और (R) दोनों सही हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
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
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 7 (अशोक: एक अनोखा सम्राट जिसने युद्ध का त्याग किया)। अशोक का धम्म एक नैतिक व सामाजिक आचार संहिता थी जिसमें किसी विशेष देवता की पूजा या यज्ञ नहीं था, बल्कि विभिन्न धर्मों के आदर और सहिष्णुता हेतु धम्म महामात्त नियुक्त किए गए थे।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 7. Ashoka’s Dhamma was an ethical code rather than ritual worship, promoted by Dhamma Mahamattas to resolve sectarian conflicts across the empire.',
  },
  {
    id: 'adv_sst_hist_04',
    sectionId: 'sst',
    topicTag: 'History · Sangam Age & Muvendar',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 6)',
    examTagEn: 'CTET SST High-Level · History (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'संगम साहित्य में वर्णित "मुवेन्दार" (तीन मुखिया शासक परिवारों) के विषय में निम्नलिखित कथनों पर विचार कीजिए:\nI. इसमें चोल, चेर और पांड्य शासक परिवार शामिल थे जो लगभग 2300 वर्ष पूर्व दक्षिण भारत में शक्तिशाली हुए।\nII. चोलों का तटीय पत्तन पुहार (कावेरीपट्टिनम) और पांड्यों की राजधानी मदुरै प्रमुख सत्ता केंद्र थे।\nIII. ये मुखिया किसानों से नियमित भारी नकद कर वसूलते थे और उपहार लेने से मना करते थे।\nकौन-सा/से कथन सही है/हैं?',
    questionEn:
      'Consider the statements about the "Muvendar" (three ruling chiefs) mentioned in Sangam poems:\nI. They referred to the Cholas, Cheras, and Pandyas who became powerful in South India around 2300 years ago.\nII. Puhar (Kaveripattinam) of the Cholas and Madurai of the Pandyas were key centres of power.\nIII. These chiefs collected regular heavy cash taxes and refused customary gifts.\nWhich statement(s) is/are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 9 (व्यापारी, राजा और तीर्थयात्री)। मुवेन्दार (चोल, चेर, पांड्य) नियमित कर के बजाय लोगों से उपहारों की माँग करते थे और सैन्य अभियानों से प्राप्त धन का एक भाग कवियों व समर्थकों में बाँटते थे। अतः III गलत है।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 9. The Muvendar did not collect regular taxes; instead they demanded and received gifts and distributed tribute among supporters and poets (III is false).',
  },
  {
    id: 'adv_sst_hist_05',
    sectionId: 'sst',
    topicTag: 'History · Samudragupta’s Prashasti (Harishena)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 6)',
    examTagEn: 'CTET SST High-Level · History (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'हरिषेण द्वारा रचित इलाहाबाद स्तंभ प्रशस्ति के अनुसार, समुद्रगुप्त ने "आर्यावर्त" के नौ शासकों और "दक्षिणापथ" के बारह शासकों के प्रति क्रमशः कौन-सी भिन्न नीतियाँ अपनाईं?',
    questionEn:
      'According to Harishena’s Allahabad Pillar Prashasti, what contrasting policies did Samudragupta adopt toward the nine rulers of "Aryavarta" versus the twelve rulers of "Dakshinapatha"?',
    optionsHi: [
      'आर्यावर्त के राज्य साम्राज्य में मिलाए गए, पर दक्षिणापथ के शासक हार मानकर पुनः शासक बने।',
      'दक्षिणापथ के सभी राज्य सीधे मिलाए गए और आर्यावर्त के शासकों को पूर्णतः स्वतंत्र छोड़ दिया गया।',
      'दोनों क्षेत्रों के शासकों से केवल वैवाहिक संबंध बनाए गए और कोई सैन्य अभियान नहीं किया गया।',
      'दोनों क्षेत्रों के सभी राजतंत्र समाप्त कर वहाँ प्रत्यक्ष गणसंघ प्रणाली लागू कर दी गई।',
    ],
    optionsEn: [
      'Aryavarta kingdoms were annexed directly, whereas defeated Dakshinapatha rulers ruled again.',
      'Dakshinapatha kingdoms were annexed directly while Aryavarta rulers were left autonomous.',
      'Only matrimonial alliances were formed across both regions without any military campaigns.',
      'All monarchies in both regions were abolished to establish direct gana-sangha republics.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 10 (नए साम्राज्य और राज्य)। हरिषेण की प्रशस्ति में चार श्रेणियों का उल्लेख है: आर्यावर्त के 9 शासकों के राज्य सीधे मिला लिए गए, जबकि दूर स्थित दक्षिणापथ के 12 शासकों ने समर्पण किया और समुद्रगुप्त ने उन्हें फिर से शासन की अनुमति दी।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 10 (New Empires and Kingdoms). Samudragupta annexed Aryavarta directly, while allowing defeated Dakshinapatha rulers to rule again as subordinates.',
  },
  {
    id: 'adv_sst_hist_06',
    sectionId: 'sst',
    topicTag: 'History · Chola Administration & Uttaramerur Inscription',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 7)',
    examTagEn: 'CTET SST High-Level · History (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'तमिलनाडु के चिंगलपुट जिले से प्राप्त चोलकालीन "उत्तरमेरुर अभिलेख" के अनुसार "सभा" की समितियों का सदस्य बनने के लिए निम्नलिखित में से कौन-सी शर्तें अनिवार्य थीं?\nI. इच्छुक व्यक्ति ऐसी भूमि का स्वामी होना चाहिए जहाँ से भू-राजस्व वसूला जाता है और उसका अपना घर होना चाहिए।\nII. उसकी आयु 35 से 70 वर्ष के बीच होनी चाहिए और उसे वेदों का ज्ञान होना चाहिए।\nIII. जो व्यक्ति पिछले तीन वर्षों में किसी समिति का सदस्य रहा हो, वह तुरंत दोबारा उसी समिति का सदस्य बन सकता था।\nसही विकल्प चुनें:',
    questionEn:
      'According to the Chola-era Uttaramerur inscription (Chingleput, Tamil Nadu), which conditions were mandatory to become a member of a Sabha committee?\nI. Candidates had to own land from which land revenue was collected and possess their own home.\nII. They had to be between 35 and 70 years of age and have knowledge of the Vedas.\nIII. Anyone who had been a member of any committee in the last three years could immediately rejoin the same committee.\nChoose the correct option:',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारे अतीत-II, अध्याय 2 (नए राजा और उनके राज्य)। उत्तरमेरुर अभिलेख के अनुसार भूमि-स्वामित्व, अपना घर, 35–70 वर्ष आयु, वेद-ज्ञान और हिसाब-किताब जमा करना अनिवार्य था। पिछले तीन वर्षों में किसी समिति का सदस्य रहा व्यक्ति किसी अन्य समिति का सदस्य नहीं बन सकता था (III गलत है)।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Pasts-II, Ch. 2. Statements I and II match the Uttaramerur criteria; III is false because prior members within the last three years were barred from joining another committee.',
  },
  {
    id: 'adv_sst_hist_07',
    sectionId: 'sst',
    topicTag: 'History · Delhi Sultanate Iqta System',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 7)',
    examTagEn: 'CTET SST High-Level · History (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'अभिकथन (A): अलाउद्दीन ख़लजी और मुहम्मद तुगलक के शासनकाल में मुक्तियों (इक्तादारों) के पद को वंश-परंपरागत नहीं बनाया गया और उन्हें थोड़े-थोड़े समय बाद स्थानांतरित किया जाता था।\nकारण (R): सुल्तान चाहते थे कि मुक्ति केवल राज्य द्वारा निर्धारित कर ही वसूलें और तय संख्या में सैनिक रखें तथा स्थानीय स्तर पर स्वतंत्र शक्ति न बन सकें।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): Under Alauddin Khalji and Muhammad Tughluq, the office of the Muqti (Iqtadar) was kept non-inheritable and Iqtas were assigned for short periods before transfer.\nReason (R): Sultans wanted to ensure Muqtis collected only state-prescribed taxes, maintained the required number of soldiers, and did not entrench independent local power.\nChoose the correct option:',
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
      'संदर्भ: NCERT कक्षा 7, हमारे अतीत-II, अध्याय 3 (दिल्ली के सुल्तान)। मुक्तियों पर कठोर नियंत्रण रखने हेतु लेखा-अधिकारी नियुक्त किए जाते थे और उनके इक्ता को गैर-वंशानुगत व अल्पकालिक रखा जाता था।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Pasts-II, Ch. 3 (The Delhi Sultans). Non-inheritable, short-term Iqtas and state accountants prevented Muqtis from abusing revenue or defying the Sultan.',
  },
  {
    id: 'adv_sst_hist_08',
    sectionId: 'sst',
    topicTag: 'History · Mughal Mansabdari & Zabt System',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 7)',
    examTagEn: 'CTET SST High-Level · History (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'मुगल प्रशासन की "मनसबदारी" और "ज़ब्त" व्यवस्था के विषय में निम्नलिखित कथनों पर विचार कीजिए:\nI. "ज़ात" (Zat) की संख्या जितनी अधिक होती थी, दरबार में अभिजात की प्रतिष्ठा और उसका वेतन उतना ही अधिक होता था।\nII. अकबर के राजस्व मंत्री टोडरमल ने 10 वर्ष (1570–1580) की कालावधि के लिए कृषि पैदावार और कीमतों का सर्वेक्षण करके "ज़ब्त" व्यवस्था लागू की।\nIII. ज़ब्त व्यवस्था गुजरात और बंगाल जैसे प्रांतों में सर्वाधिक सफलतापूर्वक लागू की गई थी।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the following statements regarding the Mughal "Mansabdari" and "Zabt" systems:\nI. The higher the "Zat" rank, the more prestigious the noble’s position in court and the larger his salary.\nII. Akbar’s revenue minister Todar Mal carried out a careful 10-year survey (1570–1580) of crop yields and prices to introduce the "Zabt" system.\nIII. The Zabt system was implemented most successfully in provinces like Gujarat and Bengal.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारे अतीत-II, अध्याय 4 (मुगल साम्राज्य)। कथन I और II पूर्णतः सही हैं। कथन III गलत है क्योंकि NCERT स्पष्ट बताता है कि गुजरात और बंगाल जैसे प्रांतों में भूमि का सटीक सर्वेक्षण संभव नहीं था, इसलिए वहाँ ज़ब्त व्यवस्था लागू नहीं हो सकी।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Pasts-II, Ch. 4 (The Mughal Empire). I and II are true; III is false because Zabt was NOT feasible in provinces such as Gujarat and Bengal.',
  },
  {
    id: 'adv_sst_hist_09',
    sectionId: 'sst',
    topicTag: 'History · Bhakti & Sufi Traditions',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 7)',
    examTagEn: 'CTET SST High-Level · History (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'मध्यकालीन भक्ति एवं सूफी दार्शनिकों/संतों को उनके सिद्धांत या परंपरा से सुमेलित कीजिए:\n(a) शंकर (8वीं सदी, केरल) — (i) विशिष्टाद्वैत (आत्मा परमात्मा से जुड़कर भी अपनी अलग सत्ता रखती है)\n(b) रामानुज (11वीं सदी, तमिलनाडु) — (ii) वीरशैव आंदोलन (जाति व नारी असमानता के विरुद्ध वचन)\n(c) बसवन्ना (12वीं सदी, कर्नाटक) — (iii) अद्वैतवाद (जीवात्मा और परमात्मा एक ही हैं)\n(d) ख्वाजा मुईनुद्दीन चिश्ती — (iv) अजमेर में चिश्ती सिलसिला एवं खानकाह परंपरा\nसही कूट चुनें:',
    questionEn:
      'Match medieval Bhakti and Sufi thinkers/saints with their philosophy or tradition:\n(a) Shankara (8th c., Kerala) — (i) Vishishtadvaita (soul remains distinct even when united with Supreme God)\n(b) Ramanuja (11th c., Tamil Nadu) — (ii) Virashaiva movement (Vachanas against caste and gender inequality)\n(c) Basavanna (12th c., Karnataka) — (iii) Advaita (oneness of individual soul and Supreme God)\n(d) Khwaja Muinuddin Chishti — (iv) Chishti Silsila and Khanqah tradition at Ajmer\nSelect the correct code:',
    optionsHi: [
      'a-iii, b-i, c-ii, d-iv',
      'a-i, b-iii, c-ii, d-iv',
      'a-iii, b-ii, c-i, d-iv',
      'a-iv, b-i, c-ii, d-iii',
    ],
    optionsEn: [
      'a-iii, b-i, c-ii, d-iv',
      'a-i, b-iii, c-ii, d-iv',
      'a-iii, b-ii, c-i, d-iv',
      'a-iv, b-i, c-ii, d-iii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारे अतीत-II, अध्याय 6 (ईश्वर से अनुराग)। शंकर—अद्वैतवाद (iii), रामानुज—विशिष्टाद्वैत (i), बसवन्ना (अल्लामा प्रभु व अक्कमहादेवी के साथ)—वीरशैव आंदोलन (ii), तथा ख्वाजा मुईनुद्दीन चिश्ती—अजमेर चिश्ती सिलसिला (iv)।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Pasts-II, Ch. 6 (Devotional Paths to the Divine). Shankara -> (iii), Ramanuja -> (i), Basavanna -> (ii), Khwaja Muinuddin Chishti -> (iv).',
  },
  {
    id: 'adv_sst_hist_10',
    sectionId: 'sst',
    topicTag: 'History · 18th Century Successor States',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 7)',
    examTagEn: 'CTET SST High-Level · History (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      '18वीं शताब्दी में हैदराबाद (निज़ाम-उल-मुल्क आसफ़ जाह), अवध (बुरहान-उल-मुल्क सआदत ख़ान) और बंगाल (मुर्शिद कुली ख़ान) के शासकों की प्रशासनिक नीतियों में कौन-सी महत्वपूर्ण समानता थी?',
    questionEn:
      'What key administrative similarity was shared by the 18th-century rulers of Hyderabad (Asaf Jah), Awadh (Burhan-ul-Mulk Sa’adat Khan), and Bengal (Murshid Quli Khan)?',
    optionsHi: [
      'तीनों ने जागीरदारी पर संदेह किया, मुगल प्रभाव घटाया और राजस्व हेतु इज़ारेदारी अपनाई।',
      'तीनों ने औपचारिक रूप से मुगल बादशाह से संबंध तोड़कर ब्रिटिश कंपनी से विलय कर लिया।',
      'तीनों ने राज्य की संपूर्ण भूमि किसानों को निःशुल्क बाँटकर सभी भूमि-कर समाप्त कर दिए।',
      'तीनों ने केवल विदेशी यूरोपीय अधिकारियों को ही अपना मुख्य दीवान और सूबेदार नियुक्त किया।',
    ],
    optionsEn: [
      'All three distrusted Jagirdars, curtailed Mughal control, and leaned on revenue farming.',
      'All three formally severed ties with the Mughal emperor and merged with the British Company.',
      'All three abolished all land taxes and distributed all state agricultural land free to peasants.',
      'All three appointed exclusively European military officers as their chief Diwans and Subadars.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारे अतीत-II, अध्याय 8/10 (अठारहवीं शताब्दी में नए राजनीतिक गठन)। अवध, बंगाल व हैदराबाद पुराने मुगल प्रांत थे जिन्होंने औपचारिक संबंध तोड़े बिना मुगल जागीरदारों की संख्या घटाई और राजस्व वसूली हेतु इज़ारेदारों व महाजनों/साहूकारों के साथ नए संबंध बनाए।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Pasts-II, Ch. 8/10 (Eighteenth-Century Political Formations). All three states curtailed inherited Jagirdars and leaned on revenue farmers (Ijaradars) and bankers.',
  },
  {
    id: 'adv_sst_hist_11',
    sectionId: 'sst',
    topicTag: 'History · British Land Revenue Systems',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 8)',
    examTagEn: 'CTET SST High-Level · History (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'औपनिवेशिक भारत की तीन प्रमुख भू-राजस्व व्यवस्थाओं को उनकी विशिष्ट विशेषता से सुमेलित कीजिए:\n(a) स्थायी बंदोबस्त (1793, कॉर्नवालिस) — (i) दक्षिण भारत में सीधे किसानों (रैयतों) के साथ राजस्व समझौता\n(b) महालवाड़ी व्यवस्था (1822, होल्ट मैकेंज़ी) — (ii) बंगाल में जमींदारों को स्थायी राजस्व संग्रहकर्ता बनाना, राशि भविष्य में न बढ़ाना\n(c) रैयतवाड़ी / मुनरो व्यवस्था (रीड व मुनरो) — (iii) उत्तर-पश्चिमी प्रांतों में पूरे गाँव (महाल) का संयुक्त राजस्व आकलन व समय-समय पर संशोधन\nसही कूट चुनें:',
    questionEn:
      'Match the three major colonial land revenue systems with their distinguishing feature:\n(a) Permanent Settlement (1793, Cornwallis) — (i) Direct settlement with cultivators (ryots) in South India\n(b) Mahalwari Settlement (1822, Holt Mackenzie) — (ii) Recognizing zamindars in Bengal with a permanently fixed revenue demand\n(c) Ryotwari / Munro System (Read & Munro) — (iii) Collective village (mahal) assessment in North-Western Provinces with periodic revisions\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-iii, c-i',
      'a-iii, b-ii, c-i',
      'a-ii, b-i, c-iii',
      'a-i, b-iii, c-ii',
    ],
    optionsEn: [
      'a-ii, b-iii, c-i',
      'a-iii, b-ii, c-i',
      'a-ii, b-i, c-iii',
      'a-i, b-iii, c-ii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 3 (ग्रामीण क्षेत्र पर शासन चलाना)। स्थायी बंदोबस्त (1793) में जमींदारों से स्थायी राशि तय थी (ii); महालवाड़ी (1822) में गाँव के मुखिया द्वारा समय-समय पर संशोधित राजस्व जमा होता था (iii); मुनरो/रैयतवाड़ी में दक्षिण भारत के किसानों से सीधा समझौता था (i)।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 3 (Ruling the Countryside). Permanent Settlement = (ii), Mahalwari = (iii), Ryotwari/Munro = (i).',
  },
  {
    id: 'adv_sst_hist_12',
    sectionId: 'sst',
    topicTag: 'History · Tribal Movements & Birsa Munda',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 8)',
    examTagEn: 'CTET SST High-Level · History (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'बिरसा मुंडा के आंदोलन (1895–1900) और इसके ऐतिहासिक महत्व के बारे में निम्नलिखित कथनों पर विचार कीजिए:\nI. बिरसा ने "दिकूओं" (बाहरी साहूकारों, जमींदारों व यूरोपीय अधिकारियों) के शोषण के विरुद्ध "मुंडा राज" और "सतयुग" की पुनर्स्थापना का आह्वान किया।\nII. इस आंदोलन ने औपनिवेशिक सरकार को ऐसे कानून बनाने के लिए विवश किया जिनसे आदिवासी भूमि को आसानी से गैर-आदिवासियों द्वारा न छीना जा सके।\nIII. बिरसा आंदोलन ने सिद्ध किया कि आदिवासी समाज अन्याय के विरोध और अपनी विशिष्ट अभिव्यक्ति की क्षमता रखता है।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the following statements about Birsa Munda’s movement (1895–1900) and its significance:\nI. Birsa called for establishing "Munda Raj" and a golden age free from the exploitation of "Dikus" (outsiders—moneylenders, landlords, colonial officials).\nII. It forced the colonial government to enact laws so that tribal land could not be easily taken over by Dikus.\nIII. It demonstrated that tribal communities had the capacity to protest injustice and express anger in their own idioms.\nWhich statements are correct?',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 4 (आदिवासी, दिकू और एक स्वर्ण युग की कल्पना)। ये तीनों बिंदु बिरसा आंदोलन के उद्देश्य और दो प्रमुख ऐतिहासिक परिणामों (जैसे छोटानागपुर काश्तकारी अधिनियम) को सटीक रूप से दर्शाते हैं।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 4 (Tribals, Dikus and the Vision of a Golden Age). All three statements accurately reflect Birsa’s vision and the movement’s two major historical outcomes.',
  },
  {
    id: 'adv_sst_hist_13',
    sectionId: 'sst',
    topicTag: 'History · Aftermath of 1857 Revolt (1858 Act)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 8)',
    examTagEn: 'CTET SST High-Level · History (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      '1857 के विद्रोह के बाद ब्रिटिश संसद द्वारा 1858 में पारित नए अधिनियम और नीतिगत परिवर्तनों के संदर्भ में निम्नलिखित में से कौन-से कथन सही हैं?\nI. ईस्ट इंडिया कंपनी के सारे अधिकार ब्रिटिश साम्राज्य (ताज) को सौंप दिए गए और भारत के गवर्नर-जनरल को "वायसराय" की पदवी दी गई।\nII. देश के सभी शासकों को भरोसा दिया गया कि भविष्य में कभी उनके भूक्षेत्र पर कब्ज़ा नहीं किया जाएगा और दत्तक पुत्रों को राज्य सौंपने की छूट दी गई।\nIII. सेना में भारतीय सिपाहियों का अनुपात बढ़ाया गया और अवध व बिहार से भर्ती और अधिक तेज कर दी गई।\nसही विकल्प चुनें:',
    questionEn:
      'Which statements are correct regarding the 1858 Act and British policy shifts after the Revolt of 1857?\nI. Powers of the East India Company were transferred to the British Crown and the Governor-General was given the title of "Viceroy".\nII. Ruling chiefs were assured their territories would never be annexed in future and could pass kingdoms to adopted sons.\nIII. The proportion of Indian soldiers in the army was increased and recruitment from Awadh and Bihar was expanded.\nChoose the correct option:',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 5 (जब जनता बग़ावत करती है—1857 और उसके बाद)। कथन I व II सही हैं। कथन III गलत है क्योंकि 1857 के बाद सेना में भारतीय सिपाहियों का अनुपात घटाकर यूरोपीय सिपाहियों का अनुपात बढ़ाया गया और अवध-बिहार-मध्य भारत के बजाय गोरखा, सिख व पठानों से भर्ती बढ़ाई गई।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 5. I and II are true; III is false because the proportion of Indian sepoys was reduced, European troops increased, and recruitment shifted away from Awadh/Bihar toward Gurkhas, Sikhs, and Pathans.',
  },
  {
    id: 'adv_sst_hist_14',
    sectionId: 'sst',
    topicTag: 'History · Women, Caste & Reform Movements',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 8)',
    examTagEn: 'CTET SST High-Level · History (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      '19वीं–20वीं सदी के प्रमुख समाज सुधारकों को उनकी कृति या संगठन से सुमेलित कीजिए:\n(a) ताराबाई शिंदे — (i) "गुलामगिरी" (1873) एवं सत्यशोधक समाज\n(b) ज्योतिराव फुले — (ii) "स्त्रीपुरुषतुलना" (महिलाओं व पुरुषों के बीच सामाजिक असमानता की आलोचना)\n(c) पंडिता रमाबाई — (iii) पुणे में विधवागृह की स्थापना एवं संस्कृत विदुषी\n(d) ई. वी. रामास्वामी नायकर (पेरियार) — (iv) स्वाभिमान आंदोलन (Self-Respect Movement)\nसही कूट चुनें:',
    questionEn:
      'Match the 19th–20th century social reformers with their famous work or organization:\n(a) Tarabai Shinde — (i) "Gulamgiri" (1873) and Satyashodhak Samaj\n(b) Jyotirao Phule — (ii) "Stripurushtulna" (critique of social differences between men and women)\n(c) Pandita Ramabai — (iii) Widows’ Home at Poona and Sanskrit scholar\n(d) E. V. Ramaswamy Naicker (Periyar) — (iv) Self-Respect Movement\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-i, c-iii, d-iv',
      'a-i, b-ii, c-iii, d-iv',
      'a-ii, b-iii, c-i, d-iv',
      'a-iv, b-i, c-iii, d-ii',
    ],
    optionsEn: [
      'a-ii, b-i, c-iii, d-iv',
      'a-i, b-ii, c-iii, d-iv',
      'a-ii, b-iii, c-i, d-iv',
      'a-iv, b-i, c-iii, d-ii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 7/8 (महिलाएँ, जाति एवं सुधार)। ताराबाई शिंदे ने "स्त्रीपुरुषतुलना" लिखी (ii), ज्योतिराव फुले ने 1873 में "गुलामगिरी" लिखी व सत्यशोधक समाज स्थापित किया (i), पंडिता रमाबाई ने पुणे में विधवागृह खोला (iii), और पेरियार ने स्वाभिमान आंदोलन चलाया (iv)।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 7/8 (Women, Caste and Reform). Tarabai Shinde -> (ii), Jyotirao Phule -> (i), Pandita Ramabai -> (iii), Periyar -> (iv).',
  },
  {
    id: 'adv_sst_hist_15',
    sectionId: 'sst',
    topicTag: 'History · Chronology of Indian National Movement',
    languageMode: 'bilingual',
    questionFormat: 'chronology',
    examTagHi: 'CTET SST हाई-लेवल · इतिहास (NCERT 8)',
    examTagEn: 'CTET SST High-Level · History (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تاریخ',
    questionHi:
      'भारतीय राष्ट्रीय आंदोलन की निम्नलिखित घटनाओं को सही कालक्रमानुसार (पहले से बाद के क्रम में) व्यवस्थित कीजिए:\n1. रौलेट सत्याग्रह और जलियाँवाला बाग हत्याकांड\n2. बंगाल विभाजन और स्वदेशी आंदोलन का आरंभ\n3. दांडी मार्च (नमक सत्याग्रह)\n4. लखनऊ समझौता (कांग्रेस व मुस्लिम लीग के बीच)\n5. भारत छोड़ो आंदोलन\nसही क्रम चुनें:',
    questionEn:
      'Arrange the following events of the Indian National Movement in correct chronological order (earliest to latest):\n1. Rowlatt Satyagraha and Jallianwala Bagh Massacre\n2. Partition of Bengal and start of Swadeshi Movement\n3. Dandi March (Salt Satyagraha)\n4. Lucknow Pact (between Congress and Muslim League)\n5. Quit India Movement\nSelect the correct sequence:',
    optionsHi: [
      '2 → 4 → 1 → 3 → 5',
      '2 → 1 → 4 → 3 → 5',
      '4 → 2 → 1 → 3 → 5',
      '2 → 4 → 3 → 1 → 5',
    ],
    optionsEn: [
      '2 → 4 → 1 → 3 → 5',
      '2 → 1 → 4 → 3 → 5',
      '4 → 2 → 1 → 3 → 5',
      '2 → 4 → 3 → 1 → 5',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 8/9 (राष्ट्रीय आंदोलन का संघटन: 1870 के दशक से 1947 तक)। सही कालक्रम: बंगाल विभाजन (1905) → लखनऊ समझौता (1916) → रौलेट सत्याग्रह व जलियाँवाला बाग (1919) → दांडी मार्च (1930) → भारत छोड़ो आंदोलन (1942)।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 8/9. Partition of Bengal (1905) -> Lucknow Pact (1916) -> Rowlatt/Jallianwala (1919) -> Dandi March (1930) -> Quit India (1942).',
  },

  // ======================== GEOGRAPHY (15 Qs: 16–30) ========================
  {
    id: 'adv_sst_geo_16',
    sectionId: 'sst',
    topicTag: 'Geography · Longitude & Local Time Calculation',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 6)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'जब ग्रीनविच (0° देशांतर) पर दोपहर के 12:00 बजे हों, तो उसी क्षण भारत के मानक याम्योत्तर (82°30′ पूर्व) और 30° पश्चिम देशांतर पर स्थित किसी नगर में क्रमशः क्या समय होगा?',
    questionEn:
      'When it is 12:00 noon at Greenwich (0° longitude), what will be the respective times at India’s Standard Meridian (82°30′ E) and a city located at 30° W longitude?',
    optionsHi: [
      '82°30′ पूर्व पर शाम 5:30 बजे तथा 30° पश्चिम पर सुबह 10:00 बजे',
      '82°30′ पूर्व पर सुबह 6:30 बजे तथा 30° पश्चिम पर दोपहर 2:00 बजे',
      '82°30′ पूर्व पर शाम 5:30 बजे तथा 30° पश्चिम पर दोपहर 2:00 बजे',
      '82°30′ पूर्व पर शाम 4:30 बजे तथा 30° पश्चिम पर सुबह 10:00 बजे',
    ],
    optionsEn: [
      '5:30 PM at 82°30′ E and 10:00 AM at 30° W',
      '6:30 AM at 82°30′ E and 2:00 PM at 30° W',
      '5:30 PM at 82°30′ E and 2:00 PM at 30° W',
      '4:30 PM at 82°30′ E and 10:00 AM at 30° W',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, पृथ्वी: हमारा आवास, अध्याय 2 (ग्लोब: अक्षांश एवं देशांतर)। पृथ्वी 15° देशांतर घूमने में 1 घंटा (4 मिनट प्रति 1°) लेती है। पूर्व में समय आगे और पश्चिम में पीछे होता है: 82.5° × 4 = 330 मिनट (+5 घंटे 30 मिनट → शाम 5:30); 30° × 4 = 120 मिनट (−2 घंटे → सुबह 10:00)।',
    wikhyaEn:
      'Ref: NCERT Class 6, The Earth Our Habitat, Ch. 2. Earth rotates 15° per hour (4 min/degree). East is ahead (+5h 30m -> 5:30 PM at 82°30′ E) and West is behind (-2h -> 10:00 AM at 30° W).',
  },
  {
    id: 'adv_sst_geo_17',
    sectionId: 'sst',
    topicTag: 'Geography · Motions of the Earth (Solstices & Equinoxes)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 6)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'पृथ्वी की परिक्रमण गति और ऋतु परिवर्तन के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. 21 जून को उत्तरी गोलार्ध सूर्य की ओर झुका होता है, सूर्य की सीधी किरणें कर्क रेखा पर पड़ती हैं और ऑस्ट्रेलिया में शीत ऋतु होती है।\nII. 21 मार्च और 23 सितंबर को सूर्य की सीधी किरणें विषुवत वृत्त पर पड़ती हैं, जिससे संपूर्ण पृथ्वी पर दिन और रात बराबर होते हैं।\nIII. पृथ्वी पर ऋतु परिवर्तन केवल पृथ्वी के अपने अक्ष पर घूर्णन (Rotation) के कारण होता है।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the following statements regarding Earth’s revolution and change of seasons:\nI. On 21 June, the Northern Hemisphere tilts toward the Sun, rays fall directly on the Tropic of Cancer, and Australia experiences winter.\nII. On 21 March and 23 September, direct rays fall on the Equator, causing equal day and night across the entire Earth.\nIII. Change of seasons occurs solely due to Earth’s rotation on its axis.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, पृथ्वी: हमारा आवास, अध्याय 3 (पृथ्वी की गतियाँ)। घूर्णन (Rotation) से दिन-रात होते हैं, जबकि ऋतु परिवर्तन सूर्य के चारों ओर परिक्रमण (Revolution) व अक्षीय झुकाव (66.5° कक्षीय तल से) के कारण होता है। अतः कथन III गलत और I व II सही हैं।',
    wikhyaEn:
      'Ref: NCERT Class 6, The Earth Our Habitat, Ch. 3 (Motions of the Earth). Seasons are caused by revolution and axial tilt, not rotation alone (III is false; I & II are true).',
  },
  {
    id: 'adv_sst_geo_18',
    sectionId: 'sst',
    topicTag: 'Geography · Large-Scale vs Small-Scale Maps',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 6)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'अभिकथन (A): किसी गाँव या मोहल्ले का विस्तृत मानचित्र (जहाँ 5 सेमी = 500 मीटर हो) "बड़े पैमाने वाला मानचित्र" (Large-scale Map) कहलाता है।\nकारण (R): बड़े पैमाने वाले मानचित्र छोटे क्षेत्र को विस्तार से दिखाते हैं और छोटे पैमाने वाले (महाद्वीप/देश के) मानचित्रों की तुलना में अधिक सूक्ष्म जानकारी देते हैं।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): A detailed map of a village or town (where 5 cm = 500 metres) is called a "Large-scale Map".\nReason (R): Large-scale maps represent a small area in detail and provide far more specific information than small-scale maps of countries or continents.\nChoose the correct option:',
    optionsHi: [
      '(A) और (R) दोनों सही हैं और (R), (A) की सही व्याख्या करता है।',
      '(A) और (R) दोनों सही हैं, किंतु (R), (A) की सही व्याख्या नहीं है।',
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
      'संदर्भ: NCERT कक्षा 6, पृथ्वी: हमारा आवास, अध्याय 4 (मानचित्र)। छात्र प्रायः "बड़े पैमाने" को बड़े भूभाग से भ्रमित कर देते हैं; वास्तव में 1/10,000 (गाँव का नक्शा) भिन्न रूप में 1/10,000,000 (विश्व मानचित्र) से बड़ा पैमाना है और अधिक विवरण दिखाता है।',
    wikhyaEn:
      'Ref: NCERT Class 6, The Earth Our Habitat, Ch. 4 (Maps). A village map uses a larger representative fraction (5 cm = 500 m) than a world map, thus showing a small area in greater detail.',
  },
  {
    id: 'adv_sst_geo_19',
    sectionId: 'sst',
    topicTag: 'Geography · Major Domains of the Earth',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 6)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'पृथ्वी के प्रमुख परिमंडलों से जुड़े भौगोलिक लक्षणों को सही महाद्वीप या महासागर से सुमेलित कीजिए:\n(a) कर्क, विषुवत और मकर — तीनों प्रमुख रेखाएँ गुजरती हैं — (i) दक्षिण अमेरिका\n(b) विश्व की सबसे लंबी पर्वत श्रृंखला "एंडीज़" और अमेज़न नदी — (ii) अफ्रीका\n(c) "S" आकार का और व्यापार की दृष्टि से सबसे व्यस्त महासागर — (iii) आर्कटिक महासागर\n(d) बेरिंग जलसंधि द्वारा प्रशांत महासागर से जुड़ा महासागर — (iv) अटलांटिक महासागर\nसही कूट चुनें:',
    questionEn:
      'Match these geographical features with the correct continent or ocean:\n(a) Crossed by all three lines: Equator, Tropic of Cancer & Capricorn — (i) South America\n(b) Home to the world’s longest mountain range (Andes) & Amazon river — (ii) Africa\n(c) "S"-shaped ocean, busiest for international commerce — (iii) Arctic Ocean\n(d) Connected to the Pacific Ocean via the narrow Bering Strait — (iv) Atlantic Ocean\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-i, c-iv, d-iii',
      'a-i, b-ii, c-iv, d-iii',
      'a-ii, b-i, c-iii, d-iv',
      'a-ii, b-iv, c-i, d-iii',
    ],
    optionsEn: [
      'a-ii, b-i, c-iv, d-iii',
      'a-i, b-ii, c-iv, d-iii',
      'a-ii, b-i, c-iii, d-iv',
      'a-ii, b-iv, c-i, d-iii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, पृथ्वी: हमारा आवास, अध्याय 5 (पृथ्वी के प्रमुख परिमंडल)। अफ्रीका एकमात्र महाद्वीप है जिससे तीनों रेखाएँ गुजरती हैं (ii); एंडीज़ व अमेज़न दक्षिण अमेरिका में (i); अटलांटिक "S" आकार का व दंतुरित तटरेखा के कारण सबसे व्यस्त है (iv); आर्कटिक बेरिंग जलसंधि से प्रशांत से जुड़ता है (iii)।',
    wikhyaEn:
      'Ref: NCERT Class 6, The Earth Our Habitat, Ch. 5 (Major Domains of the Earth). Africa -> (ii), South America -> (i), Atlantic Ocean -> (iv), Arctic Ocean -> (iii).',
  },
  {
    id: 'adv_sst_geo_20',
    sectionId: 'sst',
    topicTag: 'Geography · Earth’s Interior & Rock Cycle',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 7)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'पृथ्वी की आंतरिक संरचना और शैल चक्र (Rock Cycle) के विषय में निम्नलिखित कथनों पर विचार कीजिए:\nI. महाद्वीपीय पर्पटी मुख्यतः सिलिका और ऐलुमिना (Sial) की बनी है, जबकि महासागरीय पर्पटी सिलिका व मैग्नीशियम (Sima) की बनी है।\nII. जब द्रवित मैग्मा भूपर्पटी के अंदर गहराई में धीरे-धीरे ठंडा होता है, तो बड़े दानों वाला अंतर्भेदी आग्नेय शैल (जैसे ग्रेनाइट) बनता है।\nIII. उच्च ताप एवं दाब के कारण चूना पत्थर "स्लेट" में और चिकनी मिट्टी "संगमरमर" में परिवर्तित होती है।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding Earth’s interior and the Rock Cycle:\nI. Continental crust is mainly composed of silica and alumina (Sial), while oceanic crust consists primarily of silica and magnesium (Sima).\nII. When molten magma cools slowly deep inside the crust, large-grained intrusive igneous rocks (like granite) are formed.\nIII. Under great heat and pressure, limestone changes into slate and clay changes into marble.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 2 (हमारी पृथ्वी के अंदर)। कथन I और II बिल्कुल सही हैं। कथन III में जोड़ा उलटा दिया गया है: वास्तव में चिकनी मिट्टी "स्लेट" में और चूना पत्थर "संगमरमर" (Marble) में परिवर्तित होता है।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 2 (Inside Our Earth). I and II are accurate; III reverses the pairs (clay turns into slate and limestone turns into marble).',
  },
  {
    id: 'adv_sst_geo_21',
    sectionId: 'sst',
    topicTag: 'Geography · Exogenic Forces & Landforms',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 7)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'निम्नलिखित स्थलाकृतियों को उनके निर्माणकारी बहिर्जनित बल (Agent of Erosion/Deposition) से सुमेलित कीजिए:\n(a) चापझील (Ox-bow Lake) व तटबंध (Levees) — (i) हिमनद (Glacier)\n(b) छत्रक शैल (Mushroom Rocks) व लोएस — (ii) समुद्री तरंगें (Sea Waves)\n(c) स्टैक (Stacks) व समुद्री भृगु (Sea Cliff) — (iii) नदी (River)\n(d) हिमोढ़ (Moraines) — (iv) पवन (Wind)\nसही कूट चुनें:',
    questionEn:
      'Match the landforms with the exogenic agent that creates them:\n(a) Ox-bow lake and levees — (i) Glacier\n(b) Mushroom rocks and loess — (ii) Sea waves\n(c) Sea stacks and sea cliffs — (iii) River\n(d) Glacial moraines — (iv) Wind\nSelect the correct code:',
    optionsHi: [
      'a-iii, b-iv, c-ii, d-i',
      'a-iii, b-ii, c-iv, d-i',
      'a-iv, b-iii, c-ii, d-i',
      'a-i, b-iv, c-ii, d-iii',
    ],
    optionsEn: [
      'a-iii, b-iv, c-ii, d-i',
      'a-iii, b-ii, c-iv, d-i',
      'a-iv, b-iii, c-ii, d-i',
      'a-i, b-iv, c-ii, d-iii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 3 (हमारी बदलती पृथ्वी)। चापझील व तटबंध—नदी (iii), छत्रक शैल व लोएस—पवन (iv), स्टैक व समुद्री भृगु—समुद्री तरंगें (ii), और हिमोढ़—हिमनद (i)।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 3 (Our Changing Earth). Ox-bow lake/levees -> River, Mushroom rocks/loess -> Wind, Stacks -> Sea waves, Moraines -> Glacier.',
  },
  {
    id: 'adv_sst_geo_22',
    sectionId: 'sst',
    topicTag: 'Geography · Layers of Atmosphere',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 7)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'वायुमंडल की परतों को उनकी विशिष्ट परिघटना से सुमेलित कीजिए:\n(a) क्षोभमंडल (Troposphere) — (i) अंतरिक्ष से प्रवेश करने वाले उल्कापिंड इस परत में जल जाते हैं\n(b) समतापमंडल (Stratosphere) — (ii) वर्षा, कोहरा और ओलावर्षण जैसी लगभग सभी मौसमी घटनाएँ\n(c) मध्यमंडल (Mesosphere) — (iii) आयनमंडल इसका भाग है जो रेडियो तरंगों को पृथ्वी पर परावर्तित करता है\n(d) बाह्य वायुमंडल (Thermosphere) — (iv) बादलों से लगभग मुक्त, हवाई जहाज उड़ाने हेतु आदर्श व ओज़ोन परत\nसही कूट चुनें:',
    questionEn:
      'Match the layers of the atmosphere with their defining phenomenon:\n(a) Troposphere — (i) Meteorites entering from space burn up in this layer\n(b) Stratosphere — (ii) Almost all weather phenomena like rainfall, fog, and hailstorm\n(c) Mesosphere — (iii) Contains the ionosphere which reflects radio waves back to Earth\n(d) Thermosphere — (iv) Almost free from clouds, ideal for aeroplanes, and contains ozone layer\nSelect the correct code:',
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
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 4 (वायु)। क्षोभमंडल (13 किमी औसत)—मौसमी घटनाएँ (ii), समतापमंडल (50 किमी)—ओज़ोन व हवाई जहाज (iv), मध्यमंडल (80 किमी)—उल्कापिंड का जलना (i), बाह्य वायुमंडल (80–400 किमी)—आयनमंडल व रेडियो संचार (iii)।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 4 (Air). Troposphere -> (ii), Stratosphere -> (iv), Mesosphere -> (i), Thermosphere -> (iii).',
  },
  {
    id: 'adv_sst_geo_23',
    sectionId: 'sst',
    topicTag: 'Geography · Air Pressure & Wind Systems',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 7)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'अभिकथन (A): अधिक तापमान वाले क्षेत्रों में वायु गर्म होकर ऊपर उठती है, जिससे वहाँ निम्न दाब क्षेत्र बनता है जो बादलयुक्त आकाश और नम मौसम से जुड़ा होता है।\nकारण (R): पवन सदैव उच्च दाब क्षेत्र से निम्न दाब क्षेत्र की ओर बहती है, और कम तापमान वाले क्षेत्रों की ठंडी भारी वायु नीचे बैठकर उच्च दाब व स्वच्छ आकाश बनाती है।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): In areas having higher temperature, air gets heated and rises, creating a low-pressure area associated with cloudy skies and wet weather.\nReason (R): Wind always blows from high-pressure areas to low-pressure areas, and cold heavy air in low-temperature areas sinks to create high pressure and clear sunny skies.\nChoose the correct option:',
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
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 4 (वायु — वायुदाब व पवन)। उच्च तापमान से निम्न दाब (बादल व नम मौसम) और निम्न तापमान से उच्च दाब (स्वच्छ व स्पष्ट आकाश) बनता है, तथा दाब प्रवणता के कारण पवन उच्च से निम्न दाब की ओर चलती है।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 4 (Air). Warm rising air creates low pressure (cloudy/wet), while sinking cold air creates high pressure (clear skies) and drives winds from high to low pressure.',
  },
  {
    id: 'adv_sst_geo_24',
    sectionId: 'sst',
    topicTag: 'Geography · Ocean Currents & Tides',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 7)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'महासागरीय धाराओं और ज्वार-भाटा के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. पूर्णिमा और अमावस्या के दिनों में सूर्य, चंद्रमा व पृथ्वी एक सीध में होते हैं, जिससे "बृहत् ज्वार" (Spring Tides) आता है।\nII. जहाँ गर्म और ठंडी महासागरीय धाराएँ मिलती हैं (जैसे जापान व उत्तरी अमेरिका के पूर्वी तट), वहाँ सर्वोत्तम मत्स्यन क्षेत्र बनते हैं, पर कोहरे के कारण नौसंचालन कठिन होता है।\nIII. लैब्राडोर एक गर्म महासागरीय धारा है, जबकि गल्फ स्ट्रीम एक ठंडी धारा है।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding ocean currents and tides:\nI. During full moon and new moon days, the Sun, Moon, and Earth align in the same line, causing the highest "Spring Tides".\nII. Areas where warm and cold currents meet (like seas around Japan and eastern North America) provide the best fishing grounds, though foggy weather hinders navigation.\nIII. The Labrador Ocean current is a warm current, whereas the Gulf Stream is a cold current.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 5 (जल)। कथन I और II पूर्णतः सही हैं। कथन III गलत है क्योंकि लैब्राडोर एक ठंडी (शीत) धारा है और गल्फ स्ट्रीम एक गर्म महासागरीय धारा है।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 5 (Water). I and II are true; III reverses them—Labrador is a cold current and Gulf Stream is a warm current.',
  },
  {
    id: 'adv_sst_geo_25',
    sectionId: 'sst',
    topicTag: 'Geography · Natural Vegetation & Biomes',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 7)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'निम्नलिखित विशेषताओं के आधार पर प्राकृतिक वनस्पति प्रदेश की पहचान कीजिए:\n• यह महाद्वीपों के पश्चिमी एवं दक्षिण-पश्चिमी किनारों (जैसे कैलिफ़ोर्निया, दक्षिण-पश्चिमी अफ्रीका व भूमध्य सागर के तट) पर पाया जाता है।\n• यहाँ गर्म शुष्क ग्रीष्मकाल और वर्षा वाली मृदु शीत ऋतु होती है।\n• संतरा, अंजीर, जैतून व अंगूर जैसे नींबू-वंश (Citrus) फलों की खेती के कारण इसे "विश्व का फलोद्यान" कहा जाता है।',
    questionEn:
      'Identify the natural vegetation region from these characteristics:\n• Found on the west and south-west margins of continents (California, south-west Africa, Mediterranean coast).\n• Marked by hot dry summers and mild rainy winters.\n• Known as the "Orchards of the World" for citrus fruits like oranges, figs, olives, and grapes.',
    optionsHi: [
      'भूमध्यसागरीय रसदार वनस्पति प्रदेश',
      'उच्च अक्षांशीय शंकुधारी टैगा वन',
      'उष्णकटिबंधीय घने सदाबहार वन',
      'मध्य अक्षांशीय शीतोष्ण पर्णपाती वन',
    ],
    optionsEn: [
      'Mediterranean Citrus Vegetation',
      'Northern Coniferous Taiga Forests',
      'Tropical Dense Evergreen Forests',
      'Temperate Broadleaf Deciduous Forests',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 6 (प्राकृतिक वनस्पति एवं वन्य जीवन)। भूमध्यसागरीय प्रदेश में शीतकालीन वर्षा और शुष्क ग्रीष्मकाल के कारण मोटी छाल व मोम-लेपित पत्तियों वाले रसदार फलों के वृक्ष उगते हैं, अतः इसे "विश्व का फलोद्यान" कहा जाता है।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 6. Mediterranean regions have winter rains, dry summers, and rich citrus orchards ("Orchards of the World").',
  },
  {
    id: 'adv_sst_geo_26',
    sectionId: 'sst',
    topicTag: 'Geography · Cold Desert Ladakh',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 7)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'ठंडे रेगिस्तान "लद्दाख" के भौगोलिक व सांस्कृतिक परिदृश्य के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\nI. यह उत्तर में काराकोरम पर्वत श्रेणियों और दक्षिण में ज़ास्कर पर्वत से घिरा है तथा इसके वृष्टिछाया क्षेत्र में होने के कारण वार्षिक वर्षा मात्र 10 सेमी तक होती है।\nII. यहाँ की वायु इतनी विरल होती है कि यदि कोई व्यक्ति धूप में बैठे और पैर छाया में रखे, तो वह एक साथ ऊष्माघात (Sunstroke) और तुषारघात (Frostbite) से ग्रसित हो सकता है।\nIII. लद्दाख में "चिरू" (तिब्बती एंटीलोप) और "विलो" (क्रिकेट बैट की लकड़ी) पाए जाते हैं।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements about the cold desert of Ladakh:\nI. Enclosed by the Karakoram Range in the north and Zanskar Mountains in the south, it lies in the Himalayan rain shadow receiving barely 10 cm of rainfall annually.\nII. The air is so thin that sitting in the sun with feet in the shade can cause both sunstroke and frostbite simultaneously.\nIII. Ladakh is associated with the Chiru (Tibetan antelope) and finest willow wood used for cricket bats.\nWhich statements are correct?',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 9 (रेगिस्तान में जीवन)। ये तीनों तथ्य NCERT के लद्दाख खंड से सीधे संबंधित हैं—वृष्टिछाया के कारण अत्यल्प वर्षा, विरल वायु में तीव्र सूर्यताप व ठंडी छाया, तथा विलो वृक्ष व लुप्तप्राय चिरू।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 9 (Life in the Deserts). All three statements accurately capture NCERT’s description of Ladakh.',
  },
  {
    id: 'adv_sst_geo_27',
    sectionId: 'sst',
    topicTag: 'Geography · Soil Conservation Methods',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 8)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'मृदा संरक्षण (Soil Conservation) की विधियों को उनकी सही कार्यप्रणाली से सुमेलित कीजिए:\n(a) मल्च बनाना (Mulching) — (i) तटीय व शुष्क प्रदेशों में पवन गति रोकने हेतु वृक्षों की कतारें लगाना\n(b) वेदिका फार्म (Terrace Farming) — (ii) पौधों के बीच अनावृत भूमि को प्रवाल/जैव पदार्थ से ढँककर नमी रोकना\n(c) रक्षक मेखलाएँ (Shelter Belts) — (iii) तीव्र ढालों पर चौड़े समतल सोपान बनाकर पृष्ठीय प्रवाह व अपरदन घटाना\n(d) समोच्चरेखीय जुताई (Contour Ploughing) — (iv) पहाड़ी ढाल के समानांतर जुताई कर जल के नीचे बहने में प्राकृतिक अवरोध बनाना\nसही कूट चुनें:',
    questionEn:
      'Match the soil conservation methods with their exact mechanism:\n(a) Mulching — (i) Planting rows of trees in coastal/dry regions to check wind movement\n(b) Terrace Farming — (ii) Covering bare ground between plants with organic straw to retain soil moisture\n(c) Shelter Belts — (iii) Making broad flat steps on steep slopes to reduce surface runoff and erosion\n(d) Contour Ploughing — (iv) Ploughing parallel to hill contours to form a natural barrier against water flow\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-iii, c-i, d-iv',
      'a-iii, b-ii, c-i, d-iv',
      'a-ii, b-iv, c-i, d-iii',
      'a-i, b-iii, c-ii, d-iv',
    ],
    optionsEn: [
      'a-ii, b-iii, c-i, d-iv',
      'a-iii, b-ii, c-i, d-iv',
      'a-ii, b-iv, c-i, d-iii',
      'a-i, b-iii, c-ii, d-iv',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, संसाधन एवं विकास, अध्याय 2 (भूमि, मृदा, जल, प्राकृतिक वनस्पति और वन्य जीवन संसाधन)। मल्च बनाना (ii), वेदिका फार्म (iii), रक्षक मेखलाएँ (i), और समोच्चरेखीय जुताई (iv)।',
    wikhyaEn:
      'Ref: NCERT Class 8, Resources and Development, Ch. 2. Mulching -> (ii), Terrace farming -> (iii), Shelter belts -> (i), Contour ploughing -> (iv).',
  },
  {
    id: 'adv_sst_geo_28',
    sectionId: 'sst',
    topicTag: 'Geography · Agriculture Types & Crop Conditions',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 8)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'कृषि के प्रकारों एवं प्रमुख फसलों की भौगोलिक दशाओं के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. स्थानांतरी कृषि को उत्तर-पूर्वी भारत में "झूमिंग", मेक्सिको में "मिल्पा", ब्राज़ील में "रोका" और मलेशिया में "लदांग" कहा जाता है।\nII. कपास की वृद्धि के लिए उच्च तापमान, हल्की वर्षा, 210 पाला-रहित दिन और काली व जलोढ़ मृदा सर्वोत्तम होती है।\nIII. पटसन (सुनहरा रेशा) के लिए शुष्क रेतीली मृदा और न्यूनतम वर्षा की आवश्यकता होती है।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements on types of farming and crop conditions:\nI. Shifting cultivation is known as "Jhumming" in North-East India, "Milpa" in Mexico, "Roca" in Brazil, and "Ladang" in Malaysia.\nII. Cotton grows best with high temperature, light rainfall, 210 frost-free days, and black/alluvial soils.\nIII. Jute ("Golden Fibre") requires dry sandy soil and minimal rainfall.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, संसाधन एवं विकास, अध्याय 4 (कृषि)। कथन I और II सही हैं। कथन III गलत है क्योंकि पटसन (जुट) को जलोढ़ मृदा, उच्च तापमान, भारी वर्षा और आर्द्र जलवायु (उष्णकटिबंधीय क्षेत्र, जैसे भारत व बांग्लादेश) की आवश्यकता होती है।',
    wikhyaEn:
      'Ref: NCERT Class 8, Resources and Development, Ch. 4 (Agriculture). I and II are true; III is false because jute thrives on alluvial soil with heavy rainfall and humid climate.',
  },
  {
    id: 'adv_sst_geo_29',
    sectionId: 'sst',
    topicTag: 'Geography · Industrial Location & TISCO (Jamshedpur)',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 8)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'अभिकथन (A): 1907 में टाटा आयरन एंड स्टील कंपनी (TISCO) की स्थापना के लिए साकची (जमशेदपुर) को भौगोलिक रूप से सर्वाधिक उपयुक्त स्थान चुना गया था।\nकारण (R): साकची सुवर्णरेखा व खरकई नदियों के संगम पर स्थित था और झरिया के कोयला क्षेत्रों, ओडिशा-छत्तीसगढ़ के लौह-अयस्क/चूना पत्थर तथा कोलकाता बंदरगाह से सुगम रेल संपर्क के निकट था।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): Sakchi (Jamshedpur) was chosen in 1907 as the most suitable geographical site for establishing the Tata Iron and Steel Company (TISCO).\nReason (R): Sakchi lay at the confluence of the Subarnarekha and Kharkai rivers, close to Jharia coalfields, iron ore and limestone from Odisha-Chhattisgarh, and railway links to Kolkata port.\nChoose the correct option:',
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
      'संदर्भ: NCERT कक्षा 8, संसाधन एवं विकास, अध्याय 5 (उद्योग)। लौह-इस्पात उद्योग कच्चे माल (लौह अयस्क, कोयला, चूना पत्थर), जल आपूर्ति और रेल-बाज़ार निकटता पर निर्भर करता है, जो सभी साकची (जमशेदपुर) में उपलब्ध थे।',
    wikhyaEn:
      'Ref: NCERT Class 8, Resources and Development, Ch. 5 (Industries). TISCO at Sakchi exemplifies optimal industrial siting combining water, coal, iron ore, and rail-market access.',
  },
  {
    id: 'adv_sst_geo_30',
    sectionId: 'sst',
    topicTag: 'Geography · Population Pyramid Interpretation',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · भूगोल (NCERT 8)',
    examTagEn: 'CTET SST High-Level · Geography (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · جغرافیہ',
    questionHi:
      'किसी देश का जनसंख्या पिरामिड (Population Pyramid) आधार पर बहुत चौड़ा है और ऊपर (वृद्ध आयु वर्ग) की ओर जाते हुए तीव्रता से सँकरा हो जाता है। NCERT भूगोल के अनुसार यह आकृति किस जनसांख्यिकीय स्थिति को दर्शाती है?',
    questionEn:
      'A country’s Population Pyramid is very broad at the base and narrows rapidly toward the top. According to NCERT Geography, which demographic condition does this shape represent?',
    optionsHi: [
      'उच्च जन्म दर और उच्च मृत्यु दर, जैसा कि केन्या के उदाहरण में दिखता है।',
      'निम्न जन्म दर और दीर्घ जीवन प्रत्याशा, जैसा कि जापान के उदाहरण में दिखता है।',
      'शून्य जन्म दर और केवल वृद्ध जनसंख्या की निरंतर बढ़ती अधिकता।',
      'उच्च युवा कार्यबल और लगभग शून्य बाल या वृद्ध आश्रित जनसंख्या।',
    ],
    optionsEn: [
      'High birth rates with high infant and adult death rates, as in Kenya.',
      'Low birth rates paired with high life expectancy, as seen in Japan.',
      'Near-zero birth rate coupled with an exclusively elderly population.',
      'Large young working population with almost zero dependent age groups.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, संसाधन एवं विकास, अध्याय 6 (मानव संसाधन)। आधार चौड़ा होने का अर्थ है अधिक बच्चे जन्म लेते हैं, और ऊपर तेज़ी से सँकरा होने का अर्थ है कई बच्चे वयस्कता तक नहीं पहुँच पाते (उच्च जन्म दर व उच्च मृत्यु दर — केन्या मॉडल)। जापान का पिरामिड आधार पर सँकरा होता है।',
    wikhyaEn:
      'Ref: NCERT Class 8, Resources and Development, Ch. 6 (Human Resources). A broad base tapering rapidly upward signifies high birth and high death rates (Kenya model), whereas Japan has a narrow base.',
  },

  // ======================== SOCIAL & POLITICAL LIFE (10 Qs: 31–40) ========================
  {
    id: 'adv_sst_civ_31',
    sectionId: 'sst',
    topicTag: 'Civics · Prejudice, Stereotype & Discrimination',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · नागरिक शास्त्र (NCERT 6)',
    examTagEn: 'CTET SST High-Level · Civics (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · شہریت',
    questionHi:
      'एक विद्यालय में कुछ लोग मानते हैं कि "ग्रामीण क्षेत्रों से आने वाले बच्चे अंग्रेज़ी व आधुनिक तकनीक नहीं सीख सकते" और इस धारणा के कारण उन्हें कंप्यूटर क्लब में प्रवेश नहीं दिया जाता। इस उदाहरण में क्रमशः कौन-सी दो सामाजिक अवधारणाएँ कार्य कर रही हैं?',
    questionEn:
      'In a school, some people assume "children from rural areas cannot learn English or modern technology" and therefore deny them admission to the computer club. Which two social concepts operate in sequence here?',
    optionsHi: [
      'सामाजिक रूढ़िबद्ध धारणा → अवसरगत भेदभाव',
      'सांस्कृतिक सामाजिक विविधता → शैक्षिक समता',
      'संवैधानिक न्यायिक उपचार → लोकतांत्रिक संघवाद',
      'सकारात्मक संवैधानिक विभेद → पूर्ण समावेशन',
    ],
    optionsEn: [
      'Rigid Stereotype → Institutional Discrimination',
      'Cultural Diversity → Educational Equity Policy',
      'Constitutional Remedy → Cooperative Federalism',
      'Affirmative Action → Full Classroom Inclusion',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, सामाजिक एवं राजनीतिक जीवन-I, अध्याय 2 (विविधता एवं भेदभाव)। पूरे समूह को एक स्थिर छवि में बाँधना "रूढ़िबद्ध धारणा" (Stereotype) है, और उस पूर्वाग्रह के आधार पर किसी को अवसर से वंचित करना "भेदभाव" (Discrimination) कहलाता है।',
    wikhyaEn:
      'Ref: NCERT Class 6, Social & Political Life-I, Ch. 2 (Diversity and Discrimination). Fixing an entire group into one rigid image is a Stereotype; acting on it to deny access is Discrimination.',
  },
  {
    id: 'adv_sst_civ_32',
    sectionId: 'sst',
    topicTag: 'Civics · Gram Sabha vs Gram Panchayat',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · नागरिक शास्त्र (NCERT 6)',
    examTagEn: 'CTET SST High-Level · Civics (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · شہریت',
    questionHi:
      'भारत में ग्रामीण स्थानीय स्वशासन (पंचायती राज) के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. ग्राम सभा पंचायत क्षेत्र में रहने वाले उन सभी वयस्कों (18 वर्ष या अधिक) की सभा है जिन्हें मतदाता सूची में दर्ज किया गया है।\nII. ग्राम पंचायत का सचिव (Secretary) गाँव के लोगों द्वारा सीधे चुना जाता है, न कि सरकार द्वारा नियुक्त किया जाता है।\nIII. ग्राम सभा, ग्राम पंचायत को मनमाने ढंग से काम करने और पैसों के दुरुपयोग से रोकने में महत्वपूर्ण भूमिका निभाती है।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding Panchayati Raj in India:\nI. The Gram Sabha is a meeting of all adults (18 years and above) registered as voters in the area covered by a Panchayat.\nII. The Secretary of the Gram Panchayat is directly elected by villagers rather than appointed by the government.\nIII. The Gram Sabha plays a key role in keeping a check on the Gram Panchayat to prevent misuse of funds.\nWhich statements are correct?',
    optionsHi: ['केवल I और III', 'केवल I और II', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and III', 'Only I and II', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, सामाजिक एवं राजनीतिक जीवन-I, अध्याय 5 (पंचायती राज)। ग्राम पंचायत का सचिव सरकार द्वारा नियुक्त कर्मचारी होता है जो ग्राम सभा व पंचायत की बैठक बुलाने और कार्यवाही का रिकॉर्ड रखने के लिए जिम्मेदार होता है। अतः कथन II गलत, जबकि I व III सही हैं।',
    wikhyaEn:
      'Ref: NCERT Class 6, Social & Political Life-I, Ch. 5 (Panchayati Raj). The Panchayat Secretary is appointed by the government, not elected (II is false; I & III are true).',
  },
  {
    id: 'adv_sst_civ_33',
    sectionId: 'sst',
    topicTag: 'Civics · State Government Accountability',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · नागरिक शास्त्र (NCERT 7)',
    examTagEn: 'CTET SST High-Level · Civics (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · شہریت',
    questionHi:
      'अभिकथन (A): राज्य के मुख्यमंत्री और अन्य मंत्रियों को अपने विभागों के निर्णयों के लिए विधानसभा (विधायिका) के प्रति उत्तरदायी होना पड़ता है।\nकारण (R): लोकतंत्र में मंत्री दोहरी जिम्मेदारी निभाते हैं—एक विधायक के रूप में और एक कार्यपालिका (मंत्री) के रूप में—और विपक्षी व सत्ताधारी सभी विधायक उनसे प्रश्न पूछ सकते हैं।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): The Chief Minister and other Ministers of a State must remain accountable to the Legislative Assembly for the decisions of their departments.\nReason (R): In a parliamentary democracy, ministers hold dual responsibilities—as MLAs and as members of the executive—and all MLAs can question their actions in the Assembly.\nChoose the correct option:',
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
      'संदर्भ: NCERT कक्षा 7, सामाजिक एवं राजनीतिक जीवन-II, अध्याय 3 (राज्य शासन कैसे काम करता है)। कार्यपालिका (मुख्यमंत्री व मंत्री) विधायिका (विधानसभा) से ही बनती है और विधानसभा बहस व प्रश्नों के माध्यम से सरकार की जवाबदेही तय करती है।',
    wikhyaEn:
      'Ref: NCERT Class 7, Social & Political Life-II, Ch. 3 (How the State Government Works). Ministers carry dual roles as MLAs and Executive heads, making them directly accountable to the Legislative Assembly.',
  },
  {
    id: 'adv_sst_civ_34',
    sectionId: 'sst',
    topicTag: 'Civics · Media, Agenda-Setting & Democracy',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · नागरिक शास्त्र (NCERT 7)',
    examTagEn: 'CTET SST High-Level · Civics (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · شہریت',
    questionHi:
      'लोकतंत्र में संचार माध्यमों (Media) की भूमिका के विषय में निम्नलिखित कथनों का विश्लेषण कीजिए:\nI. एक "संतुलित रिपोर्ट" वह है जो किसी मुद्दे के विभिन्न दृष्टिकोणों पर चर्चा कर पाठकों को स्वयं अपनी राय बनाने के लिए स्वतंत्र छोड़ती है।\nII. बड़े व्यापारिक प्रतिष्ठानों का स्वामित्व और विज्ञापन पर वित्तीय निर्भरता कभी-कभी मीडिया की स्वतंत्रता को सीमित कर सकती है।\nIII. मीडिया यह तय करके कि किन घटनाओं पर ध्यान केंद्रित किया जाए और किन्हें छोड़ दिया जाए, समाज का "एजेंडा तय" (Setting Agenda) करता है।\nकौन-से कथन सही हैं?',
    questionEn:
      'Analyze the following statements regarding the role of Media in a democracy:\nI. A "balanced report" discusses all points of view of a particular story and leaves readers free to make up their own minds.\nII. Ownership by big business houses and financial dependence on advertisements can sometimes compromise media independence.\nIII. By deciding which stories to focus on and which to omit, the media plays a major role in "setting agendas".\nWhich statements are correct?',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, सामाजिक एवं राजनीतिक जीवन-II, अध्याय 6 (संचार माध्यमों को समझना)। ये तीनों संकल्पनाएँ—संतुलित रिपोर्ट, व्यापारिक नियंत्रण व विज्ञापन निर्भरता, तथा एजेंडा निर्धारण—NCERT के मीडिया अध्याय के मूल स्तंभ हैं।',
    wikhyaEn:
      'Ref: NCERT Class 7, Social & Political Life-II, Ch. 6 (Understanding Media). Balanced reporting, commercial constraints on independence, and agenda-setting are all core NCERT concepts.',
  },
  {
    id: 'adv_sst_civ_35',
    sectionId: 'sst',
    topicTag: 'Civics · Putting-Out System & Market Inequality',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · नागरिक शास्त्र (NCERT 7)',
    examTagEn: 'CTET SST High-Level · Civics (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · شہریت',
    questionHi:
      'तमिलनाडु के इरोड कपड़ा बाज़ार के संदर्भ में "दादन व्यवस्था" (Putting-Out System) में बुनकरों को किस प्रकार की संरचनात्मक असमानता का सामना करना पड़ता है, और इसे कम करने का NCERT द्वारा सुझाया गया व्यावहारिक विकल्प क्या है?',
    questionEn:
      'In the context of Tamil Nadu’s Erode cloth market, what structural inequality do weavers face under the "Putting-Out System", and what practical alternative does NCERT highlight?',
    optionsHi: [
      'बुनकर सूत व बिक्री हेतु व्यापारी पर निर्भर रहते हैं; सहकारी संस्थाएँ यह निर्भरता घटाती हैं।',
      'बुनकर सीधे विदेशी सुपरमार्केट को कपड़ा बेचते हैं जिससे उन्हें बाजार का सर्वाधिक मुनाफा मिलता है।',
      'दादन व्यवस्था में व्यापारी को कोई लाभ नहीं होता और व्यापार का सारा जोखिम सरकार उठाती है।',
      'सप्ताह में केवल एक दिन बाजार बंद रखने से स्थानीय बुनकरों की आय स्वतः दोगुनी हो जाती है।',
    ],
    optionsEn: [
      'Weavers rely on merchants for yarn and sales; cooperatives help reduce this dependence.',
      'Weavers sell directly to foreign supermarkets and capture the highest retail profits.',
      'Merchants earn zero profit in putting-out work while the government bears every risk.',
      'Closing local markets one day each week automatically doubles the weavers’ monthly earnings.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, सामाजिक एवं राजनीतिक जीवन-II, अध्याय 8 (बाज़ार में एक कमीज़)। दादन व्यवस्था में व्यापारी कच्चा माल (सूत) देता है और तैयार कपड़ा कम दर पर ले लेता है। बुनकर सहकारी संस्थाएँ सामूहिक रूप से सूत खरीदकर व सरकार की सहायता से बेहतर मूल्य सुनिश्चित करती हैं।',
    wikhyaEn:
      'Ref: NCERT Class 7, Social & Political Life-II, Ch. 8 (A Shirt in the Market). Putting-out ties weavers to merchants at low wages; weavers’ cooperatives help pool resources and negotiate fairer prices.',
  },
  {
    id: 'adv_sst_civ_36',
    sectionId: 'sst',
    topicTag: 'Civics · Key Features of the Indian Constitution',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET SST हाई-लेवल · नागरिक शास्त्र (NCERT 8)',
    examTagEn: 'CTET SST High-Level · Civics (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · شہریت',
    questionHi:
      'भारतीय संविधान के प्रमुख लक्षणों को उनके सटीक उद्देश्य से सुमेलित कीजिए:\n(a) संघवाद (Federalism) — (i) विधायिका, कार्यपालिका और न्यायपालिका के बीच शक्तियों का संतुलन व नियंत्रण\n(b) शक्तियों का बँटवारा (Separation of Powers) — (ii) देश में एक से अधिक स्तर (केंद्र, राज्य व स्थानीय) पर सरकारों का होना\n(c) मौलिक अधिकार (Fundamental Rights) — (iii) राज्य की निरंकुश सत्ता तथा बहुसंख्यकों के प्रभुत्व से नागरिकों की रक्षा\n(d) संसदीय शासन पद्धति — (iv) सार्वभौमिक वयस्क मताधिकार द्वारा चुने गए प्रतिनिधियों की जवाबदेही\nसही कूट चुनें:',
    questionEn:
      'Match the key features of the Indian Constitution with their core purpose:\n(a) Federalism — (i) Balance and checks among Legislature, Executive, and Judiciary\n(b) Separation of Powers — (ii) Existence of more than one level of government (Centre, State, Local)\n(c) Fundamental Rights — (iii) Protecting citizens against arbitrary state power and tyranny of the majority\n(d) Parliamentary Form of Government — (iv) Accountability of representatives elected via universal adult suffrage\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-i, c-iii, d-iv',
      'a-i, b-ii, c-iii, d-iv',
      'a-ii, b-iii, c-i, d-iv',
      'a-iv, b-i, c-iii, d-ii',
    ],
    optionsEn: [
      'a-ii, b-i, c-iii, d-iv',
      'a-i, b-ii, c-iii, d-iv',
      'a-ii, b-iii, c-i, d-iv',
      'a-iv, b-i, c-iii, d-ii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, सामाजिक एवं राजनीतिक जीवन-III, अध्याय 1 (भारतीय संविधान)। संघवाद—बहु-स्तरीय सरकार (ii), शक्तियों का बँटवारा—तीनों अंगों का नियंत्रण-संतुलन (i), मौलिक अधिकार—"संविधान की अंतरात्मा" जो राज्य व बहुसंख्यक निरंकुशता से रक्षा करते हैं (iii), संसदीय शासन—निर्वाचित प्रतिनिधियों की जवाबदेही (iv)।',
    wikhyaEn:
      'Ref: NCERT Class 8, Social & Political Life-III, Ch. 1 (The Indian Constitution). Federalism -> (ii), Separation of Powers -> (i), Fundamental Rights -> (iii), Parliamentary Form -> (iv).',
  },
  {
    id: 'adv_sst_civ_37',
    sectionId: 'sst',
    topicTag: 'Civics · Indian Secularism vs American Secularism',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · नागरिक शास्त्र (NCERT 8)',
    examTagEn: 'CTET SST High-Level · Civics (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · شہریت',
    questionHi:
      'भारतीय धर्मनिरपेक्षता (Indian Secularism) संयुक्त राज्य अमेरिका की धर्मनिरपेक्षता से किस महत्वपूर्ण आधार पर भिन्न है?',
    questionEn:
      'In what crucial respect does Indian Secularism differ from Secularism in the United States of America?',
    optionsHi: [
      'अमेरिका में कठोर पृथक्करण है, जबकि भारतीय राज्य संवैधानिक मूल्यों हेतु सैद्धांतिक हस्तक्षेप कर सकता है।',
      'भारत के संविधान में एक राजकीय धर्म घोषित किया गया है, जबकि अमेरिका में ऐसी कोई व्यवस्था नहीं है।',
      'भारतीय संविधान नागरिकों को व्यक्तिगत धार्मिक विश्वास व उपासना की स्वतंत्रता का अधिकार नहीं देता।',
      'अमेरिका में राज्य धार्मिक सुधार कानून बना सकता है, जबकि भारत में संसद ऐसा कानून नहीं बना सकती।',
    ],
    optionsEn: [
      'The USA enforces strict separation, whereas India permits principled state intervention for rights.',
      'India constitutionally declares an official state religion, whereas the United States does not.',
      'The Indian Constitution denies citizens individual freedom to practice and profess their faith.',
      'The US government can legislate religious reforms while the Indian Parliament is barred from doing so.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, सामाजिक एवं राजनीतिक जीवन-III, अध्याय 2 (धर्मनिरपेक्षता की समझ)। भारतीय धर्मनिरपेक्षता तीन रणनीतियाँ अपनाती है—स्वयं को धर्म से दूर रखना, अहस्तक्षेप (धार्मिक भावनाओं का सम्मान, जैसे सिख पगड़ी छूट) और सैद्धांतिक हस्तक्षेप (जैसे छुआछूत समाप्त करना)।',
    wikhyaEn:
      'Ref: NCERT Class 8, Social & Political Life-III, Ch. 2 (Understanding Secularism). Unlike strict US separation, Indian secularism permits principled intervention (e.g., banning untouchability) grounded in constitutional ideals.',
  },
  {
    id: 'adv_sst_civ_38',
    sectionId: 'sst',
    topicTag: 'Civics · Parliament & Citizen Participation in Law-Making',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · नागरिक शास्त्र (NCERT 8)',
    examTagEn: 'CTET SST High-Level · Civics (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · شہریت',
    questionHi:
      'भारतीय संसद और कानून निर्माण की प्रक्रिया के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\nI. संसद में "प्रश्नकाल" (Question Hour) एक महत्वपूर्ण व्यवस्था है जिसके माध्यम से सांसद सरकार के कामकाज पर जानकारी लेते हैं और उस पर नियंत्रण रखते हैं।\nII. घरेलू हिंसा से महिला संरक्षण अधिनियम (2005) के निर्माण में नागरिक संगठनों, जनसुनवाइयों और संसदीय स्थायी समिति के सुझावों की अहम भूमिका थी।\nIII. यदि कोई कानून संसद द्वारा पारित हो जाए और नागरिकों को अलोकप्रिय लगे, तो वे उसकी शांतिपूर्ण आलोचना या अदालत में चुनौती नहीं दे सकते।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements about the Indian Parliament and law-making:\nI. "Question Hour" is a crucial mechanism through which MPs elicit information and exercise control over the working of the government.\nII. Citizens’ groups, public hearings, and the Parliamentary Standing Committee played a vital role in shaping the Protection of Women from Domestic Violence Act (2005).\nIII. Once Parliament passes a law, citizens cannot peacefully criticize it or approach courts if it seems unpopular.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, सामाजिक एवं राजनीतिक जीवन-III, अध्याय 3 व 4 (हमें संसद क्यों चाहिए / कानूनों की समझ)। लोकतंत्र में नागरिक अलोकप्रिय व विवादास्पद कानूनों के विरुद्ध सभा, लेखन, मीडिया व न्यायालय के माध्यम से अपनी असहमति व्यक्त कर सकते हैं (III गलत है)।',
    wikhyaEn:
      'Ref: NCERT Class 8, Social & Political Life-III, Ch. 3 & 4. Statements I and II are correct; III is false because citizens have every democratic right to criticize unpopular laws and seek judicial review.',
  },
  {
    id: 'adv_sst_civ_39',
    sectionId: 'sst',
    topicTag: 'Civics · Judiciary, PIL & Article 21',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · नागरिक शास्त्र (NCERT 8)',
    examTagEn: 'CTET SST High-Level · Civics (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · شہریت',
    questionHi:
      'अभिकथन (A): 1980 के दशक में सर्वोच्च न्यायालय द्वारा शुरू की गई "जनहित याचिका" (PIL) ने गरीब व वंचित नागरिकों की न्याय तक पहुँच को व्यापक बनाया।\nकारण (R): PIL के अंतर्गत कोई भी व्यक्ति या संस्था उन लोगों की ओर से उच्च या सर्वोच्च न्यायालय में याचिका (यहाँ तक कि साधारण पत्र/तार द्वारा भी) दायर कर सकती है जिनके मौलिक अधिकारों का हनन हो रहा हो।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): The mechanism of Public Interest Litigation (PIL) introduced by the Supreme Court in the early 1980s significantly expanded access to justice for poor and marginalized citizens.\nReason (R): Under PIL, any individual or organization can file a petition—even via a simple letter or telegram—on behalf of those whose Fundamental Rights are being violated.\nChoose the correct option:',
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
      'संदर्भ: NCERT कक्षा 8, सामाजिक एवं राजनीतिक जीवन-III, अध्याय 5 (न्यायपालिका)। PIL ने कानूनी प्रक्रिया को सरल बनाया—इसी के माध्यम से बंधुआ मजदूरों की मुक्ति और स्कूलों में मध्याह्न भोजन (Mid-Day Meal) जैसे ऐतिहासिक आदेश संभव हुए।',
    wikhyaEn:
      'Ref: NCERT Class 8, Social & Political Life-III, Ch. 5 (Judiciary). PIL lowered procedural barriers, enabling landmark interventions such as freeing bonded labourers and enforcing the Mid-Day Meal scheme.',
  },
  {
    id: 'adv_sst_civ_40',
    sectionId: 'sst',
    topicTag: 'Civics · Social Justice, Marginalization & Law',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · नागरिक शास्त्र (NCERT 8)',
    examTagEn: 'CTET SST High-Level · Civics (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · شہریت',
    questionHi:
      'हाशियाकरण से निपटना और सामाजिक न्याय के कानूनों के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. अनुच्छेद 17 के तहत अस्पृश्यता (छुआछूत) को समाप्त कर दिया गया है और इसे दंडनीय अपराध घोषित किया गया है।\nII. अनुसूचित जनजाति एवं अन्य पारंपरिक वनवासी (वन अधिकारों की मान्यता) अधिनियम, 2006 आदिवासियों के निवास व वन संसाधनों पर पारंपरिक अधिकारों को मान्यता देता है।\nIII. भोपाल गैस त्रासदी (1984) से यह सबक मिला कि केवल कानून बना देना पर्याप्त है, उनके सख्त प्रवर्तन (Enforcement) की आवश्यकता नहीं होती।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements on confronting marginalization and laws for social justice:\nI. Article 17 abolishes untouchability and declares its practice a punishable offence.\nII. The Scheduled Tribes and Other Traditional Forest Dwellers (Recognition of Forest Rights) Act, 2006 recognizes traditional tribal rights to forest land and resources.\nIII. The Bhopal Gas Tragedy (1984) demonstrated that merely enacting safety laws is sufficient without strict enforcement.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, सामाजिक एवं राजनीतिक जीवन-III, अध्याय 8 व 10 (हाशियाकरण से निपटना / कानून और सामाजिक न्याय)। भोपाल गैस त्रासदी ने स्पष्ट किया कि कमजोर सुरक्षा कानून और उनके लचर प्रवर्तन (Weak Enforcement) के कारण भयावह त्रासदी हुई; अतः कथन III गलत है।',
    wikhyaEn:
      'Ref: NCERT Class 8, Social & Political Life-III, Ch. 8 & 10. Statements I and II are accurate; III is false because the Bhopal tragedy underscored the vital need for strict enforcement of safety laws.',
  },

  // ======================== SST PEDAGOGY (20 Qs: 41–60) ========================
  {
    id: 'adv_sst_ped_41',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Shift from Civics to Social & Political Life',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'अभिकथन (A): NCF 2005 ने उच्च प्राथमिक स्तर पर पारंपरिक "नागरिक शास्त्र" (Civics) के स्थान पर "सामाजिक एवं राजनीतिक जीवन" (Social & Political Life) नाम अपनाने की अनुशंसा की।\nकारण (R): औपनिवेशिक दौर में विकसित "नागरिक शास्त्र" केवल आज्ञाकारी नागरिक बनाने व संस्थानों के नीरस विवरण पर केंद्रित था, जबकि नया दृष्टिकोण वास्तविक जीवन की चुनौतियों, समानता व समालोचनात्मक समझ से जुड़ता है।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): NCF 2005 recommended replacing traditional "Civics" with "Social and Political Life" at the upper primary stage.\nReason (R): "Civics" originated in the colonial era emphasizing passive obedience and dry institutional descriptions, whereas the new approach connects with real-life dilemmas, equality, and critical inquiry.\nChoose the correct option:',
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
      'संदर्भ: NCF 2005 — सामाजिक विज्ञान शिक्षण पर राष्ट्रीय फोकस समूह का आधार पत्र (Position Paper on Teaching of Social Sciences)। नागरिक शास्त्र की औपनिवेशिक विरासत से आगे बढ़कर लोकतांत्रिक व न्यायपरक बोध विकसित करने हेतु "सामाजिक एवं राजनीतिक जीवन" नाम अपनाया गया।',
    wikhyaEn:
      'Ref: NCF 2005 Position Paper on Teaching of Social Sciences. Replacing colonial-era "Civics" with "Social & Political Life" shifts focus from passive compliance to active, critical democratic citizenship.',
  },
  {
    id: 'adv_sst_ped_42',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Primary vs Secondary Sources',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'कक्षा 8 के छात्रों को "1942 के भारत छोड़ो आंदोलन" पर शोध कार्य दिया गया है। निम्नलिखित में से कौन-सा समूह केवल "प्राथमिक स्रोतों" (Primary Sources) को दर्शाता है?',
    questionEn:
      'Class 8 students are researching the "1942 Quit India Movement". Which set consists exclusively of "Primary Sources"?',
    optionsHi: [
      'अगस्त 1942 का समाचार-पत्र, मूल भाषण रिकॉर्डिंग व सेनानी की डायरी',
      'एनसीईआरटी कक्षा 8 की पाठ्यपुस्तक, आधुनिक शोध लेख व प्रकाशित जीवनी',
      'आधुनिक वृत्तचित्र फिल्म, ऑनलाइन विश्वकोश लेख व कक्षा के नोट्स',
      '1942 की पुलिस रिपोर्ट, 2015 की संदर्भ पुस्तक व आधुनिक मानचित्रावली',
    ],
    optionsEn: [
      'August 1942 newspaper, original speech audio, and a fighter’s diary',
      'NCERT Class 8 textbook, a 2020 research paper, and a modern biography',
      'A modern documentary film, an encyclopedia entry, and class notes',
      'A 1942 police report, a 2015 reference book, and a modern atlas',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 1 (कैसे, कब और कहाँ) एवं SST शिक्षणशास्त्र। प्राथमिक स्रोत वे समकालीन साक्ष्य होते हैं जो घटना के समय प्रत्यक्ष रूप से निर्मित हुए हों (अखबार, मूल भाषण, डायरी, अभिलेख, सिक्के), जबकि पाठ्यपुस्तक व बाद की जीवनी द्वितीयक स्रोत हैं।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 1 & SST Pedagogy. Primary sources are firsthand contemporary artifacts (1942 newspapers, original speech recordings, diaries); textbooks and later biographies are secondary sources.',
  },
  {
    id: 'adv_sst_ped_43',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Critical Thinking & Multi-Perspectivity',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'औपनिवेशिक वन कानूनों को पढ़ाते समय एक शिक्षक छात्रों से दो दृष्टिकोणों—ब्रिटिश रेलवे-व्यापार अधिकारियों और स्थानीय वनवासी समुदायों—के बीच तुलनात्मक संवाद कराता है। इस गतिविधि का सर्वोच्च शैक्षणिक उद्देश्य क्या है?',
    questionEn:
      'While teaching colonial forest laws, a teacher organizes a comparative dialogue representing two viewpoints—British railway/timber officials and local forest-dwelling communities. What is the highest pedagogical objective of this activity?',
    optionsHi: [
      'विद्यार्थियों में बहु-दृष्टिकोण, साक्ष्य-आधारित तर्क व ऐतिहासिक सहानुभूति बढ़ाना।',
      'छात्रों को रटवाना कि हर ऐतिहासिक प्रश्न का केवल एक अंतिम निश्चित उत्तर होता है।',
      'कक्षा का समय बचाकर सभी विद्यार्थियों को सीधे मानक प्रश्नोत्तर लिखवा देना।',
      'केवल औपनिवेशिक वन कानूनों की तिथियाँ और अधिकारियों के नाम कंठस्थ कराना।',
    ],
    optionsEn: [
      'Building multi-perspectivity, evidence-based argument, and historical empathy.',
      'Training students to memorize a single closed answer for every historical event.',
      'Saving classroom time by dictating uniform standard exam answers directly.',
      'Memorizing only exact dates of colonial forest acts and British officers.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCF 2005 (सामाजिक विज्ञान शिक्षणशास्त्र)। इतिहास व सामाजिक विज्ञान में एक ही नीति का प्रभाव विभिन्न सामाजिक समूहों पर भिन्न पड़ता है; बहु-दृष्टिकोण संवाद छात्रों में आलोचनात्मक चिंतन और ऐतिहासिक सहानुभूति पैदा करता है।',
    wikhyaEn:
      'Ref: NCF 2005 (Social Science Pedagogy). Examining contrasting impacts of colonial policies fosters multi-perspectivity, critical reasoning, and historical empathy.',
  },
  {
    id: 'adv_sst_ped_44',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Map & Spatial Literacy Progression',
    languageMode: 'bilingual',
    questionFormat: 'chronology',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'कक्षा 6 के विद्यार्थियों में मानचित्र पठन (Map Literacy) और पैमाने की समझ विकसित करने हेतु सबसे उपयुक्त विकासात्मक (मूर्त से अमूर्त) शिक्षण क्रम कौन-सा होगा?\n1. कक्षा-कक्ष या विद्यालय प्रांगण का कच्चा खाका (Sketch) बनवाना\n2. भारत के राजनीतिक व भौतिक मानचित्र पर अक्षांश-देशांतर व पैमाने से दूरी निकालना\n3. पैमाने (Scale) और रूढ़ प्रतीकों का उपयोग कर अपने मोहल्ले का छोटा मानचित्र बनाना\n4. अपने घर से स्कूल के रास्ते के प्रमुख स्थलों (Landmarks) पर मौखिक चर्चा\nसही क्रम चुनें:',
    questionEn:
      'What is the most developmentally appropriate (concrete-to-abstract) sequence to build map literacy and scale understanding in Class 6?\n1. Drawing a rough sketch of the classroom or school campus\n2. Computing distances using scale and coordinates on India’s political/physical map\n3. Creating a scaled neighbourhood map using conventional symbols\n4. Discussing familiar landmarks along the route from home to school\nChoose the correct order:',
    optionsHi: ['4 → 1 → 3 → 2', '2 → 3 → 1 → 4', '1 → 4 → 2 → 3', '4 → 3 → 1 → 2'],
    optionsEn: ['4 → 1 → 3 → 2', '2 → 3 → 1 → 4', '1 → 4 → 2 → 3', '4 → 3 → 1 → 2'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6 भूगोल (अध्याय 4: मानचित्र) एवं NCF 2005 (ज्ञात से अज्ञात सूत्र)। पहले परिचित स्थलों की चर्चा (4), फिर बिना पैमाने का कच्चा खाका (1), फिर पैमाने व प्रतीकों वाला स्थानीय नक्शा (3), और अंत में देश के मानचित्र पर सटीक गणना (2)।',
    wikhyaEn:
      'Ref: NCERT Class 6 Geography (Ch. 4) & NCF 2005 (Known-to-Unknown). Progression: familiar route landmarks (4) -> unscaled sketch (1) -> scaled local map with symbols (3) -> national coordinate/scale calculations (2).',
  },
  {
    id: 'adv_sst_ped_45',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Why NCERT Uses Case Studies & Narratives',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'NCERT की "सामाजिक एवं राजनीतिक जीवन" पाठ्यपुस्तकों में कांता, हाकिम शेख, स्वप्ना और रत्नम जैसे काल्पनिक किंतु यथार्थवादी कथा-वृत्तांत (Case Studies) क्यों शामिल किए गए हैं?',
    questionEn:
      'Why do NCERT’s "Social and Political Life" textbooks extensively use fictionalized yet realistic case narratives such as Kanta, Hakim Sheikh, Swapna, and Rathnam?',
    optionsHi: [
      'क्योंकि ये अमूर्त संवैधानिक व आर्थिक अवधारणाओं को जीवंत अनुभव व संवेदना से जोड़ते हैं।',
      'क्योंकि उच्च प्राथमिक स्तर के विद्यार्थी कोई भी तार्किक या संवैधानिक विषय नहीं समझ सकते।',
      'क्योंकि इनका उद्देश्य पाठ्यपुस्तकों के पृष्ठ बढ़ाकर केवल भाषा-साहित्य का मनोरंजन देना है।',
      'क्योंकि इन कहानियों के पात्रों के नाम और पते परीक्षा में सीधे रटने के लिए दिए जाते हैं।',
    ],
    optionsEn: [
      'They anchor abstract constitutional and economic ideas in lived human empathy.',
      'Upper primary learners cannot grasp any logical constitutional or economic concepts.',
      'They serve merely to lengthen the textbook and offer light literary entertainment.',
      'Students are expected to memorize character names and addresses for final exams.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6–8 सामाजिक एवं राजनीतिक जीवन (शिक्षक टिप्पणी / Note for the Teacher)। कथा-वृत्तांत अमूर्त संस्थागत सिद्धांतों को मूर्त सामाजिक यथार्थ से जोड़ते हैं; परीक्षा में इनके नाम रटने के बजाय इनमें निहित अवधारणात्मक समझ की जाँच की जानी चाहिए।',
    wikhyaEn:
      'Ref: NCERT Social & Political Life (Teacher’s Note). Realistic narratives bridge abstract constitutional/economic principles with everyday life, building empathy and conceptual understanding.',
  },
  {
    id: 'adv_sst_ped_46',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Handling Controversial / Sensitive Issues',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'कक्षा 8 में "हाशियाकरण, जातिगत भेदभाव और धर्मनिरपेक्षता" जैसे संवेदनशील विषयों पर चर्चा कराते समय शिक्षक को किन सिद्धांतों का पालन करना चाहिए?\nI. कक्षा में गरिमा, सुरक्षा और संवैधानिक मूल्यों (समानता, बंधुता) के दायरे में संवाद को संचालित करना।\nII. किसी भी छात्र या समुदाय को अलग-थलग या लज्जित होने से बचाना और साक्ष्य-आधारित चर्चा को बढ़ावा देना।\nIII. विवाद से बचने के लिए इन अध्यायों को बिना चर्चा किए छोड़ देना।\nसही विकल्प चुनें:',
    questionEn:
      'While facilitating classroom discussion on sensitive topics like marginalization, caste discrimination, and secularism in Class 8, which principles should a teacher follow?\nI. Anchor dialogue in dignity, psychological safety, and constitutional values (equality, fraternity).\nII. Prevent any student or community from being singled out or shamed, encouraging evidence-based reasoning.\nIII. Skip these chapters without discussion to avoid controversy.\nChoose the correct option:',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8 सामाजिक एवं राजनीतिक जीवन-III (शिक्षक मार्गदर्शिका) व NCF 2005। संवेदनशील सामाजिक मुद्दों को टालना (III) अनुचित है; उन्हें संवैधानिक मूल्यों, गरिमा और सुरक्षित संवाद के माध्यम से संबोधित करना ही सामाजिक विज्ञान शिक्षक का दायित्व है।',
    wikhyaEn:
      'Ref: NCERT Class 8 SPL-III (Teacher’s Guide) & NCF 2005. Avoiding sensitive social issues (III) undermines social science education; teachers must guide dignified, constitutionally grounded dialogue (I & II).',
  },
  {
    id: 'adv_sst_ped_47',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Open-Book Assessment',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'सामाजिक विज्ञान में "खुली पुस्तक परीक्षा" (Open-Book Examination) का प्राथमिक शैक्षणिक लाभ क्या है?',
    questionEn:
      'What is the primary pedagogical advantage of conducting an "Open-Book Examination" in Social Science?',
    optionsHi: [
      'यह रटने का बोझ घटाकर छात्रों की व्याख्या, विश्लेषण और अनुप्रयोग क्षमता आँकती है।',
      'इससे बिना पढ़े ही छात्र पाठ्यपुस्तक के अनुच्छेद ज्यों-के-त्यों उतारकर अंक पा लेते हैं।',
      'यह शिक्षक के प्रश्न-पत्र निर्माण और उत्तर मूल्यांकन के श्रम को पूरी तरह समाप्त करती है।',
      'यह केवल विद्यार्थियों की तीव्र लेखन गति और सुंदर हस्तलेख जाँचने का माध्यम है।',
    ],
    optionsEn: [
      'It reduces rote pressure and tests learners’ interpretation, analysis, and application.',
      'It lets unprepared students earn full marks by copying textbook paragraphs verbatim.',
      'It eliminates the teacher’s effort in designing analytical questions and grading.',
      'It serves solely to evaluate students’ handwriting speed and visual neatness.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: CBSE मूल्यांकन सुधार व NCF 2005। खुली पुस्तक परीक्षा में प्रश्न सीधे-सीधे नकल करने वाले नहीं, बल्कि केस-स्टडी, मानचित्र विश्लेषण और तर्क-निर्माण पर आधारित होते हैं, जिससे उच्च-स्तरीय संज्ञानात्मक कौशल (HOTS) का सच्चा आकलन होता है।',
    wikhyaEn:
      'Ref: CBSE Assessment Reforms & NCF 2005. Open-book tests replace rote recall with interpretation, comparison, and application of textual/visual evidence.',
  },
  {
    id: 'adv_sst_ped_48',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Bloom’s Higher-Order Questioning',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'निम्नलिखित में से कौन-सा प्रश्न ब्लूम के संशोधित वर्गीकरण (Revised Bloom’s Taxonomy) के "मूल्यांकन" (Evaluating) स्तर को सबसे सटीक रूप से जाँचता है?',
    questionEn:
      'Which of the following Social Science questions most accurately tests the "Evaluating" level of Revised Bloom’s Taxonomy?',
    optionsHi: [
      '"क्या न्यूनतम मजदूरी कानून श्रमिकों की सुरक्षा हेतु पर्याप्त है? दो साक्ष्य दें।"',
      '"भारतीय संविधान कब लागू हुआ और इसकी प्रारूप समिति के अध्यक्ष कौन थे?"',
      '"पृथ्वी की तीन प्रमुख आंतरिक परतों के नाम और उनकी गहराई लिखिए।"',
      '"प्लासी के युद्ध की तिथि, स्थान और प्रमुख प्रतिभागियों की सूची बनाइए।"',
    ],
    optionsEn: [
      '"Is the Minimum Wages Act enough to protect informal workers? Give two proofs."',
      '"When did the Indian Constitution take effect and who chaired its Drafting Committee?"',
      '"Name the three major interior layers of Earth along with their average depth."',
      '"List the exact date, location, and key commanders of the Battle of Plassey."',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: ब्लूम का संशोधित संज्ञानात्मक वर्गीकरण (याद रखना → समझना → अनुप्रयोग → विश्लेषण → मूल्यांकन → सृजन)। अन्य तीन विकल्प केवल तथ्यात्मक स्मरण (Remembering) जाँचते हैं, जबकि पहला विकल्प साक्ष्य के आधार पर निर्णय लेने और तर्क प्रस्तुत करने (Evaluating) की माँग करता है।',
    wikhyaEn:
      'Ref: Revised Bloom’s Taxonomy & CBSE Assessment Framework. Making a reasoned judgment defended with concrete evidence tests "Evaluating", whereas the other three merely test factual recall.',
  },
  {
    id: 'adv_sst_ped_49',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Interdisciplinary Integration',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'एक शिक्षिका "जल संकट" विषय पढ़ाते समय— (1) मध्यकालीन बावड़ियों व तालाबों की परंपरा, (2) भूजल पुनर्भरण व वर्षा पैटर्न, तथा (3) अनुच्छेद 21 के तहत स्वच्छ जल के मौलिक अधिकार—तीनों को एक साथ जोड़ती हैं। यह किस शिक्षण उपागम का उदाहरण है?',
    questionEn:
      'While teaching "Water Scarcity", a teacher integrates (1) medieval stepwells (baolis) and tanks, (2) groundwater recharge and rainfall patterns, and (3) the Fundamental Right to safe water under Article 21. This exemplifies which pedagogical approach?',
    optionsHi: [
      'अंतर-विषयक सामाजिक विज्ञान उपागम',
      'खंडित तथ्य-संग्रह अभ्यास उपागम',
      'व्याख्यान-केंद्रित व्यवहारवादी उपागम',
      'केवल ऐतिहासिक कालक्रम आधारित उपागम',
    ],
    optionsEn: [
      'Interdisciplinary Social Science Approach',
      'Fragmented Fact-Drill Approach',
      'Lecture-Centered Behaviourist Approach',
      'Purely Chronological History Approach',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCF 2005 (सामाजिक विज्ञान की एकीकृत प्रकृति)। जल जैसे वास्तविक सामाजिक मुद्दे को इतिहास, भूगोल और नागरिक शास्त्र की सीमाओं के पार जोड़कर पढ़ाना विद्यार्थियों में समग्र और यथार्थवादी समझ विकसित करता है।',
    wikhyaEn:
      'Ref: NCF 2005. Linking History, Geography, and Civics around a shared real-world issue like water scarcity embodies the Interdisciplinary Social Science approach.',
  },
  {
    id: 'adv_sst_ped_50',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Project Work & Authentic Inquiry',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'सामाजिक विज्ञान में एक सार्थक "परियोजना कार्य" (Project Work) के आकलन हेतु निम्नलिखित में से किन मानदंडों को प्राथमिकता दी जानी चाहिए?\nI. समस्या-चयन, प्राथमिक आँकड़े/साक्षात्कार संकलन और साक्ष्य विश्लेषण की प्रक्रिया।\nII. बाज़ार से खरीदे गए महँगे थर्मोकोल मॉडल और सजावट की चमक-दमक।\nIII. विद्यार्थियों द्वारा समूह-सहयोग, निष्कर्ष प्रस्तुति और प्रश्नों के तार्किक उत्तर।\nसही विकल्प चुनें:',
    questionEn:
      'Which criteria should be prioritized when assessing a meaningful Social Science "Project Work"?\nI. The process of framing inquiry questions, gathering primary data/interviews, and analyzing evidence.\nII. Expensive store-bought thermocol models and glossy decorative borders.\nIII. Collaborative teamwork, reasoned presentation of findings, and answering follow-up questions.\nChoose the correct option:',
    optionsHi: ['केवल I और III', 'केवल I और II', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and III', 'Only I and II', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: CBSE परियोजना आकलन व NCF 2005। परियोजना का लक्ष्य अन्वेषण, आँकड़ा संकलन और तर्क-निर्माण (I व III) है। बाज़ार से खरीदे गए सजावटी मॉडल (II) आर्थिक असमानता बढ़ाते हैं और वास्तविक सीखने का प्रमाण नहीं देते।',
    wikhyaEn:
      'Ref: CBSE Project Guidelines & NCF 2005. Authentic project assessment values inquiry, evidence gathering, and collaborative reasoning (I & III), not expensive purchased models (II).',
  },
  {
    id: 'adv_sst_ped_51',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Role Play & Mock Parliament',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'कक्षा 7 में "विधानसभा की कार्यवाही" पढ़ाने हेतु शिक्षक विद्यार्थियों से "मॉक विधानसभा (प्रश्नकाल व विधेयक बहस)" आयोजित कराते हैं। इस अनुभवात्मक विधि की सबसे बड़ी शक्ति क्या है?',
    questionEn:
      'To teach "Working of the Legislative Assembly" in Class 7, a teacher organizes a "Mock Assembly (Question Hour and Bill Debate)". What is the greatest strength of this experiential method?',
    optionsHi: [
      'छात्र लोकतांत्रिक संवाद, विपक्ष व जवाबदेही को प्रत्यक्ष अनुभव से समझते हैं।',
      'इससे शिक्षक को पाठ समझाने की आवश्यकता नहीं रहती और कक्षा में शांति रहती है।',
      'छात्र केवल संविधान के सभी अनुच्छेदों की संख्या क्रमशः कंठस्थ कर लेते हैं।',
      'यह गतिविधि केवल उन छात्रों के लिए उपयोगी है जो भविष्य में राजनेता बनेंगे।',
    ],
    optionsEn: [
      'Students internalize democratic debate, opposition roles, and accountability directly.',
      'It removes the teacher’s instructional role entirely and ensures silent order.',
      'Students simply memorize all constitutional Article numbers in sequential order.',
      'This activity benefits only those students planning a future career in politics.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCF 2005 व NCERT कक्षा 7 SPL-II (अध्याय 3)। भूमिका-निर्वहन (Role Play) व मॉक संसद से लोकतांत्रिक प्रक्रियाएँ, असहमति का सम्मान और संस्थागत जवाबदेही जीवंत हो उठती हैं।',
    wikhyaEn:
      'Ref: NCF 2005 & NCERT Class 7 SPL-II (Ch. 3). Role-play and mock assemblies turn abstract democratic accountability and debate into lived understanding.',
  },
  {
    id: 'adv_sst_ped_52',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Diagnostic & Remedial Teaching',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'आकलन में पता चलता है कि कक्षा 6 के अधिकांश छात्र यह भ्रम रखते हैं कि "ग्रीष्म ऋतु इसलिए होती है क्योंकि पृथ्वी सूर्य के अधिक निकट आ जाती है"। इस वैकल्पिक अवधारणा के निदान के बाद सर्वोत्तम उपचारात्मक कदम क्या होगा?',
    questionEn:
      'Assessment reveals that most Class 6 students believe "summer occurs because the Earth moves physically closer to the Sun." Following this diagnosis, what is the best remedial step?',
    optionsHi: [
      'टॉर्च व 23.5° झुके ग्लोब से दिखाना कि अक्षीय झुकाव से विपरीत ऋतुएँ कैसे बनती हैं।',
      'बच्चों को सही वाक्य बोर्ड से दस बार अपनी कॉपी में उतारने का अभ्यास कार्य देना।',
      'इस अवधारणा को कक्षा 6 के लिए अत्यंत कठिन मानकर सीधे अगले अध्याय पर बढ़ जाना।',
      'केवल 21 जून और 22 दिसंबर की संक्रांति तिथियों को बार-बार बोलकर रटवा देना।',
    ],
    optionsEn: [
      'Demonstrating with a torch and 23.5°-tilted globe how axial tilt creates opposite seasons.',
      'Making students copy the textbook explanation ten times into notebooks as a drill.',
      'Skipping this concept as overly complex for Class 6 and moving to the next unit.',
      'Having students repeatedly memorize only the solstice dates of 21 June and 22 December.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6 भूगोल (अध्याय 3) व संरचनावादी निदानात्मक शिक्षण। संज्ञानात्मक द्वंद्व (जैसे जून में भारत में गर्मी और ऑस्ट्रेलिया में सर्दी) को ग्लोब-टॉर्च मॉडल से प्रत्यक्ष दिखाने पर यह गहरी भ्रांति स्थायी रूप से दूर होती है।',
    wikhyaEn:
      'Ref: NCERT Class 6 Geography (Ch. 3) & Constructivist Remediation. Using a tilted globe and torch to show opposite hemispheres experiencing opposite seasons simultaneously resolves the distance misconception.',
  },
  {
    id: 'adv_sst_ped_53',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Portfolio Assessment',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'सामाजिक विज्ञान कक्षा में "पोर्टफोलियो आकलन" (Portfolio Assessment) के संबंध में कौन-से कथन सही हैं?\nI. यह समय की एक अवधि में विद्यार्थी द्वारा बनाए गए मानचित्र, स्रोत-विश्लेषण, निबंध व स्व-चिंतन का उद्देश्यपूर्ण संग्रह है।\nII. यह केवल सत्र के अंत में लिए गए एक दिवसीय लिखित परीक्षण का विकल्प नहीं, बल्कि विद्यार्थी की क्रमिक प्रगति का साक्ष्य देता है।\nIII. इसमें केवल वही कार्य रखे जाने चाहिए जिनमें छात्र को 100% अंक मिले हों, सुधार के प्रारूप नहीं।\nसही विकल्प चुनें:',
    questionEn:
      'Which statements are correct about "Portfolio Assessment" in Social Science?\nI. It is a purposeful collection of a learner’s maps, source analyses, essays, and reflections over a period of time.\nII. It provides longitudinal evidence of growth rather than a single end-of-term snapshot.\nIII. It should include only 100%-score final copies and exclude drafts showing improvement.\nChoose the correct option:',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: CBSE समग्र आकलन व NEP 2020। पोर्टफोलियो विद्यार्थी के प्रारंभिक प्रारूपों से परिष्कृत कार्य तक की विकास-यात्रा दिखाता है (I व II)। केवल 100% वाले कार्य रखना (III) इसकी विकासात्मक प्रकृति के विरुद्ध है।',
    wikhyaEn:
      'Ref: CBSE Assessment Guidelines & NEP 2020. Portfolios document longitudinal learning progress including drafts and reflections (I & II), not solely perfect scores (III).',
  },
  {
    id: 'adv_sst_ped_54',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Field Trip & Local Community Resources',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'एक शिक्षक कक्षा 7 के छात्रों को स्थानीय साप्ताहिक हाट/बाज़ार के क्षेत्र-भ्रमण (Field Visit) पर ले जाना चाहते हैं। इस भ्रमण को सर्वाधिक सार्थक बनाने हेतु "भ्रमण-पूर्व" (Pre-visit) सबसे आवश्यक तैयारी क्या होगी?',
    questionEn:
      'A teacher plans a field visit for Class 7 students to a local weekly market (Haat). What is the most essential "pre-visit" preparation to make this trip pedagogically effective?',
    optionsHi: [
      'छात्रों संग अवलोकन बिंदु, साक्षात्कार प्रश्नावली और सुरक्षा नियम तय करना।',
      'छात्रों को बिना किसी उद्देश्य के घूमने देना और अगले दिन निबंध लिखने को कहना।',
      'पहले से ही सभी उत्तर बोर्ड पर लिखवा देना ताकि बाज़ार में कुछ पूछना न पड़े।',
      'केवल उच्च अंक पाने वाले पाँच चुनिंदा छात्रों को ही इस क्षेत्र-भ्रमण में ले जाना।',
    ],
    optionsEn: [
      'Co-creating observation checklists, interview questions, and safety rules.',
      'Letting students wander freely without goals and assign an essay next day.',
      'Dictating every answer on the board beforehand so no inquiry is needed.',
      'Selecting only the top five exam scorers to participate in the field visit.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7 SPL-II (अध्याय 7: हमारे आस-पास के बाज़ार) व SST शिक्षणशास्त्र। संरचित अवलोकन बिंदु और छात्र-निर्मित प्रश्नावली क्षेत्र-भ्रमण को सामान्य सैर के बजाय सक्रिय सामाजिक अन्वेषण में बदल देती है।',
    wikhyaEn:
      'Ref: NCERT Class 7 SPL-II (Ch. 7) & SST Pedagogy. Co-designing observation guides and interview questions turns a field visit into purposeful social inquiry.',
  },
  {
    id: 'adv_sst_ped_55',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Oral History & Local Context',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'इतिहास शिक्षण में छात्रों को अपने दादा-दादी या बुजुर्गों से 1950–1980 के दशक के स्थानीय विद्यालयों, खेती और यातायात के बारे में साक्षात्कार करने को कहा जाता है। यह गतिविधि किस ऐतिहासिक कौशल को पोषित करती है?',
    questionEn:
      'In History class, students interview elders about local schools, farming, and transport during the 1950s–1980s. Which historical skill does this activity primarily nurture?',
    optionsHi: [
      'मौखिक इतिहास से निरंतरता-परिवर्तन समझना व स्थानीय जीवन को इतिहास से जोड़ना।',
      'केवल प्राचीन राजवंशों की वंशावली और ऐतिहासिक युद्धों की तिथियाँ याद करना।',
      'यह सिद्ध करना कि लिखित अभिलेखों का इतिहास लेखन में कोई मूल्य नहीं होता।',
      'अतीत के समाज को वर्तमान की तुलना में सदैव श्रेष्ठ या हीन घोषित कर देना।',
    ],
    optionsEn: [
      'Grasping continuity and change via oral history and linking local life to history.',
      'Memorizing royal dynastic genealogies and exact dates of historical battles.',
      'Proving that written archival records carry no historical value in research.',
      'Declaring the past either uniformly superior or inferior to the present day.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCF 2005 व NCERT इतिहास शिक्षण। मौखिक इतिहास विद्यार्थियों को दिखाता है कि इतिहास केवल राजाओं का नहीं, बल्कि आम लोगों के जीवन में आए बदलावों और निरंतरता का अध्ययन है।',
    wikhyaEn:
      'Ref: NCF 2005 & NCERT History Pedagogy. Oral history helps students grasp continuity and change while recognizing ordinary people as makers of history.',
  },
  {
    id: 'adv_sst_ped_56',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Textbook as One Resource, Not Sole Authority',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'अभिकथन (A): NCF 2005 के अनुसार सामाजिक विज्ञान की पाठ्यपुस्तक को ज्ञान का एकमात्र अंतिम स्रोत नहीं, बल्कि कई संसाधनों में से एक आरंभिक संसाधन माना जाना चाहिए।\nकारण (R): समाचार-पत्र की कतरनें, जनगणना तालिकाएँ, RTI उत्तर, संग्रहालय और स्थानीय पर्यावरण कक्षा के ज्ञान को समसामयिक व जीवंत बनाते हैं।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): According to NCF 2005, the Social Science textbook should be viewed as one starting resource among many rather than the sole final authority.\nReason (R): Newspaper clippings, census tables, RTI replies, museums, and local surroundings make classroom knowledge dynamic and contemporary.\nChoose the correct option:',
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
      'संदर्भ: NCF 2005 (पाँच मार्गदर्शक सिद्धांत — पाठ्यपुस्तक से परे शिक्षा का विस्तार)। पाठ्यपुस्तक को स्थानीय समाचार, सरकारी आँकड़ों और प्रत्यक्ष अनुभवों से जोड़ने पर रटंत प्रवृत्ति समाप्त होती है।',
    wikhyaEn:
      'Ref: NCF 2005 (Guiding Principles — enriching curriculum beyond textbooks). Combining textbooks with newspapers, census data, and local evidence keeps Social Science alive and inquiry-driven.',
  },
  {
    id: 'adv_sst_ped_57',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Timeline & BCE/CE Misconceptions',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'कक्षा 6 का एक छात्र पूछता है— "ईसा पूर्व (BCE) में 2600 BCE से 1900 BCE की ओर जाने पर संख्या छोटी क्यों हो रही है, जबकि समय आगे बढ़ रहा है?" इसे समझाने की सबसे प्रभावी शिक्षण युक्ति क्या है?',
    questionEn:
      'A Class 6 student asks, "Why do numbers decrease from 2600 BCE to 1900 BCE even though time is moving forward?" What is the most effective teaching strategy to clarify this?',
    optionsHi: [
      'गणित की संख्या रेखा से तुलना कर एक दृश्य समय-रेखा पर घटनाएँ अंकित कराना।',
      'छात्र से कहना कि इतिहास में इसे बिना तर्क पूछे जैसा है वैसा याद कर लो।',
      'BCE की सभी तिथियाँ पाठ्यक्रम से हटाकर केवल आधुनिक CE की घटनाएँ पढ़ाना।',
      'छात्र को यह बता देना कि प्राचीन काल के लोग सदैव उलटी गिनती लिखते थे।',
    ],
    optionsEn: [
      'Analogizing with a math number line and plotting dates on a visual timeline.',
      'Telling the student to accept and memorize historical dates without asking why.',
      'Dropping all BCE dates from the syllabus and teaching only modern CE events.',
      'Claiming that ancient civilizations simply preferred counting numbers backwards.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 1 (तिथियों का मतलब) व अंतर-विषयक शिक्षण। संख्या रेखा (जैसे −2600 से −1900 की ओर बढ़ना) से जोड़कर दिखाने पर छात्र BCE/CE का तार्किक आधार तुरंत समझ जाते हैं।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 1 (What Do Dates Mean?). Mapping BCE/CE onto a mathematical number line (-2600 -> -1900 -> 0 -> +1900) makes historical chronology intuitive.',
  },
  {
    id: 'adv_sst_ped_58',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Inclusive SST Teaching (CWSN)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'कक्षा 7 के भूगोल में "भारत की प्रमुख नदियाँ और पर्वत" पढ़ाते समय कक्षा में एक दृष्टिबाधित (Visually Impaired) विद्यार्थी भी है। समावेशी SST शिक्षण के अंतर्गत सबसे प्रभावी संसाधन कौन-सा होगा?',
    questionEn:
      'While teaching "Major Rivers and Mountains of India" in Class 7 Geography, there is a visually impaired student in class. Which resource is most effective for inclusive SST instruction?',
    optionsHi: [
      'उभरे हुए स्पर्शनीय मानचित्र, ब्रेल लेबल और स्पष्ट मौखिक विवरण का प्रयोग करना।',
      'मानचित्र कार्य से दृष्टिबाधित छात्र को पूरी तरह छूट देकर अलग खाली बैठा देना।',
      'रंगीन डिजिटल मानचित्र स्लाइड को और तेज़ी से बदलते हुए केवल दृश्य दिखाना।',
      'केवल भारत की प्रमुख नदियों के नाम की लंबी लिखित सूची रटने को दे देना।',
    ],
    optionsEn: [
      'Using embossed tactile maps, Braille labels, and clear verbal descriptions.',
      'Exempting the visually impaired learner from map work and leaving them idle.',
      'Switching colourful digital map slides more rapidly without verbal narration.',
      'Providing only a long plain text list of major river names to memorize.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT समावेशी भूगोल शिक्षण व RPWD 2016। स्पर्शनीय (Tactile) राहत मानचित्र (धागे से नदियाँ, उभरे हुए पर्वत) व मौखिक दिशा-संकेत दृष्टिबाधित सहित सभी विद्यार्थियों की स्थानिक समझ बढ़ाते हैं।',
    wikhyaEn:
      'Ref: NCERT Inclusive Education & RPWD Act 2016. Tactile/embossed relief maps paired with verbal spatial descriptions enable active participation for visually impaired learners.',
  },
  {
    id: 'adv_sst_ped_59',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Inquiry-Based Historical/Social Investigation',
    languageMode: 'bilingual',
    questionFormat: 'chronology',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'सामाजिक विज्ञान में "अन्वेषण-आधारित अधिगम" (Inquiry-Based Learning) के चरणों का सही वैज्ञानिक क्रम चुनिए:\n1. विभिन्न प्राथमिक व द्वितीयक स्रोतों से साक्ष्य एकत्रित करना\n2. सामाजिक/ऐतिहासिक समस्या की पहचान और शोध-प्रश्न बनाना\n3. साक्ष्यों की परस्पर पुष्टि (Corroboration) व विश्लेषण करना\n4. साक्ष्य-आधारित निष्कर्ष निकालना और कक्षा में साझा करना\nसही क्रम चुनें:',
    questionEn:
      'Select the correct sequence of stages in Inquiry-Based Learning in Social Science:\n1. Gathering evidence from diverse primary and secondary sources\n2. Identifying a social/historical problem and framing inquiry questions\n3. Corroborating and analyzing collected evidence\n4. Drawing evidence-based conclusions and sharing findings\nChoose the correct sequence:',
    optionsHi: ['2 → 1 → 3 → 4', '1 → 2 → 3 → 4', '2 → 3 → 1 → 4', '3 → 2 → 1 → 4'],
    optionsEn: ['2 → 1 → 3 → 4', '1 → 2 → 3 → 4', '2 → 3 → 1 → 4', '3 → 2 → 1 → 4'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCF 2005 (सामाजिक विज्ञान में अन्वेषण पद्धति)। अन्वेषण की प्रक्रिया सदैव समस्या व प्रश्न निर्माण (2) से प्रारंभ होकर साक्ष्य संकलन (1), साक्ष्य-पुष्टि व विश्लेषण (3) तथा निष्कर्ष प्रस्तुति (4) तक पहुँचती है।',
    wikhyaEn:
      'Ref: NCF 2005 (Social Science Inquiry). Authentic social inquiry progresses from questioning (2) -> evidence gathering (1) -> corroboration/analysis (3) -> reasoned conclusion (4).',
  },
  {
    id: 'adv_sst_ped_60',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Addressing Gender Stereotypes in Economics/Civics',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET SST हाई-लेवल · SST शिक्षणशास्त्र',
    examTagEn: 'CTET SST High-Level · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی SST ہائی لیول · تدریس سماجی علوم',
    questionHi:
      'कक्षा 7 में "लड़के और लड़कियों के रूप में बड़ा होना" अध्याय पढ़ाते समय छात्र कहते हैं कि "माँ घर पर रहती हैं, इसलिए वे कोई काम नहीं करतीं"। एक सामाजिक विज्ञान शिक्षक इस अवधारणा को कैसे संवेदनशीलता से स्पष्ट करेगा?',
    questionEn:
      'While studying "Growing Up as Boys and Girls" in Class 7, students remark, "My mother stays at home, so she does not work." How should a Social Science teacher sensitively address this?',
    optionsHi: [
      'परिवार की दैनिक समय-सारणी बनवाकर घरेलू व देखभाल श्रम के घंटों का विश्लेषण कराना।',
      'छात्रों से सहमत होना कि केवल वेतन वाले बाहरी रोजगार ही वास्तविक काम होते हैं।',
      'छात्रों को इस धारणा के लिए डाँटना और कक्षा में इस विषय पर चर्चा बंद करना।',
      'केवल पाठ्यपुस्तक की मानक परिभाषा बोर्ड पर लिखवाकर सभी छात्रों से याद कराना।',
    ],
    optionsEn: [
      'Charting a family 24-hour time diary to analyze domestic and care work hours.',
      'Agreeing with students that only salaried outside jobs count as real work.',
      'Scolding the students for this view and immediately ending class discussion.',
      'Writing only the textbook’s standard definition on the board to memorize.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, सामाजिक एवं राजनीतिक जीवन-II, अध्याय 4 (लड़के और लड़कियों के रूप में बड़ा होना)। NCERT स्वयं "समय-उपयोग सर्वेक्षण" (Time-Use Survey) द्वारा छात्रों को घरेलू व देखभाल के अदृश्य श्रम और "दोहरे बोझ" (Double Burden) की वास्तविकता का अनुभव कराता है।',
    wikhyaEn:
      'Ref: NCERT Class 7, Social & Political Life-II, Ch. 4. NCERT uses a 24-hour time-use activity so students empirically discover the intense effort and invisibility of unpaid domestic and care work.',
  },
];
