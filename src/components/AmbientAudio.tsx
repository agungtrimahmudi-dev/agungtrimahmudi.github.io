import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SpeakerHigh, SpeakerSlash } from '@phosphor-icons/react';
import type { Lang } from '../data/profile';
import { UI_COPY } from '../data/profile';

interface AmbientAudioProps {
  lang: Lang;
}

/**
 * Explicit opt-in audio player only (never auto-plays on navigation CTAs).
 * Uses `public/audio/ambient-theme.mp3` (-15 LUFS stereo loop).
 */
export const AmbientAudio: React.FC<AmbientAudioProps> = ({ lang }) => {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);

  const clearFade = () => {
    if (fadeRef.current) {
      window.clearInterval(fadeRef.current);
      fadeRef.current = null;
    }
  };

  useEffect(() => {
    if (audioRef.current && playing) {
      audioRef.current.volume = volume;
    }
  }, [volume, playing]);

  const toggle = useCallback(async () => {
    clearFade();
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
      return;
    }
    try {
      el.muted = false;
      el.volume = Math.min(0.2, volume);
      await el.play();
      setPlaying(true);
      let step = 0;
      const start = el.volume;
      fadeRef.current = window.setInterval(() => {
        step += 1;
        el.volume = Math.min(volume, start + ((volume - start) * step) / 10);
        if (step >= 10) clearFade();
      }, 50);
    } catch {
      setPlaying(false);
    }
  }, [playing, volume]);

  useEffect(() => () => {
    clearFade();
    audioRef.current?.pause();
  }, []);

  const copy = UI_COPY[lang].audio;

  return (
    <div className="flex items-center gap-1.5 rounded-full border border-white/18 bg-[#090D1F]/80 px-2.5 py-1.5">
      <audio
        ref={audioRef}
        src="/audio/ambient-theme.mp3"
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={() => void toggle()}
        className="flex items-center gap-1.5 text-xs font-medium text-white transition hover:text-[#F5B971] cursor-pointer"
        aria-label={playing ? copy.on : copy.off}
        aria-pressed={playing}
      >
        {playing ? (
          <SpeakerHigh weight="duotone" className="h-4 w-4 text-[#F5B971]" />
        ) : (
          <SpeakerSlash weight="duotone" className="h-4 w-4 text-[#B9C4DA]" />
        )}
        <span className="hidden md:inline font-tech text-[11px]">
          {playing ? copy.on : copy.off}
        </span>
      </button>
      {playing && (
        <input
          type="range"
          min={0.1}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume"
          className="hidden lg:block w-14 accent-[#F5B971] cursor-pointer"
        />
      )}
    </div>
  );
};
