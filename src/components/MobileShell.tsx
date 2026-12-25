import type { ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight, RotateCcw, Search, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import mePhoto from '../../assets/images/me.jpg';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { certificates } from '@/data/certificates';
import type { WindowKind } from '@/types';
import { AppGlyph, DESKTOP_SHORTCUTS } from './DesktopIcons';

export interface MobileRoute {
  kind: WindowKind;
  itemId?: string;
}

interface Props {
  route: MobileRoute | null;
  clock: { shortTime: string; date: string };
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpen: (kind: WindowKind, itemId?: string) => void;
  onOpenLauncher: () => void;
  onBack: () => void;
  onHome: () => void;
  onReboot: () => void;
  title: string;
  backLabel: string;
  children: ReactNode;
}

export default function MobileShell({
  route,
  clock,
  soundEnabled,
  onToggleSound,
  onOpen,
  onOpenLauncher,
  onBack,
  onHome,
  onReboot,
  title,
  backLabel,
  children,
}: Props) {
  return (
    <div className="os-mobile-shell">
      {/* Slim retro phosphor status strip */}
      <header className="os-mobile-status">
        <div className="flex items-center gap-2">
          <span className="font-display text-xs font-semibold tracking-tight text-ag-text">
            Demyiien<span className="text-ag-accent">.</span>
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenLauncher}
            aria-label="Open quick search"
            className="os-mobile-status-btn"
          >
            <Search size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            data-sound-toggle
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
            onClick={onToggleSound}
            className="os-mobile-status-btn"
          >
            {soundEnabled ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
          </button>
          <time className="pl-1 font-mono tabular-nums text-[11px] text-ag-text">{clock.shortTime}</time>
        </div>
      </header>

      {route ? (
        <main className="os-mobile-app tk-view-enter" aria-label={title}>
          <div className="os-mobile-appbar">
            <button type="button" onClick={onBack} className="os-mobile-nav-btn" aria-label={`Back to ${backLabel}`}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{backLabel}</span>
            </button>
            <span className="min-w-0 flex-1 truncate text-center text-xs font-medium text-ag-text">{title}</span>
            <button
              type="button"
              onClick={onHome}
              className="os-mobile-nav-btn os-mobile-close-btn"
              aria-label="Return to home screen"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="content-pane min-h-0 flex-1 overflow-hidden">{children}</div>
        </main>
      ) : (
        <main className="os-mobile-home terminal-scroll" aria-label="Home screen">
          {/* Mobile Hero Widget */}
          <button type="button" onClick={() => onOpen('about')} className="os-mobile-hero group">
            <img
              src={mePhoto}
              alt={`Portrait of ${profile.fullName}`}
              decoding="async"
              className="os-mobile-avatar"
            />
            <div className="min-w-0 flex-1 text-left">
              <p className="font-mono text-[10px] tracking-[0.14em] text-ag-muted uppercase">
                {clock.date} · {profile.location}
              </p>
              <h1 className="mt-0.5 font-display text-2xl font-bold text-ag-text">
                {profile.name}
                <span className="text-ag-accent">.</span>
              </h1>
              <p className="truncate text-xs text-ag-accent-2">{profile.role}</p>
            </div>
            <ArrowUpRight
              size={16}
              className="shrink-0 text-ag-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ag-accent"
              aria-hidden="true"
            />
          </button>

          {/* Retro CRT App Grid */}
          <section aria-labelledby="mobile-apps-label" className="mt-5">
            <h2 id="mobile-apps-label" className="mb-3 font-mono text-[10px] tracking-[0.18em] text-ag-muted uppercase">
              Apps
            </h2>
            <div className="os-mobile-grid">
              {DESKTOP_SHORTCUTS.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  onClick={() => onOpen(item.kind)}
                  className={`os-mobile-app-icon os-icon-accent-${item.accent}`}
                >
                  <span className="os-mobile-squircle">
                    <AppGlyph kind={item.kind} size={22} />
                    {item.badge && (
                      <span className="os-tablet-badge" aria-hidden="true">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <span className="os-mobile-app-label">{item.label}</span>
                  <span className="text-[10px] text-ag-dim">{item.meta}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Featured Highlights */}
          <section aria-labelledby="mobile-featured-label" className="mt-6 border-t border-ag-border pt-4">
            <h2
              id="mobile-featured-label"
              className="mb-2.5 font-mono text-[10px] tracking-[0.18em] text-ag-muted uppercase"
            >
              Featured Highlights
            </h2>
            <div className="lx-list">
              <button type="button" onClick={() => onOpen('project', 'pasko-dash')} className="lx-row group">
                <Trophy size={16} className="shrink-0 text-ag-warn" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="lx-row-title">Pasko Dash · Latest Project</span>
                  <span className="lx-row-desc">Featured Highlight · 1st Place Champion — GDG CTU Main Game Jam 2026</span>
                </span>
                <ArrowUpRight size={15} className="shrink-0 text-ag-muted group-hover:text-ag-accent" aria-hidden="true" />
              </button>

              <button type="button" onClick={() => onOpen('project', 'ttsp-newsroom')} className="lx-row group">
                <span className="shrink-0 text-ag-accent-2">
                  <AppGlyph kind="projects" size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="lx-row-title">TTSP-Newsroom</span>
                  <span className="lx-row-desc">Editorial calendar, live dashboard &amp; admin roles</span>
                </span>
                <ArrowUpRight size={15} className="shrink-0 text-ag-muted group-hover:text-ag-accent" aria-hidden="true" />
              </button>
            </div>
          </section>

          <footer className="mt-auto flex items-center justify-between border-t border-ag-border pt-4 font-mono text-[10px] text-ag-muted">
            <span>
              {projects.length} projects · {certificates.length} verified certs
            </span>
            <button type="button" onClick={onReboot} className="inline-flex items-center gap-1.5 hover:text-ag-accent">
              <RotateCcw size={11} aria-hidden="true" /> Restart
            </button>
          </footer>
        </main>
      )}
    </div>
  );
}
