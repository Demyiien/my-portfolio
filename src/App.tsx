import { useCallback, useEffect, useRef, useState } from 'react';
import CRTStage from '@/components/CRTStage';
import BootScreen from '@/components/BootScreen';
import DesktopWallpaper from '@/components/DesktopWallpaper';
import CursorTrail from '@/components/CursorTrail';
import DesktopIcons from '@/components/DesktopIcons';
import OSWindow from '@/components/OSWindow';
import Taskbar from '@/components/Taskbar';
import RofiLauncher from '@/components/RofiLauncher';
import KeybindsModal from '@/components/KeybindsModal';
import ContextMenu from '@/components/ContextMenu';
import AboutView from '@/components/AboutView';
import ProjectsFolder from '@/components/ProjectsFolder';
import ProjectView from '@/components/ProjectView';
import CertificatesFolder from '@/components/CertificatesFolder';
import CertificateViewer from '@/components/CertificateViewer';
import ContactApp from '@/components/ContactApp';
import TerminalApp from '@/components/TerminalApp';
import MobileShell, { type MobileRoute } from '@/components/MobileShell';
import { getProject } from '@/data/projects';
import { getCertificate } from '@/data/certificates';
import { useInterfaceSound } from '@/hooks/useInterfaceSound';
import { useClock, useMediaQuery } from '@/hooks/useViewport';
import { BAR_HEIGHT, hashFor, parentKindFor, parseHash, useWindowManager } from '@/hooks/useWindowManager';
import type { OSWindowState, WindowKind, WorkspaceId } from '@/types';

