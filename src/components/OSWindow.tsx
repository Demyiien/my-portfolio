import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import type { OSWindowState, StageSize, WindowPhase } from '@/types';
import { AppGlyph } from './DesktopIcons';

interface Props {
  win: OSWindowState;
  focused: boolean;
  stageSize: StageSize;
  stageRef: RefObject<HTMLElement | null>;
  getOriginPoint: (win: OSWindowState, mode: 'open' | 'minimize' | 'close') => { x: number; y: number };
  onAnimationComplete: (id: string, phase: WindowPhase) => void;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (rect: { x: number; y: number; width: number; height: number }) => void;
  onDragStateChange?: (dragging: boolean) => void;
  children: ReactNode;
}

type ResizeEdge = 'e' | 's' | 'w' | 'se';
const MIN_W = 360;
const MIN_H = 260;

const OPEN_DURATION_MS = 310;
const EXIT_DURATION_MS = 250;

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getStagePointerScale(stageEl: HTMLElement | null): { sx: number; sy: number } {
  if (!stageEl || stageEl.clientWidth === 0 || stageEl.clientHeight === 0) {
    return { sx: 1, sy: 1 };
  }
  const rect = stageEl.getBoundingClientRect();
  return {
    sx: rect.width / stageEl.clientWidth || 1,
    sy: rect.height / stageEl.clientHeight || 1,
  };
}

