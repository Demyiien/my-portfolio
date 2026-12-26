import { useEffect, useRef } from 'react';
import { Keyboard, X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS: { keys: string; desc: string }[] = [
  { keys: 'Ctrl + K', desc: 'Open Quick Search palette' },
  { keys: 'Alt + 1 / 2 / 3', desc: 'Switch virtual workspaces' },
  { keys: 'Alt + M', desc: 'Maximize or restore focused window' },
  { keys: 'Alt + Q', desc: 'Close focused window' },
  { keys: '?', desc: 'Toggle keyboard shortcuts sheet' },
  { keys: 'Right-click screen', desc: 'Open desk context menu' },
  { keys: 'Drag edges / corner', desc: 'Resize any floating window' },
  { keys: 'Double-click header', desc: 'Toggle window maximize' },
];

export default function KeybindsModal({ open, onClose }: Props) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const backdropPressedRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const raf = window.requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown, true);
      const prev = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prev && prev.isConnected) {
        window.requestAnimationFrame(() => prev.focus());
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="os-modal-backdrop"
      data-modal="keybinds"
      onPointerDown={(e) => {
        backdropPressedRef.current = e.target === e.currentTarget;
      }}
      onPointerUp={(e) => {
        if (backdropPressedRef.current && e.target === e.currentTarget) onClose();
        backdropPressedRef.current = false;
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="keys-heading" className="os-dialog os-keys-dialog">
        <div className="os-keys-head">
          <h1 id="keys-heading" className="inline-flex items-center gap-2 font-display text-sm font-semibold text-ag-text">
            <Keyboard size={15} className="text-ag-accent" aria-hidden="true" />
            <span>Keyboard Shortcuts</span>
          </h1>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="os-wm-btn os-wm-btn-close"
            aria-label="Close keyboard shortcuts"
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>

        <dl className="os-keys-list terminal-scroll">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="os-keys-row">
              <dt className="os-keys-kbd">{s.keys}</dt>
              <dd className="text-xs text-ag-text-secondary">{s.desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
