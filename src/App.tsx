import { useCallback, useEffect, useState } from 'react';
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
import { hashFor, parseHash, useWindowManager } from '@/hooks/useWindowManager';
import type { WindowKind, WorkspaceId } from '@/types';

const BOOT_SESSION_KEY = 'demyiien-os-booted';

function shouldBootInitially(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(BOOT_SESSION_KEY) !== '1';
  } catch {
    return true;
  }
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

  // Desktop multi-window manager (workspaces + float/tile + resize)
  const wm = useWindowManager();

  // Mobile phone-home-screen route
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
    try {
      sessionStorage.setItem(BOOT_SESSION_KEY, '1');
    } catch {
      /* optional */
    }
    setBooting(false);
  }, []);

  const triggerReboot = useCallback(() => {
    setRofiOpen(false);
    setKeysOpen(false);
    setCtxMenu(null);
    try {
      sessionStorage.removeItem(BOOT_SESSION_KEY);
    } catch {
      /* optional */
    }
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

  // Global Linux WM keyboard shortcuts
  useEffect(() => {
    if (booting) return;
    const onKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K / Cmd+K opens Rofi anywhere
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
        if (k === 't') {
          e.preventDefault();
          wm.toggleLayoutMode();
        } else if (k === '1' || k === '2' || k === '3') {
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
    if (target.closest('.os-window, .os-bar, dialog, .os-ctx')) return;
    e.preventDefault();
    setCtxMenu({ x: e.clientX, y: e.clientY });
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
            layoutMode={wm.layoutMode}
            onSetLayout={wm.setLayoutMode}
            onSelectWorkspace={wm.setWorkspace}
            onOpenKeybinds={() => setKeysOpen(true)}
            onReboot={triggerReboot}
          />
        );
    }
  };

  const mobileTitle = (() => {
    if (!mobileRoute) return 'demyiien';
    if (mobileRoute.kind === 'about') return 'about_me.txt';
    if (mobileRoute.kind === 'projects') return 'projects/';
    if (mobileRoute.kind === 'project') return getProject(mobileRoute.itemId ?? '')?.name ?? 'Project';
    if (mobileRoute.kind === 'certificates') return 'certificates/';
    if (mobileRoute.kind === 'certificate') return getCertificate(mobileRoute.itemId ?? '')?.shortName ?? 'Certificate';
    if (mobileRoute.kind === 'contact') return 'contact.sh';
    return 'terminal';
  })();

  const mobileBackLabel =
    mobileRoute?.kind === 'project'
      ? 'Projects'
      : mobileRoute?.kind === 'certificate'
        ? 'Certs'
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

  return (
    <div className="os-root" onContextMenu={handleDesktopContextMenu}>
      <DesktopWallpaper />
      {!isMobile && <CursorTrail paused={booting || draggingWindow} />}

      {isMobile ? (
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
      ) : (
        <div className="os-desktop">
          <DesktopIcons
            windows={wm.workspaceWindows}
            activeWindowId={wm.activeWindowId}
            obscured={wm.hasMaximized}
            onOpen={(kind) => wm.openApp(kind)}
          />

          <main className="os-stage" aria-label="Workspace">
            {wm.workspaceWindows.map((win) => (
              <OSWindow
                key={win.id}
                win={win}
                focused={wm.activeWindowId === win.id}
                tiledRect={wm.layoutMode === 'tile' ? wm.tiledRects[win.id] : undefined}
                onFocus={() => wm.focusWindow(win.id)}
                onClose={() => wm.closeWindow(win.id)}
                onMinimize={() => wm.minimizeWindow(win.id)}
                onToggleMaximize={() => wm.toggleMaximize(win.id)}
                onMove={(x, y) => wm.moveWindow(win.id, x, y)}
                onResize={(rect) => wm.resizeWindow(win.id, rect)}
                onBreakTile={() => wm.setLayoutMode('float')}
                onDragStateChange={setDraggingWindow}
              >
                {renderAppContent(win.kind, win.itemId)}
              </OSWindow>
            ))}
          </main>

          <Taskbar
            workspace={wm.workspace}
            workspaceCounts={wm.workspaceCounts}
            windows={wm.workspaceWindows}
            activeWindowId={wm.activeWindowId}
            layoutMode={wm.layoutMode}
            soundEnabled={soundEnabled}
            clock={{ time: clock.time, date: clock.date }}
            onSelectWorkspace={wm.setWorkspace}
            onToggleLayout={wm.toggleLayoutMode}
            onOpenLauncher={() => setRofiOpen(true)}
            onOpenKeybinds={() => setKeysOpen(true)}
            onToggleSound={toggleSound}
            onTaskClick={wm.toggleMinimize}
          />

          <ContextMenu
            position={ctxMenu}
            layoutMode={wm.layoutMode}
            workspace={wm.workspace}
            onClose={() => setCtxMenu(null)}
            onOpenLauncher={() => setRofiOpen(true)}
            onOpenApp={(kind) => wm.openApp(kind)}
            onToggleLayout={wm.toggleLayoutMode}
            onSelectWorkspace={wm.setWorkspace}
            onCloseAll={wm.closeAll}
            onReboot={triggerReboot}
          />
        </div>
      )}

      <RofiLauncher
        open={rofiOpen}
        layoutMode={wm.layoutMode}
        onClose={() => setRofiOpen(false)}
        onOpenApp={openTarget}
        onToggleLayout={wm.toggleLayoutMode}
        onSelectWorkspace={wm.setWorkspace}
        onCloseAll={wm.closeAll}
        onReboot={triggerReboot}
      />

      <KeybindsModal open={keysOpen} onClose={() => setKeysOpen(false)} />

      {booting && <BootScreen onComplete={finishBoot} />}
    </div>
  );
}
