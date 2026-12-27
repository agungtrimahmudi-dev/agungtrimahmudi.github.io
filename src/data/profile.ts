export type Lang = 'id' | 'en';

export type ProjectCategory = 'all' | 'workflow' | 'ai' | 'data' | 'civic';

export interface ProjectSection {
  h: string;
  p: string;
}

export interface ProjectVisualSpec {
  type: 'image' | 'diagram';
  src?: string;
  diagramKey?:
    | 'novel-translation'
    | 'wa-archive'
    | 'wa-queue'
    | 'intake-form'
    | 'doc-generator'
    | 'skill-demand';
}

export interface ProjectItem {
  id: string;
  tier: 1 | 2;
  numeral: string;
  category: Exclude<ProjectCategory, 'all'>;
  github: string;
  badge: { id: string; en: string };
  metric: { value: string; valueEn?: string; label: { id: string; en: string } };
  tags: string[];
  visual: ProjectVisualSpec;
  copy: {
    id: { title: string; hook: string; sections: ProjectSection[] };
    en: { title: string; hook: string; sections: ProjectSection[] };
  };
}

export interface ServiceItem {
  id: string;
  projectId: string;
  title: { id: string; en: string };
  outcome: { id: string; en: string };
}

export interface StationItem {
  id: string;
  code: string;
  period: string;
  org: string;
  role: { id: string; en: string };
  type: { id: string; en: string };
  location: string;
  summary: { id: string; en: string };
  highlights: { id: string[]; en: string[] };
}

export interface ConstellationNode {
  id: string;
  label: { id: string; en: string };
  x: number; // % in SVG viewBox 0..100
  y: number;
  size: number;
  color: string;
  description: { id: string; en: string };
  skills: string[];
  connections: string[];
  group: 'core' | 'used';
}

export interface CertItem {
  title: string;
  issuer: string;
  year: string;
  track: { id: string; en: string };
}

export const PROFILE = {
  name: 'Agung Tri Mahmudi',
  shortName: 'Agung',
  githubUser: 'agungtrimahmudi-dev',
  githubUrl: 'https://github.com/agungtrimahmudi-dev',
  linkedinUrl: 'https://www.linkedin.com/in/agung-tri-mahmudi/',
  email: 'agungtrimahmudi.it@gmail.com',
  whatsapp: '+62 851-7410-2020',
  whatsappUrl: 'https://wa.me/6285174102020',
  formspreeUrl: 'https://formspree.io/f/mgognopa',
  location: { id: 'Baubau, Sulawesi Tenggara', en: 'Baubau, Southeast Sulawesi' },
  role: {
    id: 'Workflow Automation & AI Integration Engineer',
    en: 'Workflow Automation & AI Integration Engineer',
  },
  education: {
    school: 'Universitas Dayanu Ikhsanuddin',
    degree: {
      id: 'Sarjana Teknik Informatika (S.Kom)',
      en: 'Bachelor of Informatics Engineering',
    },
    graduation: { id: 'Lulus 18 Juni 2026', en: 'Graduated June 18, 2026' },
    gpa: '3.56 / 4.00',
    details: {
      id: 'Fokus membangun fondasi pemrograman, basis data, struktur data, dan sistem informasi — lalu membawa disiplin tersebut ke otomasi workflow nyata dan integrasi AI yang dapat dirawat.',
      en: 'Built core foundations in programming, databases, data structures, and information systems — then carried that discipline into practical workflow automation and maintainable AI integration.',
    },
    highlights: {
      id: [
        'Proyek akhir & eksperimen mandiri di jalur otomasi workflow, bot, dan RAG',
        'Magang di Diskominfo Baubau (2023), Dispora Baubau (2024–2025), dan BPS Kota Baubau (2026)',
        'Dasar kuat pada Python, JavaScript, SQL/MySQL, serta sistem dokumentasi teknis',
      ],
      en: [
        'Independent systems & final projects focused on workflow automation, bots, and RAG',
        'Internships at Diskominfo Baubau (2023), Dispora Baubau (2024–2025), and BPS Kota Baubau (2026)',
        'Grounded foundations in Python, JavaScript, SQL/MySQL, and technical documentation',
      ],
    },
  },
};

export const STATIONS: StationItem[] = [
  {
    id: 'diskominfo',
    code: 'ST-01',
    period: 'Agu – Okt 2023',
    org: 'Diskominfo Baubau',
    role: { id: 'Administrasi & IT Support', en: 'Administration & IT Support' },
    type: { id: 'Magang', en: 'Internship' },
    location: 'Baubau',
    summary: {
      id: 'Mendukung operasional harian dinas komunikasi dan informatika melalui verifikasi data, dokumentasi, dan koordinasi antar tim internal.',
      en: 'Supported daily operations at the municipal communications and informatics office through data verification, documentation, and internal team coordination.',
    },
    highlights: {
      id: [
        'Verifikasi dan perapian data administrasi harian instansi',
        'Penyusunan dokumentasi kegiatan dan penjadwalan koordinasi internal',
        'Awal ketertarikan melihat berapa banyak langkah berulang yang bisa disederhanakan',
      ],
      en: [
        'Verified and cleaned daily administrative records for the agency',
        'Prepared activity documentation and coordinated internal schedules',
        'First spark noticing how many repetitive office steps could be streamlined',
      ],
    },
  },
  {
    id: 'dispora',
    code: 'ST-02',
    period: 'Nov 2024 – Jan 2025',
    org: 'Dispora Baubau',
    role: {
      id: 'Pengembangan Sistem Pendaftaran Digital',
      en: 'Digital Registration System Builder',
    },
    type: { id: 'Magang', en: 'Internship' },
    location: 'Baubau',
    summary: {
      id: 'Menggantikan alur pendaftaran event manual (kertas ke Excel) menggunakan AppSheet terintegrasi Google Sheets.',
      en: 'Replaced manual event registration (paper to Excel) with an AppSheet workflow integrated with Google Sheets.',
    },
    highlights: {
      id: [
        'Dipakai pada 3 dari 6 event resmi (tiga event awal masih berjalan manual)',
        'Waktu pengolahan data pendaftaran turun dari sekitar 2 jam menjadi < 10 menit',
        'Duplikasi entri dicegah sejak tahap input, bukan dibersihkan belakangan',
        'Tetap melayani pendaftaran daring sekaligus luring secara konsisten',
      ],
      en: [
        'Used on 3 of 6 official events (the first three still ran manually)',
        'Registration processing dropped from roughly 2 hours to under 10 minutes',
        'Duplicate entries were prevented at input time rather than cleaned afterward',
        'Supported both online and offline registration flows side by side',
      ],
    },
  },
  {
    id: 'real-automations',
    code: 'ST-03',
    period: 'Jul 2025 – Jun 2026',
    org: 'Otomasi Operasional Nyata',
    role: {
      id: 'Workflow Automation Builder (n8n & Google API)',
      en: 'Workflow Automation Builder (n8n & Google API)',
    },
    type: { id: 'Sistem Aktif', en: 'Live Systems' },
    location: 'Baubau',
    summary: {
      id: 'Membangun dan merawat alur laporan bulanan yang benar-benar dipakai rutin untuk mengurangi pekerjaan berulang.',
      en: 'Built and maintained monthly reporting workflows used routinely to remove repetitive manual work.',
    },
    highlights: {
      id: [
        'Jurnal Siaga (kebutuhan dinas SAR): berjalan lebih dari 1 tahun sejak Juli 2025, hemat ~80% waktu, tetap utuh melewati 2 kali perubahan template',
        'Rekap Data Dokter (dipakai staf administrasi RS sejak Juni 2026): 3 file Excel berbeda format menjadi laporan PDF dalam ~1 menit (dari ~2 jam)',
        'Lewat Google Docs lebih dulu sebelum PDF agar staf tetap bisa meninjau & menyunting',
      ],
      en: [
        'Jurnal Siaga (standby journal for SAR duty): running over 1 year since July 2025, ~80% time saved, survived 2 template changes untouched',
        'Doctor Visit Report (used by hospital admin staff since June 2026): merges 3 mismatched Excel files into a PDF report in ~1 minute (from ~2 hours)',
        'Routes through Google Docs before PDF so staff can review and adjust before sending',
      ],
    },
  },
  {
    id: 'systems-infra',
    code: 'ST-04',
    period: '2026',
    org: 'Self-Hosted Infra & Multi-System Pipelines',
    role: {
      id: 'Automation & AI Integration Engineer',
      en: 'Automation & AI Integration Engineer',
    },
    type: { id: 'Mandiri & Arsitektur', en: 'Independent & Systems' },
    location: 'Remote / Baubau',
    summary: {
      id: 'Mengoperasikan server Linux pribadi (AWS EC2, Docker, n8n self-hosted, Caddy) serta membangun pipeline Python, bot WhatsApp/Telegram, dan aplikasi full-stack.',
      en: 'Operating self-hosted Linux infrastructure (AWS EC2, Docker, n8n, Caddy) while shipping Python pipelines, WhatsApp/Telegram bots, and full-stack apps.',
    },
    highlights: {
      id: [
        'Bot arsip album foto WA kantor ke Google Drive dengan verifikasi MD5 & byte size dua kali',
        'Layanan antrean Supabase → WhatsApp yang mencegah loop ganda, phantom failure, & JID invalid',
        'Pipeline terjemahan novel end-to-end dengan QC-first gate, locked glossary, & Supabase RLS',
        'Asisten RAG 1.000 resep asli tanpa vector database terpisah — grounding ketat ke sumber',
      ],
      en: [
        'Office WhatsApp album archiver into Google Drive with double MD5 and byte-size checks',
        'Supabase-to-WhatsApp queue sender preventing duplicate loops, phantom failures, and invalid JIDs',
        'End-to-end novel translation pipeline with QC-first gating, locked glossaries, and Supabase RLS',
        '1,000-recipe RAG assistant built deliberately without a separate vector database',
      ],
    },
  },
  {
    id: 'bps-baubau',
    code: 'ST-05',
    period: '10 Agu 2026 – Sekarang',
    org: 'BPS Kota Baubau',
    role: {
      id: 'Asisten Pranata Komputer (MagangHub)',
      en: 'Assistant Computer Systems Officer (MagangHub)',
    },
    type: { id: 'Magang Aktif', en: 'Active Internship' },
    location: 'Baubau',
    summary: {
      id: 'Mengikuti program Magang Nasional Angkatan II Tahun 2026 pada bidang Infrastruktur TI BPS — mencakup layanan pengisian digital, penyiapan lingkungan server mandiri, dokumentasi sistem, dan dukungan jaringan kantor.',
      en: 'Participating in the 2026 National Internship Program (Cohort II) focusing on BPS IT Infrastructure — covering digital intake services, local server setup, system documentation, and office network support.',
    },
    highlights: {
      id: [
        'Mengembangkan alur layanan pengisian digital (SKD Digital) serta menyiapkan lingkungan server mandiri kantor (Docker, WSL, n8n, Gotenberg)',
        'Menyempurnakan tampilan seluler, fitur pencarian, dan pemilihan wilayah pada aplikasi penyisiran lapangan',
        'Menyusun dokumen rancang bangun sistem serta mendukung penginputan data dan penyiapan peta lapangan',
        'Melakukan pemeriksaan awal jaringan kantor (kabel, koneksi Wi-Fi, alur jaringan) dan konfigurasi akses OAuth Google antarlayanan',
      ],
      en: [
        'Built digital intake workflows (SKD Digital) and provisioned local office server tooling (Docker, WSL, n8n, Gotenberg)',
        'Refined mobile layout, search scoping, and region selection inside the field listing application',
        'Authored system design documentation and supported data entry and field map preparation',
        'Conducted initial office network checks (cabling, Wi-Fi, topology) and configured Google OAuth access across services',
      ],
    },
  },
];

