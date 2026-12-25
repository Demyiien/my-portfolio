import { useRef, useState } from 'react';
import { ArrowUpRight, ExternalLink, FolderKanban, Lock, Trophy } from 'lucide-react';
import { getProject, projects } from '@/data/projects';
import { useProjectReadme } from '@/hooks/useProjectReadme';
import GithubIcon from './GithubIcon';
import MarkdownViewer from './MarkdownViewer';

type Filter = 'all' | 'games' | 'web' | 'ai-tools';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'games', label: 'Games' },
  { id: 'web', label: 'Web & Org' },
  { id: 'ai-tools', label: 'AI & Tools' },
];

function categoryOf(id: string): Filter {
  if (id === 'pasko-dash' || id === 'flappy-birb') return 'games';
  if (id === 'ragit' || id === 'fconvert' || id === 'tuo-unesco') return 'ai-tools';
  return 'web';
}

interface Props {
  onSelectProject: (id: string) => void;
  /** On narrow/mobile screens, clicking an item navigates straight into the full view */
  directOpen?: boolean;
}

export default function ProjectsFolder({ onSelectProject, directOpen = false }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const visible = filter === 'all' ? projects : projects.filter((p) => categoryOf(p.id) === filter);
  const [previewId, setPreviewId] = useState<string>(projects[0].id);
  const previewRef = useRef<HTMLElement>(null);

  const activeProject =
    visible.find((p) => p.id === previewId) ?? visible[0] ?? getProject(projects[0].id)!;
  const readme = useProjectReadme(activeProject);
  const repoUrl = `https://github.com/${activeProject.repo}`;

  return (
    <div className="ag-app-shell ag-split ag-view-enter">
      {/* Top directory bar */}
      <div className="ag-split-bar">
        <span className="ag-text inline-flex items-center gap-2 text-[12px] font-semibold">
          <FolderKanban size={14} className="ag-text-accent" aria-hidden="true" />
          <span>Projects</span>
          <span className="ag-font-mono ag-text-muted text-[11px] font-normal">
            {visible.length}
          </span>
        </span>
        <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-4">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`ag-tab ${filter === f.id ? 'ag-tab-active' : ''}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Split explorer: list left, live preview right */}
      <div className="ag-split-body">
        <div className="ag-split-list ag-scroll" role="listbox" aria-label="Projects">
          {visible.map((project, idx) => {
            const selected = !directOpen && project.id === activeProject.id;
            return (
              <button
                key={project.id}
                type="button"
                role="option"
                aria-selected={selected}
                data-selected={selected}
                onClick={() => {
                  const previewHidden =
                    directOpen ||
                    !previewRef.current ||
                    getComputedStyle(previewRef.current).display === 'none';
                  if (previewHidden) onSelectProject(project.id);
                  else setPreviewId(project.id);
                }}
                onDoubleClick={() => onSelectProject(project.id)}
                className="ag-split-item group"
              >
                <span className="ag-split-idx" aria-hidden="true">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="ag-split-name">
                    <span className="truncate">{project.name}</span>
                    {project.award && (
                      <Trophy size={12} className="ag-text-warn shrink-0" aria-hidden="true" />
                    )}
                  </span>
                  <span className="ag-split-sub">
                    {project.stamp} · {project.language}
                  </span>
                </span>
                <ArrowUpRight
                  size={13}
                  aria-hidden="true"
                  className="ag-text-accent shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                />
              </button>
            );
          })}
        </div>

        {/* Right preview pane (hidden on narrow containers via @container query) */}
        {!directOpen && (
          <section
            ref={previewRef}
            className="ag-split-preview ag-scroll"
            aria-label={`Preview of ${activeProject.name}`}
          >
            <div className="ag-preview-head">
              <div className="min-w-0">
                <p className="ag-font-mono ag-text-accent text-[10.5px] font-semibold tracking-[0.16em] uppercase">
                  {activeProject.stamp}
                </p>
                <h2 className="ag-font-display ag-phosphor-heading ag-text mt-1 text-2xl font-bold tracking-tight">
                  {activeProject.name}
                </h2>
                <p className="ag-text-secondary mt-1.5 text-[13px] leading-relaxed">
                  {activeProject.tagline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectProject(activeProject.id)}
                className="ag-btn shrink-0"
                title="Open in standalone window"
              >
                <span>Open view</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </button>
            </div>

            {activeProject.award && (
              <p className="ag-callout-gold mt-4">
                <Trophy size={14} className="ag-text-warn mt-0.5 shrink-0" aria-hidden="true" />
                <span>{activeProject.award}</span>
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              {activeProject.liveUrl && (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ag-btn ag-btn-primary"
                >
                  <span>{activeProject.liveLabel ?? 'Live demo'}</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              )}
              {activeProject.privateRepo ? (
                <span className="ag-font-mono ag-text-muted inline-flex items-center gap-1.5 text-[11.5px]">
                  <Lock size={12} className="ag-text-warn" aria-hidden="true" />
                  <span>{activeProject.repo} (private)</span>
                </span>
              ) : (
                <a href={repoUrl} target="_blank" rel="noreferrer" className="ag-link-inline text-[12px]">
                  <GithubIcon size={13} aria-hidden="true" />
                  <span>{activeProject.repo}</span>
                </a>
              )}
              {activeProject.extraLinks?.map((l) => (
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

            <p className="ag-font-mono ag-text-muted mt-3.5 text-[11px] leading-relaxed">
              <span className="ag-text-dim mr-1.5 text-[10px] tracking-wider uppercase">
                Tech:
              </span>{' '}
              {activeProject.technologies.join(' · ')}
            </p>

            {activeProject.contributions && (
              <div className="ag-callout-accent mt-4">
                <p className="ag-font-mono ag-text-accent mb-2 text-[10.5px] font-semibold tracking-[0.16em] uppercase">
                  My Contributions (@Demyiien)
                </p>
                <ul className="ag-text space-y-1.5 text-[12.5px] leading-relaxed">
                  {activeProject.contributions.map((c) => (
                    <li key={c} className="flex gap-2">
                      <span className="ag-text-accent" aria-hidden="true">
                        ▸
                      </span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <hr className="ag-divider my-5" />

            {readme.status === 'ready' ? (
              <MarkdownViewer content={readme.content} repo={activeProject.repo} />
            ) : (
              <p className="ag-font-mono ag-text-muted text-xs">
                Loading README<span className="ag-blink">_</span>
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
