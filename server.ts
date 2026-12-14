import 'dotenv/config';
import express, { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import multer from 'multer';
import PDFDocument from 'pdfkit';
import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  QURAN_RECITERS,
  SURAH_LIST,
  FALLBACK_FATIHAH_AYAHS,
} from './src/data/islamicData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

// Shared Gemini SDK clients
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface CachedAyah {
  numberInSurah: number;
  arabic: string;
  transliteration: string;
  english: string;
}

interface CachedSurahData {
  number: number;
  arabicName: string;
  englishName: string;
  englishTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  ayahs: CachedAyah[];
}

const surahCache = new Map<number, CachedSurahData>();
const ttsCache = new Map<string, { audioBase64: string; mimeType: string }>();
const MAX_TTS_CACHE = 160;

function isTransientError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toUpperCase();
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
    return false;
  }
  return (
    msg.includes('429') ||
    msg.includes('500') ||
    msg.includes('502') ||
    msg.includes('503') ||
    msg.includes('504') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('INTERNAL') ||
    msg.includes('DEADLINE_EXCEEDED') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('FETCH FAILED') ||
    msg.includes('ABORT')
  );
}

async function withRetry<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  baseDelayMs: number = 550
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt === retries - 1 || !isTransientError(err)) {
        throw err;
      }
      const jitter = Math.floor(Math.random() * 200);
      const waitMs = baseDelayMs * Math.pow(2, attempt) + jitter;
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
  }
  throw lastErr;
}

function stripJsonFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

async function fetchSurahData(surahNumber: number): Promise<CachedSurahData> {
  const existing = surahCache.get(surahNumber);
  if (existing) return existing;

  const meta = SURAH_LIST.find((s) => s.number === surahNumber) ?? SURAH_LIST[0];

  try {
    return await withRetry(async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const resp = await fetch(
        `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,en.sahih,en.transliteration`,
        { signal: controller.signal }
      );
      clearTimeout(timer);

      if (!resp.ok) {
        throw new Error(`Upstream Quran API returned ${resp.status}`);
      }
      const json = (await resp.json()) as {
        code: number;
        data?: Array<{
          number: number;
          name: string;
          englishName: string;
          englishNameTranslation: string;
          revelationType: string;
          numberOfAyahs: number;
          ayahs: Array<{ numberInSurah: number; text: string }>;
        }>;
      };

      if (!json.data || json.data.length < 3) {
        throw new Error('Incomplete Surah editions returned');
      }

      const [uthmani, english, translit] = json.data;
      const ayahs: CachedAyah[] = uthmani.ayahs.map((a, idx) => ({
        numberInSurah: a.numberInSurah,
        arabic: a.text,
        english: english.ayahs[idx]?.text ?? '',
        transliteration: translit.ayahs[idx]?.text ?? '',
      }));

      const result: CachedSurahData = {
        number: uthmani.number,
        arabicName: uthmani.name || meta.arabicName,
        englishName: uthmani.englishName || meta.englishName,
        englishTranslation: uthmani.englishNameTranslation || meta.englishTranslation,
        revelationType: uthmani.revelationType || meta.revelationType,
        numberOfAyahs: uthmani.numberOfAyahs || meta.ayahCount,
        ayahs,
      };

      surahCache.set(surahNumber, result);
      return result;
    }, 2, 400);
  } catch (primaryErr) {
    // Secondary mirror: jsdelivr fawazahmed0/quran-api
    try {
      const [arResp, enResp] = await Promise.all([
        fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranuthmani/${surahNumber}.json`),
        fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/eng-ummmuhammad/${surahNumber}.json`),
      ]);
      if (arResp.ok && enResp.ok) {
        const arJson = (await arResp.json()) as { chapter?: Array<{ verse: number; text: string }> };
        const enJson = (await enResp.json()) as { chapter?: Array<{ verse: number; text: string }> };
        if (Array.isArray(arJson.chapter) && arJson.chapter.length > 0) {
          const ayahs: CachedAyah[] = arJson.chapter.map((a, idx) => ({
            numberInSurah: a.verse,
            arabic: a.text,
            english: enJson.chapter?.[idx]?.text ?? '',
            transliteration: '',
          }));
          const fallbackResult: CachedSurahData = {
            number: surahNumber,
            arabicName: meta.arabicName,
            englishName: meta.englishName,
            englishTranslation: meta.englishTranslation,
            revelationType: meta.revelationType,
            numberOfAyahs: ayahs.length || meta.ayahCount,
            ayahs,
          };
          surahCache.set(surahNumber, fallbackResult);
          return fallbackResult;
        }
      }
    } catch {
      // Fall through
    }

    if (surahNumber === 1) {
      return {
        number: 1,
        arabicName: meta.arabicName,
        englishName: meta.englishName,
        englishTranslation: meta.englishTranslation,
        revelationType: meta.revelationType,
        numberOfAyahs: 7,
        ayahs: FALLBACK_FATIHAH_AYAHS,
      };
    }
    throw primaryErr;
  }
}

