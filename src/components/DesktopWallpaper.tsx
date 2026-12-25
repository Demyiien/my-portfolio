import { useEffect, useRef } from 'react';

const MAX_SHIFT_PX = 14;
const MAX_TILT_DEG = 6;
const LERP = 0.075;
const EPS = 0.01;

/**
 * Stark HUD Emerald 60fps 3D phosphor wireframe wallpaper.
 * Pure GPU-composited CSS 3D wireframe geometry, concentric HUD telemetry rings,
 * perspective orbital floor grid, and pointer-reactive parallax with auto-idle sleep.
 */
export default function DesktopWallpaper() {
  const rigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
    if (reduced.matches || !fine.matches) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    let running = false;

    const reset = () => {
      if (rigRef.current) rigRef.current.style.transform = '';
    };

    const tick = () => {
      if (reduced.matches || !fine.matches) {
        running = false;
        reset();
        return;
      }
      cx += (tx - cx) * LERP;
      cy += (ty - cy) * LERP;

      const settled = Math.abs(tx - cx) < EPS && Math.abs(ty - cy) < EPS;
      if (settled) {
        cx = tx;
        cy = ty;
      }

      const el = rigRef.current;
      if (el) {
        if (Math.abs(cx) < EPS && Math.abs(cy) < EPS) {
          el.style.transform = '';
        } else {
          const px = cx * MAX_SHIFT_PX;
          const py = cy * MAX_SHIFT_PX;
          const ry = cx * MAX_TILT_DEG;
          const rx = -cy * MAX_TILT_DEG;
          el.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        }
      }

      if (settled) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      tx = Math.max(-1, Math.min(1, (e.clientX / w) * 2 - 1));
      ty = Math.max(-1, Math.min(1, (e.clientY / h) * 2 - 1));
      start();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      start();
    };

    const onChange = () => {
      if (reduced.matches || !fine.matches) {
        cancelAnimationFrame(raf);
        running = false;
        tx = ty = cx = cy = 0;
        reset();
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    reduced.addEventListener('change', onChange);
    fine.addEventListener('change', onChange);

    return () => {
      cancelAnimationFrame(raf);
      reset();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      reduced.removeEventListener('change', onChange);
      fine.removeEventListener('change', onChange);
    };
  }, []);

  return (
    <div className="ag-wallpaper" aria-hidden="true">
      <span className="ag-wp-aurora ag-wp-aurora-one" />
      <span className="ag-wp-aurora ag-wp-aurora-two" />
      <div className="ag-wp-microgrid" />

      {/* 3D Perspective Vector Horizon Plane */}
      <div className="ag-wp-horizon-wrap">
        <div className="ag-wp-horizon-grid" />
      </div>

      {/* Interactive 3D Stark HUD Emerald Phosphor Core & Floating Geometry */}
      <div className="ag-wp-3d-stage">
        <div ref={rigRef} className="ag-wp-3d-rig">
          {/* Concentric rotating HUD telemetry vector rings */}
          <svg
            className="ag-wp-hud-svg"
            viewBox="0 0 400 400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g className="ag-hud-ring-outer">
              <circle
                cx="200"
                cy="200"
                r="176"
                stroke="#3DF5A0"
                strokeOpacity="0.28"
                strokeWidth="1"
                strokeDasharray="18 12 4 12"
              />
              <circle
                cx="200"
                cy="200"
                r="164"
                stroke="#6FE0D6"
                strokeOpacity="0.20"
                strokeWidth="1"
                strokeDasharray="64 42"
              />
            </g>
            <g className="ag-hud-ring-mid">
              <circle
                cx="200"
                cy="200"
                r="128"
                stroke="#3DF5A0"
                strokeOpacity="0.34"
                strokeWidth="1.2"
                strokeDasharray="28 16 6 10"
              />
              <circle
                cx="200"
                cy="200"
                r="116"
                stroke="#F5A623"
                strokeOpacity="0.25"
                strokeWidth="1"
                strokeDasharray="10 56"
              />
            </g>
            <g className="ag-hud-ring-inner">
              <circle
                cx="200"
                cy="200"
                r="82"
                stroke="#6FE0D6"
                strokeOpacity="0.38"
                strokeWidth="1"
                strokeDasharray="14 8"
              />
            </g>
            {/* Axis registration ticks */}
            <line x1="200" y1="10" x2="200" y2="34" stroke="#3DF5A0" strokeOpacity="0.32" strokeWidth="1" />
            <line x1="200" y1="366" x2="200" y2="390" stroke="#3DF5A0" strokeOpacity="0.32" strokeWidth="1" />
            <line x1="10" y1="200" x2="34" y2="200" stroke="#6FE0D6" strokeOpacity="0.32" strokeWidth="1" />
            <line x1="366" y1="200" x2="390" y2="200" stroke="#6FE0D6" strokeOpacity="0.32" strokeWidth="1" />
          </svg>

          {/* True CSS 3D Floating Wireframe Cube + Inner Crystal */}
          <div className="ag-holo-cube">
            <span className="ag-holo-face ag-holo-face-front" />
            <span className="ag-holo-face ag-holo-face-back" />
            <span className="ag-holo-face ag-holo-face-right" />
            <span className="ag-holo-face ag-holo-face-left" />
            <span className="ag-holo-face ag-holo-face-top" />
            <span className="ag-holo-face ag-holo-face-bottom" />

            <div className="ag-holo-core">
              <span className="ag-holo-core-face ag-holo-core-front" />
              <span className="ag-holo-core-face ag-holo-core-back" />
              <span className="ag-holo-core-face ag-holo-core-right" />
              <span className="ag-holo-core-face ag-holo-core-left" />
              <span className="ag-holo-core-face ag-holo-core-top" />
              <span className="ag-holo-core-face ag-holo-core-bottom" />
            </div>
          </div>

          {/* Floating depth-offset wireframe diamond satellites */}
          <span className="ag-holo-shard ag-holo-shard-a" />
          <span className="ag-holo-shard ag-holo-shard-b" />
        </div>
      </div>

      {/* Crisp desktop CRT calibration corner brackets inset inside curved tube shoulders */}
      <span className="ag-wp-reticle ag-wp-reticle-tl" />
      <span className="ag-wp-reticle ag-wp-reticle-tr" />
      <span className="ag-wp-reticle ag-wp-reticle-bl" />
      <span className="ag-wp-reticle ag-wp-reticle-br" />
    </div>
  );
}
