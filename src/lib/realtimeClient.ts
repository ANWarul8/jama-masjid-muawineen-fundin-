export type RealtimeConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'offline';

export interface ActiveRoomJoinSpec {
  meetingId: string;
  peer: {
    peerId: string;
    name: string;
    role: string;
    micEnabled: boolean;
    camEnabled: boolean;
    handRaised: boolean;
    joinedAt: string;
  };
}

export interface EntityDeltaMessage {
  opId: string;
  entity: 'transactions' | 'deleted_transactions' | 'muawineen' | 'settings' | 'shop_products' | 'shop_orders' | 'video_meetings' | 'tenants';
  action: 'upsert' | 'delete' | 'bulk_refresh';
  id?: string;
  tenantId?: string;
  data?: unknown;
  ts: number;
  seq?: number;
}

type MessageListener = (msg: Record<string, any>) => void;
type StatusListener = (status: RealtimeConnectionStatus, latencyMs: number | null) => void;

class SharedRealtimeClient {
  private ws: WebSocket | null = null;
  private status: RealtimeConnectionStatus = 'connecting';
  private latencyMs: number | null = null;
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private reconnectAttempt = 0;
  private initialized = false;

  private messageListeners = new Set<MessageListener>();
  private statusListeners = new Set<StatusListener>();
  private outbox: Array<Record<string, unknown>> = [];
  private seenOpIds = new Set<string>();

  private lastSyncSeq = 0;
  private lastRoomSeq = 0;
  private activeRoomJoin: ActiveRoomJoinSpec | null = null;
  private latestRoomSnapshot: { meetingId: string; msg: Record<string, any> } | null = null;
  private latestPresencePayload: Record<string, unknown> | null = null;
  private activeTenantId: string | null = null;
  private presenceAnalyticsSubscribed = false;

  public ensureConnected(): void {
    if (typeof window === 'undefined') return;
    if (!this.initialized) {
      this.initialized = true;
      window.addEventListener('online', this.handleWake);
      window.addEventListener('offline', this.handleOffline);
      document.addEventListener('visibilitychange', this.handleVisibilityWake);
    }

    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.updateStatus('offline');
      return;
    }

