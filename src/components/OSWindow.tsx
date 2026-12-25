import { useRef, useState, type ReactNode } from 'react';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import type { OSWindowState } from '@/types';
import { BAR_HEIGHT } from '@/hooks/useWindowManager';
import { AppGlyph } from './DesktopIcons';

interface Props {
  win: OSWindowState;
  focused: boolean;
  tiledRect?: { x: number; y: number; width: number; height: number };
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (rect: { x: number; y: number; width: number; height: number }) => void;
  onBreakTile: () => void;
  onDragStateChange?: (dragging: boolean) => void;
  children: ReactNode;
}

type ResizeEdge = 'e' | 's' | 'w' | 'se';
const MIN_W = 360;
const MIN_H = 280;

export default function OSWindow({
  win,
  focused,
  tiledRect,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  onResize,
  onBreakTile,
  onDragStateChange,
  children,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef<{ pointerId: number; startX: number; startY: number; winX: number; winY: number } | null>(
    null,
  );
  const resizeOrigin = useRef<{
    pointerId: number;
    edge: ResizeEdge;
    startX: number;
    startY: number;
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);

  if (win.minimized) return null;

  const isTiled = Boolean(tiledRect && !win.maximized);
  const activeX = isTiled ? tiledRect!.x : win.x;
  const activeY = isTiled ? tiledRect!.y : win.y;
  const activeW = isTiled ? tiledRect!.width : win.width;
  const activeH = isTiled ? tiledRect!.height : win.height;

  const onHeaderPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || win.maximized) return;
    if ((e.target as Element).closest('button, a')) return;
    if (isTiled) {
      onMove(activeX, activeY);
      onResize({ x: activeX, y: activeY, width: activeW, height: activeH });
      onBreakTile();
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      winX: activeX,
      winY: activeY,
    };
    setDragging(true);
    onDragStateChange?.(true);
    onFocus();
  };

  const onHeaderPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragOrigin.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const nextX = Math.min(Math.max(-activeW + 180, drag.winX + dx), vw - 140);
    const nextY = Math.min(Math.max(4, drag.winY + dy), vh - BAR_HEIGHT - 36);
    onMove(Math.round(nextX), Math.round(nextY));
  };

  const endDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (dragOrigin.current?.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragOrigin.current = null;
    setDragging(false);
    onDragStateChange?.(false);
  };

  const startResize = (edge: ResizeEdge) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || win.maximized || isTiled) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeOrigin.current = {
      pointerId: e.pointerId,
      edge,
      startX: e.clientX,
      startY: e.clientY,
      x: win.x,
      y: win.y,
      w: win.width,
      h: win.height,
    };
    setDragging(true);
    onDragStateChange?.(true);
    onFocus();
  };

  const onResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = resizeOrigin.current;
    if (!r || r.pointerId !== e.pointerId) return;
    const dx = e.clientX - r.startX;
    const dy = e.clientY - r.startY;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let x = r.x;
    let w = r.w;
    let h = r.h;
    if (r.edge === 'e' || r.edge === 'se') {
      w = Math.min(Math.max(MIN_W, r.w + dx), vw - r.x - 6);
    }
    if (r.edge === 'w') {
      const nextW = Math.max(MIN_W, r.w - dx);
      const actualDx = r.w - nextW;
      x = Math.max(6, r.x + actualDx);
      w = r.w + (r.x - x);
    }
    if (r.edge === 's' || r.edge === 'se') {
      h = Math.min(Math.max(MIN_H, r.h + dy), vh - BAR_HEIGHT - r.y - 6);
    }
    onResize({ x: Math.round(x), y: r.y, width: Math.round(w), height: Math.round(h) });
  };

  const endResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (resizeOrigin.current?.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resizeOrigin.current = null;
    setDragging(false);
    onDragStateChange?.(false);
  };

  const style: React.CSSProperties = win.maximized
    ? {
        zIndex: win.zIndex,
        translate: '0px 0px',
        width: '100vw',
        height: `calc(100dvh - ${BAR_HEIGHT}px)`,
      }
    : {
        zIndex: win.zIndex,
        translate: `${activeX}px ${activeY}px`,
        width: `${activeW}px`,
        height: `${activeH}px`,
      };

  return (
    <section
      role="region"
      aria-label={win.title}
      data-focused={focused}
      data-dragging={dragging}
      data-maximized={win.maximized}
      data-tiled={isTiled}
      onPointerDown={onFocus}
      style={style}
      className="tk-window os-window"
    >
      <header
        onPointerDown={onHeaderPointerDown}
        onPointerMove={onHeaderPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={(e) => {
          if (!(e.target as Element).closest('button')) onToggleMaximize();
        }}
        className="tk-titlebar os-window-header"
      >
        <div className="os-window-title">
          <span className="os-window-title-icon">
            <AppGlyph kind={win.kind} size={13} />
          </span>
          <span className="truncate">
            <span className="text-tk-dim">demyiien@linux:</span>
            <span className={focused ? 'text-white' : 'text-[#9a9a9a]'}>{win.path}</span>
          </span>
          {isTiled && <span className="os-wm-tag">TILED</span>}
        </div>

        <div className="os-window-controls">
          <button
            type="button"
            onClick={onMinimize}
            aria-label={`Minimize ${win.title}`}
            title="Minimize"
            className="os-wm-btn"
          >
            <Minus size={11} strokeWidth={2.2} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleMaximize}
            aria-label={win.maximized ? `Restore ${win.title}` : `Maximize ${win.title}`}
            title={win.maximized ? 'Restore (Alt+M)' : 'Maximize (Alt+M)'}
            className="os-wm-btn"
          >
            {win.maximized ? (
              <Minimize2 size={10} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Maximize2 size={10} strokeWidth={2.2} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${win.title}`}
            title="Close (Alt+Q)"
            className="os-wm-btn os-wm-btn-close"
          >
            <X size={11} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="os-window-body content-pane">{children}</div>

      {!win.maximized && !isTiled && (
        <>
          <div
            aria-hidden="true"
            className="os-resize os-resize-e"
            onPointerDown={startResize('e')}
            onPointerMove={onResizeMove}
            onPointerUp={endResize}
            onPointerCancel={endResize}
          />
          <div
            aria-hidden="true"
            className="os-resize os-resize-w"
            onPointerDown={startResize('w')}
            onPointerMove={onResizeMove}
            onPointerUp={endResize}
            onPointerCancel={endResize}
          />
          <div
            aria-hidden="true"
            className="os-resize os-resize-s"
            onPointerDown={startResize('s')}
            onPointerMove={onResizeMove}
            onPointerUp={endResize}
            onPointerCancel={endResize}
          />
          <div
            aria-hidden="true"
            className="os-resize os-resize-se"
            onPointerDown={startResize('se')}
            onPointerMove={onResizeMove}
            onPointerUp={endResize}
            onPointerCancel={endResize}
          />
        </>
      )}
    </section>
  );
}
