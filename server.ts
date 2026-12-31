import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import http from 'http';
import fs from 'fs/promises';
import { createReadStream, createWriteStream } from 'fs';
import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import * as webpush from 'web-push';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { buildAndroidApkProjectZip } from './android-project-builder.ts';
import {
  PLAYSTORE_APP_VERSION,
  PLAYSTORE_DEVELOPER_NAME,
  PLAYSTORE_SUPPORT_EMAIL,
  buildPlayStoreAndroidAabProjectZip,
  buildPlayStoreAssetLinksJson,
  getConfiguredPlayStorePackageName,
  getConfiguredSha256Fingerprints,
  renderAccountDeletionHtml,
  renderPrivacyPolicyHtml,
  renderTermsOfServiceHtml,
} from './playstore-compliance.ts';
import {
  DAILY_HADITH_BANK,
  getCycleDayIndex,
  type HadithLanguage,
  type HadithPrayerKey,
} from './src/lib/dailyHadiths.ts';
import { buildPureUrduPrayerFazilatScript } from './src/lib/prayerVirtues.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type PrayerKey = HadithPrayerKey;
type LangKey = HadithLanguage;

const VALID_PRAYERS = new Set<PrayerKey>(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
const VALID_LANGS = new Set<LangKey>(['ur', 'hi', 'en']);

const HUMAN_MALE_VOICE_NAME = 'Fenrir';

const TTS_VOICE_STYLES: Record<'ur' | 'hi', Record<string, string>> = {
  ur: {
    devotional:
      'Speak like a real, warm, compassionate South Asian man in his late 30s speaking natural conversational Urdu in person. Calm, heartfelt human tone with gentle warmth, natural breathing pauses, clear Urdu and Arabic pronunciation, and respectful pause after Sallallahu Alaihi Wasallam. Completely natural human voice, never robotic or stiff.',
    hadith:
      'Speak like a real, warm, articulate South Asian man narrating a sacred Hadith in pure natural Urdu as if talking kindly to family and Masjid listeners in person. Rich, soothing human voice with natural emotion, gentle breathing pauses between sentences, crisp pronunciation, and respectful pause after Sallallahu Alaihi Wasallam. Never robotic.',
    news:
      'Speak like a real, natural, warm South Asian male Urdu news presenter sharing today’s headlines clearly and conversationally. Crisp, lively human intonation, smooth natural pacing, and authentic Urdu pronunciation—never robotic or monotone.',
    post:
      'Speak like a real, friendly South Asian man reading a community update aloud in clear, natural conversational Urdu with genuine human warmth and smooth phrasing.',
    dictionary:
      'Speak like a real, patient South Asian male teacher pronouncing Urdu, Arabic, and Persian words and meanings calmly and clearly in a warm human voice.',
    book:
      'Speak like a real, gentle South Asian male storyteller and scholar reading an Islamic book passage aloud in smooth, warm, natural Urdu with soft pauses and heartfelt human cadence.',
    taqreer:
      'Deliver this speech like an authentic, passionate South Asian Islamic Khateeb addressing a Masjid gathering from the Mimbar in commanding, deeply heartfelt Urdu. Use dynamic stage energy: solemn, reverent Arabic pronunciation for Khutbah and Qur’anic verses; soulful, rhythmic fervor on Urdu couplets (Ash’ar); dramatic breathing pauses before strong reminders; rising emotional intensity during the climax; and humble, tearful sincerity in the closing Dua. Never flat, monotone, or robotic.',
  },
  hi: {
    devotional:
      'Speak like a real, warm, compassionate Indian man in his late 30s speaking fluent, natural Hindi in person. Calm, heartfelt human voice with gentle warmth, natural breathing pauses, and clear Hindi-Urdu pronunciation. Completely human, never robotic or stiff.',
    hadith:
      'Speak like a real, warm, articulate Indian man narrating a Hadith in clear, natural everyday Hindi as if speaking kindly to listeners in person. Soothing human tone, unhurried pace, gentle emotion, and natural pauses between sentences. Never robotic.',
    news:
      'Speak like a real, natural, warm Indian male Hindi news presenter reading headlines clearly and conversationally. Lively human intonation, crisp standard Hindi pronunciation, and natural rhythm—never robotic or monotone.',
    post:
      'Speak like a real, friendly Indian man reading a community announcement aloud in warm, clear conversational Hindi with natural human rhythm.',
    dictionary:
      'Speak like a real, patient Indian male teacher pronouncing words and their Hindi-Urdu meanings calmly and clearly in a warm, natural human voice.',
    book:
      'Speak like a real, gentle Indian male narrator reading a book passage aloud in smooth, warm, natural Hindi with relaxed human pacing and natural pauses.',
    taqreer:
      'Deliver this speech like an authentic, passionate Indian Islamic Khateeb addressing a Jalsa gathering from the Mimbar in commanding, deeply heartfelt Hindi. Use dynamic stage energy: reverent Arabic pronunciation for Khutbah and Qur’anic verses; soulful, rhythmic fervor on poetic couplets (Ash’ar); impactful breathing pauses before key moral reminders; rising emotional intensity on the climax; and humble sincerity in the closing Dua. Never flat, monotone, or robotic.',
  },
};

function detectVoiceLang(text: string, requestedLang?: unknown): 'ur' | 'hi' {
  const reqStr = typeof requestedLang === 'string' ? requestedLang.trim().toLowerCase() : '';
  const devanagariCount = (text.match(/[\u0900-\u097F]/g) || []).length;
  const urduArabicCount = (text.match(/[\u0600-\u06FF]/g) || []).length;
  if (devanagariCount > urduArabicCount && devanagariCount >= 3) {
    return 'hi';
  }
  if (urduArabicCount > devanagariCount && urduArabicCount >= 3) {
    return 'ur';
  }
  if (reqStr === 'hi') return 'hi';
  return 'ur';
}

function getHumanMaleVoiceStyle(styleKey: string, lang: 'ur' | 'hi'): string {
  const langMap = TTS_VOICE_STYLES[lang] || TTS_VOICE_STYLES.ur;
  return langMap[styleKey] || langMap.book;
}

const MAX_RAM_AUDIO_ENTRIES = 160;
const audioCache = new Map<string, Buffer>();
const inflightGenerations = new Map<string, Promise<Buffer>>();

function putRamAudioCache(key: string, wav: Buffer): void {
  if (audioCache.has(key)) {
    audioCache.delete(key);
  } else if (audioCache.size >= MAX_RAM_AUDIO_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) audioCache.delete(oldestKey);
  }
  audioCache.set(key, wav);
}

let geminiClient: GoogleGenAI | null = null;
let geminiInteractionsClient: GoogleGenAI | null = null;

// Dedicated v1beta audio client required by Gemini 3.8 TTS models (SDK 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

type KhutbahVoicePreset = 'haram_imam' | 'calm_teaching';

const KHUTBAH_VOICE_PRESETS: Record<
  KhutbahVoicePreset,
  { voice: string; style: string }
> = {
  haram_imam: {
    voice: 'Charon',
    style:
      'Recite this classical Arabic Khutbah from the Mimbar with the majestic, reverent, resonant baritone voice and solemn tone of a Haram/Kaaba Imam in Makkah. Use authentic classical Fusha Arabic pronunciation honoring all Harkat diacritics precisely. Begin praises (Alhamdulillah, Innal Hamda Lillah) with commanding dignity and warmth; give reverent elongation (Madd) and serene pauses on Qur’anic verses and Durood (Sallallahu Alaihi Wasallam); maintain steady measured gravitas throughout; deliver closing supplications (Dua) with heartfelt humility and tenderness. Never rush, never flat, never robotic.',
  },
  calm_teaching: {
    voice: 'Fenrir',
    style:
      'Recite this classical Arabic Khutbah calmly, gently, and with crystal-clear scholarly articulation suitable for learning, reflection, and memorization. Honor every Arabic consonant, elongation, and Harkat diacritic cleanly at a steady, unhurried pace with clear breathing pauses between clauses and respectful pauses after Qur’anic verses and Durood. Warm, composed, deeply respectful human voice—never robotic.',
  },
};

async function generateKhutbahImamWav(
  cacheKey: string,
  arabicText: string,
  preset: KhutbahVoicePreset
): Promise<Buffer> {
  const safeKey = sanitizeCacheKey(cacheKey);
  const cached = audioCache.get(safeKey);
  if (cached) return cached;

  const existingPromise = inflightGenerations.get(safeKey);
  if (existingPromise) return existingPromise;

  const presetConfig = KHUTBAH_VOICE_PRESETS[preset] || KHUTBAH_VOICE_PRESETS.haram_imam;

  const task = (async () => {
    const diskCached = await readDiskCache(safeKey);
    if (diskCached) {
      putRamAudioCache(safeKey, diskCached);
      return diskCached;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
    }

    const withTimeout = <T,>(promise: Promise<T>, ms: number, label: string): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_, reject) =>
          setTimeout(() => reject(new Error(`${label}_TIMEOUT_${ms}MS`)), ms)
        ),
      ]);

    const modelOrder: Array<{ model: string; timeoutMs: number }> = [
      // Primary: Flagship Gemini 3.8 Flash TTS for custom Haram/Kaaba Imam voice design
      { model: 'gemini-3.8-flash-tts', timeoutMs: 28000 },
      // Secondary fallback: High-throughput Gemini 3.8 Flash-Lite TTS
      { model: 'gemini-3.8-flash-lite-tts', timeoutMs: 24000 },
    ];

    let wavBuffer: Buffer | null = null;
    let lastError: unknown = null;
    let allModelsCoolingDown = true;

    for (const candidate of modelOrder) {
      const cooldownKey = `khutbah:${candidate.model}`;
      const cooldownEnd = modelCooldownUntil.get(cooldownKey) || 0;
      if (Date.now() < cooldownEnd) {
        continue;
      }
      allModelsCoolingDown = false;

      try {
        const interaction = await withTimeout(
          audioAi.interactions.create({
            model: candidate.model,
            input: [
              {
                type: 'text',
                text: arabicText,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style: presetConfig.style,
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [
                {
                  language: 'ar-SA',
                  voice: presetConfig.voice,
                },
              ],
            },
            store: false,
          }),
          candidate.timeoutMs,
          candidate.model.toUpperCase()
        );

        const base64Audio = interaction.output_audio?.data;
        if (base64Audio) {
          const decoded = Buffer.from(base64Audio, 'base64');
          if (decoded.length > 44) {
            wavBuffer = decoded;
            break;
          }
        }
      } catch (err) {
        lastError = err;
        if (isQuotaOrRateError(err)) {
          const msg = err instanceof Error ? err.message : String(err || '');
          const isDaily = msg.includes('PerDay') || msg.includes('RPD');
          modelCooldownUntil.set(
            cooldownKey,
            Date.now() + (isDaily ? 5 * 60 * 1000 : 45 * 1000)
          );
          continue;
        }
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    if (!wavBuffer || wavBuffer.length <= 44) {
      if (allModelsCoolingDown) {
        throw new Error('QUOTA_COOLDOWN');
      }
      throw lastError instanceof Error ? lastError : new Error('EMPTY_AUDIO_RESPONSE');
    }

    putRamAudioCache(safeKey, wavBuffer);
    void writeDiskCache(safeKey, wavBuffer);
    return wavBuffer;
  })();

  inflightGenerations.set(safeKey, task);
  try {
    return await task;
  } finally {
    inflightGenerations.delete(safeKey);
  }
}

type PoetryVoicePreset = 'taht_ul_lafz' | 'tarannum';

const POETRY_VOICE_PRESETS: Record<
  PoetryVoicePreset,
  { voice: string; style: string }
> = {
  taht_ul_lafz: {
    voice: 'Charon',
    style:
      'Recite like a real, seasoned South Asian Urdu shayar on stage at an intimate candlelit Mushaira (Taht-ul-Lafz). Warm, grounded, heartfelt human baritone with natural chest resonance, authentic classical Urdu diction, unhurried poetic cadence, gentle emotional tremor on poignant words, soft natural breaths at line breaks, and lingering waqfa pauses between couplets. Sound completely alive and human — never flat, hurried, theatrical-robotic, or synthetic. Unaccompanied voice only.',
  },
  tarannum: {
    voice: 'Fenrir',
    style:
      'Recite like a real, deeply moved South Asian Urdu poet delivering tender, soulful Mushaira Tarannum (unaccompanied soft melodic recitation, voice only). Warm, human, aching intimacy with authentic Urdu pronunciation, unhurried rhythmic meter, delicate elongation on rhyming words (qafiya/radeef), natural gentle breathing at pauses, and heartfelt sincerity — never stiff, metallic, or robotic.',
  },
};

/**
 * Adds gentle <breath> tags at natural couplet/stanza boundaries so the
 * flagship TTS model paces poetry like a living human shayar in a mehfil.
 */
function formatPoetryWithNaturalBreaths(rawText: string): string {
  const lines = rawText
    .split('\n')
    .map((ln) => ln.trim())
    .filter(Boolean);
  if (lines.length === 0) return rawText.trim();
  const out: string[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (i > 0 && i % 2 === 0 && !lines[i].startsWith('<breath>')) {
      out.push(`<breath> ${lines[i]}`);
    } else {
      out.push(lines[i]);
    }
  }
  return out.join('\n');
}

function ensureWavContainer(raw: Buffer, mimeType?: string): Buffer {
  if (
    raw.length > 44 &&
    raw.subarray(0, 4).toString('ascii') === 'RIFF' &&
    raw.subarray(8, 12).toString('ascii') === 'WAVE'
  ) {
    return raw;
  }
  // Parse sample rate from mimeType such as "audio/L16;codec=pcm;rate=24000"
  const rateMatch = String(mimeType || '').match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Math.max(8000, Math.min(48000, Number(rateMatch[1]))) : 24000;
  const aligned = raw.length % 2 === 0 ? raw : raw.subarray(0, raw.length - 1);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + aligned.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // Mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28); // Byte rate
  header.writeUInt16LE(2, 32); // Block align
  header.writeUInt16LE(16, 34); // Bits per sample
  header.write('data', 36);
  header.writeUInt32LE(aligned.length, 40);
  return Buffer.concat([header, aligned]);
}

async function generateUrduPoetryWav(
  cacheKey: string,
  poetryText: string,
  preset: PoetryVoicePreset
): Promise<Buffer> {
  const safeKey = sanitizeCacheKey(cacheKey);
  const cached = audioCache.get(safeKey);
  if (cached) return cached;

  const existingPromise = inflightGenerations.get(safeKey);
  if (existingPromise) return existingPromise;

  const presetConfig = POETRY_VOICE_PRESETS[preset] || POETRY_VOICE_PRESETS.taht_ul_lafz;
  const voicedText = formatPoetryWithNaturalBreaths(poetryText);

  const task = (async () => {
    const diskCached = await readDiskCache(safeKey);
    if (diskCached) {
      putRamAudioCache(safeKey, diskCached);
      return diskCached;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
    }

    const withTimeout = <T,>(promise: Promise<T>, ms: number, label: string): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_, reject) =>
          setTimeout(() => reject(new Error(`${label}_TIMEOUT_${ms}MS`)), ms)
        ),
      ]);

    const modelOrder: Array<{ model: string; timeoutMs: number }> = [
      // Primary: Flagship Gemini 3.8 Flash TTS for most human, soulful Mushaira voice
      { model: 'gemini-3.8-flash-tts', timeoutMs: 36000 },
      // Secondary fallback: High-throughput Gemini 3.8 Flash-Lite TTS
      { model: 'gemini-3.8-flash-lite-tts', timeoutMs: 28000 },
    ];

    let wavBuffer: Buffer | null = null;
    let lastError: unknown = null;
    let allModelsCoolingDown = true;
    let sawDailyQuota = false;

    for (const candidate of modelOrder) {
      const cooldownKey = `poetry:${candidate.model}`;
      const cooldownEnd = modelCooldownUntil.get(cooldownKey) || 0;
      if (Date.now() < cooldownEnd) {
        if (cooldownEnd - Date.now() > 60 * 1000) sawDailyQuota = true;
        continue;
      }
      allModelsCoolingDown = false;

      try {
        const interaction = await withTimeout(
          audioAi.interactions.create(
            {
              model: candidate.model,
              input: [
                {
                  type: 'text',
                  text: voicedText,
                  annotations: [
                    {
                      type: 'speech_metadata',
                      style: presetConfig.style,
                    },
                  ],
                },
              ],
              response_format: { type: 'audio' },
              generation_config: {
                speech_config: [
                  {
                    language: 'ur-PK',
                    voice: presetConfig.voice,
                  },
                ],
              },
              store: false,
            },
            { maxRetries: 0 } as Record<string, unknown>
          ),
          candidate.timeoutMs,
          candidate.model.toUpperCase()
        );

        const base64Audio = interaction.output_audio?.data;
        if (base64Audio) {
          const decoded = ensureWavContainer(Buffer.from(base64Audio, 'base64'), 'audio/wav');
          if (decoded.length > 44) {
            wavBuffer = decoded;
            break;
          }
        }
      } catch (err) {
        lastError = err;
        if (isQuotaOrRateError(err)) {
          const isDaily = isDailyQuotaError(err);
          if (isDaily) sawDailyQuota = true;
          modelCooldownUntil.set(
            cooldownKey,
            Date.now() + (isDaily ? 10 * 60 * 1000 : 45 * 1000)
          );
          continue;
        }
        await new Promise((r) => setTimeout(r, 200));
      }
    }

    // Tertiary studio fallback: Gemini 2.5 Flash Preview TTS (separate quota pool, raw L16 PCM -> WAV)
    if (!wavBuffer || wavBuffer.length <= 44) {
      const fallbackModel = 'gemini-2.5-flash-preview-tts';
      const fallbackCooldownKey = `poetry:${fallbackModel}`;
      const fallbackCooldownEnd = modelCooldownUntil.get(fallbackCooldownKey) || 0;
      if (Date.now() >= fallbackCooldownEnd) {
        allModelsCoolingDown = false;
        const cleanLines = poetryText
          .replace(/<breath>/gi, '')
          .split('\n')
          .map((ln) => ln.trim())
          .filter(Boolean)
          .join('\n');
        const styleDirective =
          preset === 'tarannum'
            ? 'Recite this Urdu poetry in warm, soulful, unaccompanied Mushaira Tarannum with unhurried pacing and natural gentle pauses between couplets'
            : 'Recite this Urdu poetry in a warm, heartfelt, natural South Asian male Mushaira Taht-ul-Lafz voice with gentle unhurried pacing and natural pauses between couplets';
        try {
          const res = await withTimeout(
            audioAi.models.generateContent({
              model: fallbackModel,
              contents: [
                {
                  role: 'user',
                  parts: [{ text: `${styleDirective}:\n${cleanLines}` }],
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: presetConfig.voice },
                  },
                },
              },
            }),
            32000,
            'GEMINI-2.5-FLASH-PREVIEW-TTS'
          );
          const audioPart = res.candidates?.[0]?.content?.parts?.find((part) => part.inlineData?.data);
          const b64 = audioPart?.inlineData?.data;
          if (b64) {
            const decoded = ensureWavContainer(
              Buffer.from(b64, 'base64'),
              audioPart?.inlineData?.mimeType
            );
            if (decoded.length > 44) {
              wavBuffer = decoded;
            }
          }
        } catch (err) {
          lastError = err;
          if (isQuotaOrRateError(err)) {
            const isDaily = isDailyQuotaError(err);
            if (isDaily) sawDailyQuota = true;
            modelCooldownUntil.set(
              fallbackCooldownKey,
              Date.now() + (isDaily ? 10 * 60 * 1000 : 45 * 1000)
            );
          }
        }
      }
    }

    if (!wavBuffer || wavBuffer.length <= 44) {
      if (sawDailyQuota) {
        throw new Error('FREE_TIER_DAILY_QUOTA');
      }
      if (allModelsCoolingDown) {
        throw new Error('QUOTA_COOLDOWN');
      }
      throw lastError instanceof Error ? lastError : new Error('EMPTY_AUDIO_RESPONSE');
    }

    putRamAudioCache(safeKey, wavBuffer);
    void writeDiskCache(safeKey, wavBuffer);
    return wavBuffer;
  })();

  inflightGenerations.set(safeKey, task);
  try {
    return await task;
  } finally {
    inflightGenerations.delete(safeKey);
  }
}



function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

function getInteractionsGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!geminiInteractionsClient) {
    geminiInteractionsClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiInteractionsClient;
}

const DISK_CACHE_DIR_PRIMARY = path.resolve(process.cwd(), '.data', 'human-voice-cache-v5');
const DISK_CACHE_DIR_FALLBACK = path.resolve(os.tmpdir(), 'human-voice-cache-v5');

// Per-model cooldown tracker so a transient limit on one model never locks out the fallback model
const modelCooldownUntil = new Map<string, number>();

function isQuotaOrRateError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('Quota exceeded') ||
    msg.includes('Rate limit exceeded') ||
    msg.includes('RATE_LIMIT')
  );
}

function isDailyQuotaError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err || '')).toLowerCase();
  return (
    msg.includes('perday') ||
    msg.includes('per day') ||
    msg.includes('rpd') ||
    msg.includes('free tier')
  );
}

function sanitizeCacheKey(rawKey: string): string {
  const clean = rawKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
  return clean.length >= 4 ? clean : `voice_${crypto.createHash('sha256').update(rawKey).digest('hex').slice(0, 24)}`;
}

function resolveSafeCachePath(baseDir: string, safeKey: string): string | null {
  const resolvedBase = path.resolve(baseDir);
  const candidate = path.resolve(resolvedBase, `${safeKey}.wav`);
  if (!candidate.startsWith(resolvedBase + path.sep)) {
    return null;
  }
  return candidate;
}

async function readDiskCache(cacheKey: string): Promise<Buffer | null> {
  const safeKey = sanitizeCacheKey(cacheKey);
  for (const dir of [DISK_CACHE_DIR_PRIMARY, DISK_CACHE_DIR_FALLBACK]) {
    const filePath = resolveSafeCachePath(dir, safeKey);
    if (!filePath) continue;
    try {
      const data = await fs.readFile(filePath);
      if (data.length > 44) return data;
    } catch {
      // cache miss
    }
  }
  return null;
}

async function writeDiskCache(cacheKey: string, wavBuffer: Buffer): Promise<void> {
  const safeKey = sanitizeCacheKey(cacheKey);
  for (const dir of [DISK_CACHE_DIR_PRIMARY, DISK_CACHE_DIR_FALLBACK]) {
    const filePath = resolveSafeCachePath(dir, safeKey);
    if (!filePath) continue;
    try {
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(filePath, wavBuffer);
      return;
    } catch {
      // try fallback directory
    }
  }
}

async function generateHumanVoiceWav(
  cacheKey: string,
  spokenText: string,
  voiceStyle: string
): Promise<Buffer> {
  const safeKey = sanitizeCacheKey(cacheKey);
  const cached = audioCache.get(safeKey);
  if (cached) return cached;

  const existingPromise = inflightGenerations.get(safeKey);
  if (existingPromise) return existingPromise;

  const task = (async () => {
    const diskCached = await readDiskCache(safeKey);
    if (diskCached) {
      putRamAudioCache(safeKey, diskCached);
      return diskCached;
    }

    const ai = getGeminiClient();
    if (!ai) {
      throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
    }

    const extractWav = (response: Awaited<ReturnType<typeof ai.models.generateContent>>): Buffer | null => {
      const parts = response.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((part) => part.inlineData?.data);
      const base64Audio = audioPart?.inlineData?.data;
      return base64Audio ? Buffer.from(base64Audio, 'base64') : null;
    };

    const withTimeout = <T,>(promise: Promise<T>, ms: number, label: string): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_, reject) =>
          setTimeout(() => reject(new Error(`${label}_TIMEOUT_${ms}MS`)), ms)
        ),
      ]);

    const modelOrder: Array<{ model: string; timeoutMs: number }> = [
      // Primary: High-efficiency, low-latency, high-throughput Gemini 3.8 Flash-Lite TTS
      { model: 'gemini-3.8-flash-lite-tts', timeoutMs: 22000 },
      // Secondary fallback: Flagship Gemini 3.8 Flash TTS
      { model: 'gemini-3.8-flash-tts', timeoutMs: 24000 },
    ];

    let wavBuffer: Buffer | null = null;
    let lastError: unknown = null;
    let allModelsCoolingDown = true;

    for (const candidate of modelOrder) {
      const cooldownEnd = modelCooldownUntil.get(candidate.model) || 0;
      if (Date.now() < cooldownEnd) {
        continue;
      }
      allModelsCoolingDown = false;

      try {
        const res = await withTimeout(
          ai.models.generateContent({
            model: candidate.model,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: spokenText,
                    speechMetadata: {
                      style: voiceStyle,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: HUMAN_MALE_VOICE_NAME },
                },
              },
            },
          }),
          candidate.timeoutMs,
          candidate.model.toUpperCase()
        );

        const extracted = extractWav(res);
        if (extracted && extracted.length > 44) {
          wavBuffer = extracted;
          break;
        }
      } catch (err) {
        lastError = err;
        if (isQuotaOrRateError(err)) {
          const msg = err instanceof Error ? err.message : String(err || '');
          const isDaily = msg.includes('PerDay') || msg.includes('RPD');
          // Per-model cooldown ONLY — immediately falls through to try the secondary model!
          modelCooldownUntil.set(
            candidate.model,
            Date.now() + (isDaily ? 5 * 60 * 1000 : 45 * 1000)
          );
          continue;
        }
        // Small backoff before trying secondary model on transient errors
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    if (!wavBuffer || wavBuffer.length <= 44) {
      if (allModelsCoolingDown) {
        throw new Error('QUOTA_COOLDOWN');
      }
      throw lastError instanceof Error ? lastError : new Error('EMPTY_AUDIO_RESPONSE');
    }

    putRamAudioCache(safeKey, wavBuffer);
    void writeDiskCache(safeKey, wavBuffer);
    return wavBuffer;
  })();

  inflightGenerations.set(safeKey, task);
  try {
    return await task;
  } finally {
    inflightGenerations.delete(safeKey);
  }
}

async function resolveVoiceRequest(
  prayerKeyRaw: unknown,
  hadithIdRaw: unknown,
  dayRaw: unknown,
  langRaw?: unknown
): Promise<Buffer | null> {
  const requestedLang: 'ur' | 'hi' =
    typeof langRaw === 'string' && langRaw.trim().toLowerCase() === 'hi' ? 'hi' : 'ur';

  const hadithId = typeof hadithIdRaw === 'string' ? hadithIdRaw.trim() : '';
  if (hadithId) {
    const entry = DAILY_HADITH_BANK.find((item) => item.id === hadithId);
    if (!entry) return null;

    if (requestedLang === 'hi') {
      const rawHindi = entry.hi.spoken.replace(/^नमाज़ का वक़्त क़रीब आ रहा है।\s*/u, '').trim();
      const cleanHindi = rawHindi
        .replace(/ﷺ/g, ' सल्लल्लाहु अलैहि वसल्लम, ')
        .replace(/\s+/g, ' ')
        .trim();
      const spokenWithRef = entry.hi.reference
        ? `${cleanHindi}। हवाला: ${entry.hi.reference}।`
        : cleanHindi;
      return generateHumanVoiceWav(
        `hadith_v5_${entry.id}_hi`,
        spokenWithRef,
        getHumanMaleVoiceStyle('hadith', 'hi')
      );
    }

    const rawUrdu = entry.ur.spoken.replace(/^نماز کا وقت قریب آ رہا ہے۔\s*/u, '').trim();
    const naturalUrduScript = rawUrdu
      .replace(/ﷺ/g, ' صلی اللہ علیہ وسلم، ')
      .replace(/\s+/g, ' ')
      .trim();
    const spokenWithRef = entry.ur.reference
      ? `${naturalUrduScript} ۔ حوالہ: ${entry.ur.reference}۔`
      : naturalUrduScript;
    return generateHumanVoiceWav(
      `hadith_v5_${entry.id}_ur`,
      spokenWithRef,
      getHumanMaleVoiceStyle('hadith', 'ur')
    );
  }

  const prayerKey = String(prayerKeyRaw || '').toLowerCase() as PrayerKey;
  if (!VALID_PRAYERS.has(prayerKey)) return null;

  const dayIndex =
    dayRaw !== undefined && dayRaw !== null && dayRaw !== '' && Number.isFinite(Number(dayRaw))
      ? Number(dayRaw)
      : getCycleDayIndex(new Date());

  const { hadithId: resolvedHadithId, text } = buildPureUrduPrayerFazilatScript(prayerKey, dayIndex);
  const naturalFazilat = text.replace(/ﷺ/g, ' صلی اللہ علیہ وسلم، ').replace(/\s+/g, ' ').trim();
  return generateHumanVoiceWav(
    `fazilat_v5_${prayerKey}_${resolvedHadithId}_ur`,
    naturalFazilat,
    getHumanMaleVoiceStyle('devotional', 'ur')
  );
}