export const CONSTELLATIONS: ConstellationNode[] = [
  {
    id: 'automation',
    label: { id: 'Otomasi & n8n', en: 'Automation & n8n' },
    x: 50,
    y: 34,
    size: 16,
    color: '#FFB36A',
    description: {
      id: 'Pusat dari hampir semua sistem yang saya bangun: menghubungkan aplikasi, menjadwalkan pipeline, dan mengganti langkah manual yang berulang.',
      en: 'The core of almost every system I build: connecting apps, scheduling pipelines, and replacing repetitive manual steps.',
    },
    skills: ['n8n (Self-Hosted & Cloud)', 'n8n Workflow SDK', 'Webhooks', 'Cron / Task Scheduler', 'Idempotent Design'],
    connections: ['ai', 'backend', 'bots', 'google'],
    group: 'core',
  },
  {
    id: 'ai',
    label: { id: 'AI, LLM & RAG', en: 'AI, LLM & RAG' },
    x: 24,
    y: 26,
    size: 13,
    color: '#F49BC0',
    description: {
      id: 'Menerapkan model bahasa yang ada secara terkontrol: prompt terstruktur, grounding RAG ke dokumen nyata, dan tahu kapan justru tidak memakai LLM.',
      en: 'Applying existing language models with discipline: structured prompts, grounded RAG over real sources, and knowing when not to use an LLM.',
    },
    skills: ['Gemini API', 'RAG (JSON Embeddings)', 'Prompt Engineering', 'QC-First LLM Gating', 'Glossary Enforcement'],
    connections: ['automation', 'data', 'backend'],
    group: 'core',
  },
  {
    id: 'backend',
    label: { id: 'Python & Backend', en: 'Python & Backend' },
    x: 74,
    y: 26,
    size: 13,
    color: '#65B9ED',
    description: {
      id: 'Skrip deterministik, API ringan, dan layanan backend yang mudah diuji secara offline sebelum dijalankan rutin.',
      en: 'Deterministic scripts, lightweight APIs, and backend services built to be testable offline before routine execution.',
    },
    skills: ['Python 3', 'pytest & Offline Fixtures', 'REST / OpenAPI', 'FastAPI', 'Node.js'],
    connections: ['automation', 'ai', 'infra', 'bots'],
    group: 'core',
  },
  {
    id: 'bots',
    label: { id: 'Bot & Messaging', en: 'Bots & Messaging' },
    x: 70,
    y: 62,
    size: 12,
    color: '#C5E8FF',
    description: {
      id: 'Menghadirkan otomasi langsung ke tempat tim bekerja setiap hari — WhatsApp dan Telegram — lengkap dengan antrean dan validasi.',
      en: 'Meeting people where they already work every day — WhatsApp and Telegram — backed by queues, pacing, and validation.',
    },
    skills: ['Telegram Bot API', 'WhatsApp (Baileys)', 'Outbox Queues', 'JID Normalisation', 'MD5 Media Verification'],
    connections: ['automation', 'backend', 'infra'],
    group: 'core',
  },
  {
    id: 'google',
    label: { id: 'Google & Apps Script', en: 'Google & Apps Script' },
    x: 34,
    y: 62,
    size: 12,
    color: '#FFD59E',
    description: {
      id: 'Membangun form layanan publik, viewer read-only, dan generator laporan di atas ekosistem Google yang sudah akrab bagi staf.',
      en: 'Building intake forms, read-only viewers, and report generators on top of Google tools teams already know.',
    },
    skills: ['Google Apps Script', 'Sheets & Drive API', 'Docs & Slides API', 'Gmail / SMTP', 'AppSheet'],
    connections: ['automation', 'data', 'web'],
    group: 'core',
  },
  {
    id: 'data',
    label: { id: 'Data & Dokumen', en: 'Data & Docs' },
    x: 13,
    y: 47,
    size: 11,
    color: '#9BE0FF',
    description: {
      id: 'Normalisasi Excel beda format, scraping multi-sumber, skor konsensus non-LLM, dan pembuatan DOCX/PDF deterministik.',
      en: 'Normalizing mismatched Excel inputs, multi-source scraping, non-LLM consensus scoring, and deterministic DOCX/PDF output.',
    },
    skills: ['ETL & Normalization', 'python-docx / PDF', 'YouTube Data API', 'Playwright / Scraping', 'YAML + Corpus Design'],
    connections: ['ai', 'google'],
    group: 'used',
  },
  {
    id: 'infra',
    label: { id: 'Infra & Database', en: 'Infra & Databases' },
    x: 87,
    y: 47,
    size: 11,
    color: '#B6A9FF',
    description: {
      id: 'Menjalankan stack produksi kecil yang stabil di VPS sendiri dengan kontrol akses berbasis database.',
      en: 'Running lean, reliable services on a self-hosted VPS with database-enforced access control.',
    },
    skills: ['Docker & Compose', 'AWS EC2 (Linux)', 'Caddy Reverse Proxy', 'Supabase (Postgres + RLS)', 'SQLite & MySQL'],
    connections: ['backend', 'bots', 'web'],
    group: 'used',
  },
  {
    id: 'web',
    label: { id: 'Web & Antarmuka', en: 'Web & Interfaces' },
    x: 52,
    y: 78,
    size: 11,
    color: '#F4F8FF',
    description: {
      id: 'Antarmuka modern untuk menampilkan hasil otomasi, katalog full-stack, dan pengalaman web interaktif.',
      en: 'Modern interfaces for surfacing automation output, full-stack catalogs, and interactive web experiences.',
    },
    skills: ['React & Next.js', 'TypeScript', 'Tailwind CSS', 'Three.js / GSAP', 'Git & GitHub Actions'],
    connections: ['google', 'infra', 'bots'],
    group: 'used',
  },
];

