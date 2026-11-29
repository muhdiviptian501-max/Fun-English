import type {
  AdminStatusResponse,
  GameActivityEntry,
  StudentActivityRecord,
} from '../types/activity';

const LOCAL_RECORDS_KEY = 'english_is_fun_all_activities_v1';
const LOCAL_ADMIN_CONFIG_KEY = 'english_is_fun_local_admin_v1';
const ADMIN_TOKEN_KEY = 'english_is_fun_admin_token_v1';
const STUDENT_ID_KEY = 'english_is_fun_student_session_id_v1';
const DEFAULT_ADMIN_EMAIL = 'muhdiviptian501@guru.smp.belajar.id';

let detectedBackendMode: 'server' | 'local' | null = null;

export function getOrCreateStudentSessionId(): string {
  try {
    const existing = localStorage.getItem(STUDENT_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,80}$/.test(existing)) return existing;
    const fresh = `stu_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(STUDENT_ID_KEY, fresh);
    return fresh;
  } catch {
    return `stu_${Date.now().toString(36)}`;
  }
}

export function rotateStudentSessionId(): string {
  const fresh = `stu_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    localStorage.setItem(STUDENT_ID_KEY, fresh);
  } catch {
    // Ignore storage error
  }
  return fresh;
}

export async function detectBackendMode(): Promise<'server' | 'local'> {
  if (detectedBackendMode) return detectedBackendMode;
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (res.ok) {
      const data = await res.json();
      if (data && data.ok === true && data.mode === 'server') {
        detectedBackendMode = 'server';
        return 'server';
      }
    }
  } catch {
    // Static host or offline
  }
  detectedBackendMode = 'local';
  return 'local';
}

function readLocalRecords(): StudentActivityRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalRecords(records: StudentActivityRecord[]) {
  try {
    localStorage.setItem(LOCAL_RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore
  }
}

function mergeRecordsLocal(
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

export async function syncStudentActivity(
  record: StudentActivityRecord
): Promise<'server' | 'local'> {
  // Always save locally as immediate backup
  const local = readLocalRecords();
  const idx = local.findIndex((r) => r.id === record.id);
  if (idx >= 0) {
    local[idx] = mergeRecordsLocal(local[idx], record);
  } else {
    local.unshift(record);
  }
  local.sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
  writeLocalRecords(local);

  // Sync to Express server if available
  const mode = await detectBackendMode();
  if (mode === 'server') {
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      });
      if (res.ok) return 'server';
    } catch {
      // Non-fatal network fallback
    }
  }
  return 'local';
}

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getSavedAdminToken(): string | null {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function clearSavedAdminToken() {
  try {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // Ignore
  }
}

export async function getAdminStatus(): Promise<AdminStatusResponse> {
  const mode = await detectBackendMode();
  if (mode === 'server') {
    const res = await fetch('/api/admin/status');
    if (res.ok) {
      return (await res.json()) as AdminStatusResponse;
    }
  }
  try {
    const raw = localStorage.getItem(LOCAL_ADMIN_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { hash?: string; adminEmail?: string };
      return {
        mode: 'local',
        configured: Boolean(parsed.hash),
        usesEnvPasscode: false,
        adminEmail: parsed.adminEmail || DEFAULT_ADMIN_EMAIL,
      };
    }
  } catch {
    // Ignore
  }
  return {
    mode: 'local',
    configured: false,
    usesEnvPasscode: false,
    adminEmail: DEFAULT_ADMIN_EMAIL,
  };
}

export async function setupAdminPasscode(
  passcode: string,
  adminEmail: string
): Promise<{ ok: boolean; error?: string; adminEmail?: string }> {
  const mode = await detectBackendMode();
  if (mode === 'server') {
    const token = getSavedAdminToken();
    const res = await fetch('/api/admin/setup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ passcode, adminEmail }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || 'Failed to save admin passcode.' };
    }
    try {
      sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    } catch {
      // Ignore
    }
    return { ok: true, adminEmail: data.adminEmail };
  }

  // Local browser fallback
  if (passcode.trim().length < 4) {
    return { ok: false, error: 'Passcode must be at least 4 characters.' };
  }
  const salt = Math.random().toString(36).slice(2, 14);
  const hash = await sha256Hex(`${salt}:${passcode.trim()}`);
  localStorage.setItem(
    LOCAL_ADMIN_CONFIG_KEY,
    JSON.stringify({ salt, hash, adminEmail: adminEmail.trim() || DEFAULT_ADMIN_EMAIL })
  );
  sessionStorage.setItem(ADMIN_TOKEN_KEY, 'local_admin_authenticated');
  return { ok: true, adminEmail: adminEmail.trim() || DEFAULT_ADMIN_EMAIL };
}

export async function loginAdmin(
  passcode: string
): Promise<{ ok: boolean; error?: string; adminEmail?: string }> {
  const mode = await detectBackendMode();
  if (mode === 'server') {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || 'Invalid Admin Passcode.' };
    }
    try {
      sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    } catch {
      // Ignore
    }
    return { ok: true, adminEmail: data.adminEmail };
  }

  const raw = localStorage.getItem(LOCAL_ADMIN_CONFIG_KEY);
  if (!raw) return { ok: false, error: 'Admin passcode not configured yet.' };
  const parsed = JSON.parse(raw) as { salt: string; hash: string; adminEmail?: string };
  const computed = await sha256Hex(`${parsed.salt}:${passcode.trim()}`);
  if (computed !== parsed.hash) {
    return { ok: false, error: 'Invalid Admin Passcode.' };
  }
  sessionStorage.setItem(ADMIN_TOKEN_KEY, 'local_admin_authenticated');
  return { ok: true, adminEmail: parsed.adminEmail || DEFAULT_ADMIN_EMAIL };
}

