"use client";

import gsap from "gsap";
import { PauseIcon, PlayIcon } from "lucide-react";
import type { ReactElement } from "react";
import { useEffect, useRef, useState } from "react";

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
    dcrLabel: "Galat 0,0000% vs Excel",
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
    shortLabel: "BOX 800×600×35",
    title: "Custom BOX 800×600×35 (Tied Beam · r=0)",
    role: "SNI 1729 Pasal D2, F7, H1-1a & H3-6",
    accentHex: "#10b981",
    dimH: "H = 800 mm · t = 35 mm",
    dimB: "B = 600 mm (Pelat Las r = 0)",
    metricA: "Ag = 931,00 cm²",
    metricB: "J = 9,83255×10⁹ mm⁴",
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
    metricA: "δ = 7,028 cm < 12,5 cm",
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

export function SectionMorphSvg({ paused = false, className }: SectionMorphSvgProps): ReactElement {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const outerPathRef = useRef<SVGPathElement | null>(null);
  const innerPathRef = useRef<SVGPathElement | null>(null);
  const stressGroupRef = useRef<SVGGElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [localPaused, setLocalPaused] = useState(false);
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

  // Auto-cycle between the 3 structural profiles when unpaused
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PROFILE_SPECS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  // Smooth GSAP SVG path & fiber animation
  useEffect(() => {
    const root = rootRef.current;
    const outerEl = outerPathRef.current;
    const innerEl = innerPathRef.current;
    if (!root || !outerEl || !innerEl) return;

    const ctx = gsap.context(() => {
      const duration = prefersReducedMotion ? 0 : 0.72;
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

      if (stressGroupRef.current) {
        gsap.fromTo(
          stressGroupRef.current,
          { opacity: 0.25, y: 4 },
          { opacity: 1, y: 0, duration: prefersReducedMotion ? 0 : 0.45, ease: "power2.out" },
        );
      }
    }, root);

    return () => ctx.revert();
  }, [activeSpec, prefersReducedMotion]);

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex flex-col gap-3 rounded-xl border border-cyan-500/20 bg-[#071122]/85 p-4 backdrop-blur-md",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {PROFILE_SPECS.map((spec, idx) => (
            <button
              key={spec.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                idx === activeIndex
                  ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100"
                  : "border-cyan-500/15 bg-[#050b16] text-slate-400 hover:border-cyan-500/35 hover:text-slate-200",
              )}
            >
              {spec.shortLabel}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setLocalPaused((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-full border border-cyan-500/25 bg-[#050b16] px-2.5 py-1 font-mono text-[10px] text-cyan-200 transition-colors hover:border-cyan-400/50 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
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

      {/* SVG Engineering Cross-Section Stage */}
      <div className="relative overflow-hidden rounded-lg border border-cyan-500/15 bg-[#040914] p-2">
        <svg
          viewBox="0 0 340 270"
          className="mx-auto h-[230px] w-full max-w-[340px]"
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
                opacity="0.7"
              />
            </pattern>
            <linearGradient id="sec-morph-fill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={activeSpec.accentHex} stopOpacity="0.32" />
              <stop offset="50%" stopColor="#0ea5e9" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.28" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="340" height="270" fill="url(#sec-morph-grid)" />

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

          {/* Morphing outer structural section */}
          <path
            ref={outerPathRef}
            d={PROFILE_SPECS[0]!.outerPath}
            fill="url(#sec-morph-fill)"
            stroke={activeSpec.accentHex}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Morphing hollow cavity or tie-girder bar */}
          <path
            ref={innerPathRef}
            d={PROFILE_SPECS[0]!.innerPath}
            fill="#040914"
            stroke={activeSpec.accentHex}
            strokeWidth="1.6"
            strokeLinejoin="round"
            opacity={PROFILE_SPECS[0]!.innerOpacity}
          />

          {/* Animated stress fiber callouts */}
          <g ref={stressGroupRef}>
            {/* Top compression stress indicator */}
            <line
              x1="56"
              y1="24"
              x2="284"
              y2="24"
              stroke="#f59e0b"
              strokeWidth="1.2"
              strokeDasharray="3 3"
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

            {/* Bottom tension stress indicator */}
            <line
              x1="56"
              y1="246"
              x2="284"
              y2="246"
              stroke="#22d3ee"
              strokeWidth="1.2"
              strokeDasharray="3 3"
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

            {/* Dimension Callouts */}
            <g>
              <rect
                x="10"
                y="112"
                width="74"
                height="20"
                rx="4"
                fill="#071225"
                stroke="#22d3ee"
                strokeOpacity="0.35"
              />
              <text
                x="47"
                y="125"
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="8.5"
                fontFamily="monospace"
              >
                {activeSpec.dimH.split("·")[0]?.trim()}
              </text>
            </g>

            <g>
              <rect
                x="248"
                y="112"
                width="82"
                height="20"
                rx="4"
                fill="#071225"
                stroke="#10b981"
                strokeOpacity="0.4"
              />
              <text
                x="289"
                y="125"
                textAnchor="middle"
                fill="#a7f3d0"
                fontSize="8.5"
                fontFamily="monospace"
              >
                {activeSpec.dimB.split("·")[0]?.trim()}
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Live Metadata Footer */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-bold text-slate-100">{activeSpec.title}</h4>
          <span className="rounded border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
            {activeSpec.dcrLabel}
          </span>
        </div>
        <p className="font-mono text-[10px] text-slate-400">{activeSpec.role}</p>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="rounded-md border border-cyan-500/15 bg-[#050b16] px-2.5 py-1.5 font-mono text-[10px] text-cyan-200 tabular-nums">
            {activeSpec.metricA}
          </div>
          <div className="rounded-md border border-cyan-500/15 bg-[#050b16] px-2.5 py-1.5 font-mono text-[10px] text-emerald-200 tabular-nums">
            {activeSpec.metricB}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SectionMorphSvg;
