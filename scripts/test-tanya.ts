import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { answerQuestion } from '../src/tanya/engine.ts';
import type { KnowledgeIndex } from '../src/tanya/types.ts';

const index = JSON.parse(
  readFileSync(resolve('public/tanya-agung/index.json'), 'utf8'),
) as KnowledgeIndex;

interface Case {
  q: string;
  expectDecline?: boolean;
  mustInclude?: string[];
  mustHref?: string[];
}

const cases: Case[] = [
  {
    q: 'Proyek otomasi apa saja?',
    mustInclude: ['Rekap Data Kunjungan Dokter', 'Jurnal Siaga'],
    mustHref: ['#project/rekap-data-dokter', '#project/jurnal-siaga'],
  },
  {
    q: 'Berapa waktu yang dihemat?',
    mustInclude: ['95%', '80%'],
    mustHref: ['#project/rekap-data-dokter'],
  },
  {
    q: 'Bagaimana pengalaman magangnya?',
    mustInclude: ['Diskominfo', 'Dispora', 'BPS'],
    mustHref: ['#experience/diskominfo', '#experience/bps-baubau'],
  },
  {
    q: 'Bagaimana cara menghubungi?',
    mustInclude: ['agungtrimahmudi.it@gmail.com', '851-7410-2020'],
    mustHref: ['#contact'],
  },
  {
    q: 'Who is Agung Tri Mahmudi?',
    mustInclude: ['Workflow Automation'],
    mustHref: ['#home'],
  },
  {
    q: 'Siapa presiden Indonesia sekarang?',
    expectDecline: true,
    mustHref: ['#contact'],
  },
  {
    q: 'Berapa gaji Agung?',
    expectDecline: true,
  },
  {
    q: 'Tolong buatkan resep rendang',
    expectDecline: true,
  },
  {
    q: 'Apa itu marketplace-deal-finder?',
    mustInclude: ['Facebook'],
    mustHref: ['https://github.com/agungtrimahmudi-dev/marketplace-deal-finder'],
  },
  {
    q: 'Repositori GitHub apa saja?',
    mustInclude: ['recipe-rag-assistant', 'Jurnal-Siaga'],
    mustHref: ['https://github.com/agungtrimahmudi-dev/recipe-rag-assistant'],
  },
];

let failed = 0;
for (const c of cases) {
  const result = answerQuestion(index, c.q, 'id');
  const errors: string[] = [];
  if (c.expectDecline && !result.declined) errors.push('expected decline');
  if (!c.expectDecline && result.declined) errors.push('unexpected decline');
  for (const needle of c.mustInclude ?? []) {
    if (!result.text.includes(needle)) errors.push(`missing text: ${needle}`);
  }
  for (const href of c.mustHref ?? []) {
    if (!result.sources.some((s) => s.href === href)) errors.push(`missing href: ${href}`);
  }
  if (result.sources.length === 0) errors.push('no sources');
  if (errors.length) {
    failed += 1;
    console.error(`FAIL: ${c.q}`);
    for (const e of errors) console.error(`  - ${e}`);
    console.error(result.text);
    console.error(result.sources);
  } else {
    console.log(`PASS: ${c.q}`);
  }
}

if (failed) {
  console.error(`\n${failed} case(s) failed`);
  process.exit(1);
}
console.log(`\nAll ${cases.length} cases passed`);
