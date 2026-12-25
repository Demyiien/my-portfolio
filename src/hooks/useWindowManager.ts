import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getProject } from '@/data/projects';
import { getCertificate } from '@/data/certificates';
import type { LayoutMode, OSWindowState, WindowKind, WorkspaceId } from '@/types';

export const BAR_HEIGHT = 38;
const DESKTOP_GUTTER_LEFT = 112;
const WINDOW_MARGIN = 12;
const TILE_GAP = 8;
const MIN_W = 360;
const MIN_H = 280;

export function windowIdFor(kind: WindowKind, itemId?: string): string {
  return itemId ? `${kind}:${itemId}` : kind;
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
  if (key === 'terminal' || key === 'shell') return { kind: 'terminal' };
  return null;
}

function metaFor(kind: WindowKind, itemId?: string): { title: string; path: string; width: number; height: number } {
  switch (kind) {
    case 'about':
      return { title: 'about_me.txt', path: '~/about_me.txt', width: 920, height: 650 };
    case 'projects':
      return { title: 'projects/', path: '~/projects', width: 980, height: 640 };
    case 'project': {
      const p = itemId ? getProject(itemId) : undefined;
      const name = p?.name ?? itemId ?? 'project';
      return { title: `${name}.md`, path: `~/projects/${name}`, width: 900, height: 650 };
    }
    case 'certificates':
      return { title: 'certificates/', path: '~/certificates', width: 960, height: 640 };
    case 'certificate': {
      const c = itemId ? getCertificate(itemId) : undefined;
      const label = c?.shortName ?? itemId ?? 'certificate';
      return { title: label, path: `~/certificates/${c?.id ?? itemId ?? ''}`, width: 860, height: 640 };
    }
    case 'contact':
      return { title: 'contact.sh', path: '~/contact.sh', width: 540, height: 530 };
    case 'terminal':
      return { title: 'terminal', path: '~/bin/dsh', width: 700, height: 460 };
  }
}

function computeRect(width: number, height: number, cascadeIndex: number) {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const availW = Math.max(MIN_W, vw - DESKTOP_GUTTER_LEFT - WINDOW_MARGIN * 2);
  const availH = Math.max(MIN_H, vh - BAR_HEIGHT - WINDOW_MARGIN * 2);
  const w = Math.min(width, availW);
  const h = Math.min(height, availH);
  const step = (cascadeIndex % 6) * 26;
  const baseX = Math.max(DESKTOP_GUTTER_LEFT, Math.round(DESKTOP_GUTTER_LEFT + (availW - w) / 2) - 18);
  const baseY = Math.max(WINDOW_MARGIN, Math.round((availH - h) / 2) - 8);
  const x = Math.min(Math.max(DESKTOP_GUTTER_LEFT, baseX + step), Math.max(DESKTOP_GUTTER_LEFT, vw - w - WINDOW_MARGIN));
  const y = Math.min(Math.max(WINDOW_MARGIN, baseY + step), Math.max(WINDOW_MARGIN, vh - BAR_HEIGHT - h - WINDOW_MARGIN));
  return { x, y, width: w, height: h };
}

function createWindow(
  kind: WindowKind,
  itemId: string | undefined,
  workspace: WorkspaceId,
  zIndex: number,
  cascadeIndex: number,
): OSWindowState {
  const meta = metaFor(kind, itemId);
  const rect = computeRect(meta.width, meta.height, cascadeIndex);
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
  };
}

