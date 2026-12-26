import campImg from '../assets/images/story_tawakkul_camp_1798302190491.jpg';
import duaImg from '../assets/images/story_tawakkul_dua_1798302191058.jpg';
import challengeImg from '../assets/images/story_tawakkul_challenge_1798302192120.jpg';
import ignitionImg from '../assets/images/story_tawakkul_ignition_1798302193567.jpg';
import miracleStopImg from '../assets/images/story_tawakkul_miracle_stop_1798302192586.jpg';
import emptyHoodImg from '../assets/images/story_tawakkul_empty_hood_1798302192444.jpg';

export type StoryShotFx =
  | 'dust'
  | 'lantern'
  | 'spark'
  | 'headlights'
  | 'brake_dust'
  | 'sunbeams'
  | 'none';

export interface StoryShotConfig {
  /** Normalized focal point inside source artwork (0..1) */
  focusX: number;
  focusY: number;
  /** Ken Burns start/end scale multiplier (>= 1.0) */
  zoomFrom: number;
  zoomTo: number;
  /** Normalized pan offset across the shot duration (-0.08..0.08) */
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  /** Subtle mood color grading filter applied to this shot */
  filter?: string;
  /** Real-time atmospheric/story FX overlay drawn on canvas */
  fx: StoryShotFx;
  /** Subtle rumble shake intensity (0..1) for ignition & sudden brake halt */
  shake?: number;
  /** Optional short Hindi/Hinglish moral caption rendered softly below Urdu line */
  captionHi?: string;
}

/**
 * 12 distinct cinematic shots mapped across the 6 fresh 3D stylized animated
 * storybook keyframes for "Chabi Ghumao, Gaadi Woh Chalayega" (~78s).
 * Strictly isolated from the zero-human poetry scene library.
 */
export const TAWAKKUL_STORY_BACKGROUNDS: string[] = [
  challengeImg, // 01. Hook: Brass key & mocking challenge
  campImg,      // 02. Wide desert army camp & 20 soldiers
  duaImg,       // 03. Kabir's quiet nightly dua under the lantern
  campImg,      // 04. Mocking soldiers laughing in disbelief
  challengeImg, // 05. Sergeant hands over key & points to brick wall
  challengeImg, // 06. Kabir's humility: "Mujhe gaadi chalani nahi aati"
  campImg,      // 07. Crowd circles around waiting for failure
  ignitionImg,  // 08. Trembling hand turns brass key in quiet faith
  ignitionImg,  // 09. Headlights blaze, jeep surges toward the wall
  miracleStopImg, // 10. Miraculous stop inches before the brick wall
  emptyHoodImg, // 11. Empty engine bay reveal — Sergeant in tears
  emptyHoodImg, // 12. Golden sunrise smile & closing Tawakkul moral
];

