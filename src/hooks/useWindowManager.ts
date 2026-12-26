import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { getProject } from '@/data/projects';
import { getCertificate } from '@/data/certificates';
import type { OSWindowState, StageSize, WindowKind, WindowPhase, WorkspaceId } from '@/types';

/** Clearance reserved at the bottom of the CRT screen for the bottom dock & curved rim. */
export const BAR_HEIGHT = 68;
const WINDOW_MARGIN = 12;
const MIN_W = 360;
const MIN_H = 260;
const ANIM_FALLBACK_MS = 340;

const DEFAULT_STAGE: StageSize = { width: 1226, height: 653 };

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function windowIdFor(kind: WindowKind, itemId?: string): string {
  return itemId ? `${kind}:${itemId}` : kind;
}

export function parentKindFor(kind: WindowKind): WindowKind {
  if (kind === 'project') return 'projects';
  if (kind === 'certificate') return 'certificates';
  return kind;
}

export function hashFor(kind: WindowKind, itemId?: string): string {
  switch (kind) {
    case 'about':
      return '#about';
    case 'projects':
      return '#projects';
    case 'project':
      return `#projects/${itemId ?? ''}`;
    case 'certificates':
      return '#certificates';
    case 'certificate':
      return `#certificates/${itemId ?? ''}`;
    case 'contact':
      return '#contact';
    case 'terminal':
      return '#terminal';
  }
}

