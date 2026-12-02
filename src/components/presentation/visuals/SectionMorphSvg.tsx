"use client";

import gsap from "gsap";
import { PauseIcon, PlayIcon } from "lucide-react";
import type { ReactElement } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export interface SectionMorphSvgProps {
  readonly paused?: boolean;
  readonly className?: string;
}

interface StructuralProfileSpec {
  readonly id: "iwf" | "box" | "arch";
  readonly shortLabel: string;
  readonly title: string;
  readonly role: string;
  readonly accentHex: string;
  readonly dimH: string;
  readonly dimB: string;
  readonly metricA: string;
  readonly metricB: string;
  readonly dcrLabel: string;
  /** 12-vertex closed SVG path normalized to identical command topology for smooth GSAP morphing. */
  readonly outerPath: string;
  /** Optional inner cavity path (collapsed at center for solid IWF/Arch). */
  readonly innerPath: string;
  readonly innerOpacity: number;
  readonly stressTopLabel: string;
  readonly stressBottomLabel: string;
}

const PROFILE_SPECS: readonly StructuralProfileSpec[] = [
  {
    id: "iwf",
    shortLabel: "IWF 800×300",
    title: "WF 800×300×241 (Gelagar Melintang)",
    role: "SNI 1729 Pasal F2 · Pra-Komposit B = 10 m",
    accentHex: "#22d3ee",
    dimH: "H = 800 mm",
    dimB: "B = 300 mm · tf = 26 mm",
    metricA: "Zx = 9.286,7 cm³",
    metricB: "φbMn = 2.089,5 kN·m",
    dcrLabel: "Galat 0,00% vs Excel",
    // 12-vertex I-section polygon
    outerPath:
      "M 110 46 L 230 46 L 230 68 L 182 68 L 182 202 L 230 202 L 230 224 L 110 224 L 110 202 L 158 202 L 158 68 L 110 68 Z",
    innerPath:
      "M 170 135 L 170 135 L 170 135 L 170 135 L 170 135 L 170 135 L 170 135 L 170 135 L 170 135 L 170 135 L 170 135 L 170 135 Z",
    innerOpacity: 0,
    stressTopLabel: "SERAT TEKAN (−σ)",
    stressBottomLabel: "SERAT TARIK (+σ)",
  },
  {
    id: "box",
    shortLabel: "Custom BOX r=0",
    title: "Custom BOX 800×600×35 (Tied Beam · r=0)",
    role: "SNI 1729 Pasal D2, F7, H1-1a & H3-6",
    accentHex: "#10b981",
    dimH: "H = 800 mm · t = 35 mm",
    dimB: "B = 600 mm (Pelat Las r = 0)",
    metricA: "Ag = 931,00 cm²",
    metricB: "J = 9,8326×10⁹ mm⁴",
    dcrLabel: "DCR Biaksial 0,337 (AMAN)",
    // 12-vertex outer rectangle matching exact 12-point topology
    outerPath:
      "M 102 46 L 238 46 L 238 78 L 238 110 L 238 160 L 238 192 L 238 224 L 102 224 L 102 192 L 102 160 L 102 110 L 102 78 Z",
    innerPath:
      "M 124 68 L 216 68 L 216 92 L 216 118 L 216 152 L 216 178 L 216 202 L 124 202 L 124 178 L 124 152 L 124 118 L 124 92 Z",
    innerOpacity: 1,
    stressTopLabel: "TARIK + LENTUR + TORSI H3",
    stressBottomLabel: "Pu = +5.947,45 kN",
  },
  {
    id: "arch",
    shortLabel: "Arch Rib f=20m",
    title: "Busur Pelengkung Parabolik (Arch Rib)",
    role: "Z(X) = 4f/L²·X(L−X) · Model 4 TERPILIH",
    accentHex: "#38bdf8",
    dimH: "f = 20 m (f/L = 1/5)",
    dimB: "L = 100 m · 72 Hanger M60",
    metricA: "δ = 7,03 cm < 12,5 cm",
    metricB: "Pu = −10.169,8 kN",
    dcrLabel: "PMM 0,762 (AMAN)",
    // 12-vertex parabolic arch elevation silhouette
    outerPath:
      "M 42 204 L 84 128 L 126 78 L 170 56 L 214 78 L 256 128 L 298 204 L 274 204 L 238 140 L 170 84 L 102 140 L 66 204 Z",
    innerPath:
      "M 70 204 L 270 204 L 270 208 L 270 212 L 270 214 L 270 216 L 270 218 L 70 218 L 70 216 L 70 214 L 70 212 L 70 208 Z",
    innerOpacity: 0.72,
    stressTopLabel: "AKSIAL TEKAN BUSUR (−Pu)",
    stressBottomLabel: "TIED BEAM PENGIKAT (+Tu)",
  },
];

