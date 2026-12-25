import { HelpCircle, Home, Search, Volume2, VolumeX } from 'lucide-react';
import type { OSWindowState } from '@/types';
import { AppGlyph } from './DesktopIcons';

interface Props {
  windows: OSWindowState[];
  activeWindowId: string | null;
  hasVisibleWindows: boolean;
  soundEnabled: boolean;
  clock: { time: string; shortTime: string; date: string };
  onGoHome: () => void;
  onOpenLauncher: () => void;
  onOpenKeybinds: () => void;
  onToggleSound: () => void;
  onTaskClick: (id: string) => void;
  registerOrigin: (key: string, el: HTMLElement | null) => void;
}

export default function Taskbar({
  windows,
  activeWindowId,
  hasVisibleWindows,
  soundEnabled,
  clock,
  onGoHome,
  onOpenLauncher,
  onOpenKeybinds,
  onToggleSound,
  onTaskClick,
  registerOrigin,
}: Props) {
  return (
    <footer className="os-bar" aria-label="Application dock">
      <div ref={(el) => registerOrigin('dock:center', el)} className="os-bar-inner">
        {/* Left: Home + Quick Search */}
        <div className="os-bar-group">
          <button
            type="button"
            onClick={onGoHome}
            data-active={!hasVisibleWindows}
            className="os-dock-btn os-dock-home"
            title="Show Home Screen"
            aria-label="Show Home Screen"
          >
            <Home size={14} aria-hidden="true" />
            <span className="hidden md:inline">Home</span>
          </button>

          <button
            type="button"
            onClick={onOpenLauncher}
            className="os-dock-btn os-dock-search"
            title="Quick Search (Ctrl+K)"
          >
            <Search size={13} aria-hidden="true" />
            <span>Search</span>
            <kbd className="os-kbd hidden sm:inline-flex">Ctrl K</kbd>
          </button>
        </div>

        <span className="os-bar-sep" aria-hidden="true" />

        {/* Center: Active app tabs — strictly vertically centered */}
        <div className="os-task-list" role="list" aria-label="Open applications">
          {windows.length === 0 ? (
            <span className="os-bar-empty">Ready · Choose an app or press Ctrl+K</span>
          ) : (
            windows.map((w) => {
              const active = !w.minimized && w.phase !== 'minimizing' && w.id === activeWindowId;
              const isMin = w.minimized || w.phase === 'minimizing';
              return (
                <button
                  key={w.id}
                  ref={(el) => registerOrigin(`dock:${w.id}`, el)}
                  type="button"
                  role="listitem"
                  onClick={() => onTaskClick(w.id)}
                  data-active={active}
                  data-minimized={isMin}
                  className="os-task-tab"
                  title={`${w.title}${isMin ? ' (minimized — click to restore)' : ''}`}
                >
                  <AppGlyph kind={w.kind} size={13} />
                  <span className="truncate">{w.title}</span>
                  <span className="os-task-indicator" aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>

        <span className="os-bar-sep" aria-hidden="true" />

        {/* Right: Sound, Shortcuts, Clock */}
        <div className="os-bar-group os-bar-right">
          <button
            type="button"
            data-sound-toggle
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute interface sounds' : 'Enable interface sounds'}
            onClick={onToggleSound}
            className="os-dock-btn os-dock-icon-only"
            title={soundEnabled ? 'Sound on · click to mute' : 'Enable interface sounds'}
          >
            {soundEnabled ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={onOpenKeybinds}
            className="os-dock-btn os-dock-icon-only hidden md:inline-flex"
            title="Keyboard shortcuts (?)"
            aria-label="Keyboard shortcuts"
          >
            <HelpCircle size={14} aria-hidden="true" />
          </button>

          <span className="os-bar-sep hidden sm:inline-block" aria-hidden="true" />

          <span className="os-bar-clock" title={`Cebu City, PH · ${clock.date}`}>
            <span className="os-bar-date hidden lg:inline">{clock.date}</span>
            <time className="os-bar-time tabular-nums">{clock.shortTime}</time>
          </span>
        </div>
      </div>
    </footer>
  );
}
