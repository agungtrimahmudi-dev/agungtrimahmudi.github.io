import type {
  AnswerResult,
  KnowledgeChunk,
  KnowledgeIndex,
  Lang,
  ListGroup,
  RetrievedPassage,
  SourceRef,
} from './types';

const CONTACT = {
  email: 'agungtrimahmudi.it@gmail.com',
  whatsapp: '+62 851-7410-2020',
  whatsappUrl: 'https://wa.me/6285174102020',
  linkedinUrl: 'https://www.linkedin.com/in/agung-tri-mahmudi/',
  githubUrl: 'https://github.com/agungtrimahmudi-dev',
};

const STOP = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'pada', 'dengan', 'atau', 'ini', 'itu',
  'ada', 'adalah', 'saya', 'aku', 'kamu', 'anda', 'apa', 'apakah', 'bagaimana', 'berapa',
  'siapa', 'mana', 'saja', 'juga', 'bisa', 'dapat', 'akan', 'sudah', 'telah', 'lebih',
  'the', 'a', 'an', 'of', 'to', 'in', 'on', 'for', 'and', 'or', 'is', 'are', 'was',
  'were', 'be', 'been', 'what', 'which', 'who', 'whom', 'how', 'does', 'do', 'did',
  'can', 'could', 'would', 'should', 'please', 'tell', 'me', 'about', 'your', 'you',
  'his', 'her', 'their', 'with', 'from', 'by', 'as', 'at', 'itu', 'ya', 'dong', 'sih',
  'nya', 'kah', 'lah', 'pun', 'agar', 'supaya', 'kalau', 'jika', 'saat', 'secara',
]);

const GENERIC = new Set([
  'agung', 'mahmudi', 'tri', 'indonesia', 'baubau', 'portofolio', 'portfolio',
  'situs', 'website', 'site', 'kerja', 'work', 'proyeknya',
]);

const SYNONYMS: Record<string, string[]> = {
  otomasi: ['automation', 'otomatis', 'workflow', 'n8n', 'alur'],
  automation: ['otomasi', 'otomatis', 'workflow', 'n8n'],
  proyek: ['project', 'projects', 'portofolio', 'portfolio', 'studi', 'kasus'],
  project: ['proyek', 'projects', 'portfolio'],
  hemat: ['dihemat', 'penghematan', 'saved', 'save', 'efisiensi', 'waktu'],
  dihemat: ['hemat', 'penghematan', 'saved', 'waktu'],
  saved: ['hemat', 'dihemat', 'waktu', 'time'],
  waktu: ['time', 'jam', 'menit', 'durasi'],
  magang: ['internship', 'intern', 'maganghub'],
  internship: ['magang', 'intern'],
  hubungi: ['kontak', 'contact', 'email', 'whatsapp', 'hubung'],
  kontak: ['hubungi', 'contact', 'email', 'whatsapp'],
  contact: ['kontak', 'hubungi', 'email', 'whatsapp'],
  keahlian: ['skill', 'skills', 'teknologi', 'kompetensi', 'stack'],
  skill: ['keahlian', 'skills', 'teknologi'],
  sertifikasi: ['sertifikat', 'certification', 'sertif', 'kursus'],
  sertifikat: ['sertifikasi', 'certification'],
  pendidikan: ['education', 'kuliah', 'universitas', 'kampus', 'ipk', 'gpa'],
  pengalaman: ['experience', 'riwayat', 'rekam', 'jejak'],
  experience: ['pengalaman', 'internship', 'magang'],
};

