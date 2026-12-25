import type React from 'react';
import { useEffect, useLayoutEffect, useRef, useState, type JSX } from 'react';

export interface CRTStageProps {
  children: React.ReactNode;
  isMobile?: boolean;
  calmEffects?: boolean;
  onPowerReboot?: () => void;
}

const MAX_ROTATE_Y = 1.5; // degrees — reveals true 3D depth parallax between rear shell, faceplate & tube
const MAX_ROTATE_X = 1.05;
const MAX_GLARE_SHIFT = 22; // px — convex curved glass reflection parallax
const LERP_FACTOR = 0.085;
const SETTLE_EPSILON = 0.004;

// Unified convex barrel distortion parameters:
// Compact 320x200 displacement map keeps GPU filter locked at 60fps while
// edges bow cleanly into curved CRT perspective matching BARREL_APERTURE.
const MAX_MAP_W = 320;
const MAX_MAP_H = 200;
const BARREL_KX = 0.032;
const BARREL_KY = 0.05;
const BARREL_R0_SQ = 0.65;
const CALM_WARP_FACTOR = 0.42;

// Barrel-curved CRT glass aperture path (viewBox 0 0 1000 620) synced directly
// to the exact warped boundary of BARREL_KX / BARREL_KY / BARREL_R0_SQ.
const BARREL_APERTURE =
  'M 38,20.5 Q 500,-7.5 962,20.5 Q 978.2,20.5 978.2,36.5 Q 1008.2,310 978.2,583.5 Q 978.2,599.5 962,599.5 Q 500,627.5 38,599.5 Q 21.8,599.5 21.8,583.5 Q -8.2,310 21.8,36.5 Q 21.8,20.5 38,20.5 Z';

interface WarpMapData {
  url: string;
  scale: number;
  w: number;
  h: number;
}

