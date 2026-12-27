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
bahasa Inggris juga dijawab. Secara default asisten mencari di indeks lokal dan
menyusun jawaban dari cuplikan sumber. Jika URL Worker dikonfigurasi, widget
mengirim pertanyaan plus cuplikan teratas ke Worker Cloudflare, lalu menampilkan
jawaban Gemini yang tetap hanya boleh memakai cuplikan itu. Kunci Gemini tidak
pernah masuk ke repo atau browser. Jika Worker gagal atau timeout, widget diam-diam
kembali ke jawaban retrieval. Setiap jawaban menautkan bagian situs, studi kasus,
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
jawaban contoh: `npm run test:tanya`. Uji Worker: `npm run test:worker`.
Widget dan mesin pencari dimuat malas saat pengunjung membuka asisten, jadi
tidak menambah beban awal halaman.

Workflow `.github/workflows/rebuild-tanya-index.yml` membangun ulang indeks
setiap Senin, saat dipicu manual (`workflow_dispatch`), atau saat sumber
pengetahuan berubah di `master`, lalu commit `public/tanya-agung/index.json`
jika isinya berubah. Repo baru ikut masuk pada rebuild berikutnya.

### Lapisan jawaban Gemini (opsional)

Tanpa URL Worker, perilaku tetap retrieval-only. Untuk jawaban yang lebih natural:

1. Deploy Worker dari laptop (langkah di bawah). Kunci Gemini hanya disimpan
   sebagai secret Worker `GEMINI_API_KEY`.
2. Tempel URL `https://tanya-agung.<subdomain>.workers.dev` ke salah satu tempat ini:
   - **Config file (disarankan untuk GitHub Pages):** `public/tanya-agung/config.json`
     ```json
     {
       "apiUrl": "https://tanya-agung.<subdomain>.workers.dev",
       "turnstileSiteKey": ""
     }
     ```
   - **Build-time env:** `VITE_TANYA_AGUNG_API` (lihat `.env.example`). Nilai ini
     ikut ter-bake saat `npm run build`.
3. Bangun ulang situs (`npm run build`) lalu publikasikan `dist/` ke branch
   `gh-pages` seperti biasa. GitHub Pages hanya menyajikan file statis, jadi URL
   Worker harus sudah ada di `config.json` atau env saat build. Jangan menaruh
   `GEMINI_API_KEY` di repo, variable GitHub yang terkirim ke browser, atau
   `config.json`.

Jika nanti build Pages memakai GitHub Actions, simpan URL Worker sebagai
repository variable `VITE_TANYA_AGUNG_API` dan teruskan ke langkah `npm run build`.
Itu tetap hanya URL publik Worker, bukan kunci Gemini.

#### Deploy Worker dari Windows PowerShell

```powershell
cd worker
npm install
npx wrangler login
npx wrangler kv namespace create TANYA_KV
npx wrangler kv namespace create TANYA_KV --preview
```

Salin `id` dan `preview_id` dari kedua perintah itu ke `worker/wrangler.toml`
(`REPLACE_WITH_KV_NAMESPACE_ID` dan `REPLACE_WITH_KV_PREVIEW_ID`). KV dipakai
untuk penghitung kuota harian Gemini.

```powershell
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put SESSION_SIGNING_SECRET
npx wrangler deploy
```

`SESSION_SIGNING_SECRET` boleh berupa string acak panjang, misalnya hasil:

```powershell
-join ((48..57 + 65..90 + 97..122) | Get-Random -Count 48 | ForEach-Object {[char]$_})
```

`wrangler secret put` akan meminta nilai kunci Gemini. Setelah `deploy`, Wrangler
mencetak URL `*.workers.dev`. Salin URL itu ke `public/tanya-agung/config.json`
di root repo, lalu dari root:

```powershell
cd ..
npm run build
```

Uji Worker secara lokal (terminal terpisah, dari folder `worker`):

```powershell
copy .dev.vars.example .dev.vars
# isi GEMINI_API_KEY, dan jika memakai Turnstile juga
# TURNSTILE_SECRET_KEY serta SESSION_SIGNING_SECRET — file ini tidak di-commit
npx wrangler dev
```

Lalu di root repo, set sementara URL lokal dan jalankan situs:

```powershell
$env:VITE_TANYA_AGUNG_API="http://127.0.0.1:8787"
npm run dev
```