const INTENT_PATTERNS: { intent: string; group?: ListGroup; re: RegExp }[] = [
  { intent: 'contact', group: 'contact', re: /(hubung|kontak|contact|email|whatsapp|linkedin|telepon|phone|reach)/i },
  { intent: 'internship', group: 'internships', re: /(magang|internship|\bintern\b|maganghub)/i },
  { intent: 'timesaved', group: 'timesaved', re: /(hemat|dihemat|penghematan|saved|\bsave\b|berapa.*(waktu|jam|menit)|time saved|hours? saved)/i },
  { intent: 'certs', group: 'certs', re: /(sertifikasi|sertifikat|certification|certificate|kursus)/i },
  { intent: 'services', group: 'services', re: /(layanan|\bservices?\b|bisa bantu|help with|what can .{0,40}help)/i },
  { intent: 'skills', group: 'skills', re: /(keahlian|skill|teknologi|stack|kompetensi|bisa apa|\btools?\b)/i },
  { intent: 'education', re: /(pendidikan|education|kuliah|universitas|kampus|\bipk\b|\bgpa\b|lulus|sarjana|degree)/i },
  { intent: 'automation', group: 'automation', re: /(otomasi|automation|otomatis|\bn8n\b|workflow)/i },
  { intent: 'repos', group: 'repos', re: /(repositori|repository|repositories|\brepos?\b|github)/i },
  { intent: 'projects', group: 'projects', re: /(proyek|project|portofolio|portfolio|studi kasus|case stud)/i },
  { intent: 'about', re: /(siapa|who is|tentang|\babout\b|profil|profile|perkenalkan)/i },
];

const OUT_OF_SCOPE = [
  /\b(presiden|president|cuaca|weather|resep rendang|cara masak|jadwal bola|skor pertandingan)\b/i,
  /\b(gaji|salary|umur|usia|age|menikah|married|pacar|alamat rumah|nomor ktp|nik)\b/i,
  /\b(bitcoin|crypto|saham|stock price)\b/i,
];

export function detectLang(query: string): Lang | 'unknown' {
  const q = query.toLowerCase();
  const idHits = (q.match(/\b(apa|apakah|berapa|siapa|bagaimana|yang|dan|untuk|magang|proyek|hubungi|kontak|keahlian|pengalaman|dihemat|otomasi|saja|bisa|tolong)\b/g) ?? []).length;
  const enHits = (q.match(/\b(what|which|who|how|when|where|the|and|for|about|project|projects|contact|internship|skills|experience|saved|please|tell)\b/g) ?? []).length;
  if (enHits === 0 && idHits === 0) return 'unknown';
  return enHits > idHits ? 'en' : 'id';
}

function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+.#]+/g, ' ')
    .trim();
}

export function tokenize(s: string): string[] {
  return fold(s)
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t));
}

function expand(tokens: string[]): string[] {
  const out = new Set(tokens);
  for (const t of tokens) {
    for (const syn of SYNONYMS[t] ?? []) out.add(syn);
  }
  return [...out];
}

function detectIntent(query: string): { intent: string; group?: ListGroup } | null {
  for (const row of INTENT_PATTERNS) {
    if (row.re.test(query)) return { intent: row.intent, group: row.group };
  }
  return null;
}

interface DocStats {
  df: Map<string, number>;
  avgLen: number;
  docs: { chunk: KnowledgeChunk; tf: Map<string, number>; len: number; hay: string }[];
}

function buildStats(index: KnowledgeIndex): DocStats {
  const df = new Map<string, number>();
  const docs = index.chunks.map((chunk) => {
    const hay = fold(
      [
        chunk.title.id,
        chunk.title.en,
        chunk.text.id,
        chunk.text.en,
        chunk.keywords.join(' '),
        chunk.intents.join(' '),
      ].join(' '),
    );
    const tokens = tokenize(hay);
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    for (const t of tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
    return { chunk, tf, len: tokens.length || 1, hay };
  });
  const avgLen = docs.reduce((s, d) => s + d.len, 0) / Math.max(docs.length, 1);
  return { df, avgLen, docs };
}

const statsCache = new WeakMap<KnowledgeIndex, DocStats>();

function statsFor(index: KnowledgeIndex): DocStats {
  let s = statsCache.get(index);
  if (!s) {
    s = buildStats(index);
    statsCache.set(index, s);
  }
  return s;
}

function bm25(tf: number, df: number, n: number, len: number, avgLen: number): number {
  const k1 = 1.4;
  const b = 0.72;
  const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
  return idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (len / avgLen))));
}

