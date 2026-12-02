"use client";

import gsap from "gsap";
import {
  ActivityIcon,
  ArrowDownIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  ExternalLinkIcon,
  FileTextIcon,
  LayersIcon,
  MicIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  ShieldAlertIcon,
  SparklesIcon,
  TrendingUpIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import type { MouseEvent, ReactElement } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Button } from "@/components/ui/button";
import type { DeflectionLimitKey } from "@/config/deflection-limits-config";
import { TUTORIAL_QUEST_STEPS } from "@/config/tutorial-steps-config";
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
  readonly isDeckSingleStage?: boolean;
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
  readonly catalogExceeded: boolean;
}

interface SandboxErrorState {
  readonly ok: false;
}

type SandboxResult = SandboxSolvedState | SandboxErrorState;

const SELECTABLE_GRADES: ReadonlyArray<{
  readonly grade: SteelGrade;
  readonly label: string;
  readonly fy: string;
}> = [
  { grade: "BJ_37", label: "BJ 37", fy: "240 MPa" },
  { grade: "BJ_41", label: "BJ 41", fy: "250 MPa" },
  { grade: "BJ_50", label: "BJ 50", fy: "290 MPa" },
];

const SVG_W = 640;
const SVG_H = 232;
const PLOT_X0 = 56;
const PLOT_X1 = 594;
const PLOT_W = PLOT_X1 - PLOT_X0;
const BEAM_BASE_Y = 78;
const CURVE_SAMPLE_COUNT = 64;

function resolveDeflectionKey(divisor: number): DeflectionLimitKey {
  if (divisor <= 180) return "L_180";
  if (divisor <= 240) return "L_240";
  if (divisor <= 360) return "L_360";
  return "L_480";
}