const INITIAL_OUTER_PATH = PROFILE_SPECS[0]!.outerPath;
const INITIAL_INNER_PATH = PROFILE_SPECS[0]!.innerPath;
const INITIAL_INNER_OPACITY = PROFILE_SPECS[0]!.innerOpacity;

/** 12 blueprint compass tick positions around (170, 135) at radius 104–112. */
const COMPASS_TICKS = Array.from({ length: 24 }, (_, idx) => {
  const angleRad = (idx * 15 * Math.PI) / 180;
  const isMajor = idx % 3 === 0;
  const rInner = isMajor ? 100 : 105;
  const rOuter = 112;
  return {
    id: idx,
    isMajor,
    x1: 170 + Math.cos(angleRad) * rInner,
    y1: 135 + Math.sin(angleRad) * rInner,
    x2: 170 + Math.cos(angleRad) * rOuter,
    y2: 135 + Math.sin(angleRad) * rOuter,
  };
});

export function SectionMorphSvg({ paused = false, className }: SectionMorphSvgProps): ReactElement {
  const outerPathRef = useRef<SVGPathElement | null>(null);
  const innerPathRef = useRef<SVGPathElement | null>(null);
  const morphGroupRef = useRef<SVGGElement | null>(null);
  const stressGroupRef = useRef<SVGGElement | null>(null);
  const compassRingRef = useRef<SVGGElement | null>(null);
  const dimLineTopRef = useRef<SVGLineElement | null>(null);
  const dimLineBottomRef = useRef<SVGLineElement | null>(null);
  const hasMountedRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [localPaused, setLocalPaused] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const isPaused = paused || localPaused || prefersReducedMotion;
  const activeSpec = PROFILE_SPECS[activeIndex] ?? PROFILE_SPECS[0]!;

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (): void => setPrefersReducedMotion(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  // Auto-cycle smoothly every 3.2s between IWF <-> Custom BOX <-> Arch Rib when not paused
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PROFILE_SPECS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  // Continuous idle blueprint compass rotation + animated dashed dimension lines
  useEffect(() => {
    const ringEl = compassRingRef.current;
    const topDash = dimLineTopRef.current;
    const bottomDash = dimLineBottomRef.current;
    if (!ringEl) return;

    if (isPaused) {
      gsap.killTweensOf([ringEl, topDash, bottomDash]);
      return;
    }

    const ringTween = gsap.to(ringEl, {
      rotation: "+=360",
      svgOrigin: "170 135",
      duration: 24,
      repeat: -1,
      ease: "none",
    });

    const dashTargets = [topDash, bottomDash].filter(Boolean);
    const dashTween =
      dashTargets.length > 0
        ? gsap.to(dashTargets, {
            strokeDashoffset: -24,
            duration: 2.2,
            repeat: -1,
            ease: "none",
          })
        : null;

    return () => {
      ringTween.kill();
      dashTween?.kill();
    };
  }, [isPaused]);

  // Smooth GSAP SVG path morphing WITHOUT reverting attr.d back to index 0!
  useEffect(() => {
    const outerEl = outerPathRef.current;
    const innerEl = innerPathRef.current;
    if (!outerEl || !innerEl) return;

    gsap.killTweensOf([outerEl, innerEl, morphGroupRef.current, stressGroupRef.current]);

    const duration = !hasMountedRef.current || prefersReducedMotion ? 0 : 0.75;
    hasMountedRef.current = true;

    gsap.to(outerEl, {
      attr: { d: activeSpec.outerPath },
      stroke: activeSpec.accentHex,
      duration,
      ease: "power3.inOut",
    });

    gsap.to(innerEl, {
      attr: { d: activeSpec.innerPath },
      opacity: activeSpec.innerOpacity,
      stroke: activeSpec.accentHex,
      duration,
      ease: "power3.inOut",
    });

    if (morphGroupRef.current && duration > 0) {
      gsap.fromTo(
        morphGroupRef.current,
        { scale: 0.96, svgOrigin: "170 135" },
        { scale: 1, svgOrigin: "170 135", duration: 0.55, ease: "back.out(1.5)" },
      );
    }

    if (stressGroupRef.current) {
      gsap.fromTo(
        stressGroupRef.current,
        { opacity: duration === 0 ? 1 : 0.25, y: duration === 0 ? 0 : 4 },
        { opacity: 1, y: 0, duration: duration === 0 ? 0 : 0.42, ease: "power2.out" },
      );
    }
  }, [activeSpec, prefersReducedMotion]);

  const handleSelectProfile = useCallback((idx: number) => {
    setHasInteracted(true);
    setActiveIndex(idx);
  }, []);

  return (
    <div
      className={cn(
        "relative flex w-full flex-col gap-3 rounded-xl border border-cyan-500/25 bg-[#071122]/90 p-3.5 shadow-xl shadow-black/40 backdrop-blur-md",
        className,
      )}
    >
      {/* Top Profile Pills & Pause Control */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {PROFILE_SPECS.map((spec, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => handleSelectProfile(idx)}
                className={cn(
                  "cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]",
                  isActive
                    ? "border-cyan-400/75 bg-cyan-500/20 text-cyan-100 shadow-[0_0_16px_-4px_rgba(34,211,238,0.55)]"
                    : "border-cyan-500/20 bg-[#050b16] text-slate-400 hover:-translate-y-0.5 hover:border-cyan-400/60 hover:text-cyan-100 hover:shadow-[0_0_16px_-6px_rgba(34,211,238,0.4)]",
                )}
              >
                <span className="mr-1 opacity-70" aria-hidden="true">
                  ▸
                </span>
                {spec.shortLabel}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setLocalPaused((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cyan-500/25 bg-[#050b16] px-2.5 py-1 font-mono text-[10px] font-semibold text-cyan-200 transition-all hover:border-cyan-400/60 hover:bg-cyan-500/15 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]"
        >
          {isPaused ? (
            <>
              <PlayIcon className="size-3 text-emerald-300" aria-hidden="true" />
              <span>Putar</span>
            </>
          ) : (
            <>
              <PauseIcon className="size-3 text-cyan-300" aria-hidden="true" />
              <span>Jeda</span>
            </>
          )}
        </button>
      </div>

      {/* SVG Engineering Cross-Section Stage (NEVER collapses height!) */}
      <div className="relative min-h-[220px] shrink-0 overflow-hidden rounded-lg border border-cyan-500/20 bg-radial from-[#0a1d38]/85 via-[#050c19] to-[#030712] p-2 sm:min-h-[240px]">
        {/* Floating Interactive Micro-Cue Pill */}
        <div
          className={cn(
            "pointer-events-none absolute top-2 right-2 z-10 inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-[#050c18]/85 px-2.5 py-0.5 font-mono text-[9px] font-semibold text-cyan-200 backdrop-blur-md transition-opacity duration-500",
            hasInteracted ? "opacity-45" : "opacity-95",
          )}
        >
          <span aria-hidden="true">👆</span>
          <span>Klik Profil untuk Morph</span>
        </div>

        <svg
          viewBox="0 0 340 270"
          className="mx-auto block h-[220px] w-full max-w-[360px] sm:h-[236px]"
          role="img"
          aria-label={`Visualisasi penampang ${activeSpec.title}`}
        >
          <defs>
            <pattern id="sec-morph-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="#12263f"
                strokeWidth="0.7"
                opacity="0.75"
              />
            </pattern>
            <radialGradient id="sec-morph-aura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={activeSpec.accentHex} stopOpacity="0.24" />
              <stop offset="65%" stopColor="#0ea5e9" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#040914" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sec-morph-fill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={activeSpec.accentHex} stopOpacity="0.42" />
              <stop offset="50%" stopColor="#0ea5e9" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.34" />
            </linearGradient>
            <filter id="sec-morph-glow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect x="0" y="0" width="340" height="270" fill="url(#sec-morph-grid)" />
          <circle cx="170" cy="135" r="118" fill="url(#sec-morph-aura)" />

          {/* Slowly Rotating Blueprint Compass Ring */}
          <g ref={compassRingRef} opacity="0.55">
            <circle
              cx="170"
              cy="135"
              r="106"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="0.9"
              strokeDasharray="10 6 2 6"
              strokeOpacity="0.45"
            />
            <circle
              cx="170"
              cy="135"
              r="94"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="0.6"
              strokeDasharray="3 5"
              strokeOpacity="0.3"
            />
            {COMPASS_TICKS.map((tick) => (
              <line
                key={tick.id}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.isMajor ? "#22d3ee" : "#38bdf8"}
                strokeWidth={tick.isMajor ? "1.1" : "0.6"}
                strokeOpacity={tick.isMajor ? "0.6" : "0.3"}
              />
            ))}
          </g>

          {/* Neutral axis crosshairs */}
          <line
            x1="28"
            y1="135"
            x2="312"
            y2="135"
            stroke="#334155"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <line
            x1="170"
            y1="26"
            x2="170"
            y2="244"
            stroke="#334155"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Morphing structural profile group */}
          <g ref={morphGroupRef}>
            <path
              ref={outerPathRef}
              d={INITIAL_OUTER_PATH}
              fill="url(#sec-morph-fill)"
              stroke={activeSpec.accentHex}
              strokeWidth="2.8"
              strokeLinejoin="round"
              filter="url(#sec-morph-glow)"
            />

            <path
              ref={innerPathRef}
              d={INITIAL_INNER_PATH}
              fill="#040914"
              stroke={activeSpec.accentHex}
              strokeWidth="1.8"
              strokeLinejoin="round"
              opacity={INITIAL_INNER_OPACITY}
            />
          </g>

          {/* Animated stress fiber & dimension callouts */}
          <g ref={stressGroupRef}>
            <line
              ref={dimLineTopRef}
              x1="56"
              y1="24"
              x2="284"
              y2="24"
              stroke="#f59e0b"
              strokeWidth="1.3"
              strokeDasharray="6 4"
            />
            <text
              x="170"
              y="17"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="9"
              fontFamily="monospace"
              fontWeight="700"
            >
              {activeSpec.stressTopLabel}
            </text>

            <line
              ref={dimLineBottomRef}
              x1="56"
              y1="246"
              x2="284"
              y2="246"
              stroke="#22d3ee"
              strokeWidth="1.3"
              strokeDasharray="6 4"
            />
            <text
              x="170"
              y="260"
              textAnchor="middle"
              fill="#67e8f9"
              fontSize="9"
              fontFamily="monospace"
              fontWeight="700"
            >
              {activeSpec.stressBottomLabel}
            </text>

            {/* Left Dimension Pill */}
            <g>
              <rect
                x="8"
                y="112"
                width="78"
                height="20"
                rx="4"
                fill="#071225"
                stroke="#22d3ee"
                strokeOpacity="0.45"
              />
              <text
                x="47"
                y="125"
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="600"
              >
                {activeSpec.dimH.split("·")[0]?.trim()}
              </text>
            </g>

            {/* Right Dimension Pill */}
            <g>
              <rect
                x="248"
                y="112"
                width="84"
                height="20"
                rx="4"
                fill="#071225"
                stroke="#10b981"
                strokeOpacity="0.5"
              />
              <text
                x="290"
                y="125"
                textAnchor="middle"
                fill="#a7f3d0"
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="600"
              >
                {activeSpec.dimB.split("·")[0]?.trim()}
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Compact Live Metadata Strip */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-bold text-slate-100">{activeSpec.title}</h4>
          <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
            {activeSpec.dcrLabel}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-md border border-cyan-500/20 bg-[#050b16] px-2.5 py-1 font-mono text-[10px] font-semibold text-cyan-200 tabular-nums">
            {activeSpec.metricA}
          </div>
          <div className="rounded-md border border-emerald-500/20 bg-[#050b16] px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald-200 tabular-nums">
            {activeSpec.metricB}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SectionMorphSvg;