async function startServer() {
  const app = express();
  app.set('x-powered-by', false);
  app.use((_req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), autoplay=(self)');
    next();
  });

  // Lightweight native zlib gzip compression for JSON APIs (reduces 100-user bandwidth by ~70%)
  app.use((req, res, next) => {
    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    if (!acceptEncoding.includes('gzip') || !req.path.startsWith('/api/')) {
      next();
      return;
    }
    const origJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      try {
        const raw = Buffer.from(JSON.stringify(body), 'utf8');
        if (raw.length < 1024) {
          return origJson(body);
        }
        const compressed = zlib.gzipSync(raw, { level: 6 });
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        res.setHeader('Content-Length', String(compressed.length));
        return res.end(compressed);
      } catch {
        return origJson(body);
      }
    }) as typeof res.json;
    next();
  });

  // Scoped 10MB JSON parser strictly for multimodal photo & PDF/document Q&A on /api/ai/stream
  app.use('/api/ai/stream', express.json({ limit: '10mb' }));
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, ttsConfigured: Boolean(getGeminiClient()) });
  });

  // ── Member Read-Only PIN Verification, Metadata & Sadar/Khazanchi Rotation (Salted scrypt + Rate Limiter) ──
  const PIN_DATA_DIR = path.join(process.cwd(), '.data');
  const PIN_STORE_FILE_PRIMARY = path.join(PIN_DATA_DIR, 'masjid-member-pins-v1.json');
  const PIN_STORE_FILE_FALLBACK = path.join(os.tmpdir(), 'masjid-member-pins-v1.json');
  const ENV_DEFAULT_PIN = String(process.env.MEMBER_PIN_DEFAULT || '').trim();
  const DEFAULT_MEMBER_PIN = /^\d{4}(\d{2})?$/.test(ENV_DEFAULT_PIN) ? ENV_DEFAULT_PIN : '0786';
  const BOOTSTRAP_SADAR_EMAIL_SERVER = 'r15anwarul80@gmail.com';
  const PIN_SALT_PREFIX = 'masjid_member_ro_v1_';
  const AUTHORIZED_PIN_OFFICER_ROLES = new Set([
    'sadar',
    'admin',
    'masjid_khazanchi',
    'muawin_khazanchi',
    'madrasa_khazanchi',
  ]);

  interface PinRecord {
    salt: string;
    hash: string;
    version: number;
    length: 4 | 6;
    isDefault: boolean;
    updatedAt: string;
    updatedByRole?: string;
    updatedByLabel?: string;
  }

  let memberPinStore: Record<string, PinRecord> = {};
  const pinAttemptsByIp = new Map<string, { count: number; resetAt: number }>();

  function hashPinWithSalt(pin: string, salt: string): string {
    return crypto.scryptSync(`${PIN_SALT_PREFIX}${pin}`, salt, 32).toString('hex');
  }

  function createPinRecord(
    pin: string,
    options?: {
      version?: number;
      isDefault?: boolean;
      updatedByRole?: string;
      updatedByLabel?: string;
    }
  ): PinRecord {
    const salt = crypto.randomBytes(16).toString('hex');
    return {
      salt,
      hash: hashPinWithSalt(pin, salt),
      version: Math.max(1, Math.floor(options?.version ?? 1)),
      length: pin.length === 6 ? 6 : 4,
      isDefault: Boolean(options?.isDefault),
      updatedAt: new Date().toISOString(),
      updatedByRole: options?.updatedByRole,
      updatedByLabel: options?.updatedByLabel,
    };
  }

  function normalizePinRecord(raw: any): PinRecord | null {
    if (!raw || typeof raw !== 'object' || typeof raw.salt !== 'string' || typeof raw.hash !== 'string') {
      return null;
    }
    return {
      salt: raw.salt,
      hash: raw.hash,
      version: typeof raw.version === 'number' && raw.version >= 1 ? Math.floor(raw.version) : 1,
      length: raw.length === 6 ? 6 : 4,
      isDefault: typeof raw.isDefault === 'boolean' ? raw.isDefault : false,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
      updatedByRole: typeof raw.updatedByRole === 'string' ? raw.updatedByRole : undefined,
      updatedByLabel: typeof raw.updatedByLabel === 'string' ? raw.updatedByLabel : undefined,
    };
  }

  function toPublicPinMeta(tenantId: string, rec: PinRecord) {
    return {
      tenantId,
      version: rec.version,
      length: rec.length,
      isDefault: rec.isDefault,
      updatedAt: rec.updatedAt,
      updatedByRole: rec.updatedByRole,
      updatedByLabel: rec.updatedByLabel,
    };
  }

  function verifyPinRecord(pin: string, rec: PinRecord): boolean {
    try {
      const candidate = Buffer.from(hashPinWithSalt(pin, rec.salt), 'hex');
      const expected = Buffer.from(rec.hash, 'hex');
      if (candidate.length !== expected.length) return false;
      return crypto.timingSafeEqual(candidate, expected);
    } catch {
      return false;
    }
  }

  async function saveMemberPinStore(): Promise<void> {
    const payload = JSON.stringify(memberPinStore, null, 2);
    try {
      await fs.mkdir(PIN_DATA_DIR, { recursive: true });
      await fs.writeFile(PIN_STORE_FILE_PRIMARY, payload, 'utf8');
      return;
    } catch {
      // Fallback to os.tmpdir if project directory is read-only
    }
    try {
      await fs.writeFile(PIN_STORE_FILE_FALLBACK, payload, 'utf8');
    } catch {
      // non-fatal
    }
  }

  async function loadMemberPinStore(): Promise<void> {
    const candidates = [PIN_STORE_FILE_PRIMARY, PIN_STORE_FILE_FALLBACK];
    memberPinStore = {};
    for (const filePath of candidates) {
      try {
        const raw = await fs.readFile(filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          for (const [key, val] of Object.entries(parsed)) {
            const norm = normalizePinRecord(val);
            if (norm) memberPinStore[key] = norm;
          }
          break;
        }
      } catch {
        // try next file
      }
    }
    if (!memberPinStore.default_daharpur) {
      memberPinStore.default_daharpur = createPinRecord(DEFAULT_MEMBER_PIN, {
        version: 1,
        isDefault: true,
        updatedByRole: 'system',
        updatedByLabel: 'Default Setup',
      });
      await saveMemberPinStore();
    }
  }

  function broadcastMemberPinRotated(
    tenantId: string,
    record: PinRecord,
    action: 'update' | 'reset'
  ): void {
    const serialized = JSON.stringify({
      type: 'member_pin:rotated',
      tenantId,
      pinVersion: record.version,
      length: record.length,
      isDefault: record.isDefault,
      action,
      rotatedAt: record.updatedAt,
      updatedByRole: record.updatedByRole || 'admin',
      updatedByLabel: record.updatedByLabel || 'Committee Officer',
      ts: Date.now(),
    });
    for (const client of syncClients) {
      if (client.readyState !== WebSocket.OPEN) continue;
      const clientTenant = syncClientTenants.get(client);
      if (clientTenant && clientTenant !== tenantId) continue;
      try {
        client.send(serialized);
      } catch {
        // ignore closed sockets
      }
    }
  }

  await loadMemberPinStore();

  function getOrInitTenantPinRecord(tenantId: string): { record: PinRecord; created: boolean } {
    const existing = memberPinStore[tenantId];
    if (existing) return { record: existing, created: false };
    const createdRec = createPinRecord(DEFAULT_MEMBER_PIN, {
      version: 1,
      isDefault: true,
      updatedByRole: 'system',
      updatedByLabel: 'Default Setup',
    });
    memberPinStore[tenantId] = createdRec;
    return { record: createdRec, created: true };
  }

  // ── Server-Side Admin Master Verification (scrypt + constant-time comparison) ──
  const ADMIN_SESSION_SECRET =
    (process.env.ADMIN_SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');
  const DEFAULT_ADMIN_ID = 'admin';
  const DEFAULT_ADMIN_SALT = 'masjid_adm_s1_9f4b2e8a7c1d';
  const DEFAULT_ADMIN_SCRYPT_HEX =
    '86e58667a7eb9ce4c2bf1fa4f40ded5aa7d74ad5177a714c950f2cf5e74025f0';
  const adminAttemptsByIp = new Map<string, { count: number; resetAt: number }>();

  function constantTimeTextEqual(a: string, b: string): boolean {
    const aBuf = Buffer.from(a, 'utf8');
    const bBuf = Buffer.from(b, 'utf8');
    if (aBuf.length !== bBuf.length) {
      crypto.timingSafeEqual(aBuf, aBuf);
      return false;
    }
    return crypto.timingSafeEqual(aBuf, bBuf);
  }

  function verifyServerAdminCredentials(rawId: string, rawPass: string): boolean {
    const cleanId = String(rawId || '').trim().toLowerCase();
    const cleanPass = String(rawPass || '').trim();
    if (!cleanId || !cleanPass) return false;

    const envId = (process.env.ADMIN_USER_ID || '').trim().toLowerCase();
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();

    if (envPass) {
      const expectedId = envId || DEFAULT_ADMIN_ID;
      return constantTimeTextEqual(cleanId, expectedId) && constantTimeTextEqual(cleanPass, envPass);
    }

    const expectedId = envId || DEFAULT_ADMIN_ID;
    if (!constantTimeTextEqual(cleanId, expectedId)) {
      return false;
    }

    const derived = crypto.scryptSync(cleanPass, DEFAULT_ADMIN_SALT, 32);
    const expected = Buffer.from(DEFAULT_ADMIN_SCRYPT_HEX, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  function signAdminSessionToken(actorId: string): { token: string; expiresAt: string } {
    const expMs = Date.now() + 12 * 60 * 60 * 1000;
    const payload = Buffer.from(
      JSON.stringify({ sub: actorId, tier: 'admin', exp: expMs }),
      'utf8'
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', ADMIN_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    return { token: `${payload}.${sig}`, expiresAt: new Date(expMs).toISOString() };
  }

  app.post('/api/auth/admin-verify', (req: Request, res: Response) => {
    try {
      const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
        .split(',')[0]
        .trim();
      const now = Date.now();
      const rateEntry = adminAttemptsByIp.get(clientIp);
      if (rateEntry && rateEntry.resetAt > now && rateEntry.count >= 12) {
        const retrySec = Math.max(1, Math.ceil((rateEntry.resetAt - now) / 1000));
        res.status(429).json({
          ok: false,
          code: 'RATE_LIMITED',
          retryAfterSeconds: retrySec,
          error: 'Too many login attempts. Please wait a few minutes and try again.',
        });
        return;
      }

      const id = String(req.body?.id || '').trim();
      const pass = String(req.body?.pass || '').trim();
      if (!id || !pass) {
        res.status(400).json({ ok: false, error: 'ID and Password are required.' });
        return;
      }

      if (!verifyServerAdminCredentials(id, pass)) {
        const nextCount = rateEntry && rateEntry.resetAt > now ? rateEntry.count + 1 : 1;
        adminAttemptsByIp.set(clientIp, {
          count: nextCount,
          resetAt: rateEntry && rateEntry.resetAt > now ? rateEntry.resetAt : now + 10 * 60 * 1000,
        });
        res.status(401).json({ ok: false, code: 'INVALID_CREDENTIALS' });
        return;
      }

      adminAttemptsByIp.delete(clientIp);
      const actorId = (process.env.ADMIN_USER_ID || DEFAULT_ADMIN_ID).trim() || DEFAULT_ADMIN_ID;
      const { token, expiresAt } = signAdminSessionToken(actorId);
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        tier: 'admin',
        actorId,
        token,
        expiresAt,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Verification failed.' });
    }
  });

  // Non-sensitive PIN metadata endpoint (never exposes PIN digits or hash)
  app.get('/api/auth/member-pin/status', async (req: Request, res: Response) => {
    try {
      const tenantId = String(req.query?.tenantId || 'default_daharpur')
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 80) || 'default_daharpur';
      const { record, created } = getOrInitTenantPinRecord(tenantId);
      if (created) await saveMemberPinStore();
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        ...toPublicPinMeta(tenantId, record),
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Could not read Member PIN status.' });
    }
  });

  app.post('/api/auth/member-pin', async (req: Request, res: Response) => {
    try {
      const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
        .split(',')[0]
        .trim();
      const now = Date.now();
      const rateEntry = pinAttemptsByIp.get(clientIp);
      if (rateEntry && rateEntry.resetAt > now && rateEntry.count >= 10) {
        const retrySec = Math.max(1, Math.ceil((rateEntry.resetAt - now) / 1000));
        res.status(429).json({
          ok: false,
          code: 'RATE_LIMITED',
          retryAfterSeconds: retrySec,
          error: 'Too many PIN attempts. Please wait a few minutes and try again.',
        });
        return;
      }

      const tenantId = String(req.body?.tenantId || 'default_daharpur')
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 80) || 'default_daharpur';
      const pin = String(req.body?.pin || '').trim();

      if (!/^\d{4}(\d{2})?$/.test(pin)) {
        res.status(400).json({
          ok: false,
          code: 'INVALID_FORMAT',
          error: 'PIN must be 4 or 6 numeric digits.',
        });
        return;
      }

      const { record, created } = getOrInitTenantPinRecord(tenantId);
      if (created) {
        await saveMemberPinStore();
      }

      const valid = verifyPinRecord(pin, record);
      if (!valid) {
        const nextCount = rateEntry && rateEntry.resetAt > now ? rateEntry.count + 1 : 1;
        pinAttemptsByIp.set(clientIp, {
          count: nextCount,
          resetAt: rateEntry && rateEntry.resetAt > now ? rateEntry.resetAt : now + 10 * 60 * 1000,
        });
        res.status(401).json({
          ok: false,
          code: 'INVALID_PIN',
          error: 'Incorrect Member PIN.',
        });
        return;
      }

      pinAttemptsByIp.delete(clientIp);
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        tenantId,
        role: 'member_readonly',
        pinVersion: record.version,
        verifiedAt: new Date().toISOString(),
      });
    } catch {
      res.status(500).json({ ok: false, error: 'PIN verification failed.' });
    }
  });

  app.post('/api/auth/member-pin/update', async (req: Request, res: Response) => {
    try {
      const tenantId = String(req.body?.tenantId || 'default_daharpur')
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 80) || 'default_daharpur';
      const action: 'update' | 'reset' = req.body?.action === 'reset' ? 'reset' : 'update';
      const newPin = action === 'reset' ? DEFAULT_MEMBER_PIN : String(req.body?.newPin || '').trim();
      const idToken = String(req.body?.idToken || '').trim();

      if (!/^\d{4}(\d{2})?$/.test(newPin)) {
        res.status(400).json({ ok: false, error: 'New PIN must be 4 or 6 numeric digits.' });
        return;
      }
      if (!idToken) {
        res.status(401).json({ ok: false, error: 'Admin Firebase authentication required to update Member PIN.' });
        return;
      }

      const cfg = await getFirebaseRestConfig();
      if (!cfg?.apiKey) {
        res.status(503).json({ ok: false, error: 'Firebase configuration unavailable.' });
        return;
      }

      const verifyRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(cfg.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        }
      );
      if (!verifyRes.ok) {
        res.status(401).json({ ok: false, error: 'Invalid or expired admin session token.' });
        return;
      }
      const verifyData = (await verifyRes.json()) as {
        users?: Array<{ localId?: string; email?: string; displayName?: string }>;
      };
      const authUser = verifyData?.users?.[0];
      const uid = authUser?.localId || '';
      const emailLower = (authUser?.email || '').trim().toLowerCase();
      const actorDisplay = String(authUser?.displayName || authUser?.email || 'Committee Officer').trim().slice(0, 80);

      if (!uid) {
        res.status(401).json({ ok: false, error: 'Unverified admin user.' });
        return;
      }

      // Confirm caller is Sadar OR Khazanchi for this tenant:
      // 1) Bootstrap Sadar email (default tenant)
      // 2) Registered officer role in /tenants/{tenantId}/members/{uid}
      // 3) Configured officer email in tenant settings credentials
      let officerRole: string | null =
        tenantId === 'default_daharpur' && emailLower === BOOTSTRAP_SADAR_EMAIL_SERVER
          ? 'sadar'
          : null;

      if (!officerRole) {
        try {
          const memberUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/tenants/${encodeURIComponent(tenantId)}/members/${encodeURIComponent(uid)}`;
          const memberRes = await fetch(memberUrl, {
            headers: { Authorization: `Bearer ${idToken}` },
          });
          if (memberRes.ok) {
            const mDoc = (await memberRes.json()) as {
              fields?: { role?: { stringValue?: string }; status?: { stringValue?: string } };
            };
            const foundRole = mDoc?.fields?.role?.stringValue || '';
            const foundStatus = mDoc?.fields?.status?.stringValue || 'active';
            if (foundStatus !== 'suspended' && AUTHORIZED_PIN_OFFICER_ROLES.has(foundRole)) {
              officerRole = foundRole;
            }
          }
        } catch {
          // continue to settings email check
        }
      }

      if (!officerRole && emailLower) {
        try {
          const settingsUrl =
            tenantId === 'default_daharpur'
              ? `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/mosque_settings/general`
              : `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/tenants/${encodeURIComponent(tenantId)}/settings/general`;
          const settingsRes = await fetch(settingsUrl, {
            headers: { Authorization: `Bearer ${idToken}` },
          });
          if (settingsRes.ok) {
            const sDoc = (await settingsRes.json()) as {
              fields?: {
                credentials?: {
                  mapValue?: {
                    fields?: Record<string, { mapValue?: { fields?: { email?: { stringValue?: string } } } }>;
                  };
                };
              };
            };
            const creds = sDoc?.fields?.credentials?.mapValue?.fields;
            const roleMap: Array<[string, string]> = [
              ['sadar', 'sadar'],
              ['admin', 'admin'],
              ['masjid', 'masjid_khazanchi'],
              ['muawin', 'muawin_khazanchi'],
              ['madrasa', 'madrasa_khazanchi'],
            ];
            for (const [key, mappedRole] of roleMap) {
              const configuredEmail = creds?.[key]?.mapValue?.fields?.email?.stringValue?.trim().toLowerCase();
              if (configuredEmail && configuredEmail === emailLower) {
                officerRole = mappedRole;
                break;
              }
            }
          }
        } catch {
          // fall through
        }
      }

      if (!officerRole) {
        res.status(403).json({
          ok: false,
          error: 'Only authorized Sadar or Khazanchi officers can update or reset the Read-Only Member PIN.',
        });
        return;
      }

      const prevRecord = memberPinStore[tenantId];
      const nextVersion = (prevRecord?.version ?? 1) + 1;
      const updatedRecord = createPinRecord(newPin, {
        version: nextVersion,
        isDefault: action === 'reset',
        updatedByRole: officerRole,
        updatedByLabel: actorDisplay,
      });

      memberPinStore[tenantId] = updatedRecord;
      await saveMemberPinStore();

      // Immediately notify all connected clients for this tenant so active Member sessions auto sign-out
      broadcastMemberPinRotated(tenantId, updatedRecord, action);

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        action,
        ...toPublicPinMeta(tenantId, updatedRecord),
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Could not update Member PIN.' });
    }
  });

  // ---------------------------------------------------------------------------
  // Server-side Reverse Geocoding Proxy (Google Maps Platform Geocoding API v4
  // primary to avoid browser CORS restrictions, with Nominatim zoom=18 &
  // BigDataCloud resilient fallbacks)
  // Ref: https://developers.google.com/maps/documentation/geocoding/requests-reverse-geocoding?utm_campaign=gmp_mcp_codeassist_v1_aistudio
  // ---------------------------------------------------------------------------
  interface ReverseGeocodePayload {
    ok: boolean;
    formattedAddress: string;
    shortLocation: string;
    streetAddress?: string;
    neighborhood?: string;
    locality?: string;
    district?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    plusCode?: string;
    provider: 'google_geocoding' | 'nominatim' | 'bigdatacloud';
    quotaExceeded?: boolean;
  }

  const REVERSE_GEOCODE_CACHE_TTL_MS = 15 * 60 * 1000; // 15 min short-lived in-memory cache
  const REVERSE_GEOCODE_CACHE_MAX = 500;
  const reverseGeocodeCache = new Map<
    string,
    { expiresAt: number; payload: ReverseGeocodePayload }
  >();

  const fetchJsonWithTimeout = async (
    url: string,
    options: RequestInit = {},
    timeoutMs = 6000
  ): Promise<{ ok: boolean; status: number; data: any }> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      let data: any = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }
      return { ok: response.ok, status: response.status, data };
    } finally {
      clearTimeout(timer);
    }
  };

  const extractComponentText = (
    components: Array<{ longText?: string; shortText?: string; long_name?: string; short_name?: string; types?: string[] }> | undefined,
    candidateTypes: string[]
  ): string | undefined => {
    if (!Array.isArray(components)) return undefined;
    for (const type of candidateTypes) {
      const match = components.find((c) => Array.isArray(c.types) && c.types.includes(type));
      const text = (match?.longText || match?.long_name || match?.shortText || match?.short_name || '').trim();
      if (text) return text;
    }
    return undefined;
  };

  const buildShortLocation = (parts: {
    neighborhood?: string;
    locality?: string;
    district?: string;
    state?: string;
    country?: string;
    formattedAddress?: string;
  }): string => {
    const primary = parts.locality || parts.neighborhood || parts.district || parts.state || parts.country || '';
    const secondary =
      parts.district && parts.district.toLowerCase() !== primary.toLowerCase()
        ? parts.district
        : parts.state && parts.state.toLowerCase() !== primary.toLowerCase()
          ? parts.state
          : '';
    if (primary && secondary) return `${primary}, ${secondary}`;
    if (primary) return primary;
    if (parts.formattedAddress) {
      const firstTwo = parts.formattedAddress
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 2);
      if (firstTwo.length > 0) return firstTwo.join(', ');
    }
    return '';
  };

  app.get('/api/reverse-geocode', async (req: Request, res: Response) => {
    try {
      const lat = Number(req.query?.lat);
      const lng = Number(req.query?.lng ?? req.query?.lon);
      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        res.status(400).json({ ok: false, error: 'Invalid latitude or longitude coordinates.' });
        return;
      }

      const rawLang = String(req.query?.lang || 'en').trim().toLowerCase();
      const lang: 'ur' | 'hi' | 'en' =
        rawLang === 'ur' || rawLang === 'hi' ? rawLang : 'en';

      // Cache at 4 decimal places (~11m street-level precision)
      const cacheKey = `${lat.toFixed(4)},${lng.toFixed(4)},${lang}`;
      const cached = reverseGeocodeCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        res.setHeader('Cache-Control', 'private, max-age=300');
        res.json(cached.payload);
        return;
      }

      const mapsApiKey = String(
        process.env.GOOGLE_MAPS_API_KEY ||
          process.env.VITE_GOOGLE_MAPS_API_KEY ||
          process.env.GOOGLE_MAPS_PLATFORM_API_KEY ||
          process.env.MAPS_API_KEY ||
          ''
      ).trim();

      let quotaExceeded = false;
      let resolvedPayload: ReverseGeocodePayload | null = null;

      // 1. Primary: Google Maps Platform Geocoding API v4 (REST)
      if (mapsApiKey) {
        try {
          const v4Url = new URL('https://geocode.googleapis.com/v4/geocode/location');
          v4Url.searchParams.set('location.latitude', String(lat));
          v4Url.searchParams.set('location.longitude', String(lng));
          v4Url.searchParams.set('languageCode', lang);

          const v4Res = await fetchJsonWithTimeout(
            v4Url.toString(),
            {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                'X-Goog-Api-Key': mapsApiKey,
                'X-Goog-FieldMask':
                  'results.placeId,results.formattedAddress,results.addressComponents,results.types,results.granularity,plusCode',
                'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
              },
            },
            6500
          );

          if (
            v4Res.status === 429 ||
            v4Res.data?.error?.status === 'RESOURCE_EXHAUSTED'
          ) {
            quotaExceeded = true;
          } else if (v4Res.ok && Array.isArray(v4Res.data?.results) && v4Res.data.results.length > 0) {
            // Prefer street_address / premise / route / sublocality over coarse plus_code-only results
            const resultsList: any[] = v4Res.data.results;
            const preferred =
              resultsList.find(
                (r) =>
                  typeof r?.formattedAddress === 'string' &&
                  Array.isArray(r?.types) &&
                  (r.types.includes('street_address') ||
                    r.types.includes('premise') ||
                    r.types.includes('subpremise') ||
                    r.types.includes('route') ||
                    r.types.includes('sublocality') ||
                    r.types.includes('neighborhood'))
              ) || resultsList[0];

            const comps = preferred?.addressComponents;
            const streetNumber = extractComponentText(comps, ['street_number']);
            const route = extractComponentText(comps, ['route']);
            const premise = extractComponentText(comps, ['premise', 'subpremise', 'point_of_interest']);
            const neighborhood = extractComponentText(comps, [
              'neighborhood',
              'sublocality_level_2',
              'sublocality_level_1',
              'sublocality',
            ]);
            const locality = extractComponentText(comps, [
              'locality',
              'administrative_area_level_3',
              'postal_town',
              'sublocality_level_1',
            ]);
            const district = extractComponentText(comps, ['administrative_area_level_2']);
            const state = extractComponentText(comps, ['administrative_area_level_1']);
            const postalCode = extractComponentText(comps, ['postal_code']);
            const country = extractComponentText(comps, ['country']);

            const streetAddress = [premise, [streetNumber, route].filter(Boolean).join(' ')]
              .filter(Boolean)
              .join(', ')
              .trim() || neighborhood;

            const formattedAddress = String(preferred?.formattedAddress || '').trim();
            if (formattedAddress) {
              resolvedPayload = {
                ok: true,
                formattedAddress,
                shortLocation: buildShortLocation({
                  neighborhood,
                  locality,
                  district,
                  state,
                  country,
                  formattedAddress,
                }),
                streetAddress,
                neighborhood,
                locality,
                district,
                state,
                postalCode,
                country,
                plusCode:
                  preferred?.plusCode?.compoundCode ||
                  v4Res.data?.plusCode?.compoundCode ||
                  undefined,
                provider: 'google_geocoding',
                quotaExceeded: false,
              };
            }
          } else if (!v4Res.ok && (v4Res.status === 403 || v4Res.status === 404)) {
            // Secondary Google Maps Platform Geocoding REST endpoint fallback
            const v3Url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
            v3Url.searchParams.set('latlng', `${lat},${lng}`);
            v3Url.searchParams.set('language', lang);
            v3Url.searchParams.set('key', mapsApiKey);

            const v3Res = await fetchJsonWithTimeout(
              v3Url.toString(),
              {
                method: 'GET',
                headers: {
                  'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
                },
              },
              6500
            );

            if (
              v3Res.status === 429 ||
              v3Res.data?.status === 'OVER_QUERY_LIMIT' ||
              v3Res.data?.status === 'OVER_DAILY_LIMIT'
            ) {
              quotaExceeded = true;
            } else if (
              v3Res.ok &&
              v3Res.data?.status === 'OK' &&
              Array.isArray(v3Res.data?.results) &&
              v3Res.data.results.length > 0
            ) {
              const resultsList: any[] = v3Res.data.results;
              const preferred =
                resultsList.find(
                  (r) =>
                    typeof r?.formatted_address === 'string' &&
                    Array.isArray(r?.types) &&
                    !r.types.includes('plus_code')
                ) || resultsList[0];

              const comps = preferred?.address_components;
              const streetNumber = extractComponentText(comps, ['street_number']);
              const route = extractComponentText(comps, ['route']);
              const premise = extractComponentText(comps, ['premise', 'subpremise']);
              const neighborhood = extractComponentText(comps, [
                'neighborhood',
                'sublocality_level_2',
                'sublocality_level_1',
                'sublocality',
              ]);
              const locality = extractComponentText(comps, [
                'locality',
                'administrative_area_level_3',
                'postal_town',
              ]);
              const district = extractComponentText(comps, ['administrative_area_level_2']);
              const state = extractComponentText(comps, ['administrative_area_level_1']);
              const postalCode = extractComponentText(comps, ['postal_code']);
              const country = extractComponentText(comps, ['country']);

              const streetAddress = [premise, [streetNumber, route].filter(Boolean).join(' ')]
                .filter(Boolean)
                .join(', ')
                .trim() || neighborhood;
              const formattedAddress = String(preferred?.formatted_address || '').trim();

              if (formattedAddress) {
                resolvedPayload = {
                  ok: true,
                  formattedAddress,
                  shortLocation: buildShortLocation({
                    neighborhood,
                    locality,
                    district,
                    state,
                    country,
                    formattedAddress,
                  }),
                  streetAddress,
                  neighborhood,
                  locality,
                  district,
                  state,
                  postalCode,
                  country,
                  plusCode: v3Res.data?.plus_code?.compound_code || undefined,
                  provider: 'google_geocoding',
                  quotaExceeded: false,
                };
              }
            }
          }
        } catch {
          // Proceed gracefully to fallback geocoders
        }
      }

      // 2. Fallback 1: OpenStreetMap Nominatim (zoom=18 building/street precision)
      if (!resolvedPayload) {
        try {
          const acceptLang = lang === 'ur' ? 'ur,en' : lang === 'hi' ? 'hi,en' : 'en';
          const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lng))}&zoom=18&addressdetails=1&accept-language=${encodeURIComponent(acceptLang)}`;
          const nomRes = await fetchJsonWithTimeout(
            nomUrl,
            {
              method: 'GET',
              headers: {
                'User-Agent': 'HisabOKitab-MasjidTimetable/1.0 (reverse-geocode-proxy)',
                Accept: 'application/json',
              },
            },
            6500
          );

          const addr = nomRes.data?.address;
          if (nomRes.ok && addr && typeof addr === 'object') {
            const houseNo = String(addr.house_number || '').trim();
            const building = String(addr.building || addr.amenity || addr.shop || '').trim();
            const road = String(addr.road || addr.pedestrian || addr.footway || addr.path || '').trim();
            const neighborhood = String(
              addr.neighbourhood || addr.quarter || addr.suburb || addr.residential || addr.hamlet || ''
            ).trim() || undefined;
            const locality = String(
              addr.village || addr.town || addr.city || addr.municipality || addr.suburb || ''
            ).trim() || undefined;
            const district = String(
              addr.state_district || addr.county || addr.city_district || ''
            ).trim() || undefined;
            const state = String(addr.state || '').trim() || undefined;
            const postalCode = String(addr.postcode || '').trim() || undefined;
            const country = String(addr.country || '').trim() || undefined;

            const streetAddress = [building, [houseNo, road].filter(Boolean).join(' ')]
              .filter(Boolean)
              .join(', ')
              .trim() || neighborhood;

            const uniqueOrderedParts: string[] = [];
            for (const part of [
              streetAddress,
              neighborhood && neighborhood !== streetAddress ? neighborhood : undefined,
              locality,
              district,
              state,
              postalCode,
              country,
            ]) {
              if (
                part &&
                !uniqueOrderedParts.some((p) => p.toLowerCase() === part.toLowerCase())
              ) {
                uniqueOrderedParts.push(part);
              }
            }

            const formattedAddress =
              uniqueOrderedParts.join(', ') ||
              String(nomRes.data?.display_name || '').trim();

            if (formattedAddress) {
              resolvedPayload = {
                ok: true,
                formattedAddress,
                shortLocation: buildShortLocation({
                  neighborhood,
                  locality,
                  district,
                  state,
                  country,
                  formattedAddress,
                }),
                streetAddress,
                neighborhood,
                locality,
                district,
                state,
                postalCode,
                country,
                provider: 'nominatim',
                quotaExceeded,
              };
            }
          }
        } catch {
          // Proceed to BigDataCloud fallback
        }
      }

      // 3. Fallback 2: BigDataCloud Reverse Geocode
      if (!resolvedPayload) {
        try {
          const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(String(lat))}&longitude=${encodeURIComponent(String(lng))}&localityLanguage=${encodeURIComponent(lang)}`;
          const bdcRes = await fetchJsonWithTimeout(bdcUrl, { method: 'GET' }, 5500);
          if (bdcRes.ok && bdcRes.data) {
            const locality = String(bdcRes.data?.locality || bdcRes.data?.city || '').trim() || undefined;
            const city = String(bdcRes.data?.city || '').trim() || undefined;
            const state = String(bdcRes.data?.principalSubdivision || '').trim() || undefined;
            const postalCode = String(bdcRes.data?.postcode || '').trim() || undefined;
            const country = String(bdcRes.data?.countryName || '').trim() || undefined;

            const parts = [locality, city && city !== locality ? city : undefined, state, postalCode, country].filter(Boolean) as string[];
            const formattedAddress = parts.join(', ');
            if (formattedAddress) {
              resolvedPayload = {
                ok: true,
                formattedAddress,
                shortLocation: buildShortLocation({
                  locality: locality || city,
                  district: city && city !== locality ? city : undefined,
                  state,
                  country,
                  formattedAddress,
                }),
                locality: locality || city,
                district: city && city !== locality ? city : undefined,
                state,
                postalCode,
                country,
                provider: 'bigdatacloud',
                quotaExceeded,
              };
            }
          }
        } catch {
          // All reverse geocoders failed
        }
      }

      if (!resolvedPayload) {
        res.status(quotaExceeded ? 429 : 502).json({
          ok: false,
          quotaExceeded,
          error: quotaExceeded
            ? 'Google Maps Platform reverse geocoding quota reached.'
            : 'Unable to resolve physical address for these coordinates.',
        });
        return;
      }

      // Cache successful response (skip caching quotaExceeded fallbacks long-term)
      if (!resolvedPayload.quotaExceeded) {
        if (reverseGeocodeCache.size >= REVERSE_GEOCODE_CACHE_MAX) {
          const oldest = reverseGeocodeCache.keys().next().value;
          if (oldest) reverseGeocodeCache.delete(oldest);
        }
        reverseGeocodeCache.set(cacheKey, {
          expiresAt: Date.now() + REVERSE_GEOCODE_CACHE_TTL_MS,
          payload: resolvedPayload,
        });
      }

      res.setHeader('Cache-Control', 'private, max-age=300');
      res.json(resolvedPayload);
    } catch {
      res.status(500).json({ ok: false, error: 'Reverse geocoding request failed.' });
    }
  });

  app.get('/api/meeting/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      activeRooms: meetingRooms.size,
      syncSubscribers: syncClients.size,
      alertSubscribers: alertClients.size,
      onlinePresenceCount: getActivePresenceSummary().onlineCount,
      pushSubscribers: pushStore.subscriptions.length,
      nativeTokens: pushStore.nativeTokens.length,
      activeRingCount: activeCallRingTimers.size,
    });
  });

  app.get('/api/meeting/ice-config', async (_req: Request, res: Response) => {
    try {
      const iceServers = await resolveMeetingIceServers();
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        iceServers,
      });
    } catch {
      res.json({
        ok: true,
        iceServers: DEFAULT_MEETING_ICE_SERVERS,
      });
    }
  });

  const resolvePublicAppOrigin = (req: Request): string => {
    const envUrl = String(process.env.APP_URL || '').trim();
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
    const host = String(req.headers['x-forwarded-host'] || req.get('host') || 'localhost:3000').split(',')[0].trim();
    return envUrl && /^https?:\/\//.test(envUrl) && !envUrl.includes('MY_APP_URL')
      ? envUrl.replace(/\/+$/, '')
      : `${proto === 'http' && !host.includes('localhost') && !host.startsWith('127.') ? 'https' : proto}://${host}`;
  };

  // ── Google Play Store Public Compliance Routes (No Auth, Instant HTTP 200 for Play Console Crawlers) ──
  app.get('/.well-known/assetlinks.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.status(200).send(JSON.stringify(buildPlayStoreAssetLinksJson(), null, 2));
  });

  app.get('/privacy-policy', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.status(200).send(renderPrivacyPolicyHtml(resolvePublicAppOrigin(req)));
  });

  app.get('/terms', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.status(200).send(renderTermsOfServiceHtml(resolvePublicAppOrigin(req)));
  });

  app.get(['/delete-account', '/account-deletion'], (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.status(200).send(renderAccountDeletionHtml(resolvePublicAppOrigin(req)));
  });

  app.get('/api/playstore/readiness', (req: Request, res: Response) => {
    const origin = resolvePublicAppOrigin(req);
    const sha256List = getConfiguredSha256Fingerprints();
    res.json({
      ok: true,
      developerName: PLAYSTORE_DEVELOPER_NAME,
      supportEmail: PLAYSTORE_SUPPORT_EMAIL,
      appVersion: PLAYSTORE_APP_VERSION,
      packageName: getConfiguredPlayStorePackageName(),
      targetSdk: 35,
      sha256Configured: sha256List.length > 0,
      sha256Count: sha256List.length,
      urls: {
        appUrl: origin,
        privacyPolicy: `${origin}/privacy-policy`,
        termsOfService: `${origin}/terms`,
        accountDeletion: `${origin}/delete-account`,
        assetLinks: `${origin}/.well-known/assetlinks.json`,
        manifest: `${origin}/manifest.webmanifest`,
        androidAabDownload: `${origin}/api/playstore/android-aab-project.zip`,
      },
    });
  });

  app.get('/api/playstore/android-aab-project.zip', (req: Request, res: Response) => {
    try {
      const resolvedUrl = resolvePublicAppOrigin(req);
      const zipBuffer = buildPlayStoreAndroidAabProjectZip(resolvedUrl);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="muawineen-playstore-android-aab-project.zip"'
      );
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.send(zipBuffer);
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to package Play Store Android AAB project' });
    }
  });

  app.get('/api/android-apk-project.zip', (req: Request, res: Response) => {
    try {
      const resolvedUrl = resolvePublicAppOrigin(req);
      const zipBuffer = buildAndroidApkProjectZip(resolvedUrl);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="masjid-call-android-apk-project.zip"');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.send(zipBuffer);
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to package Android APK project' });
    }
  });

  // Direct APK binary download route: enforces proper Android MIME type and attachment header
  app.get('/download/:filename', async (req: Request, res: Response, next) => {
    const rawName = String(req.params.filename || '').trim();
    if (!rawName.toLowerCase().endsWith('.apk')) {
      next();
      return;
    }
    const safeName = path.basename(rawName);
    if (!/^[A-Za-z0-9._-]+\.apk$/i.test(safeName)) {
      res.status(400).json({ ok: false, error: 'Invalid APK filename' });
      return;
    }
    const downloadRootPublic = path.resolve(process.cwd(), 'public', 'download');
    const downloadRootDist = path.resolve(process.cwd(), 'dist', 'download');
    const publicCandidate = path.resolve(downloadRootPublic, safeName);
    const distCandidate = path.resolve(downloadRootDist, safeName);
    let resolvedFile: string | null = null;
    if (publicCandidate.startsWith(downloadRootPublic + path.sep)) {
      try {
        await fs.access(publicCandidate);
        resolvedFile = publicCandidate;
      } catch {
        // try dist fallback
      }
    }
    if (!resolvedFile && distCandidate.startsWith(downloadRootDist + path.sep)) {
      try {
        await fs.access(distCandidate);
        resolvedFile = distCandidate;
      } catch {
        resolvedFile = null;
      }
    }
    if (!resolvedFile) {
      res.status(404).json({ ok: false, error: 'APK file not found' });
      return;
    }
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(resolvedFile);
  });

  // Web Push VAPID public key & subscription management for installed PWAs
  await ensurePushConfigured();
  startNamazBackgroundScheduler();

  app.get('/api/push/vapid-public-key', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      publicKey: pushStore.vapidKeys.publicKey,
    });
  });

  app.get('/api/push/status', async (req: Request, res: Response) => {
    try {
      const subscriptionId = String(req.query?.subscriptionId || '').trim().slice(0, 128);
      const deviceId = String(req.query?.deviceId || '').trim().slice(0, 100);

      if (subscriptionId && !pushStore.subscriptions.some((s) => (s.id || hashEndpointToId(s.endpoint)) === subscriptionId)) {
        await hydrateSubscriptionsFromFirestore();
      }
      if (deviceId && !pushStore.namazSchedules.some((s) => s.deviceId === deviceId)) {
        await hydrateNamazSchedulesFromFirestore();
      }

      const matchedSub = subscriptionId
        ? pushStore.subscriptions.find((s) => (s.id || hashEndpointToId(s.endpoint)) === subscriptionId)
        : undefined;
      const matchedSched = deviceId
        ? pushStore.namazSchedules.find((s) => s.deviceId === deviceId)
        : undefined;

      const now = Date.now();
      const upcomingItems = (matchedSched?.items || [])
        .filter((it) => typeof it.triggerAtMs === 'number' && it.triggerAtMs > now - 2 * 60 * 1000)
        .sort((a, b) => a.triggerAtMs - b.triggerAtMs);

      res.json({
        ok: true,
        vapidReady: Boolean(pushStore.vapidKeys.publicKey && pushStore.vapidKeys.privateKey),
        subscribedOnServer: Boolean(matchedSub),
        scheduleSynced: Boolean(matchedSched && matchedSched.enabled && !matchedSched.userSilent),
        scheduledCount: upcomingItems.length,
        nextTriggerAtMs: upcomingItems[0]?.triggerAtMs ?? null,
        scheduleUpdatedAt: matchedSched?.updatedAt ?? null,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to inspect push status' });
    }
  });

  app.post('/api/namaz/schedule', async (req: Request, res: Response) => {
    try {
      const deviceId = String(req.body?.deviceId || '').trim();
      if (!/^[a-zA-Z0-9_-]{6,100}$/.test(deviceId)) {
        res.status(400).json({ ok: false, error: 'Invalid deviceId' });
        return;
      }

      const enabled = Boolean(req.body?.enabled);
      const userSilent = Boolean(req.body?.userSilent);
      const rawLang = String(req.body?.language || 'ur').toLowerCase();
      const language: 'ur' | 'hi' | 'en' =
        rawLang === 'hi' || rawLang === 'en' ? rawLang : 'ur';
      const locationName = String(req.body?.locationName || 'Daharpur').trim().slice(0, 120);
      const subscriptionIdRaw = String(req.body?.subscriptionId || '').trim().slice(0, 128);
      const fcmTokenRaw = String(req.body?.fcmToken || '').trim().slice(0, 512);

      let subscriptionId = subscriptionIdRaw;
      let embeddedSub: StoredPushSubscription | undefined;
      let embeddedSubChanged = false;
      const rawSub = req.body?.subscription;
      if (rawSub && typeof rawSub === 'object') {
        const ep = String(rawSub.endpoint || '').trim();
        const p256dh = String(rawSub.keys?.p256dh || '').trim();
        const auth = String(rawSub.keys?.auth || '').trim();
        if (ep.startsWith('https://') && ep.length <= 2048 && p256dh && auth) {
          subscriptionId = hashEndpointToId(ep);
          embeddedSub = {
            id: subscriptionId,
            endpoint: ep,
            keys: { p256dh, auth },
            vapidPublicKey: pushStore.vapidKeys.publicKey,
            updatedAt: Date.now(),
          };
          const existingSubIdx = pushStore.subscriptions.findIndex((s) => s.endpoint === ep);
          if (existingSubIdx >= 0) {
            const prevSub = pushStore.subscriptions[existingSubIdx];
            embeddedSubChanged =
              prevSub.keys?.p256dh !== p256dh ||
              prevSub.keys?.auth !== auth ||
              prevSub.vapidPublicKey !== pushStore.vapidKeys.publicKey;
            pushStore.subscriptions[existingSubIdx] = {
              ...prevSub,
              ...embeddedSub,
            };
          } else {
            embeddedSubChanged = true;
            pushStore.subscriptions.push(embeddedSub);
          }
        }
      }

      const validKeys = new Set(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
      // Support rolling 7-day schedules (35 prayers + safety margin) so closed-app Namaz alerts fire all week
      const rawItems = Array.isArray(req.body?.items) ? req.body.items.slice(0, 40) : [];
      const cleanItems: StoredNamazScheduleItem[] = [];
      for (const item of rawItems) {
        if (!item || typeof item !== 'object') continue;
        const prayerKey = String(item.prayerKey || item.key || '').trim().toLowerCase();
        const dateKey = String(item.dateKey || '').trim().slice(0, 20);
        const triggerAtMs = Number(item.triggerAtMs);
        const prayerAtMs = Number(item.prayerAtMs);
        if (
          !validKeys.has(prayerKey) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(dateKey) ||
          !Number.isFinite(triggerAtMs) ||
          !Number.isFinite(prayerAtMs)
        ) {
          continue;
        }
        cleanItems.push({
          prayerKey: prayerKey as StoredNamazScheduleItem['prayerKey'],
          dateKey,
          dayIndex: Number.isFinite(Number(item.dayIndex)) ? Number(item.dayIndex) : 0,
          hadithId: String(item.hadithId || '').trim().slice(0, 80),
          prayerTimeStr: String(item.prayerTimeStr || '').trim().slice(0, 30),
          triggerAtMs,
          prayerAtMs,
          title: String(item.title || '').trim().slice(0, 180),
          body: String(item.body || '').trim().slice(0, 400),
        });
      }

      const record: StoredNamazSchedule = {
        deviceId,
        subscriptionId: subscriptionId || undefined,
        fcmToken: fcmTokenRaw.length >= 20 ? fcmTokenRaw : undefined,
        enabled,
        userSilent,
        language,
        locationName,
        items: cleanItems,
        updatedAt: Date.now(),
      };

      const existingIdx = pushStore.namazSchedules.findIndex((s) => s.deviceId === deviceId);
      let scheduleChanged = true;
      if (existingIdx >= 0) {
        const prev = pushStore.namazSchedules[existingIdx];
        const nextRecord: StoredNamazSchedule = {
          ...record,
          subscriptionId: record.subscriptionId || prev.subscriptionId,
          fcmToken: record.fcmToken || prev.fcmToken,
        };
        scheduleChanged =
          prev.enabled !== nextRecord.enabled ||
          prev.userSilent !== nextRecord.userSilent ||
          prev.language !== nextRecord.language ||
          prev.locationName !== nextRecord.locationName ||
          (prev.subscriptionId || '') !== (nextRecord.subscriptionId || '') ||
          (prev.fcmToken || '') !== (nextRecord.fcmToken || '') ||
          JSON.stringify(prev.items) !== JSON.stringify(nextRecord.items);
        pushStore.namazSchedules[existingIdx] = nextRecord;
      } else {
        pushStore.namazSchedules.push(record);
        if (pushStore.namazSchedules.length > 5000) {
          pushStore.namazSchedules = pushStore.namazSchedules.slice(-5000);
        }
      }

      const finalRecord =
        pushStore.namazSchedules.find((s) => s.deviceId === deviceId) || record;

      if (scheduleChanged || embeddedSubChanged) {
        await savePushStore();
      }

      res.json({
        ok: true,
        deviceId,
        scheduledCount: finalRecord.items.length,
        hasWebPush: Boolean(finalRecord.subscriptionId),
        hasNativeFcm: Boolean(finalRecord.fcmToken),
        updatedAt: finalRecord.updatedAt,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to sync Namaz schedule' });
    }
  });

  app.post('/api/namaz/test-push', async (req: Request, res: Response) => {
    try {
      await Promise.all([
        hydrateSubscriptionsFromFirestore(),
        hydrateNativeTokensFromFirestore(),
      ]);
      const validKeys = new Set(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
      const rawKey = String(req.body?.prayerKey || 'fajr').trim().toLowerCase();
      const prayerKey = validKeys.has(rawKey) ? rawKey : 'fajr';
      const dayIndex = Number.isFinite(Number(req.body?.dayIndex)) ? Number(req.body?.dayIndex) : 0;
      const hadithId = String(req.body?.hadithId || '').trim().slice(0, 80);
      const prayerTimeStr = String(req.body?.prayerTimeStr || '').trim().slice(0, 30);
      const locationName = String(req.body?.locationName || 'Daharpur').trim().slice(0, 120);
      const rawDelay = Number(req.body?.delaySeconds || 0);
      const delaySeconds = Number.isFinite(rawDelay) ? Math.max(0, Math.min(30, Math.round(rawDelay))) : 0;

      const title = String(
        req.body?.title || 'نماز الرٹ ٹیسٹ · عین نماز کے وقت نوٹیفکیشن'
      )
        .trim()
        .slice(0, 180);
      const body = String(
        req.body?.body ||
          'ایپ بند ہونے پر بھی عین نماز کے وقت اسی طرح نوٹیفکیشن اور اردو فضیلت کی آواز آئے گی۔'
      )
        .trim()
        .slice(0, 400);
      const dateKey = new Date().toISOString().slice(0, 10);
      const voiceUrl = `/api/namaz-voice?prayerKey=${encodeURIComponent(prayerKey)}&language=ur&day=${dayIndex}&v=5`;
      const deepLinkUrl = `/?playNamazAlert=${encodeURIComponent(prayerKey)}&day=${dayIndex}`;

      const pushPayload = JSON.stringify({
        type: 'namaz_alert',
        isTest: true,
        prayerKey,
        dateKey,
        dayIndex,
        hadithId,
        prayerTimeStr,
        locationName,
        notificationTitle: title,
        body,
        voiceUrl,
        url: deepLinkUrl,
      });

      const targetSub = req.body?.subscription;
      const endpoint = String(targetSub?.endpoint || '').trim();
      const p256dh = String(targetSub?.keys?.p256dh || '').trim();
      const auth = String(targetSub?.keys?.auth || '').trim();
      const subscriptionId = String(req.body?.subscriptionId || '').trim();
      const fcmToken = String(req.body?.fcmToken || '').trim();

      let resolvedSub: { endpoint: string; keys: { p256dh: string; auth: string } } | null = null;
      if (endpoint && endpoint.startsWith('https://') && p256dh && auth) {
        resolvedSub = { endpoint, keys: { p256dh, auth } };
      } else if (subscriptionId) {
        const matched = pushStore.subscriptions.find(
          (s) => (s.id || hashEndpointToId(s.endpoint)) === subscriptionId
        );
        if (matched) {
          resolvedSub = { endpoint: matched.endpoint, keys: matched.keys };
        }
      }

      if (!resolvedSub && fcmToken.length < 20) {
        res.status(400).json({
          ok: false,
          error: 'push_not_subscribed',
        });
        return;
      }

      const dispatchTestNow = async (): Promise<{ webPushSent: number; nativeSent: number }> => {
        let webPushSent = 0;
        let nativeSent = 0;

        if (resolvedSub) {
          try {
            await webpush.sendNotification(resolvedSub, pushPayload, {
              TTL: 120,
              urgency: 'high',
            });
            webPushSent = 1;
          } catch (pushErr: any) {
            const status = Number(pushErr?.statusCode || 0);
            if (status === 404 || status === 410) {
              const expiredId = hashEndpointToId(resolvedSub.endpoint);
              pushStore.subscriptions = pushStore.subscriptions.filter(
                (s) => s.endpoint !== resolvedSub!.endpoint
              );
              await Promise.all([savePushStore(), deleteFirestorePushSubscription(expiredId)]);
              const expErr = new Error('subscription_expired') as Error & { statusCode?: number };
              expErr.statusCode = status;
              throw expErr;
            }
            throw pushErr;
          }
        }

        if (fcmToken.length >= 20) {
          const sent = await sendFcmDataToSpecificToken(fcmToken, {
            type: 'namaz_alert',
            isTest: 'true',
            prayerKey,
            dateKey,
            dayIndex: String(dayIndex),
            hadithId,
            prayerTimeStr,
            locationName,
            title,
            body,
            voiceUrl,
          });
          if (sent) nativeSent = 1;
        }

        return { webPushSent, nativeSent };
      };

      // Delayed Closed-App Verification Mode: respond immediately, fire real Web Push after delaySeconds
      if (delaySeconds > 0) {
        const fireAtMs = Date.now() + delaySeconds * 1000;
        setTimeout(() => {
          void dispatchTestNow().catch((err) => {
            console.warn('Delayed Namaz test push failed:', err?.message || err);
          });
        }, delaySeconds * 1000);

        res.status(202).json({
          ok: true,
          scheduled: true,
          delaySeconds,
          fireAtMs,
        });
        return;
      }

      const result = await dispatchTestNow();
      res.json({
        ok: result.webPushSent > 0 || result.nativeSent > 0,
        webPushSent: result.webPushSent,
        nativeSent: result.nativeSent,
        error:
          result.webPushSent === 0 && result.nativeSent === 0
            ? 'push_not_subscribed'
            : undefined,
      });
    } catch (err: any) {
      const code = err?.message === 'subscription_expired' ? 'subscription_expired' : err?.message || 'namaz_push_failed';
      const status = code === 'subscription_expired' ? 410 : 500;
      res.status(status).json({
        ok: false,
        error: code,
      });
    }
  });

  app.post('/api/push/subscribe', async (req: Request, res: Response) => {
    try {
      const sub = req.body?.subscription;
      const endpoint = String(sub?.endpoint || '').trim();
      const p256dh = String(sub?.keys?.p256dh || '').trim();
      const auth = String(sub?.keys?.auth || '').trim();
      const rawPlatform = String(req.body?.platform || '').toLowerCase();
      const platform: 'android' | 'ios' | 'desktop' =
        rawPlatform === 'android' || rawPlatform === 'ios' ? rawPlatform : 'desktop';
      if (!endpoint || !p256dh || !auth || !endpoint.startsWith('https://') || endpoint.length > 2048) {
        res.status(400).json({ ok: false, error: 'Invalid push subscription' });
        return;
      }

      const subId = hashEndpointToId(endpoint);
      const record: StoredPushSubscription = {
        id: subId,
        endpoint,
        keys: { p256dh, auth },
        vapidPublicKey: pushStore.vapidKeys.publicKey,
        platform,
        updatedAt: Date.now(),
      };
      const existingIdx = pushStore.subscriptions.findIndex((s) => s.endpoint === endpoint);
      let subChanged = true;
      if (existingIdx >= 0) {
        const prev = pushStore.subscriptions[existingIdx];
        subChanged =
          prev.keys?.p256dh !== p256dh ||
          prev.keys?.auth !== auth ||
          prev.vapidPublicKey !== pushStore.vapidKeys.publicKey ||
          prev.platform !== platform;
        pushStore.subscriptions[existingIdx] = record;
      } else {
        pushStore.subscriptions.push(record);
        if (pushStore.subscriptions.length > 5000) {
          pushStore.subscriptions = pushStore.subscriptions.slice(-5000);
        }
      }
      if (subChanged) {
        await savePushStore();
      }
      res.json({ ok: true, id: subId, totalSubscribers: pushStore.subscriptions.length });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to store subscription' });
    }
  });

  app.post('/api/push/unsubscribe', async (req: Request, res: Response) => {
    try {
      const endpoint = String(req.body?.endpoint || '').trim();
      if (endpoint) {
        const subId = hashEndpointToId(endpoint);
        pushStore.subscriptions = pushStore.subscriptions.filter((s) => s.endpoint !== endpoint);
        await Promise.all([savePushStore(), deleteFirestorePushSubscription(subId)]);
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false });
    }
  });

  app.post('/api/push/test', async (req: Request, res: Response) => {
    try {
      await hydrateSubscriptionsFromFirestore();
      const targetSub = req.body?.subscription;
      const endpoint = String(targetSub?.endpoint || '').trim();
      const p256dh = String(targetSub?.keys?.p256dh || '').trim();
      const auth = String(targetSub?.keys?.auth || '').trim();

      const testPayload = JSON.stringify({
        type: 'test_push',
        notificationTitle: '🔔 Closed-App Call Alert Active!',
        body: 'Mubarak! App band hone par bhi video call notification aur vibration bajega.',
        url: '/?joinMeeting=1',
      });

      if (endpoint && p256dh && auth) {
        await webpush.sendNotification(
          { endpoint, keys: { p256dh, auth } },
          testPayload,
          { TTL: 60, urgency: 'high' }
        );
        res.json({ ok: true, pushSent: 1, totalSubscribers: pushStore.subscriptions.length });
        return;
      }

      let delivered = 0;
      await Promise.allSettled(
        pushStore.subscriptions.map(async (sub) => {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: sub.keys },
            testPayload,
            { TTL: 60, urgency: 'high' }
          );
          delivered += 1;
        })
      );
      res.json({ ok: true, pushSent: delivered, totalSubscribers: pushStore.subscriptions.length });
    } catch (err: any) {
      res.status(500).json({
        ok: false,
        error: err?.message || 'Push dispatch failed',
        totalSubscribers: pushStore.subscriptions.length,
      });
    }
  });

  app.post('/api/native/register-token', async (req: Request, res: Response) => {
    try {
      const fcmToken = String(req.body?.fcmToken || '').trim();
      const deviceLabel = String(req.body?.deviceLabel || 'Android APK').trim().slice(0, 100);
      if (fcmToken.length < 20 || fcmToken.length > 512) {
        res.status(400).json({ ok: false, error: 'Invalid FCM token' });
        return;
      }

      const tokenId = hashNativeTokenToId(fcmToken);
      const record: StoredNativeToken = {
        id: tokenId,
        fcmToken,
        platform: 'android_apk',
        deviceLabel: deviceLabel || 'Android APK',
        updatedAt: Date.now(),
      };

      const existingIdx = pushStore.nativeTokens.findIndex((t) => t.fcmToken === fcmToken);
      let tokenChanged = true;
      if (existingIdx >= 0) {
        const prev = pushStore.nativeTokens[existingIdx];
        tokenChanged = prev.deviceLabel !== record.deviceLabel;
        pushStore.nativeTokens[existingIdx] = record;
      } else {
        pushStore.nativeTokens.push(record);
        if (pushStore.nativeTokens.length > 5000) {
          pushStore.nativeTokens = pushStore.nativeTokens.slice(-5000);
        }
      }

      if (tokenChanged) {
        await savePushStore();
      }
      res.json({ ok: true, id: tokenId, totalNativeTokens: pushStore.nativeTokens.length });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to register native token' });
    }
  });

  app.post('/api/native/unregister-token', async (req: Request, res: Response) => {
    try {
      const fcmToken = String(req.body?.fcmToken || '').trim();
      if (fcmToken) {
        const tokenId = hashNativeTokenToId(fcmToken);
        pushStore.nativeTokens = pushStore.nativeTokens.filter((t) => t.fcmToken !== fcmToken);
        await Promise.all([savePushStore(), deleteFirestoreNativeToken(tokenId)]);
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false });
    }
  });

  app.post('/api/announcements/notify', async (req: Request, res: Response) => {
    try {
      const announcementId = String(req.body?.id || `ann_${Date.now()}`).trim().slice(0, 128);
      const titleUrdu = String(req.body?.titleUrdu || '').trim().slice(0, 180);
      const titleEnglish = String(req.body?.titleEnglish || '').trim().slice(0, 180);
      const messageUrdu = String(req.body?.messageUrdu || '').trim().slice(0, 360);
      const messageEnglish = String(req.body?.messageEnglish || '').trim().slice(0, 360);
      const priority = String(req.body?.priority || 'general').trim().slice(0, 30);
      const authorName = String(req.body?.authorName || 'Masjid Committee').trim().slice(0, 100);

      const finalTitle = titleUrdu || titleEnglish || 'مسجد کا نیا اعلان';
      const finalBody = messageUrdu || messageEnglish || `${authorName} کی جانب سے نیا اعلان جاری ہوا ہے۔`;
      const prefix = priority === 'urgent' ? '🚨 ضروری اعلان: ' : priority === 'important' ? '📢 اہم اعلان: ' : '🕌 مسجد اعلان: ';
      const notificationTitle = `${prefix}${finalTitle}`.slice(0, 200);

      // Hydrate latest subscriptions from Firestore before broadcasting
      await hydrateSubscriptionsFromFirestore();
      await hydrateNativeTokensFromFirestore();

      const [webDelivered, nativeDelivered] = await Promise.all([
        dispatchWebPushToAll(
          JSON.stringify({
            type: 'announcement_alert',
            announcementId,
            priority,
            authorName,
            notificationTitle,
            body: finalBody,
            url: `/?openAnnouncement=${encodeURIComponent(announcementId)}`,
          }),
          3600
        ),
        sendFcmDataToNativeDevices({
          type: 'announcement_alert',
          announcementId,
          priority,
          title: notificationTitle,
          body: finalBody,
        }),
      ]);

      res.json({
        ok: true,
        announcementId,
        pushSent: webDelivered,
        nativeSent: nativeDelivered,
        totalSubscribers: pushStore.subscriptions.length,
      });
    } catch (err: any) {
      res.status(500).json({ ok: false, error: err?.message || 'Announcement push failed' });
    }
  });

  app.post('/api/meeting/stop-ring', async (req: Request, res: Response) => {
    const meetingId = String(req.body?.meetingId || '').trim().slice(0, 128);
    if (meetingId) {
      stopActiveRingForMeeting(meetingId);
      void dispatchEndCallAlerts(meetingId);
    } else {
      for (const activeId of Array.from(activeCallRingTimers.keys())) {
        stopActiveRingForMeeting(activeId);
      }
    }
    res.json({ ok: true, stopped: true, meetingId: meetingId || null });
  });

  app.post('/api/meeting/notify-started', async (req: Request, res: Response) => {
    const meetingId = String(req.body?.meetingId || '').trim().slice(0, 128);
    const title = String(req.body?.title || 'Masjid Committee Meeting').trim().slice(0, 160);
    const agenda = String(req.body?.agenda || '').trim().slice(0, 300);
    const hostName = String(req.body?.hostName || 'Host').trim().slice(0, 100);
    const hostRole = String(req.body?.hostRole || 'sadar').trim().slice(0, 40);
    const startedAt = String(req.body?.startedAt || new Date().toISOString());

    if (!meetingId) {
      res.status(400).json({ ok: false, error: 'meetingId required' });
      return;
    }

    const meetingPayload = {
      id: meetingId,
      title,
      agenda,
      hostName,
      hostRole,
      startedAt,
      status: 'live',
    };

    // 1. Broadcast immediately over WebSocket to all connected alert listeners
    broadcastMeetingAlert({
      type: 'meeting:started',
      meeting: meetingPayload,
    });

    // 2. Hydrate durable Web Push subscriptions & Native Android FCM tokens from Firestore
    await Promise.all([hydrateSubscriptionsFromFirestore(), hydrateNativeTokensFromFirestore()]);

    // 3. Fire immediate Web Push wake + native Android FCM lockscreen takeover, then schedule ring cadence pulses
    const buildPushPayload = (pulseIndex: number) =>
      JSON.stringify({
        type: 'meeting_started',
        meetingId,
        title,
        hostName,
        hostRole,
        startedAt,
        pulseIndex,
        notificationTitle: `📹 Live Video Call: ${title}`,
        body:
          pulseIndex === 0
            ? `${hostName} ne video call shuru ki hai — 1-tap se judne ke liye kholein.`
            : `${hostName} call par intezaar kar rahe hain — uthane ke liye tap karein!`,
        url: '/?joinMeeting=1',
      });

    const [deliveredCount, nativeDelivered] = await Promise.all([
      dispatchWebPushToAll(buildPushPayload(0), 30),
      sendFcmDataToNativeDevices({
        type: 'meeting_started',
        meetingId,
        title,
        hostName,
        hostRole,
        startedAt,
      }),
    ]);

    // Cancel any previous ringing schedule for clean replacement, then schedule 6 ring pulses (~27s total)
    stopActiveRingForMeeting(meetingId);
    const cadenceDelaysMs = [4500, 9000, 13500, 18000, 22500, 27000];
    const scheduledTimers = cadenceDelaysMs.map((delayMs, idx) =>
      setTimeout(() => {
        if (!activeCallRingTimers.has(meetingId)) return;
        void dispatchWebPushToAll(buildPushPayload(idx + 1), 20);
      }, delayMs)
    );
    const cleanupTimer = setTimeout(() => {
      activeCallRingTimers.delete(meetingId);
    }, 29000);
    activeCallRingTimers.set(meetingId, [...scheduledTimers, cleanupTimer]);

    res.json({
      ok: true,
      wsAlertsSent: alertClients.size,
      pushSent: deliveredCount,
      nativeSent: nativeDelivered,
      totalSubscribers: pushStore.subscriptions.length,
      totalNativeTokens: pushStore.nativeTokens.length,
      ringPulsesScheduled: cadenceDelaysMs.length + 1,
    });
  });

  const pincodeCache = new Map<
    string,
    { expiresAt: number; status: number; payload: Record<string, unknown> }
  >();
  const inflightPincodeRequests = new Map<
    string,
    Promise<{ status: number; payload: Record<string, unknown> }>
  >();

  app.get('/api/pincode/:pin', async (req: Request, res: Response) => {
    const rawPin = String(req.params?.pin || '').trim();
    if (!/^\d{6}$/.test(rawPin)) {
      res.status(400).json({ ok: false, error: 'Invalid 6-digit PIN code' });
      return;
    }

    const cached = pincodeCache.get(rawPin);
    if (cached && cached.expiresAt > Date.now()) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.status(cached.status).json(cached.payload);
      return;
    }

    let pending = inflightPincodeRequests.get(rawPin);
    if (!pending) {
      pending = (async () => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);
        try {
          const upstream = await fetch(`https://api.postalpincode.in/pincode/${rawPin}`, {
            signal: controller.signal,
            headers: {
              Accept: 'application/json',
              'User-Agent': 'aistudio-build',
            },
          });
          if (!upstream.ok) {
            return { status: 502, payload: { ok: false, error: 'PIN lookup upstream error' } };
          }
          const data = (await upstream.json()) as Array<{
            Status?: string;
            Message?: string;
            PostOffice?: Array<{
              Name?: string;
              Block?: string;
              District?: string;
              State?: string;
            }>;
          }>;
          const first = Array.isArray(data) ? data[0] : null;
          const offices = Array.isArray(first?.PostOffice) ? first.PostOffice : [];
          if (!first || first.Status !== 'Success' || offices.length === 0) {
            return { status: 404, payload: { ok: false, error: 'PIN code not found' } };
          }

          const normalizedOffices = offices.map((po) => ({
            name: String(po.Name || '').trim(),
            block: String(po.Block || '').trim(),
            district: String(po.District || '').trim(),
            state: String(po.State || '').trim(),
          }));

          const result = {
            status: 200,
            payload: {
              ok: true,
              pincode: rawPin,
              district: normalizedOffices[0].district,
              state: normalizedOffices[0].state,
              postOffices: normalizedOffices,
            },
          };
          if (pincodeCache.size > 500) {
            const oldestKey = pincodeCache.keys().next().value;
            if (oldestKey) pincodeCache.delete(oldestKey);
          }
          pincodeCache.set(rawPin, {
            expiresAt: Date.now() + 24 * 60 * 60 * 1000,
            status: result.status,
            payload: result.payload,
          });
          return result;
        } catch {
          return {
            status: 502,
            payload: { ok: false, error: 'PIN lookup temporarily unavailable' },
          };
        } finally {
          clearTimeout(timeoutId);
        }
      })();
      inflightPincodeRequests.set(rawPin, pending);
      pending.finally(() => inflightPincodeRequests.delete(rawPin));
    }

    const resolved = await pending;
    if (resolved.status === 200) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
    res.status(resolved.status).json(resolved.payload);
  });

  // ── AUTOMATED URDU MEDIA & JOURNALISM LIVE RSS AGGREGATOR ──
  interface UrduNewsItem {
    id: string;
    title: string;
    summary: string;
    link: string;
    source: string;
    sourceId: string;
    publishedAt: string;
    publishedMs: number;
    imageUrl?: string;
  }

  const URDU_NEWS_FEEDS: Array<{ id: string; name: string; url: string }> = [
    { id: 'bbc_urdu', name: 'بی بی سی اردو (BBC Urdu)', url: 'https://feeds.bbci.co.uk/urdu/rss.xml' },
    { id: 'independent_urdu', name: 'انڈپینڈنٹ اردو (Independent Urdu)', url: 'https://www.independenturdu.com/rss.xml' },
    { id: 'siasat_urdu', name: 'روزنامہ سیاست (Siasat Urdu)', url: 'https://urdu.siasat.com/feed/' },
    { id: 'qaumi_awaz', name: 'قومی آواز (Qaumi Awaz)', url: 'https://www.qaumiawaz.com/stories.rss' },
    { id: 'voa_urdu', name: 'وائس آف امریکہ اردو (VOA Urdu)', url: 'https://www.urduvoa.com/api/z_tqqe_i_v' },
    { id: 'google_urdu_india', name: 'ہندوستان اردو خبریں (India Urdu Media)', url: 'https://news.google.com/rss?hl=ur&gl=IN&ceid=IN:ur' },
    { id: 'google_urdu_pk', name: 'عالمی اردو خبریں (Google Urdu PK)', url: 'https://news.google.com/rss?hl=ur&gl=PK&ceid=PK:ur' },
    { id: 'google_urdu_world', name: 'اہم اردو سرخیاں (World Urdu Headlines)', url: 'https://news.google.com/rss/search?q=India+OR+world+OR+Islam&hl=ur&gl=IN&ceid=IN:ur' },
  ];

  const ALLOWED_URDU_NEWS_URLS = new Set(URDU_NEWS_FEEDS.map((f) => f.url));

  interface UrduNewsSourceHealth {
    id: string;
    name: string;
    ok: boolean;
    count: number;
    via: 'direct' | 'mirror' | 'failed';
    error?: string;
  }

  interface PersistedUrduNewsCache {
    fetchedAt: string;
    expiresAt: number;
    articles: UrduNewsItem[];
    sourceHealth?: UrduNewsSourceHealth[];
  }

  const NEWS_CACHE_DATA_DIR = path.join(process.cwd(), '.data');
  const NEWS_CACHE_FILE_PRIMARY = path.join(NEWS_CACHE_DATA_DIR, 'urdu-news-cache-v2.json');
  const NEWS_CACHE_FILE_FALLBACK = path.join(os.tmpdir(), 'urdu-news-cache-v2.json');
  const NEWS_CACHE_TTL_MS = 15 * 60 * 1000;

  let urduNewsCache: PersistedUrduNewsCache | null = null;
  let urduNewsDiskLoaded = false;
  let inflightUrduNewsPromise: Promise<{
    fetchedAt: string;
    articles: UrduNewsItem[];
    sourceHealth: UrduNewsSourceHealth[];
    stale: boolean;
    partial: boolean;
  }> | null = null;

  const isPrivateOrLocalHostname = (hostname: string): boolean => {
    const h = hostname.toLowerCase();
    return (
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h === '0.0.0.0' ||
      h === '::1' ||
      h === '169.254.169.254' ||
      h.endsWith('.local') ||
      /^10\./.test(h) ||
      /^192\.168\./.test(h) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(h)
    );
  };

  const normalizeSafeHttpsUrl = (raw: string, allowUpgradeFromHttp = false): string | undefined => {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return undefined;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' && allowUpgradeFromHttp) {
        parsed.protocol = 'https:';
      }
      if (parsed.protocol !== 'https:') return undefined;
      if (!parsed.hostname || isPrivateOrLocalHostname(parsed.hostname)) return undefined;
      return parsed.toString();
    } catch {
      return undefined;
    }
  };

  const loadUrduNewsDiskCache = async (): Promise<void> => {
    if (urduNewsDiskLoaded) return;
    urduNewsDiskLoaded = true;
    for (const candidate of [NEWS_CACHE_FILE_PRIMARY, NEWS_CACHE_FILE_FALLBACK]) {
      try {
        const raw = await fs.readFile(candidate, 'utf8');
        const parsed = JSON.parse(raw) as Partial<PersistedUrduNewsCache>;
        if (
          parsed &&
          Array.isArray(parsed.articles) &&
          parsed.articles.length > 0 &&
          typeof parsed.fetchedAt === 'string'
        ) {
          urduNewsCache = {
            fetchedAt: parsed.fetchedAt,
            expiresAt: typeof parsed.expiresAt === 'number' ? parsed.expiresAt : 0,
            articles: parsed.articles.filter(
              (a): a is UrduNewsItem =>
                Boolean(a && typeof a.title === 'string' && normalizeSafeHttpsUrl(a.link))
            ),
            sourceHealth: Array.isArray(parsed.sourceHealth) ? parsed.sourceHealth : undefined,
          };
          return;
        }
      } catch {
        // try fallback file
      }
    }
  };

  const persistUrduNewsDiskCache = async (payload: PersistedUrduNewsCache): Promise<void> => {
    const json = JSON.stringify(payload);
    try {
      await fs.mkdir(NEWS_CACHE_DATA_DIR, { recursive: true });
      await fs.writeFile(NEWS_CACHE_FILE_PRIMARY, json, 'utf8');
      return;
    } catch {
      // fall through to os.tmpdir()
    }
    try {
      await fs.writeFile(NEWS_CACHE_FILE_FALLBACK, json, 'utf8');
    } catch {
      // ignore read-only fs errors
    }
  };

  const decodeXmlEntities = (raw: string): string =>
    raw
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => {
        const code = Number.parseInt(hex, 16);
        return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
      })
      .replace(/&#(\d+);/g, (_m, dec) => {
        const code = Number(dec);
        return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
      })
      .replace(/\s+/g, ' ')
      .trim();

  const extractTag = (block: string, tagName: string): string => {
    const regex = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
    const match = block.match(regex);
    return match ? decodeXmlEntities(match[1]) : '';
  };

  const extractAtomLink = (block: string): string => {
    const altHref = block.match(/<link[^>]+rel=["']alternate["'][^>]+href=["']([^"']+)["']/i);
    if (altHref?.[1]) return altHref[1];
    const anyHref = block.match(/<link[^>]+href=["']([^"']+)["']/i);
    if (anyHref?.[1]) return anyHref[1];
    return extractTag(block, 'link');
  };

  const extractImageUrl = (block: string): string | undefined => {
    const mediaThumb = block.match(/<media:(?:thumbnail|content)[^>]+url=["']([^"']+)["']/i);
    if (mediaThumb?.[1]) {
      const safe = normalizeSafeHttpsUrl(mediaThumb[1], false);
      if (safe) return safe;
    }
    const enclosure = block.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]*type=["']image\//i);
    if (enclosure?.[1]) {
      const safe = normalizeSafeHttpsUrl(enclosure[1], false);
      if (safe) return safe;
    }
    const imgInDesc = block.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (imgInDesc?.[1]) {
      const safe = normalizeSafeHttpsUrl(imgInDesc[1], false);
      if (safe) return safe;
    }
    return undefined;
  };

  const parseFeedXmlItems = (xml: string, feed: { id: string; name: string }): UrduNewsItem[] => {
    const rssBlocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
    const atomBlocks = rssBlocks.length === 0 ? xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [] : [];
    const blocks = rssBlocks.length > 0 ? rssBlocks : atomBlocks;
    const isAtom = rssBlocks.length === 0 && atomBlocks.length > 0;
    const items: UrduNewsItem[] = [];

    for (const block of blocks.slice(0, 12)) {
      const title = extractTag(block, 'title');
      const rawLink = isAtom ? extractAtomLink(block) : extractTag(block, 'link');
      const link = normalizeSafeHttpsUrl(rawLink, true);
      if (!title || !link) continue;

      const desc =
        extractTag(block, 'description') ||
        extractTag(block, 'summary') ||
        extractTag(block, 'content');
      const pubRaw =
        extractTag(block, 'pubDate') ||
        extractTag(block, 'dc:date') ||
        extractTag(block, 'published') ||
        extractTag(block, 'updated');
      const parsedDate = pubRaw ? Date.parse(pubRaw) : NaN;
      const publishedMs = Number.isNaN(parsedDate) ? Date.now() : parsedDate;
      const publishedAt = new Date(publishedMs).toISOString();
      const imageUrl = extractImageUrl(block);
      const id = crypto.createHash('sha1').update(`${feed.id}:${link}`).digest('hex').slice(0, 16);

      items.push({
        id,
        title: title.slice(0, 260),
        summary: desc.slice(0, 320),
        link,
        source: feed.name,
        sourceId: feed.id,
        publishedAt,
        publishedMs,
        ...(imageUrl ? { imageUrl } : {}),
      });
    }
    return items;
  };

  const fetchFeedViaHttpsMirror = async (
    feed: { id: string; name: string; url: string }
  ): Promise<{ items: UrduNewsItem[]; error?: string }> => {
    if (!ALLOWED_URDU_NEWS_URLS.has(feed.url)) {
      return { items: [], error: 'disallowed_feed' };
    }
    const mirrorUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`;
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 7000);
    try {
      const resp = await fetch(mirrorUrl, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/124.0 Mobile Safari/537.36',
        },
      });
      if (!resp.ok) return { items: [], error: `mirror_http_${resp.status}` };
      const data = (await resp.json()) as {
        status?: string;
        items?: Array<{
          title?: string;
          link?: string;
          description?: string;
          pubDate?: string;
          thumbnail?: string;
          enclosure?: { link?: string };
        }>;
      };
      if (data.status !== 'ok' || !Array.isArray(data.items)) {
        return { items: [], error: 'mirror_invalid_payload' };
      }
      const items: UrduNewsItem[] = [];
      for (const raw of data.items.slice(0, 12)) {
        const title = decodeXmlEntities(String(raw?.title || ''));
        const link = normalizeSafeHttpsUrl(String(raw?.link || ''), true);
        if (!title || !link) continue;
        const summary = decodeXmlEntities(String(raw?.description || ''));
        const parsedDate = raw?.pubDate ? Date.parse(raw.pubDate) : NaN;
        const publishedMs = Number.isNaN(parsedDate) ? Date.now() : parsedDate;
        const imageUrl =
          normalizeSafeHttpsUrl(String(raw?.thumbnail || ''), false) ||
          normalizeSafeHttpsUrl(String(raw?.enclosure?.link || ''), false);
        const id = crypto.createHash('sha1').update(`${feed.id}:${link}`).digest('hex').slice(0, 16);
        items.push({
          id,
          title: title.slice(0, 260),
          summary: summary.slice(0, 320),
          link,
          source: feed.name,
          sourceId: feed.id,
          publishedAt: new Date(publishedMs).toISOString(),
          publishedMs,
          ...(imageUrl ? { imageUrl } : {}),
        });
      }
      return { items };
    } catch (err) {
      return { items: [], error: err instanceof Error && err.name === 'AbortError' ? 'mirror_timeout' : 'mirror_network' };
    } finally {
      clearTimeout(tid);
    }
  };

  const fetchSingleRssFeed = async (
    feed: { id: string; name: string; url: string }
  ): Promise<{ items: UrduNewsItem[]; health: UrduNewsSourceHealth }> => {
    const safeFeedUrl = normalizeSafeHttpsUrl(feed.url, false);
    if (!safeFeedUrl || !ALLOWED_URDU_NEWS_URLS.has(feed.url)) {
      return {
        items: [],
        health: { id: feed.id, name: feed.name, ok: false, count: 0, via: 'failed', error: 'disallowed_feed' },
      };
    }

    let lastError = 'fetch_failed';
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const controller = new AbortController();
      const tid = setTimeout(() => controller.abort(), 9000);
      try {
        const resp = await fetch(safeFeedUrl, {
          signal: controller.signal,
          redirect: 'follow',
          headers: {
            Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5',
            'Accept-Language': 'ur,hi;q=0.8,en;q=0.7',
            'Cache-Control': 'no-cache',
            'User-Agent':
              attempt === 0
                ? 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36'
                : 'Mozilla/5.0 (compatible; MuawineenNewsReader/2.0; +https://news.google.com)',
          },
        });
        if (!resp.ok) {
          lastError = `http_${resp.status}`;
          if (resp.status >= 400 && resp.status < 500 && resp.status !== 429) {
            break;
          }
        } else {
          const xml = await resp.text();
          const parsed = parseFeedXmlItems(xml, feed);
          if (parsed.length > 0) {
            return {
              items: parsed,
              health: { id: feed.id, name: feed.name, ok: true, count: parsed.length, via: 'direct' },
            };
          }
          lastError = 'empty_xml';
        }
      } catch (err) {
        lastError = err instanceof Error && err.name === 'AbortError' ? 'timeout' : 'network_error';
      } finally {
        clearTimeout(tid);
      }

      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }

    // Tier 1b: HTTPS RSS-to-JSON mirror fallback for the allowlisted feed
    const mirror = await fetchFeedViaHttpsMirror(feed);
    if (mirror.items.length > 0) {
      return {
        items: mirror.items,
        health: { id: feed.id, name: feed.name, ok: true, count: mirror.items.length, via: 'mirror' },
      };
    }

    return {
      items: [],
      health: {
        id: feed.id,
        name: feed.name,
        ok: false,
        count: 0,
        via: 'failed',
        error: `${lastError}|${mirror.error || 'mirror_empty'}`,
      },
    };
  };

  const loadFreshUrduNews = async (): Promise<{
    fetchedAt: string;
    articles: UrduNewsItem[];
    sourceHealth: UrduNewsSourceHealth[];
    stale: boolean;
    partial: boolean;
  }> => {
    await loadUrduNewsDiskCache();
    if (inflightUrduNewsPromise) return inflightUrduNewsPromise;

    inflightUrduNewsPromise = (async () => {
      const results = await Promise.all(URDU_NEWS_FEEDS.map((feed) => fetchSingleRssFeed(feed)));
      const sourceHealth = results.map((r) => r.health);
      const merged: UrduNewsItem[] = [];
      const seenTitles = new Set<string>();

      for (const r of results) {
        for (const item of r.items) {
          const normTitle = item.title.toLowerCase().slice(0, 72);
          if (seenTitles.has(normTitle)) continue;
          seenTitles.add(normTitle);
          merged.push(item);
        }
      }

      merged.sort((a, b) => b.publishedMs - a.publishedMs);
      const topArticles = merged.slice(0, 50);
      const fetchedAt = new Date().toISOString();
      const succeededCount = sourceHealth.filter((s) => s.ok).length;
      const partial = succeededCount > 0 && succeededCount < URDU_NEWS_FEEDS.length;

      if (topArticles.length > 0) {
        const cacheEntry: PersistedUrduNewsCache = {
          fetchedAt,
          expiresAt: Date.now() + NEWS_CACHE_TTL_MS,
          articles: topArticles,
          sourceHealth,
        };
        urduNewsCache = cacheEntry;
        void persistUrduNewsDiskCache(cacheEntry);
        return { fetchedAt, articles: topArticles, sourceHealth, stale: false, partial };
      }

      const fallback = urduNewsCache?.articles || [];
      return {
        fetchedAt: urduNewsCache?.fetchedAt || fetchedAt,
        articles: fallback,
        sourceHealth,
        stale: fallback.length > 0,
        partial: false,
      };
    })();

    try {
      return await inflightUrduNewsPromise;
    } finally {
      inflightUrduNewsPromise = null;
    }
  };

  const applyPublicNewsCorsHeaders = (res: Response): void => {
    // Public, unauthenticated read-only GET news feed: allow WebViews & cross-origin preview hosts
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Accept, Content-Type');
    res.setHeader('X-Content-Type-Options', 'nosniff');
  };

  app.options('/api/urdu-news', (_req: Request, res: Response) => {
    applyPublicNewsCorsHeaders(res);
    res.status(204).end();
  });

  app.get('/api/urdu-news', async (req: Request, res: Response) => {
    applyPublicNewsCorsHeaders(res);
    await loadUrduNewsDiskCache();

    const forceRefresh = req.query?.refresh === '1';
    const now = Date.now();
    const sourceNames = URDU_NEWS_FEEDS.map((f) => f.name);
    const sourceList = URDU_NEWS_FEEDS.map((f) => ({ id: f.id, name: f.name }));

    if (!forceRefresh && urduNewsCache && urduNewsCache.expiresAt > now && urduNewsCache.articles.length > 0) {
      res.setHeader('Cache-Control', 'public, max-age=180, stale-while-revalidate=600');
      res.json({
        ok: true,
        cached: true,
        stale: false,
        partial: false,
        fetchedAt: urduNewsCache.fetchedAt,
        sources: sourceNames,
        sourceList,
        sourceHealth: urduNewsCache.sourceHealth || [],
        items: urduNewsCache.articles,
        articles: urduNewsCache.articles,
      });
      return;
    }

    try {
      const { fetchedAt, articles, sourceHealth, stale, partial } = await loadFreshUrduNews();
      if (articles.length > 0) {
        res.setHeader(
          'Cache-Control',
          stale ? 'public, max-age=30, stale-while-revalidate=300' : 'public, max-age=180, stale-while-revalidate=600'
        );
        res.json({
          ok: true,
          cached: stale,
          stale,
          partial,
          fetchedAt,
          sources: sourceNames,
          sourceList,
          sourceHealth,
          items: articles,
          articles,
        });
        return;
      }

      res.setHeader('Cache-Control', 'no-store');
      res.status(502).json({
        ok: false,
        cached: false,
        stale: false,
        partial: false,
        error: 'All upstream Urdu news feeds are temporarily unavailable.',
        fetchedAt,
        sources: sourceNames,
        sourceList,
        sourceHealth,
        items: [],
        articles: [],
      });
    } catch {
      const fallbackArticles = urduNewsCache?.articles || [];
      res.setHeader('Cache-Control', 'no-store');
      res.status(fallbackArticles.length > 0 ? 200 : 502).json({
        ok: fallbackArticles.length > 0,
        cached: fallbackArticles.length > 0,
        stale: fallbackArticles.length > 0,
        partial: false,
        error: fallbackArticles.length > 0 ? undefined : 'Unable to fetch Urdu news feeds right now',
        fetchedAt: urduNewsCache?.fetchedAt || new Date().toISOString(),
        sources: sourceNames,
        sourceList,
        sourceHealth: urduNewsCache?.sourceHealth || [],
        items: fallbackArticles,
        articles: fallbackArticles,
      });
    }
  });

  // ── UNIFIED WARM HUMAN MALE VOICE TTS SERVICE (Urdu & Hindi · Gemini 3.8 Flash-Lite Primary + Persistent v5 Cache) ──
  const VALID_TTS_STYLES = new Set([
    'news',
    'post',
    'dictionary',
    'book',
    'devotional',
    'hadith',
    'taqreer',
  ]);

  const urduTtsRateMap = new Map<string, { count: number; resetAt: number }>();

  function checkUrduTtsRateLimit(ip: string): boolean {
    const now = Date.now();
    const rec = urduTtsRateMap.get(ip);
    if (!rec || now > rec.resetAt) {
      urduTtsRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
      return true;
    }
    if (rec.count >= 60) return false;
    rec.count += 1;
    return true;
  }

  app.post('/api/urdu-tts', async (req: Request, res: Response) => {
    try {
      const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
        .split(',')[0]
        .trim();
      if (!checkUrduTtsRateLimit(clientIp)) {
        res.status(429).json({ error: 'RATE_LIMITED', fallback: true });
        return;
      }

      const rawStyle = typeof req.body?.style === 'string' ? req.body.style.trim().toLowerCase() : 'book';
      const styleKey = VALID_TTS_STYLES.has(rawStyle) ? rawStyle : 'book';
      const maxChars = styleKey === 'taqreer' ? 1500 : 1200;

      const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
      const cleanText = rawText
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/ﷺ/g, ' صلی اللہ علیہ وسلم، ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, maxChars);

      if (!cleanText || cleanText.length < 2) {
        res.status(400).json({ error: 'Text is required for TTS' });
        return;
      }

      const resolvedLang = detectVoiceLang(cleanText, req.body?.language);
      const voiceStyle = getHumanMaleVoiceStyle(styleKey, resolvedLang);

      const hash = crypto
        .createHash('sha256')
        .update(`v5:${resolvedLang}:${styleKey}:${cleanText}`)
        .digest('hex')
        .slice(0, 28);
      const cacheKey = `human_v5_${resolvedLang}_${styleKey}_${hash}`;

      const wavBuffer = await generateHumanVoiceWav(cacheKey, cleanText, voiceStyle);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.send(wavBuffer);
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'TTS generation failed';
      if (errMsg === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        res.status(503).json({ error: errMsg, fallback: true });
        return;
      }
      if (errMsg === 'QUOTA_COOLDOWN' || isQuotaOrRateError(error)) {
        res.status(429).json({ error: 'QUOTA_COOLDOWN', fallback: true });
        return;
      }
      res.status(502).json({ error: errMsg, fallback: true });
    }
  });

  // ── KHUTBAT-E-SHAHEED ARABIC TTS (Kaaba/Haram Imam & Calm Teaching Presets · v1beta Interactions API) ──
  app.post('/api/khutbah-tts', async (req: Request, res: Response) => {
    try {
      const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
        .split(',')[0]
        .trim();
      if (!checkUrduTtsRateLimit(clientIp)) {
        res.status(429).json({ error: 'RATE_LIMITED' });
        return;
      }

      const rawPreset = typeof req.body?.preset === 'string' ? req.body.preset.trim().toLowerCase() : 'haram_imam';
      const preset: KhutbahVoicePreset = rawPreset === 'calm_teaching' ? 'calm_teaching' : 'haram_imam';

      const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
      const cleanText = rawText
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/ﷺ/g, ' صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ ')
        .replace(/[۞═─]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 1400);

      if (!cleanText || cleanText.length < 2) {
        res.status(400).json({ error: 'Arabic Khutbah text is required for synthesis.' });
        return;
      }

      const hash = crypto
        .createHash('sha256')
        .update(`khutbah_v1:${preset}:${cleanText}`)
        .digest('hex')
        .slice(0, 28);
      const cacheKey = `khutbah_v1_${preset}_${hash}`;

      const wavBuffer = await generateKhutbahImamWav(cacheKey, cleanText, preset);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.send(wavBuffer);
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Khutbah audio synthesis failed';
      if (errMsg === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        res.status(503).json({ error: errMsg });
        return;
      }
      if (errMsg === 'QUOTA_COOLDOWN' || isQuotaOrRateError(error)) {
        res.status(429).json({ error: 'QUOTA_COOLDOWN' });
        return;
      }
      if (errMsg.includes('API_KEY_INVALID') || errMsg.includes('PERMISSION_DENIED') || errMsg.includes('403')) {
        res.status(403).json({ error: 'API_KEY_INVALID' });
        return;
      }
      res.status(502).json({ error: errMsg });
    }
  });

  // ── URDU POETRY MUSHAIRA TTS (Taht-ul-Lafz & Tarannum Presets · v1beta Interactions API) ──
  app.post('/api/poetry-tts', async (req: Request, res: Response) => {
    try {
      const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
        .split(',')[0]
        .trim();
      if (!checkUrduTtsRateLimit(clientIp)) {
        res.status(429).json({ error: 'RATE_LIMITED' });
        return;
      }

      const rawPreset = typeof req.body?.preset === 'string' ? req.body.preset.trim().toLowerCase() : 'taht_ul_lafz';
      const preset: PoetryVoicePreset = rawPreset === 'tarannum' ? 'tarannum' : 'taht_ul_lafz';

      const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
      const cleanText = rawText
        .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
        .replace(/ﷺ/g, ' صلی اللہ علیہ وسلم ')
        .replace(/[۞═─]+/g, ' ')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{2,}/g, '\n')
        .trim()
        .slice(0, 2800);

      if (!cleanText || cleanText.length < 2) {
        res.status(400).json({ error: 'Urdu poetry text is required for synthesis.' });
        return;
      }

      const hash = crypto
        .createHash('sha256')
        .update(`poetry_v3_mushaira:${preset}:${cleanText}`)
        .digest('hex')
        .slice(0, 28);
      const cacheKey = `poetry_v3_mushaira_${preset}_${hash}`;

      const wavBuffer = await generateUrduPoetryWav(cacheKey, cleanText, preset);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.send(wavBuffer);
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Poetry audio synthesis failed';
      if (errMsg === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        res.status(503).json({ error: errMsg });
        return;
      }
      if (errMsg === 'FREE_TIER_DAILY_QUOTA' || isDailyQuotaError(error)) {
        res.status(429).json({ error: 'FREE_TIER_DAILY_QUOTA' });
        return;
      }
      if (errMsg === 'QUOTA_COOLDOWN' || isQuotaOrRateError(error)) {
        res.status(429).json({ error: 'QUOTA_COOLDOWN' });
        return;
      }
      if (errMsg.includes('API_KEY_INVALID') || errMsg.includes('PERMISSION_DENIED') || errMsg.includes('403')) {
        res.status(403).json({ error: 'API_KEY_INVALID' });
        return;
      }
      res.status(502).json({ error: errMsg });
    }
  });

  // ── UNIVERSAL H.264/AAC FAST-START 720p MP4 FINALIZER + CHUNKED UPLOAD + 30-MIN RANGE CACHE ──
  const poetryVideoFinalizeRateMap = new Map<string, { count: number; resetAt: number }>();
  const poetryVideoFileRateMap = new Map<string, { count: number; resetAt: number }>();
  const poetryVideoChunkRateMap = new Map<string, { count: number; resetAt: number }>();
  const MAX_FINALIZE_BYTES = 80 * 1024 * 1024; // 80 MB ceiling for up to ~120s HD recordings
  const MAX_CHUNK_BYTES = 4 * 1024 * 1024; // 4 MB hard ceiling per chunk (client sends 2 MB)
  const CLIENT_CHUNK_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB chunk size stays well under proxy limits
  const VIDEO_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
  const MAX_VIDEO_CACHE_BYTES = 450 * 1024 * 1024; // 450 MB temp disk ceiling
  const POETRY_VIDEO_CACHE_DIR = path.resolve(os.tmpdir(), 'muawineen-poetry-videos-v1');
  const UUID_JOB_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  interface CachedPoetryVideoJob {
    id: string;
    token: string;
    filePath: string;
    fileName: string;
    sizeBytes: number;
    durationSec: number;
    aspect: '9:16' | '16:9';
    createdAt: number;
    expiresAt: number;
    status: 'encoding' | 'ready' | 'failed';
    encodePercent: number;
    errorCode?: string;
  }

  interface PoetryVideoUploadSession {
    id: string;
    token: string;
    filePath: string;
    fileName: string;
    aspect: '9:16' | '16:9';
    expectedDurationSec: number;
    expectedBytes: number;
    receivedBytes: number;
    nextChunkIndex: number;
    createdAt: number;
    expiresAt: number;
    writing: boolean;
  }

  const poetryVideoJobRegistry = new Map<string, CachedPoetryVideoJob>();
  const poetryVideoUploadRegistry = new Map<string, PoetryVideoUploadSession>();

  function sanitizeVideoFileName(raw: string, fallbackId: string): string {
    const base = path
      .basename(String(raw || '').replace(/\\/g, '/'))
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^[.-]+/, '')
      .slice(0, 96);
    if (!base) return `urdu-poetry-${fallbackId.slice(0, 8)}.mp4`;
    return base.toLowerCase().endsWith('.mp4') ? base : `${base.replace(/\.[^.]+$/, '')}.mp4`;
  }

  function safeResolveVideoCachePath(fileName: string): string | null {
    const resolved = path.resolve(POETRY_VIDEO_CACHE_DIR, fileName);
    if (!resolved.startsWith(POETRY_VIDEO_CACHE_DIR + path.sep)) return null;
    return resolved;
  }

  function tokensMatchConstantTime(expectedHex: string, providedHex: string): boolean {
    if (!expectedHex || !providedHex) return false;
    const a = Buffer.from(expectedHex, 'utf8');
    const b = Buffer.from(providedHex, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  async function ensureVideoCacheDir(): Promise<void> {
    await fs.mkdir(POETRY_VIDEO_CACHE_DIR, { recursive: true });
  }

  function getJobMetaPath(jobId: string): string | null {
    if (!UUID_JOB_REGEX.test(jobId)) return null;
    return safeResolveVideoCachePath(`poetry-meta-${jobId}.json`);
  }

  async function persistJobMeta(job: CachedPoetryVideoJob): Promise<void> {
    const metaPath = getJobMetaPath(job.id);
    if (!metaPath) return;
    try {
      await fs.writeFile(
        metaPath,
        JSON.stringify({
          id: job.id,
          token: job.token,
          filePath: job.filePath,
          fileName: job.fileName,
          sizeBytes: job.sizeBytes,
          durationSec: job.durationSec,
          aspect: job.aspect,
          createdAt: job.createdAt,
          expiresAt: job.expiresAt,
          status: job.status,
          encodePercent: job.encodePercent,
          errorCode: job.errorCode,
        }),
        'utf8'
      );
    } catch {
      // Sidecar persistence is best-effort
    }
  }

  async function getOrRestorePoetryVideoJob(jobId: string): Promise<CachedPoetryVideoJob | null> {
    const existing = poetryVideoJobRegistry.get(jobId);
    if (existing) return existing;
    const metaPath = getJobMetaPath(jobId);
    if (!metaPath) return null;
    try {
      const raw = await fs.readFile(metaPath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<CachedPoetryVideoJob>;
      if (
        !parsed.id ||
        !UUID_JOB_REGEX.test(parsed.id) ||
        !parsed.token ||
        !parsed.filePath ||
        !parsed.expiresAt
      ) {
        return null;
      }
      const resolvedFile = path.resolve(String(parsed.filePath));
      if (!resolvedFile.startsWith(POETRY_VIDEO_CACHE_DIR + path.sep)) return null;
      const restored: CachedPoetryVideoJob = {
        id: parsed.id,
        token: String(parsed.token),
        filePath: resolvedFile,
        fileName: sanitizeVideoFileName(String(parsed.fileName || ''), parsed.id),
        sizeBytes: Math.max(0, Number(parsed.sizeBytes || 0)),
        durationSec: Math.max(1, Number(parsed.durationSec || 60)),
        aspect: parsed.aspect === '16:9' ? '16:9' : '9:16',
        createdAt: Number(parsed.createdAt || Date.now()),
        expiresAt: Number(parsed.expiresAt),
        status:
          parsed.status === 'ready' || parsed.status === 'failed' || parsed.status === 'encoding'
            ? parsed.status
            : 'failed',
        encodePercent: Math.max(0, Math.min(100, Number(parsed.encodePercent || 0))),
        errorCode: typeof parsed.errorCode === 'string' ? parsed.errorCode : undefined,
      };
      poetryVideoJobRegistry.set(restored.id, restored);
      return restored;
    } catch {
      return null;
    }
  }

  async function deleteCachedVideoJob(jobId: string): Promise<void> {
    const job = poetryVideoJobRegistry.get(jobId);
    poetryVideoJobRegistry.delete(jobId);
    if (job) {
      await fs.unlink(job.filePath).catch(() => {});
    }
    const metaPath = getJobMetaPath(jobId);
    if (metaPath) {
      await fs.unlink(metaPath).catch(() => {});
    }
  }

  async function deleteUploadSession(uploadId: string): Promise<void> {
    const session = poetryVideoUploadRegistry.get(uploadId);
    poetryVideoUploadRegistry.delete(uploadId);
    if (session) {
      await fs.unlink(session.filePath).catch(() => {});
    }
  }

  async function sweepPoetryVideoCache(): Promise<void> {
    const now = Date.now();
    const expiredIds: string[] = [];
    for (const [id, job] of poetryVideoJobRegistry.entries()) {
      if (job.expiresAt <= now) {
        expiredIds.push(id);
      }
    }
    for (const id of expiredIds) {
      await deleteCachedVideoJob(id);
    }

    const expiredUploads: string[] = [];
    for (const [id, session] of poetryVideoUploadRegistry.entries()) {
      if (session.expiresAt <= now) {
        expiredUploads.push(id);
      }
    }
    for (const id of expiredUploads) {
      await deleteUploadSession(id);
    }

    // Sweep orphaned files left in the temp cache directory after restarts
    try {
      const entries = await fs.readdir(POETRY_VIDEO_CACHE_DIR);
      for (const name of entries) {
        if (
          !name.startsWith('poetry-out-') &&
          !name.startsWith('poetry-up-') &&
          !name.startsWith('poetry-meta-')
        ) {
          continue;
        }
        const full = safeResolveVideoCachePath(name);
        if (!full) continue;
        const st = await fs.stat(full).catch(() => null);
        if (st && now - st.mtimeMs > VIDEO_CACHE_TTL_MS + 5 * 60 * 1000) {
          await fs.unlink(full).catch(() => {});
        }
      }
    } catch {
      // Cache dir may not exist yet
    }

    // Enforce total cache disk ceiling by evicting oldest ready jobs first
    let totalBytes = 0;
    const remaining = Array.from(poetryVideoJobRegistry.values())
      .filter((j) => j.status === 'ready')
      .sort((a, b) => a.createdAt - b.createdAt);
    for (const job of remaining) {
      totalBytes += job.sizeBytes;
    }
    for (const job of remaining) {
      if (totalBytes <= MAX_VIDEO_CACHE_BYTES) break;
      totalBytes -= job.sizeBytes;
      await deleteCachedVideoJob(job.id);
    }
  }

  // Sweep expired temporary MP4s & uploads every 5 minutes without keeping the event loop alive
  const videoCacheSweepTimer = setInterval(() => {
    void sweepPoetryVideoCache();
  }, 5 * 60 * 1000);
  if (typeof videoCacheSweepTimer.unref === 'function') {
    videoCacheSweepTimer.unref();
  }

  function checkVideoFinalizeRateLimit(ip: string): boolean {
    const now = Date.now();
    const rec = poetryVideoFinalizeRateMap.get(ip);
    if (!rec || now > rec.resetAt) {
      poetryVideoFinalizeRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
      return true;
    }
    if (rec.count >= 25) return false;
    rec.count += 1;
    return true;
  }

  function checkVideoChunkRateLimit(ip: string): boolean {
    const now = Date.now();
    const rec = poetryVideoChunkRateMap.get(ip);
    if (!rec || now > rec.resetAt) {
      poetryVideoChunkRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
      return true;
    }
    if (rec.count >= 240) return false;
    rec.count += 1;
    return true;
  }

  function checkVideoFileRateLimit(ip: string): boolean {
    const now = Date.now();
    const rec = poetryVideoFileRateMap.get(ip);
    if (!rec || now > rec.resetAt) {
      poetryVideoFileRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
      return true;
    }
    if (rec.count >= 180) return false;
    rec.count += 1;
    return true;
  }

  function runProcessWithTimeout(
    cmd: string,
    args: string[],
    timeoutMs: number
  ): Promise<{ stdout: string; stderr: string }> {
    return new Promise((resolve, reject) => {
      const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
      let stdout = '';
      let stderr = '';
      let settled = false;

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try {
          child.kill('SIGKILL');
        } catch {
          // already exited
        }
        reject(new Error(`${cmd}_TIMEOUT`));
      }, timeoutMs);

      child.stdout.on('data', (chunk: Buffer) => {
        if (stdout.length < 16_384) stdout += chunk.toString('utf8');
      });
      child.stderr.on('data', (chunk: Buffer) => {
        if (stderr.length < 32_768) stderr += chunk.toString('utf8');
      });
      child.on('error', (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(err);
      });
      child.on('close', (code) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (code === 0) {
          resolve({ stdout, stderr });
        } else {
          reject(new Error(`${cmd}_EXIT_${code}: ${stderr.slice(0, 300)}`));
        }
      });
    });
  }

  function parseSingleHttpRange(
    rangeHeader: string,
    totalSize: number
  ): { start: number; end: number } | 'invalid' {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (!match) return 'invalid';
    const [, rawStart, rawEnd] = match;
    if (!rawStart && !rawEnd) return 'invalid';

    if (!rawStart && rawEnd) {
      // Suffix range: bytes=-N
      const suffixLength = Number(rawEnd);
      if (!Number.isFinite(suffixLength) || suffixLength <= 0) return 'invalid';
      const start = Math.max(0, totalSize - suffixLength);
      return { start, end: totalSize - 1 };
    }

    const start = Number(rawStart);
    const end = rawEnd ? Math.min(Number(rawEnd), totalSize - 1) : totalSize - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= totalSize || start > end) {
      return 'invalid';
    }
    return { start, end };
  }

  app.post('/api/poetry-video/finalize', async (req: Request, res: Response) => {
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
      .split(',')[0]
      .trim();
    if (!checkVideoFinalizeRateLimit(clientIp)) {
      res.status(429).json({ error: 'RATE_LIMITED' });
      return;
    }

    await ensureVideoCacheDir();
    await sweepPoetryVideoCache();

    const jobId = crypto.randomUUID();
    const token = crypto.randomBytes(24).toString('hex');
    const inputPath = safeResolveVideoCachePath(`poetry-in-${jobId}.bin`);
    const outputPath = safeResolveVideoCachePath(`poetry-out-${jobId}.mp4`);
    if (!inputPath || !outputPath) {
      res.status(500).json({ error: 'CACHE_PATH_INVALID' });
      return;
    }

    const wantsJson =
      String(req.headers['x-response-mode'] || '').toLowerCase() === 'json' ||
      String(req.query.mode || '').toLowerCase() === 'json';

    let cleanedInput = false;
    let cleanedOutput = false;

    const cleanupInput = async () => {
      if (cleanedInput) return;
      cleanedInput = true;
      await fs.unlink(inputPath).catch(() => {});
    };

    const cleanupOutput = async () => {
      if (cleanedOutput) return;
      cleanedOutput = true;
      await fs.unlink(outputPath).catch(() => {});
    };

    try {
      // Stream raw binary upload straight to temp disk (zero large in-RAM buffering)
      const receivedBytes = await new Promise<number>((resolve, reject) => {
        let total = 0;
        let finished = false;
        const out = createWriteStream(inputPath);

        const fail = (err: Error) => {
          if (finished) return;
          finished = true;
          out.destroy();
          reject(err);
        };

        out.on('error', (err) => fail(err));
        out.on('finish', () => {
          if (finished) return;
          finished = true;
          resolve(total);
        });

        req.on('data', (chunk: Buffer) => {
          total += chunk.length;
          if (total > MAX_FINALIZE_BYTES) {
            req.destroy();
            fail(new Error('FILE_TOO_LARGE'));
            return;
          }
          if (!out.write(chunk)) {
            req.pause();
            out.once('drain', () => req.resume());
          }
        });
        req.on('end', () => out.end());
        req.on('error', (err) => fail(err));
        req.on('aborted', () => fail(new Error('UPLOAD_ABORTED')));
      });

      if (receivedBytes < 1024) {
        await cleanupInput();
        res.status(400).json({ error: 'EMPTY_VIDEO_UPLOAD' });
        return;
      }

      // Optional expected duration hint clamped safely (never trusted as shell input)
      const rawExpected = Number(req.headers['x-expected-duration'] || '');
      const expectedSec =
        Number.isFinite(rawExpected) && rawExpected >= 1 && rawExpected <= 180
          ? rawExpected
          : null;

      const rawAspect = String(req.headers['x-video-aspect'] || '9:16').trim();
      const aspect: '9:16' | '16:9' = rawAspect === '16:9' ? '16:9' : '9:16';
      const targetScale =
        aspect === '16:9'
          ? 'scale=1280:720:flags=bilinear'
          : 'scale=720:1280:flags=bilinear';

      const requestedFileName = sanitizeVideoFileName(
        String(req.headers['x-file-name'] || ''),
        jobId
      );

      // Ultra-fast native 720p HD H.264 (yuv420p) + AAC stereo for WhatsApp & mobile
      const buildFast720pArgs = (withAudioFilter: boolean) => [
        '-y',
        '-hide_banner',
        '-loglevel', 'error',
        '-fflags', '+genpts+discardcorrupt',
        '-i', inputPath,
        '-map', '0:v:0',
        '-map', '0:a:0?',
        '-c:v', 'libx264',
        '-preset', 'superfast',
        '-crf', '24',
        '-profile:v', 'main',
        '-level', '3.1',
        '-pix_fmt', 'yuv420p',
        '-vf', targetScale,
        '-r', '30',
        '-vsync', 'cfr',
        '-c:a', 'aac',
        '-b:a', '96k',
        '-ar', '44100',
        '-ac', '2',
        ...(withAudioFilter ? ['-af', 'aresample=async=1:first_pts=0,dynaudnorm=f=150:g=15'] : []),
        '-movflags', '+faststart',
        outputPath,
      ];

      try {
        await runProcessWithTimeout('ffmpeg', buildFast720pArgs(true), 180_000);
      } catch {
        // Retry once without audio filter if browser WebM had unusual timestamps
        await runProcessWithTimeout('ffmpeg', buildFast720pArgs(false), 180_000);
      }
      await cleanupInput();

      // Verify exact finalized MP4 container duration with ffprobe
      let verifiedDuration = expectedSec || 0;
      try {
        const probe = await runProcessWithTimeout(
          'ffprobe',
          [
            '-v', 'error',
            '-show_entries', 'format=duration',
            '-of', 'default=noprint_wrappers=1:nokey=1',
            outputPath,
          ],
          15_000
        );
        const parsed = parseFloat(probe.stdout.trim());
        if (Number.isFinite(parsed) && parsed > 0) {
          verifiedDuration = parsed;
        }
      } catch {
        // Proceed with expected duration fallback if probe output is unavailable
      }

      const stat = await fs.stat(outputPath);
      if (stat.size < 1024) {
        throw new Error('EMPTY_FINALIZED_MP4');
      }

      // Register in 30-min Range-resumable temp cache
      const now = Date.now();
      const expiresAt = now + VIDEO_CACHE_TTL_MS;
      const downloadUrl = `/api/poetry-video/file/${encodeURIComponent(jobId)}?token=${encodeURIComponent(token)}`;
      poetryVideoJobRegistry.set(jobId, {
        id: jobId,
        token,
        filePath: outputPath,
        fileName: requestedFileName,
        sizeBytes: stat.size,
        durationSec: verifiedDuration,
        aspect,
        createdAt: now,
        expiresAt,
        status: 'ready',
        encodePercent: 100,
      });

      if (wantsJson) {
        res.setHeader('Cache-Control', 'no-store');
        res.status(200).json({
          jobId,
          token,
          downloadUrl,
          sizeBytes: stat.size,
          durationSec: Number(verifiedDuration.toFixed(2)),
          fileName: requestedFileName,
          aspect,
          expiresAt,
          supportsRange: true,
        });
        return;
      }

      // Legacy direct-stream fallback when caller does not request JSON descriptor
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('Content-Length', String(stat.size));
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Video-Duration', verifiedDuration.toFixed(2));
      res.setHeader('X-Video-Job-Id', jobId);
      res.setHeader('X-Video-Download-Url', downloadUrl);

      const readStream = createReadStream(outputPath);
      res.on('close', () => {
        readStream.destroy();
      });
      readStream.on('error', () => {
        if (!res.headersSent) {
          res.status(500).json({ error: 'STREAM_FAILED' });
        } else {
          res.destroy();
        }
      });
      readStream.pipe(res);
    } catch (err) {
      await cleanupInput();
      await cleanupOutput();
      poetryVideoJobRegistry.delete(jobId);
      const msg = err instanceof Error ? err.message : 'FINALIZE_FAILED';
      console.error('[POST /api/poetry-video/finalize] Error:', msg);
      if (msg === 'FILE_TOO_LARGE') {
        res.status(413).json({ error: 'FILE_TOO_LARGE' });
      } else if (msg === 'ffmpeg_TIMEOUT') {
        res.status(504).json({ error: 'FINALIZE_TIMEOUT' });
      } else {
        res.status(500).json({ error: 'VIDEO_FINALIZE_FAILED' });
      }
    }
  });

  // HEAD & GET endpoint supporting HTTP Range (206 Partial Content) for Background Fetch,
  // Android DownloadManager, and exponential-backoff resume.
  const serveCachedPoetryVideo = async (req: Request, res: Response, isHead: boolean) => {
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
      .split(',')[0]
      .trim();
    if (!checkVideoFileRateLimit(clientIp)) {
      res.status(429).json({ error: 'RATE_LIMITED' });
      return;
    }

    const jobId = String(req.params.jobId || '').trim();
    const token = String(req.query.token || '').trim();
    if (!UUID_JOB_REGEX.test(jobId) || !token) {
      res.status(400).json({ error: 'INVALID_DOWNLOAD_REQUEST' });
      return;
    }

    const job = await getOrRestorePoetryVideoJob(jobId);
    if (!job) {
      res.status(404).json({ error: 'DOWNLOAD_EXPIRED_OR_NOT_FOUND' });
      return;
    }

    if (job.expiresAt <= Date.now()) {
      await deleteCachedVideoJob(jobId);
      res.status(410).json({ error: 'DOWNLOAD_EXPIRED' });
      return;
    }

    if (!tokensMatchConstantTime(job.token, token)) {
      res.status(403).json({ error: 'FORBIDDEN' });
      return;
    }

    // Double-check filesystem path confinement before opening
    const resolvedPath = path.resolve(job.filePath);
    if (!resolvedPath.startsWith(POETRY_VIDEO_CACHE_DIR + path.sep)) {
      res.status(403).json({ error: 'FORBIDDEN' });
      return;
    }

    let fileSize = job.sizeBytes;
    try {
      const stat = await fs.stat(resolvedPath);
      fileSize = stat.size;
    } catch {
      await deleteCachedVideoJob(jobId);
      res.status(404).json({ error: 'DOWNLOAD_EXPIRED_OR_NOT_FOUND' });
      return;
    }

    const inlineMode = String(req.query.inline || '') === '1';
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'private, max-age=1800');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Video-Duration', job.durationSec.toFixed(2));
    res.setHeader(
      'Content-Disposition',
      `${inlineMode ? 'inline' : 'attachment'}; filename="${job.fileName}"`
    );

    const rangeHeader = String(req.headers.range || '').trim();
    if (rangeHeader) {
      const parsed = parseSingleHttpRange(rangeHeader, fileSize);
      if (parsed === 'invalid') {
        res.status(416);
        res.setHeader('Content-Range', `bytes */${fileSize}`);
        res.end();
        return;
      }
      const chunkLen = parsed.end - parsed.start + 1;
      res.status(206);
      res.setHeader('Content-Range', `bytes ${parsed.start}-${parsed.end}/${fileSize}`);
      res.setHeader('Content-Length', String(chunkLen));
      if (isHead) {
        res.end();
        return;
      }
      const stream = createReadStream(resolvedPath, { start: parsed.start, end: parsed.end });
      res.on('close', () => stream.destroy());
      stream.on('error', () => {
        if (!res.headersSent) res.status(500).end();
        else res.destroy();
      });
      stream.pipe(res);
      return;
    }

    res.status(200);
    res.setHeader('Content-Length', String(fileSize));
    if (isHead) {
      res.end();
      return;
    }
    const stream = createReadStream(resolvedPath);
    res.on('close', () => stream.destroy());
    stream.on('error', () => {
      if (!res.headersSent) res.status(500).end();
      else res.destroy();
    });
    stream.pipe(res);
  };

  app.head('/api/poetry-video/file/:jobId', (req: Request, res: Response) => {
    void serveCachedPoetryVideo(req, res, true);
  });

  app.get('/api/poetry-video/file/:jobId', (req: Request, res: Response) => {
    void serveCachedPoetryVideo(req, res, false);
  });

  // ── 2 MB CHUNKED UPLOAD + ASYNC 720p HD FFMPEG ENCODING (Prevents 90–94% Proxy Timeout / Mobile WebM Failures) ──
  function runAsyncPoetryVideoEncode(job: CachedPoetryVideoJob, inputPath: string): void {
    const targetScale =
      job.aspect === '16:9'
        ? 'scale=1280:720:force_original_aspect_ratio=decrease:flags=bilinear,pad=1280:720:(ow-iw)/2:(oh-ih)/2:black,format=yuv420p'
        : 'scale=720:1280:force_original_aspect_ratio=decrease:flags=bilinear,pad=720:1280:(ow-iw)/2:(oh-ih)/2:black,format=yuv420p';
    const expectedMs = Math.max(1000, Math.round((job.durationSec || 60) * 1000));
    let lastPersistedPct = -1;

    const maybePersistProgress = () => {
      if (job.encodePercent >= lastPersistedPct + 10) {
        lastPersistedPct = job.encodePercent;
        void persistJobMeta(job);
      }
    };

    const runAttempt = (mode: 'filtered' | 'plain' | 'safe-baseline'): Promise<void> =>
      new Promise((resolve, reject) => {
        const useFilter = mode === 'filtered';
        const isBaseline = mode === 'safe-baseline';
        const args = [
          '-y',
          '-hide_banner',
          '-loglevel', 'error',
          '-progress', 'pipe:1',
          '-nostats',
          '-fflags', '+genpts+discardcorrupt',
          '-i', inputPath,
          '-map', '0:v:0',
          '-map', '0:a:0?',
          '-c:v', 'libx264',
          '-preset', isBaseline ? 'ultrafast' : 'superfast',
          '-crf', isBaseline ? '26' : '24',
          '-profile:v', isBaseline ? 'baseline' : 'main',
          '-level', '3.1',
          '-pix_fmt', 'yuv420p',
          '-vf', targetScale,
          '-r', isBaseline ? '24' : '30',
          '-vsync', 'cfr',
          '-avoid_negative_ts', 'make_zero',
          '-max_muxing_queue_size', '1024',
          '-c:a', 'aac',
          '-b:a', '96k',
          '-ar', isBaseline ? '48000' : '44100',
          '-ac', '2',
          ...(useFilter ? ['-af', 'aresample=async=1:first_pts=0,dynaudnorm=f=150:g=15'] : []),
          '-movflags', '+faststart',
          job.filePath,
        ];

        const child = spawn('ffmpeg', args, { stdio: ['ignore', 'pipe', 'pipe'] });
        let stderr = '';
        let stdoutBuf = '';
        let settled = false;

        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          try {
            child.kill('SIGKILL');
          } catch {
            // already exited
          }
          reject(new Error('ffmpeg_TIMEOUT'));
        }, 180_000);

        child.stdout.on('data', (chunk: Buffer) => {
          stdoutBuf += chunk.toString('utf8');
          const lines = stdoutBuf.split('\n');
          stdoutBuf = lines.pop() || '';
          for (const line of lines) {
            const match = /^out_time_(?:us|ms)=(\d+)/.exec(line.trim());
            if (match) {
              const outMs = Number(match[1]) / 1000;
              if (Number.isFinite(outMs) && outMs > 0) {
                const pct = Math.min(97, Math.max(job.encodePercent, Math.round((outMs / expectedMs) * 97)));
                job.encodePercent = pct;
                maybePersistProgress();
              }
            }
          }
        });

        child.stderr.on('data', (chunk: Buffer) => {
          if (stderr.length < 16_384) stderr += chunk.toString('utf8');
        });

        child.on('error', (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(err);
        });

        child.on('close', (code) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (code === 0) resolve();
          else reject(new Error(`ffmpeg_EXIT_${code}: ${stderr.slice(0, 240)}`));
        });
      });

    void (async () => {
      await persistJobMeta(job);
      try {
        try {
          await runAttempt('filtered');
        } catch (firstErr) {
          console.warn('[AsyncVideoEncode] Filter pass failed, retrying plain AAC:', firstErr);
          job.encodePercent = Math.max(job.encodePercent, 12);
          try {
            await runAttempt('plain');
          } catch (secondErr) {
            console.warn('[AsyncVideoEncode] Plain pass failed, retrying safe baseline:', secondErr);
            job.encodePercent = Math.max(job.encodePercent, 20);
            await runAttempt('safe-baseline');
          }
        }

        // Verify exact container duration with ffprobe (non-fatal fallback)
        try {
          const probe = await runProcessWithTimeout(
            'ffprobe',
            [
              '-v', 'error',
              '-show_entries', 'format=duration',
              '-of', 'default=noprint_wrappers=1:nokey=1',
              job.filePath,
            ],
            15_000
          );
          const parsed = parseFloat(probe.stdout.trim());
          if (Number.isFinite(parsed) && parsed > 0) {
            job.durationSec = parsed;
          }
        } catch {
          // keep expected duration
        }

        const stat = await fs.stat(job.filePath);
        if (stat.size < 1024) {
          throw new Error('EMPTY_FINALIZED_MP4');
        }

        job.sizeBytes = stat.size;
        job.encodePercent = 100;
        job.status = 'ready';
        job.expiresAt = Date.now() + VIDEO_CACHE_TTL_MS;
        await persistJobMeta(job);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'VIDEO_FINALIZE_FAILED';
        console.error('[AsyncVideoEncode] Failed:', msg);
        job.status = 'failed';
        job.errorCode = msg === 'ffmpeg_TIMEOUT' ? 'VIDEO_FINALIZE_TIMEOUT' : 'VIDEO_FINALIZE_FAILED';
        await persistJobMeta(job);
        await fs.unlink(job.filePath).catch(() => {});
      } finally {
        await fs.unlink(inputPath).catch(() => {});
      }
    })();
  }

  app.post('/api/poetry-video/upload/init', async (req: Request, res: Response) => {
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
      .split(',')[0]
      .trim();
    if (!checkVideoFinalizeRateLimit(clientIp)) {
      res.status(429).json({ error: 'RATE_LIMITED' });
      return;
    }

    await ensureVideoCacheDir();
    await sweepPoetryVideoCache();

    const body = (req.body || {}) as {
      expectedBytes?: number;
      expectedDurationSec?: number;
      aspect?: string;
      fileName?: string;
    };

    const expectedBytes = Number(body.expectedBytes || 0);
    if (!Number.isFinite(expectedBytes) || expectedBytes < 1024 || expectedBytes > MAX_FINALIZE_BYTES) {
      res.status(expectedBytes > MAX_FINALIZE_BYTES ? 413 : 400).json({
        error: expectedBytes > MAX_FINALIZE_BYTES ? 'FILE_TOO_LARGE' : 'INVALID_UPLOAD_SIZE',
      });
      return;
    }

    const rawDur = Number(body.expectedDurationSec || 60);
    const expectedDurationSec = Number.isFinite(rawDur) && rawDur >= 1 && rawDur <= 180 ? rawDur : 60;
    const aspect: '9:16' | '16:9' = String(body.aspect || '9:16') === '16:9' ? '16:9' : '9:16';

    const uploadId = crypto.randomUUID();
    const token = crypto.randomBytes(24).toString('hex');
    const filePath = safeResolveVideoCachePath(`poetry-up-${uploadId}.bin`);
    if (!filePath) {
      res.status(500).json({ error: 'CACHE_PATH_INVALID' });
      return;
    }

    const fileName = sanitizeVideoFileName(String(body.fileName || ''), uploadId);
    const now = Date.now();
    poetryVideoUploadRegistry.set(uploadId, {
      id: uploadId,
      token,
      filePath,
      fileName,
      aspect,
      expectedDurationSec,
      expectedBytes,
      receivedBytes: 0,
      nextChunkIndex: 0,
      createdAt: now,
      expiresAt: now + VIDEO_CACHE_TTL_MS,
      writing: false,
    });

    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      uploadId,
      token,
      chunkSizeBytes: CLIENT_CHUNK_SIZE_BYTES,
      fileName,
      expiresAt: now + VIDEO_CACHE_TTL_MS,
    });
  });

  app.put('/api/poetry-video/upload/:uploadId/chunk', async (req: Request, res: Response) => {
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
      .split(',')[0]
      .trim();
    if (!checkVideoChunkRateLimit(clientIp)) {
      res.status(429).json({ error: 'RATE_LIMITED' });
      return;
    }

    const uploadId = String(req.params.uploadId || '').trim();
    const token = String(req.query.token || '').trim();
    const index = Number(req.query.index);

    if (!UUID_JOB_REGEX.test(uploadId) || !token || !Number.isInteger(index) || index < 0) {
      res.status(400).json({ error: 'INVALID_CHUNK_REQUEST' });
      return;
    }

    const session = poetryVideoUploadRegistry.get(uploadId);
    if (!session || session.expiresAt <= Date.now()) {
      if (session) await deleteUploadSession(uploadId);
      res.status(404).json({ error: 'UPLOAD_EXPIRED' });
      return;
    }
    if (!tokensMatchConstantTime(session.token, token)) {
      res.status(403).json({ error: 'FORBIDDEN' });
      return;
    }

    // Idempotent reply when a client retries a chunk that already landed on disk
    if (index < session.nextChunkIndex) {
      res.status(200).json({
        ok: true,
        duplicate: true,
        receivedBytes: session.receivedBytes,
        nextChunkIndex: session.nextChunkIndex,
      });
      return;
    }
    if (index !== session.nextChunkIndex) {
      res.status(409).json({
        error: 'OUT_OF_ORDER_CHUNK',
        expectedIndex: session.nextChunkIndex,
      });
      return;
    }
    if (session.writing) {
      res.status(409).json({ error: 'UPLOAD_BUSY' });
      return;
    }

    session.writing = true;
    const chunks: Buffer[] = [];
    let chunkBytes = 0;

    try {
      await new Promise<void>((resolve, reject) => {
        req.on('data', (buf: Buffer) => {
          chunkBytes += buf.length;
          if (chunkBytes > MAX_CHUNK_BYTES || session.receivedBytes + chunkBytes > MAX_FINALIZE_BYTES) {
            req.destroy();
            reject(new Error('CHUNK_TOO_LARGE'));
            return;
          }
          chunks.push(buf);
        });
        req.on('end', () => resolve());
        req.on('error', (err) => reject(err));
        req.on('aborted', () => reject(new Error('CHUNK_ABORTED')));
      });

      if (chunkBytes === 0) {
        res.status(400).json({ error: 'EMPTY_CHUNK' });
        return;
      }

      const resolvedPath = path.resolve(session.filePath);
      if (!resolvedPath.startsWith(POETRY_VIDEO_CACHE_DIR + path.sep)) {
        res.status(403).json({ error: 'FORBIDDEN' });
        return;
      }

      const payload = Buffer.concat(chunks, chunkBytes);
      await fs.appendFile(resolvedPath, payload);
      session.receivedBytes += chunkBytes;
      session.nextChunkIndex += 1;
      session.expiresAt = Date.now() + VIDEO_CACHE_TTL_MS;

      res.status(200).json({
        ok: true,
        receivedBytes: session.receivedBytes,
        nextChunkIndex: session.nextChunkIndex,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'CHUNK_WRITE_FAILED';
      res.status(msg === 'CHUNK_TOO_LARGE' ? 413 : 500).json({ error: msg });
    } finally {
      session.writing = false;
    }
  });

  app.delete('/api/poetry-video/upload/:uploadId', async (req: Request, res: Response) => {
    const uploadId = String(req.params.uploadId || '').trim();
    const token = String(req.query.token || '').trim();
    if (!UUID_JOB_REGEX.test(uploadId) || !token) {
      res.status(400).json({ error: 'INVALID_REQUEST' });
      return;
    }
    const session = poetryVideoUploadRegistry.get(uploadId);
    if (session && !tokensMatchConstantTime(session.token, token)) {
      res.status(403).json({ error: 'FORBIDDEN' });
      return;
    }
    await deleteUploadSession(uploadId);
    res.status(200).json({ ok: true });
  });

  app.post('/api/poetry-video/upload/:uploadId/complete', async (req: Request, res: Response) => {
    const uploadId = String(req.params.uploadId || '').trim();
    const token = String(req.query.token || '').trim();
    if (!UUID_JOB_REGEX.test(uploadId) || !token) {
      res.status(400).json({ error: 'INVALID_REQUEST' });
      return;
    }
    const session = poetryVideoUploadRegistry.get(uploadId);
    if (!session || session.expiresAt <= Date.now()) {
      if (session) await deleteUploadSession(uploadId);
      res.status(404).json({ error: 'UPLOAD_EXPIRED' });
      return;
    }
    if (!tokensMatchConstantTime(session.token, token)) {
      res.status(403).json({ error: 'FORBIDDEN' });
      return;
    }
    if (session.receivedBytes < 1024) {
      await deleteUploadSession(uploadId);
      res.status(400).json({ error: 'EMPTY_VIDEO_UPLOAD' });
      return;
    }

    const jobId = crypto.randomUUID();
    const jobToken = crypto.randomBytes(24).toString('hex');
    const outputPath = safeResolveVideoCachePath(`poetry-out-${jobId}.mp4`);
    if (!outputPath) {
      await deleteUploadSession(uploadId);
      res.status(500).json({ error: 'CACHE_PATH_INVALID' });
      return;
    }

    const now = Date.now();
    const job: CachedPoetryVideoJob = {
      id: jobId,
      token: jobToken,
      filePath: outputPath,
      fileName: session.fileName,
      sizeBytes: 0,
      durationSec: session.expectedDurationSec,
      aspect: session.aspect,
      createdAt: now,
      expiresAt: now + VIDEO_CACHE_TTL_MS,
      status: 'encoding',
      encodePercent: 2,
    };

    poetryVideoJobRegistry.set(jobId, job);
    // Transfer ownership of inputPath to background encoder without unlinking it
    const inputPath = session.filePath;
    poetryVideoUploadRegistry.delete(uploadId);

    runAsyncPoetryVideoEncode(job, inputPath);

    res.setHeader('Cache-Control', 'no-store');
    res.status(202).json({
      jobId,
      token: jobToken,
      status: 'encoding',
      encodePercent: job.encodePercent,
    });
  });

  app.get('/api/poetry-video/status/:jobId', async (req: Request, res: Response) => {
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
      .split(',')[0]
      .trim();
    if (!checkVideoFileRateLimit(clientIp)) {
      res.status(429).json({ error: 'RATE_LIMITED' });
      return;
    }

    const jobId = String(req.params.jobId || '').trim();
    const token = String(req.query.token || '').trim();
    if (!UUID_JOB_REGEX.test(jobId) || !token) {
      res.status(400).json({ error: 'INVALID_REQUEST' });
      return;
    }

    const job = await getOrRestorePoetryVideoJob(jobId);
    if (!job || job.expiresAt <= Date.now()) {
      res.status(404).json({ error: 'JOB_EXPIRED' });
      return;
    }
    if (!tokensMatchConstantTime(job.token, token)) {
      res.status(403).json({ error: 'FORBIDDEN' });
      return;
    }

    res.setHeader('Cache-Control', 'no-store');
    if (job.status === 'ready') {
      const downloadUrl = `/api/poetry-video/file/${encodeURIComponent(job.id)}?token=${encodeURIComponent(job.token)}`;
      res.status(200).json({
        status: 'ready',
        encodePercent: 100,
        jobId: job.id,
        token: job.token,
        downloadUrl,
        sizeBytes: job.sizeBytes,
        durationSec: Number(job.durationSec.toFixed(2)),
        fileName: job.fileName,
        aspect: job.aspect,
        expiresAt: job.expiresAt,
        supportsRange: true,
      });
      return;
    }

    if (job.status === 'failed') {
      res.status(200).json({
        status: 'failed',
        encodePercent: job.encodePercent,
        errorCode: job.errorCode || 'VIDEO_FINALIZE_FAILED',
      });
      return;
    }

    res.status(200).json({
      status: 'encoding',
      encodePercent: job.encodePercent,
    });
  });

  // ── 30–40 MIN JUMU'AH BAYAN CHAPTER GENERATOR (gemini-helium · Permanent Disk Cache) ──
  const JUMUAH_CACHE_DIR = path.resolve(process.cwd(), 'data', 'jumuah-cache');
  const jumuahRateMap = new Map<string, { count: number; resetAt: number }>();
  const JUMUAH_CHAPTER_ORDERS: Record<string, number> = {
    opening_khutba: 1,
    quran_tafsir: 2,
    hadith_guidance: 3,
    incidents_waqiat: 4,
    practical_reform: 5,
    poetry_awakening: 6,
    conclusion_dua: 7,
  };
  const VALID_JUMUAH_SCRIPTS = new Set(['ur', 'roman', 'hi']);

  function checkJumuahRateLimit(ip: string): boolean {
    const now = Date.now();
    const rec = jumuahRateMap.get(ip);
    if (!rec || now > rec.resetAt) {
      jumuahRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
      return true;
    }
    if (rec.count >= 45) return false;
    rec.count += 1;
    return true;
  }

  function buildJumuahChapterGuidance(chapterId: string): string {
    switch (chapterId) {
      case 'opening_khutba':
        return [
          'CHAPTER 1: Khutba-e-Masnoona & Passionate Opening (خطبۂ مسنونہ و پُرجوش تمہید).',
          'Include arabicBlock with the authentic brief Khutba-e-Masnoona Arabic (إِنَّ الْحَمْدَ لِلَّهِ نَحْمَدُهُ وَنَسْتَعِينُهُ وَنَسْتَغْفِرُهُ...) and its translation.',
          'Write 5–6 fiery, commanding paragraphs (~580–680 words) addressing the Friday congregation directly ("میرے عزیز بھائیو اور دوستو!" / "Mere azeez bhaiyo!" / "मेरे अज़ीज़ भाइयों!") — awakening hearts, setting up the month/Friday occasion, and connecting the primary Qur’anic verse and opening couplet seamlessly.',
        ].join(' ');
      case 'quran_tafsir':
        return [
          'CHAPTER 2: Qur’anic Verses & Deep Tafseer (قرآنی آیات و تفسیری بصیرت).',
          'Include arabicBlock with a SECOND authentic, closely relevant Qur’anic Ayat (with Surah & Ayat number in label) and its accurate translation.',
          'Write 5–6 eloquent, passionate Tafseer paragraphs (~600–720 words) unpacking both the primary Ayat and this second Ayat word-by-word with classical Sunni scholarly insight (Tafseer Ibn Kathir / Tafseer Qurtubi / Maarif-ul-Quran style), rhetorical questions to the congregation, and vivid real-life application.',
        ].join(' ');
      case 'hadith_guidance':
        return [
          'CHAPTER 3: Prophetic Guidance / Hadith (احادیثِ مبارکہ کی روشنی میں).',
          'Include hadithBlock with a classic authentic Hadith (Sahih Bukhari, Sahih Muslim, Sunan Tirmidhi, Abu Dawood, or Nasa’i) closely tied to the sermon theme.',
          'Write 5–6 stirring paragraphs (~580–700 words) explaining the provided blueprint Hadith AND the additional Hadith with warmth, love for the Prophet ﷺ, practical Sunnah lessons, and emotional Mimbar cadence.',
        ].join(' ');
      case 'incidents_waqiat':
        return [
          'CHAPTER 4: Faith-Inspiring Historical & Sahaba Incidents (ایمان افروز تاریخی و صحابہؓ کے واقعات).',
          'Write 6–7 vivid storytelling paragraphs (~620–760 words) narrating TWO well-known, authentic classical incidents from the lives of Sahabaؓ, Tabi’een, or respected Islamic history that illuminate this exact theme. Keep narration historically accurate (no fabricated or weak stories). End each incident with a roaring Mimbar takeaway.',
        ].join(' ');
      case 'practical_reform':
        return [
          'CHAPTER 5: Modern-Day Self-Reckoning & Practical Reform (اصلاحی نکات اور عصرِ حاضر کا تجزیہ).',
          'Write 5–6 piercing, candid paragraphs (~580–700 words) holding up a mirror to today’s Muslim homes, youth, business ethics, social media, family ties, masjid attendance, and community responsibility. Offer 4–5 concrete, realistic action steps the congregation can start implementing immediately after this Jumu’ah prayer.',
        ].join(' ');
      case 'poetry_awakening':
        return [
          'CHAPTER 6: Passionate Awakening Poetry & Commentary (جوشیلی نظمیں اور اشعارِ حکمت).',
          'Include couplets array with 4 powerful, rhythmically sound classic-style Urdu/Devanagari/Roman couplets (inspired by the spirit of Allama Iqbal, Hali, Akbar Allahabadi, or classic Naatia/Islahi tradition — if you are uncertain of exact attribution, avoid misattributing famous verses and instead compose dignified authentic Islamic ash’ar fitting the theme).',
          'Write 4–5 passionate paragraphs (~450–560 words) introducing and dissecting the couplets so the Mimbar rises to an emotional crescendo calling the Ummah to wake up and act.',
        ].join(' ');
      case 'conclusion_dua':
      default:
        return [
          'CHAPTER 7: Heartfelt Climax & Collective Dua (پُرسوز اختتامیہ و اجتماعی دعا).',
          'Write 3–4 deeply moving climax paragraphs (~250–320 words) summarizing the Jumu’ah pledge and urging immediate repentance (Taubah) and firm resolve before leaving the masjid.',
          'Follow with 3–4 flowing, tearful, deeply heartfelt collective Dua paragraphs (~280–360 words) invoking Allah by His Beautiful Names for forgiveness, hidayah, unity of the Ummah, safety of the oppressed, parents, children, masjid, and steadfastness upon Iman, ending cleanly with "آمین یا رب العالمین" / "Ameen ya Rabbal Alameen" / "आमीन या रब्बल आलमीन".',
        ].join(' ');
    }
  }

  app.post('/api/jumuah-taqreer', async (req: Request, res: Response) => {
    try {
      const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
        .split(',')[0]
        .trim();
      if (!checkJumuahRateLimit(clientIp)) {
        res.status(429).json({ ok: false, error: 'Too many requests. Please wait a few seconds and retry.' });
        return;
      }

      const speechId = typeof req.body?.speechId === 'string' ? req.body.speechId.trim() : '';
      const chapterId = typeof req.body?.chapterId === 'string' ? req.body.chapterId.trim() : '';
      const script = typeof req.body?.script === 'string' ? req.body.script.trim().toLowerCase() : '';
      const regenerate = Boolean(req.body?.regenerate);
      const bp = req.body?.blueprint && typeof req.body.blueprint === 'object' ? req.body.blueprint : null;

      if (
        !speechId ||
        speechId.length > 100 ||
        !(chapterId in JUMUAH_CHAPTER_ORDERS) ||
        !VALID_JUMUAH_SCRIPTS.has(script) ||
        !bp ||
        typeof bp.title !== 'string' ||
        !bp.title.trim()
      ) {
        res.status(400).json({ ok: false, error: 'Invalid Jumu’ah chapter request payload.' });
        return;
      }

      const hash = crypto
        .createHash('sha256')
        .update(`jumuah_v1:${speechId}:${script}:${chapterId}`)
        .digest('hex')
        .slice(0, 32);
      const cacheFile = path.join(JUMUAH_CACHE_DIR, `${hash}.json`);

      if (!regenerate) {
        try {
          const cachedRaw = await fs.readFile(cacheFile, 'utf-8');
          const cachedChapter = JSON.parse(cachedRaw);
          if (cachedChapter && Array.isArray(cachedChapter.paragraphs) && cachedChapter.paragraphs.length > 0) {
            res.json({ ok: true, cached: true, chapter: cachedChapter });
            return;
          }
        } catch {
          // Cache miss — proceed to generate
        }
      }

      const ai = getInteractionsGeminiClient();
      if (!ai) {
        res.status(503).json({
          ok: false,
          error: 'GEMINI_API_KEY_NOT_CONFIGURED',
          message: 'Server text generation service is not configured.',
        });
        return;
      }

      const scriptInstruction =
        script === 'ur'
          ? 'Write ALL headings, translations, references, paragraphs, and couplets in PURE, eloquent, literary URDU (Nastaleeq script). Only the dedicated `arabic` field inside `arabicBlock` should be vocalized Arabic.'
          : script === 'hi'
            ? 'Write ALL headings, translations, references, paragraphs, and couplets in CLEAN, natural, respectful DEVANAGARI HINDI (Hindustani/Urdu-flavored Islamic sermon diction, e.g. क़ुरआन, हदीस, सहाबाؓ, तौबा, बरकत). Only the dedicated `arabic` field inside `arabicBlock` should be vocalized Arabic.'
            : 'Write ALL headings, translations, references, paragraphs, and couplets in NATURAL, easy-to-read ROMAN URDU (Latin letters, e.g. "Mere azeez bhaiyo!", "Allah Ta’ala irshad farmata hai"). Only the dedicated `arabic` field inside `arabicBlock` should be vocalized Arabic.';

      const systemInstruction = [
        'You are a master, deeply learned Sunni Islamic Khatib renowned across South Asia for delivering electrifying, passionate ("Joshila"), tear-jerking, crowd-gripping 30-to-40-minute Jumu’ah Bayans from the Mimbar.',
        'Your style blends thunderous rhetorical conviction, tender love for Allah and Rasoolullah ﷺ, authentic classical references (Qur’an, Sahih Hadith, reliable Sahabaؓ/historical events), and clear practical reform.',
        'Always write respectful honorifics (ﷺ, ؓ, علیہ السلام, رحمہ اللہ where appropriate). Never invent fake Hadith numbers or fabricated stories. Never include stage directions in brackets, markdown bullets, asterisks, or meta commentary.',
        scriptInstruction,
        'Return strictly valid JSON matching the provided schema.',
      ].join('\n');

      const userPrompt = [
        `Hijri Month: ${String(bp.monthName || '')}`,
        `Friday: ${String(bp.fridayLabel || '')}`,
        `Bayan Title: ${String(bp.title || '')}`,
        `Theme: ${String(bp.theme || '')}`,
        `Primary Qur’anic Ayat: ${String(bp.quranArabic || '')} (${String(bp.quranRef || '')}) — ${String(bp.quranTranslation || '')}`,
        `Primary Hadith: (${String(bp.hadithRef || '')}) ${String(bp.hadithText || '')}`,
        `Opening Couplet: ${String(bp.openingSher || '')}`,
        `Opening Direction: ${String(bp.openingSummary || '')}`,
        '',
        buildJumuahChapterGuidance(chapterId),
        '',
        'Deliver FULL, rich, deeply expanded spoken paragraphs worthy of a real 30–40 minute Friday Mimbar sermon (do NOT summarize or rush).',
      ].join('\n');

      const responseSchema = {
        type: 'object',
        properties: {
          heading: { type: 'string' },
          arabicBlock: {
            type: 'object',
            properties: {
              label: { type: 'string' },
              arabic: { type: 'string' },
              translation: { type: 'string' },
            },
            required: ['label', 'arabic', 'translation'],
          },
          hadithBlock: {
            type: 'object',
            properties: {
              reference: { type: 'string' },
              text: { type: 'string' },
            },
            required: ['reference', 'text'],
          },
          couplets: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                line1: { type: 'string' },
                line2: { type: 'string' },
              },
              required: ['line1', 'line2'],
            },
          },
          paragraphs: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: ['heading', 'paragraphs'],
      };

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userPrompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: responseSchema,
        },
      });

      const rawOutput = String((interaction as { output_text?: string }).output_text || '').trim();
      if (!rawOutput) {
        res.status(502).json({ ok: false, error: 'Empty response received while generating Jumu’ah chapter.' });
        return;
      }

      const jsonText = rawOutput
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      const parsed = JSON.parse(jsonText) as {
        heading?: string;
        arabicBlock?: { label?: string; arabic?: string; translation?: string };
        hadithBlock?: { reference?: string; text?: string };
        couplets?: Array<{ line1?: string; line2?: string }>;
        paragraphs?: string[];
      };

      const cleanParagraphs = Array.isArray(parsed.paragraphs)
        ? parsed.paragraphs.map((p) => String(p || '').trim()).filter((p) => p.length > 0)
        : [];

      if (cleanParagraphs.length === 0) {
        res.status(502).json({ ok: false, error: 'Generated chapter contained no paragraphs.' });
        return;
      }

      const cleanCouplets = Array.isArray(parsed.couplets)
        ? parsed.couplets
            .map((c) => ({
              line1: String(c?.line1 || '').trim(),
              line2: String(c?.line2 || '').trim(),
            }))
            .filter((c) => c.line1 && c.line2)
        : undefined;

      const cleanArabicBlock =
        parsed.arabicBlock && parsed.arabicBlock.arabic && parsed.arabicBlock.translation
          ? {
              label: String(parsed.arabicBlock.label || '').trim(),
              arabic: String(parsed.arabicBlock.arabic).trim(),
              translation: String(parsed.arabicBlock.translation).trim(),
            }
          : undefined;

      const cleanHadithBlock =
        parsed.hadithBlock && parsed.hadithBlock.text
          ? {
              reference: String(parsed.hadithBlock.reference || '').trim(),
              text: String(parsed.hadithBlock.text).trim(),
            }
          : undefined;

      const combinedText = [
        String(parsed.heading || '').trim(),
        cleanArabicBlock?.arabic || '',
        cleanArabicBlock?.translation || '',
        cleanHadithBlock?.reference || '',
        cleanHadithBlock?.text || '',
        ...cleanParagraphs,
        ...(cleanCouplets ? cleanCouplets.flatMap((c) => [c.line1, c.line2]) : []),
      ]
        .filter(Boolean)
        .join(' ');
      const wordCount = combinedText.split(/\s+/).filter(Boolean).length;

      const chapter = {
        id: chapterId,
        order: JUMUAH_CHAPTER_ORDERS[chapterId],
        heading: String(parsed.heading || '').trim() || bp.title,
        ...(cleanArabicBlock ? { arabicBlock: cleanArabicBlock } : {}),
        ...(cleanHadithBlock ? { hadithBlock: cleanHadithBlock } : {}),
        ...(cleanCouplets && cleanCouplets.length > 0 ? { couplets: cleanCouplets } : {}),
        paragraphs: cleanParagraphs,
        wordCount,
        generatedAt: new Date().toISOString(),
      };

      try {
        await fs.mkdir(JUMUAH_CACHE_DIR, { recursive: true });
        await fs.writeFile(cacheFile, JSON.stringify(chapter, null, 2), 'utf-8');
      } catch {
        // Non-fatal if cache directory is momentarily read-only
      }

      res.json({ ok: true, cached: false, chapter });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Jumu’ah chapter generation failed';
      if (errMsg === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        res.status(503).json({ ok: false, error: errMsg });
        return;
      }
      if (isQuotaOrRateError(error)) {
        res.status(429).json({ ok: false, error: 'QUOTA_COOLDOWN', message: 'Service is busy. Please retry in a few seconds.' });
        return;
      }
      if (errMsg.includes('API_KEY_INVALID') || errMsg.includes('PERMISSION_DENIED') || errMsg.includes('403')) {
        res.status(403).json({ ok: false, error: 'API_KEY_INVALID' });
        return;
      }
      res.status(502).json({ ok: false, error: errMsg });
    }
  });

  app.post('/api/namaz-voice', async (req: Request, res: Response) => {
    try {
      const wavBuffer = await resolveVoiceRequest(
        req.body?.prayerKey,
        req.body?.hadithId,
        req.body?.day,
        req.body?.language
      );
      if (!wavBuffer) {
        res.status(400).json({ error: 'Invalid prayerKey or hadithId' });
        return;
      }
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.send(wavBuffer);
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'TTS generation failed';
      if (errMsg === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        res.status(503).json({ error: errMsg, fallback: true });
        return;
      }
      if (errMsg === 'QUOTA_COOLDOWN' || isQuotaOrRateError(error)) {
        res.status(429).json({ error: 'QUOTA_COOLDOWN', fallback: true });
        return;
      }
      res.status(502).json({ error: errMsg, fallback: true });
    }
  });

  // Also support GET for direct URL / CacheStorage caching cleanly
  app.get('/api/namaz-voice', async (req: Request, res: Response) => {
    try {
      const wavBuffer = await resolveVoiceRequest(
        req.query?.prayerKey,
        req.query?.hadithId,
        req.query?.day,
        req.query?.language
      );
      if (!wavBuffer) {
        res.status(400).json({ error: 'Invalid prayerKey or hadithId' });
        return;
      }
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.send(wavBuffer);
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'TTS generation failed';
      if (errMsg === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        res.status(503).json({ error: errMsg, fallback: true });
        return;
      }
      if (errMsg === 'QUOTA_COOLDOWN' || isQuotaOrRateError(error)) {
        res.status(429).json({ error: 'QUOTA_COOLDOWN', fallback: true });
        return;
      }
      res.status(502).json({ error: errMsg, fallback: true });
    }
  });

  // ── Global All-Languages Translation & Feerozul Lughat Deep Lookup (Server-Side Gemini API) ──
  const aiLangRateMap = new Map<string, { count: number; resetAt: number }>();

  function checkAiLangRateLimit(ip: string): boolean {
    const now = Date.now();
    const rec = aiLangRateMap.get(ip);
    if (!rec || now > rec.resetAt) {
      aiLangRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
      return true;
    }
    if (rec.count >= 30) return false;
    rec.count += 1;
    return true;
  }

  app.post('/api/translate', async (req: Request, res: Response) => {
    try {
      const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
        .split(',')[0]
        .trim();
      if (!checkAiLangRateLimit(clientIp)) {
        res.status(429).json({ ok: false, error: 'Too many translation requests. Please wait a minute.' });
        return;
      }

      const text = String(req.body?.text || '').trim();
      const sourceLanguage = String(req.body?.sourceLanguage || req.body?.sourceLang || 'auto').trim().slice(0, 60);
      const targetLanguage = String(req.body?.targetLanguage || req.body?.targetLang || '').trim().slice(0, 60);

      if (!text || text.length > 3000) {
        res.status(400).json({ ok: false, error: 'Text must be between 1 and 3000 characters.' });
        return;
      }
      if (!targetLanguage || targetLanguage.length < 2) {
        res.status(400).json({ ok: false, error: 'Please choose a valid target language.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({ ok: false, error: 'Translation service is not configured on the server.' });
        return;
      }

      const prompt =
        sourceLanguage && sourceLanguage.toLowerCase() !== 'auto'
          ? `Translate the following text from ${sourceLanguage} into ${targetLanguage}.\n\nText:\n${text}`
          : `Detect the source language and translate the following text into ${targetLanguage}.\n\nText:\n${text}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a scholarly, accurate multilingual translator supporting Urdu, Arabic, Hindi, English, and all global languages. Preserve respectful religious and cultural terminology accurately. Return strict JSON matching the schema.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translatedText: {
                type: Type.STRING,
                description: 'The complete, natural translation in the requested target language.',
              },
              detectedSourceLanguage: {
                type: Type.STRING,
                description: 'Detected source language name in English (e.g., Urdu, Arabic, English, French).',
              },
              transliteration: {
                type: Type.STRING,
                description: 'Concise Latin-script pronunciation guide if target uses non-Latin script, otherwise empty string.',
              },
              notes: {
                type: Type.STRING,
                description: 'Optional brief linguistic or nuance note (under 25 words), or empty string.',
              },
            },
            required: ['translatedText', 'detectedSourceLanguage', 'transliteration', 'notes'],
          },
        },
      });

      const raw = (response.text || '')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const parsed = JSON.parse(raw) as {
        translatedText?: string;
        detectedSourceLanguage?: string;
        transliteration?: string;
        notes?: string;
      };

      if (!parsed.translatedText) {
        res.status(502).json({ ok: false, error: 'Empty translation returned. Please try again.' });
        return;
      }

      res.json({
        ok: true,
        translatedText: parsed.translatedText,
        detectedSourceLanguage: parsed.detectedSourceLanguage || sourceLanguage,
        transliteration: parsed.transliteration || '',
        notes: parsed.notes || '',
      });
    } catch (error) {
      if (isQuotaOrRateError(error)) {
        res.status(429).json({ ok: false, error: 'Translation quota temporarily reached. Please try again shortly.' });
        return;
      }
      const msg = error instanceof Error ? error.message : 'Translation failed.';
      res.status(502).json({ ok: false, error: msg });
    }
  });

  app.post('/api/lughat/lookup', async (req: Request, res: Response) => {
    try {
      const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
        .split(',')[0]
        .trim();
      if (!checkAiLangRateLimit(clientIp)) {
        res.status(429).json({ ok: false, error: 'Too many dictionary lookups. Please wait a minute.' });
        return;
      }

      const queryWord = String(req.body?.query || req.body?.word || '').trim();
      if (!queryWord || queryWord.length > 80) {
        res.status(400).json({ ok: false, error: 'Enter a word or short phrase (1–80 characters).' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({ ok: false, error: 'Deep Lughat lookup is not configured on the server.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Provide a classical Feerozul Lughat–style dictionary entry for the word or term: "${queryWord}". If the input is in English, Hindi, Arabic, Persian, or Roman Urdu, identify the canonical Urdu headword with proper diacritics (اعراب) and provide authoritative Urdu, Hindi, and English meanings plus a natural usage example in all three languages.`,
        config: {
          systemInstruction:
            'You are an expert Urdu lexicographer in the tradition of Feerozul Lughat (فیروز اللغات). Provide precise classical and modern Urdu meanings, grammatical gender/part of speech, etymology/origin (Arabic/Persian/Urdu/Turkish/Sanskrit), Hindi Devanagari equivalent, English definition, and natural sentence examples. Output strict JSON only.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              wordUrdu: { type: Type.STRING, description: 'Canonical Urdu word in Nastaleeq script with diacritics.' },
              roman: { type: Type.STRING, description: 'Roman Urdu transliteration.' },
              hindiWord: { type: Type.STRING, description: 'Word written in Hindi Devanagari script.' },
              partOfSpeechUr: { type: Type.STRING, description: 'Part of speech in Urdu (e.g. اسم (مذکر), صفت).' },
              partOfSpeechHi: { type: Type.STRING, description: 'Part of speech in Hindi.' },
              partOfSpeechEn: { type: Type.STRING, description: 'Part of speech in English.' },
              originUr: { type: Type.STRING, description: 'Etymology/origin in Urdu (e.g. عربی، فارسی، اردو).' },
              originHi: { type: Type.STRING, description: 'Etymology/origin in Hindi.' },
              originEn: { type: Type.STRING, description: 'Etymology/origin in English.' },
              meaningUr: { type: Type.STRING, description: 'Authoritative Feerozul Lughat style definition in Urdu.' },
              meaningHi: { type: Type.STRING, description: 'Clear definition in Hindi.' },
              meaningEn: { type: Type.STRING, description: 'Clear definition in English.' },
              exampleUr: { type: Type.STRING, description: 'Natural Urdu usage sentence.' },
              exampleHi: { type: Type.STRING, description: 'Natural Hindi usage sentence.' },
              exampleEn: { type: Type.STRING, description: 'Natural English usage sentence.' },
            },
            required: [
              'wordUrdu', 'roman', 'hindiWord',
              'partOfSpeechUr', 'partOfSpeechHi', 'partOfSpeechEn',
              'originUr', 'originHi', 'originEn',
              'meaningUr', 'meaningHi', 'meaningEn',
              'exampleUr', 'exampleHi', 'exampleEn',
            ],
          },
        },
      });

      const raw = (response.text || '')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const parsed = JSON.parse(raw) as Record<string, string>;
      if (!parsed.wordUrdu || !parsed.meaningUr) {
        res.status(502).json({ ok: false, error: 'Could not resolve dictionary entry.' });
        return;
      }

      res.json({ ok: true, entry: parsed });
    } catch (error) {
      if (isQuotaOrRateError(error)) {
        res.status(429).json({ ok: false, error: 'Dictionary lookup quota temporarily reached.' });
        return;
      }
      const msg = error instanceof Error ? error.message : 'Dictionary lookup failed.';
      res.status(502).json({ ok: false, error: msg });
    }
  });

  // ── All-in-One Instant AI Assistant (Server-Sent Events Live Streaming) ──
  const aiStreamRateLimiter = new Map<string, { count: number; resetAt: number }>();
  function checkAiStreamRateLimit(ip: string): boolean {
    const now = Date.now();
    const rec = aiStreamRateLimiter.get(ip);
    if (!rec || rec.resetAt <= now) {
      aiStreamRateLimiter.set(ip, { count: 1, resetAt: now + 60 * 1000 });
      return true;
    }
    if (rec.count >= 35) return false;
    rec.count += 1;
    return true;
  }

  type AiAssistantMode = 'all' | 'islamic' | 'taqreer' | 'ctet' | 'translate_names';
  const VALID_AI_MODES = new Set<AiAssistantMode>([
    'all',
    'islamic',
    'taqreer',
    'ctet',
    'translate_names',
  ]);
  const ALLOWED_IMAGE_MIMES = new Set<'image/jpeg' | 'image/png' | 'image/webp'>([
    'image/jpeg',
    'image/png',
    'image/webp',
  ]);

  function buildInstantAiSystemInstruction(
    mode: AiAssistantMode,
    appLang: 'ur' | 'hi' | 'en',
    speed: 'instant' | 'detailed'
  ): string {
    const defaultLangName =
      appLang === 'ur' ? 'Urdu (اردو)' : appLang === 'hi' ? 'Hindi (हिन्दी)' : 'English';
    const languageRule = `STRICT SCRIPT MATCH: If the user writes in Hindi Devanagari (देवनागरी), reply strictly in Hindi Devanagari script (never switch to Urdu script). If the user writes in Urdu script (اردو), reply strictly in Urdu script. If the user writes in Roman Hindi/Urdu (Hinglish), reply in natural Roman Hindi/Urdu. If the user writes in English, reply in English. If the user only sends a photo without specifying a language, reply in ${defaultLangName}.`;
    const styleRule =
      speed === 'instant'
        ? 'Be crisp, fast, clear, and well-structured with short paragraphs or clean bullet points so the user gets an immediate, directly useful answer without fluff.'
        : 'Give a thorough, structured, high-clarity response with well-organized headings, key points, and examples while remaining easy to read on a mobile screen.';

    const modeFocus: Record<AiAssistantMode, string> = {
      all: 'You are the All-in-One Smart Assistant for Muawineen Unified Hub. Help effortlessly with Islamic Q&A, Duas, Taqreer/Speech drafting, CTET exam preparation & pedagogy doubts, Urdu/Hindi/English translation & word meanings, Islamic baby names, and everyday helpful questions. If a photo is attached, read all text/questions in the image accurately and answer step by step.',
      islamic:
        'You are a respectful, well-read Islamic Knowledge & Dua Assistant. Give clear, authentic answers about Namaz, Roza, Zakat, Masnoon Duas (with Arabic text, pronunciation, and translation), Seerah, and everyday Islamic etiquette. Never fabricate Hadith numbers or references; for sensitive personal jurisprudential (fatwa/nikah/talaq/inheritance) matters, gently advise confirming with a qualified local Mufti or Alim.',
      taqreer:
        'You are an eloquent Urdu & Hindi Islamic Orator and Taqreer Writer. Draft impactful, stage-ready speeches with: 1) Short Hamd-o-Sana opening, 2) Relevant Qur’anic Ayat or authentic Hadith meaning, 3) Clear persuasive main points, 4) One tasteful Urdu couplet (Sher), and 5) Brief heartfelt Dua ending.',
      ctet:
        'You are an expert CTET (Paper 1 & Paper 2) Teacher & Pedagogy Tutor covering Child Development & Pedagogy (CDP), Hindi, Urdu, English, Mathematics, EVS, Science, and Social Science. When solving an MCQ or photo of a question paper: state the correct option first, explain WHY it is right using NCERT/NCF/NEP-2020 or psychologist concepts (Piaget, Vygotsky, Kohlberg, Gardner, etc.), and briefly note why distractors are wrong.',
      translate_names:
        'You are an expert Urdu/Hindi/English/Arabic Translator, Feerozul-Lughat style Lexicographer, and Islamic Baby Name Advisor. For translations, give natural accurate output plus pronunciation if helpful. For baby names, provide authentic Arabic/Urdu/Persian spelling, clear meaning, gender, and cultural origin.',
    };

    return `${modeFocus[mode]}\n\n${languageRule}\n${styleRule}`;
  }

  app.post('/api/ai/stream', async (req: Request, res: Response) => {
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
      .split(',')[0]
      .trim();

    if (!checkAiStreamRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many AI requests in a minute. Please wait a few seconds and try again.',
      });
      return;
    }

    const ai = getInteractionsGeminiClient();
    if (!ai) {
      res.status(503).json({
        ok: false,
        error: 'AI Assistant is currently not configured on the server.',
      });
      return;
    }

    const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const modeRaw = typeof req.body?.mode === 'string' ? req.body.mode.trim() : 'all';
    const mode: AiAssistantMode = VALID_AI_MODES.has(modeRaw as AiAssistantMode)
      ? (modeRaw as AiAssistantMode)
      : 'all';
    const speed: 'instant' | 'detailed' = req.body?.speed === 'detailed' ? 'detailed' : 'instant';
    const langRaw = typeof req.body?.lang === 'string' ? req.body.lang.trim().toLowerCase() : 'hi';
    const appLang: 'ur' | 'hi' | 'en' =
      langRaw === 'ur' || langRaw === 'en' ? langRaw : 'hi';

    let validatedImage: { mimeType: 'image/jpeg' | 'image/png' | 'image/webp'; data: string } | null =
      null;
    if (req.body?.image && typeof req.body.image === 'object') {
      const mime = String(req.body.image.mimeType || '').trim().toLowerCase();
      const rawData = String(req.body.image.data || '')
        .replace(/^data:image\/[a-zA-Z+.-]+;base64,/, '')
        .replace(/\s+/g, '');
      if (
        !ALLOWED_IMAGE_MIMES.has(mime as 'image/jpeg' | 'image/png' | 'image/webp') ||
        !rawData ||
        rawData.length > 3_600_000 ||
        !/^[A-Za-z0-9+/=]+$/.test(rawData)
      ) {
        res.status(400).json({
          ok: false,
          error: 'Invalid photo format or file too large. Please choose a clear JPEG/PNG image.',
        });
        return;
      }
      validatedImage = {
        mimeType: mime as 'image/jpeg' | 'image/png' | 'image/webp',
        data: rawData,
      };
    }

    let validatedPdf: { mimeType: 'application/pdf'; data: string; fileName: string } | null = null;
    let validatedTextDoc: { fileName: string; textContent: string } | null = null;

    if (req.body?.document && typeof req.body.document === 'object') {
      const docKind = String(req.body.document.kind || '').trim().toLowerCase();
      const docMime = String(req.body.document.mimeType || '').trim().toLowerCase();
      const docName = String(req.body.document.fileName || 'document')
        .replace(/[^\w.\-\u0600-\u06FF\u0900-\u097F ]+/g, '_')
        .slice(0, 120);

      if (docKind === 'pdf' && docMime === 'application/pdf') {
        const rawPdf = String(req.body.document.base64 || req.body.document.data || '')
          .replace(/^data:application\/pdf;base64,/, '')
          .replace(/\s+/g, '');
        if (!rawPdf || rawPdf.length > 8_400_000 || !/^[A-Za-z0-9+/=]+$/.test(rawPdf)) {
          res.status(400).json({
            ok: false,
            error: 'Invalid PDF file or file too large (max ~6 MB).',
          });
          return;
        }
        validatedPdf = { mimeType: 'application/pdf', data: rawPdf, fileName: docName || 'document.pdf' };
      } else if (
        docKind === 'text' &&
        (docMime === 'text/plain' || docMime === 'text/markdown' || docMime === 'text/csv')
      ) {
        const rawText = typeof req.body.document.textContent === 'string'
          ? req.body.document.textContent.trim().slice(0, 24000)
          : '';
        if (!rawText) {
          res.status(400).json({
            ok: false,
            error: 'Attached document is empty or unreadable.',
          });
          return;
        }
        validatedTextDoc = { fileName: docName || 'notes.txt', textContent: rawText };
      } else {
        res.status(400).json({
          ok: false,
          error: 'Unsupported document format. Please attach a PDF, TXT, MD, or CSV file.',
        });
        return;
      }
    }

    if (!rawPrompt && !validatedImage && !validatedPdf && !validatedTextDoc) {
      res.status(400).json({ ok: false, error: 'Please type a question, speak, or attach a photo/document.' });
      return;
    }

    if (rawPrompt.length > 3500) {
      res.status(400).json({ ok: false, error: 'Question is too long (max 3500 characters).' });
      return;
    }

    const effectivePrompt =
      rawPrompt ||
      (validatedPdf || validatedTextDoc
        ? 'Read this attached document carefully and provide a clear summary and key answers/takeaways.'
        : mode === 'ctet'
          ? 'Read the question shown in this photo and solve it clearly with the correct answer and short explanation.'
          : mode === 'translate_names'
            ? 'Read the text shown in this photo and translate/explain it clearly.'
            : 'Read this photo carefully and answer or explain what is shown clearly.');

    type HistoryItem = { role: 'user' | 'assistant'; text: string };
    const sanitizedHistory: HistoryItem[] = [];
    if (Array.isArray(req.body?.history)) {
      for (const item of req.body.history.slice(-8)) {
        if (!item || typeof item !== 'object') continue;
        const role = item.role === 'assistant' ? 'assistant' : item.role === 'user' ? 'user' : null;
        const text = typeof item.text === 'string' ? item.text.trim().slice(0, 1400) : '';
        if (role && text) {
          sanitizedHistory.push({ role, text });
        }
      }
    }

    type MultimodalContentBlock =
      | { type: 'text'; text: string }
      | { type: 'image'; mime_type: 'image/jpeg' | 'image/png' | 'image/webp'; data: string }
      | { type: 'document'; mime_type: 'application/pdf'; data: string };

    const inputSteps: Array<
      | {
          type: 'user_input';
          content: MultimodalContentBlock[];
        }
      | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> }
    > = [];

    for (const turn of sanitizedHistory) {
      if (turn.role === 'user') {
        inputSteps.push({ type: 'user_input', content: [{ type: 'text', text: turn.text }] });
      } else {
        inputSteps.push({ type: 'model_output', content: [{ type: 'text', text: turn.text }] });
      }
    }

    const currentUserContent: MultimodalContentBlock[] = [];
    if (validatedImage) {
      currentUserContent.push({
        type: 'image',
        mime_type: validatedImage.mimeType,
        data: validatedImage.data,
      });
    }
    if (validatedPdf) {
      currentUserContent.push({
        type: 'document',
        mime_type: 'application/pdf',
        data: validatedPdf.data,
      });
    }
    if (validatedTextDoc) {
      currentUserContent.push({
        type: 'text',
        text: `Attached Document (${validatedTextDoc.fileName}):\n"""\n${validatedTextDoc.textContent}\n"""`,
      });
    }
    currentUserContent.push({ type: 'text', text: effectivePrompt });
    inputSteps.push({ type: 'user_input', content: currentUserContent });

    const systemInstruction = buildInstantAiSystemInstruction(mode, appLang, speed);

    // Prepare SSE live streaming response headers (zero buffering for instant first token)
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Content-Encoding', 'identity');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    let clientClosed = false;
    const abortController = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
        abortController.abort();
      }
    });

    const sendEvent = (payload: Record<string, unknown>) => {
      if (clientClosed || res.writableEnded) return;
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    const candidateConfigs: Array<{
      model: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen';
      generation_config?: { thinking_level?: 'low' };
    }> =
      speed === 'detailed'
        ? [
            { model: 'gemini-4-hydrogen', generation_config: { thinking_level: 'low' } },
            { model: 'gemini-3.5-flash-lite' },
          ]
        : [
            { model: 'gemini-3.5-flash-lite' },
            { model: 'gemini-4-hydrogen', generation_config: { thinking_level: 'low' } },
          ];

    let emittedAnyToken = false;
    let lastError: unknown = null;

    for (const candidate of candidateConfigs) {
      if (clientClosed) break;
      try {
        sendEvent({ type: 'start', model: candidate.model });
        const stream = await ai.interactions.create(
          {
            model: candidate.model,
            input: inputSteps,
            system_instruction: systemInstruction,
            ...(candidate.generation_config
              ? { generation_config: candidate.generation_config }
              : {}),
            stream: true,
            store: false,
          },
          { signal: abortController.signal }
        );

        for await (const event of stream) {
          if (clientClosed) break;
          if (
            event.event_type === 'step.delta' &&
            event.delta &&
            event.delta.type === 'text' &&
            typeof event.delta.text === 'string' &&
            event.delta.text.length > 0
          ) {
            emittedAnyToken = true;
            sendEvent({ type: 'delta', text: event.delta.text });
          } else if (event.event_type === 'error') {
            const errMsg = event.error?.message || 'AI stream returned an error.';
            throw new Error(errMsg);
          }
        }

        if (!clientClosed) {
          sendEvent({ type: 'done' });
        }
        lastError = null;
        break;
      } catch (err) {
        if (clientClosed || abortController.signal.aborted) {
          break;
        }
        lastError = err;
        // Only fall back to secondary model if we haven't started emitting text yet
        if (emittedAnyToken) {
          break;
        }
      }
    }

    if (!clientClosed && lastError) {
      const msg = isQuotaOrRateError(lastError)
        ? 'AI quota temporarily busy. Please try again in a few seconds.'
        : lastError instanceof Error
          ? lastError.message
          : 'Could not generate AI response right now.';
      sendEvent({ type: 'error', error: msg });
    }

    if (!res.writableEnded) {
      res.end();
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');
  const fallbackServerVersion = {
    buildId: `srv-${Date.now()}`,
    updatedAt: new Date().toISOString(),
  };

  let prodVersionPayload = JSON.stringify(fallbackServerVersion);
  if (isProd) {
    try {
      const rawVersion = await fs.readFile(path.join(distDir, 'version.json'), 'utf-8');
      const parsed = JSON.parse(rawVersion) as { buildId?: string; updatedAt?: string };
      if (parsed?.buildId) {
        prodVersionPayload = JSON.stringify({
          buildId: parsed.buildId,
          updatedAt: parsed.updatedAt || fallbackServerVersion.updatedAt,
        });
      }
    } catch {
      // Keep fallbackServerVersion when dist/version.json is unavailable
    }
  }

  const applyNoStoreHeaders = (res: Response) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
  };

  if (isProd) {
    const sendVersionJson = (_req: Request, res: Response) => {
      res.status(200);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      applyNoStoreHeaders(res);
      res.send(prodVersionPayload);
    };

    app.get('/version.json', sendVersionJson);
    app.get('/api/version', sendVersionJson);
  }

  if (!isProd) {
    // HMR is disabled in AI Studio: serve a clean zero-WebSocket @vite/client shim
    // so CSS style injection works without triggering WebSocket connection errors.
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  const hot = {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
  return hot;
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay {
  constructor() {}
}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Pre-cached in-memory gzip delivery for hashed JS/CSS assets so 100 simultaneous opens hit RAM with 0ms disk/zlib overhead
    const gzipStaticCache = new Map<string, { contentType: string; gz: Buffer }>();
    const GZIP_CACHE_MAX_FILES = 60;
    const COMPRESSIBLE_EXT_MIME: Record<string, string> = {
      '.js': 'application/javascript; charset=utf-8',
      '.mjs': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.svg': 'image/svg+xml; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
    };

    app.use(async (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      if (!acceptEncoding.includes('gzip')) {
        next();
        return;
      }
      const reqPath = req.path || '';
      if (!reqPath.startsWith('/assets/')) {
        next();
        return;
      }
      const ext = path.extname(reqPath).toLowerCase();
      const contentType = COMPRESSIBLE_EXT_MIME[ext];
      if (!contentType) {
        next();
        return;
      }
      const resolvedFile = path.resolve(distDir, '.' + reqPath);
      if (!resolvedFile.startsWith(distDir + path.sep)) {
        next();
        return;
      }

      try {
        let entry = gzipStaticCache.get(resolvedFile);
        if (!entry) {
          const raw = await fs.readFile(resolvedFile);
          if (raw.length < 1024) {
            next();
            return;
          }
          const gz = zlib.gzipSync(raw, { level: 6 });
          entry = { contentType, gz };
          if (gzipStaticCache.size >= GZIP_CACHE_MAX_FILES) {
            const oldest = gzipStaticCache.keys().next().value;
            if (oldest) gzipStaticCache.delete(oldest);
          }
          gzipStaticCache.set(resolvedFile, entry);
        }
        res.setHeader('Content-Type', entry.contentType);
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.setHeader('Content-Length', String(entry.gz.length));
        if (req.method === 'HEAD') {
          res.status(200).end();
        } else {
          res.status(200).end(entry.gz);
        }
      } catch {
        next();
      }
    });

    app.use(
      express.static(distDir, {
        etag: true,
        lastModified: true,
        setHeaders: (res, filePath) => {
          const normalized = filePath.replace(/\\/g, '/');
          const fileName = path.basename(normalized);
          if (
            fileName === 'index.html' ||
            fileName === 'version.json' ||
            fileName === 'sw.js' ||
            fileName === 'registerSW.js' ||
            fileName === 'manifest.webmanifest' ||
            /^workbox-.*\.js$/.test(fileName)
          ) {
            applyNoStoreHeaders(res);
          } else if (
            normalized.includes('/assets/') ||
            normalized.includes('/fonts/') ||
            normalized.includes('/audio/')
          ) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          }
        },
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      applyNoStoreHeaders(res);
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  const wss = new WebSocketServer({
    server,
    path: '/ws/meeting',
    perMessageDeflate: false,
    maxPayload: 256 * 1024,
  });

  const LEADER_ROLES = new Set([
    'sadar',
    'masjid_khazanchi',
    'muawin_khazanchi',
    'madrasa_khazanchi',
  ]);

  const PEER_RECONNECT_GRACE_MS = 6000;
  const ROOM_DELTA_BUFFER_LIMIT = 100;
  const SYNC_DELTA_BUFFER_LIMIT = 100;

  const sendWsJson = (socket: WebSocket | null | undefined, payload: Record<string, unknown>) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(payload));
    }
  };

  const recordAndBroadcastRoomEvent = (
    room: MeetingRoomState,
    eventPayload: Record<string, unknown>,
    excludePeerId?: string
  ) => {
    room.seq += 1;
    const stamped = { ...eventPayload, seq: room.seq };
    room.recentEvents.push({ seq: room.seq, event: stamped });
    if (room.recentEvents.length > ROOM_DELTA_BUFFER_LIMIT) {
      room.recentEvents.shift();
    }
    const serialized = JSON.stringify(stamped);
    for (const [pid, entry] of room.participants.entries()) {
      if (excludePeerId && pid === excludePeerId) continue;
      if (entry.ws && entry.ws.readyState === WebSocket.OPEN) {
        entry.ws.send(serialized);
      }
    }
    return stamped;
  };

  const removePeerFromRoomImmediate = (
    meetingId: string,
    peerId: string,
    targetWs?: WebSocket
  ) => {
    const room = meetingRooms.get(meetingId);
    if (!room) return;
    const existing = room.participants.get(peerId);
    if (!existing) return;
    if (targetWs && existing.ws && existing.ws !== targetWs) return;
    if (existing.graceTimer) {
      clearTimeout(existing.graceTimer);
      existing.graceTimer = null;
    }
    room.participants.delete(peerId);
    recordAndBroadcastRoomEvent(room, { type: 'peer:left', meetingId, peerId });
    if (room.participants.size === 0) {
      meetingRooms.delete(meetingId);
    }
  };

  const schedulePeerDisconnectGrace = (
    meetingId: string,
    peerId: string,
    targetWs: WebSocket
  ) => {
    const room = meetingRooms.get(meetingId);
    if (!room) return;
    const existing = room.participants.get(peerId);
    if (!existing || existing.ws !== targetWs) return;

    if (existing.graceTimer) {
      clearTimeout(existing.graceTimer);
    }
    existing.ws = null;
    existing.peer = {
      ...existing.peer,
      connectionState: 'reconnecting',
      lastPingAt: Date.now(),
    };
    recordAndBroadcastRoomEvent(room, {
      type: 'peer:updated',
      meetingId,
      peer: existing.peer,
    });

    existing.graceTimer = setTimeout(() => {
      const currentRoom = meetingRooms.get(meetingId);
      if (!currentRoom) return;
      const latest = currentRoom.participants.get(peerId);
      if (!latest || latest.ws !== null) return;
      currentRoom.participants.delete(peerId);
      recordAndBroadcastRoomEvent(currentRoom, {
        type: 'peer:left',
        meetingId,
        peerId,
      });
      if (currentRoom.participants.size === 0) {
        meetingRooms.delete(meetingId);
      }
    }, PEER_RECONNECT_GRACE_MS);
  };

  const TENANT_SCOPED_ENTITIES = new Set([
    'transactions',
    'deleted_transactions',
    'muawineen',
    'settings',
  ]);

  const broadcastSyncEntity = (
    payload: {
      opId: string;
      entity: string;
      action: string;
      id?: string;
      tenantId?: string;
      data?: unknown;
      ts?: number;
    },
    excludeWs?: WebSocket
  ) => {
    if (!payload.opId || seenGlobalOpIds.has(payload.opId)) return;
    seenGlobalOpIds.add(payload.opId);
    if (seenGlobalOpIds.size > 500) {
      const first = seenGlobalOpIds.values().next().value;
      if (first) seenGlobalOpIds.delete(first);
    }
    const isTenantScoped = TENANT_SCOPED_ENTITIES.has(payload.entity);
    const eventTenantId =
      typeof payload.tenantId === 'string' && payload.tenantId.trim()
        ? payload.tenantId.trim().slice(0, 128)
        : undefined;
    if (isTenantScoped && !eventTenantId) {
      return;
    }

    globalSyncSeq += 1;
    const stamped = {
      type: 'sync:entity',
      seq: globalSyncSeq,
      opId: payload.opId,
      entity: payload.entity,
      action: payload.action,
      id: payload.id,
      tenantId: eventTenantId,
      data: payload.data,
      ts: payload.ts || Date.now(),
    };
    recentGlobalSyncEvents.push({ seq: globalSyncSeq, event: stamped });
    if (recentGlobalSyncEvents.length > SYNC_DELTA_BUFFER_LIMIT) {
      recentGlobalSyncEvents.shift();
    }
    const serialized = JSON.stringify(stamped);
    for (const client of syncClients) {
      if (excludeWs && client === excludeWs) continue;
      if (client.readyState !== WebSocket.OPEN) continue;
      if (isTenantScoped) {
        const clientTenant = syncClientTenants.get(client);
        if (!clientTenant || clientTenant !== eventTenantId) continue;
      }
      client.send(serialized);
    }
  };

  let presenceBroadcastTimer: ReturnType<typeof setTimeout> | null = null;
  const schedulePresenceBroadcast = () => {
    // Only broadcast presence analytics when at least one Sadar/Admin Live Users monitor is subscribed
    if (presenceSubscribers.size === 0) return;
    if (presenceBroadcastTimer) return;
    presenceBroadcastTimer = setTimeout(() => {
      presenceBroadcastTimer = null;
      if (presenceSubscribers.size === 0) return;
      const summary = getActivePresenceSummary();
      const serialized = JSON.stringify({
        type: 'presence:summary',
        ...summary,
        ts: Date.now(),
      });
      for (const client of presenceSubscribers) {
        if (client.readyState === WebSocket.OPEN) {
          client.send(serialized);
        }
      }
    }, 3000);
  };

  // Single shared server-wide heartbeat sweep (avoids creating 100+ per-socket setInterval timers)
  const wsAliveMap = new WeakMap<WebSocket, boolean>();
  const globalWsHeartbeatSweep = setInterval(() => {
    for (const client of wss.clients) {
      if (wsAliveMap.get(client) === false) {
        try {
          client.terminate();
        } catch {}
        continue;
      }
      wsAliveMap.set(client, false);
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.ping();
        } catch {}
      }
    }
  }, 35_000);
  globalWsHeartbeatSweep.unref?.();

  wss.on('connection', (ws: WebSocket) => {
    let currentMeetingId = '';
    let currentPeerId = '';
    let currentDeviceId = '';
    wsAliveMap.set(ws, true);

    ws.on('pong', () => {
      wsAliveMap.set(ws, true);
    });

    ws.on('message', (raw) => {
      let msg: any;
      try {
        msg = JSON.parse(String(raw || ''));
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'ping') {
        wsAliveMap.set(ws, true);
        sendWsJson(ws, {
          type: 'pong',
          clientTs: typeof msg.clientTs === 'number' ? msg.clientTs : undefined,
          serverTs: Date.now(),
        });
        return;
      }

      if (msg.type === 'subscribe:alerts') {
        alertClients.add(ws);
        if (latestLiveMeeting) {
          sendWsJson(ws, { type: 'meeting:started', meeting: latestLiveMeeting, sync: true });
        }
        return;
      }

      if (msg.type === 'subscribe:presence') {
        presenceSubscribers.add(ws);
        sendWsJson(ws, {
          type: 'presence:summary',
          ...getActivePresenceSummary(),
          ts: Date.now(),
        });
        return;
      }

      if (msg.type === 'unsubscribe:presence') {
        presenceSubscribers.delete(ws);
        return;
      }

      if (msg.type === 'subscribe:sync') {
        syncClients.add(ws);
        const subscribedTenant =
          typeof msg.tenantId === 'string' && msg.tenantId.trim()
            ? msg.tenantId.trim().slice(0, 128)
            : null;
        syncClientTenants.set(ws, subscribedTenant);
        const lastSyncSeq = Number(msg.lastSeq || 0);
        if (lastSyncSeq > 0 && recentGlobalSyncEvents.length > 0) {
          const oldestAvailable = recentGlobalSyncEvents[0].seq;
          if (lastSyncSeq >= oldestAvailable - 1 && lastSyncSeq < globalSyncSeq) {
            const missed = recentGlobalSyncEvents
              .filter((item) => {
                if (item.seq <= lastSyncSeq) return false;
                const ent = String(item.event.entity || '');
                if (TENANT_SCOPED_ENTITIES.has(ent)) {
                  return Boolean(subscribedTenant && item.event.tenantId === subscribedTenant);
                }
                return true;
              })
              .map((item) => item.event);
            if (missed.length > 0) {
              sendWsJson(ws, { type: 'sync:catchup', seq: globalSyncSeq, events: missed });
            }
          }
        }
        sendWsJson(ws, {
          type: 'sync:ready',
          seq: globalSyncSeq,
        });
        return;
      }

      if (msg.type === 'sync:set-tenant') {
        const nextTenant =
          typeof msg.tenantId === 'string' && msg.tenantId.trim()
            ? msg.tenantId.trim().slice(0, 128)
            : null;
        syncClientTenants.set(ws, nextTenant);
        return;
      }

      if (msg.type === 'presence:heartbeat') {
        const deviceId = String(msg.deviceId || '').trim().slice(0, 128);
        if (!deviceId) return;
        currentDeviceId = deviceId;
        livePresenceMap.set(deviceId, {
          deviceId,
          locationName: String(msg.locationName || 'ڈہرپور (Daharpur)').trim().slice(0, 150),
          locationSource: msg.locationSource === 'gps' ? 'gps' : 'default',
          language: String(msg.language || 'ur').slice(0, 10),
          deviceType: msg.deviceType === 'mobile' ? 'mobile' : 'desktop',
          lastSeenAt: Date.now(),
        });
        schedulePresenceBroadcast();
        return;
      }

      if (msg.type === 'sync:entity') {
        const opId = String(msg.opId || '').trim().slice(0, 128);
        const entity = String(msg.entity || '').trim().slice(0, 64);
        const action = String(msg.action || '').trim().slice(0, 32);
        const tenantId =
          typeof msg.tenantId === 'string' && msg.tenantId.trim()
            ? msg.tenantId.trim().slice(0, 128)
            : syncClientTenants.get(ws) || undefined;
        if (!opId || !entity || !action) return;
        broadcastSyncEntity(
          {
            opId,
            entity,
            action,
            id: typeof msg.id === 'string' ? msg.id.slice(0, 128) : undefined,
            tenantId,
            data: msg.data,
            ts: typeof msg.ts === 'number' ? msg.ts : Date.now(),
          },
          ws
        );
        return;
      }

      if (msg.type === 'meeting:started' && msg.meeting) {
        latestLiveMeeting = msg.meeting;
        broadcastMeetingAlert({ type: 'meeting:started', meeting: msg.meeting }, ws);
        return;
      }

      if (msg.type === 'join') {
        const meetingId = String(msg.meetingId || '').trim().slice(0, 128);
        const peerInput = msg.peer || {};
        const peerId = String(peerInput.peerId || '').trim().slice(0, 128);
        const clientLastSeq = Number(msg.lastSeq || 0);
        if (!meetingId || !peerId) return;

        if (currentMeetingId && currentPeerId && (currentMeetingId !== meetingId || currentPeerId !== peerId)) {
          removePeerFromRoomImmediate(currentMeetingId, currentPeerId, ws);
        }

        let room = meetingRooms.get(meetingId);
        if (!room) {
          room = {
            meetingId,
            seq: 0,
            muteAllActive: false,
            seenMessageIds: new Set<string>(),
            recentEvents: [],
            participants: new Map(),
          };
          meetingRooms.set(meetingId, room);
        }

        const prevEntry = room.participants.get(peerId);
        const wasGraceReconnect = Boolean(prevEntry && prevEntry.ws === null);
        if (prevEntry?.graceTimer) {
          clearTimeout(prevEntry.graceTimer);
          prevEntry.graceTimer = null;
        }
        if (prevEntry && prevEntry.ws && prevEntry.ws !== ws) {
          try {
            prevEntry.ws.close(4001, 'Replaced by newer connection');
          } catch {}
        }

        const role = String(peerInput.role || 'member');
        const isLeader = LEADER_ROLES.has(role);
        const forcedMute = room.muteAllActive && !isLeader;

        const peerObj = {
          peerId,
          name: String(peerInput.name || 'Member').trim().slice(0, 100) || 'Member',
          role,
          micEnabled: forcedMute ? false : Boolean(peerInput.micEnabled),
          camEnabled: Boolean(peerInput.camEnabled),
          handRaised: Boolean(peerInput.handRaised),
          hostMuted: forcedMute,
          connectionState: 'connected',
          joinedAt: String(prevEntry?.peer?.joinedAt || peerInput.joinedAt || new Date().toISOString()),
          lastPingAt: Date.now(),
        };

        currentMeetingId = meetingId;
        currentPeerId = peerId;
        const bufferedSignals = Array.isArray(prevEntry?.pendingRtcSignals)
          ? prevEntry.pendingRtcSignals.splice(0, prevEntry.pendingRtcSignals.length)
          : [];
        room.participants.set(peerId, {
          ws,
          peer: peerObj,
          status: 'connected',
          graceTimer: null,
          pendingRtcSignals: [],
        });

        // Support delta catch-up if client reconnected quickly inside recent event window
        const oldestSeq = room.recentEvents.length > 0 ? room.recentEvents[0].seq : 0;
        const canDeltaCatchUp =
          wasGraceReconnect &&
          clientLastSeq > 0 &&
          oldestSeq > 0 &&
          clientLastSeq >= oldestSeq - 1 &&
          clientLastSeq <= room.seq;

        if (canDeltaCatchUp) {
          const missedEvents = room.recentEvents
            .filter((item) => item.seq > clientLastSeq)
            .map((item) => item.event);
          sendWsJson(ws, {
            type: 'room:delta',
            meetingId,
            seq: room.seq,
            muteAllActive: room.muteAllActive,
            events: missedEvents,
            participants: Array.from(room.participants.values()).map((e) => e.peer),
          });
        } else {
          const peersSnapshot = Array.from(room.participants.values()).map((e) => e.peer);
          sendWsJson(ws, {
            type: 'room:state',
            meetingId,
            seq: room.seq,
            muteAllActive: room.muteAllActive,
            participants: peersSnapshot,
          });
        }

        if (bufferedSignals.length > 0) {
          for (const sigFrame of bufferedSignals) {
            sendWsJson(ws, sigFrame);
          }
        }

        recordAndBroadcastRoomEvent(
          room,
          {
            type: wasGraceReconnect ? 'peer:updated' : 'peer:joined',
            meetingId,
            peer: peerObj,
          },
          peerId
        );
        return;
      }

      if (!currentMeetingId || !currentPeerId) return;
      const room = meetingRooms.get(currentMeetingId);
      if (!room) return;
      const senderEntry = room.participants.get(currentPeerId);
      if (!senderEntry) return;

      if (msg.type === 'peer:media') {
        const nextMic = Boolean(msg.micEnabled);
        senderEntry.peer = {
          ...senderEntry.peer,
          micEnabled: nextMic,
          camEnabled: Boolean(msg.camEnabled),
          handRaised: Boolean(msg.handRaised),
          hostMuted: nextMic ? false : senderEntry.peer.hostMuted,
          lastPingAt: Date.now(),
        };
        recordAndBroadcastRoomEvent(room, {
          type: 'peer:updated',
          meetingId: currentMeetingId,
          peer: senderEntry.peer,
        });
        return;
      }

      if (msg.type === 'rtc:offer' || msg.type === 'rtc:answer' || msg.type === 'rtc:ice') {
        const toPeerId = String(msg.toPeerId || '');
        if (!toPeerId) return;
        const target = room.participants.get(toPeerId);
        if (!target) return;
        const signalFrame = {
          type: msg.type,
          meetingId: currentMeetingId,
          fromPeerId: currentPeerId,
          toPeerId,
          payload: msg.payload,
        };
        if (target.ws && target.ws.readyState === WebSocket.OPEN) {
          sendWsJson(target.ws, signalFrame);
        } else {
          target.pendingRtcSignals.push(signalFrame);
          if (target.pendingRtcSignals.length > 64) {
            target.pendingRtcSignals.shift();
          }
        }
        return;
      }

      if (msg.type === 'chat:message') {
        const chatMsg = msg.message || {};
        const msgId = String(chatMsg.id || '').trim().slice(0, 128);
        const text = String(chatMsg.text || '').trim().slice(0, 1000);
        if (!msgId || !text) return;
        if (room.seenMessageIds.has(msgId)) return;
        room.seenMessageIds.add(msgId);
        if (room.seenMessageIds.size > 500) {
          const first = room.seenMessageIds.values().next().value;
          if (first) room.seenMessageIds.delete(first);
        }
        recordAndBroadcastRoomEvent(room, {
          type: 'chat:message',
          meetingId: currentMeetingId,
          message: {
            id: msgId,
            senderPeerId: currentPeerId,
            senderName: senderEntry.peer.name,
            senderRole: senderEntry.peer.role,
            text,
            createdAt: String(chatMsg.createdAt || new Date().toISOString()),
          },
        });
        return;
      }

      if (msg.type === 'host:mute-peer') {
        if (!LEADER_ROLES.has(senderEntry.peer.role)) return;
        const targetPeerId = String(msg.targetPeerId || '');
        const target = room.participants.get(targetPeerId);
        if (!target) return;
        target.peer = {
          ...target.peer,
          micEnabled: false,
          hostMuted: true,
        };
        sendWsJson(target.ws, {
          type: 'host:force-mute',
          meetingId: currentMeetingId,
          byName: senderEntry.peer.name,
        });
        recordAndBroadcastRoomEvent(room, {
          type: 'peer:updated',
          meetingId: currentMeetingId,
          peer: target.peer,
        });
        return;
      }

      if (msg.type === 'host:mute-all') {
        if (!LEADER_ROLES.has(senderEntry.peer.role)) return;
        room.muteAllActive = true;
        recordAndBroadcastRoomEvent(room, {
          type: 'room:mute-all-changed',
          meetingId: currentMeetingId,
          muteAllActive: true,
          byName: senderEntry.peer.name,
        });
        for (const [pid, entry] of room.participants.entries()) {
          if (pid === currentPeerId || LEADER_ROLES.has(entry.peer.role)) continue;
          entry.peer = {
            ...entry.peer,
            micEnabled: false,
            hostMuted: true,
          };
          sendWsJson(entry.ws, {
            type: 'host:force-mute',
            meetingId: currentMeetingId,
            byName: senderEntry.peer.name,
            muteAll: true,
          });
          recordAndBroadcastRoomEvent(room, {
            type: 'peer:updated',
            meetingId: currentMeetingId,
            peer: entry.peer,
          });
        }
        return;
      }

      if (msg.type === 'host:unmute-all') {
        if (!LEADER_ROLES.has(senderEntry.peer.role)) return;
        room.muteAllActive = false;
        for (const entry of room.participants.values()) {
          if (entry.peer.hostMuted) {
            entry.peer = {
              ...entry.peer,
              hostMuted: false,
            };
            recordAndBroadcastRoomEvent(room, {
              type: 'peer:updated',
              meetingId: currentMeetingId,
              peer: entry.peer,
            });
          }
        }
        recordAndBroadcastRoomEvent(room, {
          type: 'room:mute-all-changed',
          meetingId: currentMeetingId,
          muteAllActive: false,
          byName: senderEntry.peer.name,
        });
        return;
      }

      if (msg.type === 'host:end-meeting') {
        if (!LEADER_ROLES.has(senderEntry.peer.role)) return;
        latestLiveMeeting = null;
        stopActiveRingForMeeting(currentMeetingId);
        void dispatchEndCallAlerts(currentMeetingId);
        recordAndBroadcastRoomEvent(room, {
          type: 'meeting:ended',
          meetingId: currentMeetingId,
          byName: senderEntry.peer.name,
        });
        broadcastMeetingAlert({ type: 'meeting:ended', meetingId: currentMeetingId });
        for (const entry of room.participants.values()) {
          if (entry.graceTimer) clearTimeout(entry.graceTimer);
        }
        meetingRooms.delete(currentMeetingId);
        return;
      }

      if (msg.type === 'leave') {
        removePeerFromRoomImmediate(currentMeetingId, currentPeerId, ws);
        currentMeetingId = '';
        currentPeerId = '';
      }
    });

    ws.on('close', () => {
      alertClients.delete(ws);
      syncClients.delete(ws);
      presenceSubscribers.delete(ws);
      syncClientTenants.delete(ws);
      if (currentDeviceId) {
        const pEntry = livePresenceMap.get(currentDeviceId);
        if (pEntry) {
          livePresenceMap.set(currentDeviceId, { ...pEntry, lastSeenAt: Date.now() - 4 * 60 * 1000 });
          schedulePresenceBroadcast();
        }
      }
      if (currentMeetingId && currentPeerId) {
        schedulePeerDisconnectGrace(currentMeetingId, currentPeerId, ws);
      }
    });
  });

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