/** Master-stack / grid BSP tiling layout for all visible windows on the active workspace. */
export function computeTiledRects(
  visible: OSWindowState[],
  vw: number,
  vh: number,
): Record<string, { x: number; y: number; width: number; height: number }> {
  const rects: Record<string, { x: number; y: number; width: number; height: number }> = {};
  const count = visible.length;
  if (count === 0) return rects;

  const left = DESKTOP_GUTTER_LEFT;
  const top = TILE_GAP;
  const totalW = Math.max(MIN_W, vw - left - TILE_GAP);
  const totalH = Math.max(MIN_H, vh - BAR_HEIGHT - TILE_GAP * 2);

  if (count === 1) {
    rects[visible[0].id] = { x: left, y: top, width: totalW, height: totalH };
    return rects;
  }

  if (count === 2) {
    const w1 = Math.round((totalW - TILE_GAP) * 0.54);
    const w2 = totalW - TILE_GAP - w1;
    rects[visible[0].id] = { x: left, y: top, width: w1, height: totalH };
    rects[visible[1].id] = { x: left + w1 + TILE_GAP, y: top, width: w2, height: totalH };
    return rects;
  }

  if (count === 3) {
    const masterW = Math.round((totalW - TILE_GAP) * 0.54);
    const stackW = totalW - TILE_GAP - masterW;
    const h1 = Math.round((totalH - TILE_GAP) / 2);
    const h2 = totalH - TILE_GAP - h1;
    rects[visible[0].id] = { x: left, y: top, width: masterW, height: totalH };
    rects[visible[1].id] = { x: left + masterW + TILE_GAP, y: top, width: stackW, height: h1 };
    rects[visible[2].id] = { x: left + masterW + TILE_GAP, y: top + h1 + TILE_GAP, width: stackW, height: h2 };
    return rects;
  }

  // 4+ windows: crisp 2-column grid
  const cols = 2;
  const rows = Math.ceil(count / cols);
  const cellW = Math.floor((totalW - TILE_GAP * (cols - 1)) / cols);
  const cellH = Math.floor((totalH - TILE_GAP * (rows - 1)) / rows);
  visible.forEach((w, i) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const isLastOdd = i === count - 1 && count % 2 === 1;
    rects[w.id] = {
      x: left + c * (cellW + TILE_GAP),
      y: top + r * (cellH + TILE_GAP),
      width: isLastOdd ? totalW : cellW,
      height: cellH,
    };
  });
  return rects;
}

