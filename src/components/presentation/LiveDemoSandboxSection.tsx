"use client";

import gsap from "gsap";
import {
  ActivityIcon,
  CheckCircle2Icon,
  CpuIcon,
  ExternalLinkIcon,
  LayersIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  ShieldAlertIcon,
  SparklesIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DeflectionLimitKey } from "@/config/deflection-limits-config";
import { solveEulerBernoulliDeflection } from "@/core/mechanics/euler-bernoulli-deflection-solver";
import { optimizeSteelSection } from "@/core/steel/steel-section-optimizer";
import { LIVE_DEMO_PRESETS } from "@/data/presentation/civec-case-study";
import { cn } from "@/lib/utils";
import type { ExternalLoadsModeAConfig, SupportOrientation } from "@/types/beam-loading-modes";
import { kilonewton, kilonewtonMeter, kilonewtonPerMeter, meter } from "@/types/branded-units";
import type { LiveDemoPreset } from "@/types/presentation-types";
import type { SteelGrade, SteelProfileType } from "@/types/steel-sni1729-types";

export interface LiveDemoSandboxSectionProps {
  readonly motionPaused?: boolean;
  readonly isMobileLite?: boolean;
}

type DiagramLayerMode = "deflection" | "bmd" | "sfd";

interface SandboxSolvedState {
  readonly ok: true;
  readonly stationsM: readonly number[];
  readonly deflectionMm: readonly number[];
  readonly momentKnm: readonly number[];
  readonly shearKn: readonly number[];
  readonly maxMomentAbsKnm: number;
  readonly maxMomentSignedKnm: number;
  readonly maxShearAbsKn: number;
  readonly maxDeflectionMm: number;
  readonly reactionLeftKn: number;
  readonly reactionRightKn: number;
  readonly deflectionLimitMm: number;
  readonly deflectionRatio: number;
  readonly deflectionPass: boolean;
  readonly optimizedProfileName: string | null;
  readonly optimizedWeightKgPerM: number | null;
  readonly optimizedPhiMnKnm: number | null;
  readonly optimizedCompactness: string | null;
  readonly dcrValue: number;
  readonly optimizerError: string | null;
}

interface SandboxErrorState {
  readonly ok: false;
  readonly message: string;
}

type SandboxResult = SandboxSolvedState | SandboxErrorState;

const SELECTABLE_GRADES: ReadonlyArray<{
  readonly grade: SteelGrade;
  readonly label: string;
  readonly fy: string;
}> = [
  { grade: "BJ_37", label: "BJ 37", fy: "Fy 240 MPa" },
  { grade: "BJ_41", label: "BJ 41", fy: "Fy 250 MPa" },
  { grade: "BJ_50", label: "BJ 50", fy: "Fy 290 MPa" },
];

const SVG_W = 640;
const SVG_H = 268;
const PLOT_X0 = 58;
const PLOT_X1 = 594;
const PLOT_W = PLOT_X1 - PLOT_X0;
const BEAM_BASE_Y = 92;

function resolveDeflectionKey(divisor: number): DeflectionLimitKey {
  if (divisor <= 180) return "L_180";
  if (divisor <= 240) return "L_240";
  if (divisor <= 360) return "L_360";
  return "L_480";
}