function buildBarrelWarpMap(screenW: number, screenH: number): WarpMapData {
  const w = Math.max(320, Math.round(screenW));
  const h = Math.max(240, Math.round(screenH));
  const halfW = w * 0.5;
  const halfH = h * 0.5;
  const denomX = 1 + BARREL_KX * BARREL_R0_SQ;
  const denomY = 1 + BARREL_KY * BARREL_R0_SQ;

  const maxFactorX = Math.max(
    Math.abs((1 + BARREL_KX * 2) / denomX - 1),
    Math.abs(1 / denomX - 1),
  );
  const maxFactorY = Math.max(
    Math.abs((1 + BARREL_KY * 2) / denomY - 1),
    Math.abs(1 / denomY - 1),
  );
  const maxDisp = Math.max(maxFactorX * halfW, maxFactorY * halfH) * 1.04;

  const mapW = Math.min(w, MAX_MAP_W);
  const mapH = Math.min(h, MAX_MAP_H);

  const canvas = document.createElement('canvas');
  canvas.width = mapW;
  canvas.height = mapH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { url: '', scale: 0, w, h };

  const img = ctx.createImageData(mapW, mapH);
  const data = img.data;

  for (let py = 0; py < mapH; py++) {
    const v = ((py + 0.5) / mapH) * 2 - 1;
    const v2 = v * v;
    const rowOffset = py * mapW;
    for (let px = 0; px < mapW; px++) {
      const u = ((px + 0.5) / mapW) * 2 - 1;
      const r2 = u * u + v2;

      const fx = (1 + BARREL_KX * r2) / denomX;
      const fy = (1 + BARREL_KY * r2) / denomY;

      const dx = u * (fx - 1) * halfW;
      const dy = v * (fy - 1) * halfH;

      const r = Math.max(0, Math.min(255, Math.round(127.5 + (dx / maxDisp) * 127.5)));
      const g = Math.max(0, Math.min(255, Math.round(127.5 + (dy / maxDisp) * 127.5)));

      const idx = (rowOffset + px) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return {
    url: canvas.toDataURL('image/png'),
    scale: Number((maxDisp * 2).toFixed(2)),
    w,
    h,
  };
}

export default function CRTStage({
  children,
  isMobile = false,
  calmEffects = false,
  onPowerReboot,
}: CRTStageProps): JSX.Element {
  const rigRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const [warpMap, setWarpMap] = useState<WarpMapData | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Track prefers-reduced-motion for disabling live warp & parallax cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Build GPU-accelerated barrel displacement map once on desktop mount & on significant resize
  useLayoutEffect(() => {
    if (isMobile || reducedMotion) {
      setWarpMap(null);
      return;
    }
    const el = screenRef.current;
    if (!el) return;

    let lastW = 0;
    let lastH = 0;

    const rebuild = (w: number, h: number) => {
      const rw = Math.round(w);
      const rh = Math.round(h);
      if (rw < 320 || rh < 240) return;
      if (Math.abs(rw - lastW) <= 6 && Math.abs(rh - lastH) <= 6 && lastW > 0) return;
      lastW = rw;
      lastH = rh;
      setWarpMap(buildBarrelWarpMap(rw, rh));
    };

    const rect = el.getBoundingClientRect();
    rebuild(rect.width || 1072, rect.height || 668);

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (box) rebuild(box.width, box.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [isMobile, reducedMotion]);

  // Subtle mouse-driven 3D standing-monitor parallax with automatic idle RAF sleep
  useEffect(() => {
    if (isMobile || reducedMotion) return;
    if (typeof window === 'undefined') return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return;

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
      if (!finePointer.matches) {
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
      if (!finePointer.matches) {
        cancelAnimationFrame(rafId);
        active = false;
        targetRx = targetRy = curRx = curRy = 0;
        resetTransform();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onReset);
    window.addEventListener('blur', onReset);
    finePointer.addEventListener('change', onMediaChange);

    return () => {
      cancelAnimationFrame(rafId);
      resetTransform();
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onReset);
      window.removeEventListener('blur', onReset);
      finePointer.removeEventListener('change', onMediaChange);
    };
  }, [isMobile, reducedMotion]);

  if (isMobile) {
    return (
      <div
        className="crt-mobile-root"
        data-mobile="true"
        data-crt-effects="on"
        data-crt-calm={calmEffects ? 'true' : 'false'}
      >
        {children}
      </div>
    );
  }

  const warpReady = Boolean(warpMap && warpMap.url && !reducedMotion);

  return (
    <div
      className="crt-room"
      data-crt-stage="desktop"
      data-crt-effects="on"
      data-crt-calm={calmEffects ? 'true' : 'false'}
    >
      {/* Hidden non-display:none SVG filter definition for GPU convex barrel warping */}
      {warpReady && warpMap && (
        <svg
          className="crt-warp-defs"
          aria-hidden="true"
          width="0"
          height="0"
          focusable="false"
        >
          <defs>
            <filter
              id="crt-barrel-warp"
              x="0%"
              y="0%"
              width="100%"
              height="100%"
              filterUnits="objectBoundingBox"
              primitiveUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={warpMap.url}
                x="0"
                y="0"
                width={warpMap.w}
                height={warpMap.h}
                preserveAspectRatio="none"
                result="warp-map"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="warp-map"
                scale={
                  calmEffects
                    ? Number((warpMap.scale * CALM_WARP_FACTOR).toFixed(2))
                    : warpMap.scale
                }
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* Soft ambient emerald phosphor backlight halo behind the standing monitor */}
      <div className="crt-void-halo" aria-hidden="true" />

      {/* True layered preserve-3d standing vintage aged-beige CRT monitor */}
      <div ref={rigRef} className="crt-rig">
        <div className="crt-void-shadow" aria-hidden="true" />

        {/* Tapered 3D rear CRT cabinet shell & recessed cooling vents at Z = -34px */}
        <div className="crt-rear-shell" aria-hidden="true">
          <span className="crt-rear-vents crt-rear-vents-left" />
          <span className="crt-rear-vents crt-rear-vents-right" />
        </div>

        {/* Sculpted curved 3D aged-beige ABS front faceplate */}
        <div className="crt-chassis">
          <div className="crt-housing-grain" aria-hidden="true" />
          <div className="crt-chassis-contour" aria-hidden="true" />

          {/* Deeply recessed double-stepped inner beige bezel cavity */}
          <div className="crt-bezel-step">
            <div className="crt-bezel-frame">
              {/* Sloped inner beige-taupe bezel walls catching soft emerald phosphor sheen */}
              <span className="crt-bezel-sheen crt-bezel-sheen-left" aria-hidden="true" />
              <span className="crt-bezel-sheen crt-bezel-sheen-right" aria-hidden="true" />
              <span className="crt-bezel-sheen crt-bezel-sheen-top" aria-hidden="true" />
              <span className="crt-bezel-sheen crt-bezel-sheen-bottom" aria-hidden="true" />

              {/* Matte black rubber shock-gasket cradling the convex curved glass tube */}
              <div className="crt-tube-recess">
                <div ref={screenRef} className="crt-screen">
                  {/* Live interactive OS viewport warped convexly via #crt-barrel-warp */}
                  <div
                    className="crt-screen-content"
                    data-barrel-warp={warpReady ? 'active' : 'off'}
                  >
                    {children}
                  </div>

                  {/* Always-on convex phosphor dot-matrix, scanlines, dome lighting & periodic tear */}
                  <div className="crt-fx-layer" data-crt-fx="active" aria-hidden="true">
                    <div className="crt-phosphor-mesh" />
                    <div className="crt-scanlines" />

                    {/* Subtle bowed glass refraction arcs & upper spherical dome specular arch */}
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
                      <g stroke="#3DF5A0" strokeOpacity="0.036" strokeWidth="0.85">
                        <path d="M 22,94 Q 500,48 978,94" />
                        <path d="M 14,168 Q 500,140 986,168" />
                        <path d="M 14,452 Q 500,480 986,452" />
                        <path d="M 22,526 Q 500,572 978,526" />
                      </g>
                      <g stroke="#6FE0D6" strokeOpacity="0.032" strokeWidth="0.85">
                        <path d="M 122,20 Q 68,310 122,600" />
                        <path d="M 244,14 Q 210,310 244,606" />
                        <path d="M 756,14 Q 790,310 756,606" />
                        <path d="M 878,20 Q 932,310 878,600" />
                      </g>
                      <path
                        d="M 96,46 Q 500,8 904,46"
                        stroke="url(#crt-dome-arch)"
                        strokeWidth="2.6"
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

                  {/* Unified barrel-curved matte rubber bezel silhouette hugging the warped screen */}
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
                        <stop offset="0%" stopColor="#6FE0D6" stopOpacity="0.30" />
                        <stop offset="50%" stopColor="#3DF5A0" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#6FE0D6" stopOpacity="0.26" />
                      </linearGradient>
                    </defs>
                    <path
                      d={`M 0,0 H 1000 V 620 H 0 Z ${BARREL_APERTURE}`}
                      fill="#070908"
                      fillRule="evenodd"
                    />
                    <path d={BARREL_APERTURE} stroke="#020403" strokeWidth="7" />
                    <path d={BARREL_APERTURE} stroke="url(#crt-rim-sheen)" strokeWidth="1.6" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* 3D lower front chin panel: recessed PUSH door + contrast/brightness dials & Power button */}
          <div className="crt-chin">
            <div className="crt-chin-hatch" aria-hidden="true">
              <span className="crt-stamp">DEMYIIEN · CRT-88</span>
              <span className="crt-chin-push">PUSH</span>
            </div>

            <div className="crt-chin-controls">
              <div className="crt-dial-group" aria-hidden="true">
                <span className="crt-dial-slot">
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M8 2.5A5.5 5.5 0 0 1 8 13.5Z" fill="currentColor" />
                  </svg>
                  <span className="crt-dial-wheel" />
                </span>
                <span className="crt-dial-slot">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
                    <path
                      d="M8 1.5V3.2M8 12.8V14.5M1.5 8H3.2M12.8 8H14.5M3.4 3.4L4.6 4.6M11.4 11.4L12.6 12.6M12.6 3.4L11.4 4.6M4.6 11.4L3.4 12.6"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="crt-dial-wheel" />
                </span>
              </div>

              <span className="crt-power-well">
                <button
                  type="button"
                  className="crt-power-btn"
                  data-crt-power="true"
                  aria-label="Power / Reboot CRT monitor"
                  title="Power / Reboot monitor"
                  onClick={onPowerReboot}
                  disabled={!onPowerReboot}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3v9" />
                    <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                  </svg>
                </button>
              </span>
            </div>
          </div>
        </div>

        {/* 3D Curved Tilt-Swivel Neck, Rounded Pedestal Plinth & Grounded Rubber Feet */}
        <div className="crt-pedestal" aria-hidden="true">
          <div className="crt-swivel-neck" />
          <div className="crt-pedestal-base" />
          <div className="crt-feet">
            <span className="crt-foot" />
            <span className="crt-foot" />
          </div>
        </div>
      </div>
    </div>
  );
}
