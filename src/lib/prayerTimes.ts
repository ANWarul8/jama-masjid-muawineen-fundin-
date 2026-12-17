// High-precision astronomical prayer times engine + verified Karachi Hanafi daily sync
// Standards: University of Islamic Sciences, Karachi (Fajr 18°, Isha 18°) & Hanafi Asr (Shadow 2x)
// Supports custom coordinates with default for Daharpur (Moradabad, Uttar Pradesh, India)

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type NamazAlertKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type PrayerTimeOffsets = Record<PrayerKey, number>;

export const DEFAULT_PRAYER_OFFSETS: PrayerTimeOffsets = {
  fajr: 0,
  sunrise: 0,
  dhuhr: 0,
  asr: 0,
  maghrib: 0,
  isha: 0,
};

export interface VerifiedDailyTimings {
  dateKey: string;
  coordKey: string;
  fajr: string;    // "HH:MM" 24h
  sunrise: string; // "HH:MM" 24h
  dhuhr: string;   // "HH:MM" 24h
  asr: string;     // "HH:MM" 24h
  maghrib: string; // "HH:MM" 24h
  isha: string;    // "HH:MM" 24h
}

export interface ObligatoryPrayerEntry {
  key: NamazAlertKey;
  nameUrdu: string;
  nameHindi: string;
  nameEnglish: string;
  decHours: number;
  timestampMs: number;
  time: string;
}

export interface PrayerTimesResult {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  nextPrayer: {
    key: PrayerKey;
    nameUrdu: string;
    nameHindi: string;
    nameEnglish: string;
    time: string;
  };
  currentPrayer: {
    key: PrayerKey;
    nameUrdu: string;
    nameHindi: string;
    nameEnglish: string;
    time: string;
  };
  obligatoryPrayers: ObligatoryPrayerEntry[];
  locationName: string;
  isVerifiedSource: boolean;
}

export type LocationSource = 'gps' | 'ip' | 'manual' | 'default';

export interface Coordinates {
  latitude: number;
  longitude: number;
  locationName?: string;
  fullAddress?: string;
  streetAddress?: string;
  locality?: string;
  district?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  accuracyMeters?: number;
  geocodeProvider?: string;
  source?: LocationSource;
  updatedAt?: number;
  resolvedLang?: string;
}

export const DEFAULT_COORDINATES: Coordinates = {
  latitude: 28.8386,
  longitude: 78.7733,
  locationName: 'ڈہرپور (Daharpur)',
  fullAddress: 'Daharpur, Moradabad, Uttar Pradesh, India',
  locality: 'Daharpur',
  district: 'Moradabad',
  state: 'Uttar Pradesh',
  country: 'India',
  source: 'default',
};

export interface CityPreset {
  id: string;
  nameEn: string;
  nameHi: string;
  nameUr: string;
  state: string;
  latitude: number;
  longitude: number;
}

