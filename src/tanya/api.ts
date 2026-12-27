import type { Lang, RetrievedPassage } from './types';
import { getTurnstileToken, readStoredSession, storeSession } from './turnstile';

export interface GeneratedAnswer {
  answer: string;
  declined?: boolean;
}

export interface TanyaClientConfig {
  apiUrl: string;
  turnstileSiteKey: string;
}

const CONFIG_URL = '/tanya-agung/config.json';
const ASK_TIMEOUT_MS = 12_000;

let cachedConfig: TanyaClientConfig | undefined;

function envValue(key: 'VITE_TANYA_AGUNG_API' | 'VITE_TURNSTILE_SITE_KEY'): string {
  const value = import.meta.env[key];
  return typeof value === 'string' ? value.trim() : '';
}

export async function resolveTanyaConfig(): Promise<TanyaClientConfig> {
  if (cachedConfig) return cachedConfig;
  const fromEnv: TanyaClientConfig = {
    apiUrl: envValue('VITE_TANYA_AGUNG_API').replace(/\/$/, ''),
    turnstileSiteKey: envValue('VITE_TURNSTILE_SITE_KEY'),
  };
  try {
    const res = await fetch(CONFIG_URL, { cache: 'no-store' });
    const data = res.ok ? ((await res.json()) as { apiUrl?: string; turnstileSiteKey?: string }) : {};
    cachedConfig = {
      apiUrl: fromEnv.apiUrl || (data.apiUrl ?? '').trim().replace(/\/$/, ''),
      turnstileSiteKey: fromEnv.turnstileSiteKey || (data.turnstileSiteKey ?? '').trim(),
    };
  } catch {
    cachedConfig = fromEnv;
  }
  return cachedConfig;
}

export async function resolveAskApiUrl(): Promise<string> {
  return (await resolveTanyaConfig()).apiUrl;
}

export async function requestGeneratedAnswer(
  apiUrl: string,
  question: string,
  lang: Lang,
  passages: RetrievedPassage[],
  turnstileSiteKey = '',
): Promise<GeneratedAnswer | null> {
  if (!apiUrl || passages.length === 0) return null;

  let sessionToken = readStoredSession();
  let turnstileToken = '';
  if (turnstileSiteKey && !sessionToken) {
    try {
      turnstileToken = await getTurnstileToken(turnstileSiteKey);
    } catch {
      return null;
    }
    if (!turnstileToken) return null;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), ASK_TIMEOUT_MS);
  try {
    const res = await fetch(`${apiUrl}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ question, lang, passages, sessionToken, turnstileToken }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      answer?: string;
      declined?: boolean;
      fallback?: boolean;
      sessionToken?: string;
      sessionExpiresAt?: number;
    };
    if (data.sessionToken && data.sessionExpiresAt) {
      storeSession(data.sessionToken, data.sessionExpiresAt);
    }
    if (data.fallback) return null;
    if (!data.answer || typeof data.answer !== 'string') return null;
    return { answer: data.answer.trim(), declined: Boolean(data.declined) };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}