function getMimeTypeForUpload(filename: string, providedMime: string): string {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.pdf') return 'application/pdf';
  if (ext === '.docx')
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (ext === '.xlsx')
    return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if (ext === '.pptx')
    return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  if (ext === '.csv') return 'text/csv';
  if (ext === '.txt') return 'text/plain';
  return providedMime || 'application/octet-stream';
}

function extractInteractionsSteps(interaction: any) {
  const steps: any[] = Array.isArray(interaction?.steps) ? interaction.steps : [];
  const thoughts: string[] = [];
  const searchQueries: string[] = [];
  const visitedUrls: string[] = [];
  let fullOutput = '';

  for (const step of steps) {
    if (step.type === 'thought') {
      if (Array.isArray(step.summary)) {
        const text = step.summary
          .map((c: any) => (typeof c?.text === 'string' ? c.text : ''))
          .join('');
        if (text.trim()) thoughts.push(text.trim());
      }
    } else if (step.type === 'google_search_call') {
      const q =
        step.arguments?.queries ??
        step.queries ??
        (step.arguments?.query ? [step.arguments.query] : []);
      if (Array.isArray(q)) {
        for (const item of q) {
          if (typeof item === 'string' && item.trim()) searchQueries.push(item.trim());
        }
      }
    } else if (step.type === 'url_context_call') {
      const urls = step.arguments?.urls ?? (step.arguments?.url ? [step.arguments.url] : []);
      if (Array.isArray(urls)) {
        for (const u of urls) {
          if (typeof u === 'string' && u.trim()) visitedUrls.push(u.trim());
        }
      }
    } else if (step.type === 'model_output') {
      if (Array.isArray(step.content)) {
        for (const c of step.content) {
          if (c?.type === 'text' && typeof c.text === 'string') {
            fullOutput += c.text;
          }
        }
      }
    }
  }

  return {
    thoughts,
    searchQueries: Array.from(new Set(searchQueries)),
    visitedUrls: Array.from(new Set(visitedUrls)),
    fullOutput,
  };
}

function formatApiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message:
        'Gemini API key permission denied or invalid. Please check your selected API key in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message:
        'API quota exhausted or paid key required for this model. Please ensure a billing-enabled API key is selected in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: msg || 'An unexpected server error occurred.',
  };
}

// Admin session signing & one-time claim state (kept strictly in server memory)
const ADMIN_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
let claimedAdminCredential: { salt: string; hashHex: string } | null = null;

interface SiteOverridesState {
  heroTitle: string;
  heroSubtitle: string;
  announcement: string;
  kittyPost: {
    title: string;
    petName: string;
    eraLabel: string;
    body: string;
    citation: string;
  };
  updatedAt: string;
}

const DEFAULT_KITTY_POST = {
  title: 'My Old Calico Kitty Under the Black Umbrella',
  petName: 'Beloved Childhood Calico Kitty',
  eraLabel: 'Cherished Old Photo Memory',
  body: 'This treasured photograph captures my old tricolor calico kitten resting calmly on glossy white tiles beneath the wide shade of an open dark umbrella. She has warm ginger-orange and deep tabby brown markings framing a crisp white chest and soft white front paws, a tiny pink nose, delicate white whiskers, and bright, attentive eyes looking straight toward the camera. Just beside her rests the umbrella’s dark forest-green carved handle with its wrist strap, while a small round orange ball sits tucked quietly behind her in the cool shadow. In Islamic tradition, caring gently for cats and household creatures is remembered as an act of quiet mercy (rahmah).',
  citation: 'Sahih al-Bukhari 3318 & Sunan Abi Dawud 75 (Kindness & Purity toward Cats)',
};

const siteOverridesState: SiteOverridesState = {
  heroTitle: 'Sacred Knowledge, Illuminated for Every Heart',
  heroSubtitle:
    'Explore the Six Kalimas in classical Arabic and English with studio voice pronunciation, listen to copyright-free famous Qaris, read or download the Holy Quran PDF, explore Science & Islam, and study with Din AI.',
  announcement: '',
  kittyPost: { ...DEFAULT_KITTY_POST },
  updatedAt: new Date().toISOString(),
};

function signAdminToken(adminName: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 1000 * 60 * 60 * 6; // 6 hours
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', adminName, exp: expiresAt })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', ADMIN_SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyAdminBearer(req: Request): { adminName: string; exp: number } | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', ADMIN_SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      adminName?: string;
      exp?: number;
    };
    if (parsed.role !== 'admin' || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return { adminName: parsed.adminName || 'Refat', exp: parsed.exp };
  } catch {
    return null;
  }
}