export function useWindowManager() {
  const zCounter = useRef(12);
  const cascadeCounter = useRef(0);
  const [workspace, setWorkspaceState] = useState<WorkspaceId>(1);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('float');
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const [windows, setWindows] = useState<OSWindowState[]>(() => {
    const target = typeof window !== 'undefined' ? parseHash(window.location.hash) : null;
    const initial = target ?? { kind: 'about' as WindowKind };
    return [createWindow(initial.kind, initial.itemId, 1, zCounter.current++, cascadeCounter.current++)];
  });

  const syncHash = useCallback((win: OSWindowState | null) => {
    if (typeof window === 'undefined') return;
    const next = win ? hashFor(win.kind, win.itemId) : '';
    if (window.location.hash !== next) {
      window.history.replaceState(null, '', next || window.location.pathname + window.location.search);
    }
  }, []);

  const topVisibleOn = useCallback((list: OSWindowState[], ws: WorkspaceId): OSWindowState | null => {
    const visible = list.filter((w) => w.workspace === ws && !w.minimized);
    if (!visible.length) return null;
    return visible.reduce((a, b) => (b.zIndex > a.zIndex ? b : a));
  }, []);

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
      setWindows((prev) => {
        const nextZ = ++zCounter.current;
        const existing = prev.find((w) => w.id === id);
        if (existing) {
          const ws = targetWorkspace ?? existing.workspace;
          setWorkspaceState(ws);
          const updated = prev.map((w) =>
            w.id === id ? { ...w, workspace: ws, minimized: false, zIndex: nextZ } : w,
          );
          syncHash({ ...existing, workspace: ws, minimized: false, zIndex: nextZ });
          return updated;
        }
        const ws = targetWorkspace ?? workspace;
        const win = createWindow(kind, itemId, ws, nextZ, cascadeCounter.current++);
        syncHash(win);
        return [...prev, win];
      });
    },
    [syncHash, workspace],
  );

  const focusWindow = useCallback(
    (id: string) => {
      setWindows((prev) => {
        const target = prev.find((w) => w.id === id);
        if (!target) return prev;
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
      setWindows((prev) => {
        const target = prev.find((w) => w.id === id);
        const ws = target?.workspace ?? workspace;
        const next = prev.filter((w) => w.id !== id);
        syncHash(topVisibleOn(next, ws));
        return next;
      });
    },
    [syncHash, topVisibleOn, workspace],
  );

  const toggleMinimize = useCallback(
    (id: string) => {
      setWindows((prev) => {
        const target = prev.find((w) => w.id === id);
        if (!target) return prev;
        const top = topVisibleOn(prev, target.workspace);
        if (target.minimized || top?.id !== id) {
          const nextZ = ++zCounter.current;
          const next = prev.map((w) => (w.id === id ? { ...w, minimized: false, zIndex: nextZ } : w));
          syncHash({ ...target, minimized: false, zIndex: nextZ });
          return next;
        }
        const next = prev.map((w) => (w.id === id ? { ...w, minimized: true } : w));
        syncHash(topVisibleOn(next, target.workspace));
        return next;
      });
    },
    [syncHash, topVisibleOn],
  );

  const minimizeWindow = useCallback(
    (id: string) => {
      setWindows((prev) => {
        const target = prev.find((w) => w.id === id);
        const ws = target?.workspace ?? workspace;
        const next = prev.map((w) => (w.id === id ? { ...w, minimized: true } : w));
        syncHash(topVisibleOn(next, ws));
        return next;
      });
    },
    [syncHash, topVisibleOn, workspace],
  );

  const toggleMaximize = useCallback((id: string) => {
    setWindows((prev) => {
      const nextZ = ++zCounter.current;
      return prev.map((w) => (w.id === id ? { ...w, maximized: !w.maximized, minimized: false, zIndex: nextZ } : w));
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

  const toggleLayoutMode = useCallback(() => {
    setLayoutMode((m) => (m === 'float' ? 'tile' : 'float'));
  }, []);

  const minimizeAll = useCallback(() => {
    setWindows((prev) => prev.map((w) => (w.workspace === workspace ? { ...w, minimized: true } : w)));
    syncHash(null);
  }, [syncHash, workspace]);

  const closeAll = useCallback(() => {
    setWindows((prev) => prev.filter((w) => w.workspace !== workspace));
    syncHash(null);
  }, [syncHash, workspace]);

  // Listen to browser hashchange for direct links and Back/Forward
  useEffect(() => {
    const onHash = () => {
      const parsed = parseHash(window.location.hash);
      if (parsed) openApp(parsed.kind, parsed.itemId);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [openApp]);

  // Track viewport size and keep floating windows reachable
  useEffect(() => {
    const onResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewport({ w: vw, h: vh });
      setWindows((prev) =>
        prev.map((w) => {
          const width = Math.min(w.width, Math.max(MIN_W, vw - 24));
          const height = Math.min(w.height, Math.max(MIN_H, vh - BAR_HEIGHT - 24));
          const x = Math.min(Math.max(8, w.x), Math.max(8, vw - 120));
          const y = Math.min(Math.max(8, w.y), Math.max(8, vh - BAR_HEIGHT - 44));
          return { ...w, x, y, width, height };
        }),
      );
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const workspaceWindows = useMemo(() => windows.filter((w) => w.workspace === workspace), [windows, workspace]);
  const visibleWorkspaceWindows = useMemo(
    () => workspaceWindows.filter((w) => !w.minimized),
    [workspaceWindows],
  );
  const activeWindow = topVisibleOn(windows, workspace);
  const hasMaximized = visibleWorkspaceWindows.some((w) => w.maximized);

  const tiledRects = useMemo(
    () => (layoutMode === 'tile' ? computeTiledRects(visibleWorkspaceWindows, viewport.w, viewport.h) : {}),
    [layoutMode, visibleWorkspaceWindows, viewport.w, viewport.h],
  );

  const workspaceCounts = useMemo(() => {
    const counts: Record<WorkspaceId, number> = { 1: 0, 2: 0, 3: 0 };
    for (const w of windows) counts[w.workspace]++;
    return counts;
  }, [windows]);

  return {
    windows,
    workspace,
    workspaceWindows,
    workspaceCounts,
    layoutMode,
    tiledRects,
    hasMaximized,
    activeWindowId: activeWindow?.id ?? null,
    activeWindow,
    setWorkspace,
    setLayoutMode,
    toggleLayoutMode,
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
  };
}
