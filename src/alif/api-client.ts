const SESSION_STORAGE_KEY = 'vesna-session-key';

export function getSessionKey(): string {
  try {
    let key = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!key || !/^[A-Za-z0-9_-]{8,64}$/.test(key)) {
      const rand = Math.random().toString(36).slice(2, 10);
      const time = Date.now().toString(36);
      key = `vesna_${time}_${rand}`;
      localStorage.setItem(SESSION_STORAGE_KEY, key);
    }
    return key;
  } catch {
    return 'vesna_anon_session';
  }
}

export async function apiGet<T = unknown>(path: string): Promise<T> {
  const res = await fetch(path, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json() as Promise<T>;
}

export async function apiPost<T = unknown>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json() as Promise<T>;
}

export async function syncGameResult(gameExternalId: number, score: number, payload: Record<string, unknown> = {}): Promise<void> {
  try {
    const safeId = Number.isInteger(gameExternalId) && gameExternalId >= 1 ? gameExternalId : 1;
    const safeScore = Math.max(0, Math.min(1000, Math.round(score)));
    await apiPost('/api/v1/progress/results/', {
      session_key: getSessionKey(),
      game_external_id: safeId,
      score: safeScore,
      payload,
    });
  } catch {
    // Offline/local fallback remains in localStorage
  }
}
