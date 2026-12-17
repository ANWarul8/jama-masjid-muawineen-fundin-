import type { KhutbahEntry } from './khutbatShaheedTypes';
import {
  SHARED_KHUTBAH_DUA_ARABIC,
  SHARED_KHUTBAH_DUA_PRON,
  SHARED_KHUTBAH_THANIYA_ARABIC,
  SHARED_KHUTBAH_THANIYA_PRON,
} from './khutbatShaheedDataPart1';

export const KHUTBAT_PART_TWO_MONTHS: KhutbahEntry[] = [
  {
    id: 'ks-16',
    chapterNumber: 16,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ شَهْرِ مُحَرَّمِ الْحَرَامِ وَيَوْمِ عَاشُورَاءَ',
    titlePronunciation: 'Khut-ba-tu Shah-ri Mu-har-ra-mil Ha-raa-mi wa Yaw-mi Aa-shoo-raa’',
    occasionLabelUr: '01 محرم الحرام · فضیلتِ محرم، روزۂ عاشوراء اور صبر و ثبات',
    occasionLabelHi: '01 मुहर्रम-उल-हराम · मुहर्रम की फ़ज़ीलत, आशूरा का रोज़ा व सब्र',
    occasionLabelEn: 'Month 01 · Muharram & Day of Ashura',
    searchKeywords: 'muharram ashura month 1 hijri new year roza sabr karbala',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ الَّذِي خَلَقَ السَّمَاوَاتِ وَالْأَرْضَ وَجَعَلَ الشُّهُورَ عِنْدَهُ اثْنَيْ عَشَرَ شَهْرًا، مِنْهَا أَرْبَعَةٌ حُرُمٌ أَوَّلُهَا شَهْرُ اللَّهِ الْمُحَرَّمُ. وَأَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ الْمُعَظَّمُ.',
        pronunciation:
          'Al-ham-du lil-laa-hil-la-dhee kha-la-qas sa-maa-waa-ti wal-ar-da wa ja-a-lash shu-hoo-ra in-da-huth-nay a-sha-ra shah-raa, min-haa ar-ba-a-tun hu-ru-mun aw-wa-lu-haa shah-rul-laa-hil Mu-har-ram. Wa ash-ha-du al-laa i-laa-ha il-lal-laa-hu wah-da-hoo laa sha-ree-ka la-hoo, wa ash-ha-du an-na Mu-ham-ma-dan ab-du-hoo wa ra-soo-lu-hul mu-az-zam.',
      },
      {
        kind: 'ayat',
        arabic:
          'إِنَّ عِدَّةَ الشُّهُورِ عِنْدَ اللَّهِ اثْنَا عَشَرَ شَهْرًا فِي كِتَابِ اللَّهِ يَوْمَ خَلَقَ السَّمَاوَاتِ وَالْأَرْضَ مِنْهَا أَرْبَعَةٌ حُرُمٌ، ذَٰلِكَ الدِّينُ الْقَيِّمُ فَلَا تَظْلِمُوا فِيهِنَّ أَنْفُسَكُمْ.',
        pronunciation:
          'In-na id-da-tash shu-hoo-ri in-dal-laa-hith-naa a-sha-ra shah-ran fee ki-taa-bil-laa-hi yaw-ma kha-la-qas sa-maa-waa-ti wal-ar-da min-haa ar-ba-a-tun hu-rum, dhaa-li-kad dee-nul qay-yi-mu fa-laa taz-li-moo fee-hin-na an-fu-sa-kum.',
      },
      {
        kind: 'bayan',
        arabic:
          'عِبَادَ اللَّهِ! أَفْضَلُ الصِّيَامِ بَعْدَ رَمَضَانَ شَهْرُ اللَّهِ الْمُحَرَّمُ، وَفِيهِ يَوْمُ عَاشُورَاءَ الَّذِي نَجَّى اللَّهُ فِيهِ مُوسَىٰ وَأَغْرَقَ فِرْعَوْنَ، وَصِيَامُهُ يُكَفِّرُ السَّنَةَ الْمَاضِيَةَ. فَحَافِظُوا عَلَىٰ تَعْظِيمِ الْحُرُمَاتِ، وَأَحْيُوا سُنَّةَ الصِّيَامِ وَالتَّوْسِعَةِ عَلَى الْعِيَالِ، وَالزَمُوا الصَّبْرَ وَالثَّبَاتَ عَلَى الْحَقِّ.',
        pronunciation:
          'I-baa-dal-laah! Af-da-lus si-yaa-mi ba’-da Ra-ma-daa-na shah-rul-laa-hil Mu-har-ram, wa fee-hi yaw-mu Aa-shoo-raa-al-la-dhee naj-jal-laa-hu fee-hi Moo-saa wa agh-ra-qa Fir-awn, wa si-yaa-mu-hoo yu-kaf-fi-rus sa-na-tal maa-di-yah. Fa-haa-fi-zoo a-laa ta’-zee-mil hu-ru-maat, wa ah-yoo sun-na-tas si-yaa-mi wat-taw-si-a-ti a-lal i-yaal, wal-za-mus sab-ra wath-tha-baa-ta a-lal haqq.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
  {
    id: 'ks-17',
    chapterNumber: 17,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ شَهْرِ صَفَرَ وَالتَّوَكُّلِ عَلَى اللَّهِ',
    titlePronunciation: 'Khut-ba-tu Shah-ri Sa-fa-ra wat-Ta-wak-ku-li a-lal-laah',
    occasionLabelUr: '02 صفر المظفر · اللہ پر توکل اور توہم پرستی (بدشگونی) کی تردید',
    occasionLabelHi: '02 सफ़र-उल-मुज़फ़्फ़र · अल्लाह पर तवक्कुल और वहम व बदशगुनी से बचाव',
    occasionLabelEn: 'Month 02 · Safar (Tawakkul & Rejecting Superstitions)',
    searchKeywords: 'safar month 2 tawakkul superstition tiyarah bidah',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ الْمُتَفَرِّدِ بِالتَّدْبِيرِ وَالتَّقْدِيرِ، الَّذِي بِيَدِهِ الْخَيْرُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ. وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ الْبَشِيرِ النَّذِيرِ.',
        pronunciation:
          'Al-ham-du lil-laa-hil mu-ta-far-ri-di bit-tad-bee-ri wat-taq-deer, al-la-dhee bi-ya-di-hil khay-ru wa hu-wa a-laa kul-li shay-in qa-deer. Was-sa-laa-tu was-sa-laa-mu a-laa na-biy-yi-naa Mu-ham-ma-dinil Ba-shee-rin Na-dheer.',
      },
      {
        kind: 'ayat',
        arabic:
          'وَعَلَى اللَّهِ فَتَوَكَّلُوا إِنْ كُنْتُمْ مُؤْمِنِينَ ۝ قُلْ لَنْ يُصِيبَنَا إِلَّا مَا كَتَبَ اللَّهُ لَنَا هُوَ مَوْلَانَا وَعَلَى اللَّهِ فَلْيَتَوَكَّلِ الْمُؤْمِنُونَ.',
        pronunciation:
          'Wa a-lal-laa-hi fa-ta-wak-ka-loo in kun-tum mu’-mi-neen. Qul lan yu-see-ba-naa il-laa maa ka-ta-bal-laa-hu la-naa hu-wa maw-laa-naa wa a-lal-laa-hi fal-ya-ta-wak-ka-lil mu’-mi-noon.',
      },
      {
        kind: 'bayan',
        arabic:
          'أَيُّهَا الْمُسْلِمُونَ! قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: لَا عَدْوَىٰ وَلَا طِيَرَةَ وَلَا هَامَةَ وَلَا صَفَرَ. فَلَا يَجُوزُ لِلْمُؤْمِنِ أَنْ يَتَشَاءَمَ بِشَهْرِ صَفَرَ أَوْ بِأَيِّ يَوْمٍ مِنَ الْأَيَّامِ، فَإِنَّ الْأَزْمِنَةَ كُلَّهَا مَخْلُوقَةٌ لِلَّهِ، وَالنَّفْعَ وَالضَّرَّ بِيَدِ اللَّهِ وَحْدَهُ. فَتَوَكَّلُوا عَلَى اللَّهِ وَأَحْسِنُوا الظَّنَّ بِرَبِّكُمْ.',
        pronunciation:
          'Ay-yu-hal mus-li-moon! Qaa-la ra-soo-lul-laa-hi sal-lal-laa-hu a-lay-hi wa sal-lam: Laa ad-waa wa laa ti-ya-ra-ta wa laa haa-ma-ta wa laa sa-far. Fa-laa ya-joo-zu lil-mu’-mi-ni an ya-ta-shaa-a-ma bi-shah-ri sa-fa-ra aw bi-ay-yi yaw-min mi-nal ay-yaam, fa-in-nal az-mi-na-ta kul-la-haa makh-loo-qa-tun lil-laah, wan-naf-a wad-dar-ra bi-ya-dil-laa-hi wah-dah. Fa-ta-wak-ka-loo a-lal-laa-hi wa ah-si-nuz zan-na bi-rab-bi-kum.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
  {
    id: 'ks-18',
    chapterNumber: 18,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ رَبِيعِ الْأَوَّلِ وَسِيرَةِ النَّبِيِّ ﷺ وَمَحَبَّتِهِ',
    titlePronunciation: 'Khut-ba-tu Ra-bee-il Aw-wa-li wa See-ra-tin Na-biy-yi wa Ma-hab-ba-tih',
    occasionLabelUr: '03 ربیع الاول · سیرتِ مصطفیٰ ﷺ، محبتِ رسول اور درود شریف',
    occasionLabelHi: '03 रबी-उल-अव्वल · सीरत-ए-नबवी ﷺ, मोहब्बते रसूल और सुन्नत पर अमल',
    occasionLabelEn: 'Month 03 · Rabi-ul-Awwal (Seerah & Love of the Prophet ﷺ)',
    searchKeywords: 'rabi ul awwal month 3 seerah nabi durood sunnah love',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ الَّذِي مَنَّ عَلَى الْمُؤْمِنِينَ إِذْ بَعَثَ فِيهِمْ رَسُولًا مِنْ أَنْفُسِهِمْ يَتْلُو عَلَيْهِمْ آيَاتِهِ وَيُزَكِّيهِمْ وَيُعَلِّمُهُمُ الْكِتَابَ وَالْحِكْمَةَ. وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ سَيِّدِنَا مُحَمَّدٍ رَحْمَةً لِلْعَالَمِينَ.',
        pronunciation:
          'Al-ham-du lil-laa-hil-la-dhee man-na a-lal mu’-mi-nee-na idh ba-a-tha fee-him ra-soo-lam min an-fu-si-him yat-loo a-lay-him aa-yaa-ti-hee wa yu-zak-kee-him wa yu-al-li-mu-hu-mul ki-taa-ba wal-hik-mah. Was-sa-laa-tu was-sa-laa-mu a-laa say-yi-di-naa Mu-ham-ma-din rah-ma-tal lil-aa-la-meen.',
      },
      {
        kind: 'ayat',
        arabic:
          'لَقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ لِمَنْ كَانَ يَرْجُو اللَّهَ وَالْيَوْمَ الْآخِرَ ۝ قُلْ إِنْ كُنْتُمْ تُحِبُّونَ اللَّهَ فَاتَّبِعُونِي يُحْبِبْكُمُ اللَّهُ وَيَغْفِرْ لَكُمْ ذُنُوبَكُمْ.',
        pronunciation:
          'La-qad kaa-na la-kum fee ra-soo-lil-laa-hi us-wa-tun ha-sa-na-tul li-man kaa-na yar-jul-laa-ha wal-yaw-mal aa-khir. Qul in kun-tum tu-hib-boo-nal-laa-ha fat-ta-bi-oo-nee yuh-bib-ku-mul-laa-hu wa yagh-fir la-kum dhu-noo-ba-kum.',
      },
      {
        kind: 'bayan',
        arabic:
          'أَيُّهَا الْمُؤْمِنُونَ! إِنَّ مَحَبَّةَ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ أَصْلٌ مِنْ أُصُولِ الْإِيمَانِ، وَعَلَامَتُهَا الصَّادِقَةُ إِحْيَاءُ سُنَّتِهِ، وَالِاقْتِدَاءُ بِأَخْلَاقِهِ، وَكَثْرَةُ الصَّلَاةِ وَالسَّلَامِ عَلَيْهِ، وَتَعْلِيمُ سِيرَتِهِ لِلْأَبْنَاءِ وَالْأَهْلِ.',
        pronunciation:
          'Ay-yu-hal mu’-mi-noon! In-na ma-hab-ba-ta ra-soo-lil-laa-hi sal-lal-laa-hu a-lay-hi wa sal-la-ma as-lum min u-soo-lil ee-maan, wa a-laa-ma-tu-has saa-di-qa-tu ih-yaa-u sun-na-tih, wal-iq-ti-daa-u bi-akh-laa-qih, wa kath-ra-tus sa-laa-ti was-sa-laa-mi a-layh, wa ta’-lee-mu see-ra-ti-hee lil-ab-naa-i wal-ahl.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
  {
    id: 'ks-19',
    chapterNumber: 19,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ رَبِيعِ الثَّانِي وَالثَّبَاتِ عَلَى الْأَمْرِ بِالْمَعْرُوفِ',
    titlePronunciation: 'Khut-ba-tu Ra-bee-ith Thaa-nee wath-Tha-baa-ti a-lal Am-ri bil-Ma’-roof',
    occasionLabelUr: '04 ربیع الثانی · دین پر استقامت، نیکی کا حکم اور برائی سے روکنا',
    occasionLabelHi: '04 रबी-उस-सानी · दीन पर मजबूती और नेकी की दावत व बुराई से रोकना',
    occasionLabelEn: 'Month 04 · Rabi-us-Sani (Steadfastness & Enjoining Good)',
    searchKeywords: 'rabi us sani month 4 amr bil maroof isteqamat',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ الَّذِي جَعَلَ هَٰذِهِ الْأُمَّةَ خَيْرَ أُمَّةٍ أُخْرِجَتْ لِلنَّاسِ، وَأَمَرَهَا بِالتَّنَاصُحِ وَالثَّبَاتِ عَلَى الْحَقِّ وَالْإِحْسَانِ. وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ خَيْرِ الدُّعَاةِ وَالْمُعَلِّمِينَ.',
        pronunciation:
          'Al-ham-du lil-laa-hil-la-dhee ja-a-la haa-dhi-hil um-ma-ta khay-ra um-ma-tin ukh-ri-jat lin-naas, wa a-ma-ra-haa bit-ta-naa-su-hi wath-tha-baa-ti a-lal haq-qi wal-ih-saan. Was-sa-laa-tu was-sa-laa-mu a-laa khay-rid du-aa-ti wal-mu-al-li-meen.',
      },
      {
        kind: 'ayat',
        arabic:
          'كُنْتُمْ خَيْرَ أُمَّةٍ أُخْرِجَتْ لِلنَّاسِ تَأْمُرُونَ بِالْمَعْرُوفِ وَتَنْهَوْنَ عَنِ الْمُنْكَرِ وَتُؤْمِنُونَ بِاللَّهِ.',
        pronunciation:
          'Kun-tum khay-ra um-ma-tin ukh-ri-jat lin-naa-si ta’-mu-roo-na bil-ma’-roo-fi wa tan-haw-na a-nil mun-ka-ri wa tu’-mi-noo-na bil-laah.',
      },
      {
        kind: 'bayan',
        arabic:
          'عِبَادَ اللَّهِ! لَا تَسْتَقِيمُ أَحْوَالُ الْمُجْتَمَعِ إِلَّا بِالْأَمْرِ بِالْمَعْرُوفِ وَالنَّهْيِ عَنِ الْمُنْكَرِ بِالْحِكْمَةِ وَالرِّفْقِ وَاللِّينِ. فَأَصْلِحُوا أَنْفُسَكُمْ أَوَّلًا، ثُمَّ انْصَحُوا أَهْلِيكُمْ وَجِيرَانَكُمْ بِاللُّطْفِ وَالْمَوْعِظَةِ الْحَسَنَةِ، وَاثْبُتُوا عَلَىٰ طَاعَةِ اللَّهِ فِي كُلِّ حِينٍ.',
        pronunciation:
          'I-baa-dal-laah! Laa tas-ta-qee-mu ah-waa-lul muj-ta-ma-i il-laa bil-am-ri bil-ma’-roo-fi wan-nah-yi a-nil mun-ka-ri bil-hik-ma-ti war-rif-qi wal-leen. Fa-as-li-hoo an-fu-sa-kum aw-wa-lan, thum-man sa-hoo ah-lee-kum wa jee-raa-na-kum bil-lut-fi wal-maw-i-za-til ha-sa-nah, wath-bu-too a-laa taa-a-til-laa-hi fee kul-li heen.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
  {
    id: 'ks-20',
    chapterNumber: 20,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ جُمَادَى الْأُولَى وَالتَّفَكُّرِ فِي نِعَمِ اللَّهِ',
    titlePronunciation: 'Khut-ba-tu Ju-maa-dal Oo-laa wat-Ta-fak-ku-ri fee Ni-a-mil-laah',
    occasionLabelUr: '05 جمادی الاولیٰ · کائنات میں غور و فکر اور اللہ کی نعمتوں کا شکر',
    occasionLabelHi: '05 जुमादा-उल-ऊला · कुदरत में ग़ौर-ओ-फ़िक्र और अल्लाह की नेमतों का शुक्र',
    occasionLabelEn: 'Month 05 · Jumada al-Ula (Reflection & Gratitude)',
    searchKeywords: 'jumada al ula month 5 tafakkur gratitude shukr',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ الَّذِي خَلَقَ فَسَوَّىٰ، وَقَدَّرَ فَهَدَىٰ، وَأَسْبَغَ عَلَيْنَا نِعَمَهُ ظَاهِرَةً وَبَاطِنَةً. وَأَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ.',
        pronunciation:
          'Al-ham-du lil-laa-hil-la-dhee kha-la-qa fa-saw-waa, wa qad-da-ra fa-ha-daa, wa as-ba-gha a-lay-naa ni-a-ma-hoo zaa-hi-ra-tan wa baa-ti-nah. Wa ash-ha-du al-laa i-laa-ha il-lal-laa-hu wah-da-hoo laa sha-ree-ka la-hoo, wa ash-ha-du an-na Mu-ham-ma-dan ab-du-hoo wa ra-soo-lu-hoo.',
      },
      {
        kind: 'ayat',
        arabic:
          'وَإِنْ تَعُدُّوا نِعْمَةَ اللَّهِ لَا تُحْصُوهَا، إِنَّ اللَّهَ لَغَفُورٌ رَحِيمٌ ۝ فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ.',
        pronunciation:
          'Wa in ta-ud-doo ni’-ma-tal-laa-hi laa tuh-soo-haa, in-nal-laa-ha la-gha-foo-rur ra-heem. Fadh-ku-roo-nee adh-kur-kum wash-ku-roo lee wa laa tak-fu-roon.',
      },
      {
        kind: 'bayan',
        arabic:
          'مَعَاشِرَ الْمُؤْمِنِينَ! إِنَّ التَّفَكُّرَ فِي آيَاتِ اللَّهِ وَآلَائِهِ يُورِثُ الْخَشْيَةَ وَالشُّكْرَ وَالْيَقِينَ. فَتَأَمَّلُوا فِي نِعْمَةِ الْإِيمَانِ وَالصِّحَّةِ وَالْأَمْنِ وَالرِّزْقِ، وَاسْتَعْمِلُوا جَوَارِحَكُمْ وَأَمْوَالَكُمْ فِي مَرْضَاةِ الْمُنْعِمِ سُبْحَانَهُ.',
        pronunciation:
          'Ma-aa-shi-ral mu’-mi-neen! In-nat ta-fak-ku-ra fee aa-yaa-til-laa-hi wa aa-laa-i-hee yoo-ri-thul khash-ya-ta wash-shuk-ra wal-ya-qeen. Fa-ta-am-ma-loo fee ni’-ma-til ee-maa-ni was-sih-ha-ti wal-am-ni war-rizq, was-ta’-mi-loo ja-waa-ri-ha-kum wa am-waa-la-kum fee mar-daa-til mun-i-mi sub-haa-nah.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
  {
    id: 'ks-21',
    chapterNumber: 21,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ جُمَادَى الْآخِرَةِ وَإِفْشَاءِ السَّلَامِ وَحُقُوقِ الْجِوَارِ',
    titlePronunciation: 'Khut-ba-tu Ju-maa-dal Aa-khi-ra-ti wa If-shaa-is Sa-laa-mi wa Hu-qoo-qil Ji-waar',
    occasionLabelUr: '06 جمادی الاخریٰ · سلام کو عام کرنا اور پڑوسیوں کے حقوق',
    occasionLabelHi: '06 जुमादा-उल-आख़िरा · सलाम आम करना और पड़ोसियों के हक़',
    occasionLabelEn: 'Month 06 · Jumada al-Akhirah (Spreading Peace & Neighbors’ Rights)',
    searchKeywords: 'jumada al akhirah month 6 neighbor salam rights peace',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ السَّلَامِ الْمُؤْمِنِ الْمُهَيْمِنِ، الَّذِي جَعَلَ تَحِيَّةَ الْمُسْلِمِينَ السَّلَامَ، وَأَوْصَىٰ بِالْجَارِ وَالصَّاحِبِ بِالْجَنْبِ، وَصَلَّى اللَّهُ عَلَىٰ نَبِيِّ الرَّحْمَةِ وَالسَّلَامِ.',
        pronunciation:
          'Al-ham-du lil-laa-his Sa-laa-mil Mu’-mi-nil Mu-hay-min, al-la-dhee ja-a-la ta-hiy-ya-tal mus-li-mee-nas sa-laam, wa aw-saa bil-jaa-ri was-saa-hi-bi bil-jamb, wa sal-lal-laa-hu a-laa na-biy-yir rah-ma-ti was-sa-laam.',
      },
      {
        kind: 'ayat',
        arabic:
          'وَاعْبُدُوا اللَّهَ وَلَا تُشْرِكُوا بِهِ شَيْئًا وَبِالْوَالِدَيْنِ إِحْسَانًا وَبِذِي الْقُرْبَىٰ وَالْيَتَامَىٰ وَالْمَسَاكِينِ وَالْجَارِ ذِي الْقُرْبَىٰ وَالْجَارِ الْجُنُبِ.',
        pronunciation:
          'Wa’-bu-dul-laa-ha wa laa tush-ri-koo bi-hee shay-an wa bil-waa-li-day-ni ih-saa-nan wa bi-dhil qur-baa wal-ya-taa-maa wal-ma-saa-kee-ni wal-jaa-ri dhil qur-baa wal-jaa-ril ju-nub.',
      },
      {
        kind: 'bayan',
        arabic:
          'أَيُّهَا الْمُسْلِمُونَ! أَفْشُوا السَّلَامَ، وَأَطْعِمُوا الطَّعَامَ، وَأَكْرِمُوا جِيرَانَكُمْ وَلَا تُؤْذُوهُمْ بِقَوْلٍ وَلَا فِعْلٍ، فَإِنَّ جِبْرِيلَ مَا زَالَ يُوصِي النَّبِيَّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ بِالْجَارِ حَتَّىٰ ظَنَّ أَنَّهُ سَيُوَرِّثُهُ.',
        pronunciation:
          'Ay-yu-hal mus-li-moon! Af-shus sa-laam, wa at-i-mut ta-aam, wa ak-ri-moo jee-raa-na-kum wa laa tu’-dhoo-hum bi-qaw-lin wa laa fi’-l, fa-in-na Jib-ree-la maa zaa-la yoo-sin na-biy-ya sal-lal-laa-hu a-lay-hi wa sal-la-ma bil-jaa-ri hat-taa zan-na an-na-hoo sa-yu-war-ri-thuh.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
  {
    id: 'ks-22',
    chapterNumber: 22,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ رَجَبِ الْمُرَجَّبِ وَحُرْمَتِهِ وَذِكْرَى الْإِسْرَاءِ',
    titlePronunciation: 'Khut-ba-tu Ra-ja-bil Mu-raj-ja-bi wa Hur-ma-ti-hee wa Dhik-ral Is-raa’',
    occasionLabelUr: '07 رجب المرجب · حرمت والا مہینہ اور معراج و نماز کا درس',
    occasionLabelHi: '07 रजब-उल-मुरज्जब · हुरमत वाला महीना और मेराज व नमाज़ का सबक़',
    occasionLabelEn: 'Month 07 · Rajab (Sacred Month & Lessons of Al-Isra)',
    searchKeywords: 'rajab month 7 miraj isra sacred month namaz khutba',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَىٰ لِنُرِيَهُ مِنْ آيَاتِنَا، وَجَعَلَ رَجَبًا مِنَ الْأَشْهُرِ الْحُرُمِ. وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ سَيِّدِ الْمُرْسَلِينَ.',
        pronunciation:
          'Al-ham-du lil-laa-hil-la-dhee as-raa bi-ab-di-hee lay-lam mi-nal Mas-ji-dil Ha-raa-mi i-lal Mas-ji-dil Aq-saa li-nu-ri-ya-hoo min aa-yaa-ti-naa, wa ja-a-la Ra-ja-bam mi-nal ash-hu-ril hu-rum. Was-sa-laa-tu was-sa-laa-mu a-laa say-yi-dil mur-sa-leen.',
      },
      {
        kind: 'ayat',
        arabic:
          'سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى الَّذِي بَارَكْنَا حَوْلَهُ لِنُرِيَهُ مِنْ آيَاتِنَا، إِنَّهُ هُوَ السَّمِيعُ الْبَصِيرُ.',
        pronunciation:
          'Sub-haa-nal-la-dhee as-raa bi-ab-di-hee lay-lam mi-nal Mas-ji-dil Ha-raa-mi i-lal Mas-ji-dil Aq-sal-la-dhee baa-rak-naa haw-la-hoo li-nu-ri-ya-hoo min aa-yaa-ti-naa, in-na-hoo hu-was Sa-mee-ul Ba-seer.',
      },
      {
        kind: 'bayan',
        arabic:
          'عِبَادَ اللَّهِ! إِنَّ شَهْرَ رَجَبٍ مِنَ الْأَشْهُرِ الْحُرُمِ الَّتِي يَعْظُمُ فِيهَا الْإِثْمُ وَالْأَجْرُ، وَفِيهِ تَتَهَيَّأُ الْقُلُوبُ لِاسْتِقْبَالِ رَمَضَانَ. وَأَعْظَمُ هَدِيَّةٍ أُعْطِيَهَا النَّبِيُّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ لَيْلَةَ الْمِعْرَاجِ الصَّلَوَاتُ الْخَمْسُ، فَعَظِّمُوا حُرُمَاتِ اللَّهِ وَأَقِيمُوا الصَّلَاةَ بِخُشُوعٍ.',
        pronunciation:
          'I-baa-dal-laah! In-na shah-ra Ra-ja-bim mi-nal ash-hu-ril hu-ru-mil-la-tee ya’-zu-mu fee-hal ith-mu wal-ajr, wa fee-hi ta-ta-hay-ya-ul qu-loo-bu lis-tiq-baa-li Ra-ma-daan. Wa a’-za-mu ha-diy-ya-tin u’-ti-ya-han na-biy-yu sal-lal-laa-hu a-lay-hi wa sal-la-ma lay-la-tal Mi’-raa-jis sa-la-waa-tul khams, fa-az-zi-moo hu-ru-maa-til-laa-hi wa a-qee-mus sa-laa-ta bi-khu-shoo’.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
  {
    id: 'ks-23',
    chapterNumber: 23,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ شَعْبَانَ الْمُعَظَّمِ وَالِاسْتِعْدَادِ لِرَمَضَانَ',
    titlePronunciation: 'Khut-ba-tu Sha’-baa-nal Mu-az-za-mi wal-Is-ti’-daa-di li-Ra-ma-daan',
    occasionLabelUr: '08 شعبان المعظم · توبہ، دل کی صفائی اور رمضان کی تیاری',
    occasionLabelHi: '08 शाबान-उल-मुअज़्ज़म · तौबा, दिल की सफ़ाई और रमज़ान की तैयारी',
    occasionLabelEn: 'Month 08 · Sha’ban (Preparing Hearts for Ramadan)',
    searchKeywords: 'shaban month 8 barat repentance forgiveness ramadan prep',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ الَّذِي يُعْطِي الْمُسْتَغْفِرِينَ، وَيَغْفِرُ لِلتَّائِبِينَ، وَيُبَلِّغُ مَنْ يَشَاءُ مَوَاسِمَ الْخَيْرِ وَالرَّحَمَاتِ. وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ الَّذِي كَانَ يَصُومُ شَعْبَانَ أَكْثَرَهُ.',
        pronunciation:
          'Al-ham-du lil-laa-hil-la-dhee yu’-til mus-tagh-fi-reen, wa yagh-fi-ru lit-taa-i-been, wa yu-bal-li-ghu man ya-shaa-u ma-waa-si-mal khay-ri war-ra-ha-maat. Was-sa-laa-tu was-sa-laa-mu a-laa na-biy-yi-naa Mu-ham-ma-di-nil-la-dhee kaa-na ya-soo-mu Sha’-baa-na ak-tha-rah.',
      },
      {
        kind: 'ayat',
        arabic:
          'وَتُوبُوا إِلَى اللَّهِ جَمِيعًا أَيُّهَ الْمُؤْمِنُونَ لَعَلَّكُمْ تُفْلِحُونَ ۝ إِنَّ اللَّهَ يُحِبُّ التَّوَّابِينَ وَيُحِبُّ الْمُتَطَهِّرِينَ.',
        pronunciation:
          'Wa too-boo i-lal-laa-hi ja-mee-an ay-yu-hal mu’-mi-noo-na la-al-la-kum tuf-li-hoon. In-nal-laa-ha yu-hib-but taw-waa-bee-na wa yu-hib-bul mu-ta-tah-hi-reen.',
      },
      {
        kind: 'bayan',
        arabic:
          'عِبَادَ اللَّهِ! هَٰذَا شَهْرُ شَعْبَانَ تُرْفَعُ فِيهِ الْأَعْمَالُ إِلَىٰ رَبِّ الْعَالَمِينَ، وَفِيهِ لَيْلَةٌ يَطَّلِعُ اللَّهُ فِيهَا إِلَىٰ جَمِيعِ خَلْقِهِ فَيَغْفِرُ لَهُمْ إِلَّا لِمُشْرِكٍ أَوْ مُشَاحِنٍ. فَنَقُّوا قُلُوبَكُمْ مِنَ الشَّحْنَاءِ وَالْبَغْضَاءِ، وَأَكْثِرُوا مِنْ تِلَاوَةِ الْقُرْآنِ وَالصِّيَامِ وَالدُّعَاءِ: اَللَّهُمَّ بَارِكْ لَنَا فِي رَجَبَ وَشَعْبَانَ وَبَلِّغْنَا رَمَضَانَ.',
        pronunciation:
          'I-baa-dal-laah! Haa-dhaa shah-ru Sha’-baa-na tur-fa-u fee-hil a’-maa-lu i-laa rab-bil aa-la-meen, wa fee-hi lay-la-tun yat-ta-li-ul-laa-hu fee-haa i-laa ja-mee-i khal-qi-hee fa-yagh-fi-ru la-hum il-laa li-mush-ri-kin aw mu-shaa-hin. Fa-naq-qoo qu-loo-ba-kum mi-nash shah-naa-i wal-bagh-daa’, wa ak-thi-roo min ti-laa-wa-til Qur-aa-ni was-si-yaa-mi wad-du-aa’: Al-laa-hum-ma baa-rik la-naa fee Ra-ja-ba wa Sha’-baa-na wa bal-ligh-naa Ra-ma-daan.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
  {
    id: 'ks-24',
    chapterNumber: 24,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ شَهْرِ رَمَضَانَ الْمُبَارَكِ وَالصِّيَامِ وَالْقُرْآنِ',
    titlePronunciation: 'Khut-ba-tu Shah-ri Ra-ma-daa-nal Mu-baa-ra-ki was-Si-yaa-mi wal-Qur-aan',
    occasionLabelUr: '09 رمضان المبارک · فضائلِ رمضان، روزہ، تراویح اور لیلۃ القدر',
    occasionLabelHi: '09 रमज़ान-उल-मुबारक · रोज़े, तरावीह, क़ुरआन और शब-ए-क़द्र का ख़ुत्बा',
    occasionLabelEn: 'Month 09 · Ramadan (Fasting, Qur’an & Laylatul Qadr)',
    searchKeywords: 'ramadan month 9 roza fasting taraweeh quran laylatul qadr',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ الَّذِي أَنْزَلَ الْقُرْآنَ هُدًى لِلنَّاسِ، وَجَعَلَ صِيَامَ شَهْرِ رَمَضَانَ جُنَّةً وَنُورًا وَمَغْفِرَةً لِلْأَنْفَاسِ. وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ سَيِّدِنَا مُحَمَّدٍ أَجْوَدِ النَّاسِ.',
        pronunciation:
          'Al-ham-du lil-laa-hil-la-dhee an-za-lal Qur-aa-na hu-dal lin-naas, wa ja-a-la si-yaa-ma shah-ri Ra-ma-daa-na jun-na-tan wa noo-ran wa magh-fi-ra-tal lil-an-faas. Was-sa-laa-tu was-sa-laa-mu a-laa say-yi-di-naa Mu-ham-ma-din aj-wa-din naas.',
      },
      {
        kind: 'ayat',
        arabic:
          'يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِنْ قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ ۝ شَهْرُ رَمَضَانَ الَّذِي أُنْزِلَ فِيهِ الْقُرْآنُ هُدًى لِلنَّاسِ وَبَيِّنَاتٍ مِنَ الْهُدَىٰ وَالْفُرْقَانِ.',
        pronunciation:
          'Yaa ay-yu-hal-la-dhee-na aa-ma-noo ku-ti-ba a-lay-ku-mus si-yaa-mu ka-maa ku-ti-ba a-lal-la-dhee-na min qab-li-kum la-al-la-kum tat-ta-qoon. Shah-ru Ra-ma-daa-nal-la-dhee un-zi-la fee-hil Qur-aa-nu hu-dal lin-naa-si wa bay-yi-naa-tim mi-nal hu-daa wal-fur-qaan.',
      },
      {
        kind: 'bayan',
        arabic:
          'أَيُّهَا الصَّائِمُونَ! قَدْ أَظَلَّكُمْ شَهْرٌ عَظِيمٌ مُبَارَكٌ، تُفَتَّحُ فِيهِ أَبْوَابُ الْجَنَّةِ وَتُغَلَّقُ أَبْوَابُ النَّارِ، فِيهِ لَيْلَةُ الْقَدْرِ خَيْرٌ مِنْ أَلْفِ شَهْرٍ. مَنْ صَامَهُ وَقَامَهُ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ. فَأَكْثِرُوا فِيهِ مِنْ تِلَاوَةِ الْقُرْآنِ وَالتَّرَاوِيحِ وَالصَّدَقَةِ وَالِاعْتِكَافِ.',
        pronunciation:
          'Ay-yu-has saa-i-moon! Qad a-zal-la-kum shah-run a-zee-mum mu-baa-rak, tu-fat-ta-hu fee-hi ab-waa-bul jan-na-ti wa tu-ghal-la-qu ab-waa-bun-naar, fee-hi lay-la-tul qad-ri khay-rum min al-fi shahr. Man saa-ma-hoo wa qaa-ma-hoo ee-maa-nan wah-ti-saa-ban ghu-fi-ra la-hoo maa ta-qad-da-ma min dham-bih. Fa-ak-thi-roo fee-hi min ti-laa-wa-til Qur-aa-ni wat-ta-raa-wee-hi was-sa-da-qa-ti wal-i’-ti-kaaf.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
  {
    id: 'ks-25',
    chapterNumber: 25,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ شَهْرِ شَوَّالٍ وَالِاسْتِقَامَةِ بَعْدَ رَمَضَانَ',
    titlePronunciation: 'Khut-ba-tu Shah-ri Shaw-waa-lin wal-Is-ti-qaa-ma-ti ba’-da Ra-ma-daan',
    occasionLabelUr: '10 شوال المکرم · رمضان کے بعد نیکی پر ثابت قدمی اور شوال کے 6 روزے',
    occasionLabelHi: '10 शव्वाल-उल-मुकर्रम · रमज़ान के बाद इबादत जारी रखना व 6 रोज़े',
    occasionLabelEn: 'Month 10 · Shawwal (Consistency & Six Fasts of Shawwal)',
    searchKeywords: 'shawwal month 10 six fasts 6 roza isteqamat after ramadan',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ رَبِّ الشُّهُورِ كُلِّهَا، الَّذِي أَمَرَ بِالْمُدَاوَمَةِ عَلَى الطَّاعَةِ إِلَى الْمَمَاتِ. وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ صَاحِبِ الِاسْتِقَامَةِ وَالثَّبَاتِ.',
        pronunciation:
          'Al-ham-du lil-laa-hi rab-bish shu-hoo-ri kul-li-haa, al-la-dhee a-ma-ra bil-mu-daa-wa-ma-ti a-lat taa-a-ti i-lal ma-maat. Was-sa-laa-tu was-sa-laa-mu a-laa na-biy-yi-naa Mu-ham-ma-din saa-hi-bil is-ti-qaa-ma-ti wath-tha-baat.',
      },
      {
        kind: 'ayat',
        arabic:
          'وَاعْبُدْ رَبَّكَ حَتَّىٰ يَأْتِيَكَ الْيَقِينُ ۝ إِنَّ الَّذِينَ قَالُوا رَبُّنَا اللَّهُ ثُمَّ اسْتَقَامُوا فَلَا خَوْفٌ عَلَيْهِمْ وَلَا هُمْ يَحْزَنُونَ.',
        pronunciation:
          'Wa’-bud rab-ba-ka hat-taa ya’-ti-ya-kal ya-qeen. In-nal-la-dhee-na qaa-loo rab-bu-nal-laa-hu thum-mas-ta-qaa-moo fa-laa khaw-fun a-lay-him wa laa hum yah-za-noon.',
      },
      {
        kind: 'bayan',
        arabic:
          'عِبَادَ اللَّهِ! مِنْ عَلَامَةِ قَبُولِ الْحَسَنَةِ الْحَسَنَةُ بَعْدَهَا. وَقَدْ قَالَ نَبِيُّكُمْ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: مَنْ صَامَ رَمَضَانَ ثُمَّ أَتْبَعَهُ سِتًّا مِنْ شَوَّالٍ كَانَ كَصِيَامِ الدَّهْرِ. فَلَا تَتْرُكُوا الْمَسَاجِدَ وَالْقُرْآنَ بَعْدَ رَمَضَانَ، بَلْ دَاوِمُوا عَلَىٰ طَاعَةِ اللَّهِ طُولَ الْعَامِ.',
        pronunciation:
          'I-baa-dal-laah! Min a-laa-ma-ti qa-boo-lil ha-sa-na-til ha-sa-na-tu ba’-da-haa. Wa qad qaa-la na-biy-yu-kum sal-lal-laa-hu a-lay-hi wa sal-lam: Man saa-ma Ra-ma-daa-na thum-ma at-ba-a-hoo sit-tam min Shaw-waa-lin kaa-na ka-si-yaa-mid dahr. Fa-laa tat-ru-kul ma-saa-ji-da wal-Qur-aa-na ba’-da Ra-ma-daan, bal daa-wi-moo a-laa taa-a-til-laa-hi too-lal aam.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
  {
    id: 'ks-26',
    chapterNumber: 26,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ ذِي الْقَعْدَةِ وَتَعْظِيمِ حُرُمَاتِ اللَّهِ',
    titlePronunciation: 'Khut-ba-tu Dhil Qa’-da-ti wa Ta’-zee-mi Hu-ru-maa-til-laah',
    occasionLabelUr: '11 ذو القعدۃ · حرمت والا مہینہ، نفس کا تزکیہ اور حج کی تیاری',
    occasionLabelHi: '11 ज़ुल-क़ादा · हुरमत वाले महीने में गुनाहों से बचाव व दिल की सफ़ाई',
    occasionLabelEn: 'Month 11 · Dhul-Qi’dah (Revering Allah’s Sanctities)',
    searchKeywords: 'dhul qadah qidah month 11 sacred month tazkiyah hajj prep',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ الَّذِي جَعَلَ ذَا الْقَعْدَةِ أَوَّلَ الْأَشْهُرِ الْحُرُمِ الْمُتَتَالِيَةِ وَمِنْ أَشْهُرِ الْحَجِّ، وَأَمَرَ فِيهِ بِالْكَفِّ عَنِ الظُّلْمِ وَالْعُدْوَانِ. وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ سَيِّدِ وَلَدِ عَدْنَانَ.',
        pronunciation:
          'Al-ham-du lil-laa-hil-la-dhee ja-a-la Dhal Qa’-da-ti aw-wa-lal ash-hu-ril hu-ru-mil mu-ta-taa-li-ya-ti wa min ash-hu-ril hajj, wa a-ma-ra fee-hi bil-kaf-fi a-niz zul-mi wal-ud-waan. Was-sa-laa-tu was-sa-laa-mu a-laa say-yi-di wa-la-di Ad-naan.',
      },
      {
        kind: 'ayat',
        arabic:
          'ذَٰلِكَ وَمَنْ يُعَظِّمْ حُرُمَاتِ اللَّهِ فَهُوَ خَيْرٌ لَهُ عِنْدَ رَبِّهِ ۝ ذَٰلِكَ وَمَنْ يُعَظِّمْ شَعَائِرَ اللَّهِ فَإِنَّهَا مِنْ تَقْوَى الْقُلُوبِ.',
        pronunciation:
          'Dhaa-li-ka wa man yu-az-zim hu-ru-maa-til-laa-hi fa-hu-wa khay-rul la-hoo in-da rab-bih. Dhaa-li-ka wa man yu-az-zim sha-aa-i-ral-laa-hi fa-in-na-haa min taq-wal qu-loob.',
      },
      {
        kind: 'bayan',
        arabic:
          'عِبَادَ اللَّهِ! تَزَوَّدُوا بِالتَّقْوَىٰ، وَتُوبُوا إِلَى اللَّهِ، وَاجْتَنِبُوا الْفَوَاحِشَ وَالْخُصُومَاتِ، وَأَعِدُّوا أَنْفُسَكُمْ لِمَوْسِمِ الْحَجِّ وَالتَّلْبِيَةِ، فَإِنَّ خَيْرَ الزَّادِ التَّقْوَىٰ.',
        pronunciation:
          'I-baa-dal-laah! Ta-zaw-wa-doo bit-taq-waa, wa too-boo i-lal-laah, waj-ta-ni-bul fa-waa-hi-sha wal-khu-soo-maat, wa a-id-doo an-fu-sa-kum li-maw-si-mil haj-ji wat-tal-bi-yah, fa-in-na khay-raz zaa-dit taq-waa.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
  {
    id: 'ks-27',
    chapterNumber: 27,
    category: 'hijri_months',
    titleAr: 'خُطْبَةُ ذِي الْحِجَّةِ وَفَضْلِ الْعَشْرِ وَالْحَجِّ وَالْأُضْحِيَّةِ',
    titlePronunciation: 'Khut-ba-tu Dhil Hij-ja-ti wa Fad-lil Ash-ri wal-Haj-ji wal-Ud-hiy-yah',
    occasionLabelUr: '12 ذو الحجہ · عشرہ ذی الحجہ کے فضائل، یومِ عرفہ، حج و قربانی',
    occasionLabelHi: '12 ज़ुल-हिज्जा · शुरू के 10 दिनों की फ़ज़ीलत, यौम-ए-अरफ़ा, हज व क़ुर्बानी',
    occasionLabelEn: 'Month 12 · Dhul-Hijjah (First 10 Days, Hajj & Arafah)',
    searchKeywords: 'dhul hijjah month 12 ashr hajj arafah qurbani takbeer khutba',
    sections: [
      {
        kind: 'hamd',
        arabic:
          'اَلْحَمْدُ لِلَّهِ الَّذِي جَعَلَ الْبَيْتَ الْحَرَامَ قِيَامًا لِلنَّاسِ، وَأَقْسَمَ بِاللَّيَالِي الْعَشْرِ لِعِظَمِ مَا فِيهَا مِنَ الْفَضْلِ وَالْإِحْسَانِ. لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ لَا شَرِيكَ لَكَ.',
        pronunciation:
          'Al-ham-du lil-laa-hil-la-dhee ja-a-lal Bay-tal Ha-raa-ma qi-yaa-mal lin-naas, wa aq-sa-ma bil-la-yaa-lil ash-ri li-i-za-mi maa fee-haa mi-nal fad-li wal-ih-saan. Lab-bay-kal-laa-hum-ma lab-bayk, lab-bay-ka laa sha-ree-ka la-ka lab-bayk, in-nal ham-da wan-ni’-ma-ta la-ka wal-mul-ka laa sha-ree-ka lak.',
      },
      {
        kind: 'ayat',
        arabic:
          'وَالْفَجْرِ ۝ وَلَيَالٍ عَشْرٍ ۝ وَأَذِّنْ فِي النَّاسِ بِالْحَجِّ يَأْتُوكَ رِجَالًا وَعَلَىٰ كُلِّ ضَامِرٍ يَأْتِينَ مِنْ كُلِّ فَجٍّ عَمِيقٍ.',
        pronunciation:
          'Wal-fajr. Wa la-yaa-lin ashr. Wa adh-dhin fin-naa-si bil-haj-ji ya’-too-ka ri-jaa-lan wa a-laa kul-li daa-mi-rin ya’-tee-na min kul-li faj-jin a-meeq.',
      },
      {
        kind: 'bayan',
        arabic:
          'عِبَادَ اللَّهِ! مَا مِنْ أَيَّامٍ الْعَمَلُ الصَّالِحُ فِيهِنَّ أَحَبُّ إِلَى اللَّهِ مِنْ هَٰذِهِ الْأَيَّامِ الْعَشْرِ. فَأَكْثِرُوا فِيهِنَّ مِنَ التَّهْلِيلِ وَالتَّكْبِيرِ وَالتَّحْمِيدِ وَالصَّدَقَةِ وَصِيَامِ يَوْمِ عَرَفَةَ لِغَيْرِ الْحَاجِّ، فَإِنَّهُ يُكَفِّرُ السَّنَةَ الْمَاضِيَةَ وَالْبَاقِيَةَ، وَاسْتَعِدُّوا لِلْأُضْحِيَّةِ بِتَقْوَى اللَّهِ.',
        pronunciation:
          'I-baa-dal-laah! Maa min ay-yaa-min il-a-ma-lus saa-li-hu fee-hin-na a-hab-bu i-lal-laa-hi min haa-dhi-hil ay-yaa-mil ashr. Fa-ak-thi-roo fee-hin-na mi-nat tah-lee-li wat-tak-bee-ri wat-tah-mee-di was-sa-da-qa-ti wa si-yaa-mi yaw-mi A-ra-fa-ta li-ghay-ril haajj, fa-in-na-hoo yu-kaf-fi-rus sa-na-tal maa-di-ya-ta wal-baa-qi-yah, was-ta-id-doo lil-ud-hiy-ya-ti bi-taq-wal-laah.',
      },
      {
        kind: 'thaniya',
        arabic: SHARED_KHUTBAH_THANIYA_ARABIC,
        pronunciation: SHARED_KHUTBAH_THANIYA_PRON,
      },
      {
        kind: 'dua',
        arabic: SHARED_KHUTBAH_DUA_ARABIC,
        pronunciation: SHARED_KHUTBAH_DUA_PRON,
      },
    ],
  },
];
