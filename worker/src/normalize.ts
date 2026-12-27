export function normalizeQuestion(question: string): string {
  return question
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function isGarbageQuestion(question: string): boolean {
  const trimmed = question.trim();
  if (trimmed.length < 2) return true;
  const lettersOrDigits = trimmed.replace(/[^\p{L}\p{N}]+/gu, '');
  if (lettersOrDigits.length < 2) return true;
  if (!/\p{L}/u.test(trimmed)) return true;
  if (/^(.)\1{4,}$/u.test(trimmed.replace(/\s+/g, ''))) return true;
  const unique = new Set(lettersOrDigits.toLowerCase());
  if (lettersOrDigits.length >= 8 && unique.size <= 2) return true;
  return false;
}

export async function cacheKeyFor(question: string, lang: string, passageUrls: string[]): Promise<string> {
  const material = `${lang}|${normalizeQuestion(question)}|${passageUrls.slice().sort().join('|')}`;
  const bytes = new TextEncoder().encode(material);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
