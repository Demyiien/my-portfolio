import type React from 'react';
import { useEffect, useLayoutEffect, useRef, useState, type JSX } from 'react';

export interface CRTStageProps {
  children: React.ReactNode;
  isMobile?: boolean;
  calmEffects?: boolean;
  onPowerReboot?: () => void;
}

const MAX_ROTATE_Y = 1.1; // degrees — weighty 3D parallax revealing rear curved vents while keeping text crisp
const MAX_ROTATE_X = 0.65;
const MAX_GLARE_SHIFT = 20; // px — convex curved glass reflection parallax
const LERP_FACTOR = 0.085;
const SETTLE_EPSILON = 0.004;

// Unified convex barrel distortion parameters:
// Compact 320x200 displacement map keeps GPU filter locked at 60fps while
// edges bow cleanly into curved CRT perspective matching GLASS_PATH.
const MAX_MAP_W = 320;
const MAX_MAP_H = 200;
const BARREL_KX = 0.032;
const BARREL_KY = 0.05;
const BARREL_R0_SQ = 0.65;
const CALM_WARP_FACTOR = 0.42;

// ============================================================================
// Wide Bottom-Anchored Organic Curved CRT Monitor Geometry (viewBox 0 0 1400 880)
// Crowned top brow (+24u), pillowed bowed sides (+20u), concentric curved inner
// bezel & rubber gasket, and lower beige chin resting flush at y = 880 bottom!
// ============================================================================

// Outer sculpted aged-beige ABS faceplate: crowned top brow, pillowed sides, flush bottom edge
const OUTER_CHASSIS_PATH =
  'M 64,32 Q 700,-16 1336,32 Q 1364,34 1366,62 Q 1406,465 1366,880 L 34,880 Q -6,465 34,62 Q 36,34 64,32 Z';

// Subtle inner chamfer highlight following the curved outer faceplate rim
const FACEPLATE_CONTOUR_PATH =
  'M 68,36 Q 700,-11 1332,36 Q 1358,38 1360,64 Q 1399,465 1360,876 L 40,876 Q 1,465 40,64 Q 42,38 68,36 Z';

// Curved outer double-stepped bezel molding groove concentric with the live glass
const STEP_BEZEL_PATH =
  'M 86,52 Q 700,18 1314,52 Q 1340,53 1340,79 Q 1378,424 1340,769 Q 1340,794 1314,795 Q 700,827 86,795 Q 60,794 60,769 Q 22,424 60,79 Q 60,53 86,52 Z';

// Outer lip of inward-sloping recessed beige inner bezel walls
const INNER_BEZEL_PATH =
  'M 92,59 Q 700,25 1308,59 Q 1333,60 1333,85 Q 1371,424 1333,763 Q 1333,788 1308,789 Q 700,821 92,789 Q 67,788 67,763 Q 29,424 67,85 Q 67,60 92,59 Z';

// Matte black rubber shock-gasket surrounding the convex glass tube
const GASKET_PATH =
  'M 103,74 Q 700,41 1297,74 Q 1317,74 1317,94 Q 1355,424 1317,754 Q 1317,774 1297,774 Q 700,807 103,774 Q 83,774 83,754 Q 45,424 83,94 Q 83,74 103,74 Z';

// Open convex curved CRT glass window aperture — synced tightly to live #crt-barrel-warp boundary
const GLASS_PATH =
  'M 109,81 Q 700,48 1291,81 Q 1309,81 1309,99 Q 1347,424 1309,749 Q 1309,767 1291,767 Q 700,800 109,767 Q 91,767 91,749 Q 53,424 91,99 Q 91,81 109,81 Z';

// Curved tapered rear CRT cabinet silhouette peeking behind the bowed faceplate at Z = -32px
const REAR_SHELL_PATH =
  'M 66,22 Q 700,-24 1334,22 Q 1380,26 1386,74 Q 1424,460 1378,880 L 22,880 Q -24,460 14,74 Q 20,26 66,22 Z';

