import { useEffect, useState } from 'react';
import {
  getChapterSpeechText,
  JUMUAH_CHAPTER_SPECS,
  type JumuahChapterId,
  type JumuahChapterMap,
  type JumuahGeneratedChapter,
} from './jumuahIndex';
import type { TaqreerScript } from './types';

export type JumuahAudioStatus = 'idle' | 'loading' | 'playing' | 'paused';

export interface JumuahAudioSnapshot {
  speechId: string | null;
  chapterId: JumuahChapterId | null;
  chunkIndex: number;
  totalChunks: number;
  status: JumuahAudioStatus;
  error: string | null;
}

interface AudioQueueItem {
  chapterId: JumuahChapterId;
  text: string;
  language: 'ur' | 'hi';
}

const MAX_TTS_CHUNK_CHARS = 880;
const MAX_CACHE_ENTRIES = 42;

function splitTextIntoChunks(text: string): string[] {
  const cleaned = text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim();
  if (!cleaned) return [];

  const paragraphs = cleaned
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];

  for (const para of paragraphs) {
    if (para.length <= MAX_TTS_CHUNK_CHARS) {
      chunks.push(para);
      continue;
    }

    // Split long paragraphs on Urdu/Hindi/English sentence endings
    const sentences = para
      .split(/(?<=[۔!؟?!।.])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    let buffer = '';
    for (const sentence of sentences) {
      if (sentence.length > MAX_TTS_CHUNK_CHARS) {
        if (buffer) {
          chunks.push(buffer);
          buffer = '';
        }
        // Hard wrap ultra-long single sentences at word boundaries
        const words = sentence.split(/\s+/);
        let sub = '';
        for (const w of words) {
          if ((sub + ' ' + w).trim().length > MAX_TTS_CHUNK_CHARS) {
            if (sub) chunks.push(sub.trim());
            sub = w;
          } else {
            sub = sub ? `${sub} ${w}` : w;
          }
        }
        if (sub.trim()) chunks.push(sub.trim());
        continue;
      }

      if ((buffer + ' ' + sentence).trim().length > MAX_TTS_CHUNK_CHARS) {
        if (buffer) chunks.push(buffer);
        buffer = sentence;
      } else {
        buffer = buffer ? `${buffer} ${sentence}` : sentence;
      }
    }
    if (buffer.trim()) chunks.push(buffer.trim());
  }

  return chunks;
}

function buildLocalizedAudioError(status: number, rawErr: string, script: TaqreerScript): string {
  if (rawErr === 'GEMINI_API_KEY_NOT_CONFIGURED' || status === 503) {
    if (script === 'ur') return 'آڈیو سروس اس وقت دستیاب نہیں ہے۔ براہ کرم بعد میں کوشش کریں۔';
    if (script === 'hi') return 'ऑडियो सेवा अभी उपलब्ध नहीं है। कृपया बाद में कोशिश करें।';
    return 'Audio service is currently unavailable. Please try again later.';
  }
  if (rawErr === 'QUOTA_COOLDOWN' || rawErr === 'RATE_LIMITED' || status === 429) {
    if (script === 'ur') return 'آڈیو سروس مصروف ہے۔ چند سیکنڈ بعد دوبارہ کوشش کریں۔';
    if (script === 'hi') return 'ऑडियो सेवा व्यस्त है। कुछ सेकंड बाद दोबारा कोशिश करें।';
    return 'Audio service is busy. Please retry in a few seconds.';
  }
  if (script === 'ur') return 'آڈیو چلانے میں دقت آئی۔ براہ کرم دوبارہ کوشش کریں۔';
  if (script === 'hi') return 'ऑडियो चलाने में समस्या आई। कृपया फिर से कोशिश करें।';
  return 'Could not play audio for this chapter. Please retry.';
}

class JumuahAudioController {
  private audio: HTMLAudioElement | null = null;
  private currentObjectUrl: string | null = null;
  private abortController: AbortController | null = null;
  private listeners = new Set<(snap: JumuahAudioSnapshot) => void>();
  private cache = new Map<string, ArrayBuffer>();

  private queue: AudioQueueItem[] = [];
  private activeScript: TaqreerScript = 'ur';
  private activeSpeechId: string | null = null;
  private activeQueueIdx = 0;
  private generationToken = 0;