export const PROJECTS: ProjectItem[] = [
  /* ===================== CASE STUDIES (tier 1 = 3 headline systems) ===================== */
  {
    id: 'novel-translation-platform',
    tier: 2,
    numeral: 'IV',
    category: 'ai',
    github: 'https://github.com/agungtrimahmudi-dev/novel-translation-platform',
    badge: { id: 'Pipeline Full-Stack', en: 'Full-Stack Pipeline' },
    metric: { value: '~$0.29', label: { id: 'per novel 27 bab (terukur)', en: 'per 27-ch novel (measured)' } },
    tags: ['Python', 'Next.js 16', 'TypeScript', 'Supabase RLS', 'pg_cron', 'Gemini', 'GitHub Actions'],
    visual: { type: 'diagram', diagramKey: 'novel-translation' },
    copy: {
      id: {
        title: 'Fiction Logic — Pipeline Terjemahan Novel',
        hook: 'Pipeline 8 tahap yang mengubah fiksi domain publik menjadi situs baca berbahasa Indonesia dengan QC-first gate, glosarium terkunci, dan biaya terukur.',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Situs bacanya hanyalah permukaan. Bagian yang paling banyak menguras pemikiran teknik adalah pipeline di belakangnya: mencari judul domain publik (Project Gutenberg, Aozora Bunko, Wikisource), memecah bab, menilai kualitas, menerjemahkan dengan sadar-kuota, lalu menerbitkan hanya yang lulus.',
          },
          {
            h: 'Masalah',
            p: 'Jika terjemahan dan QC berebut kuota harian yang sama, menjalankan terjemahan lebih dulu akan menghabiskan seluruh kuota dan membuat bab menumpuk tanpa pernah terbit — tanpa error yang jelas. Selain itu, skrip dengan service role terlalu berisiko jika ada bug.',
          },
          {
            h: 'Solusi',
            p: 'Orkestrator Python stdlib (nol dependensi eksternal): scout → fetch (ETag + SHA256 dedup) → split → import (upsert idempotent) → qc → translate → promote → report.\n\nQC sengaja dijalankan lebih dulu sebelum translate. Autentikasi memakai akun biasa via GoTrue sehingga setiap panggilan tetap melewati Row Level Security Supabase. Glosarium dikunci manusia (check_glossary.py) dan bisa memblokir publish massal.',
          },
          {
            h: 'Hasil',
            p: 'Biaya diukur langsung dari log dan respons 429 API, bukan perkiraan: 1 bab 20.674 karakter menghabiskan ~6 request (~$0,0214 pada tier berbayar), dan novel 27 bab (~277 ribu karakter) butuh ~61 request (~$0,29 berbayar atau sekitar 4 hari di free tier). Dilengkapi --dry-run dan --fixture untuk uji aturan stop/resume tanpa jaringan.',
          },
        ],
      },
      en: {
        title: 'Fiction Logic — Novel Translation Pipeline',
        hook: 'An eight-stage pipeline turning public-domain fiction into an Indonesian reading site with QC-first gating, locked glossaries, and measured token cost.',
        sections: [
          {
            h: 'Introduction',
            p: 'The reading site is just the delivery surface. The real engineering sits behind it: scouting public-domain works (Project Gutenberg, Aozora Bunko, Wikisource), splitting chapters, running quality checks, translating under daily quota limits, and promoting only what passes.',
          },
          {
            h: 'Problem',
            p: 'When translation and QC share the same daily quota, translating first starves QC — chapters pile up unpublished without a clear error. Granting a service-role key to automation scripts also widens the blast radius of any bug.',
          },
          {
            h: 'Solution',
            p: 'A zero-dependency Python stdlib orchestrator: scout → fetch (ETag + SHA256 dedup) → split → import (idempotent upsert) → qc → translate → promote → report.\n\nQC runs before translation so yesterday’s drafts are judged first. Scripts sign in via GoTrue as regular roles under Supabase Row Level Security, and publishing stays locked at the SQL level until deliberately toggled.',
          },
          {
            h: 'Result',
            p: 'Measured directly from recorded runs and API 429 responses: one 20,674-character chapter takes ~6 requests (~$0.0214 paid), and a 27-chapter novel (~277k chars) takes ~61 requests (~$0.29 paid, or ~4 days on the free tier). Includes --dry-run and --fixture modes to exercise resume rules offline.',
          },
        ],
      },
    },
  },
  {
    id: 'rekap-data-dokter',
    tier: 1,
    numeral: 'I',
    category: 'workflow',
    github: 'https://github.com/agungtrimahmudi-dev/Rekap-Data-Dokter',
    badge: { id: 'Dipakai Rutin · RS', en: 'In Active Use · Hospital' },
    metric: { value: '2 jam → 1 mnt', valueEn: '2 hrs → 1 min', label: { id: 'hemat ~95% waktu', en: '~95% time saved' } },
    tags: ['n8n', 'Apps Script', 'Google Sheets', 'Google Docs', 'Drive API', 'Gmail API'],
    visual: { type: 'image', src: '/img/rekap-rs-workflow.png' },
    copy: {
      id: {
        title: 'Rekap Data Kunjungan Dokter',
        hook: 'Menggabungkan tiga file Excel berbeda format menjadi laporan PDF dalam sekitar satu menit, dari sebelumnya sekitar dua jam.',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Setiap akhir bulan, staf administrasi rumah sakit menyusun laporan kunjungan dokter. Yang menyita waktu bukan menulis laporannya, melainkan merapikan tiga file Excel mentah sebelum angkanya bisa dihitung — pekerjaan yang sering berujung lembur.',
          },
          {
            h: 'Masalah',
            p: 'Data datang dari Rawat Inap, Poli, dan ICU dengan format tanggal yang saling bertabrakan (DD/MM/YYYY vs MM/DD/YYYY, strip vs garis miring). Di data rawat inap, pasien masuk 2 Juni dan keluar 5 Juni tertulis satu baris, padahal laporan menuntutnya menjadi empat hari terpisah.',
          },
          {
            h: 'Solusi',
            p: 'Staf cukup membuka form Google Apps Script, mengunggah tiga file Excel, dan memilih bulan target. Workflow n8n menyeragamkan tanggal, memecah rentang rawat inap menjadi harian, mengelompokkan per dokter, menyusun ke Google Docs terlebih dahulu agar tetap bisa disunting, lalu mengonversinya ke PDF dan mengirim notifikasi email.',
          },
          {
            h: 'Hasil',
            p: 'Waktu kerja turun dari sekitar 2 jam menjadi ±1 menit (hemat ~95%). Kesalahan hitung manual nyaris tidak pernah terjadi lagi, dan staf tidak perlu lembur di akhir bulan. Dipakai rutin oleh staf administrasi sejak Juni 2026.',
          },
        ],
      },
      en: {
        title: 'Doctor Visit Report',
        hook: 'Merges three mismatched Excel files into a formatted PDF report in about one minute, down from roughly two hours.',
        sections: [
          {
            h: 'Introduction',
            p: 'Every month-end, hospital administrative staff compile the doctor visit report. The bottleneck was never writing the document — it was cleaning three raw Excel exports before anything could be counted.',
          },
          {
            h: 'Problem',
            p: 'Inpatient, Outpatient, and ICU sources disagreed on date formats (DD/MM/YYYY vs MM/DD/YYYY, dashes vs slashes). Worse, an inpatient stay from June 2 to June 5 sat on one row while the report required four separate daily entries.',
          },
          {
            h: 'Solution',
            p: 'Staff upload all three Excel files through a Google Apps Script form and pick the target month. An n8n pipeline normalizes dates, expands inpatient date ranges into individual days, groups by doctor, writes to Google Docs first so staff can adjust anything manually, then exports PDF and emails the result.',
          },
          {
            h: 'Result',
            p: 'Cut preparation time from ~2 hours to ~1 minute (~95% faster). Manual recount errors have all but disappeared, and month-end overtime dropped away. Used routinely by administrative staff since June 2026.',
          },
        ],
      },
    },
  },
  {
    id: 'jurnal-siaga',
    tier: 1,
    numeral: 'II',
    category: 'workflow',
    github: 'https://github.com/agungtrimahmudi-dev/Jurnal-Siaga',
    badge: { id: 'Aktif > 1 Tahun', en: 'Active > 1 Year' },
    metric: { value: '30 → 2 mnt', valueEn: '30 → 2 min', label: { id: 'hemat ~80% waktu', en: '~80% time saved' } },
    tags: ['n8n', 'Google Form', 'Sheets API', 'Drive API', 'SMTP Email', 'JavaScript'],
    visual: { type: 'image', src: '/img/jurnal-siaga.png' },
    copy: {
      id: {
        title: 'Jurnal Siaga Otomatis',
        hook: 'Menyederhanakan 30+ pilihan dropdown manual menjadi satu form — memangkas jurnal bulanan dari 30 menit menjadi 2 menit dan bertahan melewati dua pergantian template.',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Jurnal siaga bulanan mencatat jadwal shift sepanjang 30 hari. Isinya berulang dari bulan ke bulan, tetapi sebelumnya tetap disusun ulang satu per satu dengan tangan.',
          },
          {
            h: 'Masalah',
            p: 'Berkas lama berisi lebih dari 30 opsi dropdown. Pekerjaannya tidak menuntut keputusan baru, hanya ketelitian berulang selama 30 menit penuh setiap bulan.',
          },
          {
            h: 'Solusi',
            p: 'Setelah memetakan kombinasi shift dan hari, ternyata seluruhnya jatuh ke empat pola (Template A, B, C, dan D). Staf cukup mengisi satu Google Form (tanggal, bulan, shift awal); workflow n8n menyalin pola yang sesuai, menggabungkan seluruh sheet, dan mengirim PDF lewat email.',
          },
          {
            h: 'Hasil',
            p: 'Dipakai rutin sejak Juli 2025 untuk keperluan dinas (lebih dari satu tahun) dengan penghematan waktu ~80%. Ketika template administrasi berubah dua kali, logika inti tidak perlu diubah karena yang diotomatisasi adalah polanya, bukan tampilannya.',
          },
        ],
      },
      en: {
        title: 'Automated Standby Journal',
        hook: 'Replaces 30+ manual dropdown entries with a single form — cutting monthly journal generation from 30 minutes to 2 and surviving two template changes.',
        sections: [
          {
            h: 'Introduction',
            p: 'A monthly standby journal tracks 30 days of shift rotations. The schedule follows recurring cycles, yet it used to be rebuilt row by row every month.',
          },
          {
            h: 'Problem',
            p: 'The old sheet relied on over 30 dropdown options. It demanded no new judgment — just 30 minutes of repetitive precision every month.',
          },
          {
            h: 'Solution',
            p: 'Mapping every shift-and-day combination revealed four repeating patterns (Templates A, B, C, and D). One Google Form captures month and starting shift; n8n generates the matching sheets, merges them, and emails a ready-to-print PDF.',
          },
          {
            h: 'Result',
            p: 'Running routinely since July 2025 (over a year) with roughly 80% time saved. When the admin layout changed twice, the core workflow stayed intact because it automates the pattern rather than the formatting.',
          },
        ],
      },
    },
  },
  {
    id: 'wa-office-archive-bot',
    tier: 1,
    numeral: 'III',
    category: 'workflow',
    github: 'https://github.com/agungtrimahmudi-dev/wa-office-archive-bot',
    badge: { id: 'Bot & Reliability', en: 'Bot & Reliability' },
    metric: { value: '2× MD5', label: { id: 'verifikasi lokal & Drive', en: 'local & Drive checks' } },
    tags: ['Node.js', 'Baileys', 'WhatsApp', 'Google Drive API', 'MD5', 'Idempotent'],
    visual: { type: 'diagram', diagramKey: 'wa-archive' },
    copy: {
      id: {
        title: 'Office Media Archive Bot (WhatsApp → Drive)',
        hook: 'Mengubah album foto lapangan yang dikirim di grup WhatsApp menjadi arsip Google Drive terstruktur dengan verifikasi MD5 ganda.',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Bukti dokumentasi kegiatan lapangan sering menumpuk di grup WhatsApp dengan kode kategori di caption. Di akhir bulan, staf terpaksa menggulir riwayat chat untuk mencari dan menyalin foto satu per satu.',
          },
          {
            h: 'Masalah',
            p: 'Media di ponsel bisa hilang saat memori dibersihkan, album sering masuk terpotong atau terkirim ulang, dan satu ponsel pribadi berubah menjadi satu-satunya salinan bukti kegiatan kantor.',
          },
          {
            h: 'Solusi',
            p: 'Receiver WhatsApp memantau grup yang disetujui, membaca kode kategori (.HK, .VHTS, .SHPB, .SHP, .HPB), mengunduh media, memeriksa ukuran, MIME, dan MD5 lokal, lalu mengunggah ke struktur <Kategori>/<Bulan>/<Akun>/<Tanggal>_<caption>_<seq> secara idempotent. Setelah unggah, bot memverifikasi ulang MD5 & byte size dari Drive sebelum memberi reaksi konfirmasi.',
          },
          {
            h: 'Hasil',
            p: 'Album tanpa kode kategori tidak pernah ditebak — bot menahannya lalu mengutip foto tersebut untuk meminta kode yang benar. Pola ini dipublikasikan sebagai implementasi referensi bersih tanpa kredensial atau data asli.',
          },
        ],
      },
      en: {
        title: 'Office Media Archive Bot (WhatsApp → Drive)',
        hook: 'Turns photo albums posted in work WhatsApp groups into a structured Google Drive archive with double MD5 verification.',
        sections: [
          {
            h: 'Introduction',
            p: 'Field-activity photos routinely pile up in work WhatsApp groups tagged only with a short caption code. At reporting time, staff end up scrolling back through chat history to rescue evidence one album at a time.',
          },
          {
            h: 'Problem',
            p: 'WhatsApp clears media on the phone’s schedule, not the office’s. Albums arrive split across messages or re-sent, leaving a single phone as the only copy of last month’s records.',
          },
          {
            h: 'Solution',
            p: 'A dedicated receiver watches approved groups, parses category codes (.HK, .VHTS, .SHPB, .SHP, .HPB), validates MIME/size/MD5 locally, and uploads idempotently into <Category>/<Month>/<Account>/<Date>_<caption>_<seq>. It then re-checks MD5 and byte size against Drive before reacting and confirming.',
          },
          {
            h: 'Result',
            p: 'Uncoded albums are held instead of guessed — after a wait window, the bot quotes the photo and asks for the code. Published as a clean reference implementation with zero real data or secrets.',
          },
        ],
      },
    },
  },
  {
    id: 'whatsapp-queue-sender',
    tier: 2,
    numeral: 'V',
    category: 'workflow',
    github: 'https://github.com/agungtrimahmudi-dev/whatsapp-queue-sender',
    badge: { id: 'Backend Service', en: 'Backend Service' },
    metric: { value: '4 Bug', valueEn: '4 bugs', label: { id: 'kegagalan klasik ditangani', en: 'failure modes eliminated' } },
    tags: ['Node.js', 'Supabase', 'Baileys', 'WhatsApp', 'Queue Worker', 'Pacing'],
    visual: { type: 'diagram', diagramKey: 'wa-queue' },
    copy: {
      id: {
        title: 'WhatsApp Queue Sender (Supabase Outbox)',
        hook: 'Worker Node.js satu tujuan yang membaca antrean Supabase dan mengirim pesan WhatsApp tanpa loop ganda, kegagalan semu, atau JID rusak.',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Mengirim QR atau dokumen satu per satu ke daftar penerima sangat lambat — tetapi mengotomatiskannya secara naif justru memicu empat masalah klasik di produksi.',
          },
          {
            h: 'Masalah',
            p: 'Loop reconnect sering menciptakan polling ganda (pesan terkirim dua kali). Mengirim sebelum socket benar-benar terbuka membakar job menjadi failed permanen. Nomor lokal 08... ditolak sebagai JID tidak valid, dan kegagalan jaringan sementara tidak punya jalur pemulihan.',
          },
          {
            h: 'Solusi',
            p: 'Satu loop polling di top-level modul (bukan di handler reconnect). Job hanya diklaim saat status koneksi benar-benar open. Format 08... dinormalisasi ke 628... dan divalidasi sebelum dikirim. Flag --requeue mengembalikan baris failed sementara ke antrean, dengan pacing eksplisit SEND_DELAY_MS dan POLL_INTERVAL_MS.',
          },
          {
            h: 'Hasil',
            p: 'Dirancang ramping, mudah diaudit, dan bebas burst pengiriman. Dipublikasikan sebagai implementasi referensi bersih tanpa kredensial atau data penerima nyata.',
          },
        ],
      },
      en: {
        title: 'WhatsApp Queue Sender (Supabase Outbox)',
        hook: 'A single-purpose Node.js worker draining a Supabase outbox over WhatsApp without duplicate loops, phantom failures, or malformed JIDs.',
        sections: [
          {
            h: 'Introduction',
            p: 'Delivering individual QR codes or documents by hand is slow — yet naive automation routinely breaks in four predictable ways.',
          },
          {
            h: 'Problem',
            p: 'Reconnecting loops spawn duplicate pollers (double sends). Sending before the socket is open permanently fails valid jobs. Local 08... numbers form invalid JIDs, and transient outages leave rows stuck failed forever.',
          },
          {
            h: 'Solution',
            p: 'One polling loop lives at module top level so reconnects never double it. Rows are claimed strictly on an open socket, local numbers normalize to 628... before dispatch, --requeue recovers transient failures, and explicit SEND_DELAY_MS pacing prevents bursts.',
          },
          {
            h: 'Result',
            p: 'Lean, predictable, and easy to inspect. Published as a clean reference implementation with placeholder credentials and zero real message content.',
          },
        ],
      },
    },
  },
  {
    id: 'recipe-rag-assistant',
    tier: 2,
    numeral: 'VI',
    category: 'ai',
    github: 'https://github.com/agungtrimahmudi-dev/recipe-rag-assistant',
    badge: { id: 'Studi Kasus · Personal', en: 'Personal · RAG' },
    metric: { value: '1.000', valueEn: '1,000', label: { id: 'resep asli terindeks', en: 'indexed real recipes' } },
    tags: ['Python', 'FastAPI', 'Gemini API', 'Telegram API', 'Docker', 'JSON Embeddings'],
    visual: { type: 'image', src: '/img/recipe-rag.png' },
    copy: {
      id: {
        title: 'Asisten Resep RAG via Telegram',
        hook: 'Bot Telegram yang mencari jawaban dari 1.000 resep asli Cookpad Indonesia, lengkap dengan tautan sumber dan penolakan eksplisit jika tidak ada di koleksi.',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Pertanyaan seperti "punya tempe di rumah, enaknya dimasak apa?" butuh jawaban yang benar-benar membaca koleksi resep nyata, bukan model bahasa yang mengarang bahan.',
          },
          {
            h: 'Masalah',
            p: 'Saya ingin sistem RAG dari nol yang menjejakkan klaim ke dokumen asli, tetap nyaman diajak berbincang di Telegram, dan mau mengakui bila suatu bahan tidak tersedia di indeks.',
          },
          {
            h: 'Solusi',
            p: 'Tiga modul terpisah: prepare_dataset.py (menyaring 1.000 resep Cookpad Indonesia beserta URL aslinya), build_index.py (embedding Gemini disimpan ke JSON biasa — sengaja tanpa vector database terpisah — dan bisa dilanjutkan/resumable), serta ask.py / api.py untuk retrieval dan percakapan di Telegram.',
          },
          {
            h: 'Hasil',
            p: 'Aktif dipakai secara pribadi di Telegram. Pada uji nyata pertanyaan tempe, bot mengambil 8 resep paling relevan (skor kemiripan 0,72–0,73) beserta tautan Cookpad aslinya dan menjawab hanya dari konteks tersebut.',
          },
        ],
      },
      en: {
        title: 'Recipe RAG Assistant via Telegram',
        hook: 'A Telegram bot grounded in 1,000 real Indonesian recipes, citing original links and explicitly refusing when nothing matches.',
        sections: [
          {
            h: 'Introduction',
            p: '"What can I cook with the tempe in my kitchen?" works best when the bot reads an actual recipe collection instead of inventing plausible-sounding steps.',
          },
          {
            h: 'Problem',
            p: 'I wanted a RAG pipeline built from first principles that grounds every claim in source rows, feels conversational inside Telegram, and declines to guess outside its corpus.',
          },
          {
            h: 'Solution',
            p: 'Three separate modules: prepare_dataset.py samples 1,000 Cookpad Indonesia recipes keeping source URLs; build_index.py stores Gemini embeddings in plain JSON (deliberately no separate vector database) with resumable runs; ask.py / api.py power CLI checks and Telegram chat.',
          },
          {
            h: 'Result',
            p: 'Used personally on Telegram. Asking about tempe retrieves the 8 closest recipes (match scores 0.72–0.73) with original Cookpad links and answers strictly from those retrieved documents.',
          },
        ],
      },
    },
  },
  {
    id: 'laporan-hp-mingguan',
    tier: 2,
    numeral: 'VII',
    category: 'data',
    github: 'https://github.com/agungtrimahmudi-dev/laporan-hp-mingguan',
    badge: { id: 'Data Pipeline', en: 'Data Pipeline' },
    metric: { value: '238 → 50', label: { id: 'sumber → peringkat akhir', en: 'sources → final ranks' } },
    tags: ['Python', 'YouTube API', 'Google Sheets', 'Google Slides', 'Gmail API'],
    visual: { type: 'image', src: '/img/laporan-hp-mingguan.png' },
    copy: {
      id: {
        title: 'Laporan Mingguan Rekomendasi HP',
        hook: 'Pipeline Python 8 tahap yang menghitung konsensus rekomendasi smartphone per kelas harga dari ulasan YouTube & artikel — sengaja tanpa LLM di jalur penilaian.',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Mencari "HP terbaik di harga 3 jutaan" biasanya menghabiskan satu jam menonton ulasan yang masing-masing memakai kriteria berbeda. Yang dicari sebenarnya titik temu banyak reviewer.',
          },
          {
            h: 'Masalah',
            p: 'Karena rekomendasi bergeser tiap minggu, merangkumnya sekali tidak cukup. Mengandalkan LLM untuk memberi skor juga menyulitkan penelusuran balik angka ke sumber aslinya.',
          },
          {
            h: 'Solusi',
            p: 'Pipeline Python 8 tahap: kumpulkan ulasan YouTube dan artikel teknologi, ekstrak penyebutan perangkat, hitung skor konsensus deterministik (otoritas sumber × kesegaran × sinyal peringkat × kecocokan kelas harga), lalu susun Google Sheets dan deck PDF untuk dikirim otomatis tiap Minggu pagi.',
          },
          {
            h: 'Hasil',
            p: 'Pada run 2026-W30: 238 sumber terkumpul (174 video YouTube, 64 artikel web), menghasilkan 2.102 penyebutan perangkat yang disaring menjadi 50 peringkat akhir (10 HP × 5 kelas harga) lengkap dengan jejak sumber.',
          },
        ],
      },
      en: {
        title: 'Weekly Phone Consensus Report',
        hook: 'An eight-stage Python pipeline scoring smartphone consensus across YouTube reviews and articles — deliberately keeping LLMs out of the scoring path.',
        sections: [
          {
            h: 'Introduction',
            p: 'Answering "what is the best phone around 3 million rupiah?" usually eats an hour of conflicting reviews. The real signal is where multiple reviewers agree.',
          },
          {
            h: 'Problem',
            p: 'Because lineups shift weekly, a one-off lookup goes stale fast — and scoring with an LLM makes individual rankings hard to audit back to the original review.',
          },
          {
            h: 'Solution',
            p: 'An eight-stage Python pipeline collects YouTube reviews and tech articles, extracts device mentions, computes a deterministic consensus score (authority × recency × rank signal × price-class fit), and emails a Google Sheets recap plus PDF deck every Sunday.',
          },
          {
            h: 'Result',
            p: 'Run 2026-W30 collected 238 sources (174 videos, 64 articles), parsed 2,102 mentions, and produced 50 final rankings (10 phones × 5 price tiers) with full source traceability.',
          },
        ],
      },
    },
  },
  {
    id: 'novel-rekomendasi-harian',
    tier: 2,
    numeral: 'VIII',
    category: 'data',
    github: 'https://github.com/agungtrimahmudi-dev/novel-rekomendasi-harian',
    badge: { id: 'Terjadwal Harian', en: 'Daily Schedule' },
    metric: { value: '40 / hari', valueEn: '40 / day', label: { id: '±67 detik per eksekusi', en: '~67s per run' } },
    tags: ['n8n', 'Gemini 2.5 Flash', 'Google Sheets', 'Gmail API', 'Web Scraping'],
    visual: { type: 'image', src: '/img/novel-harian.png' },
    copy: {
      id: {
        title: 'Digest Novel Harian',
        hook: 'Workflow n8n terjadwal pukul 07:00 WITA yang mengambil daftar novel dari 4 situs peringkat, menyaring genre, menerjemahkan, dan melacak perubahan posisi setiap pagi.',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Membuka situs peringkat satu per satu setiap pagi sering berujung membaca daftar yang hampir sama dengan kemarin tanpa tahu judul mana yang benar-benar baru naik.',
          },
          {
            h: 'Masalah',
            p: 'Data tersebar di banyak situs berbahasa Inggris dengan campuran genre yang harus disaring manual setiap hari.',
          },
          {
            h: 'Solusi',
            p: 'Sebelum membangun, sebelas situs diperiksa terlebih dahulu — lima diblokir Cloudflare atau sudah mati sehingga disingkirkan. Workflow n8n menarik 4 sumber aktif (WTR Lab, Royal Road, NovelUpdates via proxy, MeioNovel), menerjemahkan ringkasan dengan Gemini 2.5 Flash, membandingkan riwayat di Google Sheets, lalu mengirim digest HTML.',
          },
          {
            h: 'Hasil',
            p: 'Berjalan otomatis tiap pagi (±67 detik per run) menghasilkan 40 judul tersaring genre lengkap dengan badge BARU, arah naik/turun peringkat, dan hitungan hari bertahan.',
          },
        ],
      },
      en: {
        title: 'Daily Novel Digest',
        hook: 'A scheduled 07:00 WITA n8n workflow fetching four ranking sites, filtering genres, translating summaries, and tracking daily rank movement.',
        sections: [
          {
            h: 'Introduction',
            p: 'Checking multiple ranking sites each morning often wastes time scanning nearly identical lists without spotting genuinely new entries.',
          },
          {
            h: 'Problem',
            p: 'Titles lived across separate English sites mixed with genres that required repeated manual filtering.',
          },
          {
            h: 'Solution',
            p: 'Eleven candidate sites were probed first — five were Cloudflare-blocked or dead and dropped early. The n8n workflow pulls four reachable sources, translates with Gemini 2.5 Flash, diffs against Google Sheets history, and emails an HTML digest.',
          },
          {
            h: 'Result',
            p: 'Runs daily in roughly 67 seconds, surfacing 40 filtered titles per morning with NEW badges, rank deltas, and days-on-chart counters.',
          },
        ],
      },
    },
  },

  /* ===================== SUPPORTING CASE STUDIES ===================== */
  {
    id: 'public-service-intake-form',
    tier: 2,
    numeral: 'IX',
    category: 'civic',
    github: 'https://github.com/agungtrimahmudi-dev/public-service-intake-form',
    badge: { id: 'Civic Tech · Apps Script', en: 'Civic Tech · Apps Script' },
    metric: { value: 'R1–R10', label: { id: 'satu sumber aturan', en: 'single rule source' } },
    tags: ['Apps Script', 'JavaScript', 'Google Sheets', 'Shared Rules'],
    visual: { type: 'diagram', diagramKey: 'intake-form' },
    copy: {
      id: {
        title: 'Public Service Intake Form',
        hook: 'Mengganti formulir kertas 4 halaman dengan aplikasi web Apps Script: satu definisi aturan kondisional R1–R10 di-compile ke browser sekaligus server.',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Formulir kertas memaksa warga membaca kode internal (misal pilihan 1, 2, 4, 8, 16 untuk bitmask) dan memaksa petugas mengetik ulang seluruh jawaban.',
          },
          {
            h: 'Masalah',
            p: 'Google Forms tidak mendukung tabel berulang atau logika tampil-sembunyi berbasis kombinasi jawaban ganda, sementara aturan duplikat di frontend & backend mudah melenceng.',
          },
          {
            h: 'Solusi',
            p: 'Sepuluh aturan kondisional (R1–R10) ditulis satu kali di shared/rules.js. Skrip build menyalin file yang sama persis ke bundle browser dan server. Kode numerik/bitmask disimpan rapi di Sheets tetapi tidak pernah ditampilkan ke responden.',
          },
          {
            h: 'Hasil',
            p: 'Validasi berjalan langsung di kolom input sebelum kirim, dan satu submit masuk terstruktur siap analisis. Dipublikasikan sebagai referensi bersih tanpa data responden asli.',
          },
        ],
      },
      en: {
        title: 'Public Service Intake Form',
        hook: 'Replaces a four-page paper survey with a Google Apps Script web app compiling one R1–R10 rule file into both browser and server.',
        sections: [
          {
            h: 'Introduction',
            p: 'Paper forms forced citizens to read internal coding (like 1, 2, 4, 8, 16 bitmask choices) and forced clerks to retype everything into spreadsheets.',
          },
          {
            h: 'Problem',
            p: 'Google Forms cannot render repeating tables or compound conditional blocks, and separate client/server rules inevitably drift apart.',
          },
          {
            h: 'Solution',
            p: 'Ten conditional rules (R1–R10) live once in shared/rules.js and are copied verbatim into both bundles at build time. Numeric bitmask codes stay in the sheet for analysis without ever reaching the respondent’s screen.',
          },
          {
            h: 'Result',
            p: 'Inline validation runs before submit and every entry lands clean and analysis-ready. Published as a clean reference implementation with placeholder metadata.',
          },
        ],
      },
    },
  },
  {
    id: 'document-generator',
    tier: 2,
    numeral: 'X',
    category: 'data',
    github: 'https://github.com/agungtrimahmudi-dev/document-generator',
    badge: { id: 'Doc Automation', en: 'Doc Automation' },
    metric: { value: 'YAML → PDF', label: { id: 'deterministik & teruji', en: 'deterministic & tested' } },
    tags: ['Python', 'DOCX', 'PDF', 'YAML', 'pytest'],
    visual: { type: 'diagram', diagramKey: 'doc-generator' },
    copy: {
      id: {
        title: 'Generator Dokumen Rancang Bangun (DRB)',
        hook: 'Pipeline deterministik yang mengolah profil YAML dan korpus terkurasi menjadi dokumen DOCX & PDF standar instansi (Permenkomdigi 6/2025 Pasal 9).',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Dokumen rancang bangun sistem memiliki struktur baku yang sering menyita waktu hanya karena format ulang dan salah salin antar versi.',
          },
          {
            h: 'Masalah',
            p: 'Menyerahkan isi dokumen teknis ke model bebas rawan mengarang fitur atau spesifikasi yang sebenarnya tidak ada di proyek.',
          },
          {
            h: 'Solusi',
            p: 'Generator memakai korpus terkurasi sebagai satu-satunya sumber isi, digabung profil administratif YAML dan skrip Python satu tanggung jawab. Dilengkapi pytest dan fixtures offline.',
          },
          {
            h: 'Hasil',
            p: 'Menghasilkan draft DOCX, manifest gambar, dan PDF final yang konsisten dengan standar format yang ditentukan serta bisa diverifikasi ulang.',
          },
        ],
      },
      en: {
        title: 'Design Document Generator (DRB)',
        hook: 'A deterministic Python pipeline transforming a YAML profile and curated corpus into styled DOCX and PDF documents aligned with Permenkomdigi 6/2025.',
        sections: [
          {
            h: 'Introduction',
            p: 'Formal government design documents require consistent formatting where manual copy-pasting easily introduces drift across revisions.',
          },
          {
            h: 'Problem',
            p: 'Free-form generation risks hallucinating features or architecture details that never existed in the actual project.',
          },
          {
            h: 'Solution',
            p: 'The curated corpus serves as the sole source of content, paired with a YAML project profile and single-responsibility Python tools guarded by offline pytest fixtures.',
          },
          {
            h: 'Result',
            p: 'Reliably emits DOCX drafts, image manifests, and final PDFs following the required institutional structure.',
          },
        ],
      },
    },
  },
  {
    id: 'chatbot-umkm-warung-sore',
    tier: 2,
    numeral: 'XI',
    category: 'ai',
    github: 'https://github.com/agungtrimahmudi-dev/chatbot-umkm-warung-sore',
    badge: { id: 'Studi Kasus · Bot', en: 'Case Study · Bot' },
    metric: { value: 'E2E', label: { id: 'teruji ujung ke ujung', en: 'verified end to end' } },
    tags: ['n8n', 'Telegram API', 'Gemini API', 'Google Sheets'],
    visual: { type: 'image', src: '/img/bot-umkm.png' },
    copy: {
      id: {
        title: 'AI Chatbot UMKM (Studi Kasus)',
        hook: 'Studi kasus bot Telegram untuk menjawab pertanyaan stok/harga, mencatat pesanan /order, menerima bukti transfer, dan mode admin via chat.',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Dibangun sebagai studi kasus memakai skenario usaha makanan milik teman di Kotamara — sejak awal untuk menguji seberapa jauh satu bot dapat mengambil alih pertanyaan berulang.',
          },
          {
            h: 'Masalah',
            p: 'Informasi menu & stok berada di spreadsheet sementara pertanyaan datang di chat, sehingga pemilik usaha harus selalu menjadi penghubung manual.',
          },
          {
            h: 'Solusi',
            p: 'Bot Telegram (dipilih karena API terbuka & gratis dibanding WA Business) terhubung langsung ke Google Sheets untuk cek stok/harga, validasi perintah /order, penerusan foto bukti bayar ke admin, dan CRUD stok via mode admin.',
          },
          {
            h: 'Hasil',
            p: 'Seluruh alur telah diuji ujung ke ujung, termasuk perbaikan bug webhook placeholder dan notifikasi admin yang terlalu dini. Namun sampai kini belum dipakai transaksi pelanggan sungguhan karena usaha berjalan offline — saya tampilkan apa adanya sebagai bukti kejujuran teknis.',
          },
        ],
      },
      en: {
        title: 'SME AI Chatbot (Case Study)',
        hook: 'A Telegram bot case study for menu queries, /order tracking with stock checks, payment-proof forwarding, and admin updates via chat.',
        sections: [
          {
            h: 'Introduction',
            p: 'Built as a practical case study modeled on a friend’s food business in Kotamara to test how much repetitive customer Q&A one bot can handle.',
          },
          {
            h: 'Problem',
            p: 'Prices and stock live inside spreadsheets while customer questions arrive in chat, keeping the owner tied to the phone as a manual bridge.',
          },
          {
            h: 'Solution',
            p: 'A Telegram bot (chosen for its open, free API) reads Google Sheets directly, validates /order stock, forwards payment proof photos to the admin, and supports admin CRUD commands.',
          },
          {
            h: 'Result',
            p: 'Verified end to end including fixing leftover webhook IDs and premature admin alerts. Not yet used for real customer transactions because the business operates offline — shown honestly as a case study.',
          },
        ],
      },
    },
  },
  {
    id: 'skill-demand-analysis',
    tier: 2,
    numeral: 'XII',
    category: 'civic',
    github: 'https://github.com/agungtrimahmudi-dev/skill-demand-analysis',
    badge: { id: 'Riset Data', en: 'Data Research' },
    metric: { value: '112', label: { id: 'lowongan dianalisis', en: 'job posts analyzed' } },
    tags: ['Python', 'Data Analysis', 'Markdown Reports', 'Skill Graph'],
    visual: { type: 'diagram', diagramKey: 'skill-demand' },
    copy: {
      id: {
        title: 'Analisis Mingguan Kebutuhan Skill Pasar Kerja',
        hook: 'Skrip Python yang menganalisis 112 lowongan LinkedIn (30 hari terakhir) untuk memetakan 30 skill teratas, korelasi antar-skill, dan prioritas gap belajar.',
        sections: [
          {
            h: 'Pendahuluan',
            p: 'Memilih teknologi yang dipelajari berdasarkan tren media sosial sering meleset. Saya ingin peta belajar yang berangkat dari permintaan lowongan kerja nyata.',
          },
          {
            h: 'Masalah',
            p: 'Membaca puluhan hingga ratusan lowongan automation/AI engineer secara manual menyulitkan melihat pola skill yang benar-benar sering muncul bersama.',
          },
          {
            h: 'Solusi',
            p: 'Skrip membaca hasil scrape 4 minggu terakhir, membandingkannya dengan daftar skill terverifikasi saya, menghitung frekuensi & co-occurrence, lalu menghasilkan 3 laporan: skill_gap_report.md, project_ideas.md, dan roadmap 12 minggu.',
          },
          {
            h: 'Hasil',
            p: 'Generate 2026-12-14 dari 112 lowongan menemukan kombinasi terkuat: Git (50,9%), Python (46,4%), Workflow (44,6%), Automation (44,6%), RAG (44,6%) — dengan CI/CD (31,2%) teridentifikasi sebagai satu-satunya gap prioritas tinggi.',
          },
        ],
      },
      en: {
        title: 'Weekly Job-Market Skill Demand Analysis',
        hook: 'A Python analyzer reviewing 112 LinkedIn postings (last 30 days) to surface top-30 skills, co-occurrence pairs, and priority learning gaps.',
        sections: [
          {
            h: 'Introduction',
            p: 'Picking what to learn from social hype misses the mark. I wanted a learning roadmap grounded in what job postings actually request.',
          },
          {
            h: 'Problem',
            p: 'Skimming dozens of automation and AI engineer listings by hand makes it hard to see which skills consistently cluster together.',
          },
          {
            h: 'Solution',
            p: 'The script compares four weeks of scraped postings against my verified skill inventory, computes frequencies and co-occurrence pairs, and outputs gap reports, project ideas, and a 12-week plan.',
          },
          {
            h: 'Result',
            p: 'Run 2026-12-14 across 112 listings highlighted Git (50.9%), Python (46.4%), Workflow (44.6%), Automation (44.6%), and RAG (44.6%) — isolating CI/CD (31.2%) as the top priority gap.',
          },
        ],
      },
    },
  },
];