/** Downsamples 256-station array into clean SVG coordinates. */
function buildPolylinePoints(
  xs: readonly number[],
  ys: readonly number[],
  spanM: number,
  baselineY: number,
  maxAbs: number,
  maxAmplitudePx: number,
  invertSign: boolean,
): {
  readonly linePath: string;
  readonly areaPath: string;
  readonly peakPoint: { x: number; y: number };
} {
  if (xs.length === 0 || ys.length === 0 || spanM <= 0) {
    return {
      linePath: `M ${PLOT_X0} ${baselineY} L ${PLOT_X1} ${baselineY}`,
      areaPath: `M ${PLOT_X0} ${baselineY} L ${PLOT_X1} ${baselineY} Z`,
      peakPoint: { x: (PLOT_X0 + PLOT_X1) / 2, y: baselineY },
    };
  }

  const safeMax = maxAbs > 1e-9 ? maxAbs : 1;
  const stride = Math.max(1, Math.floor(xs.length / 80));
  const coords: Array<{ x: number; y: number; absVal: number }> = [];

  for (let i = 0; i < xs.length; i += stride) {
    const xVal = xs[i] ?? 0;
    const yVal = ys[i] ?? 0;
    const sx = PLOT_X0 + (xVal / spanM) * PLOT_W;
    const signedOffset = (yVal / safeMax) * maxAmplitudePx * (invertSign ? -1 : 1);
    coords.push({ x: sx, y: baselineY + signedOffset, absVal: Math.abs(yVal) });
  }

  // Always include final station at x = L
  const lastIdx = xs.length - 1;
  const lastX = PLOT_X0 + ((xs[lastIdx] ?? spanM) / spanM) * PLOT_W;
  const lastYVal = ys[lastIdx] ?? 0;
  const lastY = baselineY + (lastYVal / safeMax) * maxAmplitudePx * (invertSign ? -1 : 1);
  coords.push({ x: lastX, y: lastY, absVal: Math.abs(lastYVal) });

  let peak = coords[0] ?? { x: PLOT_X0, y: baselineY, absVal: 0 };
  for (const pt of coords) {
    if (pt.absVal > peak.absVal) peak = pt;
  }

  const first = coords[0]!;
  const lineSegs = coords.map((pt) => `${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(" L ");
  const linePath = `M ${lineSegs}`;
  const areaPath = `M ${first.x.toFixed(1)} ${baselineY.toFixed(1)} L ${lineSegs} L ${lastX.toFixed(1)} ${baselineY.toFixed(1)} Z`;

  return { linePath, areaPath, peakPoint: { x: peak.x, y: peak.y } };
}

export function LiveDemoSandboxSection({
  motionPaused = false,
  isMobileLite = false,
}: LiveDemoSandboxSectionProps): ReactElement {
  const defaultPreset = LIVE_DEMO_PRESETS[0]!;

  const [activePresetId, setActivePresetId] = useState<string>(defaultPreset.id);
  const [spanM, setSpanM] = useState<number>(defaultPreset.spanM);
  const [udlKnPerM, setUdlKnPerM] = useState<number>(defaultPreset.udlKnPerM);
  const [pointLoadKn, setPointLoadKn] = useState<number>(defaultPreset.pointLoadKn);
  const [pointLoadRatio, setPointLoadRatio] = useState<number>(defaultPreset.pointLoadPosRatio);
  const [supportOrientation, setSupportOrientation] = useState<SupportOrientation>(
    defaultPreset.supportOrientation,
  );
  const [steelGrade, setSteelGrade] = useState<SteelGrade>(defaultPreset.steelGrade);
  const [profileType, setProfileType] = useState<SteelProfileType>(defaultPreset.profileType);
  const [inertiaMm4, setInertiaMm4] = useState<number>(defaultPreset.momentOfInertiaMm4);
  const [limitDivisor, setLimitDivisor] = useState<number>(defaultPreset.deflectionLimitDivisor);

  const [activeLayer, setActiveLayer] = useState<DiagramLayerMode>("deflection");
  const [autoOscillate, setAutoOscillate] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  const dcrArcRef = useRef<SVGCircleElement | null>(null);
  const basePointLoadRef = useRef<number>(defaultPreset.pointLoadKn);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (): void => setPrefersReducedMotion(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  const canOscillate = autoOscillate && !motionPaused && !isMobileLite && !prefersReducedMotion;

  // Optional gentle sinusoidal load sweep demo (pauses cleanly whenever user interacts)
  useEffect(() => {
    if (!canOscillate) return;
    let rafId = 0;
    let startTs = performance.now();
    const baseP = Math.max(40, basePointLoadRef.current);

    const step = (now: number): void => {
      const elapsed = (now - startTs) / 1000;
      const wave = 0.72 + 0.28 * Math.sin(elapsed * 1.4);
      setPointLoadKn(Math.round(baseP * wave * 2) / 2);
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [canOscillate]);

  const applyPreset = useCallback((preset: LiveDemoPreset): void => {
    setAutoOscillate(false);
    setActivePresetId(preset.id);
    setSpanM(preset.spanM);
    setUdlKnPerM(preset.udlKnPerM);
    setPointLoadKn(preset.pointLoadKn);
    basePointLoadRef.current = preset.pointLoadKn;
    setPointLoadRatio(preset.pointLoadPosRatio);
    setSupportOrientation(preset.supportOrientation);
    setSteelGrade(preset.steelGrade);
    setProfileType(preset.profileType);
    setInertiaMm4(preset.momentOfInertiaMm4);
    setLimitDivisor(preset.deflectionLimitDivisor);
  }, []);

  const activePreset =
    LIVE_DEMO_PRESETS.find((item) => item.id === activePresetId) ?? defaultPreset;

  // Execute REAL Rust WASM Euler-Bernoulli solver + Pure TS SNI 1729:2020 Steel Optimizer
  const solved: SandboxResult = useMemo(() => {
    try {
      const safeSpan = Math.max(1.5, Math.min(20, spanM));
      const posM = Math.max(0.05, Math.min(safeSpan, safeSpan * pointLoadRatio));

      const loadingConfig: ExternalLoadsModeAConfig = {
        mode: "MODE_A_EXTERNAL_LOADS",
        spanLength: meter(safeSpan),
        supportOrientation,
        includeSelfWeight: false,
        distributedLoads:
          udlKnPerM > 0
            ? [
                {
                  id: "sandbox-udl",
                  magnitude: kilonewtonPerMeter(udlKnPerM),
                  startPosition: meter(0),
                  endPosition: meter(safeSpan),
                },
              ]
            : [],
        pointLoads:
          pointLoadKn > 0
            ? [
                {
                  id: "sandbox-point",
                  magnitude: kilonewton(pointLoadKn),
                  position: meter(posM),
                },
              ]
            : [],
        appliedMoments: [],
      };

      const raw = solveEulerBernoulliDeflection({
        loadingConfig,
        elasticModulusMpa: 200_000,
        momentOfInertiaMm4: inertiaMm4,
        deflectionLimitKey: resolveDeflectionKey(limitDivisor),
      });

      // CRITICAL (#19): Immediately copy Float64Array views from WASM singleton linear memory!
      const stationsM = Array.from(raw.diagrams.stationsM);
      const deflectionMm = Array.from(raw.deflectionMm);
      const momentKnm = Array.from(raw.diagrams.bendingMomentMajorKnm);
      const shearKn = Array.from(raw.diagrams.shearForceKn);

      let maxMomentSignedKnm = 0;
      let maxMomentAbsKnm = 0;
      for (const m of momentKnm) {
        if (Math.abs(m) > maxMomentAbsKnm) {
          maxMomentAbsKnm = Math.abs(m);
          maxMomentSignedKnm = m;
        }
      }

      let maxShearAbsKn = 0;
      for (const v of shearKn) {
        if (Math.abs(v) > maxShearAbsKn) {
          maxShearAbsKn = Math.abs(v);
        }
      }

      const maxDeflectionMm = Number(raw.maxDeflectionMm);
      const deflectionLimitMm = (safeSpan * 1000) / Math.max(180, limitDivisor);
      const deflectionRatio =
        deflectionLimitMm > 0 ? Math.abs(maxDeflectionMm) / deflectionLimitMm : 0;

      // Optimize Steel Section per SNI 1729:2020 (wrapped in try/catch per spec)
      let optimizedProfileName: string | null = null;
      let optimizedWeightKgPerM: number | null = null;
      let optimizedPhiMnKnm: number | null = null;
      let optimizedCompactness: string | null = null;
      let dcrValue = 0;
      let optimizerError: string | null = null;

      if (maxMomentAbsKnm > 0.05 || maxShearAbsKn > 0.05) {
        try {
          const opt = optimizeSteelSection({
            profileType,
            factoredMomentMux: kilonewtonMeter(maxMomentAbsKnm),
            factoredShearVu: kilonewton(maxShearAbsKn),
            unbracedLengthLbM: meter(safeSpan),
            spanLengthM: meter(safeSpan),
            deflectionLimitKey: resolveDeflectionKey(limitDivisor),
            steelGrade,
          });
          const best = opt.bestCandidate;
          optimizedProfileName = best.properties.name;
          optimizedWeightKgPerM = best.properties.unitWeightKgPerM;
          optimizedPhiMnKnm = Number(best.ltb.designFlexuralPhiMn);
          optimizedCompactness = best.compactness.governingClassification;
          dcrValue = Number(best.governingDcr);
        } catch (err) {
          optimizerError =
            err instanceof Error
              ? err.message
              : "Beban melampaui katalog profil standar — tingkatkan mutu baja atau gunakan Custom BOX.";
          dcrValue = 1.18;
        }
      }

      return {
        ok: true,
        stationsM,
        deflectionMm,
        momentKnm,
        shearKn,
        maxMomentAbsKnm,
        maxMomentSignedKnm,
        maxShearAbsKn,
        maxDeflectionMm,
        reactionLeftKn: Number(raw.diagrams.reactions.raVerticalKn),
        reactionRightKn: Number(raw.diagrams.reactions.rbVerticalKn),
        deflectionLimitMm,
        deflectionRatio,
        deflectionPass: Math.abs(maxDeflectionMm) <= deflectionLimitMm,
        optimizedProfileName,
        optimizedWeightKgPerM,
        optimizedPhiMnKnm,
        optimizedCompactness,
        dcrValue,
        optimizerError,
      };
    } catch (err) {
      return {
        ok: false,
        message:
          err instanceof Error ? err.message : "Gagal menjalankan solver Euler-Bernoulli WASM.",
      };
    }
  }, [
    inertiaMm4,
    limitDivisor,
    pointLoadKn,
    pointLoadRatio,
    profileType,
    spanM,
    steelGrade,
    supportOrientation,
    udlKnPerM,
  ]);

  // Animate semicircular DCR Gauge via GSAP stroke-dashoffset
  const dcrGaugeValue = solved.ok ? solved.dcrValue : 0;
  const clampedGaugeRatio = Math.max(0, Math.min(1.25, dcrGaugeValue)) / 1.25;
  const arcRadius = 56;
  const arcHalfCircumference = Math.PI * arcRadius;

  useEffect(() => {
    const arcEl = dcrArcRef.current;
    if (!arcEl) return;
    const targetOffset = arcHalfCircumference * (1 - clampedGaugeRatio);
    gsap.to(arcEl, {
      strokeDashoffset: targetOffset,
      duration: prefersReducedMotion || motionPaused ? 0 : 0.45,
      ease: "power2.out",
    });
  }, [arcHalfCircumference, clampedGaugeRatio, motionPaused, prefersReducedMotion]);

  const dcrStatusTone =
    dcrGaugeValue <= 0.85
      ? {
          stroke: "#10b981",
          textClass: "text-emerald-300",
          badgeClass: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
          label: "AMAN · EFISIEN",
        }
      : dcrGaugeValue <= 1.0
        ? {
            stroke: "#f59e0b",
            textClass: "text-amber-300",
            badgeClass: "border-amber-400/40 bg-amber-500/15 text-amber-200",
            label: "MENDEKATI BATAS",
          }
        : {
            stroke: "#f43f5e",
            textClass: "text-rose-300",
            badgeClass: "border-rose-400/40 bg-rose-500/15 text-rose-200",
            label: "MELEBIHI KAPASITAS",
          };

  const activeDiagramPaths = useMemo(() => {
    if (!solved.ok) {
      return null;
    }
    if (activeLayer === "deflection") {
      // Negative downward deflection -> positive Y downward in SVG
      return buildPolylinePoints(
        solved.stationsM,
        solved.deflectionMm,
        spanM,
        BEAM_BASE_Y,
        Math.max(1e-6, Math.abs(solved.maxDeflectionMm)),
        92,
        true,
      );
    }
    if (activeLayer === "bmd") {
      // Positive sagging moment plotted downward (standard structural convention)
      return buildPolylinePoints(
        solved.stationsM,
        solved.momentKnm,
        spanM,
        142,
        Math.max(1e-6, solved.maxMomentAbsKnm),
        76,
        false,
      );
    }
    return buildPolylinePoints(
      solved.stationsM,
      solved.shearKn,
      spanM,
      142,
      Math.max(1e-6, solved.maxShearAbsKn),
      72,
      true,
    );
  }, [activeLayer, solved, spanM]);

  const pointLoadSvgX = PLOT_X0 + Math.max(0, Math.min(1, pointLoadRatio)) * PLOT_W;
  const isCantileverLeft = supportOrientation === "CANTILEVER_LEFT";

  return (
    <div className="space-y-4">
      {/* Compact Live Solver Status & Action Bar (Shell owns the slide H2 header) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-cyan-500/20 bg-[#071224]/80 px-3.5 py-2.5 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="border-emerald-400/35 bg-emerald-500/15 font-mono text-[10px] text-emerald-200"
          >
            <CpuIcon className="mr-1 size-3 text-emerald-400" aria-hidden="true" />
            RUST WASM 256 STASIUN + SNI 1729:2020 REAL-TIME
          </Badge>
          <span className="hidden text-xs text-slate-400 xl:inline">
            Pilih preset nyata <strong className="text-cyan-200">Jembatan Padmadhara</strong> atau
            geser slider beban.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isMobileLite ? (
            <button
              type="button"
              onClick={() => {
                basePointLoadRef.current = Math.max(40, pointLoadKn);
                setAutoOscillate((prev) => !prev);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                canOscillate
                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                  : "border-cyan-500/25 bg-[#050b16] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-100",
              )}
            >
              {canOscillate ? (
                <>
                  <PauseIcon className="size-3.5" aria-hidden="true" />
                  <span>Hentikan Auto-Beban</span>
                </>
              ) : (
                <>
                  <PlayIcon className="size-3.5 text-cyan-300" aria-hidden="true" />
                  <span>Auto-Demo Beban</span>
                </>
              )}
            </button>
          ) : null}

          <Link
            href="/simulator?mode=steel-mode-a"
            prefetch={false}
            className="inline-flex items-center gap-1.5 rounded-lg bg-linear-to-r from-cyan-400 via-sky-400 to-emerald-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition-transform hover:brightness-110 active:scale-[0.98]"
          >
            <span>Buka di Simulator 3D Penuh</span>
            <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Preset Selector Strip */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {LIVE_DEMO_PRESETS.map((preset) => {
          const isSelected = preset.id === activePresetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={cn(
                "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                isSelected
                  ? "border-cyan-400/65 bg-cyan-500/15 shadow-md shadow-cyan-500/10"
                  : "border-cyan-500/15 bg-[#071122]/80 hover:border-cyan-500/40 hover:bg-[#0a182e]",
              )}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="rounded border border-cyan-400/30 bg-[#050b16] px-1.5 py-0.5 font-mono text-[9px] font-bold text-cyan-300">
                  {preset.badge}
                </span>
                {preset.caseOrigin === "civec-unj" ? (
                  <SparklesIcon className="size-3 text-emerald-400" aria-hidden="true" />
                ) : null}
              </div>
              <span className="text-xs font-bold text-slate-100">{preset.name}</span>
              <span className="line-clamp-1 font-mono text-[10px] text-slate-400">
                {preset.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split Stage: Controls (Left) + Live Diagram & DCR Gauge (Right) */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Control Deck */}
        <div
          className={cn(glassPanelClass, "flex flex-col justify-between gap-4 p-4 lg:col-span-4")}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-cyan-500/15 pb-2">
              <span className="font-mono text-[11px] font-bold tracking-wider text-cyan-200 uppercase">
                PARAMETER INPUT REAL-TIME
              </span>
              <button
                type="button"
                onClick={() => applyPreset(activePreset)}
                className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400 hover:text-cyan-200"
              >
                <RotateCcwIcon className="size-3" aria-hidden="true" />
                Reset
              </button>
            </div>

            {/* Span Slider */}
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Bentang Balok (L)</span>
                <span className="font-mono font-bold text-cyan-200 tabular-nums">
                  {spanM.toFixed(1)} m
                </span>
              </div>
              <input
                type="range"
                min={3}
                max={14}
                step={0.5}
                value={spanM}
                onChange={(e) => {
                  setAutoOscillate(false);
                  setSpanM(Number(e.target.value));
                }}
                className="h-1.5 w-full cursor-pointer accent-cyan-400"
              />
            </label>

            {/* UDL Slider */}
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Beban Merata (q)</span>
                <span className="font-mono font-bold text-sky-200 tabular-nums">
                  {udlKnPerM.toFixed(1)} kN/m
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                step={0.5}
                value={udlKnPerM}
                onChange={(e) => {
                  setAutoOscillate(false);
                  setUdlKnPerM(Number(e.target.value));
                }}
                className="h-1.5 w-full cursor-pointer accent-sky-400"
              />
            </label>

            {/* Point Load Slider */}
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Beban Terpusat (P)</span>
                <span className="font-mono font-bold text-emerald-200 tabular-nums">
                  {pointLoadKn.toFixed(1)} kN
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={350}
                step={2.5}
                value={pointLoadKn}
                onChange={(e) => {
                  setAutoOscillate(false);
                  const val = Number(e.target.value);
                  setPointLoadKn(val);
                  basePointLoadRef.current = val;
                }}
                className="h-1.5 w-full cursor-pointer accent-emerald-400"
              />
            </label>

            {/* Steel Grade Selector */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">Mutu Baja SNI 1729</span>
              <div className="grid grid-cols-3 gap-1.5">
                {SELECTABLE_GRADES.map((g) => (
                  <button
                    key={g.grade}
                    type="button"
                    onClick={() => setSteelGrade(g.grade)}
                    className={cn(
                      "rounded-lg border px-2 py-1.5 text-center transition-colors focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                      steelGrade === g.grade
                        ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100"
                        : "border-cyan-500/15 bg-[#050b16] text-slate-400 hover:text-slate-200",
                    )}
                  >
                    <span className="block font-mono text-[11px] font-bold">{g.label}</span>
                    <span className="block font-mono text-[9px] text-slate-400">{g.fy}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-cyan-500/15 bg-[#050b16]/90 p-2.5 text-[11px] leading-relaxed text-slate-400">
            <span className="font-mono text-[10px] font-bold text-cyan-300 uppercase">
              Catatan Kasus:
            </span>{" "}
            {activePreset.sniNote}
          </div>
        </div>

        {/* Right Live Visual Stage */}
        <div className="flex flex-col gap-4 lg:col-span-8">
          {/* Interactive SVG Diagram Panel */}
          <div className={cn(glassPanelClass, "overflow-hidden border-cyan-500/20 p-4")}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ActivityIcon className="size-4 text-cyan-400" aria-hidden="true" />
                <span className="font-mono text-[11px] font-bold tracking-wider text-cyan-200 uppercase">
                  DIAGRAM MEKANIKA 256 STASIUN (RUST WASM)
                </span>
              </div>

              <div className="inline-flex rounded-lg border border-cyan-500/20 bg-[#050b16] p-0.5">
                {(
                  [
                    ["deflection", "Lendutan Δ(x)"],
                    ["bmd", "Momen (BMD)"],
                    ["sfd", "Geser (SFD)"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveLayer(key)}
                    className={cn(
                      "rounded-md px-2.5 py-1 font-mono text-[10px] font-semibold transition-colors",
                      activeLayer === key
                        ? "bg-cyan-500/25 text-cyan-100"
                        : "text-slate-400 hover:text-slate-200",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {solved.ok && activeDiagramPaths ? (
              <div className="relative overflow-hidden rounded-lg border border-cyan-500/15 bg-[#040914]">
                <svg
                  viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                  className="h-[220px] w-full sm:h-[255px]"
                  role="img"
                  aria-label={`Grafik ${activeLayer} balok bentang ${spanM} meter`}
                >
                  <defs>
                    <pattern id="sandbox-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#11233a" strokeWidth="0.7" />
                    </pattern>
                    <linearGradient id="sandbox-area-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop
                        offset="0%"
                        stopColor={
                          activeLayer === "deflection"
                            ? "#22d3ee"
                            : activeLayer === "bmd"
                              ? "#10b981"
                              : "#f59e0b"
                        }
                        stopOpacity="0.34"
                      />
                      <stop
                        offset="100%"
                        stopColor={
                          activeLayer === "deflection"
                            ? "#22d3ee"
                            : activeLayer === "bmd"
                              ? "#10b981"
                              : "#f59e0b"
                        }
                        stopOpacity="0.03"
                      />
                    </linearGradient>
                    <filter id="sandbox-glow" x="-15%" y="-15%" width="130%" height="130%">
                      <feGaussianBlur stdDeviation="2.6" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="url(#sandbox-grid)" />

                  {/* Reference undeformed neutral line */}
                  <line
                    x1={PLOT_X0}
                    y1={activeLayer === "deflection" ? BEAM_BASE_Y : 142}
                    x2={PLOT_X1}
                    y2={activeLayer === "deflection" ? BEAM_BASE_Y : 142}
                    stroke="#334155"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />

                  {/* Load indicators (UDL & Point Load) in deflection view */}
                  {activeLayer === "deflection" && udlKnPerM > 0 ? (
                    <g opacity="0.65">
                      <line
                        x1={PLOT_X0}
                        y1={BEAM_BASE_Y - 34}
                        x2={PLOT_X1}
                        y2={BEAM_BASE_Y - 34}
                        stroke="#38bdf8"
                        strokeWidth="1.5"
                      />
                      {Array.from({ length: 9 }).map((_, idx) => {
                        const ax = PLOT_X0 + (idx / 8) * PLOT_W;
                        return (
                          <g key={idx}>
                            <line
                              x1={ax}
                              y1={BEAM_BASE_Y - 34}
                              x2={ax}
                              y2={BEAM_BASE_Y - 8}
                              stroke="#38bdf8"
                              strokeWidth="1.2"
                            />
                            <polygon
                              points={`${ax},${BEAM_BASE_Y - 5} ${ax - 3},${BEAM_BASE_Y - 11} ${ax + 3},${BEAM_BASE_Y - 11}`}
                              fill="#38bdf8"
                            />
                          </g>
                        );
                      })}
                      <text
                        x={PLOT_X0 + 8}
                        y={BEAM_BASE_Y - 40}
                        fill="#7dd3fc"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        q = {udlKnPerM.toFixed(1)} kN/m
                      </text>
                    </g>
                  ) : null}

                  {activeLayer === "deflection" && pointLoadKn > 0 ? (
                    <g>
                      <line
                        x1={pointLoadSvgX}
                        y1={24}
                        x2={pointLoadSvgX}
                        y2={BEAM_BASE_Y - 7}
                        stroke="#34d399"
                        strokeWidth="2.5"
                      />
                      <polygon
                        points={`${pointLoadSvgX},${BEAM_BASE_Y - 3} ${pointLoadSvgX - 5},${BEAM_BASE_Y - 13} ${pointLoadSvgX + 5},${BEAM_BASE_Y - 13}`}
                        fill="#34d399"
                      />
                      <text
                        x={Math.min(PLOT_X1 - 44, Math.max(PLOT_X0 + 44, pointLoadSvgX))}
                        y={18}
                        textAnchor="middle"
                        fill="#6ee7b7"
                        fontSize="10.5"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        P = {pointLoadKn.toFixed(1)} kN
                      </text>
                    </g>
                  ) : null}

                  {/* Shaded Diagram Area */}
                  <path d={activeDiagramPaths.areaPath} fill="url(#sandbox-area-grad)" />

                  {/* Glowing Solved Curve */}
                  <path
                    d={activeDiagramPaths.linePath}
                    fill="none"
                    stroke={
                      activeLayer === "deflection"
                        ? "#22d3ee"
                        : activeLayer === "bmd"
                          ? "#10b981"
                          : "#f59e0b"
                    }
                    strokeWidth="3"
                    strokeLinecap="round"
                    filter="url(#sandbox-glow)"
                  />

                  {/* Supports at x=0 and x=L */}
                  {isCantileverLeft ? (
                    <rect
                      x={PLOT_X0 - 8}
                      y={(activeLayer === "deflection" ? BEAM_BASE_Y : 142) - 24}
                      width="8"
                      height="48"
                      fill="#475569"
                      stroke="#94a3b8"
                      strokeWidth="1"
                    />
                  ) : (
                    <>
                      <polygon
                        points={`${PLOT_X0},${activeLayer === "deflection" ? BEAM_BASE_Y + 2 : 144} ${PLOT_X0 - 9},${activeLayer === "deflection" ? BEAM_BASE_Y + 18 : 160} ${PLOT_X0 + 9},${activeLayer === "deflection" ? BEAM_BASE_Y + 18 : 160}`}
                        fill="#1e293b"
                        stroke="#38bdf8"
                        strokeWidth="1.4"
                      />
                      <circle
                        cx={PLOT_X1}
                        cy={(activeLayer === "deflection" ? BEAM_BASE_Y : 142) + 10}
                        r="7"
                        fill="#1e293b"
                        stroke="#38bdf8"
                        strokeWidth="1.4"
                      />
                    </>
                  )}

                  {/* Peak Value Marker */}
                  <circle
                    cx={activeDiagramPaths.peakPoint.x}
                    cy={activeDiagramPaths.peakPoint.y}
                    r="5"
                    fill="#f8fafc"
                    stroke={
                      activeLayer === "deflection"
                        ? "#22d3ee"
                        : activeLayer === "bmd"
                          ? "#10b981"
                          : "#f59e0b"
                    }
                    strokeWidth="2.5"
                  />
                  <g
                    transform={`translate(${Math.min(PLOT_X1 - 85, Math.max(PLOT_X0 + 85, activeDiagramPaths.peakPoint.x))}, ${Math.min(SVG_H - 22, Math.max(36, activeDiagramPaths.peakPoint.y + 20))})`}
                  >
                    <rect
                      x="-74"
                      y="-13"
                      width="148"
                      height="22"
                      rx="5"
                      fill="#071225"
                      stroke="#22d3ee"
                      strokeOpacity="0.45"
                    />
                    <text
                      x="0"
                      y="2"
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="10"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {activeLayer === "deflection"
                        ? `Δmax = ${solved.maxDeflectionMm.toFixed(2)} mm`
                        : activeLayer === "bmd"
                          ? `Mmax = ${solved.maxMomentSignedKnm.toFixed(1)} kN·m`
                          : `Vmax = ${solved.maxShearAbsKn.toFixed(1)} kN`}
                    </text>
                  </g>

                  {/* Span dimension label */}
                  <text
                    x={(PLOT_X0 + PLOT_X1) / 2}
                    y={SVG_H - 8}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    x = 0 m ────────────── L = {spanM.toFixed(1)} m ────────────── x ={" "}
                    {spanM.toFixed(1)} m
                  </text>
                </svg>
              </div>
            ) : (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
                {!solved.ok ? solved.message : "Menunggu data solver..."}
              </div>
            )}
          </div>

          {/* Bottom Output Strip: Semicircular DCR Gauge + Optimal Steel Profile + Key Metrics */}
          {solved.ok ? (
            <div className="grid gap-4 md:grid-cols-12">
              {/* Animated Semicircular DCR Gauge */}
              <div
                className={cn(
                  glassPanelClass,
                  "flex flex-col items-center justify-center p-4 md:col-span-5",
                )}
              >
                <div className="relative flex w-full max-w-[180px] flex-col items-center">
                  <svg viewBox="0 0 150 92" className="w-full" aria-hidden="true">
                    <path
                      d="M 19 78 A 56 56 0 0 1 131 78"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    <circle
                      ref={dcrArcRef}
                      cx="75"
                      cy="78"
                      r={arcRadius}
                      fill="none"
                      stroke={dcrStatusTone.stroke}
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={`${arcHalfCircumference} ${arcHalfCircumference * 2}`}
                      strokeDashoffset={arcHalfCircumference * (1 - clampedGaugeRatio)}
                      transform="rotate(180 75 78)"
                    />
                  </svg>
                  <div className="-mt-9 text-center">
                    <p className="font-mono text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                      RASIO DCR SNI 1729
                    </p>
                    <p
                      className={cn(
                        "font-mono text-2xl font-extrabold tabular-nums",
                        dcrStatusTone.textClass,
                      )}
                    >
                      {solved.dcrValue.toFixed(3)}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "mt-2 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold",
                    dcrStatusTone.badgeClass,
                  )}
                >
                  {dcrStatusTone.label}
                </span>
              </div>

              {/* Optimal Profile & Tabular Numeric Readouts */}
              <div
                className={cn(
                  glassPanelClass,
                  "flex flex-col justify-between gap-3 p-4 md:col-span-7",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-cyan-500/15 pb-2.5">
                  <div>
                    <p className="font-mono text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                      REKOMENDASI PROFIL OPTIMAL ({steelGrade.replace("_", " ")})
                    </p>
                    <h3 className="mt-0.5 text-base font-bold text-slate-100">
                      {solved.optimizedProfileName ?? "Beban Melampaui Katalog Standar"}
                    </h3>
                    {solved.optimizedWeightKgPerM !== null ? (
                      <p className="font-mono text-[10px] text-slate-400">
                        Berat {solved.optimizedWeightKgPerM.toFixed(1)} kg/m · φbMn ={" "}
                        {solved.optimizedPhiMnKnm?.toFixed(1)} kN·m ·{" "}
                        {solved.optimizedCompactness ?? "Kompak"}
                      </p>
                    ) : null}
                  </div>
                  <LayersIcon className="size-4 text-cyan-400" aria-hidden="true" />
                </div>

                {solved.optimizerError ? (
                  <div className="flex items-start gap-2 rounded-md border border-rose-400/35 bg-rose-500/10 px-2.5 py-2 text-[11px] text-rose-200">
                    <ShieldAlertIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    <span>{solved.optimizerError}</span>
                  </div>
                ) : null}

                <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-lg border border-cyan-500/15 bg-[#050b16] p-2">
                    <dt className="font-mono text-[9px] text-slate-400 uppercase">M_max</dt>
                    <dd className="mt-0.5 font-mono text-xs font-bold text-emerald-200 tabular-nums">
                      {solved.maxMomentSignedKnm.toFixed(1)} kN·m
                    </dd>
                  </div>
                  <div className="rounded-lg border border-cyan-500/15 bg-[#050b16] p-2">
                    <dt className="font-mono text-[9px] text-slate-400 uppercase">V_max</dt>
                    <dd className="mt-0.5 font-mono text-xs font-bold text-amber-200 tabular-nums">
                      {solved.maxShearAbsKn.toFixed(1)} kN
                    </dd>
                  </div>
                  <div className="rounded-lg border border-cyan-500/15 bg-[#050b16] p-2">
                    <dt className="font-mono text-[9px] text-slate-400 uppercase">δ_max</dt>
                    <dd className="mt-0.5 font-mono text-xs font-bold text-cyan-200 tabular-nums">
                      {solved.maxDeflectionMm.toFixed(2)} mm
                    </dd>
                  </div>
                  <div className="rounded-lg border border-cyan-500/15 bg-[#050b16] p-2">
                    <dt className="font-mono text-[9px] text-slate-400 uppercase">
                      Batas L/{limitDivisor}
                    </dt>
                    <dd
                      className={cn(
                        "mt-0.5 inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums",
                        solved.deflectionPass ? "text-emerald-300" : "text-rose-300",
                      )}
                    >
                      <CheckCircle2Icon className="size-3" aria-hidden="true" />
                      {solved.deflectionLimitMm.toFixed(2)} mm
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Subtle footer helper */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>
          Solver: <code className="text-cyan-300">solveEulerBernoulliDeflection()</code> +{" "}
          <code className="text-emerald-300">optimizeSteelSection()</code> (100% lokal, tanpa API).
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => applyPreset(LIVE_DEMO_PRESETS[0]!)}
          className="h-7 px-2 font-mono text-[10px] text-cyan-300 hover:bg-cyan-500/10"
        >
          Muat Ulang Preset Civec UNJ
        </Button>
      </div>
    </div>
  );
}

export default LiveDemoSandboxSection;
