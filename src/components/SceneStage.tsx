import React, { useEffect, useRef, useState } from 'react';

/**
 * Flip to `false` to use static high-res JPG frames everywhere.
 * Video stays the default on desktop and phones whenever muted autoplay works.
 * If real playback is blocked or a clip fails, scenes swap to looping animated
 * WebP derived from the same Flow videos (iOS Low Power Mode still animates
 * images). prefers-reduced-motion and Data Saver keep the static JPG: animated
 * images cannot be paused from CSS, so a still frame is the honest reduced-
 * motion choice.
 */
const ENABLE_FLOW_VIDEOS = true;
const PLAYBACK_WATCHDOG_MS = 2500;
const PLAYBACK_ADVANCE_S = 0.05;

interface SceneSpec {
  id: string;
  sectionIds: string[];
  image: string;
  anim: string;
  video: string;
  at: number;
  span: number;
}

export const SCENES: SceneSpec[] = [
  {
    id: 'hero-sky',
    sectionIds: ['home'],
    image: '/scenes/hero-sky.jpg',
    anim: '/scenes/anim/hero-sky.webp',
    video: '/video/hero-sky.mp4',
    at: 0.0,
    span: 0.14,
  },
  {
    id: 'celestial-sunset',
    sectionIds: ['overview'],
    image: '/scenes/celestial-sunset.jpg',
    anim: '/scenes/anim/celestial-sunset.webp',
    video: '/video/celestial-sunset.mp4',
    at: 0.13,
    span: 0.14,
  },
  {
    id: 'city-sunset',
    sectionIds: ['about'],
    image: '/scenes/city-sunset.jpg',
    anim: '/scenes/anim/city-sunset.webp',
    video: '/video/city-sunset.mp4',
    at: 0.25,
    span: 0.14,
  },
  {
    id: 'railway-dusk',
    sectionIds: ['experience'],
    image: '/scenes/railway-dusk.jpg',
    anim: '/scenes/anim/railway-dusk.webp',
    video: '/video/railway-dusk.mp4',
    at: 0.37,
    span: 0.14,
  },
  {
    id: 'school-sakura',
    sectionIds: ['education'],
    image: '/scenes/school-sakura.jpg',
    anim: '/scenes/anim/school-sakura.webp',
    video: '/video/school-sakura.mp4',
    at: 0.49,
    span: 0.14,
  },
  {
    id: 'cosmos-night',
    sectionIds: ['skills', 'projects'],
    image: '/scenes/cosmos-night.jpg',
    anim: '/scenes/anim/cosmos-night.webp',
    video: '/video/cosmos-night.mp4',
    at: 0.72,
    span: 0.28,
  },
  {
    id: 'twilight-peaks',
    sectionIds: ['contact'],
    image: '/scenes/twilight-peaks.jpg',
    anim: '/scenes/anim/twilight-peaks.webp',
    video: '/video/twilight-peaks.mp4',
    at: 1.0,
    span: 0.18,
  },
];

interface CachedBounds {
  ranges: { top: number; bottom: number }[];
}

interface SceneStageProps {
  reducedMotion: boolean;
  layoutKey: string; // bump when project filter changes so section bounds re-measure once
}

type PlaybackMode = 'pending' | 'video' | 'fallback' | 'static';

function videoHasAdvanced(video: HTMLVideoElement, startTime: number, sawPlaying: boolean): boolean {
  if (video.error) return false;
  if (sawPlaying && !video.paused) return true;
  return !video.paused && video.currentTime > startTime + PLAYBACK_ADVANCE_S;
}

