import React, { useEffect, useRef, useState } from 'react';
import { Video, Users, ArrowRight, VolumeX, PhoneCall, PhoneOff } from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import { MeetingHostRole, VideoMeeting } from '../types';
import {
  declineMeetingLocally,
  ensureWebPushSubscription,
  isMeetingDeclinedLocally,
  markMeetingNotified,
  showMeetingSwNotification,
  startIncomingMeetingRingtone,
  stopIncomingMeetingRingtone,
  unlockCallRingAudio,
} from '../lib/callAlerts';
import { realtimeClient } from '../lib/realtimeClient';

interface LiveMeetingBannerProps {
  onJoinClick: () => void;
  hidden?: boolean;
}

function formatHostRoleLabel(role: MeetingHostRole, lang: 'ur' | 'hi' | 'en'): string {
  if (role === 'sadar') {
    return lang === 'ur' ? 'صدر' : lang === 'hi' ? 'सदर' : 'Sadar';
  }
  if (role === 'masjid_khazanchi') {
    return lang === 'ur' ? 'مسجد خزانچی' : lang === 'hi' ? 'मस्जिद ख़ज़ानची' : 'Masjid Khazanchi';
  }
  if (role === 'muawin_khazanchi') {
    return lang === 'ur' ? 'معاونین خزانچی' : lang === 'hi' ? 'मुआविनीन ख़ज़ानची' : 'Muawineen Khazanchi';
  }
  if (role === 'madrasa_khazanchi') {
    return lang === 'ur' ? 'مدرسہ خزانچی' : lang === 'hi' ? 'मदरसा ख़ज़ानची' : 'Madrasa Khazanchi';
  }
  return lang === 'ur' ? 'رکن' : lang === 'hi' ? 'सदस्य' : 'Member';
}