const alertClients = new Set<WebSocket>();
const syncClients = new Set<WebSocket>();
const presenceSubscribers = new Set<WebSocket>();
const syncClientTenants = new Map<WebSocket, string | null>();
let latestLiveMeeting: Record<string, unknown> | null = null;
let globalSyncSeq = 0;
const seenGlobalOpIds = new Set<string>();
const recentGlobalSyncEvents: Array<{ seq: number; event: Record<string, unknown> }> = [];

interface LivePresenceEntry {
  deviceId: string;
  locationName: string;
  locationSource: 'gps' | 'default';
  language: string;
  deviceType: 'mobile' | 'desktop';
  lastSeenAt: number;
}
const livePresenceMap = new Map<string, LivePresenceEntry>();

function getActivePresenceSummary() {
  const now = Date.now();
  const ONLINE_WINDOW_MS = 5 * 60 * 1000;
  const DAY_WINDOW_MS = 24 * 60 * 60 * 1000;
  let onlineCount = 0;
  let todayCount = 0;
  const activeRecords: LivePresenceEntry[] = [];

  for (const [id, entry] of livePresenceMap.entries()) {
    const age = now - entry.lastSeenAt;
    if (age > DAY_WINDOW_MS) {
      livePresenceMap.delete(id);
      continue;
    }
    if (age <= ONLINE_WINDOW_MS) onlineCount += 1;
    todayCount += 1;
    activeRecords.push(entry);
  }

  return {
    onlineCount,
    todayCount,
    records: activeRecords.slice(0, 200),
  };
}

