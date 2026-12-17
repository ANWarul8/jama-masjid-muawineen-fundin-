import React, { useEffect, useMemo, useState } from 'react';
import { Compass, Navigation2, RotateCw } from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import { calculateQiblaInfo } from '../lib/prayerTimes';

interface DeviceOrientationEventiOS extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface DeviceOrientationEventConstructorWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export const QiblaCompassCard: React.FC = () => {
  const { language } = useMosque();
  const { coords } = usePrayerAlerts();

  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [sensorNeedsPermission, setSensorNeedsPermission] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const ctor = window.DeviceOrientationEvent as unknown as
      | DeviceOrientationEventConstructorWithPermission
      | undefined;
    return typeof ctor?.requestPermission === 'function';
  });
  const [sensorStatusMsg, setSensorStatusMsg] = useState<string | null>(null);

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const qibla = useMemo(
    () => calculateQiblaInfo(coords.latitude, coords.longitude),
    [coords.latitude, coords.longitude]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (sensorNeedsPermission && !sensorActive) return;

    const handleOrientation = (event: Event) => {
      const e = event as DeviceOrientationEventiOS;
      let heading: number | null = null;
      if (typeof e.webkitCompassHeading === 'number' && !Number.isNaN(e.webkitCompassHeading)) {
        heading = e.webkitCompassHeading;
      } else if (typeof e.alpha === 'number' && !Number.isNaN(e.alpha)) {
        // Convert alpha counter-clockwise Z rotation to clockwise compass heading from North
        heading = (360 - e.alpha) % 360;
      }
      if (heading !== null) {
        setDeviceHeading(Math.round(heading));
        setSensorActive(true);
      }
    };

    const supportsAbsolute = 'ondeviceorientationabsolute' in window;
    if (supportsAbsolute) {
      window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    }
    window.addEventListener('deviceorientation', handleOrientation, true);

    return () => {
      if (supportsAbsolute) {
        window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
      }
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [sensorNeedsPermission, sensorActive]);

  const handleEnableCompassSensor = async () => {
    try {
      const ctor = window.DeviceOrientationEvent as unknown as
        | DeviceOrientationEventConstructorWithPermission
        | undefined;
      if (typeof ctor?.requestPermission === 'function') {
        const res = await ctor.requestPermission();
        if (res === 'granted') {
          setSensorNeedsPermission(false);
          setSensorActive(true);
          setSensorStatusMsg(null);
        } else {
          setSensorStatusMsg(
            isHindi
              ? 'कम्पास सेंसर की अनुमति अस्वीकार की गई — स्थिर डिग्री दिशा देखें।'
              : isUrdu
                ? 'کمپاس سینسر کی اجازت مسترد کر دی گئی — زاویہ دیکھ کر رخ متعین کریں۔'
                : 'Compass permission denied — use the calculated bearing from North.'
          );
        }
      } else {
        setSensorActive(true);
        setSensorStatusMsg(
          isHindi
            ? 'फ़ोन को समतल पकड़ें और हल्का सा 8 के आकार में घुमाएँ।'
            : isUrdu
              ? 'فون کو سیدھا رکھیں اور ہلکا سا 8 کی شکل میں گھمائیں۔'
              : 'Hold your phone flat and move gently in a figure-8 to calibrate.'
        );
      }
    } catch {
      setSensorStatusMsg(
        isHindi
          ? 'इस डिवाइस पर लाइव मैग्नेटिक सेंसर उपलब्ध नहीं है — उत्तर से कोण देखें।'
          : 'Live magnetic sensor unavailable on this device — follow the True North bearing.'
      );
    }
  };

  // Angle to point the Kaaba needle relative to top of device screen
  const needleRotation =
    deviceHeading !== null
      ? (qibla.bearingDegrees - deviceHeading + 360) % 360
      : qibla.bearingDegrees;

  // Dial rotates opposite to device heading so N always points North when live sensor is active
  const dialRotation = deviceHeading !== null ? -deviceHeading : 0;

  const isAlignedWithQibla =
    deviceHeading !== null &&
    (Math.abs(((qibla.bearingDegrees - deviceHeading + 540) % 360) - 180) >= 172 ||
      Math.abs(((qibla.bearingDegrees - deviceHeading + 360) % 360)) <= 8 ||
      Math.abs(((qibla.bearingDegrees - deviceHeading + 360) % 360) - 360) <= 8);

  const cardinalText = isUrdu
    ? qibla.cardinalUr
    : isHindi
      ? qibla.cardinalHi
      : qibla.cardinalEn;

  const cleanCity = (coords.locationName || 'Daharpur').replace(/^📍\s*/, '');

  return (
    <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-emerald-950 text-emerald-300 flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
              {isUrdu
                ? 'قبلہ نما (قبلہ کی سمت)'
                : isHindi
                  ? 'क़िबला दिशा सूचक (Qibla Compass)'
                  : 'Qibla Direction Finder'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {cleanCity} · {qibla.bearingDegrees.toFixed(1)}° ({cardinalText}) ·{' '}
              {qibla.distanceKm.toLocaleString()} km
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleEnableCompassSensor()}
          className="min-h-[44px] px-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5 shrink-0" />
          <span>
            {sensorActive
              ? isUrdu
                ? 'لائیو سینسر فعال'
                : isHindi
                  ? 'लाइव सेंसर चालू'
                  : 'Calibrate Sensor'
              : isUrdu
                ? 'لائیو کمپاس چالو کریں'
                : isHindi
                  ? 'लाइव कम्पास चालू करें'
                  : 'Enable Live Compass'}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Interactive Compass Dial */}
        <div className="flex flex-col items-center justify-center py-2">
          <div
            className={`relative w-56 h-56 sm:w-64 sm:h-64 rounded-full border-4 transition-colors flex items-center justify-center ${
              isAlignedWithQibla
                ? 'border-emerald-600 bg-emerald-50/50'
                : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            {/* Outer rotating degree ring */}
            <div
              className="absolute inset-2 rounded-full border border-slate-200 transition-transform duration-150 ease-out"
              style={{ transform: `rotate(${dialRotation}deg)` }}
            >
              <span className="absolute top-1.5 left-1/2 -translate-x-1/2 text-xs font-mono font-black text-rose-700">
                N
              </span>
              <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-xs font-mono font-bold text-slate-500">
                S
              </span>
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-500">
                E
              </span>
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-500">
                W
              </span>
            </div>

            {/* Rotating Qibla Pointer Needle */}
            <div
              className="absolute inset-0 flex items-center justify-center transition-transform duration-150 ease-out"
              style={{ transform: `rotate(${needleRotation}deg)` }}
            >
              <div className="relative h-44 sm:h-48 w-8 flex flex-col items-center justify-start">
                {/* Kaaba Icon Box at tip */}
                <div className="w-7 h-7 rounded-lg bg-slate-950 border-2 border-amber-400 flex items-center justify-center shadow-sm">
                  <div className="w-4 h-0.5 bg-amber-400 -translate-y-0.5" />
                </div>
                <div className="w-1 h-16 sm:h-20 bg-emerald-700 rounded-b-full -mt-0.5" />
              </div>
            </div>

            {/* Center Pivot */}
            <div className="relative z-10 w-12 h-12 rounded-full bg-white border-2 border-emerald-700 shadow-xs flex items-center justify-center">
              <Navigation2
                className="w-5 h-5 text-emerald-800 transition-transform duration-150"
                style={{ transform: `rotate(${needleRotation}deg)` }}
              />
            </div>
          </div>

          <p className="mt-3 text-xs font-bold text-slate-600 text-center">
            {isAlignedWithQibla
              ? isUrdu
                ? 'ماشاءاللہ! آپ بالکل قبلہ رخ ہیں'
                : isHindi
                  ? 'बिल्कुल सही! आपका रुख़ क़िबला (काबा शरीफ़) की तरफ़ है'
                  : 'Aligned directly toward the Holy Kaaba (Qibla)'
              : deviceHeading !== null
                ? isUrdu
                  ? `فون گھمائیں جب تک کعبہ کا نشان اوپر نہ آ جائے (${deviceHeading}°)`
                  : isHindi
                    ? `फ़ोन घुमाएँ जब तक काबा का निशान ऊपर की ओर सीधा न हो जाए (${deviceHeading}°)`
                    : `Rotate your device until the Kaaba pointer points straight up (${deviceHeading}°)`
                : isUrdu
                  ? `شمال (North) سے ${qibla.bearingDegrees.toFixed(1)}° (${cardinalText}) کی سمت قبلہ ہے`
                  : isHindi
                    ? `उत्तर (North) से ${qibla.bearingDegrees.toFixed(1)}° (${cardinalText}) की ओर क़िबला है`
                    : `Qibla is ${qibla.bearingDegrees.toFixed(1)}° clockwise from True North (${cardinalText})`}
          </p>
        </div>

        {/* Precision Qibla Data Readout */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-[11px] font-bold text-slate-500">
                {isUrdu ? 'قبلہ زاویہ (ڈگری)' : isHindi ? 'क़िबला कोण (डिग्री)' : 'Qibla Bearing'}
              </p>
              <p className="text-2xl font-mono font-black text-emerald-800 tabular-nums mt-1">
                {qibla.bearingDegrees.toFixed(1)}°
              </p>
              <p className="text-xs font-bold text-slate-600 mt-0.5">{cardinalText}</p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-[11px] font-bold text-slate-500">
                {isUrdu ? 'کعبہ شریف سے فاصلہ' : isHindi ? 'काबा शरीफ़ की दूरी' : 'Distance to Kaaba'}
              </p>
              <p className="text-2xl font-mono font-black text-slate-900 tabular-nums mt-1">
                {qibla.distanceKm.toLocaleString()}
              </p>
              <p className="text-xs font-bold text-slate-600 mt-0.5">
                {isUrdu ? 'کلومیٹر (مکہ مکرمہ)' : isHindi ? 'किमी (मक्का मुकर्रमा)' : 'km to Makkah'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 text-xs text-emerald-950 leading-relaxed space-y-1">
            <p className="font-black">
              {isUrdu
                ? 'درست قبلہ دیکھنے کا طریقہ'
                : isHindi
                  ? 'सटीक क़िबला देखने का तरीका'
                  : 'How to read accurately'}
            </p>
            <p className="text-emerald-900/90">
              {isUrdu
                ? 'موبائل کو زمین کے متوازی (فلیٹ) رکھیں اور دھاتی اشیاء یا مقناطیسی کور سے دور رکھیں۔ کعبہ کا سیاہ و سنہرا نشان مکہ مکرمہ کی طرف اشارہ کرتا ہے۔'
                : isHindi
                  ? 'फ़ोन को हाथ में बिल्कुल सीधा (समतल) पकड़ें और चुंबकीय कवर या लोहे से दूर रखें। काला व सुनहरा काबा निशान मक्का मुकर्रमा की सही दिशा दिखाता है।'
                  : 'Hold your phone flat away from magnetic cases. The black-and-gold Kaaba marker always points toward Masjid al-Haram in Makkah.'}
            </p>
          </div>

          {sensorStatusMsg && (
            <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              {sensorStatusMsg}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
