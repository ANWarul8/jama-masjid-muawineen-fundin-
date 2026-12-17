import { getDailyHadithForPrayer, type HadithPrayerKey } from './dailyHadiths.ts';

export interface LocalizedPrayerVirtue {
  highlightQuote: string;
  message: string;
  spoken: string;
  reference: string;
}

export interface PrayerVirtueEntry {
  key: HadithPrayerKey;
  ur: LocalizedPrayerVirtue;
  hi: LocalizedPrayerVirtue;
  en: LocalizedPrayerVirtue;
}

export const PRAYER_FAZILAT_VIRTUES: Record<HadithPrayerKey, PrayerVirtueEntry> = {
  fajr: {
    key: 'fajr',
    ur: {
      highlightQuote: 'نماز نیند سے بہتر ہے — فجر کی نماز اللہ کی حفاظت کا ذمہ ہے',
      message:
        'فجر کی نماز کا وقت قریب آ رہا ہے۔ یاد رکھیں: نماز نیند سے بہتر ہے۔ رسول اللہ ﷺ نے فرمایا: جو شخص فجر کی نماز ادا کرتا ہے وہ اللہ تعالیٰ کی حفاظت میں آ جاتا ہے اور فجر کے وقت دن و رات کے فرشتے حاضر ہوتے ہیں۔',
      spoken:
        'فجر کی نماز کا وقت قریب آ رہا ہے۔ یاد رکھیں: نماز نیند سے بہتر ہے۔ رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: جو شخص فجر کی نماز ادا کرتا ہے وہ اللہ تعالیٰ کی حفاظت میں آ جاتا ہے، اور اس وقت دن اور رات کے فرشتے جمع ہوتے ہیں۔',
      reference: 'صحیح مسلم: 657 · صحیح البخاری: 555',
    },
    hi: {
      highlightQuote: 'नमाज़ नींद से बेहतर है — फ़ज्र अल्लाह की हिफ़ाज़त का ज़िम्मा है',
      message:
        'फ़ज्र की नमाज़ का वक़्त क़रीब आ रहा है। याद रखें: नमाज़ नींद से बेहतर है। रसूलुल्लाह ﷺ ने फ़रमाया: जो फ़ज्र की नमाज़ अदा करता है वह अल्लाह की हिफ़ाज़त में आ जाता है और फ़ज्र में दिन-रात के फ़रिश्ते हाज़िर होते हैं।',
      spoken:
        'फ़ज्र की नमाज़ का वक़्त क़रीब आ रहा है। याद रखें: नमाज़ नींद से बेहतर है।',
      reference: 'सहीह मुस्लिम: 657 · सहीह बुख़ारी: 555',
    },
    en: {
      highlightQuote: 'Prayer is better than sleep — Fajr places you under Allah’s protection',
      message:
        'Fajr prayer is approaching. Remember: Salah is better than sleep. The Prophet (pbuh) said whoever prays Fajr enters Allah’s protection, and angels of day and night gather at dawn.',
      spoken: 'Fajr prayer is approaching. Remember that prayer is better than sleep.',
      reference: 'Sahih Muslim: 657 · Sahih al-Bukhari: 555',
    },
  },
  dhuhr: {
    key: 'dhuhr',
    ur: {
      highlightQuote: 'ظہر کے وقت آسمان کے دروازے کھلتے ہیں اور رحمت نازل ہوتی ہے',
      message:
        'ظہر کی نماز کا وقت قریب آ رہا ہے۔ دوپہر کی یہ بابرکت گھڑی وہ وقت ہے جب آسمان کے دروازے کھول دیے جاتے ہیں۔ کاروبار و دنیا کی مصروفیات چھوڑ کر رب کے حضور سجدہ ریز ہونے کی تیاری کیجیے۔',
      spoken:
        'ظہر کی نماز کا وقت قریب آ رہا ہے۔ دوپہر کی یہ بابرکت گھڑی وہ وقت ہے جب آسمان کے دروازے کھول دیے جاتے ہیں اور بندوں پر رحمت نازل ہوتی ہے۔ آئیے دنیا کی مصروفیات چھوڑ کر رب کے حضور سجدہ ریز ہوں۔',
      reference: 'جامع الترمذی: 478',
    },
    hi: {
      highlightQuote: 'ज़ुहर के वक़्त आसमान के दरवाज़े खुलते हैं और रहमत नाज़िल होती है',
      message:
        'ज़ुहर की नमाज़ का वक़्त क़रीब आ रहा है। दोपहर की इस मुबारक घड़ी में आसमान के दरवाज़े खुलते हैं। कारोबार और दुनिया की मसरूफ़ियत छोड़कर रब के हुज़ूर सजदा करने की तैयारी करें।',
      spoken:
        'ज़ुहर की नमाज़ का वक़्त क़रीब आ रहा है। इस मुबारक घड़ी में आसमान के दरवाज़े खुलते हैं।',
      reference: 'जामि तिर्मिज़ी: 478',
    },
    en: {
      highlightQuote: 'At Dhuhr, the gates of heaven open and mercy descends',
      message:
        'Dhuhr prayer is approaching. During this blessed midday hour, the gates of heaven are opened. Step away from daily busyness to stand humbly before Allah.',
      spoken: 'Dhuhr prayer is approaching, when the gates of heaven open for good deeds.',
      reference: 'Jami at-Tirmidhi: 478',
    },
  },
  asr: {
    key: 'asr',
    ur: {
      highlightQuote: 'نمازِ عصر (صلوٰۃِ وسطیٰ) کی حفاظت پر دگنا اجر اور فرشتوں کی حاضری',
      message:
        'عصر کی نماز کا وقت قریب آ رہا ہے۔ قرآنِ کریم میں عصر یعنی صلوٰۃِ وسطیٰ کی خاص حفاظت کا حکم ہے۔ عصر کی پابندی کرنے والے کو دگنا اجر ملتا ہے اور اس وقت فرشتوں کی حاضری بدلتی ہے۔',
      spoken:
        'عصر کی نماز کا وقت قریب آ رہا ہے۔ قرآنِ مجید میں نمازِ عصر یعنی صلوٰۃِ وسطیٰ کی خاص حفاظت کا حکم ہے، اور حدیثِ پاک کے مطابق عصر کے وقت فرشتوں کی حاضری بدلتی ہے اور پابندی کرنے والے کو دگنا اجر ملتا ہے۔',
      reference: 'سورۃ البقرہ: 238 · صحیح البخاری: 555',
    },
    hi: {
      highlightQuote: 'असर (सलात-ए-वुस्ता) की हिफ़ाज़त पर दोगुना सवाब और फ़रिश्तों की हाज़िरी',
      message:
        'असर की नमाज़ का वक़्त क़रीब आ रहा है। क़ुरआन में असर यानी बीच की नमाज़ की ख़ास पाबंदी का हुक्म है। असर की हिफ़ाज़त करने वाले को दोगुना अज्र मिलता है।',
      spoken:
        'असर की नमाज़ का वक़्त क़रीब आ रहा है। सलात-ए-वुस्ता की हिफ़ाज़त पर दोगुना सवाब है।',
      reference: 'सूरह बक़रह: 238 · सहीह बुख़ारी: 555',
    },
    en: {
      highlightQuote: 'Guarding Asr (the Middle Prayer) brings doubled reward',
      message:
        'Asr prayer is approaching. Allah commands special care for Asr (Salat al-Wusta), when the angels witness your worship and the faithful earn double reward.',
      spoken: 'Asr prayer is approaching; guard the middle prayer faithfully.',
      reference: 'Al-Baqarah: 238 · Sahih al-Bukhari: 555',
    },
  },
  maghrib: {
    key: 'maghrib',
    ur: {
      highlightQuote: 'غروبِ آفتاب کی برکت، دعاؤں کی قبولیت اور شکرِ الٰہی کا وقت',
      message:
        'مغرب کی نماز کا وقت قریب آ رہا ہے۔ سورج غروب ہوتے ہی رحمت اور دعاؤں کی قبولیت کی گھڑی شروع ہوتی ہے۔ دن بھر کی نعمتوں پر اللہ کا شکر ادا کرتے ہوئے فوراً نمازِ مغرب کی تیاری فرمائیں۔',
      spoken:
        'مغرب کی نماز کا وقت قریب آ رہا ہے۔ سورج غروب ہوتے ہی رحمت، برکت اور دعاؤں کی قبولیت کا مبارک وقت شروع ہوتا ہے۔ دن بھر کی نعمتوں پر اللہ کا شکر ادا کرتے ہوئے نمازِ مغرب کی تیاری کیجیے۔',
      reference: 'صحیح البخاری: 561 · صحیح مسلم: 636',
    },
    hi: {
      highlightQuote: 'सूरज डूबने के फ़ौरन बाद बरकत, दुआओं की क़ुबूलियत और शुक्र का वक़्त',
      message:
        'मग़रिब की नमाज़ का वक़्त क़रीब आ रहा है। सूरज ग़ुरूब होते ही रहमत और दुआओं की क़ुबूलियत का वक़्त शुरू होता है। दिन भर की नेमतों पर अल्लाह का शुक्र अदा करते हुए नमाज़ की तैयारी करें।',
      spoken:
        'मग़रिब की नमाज़ का वक़्त क़रीब आ रहा है। यह रहमत और दुआओं की क़ुबूलियत की घड़ी है।',
      reference: 'सहीह बुख़ारी: 561 · सहीह मुस्लिम: 636',
    },
    en: {
      highlightQuote: 'Sunset blessing: Prompt Maghrib prayer and accepted supplications',
      message:
        'Maghrib prayer is approaching. As the sun sets, an hour of mercy and accepted dua begins. Give thanks for the blessings of the day and hasten toward Maghrib.',
      spoken: 'Maghrib prayer is approaching; hasten to thank Allah at sunset.',
      reference: 'Sahih al-Bukhari: 561 · Sahih Muslim: 636',
    },
  },
  isha: {
    key: 'isha',
    ur: {
      highlightQuote: 'عشاء کی باجماعت نماز آدھی رات کے قیام اور قیامت کے کامل نور کے برابر ہے',
      message:
        'عشاء کی نماز کا وقت قریب آ رہا ہے۔ نبی کریم ﷺ نے فرمایا: جس نے عشاء باجماعت پڑھی گویا اس نے آدھی رات عبادت کی، اور فجر بھی جماعت سے پڑھی تو پوری رات عبادت کا ثواب اور کامل نور پائے گا۔',
      spoken:
        'عشاء کی نماز کا وقت قریب آ رہا ہے۔ رسول اللہ صلی اللہ علیہ وسلم نے فرمایا: عشاء کی باجماعت نماز آدھی رات کی عبادت کے برابر ہے، اور جو عشاء اور فجر دونوں باجماعت ادا کرے اس کے لیے پوری رات قیام کا ثواب اور قیامت کے دن کامل نور ہے۔',
      reference: 'صحیح مسلم: 656 · سنن ابی داؤد: 561',
    },
    hi: {
      highlightQuote: 'इशा की बा-जमाअत नमाज़ आधी रात के क़ियाम और क़यामत के दिन कामिल नूर है',
      message:
        'इशा की नमाज़ का वक़्त क़रीब आ रहा है। नबी करीम ﷺ ने फ़रमाया: जिसने इशा जमाअत से पढ़ी उसने मानो आधी रात इबादत की, और फ़ज्र भी जमाअत से पढ़ी तो पूरी रात के क़ियाम का सवाब पाएगा।',
      spoken:
        'इशा की नमाज़ का वक़्त क़रीब आ रहा है। इशा की बा-जमाअत नमाज़ आधी रात की इबादत के बराबर है।',
      reference: 'सहीह मुस्लिम: 656 · सुनन अबी दाऊद: 561',
    },
    en: {
      highlightQuote: 'Isha in congregation equals half a night of prayer and brings full light',
      message:
        'Isha prayer is approaching. The Prophet (pbuh) taught that praying Isha in congregation is like standing half the night in worship, and with Fajr completes the whole night.',
      spoken: 'Isha prayer is approaching; praying Isha in congregation carries the reward of half a night in worship.',
      reference: 'Sahih Muslim: 656 · Sunan Abi Dawud: 561',
    },
  },
};

