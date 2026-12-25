import { Award, FileText, Folder, Mail, Terminal } from 'lucide-react';
import { projects } from '@/data/projects';
import { certificates } from '@/data/certificates';
import type { OSWindowState, WindowKind } from '@/types';

interface Props {
  windows: OSWindowState[];
  activeWindowId: string | null;
  obscured?: boolean;
  onOpen: (kind: WindowKind) => void;
}

export interface DesktopShortcut {
  kind: WindowKind;
  label: string;
  meta: string;
  accent: 'red' | 'amber' | 'green' | 'neutral';
}

export const DESKTOP_SHORTCUTS: DesktopShortcut[] = [
  { kind: 'about', label: 'about_me.txt', meta: 'profile', accent: 'red' },
  { kind: 'projects', label: 'projects/', meta: `${projects.length} items`, accent: 'amber' },
  { kind: 'certificates', label: 'certificates/', meta: `${certificates.length} items`, accent: 'green' },
  { kind: 'contact', label: 'contact.sh', meta: 'connect', accent: 'neutral' },
  { kind: 'terminal', label: 'terminal', meta: 'dsh', accent: 'neutral' },
];

export function AppGlyph({ kind, size = 18 }: { kind: WindowKind; size?: number }) {
  switch (kind) {
    case 'about':
      return <FileText size={size} strokeWidth={1.6} aria-hidden="true" />;
    case 'projects':
    case 'project':
      return <Folder size={size} strokeWidth={1.6} aria-hidden="true" />;
    case 'certificates':
    case 'certificate':
      return <Award size={size} strokeWidth={1.6} aria-hidden="true" />;
    case 'contact':
      return <Mail size={size} strokeWidth={1.6} aria-hidden="true" />;
    case 'terminal':
      return <Terminal size={size} strokeWidth={1.6} aria-hidden="true" />;
  }
}

export default function DesktopIcons({ windows, activeWindowId, obscured = false, onOpen }: Props) {
  return (
    <aside aria-label="Desktop files" inert={obscured} className="os-desktop-icons">
      {DESKTOP_SHORTCUTS.map((item) => {
        const isOpen = windows.some(
          (w) =>
            w.kind === item.kind ||
            (item.kind === 'projects' && w.kind === 'project') ||
            (item.kind === 'certificates' && w.kind === 'certificate'),
        );
        const isFocused = activeWindowId === item.kind;
        return (
          <button
            key={item.kind}
            type="button"
            onClick={() => onOpen(item.kind)}
            data-open={isOpen}
            data-focused={isFocused}
            className={`os-icon-tile os-icon-accent-${item.accent}`}
          >
            <span className="os-icon-glyph">
              <AppGlyph kind={item.kind} size={22} />
            </span>
            <span className="os-icon-label">{item.label}</span>
            <span className="os-icon-meta">{item.meta}</span>
          </button>
        );
      })}
    </aside>
  );
}
