/**
 * Builds the Tanya Agung knowledge index from src/data/profile.ts
 * plus public GitHub repositories.
 * Run: npm run build:knowledge
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CERTIFICATIONS,
  CONSTELLATIONS,
  PROFILE,
  PROJECTS,
  SERVICES,
  STATIONS,
  UI_COPY,
} from '../src/data/profile.ts';
import type { KnowledgeChunk, KnowledgeIndex } from '../src/tanya/types.ts';
import { fetchGithubChunks } from './github-knowledge.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = resolve(root, 'public/tanya-agung/index.json');

function loc(id: string, en: string) {
  return { id, en };
}

function chunk(partial: KnowledgeChunk): KnowledgeChunk {
  return partial;
}

const chunks: KnowledgeChunk[] = [];

chunks.push(
  chunk({
    id: 'profile-identity',
    kind: 'profile',
    href: '#home',
    sourceLabel: loc('Beranda', 'Home'),
    title: loc(PROFILE.name, PROFILE.name),
    lead: loc(
      `${PROFILE.name} adalah ${PROFILE.role.id} berbasis di ${PROFILE.location.id}.`,
      `${PROFILE.name} is a ${PROFILE.role.en} based in ${PROFILE.location.en}.`,
    ),
    text: loc(
      [
        `${PROFILE.name} (${PROFILE.shortName}) — ${PROFILE.role.id}.`,
        `Lokasi: ${PROFILE.location.id}.`,
        UI_COPY.id.hero.headline,
        UI_COPY.id.hero.sub,
        UI_COPY.id.hero.eyebrow,
        `GitHub: ${PROFILE.githubUrl}`,
        `LinkedIn: ${PROFILE.linkedinUrl}`,
      ].join(' '),
      [
        `${PROFILE.name} (${PROFILE.shortName}) — ${PROFILE.role.en}.`,
        `Location: ${PROFILE.location.en}.`,
        UI_COPY.en.hero.headline,
        UI_COPY.en.hero.sub,
        UI_COPY.en.hero.eyebrow,
        `GitHub: ${PROFILE.githubUrl}`,
        `LinkedIn: ${PROFILE.linkedinUrl}`,
      ].join(' '),
    ),
    keywords: [
      PROFILE.name,
      PROFILE.shortName,
      'siapa',
      'who',
      'profil',
      'profile',
      'role',
      'peran',
      'lokasi',
      'location',
      'baubau',
    ],
    intents: ['about', 'profile'],
  }),
);

chunks.push(
  chunk({
    id: 'about-profile',
    kind: 'about',
    href: '#about',
    sourceLabel: loc('Tentang', 'About'),
    title: loc(UI_COPY.id.about.title, UI_COPY.en.about.title),
    lead: loc(UI_COPY.id.about.p1, UI_COPY.en.about.p1),
    text: loc(
      [UI_COPY.id.about.p1, UI_COPY.id.about.p2, UI_COPY.id.about.p3].join(' '),
      [UI_COPY.en.about.p1, UI_COPY.en.about.p2, UI_COPY.en.about.p3].join(' '),
    ),
    keywords: ['tentang', 'about', 'pendekatan', 'approach', 'n8n', 'rag', 'llm', 'otomasi'],
    intents: ['about'],
  }),
);

for (const item of UI_COPY.id.about.hotspots) {
  const en = UI_COPY.en.about.hotspots.find((h) => h.id === item.id);
  if (!en) continue;
  chunks.push(
    chunk({
      id: `about-${item.id}`,
      kind: 'about',
      href: '#about',
      sourceLabel: loc('Tentang', 'About'),
      title: loc(item.title, en.title),
      lead: loc(item.body, en.body),
      text: loc(`${item.title}. ${item.body}`, `${en.title}. ${en.body}`),
      keywords: [item.label, en.label, item.title, en.title],
      intents: ['about'],
    }),
  );
}

chunks.push(
  chunk({
    id: 'stats-overview',
    kind: 'stat',
    href: '#overview',
    sourceLabel: loc('Ringkasan', 'Overview'),
    title: loc(UI_COPY.id.celestial.quote, UI_COPY.en.celestial.quote),
    lead: loc(
      `Ringkasan terukur: ${UI_COPY.id.hero.stat1Val} ${UI_COPY.id.hero.stat1Label} (${UI_COPY.id.celestial.stat1Sub}); ${UI_COPY.id.hero.stat2Val} ${UI_COPY.id.hero.stat2Label} (${UI_COPY.id.celestial.stat2Sub}); ${UI_COPY.id.hero.stat3Val} ${UI_COPY.id.hero.stat3Label}; ${UI_COPY.id.celestial.stat4Val} ${UI_COPY.id.celestial.stat4Label} (${UI_COPY.id.celestial.stat4Sub}); ${CERTIFICATIONS.length} kursus daring selesai (2026).`,
      `Measured overview: ${UI_COPY.en.hero.stat1Val} ${UI_COPY.en.hero.stat1Label} (${UI_COPY.en.celestial.stat1Sub}); ${UI_COPY.en.hero.stat2Val} ${UI_COPY.en.hero.stat2Label} (${UI_COPY.en.celestial.stat2Sub}); ${UI_COPY.en.hero.stat3Val} ${UI_COPY.en.hero.stat3Label}; ${UI_COPY.en.celestial.stat4Val} ${UI_COPY.en.celestial.stat4Label} (${UI_COPY.en.celestial.stat4Sub}); ${CERTIFICATIONS.length} online courses completed (2026).`,
    ),
    text: loc(
      [
        UI_COPY.id.celestial.quote,
        UI_COPY.id.celestial.sub,
        `${UI_COPY.id.hero.stat1Val} ${UI_COPY.id.hero.stat1Label} (${UI_COPY.id.celestial.stat1Sub}).`,
        `${UI_COPY.id.hero.stat2Val} ${UI_COPY.id.hero.stat2Label} (${UI_COPY.id.celestial.stat2Sub}).`,
        `${UI_COPY.id.hero.stat3Val} ${UI_COPY.id.hero.stat3Label} (${UI_COPY.id.celestial.stat3Sub}).`,
        `${UI_COPY.id.celestial.stat4Val} ${UI_COPY.id.celestial.stat4Label} (${UI_COPY.id.celestial.stat4Sub}).`,
        `${CERTIFICATIONS.length} kursus daring selesai (2026) dari Simplilearn & HP LIFE.`,
      ].join(' '),
      [
        UI_COPY.en.celestial.quote,
        UI_COPY.en.celestial.sub,
        `${UI_COPY.en.hero.stat1Val} ${UI_COPY.en.hero.stat1Label} (${UI_COPY.en.celestial.stat1Sub}).`,
        `${UI_COPY.en.hero.stat2Val} ${UI_COPY.en.hero.stat2Label} (${UI_COPY.en.celestial.stat2Sub}).`,
        `${UI_COPY.en.hero.stat3Val} ${UI_COPY.en.hero.stat3Label} (${UI_COPY.en.celestial.stat3Sub}).`,
        `${UI_COPY.en.celestial.stat4Val} ${UI_COPY.en.celestial.stat4Label} (${UI_COPY.en.celestial.stat4Sub}).`,
        `${CERTIFICATIONS.length} online courses completed (2026) from Simplilearn & HP LIFE.`,
      ].join(' '),
    ),
    keywords: ['hemat', 'dihemat', 'waktu', 'saved', 'statistik', 'metrics', '95', '80', 'jurnal', 'md5'],
    intents: ['timesaved', 'about'],
    listGroup: 'timesaved',
  }),
);

for (const station of STATIONS) {
  const isIntern = /magang/i.test(station.type.id) || /intern/i.test(station.type.en);
  chunks.push(
    chunk({
      id: `experience-${station.id}`,
      kind: 'experience',
      href: `#experience/${station.id}`,
      sourceLabel: loc(`Pengalaman · ${station.org}`, `Experience · ${station.org}`),
      title: loc(`${station.org} — ${station.role.id}`, `${station.org} — ${station.role.en}`),
      lead: loc(
        `${station.org} (${station.period}, ${station.type.id}): ${station.role.id}. ${station.summary.id}`,
        `${station.org} (${station.period}, ${station.type.en}): ${station.role.en}. ${station.summary.en}`,
      ),
      text: loc(
        [
          `${station.org}, ${station.location}, ${station.period}.`,
          `${station.type.id}: ${station.role.id}.`,
          station.summary.id,
          ...station.highlights.id,
        ].join(' '),
        [
          `${station.org}, ${station.location}, ${station.period}.`,
          `${station.type.en}: ${station.role.en}.`,
          station.summary.en,
          ...station.highlights.en,
        ].join(' '),
      ),
      keywords: [
        station.org,
        station.id,
        station.role.id,
        station.role.en,
        station.type.id,
        station.type.en,
        'pengalaman',
        'experience',
        'magang',
        'internship',
      ],
      intents: [
        ...(isIntern ? ['internship'] : []),
        'experience',
        ...(/jam|menit|waktu/i.test(station.highlights.id.join(' ')) ? ['timesaved'] : []),
      ],
      listGroup: isIntern
        ? 'internships'
        : /jam|menit|waktu/i.test(station.highlights.id.join(' '))
          ? 'timesaved'
          : undefined,
    }),
  );
}

chunks.push(
  chunk({
    id: 'education-main',
    kind: 'education',
    href: '#education',
    sourceLabel: loc('Pendidikan', 'Education'),
    title: loc(PROFILE.education.school, PROFILE.education.school),
    lead: loc(
      `${PROFILE.education.degree.id} dari ${PROFILE.education.school}. ${PROFILE.education.graduation.id}. IPK ${PROFILE.education.gpa}.`,
      `${PROFILE.education.degree.en} from ${PROFILE.education.school}. ${PROFILE.education.graduation.en}. GPA ${PROFILE.education.gpa}.`,
    ),
    text: loc(
      [
        PROFILE.education.school,
        PROFILE.education.degree.id,
        PROFILE.education.graduation.id,
        `IPK ${PROFILE.education.gpa}.`,
        PROFILE.education.details.id,
        ...PROFILE.education.highlights.id,
      ].join(' '),
      [
        PROFILE.education.school,
        PROFILE.education.degree.en,
        PROFILE.education.graduation.en,
        `GPA ${PROFILE.education.gpa}.`,
        PROFILE.education.details.en,
        ...PROFILE.education.highlights.en,
      ].join(' '),
    ),
    keywords: [
      'pendidikan',
      'education',
      'kuliah',
      'universitas',
      'ipk',
      'gpa',
      'lulus',
      'sarjana',
      PROFILE.education.school,
    ],
    intents: ['education'],
  }),
);

for (const cert of CERTIFICATIONS) {
  chunks.push(
    chunk({
      id: `cert-${cert.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      kind: 'cert',
      href: '#education',
      sourceLabel: loc('Sertifikasi', 'Certifications'),
      title: loc(cert.title, cert.title),
      lead: loc(
        `${cert.title} — ${cert.issuer} (${cert.year}), jalur ${cert.track.id}.`,
        `${cert.title} — ${cert.issuer} (${cert.year}), ${cert.track.en} track.`,
      ),
      text: loc(
        `Sertifikasi ${cert.title} dari ${cert.issuer} tahun ${cert.year}. Jalur: ${cert.track.id}.`,
        `Certification ${cert.title} from ${cert.issuer} in ${cert.year}. Track: ${cert.track.en}.`,
      ),
      keywords: [cert.title, cert.issuer, cert.year, cert.track.id, cert.track.en, 'sertifikasi', 'sertifikat', 'certification'],
      intents: ['certs'],
      listGroup: 'certs',
    }),
  );
}

for (const skill of CONSTELLATIONS) {
  chunks.push(
    chunk({
      id: `skill-${skill.id}`,
      kind: 'skill',
      href: `#skills/${skill.id}`,
      sourceLabel: loc(`Keahlian · ${skill.label.id}`, `Skills · ${skill.label.en}`),
      title: loc(skill.label.id, skill.label.en),
      lead: loc(
        `${skill.label.id} (${skill.group === 'core' ? UI_COPY.id.skills.coreTitle : UI_COPY.id.skills.usedTitle}): ${skill.skills.join(', ')}. ${skill.description.id}`,
        `${skill.label.en} (${skill.group === 'core' ? UI_COPY.en.skills.coreTitle : UI_COPY.en.skills.usedTitle}): ${skill.skills.join(', ')}. ${skill.description.en}`,
      ),
      text: loc(
        `${skill.label.id}. Kelompok: ${skill.group === 'core' ? UI_COPY.id.skills.coreTitle : UI_COPY.id.skills.usedTitle}. ${skill.description.id} Alat: ${skill.skills.join(', ')}.`,
        `${skill.label.en}. Group: ${skill.group === 'core' ? UI_COPY.en.skills.coreTitle : UI_COPY.en.skills.usedTitle}. ${skill.description.en} Tools: ${skill.skills.join(', ')}.`,
      ),
      keywords: [skill.id, skill.label.id, skill.label.en, ...skill.skills, 'keahlian', 'skill', 'teknologi'],
      intents: ['skills'],
      listGroup: 'skills',
    }),
  );
}

for (const project of PROJECTS) {
  const idCopy = project.copy.id;
  const enCopy = project.copy.en;
  const metricEn = project.metric.valueEn ?? project.metric.value;
  const isAutomation =
    project.category === 'workflow' ||
    project.tags.some((t) => /n8n|apps script|baileys|whatsapp/i.test(t));
  const hasTimeSave = /(hemat|dihemat|waktu|saved|time saved)/i.test(
    `${project.metric.value} ${project.metric.label.id} ${project.metric.label.en}`,
  ) || /(2 jam|30 menit|30 → 2|2 jam →)/i.test(`${project.metric.value} ${idCopy.hook}`);

  chunks.push(
    chunk({
      id: `project-${project.id}`,
      kind: 'project',
      href: `#project/${project.id}`,
      sourceLabel: loc(`Studi kasus · ${idCopy.title}`, `Case study · ${enCopy.title}`),
      title: loc(idCopy.title, enCopy.title),
      lead: loc(
        `${idCopy.title}: ${idCopy.hook} Metrik: ${project.metric.value} (${project.metric.label.id}).`,
        `${enCopy.title}: ${enCopy.hook} Metric: ${metricEn} (${project.metric.label.en}).`,
      ),
      text: loc(
        [
          idCopy.title,
          project.badge.id,
          idCopy.hook,
          `Metrik: ${project.metric.value} — ${project.metric.label.id}.`,
          `Teknologi: ${project.tags.join(', ')}.`,
          ...idCopy.sections.map((s) => `${s.h}: ${s.p}`),
          `GitHub: ${project.github}`,
        ].join(' '),
        [
          enCopy.title,
          project.badge.en,
          enCopy.hook,
          `Metric: ${metricEn} — ${project.metric.label.en}.`,
          `Tech: ${project.tags.join(', ')}.`,
          ...enCopy.sections.map((s) => `${s.h}: ${s.p}`),
          `GitHub: ${project.github}`,
        ].join(' '),
      ),
      keywords: [
        project.id,
        idCopy.title,
        enCopy.title,
        ...project.tags,
        project.metric.value,
        metricEn,
        project.category,
        'proyek',
        'project',
        'studi kasus',
      ],
      intents: [
        'projects',
        ...(isAutomation ? ['automation'] : []),
        ...(hasTimeSave ? ['timesaved'] : []),
      ],
      listGroup: hasTimeSave ? 'timesaved' : isAutomation ? 'automation' : 'projects',
    }),
  );

  for (const [i, section] of idCopy.sections.entries()) {
    const enSection = enCopy.sections[i];
    chunks.push(
      chunk({
        id: `project-${project.id}-${i}`,
        kind: 'project',
        href: `#project/${project.id}`,
        sourceLabel: loc(`Studi kasus · ${idCopy.title}`, `Case study · ${enCopy.title}`),
        title: loc(`${idCopy.title} — ${section.h}`, `${enCopy.title} — ${enSection?.h ?? section.h}`),
        lead: loc(section.p.replace(/\n+/g, ' '), (enSection?.p ?? section.p).replace(/\n+/g, ' ')),
        text: loc(
          `${idCopy.title}. ${section.h}: ${section.p}`,
          `${enCopy.title}. ${enSection?.h ?? section.h}: ${enSection?.p ?? section.p}`,
        ),
        keywords: [project.id, idCopy.title, enCopy.title, section.h, enSection?.h ?? '', ...project.tags],
        intents: ['projects', ...(isAutomation ? ['automation'] : []), ...(hasTimeSave ? ['timesaved'] : [])],
      }),
    );
  }
}

chunks.push(
  chunk({
    id: 'services-overview',
    kind: 'service',
    href: '#services',
    sourceLabel: loc('Layanan', 'Services'),
    title: loc(UI_COPY.id.services.title, UI_COPY.en.services.title),
    lead: loc(UI_COPY.id.services.sub, UI_COPY.en.services.sub),
    text: loc(
      [
        UI_COPY.id.services.kicker,
        UI_COPY.id.services.title,
        UI_COPY.id.services.sub,
        UI_COPY.id.services.cta,
        ...SERVICES.map((service) => `${service.title.id}: ${service.outcome.id}`),
      ].join(' '),
      [
        UI_COPY.en.services.kicker,
        UI_COPY.en.services.title,
        UI_COPY.en.services.sub,
        UI_COPY.en.services.cta,
        ...SERVICES.map((service) => `${service.title.en}: ${service.outcome.en}`),
      ].join(' '),
    ),
    keywords: [
      'layanan',
      'services',
      'service',
      'bisa bantu',
      'help with',
      'otomasi laporan',
      'bot',
      'rag',
      'n8n',
    ],
    intents: ['services', 'about'],
    listGroup: 'services',
  }),
);

for (const service of SERVICES) {
  const related = PROJECTS.find((project) => project.id === service.projectId);
  chunks.push(
    chunk({
      id: `service-${service.id}`,
      kind: 'service',
      href: '#services',
      sourceLabel: loc('Layanan', 'Services'),
      title: loc(service.title.id, service.title.en),
      lead: loc(
        `${service.title.id}: ${service.outcome.id}`,
        `${service.title.en}: ${service.outcome.en}`,
      ),
      text: loc(
        [
          `${service.title.id}. ${service.outcome.id}`,
          related ? `Studi kasus terkait: ${related.copy.id.title}.` : '',
          UI_COPY.id.services.cta,
        ]
          .filter(Boolean)
          .join(' '),
        [
          `${service.title.en}. ${service.outcome.en}`,
          related ? `Related case study: ${related.copy.en.title}.` : '',
          UI_COPY.en.services.cta,
        ]
          .filter(Boolean)
          .join(' '),
      ),
      keywords: [
        service.id,
        service.projectId,
        service.title.id,
        service.title.en,
        related?.copy.id.title ?? '',
        related?.copy.en.title ?? '',
        'layanan',
        'services',
      ].filter(Boolean),
      intents: ['services'],
      listGroup: 'services',
    }),
  );
}

chunks.push(
  chunk({
    id: 'contact-main',
    kind: 'contact',
    href: '#contact',
    sourceLabel: loc('Kontak', 'Contact'),
    title: loc('Cara menghubungi Agung', 'How to contact Agung'),
    lead: loc(
      `Hubungi Agung melalui email ${PROFILE.email}, WhatsApp ${PROFILE.whatsapp}, LinkedIn, GitHub @${PROFILE.githubUser}, atau formulir di bagian Kontak.`,
      `Contact Agung via email ${PROFILE.email}, WhatsApp ${PROFILE.whatsapp}, LinkedIn, GitHub @${PROFILE.githubUser}, or the form in the Contact section.`,
    ),
    text: loc(
      [
        UI_COPY.id.contact.headline,
        UI_COPY.id.contact.sub,
        `Email: ${PROFILE.email}.`,
        `WhatsApp: ${PROFILE.whatsapp} (${PROFILE.whatsappUrl}).`,
        `LinkedIn: ${PROFILE.linkedinUrl}.`,
        `GitHub: ${PROFILE.githubUrl}.`,
        'Formulir pesan tersedia di bagian Kontak situs ini.',
      ].join(' '),
      [
        UI_COPY.en.contact.headline,
        UI_COPY.en.contact.sub,
        `Email: ${PROFILE.email}.`,
        `WhatsApp: ${PROFILE.whatsapp} (${PROFILE.whatsappUrl}).`,
        `LinkedIn: ${PROFILE.linkedinUrl}.`,
        `GitHub: ${PROFILE.githubUrl}.`,
        'A message form is available in the Contact section of this site.',
      ].join(' '),
    ),
    keywords: [
      'kontak',
      'hubungi',
      'contact',
      'email',
      'whatsapp',
      'linkedin',
      'github',
      PROFILE.email,
      PROFILE.whatsapp,
    ],
    intents: ['contact'],
    listGroup: 'contact',
  }),
);

async function appendGithubChunks(): Promise<{ extra: KnowledgeChunk[]; repos: string[] }> {
  try {
    const fetched = await fetchGithubChunks();
    console.log(`Fetched ${fetched.repos.length} public GitHub repos (${fetched.chunks.length} chunks)`);
    return { extra: fetched.chunks, repos: fetched.repos };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (existsSync(outPath)) {
      const previous = JSON.parse(readFileSync(outPath, 'utf8')) as KnowledgeIndex;
      const reused = previous.chunks.filter((c) => c.kind === 'repo');
      if (reused.length > 0) {
        console.warn(`GitHub fetch failed (${message}); reusing ${reused.length} repo chunks from the previous index.`);
        return { extra: reused, repos: previous.githubRepos ?? [] };
      }
    }
    if (process.env.GITHUB_INDEX_REQUIRED === '1') {
      throw err;
    }
    console.warn(`GitHub fetch failed (${message}); building a site-only index.`);
    return { extra: [], repos: [] };
  }
}

const github = await appendGithubChunks();
chunks.push(...github.extra);

const index: KnowledgeIndex = {
  version: 1,
  generatedFrom: 'src/data/profile.ts + public GitHub repos',
  generatedAt: new Date().toISOString(),
  githubRepos: github.repos,
  chunks,
};

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, `${JSON.stringify(index)}\n`);
const bytes = Buffer.byteLength(JSON.stringify(index));
console.log(`Wrote ${chunks.length} chunks (${Math.round(bytes / 1024)} KB) to ${outPath}`);
