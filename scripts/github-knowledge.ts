/**
 * Fetches public GitHub repo metadata and docs for the Tanya Agung index.
 * Uses the public API; GITHUB_TOKEN is optional and only raises rate limits.
 */
import type { KnowledgeChunk } from '../src/tanya/types.ts';

const OWNER = 'agungtrimahmudi-dev';
const FEATURED_REPOS = new Set([
  'rekap-data-dokter',
  'jurnal-siaga',
  'novel-translation-platform',
  'wa-office-archive-bot',
  'whatsapp-queue-sender',
  'recipe-rag-assistant',
  'laporan-hp-mingguan',
  'novel-rekomendasi-harian',
  'public-service-intake-form',
  'document-generator',
  'chatbot-umkm-warung-sore',
  'skill-demand-analysis',
]);

const SKIP_DOC_NAME = /(prompt|astra|revision)/i;
const MAX_README_CHARS = 1400;
const MAX_DOC_CHARS = 900;
const MAX_DOCS_PER_REPO = 6;

interface GhRepo {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  fork: boolean;
  archived: boolean;
  language: string | null;
  topics?: string[];
  default_branch: string;
  homepage: string | null;
}

function loc(text: string) {
  return { id: text, en: text };
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'tanya-agung-knowledge-builder',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function ghJson<T>(url: string): Promise<T | null> {
  const res = await fetch(url, { headers: authHeaders() });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`GitHub ${res.status} for ${url}`);
  }
  return (await res.json()) as T;
}

async function ghRaw(url: string): Promise<string | null> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'tanya-agung-knowledge-builder' },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`RAW ${res.status} for ${url}`);
  return await res.text();
}

function cleanMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`>#-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function trimText(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastStop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf(' '));
  return `${cut.slice(0, lastStop > 80 ? lastStop : max).trim()}…`;
}

function splitSections(md: string): { heading: string; body: string }[] {
  const lines = md.split(/\r?\n/);
  const sections: { heading: string; body: string }[] = [];
  let heading = 'README';
  let buf: string[] = [];
  const flush = () => {
    const body = cleanMarkdown(buf.join('\n'));
    if (body.length > 40) sections.push({ heading, body });
    buf = [];
  };
  for (const line of lines) {
    const m = /^(#{1,3})\s+(.+)$/.exec(line);
    if (m) {
      flush();
      heading = m[2].replace(/[*_`]/g, '').trim() || 'README';
    } else {
      buf.push(line);
    }
  }
  flush();
  return sections;
}

function includeRepo(repo: GhRepo): boolean {
  if (!repo.fork && !repo.archived) return true;
  return FEATURED_REPOS.has(repo.name.toLowerCase());
}

