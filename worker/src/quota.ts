export interface KvLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
}

export function utcDay(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function dailyCapFromEnv(raw: string | undefined): number {
  const parsed = Number(raw ?? '200');
  if (!Number.isFinite(parsed) || parsed < 1) return 200;
  return Math.floor(parsed);
}

export async function readDailyCount(kv: KvLike, day: string): Promise<number> {
  const raw = await kv.get(`gemini-calls:${day}`);
  const count = Number(raw ?? '0');
  return Number.isFinite(count) && count > 0 ? count : 0;
}

export async function incrementDailyCount(kv: KvLike, day: string): Promise<number> {
  const next = (await readDailyCount(kv, day)) + 1;
  await kv.put(`gemini-calls:${day}`, String(next), { expirationTtl: 60 * 60 * 48 });
  return next;
}
