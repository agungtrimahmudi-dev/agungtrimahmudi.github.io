import React, { useEffect, useState } from 'react';
import { ArrowSquareOut, GitBranch } from '@phosphor-icons/react';
import { PROFILE, PROJECTS, UI_COPY } from '../data/profile';
import type { Lang } from '../data/profile';

interface GhRepo {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  updated_at: string;
}

const FEATURED_NAMES = new Set([
  ...PROJECTS.map((p) => p.github.split('/').pop()?.toLowerCase() ?? ''),
  PROFILE.githubUser.toLowerCase(),
  `${PROFILE.githubUser}.github.io`.toLowerCase(),
  'agungtrimahmudi.github.io',
]);

export const LiveRepos: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [repos, setRepos] = useState<GhRepo[]>([]);
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading');
  const copy = UI_COPY[lang].projects;

  useEffect(() => {
    let cancelled = false;
    fetch(`https://api.github.com/users/${PROFILE.githubUser}/repos?per_page=100&sort=updated`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<GhRepo[]>;
      })
      .then((data) => {
        if (cancelled) return;
        const others = data.filter((r) => !FEATURED_NAMES.has(r.name.toLowerCase()));
        setRepos(others);
        setStatus('ok');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === 'loading') {
    return (
      <p className="font-tech text-xs text-[#B9C4DA] text-center py-6">
        {copy.archiveLoading}
      </p>
    );
  }

  if (status === 'error' || repos.length === 0) {
    return (
      <div className="text-center py-6">
        <a
          href={PROFILE.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-[#FBE0BC] hover:text-white underline underline-offset-4"
        >
          {copy.archiveError}
          <ArrowSquareOut weight="duotone" className="h-4 w-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {repos.map((repo) => (
        <a
          key={repo.name}
          href={repo.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="group surface-panel rounded-2xl p-4 flex flex-col justify-between gap-3 transition duration-200 hover:-translate-y-0.5 hover:border-[#F5B971]/60"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <GitBranch weight="duotone" className="h-4 w-4 text-[#B9C4DA] shrink-0" />
              {repo.language && (
                <span className="font-tech text-[11px] text-[#F5B971]">
                  {repo.language}
                </span>
              )}
            </div>
            <h4 className="font-tech text-xs font-medium text-white group-hover:text-[#FBE0BC] break-words">
              {repo.name}
            </h4>
            {repo.description && (
              <p className="mt-1.5 text-xs leading-relaxed text-[#B9C4DA] line-clamp-3">
                {repo.description}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between text-[11px] font-tech text-[#B9C4DA] pt-2 border-t border-white/10">
            <span>
              {copy.updated} {repo.updated_at.slice(0, 10)}
            </span>
            <ArrowSquareOut weight="duotone" className="h-3.5 w-3.5 text-[#F5B971]" />
          </div>
        </a>
      ))}
    </div>
  );
};
