import { useEffect, useMemo, useState } from 'react';
import { projects } from '@/data/projects';
import { certificates } from '@/data/certificates';

interface Props {
  onComplete: () => void;
}

const BOOT_FADE_START_MS = 2100;
const BOOT_FADE_MS = 250;

export default function BootScreen({ onComplete }: Props) {
  const [phase, setPhase] = useState<'beam' | 'boot' | 'ready'>('beam');
  const [stepCount, setStepCount] = useState(0);
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  const telemetrySteps = useMemo(
    () => [
      { delay: 420, code: 'SYNC', text: 'CRT-88 PHOSPHOR SYNC' },
      { delay: 820, code: 'OPTIC', text: 'CALIBRATING BARREL OPTICS' },
      {
        delay: 1260,
        code: 'MOUNT',
        text: `MOUNTING ${projects.length} PROJECTS · ${certificates.length} VERIFIED CERTIFICATES`,
      },
      { delay: 1680, code: 'DESK', text: 'STARTING INTERACTIVE DESK' },
    ],
    [],
  );

  useEffect(() => {
    let finished = false;
    let fadeTimer = 0;
    const finish = (quick = false) => {
      if (finished) return;
      finished = true;
      setProgress(100);
      setStepCount(telemetrySteps.length);
      setPhase('ready');
      setFading(true);
      fadeTimer = window.setTimeout(onComplete, quick ? 110 : BOOT_FADE_MS);
    };

    const timers: number[] = [];
    timers.push(window.setTimeout(() => setPhase('boot'), 380));
    telemetrySteps.forEach((step, idx) => {
      timers.push(window.setTimeout(() => setStepCount(idx + 1), step.delay));
    });
    timers.push(window.setTimeout(() => setPhase('ready'), 1920));
    timers.push(window.setTimeout(() => finish(false), BOOT_FADE_START_MS));

    // Smooth GPU-friendly progress ticker (0% -> 100% across boot phase)
    const startTime = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      if (finished) return;
      const elapsed = now - startTime;
      const pct = elapsed < 360 ? Math.round((elapsed / 360) * 14) : Math.min(100, Math.round(14 + ((elapsed - 360) / 1620) * 86));
      setProgress(pct);
      if (elapsed < 2040) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);

    const onSkipKey = () => finish(true);
    window.addEventListener('keydown', onSkipKey, { once: true });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(fadeTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onSkipKey);
    };
  }, [onComplete, telemetrySteps]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Powering on CRT display"
      data-boot-phase={phase}
      onClick={() => {
        setFading(true);
        window.setTimeout(onComplete, 110);
      }}
      className={`os-boot ${fading ? 'os-boot-exit' : ''}`}
    >
      {/* Phase 1: Classic CRT horizontal cathode-ray warm-up beam */}
      <span aria-hidden="true" className="os-boot-beam" data-stage={phase} />
      <span aria-hidden="true" className="os-boot-flash" data-stage={phase} />

      {/* Phase 2: Retro CRT Phosphor Telemetry & Loading Bar */}
      <div className="os-boot-core" data-stage={phase}>
        <div className="os-boot-emblem" aria-hidden="true">
          <span className="os-boot-frame os-boot-frame-outer" />
          <span className="os-boot-frame os-boot-frame-inner" />
          <span className="os-boot-diamond" />
        </div>

        <p className="os-boot-kicker">CRT-88 · PHOSPHOR DISPLAY BOOT</p>
        <h1 className="os-boot-brand">
          Demyiien<span className="text-ag-accent">.</span>
        </h1>

        <div className="os-boot-progress-wrap">
          <div className="os-boot-progress-head">
            <span>{phase === 'ready' ? 'DISPLAY ONLINE' : 'INITIALIZING CRT TUBE'}</span>
            <span className="tabular-nums">{String(progress).padStart(2, '0')}%</span>
          </div>
          <div
            className="os-boot-progress"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span
              className="os-boot-progress-fill"
              style={{ transform: `scaleX(${Math.max(0.03, progress / 100)})` }}
            />
          </div>
        </div>

        <ol className="os-boot-steps" aria-label="Boot sequence">
          {telemetrySteps.map((step, i) => {
            const visible = i < stepCount;
            const current = i === stepCount - 1 && phase !== 'ready';
            return (
              <li
                key={step.code}
                className="os-boot-step"
                data-visible={visible}
                data-current={current}
              >
                <span className="os-boot-step-tag">[{visible ? 'OK' : '..'}]</span>
                <span className="os-boot-step-text">{step.text}</span>
              </li>
            );
          })}
        </ol>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setFading(true);
            window.setTimeout(onComplete, 100);
          }}
          className="os-boot-skip"
        >
          Click or press any key to skip
        </button>
      </div>
    </div>
  );
}