/**
 * Strips the generic opening "نماز کا وقت قریب آ رہا ہے۔ " from the Hadith's spoken text
 * so that the prayer-specific Fazilat opens cleanly in pure Urdu without repetition.
 */
function stripDuplicateUrduPrefix(urduSpoken: string): string {
  return urduSpoken.replace(/^نماز کا وقت قریب آ رہا ہے۔\s*/u, '').trim();
}

/**
 * Builds the 100% pure Urdu transcript spoken by Gemini Charon voice:
 * 1) Prayer-specific Fazilat first (Fajr -> Isha)
 * 2) Followed smoothly by today's rotating authentic Hadith
 */
export function buildPureUrduPrayerFazilatScript(
  prayerKey: HadithPrayerKey,
  dateOrDayIndex: Date | number = new Date()
): { dayIndex: number; hadithId: string; text: string } {
  const virtue = PRAYER_FAZILAT_VIRTUES[prayerKey];
  const { dayIndex, entry } = getDailyHadithForPrayer(prayerKey, dateOrDayIndex);
  const hadithContinuation = stripDuplicateUrduPrefix(entry.ur.spoken);

  return {
    dayIndex,
    hadithId: entry.id,
    text: `${virtue.ur.spoken} ${hadithContinuation}`.trim(),
  };
}