interface Scored {
  chunk: KnowledgeChunk;
  score: number;
  overlap: string[];
}

function scoreChunks(index: KnowledgeIndex, query: string, intent: string | null): Scored[] {
  const stats = statsFor(index);
  const qTokens = expand(tokenize(query));
  const n = stats.docs.length;
  const qFold = fold(query);

  return stats.docs
    .map((doc) => {
      let score = 0;
      const overlap: string[] = [];
      for (const t of qTokens) {
        const tf = doc.tf.get(t) ?? 0;
        if (tf > 0) {
          overlap.push(t);
          score += bm25(tf, stats.df.get(t) ?? 0, n, doc.len, stats.avgLen);
        }
      }
      if (intent && doc.chunk.intents.includes(intent)) score += 2.4;
      for (const kw of doc.chunk.keywords) {
        const k = fold(kw);
        if (k.length > 3 && qFold.includes(k)) score += 3.2;
      }
      if (qFold.includes(fold(doc.chunk.title.id)) || qFold.includes(fold(doc.chunk.title.en))) {
        score += 4;
      }
      return { chunk: doc.chunk, score, overlap };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

function distinctiveOverlap(query: string, scored: Scored[]): string[] {
  const q = tokenize(query).filter((t) => !GENERIC.has(t));
  const bag = new Set(scored.slice(0, 8).flatMap((s) => s.overlap));
  return q.filter((t) => bag.has(t) || [...bag].some((b) => b.includes(t) || t.includes(b)));
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
}

function pickSnippet(text: string, query: string, maxSentences = 2): string {
  const sentences = splitSentences(text);
  if (sentences.length === 0) return text.slice(0, 280);
  const q = new Set(expand(tokenize(query)));
  const ranked = sentences
    .map((s, i) => {
      const toks = tokenize(s);
      const hit = toks.filter((t) => q.has(t)).length;
      return { s, i, hit };
    })
    .sort((a, b) => b.hit - a.hit || a.i - b.i);
  const chosen = ranked
    .slice(0, maxSentences)
    .sort((a, b) => a.i - b.i)
    .map((r) => r.s);
  return chosen.join(' ');
}

function absoluteSourceUrl(href: string): string {
  if (/^https?:/i.test(href)) return href;
  const hash = href.startsWith('#') ? href : `#${href}`;
  return `https://agungtrimahmudi.site/${hash}`;
}

function passagesFromChunks(chunks: KnowledgeChunk[], lang: Lang): RetrievedPassage[] {
  const seen = new Set<string>();
  const out: RetrievedPassage[] = [];
  for (const chunk of chunks) {
    if (seen.has(chunk.href)) continue;
    seen.add(chunk.href);
    out.push({
      title: chunk.sourceLabel[lang] || chunk.title[lang],
      url: absoluteSourceUrl(chunk.href),
      text: (chunk.lead[lang] || chunk.text[lang]).slice(0, 1200),
    });
    if (out.length >= 8) break;
  }
  return out;
}

function uniqueSources(chunks: KnowledgeChunk[], lang: Lang): SourceRef[] {
  const seen = new Set<string>();
  const out: SourceRef[] = [];
  for (const c of chunks) {
    if (seen.has(c.href)) continue;
    seen.add(c.href);
    out.push({ href: c.href, label: c.sourceLabel[lang] });
  }
  return out;
}

function decline(lang: Lang): AnswerResult {
  const text =
    lang === 'en'
      ? 'That information is not in this portfolio, so I cannot answer it. I only use the case studies, experience, skills, certifications, and contact details published on this site. You can reach Agung directly via email, WhatsApp, LinkedIn, or the contact form.'
      : 'Informasi itu tidak ada di konten portofolio ini, jadi saya tidak bisa menjawabnya. Saya hanya memakai studi kasus, pengalaman, keahlian, sertifikasi, dan kontak yang tertulis di situs ini. Silakan hubungi Agung langsung melalui email, WhatsApp, LinkedIn, atau formulir kontak.';
  return {
    declined: true,
    lang,
    text,
    sources: [{ href: '#contact', label: lang === 'en' ? 'Contact' : 'Kontak' }],
    passages: [],
    contact: CONTACT,
  };
}

function listAnswer(
  lang: Lang,
  intro: string,
  items: KnowledgeChunk[],
): { text: string; sources: SourceRef[] } {
  const lines = items.map((c) => `• ${c.lead[lang]}`);
  return {
    text: `${intro}\n\n${lines.join('\n')}`,
    sources: uniqueSources(items, lang),
  };
}

function pickList(index: KnowledgeIndex, group: ListGroup, scored: Scored[]): KnowledgeChunk[] {
  const fromGroup = index.chunks.filter((c) => c.listGroup === group);
  if (group === 'timesaved') {
    const preferred = index.chunks.filter(
      (c) =>
        (c.kind === 'project' && c.intents.includes('timesaved') && !/-\d+$/.test(c.id)) ||
        c.kind === 'stat' ||
        (c.kind === 'experience' && c.intents.includes('timesaved')),
    );
    const ranked = preferred
      .map((c) => ({ c, score: scored.find((s) => s.chunk.id === c.id)?.score ?? 0 }))
      .sort((a, b) => b.score - a.score);
    return ranked.map((r) => r.c);
  }
  if (group === 'automation') {
    return index.chunks
      .filter((c) => c.kind === 'project' && c.intents.includes('automation') && !/-\d+$/.test(c.id))
      .slice(0, 8);
  }
  if (group === 'projects') {
    return index.chunks.filter((c) => c.kind === 'project' && !/-\d+$/.test(c.id)).slice(0, 12);
  }
  if (group === 'repos') {
    return index.chunks.filter((c) => c.listGroup === 'repos');
  }
  if (group === 'services') {
    return index.chunks.filter((c) => c.kind === 'service' && c.id.startsWith('service-'));
  }
  if (group === 'skills') {
    const skillStops = new Set([
      'keahlian', 'skill', 'skills', 'teknologi', 'stack', 'kompetensi', 'tools', 'tool',
    ]);
    const matched = fromGroup.filter((c) =>
      scored.some(
        (s) => s.chunk.id === c.id && s.overlap.some((t) => !skillStops.has(t) && t.length > 2),
      ),
    );
    return matched.length > 0 && matched.length < fromGroup.length ? matched : fromGroup;
  }
  return fromGroup;
}

function focusedProject(index: KnowledgeIndex, query: string): KnowledgeChunk | null {
  const q = fold(query);
  const qTokens = new Set(q.split(/\s+/).filter(Boolean));
  const repos = index.chunks.filter((c) => c.listGroup === 'repos');
  const repoHits = repos.filter((r) => {
    const name = fold(r.title.en);
    const dashed = fold(r.title.en.replace(/-/g, ' '));
    return name.length >= 5 && (q.includes(name) || q.includes(dashed));
  });
  if (repoHits.length === 1) return repoHits[0];

  const projects = index.chunks.filter((c) => c.kind === 'project' && !/-\d+$/.test(c.id));
  const hits = projects.filter((p) => {
    const words = fold(`${p.title.id} ${p.title.en} ${p.keywords.join(' ')}`)
      .split(/\s+/)
      .filter((w) => w.length >= 5 && !GENERIC.has(w) && !STOP.has(w) && w !== 'github');
    return words.some((w) => qTokens.has(w));
  });
  return hits.length === 1 ? hits[0] : null;
}

/** General profile passages so the AI can still answer when local search finds nothing. */
export function profilePassages(index: KnowledgeIndex, lang: Lang): RetrievedPassage[] {
  const order: KnowledgeChunk['kind'][] = ['profile', 'about', 'experience', 'project', 'skill', 'contact'];
  const picked: KnowledgeChunk[] = [];
  for (const kind of order) {
    const chunk = index.chunks.find((c) => c.kind === kind && !picked.includes(c));
    if (chunk) picked.push(chunk);
  }
  return passagesFromChunks(picked, lang);
}

export function answerQuestion(index: KnowledgeIndex, query: string, uiLang: Lang = 'id'): AnswerResult {
  const trimmed = query.trim();
  const detected = detectLang(trimmed);
  const lang: Lang = detected === 'unknown' ? uiLang : detected;
  if (trimmed.length < 2) return decline(lang);

  if (OUT_OF_SCOPE.some((re) => re.test(trimmed))) {
    return decline(lang);
  }

  const intentHit = detectIntent(trimmed);
  const scored = scoreChunks(index, trimmed, intentHit?.intent ?? null);
  const focused = focusedProject(index, trimmed);
  const distinctive = distinctiveOverlap(trimmed, scored);
  const top = scored[0];

  const siteDirected =
    /\b(agung|kamu|anda|you|portofolio|portfolio|situs|proyek|magang|kontak|hubungi)\b/i.test(trimmed);

  if (!top || (top.score < 1.15 && distinctive.length === 0 && !intentHit)) {
    return decline(lang);
  }
  if (distinctive.length === 0 && !intentHit && !siteDirected) {
    return decline(lang);
  }
  if (distinctive.length === 0 && intentHit && !siteDirected && top.score < 2.2) {
    return decline(lang);
  }

  // Named-entity questions whose distinctive tokens are absent from the corpus.
  const qDistinct = tokenize(trimmed).filter((t) => !GENERIC.has(t));
  if (qDistinct.length >= 2 && distinctive.length === 0 && !intentHit) {
    return decline(lang);
  }

  if (intentHit?.group === 'contact') {
    const contact = index.chunks.find((c) => c.id === 'contact-main');
    if (!contact) return decline(lang);
    return {
      declined: false,
      lang,
      text: contact.lead[lang],
      sources: uniqueSources([contact], lang),
      passages: passagesFromChunks([contact], lang),
      contact: CONTACT,
    };
  }

  const asksRepoList =
    intentHit?.group === 'repos' && /\b(apa saja|semua|daftar|list|which|what)\b/i.test(trimmed);

  if (
    focused &&
    !asksRepoList &&
    (!intentHit?.group ||
      intentHit.group === 'projects' ||
      intentHit.group === 'automation' ||
      intentHit.group === 'timesaved' ||
      intentHit.group === 'repos')
  ) {
    const extra =
      focused.kind === 'repo'
        ? index.chunks
            .filter((c) => c.kind === 'repo' && c.id.startsWith(`repo-${focused.title.en}-readme`))
            .slice(0, 2)
        : [];
    const used = [focused, ...extra];
    const body = used
      .map((c) => `${c.title[lang]}\n${c.kind === 'repo' ? c.lead[lang] : c.lead[lang]}`)
      .join('\n\n');
    return {
      declined: false,
      lang,
      text:
        (lang === 'en' ? 'Based on the portfolio and GitHub sources:\n\n' : 'Berdasarkan portofolio dan sumber GitHub:\n\n') +
        body,
      sources: uniqueSources(used, lang),
      passages: passagesFromChunks(used, lang),
      contact: CONTACT,
    };
  }

  if (intentHit?.group && ['internships', 'certs', 'skills', 'timesaved', 'automation', 'projects', 'repos', 'services'].includes(intentHit.group)) {
    // If the query also names a specific project, prefer the focused answer.
    const namedProject = scored.find(
      (s) => s.chunk.kind === 'project' && s.score >= 6 && s.overlap.length >= 2,
    );
    const asksList =
      /\b(apa saja|semua|daftar|list|which|what projects|proyek otomasi)\b/i.test(trimmed) ||
      intentHit.group !== 'projects';

    if (!(namedProject && intentHit.group === 'projects' && !asksList)) {
      const items = pickList(index, intentHit.group, scored);
      if (items.length > 0) {
        const intros: Record<string, LocalizedIntro> = {
          internships: {
            id: 'Pengalaman magang yang tercatat di portofolio:',
            en: 'Internships recorded on this portfolio:',
          },
          certs: {
            id: 'Sertifikasi yang tercantum di situs:',
            en: 'Certifications listed on the site:',
          },
          skills: {
            id: 'Keahlian yang dipetakan di bagian kompetensi:',
            en: 'Skills mapped in the competence section:',
          },
          timesaved: {
            id: 'Angka penghematan waktu yang tertulis di portofolio (bukan perkiraan baru):',
            en: 'Time-saved figures written on the portfolio (not new estimates):',
          },
          automation: {
            id: 'Proyek otomasi yang didokumentasikan di portofolio:',
            en: 'Automation projects documented on the portfolio:',
          },
          projects: {
            id: 'Proyek yang memiliki studi kasus di situs ini:',
            en: 'Projects with case studies on this site:',
          },
          repos: {
            id: 'Repositori publik GitHub yang masuk indeks (tanpa fork/arsip):',
            en: 'Public GitHub repositories included in the index (forks and archived repos omitted):',
          },
          services: {
            id: 'Layanan yang tercantum di situs, masing-masing berangkat dari sistem yang sudah dibangun:',
            en: 'Services listed on the site, each grounded in a system already built:',
          },
        };
        const intro = intros[intentHit.group]?.[lang] ?? (lang === 'en' ? 'From the portfolio:' : 'Menurut portofolio:');
        const listed = listAnswer(lang, intro, items);
        return {
          declined: false,
          lang,
          text: listed.text,
          sources: listed.sources,
          passages: passagesFromChunks(items, lang),
          contact: CONTACT,
        };
      }
    }
  }

  const topChunks: KnowledgeChunk[] = [];
  const seenHref = new Set<string>();
  for (const row of scored) {
    if (row.score < Math.max(1.4, top.score * 0.62)) continue;
    if (seenHref.has(row.chunk.href) && row.chunk.kind === 'project') continue;
    seenHref.add(row.chunk.href);
    topChunks.push(row.chunk);
    if (topChunks.length >= 3) break;
  }
  if (topChunks.length === 0) topChunks.push(top.chunk);
  if (top.chunk.kind === 'project' && top.score >= (scored[1]?.score ?? 0) * 1.28) {
    topChunks.length = 0;
    topChunks.push(top.chunk.kind === 'project' && /-\d+$/.test(top.chunk.id)
      ? index.chunks.find((c) => c.id === top.chunk.id.replace(/-\d+$/, '')) ?? top.chunk
      : top.chunk);
  }

  const blocks = topChunks.map((c) => {
    const snippet =
      c.kind === 'contact' || c.kind === 'repo' ? c.lead[lang] : pickSnippet(c.text[lang], trimmed, 2);
    return `${c.title[lang]}\n${snippet}`;
  });

  const preface =
    lang === 'en'
      ? 'Based on the portfolio and GitHub sources:'
      : 'Berdasarkan portofolio dan sumber GitHub:';

  return {
    declined: false,
    lang,
    text: `${preface}\n\n${blocks.join('\n\n')}`,
    sources: uniqueSources(topChunks, lang),
    passages: passagesFromChunks(topChunks, lang),
    contact: CONTACT,
  };
}

type LocalizedIntro = { id: string; en: string };

export { CONTACT };