function broadcastMeetingAlert(payload: Record<string, unknown>, excludeWs?: WebSocket) {
  if (payload.type === 'meeting:started' && payload.meeting) {
    latestLiveMeeting = payload.meeting as Record<string, unknown>;
  } else if (payload.type === 'meeting:ended') {
    latestLiveMeeting = null;
  }
  const serialized = JSON.stringify(payload);
  for (const client of alertClients) {
    if (excludeWs && client === excludeWs) continue;
    if (client.readyState === WebSocket.OPEN) {
      client.send(serialized);
    }
  }
}

interface StoredPushSubscription {
  id?: string;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  vapidPublicKey?: string;
  platform?: 'android' | 'ios' | 'desktop';
  updatedAt: number;
}

interface StoredNativeToken {
  id: string;
  fcmToken: string;
  platform: 'android_apk';
  deviceLabel?: string;
  updatedAt: number;
}

interface StoredNamazScheduleItem {
  prayerKey: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  dateKey: string;
  dayIndex: number;
  hadithId: string;
  prayerTimeStr: string;
  triggerAtMs: number;
  prayerAtMs: number;
  title: string;
  body: string;
}

interface StoredNamazSchedule {
  deviceId: string;
  subscriptionId?: string;
  fcmToken?: string;
  enabled: boolean;
  userSilent: boolean;
  language: 'ur' | 'hi' | 'en';
  locationName: string;
  items: StoredNamazScheduleItem[];
  updatedAt: number;
}