export async function fetchAllAdminSubmissions(): Promise<{
  ok: boolean;
  records: StudentActivityRecord[];
  unauthorized?: boolean;
}> {
  const mode = await detectBackendMode();
  if (mode === 'server') {
    const token = getSavedAdminToken();
    if (!token) return { ok: false, records: [], unauthorized: true };
    const res = await fetch('/api/admin/submissions', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      clearSavedAdminToken();
      return { ok: false, records: [], unauthorized: true };
    }
    if (!res.ok) return { ok: false, records: [] };
    const data = await res.json();
    return { ok: true, records: Array.isArray(data.records) ? data.records : [] };
  }

  return { ok: true, records: readLocalRecords() };
}

export async function deleteAdminSubmission(id: string): Promise<StudentActivityRecord[]> {
  const mode = await detectBackendMode();
  if (mode === 'server') {
    const token = getSavedAdminToken();
    if (!token) return [];
    const res = await fetch(`/api/admin/submissions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      return Array.isArray(data.records) ? data.records : [];
    }
  }
  const next = readLocalRecords().filter((r) => r.id !== id);
  writeLocalRecords(next);
  return next;
}

export async function clearAllAdminSubmissions(): Promise<StudentActivityRecord[]> {
  const mode = await detectBackendMode();
  if (mode === 'server') {
    const token = getSavedAdminToken();
    if (!token) return [];
    const res = await fetch('/api/admin/submissions', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      writeLocalRecords([]);
      return [];
    }
  }
  writeLocalRecords([]);
  return [];
}

export async function importAdminSubmissions(
  records: StudentActivityRecord[]
): Promise<StudentActivityRecord[]> {
  const mode = await detectBackendMode();
  if (mode === 'server') {
    const token = getSavedAdminToken();
    if (token) {
      const res = await fetch('/api/admin/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ records }),
      });
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data.records) ? data.records : [];
      }
    }
  }

  const current = readLocalRecords();
  for (const rec of records) {
    if (!rec || typeof rec.id !== 'string') continue;
    const idx = current.findIndex((r) => r.id === rec.id);
    if (idx >= 0) {
      current[idx] = mergeRecordsLocal(current[idx], rec);
    } else {
      current.push(rec);
    }
  }
  current.sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
  writeLocalRecords(current);
  return current;
}