// Curved lower chin recess frame nestled flush near the page bottom (y = 806..870)
const CHIN_WELL_PATH =
  'M 78,805 Q 700,837 1322,805 L 1320,852 Q 700,880 80,852 Z';

// Left recessed PUSH door panel inside curved chin
const CHIN_HATCH_PATH =
  'M 81,808 Q 450,828 814,823 L 814,864 Q 450,869 83,850 Z';

// Right recessed control strip panel inside curved chin
const CHIN_CTRL_PATH =
  'M 820,823 Q 1070,820 1319,808 L 1317,850 Q 1070,862 820,864 Z';

// Curved side heat-ventilation louver Y positions along both tapered rear cheeks
const REAR_VENT_YS = Array.from({ length: 18 }, (_, i) => 148 + i * 27);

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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Build GPU-accelerated barrel displacement map once on desktop mount & on resize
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
    rebuild(rect.width || 1278, rect.height || 740);

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (box) rebuild(box.width, box.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [isMobile, reducedMotion]);

  // Subtle mouse-driven 3D parallax anchored near the bottom edge with automatic idle RAF sleep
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

      {/* Soft ambient emerald phosphor backlight halo behind the monitor top & sides */}
      <div className="crt-void-halo" aria-hidden="true" />

      {/* Wide bottom-flush preserve-3d curved vintage aged-beige CRT monitor */}
      <div ref={rigRef} className="crt-rig">
        {/* LAYER 1 (Z = -32px): Curved Tapered Rear CRT Cabinet & Curved Side Cooling Louvers */}
        <svg
          className="crt-rear-svg"
          viewBox="-36 -26 1472 906"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="crt-rear-cyl" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#49422F" />
              <stop offset="4%" stopColor="#948764" />
              <stop offset="10%" stopColor="#756A4E" />
              <stop offset="50%" stopColor="#5E553D" />
              <stop offset="90%" stopColor="#6D6348" />
              <stop offset="96%" stopColor="#897D5C" />
              <stop offset="100%" stopColor="#3E3828" />
            </linearGradient>
            <linearGradient id="crt-rear-top" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EFE6C8" stopOpacity="0.34" />
              <stop offset="16%" stopColor="#D2C7A4" stopOpacity="0" />
              <stop offset="100%" stopColor="#1A1710" stopOpacity="0.52" />
            </linearGradient>
          </defs>

          <path d={REAR_SHELL_PATH} fill="url(#crt-rear-cyl)" stroke="#383223" strokeWidth="2" />
          <path d={REAR_SHELL_PATH} fill="url(#crt-rear-top)" />

          {/* Curved molded heat-ventilation louver slots hugging both bowed rear flanks */}
          <g>
            {REAR_VENT_YS.map((y) => {
              const t = (y - 450) / 380;
              const bow = (1 - t * t) * 18;
              const lx = 8 - bow;
              const rx = 1374 + bow;
              return (
                <g key={y}>
                  <rect x={lx} y={y} width="18" height="4.5" rx="1.5" fill="#1D1A12" fillOpacity="0.88" />
                  <line x1={lx + 1} y1={y + 5.5} x2={lx + 17} y2={y + 5.5} stroke="#DFD5B4" strokeOpacity="0.24" strokeWidth="1" />
                  <rect x={rx} y={y} width="18" height="4.5" rx="1.5" fill="#1D1A12" fillOpacity="0.88" />
                  <line x1={rx + 1} y1={y + 5.5} x2={rx + 17} y2={y + 5.5} stroke="#DFD5B4" strokeOpacity="0.24" strokeWidth="1" />
                </g>
              );
            })}
          </g>
        </svg>

        {/* LAYER 2 (Z = 0): Maximized Live Interactive Convex Barrel-Warped CRT Screen Viewport */}
        <div ref={screenRef} className="crt-screen">
          {/* Interactive OS content warped convexly via #crt-barrel-warp */}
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
        </div>

        {/* LAYER 3 (Z = 0, pointer-events: none): Wide Sculpted Curved Aged-Beige CRT Faceplate */}
        <svg
          className="crt-shell-svg"
          data-crt-barrel="active"
          viewBox="0 0 1400 880"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            {/* Cylindrical horizontal wrap shading across bowed aged-beige cheeks */}
            <linearGradient id="crt-face-cyl" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#857959" />
              <stop offset="2%" stopColor="#C1B58E" />
              <stop offset="6%" stopColor="#DFD5B4" />
              <stop offset="28%" stopColor="#D7CCA9" />
              <stop offset="60%" stopColor="#CFC39E" />
              <stop offset="93.5%" stopColor="#C6B991" />
              <stop offset="98%" stopColor="#A69974" />
              <stop offset="100%" stopColor="#776C4F" />
            </linearGradient>

            {/* Broad curved studio softbox highlight over top brow + subtle lower shading */}
            <linearGradient id="crt-face-vert" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FCF7E4" stopOpacity="0.62" />
              <stop offset="4.5%" stopColor="#EFE7CA" stopOpacity="0.24" />
              <stop offset="14%" stopColor="#D2C7A4" stopOpacity="0" />
              <stop offset="88%" stopColor="#A89B75" stopOpacity="0.06" />
              <stop offset="97%" stopColor="#6A6045" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#463E2C" stopOpacity="0.52" />
            </linearGradient>

            {/* Organic UV sun-yellowed patina washes */}
            <radialGradient id="crt-patina-warm" cx="0.84" cy="0.82" r="0.56">
              <stop offset="0%" stopColor="#9E8D5E" stopOpacity="0.32" />
              <stop offset="62%" stopColor="#B8A878" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#B8A878" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="crt-patina-light" cx="0.18" cy="0.12" r="0.54">
              <stop offset="0%" stopColor="#F5EED2" stopOpacity="0.36" />
              <stop offset="65%" stopColor="#E6DDBB" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#E6DDBB" stopOpacity="0" />
            </radialGradient>

            {/* Directional studio ambient occlusion on recessed curved inner beige bezel */}
            <linearGradient id="crt-bezel-ao" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#524934" />
              <stop offset="10%" stopColor="#6D6348" />
              <stop offset="46%" stopColor="#938766" />
              <stop offset="84%" stopColor="#BBAE88" />
              <stop offset="100%" stopColor="#DED4B2" />
            </linearGradient>

            {/* Subtle emerald phosphor light bounce reflecting along left/right curved inner bezel walls */}
            <linearGradient id="crt-bezel-emerald-l" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4A422F" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#3DF5A0" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#070908" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="crt-bezel-emerald-r" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#C8BC96" stopOpacity="0.35" />
              <stop offset="55%" stopColor="#3DF5A0" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#070908" stopOpacity="0.85" />
            </linearGradient>

            {/* Curved outer step groove bevel */}
            <linearGradient id="crt-step-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5E553D" />
              <stop offset="30%" stopColor="#857959" />
              <stop offset="76%" stopColor="#B8AB85" />
              <stop offset="100%" stopColor="#E6DDBF" />
            </linearGradient>

            {/* Curved glass edge internal specular sheen */}
            <linearGradient id="crt-rim-sheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6FE0D6" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#3DF5A0" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#6FE0D6" stopOpacity="0.28" />
            </linearGradient>

            {/* Chin panel warm ABS plastic bevel */}
            <linearGradient id="crt-chin-face" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DBD1AE" />
              <stop offset="48%" stopColor="#CBBF98" />
              <stop offset="100%" stopColor="#B5A880" />
            </linearGradient>

            {/* Weathered matte ABS plastic micro-grain tile */}
            <pattern id="crt-abs-grain" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.55" fill="#FFF9E6" fillOpacity="0.16" />
              <circle cx="3" cy="3" r="0.55" fill="#463E2A" fillOpacity="0.14" />
            </pattern>

            {/* Clip paths for left & right emerald bounce regions on inner curved walls */}
            <clipPath id="crt-clip-left-wall">
              <rect x="0" y="96" width="110" height="656" />
            </clipPath>
            <clipPath id="crt-clip-right-wall">
              <rect x="1290" y="96" width="110" height="656" />
            </clipPath>
          </defs>

          {/* 1. Wide curved aged-beige front faceplate with open center screen window */}
          <path
            d={`${OUTER_CHASSIS_PATH} ${STEP_BEZEL_PATH}`}
            fill="url(#crt-face-cyl)"
            fillRule="evenodd"
          />
          <path
            d={`${OUTER_CHASSIS_PATH} ${STEP_BEZEL_PATH}`}
            fill="url(#crt-face-vert)"
            fillRule="evenodd"
          />
          <path
            d={`${OUTER_CHASSIS_PATH} ${STEP_BEZEL_PATH}`}
            fill="url(#crt-patina-warm)"
            fillRule="evenodd"
          />
          <path
            d={`${OUTER_CHASSIS_PATH} ${STEP_BEZEL_PATH}`}
            fill="url(#crt-patina-light)"
            fillRule="evenodd"
          />
          <path
            d={`${OUTER_CHASSIS_PATH} ${STEP_BEZEL_PATH}`}
            fill="url(#crt-abs-grain)"
            fillRule="evenodd"
          />

          {/* Outer curved faceplate edge rim & subtle crowned brow highlight */}
          <path d={OUTER_CHASSIS_PATH} stroke="#5F563E" strokeWidth="1.6" />
          <path d={FACEPLATE_CONTOUR_PATH} stroke="#FAF4DE" strokeOpacity="0.34" strokeWidth="1.2" />
          <path d="M 104,24 Q 700,-14 1296,24" stroke="#FFFCEE" strokeOpacity="0.58" strokeWidth="2.2" strokeLinecap="round" />

          {/* 2. Curved outer stepped bezel molding ring */}
          <path
            d={`${STEP_BEZEL_PATH} ${INNER_BEZEL_PATH}`}
            fill="url(#crt-step-grad)"
            fillRule="evenodd"
          />
          <path d={STEP_BEZEL_PATH} stroke="#524934" strokeWidth="1.5" />
          <path d="M 96,796 Q 700,828 1304,796" stroke="#F8F2DC" strokeOpacity="0.62" strokeWidth="1.5" />

          {/* 3. Curved inward-sloping recessed inner beige bezel walls */}
          <path
            d={`${INNER_BEZEL_PATH} ${GASKET_PATH}`}
            fill="url(#crt-bezel-ao)"
            fillRule="evenodd"
          />
          <path
            d={`${INNER_BEZEL_PATH} ${GASKET_PATH}`}
            fill="url(#crt-abs-grain)"
            fillRule="evenodd"
            opacity="0.7"
          />
          {/* Soft emerald phosphor bounce along left & right curved inner beige slopes */}
          <path
            d={`${INNER_BEZEL_PATH} ${GASKET_PATH}`}
            fill="url(#crt-bezel-emerald-l)"
            fillRule="evenodd"
            clipPath="url(#crt-clip-left-wall)"
          />
          <path
            d={`${INNER_BEZEL_PATH} ${GASKET_PATH}`}
            fill="url(#crt-bezel-emerald-r)"
            fillRule="evenodd"
            clipPath="url(#crt-clip-right-wall)"
          />
          <path d={INNER_BEZEL_PATH} stroke="#443C2B" strokeWidth="1.4" />

          {/* 4. Concentric curved matte-black rubber shock-gasket hugging the live barrel-warped glass */}
          <path
            d={`${GASKET_PATH} ${GLASS_PATH}`}
            fill="#070908"
            fillRule="evenodd"
          />
          <path d={GASKET_PATH} stroke="#2B251A" strokeWidth="1.6" />
          <path d={GLASS_PATH} stroke="#020403" strokeWidth="6" />
          <path d={GLASS_PATH} stroke="url(#crt-rim-sheen)" strokeWidth="1.5" />

          {/* 5. Curved lower front chin panel resting flush at page bottom */}
          <path d={CHIN_WELL_PATH} fill="#564E38" stroke="#463F2C" strokeWidth="1.2" />
          <path d={CHIN_HATCH_PATH} fill="url(#crt-chin-face)" stroke="#70664B" strokeWidth="1" />
          <path d={CHIN_CTRL_PATH} fill="url(#crt-chin-face)" stroke="#70664B" strokeWidth="1" />
          {/* Top inner light bevel along curved chin doors */}
          <path d="M 83,810 Q 450,830 813,825" stroke="#FAF4DF" strokeOpacity="0.68" strokeWidth="1.2" />
          <path d="M 821,825 Q 1070,822 1317,810" stroke="#FAF4DF" strokeOpacity="0.65" strokeWidth="1.2" />
          {/* Bottom outer lip catchlight below chin seam */}
          <path d="M 84,854 Q 700,882 1316,854" stroke="#F8F2DC" strokeOpacity="0.54" strokeWidth="1.3" />

          {/* Debossed DEMYIIEN · CRT-88 mark following left curved chin hatch */}
          <text
            x="104"
            y="832"
            transform="rotate(1.1 168 832)"
            fill="#665C43"
            fontFamily='"JetBrains Mono", ui-monospace, monospace'
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="2.4"
          >
            DEMYIIEN · CRT-88
          </text>

          {/* Recessed PUSH latch pad on right side of left curved door */}
          <rect
            x="694"
            y="835"
            width="48"
            height="17"
            rx="2"
            fill="#B7AA83"
            fillOpacity="0.42"
            stroke="#6C6247"
            strokeWidth="1.1"
          />
          <text
            x="718"
            y="846.5"
            textAnchor="middle"
            fill="#5F563E"
            fontFamily='"Inter", system-ui, sans-serif'
            fontSize="8.4"
            fontWeight="700"
            letterSpacing="1.3"
          >
            PUSH
          </text>

          {/* Engraved Contrast glyph + knurled micro-thumbwheel */}
          <g transform="translate(866, 836)">
            <circle cx="6.5" cy="6.5" r="5" stroke="#61573F" strokeWidth="1.3" />
            <path d="M6.5 1.5A5 5 0 0 1 6.5 11.5Z" fill="#61573F" />
            <rect x="18" y="4" width="16" height="5" rx="1" fill="#8B7F5E" stroke="#574E38" strokeWidth="0.9" />
            <line x1="21" y1="4.5" x2="21" y2="8.5" stroke="#DDD3B2" strokeWidth="0.9" />
            <line x1="24.5" y1="4.5" x2="24.5" y2="8.5" stroke="#DDD3B2" strokeWidth="0.9" />
            <line x1="28" y1="4.5" x2="28" y2="8.5" stroke="#DDD3B2" strokeWidth="0.9" />
            <line x1="31.5" y1="4.5" x2="31.5" y2="8.5" stroke="#DDD3B2" strokeWidth="0.9" />
          </g>

          {/* Engraved Brightness glyph + knurled micro-thumbwheel */}
          <g transform="translate(948, 834)">
            <circle cx="7" cy="7" r="2.7" stroke="#61573F" strokeWidth="1.3" />
            <path
              d="M7 1V2.6M7 11.4V13M1 7H2.6M11.4 7H13M2.8 2.8L3.9 3.9M10.1 10.1L11.2 11.2M11.2 2.8L10.1 3.9M3.9 10.1L2.8 11.2"
              stroke="#61573F"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <rect x="19" y="4.5" width="16" height="5" rx="1" fill="#8B7F5E" stroke="#574E38" strokeWidth="0.9" />
            <line x1="22" y1="5" x2="22" y2="9" stroke="#DDD3B2" strokeWidth="0.9" />
            <line x1="25.5" y1="5" x2="25.5" y2="9" stroke="#DDD3B2" strokeWidth="0.9" />
            <line x1="29" y1="5" x2="29" y2="9" stroke="#DDD3B2" strokeWidth="0.9" />
            <line x1="32.5" y1="5" x2="32.5" y2="9" stroke="#DDD3B2" strokeWidth="0.9" />
          </g>
        </svg>

        {/* LAYER 4 (Interactive): Raised 3D Square Power Push-Button inside Right Chin Well */}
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
  );
}
