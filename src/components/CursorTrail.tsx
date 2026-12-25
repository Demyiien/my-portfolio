import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface Props {
  paused?: boolean;
}

interface Point {
  x: number;
  y: number;
  t: number;
}

const LIFETIME = 340;
const MAX_POINTS = 28;
const MAX_DPR = 1.5;

// Stark HUD Emerald luminous phosphor ribbon — crisp zero-blur layered strokes
const RIBBON_LAYERS = [
  { width: 12, color: '61, 245, 160', alpha: 0.15 },
  { width: 2.8, color: '127, 245, 210', alpha: 0.84 },
] as const;

function isDesktopFinePointer(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * 60fps zero-blur Stark HUD Emerald phosphor cursor trail & retro reticle.
 * Portal-mounted to document.body so viewport coordinates stay exact over
 * 3D-transformed CRT stages, and completely unmounted on touch/mobile devices.
 */
export default function CursorTrail({ paused = false }: Props) {
  const [enabled, setEnabled] = useState<boolean>(isDesktopFinePointer);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused && ringRef.current) {
      ringRef.current.dataset.visible = 'false';
    }
  }, [paused]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fineQuery = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setEnabled(fineQuery.matches && !motionQuery.matches);
    sync();
    fineQuery.addEventListener('change', sync);
    motionQuery.addEventListener('change', sync);
    return () => {
      fineQuery.removeEventListener('change', sync);
      motionQuery.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const ring = ringRef.current;
    const ctx = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !ctx) return;

    let points: Point[] = [];
    let target: Point | null = null;
    let head: Point | null = null;
    let raf = 0;
    let running = false;
    let prevTime = 0;
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const clear = () => {
      cancelAnimationFrame(raf);
      points = [];
      target = null;
      head = null;
      running = false;
      ctx.clearRect(0, 0, viewW, viewH);
      if (ring) {
        ring.dataset.visible = 'false';
        ring.dataset.pressed = 'false';
        ring.dataset.hover = 'false';
        ring.dataset.text = 'false';
      }
    };

    const resize = () => {
      clear();
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      if (pausedRef.current) {
        clear();
        return;
      }

      const dt = Math.min(now - prevTime, 34);
      prevTime = now;

      if (head && target) {
        const dx = target.x - head.x;
        const dy = target.y - head.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > 0.04 || now - target.t < 32) {
          const ease = 1 - Math.exp(-dt / 32);
          head = {
            x: head.x + dx * ease,
            y: head.y + dy * ease,
            t: now,
          };
          points.push(head);
        }
        if (ring) {
          ring.style.translate = `${head.x.toFixed(1)}px ${head.y.toFixed(1)}px`;
        }
      }

      // Prune expired points and cap length strictly <= MAX_POINTS
      let firstAlive = 0;
      while (firstAlive < points.length && now - points[firstAlive].t >= LIFETIME) {
        firstAlive++;
      }
      if (firstAlive > 0) points = points.slice(firstAlive);
      if (points.length > MAX_POINTS) {
        points = points.slice(points.length - MAX_POINTS);
      }

      ctx.clearRect(0, 0, viewW, viewH);

      const len = points.length;
      if (len >= 3) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let l = 0; l < RIBBON_LAYERS.length; l++) {
          const layer = RIBBON_LAYERS[l];
          for (let i = 1; i < len - 1; i++) {
            const a = points[i - 1];
            const b = points[i];
            const c = points[i + 1];
            const life = Math.max(0, 1 - (now - b.t) / LIFETIME);
            const alpha = life * life * layer.alpha;
            if (alpha < 0.008) continue;

            ctx.strokeStyle = `rgba(${layer.color}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = Math.max(0.5, layer.width * life);
            ctx.beginPath();
            ctx.moveTo((a.x + b.x) * 0.5, (a.y + b.y) * 0.5);
            ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) * 0.5, (b.y + c.y) * 0.5);
            ctx.stroke();
          }
        }
      }

      // Crisp retro CRT pixel crosshair glint at trail head (zero blur, zero dots)
      if (head && len > 0) {
        const intensity = Math.max(0, 1 - (now - head.t) / LIFETIME);
        if (intensity > 0.02) {
          ctx.fillStyle = `rgba(61, 245, 160, ${(intensity * 0.20).toFixed(3)})`;
          ctx.fillRect(head.x - 5, head.y - 1, 10, 2);
          ctx.fillRect(head.x - 1, head.y - 5, 2, 10);

          ctx.fillStyle = `rgba(227, 242, 236, ${(intensity * 0.78).toFixed(3)})`;
          ctx.fillRect(head.x - 1.5, head.y - 1.5, 3, 3);
        }
      }

      if (points.length > 0) {
        raf = requestAnimationFrame(draw);
      } else {
        running = false;
        head = null;
        target = null;
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        clear();
        return;
      }
      if (pausedRef.current) return;

      const x = event.clientX;
      const y = event.clientY;

      if (ring) {
        if (!head) ring.style.translate = `${x}px ${y}px`;
        ring.dataset.visible = 'true';
        const el = event.target as Element | null;
        const interactive = Boolean(
          el?.closest?.('a[href], button:not(:disabled), [role="button"], summary, label[for], select:not(:disabled)'),
        );
        ring.dataset.hover = String(interactive);
        ring.dataset.text = String(
          Boolean(el?.closest?.('input, textarea, [contenteditable="true"], pre, code')),
        );
      }

      const now = performance.now();
      target = { x, y, t: now };
      if (!head) {
        head = { x, y, t: now };
        points.push(head);
      }
      if (!running) {
        running = true;
        prevTime = now;
        raf = requestAnimationFrame(draw);
      }
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && ring) ring.dataset.pressed = 'true';
    };

    const onUp = () => {
      if (ring) ring.dataset.pressed = 'false';
    };

    const onVisibility = () => {
      if (document.hidden) clear();
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Tab') clear();
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', clear);
    window.addEventListener('keydown', onKey);
    window.addEventListener('blur', clear);
    document.documentElement.addEventListener('pointerleave', clear);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clear();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', clear);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('blur', clear);
      document.documentElement.removeEventListener('pointerleave', clear);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled]);

  if (!enabled || typeof document === 'undefined') return null;

  return createPortal(
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="ag-cursor-canvas" />
      <div
        ref={ringRef}
        aria-hidden="true"
        data-visible="false"
        data-hover="false"
        data-pressed="false"
        data-text="false"
        className="ag-cursor-ring"
      />
    </>,
    document.body,
  );
}
