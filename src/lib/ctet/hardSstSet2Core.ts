import { CtetRawQuestion } from './types';

/**
 * 60 Brand-New High-Level SST Questions (Q31–Q90) for Hard SST Mock Test (Set H2)
 * Strictly NCERT Classes VI–VIII History (15) + Geography (15) + Civics (10) + SST Pedagogy (20)
 * Zero overlap with Hard SST Set H1 and all 13 archive papers.
 */
export const HARD_SST_SET2_CORE_60: CtetRawQuestion[] = [
  // ======================== HISTORY (15 Qs: 01–15) ========================
  {
    id: 'hard2_hist_01',
    sectionId: 'sst',
    topicTag: 'History · Neolithic Archaeological Sites',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'नवपाषाण कालीन पुरास्थलों को उनसे प्राप्त विशिष्ट पुरातात्विक साक्ष्यों से सुमेलित कीजिए:\n(a) मेहरगढ़ (बोलान दर्रा के पास) — (i) गर्तावास (जमीन के नीचे गड्ढे वाले घर), कश्मीर\n(b) बुर्ज़होम — (ii) जेडाइट पत्थर और खरल-मूसल, ब्रह्मपुत्र घाटी\n(c) कोल्डिहवा (उत्तर प्रदेश) — (iii) चावल और जानवरों की हड्डियों के प्राचीन साक्ष्य\n(d) दाओजली हेडिंग — (iv) चौकोर-आयताकार घर, गेहूँ-जौ की खेती और मृतक के साथ बकरी दफनाने के साक्ष्य\nसही कूट चुनें:',
    questionEn:
      'Match the Neolithic archaeological sites with their characteristic findings:\n(a) Mehrgarh (near Bolan Pass) — (i) Pit-houses dug into the ground, Kashmir\n(b) Burzahom — (ii) Jadeite stone and mortars/pestles, Brahmaputra valley\n(c) Koldihwa (Uttar Pradesh) — (iii) Early evidence of rice and fragmentary animal bones\n(d) Daojali Hading — (iv) Square/rectangular houses, wheat-barley farming, and burial with goats\nSelect the correct code:',
    optionsHi: [
      'a-iv, b-i, c-iii, d-ii',
      'a-iv, b-iii, c-i, d-ii',
      'a-i, b-iv, c-iii, d-ii',
      'a-ii, b-i, c-iii, d-iv',
    ],
    optionsEn: [
      'a-iv, b-i, c-iii, d-ii',
      'a-iv, b-iii, c-i, d-ii',
      'a-i, b-iv, c-iii, d-ii',
      'a-ii, b-i, c-iii, d-iv',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 2 (आखेट–खाद्य संग्रह से भोजन उत्पादन तक)। मेहरगढ़ (iv), बुर्ज़होम (i), कोल्डिहवा (iii), और दाओजली हेडिंग (ii)।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 2. Mehrgarh -> (iv), Burzahom -> (i), Koldihwa -> (iii), Daojali Hading -> (ii).',
  },
  {
    id: 'hard2_hist_02',
    sectionId: 'sst',
    topicTag: 'History · Rigvedic Society & Megaliths (Inamgaon)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'ऋग्वैदिक काल और महापाषाण (Megalithic) कब्रों के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\nI. ऋग्वेद में वर्णित "राजा" के पास न तो राजधानियाँ व महल थे, न ही स्थायी सेना और न ही वे नियमित कर वसूलते थे।\nII. ब्रह्मगिरि जैसे महापाषाण स्थलों में कब्रों से प्राप्त सोने के मनकों व शंखों की संख्या में अंतर तत्कालीन सामाजिक असमानता का संकेत देता है।\nIII. इनामगाँव में मृतकों को केवल पूर्व-पश्चिम दिशा में बिना किसी बर्तन के दफनाया जाता था।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding the Rigvedic period and Megalithic burials:\nI. Rajas mentioned in the Rigveda did not have capitals, palaces, or standing armies, nor did they collect regular taxes.\nII. Differences in grave goods (gold beads, conch shells) at Megalithic sites like Brahmagiri indicate social inequality.\nIII. At Inamgaon, the dead were buried exclusively east-west without any pottery vessels.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 4 (क्या बताती हैं हमें किताबें और कब्रें)। इनामगाँव में मृतकों को सामान्यतः सीधा लिटाकर सिर उत्तर की ओर रखा जाता था और साथ में भोजन-जल के बर्तन रखे जाते थे। अतः कथन III गलत, जबकि I और II सही हैं।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 4. Statements I and II are accurate; III is false because burials at Inamgaon were generally laid out north-south with food/water vessels.',
  },
  {
    id: 'hard2_hist_03',
    sectionId: 'sst',
    topicTag: 'History · Buddhism, Jainism & Sangha Rules',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'बौद्ध एवं जैन परंपराओं तथा "संघ" के नियमों के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. बुद्ध और महावीर दोनों ने जनसामान्य की भाषा "प्राकृत" में उपदेश दिए ताकि साधारण लोग उनके संदेश समझ सकें।\nII. "विनय पिटक" से ज्ञात होता है कि बौद्ध संघ में स्त्रियों और पुरुषों के रहने की अलग व्यवस्था थी तथा प्रवेश हेतु बच्चों को माता-पिता और दासों को स्वामी की अनुमति लेनी पड़ती थी।\nIII. अधिकांश किसानों के लिए जैन धर्म के कठोर अहिंसा नियमों का पालन करना व्यापारियों की तुलना में अधिक आसान था।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements about Buddhism, Jainism, and the rules of the Sangha:\nI. Both the Buddha and Mahavira taught in Prakrit so ordinary people could understand their message.\nII. The Vinaya Pitaka records separate branches for men and women in the Buddhist Sangha, requiring parental permission for children and master’s permission for slaves.\nIII. Following strict Jain rules of ahimsa was easier for farmers than for traders.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 6 (नए प्रश्न नए विचार)। कथन I व II सही हैं। कथन III गलत है क्योंकि किसानों को फसल बचाने हेतु कीड़े-मकोड़ों को मारना पड़ता था, इसलिए मुख्यतः व्यापारियों ने जैन धर्म का अधिक समर्थन किया।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 6. I and II are true; III is false because farmers had to kill insects to protect crops, so traders supported Jainism more widely.',
  },
  {
    id: 'hard2_hist_04',
    sectionId: 'sst',
    topicTag: 'History · Mauryan Empire & Megasthenes',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'मौर्य साम्राज्य के प्रशासन के संदर्भ में राजधानी पाटलिपुत्र और प्रांतीय केंद्रों (तक्षशिला व उज्जैन) के बीच क्या महत्वपूर्ण प्रशासनिक भिन्नता थी?',
    questionEn:
      'In the Mauryan Empire, what was the key administrative distinction between the region around Pataliputra and distant provincial centres like Taxila and Ujjain?',
    optionsHi: [
      'पाटलिपुत्र पर सम्राट का सीधा नियंत्रण था; तक्षशिला व उज्जैन में राजकुमार राज्यपाल होते थे।',
      'तक्षशिला व उज्जैन पर सम्राट स्वयं प्रतिदिन दरबार लगाते थे और पाटलिपुत्र स्वतंत्र गणराज्य था।',
      'मौर्य साम्राज्य के सभी सुदूर जंगलों से नियमित भूमि-कर के बजाय कोई नजराना नहीं लिया जाता था।',
      'तक्षशिला को मध्य एशिया के बजाय मुख्यतः दक्षिण भारत जाने का प्रमुख व्यापारिक द्वार माना जाता था।',
    ],
    optionsEn: [
      'Pataliputra lay under direct imperial control; princes governed Taxila and Ujjain.',
      'The emperor held daily court at Taxila and Ujjain while Pataliputra was a republic.',
      'No tribute or forest produce was ever collected from any forested border regions.',
      'Taxila served as the main gateway to South India rather than north-west Asia.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 7 (मौर्य साम्राज्य का प्रशासन)। पाटलिपुत्र के आसपास सीधा शाही नियंत्रण था; तक्षशिला (उत्तर-पश्चिम व मध्य एशिया का मार्ग) व उज्जैन (उत्तर-दक्षिण मार्ग) प्रांतीय राजधानियाँ थीं।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 7. Pataliputra was directly administered by the emperor; Taxila (gateway to NW/Central Asia) and Ujjain (North-South route) were governed by royal princes.',
  },
  {
    id: 'hard2_hist_05',
    sectionId: 'sst',
    topicTag: 'History · Ancient Villages & Arikamedu Port',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'लगभग 2200 वर्ष पूर्व भारतीय उपमहाद्वीप के ग्रामीण समाज और व्यापारिक शब्दों को सही अर्थ से सुमेलित कीजिए:\n(a) वेल्लालर (तमिल क्षेत्र) — (i) उत्तर भारत का ग्राम प्रधान जो न्यायाधीश व पुलिस का काम भी करता था\n(b) उणवार (तमिल क्षेत्र) — (ii) बड़े भूस्वामी\n(c) ग्रामभोजक — (iii) भूमध्यसागरीय क्षेत्र का दो हत्थों वाला शराब/तेल का जार (अरिकामेडु से प्राप्त)\n(d) एम्फोरा (Amphorae) — (iv) साधारण हलवाहे (किसान)\nसही कूट चुनें:',
    questionEn:
      'Match the rural social groups and trade terms (~2200 years ago) with their exact meaning:\n(a) Vellalar (Tamil region) — (i) Village headman in northern India who also acted as judge and policeman\n(b) Uzhavar (Tamil region) — (ii) Large landowners\n(c) Gramabhojaka — (iii) Tall double-handled Mediterranean jar found at Arikamedu\n(d) Amphorae — (iv) Ordinary ploughmen\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-iv, c-i, d-iii',
      'a-iv, b-ii, c-i, d-iii',
      'a-ii, b-i, c-iv, d-iii',
      'a-iii, b-iv, c-i, d-ii',
    ],
    optionsEn: [
      'a-ii, b-iv, c-i, d-iii',
      'a-iv, b-ii, c-i, d-iii',
      'a-ii, b-i, c-iv, d-iii',
      'a-iii, b-iv, c-i, d-ii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 8 (खुशहाल गाँव और समृद्ध शहर)। तमिल क्षेत्र में वेल्लालर = बड़े भूस्वामी (ii), उणवार = साधारण हलवाहे (iv), कडैसियार/अदिमई = भूमिहीन मजदूर; उत्तर में ग्रामभोजक = ग्राम प्रधान (i); अरिकामेडु (पुदुच्चेरी) से रोमन एम्फोरा (iii) मिले।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 8. Vellalar -> (ii), Uzhavar -> (iv), Gramabhojaka -> (i), Amphorae -> (iii).',
  },
  {
    id: 'hard2_hist_06',
    sectionId: 'sst',
    topicTag: 'History · Ancient Architecture & Literature',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'प्राचीन भारतीय स्थापत्य और साहित्य के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. आरंभिक हिंदू मंदिरों का सबसे महत्वपूर्ण भाग "गर्भगृह" था जहाँ मुख्य देवी या देवता की मूर्ति रखी जाती थी, और भीतरगाँव में इसके ऊपर "शिखर" बनाया गया।\nII. प्रसिद्ध तमिल महाकाव्य "शिलप्पधिकारम" की रचना इलांगो ने की थी, जिसमें कोवलन, कण्णगी और माधवी की कथा है।\nIII. गणितज्ञ-खगोलशास्त्री आर्यभट्ट ने तर्क दिया कि पृथ्वी के अपनी धुरी पर चक्कर काटने से दिन-रात होते हैं।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding ancient Indian architecture and texts:\nI. The most important part of early Hindu temples was the "Garbhagriha" where the image of the chief deity was placed, topped by a "Shikhara" as at Bhitargaon.\nII. The famous Tamil epic "Silappadikaram" was composed by Ilango, narrating the story of Kovalan, Kannagi, and Madhavi.\nIII. Mathematician-astronomer Aryabhata stated that day and night were caused by the rotation of the Earth on its axis.\nWhich statements are correct?',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, हमारे अतीत-I, अध्याय 10/11 (इमारतें, चित्र तथा किताबें)। गर्भगृह-शिखर, इलांगो का शिलप्पधिकारम और आर्यभट्ट का पृथ्वी के घूर्णन व ग्रहण का वैज्ञानिक स्पष्टीकरण—तीनों तथ्य पूर्णतः सत्य हैं।',
    wikhyaEn:
      'Ref: NCERT Class 6, Our Pasts-I, Ch. 10/11 (Buildings, Paintings and Books). All three statements are directly drawn from NCERT.',
  },
  {
    id: 'hard2_hist_07',
    sectionId: 'sst',
    topicTag: 'History · Tripartite Struggle & Al-Biruni',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'गंगा घाटी के महत्वपूर्ण नगर "कन्नौज" पर नियंत्रण के लिए सदियों तक चले "त्रिपक्षीय संघर्ष" (Tripartite Struggle) में कौन-से तीन राजवंश शामिल थे, और महमूद गज़नी के आदेश पर उपमहाद्वीप का लेखा-जोखा "किताब-उल-हिंद" किस विद्वान ने लिखा?',
    questionEn:
      'Which three dynasties fought the centuries-long "Tripartite Struggle" over Kanauj in the Ganga valley, and which scholar wrote "Kitab-ul-Hind" on the subcontinent at Mahmud of Ghazni’s behest?',
    optionsHi: [
      'गुर्जर-प्रतिहार, राष्ट्रकूट और पाल वंश ; विद्वान: अल-बिरूनी',
      'चोल, चेर और पांड्य वंश ; विद्वान: इब्न बतूता',
      'चाहमान, ग़ौरी और तुगलक वंश ; विद्वान: मिन्हाज-ए-सिराज',
      'गुप्त, वाकाटक और पल्लव वंश ; विद्वान: फाह्यान',
    ],
    optionsEn: [
      'Gurjara-Pratiharas, Rashtrakutas, and Palas ; Scholar: Al-Biruni',
      'Cholas, Cheras, and Pandyas ; Scholar: Ibn Battuta',
      'Chahamanas, Ghurids, and Tughluqs ; Scholar: Minhaj-i-Siraj',
      'Guptas, Vakatakas, and Pallavas ; Scholar: Fa Xian',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारे अतीत-II, अध्याय 2 (नए राजा और उनके राज्य)। कन्नौज पर नियंत्रण हेतु गुर्जर-प्रतिहार, राष्ट्रकूट और पाल वंशों में त्रिपक्षीय संघर्ष चला; अल-बिरूनी ने संस्कृत विद्वानों से परामर्श कर अरबी में "किताब-उल-हिंद" लिखी।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Pasts-II, Ch. 2. The Tripartite Struggle involved Gurjara-Pratiharas, Rashtrakutas, and Palas; Al-Biruni authored Kitab-ul-Hind in Arabic.',
  },
  {
    id: 'hard2_hist_08',
    sectionId: 'sst',
    topicTag: 'History · Mughal Architecture (Chahar Bagh & Pietra Dura)',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'मध्यकालीन व मुगल स्थापत्य कला की शब्दावली को उसके सटीक अर्थ से सुमेलित कीजिए:\n(a) चारबाग (Chahar Bagh) — (i) उत्कीर्णित संगमरमर या बलुआ पत्थर पर रंगीन कठोर पत्थरों की जड़ाई\n(b) पितरा-दूरा (Pietra Dura) — (ii) चार समान हिस्सों में बँटे औपचारिक सममित उद्यान\n(c) हश्त-बिहिश्त (Hasht Bihisht) — (iii) ऊँचा भव्य मेहराबदार प्रवेशद्वार (जैसे ताजमहल या हुमायूँ का मकबरा)\n(d) पिश्ताक़ (Pishtaq) — (iv) एक केंद्रीय कक्ष जो आठ कमरों से घिरा हो ("आठ स्वर्ग")\nसही कूट चुनें:',
    questionEn:
      'Match the Mughal architectural terms with their precise meanings:\n(a) Chahar Bagh — (i) Coloured, hard stones inlaid into depressions carved in marble or sandstone\n(b) Pietra Dura — (ii) Symmetrical formal garden divided into four equal quarters\n(c) Hasht Bihisht — (iii) Tall central arched gateway (seen in Humayun’s tomb / Taj Mahal)\n(d) Pishtaq — (iv) Central hall surrounded by eight rooms ("eight paradises")\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-i, c-iv, d-iii',
      'a-i, b-ii, c-iv, d-iii',
      'a-ii, b-iv, c-i, d-iii',
      'a-iii, b-i, c-iv, d-ii',
    ],
    optionsEn: [
      'a-ii, b-i, c-iv, d-iii',
      'a-i, b-ii, c-iv, d-iii',
      'a-ii, b-iv, c-i, d-iii',
      'a-iii, b-i, c-iv, d-ii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारे अतीत-II, अध्याय 5 (शासक और इमारतें)। चारबाग (ii), पितरा-दूरा (i), हश्त-बिहिश्त (iv), और पिश्ताक़ (iii)।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Pasts-II, Ch. 5 (Rulers and Buildings). Chahar Bagh -> (ii), Pietra Dura -> (i), Hasht Bihisht -> (iv), Pishtaq -> (iii).',
  },
  {
    id: 'hard2_hist_09',
    sectionId: 'sst',
    topicTag: 'History · Medieval Towns (Hampi, Surat, Masulipatnam)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'मध्यकालीन नगरों—हम्पी, सूरत और मसूलीपट्टनम—के विषय में निम्नलिखित कथनों पर विचार कीजिए:\nI. विजयनगर साम्राज्य की राजधानी हम्पी की किलेबंदी की दीवारों के निर्माण में किसी गारे या चूने के बजाय शिलाखंडों को आपस में फँसाकर (Interlocking) जोड़ा गया था।\nII. सूरत को "मक्का का प्रस्थान द्वार" कहा जाता था और इसकी काठियावाड़ी सेठों की "हुंडियों" को काहिरा, बसरा व एंटवर्प तक मान्यता प्राप्त थी।\nIII. मसूलीपट्टनम कृष्णा नदी के डेल्टा पर स्थित एक महत्वपूर्ण बंदरगाह नगर था जहाँ डच व अंग्रेज़ी दोनों ईस्ट इंडिया कंपनियों ने नियंत्रण हेतु संघर्ष किया।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements about the medieval towns of Hampi, Surat, and Masulipatnam:\nI. No mortar or cementing agent was used in the fortified walls of Hampi (Vijayanagara); wedge-shaped stone blocks were interlocked together.\nII. Surat was called the "Gate to Mecca", and hundis issued by Kathiawad seths were honoured as far away as Cairo, Basra, and Antwerp.\nIII. Masulipatnam lay on the delta of the Krishna River and became a focal point of Dutch and English East India Company rivalry.\nWhich statements are correct?',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारे अतीत-II, अध्याय 6 (नगर, व्यापारी और शिल्पीजन)। हम्पी की इंटरलॉकिंग पत्थर दीवारें, सूरत की अंतरराष्ट्रीय हुंडियाँ तथा मसूलीपट्टनम का कृष्णा डेल्टा व्यापार—तीनों तथ्य सटीक हैं।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Pasts-II, Ch. 6 (Towns, Traders and Craftspersons). All three historical facts match NCERT precisely.',
  },
  {
    id: 'hard2_hist_10',
    sectionId: 'sst',
    topicTag: 'History · Tribal Kingdoms: Gonds & Ahoms',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'गोंड और अहोम राज्यों की प्रशासनिक व्यवस्था के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\nI. गोंड राज्य (गढ़ कटंगा) गढ़ों में विभाजित था; प्रत्येक गढ़ 84 गाँवों की "चौरासी" और फिर 12-12 गाँवों के "बरहोत" में बँटा था।\nII. अहोम राज्य (असम) बेगार (Forced Labour) पर निर्भर था; राज्य के लिए इस प्रकार श्रम करने वाले लोगों को "पाइक" (Paiks) कहा जाता था।\nIII. "बुरंजी" नामक ऐतिहासिक कृतियों को पहले अहोम भाषा और फिर असमिया में लिखा गया था।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding the Gond and Ahom kingdoms:\nI. The Gond kingdom of Garha Katanga was divided into garhs, further subdivided into units of 84 villages (chaurasi) and 12 villages (barhot).\nII. The Ahom state depended on forced labour; those forced to work for the state were called "Paiks".\nIII. Historical chronicles called "Buranjis" were written first in the Ahom language and then in Assamese.\nWhich statements are correct?',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारे अतीत-II, अध्याय 7 (जनजातियाँ, खानाबदोश और एक जगह बसे हुए समुदाय)। गढ़-चौरासी-बरहोत (गोंड) तथा पाइक प्रणाली व बुरंजी इतिहास (अहोम) तीनों तथ्य NCERT के मूल बिंदु हैं।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Pasts-II, Ch. 7 (Tribes, Nomads and Settled Communities). All three statements accurately describe Gond and Ahom administration.',
  },
  {
    id: 'hard2_hist_11',
    sectionId: 'sst',
    topicTag: 'History · Regional Cultures (Manipravalam, Kathak, Kangra)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      '14वीं सदी का ग्रंथ "लीलातिलकम" (जो व्याकरण और काव्यशास्त्र से संबंधित है) "मणिप्रवालम" शैली में लिखा गया था। "मणिप्रवालम" (शाब्दिक अर्थ: हीरा और मूँगा) किन दो भाषाओं के संगम को दर्शाता है?',
    questionEn:
      'The 14th-century text "Lilatilakam", dealing with grammar and poetics, was composed in "Manipravalam" (literally "diamonds and corals"). Which two languages did Manipravalam combine?',
    optionsHi: [
      'संस्कृत और क्षेत्रीय मलयालम भाषा',
      'फ़ारसी और क्षेत्रीय ब्रजभाषा',
      'अरबी और शास्त्रीय तमिल भाषा',
      'प्राचीन पाली और प्राकृत भाषा',
    ],
    optionsEn: [
      'Sanskrit and regional Malayalam',
      'Persian and regional Brajbhasha',
      'Arabic and classical Tamil',
      'Ancient Pali and Prakrit',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारे अतीत-II, अध्याय 9 (क्षेत्रीय संस्कृतियों का निर्माण)। केरल के महोदयपुरम के चेर राज्य में मलयालम और संस्कृत के संयोग से "मणिप्रवालम" शैली विकसित हुई जिसमें "लीलातिलकम" लिखा गया।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Pasts-II, Ch. 9 (The Making of Regional Cultures). Manipravalam combined Sanskrit and the regional language (Malayalam).',
  },
  {
    id: 'hard2_hist_12',
    sectionId: 'sst',
    topicTag: 'History · Marathas (Chauth & Sardeshmukhi) and Sikhs (Rakhi)',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      '18वीं शताब्दी के मराठा एवं सिख राजनीतिक संगठनों से जुड़ी शब्दावली को सही अर्थ से सुमेलित कीजिए:\n(a) चौथ (Chauth) — (i) दक्कन में मुख्य राजस्व संग्रहकर्ता को दिए जाने वाले भू-राजस्व का 9–10% हिस्सा\n(b) सरदेशमुखी — (ii) जमींदारों द्वारा वसूले जाने वाले भू-राजस्व का 25% हिस्सा जो मराठा वसूलते थे\n(c) राखी व्यवस्था (सिख) — (iii) किसानों से उनकी उपज का 20% कर लेकर उन्हें संरक्षण प्रदान करना\n(d) दल खालसा — (iv) सिख जत्थों व मिस्लों की संयुक्त सेना जो बैसाखी व दिवाली पर अमृतसर में गुरमता लेती थी\nसही कूट चुनें:',
    questionEn:
      'Match the 18th-century Maratha and Sikh terms with their exact meaning:\n(a) Chauth — (i) 9–10% of land revenue paid to the head revenue collector in the Deccan\n(b) Sardeshmukhi — (ii) 25% of the land revenue claimed by zamindars, collected by the Marathas\n(c) Rakhi system (Sikhs) — (iii) Offering protection to cultivators in exchange for a 20% tax on produce\n(d) Dal Khalsa — (iv) Combined army of Sikh jathas/misls meeting at Amritsar to take collective resolutions (gurmatas)\nSelect the correct code:',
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
      'संदर्भ: NCERT कक्षा 7, हमारे अतीत-II, अध्याय 10 (अठारहवीं शताब्दी में नए राजनीतिक गठन)। चौथ = 25% (ii), सरदेशमुखी = 9–10% (i), राखी व्यवस्था = 20% कर के बदले संरक्षण (iii), और दल खालसा = संयुक्त सिख सेना व गुरमता (iv)।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Pasts-II, Ch. 10. Chauth -> (ii), Sardeshmukhi -> (i), Rakhi -> (iii), Dal Khalsa -> (iv).',
  },
  {
    id: 'hard2_hist_13',
    sectionId: 'sst',
    topicTag: 'History · Indian Textiles, Calico Act & Wootz Steel',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'अभिकथन (A): 1720 में ब्रिटिश सरकार ने इंग्लैंड में छींटदार भारतीय सूती कपड़े (Chintz) के इस्तेमाल पर पाबंदी लगाने के लिए "कैलिको अधिनियम" (Calico Act) पारित किया।\nकारण (R): इंग्लैंड के ऊन व रेशम निर्माता भारत से आयातित उच्च गुणवत्ता वाले सूती कपड़ों की लोकप्रियता से चिंतित थे और अपने घरेलू बाजार को सुरक्षित करना चाहते थे।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): In 1720, the British government enacted the "Calico Act" banning the use of printed Indian cotton textiles (chintz) in England.\nReason (R): Wool and silk makers in England protested against the popularity of fine Indian cotton imports and sought to protect their domestic market.\nChoose the correct option:',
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
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 6 (बुनकर, लोहा बनाने वाले और फैक्ट्री मालिक)। भारतीय छींट, जामदानी व बंडाना कपड़ों के यूरोपीय बाजार में प्रभुत्व के विरोध में ब्रिटिश ऊन-रेशम उत्पादकों के दबाव पर 1720 का कैलिको एक्ट लाया गया।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 6 (Weavers, Iron Smelters and Factory Owners). Protectionist pressure from English wool and silk producers led directly to the Calico Act of 1720.',
  },
  {
    id: 'hard2_hist_14',
    sectionId: 'sst',
    topicTag: 'History · Colonial Education (Wood’s Despatch, Gandhi & Tagore)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'औपनिवेशिक भारत में शिक्षा नीतियों और भारतीय विचारकों के दृष्टिकोण के विषय में निम्नलिखित कथनों पर विचार कीजिए:\nI. 1854 के "वुड के नीतिपत्र" (Wood’s Despatch) ने तर्क दिया कि यूरोपीय शिक्षा से भारतीयों की रुचि ब्रिटिश वस्तुओं के प्रति बढ़ेगी और कंपनी को विश्वसनीय सिविल सेवक मिलेंगे।\nII. महात्मा गांधी और रवींद्रनाथ टैगोर दोनों औपनिवेशिक शिक्षा के आलोचक थे, किंतु गांधी पश्चिमी आधुनिक तकनीक व मशीनों के तीव्र आलोचक थे जबकि टैगोर आधुनिक विज्ञान-प्रौद्योगिकी को भारतीय परंपरा के साथ जोड़ना चाहते थे।\nIII. विलियम एडम की रिपोर्ट के अनुसार बंगाल-बिहार की स्थानीय पाठशालाओं में फसल कटाई के समय भी कक्षाएँ कठोर समय-सारणी से बंद नहीं होती थीं।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements on colonial education policies and Indian thinkers:\nI. Wood’s Despatch (1854) argued that European education would create demand for British goods and supply trustworthy civil servants.\nII. Both Mahatma Gandhi and Rabindranath Tagore critiqued colonial schooling, yet Gandhi strongly opposed Western machinery while Tagore wanted to combine modern science/technology with Indian traditions.\nIII. According to William Adam’s report, local pathshalas in Bengal-Bihar followed rigid timetables that never paused during harvest time.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 7 (देशी जनता को सभ्य बनाना, राष्ट्र को शिक्षित करना)। स्थानीय पाठशालाएँ अत्यंत लचीली थीं और फसल कटाई के दिनों में बंद रहती थीं ताकि किसान परिवार के बच्चे खेतों में काम कर सकें; अतः III गलत है, जबकि I और II बिल्कुल सही हैं।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 7. I and II are accurate; III is false because local pathshalas were highly flexible and paused during harvest seasons.',
  },
  {
    id: 'hard2_hist_15',
    sectionId: 'sst',
    topicTag: 'History · India After Independence (Constitution & Linguistic States)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · इतिहास (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · History (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تاریخ',
    questionHi:
      'स्वतंत्रता के बाद भारत के संवैधानिक व प्रशासनिक निर्माण के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. भारतीय संविधान ने केंद्र व राज्यों के बीच शक्तियों को तीन सूचियों—संघ सूची (कराधान/रक्षा/विदेश), राज्य सूची (शिक्षा/स्वास्थ्य मूलतः) और समवर्ती सूची (वन/कृषि)—में विभाजित किया।\nII. पोट्टी श्रीरामुलु के 58 दिनों के अनशन और निधन के बाद 1 अक्टूबर 1953 को भाषाई आधार पर पहला नया राज्य "आंध्र" बना।\nIII. भाषाई राज्यों के गठन ने भारत की राष्ट्रीय एकता को कमजोर करने के बजाय और अधिक सुदृढ़ बनाया।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding India’s constitutional and administrative shaping after Independence:\nI. The Constitution divided powers into three lists—Union List (taxes, defence, foreign affairs), State List, and Concurrent List (forests, agriculture).\nII. Following Potti Sriramulu’s 58-day fast and death, the new linguistic state of Andhra came into being on 1 October 1953.\nIII. Far from dividing India, linguistic states actually strengthened national unity.\nWhich statements are correct?',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 10 (स्वतंत्रता के बाद)। ये तीनों तथ्य (तीन सूचियाँ, 1953 में आंध्र प्रदेश का गठन, और भाषाई पुनर्गठन से एकता की मजबूती) NCERT में स्पष्ट रूप से वर्णित हैं।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 10 (India After Independence). All three statements match NCERT’s account of post-independence nation-building.',
  },

  // ======================== GEOGRAPHY (15 Qs: 16–30) ========================
  {
    id: 'hard2_geo_16',
    sectionId: 'sst',
    topicTag: 'Geography · Solar System (Inner vs Outer Planets)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'सौरमंडल के ग्रहों और क्षुद्रग्रहों के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. बुध, शुक्र, पृथ्वी और मंगल आंतरिक ग्रह (Inner Planets) हैं जो सूर्य के बहुत निकट हैं और चट्टानों से बने हैं।\nII. असंख्य छोटे पिंड जो क्षुद्रग्रह (Asteroids) कहलाते हैं, मुख्यतः मंगल और बृहस्पति की कक्षाओं के बीच पाए जाते हैं।\nIII. बृहस्पति, शनि और यूरेनस के चारों ओर छल्ले (Rings) नहीं होते; केवल पृथ्वी के चारों ओर छल्ले हैं।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding planets and asteroids in our Solar System:\nI. Mercury, Venus, Earth, and Mars are inner planets very close to the Sun and made up of rocks.\nII. Numerous tiny bodies called Asteroids are found mainly between the orbits of Mars and Jupiter.\nIII. Jupiter, Saturn, and Uranus do not have rings; only Earth possesses planetary rings.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, पृथ्वी: हमारा आवास, अध्याय 1 (सौरमंडल में पृथ्वी)। बृहस्पति, शनि और यूरेनस के चारों ओर मलबे के छल्ले (Rings) होते हैं, पृथ्वी के नहीं। अतः कथन III गलत, जबकि I और II पूर्णतः सही हैं।',
    wikhyaEn:
      'Ref: NCERT Class 6, The Earth Our Habitat, Ch. 1. Statements I and II are accurate; III is false because Jupiter, Saturn, and Uranus have belts of rings around them.',
  },
  {
    id: 'hard2_geo_17',
    sectionId: 'sst',
    topicTag: 'Geography · Heat Zones of the Earth',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'अभिकथन (A): कर्क रेखा (23½° उ.) और मकर रेखा (23½° द.) के बीच के सभी अक्षांशों पर सूर्य वर्ष में कम-से-कम एक बार दोपहर में ठीक सिर के ऊपर चमकता है, इसलिए यह क्षेत्र सर्वाधिक ऊष्मा प्राप्त करता है।\nकारण (R): इसके विपरीत, शीतोष्ण और शीत कटिबंधों में सूर्य की किरणें तिरछी पड़ती हैं जिससे वे बड़े क्षेत्रफल पर फैल जाती हैं और तापमान कम रहता है।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): The mid-day Sun shines directly overhead at least once a year on all latitudes between the Tropic of Cancer (23½° N) and Tropic of Capricorn (23½° S), making the Torrid Zone receive maximum heat.\nReason (R): By contrast, in the Temperate and Frigid Zones the Sun’s rays fall at slanting angles, spreading over a wider area with lower intensity.\nChoose the correct option:',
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
      'संदर्भ: NCERT कक्षा 6, पृथ्वी: हमारा आवास, अध्याय 2 (पृथ्वी के ताप कटिबंध)। उष्ण कटिबंध (23½° उ. से 23½° द.) में सीधी किरणें पड़ती हैं, जबकि ध्रुवों की ओर कोण तिरछा होने से तापमान घटता जाता है।',
    wikhyaEn:
      'Ref: NCERT Class 6, The Earth Our Habitat, Ch. 2 (Heat Zones of the Earth). Overhead rays concentrate heat in the Torrid Zone while slanting rays reduce heat intensity toward the poles.',
  },
  {
    id: 'hard2_geo_18',
    sectionId: 'sst',
    topicTag: 'Geography · Types of Mountains & Landforms',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'विश्व के प्रमुख पर्वतों को उनके निर्माण प्रकार से सुमेलित कीजिए:\n(a) हिमालय और आल्प्स — (i) भ्रंशोत्थ पर्वत (Block Mountains — उत्खंड व द्रोणिका भ्रंश)\n(b) यूरोप की राइन घाटी और वॉसजेस पर्वत — (ii) ज्वालामुखी पर्वत (Volcanic Mountains)\n(c) माउंट किलिमंजारो (अफ्रीका) और फ्यूजियामा (जापान) — (iii) युवा वलित पर्वत (Young Fold Mountains)\n(d) अरावली श्रृंखला (भारत) और यूराल पर्वत — (iv) अत्यंत प्राचीन वलित पर्वत (अपरदन से घिसे हुए)\nसही कूट चुनें:',
    questionEn:
      'Match the world’s mountain ranges with their geological type:\n(a) Himalayas and Alps — (i) Block Mountains (horst and graben)\n(b) Rhine Valley and Vosges Mountain (Europe) — (ii) Volcanic Mountains\n(c) Mt. Kilimanjaro (Africa) and Mt. Fujiyama (Japan) — (iii) Young Fold Mountains\n(d) Aravali Range (India) and Ural Mountains — (iv) Very old Fold Mountains worn down by erosion\nSelect the correct code:',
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
      'संदर्भ: NCERT कक्षा 6, पृथ्वी: हमारा आवास, अध्याय 6 (पृथ्वी के प्रमुख स्थलरूप)। हिमालय/आल्प्स = युवा वलित (iii), राइन घाटी/वॉसजेस = भ्रंशोत्थ (i), किलिमंजारो/फ्यूजियामा = ज्वालामुखी (ii), अरावली/यूराल = प्राचीन वलित (iv)।',
    wikhyaEn:
      'Ref: NCERT Class 6, The Earth Our Habitat, Ch. 6 (Major Landforms). Himalayas/Alps -> (iii), Rhine/Vosges -> (i), Kilimanjaro/Fujiyama -> (ii), Aravali/Urals -> (iv).',
  },
  {
    id: 'hard2_geo_19',
    sectionId: 'sst',
    topicTag: 'Geography · Physical Divisions of India (Rivers & Ghats)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'भारत के भौतिक विभाजन के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\nI. पश्चिमी घाट (सह्याद्रि) का विस्तार लगभग एकसमान व अविच्छिन्न है, जबकि पूर्वी घाट बीच-बीच में नदियों द्वारा कटा-फटा व असमान है।\nII. नर्मदा और तापी पश्चिम की ओर बहने वाली नदियाँ हैं जो अरब सागर में गिरती हैं, जबकि महानदी, गोदावरी, कृष्णा और कावेरी बंगाल की खाड़ी में गिरती हैं।\nIII. लक्षद्वीप द्वीपसमूह बंगाल की खाड़ी में स्थित है जबकि अंडमान-निकोबार अरब सागर में प्रवाल द्वीप हैं।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding India’s physical divisions:\nI. The Western Ghats (Sahyadris) are almost continuous, whereas the Eastern Ghats are broken and uneven.\nII. Narmada and Tapi are west-flowing rivers draining into the Arabian Sea, while Mahanadi, Godavari, Krishna, and Kaveri drain into the Bay of Bengal.\nIII. Lakshadweep lies in the Bay of Bengal while Andaman-Nicobar are coral islands in the Arabian Sea.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, पृथ्वी: हमारा आवास, अध्याय 7 (हमारा देश: भारत)। कथन III उलटा दिया गया है: लक्षद्वीप अरब सागर में स्थित प्रवाल द्वीप हैं, और अंडमान-निकोबार बंगाल की खाड़ी में स्थित हैं। अतः केवल I और II सही हैं।',
    wikhyaEn:
      'Ref: NCERT Class 6, The Earth Our Habitat, Ch. 7 (Our Country – India). Lakshadweep are coral islands in the Arabian Sea, and Andaman-Nicobar lie in the Bay of Bengal (III is false).',
  },
  {
    id: 'hard2_geo_20',
    sectionId: 'sst',
    topicTag: 'Geography · Retreating Monsoon & Indian Vegetation',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'शरद ऋतु (अक्टूबर–नवंबर) में मानसून के लौटने (Retreating Monsoon) के समय पवनें स्थल भागों से लौटकर बंगाल की खाड़ी की ओर बहती हैं। भारत के किन दो दक्षिणी राज्यों में इस लौटते मानसून से प्रमुख वर्षा होती है?',
    questionEn:
      'During the Season of Retreating Monsoons (Autumn), winds move back from the mainland toward the Bay of Bengal. Which two southern states of India receive major rainfall during this season?',
    optionsHi: [
      'तमिलनाडु और तटीय आंध्र प्रदेश',
      'पश्चिमी राजस्थान और कच्छ गुजरात',
      'उत्तरी पंजाब और मैदानी हरियाणा',
      'हिमाचल प्रदेश और उत्तराखंड क्षेत्र',
    ],
    optionsEn: [
      'Tamil Nadu and Coastal Andhra Pradesh',
      'Western Rajasthan and arid Gujarat',
      'Northern Punjab and plains of Haryana',
      'Himachal Pradesh and Uttarakhand hills',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, पृथ्वी: हमारा आवास, अध्याय 8 (भारत: जलवायु, वनस्पति तथा वन्य प्राणी)। लौटते हुए मानसून की पवनें बंगाल की खाड़ी से नमी ग्रहण कर तमिलनाडु व आंध्र प्रदेश के पूर्वी तट पर वर्षा करती हैं।',
    wikhyaEn:
      'Ref: NCERT Class 6, The Earth Our Habitat, Ch. 8. Retreating monsoon winds pick up moisture over the Bay of Bengal and bring rainfall especially to Tamil Nadu and Andhra Pradesh.',
  },
  {
    id: 'hard2_geo_21',
    sectionId: 'sst',
    topicTag: 'Geography · Earthquakes (Focus, Epicenter & Waves)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'भूकंप की उत्पत्ति और भूकंपीय तरंगों के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\nI. भूपर्पटी के नीचे का वह स्थान जहाँ कंपन आरंभ होता है, "उद्गम केंद्र" (Focus) कहलाता है, और उसके ठीक ऊपर भूसतह का बिंदु "अधिकेंद्र" (Epicenter) कहलाता है।\nII. सर्वाधिक विनाश सामान्यतः अधिकेंद्र के सबसे निकट होता है और दूरी बढ़ने के साथ भूकंप की तीव्रता धीरे-धीरे कम होती जाती है।\nIII. भूकंपीय तरंगें तीन प्रकार की होती हैं: P तरंगें (अनुदैर्ध्य), S तरंगें (अनुप्रस्थ) और L तरंगें (पृष्ठीय तरंगें)।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding earthquakes and seismic waves:\nI. The place in the crust where movement starts is called the "Focus", and the point directly above it on the surface is the "Epicenter".\nII. Greatest damage is usually closest to the epicenter and strength decreases away from the centre.\nIII. There are three types of earthquake waves: P waves (longitudinal), S waves (transverse), and L waves (surface waves).\nWhich statements are correct?',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 3 (हमारी बदलती पृथ्वी)। उद्गम केंद्र, अधिकेंद्र, तीव्रता का प्रसार और P, S व L तरंगों का वर्गीकरण—तीनों तथ्य पूर्णतः सत्य हैं।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 3 (Our Changing Earth). All three statements accurately represent NCERT’s earthquake mechanics.',
  },
  {
    id: 'hard2_geo_22',
    sectionId: 'sst',
    topicTag: 'Geography · Types of Rainfall (Convectional, Orographic, Cyclonic)',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'वर्षा के तीन प्रकारों को उनकी सही भौतिक प्रक्रिया से सुमेलित कीजिए:\n(a) संवहनीय वर्षा (Convectional) — (i) आर्द्र पवन का पर्वतीय ढाल से टकराकर ऊपर उठना और संघनित होकर बरसना\n(b) पर्वतीय वर्षा (Relief / Orographic) — (ii) गर्म व ठंडी वायुराशियों के मिलने पर गर्म वायु का ऊपर उठकर संघनित होना\n(c) चक्रवाती वर्षा (Cyclonic) — (iii) तीव्र सूर्यताप से गर्म वायु का ऊपर उठना, ठंडा होना और वर्षा करना (विषुवतीय क्षेत्रों में सामान्य)\nसही कूट चुनें:',
    questionEn:
      'Match the three types of rainfall with their physical mechanism:\n(a) Convectional rainfall — (i) Moist air forced to rise along a mountain slope, cooling and condensing\n(b) Relief / Orographic rainfall — (ii) Warm air forced upward over denser cold air mass along a front\n(c) Cyclonic rainfall — (iii) Warm air heated by intense solar radiation rises, cools, and condenses\nSelect the correct code:',
    optionsHi: ['a-iii, b-i, c-ii', 'a-i, b-iii, c-ii', 'a-iii, b-ii, c-i', 'a-ii, b-i, c-iii'],
    optionsEn: ['a-iii, b-i, c-ii', 'a-i, b-iii, c-ii', 'a-iii, b-ii, c-i', 'a-ii, b-i, c-iii'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 4 (वायु — वर्षा के प्रकार)। संवहनीय (iii), पर्वतीय/राहत (i), और चक्रवाती (ii)।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 4 (Air). Convectional -> (iii), Orographic/Relief -> (i), Cyclonic -> (ii).',
  },
  {
    id: 'hard2_geo_23',
    sectionId: 'sst',
    topicTag: 'Geography · Distribution of Water on Earth',
    languageMode: 'bilingual',
    questionFormat: 'chronology',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'पृथ्वी पर उपलब्ध जल के निम्नलिखित भंडारों को उनके प्रतिशत हिस्से के अनुसार अवरोही क्रम (अधिकतम से न्यूनतम) में व्यवस्थित कीजिए:\n1. भूमिगत जल (Groundwater — 0.68%)\n2. महासागर (Oceans — 97.3%)\n3. अलवण झीलें व नदियाँ (Freshwater lakes & rivers — ~0.0091%)\n4. बर्फ छत्रक / हिमनद (Ice-caps — 2.0%)\nसही क्रम चुनें:',
    questionEn:
      'Arrange Earth’s water reservoirs in descending order (largest percentage share to smallest):\n1. Groundwater (0.68%)\n2. Oceans (97.3%)\n3. Freshwater lakes and rivers (~0.0091%)\n4. Ice-caps (2.0%)\nChoose the correct order:',
    optionsHi: ['2 → 4 → 1 → 3', '2 → 1 → 4 → 3', '4 → 2 → 1 → 3', '2 → 4 → 3 → 1'],
    optionsEn: ['2 → 4 → 1 → 3', '2 → 1 → 4 → 3', '4 → 2 → 1 → 3', '2 → 4 → 3 → 1'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 5 (जल — जल का वितरण तालिका)। महासागर (97.3%) > बर्फ छत्रक (2.0%) > भूमिगत जल (0.68%) > अलवण झीलें (0.009%) व नदियाँ (0.0001%)।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 5 (Water Distribution table). Oceans (97.3%) > Ice-caps (2.0%) > Groundwater (0.68%) > Freshwater lakes & rivers (~0.0091%).',
  },
  {
    id: 'hard2_geo_24',
    sectionId: 'sst',
    topicTag: 'Geography · World Grasslands Matching',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'विश्व के प्रमुख शीतोष्ण और उष्णकटिबंधीय घासस्थलों को उनके सही महाद्वीप/देश से सुमेलित कीजिए:\n(a) कम्पोस (Campos) — (i) अर्जेंटीना (शीतोष्ण)\n(b) पंपास (Pampas) — (ii) ऑस्ट्रेलिया (शीतोष्ण)\n(c) वेल्ड (Veld) — (iii) ब्राज़ील (उष्णकटिबंधीय)\n(d) डाउन्स (Downs) — (iv) दक्षिण अफ्रीका (शीतोष्ण)\nसही कूट चुनें:',
    questionEn:
      'Match these major tropical and temperate grasslands with their region:\n(a) Campos — (i) Argentina (Temperate)\n(b) Pampas — (ii) Australia (Temperate)\n(c) Veld — (iii) Brazil (Tropical)\n(d) Downs — (iv) South Africa (Temperate)\nSelect the correct code:',
    optionsHi: [
      'a-iii, b-i, c-iv, d-ii',
      'a-i, b-iii, c-iv, d-ii',
      'a-iii, b-iv, c-i, d-ii',
      'a-ii, b-i, c-iv, d-iii',
    ],
    optionsEn: [
      'a-iii, b-i, c-iv, d-ii',
      'a-i, b-iii, c-iv, d-ii',
      'a-iii, b-iv, c-i, d-ii',
      'a-ii, b-i, c-iv, d-iii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 6 (घासस्थल)। कम्पोस = ब्राज़ील (iii), पंपास = अर्जेंटीना (i), वेल्ड = दक्षिण अफ्रीका (iv), और डाउन्स = ऑस्ट्रेलिया (ii)।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 6. Campos -> Brazil, Pampas -> Argentina, Veld -> South Africa, Downs -> Australia.',
  },
  {
    id: 'hard2_geo_25',
    sectionId: 'sst',
    topicTag: 'Geography · Amazon vs Ganga-Brahmaputra Basin',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'अमेज़न बेसिन और गंगा-ब्रह्मपुत्र बेसिन की पारिस्थितिकी के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. अमेज़न वर्षावन में "ब्रोमिलायड" ऐसे विशेष पौधे हैं जो अपनी पत्तियों में जल संचित रखते हैं, और वहाँ के लोग "मलोका" नामक बड़े अपार्टमेंट जैसे घरों में रहते हैं।\nII. गंगा और ब्रह्मपुत्र के अलवण जल में पाई जाने वाली अंधी डॉल्फिन "सुसु" (Susu) की उपस्थिति नदी जल की शुद्धता का प्राकृतिक संकेतक मानी जाती है।\nIII. अमेज़न बेसिन के लोगों का मुख्य खाद्य "गेहूँ" है और वहाँ शीत ऋतु में भारी बर्फबारी होती है।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements about the Amazon and Ganga-Brahmaputra basins:\nI. In the Amazon rainforest, "Bromeliads" store water in their leaves, and people live in large apartment-like thatched houses called "Maloca".\nII. The presence of the blind dolphin "Susu" in the fresh waters of the Ganga and Brahmaputra indicates the health/purity of the river.\nIII. Wheat is the staple food of the Amazon basin, which experiences heavy winter snowfall.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 8 (मानव-पर्यावरण अन्योन्यक्रिया)। अमेज़न का मुख्य खाद्य "मैनिओक" (कसावा) है और वहाँ वर्ष भर गर्म व नम विषुवतीय जलवायु रहती है; अतः कथन III गलत, जबकि I और II सही हैं।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 8. I and II are accurate; III is false because Manioc (cassava) is the Amazon staple in a year-round hot, wet equatorial climate.',
  },
  {
    id: 'hard2_geo_26',
    sectionId: 'sst',
    topicTag: 'Geography · Prairies & Velds (Chinook & Minerals)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'उत्तरी अमेरिका के प्रेयरी (Prairies) घासस्थलों में शीत ऋतु में बहने वाली किस स्थानीय गर्म पवन के कारण तापमान तेजी से बढ़कर बर्फ पिघल जाती है और पशुओं के चरने हेतु चारागाह उपलब्ध हो जाते हैं?',
    questionEn:
      'Which warm local wind blows in winter across the North American Prairies, raising temperatures quickly to melt snow and expose pastureland for grazing?',
    optionsHi: ['चिनूक (Chinook)', 'लू (Loo)', 'मिस्ट्रल (Mistral)', 'हरमट्टन (Harmattan)'],
    optionsEn: ['Chinook', 'Loo', 'Mistral', 'Harmattan'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, हमारा पर्यावरण, अध्याय 9 (शीतोष्ण घासस्थलों में जीवन)। रॉकी पर्वत के पूर्वी ढाल से उतरने वाली गर्म पवन "चिनूक" (हिमभक्षी) प्रेयरी में बर्फ पिघलाकर चारागाह खोल देती है।',
    wikhyaEn:
      'Ref: NCERT Class 7, Our Environment, Ch. 9. "Chinook" is a warm local wind descending the Rockies that melts snow in the Prairies.',
  },
  {
    id: 'hard2_geo_27',
    sectionId: 'sst',
    topicTag: 'Geography · Resources & Sustainable Development',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'संसाधनों के वर्गीकरण को उनके सटीक उदाहरण से सुमेलित कीजिए:\n(a) सर्वव्यापक संसाधन (Ubiquitous) — (i) लद्दाख में पाया गया यूरेनियम जिसका उपयोग भविष्य में संभव है\n(b) स्थानिक संसाधन (Localized) — (ii) वायु जिसमें हम साँस लेते हैं\n(c) वास्तविक संसाधन (Actual) — (iii) महाराष्ट्र में दक्कन पठार की काली मिट्टी व जर्मनी के रूर प्रदेश का कोयला\n(d) संभाव्य संसाधन (Potential) — (iv) ताँबा और लौह-अयस्क जो निश्चित स्थानों पर ही मिलते हैं\nसही कूट चुनें:',
    questionEn:
      'Match the resource categories with their exact NCERT examples:\n(a) Ubiquitous resource — (i) Uranium found in Ladakh that could be used in the future\n(b) Localized resource — (ii) Air we breathe\n(c) Actual resource — (iii) Dark soils of the Deccan plateau in Maharashtra and coal in Ruhr, Germany\n(d) Potential resource — (iv) Copper and iron ore found only in specific places\nSelect the correct code:',
    optionsHi: [
      'a-ii, b-iv, c-iii, d-i',
      'a-iv, b-ii, c-iii, d-i',
      'a-ii, b-iii, c-iv, d-i',
      'a-i, b-iv, c-iii, d-ii',
    ],
    optionsEn: [
      'a-ii, b-iv, c-iii, d-i',
      'a-iv, b-ii, c-iii, d-i',
      'a-ii, b-iii, c-iv, d-i',
      'a-i, b-iv, c-iii, d-ii',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, संसाधन एवं विकास, अध्याय 1 (संसाधन)। सर्वव्यापक = वायु (ii), स्थानिक = ताँबा/लौह-अयस्क (iv), वास्तविक = ज्ञात मात्रा व वर्तमान उपयोग वाले संसाधन (iii), संभाव्य = लद्दाख का यूरेनियम (i)।',
    wikhyaEn:
      'Ref: NCERT Class 8, Resources and Development, Ch. 1. Ubiquitous -> (ii), Localized -> (iv), Actual -> (iii), Potential -> (i).',
  },
  {
    id: 'hard2_geo_28',
    sectionId: 'sst',
    topicTag: 'Geography · Non-Conventional Energy (Geothermal & Tidal)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'गैर-परंपरागत ऊर्जा स्रोतों के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. भारत में भूतापीय ऊर्जा (Geothermal Energy) के प्रमुख संयंत्र हिमाचल प्रदेश में "मणिकरण" और लद्दाख में "पूगा घाटी" में स्थित हैं।\nII. भारत में ज्वारीय ऊर्जा (Tidal Energy) के प्रमुख संभावित क्षेत्र कच्छ की खाड़ी में हैं।\nIII. बायोगैस जैविक अपशिष्ट के बैक्टीरिया द्वारा वियोजन से बनती है और यह मुख्यतः मीथेन व कार्बन डाइऑक्साइड का मिश्रण है।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements about non-conventional energy sources:\nI. Major geothermal energy plants in India are located at Manikaran (Himachal Pradesh) and Puga Valley (Ladakh).\nII. The Gulf of Kachchh in India has vast tidal mill farm potential.\nIII. Biogas is produced by bacterial decomposition of organic waste and is essentially a mixture of methane and carbon dioxide.\nWhich statements are correct?',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, संसाधन एवं विकास, अध्याय 3 (खनिज और शक्ति संसाधन)। मणिकरण व पूगा घाटी (भूतापीय), कच्छ की खाड़ी (ज्वारीय) तथा मीथेन+CO2 (बायोगैस) — तीनों तथ्य पूर्णतः सत्य हैं।',
    wikhyaEn:
      'Ref: NCERT Class 8, Resources and Development, Ch. 3 (Mineral and Power Resources). All three facts match NCERT precisely.',
  },
  {
    id: 'hard2_geo_29',
    sectionId: 'sst',
    topicTag: 'Geography · Cotton Textile Industry (Ahmedabad vs Osaka)',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'अभिकथन (A): जापान के ओसाका ("जापान का मैनचेस्टर") का सूती वस्त्र उद्योग पूरी तरह आयातित कच्चे कपास पर निर्भर करता है, जबकि अहमदाबाद कपास उत्पादक क्षेत्र के एकदम निकट स्थित है।\nकारण (R): ओसाका में योडो नदी का जल, कोष्ण-आर्द्र जलवायु (जो कताई-बुनाई के लिए आदर्श है), कुशल श्रम और बंदरगाह की सुगम सुविधा ने आयातित कपास के बावजूद वस्त्र उद्योग को विकसित किया।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): Osaka’s cotton textile industry ("Manchester of Japan") depends entirely on imported raw cotton, whereas Ahmedabad sits right beside a cotton-growing belt.\nReason (R): River Yodo water, warm humid climate ideal for spinning and weaving, skilled labour, and port access enabled Osaka’s textile industry to thrive despite importing raw cotton.\nChoose the correct option:',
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
      'संदर्भ: NCERT कक्षा 8, संसाधन एवं विकास, अध्याय 5 (उद्योग — अहमदाबाद व ओसाका तुलना)। ओसाका मिस्र, भारत, चीन व अमेरिका से कपास आयात कर बंदरगाह, योडो नदी व आर्द्र जलवायु के बल पर वस्त्र उद्योग चलाता रहा है।',
    wikhyaEn:
      'Ref: NCERT Class 8, Resources and Development, Ch. 5. Osaka imports cotton from Egypt, India, China, and the USA, leveraging River Yodo, humid climate, and port infrastructure.',
  },
  {
    id: 'hard2_geo_30',
    sectionId: 'sst',
    topicTag: 'Geography · Population Change (Natural Growth & Migration)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · भूगोल (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · Geography (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · جغرافیہ',
    questionHi:
      'जनसांख्यिकी के अनुसार किसी देश की "प्राकृतिक वृद्धि दर" (Natural Growth Rate) कैसे परिभाषित की जाती है, और "आप्रवासन" (Immigration) तथा "उत्प्रवासन" (Emigration) में क्या अंतर है?',
    questionEn:
      'How is a country’s "Natural Growth Rate" defined, and how does "Immigration" differ from "Emigration"?',
    optionsHi: [
      'प्राकृतिक वृद्धि दर = जन्म व मृत्यु दर का अंतर; आप्रवासन = देश में आना, उत्प्रवासन = देश छोड़ना।',
      'प्राकृतिक वृद्धि दर = जन्म दर + मृत्यु दर; आप्रवासन = देश छोड़ना और उत्प्रवासन = देश में आना।',
      'प्राकृतिक वृद्धि दर केवल प्रवास पर निर्भर करती है और इसका मृत्यु दर से कोई संबंध नहीं होता।',
      'आप्रवासन और उत्प्रवासन दोनों का अर्थ एक ही देश के भीतर गाँव से दूसरे गाँव में स्थानांतरण है।',
    ],
    optionsEn: [
      'Natural growth = birth minus death rate; immigration = entering a country, emigration = leaving.',
      'Natural growth = birth plus death rate; immigration = leaving a country, emigration = arriving.',
      'Natural growth rate depends strictly on migration patterns and ignores regional death rates.',
      'Both immigration and emigration mean relocating between villages inside the same country.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, संसाधन एवं विकास, अध्याय 6 (मानव संसाधन)। जन्म दर और मृत्यु दर का अंतर "प्राकृतिक वृद्धि दर" है; आप्रवासी (Immigrants) देश में आने वाले और उत्प्रवासी (Emigrants) देश छोड़कर जाने वाले होते हैं।',
    wikhyaEn:
      'Ref: NCERT Class 8, Resources and Development, Ch. 6 (Human Resources). Natural growth rate = birth rate minus death rate; Immigration = entering a country, Emigration = exiting a country.',
  },

  // ======================== SOCIAL & POLITICAL LIFE (10 Qs: 31–40) ========================
  {
    id: 'hard2_civ_31',
    sectionId: 'sst',
    topicTag: 'Civics · Urban Administration (Ward Councillor vs Commissioner)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · नागरिक शास्त्र (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · Civics (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · شہریت',
    questionHi:
      'नगर निगम (Municipal Corporation) की कार्यप्रणाली में "वार्ड पार्षद" (Ward Councillor) और "नगर निगम आयुक्त" (Municipal Commissioner) के बीच क्या संस्थागत अंतर है?',
    questionEn:
      'In a Municipal Corporation, what is the institutional difference between a "Ward Councillor" and the "Municipal Commissioner"?',
    optionsHi: [
      'वार्ड पार्षद निर्वाचित प्रतिनिधि नीति तय करते हैं, जबकि नियुक्त आयुक्त उन्हें लागू करता है।',
      'नगर निगम आयुक्त जनता द्वारा सीधे चुना जाता है और वार्ड पार्षद सरकार द्वारा नियुक्त होते हैं।',
      'वार्ड पार्षद केवल कचरा संग्रहण देखते हैं और बजट बनाने का पूरा अधिकार केवल आयुक्त को है।',
      'वार्ड पार्षद और नगर निगम आयुक्त दोनों पद एक ही निर्वाचित व्यक्ति द्वारा सँभाले जाते हैं।',
    ],
    optionsEn: [
      'Elected Ward Councillors set policy and budgets; the appointed Commissioner implements them.',
      'The Municipal Commissioner is directly elected while Ward Councillors are appointed staff.',
      'Ward Councillors only inspect waste trucks while the Commissioner alone drafts the budget.',
      'Both Ward Councillor and Municipal Commissioner roles are held simultaneously by one person.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, सामाजिक एवं राजनीतिक जीवन-I, अध्याय 7 (नगर प्रशासन)। पार्षद निर्वाचित होते हैं और निर्णय लेते हैं; आयुक्त व प्रशासनिक कर्मचारी सरकार द्वारा नियुक्त होते हैं और निर्णयों का क्रियान्वयन करते हैं।',
    wikhyaEn:
      'Ref: NCERT Class 6, Social & Political Life-I, Ch. 7 (Urban Administration). Elected Ward Councillors decide policy/budget; the appointed Commissioner and staff execute them.',
  },
  {
    id: 'hard2_civ_32',
    sectionId: 'sst',
    topicTag: 'Civics · Rural & Urban Livelihoods (Debt & Casual Work)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · नागरिक शास्त्र (NCERT 6)',
    examTagEn: 'CTET Hard SST Set-2 · Civics (NCERT 6)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · شہریت',
    questionHi:
      'ग्रामीण और शहरी आजीविकाओं की आर्थिक असुरक्षा के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. छोटे किसान जब बीज-खाद हेतु व्यापारियों से ऊँचे ब्याज पर ऋण लेते हैं और फसल खराब हो जाती है, तो वे ऋण-जाल (Debt Trap) में फँस जाते हैं।\nII. अनियमित दिहाड़ी श्रमिकों (Casual Workers) को नियमित वेतनभोगी कर्मचारियों की तरह नौकरी की सुरक्षा, सवेतन अवकाश या चिकित्सा सुविधा नहीं मिलती।\nIII. भारत में सभी ग्रामीण परिवार केवल बड़े भूस्वामी हैं और गैर-कृषि कार्य नहीं करते।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding economic insecurity in rural and urban livelihoods:\nI. Small farmers borrowing at high interest from traders for seeds/fertilizers fall into a debt trap when crops fail.\nII. Casual daily-wage workers lack the job security, paid leave, and medical benefits enjoyed by permanent salaried workers.\nIII. All rural households in India are large landowners and never engage in non-farm work.\nWhich statements are correct?',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6, सामाजिक एवं राजनीतिक जीवन-I, अध्याय 8 व 9 (ग्रामीण व शहरी क्षेत्र में आजीविका)। ग्रामीण भारत में लगभग दो-पाँचवाँ भाग खेतिहर मजदूर हैं और अनेक परिवार गैर-कृषि कार्य करते हैं; अतः III गलत है।',
    wikhyaEn:
      'Ref: NCERT Class 6, Social & Political Life-I, Ch. 8 & 9. Statements I and II are accurate; III is false because nearly two-fifths of rural families are agricultural labourers and many do non-farm work.',
  },
  {
    id: 'hard2_civ_33',
    sectionId: 'sst',
    topicTag: 'Civics · Equality, Mid-Day Meal & Civil Rights Act 1964',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · नागरिक शास्त्र (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · Civics (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · شہریت',
    questionHi:
      'लोकतंत्र में समानता के लिए संवैधानिक व ऐतिहासिक प्रयासों के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:\nI. भारत में मध्याह्न भोजन योजना (Mid-Day Meal) सर्वप्रथम तमिलनाडु राज्य में प्रारंभ की गई थी और 2001 में सर्वोच्च न्यायालय ने सभी राज्यों को इसे लागू करने का निर्देश दिया।\nII. मध्याह्न भोजन से बच्चों के नामांकन व उपस्थिति में वृद्धि हुई तथा विभिन्न जातियों के बच्चों के साथ बैठकर भोजन करने से जातिगत पूर्वाग्रह कम करने में मदद मिली।\nIII. अमेरिका में रोज़ा पार्क्स के ऐतिहासिक विरोध (1955) के परिणामस्वरूप 1964 का नागरिक अधिकार अधिनियम (Civil Rights Act) पारित हुआ जिसने नस्ल के आधार पर भेदभाव को गैर-कानूनी घोषित किया।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding democratic efforts for equality:\nI. Tamil Nadu was the first Indian state to introduce the Mid-Day Meal scheme, and in 2001 the Supreme Court directed all states to implement it.\nII. The Mid-Day Meal improved school enrolment/attendance and helped reduce caste prejudices as children eat together.\nIII. In the USA, Rosa Parks’ 1955 protest catalyzed the Civil Rights Act of 1964 prohibiting discrimination based on race, religion, or national origin.\nWhich statements are correct?',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, सामाजिक एवं राजनीतिक जीवन-II, अध्याय 1 (समानता)। तमिलनाडु की पहल, 2001 का सुप्रीम कोर्ट आदेश, सामाजिक समरसता पर प्रभाव और अमेरिका का 1964 का नागरिक अधिकार अधिनियम—तीनों पूर्णतः सत्य हैं।',
    wikhyaEn:
      'Ref: NCERT Class 7, Social & Political Life-II, Ch. 1 (On Equality). All three statements are directly established in NCERT.',
  },
  {
    id: 'hard2_civ_34',
    sectionId: 'sst',
    topicTag: 'Civics · Public Health & Costa Rica Approach',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · नागरिक शास्त्र (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · Civics (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · شہریت',
    questionHi:
      'मध्य अमेरिका के "कोस्टा रिका" को सबसे स्वस्थ देशों में गिना जाता है। NCERT के अनुसार कोस्टा रिका की सरकार ने यह उपलब्धि किस अनूठे नीतिगत निर्णय द्वारा हासिल की?',
    questionEn:
      'Costa Rica is considered one of the healthiest countries in Central America. According to NCERT, which unique policy decision enabled Costa Rica to achieve this?',
    optionsHi: [
      'सेना न रखकर रक्षा का धन नागरिकों के स्वास्थ्य, पेयजल, पोषण व शिक्षा पर लगाया।',
      'सभी सरकारी अस्पताल बंद कर केवल महँगे निजी अस्पतालों को संचालन की अनुमति दी।',
      'केवल राजधानी शहर के संपन्न नागरिकों के लिए अनिवार्य स्वास्थ्य बीमा योजना चलाई।',
      'विदेशी दवा कंपनियों को सभी सरकारी करों और गुणवत्ता नियमों से मुक्त कर दिया।',
    ],
    optionsEn: [
      'Abolished its army and invested defence funds into public health, water, and education.',
      'Shut down all public hospitals to rely exclusively on private corporate medical chains.',
      'Provided subsidized healthcare coverage strictly to residents of the national capital.',
      'Exempted all foreign pharmaceutical firms from taxation and safety regulations.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, सामाजिक एवं राजनीतिक जीवन-II, अध्याय 2 (स्वास्थ्य में सरकार की भूमिका)। कोस्टा रिका का मानना है कि देश के विकास के लिए स्वस्थ जनता आवश्यक है, इसलिए उसने सेना न रखकर वह बजट जन-स्वास्थ्य व शिक्षा में लगाया।',
    wikhyaEn:
      'Ref: NCERT Class 7, Social & Political Life-II, Ch. 2 (Role of the Government in Health). Costa Rica chose not to have an army and directed those resources to public health, sanitation, and education.',
  },
  {
    id: 'hard2_civ_35',
    sectionId: 'sst',
    topicTag: 'Civics · Women Pioneers (Rokeya, Rashsundari Devi, Laxmi Lakra)',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET Hard SST Set-2 · नागरिक शास्त्र (NCERT 7)',
    examTagEn: 'CTET Hard SST Set-2 · Civics (NCERT 7)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · شہریت',
    questionHi:
      'रूढ़िवादिता को चुनौती देने वाली प्रमुख भारतीय महिलाओं को उनके ऐतिहासिक योगदान से सुमेलित कीजिए:\n(a) रुकैया सखावत हुसैन — (i) झारखंड के गरीब आदिवासी परिवार से उत्तर रेलवे की पहली महिला इंजन चालक\n(b) राससुंदरी देवी — (ii) 1905 में "सुल्ताना का स्वप्न" (लेडीलैंड) लिखा व 1910 में कोलकाता में बालिका विद्यालय खोला\n(c) लक्ष्मी लाकड़ा — (iii) चुपचाप स्वयं अक्षर सीखकर 1876 में बांग्ला भाषा में किसी भारतीय महिला की पहली आत्मकथा "आमार जीबोन" लिखी\nसही कूट चुनें:',
    questionEn:
      'Match these pioneering Indian women with their historic contribution:\n(a) Rokeya Sakhawat Hossain — (i) First woman engine driver for Northern Railways from a poor tribal family in Jharkhand\n(b) Rashsundari Devi — (ii) Wrote "Sultana’s Dream" (1905) and started a girls’ school in Kolkata in 1910\n(c) Laxmi Lakra — (iii) Secretly taught herself to read and wrote "Amar Jiban" (1876), the first autobiography by an Indian woman\nSelect the correct code:',
    optionsHi: ['a-ii, b-iii, c-i', 'a-iii, b-ii, c-i', 'a-ii, b-i, c-iii', 'a-i, b-iii, c-ii'],
    optionsEn: ['a-ii, b-iii, c-i', 'a-iii, b-ii, c-i', 'a-ii, b-i, c-iii', 'a-i, b-iii, c-ii'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, सामाजिक एवं राजनीतिक जीवन-II, अध्याय 5 (औरतों ने बदली दुनिया)। रुकैया सखावत हुसैन (ii), राससुंदरी देवी (iii), और लक्ष्मी लाकड़ा (i)।',
    wikhyaEn:
      'Ref: NCERT Class 7, Social & Political Life-II, Ch. 5 (Women Change the World). Rokeya Sakhawat Hossain -> (ii), Rashsundari Devi -> (iii), Laxmi Lakra -> (i).',
  },
  {
    id: 'hard2_civ_36',
    sectionId: 'sst',
    topicTag: 'Civics · Criminal Justice System (Article 22 & D.K. Basu)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · नागरिक शास्त्र (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · Civics (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · شہریت',
    questionHi:
      'भारतीय आपराधिक न्याय प्रणाली (अनुच्छेद 22 और डी.के. बसु दिशानिर्देश) के संबंध में निम्नलिखित कथनों पर विचार कीजिए:\nI. किसी भी गिरफ्तार व्यक्ति को गिरफ्तारी के 24 घंटे के भीतर मजिस्ट्रेट के समक्ष पेश होने का मौलिक अधिकार है।\nII. पुलिस हिरासत में दिए गए इकबालिया बयान (Confession) को आरोपी के विरुद्ध अदालत में सीधे सबूत के तौर पर इस्तेमाल नहीं किया जा सकता।\nIII. लोक अभियोजक (Public Prosecutor) अदालत में राज्य का पक्ष प्रस्तुत करता है, जबकि न्यायाधीश अंपायर की तरह निष्पक्ष होकर साक्ष्यों के आधार पर निर्णय देता है।\nकौन-से कथन सही हैं?',
    questionEn:
      'Consider the statements regarding India’s Criminal Justice System (Article 22 and D.K. Basu Guidelines):\nI. Every arrested person has the Fundamental Right to be presented before a magistrate within 24 hours of arrest.\nII. Confessions made in police custody cannot be used as evidence against the accused in court.\nIII. The Public Prosecutor represents the interests of the State in court, while the Judge acts like an impartial umpire deciding strictly on evidence.\nWhich statements are correct?',
    optionsHi: ['I, II और III सभी', 'केवल I और II', 'केवल I और III', 'केवल II और III'],
    optionsEn: ['All I, II and III', 'Only I and II', 'Only I and III', 'Only II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, सामाजिक एवं राजनीतिक जीवन-III, अध्याय 6 (हमारी आपराधिक न्याय प्रणाली)। निष्पक्ष सुनवाई (Fair Trial) के ये तीनों संवैधानिक व न्यायिक सुरक्षा-उपाय पूर्णतः सही हैं।',
    wikhyaEn:
      'Ref: NCERT Class 8, Social & Political Life-III, Ch. 6 (Understanding Our Criminal Justice System). All three safeguards are core constitutional principles of a Fair Trial.',
  },
  {
    id: 'hard2_civ_37',
    sectionId: 'sst',
    topicTag: 'Civics · Marginalization & Sachar Committee (2005)',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET Hard SST Set-2 · नागरिक शास्त्र (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · Civics (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · شہریت',
    questionHi:
      'अभिकथन (A): न्यायमूर्ति राजिंदर सच्चर की अध्यक्षता वाली समिति (2005) ने मुस्लिम समुदाय के शैक्षणिक पिछड़ेपन के बारे में कई प्रचलित मिथकों का खंडन किया।\nकारण (R): सच्चर रिपोर्ट ने आँकड़ों से दिखाया कि केवल 4% मुस्लिम बच्चे मदरसों में पढ़ते हैं जबकि 66% सरकारी स्कूलों व 30% निजी स्कूलों में पढ़ते हैं, और आर्थिक-संरचनात्मक बाधाएँ पिछड़ेपन का मुख्य कारण हैं।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): The Justice Rajindar Sachar Committee (2005) debunked common stereotypes regarding the educational status of the Muslim community.\nReason (R): Data in the Sachar Report showed that only 4% of Muslim children attend madarsas while 66% attend government schools and 30% private schools, highlighting structural socio-economic barriers.\nChoose the correct option:',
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
      'संदर्भ: NCERT कक्षा 8, सामाजिक एवं राजनीतिक जीवन-III, अध्याय 7 (हाशियाकरण की समझ)। सच्चर समिति के आँकड़ों ने यह भ्रम तोड़ा कि मुस्लिम माता-पिता आधुनिक शिक्षा नहीं चाहते, बल्कि दिखाया कि वे अन्य वंचित समुदायों के समान ही सामाजिक-आर्थिक बाधाओं से जूझ रहे हैं।',
    wikhyaEn:
      'Ref: NCERT Class 8, Social & Political Life-III, Ch. 7 (Understanding Marginalisation). Sachar Committee figures directly refuted educational myths and pinpointed socio-economic marginalization.',
  },
  {
    id: 'hard2_civ_38',
    sectionId: 'sst',
    topicTag: 'Civics · Public Facilities & Porto Alegre Model',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · नागरिक शास्त्र (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · Civics (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · شہریت',
    questionHi:
      'ब्राज़ील के शहर "पोर्टो एलेग्रे" के सार्वजनिक जल विभाग को NCERT में जनसुविधाओं के एक सफल लोकतांत्रिक मॉडल के रूप में क्यों उद्धृत किया गया है?',
    questionEn:
      'Why is the public water department of Porto Alegre (Brazil) highlighted in NCERT as a successful democratic model of public facilities?',
    optionsHi: [
      'स्वच्छ पेयजल सुलभ कराया, गरीबों को आधी दर दी व जनसभा से बजट तय किया।',
      'पूरी जल आपूर्ति एक निजी विदेशी कंपनी को सौंपकर पानी के दाम चार गुना बढ़ाए।',
      'केवल संपन्न कॉलोनियों में पाइपलाइन बिछाई और झुग्गियों के जल टैंकर बंद कर दिए।',
      'जल वितरण बजट को पूरी तरह गोपनीय रखा और नागरिकों की सहभागिता बंद कर दी।',
    ],
    optionsEn: [
      'Ensured safe water access, half-rates for the poor, and public budget voting.',
      'Privatized all municipal water supply to a foreign firm and quadrupled tariffs.',
      'Laid water pipelines only in affluent neighbourhoods and cut slum supply.',
      'Kept water budgeting completely secret and ended all citizen participation.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, सामाजिक एवं राजनीतिक जीवन-III, अध्याय 9 (जनसुविधाएँ)। पोर्टो एलेग्रे मॉडल ने शिशु मृत्यु दर में भारी कमी की और सिद्ध किया कि पारदर्शी, सहभागी सार्वजनिक व्यवस्था निजीकरण से बेहतर परिणाम दे सकती है।',
    wikhyaEn:
      'Ref: NCERT Class 8, Social & Political Life-III, Ch. 9 (Public Facilities). Porto Alegre proved that transparent, participatory public water governance dramatically lowers infant mortality and ensures equity.',
  },
  {
    id: 'hard2_civ_39',
    sectionId: 'sst',
    topicTag: 'Civics · Right to Pollution-Free Environment (Subhash Kumar Case)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · नागरिक शास्त्र (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · Civics (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · شہریت',
    questionHi:
      '"सुभाष कुमार बनाम बिहार राज्य" (1991) के ऐतिहासिक निर्णय में सर्वोच्च न्यायालय ने संविधान के अनुच्छेद 21 (जीवन का अधिकार) का विस्तार करते हुए किसे मौलिक अधिकार घोषित किया?',
    questionEn:
      'In the landmark "Subhash Kumar vs. State of Bihar" (1991) ruling, the Supreme Court expanded Article 21 (Right to Life) to include which Fundamental Right?',
    optionsHi: [
      'प्रदूषण-मुक्त जल और स्वच्छ वायु के उपभोग का अधिकार',
      'निजी संपत्ति के असीमित स्वामित्व का मौलिक अधिकार',
      'सभी नगर व राज्य करों से पूर्ण मुक्ति का अधिकार',
      'बिना सुरक्षा लाइसेंस रासायनिक कारखाना खोलने का अधिकार',
    ],
    optionsEn: [
      'Right to pollution-free water and clean air for life',
      'Right to unlimited private property ownership',
      'Right to total exemption from municipal taxes',
      'Right to run chemical factories without permits',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, सामाजिक एवं राजनीतिक जीवन-III, अध्याय 10 (कानून और सामाजिक न्याय)। सर्वोच्च न्यायालय ने स्पष्ट किया कि जीवन के अधिकार (अनुच्छेद 21) में प्रदूषण-मुक्त जल व वायु का अधिकार अंतर्निहित है और पर्यावरण सुरक्षा सरकार का संवैधानिक दायित्व है।',
    wikhyaEn:
      'Ref: NCERT Class 8, Social & Political Life-III, Ch. 10 (Law and Social Justice). Subhash Kumar vs. State of Bihar established the right to pollution-free air and water under Article 21.',
  },
  {
    id: 'hard2_civ_40',
    sectionId: 'sst',
    topicTag: 'Civics · Reserved Constituencies & Inclusive Parliament',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET Hard SST Set-2 · नागरिक शास्त्र (NCERT 8)',
    examTagEn: 'CTET Hard SST Set-2 · Civics (NCERT 8)',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · شہریت',
    questionHi:
      'अभिकथन (A): भारतीय संसद (लोकसभा) में अनुसूचित जातियों (SC) और अनुसूचित जनजातियों (ST) के लिए कुछ निर्वाचन क्षेत्र आरक्षित किए गए हैं।\nकारण (R): इसका उद्देश्य यह सुनिश्चित करना है कि ऐतिहासिक रूप से हाशिए पर रहे समुदायों के प्रतिनिधि भी कानून-निर्माण की प्रक्रिया में अपने अनुभवों व मुद्दों को प्रभावी ढंग से उठा सकें।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): Certain constituencies in the Indian Parliament (Lok Sabha) are reserved for Scheduled Castes (SCs) and Scheduled Tribes (STs).\nReason (R): This ensures that representatives from historically marginalized communities participate directly in law-making and voice their lived concerns.\nChoose the correct option:',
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
      'संदर्भ: NCERT कक्षा 8, सामाजिक एवं राजनीतिक जीवन-III, अध्याय 3 (संसद में कौन लोग होते हैं?)। आरक्षित सीटों पर उस क्षेत्र के सभी मतदाता मतदान करते हैं, पर प्रत्याशी वंचित समुदाय से होता है ताकि संसद सचमुच समावेशी व प्रतिनिधि बने।',
    wikhyaEn:
      'Ref: NCERT Class 8, Social & Political Life-III, Ch. 3. Reserved constituencies ensure inclusive representation in Parliament so marginalized communities’ voices shape national laws.',
  },

  // ======================== SST PEDAGOGY (20 Qs: 41–60) ========================
  {
    id: 'hard2_ped_41',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Critiquing James Mill’s Colonial Periodization',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'कक्षा 8 के इतिहास के पहले अध्याय में जेम्स मिल द्वारा भारतीय इतिहास को "हिंदू, मुस्लिम और ब्रिटिश" कालखंडों में बाँटने की आलोचना क्यों पढ़ाई जाती है?',
    questionEn:
      'Why does Class 8 History Chapter 1 teach students to critique James Mill’s division of Indian history into "Hindu, Muslim, and British" periods?',
    optionsHi: [
      'केवल शासक के धर्म से युग बाँटना विविधता को अनदेखा कर औपनिवेशिक पूर्वाग्रह फैलाता है।',
      'इतिहास लेखन में किसी भी प्रकार के काल-विभाजन या अवधि निर्धारण की जरूरत नहीं होती।',
      'जेम्स मिल एक भारतीय इतिहासकार थे जिन्होंने प्राचीन भारतीय इतिहास पर ध्यान नहीं दिया।',
      'ब्रिटिश शासनकाल में भारतीय समाज की सभी आर्थिक व सामाजिक असमानताएँ समाप्त हो गई थीं।',
    ],
    optionsEn: [
      'Naming eras solely by rulers’ religion erases diversity and promotes colonial bias.',
      'Historians never use any form of chronological periodization when writing history.',
      'James Mill was an Indian historian who deliberately neglected ancient Indian history.',
      'British colonial rule successfully eliminated all social inequalities across India.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 1 (हम अवधियाँ कैसे तय करते हैं?)। छात्रों को इतिहास-लेखन के पूर्वाग्रह समझाने हेतु यह दिखाया जाता है कि शासक के धर्म से पूरे युग का नामकरण भ्रामक और एकांगी होता है।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 1 (How Do We Periodise?). Critiquing Mill trains learners to detect colonial bias and recognize that diverse faiths coexisted in every era.',
  },
  {
    id: 'hard2_ped_42',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Official Records vs Unofficial Voices',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'अभिकथन (A): इतिहास शिक्षण में केवल सरकारी अभिलेखागारों (Official Colonial Records) पर निर्भर रहने के बजाय डायरियों, तीर्थयात्रा वृत्तांतों, लोकगीतों और अखबारों का भी अध्ययन कराया जाना चाहिए।\nकारण (R): सरकारी अभिलेख मुख्यतः यह बताते हैं कि अधिकारी क्या सोचते थे और क्या बचाना चाहते थे, न कि आम किसान, मजदूर, महिलाएँ या आदिवासी क्या महसूस कर रहे थे।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): History instruction should supplement official colonial archives with diaries, travelogues, folk songs, and local newspapers.\nReason (R): Official records reveal mainly what officials thought and wished to preserve, rather than the lived feelings and perspectives of peasants, workers, women, or tribals.\nChoose the correct option:',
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
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 1 (अधिकृत रिकॉर्ड्स से क्या पता नहीं चलता)। स्रोत-समीक्षा सिखाने के लिए सरकारी और गैर-सरकारी दोनों साक्ष्यों की तुलना आवश्यक है।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 1 (What Official Records Do Not Tell). Corroborating official archives with non-official sources uncovers subaltern and everyday voices.',
  },
  {
    id: 'hard2_ped_43',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Pedagogical Use of Cartoons & Visuals',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'NCERT की सामाजिक एवं राजनीतिक जीवन पुस्तकों में शामिल राजनीतिक कार्टूनों, व्यंग्यचित्रों और पोस्टरों का कक्षा में उपयोग करने का सर्वाधिक उपयुक्त तरीका कौन-सा है?',
    questionEn:
      'What is the most effective pedagogical way to use political cartoons and visual posters embedded in NCERT’s Social & Political Life textbooks?',
    optionsHi: [
      'कार्टून के प्रतीकों, व्यंग्य व राजनीतिक तर्क पर व्याख्यात्मक प्रश्न पूछकर चर्चा कराना।',
      'इन्हें केवल पृष्ठ सजावट मानकर छोड़ देना और सीधे पाठ के प्रश्नोत्तर लिखवाना।',
      'छात्रों से बिना कोई संदर्भ समझाए केवल कार्टून की हूबहू कॉपी में चित्रकारी करवाना।',
      'यह मान लेना कि कार्टून केवल प्राथमिक कक्षाओं के सामान्य मनोरंजन के लिए होते हैं।',
    ],
    optionsEn: [
      'Asking interpretive questions on symbols, satire, and political arguments for discussion.',
      'Skipping them as decorative page fillers and moving straight to textbook Q&A.',
      'Having students trace the cartoon neatly without discussing its social context.',
      'Treating political cartoons merely as light entertainment for younger children.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCF 2005 एवं NCERT विज़ुअल साक्षरता। राजनीतिक कार्टून व पोस्टर दृश्य साक्षरता (Visual Literacy), लोकतांत्रिक व्यंग्य और समालोचनात्मक विश्लेषण विकसित करने के सशक्त साधन हैं।',
    wikhyaEn:
      'Ref: NCF 2005 & NCERT Visual Literacy. Analyzing symbols and satire in cartoons builds critical visual literacy and democratic reasoning.',
  },
  {
    id: 'hard2_ped_44',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Media Literacy Activity (Comparing Two Reports)',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'एक शिक्षिका कक्षा 7 में एक ही घटना (कारखाना बंदी विरोध) पर दो अलग-अलग समाचार-पत्रों की विपरीत रिपोर्टें (एक "यातायात जाम से परेशानी" पर केंद्रित और दूसरी "मजदूरों की रोज़ी-रोटी के संकट" पर केंद्रित) पढ़वाती हैं। इस गतिविधि से छात्र क्या सीखेंगे?',
    questionEn:
      'In Class 7, a teacher shares two contrasting newspaper reports on the same factory-closure protest—one emphasizing "traffic disruption" and the other focusing on "workers’ loss of livelihood." What will students primarily learn?',
    optionsHi: [
      'रिपोर्टें दृष्टिकोण से प्रभावित होती हैं, अतः बहु-स्रोतों से संतुलित समझ बनानी चाहिए।',
      'दोनों अखबार जानबूझकर झूठ छापते हैं इसलिए नियमित समाचार पढ़ना पूरी तरह व्यर्थ है।',
      'हर घटना में केवल एक अखबार पूर्णतः सही होता है और दूसरा पूरी तरह गढ़ा हुआ।',
      'लोकतांत्रिक व्यवस्था में मजदूरों को कभी भी शांतिपूर्ण विरोध प्रदर्शन नहीं करना चाहिए।',
    ],
    optionsEn: [
      'Reports reflect selective framing, so citizens compare multiple sources for balance.',
      'Both newspapers print deliberate lies and reading daily news is completely pointless.',
      'In every issue one newspaper is wholly accurate while the other is purely fabricated.',
      'Workers in a democratic society should never organize peaceful public protests.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, सामाजिक एवं राजनीतिक जीवन-II, अध्याय 6 ("न्यूज़ ऑफ़ इंडिया" बनाम "इंडिया डेली" रिपोर्ट)। यह प्रत्यक्ष गतिविधि छात्रों में मीडिया साक्षरता और संतुलित रिपोर्टिंग की आलोचनात्मक समझ विकसित करती है।',
    wikhyaEn:
      'Ref: NCERT Class 7, SPL-II, Ch. 6 ("News of India" vs "India Daily"). Comparing contrasting framings of the same event builds authentic media literacy.',
  },
  {
    id: 'hard2_ped_45',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Concept Attainment Model in Geography',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'भूगोल में "प्रायद्वीप" (Peninsula) की अवधारणा सिखाने हेतु शिक्षक मानचित्र पर पहले कुछ सकारात्मक उदाहरण (दक्षिण भारत, इटली, अरब) और कुछ नकारात्मक उदाहरण (श्रीलंका, ऑस्ट्रेलिया, पनामा स्थलसंधि) दिखाते हैं तथा छात्रों से परिभाषा गढ़वाते हैं। यह कौन-सी शिक्षण विधि है?',
    questionEn:
      'To teach the concept of a "Peninsula" in Geography, a teacher shows positive exemplars (South India, Italy, Arabia) alongside negative exemplars (Sri Lanka, Australia, Isthmus of Panama) and guides students to formulate the defining rule. Which teaching model is this?',
    optionsHi: [
      'ब्रूनर का संप्रत्यय उपलब्धि शिक्षण प्रतिमान',
      'शिक्षक-केंद्रित व्याख्यान एवं प्रदर्शन विधि',
      'यांत्रिक श्रुतलेखन एवं पुनरावृत्ति अभ्यास',
      'व्यवहारवादी परीक्षण-त्रुटि अनुबंधन प्रक्रिया',
    ],
    optionsEn: [
      'Jerome Bruner’s Concept Attainment Model',
      'Teacher-Centered Direct Lecture Method',
      'Mechanical Dictation and Repetition Drill',
      'Behaviorist Trial-and-Error Conditioning',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: जेरोम ब्रूनर का संप्रत्यय उपलब्धि प्रतिमान (Concept Attainment Model)। सकारात्मक ("हाँ") और नकारात्मक ("नहीं") उदाहरणों की तुलना से विद्यार्थी स्वयं अवधारणा के अनिवार्य गुण (तीन ओर जल से घिरा भूभाग) खोज लेते हैं।',
    wikhyaEn:
      'Ref: Jerome Bruner’s Concept Attainment Model. Contrasting positive and negative exemplars lets learners inductively derive defining attributes of geographical concepts.',
  },
  {
    id: 'hard2_ped_46',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Avoiding Geographical & Cultural Determinism',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'मरुस्थलीय या जनजातीय क्षेत्रों में जीवन पढ़ाते समय एक संवेदनशील सामाजिक विज्ञान शिक्षक को किस भाषाई व वैचारिक प्रवृत्ति से सख्ती से बचना चाहिए?',
    questionEn:
      'While teaching "Life in Deserts" or "Tribal Societies", which conceptual and linguistic tendency must a sensitive Social Science teacher strictly avoid?',
    optionsHi: [
      'आदिवासी या मरुस्थलीय समुदायों को "पिछड़ा या असभ्य" बताकर उनका अनुकूलन कम आँकना।',
      'यह दिखाना कि लोगों ने सीमित जल व कठिन जलवायु में अनूठी आवास तकनीकें विकसित कीं।',
      'उनके सामने आने वाली समकालीन विकास व विस्थापन चुनौतियों पर संवेदनशील चर्चा करना।',
      'मानचित्र और वास्तविक केस-स्टडी के माध्यम से देश की क्षेत्रीय विविधता को जोड़ना।',
    ],
    optionsEn: [
      'Labelling tribal or desert communities as "primitive" while ignoring ecological adaptation.',
      'Highlighting how communities built sustainable shelter and water adaptations to climates.',
      'Sensitively discussing contemporary development and displacement issues they confront.',
      'Using detailed maps and real case studies to appreciate regional cultural diversity.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7 भूगोल व कक्षा 8 SPL-III (अध्याय 7: आदिवासी और रूढ़िवादिता)। समुदायों को "पिछड़ा" या "विचित्र" (Exotic/Backward) रूप में प्रस्तुत करना रूढ़िवादिता को बढ़ावा देता है; शिक्षक को उनके ज्ञान, अनुकूलन व एजेंसी का सम्मान करना चाहिए।',
    wikhyaEn:
      'Ref: NCERT Class 8 SPL-III (Ch. 7: Adivasis and Stereotyping). Portraying marginalized or desert peoples as "primitive" reinforces stereotypes rather than recognizing ecological intelligence and agency.',
  },
  {
    id: 'hard2_ped_47',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Assessment Tools Matching',
    languageMode: 'bilingual',
    questionFormat: 'matching',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'सामाजिक विज्ञान के आकलन उपकरणों को उनके सर्वोत्तम उपयोग से सुमेलित कीजिए:\n(a) उपाख्यानात्मक अभिलेख (Anecdotal Record) — (i) प्रदर्शन के विभिन्न स्तरों (उत्कृष्ट से आरंभिक) के स्पष्ट मानदंडों वाली अंकन तालिका\n(b) रूब्रिक (Rubric) — (ii) किसी विशिष्ट घटना या वाद-विवाद में छात्र के उल्लेखनीय व्यवहार का संक्षिप्त वस्तुनिष्ठ विवरण\n(c) जाँच-सूची (Checklist) — (iii) किसी कार्य के आवश्यक चरणों (जैसे मानचित्र में शीर्षक, दिशा, पैमाना) की "हाँ/नहीं" उपस्थिति जाँचना\nसही कूट चुनें:',
    questionEn:
      'Match the Social Science assessment tools with their best classroom use:\n(a) Anecdotal Record — (i) Scoring matrix defining explicit criteria across performance levels\n(b) Rubric — (ii) Brief objective note recording a significant student behavior/insight during an event or debate\n(c) Checklist — (iii) Verifying yes/no presence of required elements (e.g., map title, north arrow, scale)\nSelect the correct code:',
    optionsHi: ['a-ii, b-i, c-iii', 'a-i, b-ii, c-iii', 'a-ii, b-iii, c-i', 'a-iii, b-i, c-ii'],
    optionsEn: ['a-ii, b-i, c-iii', 'a-i, b-ii, c-iii', 'a-ii, b-iii, c-i', 'a-iii, b-i, c-ii'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: CBSE विद्यालय-आधारित आकलन (SBA)। उपाख्यानात्मक अभिलेख (ii), रूब्रिक (i), और जाँच-सूची/चेकलिस्ट (iii)।',
    wikhyaEn:
      'Ref: CBSE School-Based Assessment (SBA). Anecdotal Record -> (ii), Rubric -> (i), Checklist -> (iii).',
  },
  {
    id: 'hard2_ped_48',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Multiple Causation in History',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'कक्षा 8 में "1857 के विद्रोह के कारण" पढ़ाते समय एक छात्र निष्कर्ष निकालता है कि "यह विद्रोह केवल चर्बी वाले कारतूसों के कारण हुआ"। ऐतिहासिक कारण-कार्य (Historical Causation) की गहरी समझ बनाने हेतु शिक्षक को क्या करना चाहिए?',
    questionEn:
      'While studying the Revolt of 1857 in Class 8, a student concludes, "It happened solely because of greased cartridges." To develop deeper understanding of historical causation, what should the teacher do?',
    optionsHi: [
      'राजनीतिक, आर्थिक व सामाजिक असंतोष और तात्कालिक कारण के अंतर्संबंध का मानचित्र बनवाना।',
      'छात्र के इस कथन से पूरी तरह सहमत होकर बिना विश्लेषण अगले अध्याय पर बढ़ जाना।',
      'केवल तात्कालिक कारतूस वाली घटना को ही वार्षिक परीक्षा के लिए पर्याप्त घोषित करना।',
      'कारणों की चर्चा छोड़कर केवल 1857 के प्रमुख युद्ध स्थलों के नाम क्रमशः रटवा देना।',
    ],
    optionsEn: [
      'Mapping long-term political, economic, and social grievances with the immediate trigger.',
      'Agreeing fully that a single trigger explains the entire uprising and moving ahead.',
      'Declaring that only the immediate cartridge incident matters for school examinations.',
      'Skipping causes altogether and drilling only the list of 1857 battle site names.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 5 व इतिहास शिक्षणशास्त्र। इतिहास में बड़ी घटनाएँ एकल कारण (Monocausal) से नहीं बल्कि दीर्घकालिक संरचनात्मक कारणों और तात्कालिक चिंगारी के संगम से घटित होती हैं।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 5 & History Pedagogy. Distinguishing structural long-term causes from immediate triggers builds sophisticated historical causation.',
  },
  {
    id: 'hard2_ped_49',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Museum & Heritage Artifact Analysis',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'किसी ऐतिहासिक स्मारक या संग्रहालय भ्रमण के दौरान विद्यार्थियों को दी जाने वाली "पुरावशेष विश्लेषण कार्यपत्रक" (Artifact Analysis Worksheet) में कौन-से अन्वेषण प्रश्न सबसे सार्थक होंगे?\nI. यह वस्तु किस सामग्री से बनी है और इसके निर्माण की तकनीक क्या दर्शाती है?\nII. इसका उपयोग समाज के किस वर्ग द्वारा किया जाता रहा होगा और इससे उस काल के व्यापार या दैनिक जीवन का क्या अनुमान मिलता है?\nIII. संग्रहालय की टिकट की कीमत और प्रवेश द्वार का रंग क्या था?\nसही विकल्प चुनें:',
    questionEn:
      'During a museum or heritage visit, which inquiry questions are most meaningful on a student "Artifact Analysis Worksheet"?\nI. What material is this artifact made of and what does its craftsmanship reveal about technology of the period?\nII. Who likely used it, and what can we infer about trade or daily life from it?\nIII. What was the ticket price and paint colour of the museum gate?\nChoose the correct option:',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: इतिहास शिक्षणशास्त्र (भौतिक स्रोतों का विश्लेषण)। सामग्री, शिल्प-तकनीक और सामाजिक-आर्थिक अनुमान (I व II) पुरावशेष को ऐतिहासिक साक्ष्य में बदलते हैं; बाहरी तुच्छ विवरण (III) ऐतिहासिक अन्वेषण नहीं हैं।',
    wikhyaEn:
      'Ref: History Pedagogy (Material Culture Inquiry). Analyzing material, technology, and social context (I & II) trains historical inference, unlike trivial details (III).',
  },
  {
    id: 'hard2_ped_50',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Teaching Constitutional Values vs Indoctrination',
    languageMode: 'bilingual',
    questionFormat: 'assertion_reason',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'अभिकथन (A): संवैधानिक मूल्यों (समानता, स्वतंत्रता, न्याय व बंधुता) का शिक्षण उपदेशात्मक रटंत (Indoctrination) से नहीं, बल्कि लोकतांत्रिक कक्षागत अभ्यास और वास्तविक दुविधाओं पर संवाद से होना चाहिए।\nकारण (R): जब विद्यार्थी स्वयं कक्षा में समान अवसर, नियम-निर्माण और सम्मानजनक असहमति का अनुभव करते हैं, तभी वे संवैधानिक नैतिकता को जीवन में उतारते हैं।\nसही विकल्प चुनें:',
    questionEn:
      'Assertion (A): Constitutional values (equality, liberty, justice, fraternity) should be taught through democratic classroom practice and dialogue on real dilemmas rather than didactic indoctrination.\nReason (R): Students internalize constitutional morality only when they experience fair rules, equal voice, and respectful disagreement in everyday school life.\nChoose the correct option:',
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
      'संदर्भ: NCF 2005 (सामाजिक विज्ञान के उद्देश्य)। लोकतांत्रिक मूल्य केवल प्रस्तावना रटवाने से नहीं, बल्कि कक्षा के भीतर सहभागी व न्यायपूर्ण संस्कृति जीने से आत्मसात होते हैं।',
    wikhyaEn:
      'Ref: NCF 2005 (Aims of Social Science). Lived democratic culture and open ethical reasoning cultivate constitutional morality far deeper than slogan memorization.',
  },
  {
    id: 'hard2_ped_51',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Clarifying State vs Government Misconception',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'कक्षा 8 के छात्र "राज्य" (State) और "सरकार" (Government) शब्दों को एक ही मान लेते हैं। इस संवैधानिक भ्रम को दूर करने का सबसे सटीक स्पष्टीकरण कौन-सा होगा?',
    questionEn:
      'Class 8 students confuse the terms "State" and "Government" as identical. What is the clearest constitutional explanation a teacher should provide?',
    optionsHi: [
      '"सरकार" चुनावों से बदलती व्यवस्था है, जबकि "राज्य" संविधान व संस्थाओं वाली स्थायी संप्रभु इकाई है।',
      '"सरकार" हमेशा स्थायी संप्रभु संस्था होती है और "राज्य" हर पाँच वर्ष में चुनाव से बदल जाता है।',
      '"राज्य" शब्द का अर्थ केवल उत्तर प्रदेश या बिहार जैसी प्रांतीय इकाई है, समूचा देश नहीं।',
      'राजनीति विज्ञान में "सरकार" और "राज्य" दोनों शब्दों के बीच कोई सैद्धांतिक अंतर नहीं है।',
    ],
    optionsEn: [
      '"Government" changes with elections; the "State" is the permanent sovereign political institution.',
      '"Government" is a permanent sovereign body while the "State" changes every five years.',
      '"State" refers exclusively to provincial units like Bihar and never to the Indian nation-state.',
      'Political science treats "government" and "state" as identical terms with no distinction.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, सामाजिक एवं राजनीतिक जीवन-III, अध्याय 1 (बॉक्स: राज्य और सरकार में अंतर)। NCERT विशेष रूप से स्पष्ट करता है कि सरकार चुनावों के साथ बदल सकती है, पर "भारतीय राज्य" (Indian State) एक स्थायी संवैधानिक राजनीतिक संस्था है।',
    wikhyaEn:
      'Ref: NCERT Class 8, SPL-III, Ch. 1 (Note on "State" vs "Government"). Governments change through elections; the State is the enduring sovereign political entity.',
  },
  {
    id: 'hard2_ped_52',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Using Documentaries & Videos Critically',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'सामाजिक विज्ञान कक्षा में 15 मिनट की ऐतिहासिक या भौगोलिक डॉक्यूमेंट्री दिखाने का सबसे सक्रिय और प्रभावी तरीका कौन-सा है?',
    questionEn:
      'What is the most active and pedagogically effective way to use a 15-minute historical or geographical documentary in a Social Science class?',
    optionsHi: [
      'पहले फोकस प्रश्न देना, प्रमुख मोड़ों पर रोककर चर्चा करना व निष्कर्ष निकालना।',
      'पूरा वीडियो बिना किसी पूर्व परिचय या बाद की चर्चा के चलाकर पीरियड समाप्त करना।',
      'छात्रों को बिना कुछ लिखे चुपचाप देखने का आदेश देना और कोई प्रश्न न पूछना।',
      'डॉक्यूमेंट्री को केवल तब चलाना जब विषय शिक्षक विद्यालय में अनुपस्थित हों।',
    ],
    optionsEn: [
      'Giving focus questions beforehand, pausing at key turns to analyze, and synthesizing.',
      'Playing the entire documentary without introduction or follow-up class discussion.',
      'Forbidding notes or student questions so the classroom stays completely silent.',
      'Using historical documentaries solely as time-fillers when teachers are absent.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: सक्रिय श्रव्य-दृश्य शिक्षणशास्त्र (Active Viewing)। पूर्व-प्रश्न, बीच में विराम-चर्चा (Pause-Reflect) और उपरांत संश्लेषण वीडियो को निष्क्रिय मनोरंजन के बजाय सक्रिय अन्वेषण बनाते हैं।',
    wikhyaEn:
      'Ref: Active Audio-Visual Pedagogy. Pre-viewing focus prompts, strategic pauses for discussion, and post-viewing synthesis transform passive watching into active learning.',
  },
  {
    id: 'hard2_ped_53',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Integrating Mathematics & Data in SST',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'कक्षा 8 के छात्र अपने क्षेत्र के 20 परिवारों के पेयजल स्रोतों (नल, हैंडपंप, टैंकर, बोरवेल) का सर्वेक्षण करते हैं और परिणामों को दंड-आरेख (Bar Graph) व प्रतिशत में दर्शाकर नगर निगम पार्षद को पत्र लिखते हैं। यह गतिविधि किसका सर्वोत्तम उदाहरण है?',
    questionEn:
      'Class 8 students survey drinking-water sources across 20 local households, represent findings using percentages and bar graphs, and draft a reasoned letter to their Ward Councillor. This best exemplifies:',
    optionsHi: [
      'आँकड़ा-साक्षरता, अंतर-विषयक एकीकरण व नागरिक सहभागिता',
      'केवल सैद्धांतिक पाठ्यपुस्तकीय रटंत अधिगम अभ्यास',
      'गणित विषय का सामाजिक विज्ञान कक्षा पर अनावश्यक दबाव',
      'पाठ्यक्रम से भटकाव और गैर-शैक्षणिक समय की बर्बादी',
    ],
    optionsEn: [
      'Data literacy, interdisciplinary integration, and civic engagement',
      'Pure theoretical textbook rote-learning drill exercise',
      'Unnecessary intrusion of mathematics into social science',
      'Non-academic diversion away from the prescribed syllabus',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NEP 2020 एवं NCF 2005 (अंतर-विषयक व अनुभवात्मक नागरिक शिक्षा)। आँकड़ों का संकलन व ग्राफ विश्लेषण छात्रों को साक्ष्य-आधारित सक्रिय नागरिक बनाता है।',
    wikhyaEn:
      'Ref: NEP 2020 & NCF 2005. Linking empirical data analysis with civic communication unites math literacy, geography, and active citizenship.',
  },
  {
    id: 'hard2_ped_54',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Parallel Timelines in History',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'इतिहास की कक्षा में दीवार पर एक "समानांतर समय-रेखा" (Parallel Timeline) बनाई जाती है जिसमें एक ही शताब्दी (जैसे 18वीं–19वीं सदी) में भारत की घटनाओं के ठीक सामने विश्व (यूरोप/एशिया/अफ्रीका) की समकालीन घटनाएँ अंकित हैं। इसका मुख्य शैक्षणिक उद्देश्य क्या है?',
    questionEn:
      'A History classroom displays a "Parallel Timeline" aligning events in India directly alongside simultaneous developments in Europe, Asia, and Africa during the same century. What is its key pedagogical purpose?',
    optionsHi: [
      'दिखाना कि भारतीय इतिहास वैश्विक व्यापार व विचारों से परस्पर जुड़ा था।',
      'छात्रों पर परीक्षा हेतु दो गुनी ऐतिहासिक तिथियाँ रटने का बोझ डालना।',
      'यह सिद्ध करना कि सभी देशों में एक ही दिन समान घटनाएँ घटित होती हैं।',
      'केवल यूरोपीय इतिहास को भारतीय इतिहास से अधिक श्रेष्ठ व उन्नत दिखाना।',
    ],
    optionsEn: [
      'Showing Indian history was interconnected with global trade and ideas.',
      'Doubling the number of historical dates students must memorize for tests.',
      'Proving that identical historical events occur on the same day everywhere.',
      'Portraying European historical developments as superior to Indian history.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 6–8 इतिहास ("अन्यत्र / Elsewhere" खंड)। NCERT हर अध्याय के अंत में "अन्यत्र" खंड जोड़ती है ताकि छात्र भारत और विश्व के समकालीन अंतर्संबंधों को समझ सकें।',
    wikhyaEn:
      'Ref: NCERT Class 6–8 History ("Elsewhere" sections). Parallel timelines bring out global interconnectedness—exactly why NCERT includes an "Elsewhere" feature in every chapter.',
  },
  {
    id: 'hard2_ped_55',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Source-Based Questions (SBQs)',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'सामाजिक विज्ञान के प्रश्न-पत्र में "स्रोत-आधारित प्रश्न" (Source-Based Questions — एक संक्षिप्त ऐतिहासिक उद्धरण या आँकड़ा तालिका देकर उस पर प्रश्न पूछना) शामिल करने से किन क्षमताओं का आकलन होता है?\nI. संदर्भ की समझ, निहित दृष्टिकोण/पूर्वाग्रह की पहचान और साक्ष्य से निष्कर्ष निकालना।\nII. बिना पढ़े केवल गाइड-बुक से रटे हुए लंबे उत्तर उगलना।\nIII. अनदेखे आँकड़ों या अभिलेखों को पूर्व सीखी गई अवधारणाओं से जोड़कर लागू करना।\nसही विकल्प चुनें:',
    questionEn:
      'Including "Source-Based Questions" (providing a brief historical excerpt or data table with analytical prompts) in Social Science exams evaluates which competencies?\nI. Contextual comprehension, detecting perspective/bias, and inferring conclusions from evidence.\nII. Reproducing memorized guide-book essays verbatim.\nIII. Applying previously learned concepts to unfamiliar data or archival excerpts.\nChoose the correct option:',
    optionsHi: ['केवल I और III', 'केवल I और II', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and III', 'Only I and II', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: CBSE दक्षता-आधारित मूल्यांकन ढाँचा। स्रोत-आधारित प्रश्न रटंत पुनरुत्पादन (II) को हतोत्साहित कर संदर्भ-विश्लेषण, साक्ष्य-अनुमान और अवधारणात्मक अनुप्रयोग (I व III) को परखते हैं।',
    wikhyaEn:
      'Ref: CBSE Competency-Based Assessment Framework. Source-based items discourage rote essays (II) and test contextual reasoning and application to unfamiliar evidence (I & III).',
  },
  {
    id: 'hard2_ped_56',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Addressing Map Direction Misconceptions',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'कक्षा 6 का एक छात्र मानचित्र देखकर कहता है कि "नदियाँ हमेशा उत्तर से दक्षिण की ओर ही बहती हैं क्योंकि मानचित्र में उत्तर ऊपर और दक्षिण नीचे होता है"। इस भ्रांति को दूर करने की सबसे प्रभावी युक्ति क्या है?',
    questionEn:
      'Looking at a wall map, a Class 6 student says, "Rivers always flow from North to South because North is at the top and South is at the bottom." What is the best strategy to correct this misconception?',
    optionsHi: [
      'उच्चावच मानचित्र व झुकी ट्रे से दिखाना कि नदियाँ भूमि की ढलान के अनुसार बहती हैं।',
      'छात्र से कहना कि अधिकांश नदियाँ दक्षिण बहती हैं, इसलिए उसकी धारणा लगभग सही है।',
      'दीवार पर टँगे मानचित्र को उलटा टाँगकर बिना किसी व्याख्या के पाठ आगे बढ़ाना।',
      'केवल भारत की प्रमुख नदियों की लंबाई किलोमीटर में क्रमशः याद करवा देना।',
    ],
    optionsEn: [
      'Using a relief map and tilted tray to show rivers flow down elevation slopes.',
      'Telling the student he is mostly right since many major rivers flow southward.',
      'Hanging the classroom wall map upside down without giving any explanation.',
      'Having students memorize only the exact river lengths in kilometres instead.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: भूगोल शिक्षणशास्त्र (स्थानिक भ्रांति निवारण)। मानचित्र का "ऊपर" दिशा (उत्तर) है, ऊँचाई (Elevation) नहीं। ढलान का मॉडल व उत्तर की ओर बहने वाली नदियों (सोन, बेतवा, नील) के उदाहरण इस भ्रांति को जड़ से मिटाते हैं।',
    wikhyaEn:
      'Ref: Geography Pedagogy. Clarifying "North ≠ Up in elevation" with a physical slope demo and north-flowing river examples (Son, Chambal, Nile) permanently corrects the misconception.',
  },
  {
    id: 'hard2_ped_57',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Fishbowl / Structured Democratic Discussion',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'सामाजिक विज्ञान कक्षा की बहस में केवल 3–4 मुखर छात्र ही बार-बार बोलते हैं और बाकी छात्र चुप रहते हैं। सभी की समान लोकतांत्रिक भागीदारी सुनिश्चित करने हेतु कौन-सी चर्चा तकनीक सबसे प्रभावी है?',
    questionEn:
      'In a Social Science debate, only 3–4 vocal students dominate while the rest remain silent. Which discussion structure best ensures equitable democratic participation?',
    optionsHi: [
      '"थिंक-पेयर-शेयर" या "फिशबाउल" जिसमें बोलने व सुनने के बारी-बारी अवसर हों।',
      'केवल उन्हीं 3–4 मुखर छात्रों को बोलने देना ताकि कक्षा की बहस तेज़ चले।',
      'पूरी कक्षा में मौखिक चर्चा बंद करके केवल श्यामपट्ट से लिखित नोट्स लिखवाना।',
      'चर्चा में चुप रहने वाले विद्यार्थियों के आंतरिक अंक काटने की चेतावनी देना।',
    ],
    optionsEn: [
      '"Think-Pair-Share" or "Fishbowl" with rotating speaker and listener roles.',
      'Letting only the 3–4 vocal students speak so the class debate moves faster.',
      'Cancelling all classroom discussions in favour of silent blackboard notes.',
      'Threatening quiet students with internal assessment mark deductions.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: सहकारी व सहभागी सामाजिक विज्ञान शिक्षण। "थिंक-पेयर-शेयर" व "फिशबाउल" संकोची विद्यार्थियों को सुरक्षित छोटे मंच से बड़े मंच तक आत्मविश्वास से बोलने का अवसर देते हैं।',
    wikhyaEn:
      'Ref: Participatory Social Science Pedagogy. Think-Pair-Share and Fishbowl protocols rotate voice equitably and build confidence among quieter learners.',
  },
  {
    id: 'hard2_ped_58',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Connecting Supply Chain in Economics/Civics',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'कक्षा 7 में "बाज़ार में एक कमीज़" पढ़ाते समय शिक्षक छात्रों से एक कमीज़ की कीमत (₹1800) के विभिन्न चरणों—कपास किसान, बुनकर, गारमेंट फैक्ट्री मजदूर, निर्यातक और विदेशी स्टोर—का लाभ-विभाजन चार्ट बनवाते हैं। इस गतिविधि से छात्र किस गहन सामाजिक सत्य को समझते हैं?',
    questionEn:
      'While teaching "A Shirt in the Market" in Class 7, a teacher has students chart how the ₹1800 retail price splits across the cotton farmer, weaver, garment worker, exporter, and foreign retailer. What deep insight does this build?',
    optionsHi: [
      'बाज़ार शृंखला लोगों को जोड़ती है, पर लाभ का वितरण अत्यंत असमान होता है।',
      'बाज़ार शृंखला के सभी प्रतिभागियों को हमेशा लगभग बराबर मुनाफा मिलता है।',
      'कपास किसानों और कपड़ा मजदूरों को पूरी शृंखला में सबसे अधिक लाभ मिलता है।',
      'तैयार कमीज़ की खुदरा कीमत का श्रम लागत या बाजार शक्ति से कोई संबंध नहीं।',
    ],
    optionsEn: [
      'Market chains connect producers and buyers, yet profits are sharply unequal.',
      'All participants across a market chain always earn nearly equal profits.',
      'Cotton farmers and garment workers capture the highest share of retail price.',
      'Final retail shirt pricing has no link to labour costs or market power.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 7, सामाजिक एवं राजनीतिक जीवन-II, अध्याय 8 (बाज़ार और समानता)। मूल्य-विभाजन चार्ट से छात्र अनुभवजन्य रूप से समझते हैं कि बाज़ार अवसर तो देता है, पर असमान शक्ति-संतुलन के कारण लाभ वितरण विषम होता है।',
    wikhyaEn:
      'Ref: NCERT Class 7, SPL-II, Ch. 8 (Market and Equality). Charting price distribution across the supply chain empirically reveals market inequality.',
  },
  {
    id: 'hard2_ped_59',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Designing Quality Objective Questions',
    languageMode: 'bilingual',
    questionFormat: 'statement',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'सामाजिक विज्ञान में उच्च गुणवत्ता वाले बहुविकल्पीय प्रश्न (MCQs) निर्माण के किन सिद्धांतों का पालन किया जाना चाहिए?\nI. विकर्षक विकल्प (Distractors) विश्वसनीय और सामान्य छात्र-भ्रांतियों पर आधारित होने चाहिए, न कि हास्यास्पद।\nII. प्रश्न केवल रटी हुई तारीखों के बजाय अवधारणात्मक अनुप्रयोग, तुलना और कारण-परिणाम का परीक्षण करें।\nIII. सही विकल्प को जानबूझकर हमेशा अन्य विकल्पों से बहुत लंबा या "उपरोक्त सभी" रखना चाहिए।\nसही विकल्प चुनें:',
    questionEn:
      'Which principles should guide designing high-quality Multiple-Choice Questions (MCQs) in Social Science?\nI. Distractors should be plausible and rooted in common student misconceptions rather than absurd.\nII. Items should assess conceptual application, comparison, and cause-effect beyond bare date recall.\nIII. The correct option should always be noticeably longer or placed as "All of the above".\nChoose the correct option:',
    optionsHi: ['केवल I और II', 'केवल I और III', 'केवल II और III', 'I, II और III सभी'],
    optionsEn: ['Only I and II', 'Only I and III', 'Only II and III', 'All I, II and III'],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: CBSE प्रश्न-निर्माण मानक। विश्वसनीय विकर्षक और उच्च-स्तरीय चिंतन परीक्षण (I व II) वैध मूल्यांकन के आधार हैं; लंबाई या स्थान से उत्तर का संकेत देना (III) परीक्षण-निर्माण की त्रुटि है।',
    wikhyaEn:
      'Ref: CBSE Item-Writing Guidelines. Plausible distractors and conceptual items (I & II) ensure validity; giving length/position cues (III) invalidates items.',
  },
  {
    id: 'hard2_ped_60',
    sectionId: 'sst',
    topicTag: 'SST Pedagogy · Evaluating Textbook Paintings & Historical Art',
    languageMode: 'bilingual',
    questionFormat: 'standard',
    examTagHi: 'CTET Hard SST Set-2 · SST शिक्षणशास्त्र',
    examTagEn: 'CTET Hard SST Set-2 · SST Pedagogy',
    examTagUr: 'سی ٹی ای ٹی ہارڈ SST سیٹ-2 · تدریس سماجی علوم',
    questionHi:
      'कक्षा 8 के इतिहास में अंग्रेज़ चित्रकारों द्वारा बनाए गए औपनिवेशिक चित्रों (जैसे टीपू सुल्तान की पराजय या लॉर्ड क्लाइव को दीवानी सौंपने का चित्र) को दिखाते समय शिक्षक छात्रों से पूछते हैं— "यह चित्र किसने बनवाया और इस दृश्य को इतना भव्य क्यों दिखाया गया?" यह प्रश्न किस कौशल का विकास करता है?',
    questionEn:
      'Showing colonial-era British paintings in Class 8 History (such as Robert Clive receiving the Diwani), a teacher asks: "Who commissioned this painting and why was the scene staged so grandly?" Which skill does this nurture?',
    optionsHi: [
      'दृश्य स्रोतों का समालोचनात्मक विश्लेषण—चित्र तटस्थ नहीं बल्कि शक्ति व दृष्टिकोण दर्शाते हैं।',
      'मध्यकालीन चित्रकला की तकनीकी ब्रश-शैली व रंग निर्माण की बारीकियाँ सीखना।',
      'यह मान लेना कि हर पुरानी पेंटिंग ऐतिहासिक घटना का शत-प्रतिशत सटीक दस्तावेज़ है।',
      'दरबारी चित्रकारों के जन्म-स्थान, उपाधियों और जीवन-तिथियों की सूची रटना।',
    ],
    optionsEn: [
      'Critical visual-source analysis—paintings are not neutral and project patrons’ views.',
      'Mastering classical oil-painting brush strokes and natural pigment mixing methods.',
      'Assuming every historical painting is a 100% literal documentary photograph.',
      'Memorizing court artists’ exact birthplaces, royal titles, and chronology.',
    ],
    correctIndex: 0,
    wikhyaHi:
      'संदर्भ: NCERT कक्षा 8, हमारे अतीत-III, अध्याय 3 (रॉबर्ट क्लाइव को दीवानी भेंट का चित्र)। वास्तव में दीवानी समझौता एक छोटे तंबू में हुआ था, पर चित्रकार ने इसे भव्य राजसी आयोजन दिखाया—इसकी आलोचनात्मक पड़ताल छात्रों में ऐतिहासिक स्रोत-विवेक जगाती है।',
    wikhyaEn:
      'Ref: NCERT Class 8, Our Pasts-III, Ch. 3. Though the actual Diwani grant took place in a modest tent, Clive commissioned a grand ceremonial painting—unpacking this builds critical visual literacy.',
  },
];
