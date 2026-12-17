import { useCallback, useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirestoreQuotaExhausted, sanitizeForFirestore } from '../lib/firebase';
import { realtimeClient } from '../lib/realtimeClient';
import {
  MeetingChatMessage,
  MeetingHostRole,
  MeetingParticipant,
  MeetingSignal,
  VideoMeeting,
} from '../types';

const DEFAULT_ICE_SERVERS: RTCIceServer[] = [
  {
    urls: [
      'stun:stun.l.google.com:19302',
      'stun:stun1.l.google.com:19302',
      'stun:stun2.l.google.com:19302',
      'stun:stun.cloudflare.com:3478',
    ],
  },
  {
    urls: [
      'turn:openrelay.metered.ca:80',
      'turn:openrelay.metered.ca:80?transport=tcp',
      'turn:openrelay.metered.ca:443',
      'turn:openrelay.metered.ca:443?transport=tcp',
      'turns:openrelay.metered.ca:443?transport=tcp',
    ],
    username: 'openrelayproject',
    credential: 'openrelayproject',
  },
];

function buildRtcConfig(iceServers: RTCIceServer[] = DEFAULT_ICE_SERVERS): RTCConfiguration {
  return {
    iceServers: iceServers.length > 0 ? iceServers : DEFAULT_ICE_SERVERS,
    bundlePolicy: 'max-bundle',
    rtcpMuxPolicy: 'require',
    iceCandidatePoolSize: 10,
  };
}

const STALE_PARTICIPANT_MS = 50_000;
const MAX_DIAGNOSTIC_LOGS = 200;

export type NetworkQualityTier = 'high' | 'medium' | 'low';
export type DiagnosticCategory = 'ice' | 'state' | 'media';
export type DiagnosticLevel = 'info' | 'warn' | 'error';

export interface WebRtcDiagnosticLog {
  id: string;
  ts: number;
  category: DiagnosticCategory;
  level: DiagnosticLevel;
  peerId: string;
  message: string;
  detail?: string;
}

export interface PeerStreamTrackSnapshot {
  present: boolean;
  readyState: MediaStreamTrackState | 'none';
  enabled: boolean;
  muted: boolean;
  label?: string;
}

export interface PeerDiagnosticSnapshot {
  peerId: string;
  signalingState: RTCSignalingState | 'closed';
  iceGatheringState: RTCIceGatheringState;
  iceConnectionState: RTCIceConnectionState;
  connectionState: RTCPeerConnectionState;
  selectedCandidatePair: string | null;
  remoteAudio: PeerStreamTrackSnapshot;
  remoteVideo: PeerStreamTrackSnapshot;
  localAudioDirection: string;
  localVideoDirection: string;
  qualityTier: NetworkQualityTier;
  iceRestartCount: number;
}

function summarizeIceCandidate(cand: RTCIceCandidate | RTCIceCandidateInit): {
  candType: string;
  summary: string;
} {
  const raw = String((cand as RTCIceCandidate).candidate || '');
  const typeMatch = raw.match(/\btyp\s+(host|srflx|prflx|relay)\b/i);
  const candType =
    (cand as unknown as { type?: string }).type || (typeMatch ? typeMatch[1].toLowerCase() : 'unknown');
  const protoMatch = raw.match(/^\S+\s+\d+\s+(udp|tcp)\s+/i);
  const proto =
    (cand as unknown as { protocol?: string }).protocol ||
    (protoMatch ? protoMatch[1].toLowerCase() : 'udp');
  const addrMatch = raw.match(/\s(\d{1,3}(?:\.\d{1,3}){3}|[a-f0-9:]+)\s(\d+)\s+typ\b/i);
  const address = (cand as unknown as { address?: string }).address || (addrMatch ? addrMatch[1] : '');
  const port = (cand as unknown as { port?: number }).port || (addrMatch ? addrMatch[2] : '');
  const loc = address ? `${address}${port ? `:${port}` : ''}` : '';
  return {
    candType,
    summary: `${candType} (${proto})${loc ? ` ${loc}` : ''}`.trim(),
  };
}

function readTrackSnapshot(track: MediaStreamTrack | undefined | null): PeerStreamTrackSnapshot {
  if (!track) {
    return { present: false, readyState: 'none', enabled: false, muted: true };
  }
  return {
    present: true,
    readyState: track.readyState,
    enabled: track.enabled,
    muted: track.muted,
    label: track.label || undefined,
  };
}

interface PeerRuntime {
  pc: RTCPeerConnection;
  dataChannel: RTCDataChannel | null;
  makingOffer: boolean;
  ignoreOffer: boolean;
  isSettingRemoteAnswerPending: boolean;
  pendingRenegotiation: boolean;
  pendingIce: RTCIceCandidateInit[];
  safetyOfferTimer: number | null;
  iceRestartTimer: number | null;
  iceRestartCount: number;
  signalChain: Promise<void>;
  qualityTier: NetworkQualityTier;
  prevAudioEnergy: number;
  prevAudioSamples: number;
}

function classifyMediaError(err: unknown): string {
  if (typeof window !== 'undefined' && window.isSecureContext === false) {
    return 'insecure_context';
  }
  const name =
    err && typeof err === 'object' && 'name' in err ? String((err as { name?: unknown }).name || '') : '';
  const msg =
    err && typeof err === 'object' && 'message' in err
      ? String((err as { message?: unknown }).message || '')
      : String(err || '');

  if (
    name === 'NotReadableError' ||
    name === 'TrackStartError' ||
    name === 'AbortError' ||
    /in use|busy|could not start/i.test(msg)
  ) {
    return 'hardware_busy';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || /not found|no device/i.test(msg)) {
    return 'device_not_found';
  }
  if (name === 'SecurityError' || /secure context|https/i.test(msg)) {
    return 'insecure_context';
  }
  return 'listen_only_permission';
}

async function checkMediaPermissionAlreadyGranted(
  wantMic: boolean,
  wantCam: boolean
): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
    return false;
  }
  try {
    const checks: Promise<PermissionStatus>[] = [];
    if (wantMic) {
      checks.push(navigator.permissions.query({ name: 'microphone' as PermissionName }));
    }
    if (wantCam) {
      checks.push(navigator.permissions.query({ name: 'camera' as PermissionName }));
    }
    if (checks.length === 0) return true;
    const results = await Promise.all(checks);
    return results.every((r) => r.state === 'granted');
  } catch {
    return false;
  }
}

export interface UseVideoMeetingOptions {
  meeting: VideoMeeting | null;
  peerId: string;
  role: MeetingHostRole;
  canModerate: boolean;
  onRemoteEnded?: () => void;
}

export function unlockMeetingAudio(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 450);
  } catch {
    // ignore audio unlock errors
  }
}