export const TAWAKKUL_STORY_SHOTS: StoryShotConfig[] = [
  // 01. 0–3s Viral Hook: Tight zoom on gleaming brass key & stern challenge
  {
    focusX: 0.56,
    focusY: 0.43,
    zoomFrom: 1.38,
    zoomTo: 1.18,
    panXFrom: -0.02,
    panXTo: 0.015,
    filter: 'brightness(1.06) contrast(1.12) saturate(1.22)',
    fx: 'spark',
  },
  // 02. Wide Camp Setup: Sweeping golden dusk pan across desert tents & jeep
  {
    focusX: 0.5,
    focusY: 0.52,
    zoomFrom: 1.04,
    zoomTo: 1.15,
    panXFrom: -0.03,
    panXTo: 0.03,
    filter: 'brightness(1.05) contrast(1.08) saturate(1.16)',
    fx: 'dust',
  },
  // 03. Kabir's Quiet Dua: Intimate lantern push-in
  {
    focusX: 0.5,
    focusY: 0.48,
    zoomFrom: 1.05,
    zoomTo: 1.19,
    panYFrom: -0.02,
    panYTo: 0.015,
    filter: 'brightness(1.08) contrast(1.1) saturate(1.18)',
    fx: 'lantern',
  },
  // 04. Mocking Laughter: Tighter crop on laughing soldiers around the jeep
  {
    focusX: 0.63,
    focusY: 0.62,
    zoomFrom: 1.36,
    zoomTo: 1.48,
    panXFrom: 0.025,
    panXTo: -0.025,
    filter: 'brightness(0.98) contrast(1.14) saturate(1.18)',
    fx: 'dust',
  },
  // 05. The Wall Challenge: Wide shot showing Sergeant pointing at the brick wall
  {
    focusX: 0.52,
    focusY: 0.45,
    zoomFrom: 1.04,
    zoomTo: 1.14,
    panXFrom: -0.025,
    panXTo: 0.03,
    filter: 'brightness(1.06) contrast(1.1) saturate(1.2)',
    fx: 'dust',
  },
  // 06. Kabir's Honest Reply: Focus directly on Kabir holding his faith silently
  {
    focusX: 0.74,
    focusY: 0.46,
    zoomFrom: 1.32,
    zoomTo: 1.46,
    panXFrom: 0.01,
    panXTo: -0.01,
    filter: 'brightness(1.05) contrast(1.09) saturate(1.12)',
    fx: 'lantern',
  },
  // 07. The Jeep & Watching Camp: Tension pan toward the parked jeep
  {
    focusX: 0.3,
    focusY: 0.67,
    zoomFrom: 1.3,
    zoomTo: 1.12,
    panXFrom: -0.03,
    panXTo: 0.02,
    filter: 'brightness(0.95) contrast(1.14) saturate(1.14)',
    fx: 'dust',
  },
  // 08. Faithful Ignition: Tight golden glow around hand turning the brass key
  {
    focusX: 0.68,
    focusY: 0.58,
    zoomFrom: 1.42,
    zoomTo: 1.24,
    panXFrom: 0.02,
    panXTo: -0.01,
    filter: 'brightness(1.08) contrast(1.14) saturate(1.24)',
    fx: 'spark',
    shake: 0.45,
  },
  // 09. Jeep Surges Forward: Wide twilight cockpit with blazing headlights
  {
    focusX: 0.52,
    focusY: 0.46,
    zoomFrom: 1.08,
    zoomTo: 1.2,
    panXFrom: -0.035,
    panXTo: 0.035,
    filter: 'brightness(1.05) contrast(1.14) saturate(1.22)',
    fx: 'headlights',
    shake: 0.65,
  },
  // 10. Miracle Halt Inches From Wall: Dramatic low-angle stop + braking dust
  {
    focusX: 0.48,
    focusY: 0.56,
    zoomFrom: 1.22,
    zoomTo: 1.06,
    panYFrom: 0.02,
    panYTo: -0.015,
    filter: 'brightness(1.07) contrast(1.12) saturate(1.2)',
    fx: 'brake_dust',
    shake: 0.85,
  },
  // 11. Empty Engine Bay Reveal: Close dramatic focus on tearful Sergeant & empty hood
  {
    focusX: 0.32,
    focusY: 0.66,
    zoomFrom: 1.38,
    zoomTo: 1.2,
    panXFrom: -0.015,
    panXTo: 0.02,
    filter: 'brightness(1.06) contrast(1.1) saturate(1.18)',
    fx: 'dust',
  },
  // 12. Radiant Sunrise & Tawakkul Moral: Golden pull-back over smiling hero + heaven rays
  {
    focusX: 0.62,
    focusY: 0.42,
    zoomFrom: 1.28,
    zoomTo: 1.04,
    panYFrom: 0.02,
    panYTo: -0.03,
    filter: 'brightness(1.12) contrast(1.08) saturate(1.22)',
    fx: 'sunbeams',
  },
];

/**
 * 100% original copyright-free retelling of the classic Tawakkul army-camp parable.
 * 12 balanced Urdu stanzas (24 crisp short lines) + localized Hindi/Hinglish subtitles.
 */
