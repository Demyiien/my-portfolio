import { useEffect, useRef } from 'react';
import type { LayoutMode, WindowKind, WorkspaceId } from '@/types';

interface Props {
  position: { x: number; y: number } | null;
  layoutMode: LayoutMode;
  workspace: WorkspaceId;
  onClose: () => void;
  onOpenLauncher: () => void;
  onOpenApp: (kind: WindowKind) => void;
  onToggleLayout: () => void;
  onSelectWorkspace: (ws: WorkspaceId) => void;
  onCloseAll: () => void;
  onReboot: () => void;
}

export default function ContextMenu({
  position,
  layoutMode,
  workspace,
  onClose,
  onOpenLauncher,
  onOpenApp,
  onToggleLayout,
  onSelectWorkspace,
  onCloseAll,
  onReboot,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!position) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [position, onClose]);

  if (!position) return null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const x = Math.min(position.x, vw - 224);
  const y = Math.min(position.y, vh - 300);

  const act = (fn: () => void) => () => {
    onClose();
    fn();
  };

  return (
    <div
      ref={ref}
      role="menu"
      aria-label="Desktop actions"
      style={{ translate: `${Math.max(8, x)}px ${Math.max(8, y)}px` }}
      className="os-ctx"
    >
      <button type="button" role="menuitem" onClick={act(onOpenLauncher)} className="os-ctx-item">
        <span>Rofi Launcher</span>
        <span className="os-ctx-hint">^K</span>
      </button>
      <button type="button" role="menuitem" onClick={act(() => onOpenApp('terminal'))} className="os-ctx-item">
        <span>Open terminal</span>
        <span className="os-ctx-hint">dsh</span>
      </button>
      <button type="button" role="menuitem" onClick={act(() => onOpenApp('projects'))} className="os-ctx-item">
        <span>Open projects/</span>
      </button>
      <button type="button" role="menuitem" onClick={act(() => onOpenApp('certificates'))} className="os-ctx-item">
        <span>Open certificates/</span>
      </button>
      <hr className="os-ctx-sep" />
      <button type="button" role="menuitem" onClick={act(onToggleLayout)} className="os-ctx-item">
        <span>Layout: {layoutMode === 'tile' ? 'Switch to Float' : 'Switch to Tile'}</span>
        <span className="os-ctx-hint">Alt+T</span>
      </button>
      <div className="os-ctx-ws" role="group" aria-label="Switch workspace">
        <span className="text-[10px] text-tk-dim">Workspace</span>
        <div className="flex gap-1">
          {([1, 2, 3] as WorkspaceId[]).map((ws) => (
            <button
              key={ws}
              type="button"
              onClick={act(() => onSelectWorkspace(ws))}
              className={`os-ctx-ws-btn ${workspace === ws ? 'os-ctx-ws-active' : ''}`}
            >
              {ws}
            </button>
          ))}
        </div>
      </div>
      <hr className="os-ctx-sep" />
      <button type="button" role="menuitem" onClick={act(onCloseAll)} className="os-ctx-item">
        <span>Close workspace windows</span>
      </button>
      <button type="button" role="menuitem" onClick={act(onReboot)} className="os-ctx-item os-ctx-danger">
        <span>Reboot session</span>
      </button>
    </div>
  );
}