export const INDIA_CITY_PRESETS: CityPreset[] = [
  { id: 'daharpur', nameEn: 'Daharpur (Moradabad)', nameHi: 'डहरपुर (मुरादाबाद)', nameUr: 'ڈہرپور (مرادآباد)', state: 'UP', latitude: 28.8386, longitude: 78.7733 },
  { id: 'delhi', nameEn: 'New Delhi', nameHi: 'नई दिल्ली', nameUr: 'نئی دہلی', state: 'Delhi', latitude: 28.6139, longitude: 77.2090 },
  { id: 'kolkata', nameEn: 'Kolkata', nameHi: 'कोलकाता', nameUr: 'کولکاتا', state: 'WB', latitude: 22.5726, longitude: 88.3639 },
  { id: 'mumbai', nameEn: 'Mumbai', nameHi: 'मुंबई', nameUr: 'ممبئی', state: 'MH', latitude: 19.0760, longitude: 72.8777 },
  { id: 'lucknow', nameEn: 'Lucknow', nameHi: 'लखनऊ', nameUr: 'لکھنؤ', state: 'UP', latitude: 26.8467, longitude: 80.9462 },
  { id: 'hyderabad', nameEn: 'Hyderabad', nameHi: 'हैदराबाद', nameUr: 'حیدرآباد', state: 'TS', latitude: 17.3850, longitude: 78.4867 },
  { id: 'patna', nameEn: 'Patna', nameHi: 'पटना', nameUr: 'پٹنہ', state: 'BR', latitude: 25.5941, longitude: 85.1376 },
  { id: 'moradabad', nameEn: 'Moradabad', nameHi: 'मुरादाबाद', nameUr: 'مرادآباد', state: 'UP', latitude: 28.8389, longitude: 78.7768 },
  { id: 'bareilly', nameEn: 'Bareilly', nameHi: 'बरेली', nameUr: 'بریلی', state: 'UP', latitude: 28.3670, longitude: 79.4304 },
  { id: 'aligarh', nameEn: 'Aligarh', nameHi: 'अलीगढ़', nameUr: 'علی گڑھ', state: 'UP', latitude: 27.8974, longitude: 78.0880 },
  { id: 'bengaluru', nameEn: 'Bengaluru', nameHi: 'बेंगलुरु', nameUr: 'بنگلورو', state: 'KA', latitude: 12.9716, longitude: 77.5946 },
  { id: 'jaipur', nameEn: 'Jaipur', nameHi: 'जयपुर', nameUr: 'جے پور', state: 'RJ', latitude: 26.9124, longitude: 75.7873 },
  { id: 'bhopal', nameEn: 'Bhopal', nameHi: 'भोपाल', nameUr: 'بھوپال', state: 'MP', latitude: 23.2599, longitude: 77.4126 },
  { id: 'ahmedabad', nameEn: 'Ahmedabad', nameHi: 'अहमदाबाद', nameUr: 'احمدآباد', state: 'GJ', latitude: 23.0225, longitude: 72.5714 },
  { id: 'srinagar', nameEn: 'Srinagar', nameHi: 'श्रीनगर', nameUr: 'سری نگر', state: 'JK', latitude: 34.0837, longitude: 74.7973 },
  { id: 'chennai', nameEn: 'Chennai', nameHi: 'चेन्नई', nameUr: 'چنئی', state: 'TN', latitude: 13.0827, longitude: 80.2707 },
];

export interface QiblaInfo {
  bearingDegrees: number; // 0..360 clockwise from true North
  distanceKm: number;
  cardinalEn: string;
  cardinalHi: string;
  cardinalUr: string;
}

const KAABA_LAT = 21.4225;
const KAABA_LON = 39.8262;

/**
 * Computes exact spherical great-circle Qibla bearing (clockwise from True North)
 * and distance in km from any coordinate to the Holy Kaaba in Makkah.
 */
export function calculateQiblaInfo(latitude: number, longitude: number): QiblaInfo {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const phi1 = toRad(latitude);
  const phi2 = toRad(KAABA_LAT);
  const deltaLambda = toRad(KAABA_LON - longitude);

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  const rawBearing = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const bearingDegrees = Math.round(rawBearing * 10) / 10;
  const distanceKm = Math.round(calculateDistanceKm(latitude, longitude, KAABA_LAT, KAABA_LON));

  const compassIndex = Math.round(rawBearing / 45) % 8;
  const cardinalsEn = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];
  const cardinalsHi = ['उत्तर', 'उत्तर-पूर्व', 'पूर्व', 'दक्षिण-पूर्व', 'दक्षिण', 'दक्षिण-पश्चिम', 'पश्चिम', 'उत्तर-पश्चिम'];
  const cardinalsUr = ['شمال', 'شمال مشرق', 'مشرق', 'جنوب مشرق', 'جنوب', 'جنوب مغرب', 'مغرب', 'شمال مغرب'];

  return {
    bearingDegrees,
    distanceKm,
    cardinalEn: cardinalsEn[compassIndex],
    cardinalHi: cardinalsHi[compassIndex],
    cardinalUr: cardinalsUr[compassIndex],
  };
}

