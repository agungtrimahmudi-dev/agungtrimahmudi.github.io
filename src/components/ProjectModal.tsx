import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowSquareOut, X } from '@phosphor-icons/react';
import type { Lang, ProjectItem } from '../data/profile';
import { UI_COPY } from '../data/profile';
import { ProjectVisual } from './ProjectDiagram';

interface ProjectModalProps {
  project: ProjectItem | null;
  lang: Lang;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  lang,
  onClose,
  onPrev,
  onNext,
}) => {
  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose, onPrev, onNext]);

  const copy = UI_COPY[lang].projects;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#050814]/88"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="surface-panel-strong relative w-full max-w-4xl max-h-[90svh] overflow-y-auto modal-scroll rounded-3xl p-5 sm:p-9"
          >
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-tech text-sm font-medium text-[#F5B971]">
                  {project.numeral}.
                </span>
                <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-tech text-[11px] text-[#E7ECF7]">
                  {project.badge[lang]}
                </span>
                <span className="rounded-full border border-[#F5B971]/45 bg-[#F5B971]/12 px-2.5 py-0.5 font-tech text-[11px] text-[#FBE0BC]">
                  {lang === 'en' ? (project.metric.valueEn ?? project.metric.value) : project.metric.value} · {project.metric.label[lang]}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.close}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition hover:border-[#F5B971] cursor-pointer"
              >
                <X weight="bold" className="h-4 w-4" />
              </button>
            </div>

            <h2
              id="modal-project-title"
              className="font-display text-2xl sm:text-4xl text-white font-semibold leading-tight"
            >
              {project.copy[lang].title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#D5DCEE] leading-relaxed max-w-3xl">
              {project.copy[lang].hook}
            </p>

            <div className="mt-6">
              <ProjectVisual visual={project.visual} title={project.copy[lang].title} size="modal" />
            </div>

            <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-5">
              {project.copy[lang].sections.map((sec) => (
                <div
                  key={sec.h}
                  className="rounded-2xl border border-white/12 bg-white/[0.03] p-5 space-y-2"
                >
                  <h3 className="font-tech text-xs uppercase tracking-[0.16em] text-[#F5B971]">
                    {sec.h}
                  </h3>
                  {sec.p.split('\n\n').map((para, i) => (
                    <p key={i} className="text-sm text-[#D5DCEE] leading-relaxed">
                      {para}
                    </p>
                  ))}
                </div>
              ))}
            </div>

            <div className="mt-7 pt-5 border-t border-white/12 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/14 bg-white/[0.05] px-2.5 py-1 font-tech text-[11px] text-[#E7ECF7]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous project"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:border-[#F5B971] cursor-pointer"
                >
                  <ArrowLeft weight="duotone" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next project"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:border-[#F5B971] cursor-pointer"
                >
                  <ArrowRight weight="duotone" className="h-4 w-4" />
                </button>
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-accent inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
                >
                  {copy.viewGithub}
                  <ArrowSquareOut weight="bold" className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
