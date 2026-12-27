import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkle } from '@phosphor-icons/react';
import { CONSTELLATIONS, UI_COPY } from '../data/profile';
import type { ConstellationNode, Lang } from '../data/profile';

interface ConstellationMapProps {
  lang: Lang;
  focusId?: string | null;
}

const SkillGroupGrid: React.FC<{
  nodes: ConstellationNode[];
  lang: Lang;
  activeId: string;
  onSelect: (id: string) => void;
  muted?: boolean;
}> = ({ nodes, lang, activeId, onSelect, muted = false }) => (
  <div className={`grid grid-cols-1 sm:grid-cols-2 ${muted ? 'lg:grid-cols-3' : 'lg:grid-cols-5'} gap-3`}>
    {nodes.map((cat) => {
      const isActive = cat.id === activeId;
      return (
        <button
          key={cat.id}
          type="button"
          onClick={() => onSelect(cat.id)}
          className={`text-left surface-panel rounded-2xl p-4 transition cursor-pointer ${
            isActive ? 'border-[#F5B971]/70 bg-[#131A35]/90' : 'hover:border-white/30'
          } ${muted && !isActive ? 'opacity-90' : ''}`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className={`font-display font-semibold text-white ${muted ? 'text-sm' : 'text-base'}`}>
              {cat.label[lang]}
            </h3>
            {isActive && <span className="h-2 w-2 rounded-full bg-[#F5B971]" />}
          </div>
          <p className="text-xs leading-relaxed text-[#B9C4DA]">
            {cat.skills.slice(0, 3).join(' · ')}
          </p>
        </button>
      );
    })}
  </div>
);

export const ConstellationMap: React.FC<ConstellationMapProps> = ({ lang, focusId }) => {
  const [activeId, setActiveId] = useState<string>('automation');

  React.useEffect(() => {
    if (focusId && CONSTELLATIONS.some((n) => n.id === focusId)) {
      setActiveId(focusId);
    }
  }, [focusId]);
  const active = CONSTELLATIONS.find((n) => n.id === activeId) || CONSTELLATIONS[0];
  const connectedIds = new Set(active.connections);
  const copy = UI_COPY[lang].skills;
  const coreNodes = useMemo(() => CONSTELLATIONS.filter((n) => n.group === 'core'), []);
  const usedNodes = useMemo(() => CONSTELLATIONS.filter((n) => n.group === 'used'), []);

  const edges: [typeof active, typeof active][] = [];
  const seen = new Set<string>();
  for (const a of CONSTELLATIONS) {
    for (const targetId of a.connections) {
      const b = CONSTELLATIONS.find((n) => n.id === targetId);
      if (!b) continue;
      const key = [a.id, b.id].sort().join('--');
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([a, b]);
      }
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div>
          <h3 className="font-tech text-xs uppercase tracking-[0.16em] text-[#F5B971]">{copy.coreTitle}</h3>
          <p className="mt-1 text-sm text-[#D5DCEE]">{copy.coreHint}</p>
        </div>
        <SkillGroupGrid
          nodes={coreNodes}
          lang={lang}
          activeId={active.id}
          onSelect={setActiveId}
        />
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="font-tech text-xs uppercase tracking-[0.16em] text-[#B9C4DA]">{copy.usedTitle}</h3>
          <p className="mt-1 text-sm text-[#B9C4DA]">{copy.usedHint}</p>
        </div>
        <SkillGroupGrid
          nodes={usedNodes}
          lang={lang}
          activeId={active.id}
          onSelect={setActiveId}
          muted
        />
      </div>

      {/* Interactive Constellation Map + Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 relative surface-panel rounded-3xl p-4 sm:p-6 overflow-hidden">
          <svg viewBox="0 0 100 88" className="w-full h-auto relative z-10 overflow-visible select-none">
            {edges.map(([a, b]) => {
              const isHighlighted = a.id === active.id || b.id === active.id;
              return (
                <line
                  key={`${a.id}-${b.id}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={isHighlighted ? '#F5B971' : 'rgba(244,248,255,0.2)'}
                  strokeWidth={isHighlighted ? 0.55 : 0.24}
                  strokeDasharray={isHighlighted ? undefined : '1.2 1.2'}
                  className="transition-all duration-300"
                />
              );
            })}

            {CONSTELLATIONS.map((node) => {
              const isActive = node.id === active.id;
              const isConn = connectedIds.has(node.id);
              const isUsed = node.group === 'used';
              return (
                <g
                  key={node.id}
                  onClick={() => setActiveId(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveId(node.id);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={node.label[lang]}
                  aria-pressed={isActive}
                  className="cursor-pointer focus:outline-none"
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isActive ? node.size * 0.45 : isConn ? node.size * 0.28 : node.size * 0.18}
                    fill={isActive ? '#F5B971' : '#F4F8FF'}
                    opacity={isActive ? 0.22 : isConn ? 0.1 : isUsed ? 0.04 : 0.06}
                    className="transition-all duration-300"
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isActive ? 2.1 : isConn ? 1.5 : isUsed ? 0.95 : 1.15}
                    fill={isActive ? '#F5B971' : isConn ? '#FBE0BC' : isUsed ? '#9AA6BF' : '#D5DCEE'}
                  />
                  <circle cx={node.x} cy={node.y} r="6.5" fill="transparent" />
                  <text
                    x={node.x}
                    y={node.y + (node.y > 68 ? 5.8 : 5.0)}
                    textAnchor="middle"
                    fill={isActive ? '#FBE0BC' : isConn ? '#F4F8FF' : isUsed ? '#9AA6BF' : '#B9C4DA'}
                    fontSize={isActive ? '3.1' : isUsed ? '2.45' : '2.75'}
                    fontWeight={isActive ? '600' : '400'}
                    fontFamily="DM Sans, sans-serif"
                  >
                    {node.label[lang]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Crisp Detail Panel — NO blur() animation! */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${active.id}-${lang}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="surface-panel-strong rounded-3xl p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5B971]/45 bg-[#F5B971]/12 text-[#F5B971]">
                  <Sparkle weight="duotone" className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-tech text-[11px] uppercase tracking-[0.16em] text-[#F5B971]">
                    {active.group === 'core' ? copy.coreTitle : copy.usedTitle}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl text-white font-semibold leading-tight">
                    {active.label[lang]}
                  </h3>
                </div>
              </div>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#D5DCEE]">
                {active.description[lang]}
              </p>

              <div className="flex flex-wrap gap-2">
                {active.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-white/14 bg-white/[0.06] px-3 py-1.5 font-tech text-xs text-[#F4F8FF]"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="pt-3 border-t border-white/12">
                <div className="font-tech text-[11px] uppercase tracking-[0.14em] text-[#B9C4DA] mb-2">
                  {copy.connectedLabel}
                </div>
                <div className="flex flex-wrap gap-2">
                  {active.connections.map((cid) => {
                    const target = CONSTELLATIONS.find((n) => n.id === cid);
                    if (!target) return null;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => setActiveId(cid)}
                        className="rounded-full border border-white/18 px-3 py-1 text-xs text-[#D5DCEE] transition hover:border-[#F5B971]/65 hover:text-white cursor-pointer"
                      >
                        {target.label[lang]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