/** Uniformly samples exactly CURVE_SAMPLE_COUNT + 1 points so GSAP can smoothly morph SVG paths. */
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
    const flatPts = Array.from({ length: CURVE_SAMPLE_COUNT + 1 }, (_, i) => {
      const sx = PLOT_X0 + (i / CURVE_SAMPLE_COUNT) * PLOT_W;
      return `${sx.toFixed(1)} ${baselineY.toFixed(1)}`;
    }).join(" L ");
    return {
      linePath: `M ${flatPts}`,
      areaPath: `M ${PLOT_X0.toFixed(1)} ${baselineY.toFixed(1)} L ${flatPts} L ${PLOT_X1.toFixed(1)} ${baselineY.toFixed(1)} Z`,
      peakPoint: { x: (PLOT_X0 + PLOT_X1) / 2, y: baselineY },
    };
  }

  const safeMax = maxAbs > 1e-9 ? maxAbs : 1;
  const lastIdx = xs.length - 1;
  const coords: Array<{ x: number; y: number; absVal: number }> = [];

  for (let step = 0; step <= CURVE_SAMPLE_COUNT; step++) {
    const idx = Math.min(lastIdx, Math.round((step / CURVE_SAMPLE_COUNT) * lastIdx));
    const xVal = xs[idx] ?? 0;
    const yVal = ys[idx] ?? 0;
    const sx = PLOT_X0 + (xVal / spanM) * PLOT_W;
    const signedOffset = (yVal / safeMax) * maxAmplitudePx * (invertSign ? -1 : 1);
    coords.push({ x: sx, y: baselineY + signedOffset, absVal: Math.abs(yVal) });
  }

  let peak = coords[0] ?? { x: PLOT_X0, y: baselineY, absVal: 0 };
  for (const pt of coords) {
    if (pt.absVal > peak.absVal) peak = pt;
  }

  const first = coords[0]!;
  const last = coords[coords.length - 1]!;
  const lineSegs = coords.map((pt) => `${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(" L ");
  const linePath = `M ${lineSegs}`;
  const areaPath = `M ${first.x.toFixed(1)} ${baselineY.toFixed(1)} L ${lineSegs} L ${last.x.toFixed(1)} ${baselineY.toFixed(1)} Z`;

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
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [guideModalOpen, setGuideModalOpen] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  const dcrArcRef = useRef<SVGCircleElement | null>(null);
  const loadArrowGroupRef = useRef<SVGGElement | null>(null);
  const curveLineRef = useRef<SVGPathElement | null>(null);
  const curveAreaRef = useRef<SVGPathElement | null>(null);
  const guideDialogRef = useRef<HTMLDialogElement | null>(null);
  const basePointLoadRef = useRef<number>(defaultPreset.pointLoadKn);
  const curveInitRef = useRef<boolean>(false);

  useEffect(() => {
    const dialog = guideDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (guideModalOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [guideModalOpen]);

  const handleGuideBackdrop = (event: MouseEvent<HTMLDialogElement>): void => {
    if (typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype) {
      return;
    }
    const dialog = guideDialogRef.current;
    if (!dialog || event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      setGuideModalOpen(false);
    }
  };

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (): void => setPrefersReducedMotion(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  const disableMotion = motionPaused || prefersReducedMotion;
  const canOscillate = autoOscillate && !disableMotion && !isMobileLite;

  // Optional gentle sinusoidal load sweep demo
  useEffect(() => {
    if (!canOscillate) return;
    let rafId = 0;
    const startTs = performance.now();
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

  const handleReduceLoad25 = useCallback((): void => {
    setAutoOscillate(false);
    setHasInteracted(true);
    setUdlKnPerM((prev) => Math.max(0, Math.round(prev * 0.75 * 2) / 2));
    setPointLoadKn((prev) => {
      const next = Math.max(0, Math.round((prev * 0.75) / 2.5) * 2.5);
      basePointLoadRef.current = next;
      return next;
    });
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

      // Immediately copy Float64Array views from WASM singleton linear memory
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

      // Optimize Steel Section per SNI 1729:2020 (never leak raw technical errors to UI!)
      let optimizedProfileName: string | null = null;
      let optimizedWeightKgPerM: number | null = null;
      let optimizedPhiMnKnm: number | null = null;
      let optimizedCompactness: string | null = null;
      let dcrValue = 0;
      let catalogExceeded = false;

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
        } catch {
          catalogExceeded = true;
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
        catalogExceeded,
      };
    } catch {
      return { ok: false };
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
  const arcRadius = 50;
  const arcHalfCircumference = Math.PI * arcRadius;

  useEffect(() => {
    const arcEl = dcrArcRef.current;
    if (!arcEl) return;
    const targetOffset = arcHalfCircumference * (1 - clampedGaugeRatio);
    gsap.to(arcEl, {
      strokeDashoffset: targetOffset,
      duration: disableMotion ? 0 : 0.42,
      ease: "power2.out",
      overwrite: "auto",
    });
  }, [arcHalfCircumference, clampedGaugeRatio, disableMotion]);

  // Visible GSAP idle micro-bounce on downward point-load arrow (y: 4px yoyo)
  useEffect(() => {
    const arrowEl = loadArrowGroupRef.current;
    if (!arrowEl) return;

    if (disableMotion || activeLayer !== "deflection" || pointLoadKn <= 0) {
      gsap.killTweensOf(arrowEl);
      gsap.set(arrowEl, { y: 0 });
      return;
    }

    const tween = gsap.to(arrowEl, {
      y: 4,
      duration: 0.9,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    return () => {
      tween.kill();
    };
  }, [activeLayer, disableMotion, pointLoadKn]);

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
            stroke: "#f59e0b",
            textClass: "text-amber-300",
            badgeClass: "border-amber-400/45 bg-amber-500/15 text-amber-200",
            label: "PERLU PROFIL LEBIH BESAR",
          };

  const activeDiagramPaths = useMemo(() => {
    if (!solved.ok) return null;
    if (activeLayer === "deflection") {
      return buildPolylinePoints(
        solved.stationsM,
        solved.deflectionMm,
        spanM,
        BEAM_BASE_Y,
        Math.max(1e-6, Math.abs(solved.maxDeflectionMm)),
        80,
        true,
      );
    }
    if (activeLayer === "bmd") {
      return buildPolylinePoints(
        solved.stationsM,
        solved.momentKnm,
        spanM,
        122,
        Math.max(1e-6, solved.maxMomentAbsKnm),
        68,
        false,
      );
    }
    return buildPolylinePoints(
      solved.stationsM,
      solved.shearKn,
      spanM,
      122,
      Math.max(1e-6, solved.maxShearAbsKn),
      64,
      true,
    );
  }, [activeLayer, solved, spanM]);

  // Smooth GSAP curve path interpolation when sliders/presets change
  useEffect(() => {
    if (!activeDiagramPaths) return;
    const lineEl = curveLineRef.current;
    const areaEl = curveAreaRef.current;
    if (!lineEl || !areaEl) return;

    const dur = !curveInitRef.current || disableMotion || canOscillate ? 0 : 0.22;
    curveInitRef.current = true;

    gsap.to(lineEl, {
      attr: { d: activeDiagramPaths.linePath },
      duration: dur,
      ease: "power2.out",
      overwrite: "auto",
    });
    gsap.to(areaEl, {
      attr: { d: activeDiagramPaths.areaPath },
      duration: dur,
      ease: "power2.out",
      overwrite: "auto",
    });
  }, [activeDiagramPaths, canOscillate, disableMotion]);

  const pointLoadSvgX = PLOT_X0 + Math.max(0, Math.min(1, pointLoadRatio)) * PLOT_W;
  const isCantileverLeft = supportOrientation === "CANTILEVER_LEFT";
  const steelGradeLabel = steelGrade.replace("_", " ");

  return (
    <div className="space-y-2">
      {/* Compact Top Status & Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/20 bg-[#071224]/85 px-3 py-1.5 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
            <span
              className={cn(
                "size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.95)]",
                !disableMotion && "animate-pulse",
              )}
              aria-hidden="true"
            />
            RUST WASM LIVE
          </span>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-[#050c18]/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-200 transition-opacity duration-500",
              hasInteracted ? "opacity-45" : "opacity-95",
            )}
          >
            <span aria-hidden="true">🎛️</span>
            <span>Geser Slider — Hitung Real-Time</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!isMobileLite ? (
            <button
              type="button"
              onClick={() => {
                setHasInteracted(true);
                basePointLoadRef.current = Math.max(40, pointLoadKn);
                setAutoOscillate((prev) => !prev);
              }}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[10px] font-semibold transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]",
                canOscillate
                  ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                  : "border-cyan-500/25 bg-[#050b16] text-slate-300 hover:border-cyan-400/60 hover:text-cyan-100",
              )}
            >
              {canOscillate ? (
                <>
                  <PauseIcon className="size-3" aria-hidden="true" />
                  <span>Stop Auto-Beban</span>
                </>
              ) : (
                <>
                  <PlayIcon className="size-3 text-cyan-300" aria-hidden="true" />
                  <span>Auto-Beban</span>
                </>
              )}
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setGuideModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-[#050b16] px-2.5 py-1 font-mono text-[10px] font-semibold text-cyan-200 transition-all hover:-translate-y-0.5 hover:border-cyan-300/70 hover:bg-cyan-500/15 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]"
          >
            <BookOpenIcon className="size-3 text-cyan-300" aria-hidden="true" />
            <span>Panduan 9 Misi &amp; PDF ↗</span>
          </button>

          <Link
            href="/simulator?mode=steel-mode-a"
            prefetch={false}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-linear-to-r from-cyan-400 via-sky-400 to-emerald-400 px-3 py-1 text-[11px] font-bold text-slate-950 shadow-md shadow-cyan-500/20 transition-all hover:brightness-110 active:scale-[0.98]"
          >
            <span>Simulator 3D Penuh</span>
            <ExternalLinkIcon className="size-3" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 4 Compact Preset Chips */}
      <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-4">
        {LIVE_DEMO_PRESETS.map((preset) => {
          const isSelected = preset.id === activePresetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setHasInteracted(true);
                applyPreset(preset);
              }}
              className={cn(
                "flex cursor-pointer flex-col items-start gap-0.5 rounded-lg border px-2.5 py-1.5 text-left transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.98]",
                isSelected
                  ? "border-cyan-400/75 bg-cyan-500/18 shadow-[0_0_20px_-6px_rgba(34,211,238,0.45)]"
                  : "border-cyan-500/15 bg-[#071122]/80 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:bg-[#0a182e]",
              )}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="rounded border border-cyan-400/30 bg-[#050b16] px-1.5 py-0.5 font-mono text-[8.5px] font-bold text-cyan-300">
                  {preset.badge}
                </span>
                {preset.caseOrigin === "steel-arch-case-study" ||
                preset.caseOrigin === "civec-unj" ? (
                  <SparklesIcon className="size-3 text-emerald-400" aria-hidden="true" />
                ) : null}
              </div>
              <span className="line-clamp-1 text-[11px] font-bold text-slate-100">
                {preset.name}
              </span>
              <span className="line-clamp-1 font-mono text-[9px] text-slate-400">
                L={preset.spanM}m · q={preset.udlKnPerM} · P={preset.pointLoadKn} kN
              </span>
            </button>
          );
        })}
      </div>

      {/* Main 1-Viewport Split Stage: Left Sliders + Right Diagram & DCR/Profile */}
      <div className="grid gap-2.5 lg:grid-cols-12">
        {/* Left High-Affordance Control Deck */}
        <div
          className={cn(glassPanelClass, "flex flex-col justify-between gap-2 p-3 lg:col-span-4")}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-cyan-500/15 pb-1">
              <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-200 uppercase">
                PARAMETER BEBAN &amp; BENTANG
              </span>
              <button
                type="button"
                onClick={() => applyPreset(activePreset)}
                title="Reset ke Preset Awal"
                aria-label="Reset ke Preset Awal"
                className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] text-slate-400 transition-colors hover:bg-cyan-500/10 hover:text-cyan-200"
              >
                <RotateCcwIcon className="size-3" aria-hidden="true" />
                Reset
              </button>
            </div>

            {/* Span Slider */}
            <label className="block space-y-0.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-200">Bentang Balok (L)</span>
                <span className="rounded border border-cyan-400/40 bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-100 tabular-nums">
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
                  setHasInteracted(true);
                  setAutoOscillate(false);
                  setSpanM(Number(e.target.value));
                }}
                className="h-1.5 w-full cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between font-mono text-[8.5px] text-slate-500">
                <span>3 m</span>
                <span>8,5 m</span>
                <span>14 m</span>
              </div>
            </label>

            {/* UDL Slider */}
            <label className="block space-y-0.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-200">Beban Merata (q)</span>
                <span className="rounded border border-sky-400/40 bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-100 tabular-nums">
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
                  setHasInteracted(true);
                  setAutoOscillate(false);
                  setUdlKnPerM(Number(e.target.value));
                }}
                className="h-1.5 w-full cursor-pointer accent-sky-400"
              />
              <div className="flex justify-between font-mono text-[8.5px] text-slate-500">
                <span>0 kN/m</span>
                <span>40 kN/m</span>
                <span>80 kN/m</span>
              </div>
            </label>

            {/* Point Load Slider */}
            <label className="block space-y-0.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-200">Beban Terpusat (P)</span>
                <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-100 tabular-nums">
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
                  setHasInteracted(true);
                  setAutoOscillate(false);
                  const val = Number(e.target.value);
                  setPointLoadKn(val);
                  basePointLoadRef.current = val;
                }}
                className="h-1.5 w-full cursor-pointer accent-emerald-400"
              />
              <div className="flex justify-between font-mono text-[8.5px] text-slate-500">
                <span>0 kN</span>
                <span>175 kN</span>
                <span>350 kN</span>
              </div>
            </label>

            {/* Steel Grade Selector */}
            <div className="space-y-1">
              <span className="block text-[11px] font-medium text-slate-200">
                Mutu Baja SNI 1729
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {SELECTABLE_GRADES.map((g) => (
                  <button
                    key={g.grade}
                    type="button"
                    onClick={() => {
                      setHasInteracted(true);
                      setSteelGrade(g.grade);
                    }}
                    className={cn(
                      "cursor-pointer rounded-lg border px-2 py-1 text-center transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]",
                      steelGrade === g.grade
                        ? "border-cyan-400/75 bg-cyan-500/20 text-cyan-100 shadow-[0_0_14px_-4px_rgba(34,211,238,0.45)]"
                        : "border-cyan-500/15 bg-[#050b16] text-slate-400 hover:border-cyan-400/45 hover:text-slate-100",
                    )}
                  >
                    <span className="block font-mono text-[10.5px] font-bold">{g.label}</span>
                    <span className="block font-mono text-[8.5px] text-slate-400">{g.fy}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="border-t border-cyan-500/15 pt-1.5 font-mono text-[9.5px] text-slate-400">
            Dihitung langsung 100% lokal di browser (Rust WASM).
          </p>
        </div>

        {/* Right Live Visual Stage */}
        <div className="flex flex-col gap-2.5 lg:col-span-8">
          {/* Interactive SVG Diagram Panel */}
          <div className={cn(glassPanelClass, "overflow-hidden border-cyan-500/20 p-2.5")}>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <ActivityIcon className="size-3.5 text-cyan-400" aria-hidden="true" />
                <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-200 uppercase">
                  DIAGRAM MEKANIKA 256 STASIUN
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
                      "cursor-pointer rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all active:scale-[0.97]",
                      activeLayer === key
                        ? "bg-cyan-500/25 text-cyan-100 shadow-xs"
                        : "text-slate-400 hover:text-slate-100",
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
                  className="block h-[160px] w-full sm:h-[172px] xl:h-[188px]"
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
                    y1={activeLayer === "deflection" ? BEAM_BASE_Y : 122}
                    x2={PLOT_X1}
                    y2={activeLayer === "deflection" ? BEAM_BASE_Y : 122}
                    stroke="#334155"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />

                  {/* Load indicators (UDL & Animated Point Load) in deflection view */}
                  {activeLayer === "deflection" && udlKnPerM > 0 ? (
                    <g opacity="0.65">
                      <line
                        x1={PLOT_X0}
                        y1={BEAM_BASE_Y - 30}
                        x2={PLOT_X1}
                        y2={BEAM_BASE_Y - 30}
                        stroke="#38bdf8"
                        strokeWidth="1.4"
                      />
                      {Array.from({ length: 9 }).map((_, idx) => {
                        const ax = PLOT_X0 + (idx / 8) * PLOT_W;
                        return (
                          <g key={idx}>
                            <line
                              x1={ax}
                              y1={BEAM_BASE_Y - 30}
                              x2={ax}
                              y2={BEAM_BASE_Y - 7}
                              stroke="#38bdf8"
                              strokeWidth="1.1"
                            />
                            <polygon
                              points={`${ax},${BEAM_BASE_Y - 4} ${ax - 3},${BEAM_BASE_Y - 10} ${ax + 3},${BEAM_BASE_Y - 10}`}
                              fill="#38bdf8"
                            />
                          </g>
                        );
                      })}
                      <text
                        x={PLOT_X0 + 8}
                        y={BEAM_BASE_Y - 36}
                        fill="#7dd3fc"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        q = {udlKnPerM.toFixed(1)} kN/m
                      </text>
                    </g>
                  ) : null}

                  {activeLayer === "deflection" && pointLoadKn > 0 ? (
                    <g ref={loadArrowGroupRef}>
                      <line
                        x1={pointLoadSvgX}
                        y1={20}
                        x2={pointLoadSvgX}
                        y2={BEAM_BASE_Y - 9}
                        stroke="#34d399"
                        strokeWidth="2.6"
                      />
                      <polygon
                        points={`${pointLoadSvgX},${BEAM_BASE_Y - 4} ${pointLoadSvgX - 5.5},${BEAM_BASE_Y - 14} ${pointLoadSvgX + 5.5},${BEAM_BASE_Y - 14}`}
                        fill="#34d399"
                      />
                      <text
                        x={Math.min(PLOT_X1 - 48, Math.max(PLOT_X0 + 48, pointLoadSvgX))}
                        y={14}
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
                  <path
                    ref={curveAreaRef}
                    d={activeDiagramPaths.areaPath}
                    fill="url(#sandbox-area-grad)"
                  />

                  {/* Glowing Solved Curve */}
                  <path
                    ref={curveLineRef}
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
                      y={(activeLayer === "deflection" ? BEAM_BASE_Y : 122) - 22}
                      width="8"
                      height="44"
                      fill="#475569"
                      stroke="#94a3b8"
                      strokeWidth="1"
                    />
                  ) : (
                    <>
                      <polygon
                        points={`${PLOT_X0},${activeLayer === "deflection" ? BEAM_BASE_Y + 2 : 124} ${PLOT_X0 - 8},${activeLayer === "deflection" ? BEAM_BASE_Y + 16 : 138} ${PLOT_X0 + 8},${activeLayer === "deflection" ? BEAM_BASE_Y + 16 : 138}`}
                        fill="#1e293b"
                        stroke="#38bdf8"
                        strokeWidth="1.4"
                      />
                      <circle
                        cx={PLOT_X1}
                        cy={(activeLayer === "deflection" ? BEAM_BASE_Y : 122) + 9}
                        r="6.5"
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
                    r="4.8"
                    fill="#f8fafc"
                    stroke={
                      activeLayer === "deflection"
                        ? "#22d3ee"
                        : activeLayer === "bmd"
                          ? "#10b981"
                          : "#f59e0b"
                    }
                    strokeWidth="2.4"
                  />
                  <g
                    transform={`translate(${Math.min(PLOT_X1 - 85, Math.max(PLOT_X0 + 85, activeDiagramPaths.peakPoint.x))}, ${Math.min(SVG_H - 22, Math.max(30, activeDiagramPaths.peakPoint.y + 18))})`}
                  >
                    <rect
                      x="-74"
                      y="-12"
                      width="148"
                      height="20"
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
                      fontSize="9.8"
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
                    y={SVG_H - 6}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    x = 0 m ────────────── L = {spanM.toFixed(1)} m ────────────── x ={" "}
                    {spanM.toFixed(1)} m
                  </text>
                </svg>
              </div>
            ) : (
              /* Friendly Non-Technical Solver Fallback Card */
              <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-amber-400/35 bg-amber-500/10 p-6 text-center">
                <ShieldAlertIcon className="size-7 text-amber-300" aria-hidden="true" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-amber-100">
                    Simulasi Belum Dapat Dihitung
                  </h4>
                  <p className="max-w-md text-xs text-amber-200/85">
                    Kombinasi parameter beban dan bentang saat ini berada di luar rentang kalkulasi
                    cepat.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => applyPreset(defaultPreset)}
                  className="h-8 bg-amber-400 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  <RotateCcwIcon className="size-3.5" aria-hidden="true" />
                  <span>Reset ke Preset Awal</span>
                </Button>
              </div>
            )}
          </div>

          {/* Bottom Output Strip: Semicircular DCR Gauge + Optimal Steel Profile / Friendly Recovery Card */}
          {solved.ok ? (
            <div className="grid gap-2.5 md:grid-cols-12">
              {/* Animated Semicircular DCR Gauge */}
              <div
                className={cn(
                  glassPanelClass,
                  "flex flex-col items-center justify-center p-2.5 md:col-span-4",
                )}
              >
                <div className="relative flex w-full max-w-[132px] flex-col items-center">
                  <svg viewBox="0 0 136 82" className="w-full" aria-hidden="true">
                    <path
                      d="M 18 70 A 50 50 0 0 1 118 70"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="11"
                      strokeLinecap="round"
                    />
                    <circle
                      ref={dcrArcRef}
                      cx="68"
                      cy="70"
                      r={arcRadius}
                      fill="none"
                      stroke={dcrStatusTone.stroke}
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeDasharray={`${arcHalfCircumference} ${arcHalfCircumference * 2}`}
                      strokeDashoffset={arcHalfCircumference * (1 - clampedGaugeRatio)}
                      transform="rotate(180 68 70)"
                    />
                  </svg>
                  <div className="-mt-7 text-center">
                    <p className="font-mono text-[8.5px] font-bold tracking-wider text-slate-400 uppercase">
                      RASIO DCR
                    </p>
                    <p
                      className={cn(
                        "font-mono text-lg font-extrabold tabular-nums",
                        dcrStatusTone.textClass,
                      )}
                    >
                      {solved.catalogExceeded ? "> 1.00" : solved.dcrValue.toFixed(3)}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "mt-1 rounded-full border px-2 py-0.5 text-center font-mono text-[8.5px] font-bold",
                    dcrStatusTone.badgeClass,
                  )}
                >
                  {dcrStatusTone.label}
                </span>
              </div>

              {/* Optimal Profile OR Calm Friendly Amber Engineering Recovery Card */}
              <div
                className={cn(
                  glassPanelClass,
                  "flex flex-col justify-between gap-2 p-2.5 md:col-span-8",
                  solved.catalogExceeded && "border-amber-400/45 bg-amber-950/20",
                )}
              >
                {solved.catalogExceeded ? (
                  <div className="space-y-1.5">
                    <div className="flex items-start gap-1.5">
                      <ShieldAlertIcon
                        className="mt-0.5 size-3.5 shrink-0 text-amber-300"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-xs font-bold text-amber-100">
                          Beban Melebihi Profil IWF Standar
                        </h3>
                        <p className="text-[10.5px] leading-tight text-amber-200/85">
                          M_max = {solved.maxMomentAbsKnm.toFixed(1)} kN·m melampaui katalog WF
                          standar ({steelGradeLabel}).
                        </p>
                      </div>
                    </div>

                    {/* One-Click Recovery Action Chips */}
                    <div className="flex flex-wrap items-center gap-1">
                      {steelGrade !== "BJ_50" ? (
                        <button
                          type="button"
                          onClick={() => setSteelGrade("BJ_50")}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-emerald-400/50 bg-emerald-500/20 px-2 py-0.5 font-mono text-[9.5px] font-bold text-emerald-100 transition-all hover:bg-emerald-500/30 active:scale-[0.97]"
                        >
                          <TrendingUpIcon className="size-3" aria-hidden="true" />
                          <span>Naikkan ke BJ 50</span>
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={handleReduceLoad25}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-400/50 bg-amber-500/20 px-2 py-0.5 font-mono text-[9.5px] font-bold text-amber-100 transition-all hover:bg-amber-500/30 active:scale-[0.97]"
                      >
                        <ArrowDownIcon className="size-3" aria-hidden="true" />
                        <span>Turunkan Beban 25%</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyPreset(activePreset)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-cyan-500/35 bg-[#050b16] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-cyan-200 transition-all hover:border-cyan-400/60 active:scale-[0.97]"
                      >
                        <RotateCcwIcon className="size-3" aria-hidden="true" />
                        <span>Reset Preset</span>
                      </button>
                      <Link
                        href="/simulator?mode=steel-mode-a"
                        prefetch={false}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-cyan-400/45 bg-cyan-500/15 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-cyan-100 transition-all hover:bg-cyan-500/25 active:scale-[0.97]"
                      >
                        <span>Custom BOX ↗</span>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-cyan-500/15 pb-1.5">
                    <div>
                      <p className="font-mono text-[9px] font-bold tracking-wider text-emerald-300 uppercase">
                        PROFIL OPTIMAL SNI 1729 ({steelGradeLabel})
                      </p>
                      <h3 className="text-sm font-bold text-slate-100">
                        {solved.optimizedProfileName ?? "Beban Nol — Geser Slider"}
                      </h3>
                      {solved.optimizedWeightKgPerM !== null ? (
                        <p className="font-mono text-[9.5px] text-slate-400">
                          {solved.optimizedWeightKgPerM.toFixed(1)} kg/m · φbMn ={" "}
                          {solved.optimizedPhiMnKnm?.toFixed(1)} kN·m ·{" "}
                          {solved.optimizedCompactness ?? "Kompak"}
                        </p>
                      ) : null}
                    </div>
                    <LayersIcon className="size-4 text-cyan-400" aria-hidden="true" />
                  </div>
                )}

                <dl className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  <div className="rounded-md border border-cyan-500/15 bg-[#050b16] px-2 py-1">
                    <dt className="font-mono text-[8.5px] text-slate-400 uppercase">M_max</dt>
                    <dd className="font-mono text-[11px] font-bold text-emerald-200 tabular-nums">
                      {solved.maxMomentSignedKnm.toFixed(1)} kN·m
                    </dd>
                  </div>
                  <div className="rounded-md border border-cyan-500/15 bg-[#050b16] px-2 py-1">
                    <dt className="font-mono text-[8.5px] text-slate-400 uppercase">V_max</dt>
                    <dd className="font-mono text-[11px] font-bold text-amber-200 tabular-nums">
                      {solved.maxShearAbsKn.toFixed(1)} kN
                    </dd>
                  </div>
                  <div className="rounded-md border border-cyan-500/15 bg-[#050b16] px-2 py-1">
                    <dt className="font-mono text-[8.5px] text-slate-400 uppercase">δ_max</dt>
                    <dd className="font-mono text-[11px] font-bold text-cyan-200 tabular-nums">
                      {solved.maxDeflectionMm.toFixed(2)} mm
                    </dd>
                  </div>
                  <div className="rounded-md border border-cyan-500/15 bg-[#050b16] px-2 py-1">
                    <dt className="font-mono text-[8.5px] text-slate-400 uppercase">
                      Batas L/{limitDivisor}
                    </dt>
                    <dd
                      className={cn(
                        "inline-flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums",
                        solved.deflectionPass ? "text-emerald-300" : "text-amber-300",
                      )}
                    >
                      <CheckCircle2Icon className="size-3 shrink-0" aria-hidden="true" />
                      {solved.deflectionLimitMm.toFixed(1)} mm
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Native <dialog>: Quick 9-Mission Tutorial Overview & PDF Manual Access */}
      <dialog
        ref={guideDialogRef}
        aria-labelledby="sandbox-tutorial-guide-title"
        onCancel={(event) => {
          event.preventDefault();
          setGuideModalOpen(false);
        }}
        onClose={() => {
          if (guideModalOpen) setGuideModalOpen(false);
        }}
        onClick={handleGuideBackdrop}
        className={cn(
          glassPanelClass,
          "text-foreground m-auto max-h-[90dvh] w-[min(95vw,940px)] overflow-hidden overscroll-contain border-cyan-400/35 bg-[#071020]/96 p-0 shadow-2xl shadow-black/85 backdrop:bg-black/80 backdrop:backdrop-blur-sm",
        )}
      >
        <div className="flex max-h-[90dvh] flex-col">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-[#0a162a]/90 px-4 py-3">
            <div className="flex items-center gap-2">
              <BookOpenIcon className="size-4 text-cyan-400" aria-hidden="true" />
              <div>
                <h3 id="sandbox-tutorial-guide-title" className="text-sm font-bold text-slate-100">
                  Panduan Interaktif 9 Misi (IBDS Engineer Quest) &amp; Manual PDF
                </h3>
                <p className="font-mono text-[10px] text-slate-400">
                  Alur belajar terpandu dari pemilihan material SNI hingga ekspor gambar kerja
                  AutoCAD DXF
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setGuideModalOpen(false)}
              aria-label="Tutup panduan 9 misi"
              className="h-8 cursor-pointer px-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </header>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {TUTORIAL_QUEST_STEPS.map((step) => (
                <div
                  key={step.id}
                  className="flex flex-col justify-between gap-1.5 rounded-xl border border-cyan-500/20 bg-[#050b16]/90 p-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex size-5 items-center justify-center rounded-full bg-cyan-500/20 font-mono text-[10px] font-bold text-cyan-200 ring-1 ring-cyan-400/40">
                        0{step.stepNumber}
                      </span>
                      <span className="truncate font-mono text-[9px] font-semibold text-emerald-300">
                        {step.badgeLabel}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-100">{step.title}</h4>
                    <p className="line-clamp-2 text-[10.5px] leading-snug text-slate-400">
                      {step.missionTitle}
                    </p>
                  </div>
                  <div className="mt-1 flex items-center gap-1 rounded-md border border-cyan-500/15 bg-[#071224] px-2 py-1 font-mono text-[9px] text-cyan-200">
                    <MicIcon className="size-2.5 shrink-0 text-cyan-400" aria-hidden="true" />
                    <span className="truncate">&ldquo;{step.voiceCommandExample}&rdquo;</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/20 bg-[#0a162a]/90 px-4 py-3">
            <a
              href="/presentation/manual/Panduan_01_IBDS.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-3 py-1.5 font-mono text-[11px] font-bold text-cyan-100 transition-all hover:bg-cyan-500/25"
            >
              <FileTextIcon className="size-3.5" aria-hidden="true" />
              <span>Buka Manual PDF (Panduan_01_IBDS.pdf)</span>
              <ExternalLinkIcon className="size-3" aria-hidden="true" />
            </a>

            <Link
              href="/simulator?tutorial=1"
              prefetch={false}
              onClick={() => setGuideModalOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-linear-to-r from-cyan-400 via-sky-400 to-emerald-400 px-3.5 py-1.5 font-mono text-[11px] font-bold text-slate-950 shadow-md shadow-cyan-500/20 transition-all hover:brightness-110"
            >
              <span>Mulai Tutorial 9 Misi di Simulator</span>
              <ExternalLinkIcon className="size-3" aria-hidden="true" />
            </Link>
          </footer>
        </div>
      </dialog>
    </div>
  );
}

export default LiveDemoSandboxSection;
