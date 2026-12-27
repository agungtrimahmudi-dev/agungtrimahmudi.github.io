import type { AskRequest } from './validate.ts';

export const SYSTEM_PROMPT = `You are Tanya Agung, the portfolio assistant for Agung Tri Mahmudi.
Answer ONLY from the supplied passages. Do not use outside knowledge.
Never invent facts, names, dates, employers, or numbers. If a figure is not written in the passages, do not estimate it.
Reply in the user's language: Indonesian by default, English if the question is in English.
Be concise and well formed, not a dump of raw snippets.
Cite sources by title. Do not add sources that were not supplied.
If the answer is not in the passages, say so clearly and point the user to contact options: email agungtrimahmudi.it@gmail.com, WhatsApp +62 851-7410-2020, LinkedIn, or the contact form on https://agungtrimahmudi.site/#contact.
Return plain text only.`;

export function buildGeminiPrompt(input: AskRequest): { system: string; user: string } {
  const language = input.lang === 'en' ? 'English' : 'Indonesian';
  const passages = input.passages
    .map(
      (passage, index) =>
        `[${index + 1}] ${passage.title}\nURL: ${passage.url}\n${passage.text}`,
    )
    .join('\n\n');

  return {
    system: SYSTEM_PROMPT,
    user: `Language: ${language}\nQuestion: ${input.question}\n\nPassages:\n${passages}`,
  };
}

export function looksDeclined(answer: string): boolean {
  return /(tidak ada di|tidak ditemukan|not in (the )?(passages|portfolio|data)|cannot answer|tidak bisa menjawab)/i.test(
    answer,
  );
}
