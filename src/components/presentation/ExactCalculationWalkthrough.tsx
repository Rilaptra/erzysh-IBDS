"use client";

import gsap from "gsap";
import {
  AwardIcon,
  CheckCircle2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FileCodeIcon,
  FlaskConicalIcon,
  ShieldCheckIcon,
} from "lucide-react";
import type { ReactElement } from "react";
import { useEffect, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { ParametricArchChart } from "@/components/presentation/visuals/ValidationChartCanvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CIVEC_CRITICAL_MEMBERS,
  CIVEC_PROJECT_IDENTITY,
} from "@/data/presentation/civec-case-study";
import { cn } from "@/lib/utils";
import type { WorkedCalculationStep } from "@/types/presentation-types";

export interface ExactCalculationWalkthroughProps {
  readonly steps: readonly WorkedCalculationStep[];
  readonly motionPaused?: boolean;
}

export function ExactCalculationWalkthrough({
  steps,
  motionPaused = false,
}: ExactCalculationWalkthroughProps): ReactElement {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const safeIndex = steps.length > 0 ? Math.min(activeIndex, steps.length - 1) : 0;
  const activeStep = steps[safeIndex] ?? null;

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (): void => setPrefersReducedMotion(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const disableAnim = motionPaused || prefersReducedMotion;
    const progressRatio = steps.length > 0 ? (safeIndex + 1) / steps.length : 1;

    const ctx = gsap.context(() => {
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: progressRatio,
          duration: disableAnim ? 0 : 0.4,
          ease: "power2.out",
        });
      }
      if (cardRef.current && !disableAnim) {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0.35, y: 10 },
          { opacity: 1, y: 0, duration: 0.34, ease: "power2.out", clearProps: "transform" },
        );
      }
    });

    return () => ctx.revert();
  }, [motionPaused, prefersReducedMotion, safeIndex, steps.length]);

  return (
    <div className="space-y-5">
      {/* Compact Civec UNJ Identity & Authority Bar (Shell owns the slide H2 header) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-cyan-500/20 bg-[#071224]/80 px-3.5 py-2.5 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="border-emerald-400/40 bg-emerald-500/15 font-mono text-[10px] text-emerald-200"
          >
            <AwardIcon className="mr-1 size-3 text-emerald-400" aria-hidden="true" />
            {CIVEC_PROJECT_IDENTITY.rankingSummary}
          </Badge>
          <span className="font-mono text-[11px] text-slate-300">
            <strong className="text-cyan-200">{CIVEC_PROJECT_IDENTITY.bridgeName}</strong> · L ={" "}
            {CIVEC_PROJECT_IDENTITY.spanM} m · f = {CIVEC_PROJECT_IDENTITY.archRiseM} m ·{" "}
            {CIVEC_PROJECT_IDENTITY.steelGrade} ({CIVEC_PROJECT_IDENTITY.teamName})
          </span>
        </div>
        <span className="font-mono text-[10px] text-emerald-300">
          Verifikasi 3-Arah · Excel &amp; SAP2000 v22.2.0
        </span>
      </div>

      {/* Step Selector Pills & Animated Progress Rail */}
      {steps.length > 0 ? (
        <div className={cn(glassPanelClass, "overflow-hidden border-cyan-500/20")}>
          <div className="border-b border-cyan-500/15 bg-[#081326]/90 p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="Tahapan perhitungan eksak"
              >
                {steps.map((step, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                        isActive
                          ? "border-cyan-400/65 bg-cyan-500/20 text-cyan-100"
                          : "border-cyan-500/15 bg-[#050b16] text-slate-400 hover:border-cyan-500/35 hover:text-slate-200",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex size-4 items-center justify-center rounded-full text-[9px] font-bold",
                          isActive ? "bg-cyan-400 text-slate-950" : "bg-slate-800 text-slate-300",
                        )}
                      >
                        {step.stepNumber}
                      </span>
                      <span>Langkah {step.stepNumber}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safeIndex === 0}
                  onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                  className="h-7 border-cyan-500/25 bg-[#050b16] px-2 text-[11px]"
                >
                  <ChevronLeftIcon className="size-3.5" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safeIndex >= steps.length - 1}
                  onClick={() => setActiveIndex((prev) => Math.min(steps.length - 1, prev + 1))}
                  className="h-7 border-cyan-500/25 bg-[#050b16] px-2 text-[11px]"
                >
                  <span>Lanjut</span>
                  <ChevronRightIcon className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Smooth GSAP progress bar */}
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-800/80">
              <div
                ref={progressBarRef}
                className="h-full origin-left rounded-full bg-linear-to-r from-cyan-400 via-sky-400 to-emerald-400"
                style={{ transform: `scaleX(${(safeIndex + 1) / steps.length})` }}
              />
            </div>
          </div>

          {activeStep ? (
            <div ref={cardRef} role="tabpanel" className="space-y-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
                    {activeStep.phaseLabel}
                  </span>
                  <h3 className="text-base font-bold text-slate-100 sm:text-lg">
                    {activeStep.title}
                  </h3>
                  <p className="max-w-3xl text-xs leading-relaxed text-slate-300/90">
                    {activeStep.summary}
                  </p>
                </div>

                {/* 3-Way Verification Stamp */}
                <div className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-3 py-2 shadow-sm shadow-emerald-500/10">
                  <ShieldCheckIcon className="size-4 text-emerald-300" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[10px] font-bold text-emerald-200 uppercase">
                      IBDS = EXCEL = SAP2000
                    </p>
                    <p className="font-mono text-[10px] text-emerald-300/90">
                      0,00% Galat Tervalidasi
                    </p>
                  </div>
                </div>
              </div>

              {/* Input Chips */}
              <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {activeStep.inputs.map((inp) => (
                  <div
                    key={`${activeStep.id}-${inp.symbol}`}
                    className="rounded-lg border border-cyan-500/15 bg-[#050b16]/90 px-3 py-2"
                  >
                    <dt className="flex items-center justify-between gap-1 text-[10px] text-slate-400">
                      <span>{inp.label}</span>
                      <span className="font-mono font-bold text-cyan-300">{inp.symbol}</span>
                    </dt>
                    <dd className="mt-1 font-mono text-xs font-bold text-slate-100 tabular-nums">
                      {inp.value}{" "}
                      {inp.unit ? (
                        <span className="text-[10px] font-normal text-slate-400">{inp.unit}</span>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Server-rendered KaTeX Equation Box */}
              <div className="overflow-x-auto rounded-xl border border-cyan-400/25 bg-[#040914] p-4">
                <p className="mb-2 font-mono text-[10px] font-bold tracking-wider text-sky-300 uppercase">
                  FORMULASI EKSAK ({activeStep.sniClause})
                </p>
                {activeStep.renderedFormulaHtml ? (
                  <div
                    className="text-slate-100 [&_.katex]:text-[0.9em] [&_.katex-display]:my-1 [&_.katex-display]:overflow-x-auto [&_.katex-display]:py-0.5"
                    // Server-rendered static KaTeX HTML from curated civec-case-study.ts
                    dangerouslySetInnerHTML={{ __html: activeStep.renderedFormulaHtml }}
                  />
                ) : (
                  <code className="block font-mono text-xs text-cyan-200">
                    {activeStep.latexFormula}
                  </code>
                )}
              </div>

              {/* Intermediate Breakdown & Verified Result */}
              <div className="grid gap-3 md:grid-cols-12">
                <div className="rounded-lg border border-cyan-500/15 bg-[#060f1e]/90 p-3 md:col-span-7">
                  <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Substitusi &amp; Langkah Antara
                  </p>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-slate-200">
                    {activeStep.substitutionSummary}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-cyan-500/10 pt-2">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-cyan-300">
                      <FileCodeIcon className="size-3" aria-hidden="true" />
                      {activeStep.codeRef}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-3 md:col-span-5">
                  <div>
                    <p className="font-mono text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                      {activeStep.resultLabel}
                    </p>
                    <p className="mt-1 font-mono text-sm font-extrabold text-emerald-100 tabular-nums">
                      {activeStep.resultValue}
                    </p>
                  </div>
                  <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-emerald-200/90">
                    <CheckCircle2Icon
                      className="mt-0.5 size-3.5 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>{activeStep.verificationNote}</span>
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Parametric Arch Chart + Critical Members Table */}
      <div className="grid gap-4 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <ParametricArchChart className="h-full" />
        </div>

        <div className={cn(glassPanelClass, "flex flex-col justify-between p-4 xl:col-span-7")}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
                REKAP 7 ELEMEN KRITIS JEMBATAN PADMADHARA (BJ 41)
              </p>
              <h4 className="text-sm font-bold text-slate-100">
                Pemetaan Elemen Tervalidasi IBDS vs Analisis Global SAP2000
              </h4>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-200">
                TERVALIDASI IBDS
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-amber-200">
                <FlaskConicalIcon className="size-2.5" aria-hidden="true" />
                GLOBAL SAP2000 / BETA
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-cyan-500/15 bg-[#050b16]/95">
            <table className="w-full border-collapse text-left text-[11px]">
              <thead>
                <tr className="border-b border-cyan-500/15 bg-[#091426] font-mono text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                  <th className="px-2.5 py-2">Elemen &amp; Profil</th>
                  <th className="px-2 py-2 text-right">Pu (kN)</th>
                  <th className="px-2 py-2 text-right">Mux (kN·m)</th>
                  <th className="px-2 py-2 text-right">DCR</th>
                  <th className="px-2.5 py-2 text-center">Cakupan IBDS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyan-500/10">
                {CIVEC_CRITICAL_MEMBERS.map((member) => {
                  const isGlobalOnly =
                    member.id === "member-hanger" || member.id === "member-arch-rib";
                  return (
                    <tr key={member.id} className="hover:bg-cyan-500/5">
                      <td className="px-2.5 py-2">
                        <span className="block font-semibold text-slate-100">
                          {member.elementName}
                        </span>
                        <span className="font-mono text-[10px] text-cyan-300/90">
                          {member.profileName} · {member.sapMemberRef}
                        </span>
                      </td>
                      <td className="px-2 py-2 text-right font-mono text-slate-300 tabular-nums">
                        {member.puKn !== 0 ? member.puKn.toLocaleString("id-ID") : "—"}
                      </td>
                      <td className="px-2 py-2 text-right font-mono text-slate-300 tabular-nums">
                        {member.muxKnm !== 0 ? member.muxKnm.toLocaleString("id-ID") : "—"}
                      </td>
                      <td className="px-2 py-2 text-right font-mono font-bold text-emerald-300 tabular-nums">
                        {member.dcrRatio.toFixed(3)}
                      </td>
                      <td className="px-2.5 py-2 text-center">
                        <span
                          title={member.ibdsRoleNote}
                          className={cn(
                            "inline-block rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold",
                            isGlobalOnly
                              ? "border-amber-400/35 bg-amber-500/15 text-amber-200"
                              : "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
                          )}
                        >
                          {isGlobalOnly ? "SAP2000 + BOX" : "TERVALIDASI"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
            Catatan jujur cakupan: IBDS memverifikasi penampang baja murni (Custom BOX r=0, WF,
            mekanika Rust WASM, interaksi H1-1a &amp; torsi H3-6) dengan galat 0,00%, sedangkan
            analisis global pelengkung 3D, kabel Macalloy, tekuk panjang Bab E, &amp; komposit beton
            dikerjakan di SAP2000 v22.2.0 + Excel.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ExactCalculationWalkthrough;
