import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Columns2, Folder, RotateCcw, Search, Terminal, XCircle } from 'lucide-react';
import { projects } from '@/data/projects';
import { certificates } from '@/data/certificates';
import type { LayoutMode, WindowKind, WorkspaceId } from '@/types';
import { AppGlyph, DESKTOP_SHORTCUTS } from './DesktopIcons';

interface Props {
  open: boolean;
  layoutMode: LayoutMode;
  onClose: () => void;
  onOpenApp: (kind: WindowKind, itemId?: string) => void;
  onToggleLayout: () => void;
  onSelectWorkspace: (ws: WorkspaceId) => void;
  onCloseAll: () => void;
  onReboot: () => void;
}

interface CommandItem {
  id: string;
  group: 'FILES' | 'PROJECTS' | 'CERTIFICATES' | 'SYSTEM';
  label: string;
  sub: string;
  keywords: string;
  run: () => void;
  kind?: WindowKind;
}

export default function RofiLauncher({
  open,
  layoutMode,
  onClose,
  onOpenApp,
  onToggleLayout,
  onSelectWorkspace,
  onCloseAll,
  onReboot,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const items = useMemo<CommandItem[]>(() => {
    const fileItems: CommandItem[] = DESKTOP_SHORTCUTS.map((s) => ({
      id: `file:${s.kind}`,
      group: 'FILES',
      label: s.label,
      sub: s.meta,
      keywords: `${s.label} ${s.meta} ${s.kind}`,
      kind: s.kind,
      run: () => onOpenApp(s.kind),
    }));

    const projectItems: CommandItem[] = projects.map((p) => ({
      id: `proj:${p.id}`,
      group: 'PROJECTS',
      label: p.name,
      sub: p.award ? `1st Place · ${p.language}` : `${p.stamp} · ${p.language}`,
      keywords: `${p.id} ${p.name} ${p.repo} ${p.stamp} ${p.technologies.join(' ')}`,
      kind: 'project',
      run: () => onOpenApp('project', p.id),
    }));

    const certItems: CommandItem[] = certificates.map((c) => ({
      id: `cert:${c.id}`,
      group: 'CERTIFICATES',
      label: c.shortName,
      sub: `${c.issuer} · ${c.date}`,
      keywords: `${c.id} ${c.name} ${c.shortName} ${c.issuer} ${c.tags.join(' ')}`,
      kind: 'certificate',
      run: () => onOpenApp('certificate', c.id),
    }));

    const sysItems: CommandItem[] = [
      {
        id: 'sys:tile',
        group: 'SYSTEM',
        label: layoutMode === 'tile' ? 'Switch to Floating WM' : 'Switch to Tiling WM',
        sub: 'Alt+T',
        keywords: 'tile float layout wm split',
        run: onToggleLayout,
      },
      {
        id: 'sys:ws1',
        group: 'SYSTEM',
        label: 'Switch to Workspace 1',
        sub: 'Alt+1',
        keywords: 'workspace 1 ws1',
        run: () => onSelectWorkspace(1),
      },
      {
        id: 'sys:ws2',
        group: 'SYSTEM',
        label: 'Switch to Workspace 2',
        sub: 'Alt+2',
        keywords: 'workspace 2 ws2',
        run: () => onSelectWorkspace(2),
      },
      {
        id: 'sys:ws3',
        group: 'SYSTEM',
        label: 'Switch to Workspace 3',
        sub: 'Alt+3',
        keywords: 'workspace 3 ws3',
        run: () => onSelectWorkspace(3),
      },
      {
        id: 'sys:closeall',
        group: 'SYSTEM',
        label: 'Close all windows on workspace',
        sub: 'clear desktop',
        keywords: 'close clear desktop hide',
        run: onCloseAll,
      },
      {
        id: 'sys:reboot',
        group: 'SYSTEM',
        label: 'Reboot session',
        sub: 'replay systemd boot',
        keywords: 'reboot restart boot',
        run: onReboot,
      },
    ];

    return [...fileItems, ...projectItems, ...certItems, ...sysItems];
  }, [layoutMode, onCloseAll, onOpenApp, onReboot, onSelectWorkspace, onToggleLayout]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    const tokens = q.split(/\s+/);
    return items.filter((item) => {
      const hay = `${item.label} ${item.sub} ${item.keywords}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [items, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, open]);

  // Open/close native <dialog> via showModal() + light-dismiss fallback when closedby is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setQuery('');
      setSelectedIdx(0);
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onNativeClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', onNativeClose);

    // Fallback click-outside for browsers without <dialog closedby="any">
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      if (!('closedBy' in HTMLDialogElement.prototype)) pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (!('closedBy' in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);

    return () => {
      dialog.removeEventListener('close', onNativeClose);
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [onClose]);

  const execute = (item: CommandItem | undefined) => {
    if (!item) return;
    dialogRef.current?.close();
    item.run();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="rofi-heading"
      {...({ closedby: 'any' } as Record<string, string>)}
      className="os-dialog os-rofi"
    >
      <div className="os-rofi-head">
        <h1 id="rofi-heading" className="sr-only">
          Command Launcher
        </h1>
        <Search size={14} className="shrink-0 text-tk-red" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setSelectedIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setSelectedIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              execute(filtered[selectedIdx]);
            }
          }}
          placeholder="rofi — search files, projects, certificates, commands..."
          aria-label="Search commands and files"
          className="os-rofi-input"
          autoFocus
        />
        <span className="text-[10px] text-tk-dim">ESC</span>
      </div>

      <div className="os-rofi-list terminal-scroll" role="listbox" aria-label="Launcher results">
        {filtered.length === 0 ? (
          <p className="px-4 py-6 text-center text-xs text-tk-dim">No matches for "{query}"</p>
        ) : (
          filtered.map((item, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={active}
                data-active={active}
                onMouseEnter={() => setSelectedIdx(idx)}
                onClick={() => execute(item)}
                className="os-rofi-row"
              >
                <span className="os-rofi-icon">
                  {item.kind ? (
                    <AppGlyph kind={item.kind} size={13} />
                  ) : item.id === 'sys:tile' ? (
                    <Columns2 size={13} aria-hidden="true" />
                  ) : item.id === 'sys:reboot' ? (
                    <RotateCcw size={13} aria-hidden="true" />
                  ) : item.id === 'sys:closeall' ? (
                    <XCircle size={13} aria-hidden="true" />
                  ) : item.group === 'PROJECTS' ? (
                    <Folder size={13} aria-hidden="true" />
                  ) : item.group === 'CERTIFICATES' ? (
                    <Award size={13} aria-hidden="true" />
                  ) : (
                    <Terminal size={13} aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                <span className="hidden truncate text-[10px] text-tk-dim sm:inline">{item.sub}</span>
                <span className="os-rofi-group">{item.group}</span>
              </button>
            );
          })
        )}
      </div>

      <div className="os-rofi-foot">
        <span>↑↓ navigate</span>
        <span>↵ open</span>
        <span className="ml-auto">{filtered.length} entries</span>
      </div>
    </dialog>
  );
}