    this.openSocket();
  }

  private handleWake = () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    if (!this.ws || this.ws.readyState === WebSocket.CLOSED || this.ws.readyState === WebSocket.CLOSING) {
      this.reconnectAttempt = 0;
      if (this.reconnectTimer !== null) {
        window.clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
      this.openSocket();
    } else if (this.ws.readyState === WebSocket.OPEN) {
      this.sendRaw({ type: 'ping', clientTs: Date.now() });
    }
  };

  private handleOffline = () => {
    this.updateStatus('offline');
  };

  private handleVisibilityWake = () => {
    if (document.visibilityState === 'visible') {
      this.handleWake();
    }
  };

  private openSocket(): void {
    if (typeof window === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.updateStatus(this.reconnectAttempt > 0 ? 'reconnecting' : 'connecting');

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const socket = new WebSocket(`${protocol}//${window.location.host}/ws/meeting`);
      this.ws = socket;

      socket.onopen = () => {
        if (this.ws !== socket) {
          try {
            socket.close();
          } catch {}
          return;
        }
        this.reconnectAttempt = 0;
        this.updateStatus('connected');

        // Always subscribe alerts & tenant-scoped entity sync on this shared socket
        this.sendRaw({ type: 'subscribe:alerts' });
        this.sendRaw({ type: 'subscribe:sync', lastSeq: this.lastSyncSeq, tenantId: this.activeTenantId });

        // Subscribe to live presence summaries ONLY when Sadar Live Users analytics is active
        if (this.presenceAnalyticsSubscribed) {
          this.sendRaw({ type: 'subscribe:presence' });
        }

        // Re-announce presence if already initialized
        if (this.latestPresencePayload) {
          this.sendRaw(this.latestPresencePayload);
        }

        // Re-join active meeting room seamlessly (supports server delta catch-up)
        if (this.activeRoomJoin) {
          this.sendRaw({
            type: 'join',
            meetingId: this.activeRoomJoin.meetingId,
            peer: this.activeRoomJoin.peer,
            lastSeq: this.lastRoomSeq,
          });
        }

        // Measure initial RTT immediately
        this.sendRaw({ type: 'ping', clientTs: Date.now() });

        // Flush any queued messages buffered during brief drop
        if (this.outbox.length > 0) {
          const pending = this.outbox.splice(0, this.outbox.length);
          for (const frame of pending) {
            this.sendRaw(frame);
          }
        }

        if (this.pingTimer !== null) {
          window.clearInterval(this.pingTimer);
        }
        // Jittered 45–55s ping interval, paused while tab is hidden (smooth at 100+ concurrent clients)
        const pingIntervalMs = 45_000 + Math.floor(Math.random() * 10_000);
        this.pingTimer = window.setInterval(() => {
          if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
          if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.sendRaw({ type: 'ping', clientTs: Date.now() });
          }
        }, pingIntervalMs);
      };

      socket.onmessage = (event) => {
        let msg: Record<string, any>;
        try {
          msg = JSON.parse(String(event.data || ''));
        } catch {
          return;
        }
        if (!msg || typeof msg.type !== 'string') return;

        if (msg.type === 'pong') {
          if (typeof msg.clientTs === 'number') {
            const rtt = Math.max(1, Math.min(9999, Math.round(Date.now() - msg.clientTs)));
            this.latencyMs = rtt;
            this.notifyStatus();
          }
          return;
        }

        if (msg.type === 'sync:ready' && typeof msg.seq === 'number') {
          this.lastSyncSeq = Math.max(this.lastSyncSeq, msg.seq);
        } else if (msg.type === 'sync:catchup' && Array.isArray(msg.events)) {
          if (typeof msg.seq === 'number') {
            this.lastSyncSeq = Math.max(this.lastSyncSeq, msg.seq);
          }
          for (const ev of msg.events) {
            this.dispatchMessage(ev);
          }
          return;
        } else if (msg.type === 'sync:entity') {
          if (typeof msg.seq === 'number') {
            this.lastSyncSeq = Math.max(this.lastSyncSeq, msg.seq);
          }
        }

        if (
          this.activeRoomJoin &&
          msg.meetingId === this.activeRoomJoin.meetingId
        ) {
          if (typeof msg.seq === 'number') {
            this.lastRoomSeq = Math.max(this.lastRoomSeq, msg.seq);
          }
          if (msg.type === 'room:state' || msg.type === 'room:delta') {
            this.latestRoomSnapshot = {
              meetingId: String(msg.meetingId),
              msg,
            };
          }
        }

        this.dispatchMessage(msg);
      };

      socket.onclose = () => {
        if (this.ws === socket) {
          this.ws = null;
        }
        if (this.pingTimer !== null) {
          window.clearInterval(this.pingTimer);
          this.pingTimer = null;
        }
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          this.updateStatus('offline');
          return;
        }
        this.scheduleReconnect();
      };

      socket.onerror = () => {
        // onclose always follows and handles backoff
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (typeof window === 'undefined' || this.reconnectTimer !== null) return;
    this.updateStatus('reconnecting');
    const baseDelay = Math.min(8000, 350 * Math.pow(2, Math.min(this.reconnectAttempt, 5)));
    const jitter = Math.floor(Math.random() * 900);
    this.reconnectAttempt += 1;
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.openSocket();
    }, baseDelay + jitter);
  }

  private updateStatus(next: RealtimeConnectionStatus): void {
    if (this.status === next) return;
    this.status = next;
    this.notifyStatus();
  }

  private notifyStatus(): void {
    for (const cb of this.statusListeners) {
      try {
        cb(this.status, this.latencyMs);
      } catch {}
    }
  }

  private dispatchMessage(msg: Record<string, any>): void {
    if (msg.type === 'sync:entity' && typeof msg.opId === 'string') {
      if (this.seenOpIds.has(msg.opId)) return;
      this.seenOpIds.add(msg.opId);
      if (this.seenOpIds.size > 500) {
        const first = this.seenOpIds.values().next().value;
        if (first) this.seenOpIds.delete(first);
      }
    }
    for (const cb of this.messageListeners) {
      try {
        cb(msg);
      } catch {}
    }
  }

  private sendRaw(payload: Record<string, unknown>): boolean {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(payload));
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }

  public send(payload: Record<string, unknown>, options?: { queueIfOffline?: boolean }): boolean {
    this.ensureConnected();
    if (this.sendRaw(payload)) {
      return true;
    }
    if (options?.queueIfOffline) {
      this.outbox.push(payload);
      if (this.outbox.length > 60) {
        this.outbox.shift();
      }
    }
    return false;
  }

  public joinRoom(spec: ActiveRoomJoinSpec): boolean {
    this.activeRoomJoin = spec;
    this.lastRoomSeq = 0;
    this.latestRoomSnapshot = null;
    this.ensureConnected();
    return this.sendRaw({
      type: 'join',
      meetingId: spec.meetingId,
      peer: spec.peer,
      lastSeq: 0,
    });
  }

  public getLatestRoomSnapshot(meetingId: string): Record<string, any> | null {
    if (!this.latestRoomSnapshot || this.latestRoomSnapshot.meetingId !== meetingId) {
      return null;
    }
    return this.latestRoomSnapshot.msg;
  }

  public updateActiveRoomPeerMedia(patch: Partial<ActiveRoomJoinSpec['peer']>): void {
    if (!this.activeRoomJoin) return;
    this.activeRoomJoin = {
      ...this.activeRoomJoin,
      peer: {
        ...this.activeRoomJoin.peer,
        ...patch,
      },
    };
  }

  public leaveRoom(meetingId?: string | null): void {
    const targetId = meetingId || this.activeRoomJoin?.meetingId;
    this.activeRoomJoin = null;
    this.lastRoomSeq = 0;
    this.latestRoomSnapshot = null;
    if (targetId) {
      this.sendRaw({ type: 'leave', meetingId: targetId });
    }
  }

  public sendPresenceHeartbeat(payload: Record<string, unknown>): void {
    this.latestPresencePayload = { type: 'presence:heartbeat', ...payload };
    this.ensureConnected();
    this.sendRaw(this.latestPresencePayload);
  }

  public setPresenceAnalyticsSubscribed(enabled: boolean): void {
    if (this.presenceAnalyticsSubscribed === enabled) return;
    this.presenceAnalyticsSubscribed = enabled;
    if (enabled) {
      this.ensureConnected();
      this.sendRaw({ type: 'subscribe:presence' });
    } else {
      this.sendRaw({ type: 'unsubscribe:presence' });
    }
  }

  public setActiveTenantId(tenantId: string | null): void {
    const normalized = tenantId ? String(tenantId).trim().slice(0, 128) : null;
    if (this.activeTenantId === normalized) return;
    this.activeTenantId = normalized;
    this.ensureConnected();
    this.sendRaw({ type: 'sync:set-tenant', tenantId: normalized });
  }

  public publishEntityDelta(delta: Omit<EntityDeltaMessage, 'opId' | 'ts'>): string {
    const opId = `op_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const ts = Date.now();
    this.seenOpIds.add(opId);
    if (this.seenOpIds.size > 500) {
      const first = this.seenOpIds.values().next().value;
      if (first) this.seenOpIds.delete(first);
    }
    this.send(
      {
        type: 'sync:entity',
        opId,
        entity: delta.entity,
        action: delta.action,
        id: delta.id,
        tenantId: delta.tenantId || this.activeTenantId || undefined,
        data: delta.data,
        ts,
      },
      { queueIfOffline: true }
    );
    return opId;
  }

  public subscribeMessages(listener: MessageListener): () => void {
    this.ensureConnected();
    this.messageListeners.add(listener);
    return () => {
      this.messageListeners.delete(listener);
    };
  }

  public subscribeStatus(listener: StatusListener): () => void {
    this.ensureConnected();
    this.statusListeners.add(listener);
    listener(this.status, this.latencyMs);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  public isConnected(): boolean {
    return this.status === 'connected' && Boolean(this.ws && this.ws.readyState === WebSocket.OPEN);
  }

  public getStatus(): RealtimeConnectionStatus {
    return this.status;
  }

  public getLatencyMs(): number | null {
    return this.latencyMs;
  }
}

export const realtimeClient = new SharedRealtimeClient();