interface PushStoreData {
  vapidKeys: {
    publicKey: string;
    privateKey: string;
  };
  subscriptions: StoredPushSubscription[];
  nativeTokens: StoredNativeToken[];
  namazSchedules: StoredNamazSchedule[];
}

const PUSH_STORE_DIR = path.join(os.homedir(), '.masjid-push');
const PUSH_STORE_PATH = path.join(PUSH_STORE_DIR, 'push-store-v2.json');
const TMP_PUSH_STORE_PATH = path.join(os.tmpdir(), 'masjid-push-store-v1.json');

let pushStore: PushStoreData = {
  vapidKeys: {
    publicKey: '',
    privateKey: '',
  },
  subscriptions: [],
  nativeTokens: [],
  namazSchedules: [],
};

const activeCallRingTimers = new Map<string, ReturnType<typeof setTimeout>[]>();

function stopActiveRingForMeeting(meetingId: string): void {
  const timers = activeCallRingTimers.get(meetingId);
  if (timers) {
    for (const t of timers) {
      clearTimeout(t);
    }
    activeCallRingTimers.delete(meetingId);
  }
}

async function dispatchWebPushToAll(serializedPayload: string, ttlSeconds = 30): Promise<number> {
  const expiredEndpoints = new Set<string>();
  let deliveredCount = 0;

  await Promise.allSettled(
    pushStore.subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          serializedPayload,
          { TTL: ttlSeconds, urgency: 'high' }
        );
        deliveredCount += 1;
      } catch (err: any) {
        const status = Number(err?.statusCode || 0);
        if (status === 404 || status === 410) {
          expiredEndpoints.add(sub.endpoint);
        }
      }
    })
  );

  if (expiredEndpoints.size > 0) {
    const removedIds = Array.from(expiredEndpoints).map((ep) => hashEndpointToId(ep));
    pushStore.subscriptions = pushStore.subscriptions.filter(
      (s) => !expiredEndpoints.has(s.endpoint)
    );
    await Promise.all([
      savePushStore(),
      ...removedIds.map((id) => deleteFirestorePushSubscription(id)),
    ]);
  }

  return deliveredCount;
}

