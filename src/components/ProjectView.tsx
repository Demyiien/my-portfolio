import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Lock, Trophy } from 'lucide-react';
import GithubIcon from './GithubIcon';
import type { Project } from '@/types';
import { projects } from '@/data/projects';
import { useProjectReadme } from '@/hooks/useProjectReadme';
import MarkdownViewer from './MarkdownViewer';

type Mode = 'readme' | 'raw' | 'overview';

const MODES: { id: Mode; label: string }[] = [
  { id: 'readme', label: 'README' },
  { id: 'raw', label: 'Raw' },
  { id: 'overview', label: 'Overview' },
];

interface Props {
  project: Project;
  onSelect: (id: string) => void;
}

export default function ProjectView({ project, onSelect }: Props) {
  const [mode, setMode] = useState<Mode>('readme');
  const readme = useProjectReadme(project);

  const index = projects.findIndex((p) => p.id === project.id);
  const safeIndex = index >= 0 ? index : 0;
  const prev = projects[(safeIndex - 1 + projects.length) % projects.length];
  const next = projects[(safeIndex + 1) % projects.length];
  const repoUrl = `https://github.com/${project.repo}`;

  return (
    <article
      className="ag-app-shell ag-project-view ag-scroll ag-view-enter flex h-full min-h-0 flex-col"
      tabIndex={0}
      aria-label={`${project.name} project details`}
    >
      {/* Unified scrolling header — scrolls seamlessly with content */}
      <header className="project-header ag-project-header shrink-0 px-5 pt-5 pb-4 md:px-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="ag-font-mono ag-text-muted text-[11px]">
            Projects / <span className="ag-text-secondary">{project.id}</span>
          </p>
          <span className="ag-font-mono ag-text-accent text-[10.5px] font-semibold tracking-[0.16em] uppercase">
            {project.stamp}
          </span>
        </div>

        <h1 className="ag-font-display ag-phosphor-heading ag-text mt-1.5 text-2xl font-bold tracking-tight md:text-3xl">
          {project.name}
        </h1>
        <p className="ag-text-secondary mt-1.5 max-w-2xl text-[13.5px] leading-relaxed">
          {project.tagline}
        </p>

        {project.award && (
          <p className="ag-callout-gold mt-3.5" role="note">
            <Trophy size={14} className="ag-text-warn mt-0.5 shrink-0" aria-hidden="true" />
            <span>{project.award}</span>
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="ag-btn ag-btn-primary">
              <span>{project.liveLabel ?? 'Live demo'}</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
          {project.privateRepo ? (
            <span
              className="ag-font-mono ag-text-muted inline-flex items-center gap-1.5 text-[11.5px]"
              title="Private organization repository"
            >
              <Lock size={12} className="ag-text-warn shrink-0" aria-hidden="true" />
              <span className="break-all">{project.repo}</span>
              <span className="ag-text-warn">(private)</span>
            </span>
          ) : (
            <a href={repoUrl} target="_blank" rel="noreferrer" className="ag-link-inline text-[12px]">
              <GithubIcon size={13} className="shrink-0" aria-hidden="true" />
              <span className="break-all">{project.repo}</span>
            </a>
          )}
          {project.extraLinks?.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="ag-link-inline ag-text-muted text-[12px]"
            >
              <span>{l.label}</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          ))}
        </div>

        <p
          className="ag-font-mono ag-text-muted mt-3.5 text-[11px] leading-relaxed"
          aria-label="Project technologies"
        >
          <span className="ag-text-dim mr-1.5 text-[10px] tracking-wider uppercase">
            Tech:
          </span>{' '}
          {project.technologies.join(' · ')}
        </p>
      </header>

      {/* Mode tabs — flows naturally with the unified page scroll */}
      <div className="project-modes ag-project-modes flex shrink-0 flex-wrap items-center gap-4 px-5 py-2 md:px-7">
        <div role="group" aria-label="View mode" className="flex gap-5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`ag-tab text-[12px] ${mode === m.id ? 'ag-tab-active' : ''}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <SourceBadge state={readme} privateRepo={project.privateRepo} />
      </div>

      {/* Reading surface */}
      <div
        key={mode}
        className="project-reader flex flex-1 flex-col"
        role="region"
        aria-label={`${project.name} ${mode} content`}
      >
        <div className="flex-1 px-5 py-5 md:px-7">
          {project.contributions && mode !== 'raw' && (
            <section className="ag-callout-accent mb-6" aria-labelledby="contrib-heading">
              <h2
                id="contrib-heading"
                className="ag-font-mono ag-text-accent mb-2 text-[10.5px] font-semibold tracking-[0.16em] uppercase"
              >
                My Contributions (@Demyiien)
              </h2>
              <ul className="ag-text space-y-1.5 text-[12.5px] leading-relaxed">
                {project.contributions.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="ag-text-accent" aria-hidden="true">
                      ▸
                    </span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {mode === 'overview' ? (
            <Overview project={project} />
          ) : readme.status === 'loading' ? (
            <p className="ag-font-mono ag-text-muted text-xs">
              Loading README<span className="ag-blink">_</span>
            </p>
          ) : readme.status === 'error' ? (
            <p className="ag-font-mono ag-text-error text-xs">
              Could not load README.{' '}
              {!project.privateRepo && (
                <a className="ag-link-inline" href={repoUrl} target="_blank" rel="noreferrer">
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

        <footer className="ag-border-t mt-auto flex items-center justify-between px-5 py-3 text-[12px] md:px-7">
          <button
            type="button"
            onClick={() => onSelect(prev.id)}
            className="ag-text-muted ag-hover-accent flex items-center gap-1"
          >
            <ChevronLeft size={14} aria-hidden="true" />
            <span>{prev.name}</span>
          </button>
          <span className="ag-font-mono ag-text-dim text-[11px] tabular-nums">
            {safeIndex + 1} / {projects.length}
          </span>
          <button
            type="button"
            onClick={() => onSelect(next.id)}
            className="ag-text-muted ag-hover-accent flex items-center gap-1"
          >
            <span>{next.name}</span>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </footer>
      </div>
    </article>
  );
}

function SourceBadge({
  state,
  privateRepo,
}: {
  state: ReturnType<typeof useProjectReadme>;
  privateRepo?: boolean;
}) {
  if (state.status !== 'ready') return null;
  const live = state.source === 'live';
  return (
    <span
      className={`ag-font-mono ml-auto text-[10px] tracking-widest uppercase ${
        live ? 'ag-text-success' : 'ag-text-dim'
      }`}
    >
      {live ? 'Live · GitHub' : privateRepo ? 'Curated · Private' : 'Snapshot'}
    </span>
  );
}

function RawView({ content }: { content: string }) {
  const lines = content.replace(/\n$/, '').split('\n');
  return (
    <pre className="ag-raw-code ag-scroll ag-font-mono overflow-x-auto py-3 text-[12px] leading-relaxed">
      <code>
        {lines.map((line, i) => (
          <div key={i} className="ag-raw-line flex">
            <span
              aria-hidden="true"
              className="ag-text-dim w-12 shrink-0 pr-3 text-right select-none"
            >
              {i + 1}
            </span>
            <span className="ag-text pr-4 whitespace-pre">{line || ' '}</span>
          </div>
        ))}
      </code>
    </pre>
  );
}

function Overview({ project }: { project: Project }) {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="ag-font-mono ag-text-accent mb-2 text-[10.5px] font-semibold tracking-[0.18em] uppercase">
          Summary
        </h2>
        <p className="ag-text-secondary text-[13.5px] leading-relaxed">
          {project.description}
        </p>
      </section>
      <section>
        <h2 className="ag-font-mono ag-text-accent mb-2 text-[10.5px] font-semibold tracking-[0.18em] uppercase">
          Highlights
        </h2>
        <ul className="ag-text space-y-2 text-[13px] leading-relaxed">
          {project.highlights.map((h) => (
            <li key={h} className="flex gap-2">
              <span className="ag-text-accent" aria-hidden="true">
                ▸
              </span>
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="ag-font-mono ag-text-accent mb-2 text-[10.5px] font-semibold tracking-[0.18em] uppercase">
          Tech Stack
        </h2>
        <p className="ag-font-mono ag-text-secondary text-xs leading-relaxed">
          {project.technologies.join(' · ')}
        </p>
      </section>
    </div>
  );
}
