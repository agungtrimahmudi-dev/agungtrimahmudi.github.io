# Portfolio — Agung Tri Mahmudi

Source for [agungtrimahmudi.site](https://agungtrimahmudi.site): a React + Vite
portfolio showcasing automation and AI projects, bilingual in Indonesian and English.

## Structure

- `index.html` — markup only.
- `assets/styles.css` — the whole visual system: colour tokens for the light
  ("parchment") and dark ("midnight") themes, typography, the arcane-seal
  ornaments, and every component.
- `assets/app.js` — project data, the Indonesian/English dictionary, rendering,
  the project modal, and the theme, language, and scroll behaviour.
- `assets/img/` — `profile.jpg`, plus one screenshot per project: an n8n
  workflow diagram for
  [Rekap-Data-Dokter](https://github.com/agungtrimahmudi-dev/Rekap-Data-Dokter)
  (`rekap-rs-workflow.png`) and Telegram/UI screenshots for the rest
  (`jurnal-siaga.png`, `bot-umkm.png`, `recipe-rag.png`,
  `laporan-hp-mingguan.png`, `novel-harian.png`).
- `favicon.svg`, `robots.txt`, `sitemap.xml`, `CNAME` — branding, SEO plumbing,
  and the custom domain for GitHub Pages.

Two external resources are loaded from a CDN: Google Fonts (Cormorant Garamond,
Cinzel, Plus Jakarta Sans) and a pinned build of the Lucide icon set. The
technology tags on each project card are shields.io badges, matching the ones in
each repository's own README.

The Portfolio section is written by hand (Problem → Solution → Result for each
project) because it needs judgment about what's worth telling, not just a repo
description. The Repositories section below it is pulled live from the GitHub
REST API on page load, so new repos show up automatically even before they get a
written case study; if that request fails, the section degrades to a direct link
to GitHub rather than rendering empty.

## Running locally

```bash
npm install
npm run dev
```

Production build: `npm run build`, then `npm run preview`. The GitHub API call
for the repository list needs a real origin (`localhost` or the deployed site).

## Tanya Agung (asisten portofolio)

Widget chat kecil di pojok kanan bawah. UI default Bahasa Indonesia; pertanyaan
bahasa Inggris juga dijawab. Asisten **tidak memakai model bahasa** dan tidak
mengirim kunci API ke browser: ia mencari di indeks yang dibangun dari
`src/data/profile.ts` (studi kasus, pengalaman, keahlian, sertifikasi, kontak)
serta repositori publik GitHub `agungtrimahmudi-dev`, lalu menyusun jawaban dari
cuplikan sumber tersebut. Setiap jawaban menautkan bagian situs, studi kasus,
atau berkas GitHub asalnya. Jika pertanyaan di luar konten itu, asisten menolak
secara eksplisit dan mengarahkan ke opsi kontak.

### Isi indeks GitHub

Skrip `scripts/github-knowledge.ts` mengambil, saat build:

- daftar repo publik akun tersebut
- deskripsi, topics, dan bahasa utama
- `README.md`
- `docs/*.md` yang murah diambil (maks. 6 berkas per repo, dipotong)

Hanya repo publik. Fork dan repo terarsip dilewati, kecuali namanya termasuk
studi kasus unggulan di situs. README dan dokumen dipotong per bagian agar
`public/tanya-agung/index.json` tetap ringan untuk dimuat di browser. Jawaban
dari repo menautkan ke halaman repo atau berkas di GitHub.

Pengambilan memakai API publik tanpa token di browser. Di CI, `GITHUB_TOKEN`
opsional hanya untuk menaikkan batas rate limit.

### Membangun ulang indeks

```bash
npm run build:knowledge
```

`npm run build` dan `npm run dev` sudah menjalankan langkah itu. Cek cepat
jawaban contoh: `npm run test:tanya`. Widget dan mesin pencari dimuat malas
saat pengunjung membuka asisten, jadi tidak menambah beban awal halaman.

Workflow `.github/workflows/rebuild-tanya-index.yml` membangun ulang indeks
setiap Senin, saat dipicu manual (`workflow_dispatch`), atau saat sumber
pengetahuan berubah di `master`, lalu commit `public/tanya-agung/index.json`
jika isinya berubah. Repo baru ikut masuk pada rebuild berikutnya.

Situs tetap statis di GitHub Pages; tidak ada lapisan LLM opsional yang perlu
diaktifkan.

## Deploying

The site is static, so it can be hosted anywhere that serves plain files
(GitHub Pages, Netlify, a VPS with any web server). Point the custom domain's
DNS at whichever host is in use, and if using GitHub Pages, keep the `CNAME`
file containing the domain.

## License

MIT, see [LICENSE](LICENSE).