function verifyAdminPasscode(candidate: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  if (claimedAdminCredential) {
    const derived = crypto.scryptSync(candidate, claimedAdminCredential.salt, 64);
    const stored = Buffer.from(claimedAdminCredential.hashHex, 'hex');
    return derived.length === stored.length && crypto.timingSafeEqual(derived, stored);
  }
  return false;
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);

  app.use(express.json({ limit: '10mb' }));

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024 },
  });

  // 0. Health Check Endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'Al-Noor Sanctuary',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  // 0b. Public Editorial State & Admin Unlock Endpoints
  app.get('/api/admin/public-state', (_req: Request, res: Response) => {
    res.json(siteOverridesState);
  });

  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const hasEnv = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const mode = hasEnv ? 'env' : claimedAdminCredential ? 'claimed' : 'unclaimed';
    res.json({ configured: mode !== 'unclaimed', mode });
  });

  app.post('/api/admin/claim', (req: Request, res: Response) => {
    if (process.env.ADMIN_PASSCODE?.trim() || claimedAdminCredential) {
      res.status(409).json({
        error: 'Admin password is already configured. Please enter the password to unlock.',
      });
      return;
    }
    const { password } = (req.body || {}) as { password?: string };
    if (typeof password !== 'string' || password.trim().length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Choose an admin password between 6 and 128 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hashHex = crypto.scryptSync(password.trim(), salt, 64).toString('hex');
    claimedAdminCredential = { salt, hashHex };
    const session = signAdminToken('Refat');
    res.json({
      token: session.token,
      expiresAt: session.expiresAt,
      adminName: 'Refat',
      mode: 'claimed',
    });
  });

  app.post('/api/admin/unlock', (req: Request, res: Response) => {
    const hasEnv = Boolean(process.env.ADMIN_PASSCODE?.trim());
    if (!hasEnv && !claimedAdminCredential) {
      res.status(409).json({
        error: 'No admin password claimed yet. Use the first-run setup box first.',
      });
      return;
    }
    const { password } = (req.body || {}) as { password?: string };
    if (typeof password !== 'string' || !password.trim() || password.length > 128) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }
    if (!verifyAdminPasscode(password.trim())) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }
    const session = signAdminToken('Refat');
    res.json({
      token: session.token,
      expiresAt: session.expiresAt,
      adminName: 'Refat',
      mode: hasEnv ? 'env' : 'claimed',
    });
  });

  app.get('/api/admin/overview', (req: Request, res: Response) => {
    const session = verifyAdminBearer(req);
    if (!session) {
      res.status(401).json({ error: 'Admin authorization required.' });
      return;
    }
    res.json({
      adminName: session.adminName,
      expiresAt: session.exp,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
      cachedSurahs: surahCache.size,
      cachedTtsClips: ttsCache.size,
      overrides: siteOverridesState,
      sections: [
        { id: 'top', label: 'Hero & Prayer Operations' },
        { id: 'kalimas', label: 'Six Kalimas' },
        { id: 'recitations', label: 'Qari Recitations & Tajwid' },
        { id: 'quran', label: 'Holy Quran Reader & PDF' },
        { id: 'hadith', label: 'Authenticated Hadith' },
        { id: 'science-islam', label: 'Science & Islam' },
        { id: 'qibla-compass', label: 'Live Qibla Compass' },
        { id: 'islamic-life', label: 'Salah, Adhkar, Names & Zakat' },
        { id: 'community-posts', label: 'Community & Kitty Memorial Post' },
        { id: 'din-ai', label: 'Din AI Studio' },
      ],
    });
  });

  app.put('/api/admin/kitty-post', (req: Request, res: Response) => {
    const session = verifyAdminBearer(req);
    if (!session) {
      res.status(401).json({ error: 'Admin authorization required.' });
      return;
    }
    const body = (req.body || {}) as Partial<SiteOverridesState['kittyPost']>;
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 140) : '';
    const petName = typeof body.petName === 'string' ? body.petName.trim().slice(0, 80) : '';
    const eraLabel = typeof body.eraLabel === 'string' ? body.eraLabel.trim().slice(0, 80) : '';
    const story = typeof body.body === 'string' ? body.body.trim().slice(0, 4000) : '';
    const citation = typeof body.citation === 'string' ? body.citation.trim().slice(0, 180) : '';
    if (title.length < 3 || story.length < 10) {
      res.status(400).json({ error: 'Title and detailed story are required.' });
      return;
    }
    siteOverridesState.kittyPost = {
      title,
      petName: petName || DEFAULT_KITTY_POST.petName,
      eraLabel: eraLabel || DEFAULT_KITTY_POST.eraLabel,
      body: story,
      citation,
    };
    siteOverridesState.updatedAt = new Date().toISOString();
    res.json({ ok: true, overrides: siteOverridesState });
  });

  app.put('/api/admin/site-overrides', (req: Request, res: Response) => {
    const session = verifyAdminBearer(req);
    if (!session) {
      res.status(401).json({ error: 'Admin authorization required.' });
      return;
    }
    const body = (req.body || {}) as {
      heroTitle?: string;
      heroSubtitle?: string;
      announcement?: string;
    };
    const heroTitle =
      typeof body.heroTitle === 'string' ? body.heroTitle.trim().slice(0, 160) : '';
    const heroSubtitle =
      typeof body.heroSubtitle === 'string' ? body.heroSubtitle.trim().slice(0, 500) : '';
    const announcement =
      typeof body.announcement === 'string' ? body.announcement.trim().slice(0, 240) : '';
    if (heroTitle.length < 3 || heroSubtitle.length < 10) {
      res.status(400).json({ error: 'Hero headline and subtitle are required.' });
      return;
    }
    siteOverridesState.heroTitle = heroTitle;
    siteOverridesState.heroSubtitle = heroSubtitle;
    siteOverridesState.announcement = announcement;
    siteOverridesState.updatedAt = new Date().toISOString();
    res.json({ ok: true, overrides: siteOverridesState });
  });

  // 1. Din AI Scholarly Chat (Streaming SSE with model failover & optional Google Search grounding)
  app.post('/api/din/chat', async (req: Request, res: Response) => {
    try {
      const { messages, useSearch } = req.body as {
        messages?: Array<{ role: 'user' | 'model'; text: string }>;
        useSearch?: boolean;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Messages array is required.' });
        return;
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');

      // Keep recent context window cleanly bounded so long conversations never exceed limits
      const trimmedMessages = messages.slice(-16);
      const contents = trimmedMessages.map((m) => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(m.text ?? '') }],
      }));

      const systemInstruction =
        'You are Din AI, a warm, knowledgeable, and deeply respectful Islamic learning assistant inside Al-Noor Sanctuary. ' +
        'Provide accurate, balanced answers grounded in the Noble Quran and authentic Sunnah. ' +
        'Always include clear references when citing verses (Surah Name and Surah:Ayah) or Hadith collections (e.g., Sahih al-Bukhari, Sahih Muslim). ' +
        'When helpful, include key Arabic terms alongside clear English transliteration and meaning. ' +
        'Where classical Islamic schools of jurisprudence (madhhabs) differ, present the recognized perspectives respectfully, and gently advise consulting a qualified local scholar or mufti for personal legal rulings (fatwa). ' +
        'Keep responses well-structured, legible, and compassionate.';

      const candidateModels = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];
      let sentChunks = 0;
      let lastErr: unknown = null;

      for (const modelName of candidateModels) {
        try {
          const config: any = { systemInstruction };
          if (useSearch) {
            config.tools = [{ googleSearch: {} }];
          }

          const stream = await withRetry(
            () =>
              ai.models.generateContentStream({
                model: modelName,
                contents,
                config,
              }),
            2,
            450
          );

          const groundingLinks: Array<{ title: string; uri: string }> = [];
          for await (const chunk of stream) {
            if (chunk.text) {
              sentChunks++;
              res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
            }
            const gChunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
            if (Array.isArray(gChunks)) {
              for (const g of gChunks) {
                if (g?.web?.uri) {
                  groundingLinks.push({
                    title: g.web.title || g.web.uri,
                    uri: g.web.uri,
                  });
                }
              }
            }
          }

          if (sentChunks > 0) {
            if (groundingLinks.length > 0) {
              const uniqueLinks = Array.from(
                new Map(groundingLinks.map((l) => [l.uri, l])).values()
              ).slice(0, 6);
              res.write(`data: ${JSON.stringify({ sources: uniqueLinks })}\n\n`);
            }
            res.write(`data: ${JSON.stringify({ done: true, model: modelName })}\n\n`);
            res.end();
            return;
          }
        } catch (err) {
          lastErr = err;
          if (sentChunks > 0) break;
        }
      }

      throw lastErr || new Error('Din AI could not generate a response.');
    } catch (err) {
      const formatted = formatApiError(err);
      if (!res.headersSent) {
        res.status(formatted.status).json({ error: formatted.message });
      } else {
        res.write(`data: ${JSON.stringify({ error: formatted.message })}\n\n`);
        res.end();
      }
    }
  });

  // 2. Document & File Analysis (gemini-4-hydrogen via inlineData or Files API)
  app.post(
    '/api/din/analyze-doc',
    upload.single('file'),
    async (req: Request, res: Response) => {
      try {
        const file = req.file;
        const question =
          typeof req.body?.question === 'string' && req.body.question.trim()
            ? req.body.question.trim()
            : 'Provide a thorough summary of key points, extract structured themes/data/references, and highlight any Quranic or Islamic concepts present in this document.';

        if (!file) {
          res.status(400).json({ error: 'Please upload a PDF, DOCX, XLSX, or PPTX file.' });
          return;
        }

        const mimeType = getMimeTypeForUpload(file.originalname, file.mimetype);
        const allowedMimes = new Set([
          'application/pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          'text/plain',
          'text/csv',
        ]);

        if (!allowedMimes.has(mimeType)) {
          res.status(400).json({
            error:
              'Unsupported file type. Please upload a PDF (.pdf), Word (.docx), Excel (.xlsx), or PowerPoint (.pptx) document.',
          });
          return;
        }

        let filePart: any;
        // Use Files API for very large payloads (>15MB), inlineData otherwise
        if (file.size > 15 * 1024 * 1024) {
          const blob = new Blob([new Uint8Array(file.buffer)], { type: mimeType });
          const uploaded = await ai.files.upload({
            file: blob,
            config: { mimeType, displayName: file.originalname },
          });
          filePart = {
            fileData: {
              fileUri: uploaded.uri,
              mimeType: uploaded.mimeType || mimeType,
            },
          };
        } else {
          filePart = {
            inlineData: {
              mimeType,
              data: file.buffer.toString('base64'),
            },
          };
        }

        const promptText = `Analyze the attached file "${file.originalname}" carefully and answer the user's request strictly grounded in its actual contents. User request: ${question}`;

        const docModels = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];
        let parsed: any = null;
        let lastDocErr: unknown = null;

        for (const modelName of docModels) {
          try {
            const response = await withRetry(
              () =>
                ai.models.generateContent({
                  model: modelName,
                  contents: {
                    parts: [filePart, { text: promptText }],
                  },
                  config: {
                    systemInstruction:
                      'You are Din AI Document Analyst. Extract accurate, verifiable summaries, structured fields, and answers grounded strictly in the uploaded document. Never invent content not present in the file.',
                    responseMimeType: 'application/json',
                    responseSchema: {
                      type: Type.OBJECT,
                      properties: {
                        documentTitle: {
                          type: Type.STRING,
                          description: 'Detected title or subject of the uploaded document.',
                        },
                        summary: {
                          type: Type.STRING,
                          description: 'Concise executive summary grounded in the file.',
                        },
                        keyPoints: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                          description: 'Main takeaways and factual points extracted from the file.',
                        },
                        structuredData: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              label: { type: Type.STRING },
                              value: { type: Type.STRING },
                            },
                          },
                          description:
                            'Structured table-like facts, metrics, dates, or named entities extracted from the document.',
                        },
                        islamicReferences: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                          description:
                            'Any Quranic verses, Hadith citations, or Islamic scholarly terms referenced in the file (empty array if none).',
                        },
                        answer: {
                          type: Type.STRING,
                          description: "Direct answer to the user's specific question grounded in the file.",
                        },
                      },
                    },
                  },
                }),
              2,
              500
            );
            parsed = JSON.parse(stripJsonFences(response.text ?? '{}'));
            break;
          } catch (err) {
            lastDocErr = err;
          }
        }

        if (!parsed) {
          throw lastDocErr || new Error('Document analysis returned an empty result.');
        }

        res.json({
          fileName: file.originalname,
          mimeType,
          fileSize: file.size,
          analysis: parsed,
        });
      } catch (err) {
        const formatted = formatApiError(err);
        res.status(formatted.status).json({ error: formatted.message });
      }
    }
  );

  // 3. Autonomous Deep Research Agent (deep-research-preview-04-2026 via Interactions API)
  app.post('/api/din/research/start', async (req: Request, res: Response) => {
    try {
      const { topic, focus } = req.body as { topic?: string; focus?: string };
      if (!topic || !topic.trim()) {
        res.status(400).json({ error: 'A research topic or question is required.' });
        return;
      }

      const structuredPrompt = `Conduct comprehensive, balanced, well-cited research on the following Islamic / historical / scholarly inquiry:

Topic: ${topic.trim()}
${focus?.trim() ? `Specific Focus: ${focus.trim()}` : ''}

Format the final report clearly with:
1. Executive Overview
2. Quranic & Prophetic Foundations (with accurate Surah:Ayah or Hadith citations where applicable)
3. Historical & Scholarly Perspectives
4. Practical Takeaways & Verified Sources`;

      try {
        const interaction = await withRetry(
          () =>
            ai.interactions.create({
              agent: 'deep-research-preview-04-2026',
              input: structuredPrompt,
              agent_config: {
                type: 'deep-research',
                thinking_summaries: 'auto',
              },
              background: true,
            }),
          2,
          600
        );

        res.json({
          interactionId: interaction.id,
          status: interaction.status ?? 'in_progress',
        });
      } catch (agentErr) {
        // Resilient automatic fallback: Instant Grounded Search Synthesis if Deep Research agent is unavailable/throttled
        const formattedAgentErr = formatApiError(agentErr);
        if (formattedAgentErr.status === 403) {
          throw agentErr;
        }
        const grounded = await withRetry(
          () =>
            ai.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: structuredPrompt,
              config: {
                tools: [{ googleSearch: {} }],
              },
            }),
          2,
          500
        );
        const chunks = grounded.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
        const urls = Array.from(
          new Set(chunks.map((c: any) => c?.web?.uri).filter((u: unknown): u is string => typeof u === 'string'))
        );
        res.json({
          interactionId: null,
          status: 'completed',
          fallbackMode: 'grounded-synthesis',
          report: grounded.text || '',
          visitedUrls: urls,
          thoughts: [
            'Completed rapid web-grounded synthesis using Google Search grounding.',
          ],
          searchQueries: [topic.trim()],
        });
      }
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.get('/api/din/research/:id', async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id ?? '').trim();
      if (!id) {
        res.status(400).json({ error: 'Interaction ID is required.' });
        return;
      }

      const result = await withRetry(() => ai.interactions.get(id), 2, 400);
      const extracted = extractInteractionsSteps(result);

      res.json({
        interactionId: result.id,
        status: result.status,
        error: (result as any).error ?? null,
        thoughts: extracted.thoughts,
        searchQueries: extracted.searchQueries,
        visitedUrls: extracted.visitedUrls,
        report: extracted.fullOutput,
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/din/research/followup', async (req: Request, res: Response) => {
    try {
      const { previousInteractionId, question } = req.body as {
        previousInteractionId?: string;
        question?: string;
      };
      if (!previousInteractionId || !question?.trim()) {
        res
          .status(400)
          .json({ error: 'previousInteractionId and follow-up question are required.' });
        return;
      }

      const interaction = await withRetry(
        () =>
          ai.interactions.create({
            model: 'gemini-4-neon',
            input: question.trim(),
            previous_interaction_id: previousInteractionId,
          }),
        2,
        500
      );

      const extracted = extractInteractionsSteps(interaction);
      res.json({
        interactionId: interaction.id,
        answer: extracted.fullOutput || interaction.output_text || '',
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 4. AI Arabic Pronunciation & Audio Synthesis (cached + multi-model TTS failover)
  app.post('/api/tts/pronounce', async (req: Request, res: Response) => {
    try {
      const { text, style, voiceName } = req.body as {
        text?: string;
        style?: string;
        voiceName?: string;
      };

      if (!text || !text.trim()) {
        res.status(400).json({ error: 'Text for pronunciation is required.' });
        return;
      }

      const normalizedText = text.trim();
      const chosenVoice = voiceName || 'Charon';
      const cacheKey = `${chosenVoice}::${normalizedText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const ttsModels = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
      let base64Audio: string | undefined;
      let lastTtsErr: unknown;

      for (const ttsModel of ttsModels) {
        try {
          const response = await withRetry(
            () =>
              ttsAi.models.generateContent({
                model: ttsModel,
                contents: [
                  {
                    role: 'user',
                    parts: [
                      {
                        text: normalizedText,
                        speechMetadata: {
                          style:
                            style?.trim() ||
                            'Clear, measured, reverent classical Arabic articulation with distinct syllables',
                        },
                      } as any,
                    ],
                  },
                ],
                config: {
                  responseModalities: ['AUDIO'],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: {
                        voiceName: chosenVoice,
                      },
                    },
                  },
                },
              }),
            2,
            450
          );

          base64Audio =
            response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (base64Audio) break;
        } catch (err) {
          lastTtsErr = err;
        }
      }

      if (!base64Audio) {
        if (lastTtsErr) throw lastTtsErr;
        res.status(502).json({ error: 'No audio data returned by TTS model.' });
        return;
      }

      const payload = {
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      };
      if (ttsCache.size >= MAX_TTS_CACHE) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, payload);

      res.json(payload);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 5. Quran Surah Data API (Arabic Uthmani + Saheeh English + Transliteration)
  app.get('/api/quran/surah/:number', async (req: Request, res: Response) => {
    try {
      const num = Number(req.params.number);
      if (!Number.isInteger(num) || num < 1 || num > 114) {
        res.status(400).json({ error: 'Surah number must be between 1 and 114.' });
        return;
      }

      const data = await fetchSurahData(num);
      res.json(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load Surah text.';
      res.status(502).json({ error: msg });
    }
  });

  // 6. Copyright-Free Quran Audio Streaming Proxy (supports seeking / Range headers)
  app.get('/api/audio/stream/:reciterId/:surahNumber', async (req: Request, res: Response) => {
    try {
      const { reciterId, surahNumber } = req.params;
      const reciter = QURAN_RECITERS.find((r) => r.id === reciterId);
      const num = Number(surahNumber);

      if (!reciter || !Number.isInteger(num) || num < 1 || num > 114) {
        res.status(400).json({ error: 'Invalid reciter or Surah number.' });
        return;
      }

      const padded = String(num).padStart(3, '0');
      const remoteUrl = `${reciter.baseUrl}/${padded}.mp3`;

      const headers: Record<string, string> = {};
      if (req.headers.range) {
        headers['Range'] = req.headers.range;
      }

      const upstream = await fetch(remoteUrl, { headers });
      if (!upstream.ok && upstream.status !== 206) {
        res.status(upstream.status).json({ error: 'Audio stream unavailable from archive.' });
        return;
      }

      res.status(upstream.status);
      res.setHeader('Content-Type', upstream.headers.get('content-type') || 'audio/mpeg');
      const contentLength = upstream.headers.get('content-length');
      if (contentLength) res.setHeader('Content-Length', contentLength);
      const contentRange = upstream.headers.get('content-range');
      if (contentRange) res.setHeader('Content-Range', contentRange);
      const acceptRanges = upstream.headers.get('accept-ranges');
      if (acceptRanges) res.setHeader('Accept-Ranges', acceptRanges);

      if (!upstream.body) {
        res.end();
        return;
      }

      const reader = upstream.body.getReader();
      const pump = async () => {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            res.end();
            break;
          }
          if (!res.write(Buffer.from(value))) {
            await new Promise((resolve) => res.once('drain', resolve));
          }
        }
      };

      req.on('close', () => {
        reader.cancel().catch(() => {});
      });

      await pump();
    } catch (err) {
      if (!res.headersSent) {
        res.status(502).json({ error: 'Failed to stream recitation audio.' });
      }
    }
  });

  // 6b. Copyright-Free Verse-by-Verse Qari Audio Proxy (EveryAyah archive)
  app.get(
    '/api/audio/ayah/:reciterId/:surahNumber/:ayahNumber',
    async (req: Request, res: Response) => {
      try {
        const { reciterId, surahNumber, ayahNumber } = req.params;
        const reciter = QURAN_RECITERS.find((r) => r.id === reciterId);
        const sNum = Number(surahNumber);
        const aNum = Number(ayahNumber);

        if (
          !reciter ||
          !Number.isInteger(sNum) ||
          sNum < 1 ||
          sNum > 114 ||
          !Number.isInteger(aNum) ||
          aNum < 1 ||
          aNum > 286
        ) {
          res.status(400).json({ error: 'Invalid reciter, Surah, or Ayah number.' });
          return;
        }

        const sPad = String(sNum).padStart(3, '0');
        const aPad = String(aNum).padStart(3, '0');
        const remoteUrl = `https://everyayah.com/data/${reciter.everyayahFolder}/${sPad}${aPad}.mp3`;

        const headers: Record<string, string> = {};
        if (req.headers.range) {
          headers['Range'] = req.headers.range;
        }

        const upstream = await fetch(remoteUrl, { headers });
        if (!upstream.ok && upstream.status !== 206) {
          res.status(upstream.status).json({ error: 'Qari verse audio unavailable.' });
          return;
        }

        res.status(upstream.status);
        res.setHeader('Content-Type', upstream.headers.get('content-type') || 'audio/mpeg');
        const contentLength = upstream.headers.get('content-length');
        if (contentLength) res.setHeader('Content-Length', contentLength);
        const contentRange = upstream.headers.get('content-range');
        if (contentRange) res.setHeader('Content-Range', contentRange);

        if (!upstream.body) {
          res.end();
          return;
        }

        const reader = upstream.body.getReader();
        const pump = async () => {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              res.end();
              break;
            }
            if (!res.write(Buffer.from(value))) {
              await new Promise((resolve) => res.once('drain', resolve));
            }
          }
        };

        req.on('close', () => {
          reader.cancel().catch(() => {});
        });

        await pump();
      } catch {
        if (!res.headersSent) {
          res.status(502).json({ error: 'Failed to stream Qari verse audio.' });
        }
      }
    }
  );

  // 7. Holy Quran PDF Reader & Downloader (generated dynamically via pdfkit)
  app.get('/api/quran/pdf', async (req: Request, res: Response) => {
    try {
      const surahQuery = String(req.query.surah ?? '1');
      const isDownload = req.query.download === '1' || req.query.download === 'true';

      const surahNumbers =
        surahQuery === 'compendium'
          ? [1, 36, 55, 67, 103, 108, 109, 112, 113, 114]
          : [Math.min(114, Math.max(1, Number(surahQuery) || 1))];

      const loadedSurahs = await Promise.all(surahNumbers.map((n) => fetchSurahData(n)));

      const doc = new PDFDocument({
        size: 'A4',
        margin: 54,
        info: {
          Title:
            surahQuery === 'compendium'
              ? 'Al-Noor Sanctuary — Essential Surahs of the Holy Quran (Translation & Transliteration)'
              : `Surah ${loadedSurahs[0].englishName} (${loadedSurahs[0].number}) — Holy Quran Study Edition`,
          Author: 'Al-Noor Sanctuary',
          Subject: 'Holy Quran English Translation & Phonetic Transliteration',
        },
      });

      const serifFont = '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf';
      const serifBold = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf';
      const sansFont = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';

      if (fs.existsSync(serifFont)) doc.registerFont('Serif', serifFont);
      if (fs.existsSync(serifBold)) doc.registerFont('SerifBold', serifBold);
      if (fs.existsSync(sansFont)) doc.registerFont('Sans', sansFont);

      const useSerif = fs.existsSync(serifFont) ? 'Serif' : 'Times-Roman';
      const useSerifBold = fs.existsSync(serifBold) ? 'SerifBold' : 'Times-Bold';
      const useSans = fs.existsSync(sansFont) ? 'Sans' : 'Helvetica';

      const fileName =
        surahQuery === 'compendium'
          ? 'Holy-Quran-Essential-Compendium-Al-Noor.pdf'
          : `Surah-${String(loadedSurahs[0].number).padStart(3, '0')}-${loadedSurahs[0].englishName.replace(/[^a-zA-Z0-9]/g, '')}.pdf`;

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `${isDownload ? 'attachment' : 'inline'}; filename="${fileName}"`
      );

      doc.pipe(res);

      // Cover / Header Banner
      doc.rect(0, 0, doc.page.width, 130).fill('#FAF8F4');
      doc
        .fillColor('#14532D')
        .font(useSans)
        .fontSize(9)
        .text('AL-NOOR SANCTUARY  ·  SACRED TEXT EDITION', 54, 40, {
          characterSpacing: 1.5,
        });
      doc
        .fillColor('#1C1917')
        .font(useSerifBold)
        .fontSize(24)
        .text(
          surahQuery === 'compendium'
            ? 'The Noble Quran — Essential Surahs Compendium'
            : `Surah ${loadedSurahs[0].number}. ${loadedSurahs[0].englishName}`,
          54,
          60
        );
      doc
        .fillColor('#57534E')
        .font(useSerif)
        .fontSize(12)
        .text(
          surahQuery === 'compendium'
            ? 'Saheeh International English Translation & Tajwid-Friendly Transliteration (Al-Fatihah, Ya-Sin, Ar-Rahman, Al-Mulk & Short Surahs)'
            : `"${loadedSurahs[0].englishTranslation}"  ·  ${loadedSurahs[0].revelationType} Revelation  ·  ${loadedSurahs[0].numberOfAyahs} Verses`,
          54,
          92
        );

      doc
        .moveTo(54, 126)
        .lineTo(doc.page.width - 54, 126)
        .strokeColor('#D6CEBE')
        .lineWidth(0.75)
        .stroke();

      doc.y = 148;

      for (let sIdx = 0; sIdx < loadedSurahs.length; sIdx++) {
        const surah = loadedSurahs[sIdx];
        if (sIdx > 0) {
          doc.addPage();
          doc.y = 54;
        }

        if (surahQuery === 'compendium') {
          doc
            .fillColor('#14532D')
            .font(useSans)
            .fontSize(9)
            .text(
              `SURAH ${surah.number}  ·  ${surah.revelationType.toUpperCase()}  ·  ${surah.numberOfAyahs} AYAHS`
            );
          doc
            .fillColor('#1C1917')
            .font(useSerifBold)
            .fontSize(18)
            .text(`${surah.englishName} — "${surah.englishTranslation}"`);
          doc.moveDown(0.4);
        }

        if (surah.number !== 9 && surah.number !== 1) {
          doc
            .fillColor('#9A6B2F')
            .font(useSerif)
            .fontSize(11)
            .text(
              'Bismillahir-Rahmanir-Rahim — In the name of Allah, the Entirely Merciful, the Especially Merciful.',
              { align: 'center' }
            );
          doc.moveDown(0.8);
        }

        for (const ayah of surah.ayahs) {
          if (doc.y > doc.page.height - 130) {
            doc.addPage();
            doc.y = 54;
          }

          doc
            .fillColor('#14532D')
            .font(useSans)
            .fontSize(8.5)
            .text(`VERSE ${surah.number}:${ayah.numberInSurah}`, { continued: false });

          if (ayah.transliteration) {
            doc
              .fillColor('#78350F')
              .font(useSerif)
              .fontSize(10.5)
              .text(ayah.transliteration, { lineGap: 2 });
          }

          doc
            .fillColor('#1C1917')
            .font(useSerif)
            .fontSize(11.5)
            .text(ayah.english, { lineGap: 3 });

          doc.moveDown(0.45);
          doc
            .moveTo(54, doc.y)
            .lineTo(doc.page.width - 54, doc.y)
            .strokeColor('#EBE6DF')
            .lineWidth(0.5)
            .stroke();
          doc.moveDown(0.55);
        }
      }

      doc.end();
    } catch (err) {
      if (!res.headersSent) {
        res.status(500).json({ error: 'Unable to generate Quran PDF.' });
      }
    }
  });

  // 8. WebSocket Bridge for Real-Time Speech-to-Speech Translation (gemini-4-live-translate)
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const reqUrl = new URL(request.url || '/', `http://${request.headers.host}`);
    if (reqUrl.pathname === '/ws/live-translate') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
    // Let Vite HMR or other upgrade paths pass without forcibly closing unknown paths
  });

  wss.on('connection', async (clientWs: WebSocket, req: http.IncomingMessage) => {
    let session: any = null;
    try {
      const reqUrl = new URL(req.url || '/', `http://${req.headers.host}`);
      const targetLanguageCode = reqUrl.searchParams.get('targetLanguageCode') || 'ar';
      const voiceName = reqUrl.searchParams.get('voiceName') || '';

      const liveConfig: any = {
        responseModalities: [Modality.AUDIO],
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        translationConfig: {
          targetLanguageCode,
          echoTargetLanguage: false,
        },
      };

      if (voiceName) {
        liveConfig.speechConfig = {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName,
            },
          },
        };
      }

      session = await liveAi.live.connect({
        model: 'gemini-4-live-translate',
        config: liveConfig,
        callbacks: {
          onopen: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ status: 'connected', targetLanguageCode }));
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== WebSocket.OPEN) return;
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ inputTranscript: content.inputTranscription.text })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ outputTranscript: content.outputTranscription.text })
              );
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
          },
          onerror: (err: any) => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(
                JSON.stringify({
                  error: err?.message || 'Live translation stream encountered an error.',
                })
              );
            }
          },
          onclose: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ status: 'closed' }));
            }
          },
        },
      });

      clientWs.on('message', (rawData) => {
        try {
          const parsed = JSON.parse(rawData.toString());
          if (parsed.audio && session) {
            session.sendRealtimeInput({
              audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
            });
          }
        } catch {
          // Ignore malformed audio frames
        }
      });

      clientWs.on('close', () => {
        try {
          session?.close();
        } catch {
          // Ignore close errors
        }
      });
    } catch (err) {
      const formatted = formatApiError(err);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: formatted.message }));
        clientWs.close();
      }
    }
  });

  // Mount Vite middleware in dev, or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Al-Noor Sanctuary server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