export const SPOTLIGHT_PROJECT_IDS = [
  'rekap-data-dokter',
  'jurnal-siaga',
  'wa-office-archive-bot',
] as const;

export const SERVICES: ServiceItem[] = [
  {
    id: 'report-automation',
    projectId: 'rekap-data-dokter',
    title: {
      id: 'Otomasi laporan & dokumen',
      en: 'Report & document automation',
    },
    outcome: {
      id: 'Tiga file Excel berbeda format menjadi laporan PDF yang masih bisa ditinjau staf, dari sekitar 2 jam menjadi ±1 menit.',
      en: 'Three mismatched Excel files become a staff-reviewable PDF report in about 1 minute, down from roughly 2 hours.',
    },
  },
  {
    id: 'ops-bots',
    projectId: 'wa-office-archive-bot',
    title: {
      id: 'Bot WhatsApp/Telegram operasional',
      en: 'Operational WhatsApp/Telegram bots',
    },
    outcome: {
      id: 'Album foto grup WhatsApp masuk ke arsip Google Drive terstruktur, dengan verifikasi MD5 ganda sebelum dikonfirmasi.',
      en: 'WhatsApp group photo albums land in a structured Google Drive archive, with double MD5 checks before confirmation.',
    },
  },
  {
    id: 'ai-rag',
    projectId: 'recipe-rag-assistant',
    title: {
      id: 'Integrasi AI/RAG untuk data internal',
      en: 'AI/RAG integration for internal data',
    },
    outcome: {
      id: 'Jawaban merujuk koleksi sumber nyata dan menolak jika data tidak ada — dicontohkan pada 1.000 resep terindeks.',
      en: 'Answers cite a real source collection and decline when nothing matches — shown on 1,000 indexed recipes.',
    },
  },
  {
    id: 'n8n-self-hosted',
    projectId: 'jurnal-siaga',
    title: {
      id: 'Workflow n8n self-hosted',
      en: 'Self-hosted n8n workflows',
    },
    outcome: {
      id: 'Jurnal bulanan turun dari 30 menit menjadi 2 menit dan tetap berjalan lebih dari 1 tahun, termasuk setelah dua kali ganti template.',
      en: 'A monthly journal drops from 30 minutes to 2 and has run for over a year, including after two template changes.',
    },
  },
];

