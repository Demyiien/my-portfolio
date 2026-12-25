import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Lock, Trophy } from 'lucide-react';
import GithubIcon from './GithubIcon';
import type { Project } from '@/types';
import { projects } from '@/data/projects';
import { useProjectReadme } from '@/hooks/useProjectReadme';
import MarkdownViewer from './MarkdownViewer';

type Mode = 'readme' | 'raw' | 'dossier';

const MODES: { id: Mode; label: string }[] = [
  { id: 'readme', label: 'README.md' },
  { id: 'raw', label: 'raw' },
  { id: 'dossier', label: 'dossier' },
];

interface Props {
  project: Project;
  onSelect: (id: string) => void;
}

export default function ProjectView({ project, onSelect }: Props) {
  const [mode, setMode] = useState<Mode>('readme');
  const readme = useProjectReadme(project);

  const index = projects.findIndex((p) => p.id === project.id);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const repoUrl = `https://github.com/${project.repo}`;

  return (
    <article className="tk-project-view flex h-full min-h-0 flex-col">
      {/* Flat header with clear visual hierarchy */}
      <header className="project-header terminal-scroll shrink-0 border-b border-tk-line px-5 pt-5 pb-4 md:px-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-[11px] text-tk-dim">
            <span className="text-tk-red">$</span> cd ~/projects/{project.id}
          </p>
          <span className="text-[10px] font-bold tracking-[0.18em] text-tk-red uppercase">{project.stamp}</span>
        </div>

        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white md:text-3xl">{project.name}</h1>
        <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[#cfcfcf]">{project.tagline}</p>

        {project.award && (
          <p className="lx-callout-gold mt-3.5" role="note">
            <Trophy size={14} className="shrink-0 text-tk-amber" aria-hidden="true" />
            <span>{project.award}</span>
          </p>
        )}

        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="lx-btn lx-btn-primary">
              <span>{project.liveLabel ?? 'Live demo'}</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
          {project.privateRepo ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-tk-dim" title="Private organization repository">
              <Lock size={12} className="shrink-0 text-tk-amber" aria-hidden="true" />
              <span className="break-all">{project.repo}</span>
              <span className="text-tk-amber">(private)</span>
            </span>
          ) : (
            <a href={repoUrl} target="_blank" rel="noreferrer" className="lx-link-inline">
              <GithubIcon size={13} className="shrink-0" aria-hidden="true" />
              <span className="break-all">{project.repo}</span>
            </a>
          )}
          {project.extraLinks?.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="lx-link-inline text-tk-dim">
              {l.label} <ExternalLink size={11} aria-hidden="true" />
            </a>
          ))}
        </div>

        <p className="mt-3 text-[11px] text-tk-dim" aria-label="Project technologies">
          <span className="text-[#666]">tech: </span>
          {project.technologies.join(' · ')}
        </p>
      </header>

      {/* Mode tabs — clean underline tabs, no pills */}
      <div className="project-modes z-10 flex shrink-0 flex-wrap items-center gap-4 border-b border-tk-line bg-[#0a0a0aee] px-5 py-2 md:px-7">
        <div role="group" aria-label="View mode" className="flex gap-4">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`lx-tab text-[11px] tracking-wider uppercase ${mode === m.id ? 'lx-tab-active' : ''}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <SourceBadge state={readme} privateRepo={project.privateRepo} />
      </div>

      {/* Scrollable reading surface */}
      <div
        key={mode}
        className="project-reader terminal-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain"
        role="region"
        aria-label={`${project.name} ${mode} content`}
        tabIndex={0}
      >
        <div className="flex-1 px-5 py-5 md:px-7">
          {project.contributions && mode !== 'raw' && (
            <section className="lx-callout-red mb-6" aria-labelledby="contrib-heading">
              <h2 id="contrib-heading" className="mb-2 text-[10px] font-bold tracking-[0.2em] text-tk-red uppercase">
                My Contributions (@Demyiien)
              </h2>
              <ul className="space-y-1.5 text-[12px] leading-relaxed text-[#d8d8d8]">
                {project.contributions.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="text-tk-red" aria-hidden="true">
                      ▸
                    </span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {mode === 'dossier' ? (
            <Dossier project={project} />
          ) : readme.status === 'loading' ? (
            <p className="text-xs text-tk-dim">
              fetching README.md<span className="tk-blink">_</span>
            </p>
          ) : readme.status === 'error' ? (
            <p className="text-xs text-tk-red">
              ERR: could not load README.md.{' '}
              {!project.privateRepo && (
                <a className="underline" href={repoUrl} target="_blank" rel="noreferrer">
                  Open on GitHub
                </a>
              )}
            </p>
          ) : mode === 'readme' ? (
            <MarkdownViewer content={readme.content} repo={project.repo} />
          ) : (
            <RawView content={readme.content} />
          )}
        </div>

        <footer className="flex items-center justify-between border-t border-tk-line px-5 py-3 text-[11px] md:px-7">
          <button type="button" onClick={() => onSelect(prev.id)} className="flex items-center gap-1 text-tk-dim hover:text-tk-red">
            <ChevronLeft size={14} aria-hidden="true" /> {prev.name}
          </button>
          <span className="text-[#555]">
            {index + 1} / {projects.length}
          </span>
          <button type="button" onClick={() => onSelect(next.id)} className="flex items-center gap-1 text-tk-dim hover:text-tk-red">
            {next.name} <ChevronRight size={14} aria-hidden="true" />
          </button>
        </footer>
      </div>
    </article>
  );
}

function SourceBadge({ state, privateRepo }: { state: ReturnType<typeof useProjectReadme>; privateRepo?: boolean }) {
  if (state.status !== 'ready') return null;
  const live = state.source === 'live';
  return (
    <span className={`ml-auto text-[10px] tracking-widest uppercase ${live ? 'text-tk-green' : 'text-tk-dim'}`}>
      {live ? 'live // github' : privateRepo ? 'curated // private' : 'snapshot'}
    </span>
  );
}

function RawView({ content }: { content: string }) {
  const lines = content.replace(/\n$/, '').split('\n');
  return (
    <pre className="terminal-scroll overflow-x-auto border-l-2 border-tk-line bg-[#060606] py-3 text-[12px] leading-relaxed">
      <code>
        {lines.map((line, i) => (
          <div key={i} className="flex hover:bg-white/[0.03]">
            <span aria-hidden="true" className="w-12 shrink-0 pr-3 text-right text-[#444] select-none">
              {i + 1}
            </span>
            <span className="pr-4 whitespace-pre text-[#d0d0d0]">{line || ' '}</span>
          </div>
        ))}
      </code>
    </pre>
  );
}

function Dossier({ project }: { project: Project }) {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-2 text-[10px] tracking-[0.22em] text-tk-dim uppercase">// summary</h2>
        <p className="text-[13px] leading-relaxed text-[#cfcfcf]">{project.description}</p>
      </section>
      <section>
        <h2 className="mb-2 text-[10px] tracking-[0.22em] text-tk-dim uppercase">// highlights</h2>
        <ul className="space-y-1.5 text-[13px] text-[#cfcfcf]">
          {project.highlights.map((h) => (
            <li key={h} className="flex gap-2">
              <span className="text-tk-red" aria-hidden="true">
                ▪
              </span>
              {h}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-2 text-[10px] tracking-[0.22em] text-tk-dim uppercase">// stack</h2>
        <p className="text-xs text-tk-text">{project.technologies.join(' · ')}</p>
      </section>
    </div>
  );
}
