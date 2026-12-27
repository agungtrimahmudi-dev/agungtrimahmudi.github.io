import React, { Suspense, lazy, useCallback, useState } from 'react';
import { ChatCircleDots } from '@phosphor-icons/react';
import { TANYA_COPY } from '../tanya/copy';
import type { Lang } from '../tanya/types';

const TanyaAgung = lazy(() => import('./TanyaAgung'));

interface TanyaAgungLauncherProps {
  lang: Lang;
  hidden?: boolean;
  onNavigate: (href: string) => void;
}

export const TanyaAgungLauncher: React.FC<TanyaAgungLauncherProps> = ({
  lang,
  hidden,
  onNavigate,
}) => {
  const copy = TANYA_COPY[lang];
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const openPanel = useCallback(() => {
    setLoaded(true);
    setOpen(true);
  }, []);

  const handleNavigate = useCallback(
    (href: string) => {
      setOpen(false);
      onNavigate(href);
    },
    [onNavigate],
  );

  if (hidden) return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          className="tanya-fab"
          onClick={openPanel}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={copy.fabAria}
        >
          <ChatCircleDots weight="duotone" className="h-5 w-5" />
          <span>{copy.fab}</span>
        </button>
      )}
      {loaded && (
        <Suspense fallback={null}>
          <TanyaAgung lang={lang} open={open} onClose={() => setOpen(false)} onNavigate={handleNavigate} />
        </Suspense>
      )}
    </>
  );
};