/**
 * Compute great-circle distance in kilometers between two coordinate pairs.
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Trigonometric helpers in degrees
const dSin = (deg: number) => Math.sin((deg * Math.PI) / 180);
const dCos = (deg: number) => Math.cos((deg * Math.PI) / 180);
const dTan = (deg: number) => Math.tan((deg * Math.PI) / 180);
const dArcSin = (x: number) => (Math.asin(x) * 180) / Math.PI;
const dArcCos = (x: number) => (Math.acos(x) * 180) / Math.PI;
const dArcTan = (x: number) => (Math.atan(x) * 180) / Math.PI;
const dArcTan2 = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI;

const fixAngle = (a: number) => {
  const res = a - 360 * Math.floor(a / 360);
  return res < 0 ? res + 360 : res;
};

const fixHour = (h: number) => {
  const res = h - 24 * Math.floor(h / 24);
  return res < 0 ? res + 24 : res;
};

// Convert decimal hours to nearest whole minute normalized within 0..1439
function decHoursToRoundedMinutes(decHours: number): number {
  const normalized = fixHour(decHours);
  return Math.round(normalized * 60) % 1440;
}

// Convert decimal hours (e.g. 12.5) to formatted 12-hour time "12:30 PM"
export function formatTime12h(decHours: number): string {
  const totalMinutes = decHoursToRoundedMinutes(decHours);
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const mm = String(minutes).padStart(2, '0');
  return `${displayHours}:${mm} ${ampm}`;
}

function parseHHMMToDecHours(hhmm: string): number | null {
  const match = hhmm.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h + m / 60;
}

export function getDateCoordCacheKey(date: Date, coords: Coordinates): { dateKey: string; coordKey: string } {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return {
    dateKey: `${y}-${m}-${d}`,
    coordKey: `${coords.latitude.toFixed(3)}_${coords.longitude.toFixed(3)}`,
  };
}

const VERIFIED_CACHE_KEY = 'mosque_verified_prayer_timings_v1';

export function getCachedVerifiedTimings(date: Date, coords: Coordinates): VerifiedDailyTimings | null {
  try {
    const raw = localStorage.getItem(VERIFIED_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as VerifiedDailyTimings;
    const { dateKey, coordKey } = getDateCoordCacheKey(date, coords);
    if (parsed.dateKey === dateKey && parsed.coordKey === coordKey) {
      return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

export async function fetchVerifiedDailyPrayerTimes(
  date: Date,
  coords: Coordinates
): Promise<VerifiedDailyTimings | null> {
  const cached = getCachedVerifiedTimings(date, coords);
  if (cached) return cached;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;

  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    // Method 1 = University of Islamic Sciences, Karachi; School 1 = Hanafi
    const url = `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${coords.latitude}&longitude=${coords.longitude}&method=1&school=1`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const payload = await res.json();
    const timings = payload?.data?.timings;
    if (!timings?.Fajr || !timings?.Dhuhr || !timings?.Asr || !timings?.Maghrib || !timings?.Isha) {
      return null;
    }
    const { dateKey, coordKey } = getDateCoordCacheKey(date, coords);
    const verified: VerifiedDailyTimings = {
      dateKey,
      coordKey,
      fajr: String(timings.Fajr).slice(0, 5),
      sunrise: String(timings.Sunrise || '06:00').slice(0, 5),
      dhuhr: String(timings.Dhuhr).slice(0, 5),
      asr: String(timings.Asr).slice(0, 5),
      maghrib: String(timings.Maghrib).slice(0, 5),
      isha: String(timings.Isha).slice(0, 5),
    };
    try {
      localStorage.setItem(VERIFIED_CACHE_KEY, JSON.stringify(verified));
    } catch {
      // ignore
    }
    return verified;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Compute solar declination (degrees) & equation of time (hours) for given Julian Date
function computeSunPosition(jd: number): { declination: number; eqTime: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dSin(g) + 0.02 * dSin(2 * g));
  const e = 23.439 - 0.00000036 * D;

  const ra = dArcTan2(dCos(e) * dSin(L), dCos(L)) / 15;
  const eqTime = q / 15 - fixHour(ra);
  const declination = dArcSin(dSin(e) * dSin(L));
  return { declination, eqTime };
}

export function calculatePrayerTimes(
  date: Date = new Date(),
  coords: Coordinates = DEFAULT_COORDINATES,
  offsets: PrayerTimeOffsets = DEFAULT_PRAYER_OFFSETS,
  verifiedTimes?: VerifiedDailyTimings | null
): PrayerTimesResult {
  const lat = coords.latitude;
  const lng = coords.longitude;
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  let fajrDec: number;
  let sunriseDec: number;
  let dhuhrDec: number;
  let asrDec: number;
  let sunsetDec: number;
  let ishaDec: number;
  let isVerifiedSource = false;

  const { dateKey, coordKey } = getDateCoordCacheKey(date, coords);
  const activeVerified =
    verifiedTimes && verifiedTimes.dateKey === dateKey && verifiedTimes.coordKey === coordKey
      ? verifiedTimes
      : getCachedVerifiedTimings(date, coords);

  const vFajr = activeVerified ? parseHHMMToDecHours(activeVerified.fajr) : null;
  const vSunrise = activeVerified ? parseHHMMToDecHours(activeVerified.sunrise) : null;
  const vDhuhr = activeVerified ? parseHHMMToDecHours(activeVerified.dhuhr) : null;
  const vAsr = activeVerified ? parseHHMMToDecHours(activeVerified.asr) : null;
  const vMaghrib = activeVerified ? parseHHMMToDecHours(activeVerified.maghrib) : null;
  const vIsha = activeVerified ? parseHHMMToDecHours(activeVerified.isha) : null;

  if (
    vFajr !== null &&
    vSunrise !== null &&
    vDhuhr !== null &&
    vAsr !== null &&
    vMaghrib !== null &&
    vIsha !== null
  ) {
    fajrDec = vFajr;
    sunriseDec = vSunrise;
    dhuhrDec = vDhuhr;
    asrDec = vAsr;
    sunsetDec = vMaghrib;
    ishaDec = vIsha;
    isVerifiedSource = true;
  } else {
    // 2-Pass Iterative Astronomical Solver (PrayTimes / Karachi Hanafi Standard)
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    const jdn =
      day +
      Math.floor((153 * m + 2) / 5) +
      365 * y +
      Math.floor(y / 4) -
      Math.floor(y / 100) +
      Math.floor(y / 400) -
      32045;
    const baseJd = jdn - 0.5 - lng / 360;
    const timezoneOffset = -date.getTimezoneOffset() / 60;

    const computeMidDay = (timeFrac: number): number => {
      const { eqTime } = computeSunPosition(baseJd + timeFrac);
      return fixHour(12 - eqTime);
    };

    const computeSunAngleTime = (
      angle: number,
      timeFrac: number,
      direction: 'ccw' | 'cw'
    ): number => {
      const { declination } = computeSunPosition(baseJd + timeFrac);
      const noon = computeMidDay(timeFrac);
      const top = -dSin(angle) - dSin(declination) * dSin(lat);
      const bottom = dCos(declination) * dCos(lat);
      const cosVal = Math.max(-1, Math.min(1, top / bottom));
      const hourAngle = dArcCos(cosVal) / 15;
      return noon + (direction === 'ccw' ? -hourAngle : hourAngle);
    };

    const computeAsrTimeSolar = (factor: number, timeFrac: number): number => {
      const { declination } = computeSunPosition(baseJd + timeFrac);
      const angle = -dArcTan(1 / (factor + dTan(Math.abs(lat - declination))));
      return computeSunAngleTime(-angle, timeFrac, 'cw');
    };

    // Pass 1 -> Pass 2 iterative refinement for sub-minute precision
    const fajr1 = computeSunAngleTime(18.0, 5 / 24, 'ccw');
    const sunrise1 = computeSunAngleTime(0.833, 6 / 24, 'ccw');
    const dhuhr1 = computeMidDay(12 / 24);
    const asr1 = computeAsrTimeSolar(2, 13 / 24);
    const sunset1 = computeSunAngleTime(0.833, 18 / 24, 'cw');
    const isha1 = computeSunAngleTime(18.0, 18 / 24, 'cw');

    const toLocal = (solarHours: number) =>
      fixHour(solarHours + timezoneOffset - lng / 15);

    fajrDec = toLocal(computeSunAngleTime(18.0, fajr1 / 24, 'ccw'));
    sunriseDec = toLocal(computeSunAngleTime(0.833, sunrise1 / 24, 'ccw'));
    dhuhrDec = toLocal(computeMidDay(dhuhr1 / 24));
    asrDec = toLocal(computeAsrTimeSolar(2, asr1 / 24));
    sunsetDec = toLocal(computeSunAngleTime(0.833, sunset1 / 24, 'cw'));
    ishaDec = toLocal(computeSunAngleTime(18.0, isha1 / 24, 'cw'));
  }

  // Apply user per-prayer fine-tuning offsets (minutes)
  fajrDec = fixHour(fajrDec + (offsets.fajr || 0) / 60);
  sunriseDec = fixHour(sunriseDec + (offsets.sunrise || 0) / 60);
  dhuhrDec = fixHour(dhuhrDec + (offsets.dhuhr || 0) / 60);
  asrDec = fixHour(asrDec + (offsets.asr || 0) / 60);
  sunsetDec = fixHour(sunsetDec + (offsets.maghrib || 0) / 60);
  ishaDec = fixHour(ishaDec + (offsets.isha || 0) / 60);

  // Format all times consistently from exact rounded minutes
  const fajrStr = formatTime12h(fajrDec);
  const sunriseStr = formatTime12h(sunriseDec);
  const dhuhrStr = formatTime12h(dhuhrDec);
  const asrStr = formatTime12h(asrDec);
  const maghribStr = formatTime12h(sunsetDec);
  const ishaStr = formatTime12h(ishaDec);

  const currentDecHour =
    date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;

  const prayers = [
    { key: 'fajr' as const, nameUrdu: 'فجر', nameHindi: 'फ़ज्र', nameEnglish: 'Fajr', dec: fajrDec, time: fajrStr },
    { key: 'sunrise' as const, nameUrdu: 'طلوع آفتاب', nameHindi: 'तुलूए आफ़्ताब', nameEnglish: 'Sunrise', dec: sunriseDec, time: sunriseStr },
    { key: 'dhuhr' as const, nameUrdu: 'ظہر', nameHindi: 'ज़ुहर', nameEnglish: 'Dhuhr', dec: dhuhrDec, time: dhuhrStr },
    { key: 'asr' as const, nameUrdu: 'عصر', nameHindi: 'असर', nameEnglish: 'Asr', dec: asrDec, time: asrStr },
    { key: 'maghrib' as const, nameUrdu: 'مغرب', nameHindi: 'मग़रिब', nameEnglish: 'Maghrib', dec: sunsetDec, time: maghribStr },
    { key: 'isha' as const, nameUrdu: 'عشاء', nameHindi: 'इशा', nameEnglish: 'Isha', dec: ishaDec, time: ishaStr },
  ];

  let nextP = prayers[0];
  let currP = prayers[prayers.length - 1];

  for (let i = 0; i < prayers.length; i++) {
    if (currentDecHour < prayers[i].dec) {
      nextP = prayers[i];
      currP = i > 0 ? prayers[i - 1] : prayers[prayers.length - 1];
      break;
    }
  }

  // Build exact minute-aligned timestamps matching displayed HH:MM times
  const dayStartMs = new Date(year, month - 1, day, 0, 0, 0, 0).getTime();
  const decToTimestampMs = (decHours: number) =>
    dayStartMs + decHoursToRoundedMinutes(decHours) * 60 * 1000;

  const obligatoryPrayers: ObligatoryPrayerEntry[] = [
    { key: 'fajr', nameUrdu: 'فجر', nameHindi: 'फ़ज्र', nameEnglish: 'Fajr', decHours: fajrDec, timestampMs: decToTimestampMs(fajrDec), time: fajrStr },
    { key: 'dhuhr', nameUrdu: 'ظہر', nameHindi: 'ज़ुहर', nameEnglish: 'Dhuhr', decHours: dhuhrDec, timestampMs: decToTimestampMs(dhuhrDec), time: dhuhrStr },
    { key: 'asr', nameUrdu: 'عصر', nameHindi: 'असर', nameEnglish: 'Asr', decHours: asrDec, timestampMs: decToTimestampMs(asrDec), time: asrStr },
    { key: 'maghrib', nameUrdu: 'مغرب', nameHindi: 'मग़रिब', nameEnglish: 'Maghrib', decHours: sunsetDec, timestampMs: decToTimestampMs(sunsetDec), time: maghribStr },
    { key: 'isha', nameUrdu: 'عشاء', nameHindi: 'इशा', nameEnglish: 'Isha', decHours: ishaDec, timestampMs: decToTimestampMs(ishaDec), time: ishaStr },
  ];

  return {
    fajr: fajrStr,
    sunrise: sunriseStr,
    dhuhr: dhuhrStr,
    asr: asrStr,
    maghrib: maghribStr,
    isha: ishaStr,
    nextPrayer: nextP,
    currentPrayer: currP,
    obligatoryPrayers,
    locationName: coords.locationName || 'ڈہرپور (Daharpur)',
    isVerifiedSource,
  };
}