export default function OSWindow({
  win,
  focused,
  stageSize,
  stageRef,
  getOriginPoint,
  onAnimationComplete,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  onResize,
  onDragStateChange,
  children,
}: Props) {
  const windowRef = useRef<HTMLElement>(null);
  const [dragging, setDragging] = useState(false);

  const rafIdRef = useRef<number | null>(null);
  const pendingDragRef = useRef<{ x: number; y: number } | null>(null);
  const pendingResizeRef = useRef<{ x: number; y: number; width: number; height: number } | null>(null);

  const dragOrigin = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    winX: number;
    winY: number;
    scaleX: number;
    scaleY: number;
  } | null>(null);

  const resizeOrigin = useRef<{
    pointerId: number;
    edge: ResizeEdge;
    startX: number;
    startY: number;
    x: number;
    y: number;
    w: number;
    h: number;
    scaleX: number;
    scaleY: number;
  } | null>(null);

  const isAnimating = win.phase === 'opening' || win.phase === 'minimizing' || win.phase === 'closing';
  const isLeaving = win.phase === 'minimizing' || win.phase === 'closing';
  const hidden = win.minimized && !isLeaving;

  const activeX = win.maximized ? 0 : win.x;
  const activeY = win.maximized ? 0 : win.y;
  const activeW = win.maximized ? stageSize.width : win.width;
  const activeH = win.maximized ? stageSize.height : win.height;

  // Cancel any pending drag/resize RAF on unmount
  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) window.cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  // iOS / iPadOS-style GPU shoot-out (opening) & suck-in (minimizing / closing) animations
  useLayoutEffect(() => {
    const el = windowRef.current;
    if (!el || hidden) return;

    if (win.phase === 'open') {
      el.style.transition = '';
      el.style.willChange = '';
      el.style.opacity = '1';
      el.style.transform = `translate3d(${activeX}px, ${activeY}px, 0) scale(1)`;
      return;
    }

    const mode = win.phase === 'opening' ? 'open' : win.phase === 'minimizing' ? 'minimize' : 'close';
    const reduced = reducedMotion();

    if (reduced) {
      el.style.transition = 'opacity 110ms ease-out';
      el.style.transform = `translate3d(${activeX}px, ${activeY}px, 0) scale(1)`;
      el.style.opacity = win.phase === 'opening' ? '1' : '0';
      const t = window.setTimeout(() => {
        el.style.transition = '';
        onAnimationComplete(win.id, win.phase);
      }, 115);
      return () => window.clearTimeout(t);
    }

    const origin = getOriginPoint(win, mode);
    const centerX = activeX + activeW / 2;
    const centerY = activeY + activeH / 2;
    const dx = Math.round(origin.x - centerX);
    const dy = Math.round(origin.y - centerY);

    if (win.phase === 'opening') {
      el.style.transition = 'none';
      el.style.willChange = 'transform, opacity';
      el.style.transform = `translate3d(${activeX + dx}px, ${activeY + dy}px, 0) scale(0.14)`;
      el.style.opacity = '0';

      // Flush initial collapsed frame before springing out to full window
      void el.offsetWidth;

      el.style.transition = `transform ${OPEN_DURATION_MS}ms cubic-bezier(0.22, 1.08, 0.36, 1), opacity 200ms ease-out`;
      el.style.transform = `translate3d(${activeX}px, ${activeY}px, 0) scale(1)`;
      el.style.opacity = '1';

      const timer = window.setTimeout(() => {
        el.style.transition = '';
        el.style.willChange = '';
        onAnimationComplete(win.id, 'opening');
      }, OPEN_DURATION_MS + 16);

      return () => {
        window.clearTimeout(timer);
      };
    }

    // Minimizing or Closing — suck smoothly back into dock button or app tile
    el.style.transition = 'none';
    el.style.willChange = 'transform, opacity';
    el.style.transform = `translate3d(${activeX}px, ${activeY}px, 0) scale(1)`;
    el.style.opacity = '1';

    void el.offsetWidth;

    el.style.transition = `transform ${EXIT_DURATION_MS}ms cubic-bezier(0.4, 0, 0.2, 1), opacity 200ms ease-in`;
    el.style.transform = `translate3d(${activeX + dx}px, ${activeY + dy}px, 0) scale(0.12)`;
    el.style.opacity = '0';

    const timer = window.setTimeout(() => {
      el.style.transition = '';
      el.style.willChange = '';
      onAnimationComplete(win.id, win.phase);
    }, EXIT_DURATION_MS + 16);

    return () => {
      window.clearTimeout(timer);
    };
    // Re-trigger strictly on phase or animSeq changes (not every drag move)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win.phase, win.animSeq, hidden]);

  if (hidden) return null;

  const scheduleDomApply = (fn: () => void) => {
    if (rafIdRef.current !== null) window.cancelAnimationFrame(rafIdRef.current);
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      fn();
    });
  };

  const onHeaderPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || win.maximized || isLeaving) return;
    if ((e.target as Element).closest('button, a')) return;
    const { sx, sy } = getStagePointerScale(stageRef.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      winX: activeX,
      winY: activeY,
      scaleX: sx,
      scaleY: sy,
    };
    pendingDragRef.current = { x: activeX, y: activeY };
    if (windowRef.current) {
      windowRef.current.style.willChange = 'transform';
    }
    setDragging(true);
    onDragStateChange?.(true);
    onFocus();
  };

  const onHeaderPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragOrigin.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = (e.clientX - drag.startX) / drag.scaleX;
    const dy = (e.clientY - drag.startY) / drag.scaleY;
    const nextX = Math.round(Math.min(Math.max(-activeW + 180, drag.winX + dx), stageSize.width - 140));
    const nextY = Math.round(Math.min(Math.max(4, drag.winY + dy), stageSize.height - 40));
    pendingDragRef.current = { x: nextX, y: nextY };
    scheduleDomApply(() => {
      if (windowRef.current && pendingDragRef.current) {
        windowRef.current.style.transform = `translate3d(${pendingDragRef.current.x}px, ${pendingDragRef.current.y}px, 0) scale(1)`;
      }
    });
  };

  const endDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (dragOrigin.current?.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    const committed = pendingDragRef.current;
    dragOrigin.current = null;
    pendingDragRef.current = null;
    if (windowRef.current) {
      windowRef.current.style.willChange = '';
    }
    setDragging(false);
    onDragStateChange?.(false);
    if (committed && (committed.x !== win.x || committed.y !== win.y)) {
      onMove(committed.x, committed.y);
    }
  };

  const startResize = (edge: ResizeEdge) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || win.maximized || isLeaving) return;
    e.stopPropagation();
    const { sx, sy } = getStagePointerScale(stageRef.current);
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
      scaleX: sx,
      scaleY: sy,
    };
    pendingResizeRef.current = { x: win.x, y: win.y, width: win.width, height: win.height };
    if (windowRef.current) {
      windowRef.current.style.willChange = 'transform';
    }
    setDragging(true);
    onDragStateChange?.(true);
    onFocus();
  };

  const onResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = resizeOrigin.current;
    if (!r || r.pointerId !== e.pointerId) return;
    const dx = (e.clientX - r.startX) / r.scaleX;
    const dy = (e.clientY - r.startY) / r.scaleY;
    let x = r.x;
    let w = r.w;
    let h = r.h;
    if (r.edge === 'e' || r.edge === 'se') {
      w = Math.min(Math.max(MIN_W, r.w + dx), stageSize.width - r.x - 8);
    }
    if (r.edge === 'w') {
      const nextW = Math.max(MIN_W, r.w - dx);
      const actualDx = r.w - nextW;
      x = Math.max(8, r.x + actualDx);
      w = r.w + (r.x - x);
    }
    if (r.edge === 's' || r.edge === 'se') {
      h = Math.min(Math.max(MIN_H, r.h + dy), stageSize.height - r.y - 8);
    }
    const nextRect = { x: Math.round(x), y: r.y, width: Math.round(w), height: Math.round(h) };
    pendingResizeRef.current = nextRect;
    scheduleDomApply(() => {
      if (windowRef.current && pendingResizeRef.current) {
        const p = pendingResizeRef.current;
        windowRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(1)`;
        windowRef.current.style.width = `${p.width}px`;
        windowRef.current.style.height = `${p.height}px`;
      }
    });
  };

  const endResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (resizeOrigin.current?.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    const committed = pendingResizeRef.current;
    resizeOrigin.current = null;
    pendingResizeRef.current = null;
    if (windowRef.current) {
      windowRef.current.style.willChange = '';
    }
    setDragging(false);
    onDragStateChange?.(false);
    if (committed) {
      onResize(committed);
    }
  };

  const style: React.CSSProperties = win.maximized
    ? {
        zIndex: win.zIndex,
        transform: 'translate3d(0px, 0px, 0) scale(1)',
        width: '100%',
        height: '100%',
      }
    : {
        zIndex: win.zIndex,
        transform: `translate3d(${activeX}px, ${activeY}px, 0) scale(1)`,
        width: `${activeW}px`,
        height: `${activeH}px`,
      };

  return (
    <section
      ref={windowRef}
      role="region"
      aria-label={win.title}
      data-window-id={win.id}
      data-focused={focused}
      data-dragging={dragging}
      data-animating={isAnimating}
      data-phase={win.phase}
      data-maximized={win.maximized}
      onPointerDown={isLeaving ? undefined : onFocus}
      style={style}
      className="ag-window os-window"
    >
      <header
        onPointerDown={onHeaderPointerDown}
        onPointerMove={onHeaderPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={(e) => {
          if (!(e.target as Element).closest('button')) onToggleMaximize();
        }}
        className="ag-titlebar os-window-header"
      >
        <div className="os-window-title">
          <span className="os-window-title-icon">
            <AppGlyph kind={win.kind} size={14} />
          </span>
          <span className="os-window-name truncate">{win.title}</span>
          <span className="os-window-path hidden truncate sm:inline">{win.path}</span>
        </div>

        <div className="os-window-controls">
          <button
            type="button"
            onClick={onMinimize}
            aria-label={`Minimize ${win.title}`}
            title="Minimize"
            className="os-wm-btn"
          >
            <Minus size={12} strokeWidth={2.2} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleMaximize}
            aria-label={win.maximized ? `Restore ${win.title}` : `Maximize ${win.title}`}
            title={win.maximized ? 'Restore (Alt+M)' : 'Maximize (Alt+M)'}
            className="os-wm-btn"
          >
            {win.maximized ? (
              <Minimize2 size={11} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Maximize2 size={11} strokeWidth={2.2} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${win.title}`}
            title="Close (Alt+Q)"
            className="os-wm-btn os-wm-btn-close"
          >
            <X size={12} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="os-window-body content-pane">{children}</div>

      {!win.maximized && !isLeaving && (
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
