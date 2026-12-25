import { useRef, useState } from 'react';
import { ArrowUpRight, ExternalLink, Lock, Trophy } from 'lucide-react';
import { getProject, projects } from '@/data/projects';
import { useProjectReadme } from '@/hooks/useProjectReadme';
import GithubIcon from './GithubIcon';
import MarkdownViewer from './MarkdownViewer';

type Filter = 'all' | 'games' | 'web' | 'ai-tools';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'all' },
  { id: 'games', label: 'games' },
  { id: 'web', label: 'web/org' },
  { id: 'ai-tools', label: 'ai/tools' },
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
    <div className="lx-ranger tk-view-enter">
      {/* Top directory strip */}
      <div className="lx-ranger-bar">
        <span className="text-[11px] text-tk-dim">
          <span className="text-tk-red">$</span> ls -la ~/projects <span className="text-[#666]">({visible.length})</span>
        </span>
        <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-3 text-[11px]">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`lx-tab ${filter === f.id ? 'lx-tab-active' : ''}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ranger split: file list left, live preview right */}
      <div className="lx-ranger-split">
        <div className="lx-ranger-list terminal-scroll" role="listbox" aria-label="Project files">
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
                className="lx-ranger-item group"
              >
                <span className="lx-ranger-perm" aria-hidden="true">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="lx-ranger-name">
                    <span className="truncate">{project.name}</span>
                    {project.award && <Trophy size={11} className="shrink-0 text-tk-amber" aria-hidden="true" />}
                  </span>
                  <span className="lx-ranger-sub">{project.stamp} · {project.language}</span>
                </span>
                <ArrowUpRight
                  size={13}
                  aria-hidden="true"
                  className="shrink-0 text-tk-dim opacity-0 transition-opacity group-hover:opacity-100"
                />
              </button>
            );
          })}
        </div>

        {/* Right preview pane (hidden on narrow containers via @container query) */}
        {!directOpen && (
          <section ref={previewRef} className="lx-ranger-preview terminal-scroll" aria-label={`Preview of ${activeProject.name}`}>
            <div className="lx-preview-head">
              <div className="min-w-0">
                <p className="text-[10px] tracking-[0.18em] text-tk-red uppercase">{activeProject.stamp}</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">{activeProject.name}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#bdbdbd]">{activeProject.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectProject(activeProject.id)}
                className="lx-btn shrink-0"
                title="Pop out into standalone window"
              >
                <span>Pop out</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </button>
            </div>

            {activeProject.award && (
              <p className="lx-callout-gold mt-3">
                <Trophy size={13} className="shrink-0 text-tk-amber" aria-hidden="true" />
                <span>{activeProject.award}</span>
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
              {activeProject.liveUrl && (
                <a href={activeProject.liveUrl} target="_blank" rel="noreferrer" className="lx-btn lx-btn-primary">
                  <span>{activeProject.liveLabel ?? 'Live demo'}</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              )}
              {activeProject.privateRepo ? (
                <span className="inline-flex items-center gap-1.5 text-[11px] text-tk-dim">
                  <Lock size={11} className="text-tk-amber" aria-hidden="true" /> {activeProject.repo} (private)
                </span>
              ) : (
                <a href={repoUrl} target="_blank" rel="noreferrer" className="lx-link-inline">
                  <GithubIcon size={12} aria-hidden="true" /> {activeProject.repo}
                </a>
              )}
              {activeProject.extraLinks?.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="lx-link-inline text-tk-dim">
                  {l.label} <ExternalLink size={11} aria-hidden="true" />
                </a>
              ))}
            </div>

            <p className="mt-3 text-[11px] text-tk-dim">
              <span className="text-[#666]">tech: </span>
              {activeProject.technologies.join(' · ')}
            </p>

            {activeProject.contributions && (
              <div className="lx-callout-red mt-4">
                <p className="mb-1.5 text-[10px] font-bold tracking-[0.18em] text-tk-red uppercase">
                  My Contributions (@Demyiien)
                </p>
                <ul className="space-y-1 text-[12px] text-[#d5d5d5]">
                  {activeProject.contributions.map((c) => (
                    <li key={c}>▸ {c}</li>
                  ))}
                </ul>
              </div>
            )}

            <hr className="my-5 border-0 border-t border-tk-line" />

            {readme.status === 'ready' ? (
              <MarkdownViewer content={readme.content} repo={activeProject.repo} />
            ) : (
              <p className="text-xs text-tk-dim">
                loading README.md<span className="tk-blink">_</span>
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