async function dispatchEndCallAlerts(meetingId: string): Promise<void> {
  const endPush = JSON.stringify({ type: 'meeting_ended', meetingId });
  await Promise.allSettled([
    dispatchWebPushToAll(endPush, 20),
    sendFcmDataToNativeDevices({ type: 'meeting_ended', meetingId }),
  ]);
}

let cachedFcmAccessToken: { token: string; expiresAt: number; projectId: string } | null = null;

async function getFcmOAuthToken(): Promise<{ token: string; projectId: string } | null> {
  const rawJson = String(process.env.FCM_SERVICE_ACCOUNT_JSON || '').trim();
  if (!rawJson) return null;

  if (cachedFcmAccessToken && Date.now() < cachedFcmAccessToken.expiresAt - 60_000) {
    return { token: cachedFcmAccessToken.token, projectId: cachedFcmAccessToken.projectId };
  }

  try {
    const sa = JSON.parse(rawJson) as {
      project_id?: string;
      client_email?: string;
      private_key?: string;
      token_uri?: string;
    };
    if (!sa?.project_id || !sa?.client_email || !sa?.private_key) return null;

    const nowSec = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
    const claim = Buffer.from(
      JSON.stringify({
        iss: sa.client_email,
        scope: 'https://www.googleapis.com/auth/firebase.messaging',
        aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
        iat: nowSec,
        exp: nowSec + 3600,
      })
    ).toString('base64url');

    const signInput = `${header}.${claim}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(signInput);
    signer.end();
    const signature = signer.sign(sa.private_key, 'base64url');
    const assertion = `${signInput}.${signature}`;

    const tokenRes = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }),
    });
    if (!tokenRes.ok) return null;
    const tokenData = (await tokenRes.json()) as { access_token?: string; expires_in?: number };
    if (!tokenData?.access_token) return null;

    cachedFcmAccessToken = {
      token: tokenData.access_token,
      expiresAt: Date.now() + Number(tokenData.expires_in || 3600) * 1000,
      projectId: sa.project_id,
    };
    return { token: cachedFcmAccessToken.token, projectId: cachedFcmAccessToken.projectId };
  } catch {
    return null;
  }
}

async function sendFcmDataToNativeDevices(dataPayload: Record<string, string>): Promise<number> {
  if (pushStore.nativeTokens.length === 0) return 0;
  const auth = await getFcmOAuthToken();
  if (!auth) return 0;

  let delivered = 0;
  const expiredTokens = new Set<string>();
  const fcmUrl = `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(auth.projectId)}/messages:send`;

  await Promise.allSettled(
    pushStore.nativeTokens.map(async (entry) => {
      try {
        const res = await fetch(fcmUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${auth.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: {
              token: entry.fcmToken,
              data: dataPayload,
              android: {
                priority: 'high',
                ttl: '30s',
              },
            },
          }),
        });
        if (res.ok) {
          delivered += 1;
        } else if (res.status === 404 || res.status === 410) {
          expiredTokens.add(entry.fcmToken);
        }
      } catch {
        // non-fatal network failure
      }
    })
  );

  if (expiredTokens.size > 0) {
    const removedIds = Array.from(expiredTokens).map((t) => hashNativeTokenToId(t));
    pushStore.nativeTokens = pushStore.nativeTokens.filter((t) => !expiredTokens.has(t.fcmToken));
    await Promise.all([
      savePushStore(),
      ...removedIds.map((id) => deleteFirestoreNativeToken(id)),
    ]);
  }

  return delivered;
}

async function sendFcmDataToSpecificToken(
  fcmToken: string,
  dataPayload: Record<string, string>,
  ttlStr = '180s'
): Promise<boolean> {
  if (!fcmToken || fcmToken.length < 20) return false;
  const auth = await getFcmOAuthToken();
  if (!auth) return false;

  const fcmUrl = `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(auth.projectId)}/messages:send`;
  try {
    const res = await fetch(fcmUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${auth.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: {
          token: fcmToken,
          data: dataPayload,
          android: {
            priority: 'high',
            ttl: ttlStr,
          },
        },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

let firebaseRestConfig: { projectId: string; firestoreDatabaseId: string; apiKey: string } | null = null;

async function getFirebaseRestConfig() {
  if (firebaseRestConfig) return firebaseRestConfig;
  try {
    const raw = await fs.readFile(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf-8');
    const parsed = JSON.parse(raw) as {
      projectId?: string;
      firestoreDatabaseId?: string;
      apiKey?: string;
    };
    if (parsed?.projectId && parsed?.firestoreDatabaseId && parsed?.apiKey) {
      firebaseRestConfig = {
        projectId: parsed.projectId,
        firestoreDatabaseId: parsed.firestoreDatabaseId,
        apiKey: parsed.apiKey,
      };
      return firebaseRestConfig;
    }
  } catch {
    // fallback if config missing
  }
  return null;
}

function hashEndpointToId(endpoint: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < endpoint.length; i++) {
    const c = endpoint.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((i + 1) & 255);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const partA = (h1 >>> 0).toString(36);
  const partB = (h2 >>> 0).toString(36);
  return `sub_${partA}_${partB}_${endpoint.length}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
}

