import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Train } from '@phosphor-icons/react';
import { STATIONS, UI_COPY } from '../data/profile';
import type { Lang } from '../data/profile';

interface RailwayJourneyProps {
  lang: Lang;
  focusId?: string | null;
}

export const RailwayJourney: React.FC<RailwayJourneyProps> = ({ lang, focusId }) => {
  const [activeIndex, setActiveIndex] = useState(STATIONS.length - 1);

  React.useEffect(() => {
    if (!focusId) return;
    const idx = STATIONS.findIndex((s) => s.id === focusId);
    if (idx >= 0) setActiveIndex(idx);
  }, [focusId]);
  const active = STATIONS[activeIndex];
  const copy = UI_COPY[lang].experience;
  const pct = (activeIndex / (STATIONS.length - 1)) * 100;

  return (
    <div className="space-y-7">
      {/* Timeline track */}
      <div className="relative pt-10 pb-4 px-2 sm:px-6">
        <div className="relative h-[2px] w-full rounded-full bg-white/18">
          <motion.div
            className="h-full rounded-full bg-[#F5B971]"
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.div
            className="absolute -top-9 z-20 -translate-x-1/2 flex items-center gap-1.5 rounded-full border border-[#F5B971]/70 bg-[#090D1F] px-2.5 py-1 shadow-[0_8px_22px_rgba(245,185,113,0.3)]"
            animate={{ left: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 90, damping: 20 }}
          >
            <Train weight="duotone" className="h-4 w-4 text-[#F5B971]" />
            <span className="font-tech text-[11px] text-[#FBE0BC] hidden sm:inline">
              {active.code}
            </span>
          </motion.div>

          <div className="absolute inset-x-0 -top-2 flex justify-between">
            {STATIONS.map((station, i) => {
              const isSelected = i === activeIndex;
              const align =
                i === 0 ? 'items-start' : i === STATIONS.length - 1 ? 'items-end' : 'items-center';
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  className={`group relative flex flex-col ${align} cursor-pointer focus:outline-none`}
                  aria-label={`${station.org} (${station.period})`}
                  aria-pressed={isSelected}
                >
                  <span
                    className={`h-4 w-4 rounded-full border-2 transition-all duration-200 ${
                      isSelected
                        ? 'scale-125 border-white bg-[#F5B971]'
                        : 'border-white/50 bg-[#090D1F] group-hover:border-[#F5B971]'
                    }`}
                  />
                  <span className="mt-4 hidden md:block font-tech text-[11.5px] text-[#B9C4DA] group-hover:text-white whitespace-nowrap">
                    {station.period}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Station selector pills */}
      <div className="flex flex-wrap gap-2 justify-center">
        {STATIONS.map((st, i) => {
          const isSelected = i === activeIndex;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setActiveIndex(i)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer border ${
                isSelected
                  ? 'border-[#F5B971] bg-[#F5B971] text-[#090D1F]'
                  : 'border-white/18 bg-[#090D1F]/70 text-[#D5DCEE] hover:text-white hover:border-[#F5B971]/60'
              }`}
            >
              <span className="font-tech text-[11px] mr-1.5 opacity-80">{st.code}</span>
              {st.org}
            </button>
          );
        })}
      </div>

      {/* Active position panel — NO blur() animation! */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${active.id}-${lang}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.24 }}
          className="surface-panel-strong rounded-3xl p-6 sm:p-9 max-w-4xl mx-auto"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/12 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="font-tech text-[11px] uppercase tracking-[0.16em] text-[#F5B971]">
                  {copy.pauseNote} · {active.code}
                </span>
                <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-xs text-[#D5DCEE]">
                  {active.type[lang]}
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-4xl text-white font-semibold">
                {active.org}
              </h3>
              <p className="text-sm sm:text-base text-[#FBE0BC] mt-1 font-medium">
                {active.role[lang]}
              </p>
            </div>
            <div className="text-left sm:text-right space-y-1">
              <div className="font-tech text-xs text-white">{active.period}</div>
              <div className="flex items-center sm:justify-end gap-1.5 text-xs text-[#B9C4DA]">
                <MapPin weight="duotone" className="h-3.5 w-3.5" />
                {active.location}
              </div>
            </div>
          </div>

          <p className="text-sm sm:text-[15.5px] leading-relaxed text-[#D5DCEE] mt-5">
            {active.summary[lang]}
          </p>

          <ul className="mt-5 space-y-2.5">
            {active.highlights[lang].map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-[#E7ECF7] leading-relaxed">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F5B971]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
