import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { GameActivityEntry, StudentActivityRecord } from './src/types/activity.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'student_submissions.json');
const ADMIN_CONFIG_FILE = path.join(DATA_DIR, 'admin_config.json');
const DEFAULT_ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim() || 'muhdiviptian501@guru.smp.belajar.id';

interface AdminConfigStore {
  adminEmail: string;
  passcodeHash: string;
  passcodeSalt: string;
  tokenSecret: string;
  updatedAt: string;
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readAdminConfig(): AdminConfigStore | null {
  try {
    if (!fs.existsSync(ADMIN_CONFIG_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_CONFIG_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<AdminConfigStore>;
    if (
      typeof parsed.passcodeHash === 'string' &&
      typeof parsed.passcodeSalt === 'string' &&
      typeof parsed.tokenSecret === 'string'
    ) {
      return {
        adminEmail:
          typeof parsed.adminEmail === 'string' && parsed.adminEmail
            ? parsed.adminEmail
            : DEFAULT_ADMIN_EMAIL,
        passcodeHash: parsed.passcodeHash,
        passcodeSalt: parsed.passcodeSalt,
        tokenSecret: parsed.tokenSecret,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeAdminConfig(config: AdminConfigStore) {
  ensureDataDir();
  fs.writeFileSync(ADMIN_CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

function getOrCreateTokenSecret(): string {
  if (process.env.ADMIN_SECRET && process.env.ADMIN_SECRET.length >= 16) {
    return process.env.ADMIN_SECRET;
  }
  const existing = readAdminConfig();
  if (existing?.tokenSecret) return existing.tokenSecret;
  ensureDataDir();
  const secretFile = path.join(DATA_DIR, '.token_secret');
  if (fs.existsSync(secretFile)) {
    return fs.readFileSync(secretFile, 'utf-8').trim();
  }
  const generated = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(secretFile, generated, 'utf-8');
  return generated;
}

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    if (bufA.length !== bufB.length || bufA.length === 0) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

function safeEqualText(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function issueAdminToken(email: string): string {
  const secret = getOrCreateTokenSecret();
  const payload = Buffer.from(
    JSON.stringify({
      email,
      role: 'admin',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const [payloadB64, sig] = parts;
    if (!payloadB64 || !sig) return false;
    const secret = getOrCreateTokenSecret();
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(payloadB64)
      .digest('base64url');
    if (!safeEqualText(sig, expectedSig)) return false;
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    if (decoded.role !== 'admin') return false;
    if (typeof decoded.exp !== 'number' || decoded.exp < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

function readSubmissions(): StudentActivityRecord[] {
  try {
    if (!fs.existsSync(SUBMISSIONS_FILE)) return [];
    const raw = fs.readFileSync(SUBMISSIONS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StudentActivityRecord[]) : [];
  } catch {
    return [];
  }
}

function writeSubmissions(records: StudentActivityRecord[]) {
  ensureDataDir();
  fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(records, null, 2), 'utf-8');
}

function clampInt(val: unknown, min: number, max: number, fallback = 0): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function cleanStr(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function sanitizeSubmission(input: unknown): StudentActivityRecord | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  const rawId = cleanStr(raw.id, 80);
  if (!rawId || !/^[a-zA-Z0-9_-]+$/.test(rawId)) return null;

  const studentName = cleanStr(raw.studentName, 100) || 'Time Explorer (Grade 8 Student)';
  const studentClass = cleanStr(raw.studentClass, 30) || '-';

  const pagesRaw = Array.isArray(raw.completedPages) ? raw.completedPages : [1];
  const pagesSet = new Set<number>();
  for (const p of pagesRaw) {
    const n = clampInt(p, 1, 10, 0);
    if (n >= 1 && n <= 10) pagesSet.add(n);
  }
  const completedPages = Array.from(pagesSet).sort((a, b) => a - b);

  const rawGames =
    raw.games && typeof raw.games === 'object'
      ? (raw.games as Record<string, unknown>)
      : {};
  const games: Record<number, GameActivityEntry> = {};
  let gamesCompleted = 0;
  let totalGameStars = 0;

  for (let gid = 1; gid <= 5; gid++) {
    const entry = rawGames[String(gid)];
    if (entry && typeof entry === 'object') {
      const gObj = entry as Record<string, unknown>;
      const completed = Boolean(gObj.completed);
      const score = clampInt(gObj.score, 0, 100, 0);
      const stars = clampInt(gObj.stars, 0, 3, 0);
      games[gid] = { completed, score, stars };
      if (completed) gamesCompleted += 1;
      totalGameStars += stars;
    }
  }

  const finalQuizScore =
    raw.finalQuizScore === null || raw.finalQuizScore === undefined
      ? null
      : clampInt(raw.finalQuizScore, 0, 100, 0);
  const finalQuizCorrect =
    raw.finalQuizCorrect === null || raw.finalQuizCorrect === undefined
      ? finalQuizScore !== null
        ? Math.round((finalQuizScore / 100) * 20)
        : null
      : clampInt(raw.finalQuizCorrect, 0, 20, 0);
  const finalQuizTotal = 20;
  const awardTier =
    raw.awardTier === null || raw.awardTier === undefined
      ? null
      : cleanStr(raw.awardTier, 80) || null;
  const topicSummary = cleanStr(raw.topicSummary, 400) || undefined;
  const reflectionsCount = clampInt(raw.reflectionsCount, 0, 10, 0);
  const pastStory = cleanStr(raw.pastStory, 600);
  const completedAt =
    raw.completedAt === null || raw.completedAt === undefined
      ? null
      : cleanStr(raw.completedAt, 60) || null;

  const now = new Date();
  const updatedAt =
    cleanStr(raw.updatedAt, 60) ||
    now.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return {
    id: rawId,
    studentName,
    studentClass,
    completedPages,
    games,
    gamesCompleted,
    totalGameStars,
    finalQuizScore,
    finalQuizCorrect,
    finalQuizTotal,
    awardTier,
    topicSummary,
    reflectionsCount,
    pastStory,
    completedAt,
    updatedAt,
    updatedAtIso: now.toISOString(),
  };
}

function mergeStudentRecords(
  existing: StudentActivityRecord | undefined,
  incoming: StudentActivityRecord
): StudentActivityRecord {
  if (!existing) return incoming;

  const mergedPages = Array.from(
    new Set([...existing.completedPages, ...incoming.completedPages])
  ).sort((a, b) => a - b);

  const mergedGames: Record<number, GameActivityEntry> = {};
  let gamesCompleted = 0;
  let totalGameStars = 0;

  for (let gid = 1; gid <= 5; gid++) {
    const prevG = existing.games?.[gid];
    const nextG = incoming.games?.[gid];
    if (prevG || nextG) {
      const completed = Boolean(prevG?.completed || nextG?.completed);
      const score = Math.max(prevG?.score ?? 0, nextG?.score ?? 0);
      const stars = Math.max(prevG?.stars ?? 0, nextG?.stars ?? 0);
      mergedGames[gid] = { completed, score, stars };
      if (completed) gamesCompleted += 1;
      totalGameStars += stars;
    }
  }

  return {
    id: incoming.id,
    studentName:
      incoming.studentName !== 'Time Explorer (Grade 8 Student)'
        ? incoming.studentName
        : existing.studentName,
    studentClass: incoming.studentClass !== '-' ? incoming.studentClass : existing.studentClass,
    completedPages: mergedPages,
    games: mergedGames,
    gamesCompleted,
    totalGameStars,
    finalQuizScore: incoming.finalQuizScore ?? existing.finalQuizScore,
    finalQuizCorrect: incoming.finalQuizCorrect ?? existing.finalQuizCorrect,
    finalQuizTotal: 20,
    awardTier: incoming.awardTier ?? existing.awardTier,
    topicSummary: incoming.topicSummary ?? existing.topicSummary,
    reflectionsCount: Math.max(existing.reflectionsCount, incoming.reflectionsCount),
    pastStory: incoming.pastStory || existing.pastStory,
    completedAt: incoming.completedAt ?? existing.completedAt,
    updatedAt: incoming.updatedAt,
    updatedAtIso: incoming.updatedAtIso,
  };
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ error: 'Unauthorized. Please sign in as Teacher Admin.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: 'server' });
  });

  app.get('/api/admin/status', (_req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const stored = readAdminConfig();
    res.json({
      mode: 'server',
      configured: Boolean(envPasscode || stored),
      usesEnvPasscode: Boolean(envPasscode),
      adminEmail: stored?.adminEmail || DEFAULT_ADMIN_EMAIL,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(400).json({
        error: 'Admin passcode is managed via server environment variable ADMIN_PASSCODE.',
      });
      return;
    }

    const existing = readAdminConfig();
    if (existing) {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!token || !verifyAdminToken(token)) {
        res.status(403).json({ error: 'Admin passcode is already configured. Please sign in.' });
        return;
      }
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const adminEmail =
      typeof req.body?.adminEmail === 'string' && req.body.adminEmail.trim()
        ? req.body.adminEmail.trim().slice(0, 120)
        : existing?.adminEmail || DEFAULT_ADMIN_EMAIL;

    if (passcode.length < 4 || passcode.length > 64) {
      res.status(400).json({ error: 'Passcode must be between 4 and 64 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(passcode, salt);
    const tokenSecret = existing?.tokenSecret || getOrCreateTokenSecret();

    writeAdminConfig({
      adminEmail,
      passcodeHash: hash,
      passcodeSalt: salt,
      tokenSecret,
      updatedAt: new Date().toISOString(),
    });

    const token = issueAdminToken(adminEmail);
    res.json({ ok: true, token, adminEmail });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Please enter your Admin Passcode.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const stored = readAdminConfig();

    if (envPasscode) {
      if (!safeEqualText(passcode, envPasscode)) {
        res.status(401).json({ error: 'Invalid Admin Passcode.' });
        return;
      }
      const email = stored?.adminEmail || DEFAULT_ADMIN_EMAIL;
      res.json({ ok: true, token: issueAdminToken(email), adminEmail: email });
      return;
    }

    if (!stored) {
      res.status(400).json({ error: 'Admin passcode not configured yet.' });
      return;
    }

    const computed = hashPasscode(passcode, stored.passcodeSalt);
    if (!safeEqualHex(computed, stored.passcodeHash)) {
      res.status(401).json({ error: 'Invalid Admin Passcode.' });
      return;
    }

    res.json({
      ok: true,
      token: issueAdminToken(stored.adminEmail),
      adminEmail: stored.adminEmail,
    });
  });

  // Public student activity upsert (students cannot list other students' records)
  app.post('/api/submissions', (req, res) => {
    const sanitized = sanitizeSubmission(req.body);
    if (!sanitized) {
      res.status(400).json({ error: 'Invalid student activity payload.' });
      return;
    }

    const all = readSubmissions();
    const idx = all.findIndex((item) => item.id === sanitized.id);
    if (idx >= 0) {
      all[idx] = mergeStudentRecords(all[idx], sanitized);
    } else {
      all.unshift(sanitized);
    }
    all.sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
    writeSubmissions(all);

    res.json({ ok: true, id: sanitized.id });
  });

  // Protected Admin Endpoints
  app.get('/api/admin/submissions', requireAdmin, (_req, res) => {
    const all = readSubmissions();
    all.sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
    res.json({ records: all });
  });

  app.post('/api/admin/import', requireAdmin, (req, res) => {
    const list = Array.isArray(req.body?.records)
      ? req.body.records
      : Array.isArray(req.body)
        ? req.body
        : [];
    const current = readSubmissions();
    let importedCount = 0;

    for (const rawItem of list) {
      const sanitized = sanitizeSubmission(rawItem);
      if (!sanitized) continue;
      const idx = current.findIndex((r) => r.id === sanitized.id);
      if (idx >= 0) {
        current[idx] = mergeStudentRecords(current[idx], sanitized);
      } else {
        current.push(sanitized);
      }
      importedCount += 1;
    }

    current.sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
    writeSubmissions(current);
    res.json({ ok: true, importedCount, records: current });
  });

  app.delete('/api/admin/submissions/:id', requireAdmin, (req, res) => {
    const targetId = cleanStr(req.params.id, 80);
    const current = readSubmissions();
    const next = current.filter((item) => item.id !== targetId);
    writeSubmissions(next);
    res.json({ ok: true, records: next });
  });

  app.delete('/api/admin/submissions', requireAdmin, (_req, res) => {
    writeSubmissions([]);
    res.json({ ok: true, records: [] });
  });

  // Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ENGLISH IS FUN server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
