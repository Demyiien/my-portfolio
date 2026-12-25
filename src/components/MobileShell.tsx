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
      {/* Slim Linux-style mobile status strip */}
      <header className="os-mobile-status">
        <div className="flex items-center gap-2">
          <span className="status-dot" aria-hidden="true" />
          <span className="text-white">
            demyiien<span className="text-tk-red">@linux</span>
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenLauncher}
            aria-label="Open command search"
            className="os-mobile-status-btn"
          >
            <Search size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            data-sound-toggle
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
            onClick={onToggleSound}
            className="os-mobile-status-btn"
          >
            {soundEnabled ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
          </button>
          <time className="pl-1 tabular-nums text-[11px] text-tk-text">{clock.shortTime}</time>
        </div>
      </header>

      {route ? (
        <main className="os-mobile-app tk-view-enter" aria-label={title}>
          <div className="os-mobile-appbar">
            <button type="button" onClick={onBack} className="os-mobile-nav-btn" aria-label={`Back to ${backLabel}`}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{backLabel}</span>
            </button>
            <span className="min-w-0 flex-1 truncate text-center text-xs text-white">{title}</span>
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
          {/* Flat Hero Strip — clear focal emphasis */}
          <button type="button" onClick={() => onOpen('about')} className="os-mobile-hero group">
            <img src={mePhoto} alt="" className="h-16 w-16 shrink-0 border border-tk-line object-cover grayscale" />
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] tracking-[0.18em] text-tk-dim uppercase">
                {clock.date} · {profile.location}
              </p>
              <h1 className="mt-0.5 font-display text-2xl font-bold text-white">
                {profile.name}
                <span className="text-tk-red">.</span>
              </h1>
              <p className="truncate text-[11px] text-tk-red">{profile.role}</p>
            </div>
            <ArrowUpRight size={16} className="shrink-0 text-tk-dim group-hover:text-tk-red" aria-hidden="true" />
          </button>

          {/* Clean Flat Directory Grid */}
          <section aria-labelledby="mobile-apps-label" className="mt-6 border-t border-tk-line pt-4">
            <h2 id="mobile-apps-label" className="mb-3 text-[10px] tracking-[0.2em] text-tk-dim uppercase">
              ~/desktop
            </h2>
            <div className="os-mobile-grid">
              {DESKTOP_SHORTCUTS.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  onClick={() => onOpen(item.kind)}
                  className={`os-mobile-app-icon os-icon-accent-${item.accent}`}
                >
                  <span className="os-mobile-glyph">
                    <AppGlyph kind={item.kind} size={22} />
                  </span>
                  <span className="os-mobile-app-label">{item.label}</span>
                  <span className="text-[9px] text-[#666]">{item.meta}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Highlighted Work — Flat hairline rows */}
          <section aria-labelledby="mobile-featured-label" className="mt-6 border-t border-tk-line pt-4">
            <h2 id="mobile-featured-label" className="mb-2 text-[10px] tracking-[0.2em] text-tk-dim uppercase">
              highlights
            </h2>
            <div className="lx-list">
              <button type="button" onClick={() => onOpen('project', 'pasko-dash')} className="lx-row group">
                <Trophy size={15} className="shrink-0 text-tk-amber" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="lx-row-title">Pasko Dash · 1st Place Champion</span>
                  <span className="lx-row-desc">GDG CTU Main Christmas Game Jam 2026</span>
                </span>
                <ArrowUpRight size={15} className="shrink-0 text-tk-dim group-hover:text-tk-red" aria-hidden="true" />
              </button>

              <button type="button" onClick={() => onOpen('project', 'ttsp-newsroom')} className="lx-row group">
                <AppGlyph kind="projects" size={15} />
                <span className="min-w-0 flex-1">
                  <span className="lx-row-title">TTSP-Newsroom</span>
                  <span className="lx-row-desc">Editorial calendar, live dashboard & admin roles</span>
                </span>
                <ArrowUpRight size={15} className="shrink-0 text-tk-dim group-hover:text-tk-red" aria-hidden="true" />
              </button>
            </div>
          </section>

          <footer className="mt-auto flex items-center justify-between border-t border-tk-line pt-4 text-[10px] text-tk-dim">
            <span>
              {projects.length} repos · {certificates.length} certs
            </span>
            <button type="button" onClick={onReboot} className="inline-flex items-center gap-1.5 hover:text-tk-red">
              <RotateCcw size={11} aria-hidden="true" /> reboot
            </button>
          </footer>
        </main>
      )}
    </div>
  );
}
