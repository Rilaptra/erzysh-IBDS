import type { ReactElement } from "react";

import { cn } from "@/lib/utils";

export interface SteelArchBlueprintFallbackSvgProps {
  readonly className?: string;
  readonly ariaLabel?: string;
}

const ARCH_SPAN_START_X = 96;
const ARCH_SPAN_END_X = 944;
const ARCH_SPAN_PX = ARCH_SPAN_END_X - ARCH_SPAN_START_X; // 848 px -> 100 m
const DECK_Y = 424;
const ARCH_RISE_PX = 254; // f = 20 m (visual elevation scale)
const RIB_THICKNESS_PX = 16;
const BACK_RIB_DX = 22;
const BACK_RIB_DY = -18;

/** Generates a smooth parabolic polyline path string Z(X) = 4f/L^2 * X * (L - X). */
function buildParabolaCurvePath(
  xStart: number,
  span: number,
  yBase: number,
  rise: number,
  segments = 48,
): string {
  const cmds: string[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = xStart + span * t;
    const y = yBase - 4 * rise * t * (1 - t);
    cmds.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return cmds.join(" ");
}

/** Generates a closed parabolic steel rib band (extrados + intrados) for crisp CAD rendering. */
function buildParabolicRibBandPath(
  xStart: number,
  span: number,
  yBase: number,
  rise: number,
  thickness: number,
  segments = 48,
): string {
  const outer: string[] = [];
  const inner: string[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = xStart + span * t;
    const yCenter = yBase - 4 * rise * t * (1 - t);
    const dydx = (-4 * rise * (1 - 2 * t)) / span;
    const normLen = Math.hypot(dydx, 1);
    const nx = -dydx / normLen;
    const ny = 1 / normLen;
    const halfT = thickness / 2;

    const xo = x - nx * halfT;
    const yo = yCenter - ny * halfT;
    const xi = x + nx * halfT;
    const yi = yCenter + ny * halfT;

    outer.push(`${i === 0 ? "M" : "L"} ${xo.toFixed(1)} ${yo.toFixed(1)}`);
    inner.unshift(`L ${xi.toFixed(1)} ${yi.toFixed(1)}`);
  }

  return `${outer.join(" ")} ${inner.join(" ")} Z`;
}

const FRONT_RIB_BAND_PATH = buildParabolicRibBandPath(
  ARCH_SPAN_START_X,
  ARCH_SPAN_PX,
  DECK_Y,
  ARCH_RISE_PX,
  RIB_THICKNESS_PX,
);

const BACK_RIB_CENTERLINE_PATH = buildParabolaCurvePath(
  ARCH_SPAN_START_X + BACK_RIB_DX,
  ARCH_SPAN_PX,
  DECK_Y + BACK_RIB_DY,
  ARCH_RISE_PX,
);

const FRONT_RIB_CENTERLINE_PATH = buildParabolaCurvePath(
  ARCH_SPAN_START_X,
  ARCH_SPAN_PX,
  DECK_Y,
  ARCH_RISE_PX,
);

/** 15 evenly spaced Macalloy M60 vertical hangers across the 100 m parabolic arch span. */
const HANGER_POSITIONS = Array.from({ length: 15 }, (_, idx) => {
  const t = (idx + 1) / 16;
  const x = ARCH_SPAN_START_X + ARCH_SPAN_PX * t;
  const yArch = DECK_Y - 4 * ARCH_RISE_PX * t * (1 - t);
  const yBackArch = DECK_Y + BACK_RIB_DY - 4 * ARCH_RISE_PX * t * (1 - t);
  return {
    id: idx,
    t,
    x,
    yArch,
    xBack: x + BACK_RIB_DX,
    yBackArch,
    hasCrossStrut: idx >= 3 && idx <= 11 && idx % 2 === 1,
  };
});

/**
 * Clean architectural dark-blueprint SVG schematic of the Twin-Rib Parabolic Tied Steel Arch Bridge
 * (L = 100 m, f = 20 m). Used as a zero-image fallback for Mobile Lite, Print, and non-WebGL browsers.
 */
export function SteelArchBlueprintFallbackSvg({
  className,
  ariaLabel = "Skema Blueprint Jembatan Pelengkung Baja Parabolik Twin-Rib L = 100 m, f = 20 m",
}: SteelArchBlueprintFallbackSvgProps): ReactElement {
  const midX = ARCH_SPAN_START_X + ARCH_SPAN_PX / 2;
  const crownY = DECK_Y - ARCH_RISE_PX;

  return (
    <svg
      viewBox="0 0 1040 584"
      className={cn("block h-full w-full select-none", className)}
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <pattern id="arch-bp-minor-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="#0f2540"
            strokeWidth="0.7"
            opacity="0.75"
          />
        </pattern>
        <pattern id="arch-bp-major-grid" width="120" height="120" patternUnits="userSpaceOnUse">
          <rect width="120" height="120" fill="url(#arch-bp-minor-grid)" />
          <path
            d="M 120 0 L 0 0 0 120"
            fill="none"
            stroke="#163558"
            strokeWidth="1.1"
            opacity="0.85"
          />
        </pattern>
        <radialGradient id="arch-bp-aura" cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.18" />
          <stop offset="55%" stopColor="#0284c7" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#030712" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="arch-bp-rib-fill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#0ea5e9" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id="arch-bp-deck-fill" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0f2942" />
          <stop offset="50%" stopColor="#163c5e" />
          <stop offset="100%" stopColor="#0f2942" />
        </linearGradient>
        <filter id="arch-bp-glow" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Dark Engineering Blueprint Backdrop */}
      <rect x="0" y="0" width="1040" height="584" fill="#040a16" />
      <rect x="0" y="0" width="1040" height="584" fill="url(#arch-bp-major-grid)" />
      <ellipse cx="520" cy="276" rx="460" ry="220" fill="url(#arch-bp-aura)" />

      {/* CAD Drawing Frame Border */}
      <rect
        x="18"
        y="18"
        width="1004"
        height="548"
        rx="8"
        fill="none"
        stroke="#1e3a5f"
        strokeWidth="1.2"
      />

      {/* Top-Left Blueprint Title Block */}
      <g transform="translate(36, 36)">
        <rect
          x="0"
          y="0"
          width="368"
          height="58"
          rx="6"
          fill="#061224"
          fillOpacity="0.92"
          stroke="#22d3ee"
          strokeOpacity="0.35"
        />
        <circle cx="16" cy="20" r="3.5" fill="#10b981" />
        <text
          x="28"
          y="23"
          fill="#67e8f9"
          fontSize="11"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.8"
        >
          TWIN-RIB PARABOLIC TIED STEEL ARCH
        </text>
        <text x="14" y="43" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          Z(X) = 4f/L²·X(L−X) · BJ 41 · SNI 1729:2020
        </text>
      </g>

      {/* Top-Right Verification Readout */}
      <g transform="translate(736, 36)">
        <rect
          x="0"
          y="0"
          width="268"
          height="58"
          rx="6"
          fill="#061224"
          fillOpacity="0.92"
          stroke="#10b981"
          strokeOpacity="0.35"
        />
        <text x="14" y="23" fill="#6ee7b7" fontSize="10.5" fontFamily="monospace" fontWeight="700">
          MODEL 4 OPTIMUM · f/L = 1/5
        </text>
        <text x="14" y="43" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
          δ = 7,03 cm &lt; L/800 (12,5 cm) · PMM 0,762
        </text>
      </g>

      {/* Subtle Water / Ground Datum Line */}
      <line
        x1="44"
        y1="476"
        x2="996"
        y2="476"
        stroke="#1e3a5f"
        strokeWidth="1.2"
        strokeDasharray="8 5"
      />

      {/* Back Twin-Rib Parabolic Arch (Depth Perspective) */}
      <path
        d={BACK_RIB_CENTERLINE_PATH}
        fill="none"
        stroke="#38bdf8"
        strokeWidth="6"
        strokeOpacity="0.24"
        strokeLinecap="round"
      />
      <path
        d={BACK_RIB_CENTERLINE_PATH}
        fill="none"
        stroke="#7dd3fc"
        strokeWidth="1.2"
        strokeDasharray="6 4"
        strokeOpacity="0.45"
      />

      {/* Back Roadway Edge & Twin-Rib Lateral Wind Bracing Struts */}
      <line
        x1={ARCH_SPAN_START_X + BACK_RIB_DX}
        y1={DECK_Y + BACK_RIB_DY}
        x2={ARCH_SPAN_END_X + BACK_RIB_DX}
        y2={DECK_Y + BACK_RIB_DY}
        stroke="#38bdf8"
        strokeWidth="2.5"
        strokeOpacity="0.25"
      />
      {HANGER_POSITIONS.map((h) => (
        <g key={`back-${h.id}`}>
          <line
            x1={h.xBack}
            y1={h.yBackArch}
            x2={h.xBack}
            y2={DECK_Y + BACK_RIB_DY}
            stroke="#38bdf8"
            strokeWidth="1"
            strokeOpacity="0.22"
          />
          {h.hasCrossStrut ? (
            <line
              x1={h.x}
              y1={h.yArch}
              x2={h.xBack}
              y2={h.yBackArch}
              stroke="#67e8f9"
              strokeWidth="2.2"
              strokeOpacity="0.65"
            />
          ) : null}
        </g>
      ))}

      {/* Front Vertical Macalloy M60 Hangers */}
      {HANGER_POSITIONS.map((h) => (
        <g key={`front-${h.id}`}>
          <line
            x1={h.x}
            y1={h.yArch + 6}
            x2={h.x}
            y2={DECK_Y - 6}
            stroke="#7dd3fc"
            strokeWidth="1.6"
            strokeOpacity="0.72"
          />
          <circle cx={h.x} cy={h.yArch} r="2.6" fill="#22d3ee" />
          <circle cx={h.x} cy={DECK_Y - 5} r="2.2" fill="#10b981" />
        </g>
      ))}

      {/* Front Parabolic Arch Steel Rib (BOX 800x600x35) */}
      <path
        d={FRONT_RIB_BAND_PATH}
        fill="url(#arch-bp-rib-fill)"
        stroke="#22d3ee"
        strokeWidth="2.2"
        strokeLinejoin="miter"
        filter="url(#arch-bp-glow)"
      />
      <path
        d={FRONT_RIB_CENTERLINE_PATH}
        fill="none"
        stroke="#e0f2fe"
        strokeWidth="0.9"
        strokeDasharray="6 6"
        strokeOpacity="0.55"
      />

      {/* Open Roadway Deck & Tied Beam (BOX 800x600x35) */}
      <rect
        x={ARCH_SPAN_START_X - 18}
        y={DECK_Y - 7}
        width={ARCH_SPAN_PX + 36}
        height="16"
        rx="2"
        fill="url(#arch-bp-deck-fill)"
        stroke="#38bdf8"
        strokeWidth="1.8"
      />
      <line
        x1={ARCH_SPAN_START_X - 14}
        y1={DECK_Y + 1}
        x2={ARCH_SPAN_END_X + 14}
        y2={DECK_Y + 1}
        stroke="#10b981"
        strokeWidth="1.2"
        strokeDasharray="10 6"
        strokeOpacity="0.8"
      />

      {/* Left & Right Abutment Piers + LRB/LUD Bearings */}
      {[ARCH_SPAN_START_X, ARCH_SPAN_END_X].map((ax, idx) => (
        <g key={idx === 0 ? "left-pier" : "right-pier"}>
          {/* Bearing pad */}
          <rect
            x={ax - 14}
            y={DECK_Y + 9}
            width="28"
            height="8"
            rx="1.5"
            fill="#10b981"
            fillOpacity="0.35"
            stroke="#34d399"
            strokeWidth="1.3"
          />
          {/* Concrete abutment pier */}
          <polygon
            points={`${ax - 24},${DECK_Y + 17} ${ax + 24},${DECK_Y + 17} ${ax + 30},476 ${ax - 30},476`}
            fill="#0b1b33"
            stroke="#38bdf8"
            strokeOpacity="0.55"
            strokeWidth="1.4"
          />
          <text
            x={ax}
            y={462}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9"
            fontFamily="monospace"
            fontWeight="700"
          >
            {idx === 0 ? "LRB A" : "LUD B"}
          </text>
        </g>
      ))}

      {/* Vertical Rise Dimension Callout (f = 20.00 m) */}
      <g>
        <line
          x1={midX}
          y1={crownY}
          x2={midX}
          y2={DECK_Y - 7}
          stroke="#fbbf24"
          strokeWidth="1.3"
          strokeDasharray="5 4"
        />
        <line
          x1={midX - 8}
          y1={crownY}
          x2={midX + 8}
          y2={crownY}
          stroke="#fbbf24"
          strokeWidth="1.5"
        />
        <rect
          x={midX + 12}
          y={(crownY + DECK_Y) / 2 - 14}
          width="118"
          height="24"
          rx="4"
          fill="#061224"
          stroke="#fbbf24"
          strokeOpacity="0.55"
        />
        <text
          x={midX + 71}
          y={(crownY + DECK_Y) / 2 + 2}
          textAnchor="middle"
          fill="#fde68a"
          fontSize="11"
          fontFamily="monospace"
          fontWeight="700"
        >
          f = 20,00 m
        </text>
      </g>

      {/* Horizontal Span Dimension Line (L = 100.00 m) */}
      <g>
        <line
          x1={ARCH_SPAN_START_X}
          y1="484"
          x2={ARCH_SPAN_START_X}
          y2="532"
          stroke="#38bdf8"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />
        <line
          x1={ARCH_SPAN_END_X}
          y1="484"
          x2={ARCH_SPAN_END_X}
          y2="532"
          stroke="#38bdf8"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />
        <line
          x1={ARCH_SPAN_START_X}
          y1="514"
          x2={ARCH_SPAN_END_X}
          y2="514"
          stroke="#22d3ee"
          strokeWidth="1.5"
        />
        <polygon
          points={`${ARCH_SPAN_START_X},514 ${ARCH_SPAN_START_X + 10},509 ${ARCH_SPAN_START_X + 10},519`}
          fill="#22d3ee"
        />
        <polygon
          points={`${ARCH_SPAN_END_X},514 ${ARCH_SPAN_END_X - 10},509 ${ARCH_SPAN_END_X - 10},519`}
          fill="#22d3ee"
        />
        <rect
          x={midX - 128}
          y="499"
          width="256"
          height="28"
          rx="5"
          fill="#050e1d"
          stroke="#22d3ee"
          strokeOpacity="0.55"
        />
        <text
          x={midX}
          y="517"
          textAnchor="middle"
          fill="#a5f3fc"
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          BENTANG BERSIH L = 100,00 m
        </text>
      </g>
    </svg>
  );
}

export default SteelArchBlueprintFallbackSvg;
