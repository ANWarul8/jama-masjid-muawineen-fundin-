import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  MessageSquare,
  Users,
  Hand,
  RefreshCw,
  Send,
  Share2,
  ShieldCheck,
  Clock,
  VolumeX,
  Volume2,
  Check,
  AlertCircle,
  X,
  Plus,
  Activity,
  Copy,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import {
  DiagnosticCategory,
  unlockMeetingAudio,
  useVideoMeeting,
} from '../hooks/useVideoMeeting';
import { Language, MeetingHostRole, MeetingParticipant } from '../types';
import { ensureWebPushSubscription, stopIncomingMeetingRingtone } from '../lib/callAlerts';

const PEER_ID_KEY = 'mosque_meeting_peer_base_id';
const DISPLAY_NAME_KEY = 'mosque_meeting_display_name';

function getSessionPeerId(): string {
  try {
    const existingTabId = sessionStorage.getItem('mosque_meeting_tab_peer_id');
    if (existingTabId && /^[a-zA-Z0-9_-]{6,100}$/.test(existingTabId)) {
      return existingTabId;
    }
    let base = localStorage.getItem(PEER_ID_KEY);
    if (!base || !/^[a-zA-Z0-9_-]{4,60}$/.test(base)) {
      base = `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      localStorage.setItem(PEER_ID_KEY, base);
    }
    const tabSuffix = Math.random().toString(36).slice(2, 6);
    const fullId = `${base}_${tabSuffix}`.slice(0, 96);
    sessionStorage.setItem('mosque_meeting_tab_peer_id', fullId);
    return fullId;
  } catch {
    return `peer_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }
}

function getRoleLabel(role: MeetingHostRole, lang: Language): string {
  if (role === 'sadar') return lang === 'ur' ? 'صدر' : lang === 'hi' ? 'सदर' : 'Sadar';
  if (role === 'masjid_khazanchi')
    return lang === 'ur' ? 'مسجد خزانچی' : lang === 'hi' ? 'मस्जिद ख़ज़ानची' : 'Masjid Khazanchi';
  if (role === 'muawin_khazanchi')
    return lang === 'ur' ? 'معاونین خزانچی' : lang === 'hi' ? 'मुआविनीन ख़ज़ानची' : 'Muawineen Khazanchi';
  if (role === 'madrasa_khazanchi')
    return lang === 'ur' ? 'مدرسہ خزانچی' : lang === 'hi' ? 'मदरसा ख़ज़ानची' : 'Madrasa Khazanchi';
  return lang === 'ur' ? 'رکن' : lang === 'hi' ? 'सदस्य' : 'Member';
}

function getDefaultName(role: MeetingHostRole, lang: Language): string {
  if (role === 'sadar') return lang === 'ur' ? 'صدر صاحب' : lang === 'hi' ? 'सदर साहब' : 'Sadar';
  if (role !== 'member') return getRoleLabel(role, lang);
  return lang === 'ur' ? 'کمیٹی رکن' : lang === 'hi' ? 'सदस्य' : 'Community Member';
}

function formatDuration(startedAt: string, nowMs: number): string {
  const start = new Date(startedAt).getTime();
  if (!Number.isFinite(start) || start <= 0) return '00:00';
  const totalSec = Math.max(0, Math.floor((nowMs - start) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

interface VideoTileProps {
  participant: MeetingParticipant;
  stream: MediaStream | null;
  isLocal: boolean;
  mirrorVideo: boolean;
  isSpeaking: boolean;
  canModerate: boolean;
  compact: boolean;
  language: Language;
  onMutePeer: (peerId: string) => void;
}

const VideoTile: React.FC<VideoTileProps> = ({
  participant,
  stream,
  isLocal,
  mirrorVideo,
  isSpeaking,
  canModerate,
  compact,
  language,
  onMutePeer,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [streamTick, setStreamTick] = useState(0);
  const [audioBlocked, setAudioBlocked] = useState(false);

  useEffect(() => {
    if (!stream) return;
    const bump = () => setStreamTick((v) => v + 1);
    stream.addEventListener('addtrack', bump);
    stream.addEventListener('removetrack', bump);
    const tracks = stream.getTracks();
    tracks.forEach((t) => {
      t.addEventListener('unmute', bump);
      t.addEventListener('mute', bump);
      t.addEventListener('ended', bump);
    });
    return () => {
      stream.removeEventListener('addtrack', bump);
      stream.removeEventListener('removetrack', bump);
      tracks.forEach((t) => {
        t.removeEventListener('unmute', bump);
        t.removeEventListener('mute', bump);
        t.removeEventListener('ended', bump);
      });
    };
  }, [stream]);

  const hasLiveVideo =
    participant.camEnabled &&
    Boolean(
      stream &&
        stream.getVideoTracks().some((t) => t.readyState === 'live' && (!isLocal || t.enabled))
    );

  // Bind visual video frames (always muted on <video> so browsers never block video autoplay)
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const videoTracks = stream ? stream.getVideoTracks().filter((t) => t.readyState !== 'ended') : [];
    if (videoTracks.length > 0) {
      const currentStream = el.srcObject as MediaStream | null;
      const currentIds = currentStream
        ? currentStream.getVideoTracks().map((t) => t.id).join(',')
        : '';
      const nextIds = videoTracks.map((t) => t.id).join(',');
      if (!currentStream || currentIds !== nextIds) {
        el.srcObject = new MediaStream(videoTracks);
      }
      el.muted = true;
      el.setAttribute('playsinline', 'true');
      el.setAttribute('webkit-playsinline', 'true');
      const tryPlayVideo = () => {
        void el.play().catch(() => {});
      };
      tryPlayVideo();
      el.addEventListener('loadedmetadata', tryPlayVideo);
      el.addEventListener('canplay', tryPlayVideo);
      return () => {
        el.removeEventListener('loadedmetadata', tryPlayVideo);
        el.removeEventListener('canplay', tryPlayVideo);
      };
    } else if (el.srcObject !== null) {
      el.srcObject = null;
    }
  }, [stream, hasLiveVideo, streamTick]);

  // Dedicated unmuted <audio> playback sink for remote peers so audio plays reliably on mobile, tablet & desktop
  useEffect(() => {
    if (isLocal) return;
    const audioEl = audioRef.current;
    if (!audioEl) return;

    const audioTracks = stream ? stream.getAudioTracks().filter((t) => t.readyState !== 'ended') : [];
    if (audioTracks.length > 0) {
      const currentStream = audioEl.srcObject as MediaStream | null;
      const currentIds = currentStream
        ? currentStream.getAudioTracks().map((t) => t.id).join(',')
        : '';
      const nextIds = audioTracks.map((t) => t.id).join(',');
      if (!currentStream || currentIds !== nextIds) {
        audioEl.srcObject = new MediaStream(audioTracks);
      }
      audioEl.muted = false;
      audioEl.volume = 1;

      const tryPlayAudio = () => {
        audioEl.muted = false;
        audioEl
          .play()
          .then(() => {
            setAudioBlocked(false);
          })
          .catch(() => {
            setAudioBlocked(true);
          });
      };

      tryPlayAudio();
      audioEl.addEventListener('loadedmetadata', tryPlayAudio);
      audioEl.addEventListener('canplay', tryPlayAudio);
      return () => {
        audioEl.removeEventListener('loadedmetadata', tryPlayAudio);
        audioEl.removeEventListener('canplay', tryPlayAudio);
      };
    } else if (audioEl.srcObject !== null) {
      audioEl.srcObject = null;
      setAudioBlocked(false);
    }
  }, [isLocal, stream, streamTick]);

  const handleUnlockRemoteAudio = () => {
    unlockMeetingAudio();
    const audioEl = audioRef.current;
    if (audioEl) {
      audioEl.muted = false;
      audioEl.volume = 1;
      void audioEl
        .play()
        .then(() => setAudioBlocked(false))
        .catch(() => {});
    }
  };

  useEffect(() => {
    if (isLocal || !audioBlocked) return;
    const unlockOnTap = () => {
      handleUnlockRemoteAudio();
    };
    window.addEventListener('pointerdown', unlockOnTap, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnTap);
    };
  }, [audioBlocked, isLocal]);

  const initial = (participant.name || 'M').trim().charAt(0).toUpperCase();
  const roleLabel = getRoleLabel(participant.role, language);

  return (
    <div
      className={`relative aspect-square rounded-2xl overflow-hidden bg-slate-900 border transition-all flex items-center justify-center ${
        isSpeaking
          ? 'border-emerald-400 ring-2 ring-emerald-400/80 shadow-lg shadow-emerald-950/50'
          : 'border-slate-800'
      }`}
    >
      {!isLocal && <audio ref={audioRef} autoPlay playsInline className="hidden" />}

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={true}
        className={`w-full h-full object-cover ${mirrorVideo ? 'scale-x-[-1]' : ''} ${
          hasLiveVideo ? 'opacity-100' : 'opacity-0 absolute inset-0 pointer-events-none'
        }`}
      />

      {!hasLiveVideo && (
        <div className="flex flex-col items-center justify-center p-2 text-center select-none">
          <div
            className={`${
              compact ? 'w-11 h-11 sm:w-14 sm:h-14 text-lg sm:text-xl' : 'w-14 h-14 sm:w-16 sm:h-16 text-xl sm:text-2xl'
            } rounded-full flex items-center justify-center font-black border-2 ${
              participant.role !== 'member'
                ? 'bg-emerald-900/60 text-emerald-200 border-emerald-500/60'
                : 'bg-slate-800 text-slate-200 border-slate-700'
            }`}
          >
            {initial}
          </div>
          <span className="mt-1.5 text-[10px] sm:text-xs text-slate-400 font-medium">
            {language === 'ur'
              ? 'کیمرہ بند'
              : language === 'hi'
                ? 'कैमरा बंद'
                : 'Cam Off'}
          </span>
        </div>
      )}

      {/* Top right indicators: Audio Unlock (if mobile Safari blocked), Hand Raise & Host mute */}
      <div className="absolute top-1.5 end-1.5 flex items-center gap-1 z-10">
        {audioBlocked && !isLocal && (
          <button
            type="button"
            onClick={handleUnlockRemoteAudio}
            className="min-h-[32px] px-2 py-1 rounded-lg bg-amber-500 text-slate-950 text-[10px] font-black flex items-center gap-1 cursor-pointer shadow-md"
          >
            <Volume2 className="w-3 h-3" />
            <span>{language === 'ur' ? 'آواز کھولیں' : language === 'hi' ? 'आवाज़ सुनें' : 'Tap Sound'}</span>
          </button>
        )}

        {participant.handRaised && (
          <div
            className="px-1.5 py-1 rounded-lg bg-amber-500 text-slate-950 text-[10px] font-black flex items-center gap-0.5 shadow-md"
            title={language === 'ur' ? 'ہاتھ اٹھایا گیا' : 'Hand Raised'}
          >
            <Hand className="w-3 h-3" />
          </div>
        )}

        {canModerate && !isLocal && participant.micEnabled && participant.role === 'member' && (
          <button
            type="button"
            onClick={() => onMutePeer(participant.peerId)}
            className="min-h-[30px] px-2 py-0.5 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer shadow-md whitespace-nowrap"
            title={language === 'ur' ? 'اس ممبر کا مائیک میوٹ کریں' : 'Mute participant'}
          >
            <MicOff className="w-3 h-3" />
            <span>{language === 'ur' ? 'میوٹ' : language === 'hi' ? 'म्यूट' : 'Mute'}</span>
          </button>
        )}
      </div>

      {/* Compact contrast scrim for crisp nameplate legibility */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2 sm:px-2.5 pt-5 pb-1.5 sm:pb-2 flex items-end justify-between gap-1.5 pointer-events-none">
        <div className="min-w-0">
          <span className="text-[11px] sm:text-xs font-bold text-white block truncate leading-tight">
            {participant.name}
            {isLocal
              ? language === 'ur'
                ? ' (آپ)'
                : language === 'hi'
                  ? ' (आप)'
                  : ' (You)'
              : ''}
          </span>
          <p className="text-[9px] sm:text-[10px] text-emerald-300 font-semibold truncate leading-tight">
            {roleLabel}
          </p>
        </div>

        <div
          className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
            participant.micEnabled ? 'bg-emerald-600/85 text-white' : 'bg-rose-600/90 text-white'
          }`}
        >
          {participant.micEnabled ? <Mic className="w-3 h-3" /> : <MicOff className="w-3 h-3" />}
        </div>
      </div>
    </div>
  );
};

const LobbyPreviewSquare: React.FC<{
  stream: MediaStream | null;
  camOn: boolean;
  mirror: boolean;
  language: Language;
}> = ({ stream, camOn, mirror, language }) => {
  const ref = useRef<HTMLVideoElement | null>(null);
  const active =
    camOn && Boolean(stream && stream.getVideoTracks().some((t) => t.readyState === 'live' && t.enabled));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (stream && active) {
      el.srcObject = stream;
      void el.play().catch(() => {});
    } else {
      el.srcObject = null;
    }
  }, [stream, active]);

  return (
    <div className="w-24 h-24 sm:w-28 sm:h-28 aspect-square rounded-2xl overflow-hidden bg-slate-950 border border-slate-700 shrink-0 relative flex items-center justify-center">
      <video
        ref={ref}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover ${mirror ? 'scale-x-[-1]' : ''} ${
          active ? 'opacity-100' : 'opacity-0 absolute inset-0 pointer-events-none'
        }`}
      />
      {!active && (
        <div className="flex flex-col items-center gap-1 text-slate-400">
          <VideoOff className="w-5 h-5" />
          <span className="text-[10px] font-bold">
            {language === 'ur' ? 'پری ویو بند' : language === 'hi' ? 'प्रीव्यू बंद' : 'Preview Off'}
          </span>
        </div>
      )}
    </div>
  );
};

export const VideoMeetingView: React.FC<{ autoJoinNonce?: number }> = ({ autoJoinNonce = 0 }) => {
  const {
    language,
    activeMeeting,
    videoMeetings,
    meetingRole,
    canHostMeeting,
    startVideoMeeting,
    endVideoMeeting,
    updateVideoMeetingMeta,
  } = useMosque();

  const peerId = useMemo(() => getSessionPeerId(), []);

  const [displayName, setDisplayName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(DISPLAY_NAME_KEY);
      if (saved && saved.trim()) return saved.trim();
    } catch {}
    return getDefaultName(meetingRole, language);
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DISPLAY_NAME_KEY);
      if (!saved || !saved.trim()) {
        setDisplayName(getDefaultName(meetingRole, language));
      }
    } catch {}
  }, [meetingRole, language]);

  const [preJoinMic, setPreJoinMic] = useState(true);
  const [preJoinCam, setPreJoinCam] = useState(true);

  const [newTitle, setNewTitle] = useState('');
  const [newAgenda, setNewAgenda] = useState('');
  const [isStarting, setIsStarting] = useState(false);

  const [sidePanel, setSidePanel] = useState<'none' | 'chat' | 'participants' | 'diagnostics'>('none');
  const [diagFilter, setDiagFilter] = useState<'all' | DiagnosticCategory>('all');
  const [copiedDiag, setCopiedDiag] = useState(false);
  const [chatDraft, setChatDraft] = useState('');
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [showLeaveMenu, setShowLeaveMenu] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [callNotice, setCallNotice] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const lastAutoJoinHandledRef = useRef(0);

  useEffect(() => {
    if (!canHostMeeting && sidePanel === 'diagnostics') {
      setSidePanel('none');
    }
  }, [canHostMeeting, sidePanel]);

  const {
    joined,
    joining,
    mediaNotice,
    hostMuteNotice,
    connectionMode,
    networkQuality,
    latencyMs,
    previewStream,
    localStream,
    remoteStreams,
    participants,
    messages,
    speakingPeers,
    micEnabled,
    camEnabled,
    micBusy,
    camBusy,
    mediaRetrying,
    handRaised,
    facingMode,
    muteAllActive,
    diagnosticLogs,
    peerDiagnostics,
    iceServerUrls,
    warmLobbyMedia,
    joinMeeting,
    leaveMeeting,
    toggleMic,
    toggleCam,
    retryEnableMedia,
    switchCamera,
    toggleHandRaise,
    sendChatMessage,
    mutePeer,
    toggleMuteAllParticipants,
    endMeetingForAll,
    restartIceForPeer,
    clearDiagnosticLogs,
    clearHostMuteNotice,
  } = useVideoMeeting({
    meeting: activeMeeting,
    peerId,
    role: meetingRole,
    canModerate: canHostMeeting,
    onRemoteEnded: () => {
      setCallNotice(
        language === 'ur'
          ? 'میزبان نے میٹنگ ختم کر دی ہے۔'
          : language === 'hi'
            ? 'मेज़बान ने मीटिंग समाप्त कर दी है।'
            : 'The host has ended this meeting.'
      );
      setSidePanel('none');
    },
  });

  // On mobile devices, only pre-warm silently if permissions are ALREADY granted so OS prompts stay inside the user's Join tap gesture
  useEffect(() => {
    if (joined) return;
    const isMobileUa =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod|Mobile|MasjidAndroidAPK/i.test(navigator.userAgent);
    void warmLobbyMedia(preJoinMic, preJoinCam, { silentOnly: isMobileUa });
  }, [joined, preJoinMic, preJoinCam, warmLobbyMedia]);

  // 1-Tap auto-join when arriving directly from LiveMeetingBanner or incoming push notification
  useEffect(() => {
    if (
      autoJoinNonce > 0 &&
      autoJoinNonce !== lastAutoJoinHandledRef.current &&
      activeMeeting?.status === 'live' &&
      !joined &&
      !joining
    ) {
      lastAutoJoinHandledRef.current = autoJoinNonce;
      stopIncomingMeetingRingtone();
      unlockMeetingAudio();
      void joinMeeting({
        name: displayName.trim() || getDefaultName(meetingRole, language),
        mic: preJoinMic,
        cam: preJoinCam,
        targetMeeting: activeMeeting,
      });
    }
  }, [
    autoJoinNonce,
    activeMeeting,
    joined,
    joining,
    joinMeeting,
    displayName,
    meetingRole,
    language,
    preJoinMic,
    preJoinCam,
  ]);

  const lastMessageCountRef = useRef(0);
  useEffect(() => {
    if (sidePanel === 'chat') {
      setUnreadChatCount(0);
      lastMessageCountRef.current = messages.length;
    } else if (messages.length > lastMessageCountRef.current) {
      setUnreadChatCount((c) => c + (messages.length - lastMessageCountRef.current));
      lastMessageCountRef.current = messages.length;
    }
  }, [messages.length, sidePanel]);

  useEffect(() => {
    if (!activeMeeting && !joined) return;
    const t = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [activeMeeting, joined]);

  useEffect(() => {
    if (!joined || !activeMeeting || !canHostMeeting) return;
    if (participants.length > 0 && activeMeeting.participantCount !== participants.length) {
      void updateVideoMeetingMeta(activeMeeting.id, { participantCount: participants.length });
    }
  }, [activeMeeting, canHostMeeting, joined, participants.length, updateVideoMeetingMeta]);

  const topicPresets = useMemo(() => {
    if (language === 'ur') {
      return [
        'جامع مسجد کمیٹی مشورہ',
        'مدرسہ نظامیہ انتظامیہ میٹنگ',
        'معاونین ماہانہ فنڈنگ جائزہ',
        'رمضان و عید انتظامات میٹنگ',
      ];
    }
    if (language === 'hi') {
      return [
        'जामा मस्जिद कमेटी मशवरा',
        'मदरसा निज़ामिया इंतिज़ामिया मीटिंग',
        'मुआविनीन मासिक फंडिंग समीक्षा',
        'रमज़ान व ईद व्यवस्था मीटिंग',
      ];
    }
    return [
      'Masjid Committee Mashwara',
      'Madrasa Intizamia Meeting',
      'Muawineen Monthly Review',
      'Ramadan & Eid Planning',
    ];
  }, [language]);

  // Host start + instant join with zero sequential waterfall
  const handleHostStartAndJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canHostMeeting || isStarting) return;
    stopIncomingMeetingRingtone();
    unlockMeetingAudio();
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      void ensureWebPushSubscription();
    }
    setIsStarting(true);
    setCallNotice(null);

    try {
      const cleanTitle = newTitle.trim() || topicPresets[0];
      const cleanName = displayName.trim() || getDefaultName(meetingRole, language);
      const created = await startVideoMeeting(cleanTitle, newAgenda.trim(), cleanName, peerId);
      setNewTitle('');
      setNewAgenda('');
      await joinMeeting({
        name: cleanName,
        mic: preJoinMic,
        cam: preJoinCam,
        targetMeeting: created,
      });
    } finally {
      setIsStarting(false);
    }
  };

  const handleJoinExisting = () => {
    if (!activeMeeting || joining) return;
    stopIncomingMeetingRingtone();
    unlockMeetingAudio();
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      void ensureWebPushSubscription();
    }
    setCallNotice(null);
    void joinMeeting({
      name: displayName.trim() || getDefaultName(meetingRole, language),
      mic: preJoinMic,
      cam: preJoinCam,
      targetMeeting: activeMeeting,
    });
  };

  const handleShareInvite = async () => {
    const shareTitle =
      activeMeeting?.title || (language === 'ur' ? 'مسجد گروپ ویڈیو میٹنگ' : 'Masjid Group Video Meeting');
    const url = window.location.origin;
    const text =
      language === 'ur'
        ? `${shareTitle} میں شامل ہونے کے لیے ایپ کھولیں: ${url}`
        : language === 'hi'
          ? `${shareTitle} में जुड़ने के लिए ऐप खोलें: ${url}`
          : `Join "${shareTitle}" inside the Mosque App: ${url}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text, url });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(`${text}`);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2500);
    } catch {}
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    const txt = chatDraft;
    setChatDraft('');
    await sendChatMessage(txt);
  };

  const handleCopyDiagnosticsReport = async () => {
    if (!canHostMeeting) return;
    const localAudioTracks = localStream
      ? localStream.getAudioTracks().map((t) => ({
          id: t.id,
          label: t.label,
          readyState: t.readyState,
          enabled: t.enabled,
          muted: t.muted,
        }))
      : [];
    const localVideoTracks = localStream
      ? localStream.getVideoTracks().map((t) => ({
          id: t.id,
          label: t.label,
          readyState: t.readyState,
          enabled: t.enabled,
          muted: t.muted,
        }))
      : [];

    const report = {
      generatedAt: new Date().toISOString(),
      meetingId: activeMeeting?.id || null,
      meetingTitle: activeMeeting?.title || null,
      localPeerId: peerId,
      role: meetingRole,
      connectionMode,
      networkQuality,
      latencyMs,
      iceServerUrls,
      localMedia: {
        micEnabled,
        camEnabled,
        audioTracks: localAudioTracks,
        videoTracks: localVideoTracks,
      },
      peers: peerDiagnostics,
      logs: diagnosticLogs.map((entry) => ({
        time: new Date(entry.ts).toISOString(),
        category: entry.category,
        level: entry.level,
        peerId: entry.peerId,
        message: entry.message,
        ...(entry.detail ? { detail: entry.detail } : {}),
      })),
    };

    const payload = JSON.stringify(report, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedDiag(true);
      window.setTimeout(() => setCopiedDiag(false), 2500);
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = payload;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        setCopiedDiag(true);
        window.setTimeout(() => setCopiedDiag(false), 2500);
      } catch {}
    }
  };

  const localParticipant: MeetingParticipant = {
    peerId,
    name: displayName.trim() || getDefaultName(meetingRole, language),
    role: meetingRole,
    micEnabled,
    camEnabled,
    handRaised,
    hostMuted: false,
    joinedAt: new Date().toISOString(),
    lastPingAt: Date.now(),
  };

  const remoteParticipants = participants.filter((p) => p.peerId !== peerId);
  const allTilesCount = 1 + remoteParticipants.length;
  const compactTiles = allTilesCount >= 5;

  // Responsive Square Grid: 2x2 / 2x3 compact squares (up to 6 on mobile viewport), 3-4 cols (7+ visible on tablets & desktops)
  const squareGridClass = (() => {
    if (allTilesCount === 1) return 'grid-cols-1 max-w-[300px] sm:max-w-[360px] mx-auto gap-2.5';
    if (allTilesCount <= 4) return 'grid-cols-2 max-w-2xl mx-auto gap-2 sm:gap-3';
    if (allTilesCount <= 6) return 'grid-cols-2 sm:grid-cols-3 max-w-4xl mx-auto gap-2';
    return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-6xl mx-auto gap-1.5 sm:gap-2';
  })();

  const pastMeetings = useMemo(
    () => videoMeetings.filter((m) => m.status === 'ended').slice(0, 10),
    [videoMeetings]
  );

  // ==================== ACTIVE IN-CALL VIEW ====================
  if (joined && activeMeeting) {
    return (
      <div className="space-y-3">
        <div className="bg-slate-950 text-white rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col">
          {/* Compact Top Call Bar */}
          <div className="px-3.5 sm:px-6 py-2.5 sm:py-3 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="uppercase tracking-wider">LIVE</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="tabular-nums text-slate-300 font-mono">
                  {formatDuration(activeMeeting.startedAt, nowTick)}
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="tabular-nums text-slate-300">
                  {allTilesCount}{' '}
                  {language === 'ur' ? 'شریک' : language === 'hi' ? 'शामिल' : 'Joined'}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-white truncate mt-0.5">
                {activeMeeting.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {canHostMeeting && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSidePanel((p) => (p === 'diagnostics' ? 'none' : 'diagnostics'))
                    }
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                      sidePanel === 'diagnostics'
                        ? 'bg-emerald-600 border-emerald-500 text-white'
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {language === 'ur'
                        ? 'تشخیص'
                        : language === 'hi'
                          ? 'डायग्नोस्टिक्स'
                          : 'Diagnostics'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleMuteAllParticipants()}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                      muteAllActive
                        ? 'bg-amber-500 hover:bg-amber-400 border-amber-400 text-slate-950'
                        : 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/40 text-amber-200'
                    }`}
                  >
                    {muteAllActive ? (
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      {muteAllActive
                        ? language === 'ur'
                          ? 'میوٹ آن (کھولیں)'
                          : language === 'hi'
                            ? 'म्यूट ON (खोलें)'
                            : 'Mute All: ON'
                        : language === 'ur'
                          ? 'سب کو میوٹ'
                          : language === 'hi'
                            ? 'सब को म्यूट'
                            : 'Mute All'}
                    </span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => void handleShareInvite()}
                className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {copiedInvite ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>
                  {copiedInvite
                    ? language === 'ur'
                      ? 'کاپی ہو گیا'
                      : language === 'hi'
                        ? 'कॉपी हुआ'
                        : 'Copied'
                    : language === 'ur'
                      ? 'دعوت'
                      : language === 'hi'
                        ? 'लिंक भेजें'
                        : 'Invite'}
                </span>
              </button>
            </div>
          </div>

          {/* Alerts for Host Mute / Mobile Media Recovery */}
          {(hostMuteNotice || mediaNotice || muteAllActive || connectionMode === 'firestore') && (
            <div className="px-3.5 py-2 bg-slate-900/80 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                {hostMuteNotice && (
                  <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold">
                    <MicOff className="w-3.5 h-3.5 shrink-0" />
                    {language === 'ur'
                      ? `${hostMuteNotice} نے آپ کا مائیک میوٹ کیا — بولنے کے لیے مائیک بٹن دبائیں۔`
                      : language === 'hi'
                        ? `${hostMuteNotice} ने आपका माइक म्यूट किया — बोलने के लिए माइक बटन दबाएं।`
                        : `${hostMuteNotice} muted your mic — tap Mic anytime to unmute.`}
                  </span>
                )}
                {mediaNotice && (
                  <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>
                      {mediaNotice === 'mic_unavailable_video_only' ||
                      mediaNotice === 'mic_permission_denied'
                        ? language === 'ur'
                          ? 'مائیک کی اجازت رکی ہوئی ہے — براؤزر یا فون سیٹنگ میں مائیک کی اجازت دیں۔'
                          : language === 'hi'
                            ? 'माइक की अनुमति रुकी हुई है — नीचे बटन दबाकर माइक चालू करें या साइट सेटिंग जांचें।'
                            : 'Mic permission blocked — tap Enable or allow Microphone in browser settings.'
                        : mediaNotice === 'camera_unavailable_audio_only' ||
                            mediaNotice === 'camera_permission_denied'
                          ? language === 'ur'
                            ? 'کیمرہ کی اجازت دستیاب نہیں — آڈیو کال چالو ہے، کیمرہ کے لیے بٹن دبائیں۔'
                            : language === 'hi'
                              ? 'कैमरा उपलब्ध नहीं — ऑडियो चालू है, कैमरा शुरू करने के लिए बटन दबाएं।'
                              : 'Camera unavailable — audio active, tap Enable or check camera permission.'
                          : mediaNotice === 'hardware_busy'
                            ? language === 'ur'
                              ? 'کیمرہ یا مائیک کسی دوسری ایپ میں مصروف ہے — دوسری ایپ بند کر کے دوبارہ کوشش کریں۔'
                              : language === 'hi'
                                ? 'कैमरा या माइक किसी दूसरे ऐप में व्यस्त है — उसे बंद कर के फिर से चालू करें।'
                                : 'Camera or mic is busy in another app — close it and tap Enable.'
                            : mediaNotice === 'device_not_found'
                              ? language === 'ur'
                                ? 'اس ڈیوائس پر کیمرہ یا مائیک نہیں ملا۔'
                                : language === 'hi'
                                  ? 'इस डिवाइस में कैमरा या माइक नहीं मिला।'
                                  : 'No camera or microphone hardware detected on this device.'
                              : mediaNotice === 'insecure_context'
                                ? language === 'ur'
                                  ? 'کیمرہ/مائیک کے لیے محفوظ HTTPS کنکشن ضروری ہے۔'
                                  : language === 'hi'
                                    ? 'कैमरा/माइक चलाने के लिए सुरक्षित HTTPS लिंक ज़रूरी है।'
                                    : 'Camera/mic requires a secure HTTPS link.'
                                : mediaNotice === 'camera_switch_unavailable'
                                  ? language === 'ur'
                                    ? 'دوسرا کیمرہ تبدیل نہیں ہو سکا۔'
                                    : language === 'hi'
                                      ? 'दूसरा कैमरा नहीं बदल सका।'
                                      : 'Could not switch camera on this device.'
                                  : language === 'ur'
                                    ? 'آپ ابھی سننے کے موڈ میں ہیں — مائیک اور کیمرہ کھولنے کے لیے نیچے بٹن دبائیں۔'
                                    : language === 'hi'
                                      ? 'आप अभी Listen-Only मोड में हैं — माइक और कैमरा चालू करने के लिए बटन दबाएं।'
                                      : 'Listen-only mode — tap Enable Mic & Camera to join with audio/video.'}
                    </span>
                  </span>
                )}
                {!hostMuteNotice && !mediaNotice && muteAllActive && !canHostMeeting && (
                  <span className="text-slate-300">
                    {language === 'ur'
                      ? 'میزبان نے سب کو میوٹ کیا ہے — بولنے کے لیے آپ مائیک آن کر سکتے ہیں۔'
                      : language === 'hi'
                        ? 'मेज़बान ने सभी को म्यूट किया है — बोलने के लिए आप माइक चालू कर सकते हैं।'
                        : 'Host muted participants by default — tap Mic anytime to speak.'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {mediaNotice && mediaNotice !== 'insecure_context' && mediaNotice !== 'device_not_found' && (
                  <button
                    type="button"
                    disabled={mediaRetrying || micBusy || camBusy}
                    onClick={() => void retryEnableMedia()}
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${mediaRetrying ? 'animate-spin' : ''}`} />
                    <span>
                      {mediaRetrying
                        ? language === 'ur'
                          ? 'چالو ہو رہا ہے...'
                          : language === 'hi'
                            ? 'चालू हो रहा है...'
                            : 'Enabling...'
                        : language === 'ur'
                          ? 'مائیک و کیمرہ چالو کریں'
                          : language === 'hi'
                            ? 'माइक व कैमरा चालू करें'
                            : 'Enable Mic & Camera'}
                    </span>
                  </button>
                )}

                {hostMuteNotice && (
                  <button
                    type="button"
                    onClick={clearHostMuteNotice}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Main Square Video Theater + Optional Side Drawer (Chat / Participants) */}
          <div className="flex flex-col lg:flex-row min-h-[360px] sm:min-h-[460px]">
            {/* Adaptive 1:1 Square Video Grid */}
            <div className="flex-1 p-2.5 sm:p-4 bg-slate-950 flex flex-col justify-center">
              <div className={`grid w-full ${squareGridClass}`}>
                <VideoTile
                  participant={localParticipant}
                  stream={localStream}
                  isLocal={true}
                  mirrorVideo={facingMode === 'user'}
                  isSpeaking={Boolean(speakingPeers[peerId])}
                  canModerate={false}
                  compact={compactTiles}
                  language={language}
                  onMutePeer={mutePeer}
                />

                {remoteParticipants.map((p) => (
                  <VideoTile
                    key={p.peerId}
                    participant={p}
                    stream={remoteStreams[p.peerId] || null}
                    isLocal={false}
                    mirrorVideo={false}
                    isSpeaking={Boolean(speakingPeers[p.peerId])}
                    canModerate={canHostMeeting}
                    compact={compactTiles}
                    language={language}
                    onMutePeer={(id) => void mutePeer(id)}
                  />
                ))}
              </div>

              {remoteParticipants.length === 0 && (
                <p className="text-center text-xs text-slate-400 mt-3">
                  {language === 'ur'
                    ? 'دوسرے شرکاء کے جڑنے کا انتظار ہے — جن کے فون میں ایپ انسٹال ہے ان کو نوٹیفکیشن بھیج دیا گیا ہے۔'
                    : language === 'hi'
                      ? 'अन्य सदस्यों के जुड़ने का इंतज़ार है — सभी इंस्टॉल फ़ोनों पर नोटिफ़िकेशन भेज दिया गया है।'
                      : 'Waiting for members to join — instant notifications sent to all installed phones.'}
                </p>
              )}
            </div>

            {/* Side Panel: In-Call Chat, Participants & Host Mute, or Host-Only WebRTC Diagnostics */}
            {sidePanel !== 'none' && (
              <div
                className={`w-full border-t lg:border-t-0 lg:border-s border-slate-800 bg-slate-900 flex flex-col max-h-[460px] lg:max-h-[560px] ${
                  sidePanel === 'diagnostics' ? 'lg:w-[440px]' : 'lg:w-88'
                }`}
              >
                <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-sm font-black text-white truncate">
                    {sidePanel === 'chat'
                      ? language === 'ur'
                        ? 'میٹنگ چیٹ'
                        : language === 'hi'
                          ? 'मीटिंग चैट'
                          : 'In-Call Chat'
                      : sidePanel === 'diagnostics' && canHostMeeting
                        ? language === 'ur'
                          ? 'WebRTC تشخیص'
                          : language === 'hi'
                            ? 'WebRTC डायग्नोस्टिक्स'
                            : 'WebRTC Diagnostics'
                        : language === 'ur'
                          ? `شرکاء (${allTilesCount})`
                          : language === 'hi'
                            ? `शामिल सदस्य (${allTilesCount})`
                            : `Participants (${allTilesCount})`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSidePanel('none')}
                    className="min-h-[36px] min-w-[36px] p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {sidePanel === 'chat' ? (
                  <>
                    <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                      {messages.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-8">
                          {language === 'ur'
                            ? 'ابھی کوئی پیغام نہیں ہے۔ میٹنگ کے دوران یہاں لکھیں۔'
                            : language === 'hi'
                              ? 'अभी कोई संदेश नहीं है। मीटिंग के दौरान यहाँ लिखें।'
                              : 'No messages yet. Send a note to everyone in this call.'}
                        </p>
                      ) : (
                        messages.map((msg) => {
                          const isMine = msg.senderPeerId === peerId;
                          return (
                            <div
                              key={msg.id}
                              className={`p-2.5 rounded-xl text-xs ${
                                isMine
                                  ? 'bg-emerald-800/60 border border-emerald-600/40 ms-6'
                                  : 'bg-slate-800/80 border border-slate-700/60 me-6'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 text-[10px] text-emerald-300 font-bold mb-1">
                                <span className="truncate">
                                  {msg.senderName} · {getRoleLabel(msg.senderRole, language)}
                                </span>
                                <span className="text-slate-400 tabular-nums shrink-0">
                                  {new Date(msg.createdAt).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                              <p className="text-white leading-relaxed break-words">{msg.text}</p>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <form onSubmit={handleSendChat} className="p-3 border-t border-slate-800 flex items-center gap-2">
                      <input
                        type="text"
                        value={chatDraft}
                        onChange={(e) => setChatDraft(e.target.value)}
                        maxLength={500}
                        placeholder={
                          language === 'ur'
                            ? 'پیغام لکھیں...'
                            : language === 'hi'
                              ? 'संदेश लिखें...'
                              : 'Type a message...'
                        }
                        className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <button
                        type="submit"
                        disabled={!chatDraft.trim()}
                        className="min-h-[44px] min-w-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </>
                ) : sidePanel === 'diagnostics' && canHostMeeting ? (
                  <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                    {/* Host Troubleshooting Action Bar */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyDiagnosticsReport()}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        {copiedDiag ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-slate-300" />
                        )}
                        <span>
                          {copiedDiag
                            ? language === 'ur'
                              ? 'رپورٹ کاپی ہو گئی'
                              : language === 'hi'
                                ? 'रिपोर्ट कॉपी हुई'
                                : 'Copied Report'
                            : language === 'ur'
                              ? 'رپورٹ کاپی کریں'
                              : language === 'hi'
                                ? 'रिपोर्ट कॉपी करें'
                                : 'Copy Report'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={peerDiagnostics.length === 0}
                        onClick={() => restartIceForPeer()}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 border border-amber-500/40 text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {language === 'ur'
                            ? 'ICE ری اسٹارٹ'
                            : language === 'hi'
                              ? 'ICE रीस्टार्ट'
                              : 'Restart ICE'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={diagnosticLogs.length === 0}
                        onClick={clearDiagnosticLogs}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap ms-auto"
                        title="Clear diagnostic logs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>
                          {language === 'ur' ? 'صاف' : language === 'hi' ? 'साफ़' : 'Clear'}
                        </span>
                      </button>
                    </div>

                    {/* Local Link & Track Summary */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 space-y-1.5 text-[11px]">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300">
                        <span>
                          Signaling:{' '}
                          <span className="font-mono font-bold text-white uppercase">
                            {connectionMode}
                          </span>
                        </span>
                        <span>
                          Net:{' '}
                          <span className="font-mono font-bold text-emerald-400 uppercase">
                            {networkQuality}
                          </span>
                          {latencyMs !== null && (
                            <span className="font-mono tabular-nums text-slate-400 ms-1">
                              ({latencyMs}ms)
                            </span>
                          )}
                        </span>
                        <span className="font-mono tabular-nums text-slate-400">
                          ICE servers: {iceServerUrls.length}
                        </span>
                      </div>

                      <div className="pt-1.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums text-[11px]">
                        <span className="text-slate-400">Local Media:</span>
                        <span
                          className={
                            localStream &&
                            localStream.getAudioTracks().some((t) => t.readyState === 'live')
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          }
                        >
                          Audio:{' '}
                          {localStream
                            ? `${localStream.getAudioTracks().filter((t) => t.readyState === 'live').length}/${localStream.getAudioTracks().length} (${micEnabled ? 'on' : 'muted'})`
                            : 'none'}
                        </span>
                        <span
                          className={
                            localStream &&
                            localStream.getVideoTracks().some((t) => t.readyState === 'live')
                              ? 'text-emerald-400'
                              : 'text-amber-300'
                          }
                        >
                          Video:{' '}
                          {localStream
                            ? `${localStream.getVideoTracks().filter((t) => t.readyState === 'live').length}/${localStream.getVideoTracks().length} (${camEnabled ? 'on' : 'off'})`
                            : 'none'}
                        </span>
                      </div>
                    </div>

                    {/* Peer Connection & Stream Snapshots */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 overflow-hidden">
                      <div className="px-2.5 py-1.5 border-b border-slate-800 flex items-center justify-between text-[11px] font-bold text-slate-300">
                        <span>Peer Connections &amp; Streams</span>
                        <span className="font-mono tabular-nums text-slate-400">
                          {peerDiagnostics.length} active
                        </span>
                      </div>

                      {peerDiagnostics.length === 0 ? (
                        <p className="px-3 py-4 text-[11px] text-slate-500 text-center">
                          No remote peer connections yet. Waiting for another participant to join.
                        </p>
                      ) : (
                        <div className="divide-y divide-slate-800">
                          {peerDiagnostics.map((peerDiag) => {
                            const matched = participants.find((p) => p.peerId === peerDiag.peerId);
                            const label = matched?.name || peerDiag.peerId.slice(-8);
                            const connTone =
                              peerDiag.connectionState === 'connected'
                                ? 'text-emerald-400'
                                : peerDiag.connectionState === 'failed' ||
                                    peerDiag.connectionState === 'closed'
                                  ? 'text-rose-400'
                                  : 'text-amber-300';
                            const iceTone =
                              peerDiag.iceConnectionState === 'connected' ||
                              peerDiag.iceConnectionState === 'completed'
                                ? 'text-emerald-400'
                                : peerDiag.iceConnectionState === 'failed'
                                  ? 'text-rose-400'
                                  : 'text-amber-300';
                            const audioTone = !peerDiag.remoteAudio.present
                              ? 'text-rose-400'
                              : peerDiag.remoteAudio.readyState === 'live' &&
                                  !peerDiag.remoteAudio.muted
                                ? 'text-emerald-400'
                                : 'text-amber-300';
                            const videoTone = !peerDiag.remoteVideo.present
                              ? 'text-rose-400'
                              : peerDiag.remoteVideo.readyState === 'live' &&
                                  !peerDiag.remoteVideo.muted
                                ? 'text-emerald-400'
                                : 'text-amber-300';

                            return (
                              <div key={peerDiag.peerId} className="p-2.5 space-y-1.5 text-[11px]">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <span className="font-bold text-white truncate block">
                                      {label}
                                      <span className="font-mono text-[10px] text-slate-500 ms-1.5">
                                        #{peerDiag.peerId.slice(-6)}
                                      </span>
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => restartIceForPeer(peerDiag.peerId)}
                                    className="min-h-[30px] px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Restart</span>
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 gap-x-2 gap-y-1 font-mono text-[10px] tabular-nums">
                                  <span className="text-slate-400">
                                    Conn: <strong className={connTone}>{peerDiag.connectionState}</strong>
                                  </span>
                                  <span className="text-slate-400">
                                    ICE: <strong className={iceTone}>{peerDiag.iceConnectionState}</strong>
                                  </span>
                                  <span className="text-slate-400">
                                    Gather:{' '}
                                    <strong className="text-slate-200">
                                      {peerDiag.iceGatheringState}
                                    </strong>
                                  </span>
                                  <span className="text-slate-400">
                                    Sig:{' '}
                                    <strong className="text-slate-200">
                                      {peerDiag.signalingState}
                                    </strong>
                                  </span>
                                  <span className="text-slate-400">
                                    R-Audio:{' '}
                                    <strong className={audioTone}>
                                      {peerDiag.remoteAudio.present
                                        ? `${peerDiag.remoteAudio.readyState}${peerDiag.remoteAudio.muted ? '/muted' : ''}`
                                        : 'none'}
                                    </strong>
                                  </span>
                                  <span className="text-slate-400">
                                    R-Video:{' '}
                                    <strong className={videoTone}>
                                      {peerDiag.remoteVideo.present
                                        ? `${peerDiag.remoteVideo.readyState}${peerDiag.remoteVideo.muted ? '/muted' : ''}`
                                        : 'none'}
                                    </strong>
                                  </span>
                                </div>

                                {peerDiag.selectedCandidatePair && (
                                  <p className="font-mono text-[10px] text-slate-400 truncate">
                                    Pair: {peerDiag.selectedCandidatePair}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Segmented Event Filter Tabs */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="font-bold uppercase tracking-wider text-slate-300">
                          Event Log
                        </span>
                        <span className="font-mono tabular-nums">
                          {diagnosticLogs.length} / 200 max
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800">
                        {(
                          [
                            { id: 'all', label: 'All', count: diagnosticLogs.length },
                            {
                              id: 'ice',
                              label: 'ICE',
                              count: diagnosticLogs.filter((l) => l.category === 'ice').length,
                            },
                            {
                              id: 'state',
                              label: 'Peer State',
                              count: diagnosticLogs.filter((l) => l.category === 'state').length,
                            },
                            {
                              id: 'media',
                              label: 'Streams',
                              count: diagnosticLogs.filter((l) => l.category === 'media').length,
                            },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setDiagFilter(tab.id)}
                            className={`min-h-[32px] px-1.5 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer truncate tabular-nums ${
                              diagFilter === tab.id
                                ? 'bg-emerald-600 text-white'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                            }`}
                          >
                            {tab.label} ({tab.count})
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Monospace Chronological Log Feed (latest first, capped at 200) */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950/90 max-h-56 overflow-y-auto divide-y divide-slate-800/80 font-mono text-[10px]">
                      {(() => {
                        const filtered =
                          diagFilter === 'all'
                            ? diagnosticLogs
                            : diagnosticLogs.filter((entry) => entry.category === diagFilter);
                        if (filtered.length === 0) {
                          return (
                            <p className="px-3 py-6 text-center text-slate-500 font-sans text-xs">
                              No matching diagnostic events recorded yet.
                            </p>
                          );
                        }
                        return [...filtered].reverse().map((entry) => {
                          const d = new Date(entry.ts);
                          const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(
                            d.getMinutes()
                          ).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}.${String(
                            d.getMilliseconds()
                          ).padStart(3, '0')}`;
                          const catLabel =
                            entry.category === 'ice'
                              ? 'ICE'
                              : entry.category === 'state'
                                ? 'STATE'
                                : 'MEDIA';
                          const levelColor =
                            entry.level === 'error'
                              ? 'text-rose-400'
                              : entry.level === 'warn'
                                ? 'text-amber-300'
                                : 'text-emerald-400';
                          const matched = participants.find((p) => p.peerId === entry.peerId);
                          const shortPeer =
                            entry.peerId === peerId
                              ? 'local'
                              : matched?.name || entry.peerId.slice(-6);

                          return (
                            <div key={entry.id} className="px-2.5 py-1.5 space-y-0.5">
                              <div className="flex items-center justify-between gap-2 text-slate-400">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="tabular-nums text-slate-500">{timeStr}</span>
                                  <span className={`font-bold ${levelColor}`}>{catLabel}</span>
                                </div>
                                <span className="truncate text-slate-400 max-w-[110px]">
                                  {shortPeer}
                                </span>
                              </div>
                              <p className="text-slate-100 break-words leading-snug">
                                {entry.message}
                              </p>
                              {entry.detail && (
                                <p className="text-slate-400 break-words leading-snug">
                                  {entry.detail}
                                </p>
                              )}
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                    {canHostMeeting && (
                      <div className="p-3 rounded-xl bg-slate-800/90 border border-slate-700 space-y-2">
                        <p className="text-[11px] font-bold text-emerald-300">
                          {language === 'ur'
                            ? 'میزبان کنٹرول (صدر / خزانچی)'
                            : language === 'hi'
                              ? 'मेज़बान नियंत्रण (सदर / ख़ज़ानची)'
                              : 'Host Controls'}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => void toggleMuteAllParticipants()}
                            className={`min-h-[40px] px-2.5 py-2 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                              muteAllActive
                                ? 'bg-amber-500 hover:bg-amber-400 border-amber-400 text-slate-950'
                                : 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-500/40 text-amber-200'
                            }`}
                          >
                            {muteAllActive ? (
                              <Volume2 className="w-3.5 h-3.5" />
                            ) : (
                              <VolumeX className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {muteAllActive
                                ? language === 'ur'
                                  ? 'میوٹ کھولیں'
                                  : language === 'hi'
                                    ? 'माइक खोलें'
                                    : 'Allow Mics'
                                : language === 'ur'
                                  ? 'سب کو میوٹ'
                                  : language === 'hi'
                                    ? 'सब म्यूट'
                                    : 'Mute All'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void endMeetingForAll(() => endVideoMeeting(activeMeeting.id))
                            }
                            className="min-h-[40px] px-2.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <PhoneOff className="w-3.5 h-3.5" />
                            <span>
                              {language === 'ur'
                                ? 'میٹنگ بند کریں'
                                : language === 'hi'
                                  ? 'मीटिंग बंद करें'
                                  : 'End Call'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    {[localParticipant, ...remoteParticipants].map((p) => {
                      const isSelf = p.peerId === peerId;
                      return (
                        <div
                          key={p.peerId}
                          className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-800 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">
                              {p.name}
                              {isSelf
                                ? language === 'ur'
                                  ? ' (آپ)'
                                  : language === 'hi'
                                    ? ' (आप)'
                                    : ' (You)'
                                : ''}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {getRoleLabel(p.role, language)}
                              {p.handRaised ? ' · Hand Raised' : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {canHostMeeting && !isSelf && p.micEnabled && p.role === 'member' && (
                              <button
                                type="button"
                                onClick={() => void mutePeer(p.peerId)}
                                className="min-h-[34px] px-2 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white text-[10px] font-bold cursor-pointer"
                              >
                                {language === 'ur' ? 'میوٹ' : language === 'hi' ? 'म्यूट' : 'Mute'}
                              </button>
                            )}
                            <span
                              className={`p-1.5 rounded-lg ${
                                p.micEnabled ? 'bg-emerald-900/60 text-emerald-300' : 'bg-rose-950 text-rose-300'
                              }`}
                            >
                              {p.micEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                            </span>
                            <span
                              className={`p-1.5 rounded-lg ${
                                p.camEnabled ? 'bg-slate-700 text-white' : 'bg-slate-800 text-slate-500'
                              }`}
                            >
                              {p.camEnabled ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Thumb-Zone Call Controls Dock (>= 48px hit targets) */}
          <div className="px-3 sm:px-6 py-3 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-center gap-2 sm:gap-3 relative">
            <button
              type="button"
              disabled={micBusy || mediaRetrying}
              onClick={() => void toggleMic()}
              className={`min-h-[48px] px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-70 whitespace-nowrap ${
                micEnabled
                  ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                  : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
            >
              {micBusy ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : micEnabled ? (
                <Mic className="w-4 h-4" />
              ) : (
                <MicOff className="w-4 h-4" />
              )}
              <span>
                {micBusy
                  ? language === 'ur'
                    ? 'انتظار...'
                    : language === 'hi'
                      ? 'चालू...'
                      : 'Wait...'
                  : micEnabled
                    ? language === 'ur'
                      ? 'مائیک'
                      : language === 'hi'
                        ? 'माइक'
                        : 'Mic'
                    : language === 'ur'
                      ? 'میوٹ'
                      : language === 'hi'
                        ? 'म्यूट'
                        : 'Muted'}
              </span>
            </button>

            <button
              type="button"
              disabled={camBusy || mediaRetrying}
              onClick={() => void toggleCam()}
              className={`min-h-[48px] px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-70 whitespace-nowrap ${
                camEnabled
                  ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                  : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
            >
              {camBusy ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : camEnabled ? (
                <Video className="w-4 h-4" />
              ) : (
                <VideoOff className="w-4 h-4" />
              )}
              <span>
                {camBusy
                  ? language === 'ur'
                    ? 'انتظار...'
                    : language === 'hi'
                      ? 'चालू...'
                      : 'Wait...'
                  : camEnabled
                    ? language === 'ur'
                      ? 'کیمرہ'
                      : language === 'hi'
                        ? 'कैमरा'
                        : 'Camera'
                    : language === 'ur'
                      ? 'بند'
                      : language === 'hi'
                        ? 'बंद'
                        : 'Cam Off'}
              </span>
            </button>

            <button
              type="button"
              disabled={camBusy || mediaRetrying}
              onClick={() => void switchCamera()}
              className="min-h-[48px] px-3.5 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60 border border-slate-700 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              title={language === 'ur' ? 'فرنٹ / بیک کیمرہ تبدیل کریں' : 'Switch Camera'}
            >
              <RefreshCw className={`w-4 h-4 ${camBusy ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">
                {language === 'ur' ? 'کیمرہ بدلیں' : language === 'hi' ? 'कैमरा पलटें' : 'Flip Cam'}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleHandRaise}
              className={`min-h-[48px] px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                handRaised
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
            >
              <Hand className="w-4 h-4" />
              <span className="hidden sm:inline">
                {language === 'ur' ? 'ہاتھ اٹھائیں' : language === 'hi' ? 'हाथ उठाएं' : 'Hand'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSidePanel((p) => (p === 'chat' ? 'none' : 'chat'))}
              className={`relative min-h-[48px] px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                sidePanel === 'chat'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>{language === 'ur' ? 'چیٹ' : language === 'hi' ? 'चैट' : 'Chat'}</span>
              {unreadChatCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black tabular-nums">
                  {unreadChatCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSidePanel((p) => (p === 'participants' ? 'none' : 'participants'))}
              className={`min-h-[48px] px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                sidePanel === 'participants'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
            >
              <Users className="w-4 h-4" />
              <span className="tabular-nums">{allTilesCount}</span>
            </button>

            {canHostMeeting ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowLeaveMenu((v) => !v)}
                  className="min-h-[48px] px-4 py-2 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>{language === 'ur' ? 'ختم / باہر نکلیں' : language === 'hi' ? 'बंद / छोड़ें' : 'Leave / End'}</span>
                </button>

                {showLeaveMenu && (
                  <div className="absolute bottom-14 end-0 w-56 bg-slate-900 border border-slate-700 rounded-2xl p-2 shadow-2xl space-y-1.5 z-30">
                    <button
                      type="button"
                      onClick={() => {
                        setShowLeaveMenu(false);
                        void leaveMeeting();
                      }}
                      className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold text-start cursor-pointer"
                    >
                      {language === 'ur'
                        ? 'صرف خود باہر نکلیں'
                        : language === 'hi'
                          ? 'सिर्फ़ खुद बाहर निकलें'
                          : 'Leave Meeting Only'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowLeaveMenu(false);
                        void endMeetingForAll(() => endVideoMeeting(activeMeeting.id));
                      }}
                      className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black text-start cursor-pointer"
                    >
                      {language === 'ur'
                        ? 'سب کے لیے میٹنگ ختم کریں'
                        : language === 'hi'
                          ? 'सभी के लिए मीटिंग समाप्त करें'
                          : 'End Meeting for Everyone'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void leaveMeeting()}
                className="min-h-[48px] px-4 py-2 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <PhoneOff className="w-4 h-4" />
                <span>{language === 'ur' ? 'میٹنگ چھوڑیں' : language === 'hi' ? 'मीटिंग छोड़ें' : 'Leave'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== LOBBY & HOST LAUNCHER VIEW ====================
  return (
    <div className="space-y-6">
      {callNotice && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-sm font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>{callNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setCallNotice(null)}
            className="p-1 text-amber-700 hover:text-amber-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Active Live Meeting 1-Tap Join Card */}
      {activeMeeting ? (
        <div className="rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white border border-emerald-700/50 p-5 sm:p-7 shadow-xl space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-emerald-300 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="uppercase tracking-wider">
                  {language === 'ur'
                    ? 'لائیو میٹنگ جاری ہے'
                    : language === 'hi'
                      ? 'लाइव मीटिंग चल रही है'
                      : 'LIVE MEETING IN PROGRESS'}
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="tabular-nums font-mono text-slate-200">
                  {formatDuration(activeMeeting.startedAt, nowTick)}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white mt-1.5">
                {activeMeeting.title}
              </h2>
              {activeMeeting.agenda && (
                <p className="text-xs sm:text-sm text-slate-300 mt-1">{activeMeeting.agenda}</p>
              )}
              <p className="text-xs text-emerald-200/90 mt-2 font-medium">
                {language === 'ur'
                  ? `میزبان: ${activeMeeting.hostName} (${getRoleLabel(activeMeeting.hostRole, language)})`
                  : language === 'hi'
                    ? `मेज़बान: ${activeMeeting.hostName} (${getRoleLabel(activeMeeting.hostRole, language)})`
                    : `Host: ${activeMeeting.hostName} (${getRoleLabel(activeMeeting.hostRole, language)})`}
              </p>
            </div>

            {canHostMeeting && (
              <button
                type="button"
                onClick={() => void endVideoMeeting(activeMeeting.id)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-black flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <PhoneOff className="w-4 h-4" />
                <span>
                  {language === 'ur'
                    ? 'موجودہ میٹنگ بند کریں'
                    : language === 'hi'
                      ? 'चलती मीटिंग बंद करें'
                      : 'End Active Meeting'}
                </span>
              </button>
            )}
          </div>

          {/* 1-Tap Pre-Join Square Preview + Name & Hardware Toggle */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
            <LobbyPreviewSquare
              stream={previewStream}
              camOn={preJoinCam}
              mirror={facingMode === 'user'}
              language={language}
            />

            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div className="sm:col-span-1">
                <label className="block text-[11px] font-bold text-slate-300 mb-1.5">
                  {language === 'ur'
                    ? 'آپ کا نام'
                    : language === 'hi'
                      ? 'आपका नाम'
                      : 'Your Display Name'}
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={80}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreJoinMic((v) => !v)}
                  className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap border ${
                    preJoinMic
                      ? 'bg-emerald-900/60 border-emerald-500/60 text-emerald-200'
                      : 'bg-rose-950/80 border-rose-500/60 text-rose-200'
                  }`}
                >
                  {preJoinMic ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  <span>
                    {preJoinMic
                      ? language === 'ur'
                        ? 'مائیک آن'
                        : language === 'hi'
                          ? 'माइक चालू'
                          : 'Mic On'
                      : language === 'ur'
                        ? 'مائیک بند'
                        : language === 'hi'
                          ? 'माइक बंद'
                          : 'Mic Off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreJoinCam((v) => !v)}
                  className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap border ${
                    preJoinCam
                      ? 'bg-emerald-900/60 border-emerald-500/60 text-emerald-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {preJoinCam ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                  <span>
                    {preJoinCam
                      ? language === 'ur'
                        ? 'کیمرہ آن'
                        : language === 'hi'
                          ? 'कैमरा चालू'
                          : 'Cam On'
                      : language === 'ur'
                        ? 'کیمرہ بند'
                        : language === 'hi'
                          ? 'कैमरा बंद'
                          : 'Cam Off'}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleJoinExisting}
                disabled={joining}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-60 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/60 whitespace-nowrap"
              >
                <Video className="w-4 h-4 shrink-0" />
                <span>
                  {joining
                    ? language === 'ur'
                      ? 'جڑ رہے ہیں...'
                      : language === 'hi'
                        ? 'जुड़ रहे हैं...'
                        : 'Joining...'
                    : language === 'ur'
                      ? '1-ٹچ سے میٹنگ میں جڑیں'
                      : language === 'hi'
                        ? '1-टच से मीटिंग में जुड़ें'
                        : '1-Tap Join Meeting'}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* No Live Meeting Right Now */
        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                <Video className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  {language === 'ur'
                    ? 'کمیٹی گروپ ویڈیو میٹنگ'
                    : language === 'hi'
                      ? 'कमेटी ग्रुप वीडियो मीटिंग'
                      : 'Committee Group Video Meeting'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  {canHostMeeting
                    ? language === 'ur'
                      ? 'آپ صدر یا خزانچی کے طور پر لاگ ان ہیں۔ نیچے سے نئی ویڈیو میٹنگ شروع کریں — ایپ انسٹال کرنے والے تمام افراد کے فون پر فوری نوٹیفکیشن جائے گا۔'
                      : language === 'hi'
                        ? 'आप सदर या ख़ज़ानची के रूप में लॉग इन हैं। नीचे से नई वीडियो मीटिंग शुरू करें — ऐप इंस्टॉल करने वाले सभी फ़ोनों पर तुरंत नोटिफ़िकेशन जाएगा।'
                        : 'You are signed in as Sadar or Khazanchi. Start a live meeting below so every installed user receives an instant notification and joins with 1 tap.'
                    : language === 'ur'
                      ? 'اس وقت کوئی لائیو میٹنگ جاری نہیں ہے۔ جب صدر یا خزانچی میٹنگ شروع کریں گے تو آپ کے فون پر فوراً نوٹیفکیشن و جوائن بینر آ جائے گا۔'
                      : language === 'hi'
                        ? 'इस समय कोई लाइव मीटिंग नहीं चल रही है। जब सदर या ख़ज़ानची मीटिंग शुरू करेंगे, तो आपके फ़ोन पर तुरंत नोटिफ़िकेशन व जॉइन बैनर दिखेगा।'
                        : 'No meeting is live right now. Whenever Sadar or Khazanchi starts a meeting, an instant notification and Live Join Banner will appear on your phone.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleShareInvite()}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedInvite ? <Check className="w-4 h-4 text-emerald-700" /> : <Share2 className="w-4 h-4" />}
              <span>
                {copiedInvite
                  ? language === 'ur'
                    ? 'ایپ لنک کاپی ہوا'
                    : language === 'hi'
                      ? 'ऐप लिंक कॉपी हुआ'
                      : 'App Link Copied'
                  : language === 'ur'
                    ? 'ایپ لنک شیئر کریں'
                    : language === 'hi'
                      ? 'ऐप लिंक शेयर करें'
                      : 'Share App Link'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Start New Meeting Form (Only Sadar & Khazanchi) */}
      {canHostMeeting && (
        <form
          onSubmit={handleHostStartAndJoin}
          className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  {language === 'ur'
                    ? 'نئی ویڈیو میٹنگ شروع کریں (صدر / خزانچی)'
                    : language === 'hi'
                      ? 'नई वीडियो मीटिंग शुरू करें (सदर / ख़ज़ानची)'
                      : 'Start New Group Meeting (Sadar / Khazanchi)'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'ur'
                    ? 'عنوان منتخب کریں یا لکھیں — شروع کرتے ہی فوری ویڈیو آن ہو گی اور سبھی کو نوٹیفکیشن جائے گا'
                    : language === 'hi'
                      ? 'विषय चुनें या लिखें — शुरू करते ही तुरंत वीडियो खुलेगा व सभी को नोटिफ़िकेशन जाएगा'
                      : 'Select a topic or type a title — instant video launch & push alerts to all installed phones'}
                </p>
              </div>
            </div>

            {!activeMeeting && (
              <LobbyPreviewSquare
                stream={previewStream}
                camOn={preJoinCam}
                mirror={facingMode === 'user'}
                language={language}
              />
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {topicPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setNewTitle(preset)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  newTitle === preset
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-slate-50 hover:bg-emerald-50 border-slate-200 text-slate-700'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'ur'
                  ? 'میٹنگ کا عنوان'
                  : language === 'hi'
                    ? 'मीटिंग का विषय'
                    : 'Meeting Title'}
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                maxLength={140}
                placeholder={topicPresets[0]}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'ur'
                  ? 'میزبان کا نام'
                  : language === 'hi'
                    ? 'मेज़बान का नाम'
                    : 'Host Name'}
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {language === 'ur'
                ? 'مختصر ایجنڈا / نوٹ (اختیاری)'
                : language === 'hi'
                  ? 'संक्षिप्त एजेंडा / नोट (वैकल्पिक)'
                  : 'Short Agenda / Note (Optional)'}
            </label>
            <input
              type="text"
              value={newAgenda}
              onChange={(e) => setNewAgenda(e.target.value)}
              maxLength={300}
              placeholder={
                language === 'ur'
                  ? 'مثال: مسجد تعمیرات و ماہانہ حساب پر مشورہ'
                  : language === 'hi'
                    ? 'उदाहरण: मस्जिद निर्माण व मासिक हिसाब पर चर्चा'
                    : 'e.g. Monthly accounts review & construction planning'
              }
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreJoinMic((v) => !v)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border cursor-pointer ${
                  preJoinMic
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-rose-50 border-rose-300 text-rose-800'
                }`}
              >
                {preJoinMic ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                <span>{preJoinMic ? 'Mic On' : 'Mic Off'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPreJoinCam((v) => !v)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border cursor-pointer ${
                  preJoinCam
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                {preJoinCam ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                <span>{preJoinCam ? 'Cam On' : 'Cam Off'}</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={isStarting}
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] disabled:opacity-60 text-white font-black text-sm flex items-center gap-2 cursor-pointer shadow-md whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>
                {isStarting
                  ? language === 'ur'
                    ? 'شروع ہو رہی ہے...'
                    : language === 'hi'
                      ? 'शुरू हो रही है...'
                      : 'Starting...'
                  : language === 'ur'
                    ? 'لائیو ویڈیو میٹنگ شروع کریں'
                    : language === 'hi'
                      ? 'लाइव वीडियो मीटिंग शुरू करें'
                      : 'Start Live Video Meeting'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Past Meetings History */}
      {pastMeetings.length > 0 && (
        <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-slate-900">
            <Clock className="w-4 h-4 text-emerald-700" />
            <h3 className="text-sm sm:text-base font-black">
              {language === 'ur'
                ? 'پچھلی میٹنگز کا ریکارڈ'
                : language === 'hi'
                  ? 'पिछली मीटिंग्स का रिकॉर्ड'
                  : 'Recent Meetings History'}
            </h3>
          </div>

          <div className="divide-y divide-slate-100">
            {pastMeetings.map((m) => (
              <div key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{m.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {m.hostName} ({getRoleLabel(m.hostRole, language)})
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">
                      {new Date(m.startedAt).toLocaleDateString()}
                    </span>
                  </p>
                </div>
                {m.endedAt && (
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {formatDuration(m.startedAt, new Date(m.endedAt).getTime())}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
