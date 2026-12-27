import { isGarbageQuestion } from './normalize.ts';

export const LIMITS = {
  questionMax: 400,
  passagesMax: 8,
  titleMax: 180,
  urlMax: 400,
  textMax: 1200,
  bodyMaxBytes: 24_000,
} as const;

export interface AskPassage {
  title: string;
  url: string;
  text: string;
}

export interface AskRequest {
  question: string;
  lang: 'id' | 'en';
  passages: AskPassage[];
}

export type ValidationResult =
  | { ok: true; value: AskRequest }
  | { ok: false; error: string; message: string };

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function validateAskPayload(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'invalid_request', message: 'Body must be a JSON object.' };
  }
  const body = raw as Record<string, unknown>;
  const question = asString(body.question);
  if (question.length < 2) {
    return { ok: false, error: 'invalid_request', message: 'Question is required.' };
  }
  if (question.length > LIMITS.questionMax) {
    return { ok: false, error: 'invalid_request', message: 'Question is too long.' };
  }
  if (isGarbageQuestion(question)) {
    return { ok: false, error: 'invalid_request', message: 'Question is empty or not meaningful.' };
  }

  const lang = body.lang === 'en' ? 'en' : 'id';
  if (!Array.isArray(body.passages) || body.passages.length === 0) {
    return { ok: false, error: 'invalid_request', message: 'At least one passage is required.' };
  }
  if (body.passages.length > LIMITS.passagesMax) {
    return { ok: false, error: 'invalid_request', message: 'Too many passages.' };
  }

  const passages: AskPassage[] = [];
  for (const item of body.passages) {
    if (!item || typeof item !== 'object') {
      return { ok: false, error: 'invalid_request', message: 'Each passage must be an object.' };
    }
    const row = item as Record<string, unknown>;
    const title = asString(row.title);
    const url = asString(row.url);
    const text = asString(row.text);
    if (!title || !url || !text) {
      return { ok: false, error: 'invalid_request', message: 'Each passage needs title, url, and text.' };
    }
    if (title.length > LIMITS.titleMax || url.length > LIMITS.urlMax || text.length > LIMITS.textMax) {
      return { ok: false, error: 'invalid_request', message: 'A passage field is too long.' };
    }
    if (!/^https?:\/\//i.test(url) && !url.startsWith('#')) {
      return { ok: false, error: 'invalid_request', message: 'Passage URL must be http(s) or a site hash.' };
    }
    passages.push({ title, url, text });
  }

  return { ok: true, value: { question, lang, passages } };
}
