import React, { useEffect, useRef, useState } from 'react';

/**
 * Flip to `false` to use static high-res JPG frames everywhere.
 * Automatically falls back to crisp JPG on reduced-motion, explicit Data Saver,
 * or if a clip fails to load. Plays strictly the dominant visible scene video at a time.
 */
const ENABLE_FLOW_VIDEOS = true;

interface SceneSpec {
  id: string;
  sectionIds: string[];
  image: string;
  video: string;
  at: number;
  span: number;
}

export const SCENES: SceneSpec[] = [
  {
    id: 'hero-sky',
    sectionIds: ['home'],
    image: '/scenes/hero-sky.jpg',
    video: '/video/hero-sky.mp4',
    at: 0.0,
    span: 0.14,
  },
  {
    id: 'celestial-sunset',
    sectionIds: ['overview'],
    image: '/scenes/celestial-sunset.jpg',
    video: '/video/celestial-sunset.mp4',
    at: 0.13,
    span: 0.14,
  },
  {
    id: 'city-sunset',
    sectionIds: ['about'],
    image: '/scenes/city-sunset.jpg',
    video: '/video/city-sunset.mp4',
    at: 0.25,
    span: 0.14,
  },
  {
    id: 'railway-dusk',
    sectionIds: ['experience'],
    image: '/scenes/railway-dusk.jpg',
    video: '/video/railway-dusk.mp4',
    at: 0.37,
    span: 0.14,
  },
  {
    id: 'school-sakura',
    sectionIds: ['education'],
    image: '/scenes/school-sakura.jpg',
    video: '/video/school-sakura.mp4',
    at: 0.49,
    span: 0.14,
  },
  {
    id: 'cosmos-night',
    sectionIds: ['skills', 'projects'],
    image: '/scenes/cosmos-night.jpg',
    video: '/video/cosmos-night.mp4',
    at: 0.72,
    span: 0.28,
  },
  {
    id: 'twilight-peaks',
    sectionIds: ['contact'],
    image: '/scenes/twilight-peaks.jpg',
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

export const SceneStage: React.FC<SceneStageProps> = ({ reducedMotion, layoutKey }) => {
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLImageElement | HTMLVideoElement | null)[]>([]);
  const boundsRef = useRef<CachedBounds[]>(SCENES.map(() => ({ ranges: [] })));
  const metricsRef = useRef({ maxScroll: 1, winH: 800, winW: 1280 });
  const smoothScrollRef = useRef(0);
  const primaryIdxRef = useRef(0);
  const [videoFailed, setVideoFailed] = useState<Record<string, boolean>>({});
  const [allowVideo, setAllowVideo] = useState(ENABLE_FLOW_VIDEOS);
  const [isMobile, setIsMobile] = useState(false);

  // Enable Flow videos on desktop AND mobile (skip only on reduced-motion or explicit Data Saver)
  useEffect(() => {
    const check = () => {
      const mobile = !window.matchMedia('(min-width: 768px)').matches;
      setIsMobile(mobile);
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      const saveData = Boolean(conn?.saveData);
      setAllowVideo(ENABLE_FLOW_VIDEOS && !reducedMotion && !saveData);
    };
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, [reducedMotion]);

  // Fallback unlock for strict mobile browsers that defer autoplay until first gesture
  useEffect(() => {
    if (!allowVideo) return;
    const unlock = () => {
      const active = mediaRefs.current[primaryIdxRef.current];
      if (active instanceof HTMLVideoElement && active.paused) {
        active.play().catch(() => {});
      }
    };
    window.addEventListener('touchstart', unlock, { passive: true, once: true });
    window.addEventListener('pointerdown', unlock, { passive: true, once: true });
    return () => {
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('pointerdown', unlock);
    };
  }, [allowVideo]);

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

      SCENES.forEach((sc, i) => {
        const layer = layerRefs.current[i];
        const media = mediaRefs.current[i];
        if (!layer || !media) return;

        const op = weights[i] / sum;
        const visible = op > 0.01;
        layer.style.opacity = visible ? op.toFixed(3) : '0';
        layer.style.visibility = visible ? 'visible' : 'hidden';

        // Play strictly the dominant scene video to eliminate dual-decode stutter
        if (media instanceof HTMLVideoElement) {
          if (i === primaryIdx && !reducedMotion) {
            if (media.paused) media.play().catch(() => {});
          } else if (!media.paused) {
            media.pause();
          }
        }

        if (visible && !reducedMotion && !isMobile) {
          const localProgress = Math.min(Math.max((s - sc.at) / Math.max(sc.span, 0.05), -1), 1);
          const zoom = 1.02 + (localProgress + 1) * 0.016; // gentle 1.02 → 1.05 on desktop only
          media.style.transform = `scale(${zoom.toFixed(3)})`;
        } else if (visible && isMobile) {
          media.style.transform = 'none';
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
    >
      {SCENES.map((sc, i) => {
        const useVideo = allowVideo && !videoFailed[sc.id];
        return (
          <div
            key={sc.id}
            ref={(el) => {
              layerRefs.current[i] = el;
            }}
            className="absolute inset-0 will-change-[opacity]"
            style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? 'visible' : 'hidden' }}
          >
            {useVideo ? (
              <video
                ref={(el) => {
                  mediaRefs.current[i] = el;
                }}
                src={sc.video}
                poster={sc.image}
                autoPlay={i === 0 && !reducedMotion}
                loop
                muted
                playsInline
                preload={i === 0 ? 'auto' : 'metadata'}
                onError={() => setVideoFailed((prev) => ({ ...prev, [sc.id]: true }))}
                className="h-full w-full object-cover will-change-transform"
              />
            ) : (
              <img
                ref={(el) => {
                  mediaRefs.current[i] = el;
                }}
                src={sc.image}
                alt=""
                loading={i < 2 ? 'eager' : 'lazy'}
                decoding="async"
                className="h-full w-full object-cover"
              />
            )}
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