  private snapshot: JumuahAudioSnapshot = {
    speechId: null,
    chapterId: null,
    chunkIndex: 0,
    totalChunks: 0,
    status: 'idle',
    error: null,
  };

  subscribe(listener: (snap: JumuahAudioSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): JumuahAudioSnapshot {
    return this.snapshot;
  }

  private emit(patch: Partial<JumuahAudioSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const fn of this.listeners) {
      fn(this.snapshot);
    }
  }

  private cleanupAudioElement() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.audio) {
      this.audio.onended = null;
      this.audio.onerror = null;
      this.audio.pause();
      this.audio.src = '';
      this.audio = null;
    }
    if (this.currentObjectUrl) {
      URL.revokeObjectURL(this.currentObjectUrl);
      this.currentObjectUrl = null;
    }
  }

  stop() {
    this.generationToken += 1;
    this.cleanupAudioElement();
    this.queue = [];
    this.activeQueueIdx = 0;
    this.activeSpeechId = null;
    this.emit({
      speechId: null,
      chapterId: null,
      chunkIndex: 0,
      totalChunks: 0,
      status: 'idle',
      error: null,
    });
  }

  togglePause() {
    if (this.snapshot.status === 'playing' && this.audio) {
      this.audio.pause();
      this.emit({ status: 'paused' });
      return;
    }
    if (this.snapshot.status === 'paused' && this.audio) {
      void this.audio
        .play()
        .then(() => {
          this.emit({ status: 'playing', error: null });
        })
        .catch(() => {
          this.emit({
            status: 'idle',
            error: buildLocalizedAudioError(0, 'PLAY_FAILED', this.activeScript),
          });
        });
    }
  }

  async playChapter(
    speechId: string,
    chapter: JumuahGeneratedChapter,
    script: TaqreerScript
  ) {
    if (
      this.snapshot.speechId === speechId &&
      this.snapshot.chapterId === chapter.id &&
      (this.snapshot.status === 'playing' || this.snapshot.status === 'paused')
    ) {
      this.togglePause();
      return;
    }

    const lang: 'ur' | 'hi' = script === 'hi' ? 'hi' : 'ur';
    const chunks = splitTextIntoChunks(getChapterSpeechText(chapter));
    if (chunks.length === 0) return;

    this.activeScript = script;
    this.activeSpeechId = speechId;
    this.queue = chunks.map((text) => ({
      chapterId: chapter.id,
      text,
      language: lang,
    }));
    this.activeQueueIdx = 0;
    this.generationToken += 1;
    const token = this.generationToken;
    this.cleanupAudioElement();
    this.emit({
      speechId,
      chapterId: chapter.id,
      chunkIndex: 1,
      totalChunks: this.queue.length,
      status: 'loading',
      error: null,
    });

    await this.playQueueIndex(0, token);
  }

  async playAllFromChapter(
    speechId: string,
    chapters: JumuahChapterMap,
    startChapterId: JumuahChapterId,
    script: TaqreerScript
  ) {
    const lang: 'ur' | 'hi' = script === 'hi' ? 'hi' : 'ur';
    const startOrder = JUMUAH_CHAPTER_SPECS.find((s) => s.id === startChapterId)?.order ?? 1;
    const items: AudioQueueItem[] = [];

    for (const spec of JUMUAH_CHAPTER_SPECS) {
      if (spec.order < startOrder) continue;
      const ch = chapters[spec.id];
      if (!ch) continue;
      const chunks = splitTextIntoChunks(getChapterSpeechText(ch));
      for (const text of chunks) {
        items.push({ chapterId: ch.id, text, language: lang });
      }
    }

    if (items.length === 0) return;

    this.activeScript = script;
    this.activeSpeechId = speechId;
    this.queue = items;
    this.activeQueueIdx = 0;
    this.generationToken += 1;
    const token = this.generationToken;
    this.cleanupAudioElement();
    this.emit({
      speechId,
      chapterId: items[0].chapterId,
      chunkIndex: 1,
      totalChunks: items.length,
      status: 'loading',
      error: null,
    });

    await this.playQueueIndex(0, token);
  }

  stepChapter(delta: -1 | 1) {
    if (!this.snapshot.chapterId || this.queue.length === 0) return;
    const currentChId = this.snapshot.chapterId;
    if (delta === 1) {
      const nextIdx = this.queue.findIndex(
        (item, idx) => idx > this.activeQueueIdx && item.chapterId !== currentChId
      );
      if (nextIdx !== -1) {
        this.generationToken += 1;
        this.cleanupAudioElement();
        void this.playQueueIndex(nextIdx, this.generationToken);
      }
    } else {
      let idx = this.activeQueueIdx - 1;
      while (idx >= 0 && this.queue[idx].chapterId === currentChId) {
        idx -= 1;
      }
      if (idx >= 0) {
        const targetCh = this.queue[idx].chapterId;
        while (idx > 0 && this.queue[idx - 1].chapterId === targetCh) {
          idx -= 1;
        }
        this.generationToken += 1;
        this.cleanupAudioElement();
        void this.playQueueIndex(idx, this.generationToken);
      }
    }
  }

  private async fetchChunkAudio(item: AudioQueueItem, signal: AbortSignal): Promise<ArrayBuffer> {
    const cacheKey = `${item.language}::${item.text}`;
    const existing = this.cache.get(cacheKey);
    if (existing) {
      return existing.slice(0);
    }

    const res = await fetch('/api/urdu-tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: item.text,
        style: 'taqreer',
        language: item.language,
      }),
      signal,
    });

    if (!res.ok) {
      let errCode = '';
      try {
        const data = (await res.json()) as { error?: string };
        errCode = data?.error || '';
      } catch {
        // Non-JSON error
      }
      throw new Error(`${res.status}::${errCode}`);
    }

    const buffer = await res.arrayBuffer();
    if (this.cache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) this.cache.delete(oldestKey);
    }
    this.cache.set(cacheKey, buffer.slice(0));
    return buffer;
  }

  private async playQueueIndex(idx: number, token: number) {
    if (token !== this.generationToken) return;
    if (idx < 0 || idx >= this.queue.length) {
      this.stop();
      return;
    }

    const item = this.queue[idx];
    this.activeQueueIdx = idx;
    this.emit({
      speechId: this.activeSpeechId,
      chapterId: item.chapterId,
      chunkIndex: idx + 1,
      totalChunks: this.queue.length,
      status: 'loading',
      error: null,
    });

    const controller = new AbortController();
    this.abortController = controller;

    try {
      const wavBuffer = await this.fetchChunkAudio(item, controller.signal);
      if (token !== this.generationToken) return;

      const blob = new Blob([wavBuffer], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      this.currentObjectUrl = url;

      const audio = new Audio(url);
      this.audio = audio;

      audio.onended = () => {
        if (token !== this.generationToken) return;
        this.cleanupAudioElement();
        if (idx + 1 < this.queue.length) {
          void this.playQueueIndex(idx + 1, token);
        } else {
          this.stop();
        }
      };

      audio.onerror = () => {
        if (token !== this.generationToken) return;
        this.cleanupAudioElement();
        this.emit({
          status: 'idle',
          error: buildLocalizedAudioError(0, 'AUDIO_ERROR', this.activeScript),
        });
      };

      await audio.play();
      if (token !== this.generationToken) return;
      this.emit({ status: 'playing', error: null });

      // Prefetch next chunk silently for seamless Mimbar flow
      const nextItem = this.queue[idx + 1];
      if (nextItem) {
        const prefetchKey = `${nextItem.language}::${nextItem.text}`;
        if (!this.cache.has(prefetchKey)) {
          void this.fetchChunkAudio(nextItem, new AbortController().signal).catch(() => {
            // Silent prefetch error ignored; real fetch will run when needed
          });
        }
      }
    } catch (err) {
      if (controller.signal.aborted || token !== this.generationToken) return;
      const msg = err instanceof Error ? err.message : '';
      const [statusStr, errCode] = msg.split('::');
      const status = Number(statusStr) || 0;
      this.emit({
        status: 'idle',
        error: buildLocalizedAudioError(status, errCode || msg, this.activeScript),
      });
    }
  }
}

export const jumuahAudioController = new JumuahAudioController();

export function useJumuahAudio(): JumuahAudioSnapshot {
  const [snap, setSnap] = useState<JumuahAudioSnapshot>(() =>
    jumuahAudioController.getSnapshot()
  );

  useEffect(() => {
    return jumuahAudioController.subscribe(setSnap);
  }, []);

  return snap;
}
