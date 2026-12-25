import type React from 'react';
import { useEffect, useRef, type JSX } from 'react';

export interface CRTStageProps {
  children: React.ReactNode;
  isMobile?: boolean;
  onPowerReboot?: () => void;
}

const MAX_ROTATE_Y = 1.1; // degrees — subtle 3D convex dome parallax while keeping text razor-sharp
const MAX_ROTATE_X = 0.8;
const MAX_GLARE_SHIFT = 22; // px — convex curved glass reflection parallax
const LERP_FACTOR = 0.085;
const SETTLE_EPSILON = 0.004;

// Barrel-curved CRT glass aperture path (viewBox 0 0 1000 620):
// Strong authentic convex CRT bow (~18 units V / ~16 units H) — center bulges outward
// toward the viewer while edges & corners curve cleanly into recessed rubber depth.
const BARREL_APERTURE =
  'M 34,20 Q 500,-16 966,20 Q 981,21 982,36 Q 1014,310 982,584 Q 981,599 966,600 Q 500,636 34,600 Q 19,599 18,584 Q -14,310 18,36 Q 19,21 34,20 Z';

export default function CRTStage({
  children,
  isMobile = false,
}: CRTStageProps): JSX.Element {
  const rigRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isMobile) return;
    if (typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (reducedMotion.matches || !finePointer.matches) return;

    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let rafId = 0;
    let active = false;

    const resetTransform = () => {
      if (rigRef.current) rigRef.current.style.transform = '';
      if (glareRef.current) glareRef.current.style.transform = '';
    };

    const tick = () => {
      if (reducedMotion.matches || !finePointer.matches) {
        active = false;
        resetTransform();
        return;
      }

      curRx += (targetRx - curRx) * LERP_FACTOR;
      curRy += (targetRy - curRy) * LERP_FACTOR;

      const settled =
        Math.abs(targetRx - curRx) < SETTLE_EPSILON &&
        Math.abs(targetRy - curRy) < SETTLE_EPSILON;

      if (settled) {
        curRx = targetRx;
        curRy = targetRy;
      }

      const rig = rigRef.current;
      if (rig) {
        if (Math.abs(curRx) < SETTLE_EPSILON && Math.abs(curRy) < SETTLE_EPSILON) {
          rig.style.transform = '';
        } else {
          rig.style.transform = `rotateX(${curRx.toFixed(3)}deg) rotateY(${curRy.toFixed(3)}deg)`;
        }
      }

      const glare = glareRef.current;
      if (glare) {
        if (Math.abs(curRx) < SETTLE_EPSILON && Math.abs(curRy) < SETTLE_EPSILON) {
          glare.style.transform = '';
        } else {
          const gx = (-curRy / MAX_ROTATE_Y) * MAX_GLARE_SHIFT;
          const gy = (curRx / MAX_ROTATE_X) * MAX_GLARE_SHIFT;
          glare.style.transform = `translate3d(${gx.toFixed(2)}px, ${gy.toFixed(2)}px, 0)`;
        }
      }

      if (settled) {
        active = false;
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!active) {
        active = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const nx = Math.max(-1, Math.min(1, (e.clientX / w) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (e.clientY / h) * 2 - 1));
      targetRy = nx * MAX_ROTATE_Y;
      targetRx = -ny * MAX_ROTATE_X;
      schedule();
    };

    const onReset = () => {
      targetRx = 0;
      targetRy = 0;
      schedule();
    };

    const onMediaChange = () => {
      if (reducedMotion.matches || !finePointer.matches) {
        cancelAnimationFrame(rafId);
        active = false;
        targetRx = targetRy = curRx = curRy = 0;
        resetTransform();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onReset);
    window.addEventListener('blur', onReset);
    reducedMotion.addEventListener('change', onMediaChange);
    finePointer.addEventListener('change', onMediaChange);

    return () => {
      cancelAnimationFrame(rafId);
      resetTransform();
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onReset);
      window.removeEventListener('blur', onReset);
      reducedMotion.removeEventListener('change', onMediaChange);
      finePointer.removeEventListener('change', onMediaChange);
    };
  }, [isMobile]);

  if (isMobile) {
    return (
      <div className="crt-mobile-root" data-mobile="true" data-crt-effects="on">
        {children}
      </div>
    );
  }

  return (
    <div className="crt-room" data-crt-stage="desktop" data-crt-effects="on">
      {/* Aged yellowed ABS plastic matte micro-grain & subtle emerald phosphor bounce */}
      <div className="crt-housing-grain" aria-hidden="true" />
      <div className="crt-housing-glow" aria-hidden="true" />

      {/* Mouse-responsive 3D vintage beige CRT monitor bezel & convex curved tube */}
      <div ref={rigRef} className="crt-rig">
        <div className="crt-bezel-frame">
          {/* Sloped inner beige-taupe bezel walls catching soft emerald phosphor sheen */}
          <span className="crt-bezel-sheen crt-bezel-sheen-left" aria-hidden="true" />
          <span className="crt-bezel-sheen crt-bezel-sheen-right" aria-hidden="true" />
          <span className="crt-bezel-sheen crt-bezel-sheen-top" aria-hidden="true" />
          <span className="crt-bezel-sheen crt-bezel-sheen-bottom" aria-hidden="true" />

          {/* Matte black rubber shock-gasket cradling the convex curved glass tube */}
          <div className="crt-tube-recess">
            <div className="crt-screen">
              {/* Interactive OS screen viewport */}
              <div className="crt-screen-content">{children}</div>

              {/* Always-on convex phosphor dot-matrix, scanlines, dome lighting & periodic tear */}
              <div className="crt-fx-layer" data-crt-fx="active" aria-hidden="true">
                <div className="crt-phosphor-mesh" />
                <div className="crt-scanlines" />

                {/* Bowed convex fisheye glass curvature mesh & upper spherical dome specular arch */}
                <svg
                  className="crt-fisheye-mesh-svg"
                  viewBox="0 0 1000 620"
                  preserveAspectRatio="none"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="crt-dome-arch" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#6FE0D6" stopOpacity="0" />
                      <stop offset="28%" stopColor="#E3F2EC" stopOpacity="0.16" />
                      <stop offset="50%" stopColor="#E3F2EC" stopOpacity="0.24" />
                      <stop offset="72%" stopColor="#6FE0D6" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#6FE0D6" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {/* Bowed horizontal spherical-glass latitude arcs (stronger curve near top/bottom) */}
                  <g stroke="#3DF5A0" strokeOpacity="0.085" strokeWidth="0.95">
                    <path d="M 16,94 Q 500,44 984,94" />
                    <path d="M 10,168 Q 500,138 990,168" />
                    <path d="M 6,240 Q 500,228 994,240" strokeOpacity="0.05" />
                    <path d="M 6,380 Q 500,392 994,380" strokeOpacity="0.05" />
                    <path d="M 10,452 Q 500,482 990,452" />
                    <path d="M 16,526 Q 500,576 984,526" />
                  </g>
                  {/* Bowed vertical barrel-glass longitude arcs */}
                  <g stroke="#6FE0D6" strokeOpacity="0.075" strokeWidth="0.95">
                    <path d="M 118,16 Q 62,310 118,604" />
                    <path d="M 240,10 Q 204,310 240,610" />
                    <path d="M 368,6 Q 350,310 368,614" strokeOpacity="0.045" />
                    <path d="M 632,6 Q 650,310 632,614" strokeOpacity="0.045" />
                    <path d="M 760,10 Q 796,310 760,610" />
                    <path d="M 882,16 Q 938,310 882,604" />
                  </g>
                  {/* Curved overhead glass crown reflection arch */}
                  <path
                    d="M 96,46 Q 500,4 904,46"
                    stroke="url(#crt-dome-arch)"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="crt-phosphor-bloom" />
                <div ref={glareRef} className="crt-glass-glare" />
                <div className="crt-vignette" />
                <div className="crt-tear-layer" data-crt-tear="active">
                  <div className="crt-tear-band crt-tear-band-a" />
                  <div className="crt-tear-band crt-tear-band-b" />
                  <div className="crt-flicker-pulse" />
                </div>
              </div>

              {/* True barrel-curved matte rubber bezel silhouette framing the bulging glass tube */}
              <svg
                className="crt-barrel-frame-svg"
                data-crt-barrel="active"
                viewBox="0 0 1000 620"
                preserveAspectRatio="none"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="crt-rim-sheen" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#6FE0D6" stopOpacity="0.28" />
                    <stop offset="50%" stopColor="#3DF5A0" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#6FE0D6" stopOpacity="0.24" />
                  </linearGradient>
                </defs>
                {/* Solid matte black curved rubber aperture mask bowing around the glass edges */}
                <path
                  d={`M 0,0 H 1000 V 620 H 0 Z ${BARREL_APERTURE}`}
                  fill="#070908"
                  fillRule="evenodd"
                />
                {/* Deep curved tube rim shadow & faint cyan-emerald internal glass edge reflection */}
                <path
                  d={BARREL_APERTURE}
                  stroke="#020403"
                  strokeWidth="7"
                />
                <path
                  d={BARREL_APERTURE}
                  stroke="url(#crt-rim-sheen)"
                  strokeWidth="1.6"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Debossed retro monitor stamp molded into bottom aged-beige outer casing */}
      <span className="crt-stamp" aria-hidden="true">
        DEMYIIEN · CRT-88
      </span>
    </div>
  );
}