export async function fetchGithubChunks(): Promise<{
  chunks: KnowledgeChunk[];
  repos: string[];
}> {
  const listed = await ghJson<GhRepo[]>(
    `https://api.github.com/users/${OWNER}/repos?per_page=100&type=owner&sort=updated`,
  );
  if (!listed) throw new Error('Could not list public repositories');

  const repos = listed.filter(includeRepo);
  const chunks: KnowledgeChunk[] = [];

  for (const repo of repos) {
    const languages =
      (await ghJson<Record<string, number>>(
        `https://api.github.com/repos/${OWNER}/${repo.name}/languages`,
      )) ?? {};
    const langList = Object.entries(languages)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name]) => name);
    if (langList.length === 0 && repo.language) langList.push(repo.language);

    const topics = repo.topics ?? [];
    const overviewLead = [
      `${repo.name}: ${repo.description || 'public GitHub repository.'}`,
      langList.length ? `Languages: ${langList.join(', ')}.` : '',
      topics.length ? `Topics: ${topics.join(', ')}.` : '',
    ]
      .filter(Boolean)
      .join(' ');

    chunks.push({
      id: `repo-${repo.name}-overview`,
      kind: 'repo',
      href: repo.html_url,
      sourceLabel: loc(`GitHub · ${repo.name}`),
      title: loc(repo.name),
      lead: loc(overviewLead),
      text: loc(
        [
          `${repo.name} on GitHub.`,
          repo.description ?? '',
          langList.length ? `Main languages: ${langList.join(', ')}.` : '',
          topics.length ? `Topics: ${topics.join(', ')}.` : '',
          repo.homepage ? `Homepage: ${repo.homepage}.` : '',
          `Repository: ${repo.html_url}`,
        ]
          .filter(Boolean)
          .join(' '),
      ),
      keywords: [repo.name, repo.name.replace(/-/g, ' '), ...topics, ...langList, 'github', 'repo', 'repositori'],
      intents: ['repos', 'projects'],
      listGroup: 'repos',
    });

    const readme =
      (await ghRaw(
        `https://raw.githubusercontent.com/${OWNER}/${repo.name}/${repo.default_branch}/README.md`,
      )) ??
      (await ghRaw(
        `https://raw.githubusercontent.com/${OWNER}/${repo.name}/${repo.default_branch}/readme.md`,
      ));

    if (readme) {
      const sections = splitSections(readme).slice(0, 6);
      const readmeUrl = `${repo.html_url}/blob/${repo.default_branch}/README.md`;
      if (sections.length === 0) {
        const body = trimText(cleanMarkdown(readme), MAX_README_CHARS);
        if (body) {
          chunks.push({
            id: `repo-${repo.name}-readme`,
            kind: 'repo',
            href: readmeUrl,
            sourceLabel: loc(`GitHub · ${repo.name} README`),
            title: loc(`${repo.name} README`),
            lead: loc(trimText(body, 280)),
            text: loc(body),
            keywords: [repo.name, 'readme', ...topics],
            intents: ['repos'],
          });
        }
      } else {
        sections.forEach((section, i) => {
          const body = trimText(section.body, MAX_README_CHARS);
          chunks.push({
            id: `repo-${repo.name}-readme-${i}`,
            kind: 'repo',
            href: readmeUrl,
            sourceLabel: loc(`GitHub · ${repo.name} README`),
            title: loc(`${repo.name} — ${section.heading}`),
            lead: loc(trimText(body, 280)),
            text: loc(`${repo.name}. ${section.heading}. ${body}`),
            keywords: [repo.name, section.heading, 'readme', ...topics],
            intents: ['repos'],
          });
        });
      }
    }

    const docs = await ghJson<{ name: string; type: string; size: number }[]>(
      `https://api.github.com/repos/${OWNER}/${repo.name}/contents/docs`,
    );
    if (Array.isArray(docs)) {
      const mdFiles = docs
        .filter((f) => f.type === 'file' && f.name.toLowerCase().endsWith('.md'))
        .filter((f) => !SKIP_DOC_NAME.test(f.name))
        .filter((f) => f.size <= 40_000)
        .slice(0, MAX_DOCS_PER_REPO);

      for (const file of mdFiles) {
        const raw = await ghRaw(
          `https://raw.githubusercontent.com/${OWNER}/${repo.name}/${repo.default_branch}/docs/${file.name}`,
        );
        if (!raw) continue;
        const body = trimText(cleanMarkdown(raw), MAX_DOC_CHARS);
        if (body.length < 40) continue;
        chunks.push({
          id: `repo-${repo.name}-docs-${file.name.replace(/[^a-zA-Z0-9]+/g, '-')}`,
          kind: 'repo',
          href: `${repo.html_url}/blob/${repo.default_branch}/docs/${file.name}`,
          sourceLabel: loc(`GitHub · ${repo.name}/docs/${file.name}`),
          title: loc(`${repo.name} — ${file.name}`),
          lead: loc(trimText(body, 260)),
          text: loc(`${repo.name} ${file.name}. ${body}`),
          keywords: [repo.name, file.name, 'docs', ...topics],
          intents: ['repos'],
        });
      }
    }
  }

  return { chunks, repos: repos.map((r) => r.name) };
}
