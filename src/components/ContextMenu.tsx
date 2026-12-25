import { useEffect, useRef } from 'react';
import type { StageSize, WindowKind, WorkspaceId } from '@/types';

interface Props {
  position: { x: number; y: number } | null;
  containerSize: StageSize;
  workspace: WorkspaceId;
  onClose: () => void;
  onOpenLauncher: () => void;
  onOpenApp: (kind: WindowKind) => void;
  onSelectWorkspace: (ws: WorkspaceId) => void;
  onCloseAll: () => void;
  onReboot: () => void;
}

export default function ContextMenu({
  position,
  containerSize,
  workspace,
  onClose,
  onOpenLauncher,
  onOpenApp,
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

  const menuW = 224;
  const menuH = 276;
  const maxX = Math.max(8, containerSize.width - menuW - 8);
  const maxY = Math.max(8, containerSize.height - menuH - 8);
  const x = Math.min(Math.max(8, position.x), maxX);
  const y = Math.min(Math.max(8, position.y), maxY);

  const act = (fn: () => void) => () => {
    onClose();
    fn();
  };

  return (
    <div
      ref={ref}
      role="menu"
      aria-label="Desk actions"
      style={{ transform: `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)` }}
      className="os-ctx"
    >
      <button type="button" role="menuitem" onClick={act(onOpenLauncher)} className="os-ctx-item">
        <span>Quick Search</span>
        <span className="os-ctx-hint">Ctrl+K</span>
      </button>
      <button type="button" role="menuitem" onClick={act(() => onOpenApp('about'))} className="os-ctx-item">
        <span>Open About Me</span>
      </button>
      <button type="button" role="menuitem" onClick={act(() => onOpenApp('projects'))} className="os-ctx-item">
        <span>Open Projects</span>
      </button>
      <button type="button" role="menuitem" onClick={act(() => onOpenApp('certificates'))} className="os-ctx-item">
        <span>Open Certificates</span>
      </button>
      <button type="button" role="menuitem" onClick={act(() => onOpenApp('terminal'))} className="os-ctx-item">
        <span>Open Console</span>
      </button>
      <hr className="os-ctx-sep" />
      <div className="os-ctx-ws" role="group" aria-label="Switch workspace">
        <span className="font-mono text-[10px] text-ag-muted">Workspace</span>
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
        <span>Close All Windows</span>
      </button>
      <button type="button" role="menuitem" onClick={act(onReboot)} className="os-ctx-item os-ctx-danger">
        <span>Restart CRT Display</span>
      </button>
    </div>
  );
}