export const TAWAKKUL_STORY_STANZAS: Array<[string, string]> = [
  ['کیا تیرا رب یہ گاڑی خود چلائے گا؟', 'تو تو بہت بھروسہ کرتا ہے اس پر!'],
  ['صحرا کی فوجی چھاؤنی اور بیس ساتھی تھے', 'انہی میں اک سچا بندہ، نام کبیر تھا'],
  ['ہر رات وہ چپ چاپ دعا میں ہاتھ اٹھاتا', 'اور اپنے مالک پر پورا یقین رکھتا'],
  ['مگر سب ساتھی ہنستے اور مذاق اڑاتے', 'بھلا نظر نہ آنے والا خدا کہاں ہوتا ہے؟'],
  ['اک شام سردار نے چابی سامنے اچھالی', 'کہا دیوار کے پاس لگا دو، اک خراش نہ آئے'],
  ['کبیر نے نرمی سے کہا حضور، ڈرائیونگ نہیں آتی', 'سردار ہنسا، تیرا رب ہے نا، آج وہی چلائے گا'],
  ['سارا کیمپ تالیاں بجا کر گرد جمع ہو گیا', 'ہر کوئی دیکھنا چاہتا تھا اس کا انجام کیا ہو'],
  ['کبیر نے آنکھیں بند کیں اور دل سے دعا مانگی', 'کانپتے ہاتھوں سے جب چابی گھمائی تو گاڑی چل پڑی'],
  ['ہنسی اک پل میں خاموشی میں بدل گئی', 'جیپ سیدھی اینٹوں کی دیوار کی جانب بڑھی'],
  ['پھر دیوار سے بس اک ہاتھ پہلے وہ رک گئی', 'کبیر اترا تو سردار سمیت سب کی آنکھیں نم تھیں'],
  ['سردار نے لرزتے ہاتھوں سے بونٹ کھولا', 'اندر انجن تھا ہی نہیں، وہ کل ہی نکال چکے تھے'],
  ['تمہارا کام صرف چابی گھمانا ہے، اے بندے', 'گاڑی چلانا اور پار لگانا تو رب کا کام ہے'],
];

export const TAWAKKUL_STORY_CAPTIONS_HI: string[] = [
  'क्या तेरा रब यह गाड़ी खुद चलाएगा? तू तो बहुत भरोसा करता है उस पर!',
  'सहारा की फ़ौजी छावनी और बीस साथी थे, उन्हीं में एक सच्चा बंदा कबीर था।',
  'हर रात वह चुपचाप दुआ में हाथ उठाता, अपने मालिक पर पूरा यक़ीन रखता।',
  'मगर सब साथी हँसते और मज़ाक़ उड़ाते — भला दिखता नहीं तो ख़ुदा कहाँ है?',
  'एक शाम सरदार ने चाबी उछाली — इसे दीवार के पास खड़ी करो, खराश न आए!',
  'कबीर बोला, हुज़ूर मुझे चलाना नहीं आता। सरदार हँसा — तेरा रब चलाएगा!',
  'पूरा कैंप तालियाँ बजाकर जमा हो गया, सब देखने लगे इसका अंजाम क्या हो।',
  'कबीर ने आँखें बंद कर दुआ माँगी, काँपते हाथों से चाबी घुमाई — गाड़ी चल पड़ी!',
  'हँसी एक पल में सन्नाटे में बदल गई, जीप सीधी ईंटों की दीवार की तरफ़ बढ़ी।',
  'फिर दीवार से बस एक हाथ पहले रुक गई! उतरा तो सरदार समेत सब रो रहे थे।',
  'सरदार ने काँपते हाथों से बोनट खोला — अंदर इंजन था ही नहीं, कल निकाल चुके थे!',
  'तुम्हारा काम सिर्फ़ चाबी घुमाना है — गाड़ी चलाना तो रब का काम है!',
];
