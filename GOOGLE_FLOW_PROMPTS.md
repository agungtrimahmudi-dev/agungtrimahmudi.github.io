# Google Flow (Veo) Video Upgrade Prompts

Portofolio ini sudah dirancang dengan **dual-layer scene engine**:
- Secara default, setiap babak menampilkan lukisan anime 16:9 resolusi tinggi di `public/scenes/*.jpg` dengan efek parallax, cross-dissolve scroll, Ken Burns lembut, dan partikel atmosfer.
- Kapan pun kamu membuat video pendek (4–8 detik, loop halus, tanpa audio) di **Google Flow**, cukup simpan dengan nama file yang cocok di `public/video/` — website akan **otomatis memutarnya menggantikan gambar statis** (dengan fallback ke gambar bila gagal/lambat memuat).

## Daftar File & Prompt Siap Pakai

### 1. `public/video/hero-sky.mp4`
> Slow cinematic anime aerial shot of a breathtaking deep blue morning sky with towering sunlit fluffy white clouds drifting gently at the bottom corners. High in the upper right, a glowing split comet with soft cyan and pale pink vapor trails drifts slowly across the calm sky. Distant misty mountain ridges and a quiet mirror lake far below. Seamless gentle camera glide forward, ultra-detailed Japanese animated film background style, serene lighting, no text, no characters, no people, no logos.

### 2. `public/video/celestial-sunset.mp4`
> Smooth cinematic anime flight above vast sculpted golden-hour clouds glowing in amber, peach, and soft coral pink under a deep periwinkle twilight sky. Delicate faint meteor streaks pass across the upper sky. Slow forward camera glide through wispy sunlit mist, dreamy Japanese animated film art style, balanced composition, seamless ambient motion, no text, no characters, no watermark.

### 3. `public/video/city-sunset.mp4`
> Slow sweeping anime panorama over a modern Japanese city rooftop overlook during dramatic sunset magic hour. Sky shifts from deep twilight indigo-violet to rose pink and glowing golden-orange on the horizon. Warm apartment lights flicker gently on across layered buildings, fine power lines sway faintly in the evening breeze, soft haze drifts through the streets below. Painterly Japanese animated film cinematography, no text, no readable signs, no characters.

### 4. `public/video/railway-dusk.mp4`
> Cinematic anime shot of a sleek silver commuter train with warm golden glowing windows gliding peacefully along an elevated viaduct curving toward a rose-and-gold sunset horizon. Distant misty mountains, gentle lens flare, soft evening breeze through distant trees. Smooth subtle tracking camera motion, modern Japanese animated film background art, no text, no characters, no people.

### 5. `public/video/school-sakura.mp4`
> Tranquil anime shot of a Japanese school courtyard framed by blooming cherry blossom trees during late-afternoon golden twilight. Soft pink sakura petals drift slowly diagonally across warm shafts of sunlight reflecting off quiet classroom windows. Gentle slow pan, rich painterly film lighting, nostalgic calm mood, no text, no students, no characters, no logos.

### 6. `public/video/cosmos-night.mp4`
> Subtle serene anime night-sky time-lapse of thousands of pinpoint stars sparkling softly across a deep midnight navy and royal indigo sky, with a glowing diagonal Milky Way band shimmering faintly in sapphire, violet, and soft rose. Minimal distant dark mountain ridge along the very bottom edge. Slow gentle upward drift, clean spacious center, no text, no characters, no huge cartoon planets.

### 7. `public/video/twilight-peaks.mp4`
> Emotional cinematic anime wide shot framing two majestic dark misty mountain peaks on the left and right, revealing a glowing horizon notch where deep starry indigo melts into twilight violet, rose pink, and a thin golden band. A delicate comet glows softly high in the sky, and a calm dark lake below shimmers with faint sunset reflections. Very slow serene push-in, modern Japanese animated film background painting, no text, no characters, no watermark.

## Tips Ekspor (Agar Ringan di Web)
- Resolusi: `1280×720` atau `1920×1080`, `24fps` / `30fps`
- Hapus track audio (`-an`) supaya ringan dan tidak bentrok dengan audio ambient web
- Target ukuran per klip: `1–4 MB` (H.264 MP4, `crf 26–28`):
  ```bash
  ffmpeg -i input.mp4 -an -c:v libx264 -crf 27 -preset slow -movflags +faststart public/video/hero-sky.mp4
  ```
- Untuk mengaktifkan mode video setelah file ditaruh di `public/video/`, ubah flag `ENABLE_FLOW_VIDEOS = true` di `src/components/SceneStage.tsx` (supaya browser tidak memicu error 404 console saat file MP4 belum ada).
