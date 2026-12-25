import { Columns2, Command, HelpCircle, Square, Volume2, VolumeX } from 'lucide-react';
import type { LayoutMode, OSWindowState, WorkspaceId } from '@/types';
import { AppGlyph } from './DesktopIcons';

interface Props {
  workspace: WorkspaceId;
  workspaceCounts: Record<WorkspaceId, number>;
  windows: OSWindowState[];
  activeWindowId: string | null;
  layoutMode: LayoutMode;
  soundEnabled: boolean;
  clock: { time: string; date: string };
  onSelectWorkspace: (ws: WorkspaceId) => void;
  onToggleLayout: () => void;
  onOpenLauncher: () => void;
  onOpenKeybinds: () => void;
  onToggleSound: () => void;
  onTaskClick: (id: string) => void;
}

const WORKSPACES: { id: WorkspaceId; label: string }[] = [
  { id: 1, label: '1' },
  { id: 2, label: '2' },
  { id: 3, label: '3' },
];

export default function Taskbar({
  workspace,
  workspaceCounts,
  windows,
  activeWindowId,
  layoutMode,
  soundEnabled,
  clock,
  onSelectWorkspace,
  onToggleLayout,
  onOpenLauncher,
  onOpenKeybinds,
  onToggleSound,
  onTaskClick,
}: Props) {
  return (
    <footer className="os-bar" aria-label="Status bar">
      {/* Left: Launcher + Workspaces + WM layout */}
      <div className="os-bar-group">
        <button
          type="button"
          onClick={onOpenLauncher}
          className="os-bar-seg os-bar-run"
          title="Open command palette (Ctrl+K)"
        >
          <Command size={12} aria-hidden="true" />
          <span>RUN</span>
          <kbd className="os-kbd hidden sm:inline">^K</kbd>
        </button>

        <span className="os-bar-sep" aria-hidden="true" />

        <div role="group" aria-label="Workspaces" className="os-bar-ws">
          {WORKSPACES.map((ws) => {
            const active = workspace === ws.id;
            const count = workspaceCounts[ws.id];
            return (
              <button
                key={ws.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectWorkspace(ws.id)}
                data-active={active}
                data-occupied={count > 0}
                className="os-ws-btn"
                title={`Workspace ${ws.id} (Alt+${ws.id}) — ${count} window${count === 1 ? '' : 's'}`}
              >
                {ws.label}
              </button>
            );
          })}
        </div>

        <span className="os-bar-sep" aria-hidden="true" />

        <button
          type="button"
          onClick={onToggleLayout}
          aria-pressed={layoutMode === 'tile'}
          className="os-bar-seg"
          data-active={layoutMode === 'tile'}
          title="Toggle floating / tiling layout (Alt+T)"
        >
          {layoutMode === 'tile' ? (
            <Columns2 size={12} aria-hidden="true" />
          ) : (
            <Square size={11} aria-hidden="true" />
          )}
          <span>{layoutMode === 'tile' ? 'TILE' : 'FLOAT'}</span>
        </button>
      </div>

      <span className="os-bar-sep" aria-hidden="true" />

      {/* Center: Flat window strip for active workspace */}
      <div className="os-task-list" role="list" aria-label="Windows on workspace">
        {windows.length === 0 ? (
          <span className="px-2 text-[10px] text-tk-dim">ws:{workspace} idle — Ctrl+K to launch</span>
        ) : (
          windows.map((w) => {
            const active = !w.minimized && w.id === activeWindowId;
            return (
              <button
                key={w.id}
                type="button"
                role="listitem"
                onClick={() => onTaskClick(w.id)}
                data-active={active}
                data-minimized={w.minimized}
                className="os-task-tab"
                title={w.path}
              >
                <AppGlyph kind={w.kind} size={12} />
                <span className="truncate">{w.title}</span>
              </button>
            );
          })
        )}
      </div>

      {/* Right: System telemetry */}
      <div className="os-bar-group os-bar-right">
        <button
          type="button"
          onClick={onOpenKeybinds}
          className="os-bar-seg hidden md:inline-flex"
          title="Keyboard shortcuts (?)"
          aria-label="Keyboard shortcuts"
        >
          <HelpCircle size={12} aria-hidden="true" />
          <span>KEYS</span>
        </button>

        <span className="os-bar-sep hidden md:inline-block" aria-hidden="true" />

        <button
          type="button"
          data-sound-toggle
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Mute interface sounds' : 'Enable interface sounds'}
          onClick={onToggleSound}
          className="os-bar-seg"
          title={soundEnabled ? 'Sound on · click to mute' : 'Enable interface sounds'}
        >
          {soundEnabled ? <Volume2 size={12} aria-hidden="true" /> : <VolumeX size={12} aria-hidden="true" />}
          <span className="hidden lg:inline">{soundEnabled ? 'VOL:ON' : 'VOL:0'}</span>
        </button>

        <span className="os-bar-sep hidden sm:inline-block" aria-hidden="true" />

        <span className="os-bar-clock" title={`Cebu City, PH · ${clock.date}`}>
          <span className="hidden text-tk-dim sm:inline">{clock.date}</span>
          <time className="tabular-nums text-tk-text">{clock.time}</time>
        </span>
      </div>
    </footer>
  );
}