export function parseHash(rawHash: string): { kind: WindowKind; itemId?: string } | null {
  const clean = rawHash.replace(/^#\/?/, '').trim();
  if (!clean) return null;
  const [seg, rest] = clean.split('/');
  const key = seg.toLowerCase();
  if (key === 'about' || key === 'about_me' || key === 'whoami') return { kind: 'about' };
  if (key === 'projects') {
    if (rest && getProject(rest)) return { kind: 'project', itemId: rest };
    return { kind: 'projects' };
  }
  if (key === 'certificates' || key === 'certs') {
    if (rest && getCertificate(rest)) return { kind: 'certificate', itemId: rest };
    return { kind: 'certificates' };
  }
  if (key === 'contact') return { kind: 'contact' };
  if (key === 'terminal' || key === 'console' || key === 'shell') return { kind: 'terminal' };
  return null;
}

function metaFor(kind: WindowKind, itemId?: string): { title: string; path: string; width: number; height: number } {
  switch (kind) {
    case 'about':
      return { title: 'About Me', path: 'Demyiien / Profile', width: 980, height: 610 };
    case 'projects':
      return { title: 'Projects', path: 'Workspace / Projects', width: 1040, height: 610 };
    case 'project': {
      const p = itemId ? getProject(itemId) : undefined;
      const name = p?.name ?? itemId ?? 'Project';
      return { title: name, path: `Projects / ${name}`, width: 980, height: 610 };
    }
    case 'certificates':
      return { title: 'Certificates', path: 'Workspace / Certificates', width: 1040, height: 610 };
    case 'certificate': {
      const c = itemId ? getCertificate(itemId) : undefined;
      const label = c?.shortName ?? itemId ?? 'Certificate';
      return { title: label, path: `Certificates / ${label}`, width: 980, height: 610 };
    }
    case 'contact':
      return { title: 'Contact', path: 'Demyiien / Contact', width: 760, height: 450 };
    case 'terminal':
      return { title: 'Console', path: 'System / Console', width: 720, height: 460 };
  }
}

function computeRect(width: number, height: number, cascadeIndex: number, stage: StageSize) {
  const availW = Math.max(MIN_W, stage.width - WINDOW_MARGIN * 2);
  const availH = Math.max(MIN_H, stage.height - WINDOW_MARGIN * 2);
  const w = Math.min(width, availW);
  const h = Math.min(height, availH);
  const step = (cascadeIndex % 5) * 22;
  const centeredX = Math.max(WINDOW_MARGIN, Math.round((stage.width - w) / 2) - 12);
  const centeredY = Math.max(WINDOW_MARGIN, Math.round((stage.height - h) / 2) - 8);
  const maxX = Math.max(WINDOW_MARGIN, stage.width - w - WINDOW_MARGIN);
  const maxY = Math.max(WINDOW_MARGIN, stage.height - h - WINDOW_MARGIN);
  const x = Math.min(Math.max(WINDOW_MARGIN, centeredX + step), maxX);
  const y = Math.min(Math.max(WINDOW_MARGIN, centeredY + step), maxY);
  return { x, y, width: w, height: h };
}

function clampRectToStage(
  win: OSWindowState,
  stage: StageSize,
): { x: number; y: number; width: number; height: number } {
  const maxW = Math.max(MIN_W, stage.width - WINDOW_MARGIN * 2);
  const maxH = Math.max(MIN_H, stage.height - WINDOW_MARGIN * 2);
  const width = Math.min(win.width, maxW);
  const height = Math.min(win.height, maxH);
  const x = Math.min(Math.max(8, win.x), Math.max(8, stage.width - Math.min(width, 140)));
  const y = Math.min(Math.max(8, win.y), Math.max(8, stage.height - 44));
  return { x, y, width, height };
}

function createWindow(
  kind: WindowKind,
  itemId: string | undefined,
  workspace: WorkspaceId,
  zIndex: number,
  cascadeIndex: number,
  stage: StageSize,
): OSWindowState {
  const meta = metaFor(kind, itemId);
  const rect = computeRect(meta.width, meta.height, cascadeIndex, stage);
  return {
    id: windowIdFor(kind, itemId),
    kind,
    itemId,
    title: meta.title,
    path: meta.path,
    workspace,
    ...rect,
    zIndex,
    minimized: false,
    maximized: false,
    phase: prefersReducedMotion() ? 'open' : 'opening',
    animSeq: 1,
  };
}

function isInteractiveVisible(w: OSWindowState): boolean {
  return !w.minimized && w.phase !== 'minimizing' && w.phase !== 'closing';
}

export function useWindowManager(stageRef?: RefObject<HTMLElement | null>) {
  const zCounter = useRef(12);
  const cascadeCounter = useRef(0);
  const stageSizeRef = useRef<StageSize>(DEFAULT_STAGE);
  const fallbackTimersRef = useRef<Map<string, number>>(new Map());
  const [workspace, setWorkspaceState] = useState<WorkspaceId>(1);
  const [stageSize, setStageSize] = useState<StageSize>(DEFAULT_STAGE);

  // Land directly on the Tablet Home Screen unless a deep-link hash is present.
  const [windows, setWindows] = useState<OSWindowState[]>(() => {
    const target = typeof window !== 'undefined' ? parseHash(window.location.hash) : null;
    if (!target) return [];
    return [createWindow(target.kind, target.itemId, 1, zCounter.current++, cascadeCounter.current++, DEFAULT_STAGE)];
  });

  const clearFallbackTimer = useCallback((id: string) => {
    const existing = fallbackTimersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      fallbackTimersRef.current.delete(id);
    }
  }, []);

  useEffect(() => {
    return () => {
      fallbackTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      fallbackTimersRef.current.clear();
    };
  }, []);

  const syncHash = useCallback((win: OSWindowState | null) => {
    if (typeof window === 'undefined') return;
    const next = win ? hashFor(win.kind, win.itemId) : '';
    if (window.location.hash !== next) {
      window.history.replaceState(null, '', next || window.location.pathname + window.location.search);
    }
  }, []);

  const topVisibleOn = useCallback((list: OSWindowState[], ws: WorkspaceId): OSWindowState | null => {
    const visible = list.filter((w) => w.workspace === ws && isInteractiveVisible(w));
    if (!visible.length) return null;
    return visible.reduce((a, b) => (b.zIndex > a.zIndex ? b : a));
  }, []);

  const finishAnimation = useCallback(
    (id: string, expectedPhase: WindowPhase) => {
      clearFallbackTimer(id);
      setWindows((prev) => {
        const target = prev.find((w) => w.id === id);
        if (!target || target.phase !== expectedPhase) return prev;
        if (expectedPhase === 'opening') {
          return prev.map((w) => (w.id === id ? { ...w, phase: 'open' } : w));
        }
        if (expectedPhase === 'minimizing') {
          return prev.map((w) => (w.id === id ? { ...w, minimized: true, phase: 'open' } : w));
        }
        if (expectedPhase === 'closing') {
          return prev.filter((w) => w.id !== id);
        }
        return prev;
      });
    },
    [clearFallbackTimer],
  );

  const scheduleFallback = useCallback(
    (id: string, phase: 'minimizing' | 'closing') => {
      clearFallbackTimer(id);
      const t = window.setTimeout(() => finishAnimation(id, phase), ANIM_FALLBACK_MS);
      fallbackTimersRef.current.set(id, t);
    },
    [clearFallbackTimer, finishAnimation],
  );

  const setWorkspace = useCallback(
    (ws: WorkspaceId) => {
      setWorkspaceState(ws);
      setWindows((prev) => {
        syncHash(topVisibleOn(prev, ws));
        return prev;
      });
    },
    [syncHash, topVisibleOn],
  );

  const openApp = useCallback(
    (kind: WindowKind, itemId?: string, targetWorkspace?: WorkspaceId) => {
      const id = windowIdFor(kind, itemId);
      const reduced = prefersReducedMotion();
      clearFallbackTimer(id);
      setWindows((prev) => {
        const nextZ = ++zCounter.current;
        const existing = prev.find((w) => w.id === id);
        if (existing) {
          const ws = targetWorkspace ?? existing.workspace;
          setWorkspaceState(ws);
          const needsShootOut =
            !reduced && (existing.minimized || existing.phase === 'minimizing' || existing.phase === 'closing');
          const nextPhase: WindowPhase = needsShootOut ? 'opening' : 'open';
          const nextAnimSeq = needsShootOut ? existing.animSeq + 1 : existing.animSeq;
          const clamped = clampRectToStage(existing, stageSizeRef.current);
          const updated = prev.map((w) =>
            w.id === id
              ? {
                  ...w,
                  ...clamped,
                  workspace: ws,
                  minimized: false,
                  zIndex: nextZ,
                  phase: nextPhase,
                  animSeq: nextAnimSeq,
                }
              : w,
          );
          syncHash({ ...existing, workspace: ws, minimized: false, zIndex: nextZ, phase: nextPhase });
          return updated;
        }
        const ws = targetWorkspace ?? workspace;
        const win = createWindow(kind, itemId, ws, nextZ, cascadeCounter.current++, stageSizeRef.current);
        syncHash(win);
        return [...prev, win];
      });
    },
    [clearFallbackTimer, syncHash, workspace],
  );

  const focusWindow = useCallback(
    (id: string) => {
      setWindows((prev) => {
        const target = prev.find((w) => w.id === id);
        if (!target || target.phase === 'closing' || target.phase === 'minimizing') return prev;
        const top = topVisibleOn(prev, target.workspace);
        if (top?.id === id && !target.minimized) return prev;
        const nextZ = ++zCounter.current;
        const updated = prev.map((w) => (w.id === id ? { ...w, minimized: false, zIndex: nextZ } : w));
        syncHash({ ...target, minimized: false, zIndex: nextZ });
        return updated;
      });
    },
    [syncHash, topVisibleOn],
  );

  const closeWindow = useCallback(
    (id: string) => {
      const reduced = prefersReducedMotion();
      setWindows((prev) => {
        const target = prev.find((w) => w.id === id);
        if (!target) return prev;
        const ws = target.workspace;
        if (reduced || target.minimized) {
          clearFallbackTimer(id);
          const next = prev.filter((w) => w.id !== id);
          syncHash(topVisibleOn(next, ws));
          return next;
        }
        const next = prev.map((w) => (w.id === id ? { ...w, phase: 'closing' as const } : w));
        syncHash(topVisibleOn(next, ws));
        scheduleFallback(id, 'closing');
        return next;
      });
    },
    [clearFallbackTimer, scheduleFallback, syncHash, topVisibleOn],
  );

  const minimizeWindow = useCallback(
    (id: string) => {
      const reduced = prefersReducedMotion();
      setWindows((prev) => {
        const target = prev.find((w) => w.id === id);
        if (!target || target.minimized || target.phase === 'closing') return prev;
        const ws = target.workspace;
        if (reduced) {
          clearFallbackTimer(id);
          const next = prev.map((w) => (w.id === id ? { ...w, minimized: true, phase: 'open' as const } : w));
          syncHash(topVisibleOn(next, ws));
          return next;
        }
        const next = prev.map((w) => (w.id === id ? { ...w, phase: 'minimizing' as const } : w));
        syncHash(topVisibleOn(next, ws));
        scheduleFallback(id, 'minimizing');
        return next;
      });
    },
    [clearFallbackTimer, scheduleFallback, syncHash, topVisibleOn],
  );

  const toggleMinimize = useCallback(
    (id: string) => {
      const reduced = prefersReducedMotion();
      setWindows((prev) => {
        const target = prev.find((w) => w.id === id);
        if (!target || target.phase === 'closing') return prev;
        const top = topVisibleOn(prev, target.workspace);
        if (target.minimized || target.phase === 'minimizing') {
          clearFallbackTimer(id);
          const nextZ = ++zCounter.current;
          const nextPhase: WindowPhase = reduced ? 'open' : 'opening';
          const next = prev.map((w) =>
            w.id === id
              ? { ...w, minimized: false, zIndex: nextZ, phase: nextPhase, animSeq: w.animSeq + 1 }
              : w,
          );
          syncHash({ ...target, minimized: false, zIndex: nextZ, phase: nextPhase });
          return next;
        }
        if (top?.id !== id) {
          const nextZ = ++zCounter.current;
          const next = prev.map((w) => (w.id === id ? { ...w, minimized: false, zIndex: nextZ } : w));
          syncHash({ ...target, minimized: false, zIndex: nextZ });
          return next;
        }
        if (reduced) {
          const next = prev.map((w) => (w.id === id ? { ...w, minimized: true, phase: 'open' as const } : w));
          syncHash(topVisibleOn(next, target.workspace));
          return next;
        }
        const next = prev.map((w) => (w.id === id ? { ...w, phase: 'minimizing' as const } : w));
        syncHash(topVisibleOn(next, target.workspace));
        scheduleFallback(id, 'minimizing');
        return next;
      });
    },
    [clearFallbackTimer, scheduleFallback, syncHash, topVisibleOn],
  );

  const toggleMaximize = useCallback((id: string) => {
    setWindows((prev) => {
      const nextZ = ++zCounter.current;
      return prev.map((w) =>
        w.id === id ? { ...w, maximized: !w.maximized, minimized: false, zIndex: nextZ } : w,
      );
    });
  }, []);

  const moveWindow = useCallback((id: string, x: number, y: number) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, x, y } : w)));
  }, []);

  const resizeWindow = useCallback((id: string, rect: { x: number; y: number; width: number; height: number }) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, ...rect } : w)));
  }, []);

  const moveWindowToWorkspace = useCallback(
    (id: string, ws: WorkspaceId) => {
      setWindows((prev) => {
        const next = prev.map((w) => (w.id === id ? { ...w, workspace: ws, minimized: false } : w));
        syncHash(topVisibleOn(next, workspace));
        return next;
      });
    },
    [syncHash, topVisibleOn, workspace],
  );

  const minimizeAll = useCallback(() => {
    const reduced = prefersReducedMotion();
    setWindows((prev) =>
      prev.map((w) => {
        if (w.workspace !== workspace || w.minimized || w.phase === 'closing') return w;
        if (reduced) return { ...w, minimized: true, phase: 'open' as const };
        scheduleFallback(w.id, 'minimizing');
        return { ...w, phase: 'minimizing' as const };
      }),
    );
    syncHash(null);
  }, [scheduleFallback, syncHash, workspace]);

  const closeAll = useCallback(() => {
    const reduced = prefersReducedMotion();
    setWindows((prev) => {
      if (reduced) return prev.filter((w) => w.workspace !== workspace);
      return prev
        .filter((w) => !(w.workspace === workspace && w.minimized))
        .map((w) => {
          if (w.workspace !== workspace) return w;
          scheduleFallback(w.id, 'closing');
          return { ...w, phase: 'closing' as const };
        });
    });
    syncHash(null);
  }, [scheduleFallback, syncHash, workspace]);

  // Listen to browser hashchange for direct links and Back/Forward
  useEffect(() => {
    const onHash = () => {
      const parsed = parseHash(window.location.hash);
      if (parsed) openApp(parsed.kind, parsed.itemId);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [openApp]);

  // Measure the CRT screen stage via ResizeObserver (never escaping the CRT viewport)
  useEffect(() => {
    const el = stageRef?.current;
    const applySize = (w: number, h: number) => {
      if (w < 120 || h < 120) return;
      const next: StageSize = { width: Math.round(w), height: Math.round(h) };
      if (next.width === stageSizeRef.current.width && next.height === stageSizeRef.current.height) return;
      stageSizeRef.current = next;
      setStageSize(next);
      setWindows((prev) =>
        prev.map((win) => ({
          ...win,
          ...clampRectToStage(win, next),
        })),
      );
    };

    if (el) {
      applySize(el.clientWidth, el.clientHeight);
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver((entries) => {
          for (const entry of entries) {
            const box = entry.contentRect;
            applySize(box.width, box.height);
          }
        });
        ro.observe(el);
        return () => ro.disconnect();
      }
    }

    const onResize = () => {
      if (stageRef?.current) {
        applySize(stageRef.current.clientWidth, stageRef.current.clientHeight);
      } else {
        applySize(window.innerWidth, Math.max(MIN_H, window.innerHeight - BAR_HEIGHT));
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [stageRef]);

  const workspaceWindows = useMemo(() => windows.filter((w) => w.workspace === workspace), [windows, workspace]);
  const dockWindows = useMemo(
    () => workspaceWindows.filter((w) => w.phase !== 'closing'),
    [workspaceWindows],
  );
  const visibleWorkspaceWindows = useMemo(
    () => workspaceWindows.filter(isInteractiveVisible),
    [workspaceWindows],
  );
  const activeWindow = topVisibleOn(windows, workspace);
  const hasMaximized = visibleWorkspaceWindows.some((w) => w.maximized);

  const workspaceCounts = useMemo(() => {
    const counts: Record<WorkspaceId, number> = { 1: 0, 2: 0, 3: 0 };
    for (const w of windows) {
      if (w.phase !== 'closing') counts[w.workspace]++;
    }
    return counts;
  }, [windows]);

  return {
    windows,
    workspace,
    workspaceWindows,
    dockWindows,
    workspaceCounts,
    stageSize,
    hasMaximized,
    hasVisibleWindows: visibleWorkspaceWindows.length > 0,
    activeWindowId: activeWindow?.id ?? null,
    activeWindow,
    setWorkspace,
    openApp,
    focusWindow,
    closeWindow,
    minimizeWindow,
    toggleMinimize,
    toggleMaximize,
    moveWindow,
    resizeWindow,
    moveWindowToWorkspace,
    minimizeAll,
    closeAll,
    finishAnimation,
  };
}