export const LiveMeetingBanner: React.FC<LiveMeetingBannerProps> = ({ onJoinClick, hidden }) => {
  const { activeMeeting, language } = useMosque();
  const { notificationPermission, userSilentMode } = usePrayerAlerts();

  const [wsLiveMeeting, setWsLiveMeeting] = useState<VideoMeeting | null>(null);
  const [ringingActive, setRingingActive] = useState(false);
  const [showIncomingOverlay, setShowIncomingOverlay] = useState(false);

  const languageRef = useRef(language);
  const userSilentRef = useRef(userSilentMode);
  const hiddenRef = useRef(hidden);
  languageRef.current = language;
  userSilentRef.current = userSilentMode;
  hiddenRef.current = hidden;

  // Ensure Web Push subscription stays registered when permitted
  useEffect(() => {
    if (notificationPermission === 'granted') {
      void ensureWebPushSubscription();
    }
  }, [notificationPermission]);

  const triggerIncomingAlert = (meeting: VideoMeeting) => {
    if (!meeting?.id || hiddenRef.current) return;
    if (isMeetingDeclinedLocally(meeting.id)) return;
    if (!markMeetingNotified(meeting.id)) return;

    void showMeetingSwNotification(meeting, languageRef.current);
    setShowIncomingOverlay(true);

    if (!userSilentRef.current) {
      setRingingActive(true);
      startIncomingMeetingRingtone(() => {
        setRingingActive(false);
      });
    }
  };

  // Subscribe to the single shared app-wide WebSocket for sub-second call alerts
  useEffect(() => {
    return realtimeClient.subscribeMessages((msg) => {
      if (msg?.type === 'meeting:started' && msg.meeting?.id) {
        const incoming: VideoMeeting = {
          id: String(msg.meeting.id),
          title: String(msg.meeting.title || 'Live Video Meeting'),
          agenda: String(msg.meeting.agenda || ''),
          hostPeerId: String(msg.meeting.hostPeerId || ''),
          hostName: String(msg.meeting.hostName || 'Host'),
          hostRole: (msg.meeting.hostRole as MeetingHostRole) || 'sadar',
          status: 'live',
          muteAllActive: false,
          participantCount: 1,
          startedAt: String(msg.meeting.startedAt || new Date().toISOString()),
          updatedAt: new Date().toISOString(),
        };
        setWsLiveMeeting(incoming);
        triggerIncomingAlert(incoming);
      } else if (msg?.type === 'meeting:ended') {
        setWsLiveMeeting(null);
        stopIncomingMeetingRingtone();
        setRingingActive(false);
        setShowIncomingOverlay(false);
      }
    });
  }, []);

  // Wake-ring minimized or backgrounded windows immediately when SW receives a Web Push or Decline
  useEffect(() => {
    const handleSwPushMessage = (event: MessageEvent) => {
      if (event.data?.type === 'INCOMING_MEETING_PUSH' && event.data?.meeting?.id) {
        const m = event.data.meeting;
        const incoming: VideoMeeting = {
          id: String(m.id),
          title: String(m.title || 'Live Video Meeting'),
          agenda: '',
          hostPeerId: '',
          hostName: String(m.hostName || 'Host'),
          hostRole: (m.hostRole as MeetingHostRole) || 'sadar',
          status: 'live',
          muteAllActive: false,
          participantCount: 1,
          startedAt: String(m.startedAt || new Date().toISOString()),
          updatedAt: new Date().toISOString(),
        };
        setWsLiveMeeting(incoming);
        triggerIncomingAlert(incoming);
      } else if (
        event.data?.type === 'DECLINE_MEETING_LOCAL' ||
        event.data?.type === 'MEETING_ENDED_PUSH'
      ) {
        stopIncomingMeetingRingtone();
        setRingingActive(false);
        setShowIncomingOverlay(false);
        if (event.data?.type === 'MEETING_ENDED_PUSH') {
          setWsLiveMeeting(null);
        }
      }
    };
    navigator.serviceWorker?.addEventListener('message', handleSwPushMessage);
    return () => {
      navigator.serviceWorker?.removeEventListener('message', handleSwPushMessage);
    };
  }, []);

  // Also react immediately when Firestore activeMeeting arrives
  useEffect(() => {
    if (activeMeeting && activeMeeting.status === 'live') {
      setWsLiveMeeting(activeMeeting);
      triggerIncomingAlert(activeMeeting);
    } else {
      setWsLiveMeeting(null);
      stopIncomingMeetingRingtone();
      setRingingActive(false);
      setShowIncomingOverlay(false);
    }
  }, [activeMeeting]);

  // Stop ringtone & overlay as soon as user enters meeting view
  useEffect(() => {
    if (hidden) {
      stopIncomingMeetingRingtone();
      setRingingActive(false);
      setShowIncomingOverlay(false);
    }
  }, [hidden]);

  const effectiveMeeting = activeMeeting && activeMeeting.status === 'live' ? activeMeeting : wsLiveMeeting;

  if (hidden || !effectiveMeeting || effectiveMeeting.status !== 'live') {
    return null;
  }

  const startedTime = (() => {
    try {
      return new Date(effectiveMeeting.startedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  })();

  const hostRoleText = formatHostRoleLabel(effectiveMeeting.hostRole, language);

  const handleJoinNow = () => {
    unlockCallRingAudio();
    stopIncomingMeetingRingtone();
    setRingingActive(false);
    setShowIncomingOverlay(false);
    onJoinClick();
  };

  const handleDeclineCall = () => {
    declineMeetingLocally(effectiveMeeting.id);
    setRingingActive(false);
    setShowIncomingOverlay(false);
  };

  return (
    <>
      {/* WhatsApp-Style Full-Screen Incoming Group Video Call Overlay */}
      {showIncomingOverlay && !isMeetingDeclinedLocally(effectiveMeeting.id) && (
        <div
          role="dialog"
          aria-modal="true"
          dir={language === 'ur' ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-gradient-to-b from-emerald-950 via-slate-950 to-slate-950 text-white flex flex-col items-center justify-between px-6 py-10 sm:py-14 no-print animate-in fade-in duration-150"
        >
          {/* Top Call Tag */}
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-black tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>
                {language === 'ur'
                  ? 'ان کمنگ گروپ ویڈیو کال'
                  : language === 'hi'
                    ? 'इनकमिंग ग्रुप वीडियो कॉल'
                    : 'Incoming Group Video Call'}
              </span>
            </div>
            {startedTime && (
              <span className="text-xs text-slate-400 tabular-nums">{startedTime}</span>
            )}
          </div>

          {/* Center Pulsing Caller Avatar & Meeting Details */}
          <div className="flex flex-col items-center text-center max-w-md w-full my-auto">
            <div className="relative flex items-center justify-center mb-8">
              <span className="absolute w-36 h-36 rounded-full bg-emerald-500/15 animate-ping" />
              <span className="absolute w-28 h-28 rounded-full bg-emerald-500/25 animate-pulse" />
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 border-4 border-emerald-300/60 shadow-2xl shadow-emerald-500/30 flex items-center justify-center">
                <Video className="w-10 h-10 text-white" />
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white leading-snug">
              {effectiveMeeting.title}
            </h2>

            <p className="text-sm sm:text-base text-emerald-300 font-bold mt-2">
              {effectiveMeeting.hostName} · {hostRoleText}
            </p>

            {effectiveMeeting.agenda && (
              <p className="text-xs sm:text-sm text-slate-300 mt-3 max-w-sm line-clamp-2">
                {effectiveMeeting.agenda}
              </p>
            )}

            <p className="text-xs text-slate-400 mt-4">
              {ringingActive
                ? language === 'ur'
                  ? 'فون کی گھنٹی بج رہی ہے...'
                  : language === 'hi'
                    ? 'कॉल रिंग बज रही है...'
                    : 'Ringing...'
                : language === 'ur'
                  ? 'کال لائیو ہے — شامل ہونے کے لیے ہرا بٹن دبائیں'
                  : language === 'hi'
                    ? 'कॉल लाइव है — जुड़ने के लिए हरा बटन दबाएं'
                    : 'Live now — tap Accept to join video call'}
            </p>
          </div>

          {/* Bottom Accept / Decline Call Action Buttons */}
          <div className="w-full max-w-sm flex items-center justify-around gap-6 pb-4">
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={handleDeclineCall}
                className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-rose-600 hover:bg-rose-500 active:scale-95 text-white flex items-center justify-center shadow-xl shadow-rose-950/60 transition-transform cursor-pointer"
                aria-label={language === 'ur' ? 'کال کاٹیں' : language === 'hi' ? 'कॉल काटें' : 'Decline Call'}
              >
                <PhoneOff className="w-7 h-7" />
              </button>
              <span className="text-xs font-black text-rose-200">
                {language === 'ur' ? 'انکار / بند کریں' : language === 'hi' ? 'कॉल काटें' : 'Decline'}
              </span>
            </div>

            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={handleJoinNow}
                className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 flex items-center justify-center shadow-xl shadow-emerald-950/60 animate-bounce transition-transform cursor-pointer"
                aria-label={language === 'ur' ? 'کال اٹھائیں' : language === 'hi' ? 'कॉल उठाएं' : 'Accept Call'}
              >
                <PhoneCall className="w-7 h-7" />
              </button>
              <span className="text-xs font-black text-emerald-300">
                {language === 'ur' ? 'کال اٹھائیں' : language === 'hi' ? 'कॉल उठाएं' : 'Accept'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Compact Top Live Video Meeting Join Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 border-b border-emerald-700/60 text-white px-3 sm:px-8 lg:px-10 py-3 no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <Video className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-emerald-300 font-bold">
                <span className="inline-flex items-center gap-1.5 uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {language === 'ur'
                    ? 'لائیو ویڈیو میٹنگ جاری ہے'
                    : language === 'hi'
                      ? 'लाइव वीडियो मीटिंग चल रही है'
                      : 'LIVE VIDEO MEETING'}
                </span>
                {startedTime && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span className="text-slate-300 tabular-nums font-medium">{startedTime}</span>
                  </>
                )}
              </div>
              <p className="text-sm sm:text-base font-black text-white truncate mt-0.5">
                {effectiveMeeting.title}
              </p>
              <div className="flex items-center flex-wrap gap-1.5 text-[11px] text-slate-300 mt-0.5">
                <span>
                  {language === 'ur'
                    ? `میزبان: ${effectiveMeeting.hostName} (${hostRoleText})`
                    : language === 'hi'
                      ? `मेज़बान: ${effectiveMeeting.hostName} (${hostRoleText})`
                      : `Host: ${effectiveMeeting.hostName} (${hostRoleText})`}
                </span>
                {typeof effectiveMeeting.participantCount === 'number' && effectiveMeeting.participantCount > 0 && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums text-emerald-200 font-semibold">
                      <Users className="w-3 h-3" />
                      {effectiveMeeting.participantCount}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {ringingActive && (
              <button
                type="button"
                onClick={handleDeclineCall}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <VolumeX className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  {language === 'ur' ? 'رنگ بند' : language === 'hi' ? 'रिंग बंद' : 'Mute Ring'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleJoinNow}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-950/50 whitespace-nowrap shrink-0"
            >
              <Video className="w-4 h-4 shrink-0" />
              <span>
                {language === 'ur'
                  ? 'میٹنگ میں جڑیں'
                  : language === 'hi'
                    ? 'मीटिंग में जुड़ें'
                    : 'Join Meeting'}
              </span>
              <ArrowRight className={`w-4 h-4 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