function hashNativeTokenToId(token: string): string {
  return hashEndpointToId(`fcm_${token}`).replace(/^sub_/, 'apk_');
}

let firestoreRestQuotaCooldownUntil = 0;

function isServerFirestoreQuotaPaused(): boolean {
  return Date.now() < firestoreRestQuotaCooldownUntil;
}

function handleServerFirestoreRestResponse(res: globalThis.Response): void {
  if (res.status === 429) {
    firestoreRestQuotaCooldownUntil = Date.now() + 30 * 60 * 1000;
  }
}

async function upsertFirestorePushSubscription(sub: StoredPushSubscription): Promise<void> {
  if (isServerFirestoreQuotaPaused()) return;
  const cfg = await getFirebaseRestConfig();
  if (!cfg) return;
  const subId = sub.id || hashEndpointToId(sub.endpoint);
  const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/push_subscriptions/${subId}?key=${encodeURIComponent(cfg.apiKey)}`;
  try {
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          id: { stringValue: subId },
          endpoint: { stringValue: sub.endpoint.slice(0, 2048) },
          p256dh: { stringValue: sub.keys.p256dh.slice(0, 300) },
          auth: { stringValue: sub.keys.auth.slice(0, 200) },
          vapidPublicKey: { stringValue: (sub.vapidPublicKey || pushStore.vapidKeys.publicKey).slice(0, 300) },
          platform: { stringValue: sub.platform || 'desktop' },
          updatedAt: { stringValue: new Date(sub.updatedAt || Date.now()).toISOString() },
        },
      }),
    });
    handleServerFirestoreRestResponse(res);
  } catch {
    // non-fatal background sync
  }
}

async function deleteFirestorePushSubscription(subId: string): Promise<void> {
  if (isServerFirestoreQuotaPaused()) return;
  const cfg = await getFirebaseRestConfig();
  if (!cfg || !subId) return;
  const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/push_subscriptions/${encodeURIComponent(subId)}?key=${encodeURIComponent(cfg.apiKey)}`;
  try {
    const res = await fetch(url, { method: 'DELETE' });
    handleServerFirestoreRestResponse(res);
  } catch {
    // non-fatal
  }
}

