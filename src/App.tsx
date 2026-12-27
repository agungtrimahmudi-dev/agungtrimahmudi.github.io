import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowRight,
  ArrowUpRight,
  Certificate,
  CheckCircle,
  EnvelopeSimple,
  GithubLogo,
  GraduationCap,
  LinkedinLogo,
  List,
  PaperPlaneTilt,
  WhatsappLogo,
  X,
} from '@phosphor-icons/react';
import {
  CERTIFICATIONS,
  PROFILE,
  PROJECTS,
  SERVICES,
  SPOTLIGHT_PROJECT_IDS,
  UI_COPY,
} from './data/profile';
import type { Lang, ProjectCategory, ProjectItem } from './data/profile';
import { SceneStage } from './components/SceneStage';
import { AmbientAudio } from './components/AmbientAudio';
import { RailwayJourney } from './components/RailwayJourney';
import { ConstellationMap } from './components/ConstellationMap';
import { ProjectVisual } from './components/ProjectDiagram';
import { ProjectModal } from './components/ProjectModal';
import { LiveRepos } from './components/LiveRepos';
import { TiltCard } from './components/TiltCard';
import { TanyaAgungLauncher } from './components/TanyaAgungLauncher';

gsap.registerPlugin(ScrollTrigger);

const NAV_IDS = ['home', 'about', 'experience', 'skills', 'projects', 'services', 'contact'] as const;

const SPOTLIGHT_ORDER = new Map(SPOTLIGHT_PROJECT_IDS.map((id, index) => [id, index]));

