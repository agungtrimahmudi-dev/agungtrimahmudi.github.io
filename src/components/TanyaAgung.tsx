import React, { useEffect, useId, useRef, useState } from 'react';
import { PaperPlaneTilt, X } from '@phosphor-icons/react';
import { answerQuestion } from '../tanya/engine';
import { TANYA_COPY } from '../tanya/copy';
import type { AnswerResult, KnowledgeIndex, Lang } from '../tanya/types';

interface TanyaAgungProps {
  lang: Lang;
  open: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  result?: AnswerResult;
}

let indexPromise: Promise<KnowledgeIndex> | null = null;

function loadIndex(): Promise<KnowledgeIndex> {
  if (!indexPromise) {
    indexPromise = fetch('/tanya-agung/index.json').then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<KnowledgeIndex>;
    });
  }
  return indexPromise;
}

export const TanyaAgung: React.FC<TanyaAgungProps> = ({ lang, open, onClose, onNavigate }) => {
  const copy = TANYA_COPY[lang];
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState<KnowledgeIndex | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    loadIndex()
      .then((data) => {
        if (!cancelled) {
          setIndex(data);
          setLoadError(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !index) return;
    inputRef.current?.focus();
  }, [open, index]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusable = [
        ...panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((el) => !el.hasAttribute('disabled'));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus();
    };
  }, [open, onClose]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open]);

  const ask = (raw: string) => {
    const q = raw.trim();
    if (!q || !index) return;
    const result = answerQuestion(index, q, lang);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: q },
      { id: `a-${Date.now()}`, role: 'assistant', text: result.text, result },
    ]);
    setDraft('');
  };

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      className="tanya-panel surface-panel-strong"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <header className="tanya-header">
        <div>
          <p className="font-tech text-[11px] uppercase tracking-[0.16em] text-[#F5B971]">
            {copy.subtitle}
          </p>
          <h2 id={titleId} className="font-display text-xl font-semibold text-white">
            {copy.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition hover:border-[#F5B971] cursor-pointer"
          aria-label={copy.close}
        >
          <X weight="bold" className="h-4 w-4" />
        </button>
      </header>

      <div ref={listRef} className="tanya-thread modal-scroll" aria-live="polite">
        <div className="tanya-bubble tanya-bubble-bot">
          <p className="tanya-role">{copy.assistant}</p>
          <p>{copy.greeting}</p>
        </div>

        {loadError && <p className="text-sm text-[#FBE0BC]">{copy.loadError}</p>}
        {!index && !loadError && <p className="text-sm text-[#B9C4DA]">{copy.loading}</p>}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`tanya-bubble ${msg.role === 'user' ? 'tanya-bubble-user' : 'tanya-bubble-bot'}`}
          >
            <p className="tanya-role">{msg.role === 'user' ? copy.you : copy.assistant}</p>
            <p className="whitespace-pre-wrap">{msg.text}</p>
            {msg.result && msg.result.sources.length > 0 && (
              <div className="tanya-sources">
                <span className="font-tech text-[10px] uppercase tracking-[0.14em] text-[#B9C4DA]">
                  {copy.sources}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {msg.result.sources.map((src) => (
                    <a
                      key={src.href}
                      href={src.href}
                      className="tanya-source-link"
                      target={/^https?:/i.test(src.href) ? '_blank' : undefined}
                      rel={/^https?:/i.test(src.href) ? 'noopener noreferrer' : undefined}
                      onClick={(e) => {
                        if (/^https?:/i.test(src.href)) return;
                        e.preventDefault();
                        onNavigate(src.href);
                      }}
                    >
                      {src.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
            {msg.result?.declined && (
              <p className="tanya-contact-line">
                {copy.declinedHint}{' '}
                <a href={`mailto:${msg.result.contact.email}`}>{copy.email}</a>
                {' · '}
                <a href={msg.result.contact.whatsappUrl} target="_blank" rel="noopener noreferrer">
                  {copy.whatsapp}
                </a>
                {' · '}
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#contact');
                  }}
                >
                  {lang === 'en' ? 'Contact section' : 'Bagian Kontak'}
                </a>
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="tanya-starters">
        <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-[#B9C4DA]">
          {copy.startersLabel}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {copy.starters.map((q) => (
            <button
              key={q}
              type="button"
              className="tanya-chip"
              disabled={!index}
              onClick={() => ask(q)}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <form
        className="tanya-form"
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
      >
        <label className="sr-only" htmlFor="tanya-agung-input">
          {copy.inputLabel}
        </label>
        <input
          id="tanya-agung-input"
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={copy.placeholder}
          autoComplete="off"
          disabled={!index}
        />
        <button type="submit" className="btn-accent tanya-send" disabled={!index || !draft.trim()}>
          <PaperPlaneTilt weight="duotone" className="h-4 w-4" />
          <span>{copy.send}</span>
        </button>
      </form>
    </div>
  );
};

export default TanyaAgung;