async function upsertFirestoreNativeToken(record: StoredNativeToken): Promise<void> {
  if (isServerFirestoreQuotaPaused()) return;
  const cfg = await getFirebaseRestConfig();
  if (!cfg) return;
  const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/android_device_tokens/${encodeURIComponent(record.id)}?key=${encodeURIComponent(cfg.apiKey)}`;
  try {
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          id: { stringValue: record.id },
          fcmToken: { stringValue: record.fcmToken.slice(0, 512) },
          platform: { stringValue: 'android_apk' },
          deviceLabel: { stringValue: (record.deviceLabel || 'Android APK').slice(0, 100) },
          updatedAt: { stringValue: new Date(record.updatedAt || Date.now()).toISOString() },
        },
      }),
    });
    handleServerFirestoreRestResponse(res);
  } catch {
    // non-fatal
  }
}

async function deleteFirestoreNativeToken(tokenId: string): Promise<void> {
  const cfg = await getFirebaseRestConfig();
  if (!cfg || !tokenId) return;
  const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/android_device_tokens/${encodeURIComponent(tokenId)}?key=${encodeURIComponent(cfg.apiKey)}`;
  try {
    await fetch(url, { method: 'DELETE' });
  } catch {
    // non-fatal
  }
}

async function hydrateSubscriptionsFromFirestore(): Promise<void> {
  const cfg = await getFirebaseRestConfig();
  if (!cfg) return;
  const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/push_subscriptions?pageSize=500&key=${encodeURIComponent(cfg.apiKey)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    const data = (await res.json()) as {
      documents?: Array<{
        fields?: Record<string, { stringValue?: string }>;
      }>;
    };
    const docs = Array.isArray(data?.documents) ? data.documents : [];
    const byEndpoint = new Map<string, StoredPushSubscription>();
    for (const s of pushStore.subscriptions) {
      byEndpoint.set(s.endpoint, s);
    }
    let added = 0;
    for (const docItem of docs) {
      const f = docItem?.fields;
      const endpoint = f?.endpoint?.stringValue || '';
      const p256dh = f?.p256dh?.stringValue || '';
      const auth = f?.auth?.stringValue || '';
      const vapidPublicKey = f?.vapidPublicKey?.stringValue || '';
      const id = f?.id?.stringValue || '';
      const platformRaw = f?.platform?.stringValue || 'desktop';
      const updatedIso = f?.updatedAt?.stringValue || '';
      if (!endpoint || !p256dh || !auth) continue;
      if (vapidPublicKey && pushStore.vapidKeys.publicKey && vapidPublicKey !== pushStore.vapidKeys.publicKey) {
        continue;
      }
      if (!byEndpoint.has(endpoint)) {
        byEndpoint.set(endpoint, {
          id: id || hashEndpointToId(endpoint),
          endpoint,
          keys: { p256dh, auth },
          vapidPublicKey,
          platform: platformRaw === 'android' || platformRaw === 'ios' ? platformRaw : 'desktop',
          updatedAt: Date.parse(updatedIso) || Date.now(),
        });
        added += 1;
      }
    }
    if (added > 0) {
      pushStore.subscriptions = Array.from(byEndpoint.values()).slice(-5000);
      await savePushStore();
    }
  } catch {
    // non-fatal hydration fallback
  }
}

async function hydrateNativeTokensFromFirestore(): Promise<void> {
  const cfg = await getFirebaseRestConfig();
  if (!cfg) return;
  const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/android_device_tokens?pageSize=500&key=${encodeURIComponent(cfg.apiKey)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    const data = (await res.json()) as {
      documents?: Array<{
        fields?: Record<string, { stringValue?: string }>;
      }>;
    };
    const docs = Array.isArray(data?.documents) ? data.documents : [];
    const byToken = new Map<string, StoredNativeToken>();
    for (const t of pushStore.nativeTokens) {
      byToken.set(t.fcmToken, t);
    }
    let added = 0;
    for (const docItem of docs) {
      const f = docItem?.fields;
      const fcmToken = f?.fcmToken?.stringValue || '';
      const id = f?.id?.stringValue || '';
      const deviceLabel = f?.deviceLabel?.stringValue || 'Android APK';
      const updatedIso = f?.updatedAt?.stringValue || '';
      if (!fcmToken || fcmToken.length < 20) continue;
      if (!byToken.has(fcmToken)) {
        byToken.set(fcmToken, {
          id: id || hashNativeTokenToId(fcmToken),
          fcmToken,
          platform: 'android_apk',
          deviceLabel,
          updatedAt: Date.parse(updatedIso) || Date.now(),
        });
        added += 1;
      }
    }
    if (added > 0) {
      pushStore.nativeTokens = Array.from(byToken.values()).slice(-5000);
      await savePushStore();
    }
  } catch {
    // non-fatal
  }
}

async function upsertFirestoreNamazSchedule(record: StoredNamazSchedule): Promise<void> {
  if (isServerFirestoreQuotaPaused()) return;
  const cfg = await getFirebaseRestConfig();
  if (!cfg) return;
  const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/namaz_push_schedules/${encodeURIComponent(record.deviceId)}?key=${encodeURIComponent(cfg.apiKey)}`;
  try {
    // Fit safely inside Firestore string limit without ever truncating JSON mid-object
    let itemsToSave = record.items.slice(0, 40);
    let serializedItems = JSON.stringify(itemsToSave);
    while (serializedItems.length > 48000 && itemsToSave.length > 5) {
      itemsToSave = itemsToSave.slice(0, itemsToSave.length - 5);
      serializedItems = JSON.stringify(itemsToSave);
    }
    const fields: Record<string, Record<string, unknown>> = {
      deviceId: { stringValue: record.deviceId },
      enabled: { booleanValue: Boolean(record.enabled) },
      userSilent: { booleanValue: Boolean(record.userSilent) },
      language: { stringValue: record.language || 'ur' },
      locationName: { stringValue: (record.locationName || 'Daharpur').slice(0, 120) },
      itemsJson: { stringValue: serializedItems },
      updatedAt: { stringValue: new Date(record.updatedAt || Date.now()).toISOString() },
    };
    if (record.subscriptionId) {
      fields.subscriptionId = { stringValue: record.subscriptionId.slice(0, 128) };
    }
    if (record.fcmToken) {
      fields.fcmToken = { stringValue: record.fcmToken.slice(0, 512) };
    }
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
    });
    handleServerFirestoreRestResponse(res);
  } catch {
    // non-fatal background sync
  }
}

async function hydrateNamazSchedulesFromFirestore(): Promise<void> {
  const cfg = await getFirebaseRestConfig();
  if (!cfg) return;
  const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/namaz_push_schedules?pageSize=500&key=${encodeURIComponent(cfg.apiKey)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    const data = (await res.json()) as {
      documents?: Array<{
        fields?: Record<string, { stringValue?: string; booleanValue?: boolean }>;
      }>;
    };
    const docs = Array.isArray(data?.documents) ? data.documents : [];
    const byDevice = new Map<string, StoredNamazSchedule>();
    for (const s of pushStore.namazSchedules) {
      byDevice.set(s.deviceId, s);
    }
    let changed = false;
    for (const docItem of docs) {
      const f = docItem?.fields;
      const deviceId = f?.deviceId?.stringValue || '';
      const itemsJson = f?.itemsJson?.stringValue || '';
      if (!deviceId || !itemsJson) continue;
      let items: StoredNamazScheduleItem[] = [];
      try {
        const parsed = JSON.parse(itemsJson);
        if (Array.isArray(parsed)) items = parsed;
      } catch {
        continue;
      }
      const updatedMs = Date.parse(f?.updatedAt?.stringValue || '') || Date.now();
      const existing = byDevice.get(deviceId);
      if (!existing || updatedMs > existing.updatedAt) {
        const langRaw = f?.language?.stringValue || 'ur';
        byDevice.set(deviceId, {
          deviceId,
          subscriptionId: f?.subscriptionId?.stringValue || existing?.subscriptionId,
          fcmToken: f?.fcmToken?.stringValue || existing?.fcmToken,
          enabled: typeof f?.enabled?.booleanValue === 'boolean' ? f.enabled.booleanValue : true,
          userSilent: Boolean(f?.userSilent?.booleanValue),
          language: langRaw === 'hi' || langRaw === 'en' ? langRaw : 'ur',
          locationName: f?.locationName?.stringValue || 'Daharpur',
          items,
          updatedAt: updatedMs,
        });
        changed = true;
      }
    }
    if (changed) {
      pushStore.namazSchedules = Array.from(byDevice.values()).slice(-5000);
      await savePushStore();
    }
  } catch {
    // non-fatal
  }
}

const sentNamazScheduleKeys = new Map<string, number>();
let namazSchedulerStarted = false;

async function runNamazBackgroundSchedulerTick(): Promise<void> {
  const now = Date.now();

  // Prune sent keys older than 3 days
  const cutoff = now - 3 * 24 * 60 * 60 * 1000;
  for (const [key, ts] of sentNamazScheduleKeys.entries()) {
    if (ts < cutoff) sentNamazScheduleKeys.delete(key);
  }

  if (pushStore.namazSchedules.length === 0) return;

  const subById = new Map<string, StoredPushSubscription>();
  for (const s of pushStore.subscriptions) {
    const id = s.id || hashEndpointToId(s.endpoint);
    subById.set(id, s);
  }

  const expiredEndpoints = new Set<string>();
  const dispatchTasks: Promise<void>[] = [];

  for (const sched of pushStore.namazSchedules) {
    if (!sched.enabled || sched.userSilent || !Array.isArray(sched.items)) continue;
    for (const item of sched.items) {
      if (!item || typeof item.triggerAtMs !== 'number' || typeof item.prayerAtMs !== 'number') continue;
      // Fire at exact prayer start time (+2 min safety grace in case of tick drift)
      const windowEnd = item.prayerAtMs + 2 * 60 * 1000;
      if (now < item.triggerAtMs || now > windowEnd) continue;

      const dedupeKey = `${sched.deviceId}_${item.dateKey}_${item.prayerKey}`;
      if (sentNamazScheduleKeys.has(dedupeKey)) continue;
      sentNamazScheduleKeys.set(dedupeKey, now);

      const voiceUrl = `/api/namaz-voice?prayerKey=${encodeURIComponent(item.prayerKey)}&language=ur&day=${item.dayIndex || 0}&v=5`;
      const deepLinkUrl = `/?playNamazAlert=${encodeURIComponent(item.prayerKey)}&day=${item.dayIndex || 0}`;

      // 1. Web Push to installed PWA / closed web app
      if (sched.subscriptionId) {
        const sub = subById.get(sched.subscriptionId);
        if (sub) {
          const payload = JSON.stringify({
            type: 'namaz_alert',
            prayerKey: item.prayerKey,
            dateKey: item.dateKey,
            dayIndex: item.dayIndex || 0,
            hadithId: item.hadithId || '',
            prayerTimeStr: item.prayerTimeStr || '',
            locationName: sched.locationName || 'Daharpur',
            notificationTitle: item.title || `Namaz Time (${item.prayerKey})`,
            body: item.body || 'نماز کا وقت شروع ہو گیا ہے — اردو فضیلت و حدیث سننے کے لیے دبائیں۔',
            voiceUrl,
            url: deepLinkUrl,
          });
          dispatchTasks.push(
            webpush
              .sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, payload, {
                TTL: 900,
                urgency: 'high',
              })
              .then(() => undefined)
              .catch((err: any) => {
                const status = Number(err?.statusCode || 0);
                if (status === 404 || status === 410) {
                  expiredEndpoints.add(sub.endpoint);
                } else {
                  // Transient push error: allow automatic retry on the next 15s tick within the 2m grace window
                  sentNamazScheduleKeys.delete(dedupeKey);
                }
              })
          );
        }
      }

      // 2. Native Android APK FCM Data Message
      if (sched.fcmToken && sched.fcmToken.length >= 20) {
        dispatchTasks.push(
          sendFcmDataToSpecificToken(
            sched.fcmToken,
            {
              type: 'namaz_alert',
              prayerKey: item.prayerKey,
              dateKey: item.dateKey,
              dayIndex: String(item.dayIndex || 0),
              hadithId: item.hadithId || '',
              prayerTimeStr: item.prayerTimeStr || '',
              locationName: sched.locationName || 'Daharpur',
              title: item.title || `Namaz Time (${item.prayerKey})`,
              body: item.body || 'Prayer time has started — Urdu Fazilat & Hadith.',
              voiceUrl,
            },
            '180s'
          ).then(() => undefined)
        );
      }
    }
  }

  if (dispatchTasks.length > 0) {
    await Promise.allSettled(dispatchTasks);
  }

  if (expiredEndpoints.size > 0) {
    const removedIds = Array.from(expiredEndpoints).map((ep) => hashEndpointToId(ep));
    pushStore.subscriptions = pushStore.subscriptions.filter((s) => !expiredEndpoints.has(s.endpoint));
    await Promise.all([
      savePushStore(),
      ...removedIds.map((id) => deleteFirestorePushSubscription(id)),
    ]);
  }
}

function startNamazBackgroundScheduler(): void {
  if (namazSchedulerStarted) return;
  namazSchedulerStarted = true;

  // Initial startup check after Firestore hydration settles
  setTimeout(() => {
    void runNamazBackgroundSchedulerTick();
  }, 5_000);

  // Check every 15 seconds for exact prayer-start dispatches
  setInterval(() => {
    void runNamazBackgroundSchedulerTick();
  }, 15_000);

  // Refresh schedules & subscriptions from Firestore every 60 minutes for multi-instance resilience
  setInterval(() => {
    if (isServerFirestoreQuotaPaused()) return;
    void hydrateSubscriptionsFromFirestore();
    void hydrateNativeTokensFromFirestore();
    void hydrateNamazSchedulesFromFirestore();
  }, 60 * 60 * 1000);
}

const DATA_PUSH_STORE_PATH = path.join(process.cwd(), '.data', 'masjid-push-store-v2.json');

function deriveDeterministicVapidKeys(projectSalt: string): { publicKey: string; privateKey: string } | null {
  const seedSecret = (
    process.env.VAPID_SEED ||
    process.env.ADMIN_SESSION_SECRET ||
    process.env.GEMINI_API_KEY ||
    ''
  ).trim();
  if (!seedSecret || seedSecret === 'MY_GEMINI_API_KEY') return null;

  try {
    const privBytes = crypto
      .createHmac('sha256', seedSecret)
      .update(`masjid_webpush_vapid_p256_v1:${projectSalt}`)
      .digest();
    const ecdh = crypto.createECDH('prime256v1');
    ecdh.setPrivateKey(privBytes);
    const pubBytes = ecdh.getPublicKey(undefined, 'uncompressed');
    if (privBytes.length === 32 && pubBytes.length === 65) {
      return {
        publicKey: pubBytes.toString('base64url'),
        privateKey: privBytes.toString('base64url'),
      };
    }
  } catch {
    // fall back to random generation
  }
  return null;
}

async function savePushStore(): Promise<void> {
  const serialized = JSON.stringify(pushStore);
  try {
    await fs.mkdir(path.dirname(DATA_PUSH_STORE_PATH), { recursive: true });
    await fs.writeFile(DATA_PUSH_STORE_PATH, serialized, 'utf-8');
  } catch {
    // fallback to home/tmp
  }
  try {
    await fs.mkdir(PUSH_STORE_DIR, { recursive: true });
    await fs.writeFile(PUSH_STORE_PATH, serialized, 'utf-8');
  } catch {
    // fallback to tmp
  }
  try {
    await fs.writeFile(TMP_PUSH_STORE_PATH, serialized, 'utf-8');
  } catch {
    // ignore push persistence failure
  }
}

async function ensurePushConfigured(): Promise<void> {
  for (const candidate of [DATA_PUSH_STORE_PATH, PUSH_STORE_PATH, TMP_PUSH_STORE_PATH]) {
    try {
      const raw = await fs.readFile(candidate, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PushStoreData>;
      if (parsed?.vapidKeys?.publicKey && parsed?.vapidKeys?.privateKey) {
        pushStore = {
          vapidKeys: parsed.vapidKeys,
          subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
          nativeTokens: Array.isArray(parsed.nativeTokens) ? parsed.nativeTokens : [],
          namazSchedules: Array.isArray(parsed.namazSchedules) ? parsed.namazSchedules : [],
        };
        break;
      }
    } catch {
      // Try next location
    }
  }

  const envPub = process.env.VAPID_PUBLIC_KEY;
  const envPriv = process.env.VAPID_PRIVATE_KEY;
  if (envPub && envPriv) {
    pushStore.vapidKeys = { publicKey: envPub, privateKey: envPriv };
  } else {
    const fbCfg = await getFirebaseRestConfig();
    const deterministic = deriveDeterministicVapidKeys(fbCfg?.projectId || 'jama_masjid_daharpur');
    if (deterministic) {
      pushStore.vapidKeys = deterministic;
      await savePushStore();
    } else if (!pushStore.vapidKeys.publicKey || !pushStore.vapidKeys.privateKey) {
      pushStore.vapidKeys = webpush.generateVAPIDKeys();
      await savePushStore();
    }
  }

  try {
    webpush.setVapidDetails(
      'mailto:jamamasjiddaharpur@gmail.com',
      pushStore.vapidKeys.publicKey,
      pushStore.vapidKeys.privateKey
    );
  } catch (err) {
    console.warn('Web Push VAPID setup warning:', err);
  }

  // Hydrate durable subscriptions, native Android tokens, and Namaz schedules from Firestore on startup
  void hydrateSubscriptionsFromFirestore();
  void hydrateNativeTokensFromFirestore();
  void hydrateNamazSchedulesFromFirestore();
}

const DEFAULT_MEETING_ICE_SERVERS: Array<{
  urls: string | string[];
  username?: string;
  credential?: string;
}> = [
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

let iceServersCache: {
  expiresAt: number;
  servers: typeof DEFAULT_MEETING_ICE_SERVERS;
} | null = null;

async function resolveMeetingIceServers() {
  const now = Date.now();
  if (iceServersCache && iceServersCache.expiresAt > now) {
    return iceServersCache.servers;
  }

  const resolved: typeof DEFAULT_MEETING_ICE_SERVERS = [DEFAULT_MEETING_ICE_SERVERS[0]];

  const customUrls = String(process.env.TURN_SERVER_URLS || '')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean);
  if (customUrls.length > 0) {
    resolved.push({
      urls: customUrls,
      ...(process.env.TURN_USERNAME ? { username: process.env.TURN_USERNAME } : {}),
      ...(process.env.TURN_CREDENTIAL ? { credential: process.env.TURN_CREDENTIAL } : {}),
    });
  }

  const meteredKey = String(process.env.METERED_TURN_API_KEY || '').trim();
  const meteredDomain = String(process.env.METERED_TURN_DOMAIN || '').trim();
  if (meteredKey && meteredDomain && /^[a-zA-Z0-9.-]+$/.test(meteredDomain)) {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 1600);
    try {
      const resp = await fetch(
        `https://${meteredDomain}/api/v1/turn/credentials?apiKey=${encodeURIComponent(meteredKey)}`,
        { signal: controller.signal }
      );
      if (resp.ok) {
        const list = (await resp.json()) as unknown;
        if (Array.isArray(list) && list.length > 0) {
          for (const entry of list) {
            if (entry && typeof entry === 'object' && 'urls' in entry) {
              resolved.push(entry as (typeof DEFAULT_MEETING_ICE_SERVERS)[number]);
            }
          }
        }
      }
    } catch {
      // Fallback gracefully
    } finally {
      clearTimeout(tid);
    }
  }

  if (resolved.length === 1) {
    resolved.push(DEFAULT_MEETING_ICE_SERVERS[1]);
  }

  iceServersCache = {
    expiresAt: now + 3 * 60 * 1000,
    servers: resolved,
  };
  return resolved;
}

interface RoomParticipantEntry {
  ws: WebSocket | null;
  peer: any;
  status: 'connected' | 'reconnecting';
  graceTimer: ReturnType<typeof setTimeout> | null;
  pendingRtcSignals: Array<Record<string, unknown>>;
}

interface MeetingRoomState {
  meetingId: string;
  seq: number;
  muteAllActive: boolean;
  seenMessageIds: Set<string>;
  recentEvents: Array<{ seq: number; event: Record<string, unknown> }>;
  participants: Map<string, RoomParticipantEntry>;
}

const meetingRooms = new Map<string, MeetingRoomState>();

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
