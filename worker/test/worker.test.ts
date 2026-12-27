import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isAllowedOrigin } from '../src/cors.ts';
import { buildGeminiPrompt, SYSTEM_PROMPT } from '../src/prompt.ts';
import { LIMITS, validateAskPayload } from '../src/validate.ts';
import { isGarbageQuestion, normalizeQuestion } from '../src/normalize.ts';
import worker from '../src/index.ts';
import { issueSessionToken, verifySessionToken } from '../src/session.ts';

function memoryKv(initial: Record<string, string> = {}) {
  const store = { ...initial };
  return {
    store,
    async get(key: string) {
      return store[key] ?? null;
    },
    async put(key: string, value: string) {
      store[key] = value;
    },
  };
}

function memoryCache() {
  const store = new Map<string, string>();
  return {
    store,
    async match(request: Request) {
      const body = store.get(request.url);
      return body ? new Response(body, { headers: { 'Content-Type': 'application/json' } }) : undefined;
    },
    async put(request: Request, response: Response) {
      store.set(request.url, await response.text());
    },
  };
}

describe('CORS allow-list', () => {
  it('allows the portfolio origins and localhost ports', () => {
    assert.equal(isAllowedOrigin('https://agungtrimahmudi.site'), true);
    assert.equal(isAllowedOrigin('https://www.agungtrimahmudi.site'), true);
    assert.equal(isAllowedOrigin('https://agungtrimahmudi-dev.github.io'), true);
    assert.equal(isAllowedOrigin('http://localhost:5173'), true);
    assert.equal(isAllowedOrigin('http://127.0.0.1:4173'), true);
  });

  it('rejects other origins', () => {
    assert.equal(isAllowedOrigin('https://evil.example'), false);
    assert.equal(isAllowedOrigin('https://localhost:5173'), false);
    assert.equal(isAllowedOrigin(null), false);
  });
});

describe('validateAskPayload', () => {
  const passage = {
    title: 'Studi kasus · Jurnal Siaga',
    url: 'https://agungtrimahmudi.site/#project/jurnal-siaga',
    text: 'Jurnal bulanan turun dari 30 menit menjadi 2 menit.',
  };

  it('accepts a well-formed request', () => {
    const result = validateAskPayload({
      question: 'Berapa waktu yang dihemat?',
      lang: 'id',
      passages: [passage],
    });
    assert.equal(result.ok, true);
  });

  it('rejects oversized questions and too many passages', () => {
    const long = validateAskPayload({
      question: 'x'.repeat(LIMITS.questionMax + 1),
      passages: [passage],
    });
    assert.equal(long.ok, false);

    const many = validateAskPayload({
      question: 'Proyek apa saja?',
      passages: Array.from({ length: LIMITS.passagesMax + 1 }, () => passage),
    });
    assert.equal(many.ok, false);
  });

  it('rejects passages missing a source URL', () => {
    const result = validateAskPayload({
      question: 'Apa itu Jurnal Siaga?',
      passages: [{ title: 'Jurnal', url: '', text: 'teks' }],
    });
    assert.equal(result.ok, false);
  });

  it('rejects empty or garbage questions before any model call', () => {
    assert.equal(isGarbageQuestion('???'), true);
    assert.equal(isGarbageQuestion('aaaaaaa'), true);
    assert.equal(isGarbageQuestion('12345'), true);
    assert.equal(validateAskPayload({ question: '???', passages: [passage] }).ok, false);
    assert.equal(validateAskPayload({ question: 'Berapa waktu yang dihemat?', passages: [passage] }).ok, true);
  });
});

describe('session tokens', () => {
  it('accepts a fresh HMAC session and rejects a tampered one', async () => {
    const issued = await issueSessionToken('test-signing-secret', 1_000);
    assert.equal(await verifySessionToken('test-signing-secret', issued.token, 1_000), true);
    assert.equal(await verifySessionToken('test-signing-secret', `${issued.token}x`, 1_000), false);
    assert.equal(await verifySessionToken('test-signing-secret', issued.token, issued.expiresAt + 1), false);
  });
});

describe('normalizeQuestion', () => {
  it('treats punctuation and spacing variants as the same question', () => {
    assert.equal(normalizeQuestion('  Berapa   waktu yang dihemat?? '), 'berapa waktu yang dihemat');
    assert.equal(normalizeQuestion('Berapa waktu yang dihemat?'), 'berapa waktu yang dihemat');
  });
});

describe('buildGeminiPrompt', () => {
  it('includes the strict grounding rules and supplied passages only', () => {
    const prompt = buildGeminiPrompt({
      question: 'How much time was saved on the hospital report?',
      lang: 'en',
      passages: [
        {
          title: 'Doctor Visit Report',
          url: 'https://agungtrimahmudi.site/#project/rekap-data-dokter',
          text: 'Preparation time dropped from about 2 hours to about 1 minute.',
        },
      ],
    });
    assert.match(SYSTEM_PROMPT, /Answer ONLY from the supplied passages/);
    assert.match(SYSTEM_PROMPT, /Never invent facts/);
    assert.match(prompt.user, /Language: English/);
    assert.match(prompt.user, /2 hours to about 1 minute/);
    assert.match(prompt.user, /rekap-data-dokter/);
    assert.doesNotMatch(prompt.user, /GEMINI_API_KEY/);
  });
});

