export interface CacheLike {
  match(request: Request): Promise<Response | undefined>;
  put(request: Request, response: Response): Promise<void>;
}

export function cacheRequest(hash: string): Request {
  return new Request(`https://tanya-agung.internal/answer/${hash}`, { method: 'GET' });
}

export async function readCachedAnswer(
  cache: CacheLike | null,
  hash: string,
): Promise<{ answer: string; declined: boolean } | null> {
  if (!cache) return null;
  const hit = await cache.match(cacheRequest(hash));
  if (!hit) return null;
  try {
    const data = (await hit.json()) as { answer?: string; declined?: boolean };
    if (!data.answer) return null;
    return { answer: data.answer, declined: Boolean(data.declined) };
  } catch {
    return null;
  }
}

export async function writeCachedAnswer(
  cache: CacheLike | null,
  hash: string,
  payload: { answer: string; declined: boolean },
  ttlSeconds: number,
): Promise<void> {
  if (!cache) return;
  const response = new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': `public, max-age=${ttlSeconds}`,
    },
  });
  await cache.put(cacheRequest(hash), response);
}

export function ttlFromEnv(raw: string | undefined): number {
  const parsed = Number(raw ?? '86400');
  if (!Number.isFinite(parsed) || parsed < 60) return 86400;
  return Math.floor(parsed);
}
