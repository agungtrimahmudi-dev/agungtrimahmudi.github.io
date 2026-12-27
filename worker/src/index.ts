import { corsHeaders, isAllowedOrigin } from './cors.ts';
import { readCachedAnswer, ttlFromEnv, writeCachedAnswer, type CacheLike } from './cache.ts';
import { cacheKeyFor } from './normalize.ts';
import { buildGeminiPrompt, looksDeclined } from './prompt.ts';
import { dailyCapFromEnv, incrementDailyCount, readDailyCount, utcDay, type KvLike } from './quota.ts';
import { issueSessionToken, verifySessionToken, verifyTurnstileToken } from './session.ts';
import { LIMITS, validateAskPayload } from './validate.ts';

export interface Env {
  GEMINI_API_KEY: string;
  GEMINI_MODEL?: string;
  GEMINI_DAILY_CAP?: string;
  ANSWER_CACHE_TTL_SECONDS?: string;
  TURNSTILE_SECRET_KEY?: string;
  SESSION_SIGNING_SECRET?: string;
  TANYA_KV: KvLike;
  ASK_RATE_LIMITER: {
    limit: (opts: { key: string }) => Promise<{ success: boolean }>;
  };
}

function json(data: unknown, status: number, origin: string | null): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(origin),
    },
  });
}

function answerCache(): CacheLike | null {
  try {
    return caches.default;
  } catch {
    return null;
  }
}

async function callGemini(env: Env, system: string, user: string): Promise<string> {
  const model = env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 800,
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`gemini_${res.status}`);
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('').trim();
  if (!text) throw new Error('gemini_empty');
  return text;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin');
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      if (!isAllowedOrigin(origin)) {
        return json({ error: 'forbidden_origin', message: 'Origin is not allowed.' }, 403, origin);
      }
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (url.pathname !== '/ask') {
      return json({ error: 'not_found', message: 'Use POST /ask.' }, 404, origin);
    }
    if (request.method !== 'POST') {
      return json({ error: 'method_not_allowed', message: 'Use POST /ask.' }, 405, origin);
    }
    if (!isAllowedOrigin(origin)) {
      return json({ error: 'forbidden_origin', message: 'Origin is not allowed.' }, 403, origin);
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const limited = await env.ASK_RATE_LIMITER.limit({ key: `ask:${ip}` });
    if (!limited.success) {
      return json({ error: 'rate_limited', message: 'Too many requests. Try again shortly.' }, 429, origin);
    }

    const rawBody = await request.text();
    if (rawBody.length > LIMITS.bodyMaxBytes) {
      return json({ error: 'invalid_request', message: 'Request body is too large.' }, 413, origin);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return json({ error: 'invalid_request', message: 'Body must be valid JSON.' }, 400, origin);
    }

    const validated = validateAskPayload(parsed);
    if (!validated.ok) {
      return json({ error: validated.error, message: validated.message }, 400, origin);
    }

    let issuedSession: { token: string; expiresAt: number } | null = null;
    if (env.TURNSTILE_SECRET_KEY) {
      const body = parsed as { sessionToken?: unknown; turnstileToken?: unknown };
      const sessionToken = typeof body.sessionToken === 'string' ? body.sessionToken : '';
      const turnstileToken = typeof body.turnstileToken === 'string' ? body.turnstileToken : '';
      const signingSecret = env.SESSION_SIGNING_SECRET || '';
      const sessionOk =
        Boolean(signingSecret) && sessionToken
          ? await verifySessionToken(signingSecret, sessionToken)
          : false;
      if (!sessionOk) {
        const turnstileOk = turnstileToken
          ? await verifyTurnstileToken(env.TURNSTILE_SECRET_KEY, turnstileToken, ip)
          : false;
        if (!turnstileOk || !signingSecret) {
          return json(
            { fallback: true, reason: 'turnstile', message: 'Challenge verification failed.' },
            200,
            origin,
          );
        }
        issuedSession = await issueSessionToken(signingSecret);
      }
    }

    const cache = answerCache();
    const hash = await cacheKeyFor(
      validated.value.question,
      validated.value.lang,
      validated.value.passages.map((passage) => passage.url),
    );
    const cached = await readCachedAnswer(cache, hash);
    if (cached) {
      return json(
        {
          answer: cached.answer,
          declined: cached.declined,
          cached: true,
          ...(issuedSession ? { sessionToken: issuedSession.token, sessionExpiresAt: issuedSession.expiresAt } : {}),
        },
        200,
        origin,
      );
    }

    if (!env.TANYA_KV) {
      return json(
        { fallback: true, reason: 'quota_unavailable', message: 'Generated answers are paused.' },
        200,
        origin,
      );
    }

    const day = utcDay();
    const cap = dailyCapFromEnv(env.GEMINI_DAILY_CAP);
    const used = await readDailyCount(env.TANYA_KV, day);
    if (used >= cap) {
      return json(
        { fallback: true, reason: 'daily_cap', message: 'Daily generated-answer limit reached.' },
        200,
        origin,
      );
    }

    if (!env.GEMINI_API_KEY) {
      return json({ error: 'misconfigured', message: 'Answer service is not configured.' }, 503, origin);
    }

    try {
      await incrementDailyCount(env.TANYA_KV, day);
      const prompt = buildGeminiPrompt(validated.value);
      const answer = await callGemini(env, prompt.system, prompt.user);
      const declined = looksDeclined(answer);
      await writeCachedAnswer(cache, hash, { answer, declined }, ttlFromEnv(env.ANSWER_CACHE_TTL_SECONDS));
      return json(
        {
          answer,
          declined,
          cached: false,
          ...(issuedSession ? { sessionToken: issuedSession.token, sessionExpiresAt: issuedSession.expiresAt } : {}),
        },
        200,
        origin,
      );
    } catch {
      return json({ error: 'upstream_error', message: 'Could not generate an answer.' }, 502, origin);
    }
  },
};