export function useVideoMeeting({
  meeting,
  peerId,
  role,
  canModerate,
  onRemoteEnded,
}: UseVideoMeetingOptions) {
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);
  const [hostMuteNotice, setHostMuteNotice] = useState<string | null>(null);
  const [connectionMode, setConnectionMode] = useState<'connecting' | 'ws' | 'firestore'>('connecting');
  const [networkQuality, setNetworkQuality] = useState<NetworkQualityTier>('high');
  const [latencyMs, setLatencyMs] = useState<number | null>(() => realtimeClient.getLatencyMs());

  const [previewStream, setPreviewStream] = useState<MediaStream | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  const [participants, setParticipants] = useState<MeetingParticipant[]>([]);
  const [messages, setMessages] = useState<MeetingChatMessage[]>([]);
  const [speakingPeers, setSpeakingPeers] = useState<Record<string, boolean>>({});

  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [micBusy, setMicBusy] = useState(false);
  const [camBusy, setCamBusy] = useState(false);
  const [mediaRetrying, setMediaRetrying] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [muteAllActive, setMuteAllActive] = useState(false);
  const [diagnosticLogs, setDiagnosticLogs] = useState<WebRtcDiagnosticLog[]>([]);
  const [peerDiagnostics, setPeerDiagnostics] = useState<PeerDiagnosticSnapshot[]>([]);
  const [iceServerUrls, setIceServerUrls] = useState<string[]>(() =>
    DEFAULT_ICE_SERVERS.flatMap((s) => (Array.isArray(s.urls) ? s.urls : [s.urls]))
  );

  const rtcConfigRef = useRef<RTCConfiguration>(buildRtcConfig());
  const iceFetchedAtRef = useRef<number>(0);

  const wsConnectedRef = useRef(realtimeClient.isConnected());
  const previewStreamRef = useRef<MediaStream | null>(null);
  const warmMediaPromiseRef = useRef<Promise<MediaStream | null> | null>(null);
  const mediaRequestQueueRef = useRef<Promise<unknown>>(Promise.resolve());
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamsRef = useRef<Map<string, MediaStream>>(new Map());
  const peersRef = useRef<Map<string, PeerRuntime>>(new Map());
  const selectedPairsRef = useRef<Map<string, string>>(new Map());
  const diagSnapshotSigRef = useRef<string>('');
  const seenSignalsRef = useRef<Set<string>>(new Set());
  const joinedRef = useRef(false);
  const meetingIdRef = useRef<string | null>(null);
  const myNameRef = useRef<string>('Member');
  const myMicRef = useRef(true);
  const myCamRef = useRef(true);
  const myHandRef = useRef(false);
  const micBusyRef = useRef(false);
  const camBusyRef = useRef(false);
  const mediaRetryBusyRef = useRef(false);
  const selfUnmutedAtRef = useRef(0);
  const facingModeRef = useRef<'user' | 'environment'>('user');
  const prevSpeakingRef = useRef<Record<string, boolean>>({});
  const onRemoteEndedRef = useRef(onRemoteEnded);
  onRemoteEndedRef.current = onRemoteEnded;

  const pushDiagnosticLog = useCallback(
    (
      category: DiagnosticCategory,
      level: DiagnosticLevel,
      targetPeerId: string,
      message: string,
      detail?: string
    ) => {
      if (!canModerate) return;
      const entry: WebRtcDiagnosticLog = {
        id: `d_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        ts: Date.now(),
        category,
        level,
        peerId: targetPeerId,
        message,
        ...(detail ? { detail } : {}),
      };
      setDiagnosticLogs((prev) => {
        const next = [entry, ...prev];
        return next.length > MAX_DIAGNOSTIC_LOGS ? next.slice(0, MAX_DIAGNOSTIC_LOGS) : next;
      });
    },
    [canModerate]
  );

  const clearDiagnosticLogs = useCallback(() => {
    setDiagnosticLogs([]);
  }, []);

  const syncPeerDiagnostics = useCallback(() => {
    if (!canModerate) return;
    const snapshots: PeerDiagnosticSnapshot[] = [];
    for (const [remotePeerId, runtime] of peersRef.current.entries()) {
      const { pc } = runtime;
      const rStream = remoteStreamsRef.current.get(remotePeerId) || null;
      const audioTrack = rStream?.getAudioTracks()[0] || null;
      const videoTrack = rStream?.getVideoTracks()[0] || null;

      let localAudioDirection = 'none';
      let localVideoDirection = 'none';
      try {
        for (const t of pc.getTransceivers()) {
          const kind = t.sender?.track?.kind || t.receiver?.track?.kind;
          const dir = t.currentDirection || t.direction;
          if (kind === 'audio') {
            localAudioDirection = `${dir}${t.sender?.track ? ` (${t.sender.track.readyState})` : ' (empty)'}`;
          } else if (kind === 'video') {
            localVideoDirection = `${dir}${t.sender?.track ? ` (${t.sender.track.readyState})` : ' (empty)'}`;
          }
        }
      } catch {}

      snapshots.push({
        peerId: remotePeerId,
        signalingState: pc.signalingState,
        iceGatheringState: pc.iceGatheringState,
        iceConnectionState: pc.iceConnectionState,
        connectionState: pc.connectionState,
        selectedCandidatePair: selectedPairsRef.current.get(remotePeerId) || null,
        remoteAudio: readTrackSnapshot(audioTrack),
        remoteVideo: readTrackSnapshot(videoTrack),
        localAudioDirection,
        localVideoDirection,
        qualityTier: runtime.qualityTier,
        iceRestartCount: runtime.iceRestartCount,
      });
    }

    const sig = JSON.stringify(snapshots);
    if (sig !== diagSnapshotSigRef.current) {
      diagSnapshotSigRef.current = sig;
      setPeerDiagnostics(snapshots);
    }
  }, [canModerate]);

  const refreshIceConfig = useCallback(async (timeoutMs = 700): Promise<void> => {
    const now = Date.now();
    if (now - iceFetchedAtRef.current < 120_000) return;
    const controller = new AbortController();
    const tid = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetch('/api/meeting/ice-config', {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!resp.ok) return;
      const data = (await resp.json()) as { iceServers?: RTCIceServer[] };
      if (Array.isArray(data?.iceServers) && data.iceServers.length > 0) {
        rtcConfigRef.current = buildRtcConfig(data.iceServers);
        iceFetchedAtRef.current = Date.now();
        setIceServerUrls(
          data.iceServers.flatMap((s) => (Array.isArray(s.urls) ? s.urls : [s.urls]))
        );
      }
    } catch {
      // keep existing STUN/TURN defaults
    } finally {
      window.clearTimeout(tid);
    }
  }, []);

  useEffect(() => {
    void refreshIceConfig(1200);
  }, [refreshIceConfig]);

  const stopHardwareTracks = useCallback((stream: MediaStream | null) => {
    if (!stream) return;
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {}
    });
  }, []);

  const stopLobbyPreview = useCallback(() => {
    if (previewStreamRef.current) {
      stopHardwareTracks(previewStreamRef.current);
      previewStreamRef.current = null;
      setPreviewStream(null);
    }
  }, [stopHardwareTracks]);

  const closeAllPeerConnections = useCallback(() => {
    for (const runtime of peersRef.current.values()) {
      if (runtime.safetyOfferTimer) window.clearTimeout(runtime.safetyOfferTimer);
      if (runtime.iceRestartTimer) window.clearTimeout(runtime.iceRestartTimer);
      try {
        runtime.dataChannel?.close();
      } catch {}
      try {
        runtime.pc.close();
      } catch {}
    }
    peersRef.current.clear();
    remoteStreamsRef.current.clear();
    setRemoteStreams({});
  }, []);

  const enqueueSignalTask = useCallback(
    (runtime: PeerRuntime, task: () => Promise<void>) => {
      runtime.signalChain = runtime.signalChain.then(async () => {
        if (runtime.pc.signalingState === 'closed') return;
        try {
          await task();
        } catch (err) {
          console.warn('WebRTC serialized signaling warning:', err);
        }
      });
      return runtime.signalChain;
    },
    []
  );

  const applyPeerSenderParameters = useCallback(
    async (pc: RTCPeerConnection, peerCount: number, tier: NetworkQualityTier) => {
      let targetBitrate = peerCount >= 6 ? 180_000 : peerCount >= 4 ? 280_000 : 580_000;
      let targetFps = peerCount >= 6 ? 18 : 24;
      let scaleDownBy = 1.0;

      if (tier === 'medium') {
        targetBitrate = Math.min(targetBitrate, 280_000);
        targetFps = Math.min(targetFps, 20);
        scaleDownBy = 1.35;
      } else if (tier === 'low') {
        targetBitrate = Math.min(targetBitrate, 130_000);
        targetFps = 15;
        scaleDownBy = 2.0;
      }

      for (const sender of pc.getSenders()) {
        if (!sender.track) continue;
        try {
          const params = sender.getParameters();
          if (!params.encodings || params.encodings.length === 0) {
            params.encodings = [{}];
          }
          if (sender.track.kind === 'audio') {
            (params.encodings[0] as RTCRtpEncodingParameters & { priority?: string; networkPriority?: string }).priority = 'high';
            (params.encodings[0] as RTCRtpEncodingParameters & { priority?: string; networkPriority?: string }).networkPriority = 'high';
            params.encodings[0].maxBitrate = tier === 'low' ? 28_000 : 48_000;
          } else if (sender.track.kind === 'video') {
            (params.encodings[0] as RTCRtpEncodingParameters & { priority?: string; networkPriority?: string }).priority = 'medium';
            (params.encodings[0] as RTCRtpEncodingParameters & { priority?: string; networkPriority?: string }).networkPriority = 'low';
            params.encodings[0].maxBitrate = targetBitrate;
            params.encodings[0].maxFramerate = targetFps;
            params.encodings[0].scaleResolutionDownBy = scaleDownBy;
            (params as RTCRtpSendParameters & { degradationPreference?: string }).degradationPreference =
              'maintain-framerate';
          }
          await sender.setParameters(params);
        } catch {
          // Older mobile WebViews ignore partial RTCRtpEncodingParameters gracefully
        }
      }
    },
    []
  );

  const retuneAllPeers = useCallback(() => {
    const count = Math.max(1, peersRef.current.size);
    for (const runtime of peersRef.current.values()) {
      void applyPeerSenderParameters(runtime.pc, count, runtime.qualityTier);
    }
  }, [applyPeerSenderParameters]);

  const sendDataChannelBroadcast = useCallback((payload: Record<string, unknown>) => {
    const serialized = JSON.stringify(payload);
    for (const runtime of peersRef.current.values()) {
      const dc = runtime.dataChannel;
      if (dc && dc.readyState === 'open') {
        try {
          dc.send(serialized);
        } catch {}
      }
    }
  }, []);

  const syncLocalParticipantFirestore = useCallback(
    async (mId: string, overrides?: Partial<MeetingParticipant>) => {
      if (!mId || !peerId) return;
      try {
        const payload: MeetingParticipant = sanitizeForFirestore({
          peerId,
          name: myNameRef.current.slice(0, 100) || 'Member',
          role,
          micEnabled: overrides?.micEnabled ?? myMicRef.current,
          camEnabled: overrides?.camEnabled ?? myCamRef.current,
          handRaised: overrides?.handRaised ?? myHandRef.current,
          hostMuted: overrides?.hostMuted ?? false,
          joinedAt: overrides?.joinedAt || new Date().toISOString(),
          lastPingAt: Date.now(),
        }) as MeetingParticipant;
        await setDoc(doc(db, 'video_meetings', mId, 'participants', peerId), payload, {
          merge: true,
        });
      } catch {}
    },
    [peerId, role]
  );

  const sendSignal = useCallback(
    async (
      mId: string,
      toPeerId: string,
      type: 'offer' | 'answer' | 'ice',
      payloadObj: unknown
    ) => {
      const serialized = JSON.stringify(payloadObj);
      const sentViaWs = realtimeClient.send({
        type: `rtc:${type}`,
        meetingId: mId,
        toPeerId,
        payload: serialized,
      });
      if (sentViaWs) return;

      // Firestore WebRTC signaling fallback when WebSocket is disconnected
      try {
        const sigId = `sig_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const docPayload: MeetingSignal = {
          id: sigId,
          fromPeerId: peerId,
          toPeerId,
          type,
          payload: serialized.slice(0, 49000),
          createdAt: new Date().toISOString(),
        };
        await setDoc(doc(db, 'video_meetings', mId, 'signals', sigId), docPayload);
      } catch {}
    },
    [peerId]
  );

  const negotiateOfferWithPeer = useCallback(
    (
      mId: string,
      remotePeerId: string,
      runtime: PeerRuntime,
      options?: { iceRestart?: boolean; force?: boolean }
    ) => {
      return enqueueSignalTask(runtime, async () => {
        const { pc } = runtime;
        if (!joinedRef.current || pc.signalingState === 'closed') {
          return;
        }
        if (pc.signalingState !== 'stable' || runtime.makingOffer) {
          if (options?.force || options?.iceRestart) {
            runtime.pendingRenegotiation = true;
          }
          return;
        }
        if (!options?.force && !options?.iceRestart && !pc.remoteDescription && peerId < remotePeerId) {
          return;
        }
        try {
          runtime.pendingRenegotiation = false;
          runtime.makingOffer = true;
          const offer = await pc.createOffer(
            options?.iceRestart ? { iceRestart: true } : undefined
          );
          if (pc.signalingState !== 'stable') {
            if (options?.force || options?.iceRestart) {
              runtime.pendingRenegotiation = true;
            }
            return;
          }
          await pc.setLocalDescription(offer);
          if (pc.localDescription) {
            await sendSignal(mId, remotePeerId, 'offer', pc.localDescription.toJSON());
            pushDiagnosticLog(
              'state',
              options?.iceRestart ? 'warn' : 'info',
              remotePeerId,
              options?.iceRestart ? 'Sent ICE-restart SDP offer' : 'Sent SDP offer'
            );
            syncPeerDiagnostics();
          }
        } catch (err) {
          pushDiagnosticLog(
            'state',
            'error',
            remotePeerId,
            'Failed to create/send SDP offer',
            err instanceof Error ? err.message : String(err)
          );
        } finally {
          runtime.makingOffer = false;
        }
      });
    },
    [enqueueSignalTask, peerId, pushDiagnosticLog, sendSignal, syncPeerDiagnostics]
  );

  const ensureBidirectionalTransceiversAndTracks = useCallback(
    async (pc: RTCPeerConnection, stream: MediaStream | null): Promise<boolean> => {
      let needsRenegotiation = false;
      const transceivers = pc.getTransceivers();

      const findTransceiver = (kind: 'audio' | 'video') =>
        transceivers.find(
          (t) =>
            t.currentDirection !== 'stopped' &&
            t.direction !== 'stopped' &&
            (t.sender?.track?.kind === kind || t.receiver?.track?.kind === kind)
        );

      const bindSenderStream = (sender: RTCRtpSender, mediaStream: MediaStream | null) => {
        if (!mediaStream) return;
        const senderWithSetStreams = sender as RTCRtpSender & {
          setStreams?: (...streams: MediaStream[]) => void;
        };
        try {
          senderWithSetStreams.setStreams?.(mediaStream);
        } catch {
          // Older browsers without RTCRtpSender.setStreams fall back cleanly to track-level delivery
        }
      };

      const audioTrack = stream?.getAudioTracks().find((t) => t.readyState === 'live') || null;
      const videoTrack = stream?.getVideoTracks().find((t) => t.readyState === 'live') || null;

      const audioTransceiver = findTransceiver('audio');
      if (audioTransceiver) {
        if (audioTransceiver.direction !== 'sendrecv') {
          audioTransceiver.direction = 'sendrecv';
          needsRenegotiation = true;
        }
        if (audioTrack && audioTransceiver.sender.track !== audioTrack) {
          const hadLiveTrack = Boolean(
            audioTransceiver.sender.track && audioTransceiver.sender.track.readyState === 'live'
          );
          await audioTransceiver.sender.replaceTrack(audioTrack).catch(() => {});
          bindSenderStream(audioTransceiver.sender, stream);
          if (
            !hadLiveTrack ||
            (pc.remoteDescription &&
              audioTransceiver.currentDirection !== 'sendrecv' &&
              audioTransceiver.currentDirection !== 'sendonly')
          ) {
            needsRenegotiation = true;
          }
        }
      } else if (audioTrack && stream) {
        try {
          pc.addTrack(audioTrack, stream);
          needsRenegotiation = true;
        } catch {}
      } else {
        try {
          pc.addTransceiver('audio', { direction: 'sendrecv' });
          needsRenegotiation = true;
        } catch {}
      }

      const videoTransceiver = findTransceiver('video');
      if (videoTransceiver) {
        if (videoTransceiver.direction !== 'sendrecv') {
          videoTransceiver.direction = 'sendrecv';
          needsRenegotiation = true;
        }
        if (videoTrack && videoTransceiver.sender.track !== videoTrack) {
          const hadLiveTrack = Boolean(
            videoTransceiver.sender.track && videoTransceiver.sender.track.readyState === 'live'
          );
          await videoTransceiver.sender.replaceTrack(videoTrack).catch(() => {});
          bindSenderStream(videoTransceiver.sender, stream);
          if (
            !hadLiveTrack ||
            (pc.remoteDescription &&
              videoTransceiver.currentDirection !== 'sendrecv' &&
              videoTransceiver.currentDirection !== 'sendonly')
          ) {
            needsRenegotiation = true;
          }
        }
      } else if (videoTrack && stream) {
        try {
          pc.addTrack(videoTrack, stream);
          needsRenegotiation = true;
        } catch {}
      } else {
        try {
          pc.addTransceiver('video', { direction: 'sendrecv' });
          needsRenegotiation = true;
        } catch {}
      }

      return needsRenegotiation;
    },
    []
  );

  const attachTracksToAllPeers = useCallback(
    async (stream: MediaStream) => {
      const mId = meetingIdRef.current;
      for (const [remotePeerId, runtime] of peersRef.current.entries()) {
        if (runtime.pc.signalingState === 'closed') continue;
        const needsRenegotiation = await ensureBidirectionalTransceiversAndTracks(runtime.pc, stream);
        if (needsRenegotiation && mId && runtime.pc.remoteDescription) {
          void negotiateOfferWithPeer(mId, remotePeerId, runtime, { force: true });
        }
      }
      retuneAllPeers();
    },
    [ensureBidirectionalTransceiversAndTracks, negotiateOfferWithPeer, retuneAllPeers]
  );

  const wireDataChannel = useCallback(
    (runtime: PeerRuntime, remotePeerId: string, channel: RTCDataChannel) => {
      runtime.dataChannel = channel;
      channel.onmessage = (ev) => {
        try {
          const data = JSON.parse(String(ev.data || ''));
          if (!data || typeof data.type !== 'string') return;
          if (data.type === 'peer:media') {
            setParticipants((prev) => {
              const target = prev.find((p) => p.peerId === remotePeerId);
              if (!target) return prev;
              const nextMic = Boolean(data.micEnabled);
              const nextCam = Boolean(data.camEnabled);
              const nextHand = Boolean(data.handRaised);
              if (
                target.micEnabled === nextMic &&
                target.camEnabled === nextCam &&
                target.handRaised === nextHand
              ) {
                return prev;
              }
              return prev.map((p) =>
                p.peerId === remotePeerId
                  ? { ...p, micEnabled: nextMic, camEnabled: nextCam, handRaised: nextHand }
                  : p
              );
            });
          } else if (data.type === 'chat:message' && data.message?.id) {
            const chatMsg = data.message as MeetingChatMessage;
            setMessages((prev) =>
              prev.some((m) => m.id === chatMsg.id)
                ? prev
                : [...prev, chatMsg].sort(
                    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
                  )
            );
          }
        } catch {}
      };
      channel.onopen = () => {
        try {
          channel.send(
            JSON.stringify({
              type: 'peer:media',
              micEnabled: myMicRef.current,
              camEnabled: myCamRef.current,
              handRaised: myHandRef.current,
            })
          );
        } catch {}
      };
    },
    []
  );

  const publishRemoteStreamSnapshot = useCallback(
    (remotePeerId: string, persistent: MediaStream) => {
      const liveTracks = persistent.getTracks().filter((t) => t.readyState !== 'ended');
      const snapshot = new MediaStream(liveTracks);
      setRemoteStreams((prev) => ({
        ...prev,
        [remotePeerId]: snapshot,
      }));
      syncPeerDiagnostics();
    },
    [syncPeerDiagnostics]
  );

  const ensurePeerConnection = useCallback(
    (mId: string, remotePeerId: string): PeerRuntime => {
      const existing = peersRef.current.get(remotePeerId);
      if (existing && existing.pc.signalingState !== 'closed') return existing;

      const pc = new RTCPeerConnection(rtcConfigRef.current);
      const runtime: PeerRuntime = {
        pc,
        dataChannel: null,
        makingOffer: false,
        ignoreOffer: false,
        isSettingRemoteAnswerPending: false,
        pendingRenegotiation: false,
        pendingIce: [],
        safetyOfferTimer: null,
        iceRestartTimer: null,
        iceRestartCount: 0,
        signalChain: Promise.resolve(),
        qualityTier: 'high',
        prevAudioEnergy: 0,
        prevAudioSamples: 0,
      };
      peersRef.current.set(remotePeerId, runtime);

      const isInitiator = peerId > remotePeerId;
      if (isInitiator) {
        try {
          const dc = pc.createDataChannel('mosque-rt', { ordered: true });
          wireDataChannel(runtime, remotePeerId, dc);
        } catch {}
      } else {
        pc.ondatachannel = (event) => {
          wireDataChannel(runtime, remotePeerId, event.channel);
        };
      }

      const stream = localStreamRef.current;
      const liveAudio = stream?.getAudioTracks().find((t) => t.readyState === 'live') || null;
      const liveVideo = stream?.getVideoTracks().find((t) => t.readyState === 'live') || null;

      if (liveAudio && stream) {
        try {
          pc.addTrack(liveAudio, stream);
        } catch {}
      } else {
        try {
          pc.addTransceiver('audio', { direction: 'sendrecv' });
        } catch {}
      }

      if (liveVideo && stream) {
        try {
          pc.addTrack(liveVideo, stream);
        } catch {}
      } else {
        try {
          pc.addTransceiver('video', { direction: 'sendrecv' });
        } catch {}
      }

      pushDiagnosticLog(
        'state',
        'info',
        remotePeerId,
        `PeerConnection initialized (${isInitiator ? 'initiator' : 'responder'})`,
        `audio=${Boolean(liveAudio)}, video=${Boolean(liveVideo)}`
      );
      syncPeerDiagnostics();

      void applyPeerSenderParameters(pc, Math.max(1, peersRef.current.size), runtime.qualityTier);

      if (isInitiator) {
        void negotiateOfferWithPeer(mId, remotePeerId, runtime);
      } else {
        runtime.safetyOfferTimer = window.setTimeout(() => {
          if (!pc.remoteDescription && pc.signalingState === 'stable') {
            void negotiateOfferWithPeer(mId, remotePeerId, runtime, { force: true });
          }
        }, 700);
      }

      pc.onicegatheringstatechange = () => {
        pushDiagnosticLog(
          'ice',
          'info',
          remotePeerId,
          `ICE gathering: ${pc.iceGatheringState}`
        );
        syncPeerDiagnostics();
      };

      pc.onsignalingstatechange = () => {
        pushDiagnosticLog(
          'state',
          'info',
          remotePeerId,
          `Signaling state: ${pc.signalingState}`
        );
        syncPeerDiagnostics();
        if (pc.signalingState === 'stable' && runtime.pendingRenegotiation && joinedRef.current) {
          runtime.pendingRenegotiation = false;
          void negotiateOfferWithPeer(mId, remotePeerId, runtime, { force: true });
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          const parsed = summarizeIceCandidate(event.candidate);
          pushDiagnosticLog(
            'ice',
            'info',
            remotePeerId,
            `Local candidate: ${parsed.summary}`
          );
          void sendSignal(mId, remotePeerId, 'ice', event.candidate.toJSON());
        } else {
          pushDiagnosticLog('ice', 'info', remotePeerId, 'Local ICE candidate gathering complete');
        }
      };

      pc.ontrack = (event) => {
        let persistent = remoteStreamsRef.current.get(remotePeerId);
        if (!persistent) {
          persistent = new MediaStream();
          remoteStreamsRef.current.set(remotePeerId, persistent);
        }

        // Remove ended tracks before adding fresh incoming tracks
        persistent.getTracks().forEach((existingTrack) => {
          if (existingTrack.readyState === 'ended') {
            try {
              persistent!.removeTrack(existingTrack);
            } catch {}
          }
        });

        const addUniqueTrack = (track: MediaStreamTrack) => {
          if (track.readyState === 'ended') return;
          // Replace any older track of same kind if a new track id arrived after renegotiation
          const sameKindOld = persistent!
            .getTracks()
            .filter((t) => t.kind === track.kind && t.id !== track.id);
          sameKindOld.forEach((oldTrack) => {
            try {
              persistent!.removeTrack(oldTrack);
            } catch {}
          });
          if (!persistent!.getTracks().some((t) => t.id === track.id)) {
            persistent!.addTrack(track);
            pushDiagnosticLog(
              'media',
              'info',
              remotePeerId,
              `Remote ${track.kind} track received (${track.readyState})`,
              `muted=${track.muted}, id=${track.id.slice(0, 8)}`
            );
          }
          track.onunmute = () => {
            pushDiagnosticLog('media', 'info', remotePeerId, `Remote ${track.kind} track unmuted`);
            publishRemoteStreamSnapshot(remotePeerId, persistent!);
          };
          track.onmute = () => {
            pushDiagnosticLog('media', 'warn', remotePeerId, `Remote ${track.kind} track muted`);
            publishRemoteStreamSnapshot(remotePeerId, persistent!);
          };
          track.onended = () => {
            pushDiagnosticLog('media', 'warn', remotePeerId, `Remote ${track.kind} track ended`);
            try {
              persistent!.removeTrack(track);
            } catch {}
            publishRemoteStreamSnapshot(remotePeerId, persistent!);
          };
        };

        const incomingStream = event.streams?.[0];
        if (incomingStream) {
          incomingStream.getTracks().forEach(addUniqueTrack);
        }
        addUniqueTrack(event.track);

        publishRemoteStreamSnapshot(remotePeerId, persistent);
      };

      pc.onnegotiationneeded = () => {
        if (!pc.remoteDescription) return;
        pushDiagnosticLog('state', 'info', remotePeerId, 'Renegotiation needed triggered');
        void negotiateOfferWithPeer(mId, remotePeerId, runtime, { force: true });
      };

      const scheduleIceRecovery = (immediate: boolean) => {
        if (!joinedRef.current || pc.signalingState === 'closed') return;
        if (runtime.iceRestartCount >= 3) return;
        if (runtime.iceRestartTimer) {
          window.clearTimeout(runtime.iceRestartTimer);
        }
        runtime.iceRestartTimer = window.setTimeout(
          () => {
            runtime.iceRestartTimer = null;
            if (!joinedRef.current || pc.signalingState === 'closed') return;
            const iceState = pc.iceConnectionState;
            const connState = pc.connectionState;
            if (
              iceState === 'connected' ||
              iceState === 'completed' ||
              connState === 'connected'
            ) {
              return;
            }
            runtime.iceRestartCount += 1;
            pushDiagnosticLog(
              'ice',
              'warn',
              remotePeerId,
              `Auto ICE restart attempt #${runtime.iceRestartCount}`
            );
            try {
              pc.restartIce();
            } catch {}
            void negotiateOfferWithPeer(mId, remotePeerId, runtime, {
              iceRestart: true,
              force: true,
            });
          },
          immediate ? 250 : 3500
        );
      };

      pc.oniceconnectionstatechange = () => {
        const state = pc.iceConnectionState;
        const level: DiagnosticLevel =
          state === 'failed'
            ? 'error'
            : state === 'disconnected'
              ? 'warn'
              : 'info';
        pushDiagnosticLog('ice', level, remotePeerId, `ICE connection: ${state}`);
        syncPeerDiagnostics();
        if (state === 'connected' || state === 'completed') {
          runtime.iceRestartCount = 0;
          if (runtime.iceRestartTimer) {
            window.clearTimeout(runtime.iceRestartTimer);
            runtime.iceRestartTimer = null;
          }
        } else if (state === 'disconnected') {
          scheduleIceRecovery(false);
        } else if (state === 'failed') {
          scheduleIceRecovery(true);
        }
      };

      pc.onconnectionstatechange = () => {
        const state = pc.connectionState;
        const level: DiagnosticLevel =
          state === 'failed'
            ? 'error'
            : state === 'disconnected'
              ? 'warn'
              : 'info';
        pushDiagnosticLog('state', level, remotePeerId, `Peer connection: ${state}`);
        syncPeerDiagnostics();
        if (state === 'connected') {
          runtime.iceRestartCount = 0;
          if (runtime.iceRestartTimer) {
            window.clearTimeout(runtime.iceRestartTimer);
            runtime.iceRestartTimer = null;
          }
        } else if (state === 'failed') {
          scheduleIceRecovery(true);
        } else if (state === 'closed') {
          if (runtime.safetyOfferTimer) window.clearTimeout(runtime.safetyOfferTimer);
          if (runtime.iceRestartTimer) window.clearTimeout(runtime.iceRestartTimer);
          peersRef.current.delete(remotePeerId);
          remoteStreamsRef.current.delete(remotePeerId);
          selectedPairsRef.current.delete(remotePeerId);
          setRemoteStreams((prev) => {
            if (!(remotePeerId in prev)) return prev;
            const next = { ...prev };
            delete next[remotePeerId];
            return next;
          });
          syncPeerDiagnostics();
          retuneAllPeers();
        }
      };

      retuneAllPeers();
      return runtime;
    },
    [
      applyPeerSenderParameters,
      negotiateOfferWithPeer,
      peerId,
      publishRemoteStreamSnapshot,
      pushDiagnosticLog,
      retuneAllPeers,
      sendSignal,
      syncPeerDiagnostics,
      wireDataChannel,
    ]
  );

  const removePeerRuntime = useCallback(
    (remotePeerId: string) => {
      const runtime = peersRef.current.get(remotePeerId);
      if (runtime) {
        if (runtime.safetyOfferTimer) window.clearTimeout(runtime.safetyOfferTimer);
        if (runtime.iceRestartTimer) window.clearTimeout(runtime.iceRestartTimer);
        try {
          runtime.dataChannel?.close();
        } catch {}
        try {
          runtime.pc.close();
        } catch {}
        peersRef.current.delete(remotePeerId);
      }
      remoteStreamsRef.current.delete(remotePeerId);
      selectedPairsRef.current.delete(remotePeerId);
      setRemoteStreams((prev) => {
        if (!(remotePeerId in prev)) return prev;
        const next = { ...prev };
        delete next[remotePeerId];
        return next;
      });
      pushDiagnosticLog('state', 'warn', remotePeerId, 'Peer left & connection closed');
      syncPeerDiagnostics();
      retuneAllPeers();
    },
    [pushDiagnosticLog, retuneAllPeers, syncPeerDiagnostics]
  );

  const handleIncomingSignal = useCallback(
    (mId: string, fromPeerId: string, type: 'offer' | 'answer' | 'ice', rawPayload: string) => {
      if (!fromPeerId || fromPeerId === peerId || !joinedRef.current) return Promise.resolve();
      let parsed: any;
      try {
        parsed = JSON.parse(rawPayload);
      } catch {
        return Promise.resolve();
      }

      const runtime = ensurePeerConnection(mId, fromPeerId);
      const { pc } = runtime;
      const polite = peerId < fromPeerId;

      return enqueueSignalTask(runtime, async () => {
        if (type === 'offer' || type === 'answer') {
          if (runtime.safetyOfferTimer) {
            window.clearTimeout(runtime.safetyOfferTimer);
            runtime.safetyOfferTimer = null;
          }
          const description = new RTCSessionDescription(parsed);
          const readyForOffer =
            !runtime.makingOffer &&
            (pc.signalingState === 'stable' || runtime.isSettingRemoteAnswerPending);
          const offerCollision = description.type === 'offer' && !readyForOffer;

          runtime.ignoreOffer = !polite && offerCollision;
          if (runtime.ignoreOffer) {
            pushDiagnosticLog('state', 'warn', fromPeerId, 'Ignored colliding SDP offer (impolite peer)');
            return;
          }

          try {
            runtime.isSettingRemoteAnswerPending = description.type === 'answer';
            if (offerCollision) {
              // Sequential rollback avoids WebView/Safari race bugs
              if (pc.signalingState !== 'stable') {
                pushDiagnosticLog('state', 'warn', fromPeerId, 'Rolling back local offer on glare');
                await pc.setLocalDescription({ type: 'rollback' });
              }
            }
            await pc.setRemoteDescription(description);
            pushDiagnosticLog('state', 'info', fromPeerId, `Applied remote SDP ${description.type}`);
          } finally {
            runtime.isSettingRemoteAnswerPending = false;
          }

          if (description.type === 'offer') {
            await ensureBidirectionalTransceiversAndTracks(pc, localStreamRef.current);
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            if (pc.localDescription) {
              await sendSignal(mId, fromPeerId, 'answer', pc.localDescription.toJSON());
              pushDiagnosticLog('state', 'info', fromPeerId, 'Sent SDP answer');
            }
          }

          while (runtime.pendingIce.length > 0) {
            const candidate = runtime.pendingIce.shift();
            if (candidate) {
              try {
                await pc.addIceCandidate(new RTCIceCandidate(candidate));
              } catch {}
            }
          }
          syncPeerDiagnostics();
          if (pc.signalingState === 'stable' && runtime.pendingRenegotiation && joinedRef.current) {
            runtime.pendingRenegotiation = false;
            window.setTimeout(() => {
              if (joinedRef.current && pc.signalingState === 'stable') {
                void negotiateOfferWithPeer(mId, fromPeerId, runtime, { force: true });
              }
            }, 60);
          }
        } else if (type === 'ice') {
          const parsedCand = summarizeIceCandidate(parsed);
          if (pc.remoteDescription && pc.remoteDescription.type) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(parsed));
              pushDiagnosticLog('ice', 'info', fromPeerId, `Added remote candidate: ${parsedCand.summary}`);
            } catch (err) {
              if (!runtime.ignoreOffer) {
                pushDiagnosticLog(
                  'ice',
                  'warn',
                  fromPeerId,
                  `Remote ICE add failed (${parsedCand.candType})`,
                  err instanceof Error ? err.message : String(err)
                );
              }
            }
          } else {
            runtime.pendingIce.push(parsed);
            pushDiagnosticLog('ice', 'info', fromPeerId, `Queued remote candidate: ${parsedCand.summary}`);
          }
        }
      });
    },
    [
      enqueueSignalTask,
      ensureBidirectionalTransceiversAndTracks,
      ensurePeerConnection,
      peerId,
      pushDiagnosticLog,
      sendSignal,
      syncPeerDiagnostics,
    ]
  );

  const runSerializedMediaTask = useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    const next = mediaRequestQueueRef.current.then(task, task);
    mediaRequestQueueRef.current = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }, []);

  // 4-tier progressive capture fallback serialized to prevent mobile getUserMedia hardware races
  const acquireMediaCascade = useCallback(
    (
      wantMic: boolean,
      wantCam: boolean
    ): Promise<{ stream: MediaStream | null; actualMic: boolean; actualCam: boolean; notice: string | null }> => {
      return runSerializedMediaTask(async () => {
        if (typeof window !== 'undefined' && window.isSecureContext === false) {
          return { stream: null, actualMic: false, actualCam: false, notice: 'insecure_context' };
        }
        if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
          return { stream: null, actualMic: false, actualCam: false, notice: 'listen_only_unsupported' };
        }

        if (!wantMic && !wantCam) {
          return { stream: null, actualMic: false, actualCam: false, notice: null };
        }

        const audioPreferred: MediaTrackConstraints = {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        };
        const videoMobileSafe: MediaTrackConstraints = {
          facingMode: { ideal: facingModeRef.current },
          width: { ideal: 480, max: 640 },
          height: { ideal: 480, max: 640 },
          frameRate: { ideal: 24, max: 30 },
        };

        const ensureTracksEnabled = (s: MediaStream) => {
          s.getAudioTracks().forEach((t) => {
            t.enabled = wantMic;
          });
          s.getVideoTracks().forEach((t) => {
            t.enabled = wantCam;
          });
        };

        let lastErr: unknown = null;

        // Tier 1: Mobile-safe standard capture
        try {
          const s = await navigator.mediaDevices.getUserMedia({
            audio: wantMic ? audioPreferred : false,
            video: wantCam ? videoMobileSafe : false,
          });
          ensureTracksEnabled(s);
          return {
            stream: s,
            actualMic: s.getAudioTracks().length > 0 && wantMic,
            actualCam: s.getVideoTracks().length > 0 && wantCam,
            notice: null,
          };
        } catch (err) {
          lastErr = err;
        }

        // Tier 2: Unconstrained universal capture
        try {
          const s = await navigator.mediaDevices.getUserMedia({
            audio: wantMic,
            video: wantCam,
          });
          ensureTracksEnabled(s);
          return {
            stream: s,
            actualMic: s.getAudioTracks().length > 0 && wantMic,
            actualCam: s.getVideoTracks().length > 0 && wantCam,
            notice: null,
          };
        } catch (err) {
          lastErr = err;
        }

        // Tier 3: Audio-only fallback if camera blocked/busy
        if (wantMic) {
          try {
            const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
            audioOnly.getAudioTracks().forEach((t) => {
              t.enabled = true;
            });
            return {
              stream: audioOnly,
              actualMic: audioOnly.getAudioTracks().length > 0,
              actualCam: false,
              notice: wantCam ? 'camera_unavailable_audio_only' : null,
            };
          } catch (err) {
            lastErr = err;
          }
        }

        // Tier 4: Camera-only fallback if mic blocked/denied
        if (wantCam) {
          try {
            const videoOnly = await navigator.mediaDevices.getUserMedia({
              audio: false,
              video: { facingMode: { ideal: facingModeRef.current } },
            });
            videoOnly.getVideoTracks().forEach((t) => {
              t.enabled = true;
            });
            return {
              stream: videoOnly,
              actualMic: false,
              actualCam: videoOnly.getVideoTracks().length > 0,
              notice: wantMic ? 'mic_unavailable_video_only' : null,
            };
          } catch (err) {
            lastErr = err;
            try {
              const basicVideoOnly = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: true,
              });
              basicVideoOnly.getVideoTracks().forEach((t) => {
                t.enabled = true;
              });
              return {
                stream: basicVideoOnly,
                actualMic: false,
                actualCam: basicVideoOnly.getVideoTracks().length > 0,
                notice: wantMic ? 'mic_unavailable_video_only' : null,
              };
            } catch (err2) {
              lastErr = err2;
            }
          }
        }

        return {
          stream: null,
          actualMic: false,
          actualCam: false,
          notice: classifyMediaError(lastErr),
        };
      });
    },
    [runSerializedMediaTask]
  );

  // Warm up camera+mic in the Lobby with gesture-safe silentOnly mode for mobile devices
  const warmLobbyMedia = useCallback(
    async (
      wantMic: boolean,
      wantCam: boolean,
      options?: { silentOnly?: boolean }
    ): Promise<MediaStream | null> => {
      if (joinedRef.current) return null;
      if (previewStreamRef.current) {
        const existingAudio = previewStreamRef.current.getAudioTracks().some((t) => t.readyState === 'live');
        const existingVideo = previewStreamRef.current.getVideoTracks().some((t) => t.readyState === 'live');
        previewStreamRef.current.getAudioTracks().forEach((t) => {
          t.enabled = wantMic;
        });
        previewStreamRef.current.getVideoTracks().forEach((t) => {
          t.enabled = wantCam;
        });
        if ((!wantMic || existingAudio) && (!wantCam || existingVideo)) {
          return previewStreamRef.current;
        }
      }
      if (options?.silentOnly) {
        const alreadyGranted = await checkMediaPermissionAlreadyGranted(wantMic, wantCam);
        if (!alreadyGranted) {
          return null;
        }
      }
      if (warmMediaPromiseRef.current) {
        return warmMediaPromiseRef.current;
      }
      const task = (async () => {
        try {
          const { stream } = await acquireMediaCascade(wantMic, wantCam);
          if (joinedRef.current) {
            stopHardwareTracks(stream);
            return null;
          }
          if (stream) {
            if (previewStreamRef.current) {
              stopHardwareTracks(previewStreamRef.current);
            }
            previewStreamRef.current = stream;
            setPreviewStream(stream);
          }
          return stream;
        } finally {
          warmMediaPromiseRef.current = null;
        }
      })();
      warmMediaPromiseRef.current = task;
      return task;
    },
    [acquireMediaCascade, stopHardwareTracks]
  );

  const broadcastMediaState = useCallback(
    (nextMic: boolean, nextCam: boolean, nextHand: boolean, hostMutedVal?: boolean) => {
      const mId = meetingIdRef.current;
      if (!mId) return;

      realtimeClient.updateActiveRoomPeerMedia({
        micEnabled: nextMic,
        camEnabled: nextCam,
        handRaised: nextHand,
      });

      sendDataChannelBroadcast({
        type: 'peer:media',
        micEnabled: nextMic,
        camEnabled: nextCam,
        handRaised: nextHand,
      });

      const sentViaWs = realtimeClient.send(
        {
          type: 'peer:media',
          meetingId: mId,
          micEnabled: nextMic,
          camEnabled: nextCam,
          handRaised: nextHand,
        },
        { queueIfOffline: true }
      );

      if (!sentViaWs || typeof hostMutedVal === 'boolean') {
        void syncLocalParticipantFirestore(mId, {
          micEnabled: nextMic,
          camEnabled: nextCam,
          handRaised: nextHand,
          ...(typeof hostMutedVal === 'boolean' ? { hostMuted: hostMutedVal } : {}),
        });
      }
    },
    [sendDataChannelBroadcast, syncLocalParticipantFirestore]
  );

  const leaveMeeting = useCallback(async () => {
    const activeId = meetingIdRef.current;
    joinedRef.current = false;
    meetingIdRef.current = null;
    setJoined(false);
    setJoining(false);
    setHostMuteNotice(null);

    realtimeClient.leaveRoom(activeId);

    closeAllPeerConnections();
    selectedPairsRef.current.clear();
    diagSnapshotSigRef.current = '';
    setPeerDiagnostics([]);
    stopHardwareTracks(localStreamRef.current);
    localStreamRef.current = null;
    setLocalStream(null);
    stopLobbyPreview();

    if (activeId && peerId) {
      try {
        await deleteDoc(doc(db, 'video_meetings', activeId, 'participants', peerId));
      } catch {}
    }
    setParticipants([]);
  }, [closeAllPeerConnections, peerId, stopHardwareTracks, stopLobbyPreview]);

  // Persistent room event dispatcher so NO room:state or early rtc:offer is ever lost during join
  const applyRoomEventRef = useRef<(msg: Record<string, any>) => void>(() => {});
  applyRoomEventRef.current = (msg: Record<string, any>) => {
    const mId = meetingIdRef.current;
    if (!joinedRef.current || !mId) return;
    if (msg.meetingId && msg.meetingId !== mId) return;

    if (msg.type === 'room:state' || msg.type === 'room:delta') {
      setConnectionMode('ws');
      if (typeof msg.muteAllActive === 'boolean') {
        setMuteAllActive(msg.muteAllActive);
      }
      const roster: MeetingParticipant[] = Array.isArray(msg.participants) ? msg.participants : [];
      if (roster.length > 0) {
        setParticipants((prev) => {
          const map = new Map<string, MeetingParticipant>();
          prev.forEach((p) => map.set(p.peerId, p));
          roster.forEach((p) => map.set(p.peerId, p));
          return Array.from(map.values());
        });
        roster.forEach((remote) => {
          if (remote.peerId !== peerId) {
            ensurePeerConnection(mId, remote.peerId);
          }
        });
      }
      if (msg.type === 'room:delta' && Array.isArray(msg.events)) {
        for (const nested of msg.events) {
          applyRoomEventRef.current(nested);
        }
      }
    } else if (msg.type === 'peer:joined' || msg.type === 'peer:updated') {
      const peerObj = msg.peer as MeetingParticipant;
      if (!peerObj?.peerId) return;
      setParticipants((prev) => {
        const exists = prev.some((p) => p.peerId === peerObj.peerId);
        if (!exists) return [...prev, peerObj];
        return prev.map((p) => (p.peerId === peerObj.peerId ? peerObj : p));
      });
      if (msg.type === 'peer:joined' && peerObj.peerId !== peerId) {
        ensurePeerConnection(mId, peerObj.peerId);
      }
    } else if (msg.type === 'peer:left') {
      const leftId = String(msg.peerId || '');
      if (!leftId) return;
      setParticipants((prev) => prev.filter((p) => p.peerId !== leftId));
      removePeerRuntime(leftId);
    } else if (msg.type === 'rtc:offer' || msg.type === 'rtc:answer' || msg.type === 'rtc:ice') {
      const sigType = msg.type.replace('rtc:', '') as 'offer' | 'answer' | 'ice';
      void handleIncomingSignal(mId, String(msg.fromPeerId || ''), sigType, String(msg.payload || ''));
    } else if (msg.type === 'chat:message') {
      const chatMsg = msg.message as MeetingChatMessage;
      if (chatMsg?.id) {
        setMessages((prev) =>
          prev.some((m) => m.id === chatMsg.id)
            ? prev
            : [...prev, chatMsg].sort(
                (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
              )
        );
      }
    } else if (msg.type === 'room:mute-all-changed') {
      const nextMuteAll = Boolean(msg.muteAllActive);
      setMuteAllActive(nextMuteAll);
      if (!nextMuteAll) {
        setHostMuteNotice(null);
      }
    } else if (msg.type === 'host:force-mute') {
      if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach((t) => {
          t.enabled = false;
        });
      }
      myMicRef.current = false;
      setMicEnabled(false);
      setHostMuteNotice(String(msg.byName || 'Host'));
      realtimeClient.updateActiveRoomPeerMedia({ micEnabled: false });
      void syncLocalParticipantFirestore(mId, { micEnabled: false, hostMuted: true });
    } else if (msg.type === 'meeting:ended') {
      void leaveMeeting();
      onRemoteEndedRef.current?.();
    }
  };

  // Mount-time WebSocket message subscription so listener is live BEFORE joinRoom fires
  useEffect(() => {
    const unsub = realtimeClient.subscribeMessages((msg) => {
      if (joinedRef.current) {
        applyRoomEventRef.current(msg);
      }
    });
    return unsub;
  }, []);

  // Join with pre-acquired/pre-warmed tracks so initial WebRTC SDP carries bidirectional sendrecv audio + video immediately
  const joinMeeting = useCallback(
    async ({
      name,
      mic,
      cam,
      targetMeeting,
    }: {
      name: string;
      mic: boolean;
      cam: boolean;
      targetMeeting?: VideoMeeting | null;
    }) => {
      const activeTarget = targetMeeting || meeting;
      if (!activeTarget || activeTarget.status !== 'live' || joining) return;

      unlockMeetingAudio();
      setJoining(true);
      setHostMuteNotice(null);
      setMediaNotice(null);

      const cleanName = name.trim().slice(0, 100) || 'Member';
      myNameRef.current = cleanName;
      try {
        localStorage.setItem('mosque_meeting_display_name', cleanName);
      } catch {}

      const forcedMute = Boolean(activeTarget.muteAllActive) && !canModerate;
      const initialMic = forcedMute ? false : mic;

      myMicRef.current = initialMic;
      myCamRef.current = cam;
      myHandRef.current = false;
      setMicEnabled(initialMic);
      setCamEnabled(cam);
      setHandRaised(false);

      // Refresh ICE servers cleanly if stale, bounded by 450ms so join stays snappy
      void refreshIceConfig(450);

      // Wait cleanly for any in-flight lobby warm-up so we never start two overlapping getUserMedia calls on mobile
      if (!previewStreamRef.current && warmMediaPromiseRef.current) {
        await Promise.race([
          warmMediaPromiseRef.current,
          new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 15000)),
        ]);
      }

      let stream: MediaStream | null = previewStreamRef.current;
      let actualMic = false;
      let actualCam = false;
      let notice: string | null = null;

      if (stream && stream.getTracks().some((t) => t.readyState === 'live')) {
        previewStreamRef.current = null;
        setPreviewStream(null);

        const audioTracks = stream.getAudioTracks().filter((t) => t.readyState === 'live');
        const videoTracks = stream.getVideoTracks().filter((t) => t.readyState === 'live');
        audioTracks.forEach((t) => {
          t.enabled = initialMic;
        });
        videoTracks.forEach((t) => {
          t.enabled = cam;
        });

        if ((cam && videoTracks.length === 0) || (initialMic && audioTracks.length === 0)) {
          const extra = await acquireMediaCascade(
            initialMic && audioTracks.length === 0,
            cam && videoTracks.length === 0
          );
          if (extra.stream) {
            stream = new MediaStream([...audioTracks, ...videoTracks, ...extra.stream.getTracks()]);
          } else if (extra.notice) {
            notice = extra.notice;
          }
        }
        actualMic = stream.getAudioTracks().some((t) => t.readyState === 'live') && initialMic;
        actualCam = stream.getVideoTracks().some((t) => t.readyState === 'live') && cam;
      } else {
        const res = await acquireMediaCascade(initialMic, cam);
        stream = res.stream;
        actualMic = res.actualMic && !forcedMute;
        actualCam = res.actualCam;
        notice = res.notice;
      }

      if (notice) setMediaNotice(notice);

      if (forcedMute && stream) {
        stream.getAudioTracks().forEach((t) => {
          t.enabled = false;
        });
        actualMic = false;
      }

      localStreamRef.current = stream;
      setLocalStream(stream);
      myMicRef.current = actualMic;
      myCamRef.current = actualCam;
      setMicEnabled(actualMic);
      setCamEnabled(actualCam);

      meetingIdRef.current = activeTarget.id;
      joinedRef.current = true;
      setJoined(true);
      setJoining(false);

      pushDiagnosticLog(
        'media',
        stream ? 'info' : 'warn',
        peerId,
        `Joined call with local media: mic=${actualMic ? 'on' : 'off'}, cam=${actualCam ? 'on' : 'off'}`,
        notice || `tracks: audio=${stream?.getAudioTracks().length ?? 0}, video=${stream?.getVideoTracks().length ?? 0}`
      );

      // Listener is ALREADY registered at hook mount; join WS room now with ready sendrecv tracks
      const joinedIso = new Date().toISOString();
      realtimeClient.joinRoom({
        meetingId: activeTarget.id,
        peer: {
          peerId,
          name: cleanName,
          role,
          micEnabled: actualMic,
          camEnabled: actualCam,
          handRaised: false,
          joinedAt: joinedIso,
        },
      });

      if (stream) {
        await attachTracksToAllPeers(stream);
      }

      // Durable participant record in Firestore as cross-device cold-start backup
      void syncLocalParticipantFirestore(activeTarget.id, {
        micEnabled: actualMic,
        camEnabled: actualCam,
        handRaised: false,
        hostMuted: forcedMute,
        joinedAt: joinedIso,
      });
    },
    [
      acquireMediaCascade,
      attachTracksToAllPeers,
      canModerate,
      joining,
      meeting,
      peerId,
      refreshIceConfig,
      role,
      syncLocalParticipantFirestore,
    ]
  );

  // Monitor shared WebSocket status & RTT latency
  useEffect(() => {
    return realtimeClient.subscribeStatus((status, rtt) => {
      const isWs = status === 'connected';
      wsConnectedRef.current = isWs;
      setLatencyMs(rtt);
      if (joinedRef.current) {
        setConnectionMode(isWs ? 'ws' : status === 'connecting' ? 'connecting' : 'firestore');
      }
    });
  }, []);

  // Room snapshot catchup + Firestore backup fallback while in call
  useEffect(() => {
    if (!joined || !meeting || meeting.status !== 'live') return;
    const mId = meeting.id;
    let cancelled = false;

    const cachedSnapshot = realtimeClient.getLatestRoomSnapshot(mId);
    if (cachedSnapshot) {
      applyRoomEventRef.current(cachedSnapshot);
    }

    setConnectionMode(realtimeClient.isConnected() ? 'ws' : 'connecting');
    const fallbackTimer = window.setTimeout(() => {
      if (!realtimeClient.isConnected() && !cancelled) {
        setConnectionMode('firestore');
      }
    }, 1800);

    const participantsRef = collection(db, 'video_meetings', mId, 'participants');
    const unsubParticipants = onSnapshot(participantsRef, (snap) => {
      const now = Date.now();
      const fsRoster: MeetingParticipant[] = [];
      snap.forEach((d) => {
        const data = d.data() as MeetingParticipant;
        if (data && now - Number(data.lastPingAt || 0) < STALE_PARTICIPANT_MS) {
          fsRoster.push(data);
        }
      });

      if (!wsConnectedRef.current) {
        setParticipants((prev) => {
          const merged = new Map<string, MeetingParticipant>();
          prev.forEach((p) => merged.set(p.peerId, p));
          fsRoster.forEach((p) => merged.set(p.peerId, p));
          return Array.from(merged.values()).sort(
            (a, b) => new Date(a.joinedAt || 0).getTime() - new Date(b.joinedAt || 0).getTime()
          );
        });
      } else {
        setParticipants((prev) => {
          const existingIds = new Set(prev.map((p) => p.peerId));
          const missing = fsRoster.filter((p) => p.peerId !== peerId && !existingIds.has(p.peerId));
          return missing.length > 0 ? [...prev, ...missing] : prev;
        });
      }

      const meFs = fsRoster.find((p) => p.peerId === peerId);
      if (
        meFs?.hostMuted &&
        myMicRef.current &&
        !canModerate &&
        Date.now() - selfUnmutedAtRef.current > 5000
      ) {
        if (localStreamRef.current) {
          localStreamRef.current.getAudioTracks().forEach((t) => {
            t.enabled = false;
          });
        }
        myMicRef.current = false;
        setMicEnabled(false);
        setHostMuteNotice('Host');
      }

      fsRoster.forEach((remote) => {
        if (remote.peerId !== peerId && !peersRef.current.has(remote.peerId)) {
          ensurePeerConnection(mId, remote.peerId);
        }
      });
    });

    const messagesQuery = query(
      collection(db, 'video_meetings', mId, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const unsubMessages = onSnapshot(messagesQuery, (snap) => {
      if (snap.empty) return;
      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const additions: MeetingChatMessage[] = [];
        snap.forEach((d) => {
          if (!existingIds.has(d.id)) {
            additions.push({ ...(d.data() as MeetingChatMessage), id: d.id });
          }
        });
        if (additions.length === 0) return prev;
        return [...prev, ...additions].sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      });
    });

    const signalsQuery = query(
      collection(db, 'video_meetings', mId, 'signals'),
      where('toPeerId', '==', peerId)
    );
    const unsubSignals = onSnapshot(signalsQuery, (snap) => {
      snap.forEach((d) => {
        if (seenSignalsRef.current.has(d.id)) return;
        seenSignalsRef.current.add(d.id);
        const sig = d.data() as MeetingSignal;
        if (sig && sig.fromPeerId !== peerId) {
          void handleIncomingSignal(mId, sig.fromPeerId, sig.type, sig.payload);
        }
        void deleteDoc(d.ref).catch(() => {});
      });
    });

    let tickCount = 0;
    const heartbeatTimer = window.setInterval(() => {
      tickCount += 1;
      if (isFirestoreQuotaExhausted()) return;
      const intervalTicks = wsConnectedRef.current ? 12 : 3; // 3 min when WS active, 45s fallback when WS offline
      if (tickCount % intervalTicks === 0) {
        void syncLocalParticipantFirestore(mId);
      }
    }, 15000);

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      window.clearInterval(heartbeatTimer);
      unsubParticipants();
      unsubMessages();
      unsubSignals();
    };
  }, [
    canModerate,
    ensurePeerConnection,
    handleIncomingSignal,
    joined,
    meeting,
    peerId,
    syncLocalParticipantFirestore,
  ]);

  // Combined WebRTC getStats() poller: Adaptive Bitrate (every 3s) + Zero-AudioContext remote speaking levels (every 600ms)
  useEffect(() => {
    if (!joined) {
      setNetworkQuality('high');
      if (Object.keys(prevSpeakingRef.current).length > 0) {
        prevSpeakingRef.current = {};
        setSpeakingPeers({});
      }
      return;
    }

    let statsTick = 0;
    const statsInterval = window.setInterval(async () => {
      statsTick += 1;
      const runAbr = statsTick % 5 === 1;
      const peerCount = Math.max(1, peersRef.current.size);
      let worstTier: NetworkQualityTier = 'high';
      const nextSpeaking: Record<string, boolean> = {};
      let localAudioLevel = 0;

      for (const [remotePeerId, runtime] of peersRef.current.entries()) {
        if (runtime.pc.connectionState === 'closed') continue;
        try {
          const stats = await runtime.pc.getStats();
          let rttMs = 0;
          let fractionLost = 0;
          let availableBps = Infinity;
          let remoteAudioLevel = 0;
          let remoteSpeakingByEnergy = false;
          let succeededPair: any = null;
          const candidateById = new Map<string, any>();

          stats.forEach((report: any) => {
            if (report.type === 'local-candidate' || report.type === 'remote-candidate') {
              candidateById.set(report.id, report);
            } else if (report.type === 'inbound-rtp' && report.kind === 'audio') {
              if (typeof report.audioLevel === 'number') {
                remoteAudioLevel = Math.max(remoteAudioLevel, report.audioLevel);
              }
              if (
                typeof report.totalAudioEnergy === 'number' &&
                typeof report.totalSamplesDuration === 'number' &&
                report.totalSamplesDuration > runtime.prevAudioSamples
              ) {
                const dEnergy = Math.max(0, report.totalAudioEnergy - runtime.prevAudioEnergy);
                const dDur = Math.max(0.01, report.totalSamplesDuration - runtime.prevAudioSamples);
                const rms = Math.sqrt(dEnergy / dDur);
                if (rms > 0.018) remoteSpeakingByEnergy = true;
                runtime.prevAudioEnergy = report.totalAudioEnergy;
                runtime.prevAudioSamples = report.totalSamplesDuration;
              }
            } else if (report.type === 'media-source' && report.kind === 'audio') {
              if (typeof report.audioLevel === 'number') {
                localAudioLevel = Math.max(localAudioLevel, report.audioLevel);
              }
            } else if (report.type === 'track' && report.kind === 'audio') {
              if (typeof report.audioLevel === 'number') {
                if (report.remoteSource) {
                  remoteAudioLevel = Math.max(remoteAudioLevel, report.audioLevel);
                } else {
                  localAudioLevel = Math.max(localAudioLevel, report.audioLevel);
                }
              }
            } else if (report.type === 'candidate-pair' && (report.state === 'succeeded' || report.nominated)) {
              if (!succeededPair || report.nominated) {
                succeededPair = report;
              }
              if (runAbr && report.state === 'succeeded') {
                if (typeof report.currentRoundTripTime === 'number') {
                  rttMs = Math.max(rttMs, report.currentRoundTripTime * 1000);
                }
                if (typeof report.availableOutgoingBitrate === 'number') {
                  availableBps = Math.min(availableBps, report.availableOutgoingBitrate);
                }
              }
            } else if (runAbr && report.type === 'remote-inbound-rtp') {
              if (typeof report.roundTripTime === 'number') {
                rttMs = Math.max(rttMs, report.roundTripTime * 1000);
              }
              if (typeof report.fractionLost === 'number') {
                fractionLost = Math.max(fractionLost, report.fractionLost);
              }
            }
          });

          if (succeededPair && canModerate) {
            const localCand = candidateById.get(succeededPair.localCandidateId);
            const remoteCand = candidateById.get(succeededPair.remoteCandidateId);
            const pairSummary = `${localCand?.candidateType || 'local'} (${localCand?.protocol || 'udp'}) -> ${remoteCand?.candidateType || 'remote'}`;
            selectedPairsRef.current.set(remotePeerId, pairSummary);
          }

          nextSpeaking[remotePeerId] = remoteAudioLevel > 0.015 || remoteSpeakingByEnergy;

          if (runAbr) {
            let nextTier: NetworkQualityTier = 'high';
            if (rttMs > 340 || fractionLost > 0.05 || availableBps < 220_000) {
              nextTier = 'low';
            } else if (rttMs > 160 || fractionLost > 0.02 || availableBps < 450_000 || peerCount >= 4) {
              nextTier = 'medium';
            }

            if (runtime.qualityTier !== nextTier) {
              runtime.qualityTier = nextTier;
              void applyPeerSenderParameters(runtime.pc, peerCount, nextTier);
            }

            if (nextTier === 'low') worstTier = 'low';
            else if (nextTier === 'medium' && worstTier !== 'low') worstTier = 'medium';
          }
        } catch {}
      }

      if (canModerate) {
        syncPeerDiagnostics();
      }

      nextSpeaking[peerId] = myMicRef.current && localAudioLevel > 0.015;

      const prevKeys = Object.keys(prevSpeakingRef.current);
      const nextKeys = Object.keys(nextSpeaking);
      let changed = prevKeys.length !== nextKeys.length;
      if (!changed) {
        for (const k of nextKeys) {
          if (Boolean(prevSpeakingRef.current[k]) !== Boolean(nextSpeaking[k])) {
            changed = true;
            break;
          }
        }
      }
      if (changed) {
        prevSpeakingRef.current = nextSpeaking;
        setSpeakingPeers(nextSpeaking);
      }

      if (runAbr) {
        setNetworkQuality((prev) => (prev === worstTier ? prev : worstTier));
      }
    }, 600);

    return () => window.clearInterval(statsInterval);
  }, [applyPeerSenderParameters, canModerate, joined, peerId, syncPeerDiagnostics]);

  useEffect(() => {
    if (joined && meeting && meeting.status === 'ended') {
      void leaveMeeting();
      onRemoteEndedRef.current?.();
    }
  }, [joined, leaveMeeting, meeting]);

  useEffect(() => {
    if (meeting) {
      setMuteAllActive(Boolean(meeting.muteAllActive));
    }
  }, [meeting]);

  useEffect(() => {
    return () => {
      if (joinedRef.current && meetingIdRef.current) {
        realtimeClient.leaveRoom(meetingIdRef.current);
      }
      stopHardwareTracks(previewStreamRef.current);
      stopHardwareTracks(localStreamRef.current);
      closeAllPeerConnections();
    };
  }, [closeAllPeerConnections, stopHardwareTracks]);

  const toggleMic = useCallback(async () => {
    if (micBusyRef.current) return;
    unlockMeetingAudio();
    const nextMic = !myMicRef.current;
    micBusyRef.current = true;
    setMicBusy(true);
    try {
      if (nextMic) {
        selfUnmutedAtRef.current = Date.now();
        setHostMuteNotice(null);
        const existingAudio = localStreamRef.current
          ?.getAudioTracks()
          .find((t) => t.readyState === 'live');
        if (existingAudio) {
          existingAudio.enabled = true;
          if (localStreamRef.current) {
            await attachTracksToAllPeers(localStreamRef.current);
          }
        } else {
          const res = await acquireMediaCascade(true, false);
          const newTrack = res.stream?.getAudioTracks().find((t) => t.readyState === 'live');
          if (newTrack) {
            newTrack.enabled = true;
            const liveVideo =
              localStreamRef.current?.getVideoTracks().filter((t) => t.readyState === 'live') || [];
            const baseStream = new MediaStream([...liveVideo, newTrack]);
            localStreamRef.current = baseStream;
            setLocalStream(baseStream);
            await attachTracksToAllPeers(baseStream);
          } else {
            setMediaNotice(
              res.notice && res.notice !== 'listen_only_permission'
                ? res.notice
                : 'mic_permission_denied'
            );
            return;
          }
        }
        setMediaNotice((prev) =>
          prev === 'mic_permission_denied' ||
          prev === 'mic_unavailable_video_only' ||
          prev === 'listen_only_permission' ||
          prev === 'hardware_busy' ||
          prev === 'device_not_found'
            ? myCamRef.current
              ? null
              : 'camera_unavailable_audio_only'
            : prev
        );
      } else if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach((t) => {
          t.enabled = false;
        });
      }
      myMicRef.current = nextMic;
      setMicEnabled(nextMic);
      broadcastMediaState(nextMic, myCamRef.current, myHandRef.current, nextMic ? false : undefined);
    } finally {
      micBusyRef.current = false;
      setMicBusy(false);
    }
  }, [acquireMediaCascade, attachTracksToAllPeers, broadcastMediaState]);

  const toggleCam = useCallback(async () => {
    if (camBusyRef.current) return;
    const nextCam = !myCamRef.current;
    camBusyRef.current = true;
    setCamBusy(true);
    try {
      if (nextCam) {
        const existingVideo = localStreamRef.current
          ?.getVideoTracks()
          .find((t) => t.readyState === 'live');
        if (existingVideo) {
          existingVideo.enabled = true;
          if (localStreamRef.current) {
            await attachTracksToAllPeers(localStreamRef.current);
          }
        } else {
          const res = await acquireMediaCascade(false, true);
          const newTrack = res.stream?.getVideoTracks().find((t) => t.readyState === 'live');
          if (newTrack) {
            newTrack.enabled = true;
            const liveAudio =
              localStreamRef.current?.getAudioTracks().filter((t) => t.readyState === 'live') || [];
            const baseStream = new MediaStream([...liveAudio, newTrack]);
            localStreamRef.current = baseStream;
            setLocalStream(baseStream);
            await attachTracksToAllPeers(baseStream);
          } else {
            setMediaNotice(
              res.notice && res.notice !== 'listen_only_permission'
                ? res.notice
                : 'camera_permission_denied'
            );
            return;
          }
        }
        setMediaNotice((prev) =>
          prev === 'camera_permission_denied' ||
          prev === 'camera_unavailable_audio_only' ||
          prev === 'listen_only_permission' ||
          prev === 'hardware_busy' ||
          prev === 'device_not_found'
            ? myMicRef.current
              ? null
              : 'mic_unavailable_video_only'
            : prev
        );
      } else if (localStreamRef.current) {
        localStreamRef.current.getVideoTracks().forEach((t) => {
          t.enabled = false;
        });
      }
      myCamRef.current = nextCam;
      setCamEnabled(nextCam);
      broadcastMediaState(myMicRef.current, nextCam, myHandRef.current);
    } finally {
      camBusyRef.current = false;
      setCamBusy(false);
    }
  }, [acquireMediaCascade, attachTracksToAllPeers, broadcastMediaState]);

  // Dedicated 1-Tap Recovery action for mobile users stuck in listen-only or partial media mode
  const retryEnableMedia = useCallback(async () => {
    if (mediaRetryBusyRef.current || micBusyRef.current || camBusyRef.current) return;
    unlockMeetingAudio();
    mediaRetryBusyRef.current = true;
    setMediaRetrying(true);
    try {
      const existingLiveAudio =
        localStreamRef.current?.getAudioTracks().filter((t) => t.readyState === 'live') || [];
      const existingLiveVideo =
        localStreamRef.current?.getVideoTracks().filter((t) => t.readyState === 'live') || [];

      const needAudio = existingLiveAudio.length === 0;
      const needVideo = existingLiveVideo.length === 0;

      let nextAudio = existingLiveAudio;
      let nextVideo = existingLiveVideo;
      let notice: string | null = null;

      if (needAudio || needVideo) {
        const res = await acquireMediaCascade(needAudio, needVideo);
        if (res.stream) {
          const freshAudio = res.stream.getAudioTracks().filter((t) => t.readyState === 'live');
          const freshVideo = res.stream.getVideoTracks().filter((t) => t.readyState === 'live');
          if (freshAudio.length > 0) nextAudio = freshAudio;
          if (freshVideo.length > 0) nextVideo = freshVideo;
        }
        notice = res.notice;
      }

      nextAudio.forEach((t) => {
        t.enabled = true;
      });
      nextVideo.forEach((t) => {
        t.enabled = true;
      });

      const hasAudio = nextAudio.length > 0;
      const hasVideo = nextVideo.length > 0;

      if (hasAudio || hasVideo) {
        const merged = new MediaStream([...nextAudio, ...nextVideo]);
        localStreamRef.current = merged;
        setLocalStream(merged);

        if (hasAudio) {
          selfUnmutedAtRef.current = Date.now();
          setHostMuteNotice(null);
        }

        myMicRef.current = hasAudio;
        myCamRef.current = hasVideo;
        setMicEnabled(hasAudio);
        setCamEnabled(hasVideo);

        if (hasAudio && hasVideo) {
          setMediaNotice(null);
        } else if (hasAudio && !hasVideo) {
          setMediaNotice('camera_unavailable_audio_only');
        } else if (!hasAudio && hasVideo) {
          setMediaNotice('mic_unavailable_video_only');
        }

        await attachTracksToAllPeers(merged);
        broadcastMediaState(hasAudio, hasVideo, myHandRef.current, hasAudio ? false : undefined);
      } else {
        setMediaNotice(notice || 'listen_only_permission');
      }
    } finally {
      mediaRetryBusyRef.current = false;
      setMediaRetrying(false);
    }
  }, [acquireMediaCascade, attachTracksToAllPeers, broadcastMediaState]);

  const switchCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || camBusyRef.current) return;
    camBusyRef.current = true;
    setCamBusy(true);
    try {
      const nextFacing = facingModeRef.current === 'user' ? 'environment' : 'user';
      facingModeRef.current = nextFacing;
      setFacingMode(nextFacing);

      const oldTracks = localStreamRef.current?.getVideoTracks() || [];
      oldTracks.forEach((t) => {
        try {
          t.stop();
        } catch {}
      });

      const res = await acquireMediaCascade(false, true);
      const newVideoTrack = res.stream?.getVideoTracks().find((t) => t.readyState === 'live');
      if (!newVideoTrack) {
        setMediaNotice('camera_switch_unavailable');
        return;
      }

      const remainingAudio =
        localStreamRef.current?.getAudioTracks().filter((t) => t.readyState === 'live') || [];
      const updatedStream = new MediaStream([...remainingAudio, newVideoTrack]);
      localStreamRef.current = updatedStream;
      setLocalStream(updatedStream);
      myCamRef.current = true;
      setCamEnabled(true);

      await attachTracksToAllPeers(updatedStream);
      broadcastMediaState(myMicRef.current, true, myHandRef.current);
    } finally {
      camBusyRef.current = false;
      setCamBusy(false);
    }
  }, [acquireMediaCascade, attachTracksToAllPeers, broadcastMediaState]);

  const toggleHandRaise = useCallback(() => {
    const nextHand = !myHandRef.current;
    myHandRef.current = nextHand;
    setHandRaised(nextHand);
    broadcastMediaState(myMicRef.current, myCamRef.current, nextHand);
  }, [broadcastMediaState]);

  const sendChatMessage = useCallback(
    async (text: string) => {
      const mId = meetingIdRef.current;
      const cleaned = text.trim().slice(0, 1000);
      if (!mId || !cleaned) return;
      const msg: MeetingChatMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        senderPeerId: peerId,
        senderName: myNameRef.current,
        senderRole: role,
        text: cleaned,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));

      sendDataChannelBroadcast({ type: 'chat:message', message: msg });
      realtimeClient.send(
        {
          type: 'chat:message',
          meetingId: mId,
          message: msg,
        },
        { queueIfOffline: true }
      );

      try {
        await setDoc(doc(db, 'video_meetings', mId, 'messages', msg.id), msg);
      } catch {}
    },
    [peerId, role, sendDataChannelBroadcast]
  );

  const mutePeer = useCallback(
    async (targetPeerId: string) => {
      if (!canModerate || !meetingIdRef.current) return;
      const mId = meetingIdRef.current;
      const sentViaWs = realtimeClient.send({
        type: 'host:mute-peer',
        meetingId: mId,
        targetPeerId,
      });
      if (!sentViaWs) {
        try {
          await updateDoc(doc(db, 'video_meetings', mId, 'participants', targetPeerId), {
            micEnabled: false,
            hostMuted: true,
          });
        } catch {}
      }
    },
    [canModerate]
  );

  const muteAllParticipants = useCallback(async () => {
    if (!canModerate || !meetingIdRef.current) return;
    const mId = meetingIdRef.current;
    setMuteAllActive(true);
    const sentViaWs = realtimeClient.send({
      type: 'host:mute-all',
      meetingId: mId,
    });
    try {
      await updateDoc(doc(db, 'video_meetings', mId), {
        muteAllActive: true,
        updatedAt: new Date().toISOString(),
      });
      if (!sentViaWs) {
        await Promise.all(
          participants
            .filter((p) => p.peerId !== peerId && p.role === 'member')
            .map((p) =>
              updateDoc(doc(db, 'video_meetings', mId, 'participants', p.peerId), {
                micEnabled: false,
                hostMuted: true,
              }).catch(() => {})
            )
        );
      }
    } catch {}
  }, [canModerate, participants, peerId]);

  const unmuteAllParticipants = useCallback(async () => {
    if (!canModerate || !meetingIdRef.current) return;
    const mId = meetingIdRef.current;
    setMuteAllActive(false);
    realtimeClient.send({
      type: 'host:unmute-all',
      meetingId: mId,
    });
    try {
      await updateDoc(doc(db, 'video_meetings', mId), {
        muteAllActive: false,
        updatedAt: new Date().toISOString(),
      });
      await Promise.all(
        participants
          .filter((p) => p.peerId !== peerId && p.hostMuted)
          .map((p) =>
            updateDoc(doc(db, 'video_meetings', mId, 'participants', p.peerId), {
              hostMuted: false,
            }).catch(() => {})
          )
      );
    } catch {}
  }, [canModerate, participants, peerId]);

  const toggleMuteAllParticipants = useCallback(async () => {
    if (muteAllActive) {
      await unmuteAllParticipants();
    } else {
      await muteAllParticipants();
    }
  }, [muteAllActive, muteAllParticipants, unmuteAllParticipants]);

  const endMeetingForAll = useCallback(
    async (onPersistEnd: () => Promise<void>) => {
      if (!canModerate) return;
      const mId = meetingIdRef.current;
      if (mId) {
        realtimeClient.send({
          type: 'host:end-meeting',
          meetingId: mId,
        });
      }
      await onPersistEnd();
      await leaveMeeting();
    },
    [canModerate, leaveMeeting]
  );

  const restartIceForPeer = useCallback(
    (targetPeerId?: string) => {
      if (!canModerate || !meetingIdRef.current) return;
      const mId = meetingIdRef.current;
      const targets = targetPeerId
        ? Array.from(peersRef.current.entries()).filter(([id]) => id === targetPeerId)
        : Array.from(peersRef.current.entries());

      for (const [remoteId, runtime] of targets) {
        if (runtime.pc.signalingState === 'closed') continue;
        runtime.iceRestartCount += 1;
        pushDiagnosticLog('ice', 'warn', remoteId, 'Manual ICE restart triggered by host');
        try {
          runtime.pc.restartIce();
        } catch {}
        void negotiateOfferWithPeer(mId, remoteId, runtime, { iceRestart: true, force: true });
      }
      syncPeerDiagnostics();
    },
    [canModerate, negotiateOfferWithPeer, pushDiagnosticLog, syncPeerDiagnostics]
  );

  return {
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
    stopLobbyPreview,
    joinMeeting,
    leaveMeeting,
    toggleMic,
    toggleCam,
    retryEnableMedia,
    switchCamera,
    toggleHandRaise,
    sendChatMessage,
    mutePeer,
    muteAllParticipants,
    unmuteAllParticipants,
    toggleMuteAllParticipants,
    endMeetingForAll,
    restartIceForPeer,
    clearDiagnosticLogs,
    clearHostMuteNotice: () => setHostMuteNotice(null),
  };
}