export const SceneStage: React.FC<SceneStageProps> = ({ reducedMotion, layoutKey }) => {
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const zoomRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const boundsRef = useRef<CachedBounds[]>(SCENES.map(() => ({ ranges: [] })));
  const metricsRef = useRef({ maxScroll: 1, winH: 800, winW: 1280 });
  const smoothScrollRef = useRef(0);
  const primaryIdxRef = useRef(0);
  const allowVideoRef = useRef(ENABLE_FLOW_VIDEOS);
  const videoBlockedRef = useRef(false);
  const videoLiveRef = useRef(false);
  const videoFailedRef = useRef<Record<string, boolean>>({});
  const watchRef = useRef({ idx: 0, startedAt: 0, startTime: 0, sawPlaying: false });

  const [videoFailed, setVideoFailed] = useState<Record<string, boolean>>({});
  const [allowVideo, setAllowVideo] = useState(ENABLE_FLOW_VIDEOS);
  const [isMobile, setIsMobile] = useState(false);
  const [videoBlocked, setVideoBlocked] = useState(false);
  const [videoLive, setVideoLive] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [animLoad, setAnimLoad] = useState<boolean[]>(() => SCENES.map(() => false));
  const [animReady, setAnimReady] = useState<Record<string, boolean>>({});

  const playbackMode: PlaybackMode = !allowVideo
    ? 'static'
    : videoBlocked
      ? 'fallback'
      : videoLive
        ? 'video'
        : 'pending';

  const markVideoLive = () => {
    videoLiveRef.current = true;
    setVideoLive(true);
    if (videoBlockedRef.current) {
      videoBlockedRef.current = false;
      setVideoBlocked(false);
    }
  };

  const markVideoBlocked = () => {
    if (!allowVideoRef.current) return;
    videoLiveRef.current = false;
    setVideoLive(false);
    if (!videoBlockedRef.current) {
      videoBlockedRef.current = true;
      setVideoBlocked(true);
    }
    videoRefs.current.forEach((video) => {
      if (video && !video.paused) video.pause();
    });
  };

  const tryPlay = (video: HTMLVideoElement) => {
    const playPromise = video.play();
    if (!playPromise) return;
    playPromise
      .then(() => {
        if (videoHasAdvanced(video, watchRef.current.startTime, watchRef.current.sawPlaying)) {
          markVideoLive();
        }
      })
      .catch((err: unknown) => {
        const name = err instanceof DOMException ? err.name : '';
        // pause() interrupting play() is normal when the primary scene changes
        if (name === 'AbortError') return;
        markVideoBlocked();
      });
  };

  // Enable Flow videos on desktop AND mobile (skip only on reduced-motion or explicit Data Saver)
  useEffect(() => {
    const check = () => {
      const mobile = !window.matchMedia('(min-width: 768px)').matches;
      setIsMobile(mobile);
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      const saveData = Boolean(conn?.saveData);
      const nextAllow = ENABLE_FLOW_VIDEOS && !reducedMotion && !saveData;
      allowVideoRef.current = nextAllow;
      setAllowVideo(nextAllow);
    };
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, [reducedMotion]);

  // Confirm real playback, or fall back if autoplay never actually starts.
  useEffect(() => {
    if (!allowVideo) return;

    const armWatch = (idx: number) => {
      const video = videoRefs.current[idx];
      watchRef.current = {
        idx,
        startedAt: performance.now(),
        startTime: video?.currentTime ?? 0,
        sawPlaying: false,
      };
    };

    armWatch(primaryIdxRef.current);

    const onPlaying = (event: Event) => {
      const video = event.currentTarget;
      if (!(video instanceof HTMLVideoElement)) return;
      const idx = videoRefs.current.indexOf(video);
      if (idx !== primaryIdxRef.current) return;
      watchRef.current.sawPlaying = true;
      markVideoLive();
    };

    videoRefs.current.forEach((video) => {
      video?.addEventListener('playing', onPlaying);
    });

    const timer = window.setInterval(() => {
      if (!allowVideoRef.current) return;
      const idx = primaryIdxRef.current;
      if (idx !== watchRef.current.idx) {
        armWatch(idx);
        setActiveIdx(idx);
      }

      const scene = SCENES[idx];
      const video = videoRefs.current[idx];
      if (!scene || !video || videoFailedRef.current[scene.id]) return;

      if (videoHasAdvanced(video, watchRef.current.startTime, watchRef.current.sawPlaying)) {
        markVideoLive();
        return;
      }

      if (videoBlockedRef.current) return;

      if (performance.now() - watchRef.current.startedAt >= PLAYBACK_WATCHDOG_MS) {
        markVideoBlocked();
      }
    }, 200);

    return () => {
      window.clearInterval(timer);
      videoRefs.current.forEach((video) => {
        video?.removeEventListener('playing', onPlaying);
      });
    };
  }, [allowVideo]);

  // Retry after a gesture: iOS may unlock autoplay on tap, and a later success
  // is allowed to switch the stage back from animated WebP to video.
  useEffect(() => {
    if (!allowVideo) return;
    const unlock = () => {
      const idx = primaryIdxRef.current;
      const video = videoRefs.current[idx];
      if (!video) return;
      watchRef.current = {
        idx,
        startedAt: performance.now(),
        startTime: video.currentTime,
        sawPlaying: false,
      };
      tryPlay(video);
    };
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('pointerdown', unlock, { passive: true });
    return () => {
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('pointerdown', unlock);
    };
  }, [allowVideo]);

  // Load animated WebP only after fallback is active, primary first.
  useEffect(() => {
    const needsAnim = playbackMode === 'fallback' || Object.keys(videoFailed).length > 0;
    if (!needsAnim) return;
    setAnimLoad((prev) => {
      if (prev[activeIdx]) return prev;
      const next = prev.slice();
      next[activeIdx] = true;
      return next;
    });
  }, [playbackMode, activeIdx, videoFailed]);

  // Measure section bounds ONLY on mount, real resize, or filter change — NEVER inside rAF!
  useEffect(() => {
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;

    const measure = () => {
      const winH = window.innerHeight;
      const winW = window.innerWidth;
      metricsRef.current = {
        winH,
        winW,
        maxScroll: Math.max(document.documentElement.scrollHeight - winH, 1),
      };

      boundsRef.current = SCENES.map((sc) => {
        const ranges: { top: number; bottom: number }[] = [];
        for (const sid of sc.sectionIds) {
          const el = document.getElementById(sid);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const top = rect.top + window.scrollY;
          ranges.push({ top, bottom: top + rect.height });
        }
        return { ranges };
      });
    };

    const onResize = () => {
      const dw = Math.abs(window.innerWidth - lastW);
      const dh = Math.abs(window.innerHeight - lastH);
      // Ignore small mobile URL-bar height shifts (< 120px) to prevent resize flicker
      if (dw < 2 && dh < 120) return;
      lastW = window.innerWidth;
      lastH = window.innerHeight;
      measure();
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(document.body);
    window.addEventListener('resize', onResize, { passive: true });

    // Re-measure once after fonts/layout settle
    const settleTimer = window.setTimeout(measure, 450);

    return () => {
      window.clearTimeout(settleTimer);
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
    };
  }, [layoutKey]);

  // Pure transform/opacity rAF loop — ZERO DOM layout reads, silky 60fps
  useEffect(() => {
    let raf = 0;

    const render = () => {
      const { maxScroll, winH } = metricsRef.current;
      const scrollY = window.scrollY;
      const liveScroll = Math.min(Math.max(scrollY / maxScroll, 0), 1);
      smoothScrollRef.current += (liveScroll - smoothScrollRef.current) * 0.1;

      const s = smoothScrollRef.current;
      const viewCenter = scrollY + winH * 0.45;
      const blendSpan = Math.max(winH * 0.65, 420);

      const weights = SCENES.map((sc, i) => {
        const ranges = boundsRef.current[i]?.ranges ?? [];
        if (ranges.length === 0) {
          return Math.max(0, 1 - Math.abs(s - sc.at) / sc.span);
        }
        let minDist = Infinity;
        for (const r of ranges) {
          const dist =
            viewCenter < r.top ? r.top - viewCenter : viewCenter > r.bottom ? viewCenter - r.bottom : 0;
          if (dist < minDist) minDist = dist;
        }
        const x = Math.max(0, 1 - minDist / blendSpan);
        return x * x * (3 - 2 * x);
      });

      const sum = weights.reduce((a, b) => a + b, 0) || 1;
      // Pick top-2 active layers to avoid unnecessary multi-video decode
      const ranked = weights
        .map((w, i) => ({ i, op: w / sum }))
        .sort((a, b) => b.op - a.op);
      const primaryIdx = ranked[0]?.i ?? 0;
      primaryIdxRef.current = primaryIdx;

      const sessionBlocked = videoBlockedRef.current;
      const liveVideo = videoLiveRef.current && !sessionBlocked;

      SCENES.forEach((sc, i) => {
        const layer = layerRefs.current[i];
        const zoomEl = zoomRefs.current[i];
        const video = videoRefs.current[i];
        if (!layer) return;

        const op = weights[i] / sum;
        const visible = op > 0.01;
        layer.style.opacity = visible ? op.toFixed(3) : '0';
        layer.style.visibility = visible ? 'visible' : 'hidden';

        const sceneFallback = sessionBlocked || Boolean(videoFailedRef.current[sc.id]);

        // Play strictly the dominant scene video to eliminate dual-decode stutter
        if (video && allowVideoRef.current && !sceneFallback) {
          if (i === primaryIdx && !reducedMotion) {
            if (video.paused) tryPlay(video);
          } else if (!video.paused) {
            video.pause();
          }
        } else if (video && !video.paused) {
          video.pause();
        }

        if (!zoomEl) return;
        if (visible && !reducedMotion && !isMobile) {
          const localProgress = Math.min(Math.max((s - sc.at) / Math.max(sc.span, 0.05), -1), 1);
          const zoom = 1.02 + (localProgress + 1) * 0.016; // gentle 1.02 → 1.05 on desktop
          zoomEl.style.transform = `scale(${zoom.toFixed(3)})`;
        } else if (visible && isMobile && liveVideo && !sceneFallback) {
          const localProgress = Math.min(Math.max((s - sc.at) / Math.max(sc.span, 0.05), -1), 1);
          const zoom = 1.0 + (localProgress + 1) * 0.015; // light 1.00 → 1.03 on phones while video plays
          zoomEl.style.transform = `scale(${zoom.toFixed(3)})`;
        } else if (visible) {
          zoomEl.style.transform = 'none';
        }
      });

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, allowVideo, isMobile]);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden bg-[#090D1F] pointer-events-none"
      aria-hidden="true"
      data-scene-stage=""
      data-scene-playback={playbackMode}
    >
      {SCENES.map((sc, i) => {
        const sceneFallback = videoBlocked || Boolean(videoFailed[sc.id]);
        const showVideo = allowVideo && !sceneFallback;
        const showStatic = !allowVideo;
        const showFallback = allowVideo && sceneFallback;
        const loadAnim = showFallback && animLoad[i];
        return (
          <div
            key={sc.id}
            ref={(el) => {
              layerRefs.current[i] = el;
            }}
            className="absolute inset-0 will-change-[opacity]"
            data-scene-id={sc.id}
            data-scene-layer={showVideo ? 'video' : showFallback ? 'fallback' : 'static'}
            style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? 'visible' : 'hidden' }}
          >
            <div
              ref={(el) => {
                zoomRefs.current[i] = el;
              }}
              className="absolute inset-0 will-change-transform"
            >
              {(showStatic || showFallback) && (
                <img
                  src={sc.image}
                  alt=""
                  loading={i < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="scene-layer-media"
                />
              )}
              {loadAnim && (
                <img
                  src={sc.anim}
                  alt=""
                  decoding="async"
                  className={`scene-layer-media scene-anim${animReady[sc.id] ? ' is-ready' : ''}`}
                  onLoad={() => setAnimReady((prev) => ({ ...prev, [sc.id]: true }))}
                />
              )}
              {allowVideo && (
                <video
                  ref={(el) => {
                    videoRefs.current[i] = el;
                  }}
                  src={sc.video}
                  poster={sc.image}
                  autoPlay={i === 0 && !reducedMotion}
                  loop
                  muted
                  playsInline
                  preload={i === 0 ? 'auto' : 'metadata'}
                  onError={() => {
                    videoFailedRef.current = { ...videoFailedRef.current, [sc.id]: true };
                    setVideoFailed((prev) => ({ ...prev, [sc.id]: true }));
                  }}
                  className={`scene-layer-media${showVideo ? '' : ' scene-video-hidden'}`}
                />
              )}
            </div>
          </div>
        );
      })}

      {/* Unified atmospheric tint across ALL scenes — eliminates bright/dark flash jumps */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(9,13,31,0.68) 0%, rgba(9,13,31,0.56) 45%, rgba(9,13,31,0.78) 100%)',
        }}
      />
    </div>
  );
};
