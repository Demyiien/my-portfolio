import { useEffect, useState } from 'react';
import { projects } from '@/data/projects';
import { certificates } from '@/data/certificates';

interface Props {
  onComplete: () => void;
}

const BOOT_TOTAL_MS = 1280;

export default function BootScreen({ onComplete }: Props) {
  const [stage, setStage] = useState<'beam' | 'hud' | 'ready'>('beam');
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setFading(true);
      window.setTimeout(onComplete, 180);
    };

    const t1 = window.setTimeout(() => setStage('hud'), 240);
    const t2 = window.setTimeout(() => setStage('ready'), 780);
    const t3 = window.setTimeout(finish, BOOT_TOTAL_MS);

    const skip = () => finish();
    window.addEventListener('keydown', skip, { once: true });

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('keydown', skip);
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Powering on CRT display"
      onClick={() => {
        setFading(true);
        window.setTimeout(onComplete, 120);
      }}
      className={`os-boot ${fading ? 'os-boot-exit' : ''}`}
    >
      {/* CRT horizontal phosphor warm-up flash */}
      <span aria-hidden="true" className="os-boot-beam" data-stage={stage} />

      <div className="os-boot-core" data-stage={stage}>
        <div className="os-boot-emblem" aria-hidden="true">
          <span className="os-boot-frame os-boot-frame-outer" />
          <span className="os-boot-frame os-boot-frame-inner" />
          <span className="os-boot-diamond" />
        </div>

        <p className="os-boot-kicker">CRT-88 · PHOSPHOR SYNC</p>
        <h1 className="os-boot-brand">
          Demyiien<span className="text-ag-accent">.</span>
        </h1>

        <div className="os-boot-telemetry">
          <span>
            {stage === 'beam'
              ? 'Warming phosphor cathode...'
              : stage === 'hud'
                ? `Mounting ${projects.length} projects · ${certificates.length} verified credentials`
                : 'Workspace online'}
          </span>
        </div>

        <div className="os-boot-progress" aria-hidden="true">
          <span className="os-boot-progress-fill" data-stage={stage} />
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setFading(true);
            window.setTimeout(onComplete, 100);
          }}
          className="os-boot-skip"
        >
          click or press any key to skip
        </button>
      </div>
    </div>
  );
}
