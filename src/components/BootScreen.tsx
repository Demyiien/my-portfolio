import { useEffect, useState } from 'react';

interface Props {
  onComplete: () => void;
}

const BOOT_LINES: { delay: number; tag: string; tone: 'ok' | 'info' | 'accent'; text: string }[] = [
  { delay: 60, tag: '0.0000', tone: 'info', text: 'Linux version 6.12.6-arch1-cebu (gcc 14.2.0) #1 SMP PREEMPT_DYNAMIC' },
  { delay: 240, tag: '  OK  ', tone: 'ok', text: 'Mounted /home/demyiien/portfolio (read-only static fs).' },
  { delay: 480, tag: '  OK  ', tone: 'ok', text: 'Indexed 9 repositories — Pasko Dash (1st Place), Flappy Birb, TTSP-Newsroom, +6.' },
  { delay: 760, tag: '  OK  ', tone: 'ok', text: 'Verified 6 credentials (IBM SkillsBuild, ASEAN AI, Google GenAI, CodeChum, CIT-U).' },
  { delay: 1050, tag: '  OK  ', tone: 'ok', text: 'Started Window Compositor (float/tile WM), Rofi Launcher & WebAudio DSP.' },
  { delay: 1360, tag: '  OK  ', tone: 'ok', text: 'Reached target Graphical Interface (tty1).' },
  { delay: 1620, tag: 'LOGIN ', tone: 'accent', text: 'demyiien@linux login: demyiien (automatic login)' },
];

const BOOT_TOTAL_MS = 2200;

export default function BootScreen({ onComplete }: Props) {
  const [visibleCount, setVisibleCount] = useState(1);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setFading(true);
      window.setTimeout(onComplete, 220);
    };

    const timers: number[] = [];
    BOOT_LINES.forEach((_, idx) => {
      timers.push(window.setTimeout(() => setVisibleCount(idx + 1), BOOT_LINES[idx].delay));
    });
    timers.push(window.setTimeout(finish, BOOT_TOTAL_MS));

    const skip = () => finish();
    window.addEventListener('keydown', skip, { once: true });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('keydown', skip);
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Booting Linux session"
      onClick={() => {
        setFading(true);
        window.setTimeout(onComplete, 140);
      }}
      className={`os-boot ${fading ? 'os-boot-exit' : ''}`}
    >
      <div className="os-boot-tty">
        <p className="os-boot-tty-head">
          GNU/Linux 6.12.6-cebu (tty1) — <span className="text-tk-red">demyiien@linux</span>
        </p>

        <ol className="os-boot-log">
          {BOOT_LINES.slice(0, visibleCount).map((line, i) => (
            <li key={i} className="os-boot-line">
              <span className={`os-boot-tag os-boot-tag-${line.tone}`}>[{line.tag}]</span>
              <span>{line.text}</span>
            </li>
          ))}
        </ol>

        <div className="os-boot-meta">
          <span>
            starting session<span className="tk-blink ml-1 text-tk-red">▌</span>
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setFading(true);
              window.setTimeout(onComplete, 120);
            }}
            className="os-boot-skip"
          >
            press any key or click to skip
          </button>
        </div>
      </div>
    </div>
  );
}