export function App() {
  const [lang, setLang] = useState<Lang>('id');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [filter, setFilter] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [formState, setFormState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [experienceFocus, setExperienceFocus] = useState<string | null>(null);
  const [skillFocus, setSkillFocus] = useState<string | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const copy = UI_COPY[lang];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Desktop-only Lenis smooth scroll; touch/mobile uses native 120Hz inertial scrolling
  useEffect(() => {
    const isDesktop = window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !isDesktop) return;

    const lenis = new Lenis({
      duration: 0.95,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Crisp subtle entrance reveals without blur/layout thrashing
  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -20, duration: 0.9 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const applyHash = (rawHash: string) => {
    const hash = rawHash.replace(/^#/, '');
    if (!hash) return;
    const [head, tail] = hash.split('/');
    if (head === 'project' && tail) {
      const project = PROJECTS.find((p) => p.id === tail);
      if (project) {
        setSelectedProject(project);
        scrollTo('projects');
      }
      return;
    }
    if (head === 'experience') {
      if (tail) setExperienceFocus(tail);
      scrollTo('experience');
      return;
    }
    if (head === 'skills') {
      if (tail) setSkillFocus(tail);
      scrollTo('skills');
      return;
    }
    scrollTo(head);
  };

  const navigateFromAssistant = (href: string) => {
    if (/^https?:/i.test(href)) {
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }
    const hash = href.startsWith('#') ? href : `#${href}`;
    window.history.replaceState(null, '', hash);
    applyHash(hash);
  };

  useEffect(() => {
    applyHash(window.location.hash);
    const onHash = () => applyHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
    // Hash routing is wired once; scroll helpers close over latest lenis via refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredProjects = useMemo(() => {
    const list = filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
    return [...list].sort((a, b) => {
      const aSpot = SPOTLIGHT_ORDER.get(a.id as (typeof SPOTLIGHT_PROJECT_IDS)[number]);
      const bSpot = SPOTLIGHT_ORDER.get(b.id as (typeof SPOTLIGHT_PROJECT_IDS)[number]);
      if (aSpot !== undefined && bSpot !== undefined) return aSpot - bSpot;
      if (aSpot !== undefined) return -1;
      if (bSpot !== undefined) return 1;
      return 0;
    });
  }, [filter]);

  const spotlightProjects = useMemo(
    () => filteredProjects.filter((p) => SPOTLIGHT_ORDER.has(p.id as (typeof SPOTLIGHT_PROJECT_IDS)[number])),
    [filteredProjects],
  );
  const supportingProjects = useMemo(
    () => filteredProjects.filter((p) => !SPOTLIGHT_ORDER.has(p.id as (typeof SPOTLIGHT_PROJECT_IDS)[number])),
    [filteredProjects],
  );

  const openProjectById = (id: string) => {
    const project = PROJECTS.find((p) => p.id === id);
    if (project) {
      setSelectedProject(project);
      window.history.replaceState(null, '', `#project/${project.id}`);
    }
  };

  const handleProjectStep = (dir: -1 | 1) => {
    if (!selectedProject) return;
    const idx = filteredProjects.findIndex((p) => p.id === selectedProject.id);
    if (idx === -1) return;
    const nextIdx = (idx + dir + filteredProjects.length) % filteredProjects.length;
    const next = filteredProjects[nextIdx];
    setSelectedProject(next);
    window.history.replaceState(null, '', `#project/${next.id}`);
  };

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setFormState('sending');
    try {
      const res = await fetch(PROFILE.formspreeUrl, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('Request failed');
      setFormState('success');
      form.reset();
    } catch {
      setFormState('error');
    }
  };

  return (
    <div ref={rootRef} className="relative min-h-screen text-[#F4F8FF]">
      {/* Unified atmospheric scene stage (Flow MP4 by default; animated WebP only if playback is blocked) */}
      <SceneStage reducedMotion={reducedMotion} layoutKey={`${filter}-${lang}`} />

      {/* Clean Minimal Navigation */}
      <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-3 sm:pt-4">
        <nav
          aria-label="Primary"
          className="mx-auto max-w-6xl flex items-center justify-between rounded-full border border-white/15 bg-[#090D1F]/96 md:bg-[#090D1F]/76 md:backdrop-blur-md px-3.5 sm:px-5 py-2 shadow-[0_12px_32px_-14px_rgba(2,5,18,0.85)]"
        >
          <button
            type="button"
            onClick={() => scrollTo('home')}
            className="flex items-center gap-2 text-left cursor-pointer"
          >
            <span className="h-2 w-2 rounded-full bg-[#F5B971]" />
            <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-white">
              Agung<span className="text-[#F5B971]">.</span>
            </span>
          </button>

          <div className="hidden lg:flex items-center gap-4 xl:gap-6">
            {NAV_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                className="text-xs font-medium text-[#D5DCEE] transition hover:text-[#F5B971] cursor-pointer"
              >
                {copy.nav[id]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'id' ? 'en' : 'id'))}
              className="rounded-full border border-white/18 bg-[#090D1F]/80 px-2.5 py-1.5 font-tech text-[11px] font-medium text-white transition hover:border-[#F5B971]/65 cursor-pointer"
              aria-label="Switch language"
            >
              {lang === 'id' ? 'ID · EN' : 'EN · ID'}
            </button>

            <AmbientAudio lang={lang} />

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden flex h-8 w-8 items-center justify-center rounded-full border border-white/18 bg-[#090D1F]/85 text-white cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X weight="bold" className="h-4 w-4" /> : <List weight="duotone" className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="lg:hidden mx-auto mt-2 max-w-6xl rounded-2xl p-3 flex flex-col gap-1 border border-white/20 bg-[#090D1F] shadow-2xl"
            >
              {NAV_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollTo(id)}
                  className="rounded-xl px-4 py-2.5 text-left text-sm font-medium text-[#E7ECF7] hover:bg-white/10 hover:text-[#F5B971] cursor-pointer"
                >
                  {copy.nav[id]}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative z-10 px-4 sm:px-6 lg:px-8">
        {/* ======================== HERO: ABOVE-THE-FOLD PROOF ======================== */}
        <section
          id="home"
          className="mx-auto max-w-6xl min-h-[100svh] flex flex-col justify-center pt-24 pb-10 sm:pt-28 sm:pb-12"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end lg:items-center"
          >
            <div className="lg:col-span-7 space-y-6 lg:pb-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F5B971]/40 bg-[#090D1F]/75 px-3.5 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F5B971]" />
                <span className="font-tech text-xs text-[#FBE0BC]">
                  {copy.hero.eyebrow}
                </span>
              </div>

              <div className="space-y-3">
                <p className="font-tech text-xs sm:text-sm uppercase tracking-[0.14em] text-[#F5B971] sky-text">
                  {copy.hero.role}
                </p>
                <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold tracking-tight text-white leading-[1.05] sky-text">
                  {PROFILE.name}
                </h1>
              </div>

              <p className="text-base sm:text-xl text-[#E7ECF7] max-w-2xl leading-relaxed sky-text">
                {copy.hero.headline}
              </p>

              <p className="font-tech text-xs sm:text-[13px] text-[#B9C4DA] sky-text">
                {copy.hero.sub}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => scrollTo('projects')}
                  className="btn-accent inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold cursor-pointer"
                >
                  {copy.hero.ctaPrimary}
                  <ArrowRight weight="bold" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('contact')}
                  className="btn-secondary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium cursor-pointer"
                >
                  {copy.hero.ctaSecondary}
                </button>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-tech text-[#D5DCEE] hover:text-[#F5B971] transition"
                >
                  <GithubLogo weight="duotone" className="h-4 w-4" />
                  GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Instant above-the-fold proof metrics */}
              <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-6 border-t border-white/15 max-w-xl">
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-semibold text-white leading-tight">
                    {copy.hero.stat1Val}
                  </div>
                  <div className="text-xs text-[#D5DCEE] mt-0.5 leading-snug">
                    {copy.hero.stat1Label}
                  </div>
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-semibold text-white leading-tight">
                    {copy.hero.stat2Val}
                  </div>
                  <div className="text-xs text-[#D5DCEE] mt-0.5 leading-snug">
                    {copy.hero.stat2Label}
                  </div>
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-semibold text-white leading-tight">
                    {copy.hero.stat3Val}
                  </div>
                  <div className="text-xs text-[#D5DCEE] mt-0.5 leading-snug">
                    {copy.hero.stat3Label}
                  </div>
                </div>
              </div>
            </div>

            {/* Seamless background-removed portrait — blends naturally into the dark night canvas */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end self-end">
              <div className="relative w-[260px] sm:w-[320px] lg:w-full lg:max-w-[420px] select-none">
                <div
                  className="hero-cutout-glow pointer-events-none absolute -inset-x-10 -top-10 bottom-8"
                  aria-hidden="true"
                />
                <img
                  src="/img/hero-agung-cutout.webp"
                  alt={PROFILE.name}
                  width={549}
                  height={926}
                  decoding="async"
                  fetchPriority="high"
                  className="hero-cutout-img relative z-10 w-full h-auto object-contain block mx-auto"
                />
              </div>
            </div>
          </motion.div>
        </section>

        {/* ================= SUMMARY STRIP ================= */}
        <section id="overview" className="mx-auto max-w-6xl py-16 sm:py-24">
          <div className="gsap-reveal surface-panel rounded-3xl p-6 sm:p-10">
            <div className="max-w-3xl mb-8">
              <p className="font-tech text-xs uppercase tracking-[0.18em] text-[#F5B971]">
                {copy.celestial.kicker}
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl text-white font-semibold leading-tight">
                {copy.celestial.quote}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#D5DCEE] leading-relaxed">
                {copy.celestial.sub}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { val: copy.celestial.stat1Val, label: copy.celestial.stat1Label, sub: copy.celestial.stat1Sub },
                { val: copy.celestial.stat2Val, label: copy.celestial.stat2Label, sub: copy.celestial.stat2Sub },
                { val: copy.celestial.stat3Val, label: copy.celestial.stat3Label, sub: copy.celestial.stat3Sub },
                { val: copy.celestial.stat4Val, label: copy.celestial.stat4Label, sub: copy.celestial.stat4Sub },
              ].map((s) => (
                <div key={s.label} className="space-y-1 border-l-2 border-[#F5B971]/60 pl-4">
                  <div className="font-display text-3xl sm:text-4xl font-semibold text-white">
                    {s.val}
                  </div>
                  <div className="text-sm font-medium text-[#E7ECF7]">{s.label}</div>
                  <div className="font-tech text-xs text-[#B9C4DA]">{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= ABOUT & 3 VISIBLE PRINCIPLES ================= */}
        <section id="about" className="mx-auto max-w-6xl py-16 sm:py-24">
          <div className="gsap-reveal mb-8 max-w-3xl">
            <p className="font-tech text-xs uppercase tracking-[0.18em] text-[#F5B971] sky-text">
              {copy.about.kicker}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-white leading-tight sky-text">
              {copy.about.title}
            </h2>
            <div className="accent-rule mt-5 max-w-xs" />
          </div>

          <div className="gsap-reveal space-y-6">
            <div className="surface-panel rounded-3xl p-6 sm:p-9 space-y-4 text-sm sm:text-base leading-relaxed text-[#D5DCEE] max-w-4xl">
              <p>{copy.about.p1}</p>
              <p>{copy.about.p2}</p>
              <p>{copy.about.p3}</p>
            </div>

            {/* All 3 principles immediately visible — zero unnecessary tab clicking */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {copy.about.hotspots.map((item) => (
                <div key={item.id} className="surface-panel rounded-2xl p-6 space-y-2">
                  <div className="font-tech text-xs uppercase tracking-[0.14em] text-[#F5B971]">
                    {item.label}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#D5DCEE]">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= EXPERIENCE TIMELINE ================= */}
        <section id="experience" className="mx-auto max-w-6xl py-16 sm:py-24">
          <div className="gsap-reveal text-center max-w-3xl mx-auto mb-10">
            <p className="font-tech text-xs uppercase tracking-[0.18em] text-[#F5B971] sky-text">
              {copy.experience.kicker}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-white sky-text">
              {copy.experience.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#D5DCEE] sky-text">
              {copy.experience.sub}
            </p>
          </div>

          <div className="gsap-reveal">
            <RailwayJourney lang={lang} focusId={experienceFocus} />
          </div>
        </section>

        {/* ================= EDUCATION & CERTIFICATIONS ================= */}
        <section id="education" className="mx-auto max-w-6xl py-16 sm:py-24">
          <div className="gsap-reveal mb-8 max-w-3xl">
            <p className="font-tech text-xs uppercase tracking-[0.18em] text-[#F5B971] sky-text">
              {copy.education.kicker}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-white sky-text">
              {copy.education.title}
            </h2>
          </div>

          <div className="gsap-reveal grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 surface-panel-strong rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#F5B971]/45 bg-[#F5B971]/12 text-[#F5B971]">
                    <GraduationCap weight="duotone" className="h-5 w-5" />
                  </span>
                  <div className="font-tech text-xs uppercase tracking-[0.14em] text-[#FBE0BC]">
                    {PROFILE.education.graduation[lang]}
                  </div>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl text-white font-semibold">
                  {PROFILE.education.school}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#D5DCEE]">
                  {PROFILE.education.degree[lang]}
                </p>
                <div className="mt-3 inline-flex rounded-full border border-[#F5B971]/45 bg-[#F5B971]/12 px-3 py-1 font-tech text-xs text-[#FBE0BC]">
                  IPK / GPA {PROFILE.education.gpa}
                </div>
                <p className="mt-5 text-sm leading-relaxed text-[#D5DCEE]">
                  {PROFILE.education.details[lang]}
                </p>
              </div>
              <ul className="mt-6 space-y-2 border-t border-white/12 pt-5">
                {PROFILE.education.highlights[lang].map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#E7ECF7] leading-relaxed">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F5B971]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <details className="surface-panel rounded-3xl p-6 sm:p-8 group">
                <summary className="cursor-pointer list-none flex items-start justify-between gap-4">
                  <div>
                    <div className="font-tech text-xs uppercase tracking-[0.16em] text-[#D5DCEE]">
                      {copy.education.certsTitle}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#D5DCEE]">
                      {copy.education.certsSummary}
                    </p>
                    <p className="mt-3 text-xs font-medium text-[#F5B971]">
                      {copy.education.certsToggle}
                    </p>
                  </div>
                  <Certificate weight="duotone" className="h-5 w-5 shrink-0 text-[#F5B971] mt-1" />
                </summary>
                <ul className="mt-5 space-y-3 border-t border-white/12 pt-5">
                  {CERTIFICATIONS.map((cert) => (
                    <li key={cert.title} className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                      <span className="text-sm text-white">{cert.title}</span>
                      <span className="font-tech text-xs text-[#B9C4DA]">
                        {cert.issuer} · {cert.year} · {cert.track[lang]}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </div>
        </section>

        {/* ================= SKILLS (SCANNABLE MATRIX + MAP) ================= */}
        <section id="skills" className="mx-auto max-w-6xl py-16 sm:py-24">
          <div className="gsap-reveal text-center max-w-3xl mx-auto mb-10">
            <p className="font-tech text-xs uppercase tracking-[0.18em] text-[#F5B971] sky-text">
              {copy.skills.kicker}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-white sky-text">
              {copy.skills.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#D5DCEE] sky-text">
              {copy.skills.sub}
            </p>
          </div>

          <div className="gsap-reveal">
            <ConstellationMap lang={lang} focusId={skillFocus} />
          </div>
        </section>

        {/* ================= PROJECTS PORTFOLIO ================= */}
        <section id="projects" className="mx-auto max-w-6xl py-16 sm:py-24">
          <div className="gsap-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="font-tech text-xs uppercase tracking-[0.18em] text-[#F5B971] sky-text">
                {copy.projects.kicker}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-white leading-tight sky-text">
                {copy.projects.title}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#D5DCEE] sky-text">
                {copy.projects.sub}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['all', 'workflow', 'ai', 'data', 'civic'] as ProjectCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition cursor-pointer ${
                    filter === cat
                      ? 'border-[#F5B971] bg-[#F5B971] text-[#090D1F]'
                      : 'border-white/18 bg-[#090D1F]/72 text-[#D5DCEE] hover:text-white hover:border-[#F5B971]/60'
                  }`}
                >
                  {copy.projects.filters[cat]}
                </button>
              ))}
            </div>
          </div>

          {spotlightProjects.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {spotlightProjects.map((project) => (
                <TiltCard
                  key={project.id}
                  onClick={() => {
                    setSelectedProject(project);
                    window.history.replaceState(null, '', `#project/${project.id}`);
                  }}
                  className="group surface-panel rounded-3xl p-4 sm:p-5 flex flex-col justify-between cursor-pointer hover:border-[#F5B971]/65"
                >
                  <div>
                    <ProjectVisual visual={project.visual} title={project.copy[lang].title} />

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-tech text-xs font-medium text-[#F5B971]">
                          {project.numeral}.
                        </span>
                        <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-tech text-[11px] text-[#E7ECF7]">
                          {project.badge[lang]}
                        </span>
                      </div>
                      <span className="font-tech text-[11px] text-[#F5B971]">
                        {copy.projects.featuredTag}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-display text-xl sm:text-2xl text-white font-semibold leading-snug group-hover:text-[#FBE0BC] transition-colors">
                      {project.copy[lang].title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#D5DCEE] line-clamp-3">
                      {project.copy[lang].hook}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/12 space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-tech text-sm font-medium text-[#F5B971]">
                        {lang === 'en' ? (project.metric.valueEn ?? project.metric.value) : project.metric.value}
                      </span>
                      <span className="text-xs text-[#B9C4DA] text-right">
                        {project.metric.label[lang]}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-white group-hover:text-[#F5B971] inline-flex items-center gap-1">
                        {copy.projects.openCase}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                      <span className="font-tech text-[11px] text-[#B9C4DA]">
                        {project.tags.slice(0, 2).join(' · ')}
                      </span>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          )}

          {supportingProjects.length > 0 && (
            <div className="mt-12">
              <div className="mb-5 max-w-2xl">
                <h3 className="font-display text-2xl text-white font-semibold">
                  {copy.projects.supportingTitle}
                </h3>
                <p className="mt-2 text-sm text-[#D5DCEE] leading-relaxed">
                  {copy.projects.supportingSub}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {supportingProjects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      setSelectedProject(project);
                      window.history.replaceState(null, '', `#project/${project.id}`);
                    }}
                    className="surface-panel rounded-2xl p-4 text-left transition hover:border-[#F5B971]/60 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-tech text-[11px] text-[#F5B971]">{project.numeral}.</span>
                          <span className="rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 font-tech text-[10px] text-[#E7ECF7]">
                            {project.badge[lang]}
                          </span>
                        </div>
                        <h4 className="mt-2 font-display text-lg text-white font-semibold leading-snug">
                          {project.copy[lang].title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#D5DCEE] line-clamp-2">
                          {project.copy[lang].hook}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="font-tech text-xs font-medium text-[#F5B971]">
                          {lang === 'en' ? (project.metric.valueEn ?? project.metric.value) : project.metric.value}
                        </div>
                        <div className="mt-1 text-[11px] text-[#B9C4DA] max-w-[7.5rem]">
                          {project.metric.label[lang]}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-white inline-flex items-center gap-1">
                        {copy.projects.openCase}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                      <span className="font-tech text-[11px] text-[#B9C4DA]">
                        {project.tags.slice(0, 2).join(' · ')}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <details className="mt-12 pt-8 border-t border-white/14">
            <summary className="cursor-pointer list-none text-center">
              <span className="font-tech text-xs uppercase tracking-[0.18em] text-[#D5DCEE] sky-text">
                {copy.projects.archiveTitle}
              </span>
              <span className="mt-2 block text-xs text-[#F5B971]">{copy.projects.archiveToggle}</span>
            </summary>
            <div className="mt-6">
              <LiveRepos lang={lang} />
            </div>
          </details>
        </section>

        {/* ================= SERVICES ================= */}
        <section id="services" className="mx-auto max-w-6xl py-16 sm:py-24">
          <div className="gsap-reveal mb-8 max-w-3xl">
            <p className="font-tech text-xs uppercase tracking-[0.18em] text-[#F5B971] sky-text">
              {copy.services.kicker}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-white leading-tight sky-text">
              {copy.services.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#D5DCEE] sky-text">
              {copy.services.sub}
            </p>
            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="btn-accent mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold cursor-pointer"
            >
              {copy.services.cta}
              <ArrowRight weight="bold" className="h-4 w-4" />
            </button>
          </div>

          <div className="gsap-reveal grid grid-cols-1 md:grid-cols-2 gap-4">
            {SERVICES.map((service) => (
              <article key={service.id} className="surface-panel rounded-3xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl text-white font-semibold leading-snug">
                    {service.title[lang]}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#D5DCEE]">
                    {service.outcome[lang]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openProjectById(service.projectId)}
                  className="self-start text-xs font-medium text-[#F5B971] inline-flex items-center gap-1 hover:text-[#FBE0BC] cursor-pointer"
                >
                  {copy.services.caseLink}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* ================= CONTACT & FOOTER ================= */}
        <section id="contact" className="mx-auto max-w-5xl pt-16 pb-20 sm:pt-24 sm:pb-24">
          <div className="gsap-reveal text-center max-w-3xl mx-auto mb-10">
            <p className="font-tech text-xs uppercase tracking-[0.18em] text-[#F5B971] sky-text">
              {copy.contact.kicker}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-white leading-tight sky-text">
              {copy.contact.headline}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#D5DCEE] sky-text">
              {copy.contact.sub}
            </p>
          </div>

          <div className="gsap-reveal grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-3">
              {[
                {
                  icon: EnvelopeSimple,
                  label: 'Email',
                  value: PROFILE.email,
                  href: `mailto:${PROFILE.email}`,
                },
                {
                  icon: WhatsappLogo,
                  label: 'WhatsApp',
                  value: PROFILE.whatsapp,
                  href: PROFILE.whatsappUrl,
                },
                {
                  icon: LinkedinLogo,
                  label: 'LinkedIn',
                  value: 'linkedin.com/in/agung-tri-mahmudi',
                  href: PROFILE.linkedinUrl,
                },
                {
                  icon: GithubLogo,
                  label: 'GitHub',
                  value: `@${PROFILE.githubUser}`,
                  href: PROFILE.githubUrl,
                },
              ].map((c) => {
                const Icon = c.icon;
                return (
                  <a
                    key={c.label}
                    href={c.href}
                    target={c.href.startsWith('http') ? '_blank' : undefined}
                    rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="surface-panel rounded-2xl p-4 flex items-center gap-4 transition hover:-translate-y-0.5 hover:border-[#F5B971]/60"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/14 bg-white/[0.06] text-[#F5B971]">
                      <Icon weight="duotone" className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-tech text-[11px] uppercase tracking-[0.14em] text-[#B9C4DA]">
                        {c.label}
                      </div>
                      <div className="text-sm font-medium text-white truncate">
                        {c.value}
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="lg:col-span-7 surface-panel-strong rounded-3xl p-6 sm:p-8 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="font-tech text-xs uppercase tracking-[0.14em] text-[#D5DCEE]">
                    {copy.contact.formName}
                  </span>
                  <input
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder={copy.contact.formNamePh}
                    className="w-full rounded-xl border border-white/18 bg-[#050814]/85 px-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-[#F5B971] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="font-tech text-xs uppercase tracking-[0.14em] text-[#D5DCEE]">
                    {copy.contact.formEmail}
                  </span>
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={copy.contact.formEmailPh}
                    className="w-full rounded-xl border border-white/18 bg-[#050814]/85 px-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-[#F5B971] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="font-tech text-xs uppercase tracking-[0.14em] text-[#D5DCEE]">
                  {copy.contact.formMsg}
                </span>
                <textarea
                  name="message"
                  rows={4}
                  required
                  placeholder={copy.contact.formMsgPh}
                  className="w-full rounded-xl border border-white/18 bg-[#050814]/85 px-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-[#F5B971] focus:outline-none resize-y"
                />
              </label>

              <button
                type="submit"
                disabled={formState === 'sending'}
                className="btn-accent inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                <PaperPlaneTilt weight="duotone" className="h-4 w-4" />
                {formState === 'sending' ? copy.contact.formSending : copy.contact.formSend}
              </button>

              {formState === 'success' && (
                <p className="flex items-center gap-2 text-xs text-[#FBE0BC]">
                  <CheckCircle weight="duotone" className="h-4 w-4 shrink-0 text-[#F5B971]" />
                  {copy.contact.formSuccess}
                </p>
              )}
              {formState === 'error' && (
                <p className="text-xs text-[#FBE0BC]">
                  {copy.contact.formError}{' '}
                  <a href={`mailto:${PROFILE.email}`} className="underline">
                    {PROFILE.email}
                  </a>
                </p>
              )}
            </form>
          </div>

          <footer className="mt-16 pt-8 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <p className="text-sm text-[#E7ECF7] sky-text">
              {copy.contact.farewell}
            </p>
            <p className="font-tech text-xs text-[#B9C4DA] sky-text">
              © 2026 {PROFILE.name} · {copy.contact.footer}
            </p>
          </footer>
        </section>
      </main>

      <ProjectModal
        project={selectedProject}
        lang={lang}
        onClose={() => {
          setSelectedProject(null);
          if (window.location.hash.startsWith('#project/')) {
            window.history.replaceState(null, '', '#projects');
          }
        }}
        onPrev={() => handleProjectStep(-1)}
        onNext={() => handleProjectStep(1)}
      />

      <TanyaAgungLauncher
        lang={lang}
        hidden={Boolean(selectedProject)}
        onNavigate={navigateFromAssistant}
      />
    </div>
  );
}

export default App;
