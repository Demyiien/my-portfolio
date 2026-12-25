import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS: { keys: string; desc: string }[] = [
  { keys: 'Ctrl + K', desc: 'Open Rofi command launcher' },
  { keys: 'Alt + T', desc: 'Toggle Floating / Tiling window layout' },
  { keys: 'Alt + 1 / 2 / 3', desc: 'Switch virtual workspaces' },
  { keys: 'Alt + M', desc: 'Maximize / restore focused window' },
  { keys: 'Alt + Q', desc: 'Close focused window' },
  { keys: '?', desc: 'Toggle this keybindings cheat sheet' },
  { keys: 'Right-click desktop', desc: 'Open desktop context menu' },
  { keys: 'Drag edges / corner', desc: 'Resize any floating window' },
  { keys: 'Double-click title bar', desc: 'Toggle window maximize' },
];

export default function KeybindsModal({ open, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onNativeClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', onNativeClose);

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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="keys-heading"
      {...({ closedby: 'any' } as Record<string, string>)}
      className="os-dialog os-keys-dialog"
    >
      <div className="os-keys-head">
        <h1 id="keys-heading" className="text-xs font-bold tracking-[0.18em] text-white uppercase">
          <span className="text-tk-red">$</span> man keybindings
        </h1>
        <form method="dialog">
          <button type="submit" className="os-wm-btn os-wm-btn-close" aria-label="Close keybindings" autoFocus>
            <X size={12} aria-hidden="true" />
          </button>
        </form>
      </div>

      <dl className="os-keys-list">
        {SHORTCUTS.map((s) => (
          <div key={s.keys} className="os-keys-row">
            <dt className="os-keys-kbd">{s.keys}</dt>
            <dd className="text-xs text-[#bdbdbd]">{s.desc}</dd>
          </div>
        ))}
      </dl>
    </dialog>
  );
}