function shouldBootInitially(): boolean {
  if (typeof window === 'undefined') return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

export default function App() {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const clock = useClock();
  const { soundEnabled, setSoundEnabled, toggleSound } = useInterfaceSound();
  const [booting, setBooting] = useState(shouldBootInitially);
  const [draggingWindow, setDraggingWindow] = useState(false);
  const [rofiOpen, setRofiOpen] = useState(false);
  const [keysOpen, setKeysOpen] = useState(false);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null);

  const stageRef = useRef<HTMLElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const originMapRef = useRef<Map<string, HTMLElement>>(new Map());

  // Desktop multi-window manager measured strictly inside the CRT screen stage
  const wm = useWindowManager(stageRef);

  // Lightweight DOM registry mapping app icons & dock tabs for iOS shoot-out / suck-in origins
  const registerOrigin = useCallback((key: string, el: HTMLElement | null) => {
    if (el) originMapRef.current.set(key, el);
    else originMapRef.current.delete(key);
  }, []);

  const getOriginPoint = useCallback(
    (win: OSWindowState, mode: 'open' | 'minimize' | 'close'): { x: number; y: number } => {
      const stageEl = stageRef.current;
      const fallback = {
        x: Math.round(wm.stageSize.width / 2),
        y: Math.round(wm.stageSize.height + 16),
      };
      if (!stageEl) return fallback;

      const stageRect = stageEl.getBoundingClientRect();
      const sx = stageEl.clientWidth > 0 ? stageRect.width / stageEl.clientWidth : 1;
      const sy = stageEl.clientHeight > 0 ? stageRect.height / stageEl.clientHeight : 1;

      const parentKind = parentKindFor(win.kind);
      const candidates =
        mode === 'minimize'
          ? [`dock:${win.id}`, `icon:${parentKind}`, 'dock:center']
          : mode === 'open' && win.animSeq > 1
            ? [`dock:${win.id}`, `icon:${parentKind}`, 'dock:center']
            : [`icon:${parentKind}`, `dock:${win.id}`, 'dock:center'];

      for (const key of candidates) {
        const el = originMapRef.current.get(key);
        if (!el || !el.isConnected) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        return {
          x: Math.round((r.left + r.width / 2 - stageRect.left) / (sx || 1)),
          y: Math.round((r.top + r.height / 2 - stageRect.top) / (sy || 1)),
        };
      }
      return fallback;
    },
    [wm.stageSize.height, wm.stageSize.width],
  );

  // Mobile route state
  const [mobileRoute, setMobileRoute] = useState<MobileRoute | null>(() => {
    if (typeof window === 'undefined') return null;
    return parseHash(window.location.hash);
  });

  useEffect(() => {
    if (!isMobile) return;
    const onHash = () => setMobileRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [isMobile]);

  const finishBoot = useCallback(() => {
    setBooting(false);
  }, []);

  const triggerReboot = useCallback(() => {
    setRofiOpen(false);
    setKeysOpen(false);
    setCtxMenu(null);
    setBooting(true);
  }, []);

  const openMobileRoute = useCallback((kind: WindowKind, itemId?: string) => {
    setMobileRoute({ kind, itemId });
    const nextHash = hashFor(kind, itemId);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, []);

  const openTarget = useCallback(
    (kind: WindowKind, itemId?: string) => {
      if (isMobile) openMobileRoute(kind, itemId);
      else wm.openApp(kind, itemId);
    },
    [isMobile, openMobileRoute, wm],
  );

  // Global keyboard shortcuts
  useEffect(() => {
    if (booting) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setKeysOpen(false);
        setCtxMenu(null);
        setRofiOpen((o) => !o);
        return;
      }
      if (isMobile || isEditableElement(e.target)) return;

      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setRofiOpen(false);
        setKeysOpen((o) => !o);
      } else if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const k = e.key.toLowerCase();
        if (k === '1' || k === '2' || k === '3') {
          e.preventDefault();
          wm.setWorkspace(Number(k) as WorkspaceId);
        } else if (k === 'm' && wm.activeWindowId) {
          e.preventDefault();
          wm.toggleMaximize(wm.activeWindowId);
        } else if (k === 'q' && wm.activeWindowId) {
          e.preventDefault();
          wm.closeWindow(wm.activeWindowId);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [booting, isMobile, wm]);

  const handleDesktopContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile) return;
    const target = e.target as Element;
    if (target.closest('.os-window, .os-bar, .os-modal-backdrop, .os-dialog, .os-ctx')) return;
    const desk = desktopRef.current;
    if (!desk || !desk.contains(target)) return;
    e.preventDefault();
    const rect = desk.getBoundingClientRect();
    const sx = desk.clientWidth > 0 ? rect.width / desk.clientWidth : 1;
    const sy = desk.clientHeight > 0 ? rect.height / desk.clientHeight : 1;
    setCtxMenu({
      x: (e.clientX - rect.left) / (sx || 1),
      y: (e.clientY - rect.top) / (sy || 1),
    });
  };

  const renderAppContent = (kind: WindowKind, itemId?: string) => {
    switch (kind) {
      case 'about':
        return (
          <AboutView
            onOpenProjects={() => openTarget('projects')}
            onSelectProject={(id) => openTarget('project', id)}
            onOpenCertificates={() => openTarget('certificates')}
            onSelectCertificate={(id) => openTarget('certificate', id)}
            onOpenContact={() => openTarget('contact')}
          />
        );
      case 'projects':
        return <ProjectsFolder directOpen={isMobile} onSelectProject={(id) => openTarget('project', id)} />;
      case 'project': {
        const project = itemId ? getProject(itemId) : undefined;
        if (!project) return <ProjectsFolder directOpen={isMobile} onSelectProject={(id) => openTarget('project', id)} />;
        return <ProjectView key={project.id} project={project} onSelect={(id) => openTarget('project', id)} />;
      }
      case 'certificates':
        return <CertificatesFolder directOpen={isMobile} onSelectCertificate={(id) => openTarget('certificate', id)} />;
      case 'certificate': {
        const cert = itemId ? getCertificate(itemId) : undefined;
        if (!cert) return <CertificatesFolder directOpen={isMobile} onSelectCertificate={(id) => openTarget('certificate', id)} />;
        return <CertificateViewer key={cert.id} certificate={cert} onSelect={(id) => openTarget('certificate', id)} />;
      }
      case 'contact':
        return <ContactApp />;
      case 'terminal':
        return (
          <TerminalApp
            onOpen={openTarget}
            soundEnabled={soundEnabled}
            onSetSound={setSoundEnabled}
            onSelectWorkspace={wm.setWorkspace}
            onOpenKeybinds={() => setKeysOpen(true)}
            onReboot={triggerReboot}
          />
        );
    }
  };

  const mobileTitle = (() => {
    if (!mobileRoute) return 'Demyiien';
    if (mobileRoute.kind === 'about') return 'About Me';
    if (mobileRoute.kind === 'projects') return 'Projects';
    if (mobileRoute.kind === 'project') return getProject(mobileRoute.itemId ?? '')?.name ?? 'Project';
    if (mobileRoute.kind === 'certificates') return 'Certificates';
    if (mobileRoute.kind === 'certificate') return getCertificate(mobileRoute.itemId ?? '')?.shortName ?? 'Certificate';
    if (mobileRoute.kind === 'contact') return 'Contact';
    return 'Console';
  })();

  const mobileBackLabel =
    mobileRoute?.kind === 'project'
      ? 'Projects'
      : mobileRoute?.kind === 'certificate'
        ? 'Certificates'
        : 'Home';

  const handleMobileBack = () => {
    if (!mobileRoute) return;
    if (mobileRoute.kind === 'project') openMobileRoute('projects');
    else if (mobileRoute.kind === 'certificate') openMobileRoute('certificates');
    else {
      setMobileRoute(null);
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleMobileHome = () => {
    setMobileRoute(null);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  const viewingCertificates = isMobile
    ? mobileRoute?.kind === 'certificates' || mobileRoute?.kind === 'certificate'
    : wm.windows.some(
        (w) =>
          !w.minimized &&
          w.phase !== 'minimizing' &&
          w.phase !== 'closing' &&
          w.id === wm.activeWindowId &&
          (w.kind === 'certificates' || w.kind === 'certificate'),
      );

  const modalOpen = rofiOpen || keysOpen;

  return (
    <div className="os-root" onContextMenu={handleDesktopContextMenu}>
      {!isMobile && <CursorTrail paused={booting || draggingWindow} />}

      <CRTStage isMobile={isMobile} calmEffects={viewingCertificates} onPowerReboot={triggerReboot}>
        <DesktopWallpaper />

        {isMobile ? (
          <div className="h-full w-full" inert={modalOpen}>
            <MobileShell
              route={mobileRoute}
              clock={{ shortTime: clock.shortTime, date: clock.date }}
              soundEnabled={soundEnabled}
              onToggleSound={toggleSound}
              onOpen={openMobileRoute}
              onOpenLauncher={() => setRofiOpen(true)}
              onBack={handleMobileBack}
              onHome={handleMobileHome}
              onReboot={triggerReboot}
              title={mobileTitle}
              backLabel={mobileBackLabel}
            >
              {mobileRoute ? renderAppContent(mobileRoute.kind, mobileRoute.itemId) : null}
            </MobileShell>
          </div>
        ) : (
          <div ref={desktopRef} className="os-desktop" inert={modalOpen}>
            <DesktopIcons
              windows={wm.workspaceWindows}
              activeWindowId={wm.activeWindowId}
              obscured={wm.hasMaximized}
              clock={clock}
              onOpen={(kind, itemId) => wm.openApp(kind, itemId)}
              registerOrigin={registerOrigin}
            />

            <main ref={stageRef} className="os-stage" aria-label="Workspace">
              {wm.workspaceWindows.map((win) => (
                <OSWindow
                  key={win.id}
                  win={win}
                  focused={wm.activeWindowId === win.id}
                  stageSize={wm.stageSize}
                  stageRef={stageRef}
                  getOriginPoint={getOriginPoint}
                  onAnimationComplete={wm.finishAnimation}
                  onFocus={() => wm.focusWindow(win.id)}
                  onClose={() => wm.closeWindow(win.id)}
                  onMinimize={() => wm.minimizeWindow(win.id)}
                  onToggleMaximize={() => wm.toggleMaximize(win.id)}
                  onMove={(x, y) => wm.moveWindow(win.id, x, y)}
                  onResize={(rect) => wm.resizeWindow(win.id, rect)}
                  onDragStateChange={setDraggingWindow}
                >
                  {renderAppContent(win.kind, win.itemId)}
                </OSWindow>
              ))}
            </main>

            <Taskbar
              windows={wm.dockWindows}
              activeWindowId={wm.activeWindowId}
              hasVisibleWindows={wm.hasVisibleWindows}
              soundEnabled={soundEnabled}
              clock={clock}
              onGoHome={wm.minimizeAll}
              onOpenLauncher={() => setRofiOpen(true)}
              onOpenKeybinds={() => setKeysOpen(true)}
              onToggleSound={toggleSound}
              onTaskClick={wm.toggleMinimize}
              registerOrigin={registerOrigin}
            />

            <ContextMenu
              position={ctxMenu}
              containerSize={{
                width: wm.stageSize.width,
                height: wm.stageSize.height + BAR_HEIGHT,
              }}
              workspace={wm.workspace}
              onClose={() => setCtxMenu(null)}
              onOpenLauncher={() => setRofiOpen(true)}
              onOpenApp={(kind) => wm.openApp(kind)}
              onSelectWorkspace={wm.setWorkspace}
              onCloseAll={wm.closeAll}
              onReboot={triggerReboot}
            />
          </div>
        )}

        <RofiLauncher
          open={rofiOpen}
          onClose={() => setRofiOpen(false)}
          onOpenApp={openTarget}
          onSelectWorkspace={wm.setWorkspace}
          onCloseAll={wm.closeAll}
          onReboot={triggerReboot}
        />

        <KeybindsModal open={keysOpen} onClose={() => setKeysOpen(false)} />

        {booting && <BootScreen onComplete={finishBoot} />}
      </CRTStage>
    </div>
  );
}