describe('worker fetch', () => {
  const env = {
    GEMINI_API_KEY: 'test-key',
    GEMINI_MODEL: 'gemini-2.5-flash',
    GEMINI_DAILY_CAP: '200',
    TANYA_KV: memoryKv(),
    ASK_RATE_LIMITER: {
      limit: async () => ({ success: true }),
    },
  };

  it('returns a clean JSON error for a disallowed origin', async () => {
    const res = await worker.fetch(
      new Request('https://worker.example/ask', {
        method: 'POST',
        headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'Halo', passages: [] }),
      }),
      env,
    );
    assert.equal(res.status, 403);
    const body = (await res.json()) as { error: string };
    assert.equal(body.error, 'forbidden_origin');
  });

  it('returns 429 when the rate limiter rejects the IP', async () => {
    const res = await worker.fetch(
      new Request('https://worker.example/ask', {
        method: 'POST',
        headers: {
          Origin: 'https://agungtrimahmudi.site',
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '203.0.113.10',
        },
        body: JSON.stringify({
          question: 'Bagaimana cara menghubungi?',
          passages: [
            {
              title: 'Kontak',
              url: 'https://agungtrimahmudi.site/#contact',
              text: 'Email agungtrimahmudi.it@gmail.com',
            },
          ],
        }),
      }),
      {
        ...env,
        ASK_RATE_LIMITER: { limit: async () => ({ success: false }) },
      },
    );
    assert.equal(res.status, 429);
    const body = (await res.json()) as { error: string };
    assert.equal(body.error, 'rate_limited');
  });

  it('falls back when Turnstile is configured but the challenge is missing', async () => {
    let geminiCalls = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      geminiCalls += 1;
      return new Response('nope', { status: 500 });
    }) as typeof fetch;
    try {
      const res = await worker.fetch(
        new Request('https://worker.example/ask', {
          method: 'POST',
          headers: { Origin: 'https://agungtrimahmudi.site', 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: 'Bagaimana cara menghubungi?',
            passages: [
              {
                title: 'Kontak',
                url: 'https://agungtrimahmudi.site/#contact',
                text: 'Email agungtrimahmudi.it@gmail.com',
              },
            ],
          }),
        }),
        {
          ...env,
          TURNSTILE_SECRET_KEY: 'turnstile-secret',
          SESSION_SIGNING_SECRET: 'session-secret',
        },
      );
      assert.equal(res.status, 200);
      const body = (await res.json()) as { fallback?: boolean; reason?: string };
      assert.equal(body.fallback, true);
      assert.equal(body.reason, 'turnstile');
      assert.equal(geminiCalls, 0);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('returns a fallback flag when the daily Gemini cap is reached', async () => {
    const day = new Date().toISOString().slice(0, 10);
    const kv = memoryKv({ [`gemini-calls:${day}`]: '200' });
    let geminiCalls = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      geminiCalls += 1;
      return new Response('nope', { status: 500 });
    }) as typeof fetch;

    try {
      const res = await worker.fetch(
        new Request('https://worker.example/ask', {
          method: 'POST',
          headers: {
            Origin: 'https://agungtrimahmudi.site',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            question: 'Bagaimana cara menghubungi?',
            passages: [
              {
                title: 'Kontak',
                url: 'https://agungtrimahmudi.site/#contact',
                text: 'Email agungtrimahmudi.it@gmail.com',
              },
            ],
          }),
        }),
        { ...env, TANYA_KV: kv, GEMINI_DAILY_CAP: '200' },
      );
      assert.equal(res.status, 200);
      const body = (await res.json()) as { fallback?: boolean; reason?: string };
      assert.equal(body.fallback, true);
      assert.equal(body.reason, 'daily_cap');
      assert.equal(geminiCalls, 0);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('serves a cached answer for a repeated normalized question', async () => {
    const cache = memoryCache();
    const originalCaches = globalThis.caches;
    Object.defineProperty(globalThis, 'caches', { value: { default: cache }, configurable: true });

    let geminiCalls = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      geminiCalls += 1;
      return Response.json({
        candidates: [{ content: { parts: [{ text: 'Hubungi Agung melalui email yang tercantum.' }] } }],
      });
    }) as typeof fetch;

    const payload = {
      question: 'Bagaimana cara menghubungi?',
      lang: 'id',
      passages: [
        {
          title: 'Kontak',
          url: 'https://agungtrimahmudi.site/#contact',
          text: 'Email agungtrimahmudi.it@gmail.com',
        },
      ],
    };

    try {
      const first = await worker.fetch(
        new Request('https://worker.example/ask', {
          method: 'POST',
          headers: { Origin: 'https://agungtrimahmudi.site', 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }),
        { ...env, TANYA_KV: memoryKv() },
      );
      assert.equal(first.status, 200);
      const second = await worker.fetch(
        new Request('https://worker.example/ask', {
          method: 'POST',
          headers: { Origin: 'https://agungtrimahmudi.site', 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, question: '  Bagaimana   cara menghubungi?? ' }),
        }),
        { ...env, TANYA_KV: memoryKv() },
      );
      const body = (await second.json()) as { cached?: boolean; answer?: string };
      assert.equal(second.status, 200);
      assert.equal(body.cached, true);
      assert.equal(geminiCalls, 1);
      assert.match(body.answer ?? '', /Hubungi Agung/);
    } finally {
      globalThis.fetch = originalFetch;
      Object.defineProperty(globalThis, 'caches', { value: originalCaches, configurable: true });
    }
  });
});
