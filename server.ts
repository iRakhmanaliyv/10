import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  GAME_CATEGORIES,
  GAMES,
  LETTERS,
  MATH_TOPICS,
  MULTIPLICATION_TABLES,
} from './server/vesnaData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SESSION_KEY_RE = /^[A-Za-z0-9_-]{8,64}$/;

interface UserProgressRecord {
  session_key: string;
  stars: number;
  updated_at: string;
}

interface GameResultRecord {
  id: number;
  session_key: string;
  game_external_id: number;
  score: number;
  payload: Record<string, unknown>;
  created_at: string;
}

const progressStore = new Map<string, UserProgressRecord>();
const resultsStore: GameResultRecord[] = [];
let nextResultId = 1;

function resolveSessionKey(req: Request, required: boolean): { key?: string; error?: Record<string, string> } {
  const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
  const queryKey = typeof req.query.session_key === 'string' ? req.query.session_key : undefined;
  const headerKey = typeof req.headers['x-session-key'] === 'string' ? req.headers['x-session-key'] : undefined;
  const bodyKey = typeof body.session_key === 'string' ? body.session_key : undefined;
  const raw = bodyKey || queryKey || headerKey;

  if (!raw) {
    if (required) {
      return { error: { session_key: 'Majburiy.' } };
    }
    return { key: 'anon' };
  }

  const normalized = String(raw);
  if (!SESSION_KEY_RE.test(normalized)) {
    return { error: { session_key: '8-64 belgi: harf, raqam, _ yoki -.' } };
  }
  return { key: normalized };
}

function createApiRouter() {
  const router = express.Router();
  router.use(express.json({ limit: '16kb' }));

  router.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'vesna-api' });
  });

  // Content: Letters (28 + ʼ)
  router.get('/content/letters/', (_req: Request, res: Response) => {
    res.json(LETTERS);
  });

  router.get('/content/letters/:num/', (req: Request, res: Response) => {
    const num = Number(req.params.num);
    const letter = LETTERS.find((l) => l.num === num);
    if (!letter) {
      res.status(404).json({ detail: 'Not found.' });
      return;
    }
    res.json(letter);
  });

  // Games & Categories
  router.get('/games/categories/', (_req: Request, res: Response) => {
    res.json(GAME_CATEGORIES);
  });

  router.get('/games/categories/:slug/', (req: Request, res: Response) => {
    const category = GAME_CATEGORIES.find((c) => c.slug === req.params.slug);
    if (!category) {
      res.status(404).json({ detail: 'Not found.' });
      return;
    }
    res.json(category);
  });

  router.get('/games/', (_req: Request, res: Response) => {
    res.json(GAMES);
  });

  router.get('/games/:external_id/', (req: Request, res: Response) => {
    const id = Number(req.params.external_id);
    const game = GAMES.find((g) => g.external_id === id);
    if (!game) {
      res.status(404).json({ detail: 'Not found.' });
      return;
    }
    res.json(game);
  });

  // Math Topics & Multiplication Tables
  router.get('/math/topics/', (_req: Request, res: Response) => {
    res.json(MATH_TOPICS);
  });

  router.get('/math/topics/:slug/', (req: Request, res: Response) => {
    const topic = MATH_TOPICS.find((t) => t.slug === req.params.slug);
    if (!topic) {
      res.status(404).json({ detail: 'Not found.' });
      return;
    }
    res.json(topic);
  });

  router.get('/math/multiplication/', (req: Request, res: Response) => {
    const raw = req.query.n;
    if (raw === undefined) {
      res.json(MULTIPLICATION_TABLES);
      return;
    }
    const str = String(raw);
    if (!/^\d+$/.test(str)) {
      res.status(400).json({ detail: 'n 1 dan 9 gacha boʼlishi kerak' });
      return;
    }
    const n = Number(str);
    if (n < 1 || n > 9) {
      res.status(400).json({ detail: 'n 1 dan 9 gacha boʼlishi kerak' });
      return;
    }
    res.json(MULTIPLICATION_TABLES.filter((row) => row.n === n));
  });

  // Progress & Game Results
  router.get('/progress/me/', (req: Request, res: Response) => {
    const resolved = resolveSessionKey(req, false);
    if (resolved.error || !resolved.key) {
      res.status(400).json(resolved.error);
      return;
    }
    const existing = progressStore.get(resolved.key);
    if (!existing) {
      res.json({ session_key: resolved.key, stars: 0, updated_at: null });
      return;
    }
    res.json(existing);
  });

  router.post('/progress/results/', (req: Request, res: Response) => {
    const resolved = resolveSessionKey(req, true);
    if (resolved.error || !resolved.key) {
      res.status(400).json(resolved.error);
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const gameExternalId = Number(body.game_external_id);
    if (!Number.isInteger(gameExternalId) || gameExternalId < 1 || gameExternalId > 32767) {
      res.status(400).json({ game_external_id: ['1 dan 32767 gacha butun son boʼlishi kerak.'] });
      return;
    }

    const score = body.score === undefined ? 0 : Number(body.score);
    if (!Number.isInteger(score) || score < 0 || score > 1000) {
      res.status(400).json({ score: ['0 dan 1000 gacha butun son boʼlishi kerak.'] });
      return;
    }

    const payload =
      body.payload && typeof body.payload === 'object' && !Array.isArray(body.payload)
        ? (body.payload as Record<string, unknown>)
        : {};
    if (JSON.stringify(payload).length > 4096) {
      res.status(400).json({ payload: ['payload juda katta.'] });
      return;
    }

    const now = new Date().toISOString();
    const current = progressStore.get(resolved.key) ?? {
      session_key: resolved.key,
      stars: 0,
      updated_at: now,
    };
    current.stars += score;
    current.updated_at = now;
    progressStore.set(resolved.key, current);

    const record: GameResultRecord = {
      id: nextResultId++,
      session_key: resolved.key,
      game_external_id: gameExternalId,
      score,
      payload,
      created_at: now,
    };
    resultsStore.push(record);

    res.status(201).json(record);
  });

  return router;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const httpServer = http.createServer(app);

  app.use('/api/v1', createApiRouter());

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`VESNA KIDS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start VESNA KIDS server:', err);
  process.exit(1);
});