export const CERTIFICATIONS: CertItem[] = [
  {
    title: 'n8n: No Code AI Agent Builder',
    issuer: 'Simplilearn',
    year: '2026',
    track: { id: 'Otomasi & AI', en: 'Automation & AI' },
  },
  {
    title: 'Introduction to Prompt Engineering',
    issuer: 'Simplilearn',
    year: '2026',
    track: { id: 'LLM & Prompting', en: 'LLM & Prompting' },
  },
  {
    title: 'Critical Thinking in the Age of AI',
    issuer: 'HP LIFE',
    year: '2026',
    track: { id: 'Strategi AI', en: 'AI Strategy' },
  },
  {
    title: 'AI for Business Professionals',
    issuer: 'HP LIFE',
    year: '2026',
    track: { id: 'Bisnis & AI', en: 'Business & AI' },
  },
  {
    title: 'Data Science and Analytics',
    issuer: 'HP LIFE',
    year: '2026',
    track: { id: 'Data & Analitik', en: 'Data & Analytics' },
  },
  {
    title: 'Introduction to Cybersecurity',
    issuer: 'HP LIFE',
    year: '2026',
    track: { id: 'Keamanan', en: 'Security' },
  },
];

export const UI_COPY = {
  id: {
    nav: {
      home: 'Beranda',
      about: 'Tentang',
      experience: 'Pengalaman',
      skills: 'Keahlian',
      projects: 'Proyek',
      services: 'Layanan',
      contact: 'Kontak',
    },
    hero: {
      eyebrow: 'Baubau, Indonesia · Terbuka untuk proyek otomasi',
      role: 'Workflow Automation & AI Integration Engineer',
      headline: 'Mengganti pekerjaan manual berulang dengan sistem yang terukur dan mudah dirawat.',
      sub: 'n8n · Python · Integrasi AI & RAG · Bot Operasional',
      ctaPrimary: 'Lihat studi kasus',
      ctaSecondary: 'Hubungi Saya',
      stat1Val: '~95%',
      stat1Label: 'Hemat laporan RS',
      stat2Val: '~80%',
      stat2Label: 'Hemat Jurnal Siaga',
      stat3Val: '> 1 thn',
      stat3Label: 'Jurnal Siaga aktif',
    },
    celestial: {
      kicker: 'Ringkasan',
      quote: 'Hasil kerja yang diukur dari waktu yang berhasil dihemat.',
      sub: 'Fokus utama saya adalah mengurangi pekerjaan administratif berulang tanpa menambah kerumitan bagi pengguna akhir.',
      stat1Val: '~95%',
      stat1Label: 'Waktu dihemat pada laporan RS',
      stat1Sub: '2 jam → ±1 menit',
      stat2Val: '~80%',
      stat2Label: 'Waktu dihemat pada Jurnal Siaga',
      stat2Sub: '30 → 2 menit',
      stat3Val: '1+',
      stat3Label: 'Tahun sistem jurnal berjalan',
      stat3Sub: 'Sejak Juli 2025',
      stat4Val: '2× MD5',
      stat4Label: 'Verifikasi arsip WhatsApp ke Drive',
      stat4Sub: 'Cek lokal & Drive',
    },
    about: {
      kicker: 'Profil',
      title: 'Berawal dari kebutuhan operasional yang sering menyita waktu.',
      p1: 'Saya lulusan Teknik Informatika dengan fokus pada otomasi alur kerja (n8n) dan integrasi AI (RAG, LLM). Saya tidak mengembangkan model AI dari awal, melainkan menghubungkan model yang sudah tersedia, API, serta aturan bisnis ke proses kerja yang sebelumnya lambat dan rentan kesalahan input.',
      p2: 'Beberapa sistem saat ini digunakan secara rutin oleh staf administrasi rumah sakit dan untuk kebutuhan dinas, sedangkan lainnya saya bangun sebagai pipeline pribadi, bot kantor, dan studi kasus terbuka di GitHub.',
      p3: 'Pendekatan kerja saya bersifat praktis: pahami prosesnya lebih dulu, pilih teknologi paling ringkas (termasuk memutuskan kapan tidak perlu memakai LLM), lalu susun agar tetap mudah dirawat tanpa ketergantungan pada pembuatnya.',
      hotspots: [
        {
          id: 'honest',
          label: 'Cakupan',
          title: 'Transparansi hasil',
          body: 'Tidak ada klaim mutlak tanpa pengukuran. Proyek studi kasus ditandai secara jelas, dan angka berasal dari pengujian maupun pemakaian nyata.',
        },
        {
          id: 'reliable',
          label: 'Arsitektur',
          title: 'Tahan terhadap perubahan',
          body: 'Yang diotomatisasi adalah pola datanya, bukan sekadar tampilan file — sebagaimana Jurnal Siaga yang tetap berjalan melewati dua kali perubahan format template.',
        },
        {
          id: 'human',
          label: 'Kendali',
          title: 'Pengawasan tetap di pengguna',
          body: 'Pada laporan rumah sakit, hasil ditulis ke Google Docs lebih dulu sebelum dikonversi ke PDF sehingga staf tetap dapat memeriksa dan menyunting isi laporan.',
        },
      ],
    },
    experience: {
      kicker: 'Pengalaman',
      title: 'Rekam jejak dari magang instansi hingga sistem aktif.',
      sub: 'Pilih setiap stasiun pada linimasa untuk melihat peran, cakupan pekerjaan, dan hasil yang terukur.',
      pauseNote: 'Detail posisi',
    },
    education: {
      kicker: 'Pendidikan',
      title: 'Latar belakang akademik.',
      certsTitle: 'Kursus daring selesai (2026)',
      certsSummary: 'Enam kursus singkat Simplilearn & HP LIFE — pelengkap, bukan bukti utama.',
      certsToggle: 'Lihat daftar kursus',
    },
    skills: {
      kicker: 'Kompetensi Teknis',
      title: 'Keahlian utama, lalu alat yang pernah dipakai.',
      sub: 'n8n, Python, Google Apps Script, integrasi AI/LLM/RAG, dan bot operasional adalah inti pekerjaan. Alat lain tetap tercantum di kelompok terpisah; pilih simpul pada peta untuk melihat rinciannya.',
      nodeLabel: 'Kategori Kompetensi',
      connectedLabel: 'Berkaitan dengan',
      coreTitle: 'Keahlian utama',
      usedTitle: 'Pernah dipakai',
      coreHint: 'Dipakai berulang di sistem yang berjalan nyata.',
      usedHint: 'Muncul di pipeline, infrastruktur, atau antarmuka pendukung.',
    },
    projects: {
      kicker: 'Portofolio',
      title: 'Tiga sistem yang sudah dipakai di pekerjaan nyata.',
      sub: 'Rekap kunjungan dokter, Jurnal Siaga, dan bot arsip WhatsApp menjadi bukti utama. Studi kasus lain tetap bisa dibuka di daftar ringkas di bawah.',
      filters: {
        all: 'Semua studi kasus',
        workflow: 'Alur Kerja & Bot',
        ai: 'AI & RAG',
        data: 'Data & Dokumen',
        civic: 'Layanan Publik & Riset',
      },
      featuredTag: 'Dipakai nyata',
      supportingTitle: 'Studi kasus lainnya',
      supportingSub: 'Pipeline, bot, dan riset pendukung — kartu ringkas, studi kasus lengkap tetap tersedia.',
      openCase: 'Baca studi kasus',
      viewGithub: 'Buka di GitHub',
      close: 'Tutup',
      archiveTitle: 'Repositori Publik Lainnya (Langsung dari GitHub)',
      archiveToggle: 'Tampilkan repositori lain',
      archiveLoading: 'Memuat daftar repositori dari GitHub API…',
      archiveError: 'Daftar langsung belum dapat dimuat. Buka profil GitHub secara langsung.',
      updated: 'diperbarui',
    },
    services: {
      kicker: 'Layanan',
      title: 'Yang bisa saya kerjakan untuk tim atau instansi Anda.',
      sub: 'Setiap layanan berangkat dari sistem yang sudah dibangun. Tidak ada paket harga di halaman ini — mulai dari percakapan tentang proses yang ingin disederhanakan.',
      caseLink: 'Lihat studi kasus terkait',
      cta: 'Diskusikan kebutuhan Anda',
    },
    contact: {
      kicker: 'Kontak',
      headline: 'Diskusikan proses kerja yang ingin Anda sederhanakan.',
      sub: 'Sampaikan alur yang masih dikerjakan secara berulang, aplikasi yang digunakan, serta hasil yang diharapkan. Saya dapat membantu meninjau pendekatan teknis yang paling sesuai.',
      formName: 'Nama',
      formNamePh: 'Nama lengkap Anda',
      formEmail: 'Email',
      formEmailPh: 'nama@instansi.com',
      formMsg: 'Pesan',
      formMsgPh: 'Jelaskan secara singkat proses yang ingin diotomatisasi…',
      formSend: 'Kirim Pesan',
      formSending: 'Mengirim…',
      formSuccess: 'Pesan Anda telah terkirim. Terima kasih, saya akan segera menanggapi.',
      formError: 'Pengiriman gagal. Silakan coba kembali atau hubungi langsung melalui email.',
      farewell: 'Terima kasih telah mengunjungi portofolio ini.',
      footer: 'React, Vite, GSAP, Framer Motion & Phosphor Icons · Data terverifikasi dari GitHub & CV.',
    },
    audio: {
      on: 'Musik Aktif',
      off: 'Musik',
    },
  },
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      experience: 'Experience',
      skills: 'Skills',
      projects: 'Projects',
      services: 'Services',
      contact: 'Contact',
    },
    hero: {
      eyebrow: 'Baubau, Indonesia · Open to automation projects',
      role: 'Workflow Automation & AI Integration Engineer',
      headline: 'Replacing repetitive manual work with measurable, maintainable systems.',
      sub: 'n8n · Python · AI & RAG Integration · Operational Bots',
      ctaPrimary: 'View case studies',
      ctaSecondary: 'Contact Me',
      stat1Val: '~95%',
      stat1Label: 'Hospital report saved',
      stat2Val: '~80%',
      stat2Label: 'Standby journal saved',
      stat3Val: '> 1 yr',
      stat3Label: 'Journal still live',
    },
    celestial: {
      kicker: 'Overview',
      quote: 'Results measured by the hours saved in real work.',
      sub: 'My primary focus is reducing repetitive administrative work without adding complexity for end users.',
      stat1Val: '~95%',
      stat1Label: 'Saved on hospital report',
      stat1Sub: '2 hrs → ~1 min',
      stat2Val: '~80%',
      stat2Label: 'Saved on the standby journal',
      stat2Sub: '30 → 2 min',
      stat3Val: '1+',
      stat3Label: 'Year live journal running',
      stat3Sub: 'Since July 2025',
      stat4Val: '2× MD5',
      stat4Label: 'WhatsApp-to-Drive archive checks',
      stat4Sub: 'Local & Drive verification',
    },
    about: {
      kicker: 'Profile',
      title: 'Built from operational work that repeatedly consumed time.',
      p1: 'I am an Informatics Engineering graduate focused on workflow automation (n8n) and AI integration (RAG, LLM). I do not train foundation models — I connect existing models, APIs, and business rules to workflows that were previously slow and prone to manual error.',
      p2: 'Several systems are used routinely by hospital administrative staff and for operational duty, while others are maintained as personal pipelines, office bots, and open case studies on GitHub.',
      p3: 'My approach is pragmatic: understand the process first, select the leanest suitable tool (including deciding when not to use an LLM), and structure it to stay maintainable independently.',
      hotspots: [
        {
          id: 'honest',
          label: 'Scope',
          title: 'Transparent reporting',
          body: 'No absolute claims without measurement. Case studies are labeled as such, and figures come from recorded runs or actual use.',
        },
        {
          id: 'reliable',
          label: 'Architecture',
          title: 'Resilient to change',
          body: 'Automate the underlying data pattern rather than surface formatting — as demonstrated by Jurnal Siaga surviving two template updates.',
        },
        {
          id: 'human',
          label: 'Control',
          title: 'Human oversight preserved',
          body: 'The hospital report outputs to Google Docs before exporting PDF so staff can inspect and adjust entries before distribution.',
        },
      ],
    },
    experience: {
      kicker: 'Experience',
      title: 'Track record from agency internships to active systems.',
      sub: 'Select each stop on the timeline to view the role, scope, and measured outcomes.',
      pauseNote: 'Position details',
    },
    education: {
      kicker: 'Education',
      title: 'Academic background.',
      certsTitle: 'Completed online courses (2026)',
      certsSummary: 'Six short Simplilearn & HP LIFE courses — supporting context, not the main proof.',
      certsToggle: 'Show course list',
    },
    skills: {
      kicker: 'Technical Competence',
      title: 'Core skills first, then tools used along the way.',
      sub: 'n8n, Python, Google Apps Script, AI/LLM/RAG integration, and operational bots are the core of the work. Other tools stay listed in a separate group; select a node on the map for details.',
      nodeLabel: 'Skill Category',
      connectedLabel: 'Related to',
      coreTitle: 'Core skills',
      usedTitle: 'Also used',
      coreHint: 'Used repeatedly in systems that run in real work.',
      usedHint: 'Appears in supporting pipelines, infrastructure, or interfaces.',
    },
    projects: {
      kicker: 'Portfolio',
      title: 'Three systems already used in real work.',
      sub: 'The doctor-visit report, Jurnal Siaga, and the WhatsApp archive bot are the main proof. Other case studies stay available in the compact list below.',
      filters: {
        all: 'All case studies',
        workflow: 'Workflow & Bots',
        ai: 'AI & RAG',
        data: 'Data & Docs',
        civic: 'Civic & Research',
      },
      featuredTag: 'In real use',
      supportingTitle: 'Other case studies',
      supportingSub: 'Supporting pipelines, bots, and research — compact cards, full write-ups still available.',
      openCase: 'Read case study',
      viewGithub: 'Open on GitHub',
      close: 'Close',
      archiveTitle: 'Other Public Repositories (Live GitHub)',
      archiveToggle: 'Show other repositories',
      archiveLoading: 'Loading repositories from GitHub API…',
      archiveError: 'Live list could not load right now. Visit GitHub directly.',
      updated: 'updated',
    },
    services: {
      kicker: 'Services',
      title: 'What I can take on for a team or office.',
      sub: 'Each service is grounded in a system already built. This page lists no prices — start with the process you want to simplify.',
      caseLink: 'See the matching case study',
      cta: 'Discuss your workflow',
    },
    contact: {
      kicker: 'Contact',
      headline: 'Discuss a workflow you would like to simplify.',
      sub: 'Share the repetitive process, the applications involved, and the outcome needed. I can help evaluate the most suitable technical approach.',
      formName: 'Name',
      formNamePh: 'Your full name',
      formEmail: 'Email',
      formEmailPh: 'name@organization.com',
      formMsg: 'Message',
      formMsgPh: 'Briefly describe the process to automate…',
      formSend: 'Send Message',
      formSending: 'Sending…',
      formSuccess: 'Your message has been sent. Thank you, I will reply shortly.',
      formError: 'Submission failed. Please try again or reach out directly via email.',
      farewell: 'Thank you for visiting this portfolio.',
      footer: 'React, Vite, GSAP, Framer Motion & Phosphor Icons · Verified against GitHub & CV.',
    },
    audio: {
      on: 'Music On',
      off: 'Music',
    },
  },
} as const;