Buka situs, ajukan pertanyaan, dan pastikan jawaban memakai Worker. Jika Worker
dimatikan, widget kembali ke jawaban retrieval.

Uji validasi dan penyusunan prompt Worker: `npm run test:worker`.

#### Batas pemakaian dan cara mengubahnya

Semua batas di bawah menahan kuota Gemini. Widget selalu jatuh kembali ke
jawaban retrieval jika Worker menolak, timeout, atau mengembalikan `fallback`.

| Batas | Default | Di mana diubah |
| --- | --- | --- |
| Rate limit per IP | 12 permintaan / 60 detik / lokasi Cloudflare | `worker/wrangler.toml` → `[[ratelimits]]` `limit` dan `period` (`period` hanya 10 atau 60) |
| Kuota Gemini global | 200 panggilan / hari UTC | `worker/wrangler.toml` → `[vars]` `GEMINI_DAILY_CAP` |
| Cache jawaban | 24 jam | `worker/wrangler.toml` → `[vars]` `ANSWER_CACHE_TTL_SECONDS` |
| Panjang pertanyaan | 400 karakter | `worker/src/validate.ts` → `LIMITS.questionMax` |
| Jumlah cuplikan | 8 | `LIMITS.passagesMax` |
| Panjang judul / URL / teks cuplikan | 180 / 400 / 1200 | `LIMITS.titleMax`, `urlMax`, `textMax` |
| Ukuran body | 24 KB | `LIMITS.bodyMaxBytes` |
| Token keluaran Gemini | 512 | `worker/src/index.ts` → `maxOutputTokens` |

Alur sebelum Gemini: CORS → rate limit per IP → validasi panjang → tolak input
kosong/sampah (`???`, huruf berulang, tanpa huruf) → Turnstile/sesi jika
dikonfigurasi → cache pertanyaan yang sudah dinormalisasi → cek kuota harian di
KV → baru memanggil Gemini.

#### Cloudflare Turnstile (opsional)

Jika site key tidak diisi, widget tetap jalan tanpa Turnstile. Jika diaktifkan,
skrip Turnstile baru dimuat saat chat dibuka, memakai mode managed/invisible
(`interaction-only`). Setelah verifikasi berhasil, Worker menerbitkan token sesi
HMAC sekitar 30 menit, jadi pertanyaan berikutnya tidak perlu tantangan baru.
Jika verifikasi gagal, widget memakai jawaban retrieval.

Langkah di dashboard Cloudflare, dari Windows:

1. Buka [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Turnstile** →
   **Add widget**.
2. Nama bebas, misalnya `tanya-agung`.
3. Hostname: `agungtrimahmudi.site` dan `localhost`.
4. Widget mode: **Managed**.
5. Buat widget, lalu salin **Site Key** (publik) dan **Secret Key**.
6. Tempel Site Key ke `public/tanya-agung/config.json` pada `turnstileSiteKey`,
   atau set `VITE_TURNSTILE_SITE_KEY` saat build. Jangan menaruh Secret Key di
   file itu.
7. Dari folder `worker`:
   ```powershell
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler secret put SESSION_SIGNING_SECRET
   npx wrangler deploy
   ```
8. Bangun ulang situs dan publikasikan `dist/` agar site key ikut ke GitHub Pages.

Jika kuota harian habis, Worker mengembalikan HTTP 200 `{ "fallback": true, "reason": "daily_cap" }`
dan widget memakai jawaban retrieval sampai hari UTC berikutnya. Jawaban cache
tidak menambah hitungan kuota. Cache memakai Cache API Cloudflare (gratis, per
lokasi). Penghitung harian memakai KV karena harus dibagi lintas lokasi; KV
bersifat eventually consistent, jadi angka bisa sedikit meleset.

Setelah mengubah `wrangler.toml` atau kode Worker, jalankan lagi
`npx wrangler deploy` dari folder `worker`. CORS hanya mengizinkan
`https://agungtrimahmudi.site`, `https://www.agungtrimahmudi.site`,
`https://agungtrimahmudi-dev.github.io`, dan `http://localhost:*` /
`http://127.0.0.1:*`.

## Deploying

The site is static, so it can be hosted anywhere that serves plain files
(GitHub Pages, Netlify, a VPS with any web server). Point the custom domain's
DNS at whichever host is in use, and if using GitHub Pages, keep the `CNAME`
file containing the domain.

## License

MIT, see [LICENSE](LICENSE).
