"use client";

import gsap from "gsap";
import {
  ArrowUpRightIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  FlaskConicalIcon,
  LayersIcon,
  ShieldCheckIcon,
  TablePropertiesIcon,
  XIcon,
} from "lucide-react";
import type { MouseEvent, ReactElement } from "react";
import { useEffect, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { ParametricArchChart } from "@/components/presentation/visuals/ValidationChartCanvas";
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
  readonly isDeckSingleStage?: boolean;
  readonly embeddedInModal?: boolean;
}

const STEP_SHORT_LABELS = ["Geometri", "Profil BOX", "Kapasitas SNI", "Cek Lendutan"] as const;

export function ExactCalculationWalkthrough({
  steps,
  motionPaused = false,
  embeddedInModal = false,
}: ExactCalculationWalkthroughProps): ReactElement {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
  const [inlineMembersExpanded, setInlineMembersExpanded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const membersDialogRef = useRef<HTMLDialogElement | null>(null);

  const safeIndex = steps.length > 0 ? Math.min(activeIndex, steps.length - 1) : 0;
  const activeStep = steps[safeIndex] ?? null;

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (): void => setPrefersReducedMotion(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  // Animate progress rail & active step card WITHOUT ctx.revert() snap-back
  useEffect(() => {
    const disableAnim = motionPaused || prefersReducedMotion;
    const progressRatio = steps.length > 0 ? (safeIndex + 1) / steps.length : 1;

    if (progressBarRef.current) {
      gsap.to(progressBarRef.current, {
        scaleX: progressRatio,
        duration: disableAnim ? 0 : 0.42,
        ease: "power3.out",
        overwrite: "auto",
      });
    }

    if (cardRef.current && !disableAnim) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0.35, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          ease: "power2.out",
          clearProps: "transform",
          overwrite: "auto",
        },
      );
    }
  }, [motionPaused, prefersReducedMotion, safeIndex, steps.length]);

  // Sync native <dialog> for 7 Critical Members modal
  useEffect(() => {
    const dialog = membersDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isMembersModalOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isMembersModalOpen]);

  const handleModalBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
    if (typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype) {
      return;
    }
    const dialog = membersDialogRef.current;
    if (!dialog || event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      setIsMembersModalOpen(false);
    }
  };

  const handleSelectStep = (idx: number): void => {
    setHasInteracted(true);
    setActiveIndex(idx);
  };

  return (
    <div className="space-y-3">
      {/* Top Interactive Step Pills Bar + Animated GSAP Progress Line */}
      {steps.length > 0 ? (
        <div className={cn(glassPanelClass, "overflow-hidden border-cyan-500/20 px-3.5 py-2.5")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="tablist"
              aria-label="Tahapan perhitungan eksak"
            >
              {steps.map((step, idx) => {
                const isActive = idx === safeIndex;
                const shortLabel = STEP_SHORT_LABELS[idx] ?? `Langkah ${step.stepNumber}`;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectStep(idx)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]",
                      isActive
                        ? "border-cyan-400/75 bg-cyan-500/20 text-cyan-100 shadow-[0_0_16px_-4px_rgba(34,211,238,0.5)]"
                        : "border-cyan-500/15 bg-[#050b16] text-slate-400 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:text-cyan-100",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex size-4 items-center justify-center rounded-full text-[9px] font-bold",
                        isActive ? "bg-cyan-400 text-slate-950" : "bg-slate-800 text-slate-300",
                      )}
                    >
                      0{step.stepNumber}
                    </span>
                    <span>{shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "hidden items-center gap-1 rounded-full border border-cyan-400/35 bg-[#050c18]/85 px-2.5 py-0.5 font-mono text-[9px] font-semibold text-cyan-200 transition-opacity duration-500 md:inline-flex",
                  hasInteracted ? "opacity-45" : "opacity-95",
                )}
              >
                <span aria-hidden="true">👆</span>
                <span>Pilih Langkah</span>
              </span>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safeIndex === 0}
                  onClick={() => handleSelectStep(Math.max(0, safeIndex - 1))}
                  aria-label="Langkah sebelumnya"
                  className="h-7 cursor-pointer border-cyan-500/25 bg-[#050b16] px-2 text-[10px]"
                >
                  <ChevronLeftIcon className="size-3.5" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safeIndex >= steps.length - 1}
                  onClick={() => handleSelectStep(Math.min(steps.length - 1, safeIndex + 1))}
                  aria-label="Langkah berikutnya"
                  className="h-7 cursor-pointer border-cyan-500/25 bg-[#050b16] px-2 text-[10px]"
                >
                  <ChevronRightIcon className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>

          {/* Smooth GSAP progress bar */}
          <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-slate-800/80">
            <div
              ref={progressBarRef}
              className="h-full origin-left rounded-full bg-linear-to-r from-cyan-400 via-sky-400 to-emerald-400"
              style={{ transform: `scaleX(${(safeIndex + 1) / steps.length})` }}
            />
          </div>
        </div>
      ) : null}

      {/* Main 1-Viewport 50/50 Split Stage */}
      <div className="grid gap-3.5 lg:grid-cols-12">
        {/* Left: Active Step KaTeX + 3 Concise Input -> Hasil Chips + 0,00% Badge */}
        {activeStep ? (
          <div
            ref={cardRef}
            role="tabpanel"
            className={cn(
              glassPanelClass,
              "flex flex-col justify-between gap-3 border-cyan-500/20 p-4 lg:col-span-7",
            )}
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
                    LANGKAH 0{activeStep.stepNumber} · {activeStep.sniClause}
                  </span>
                  <h3 className="text-base font-bold text-slate-100">{activeStep.title}</h3>
                </div>

                {/* 0,00% Galat Verification Badge */}
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-200">
                  <ShieldCheckIcon className="size-3.5 text-emerald-300" aria-hidden="true" />
                  <span>0,00% Galat · IBDS = Excel = SAP2000</span>
                </span>
              </div>

              {/* Clean Server-Rendered KaTeX Equation Box */}
              <div className="overflow-x-auto rounded-xl border border-cyan-400/25 bg-[#040914] px-3 py-2.5">
                {activeStep.renderedFormulaHtml ? (
                  <div
                    className="text-[12.5px] text-slate-100 2xl:text-[15px] [&_.katex-display]:my-0.5 [&_.katex-display]:max-w-full [&_.katex-display]:overflow-x-auto [&_.katex-display]:py-0.5"
                    // Static server-rendered KaTeX HTML from curated civec-case-study.ts
                    dangerouslySetInnerHTML={{ __html: activeStep.renderedFormulaHtml }}
                  />
                ) : (
                  <code className="block font-mono text-xs text-cyan-200">
                    {activeStep.latexFormula}
                  </code>
                )}
              </div>

              {/* 3 Concise Input -> Hasil Stat Chips */}
              <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {activeStep.inputs.slice(0, 2).map((inp) => (
                  <div
                    key={`${activeStep.id}-${inp.symbol}`}
                    className="rounded-lg border border-cyan-500/20 bg-[#050b16]/90 px-3 py-2"
                  >
                    <dt className="flex items-center justify-between gap-1 font-mono text-[10px] text-slate-400">
                      <span className="truncate">{inp.label}</span>
                      <span className="font-bold text-cyan-300">{inp.symbol}</span>
                    </dt>
                    <dd className="mt-1 font-mono text-xs font-bold text-slate-100 tabular-nums">
                      {inp.value}{" "}
                      {inp.unit ? (
                        <span className="text-[10px] font-normal text-slate-400">{inp.unit}</span>
                      ) : null}
                    </dd>
                  </div>
                ))}

                <div className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-2">
                  <dt className="flex items-center justify-between gap-1 font-mono text-[10px] font-bold text-emerald-300 uppercase">
                    <span className="truncate">Hasil Tervalidasi</span>
                    <CheckCircle2Icon className="size-3 shrink-0" aria-hidden="true" />
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-extrabold text-emerald-100 tabular-nums">
                    {activeStep.resultValue}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Concise 1-Line Substitution Summary */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/15 pt-2.5 text-[11px]">
              <p className="line-clamp-2 font-mono text-slate-300">
                <span className="text-cyan-300">▸</span> {activeStep.substitutionSummary}
              </p>
            </div>
          </div>
        ) : null}

        {/* Right: Compact ParametricArchChart + Progressive Disclosure Button */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-5">
          <ParametricArchChart className="flex-1" />

          <div
            className={cn(
              glassPanelClass,
              "flex flex-wrap items-center justify-between gap-2 border-cyan-500/20 px-3.5 py-2.5",
            )}
          >
            <div className="flex items-center gap-2">
              <LayersIcon className="size-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <div className="leading-tight">
                <p className="font-mono text-[10px] font-bold text-emerald-200 uppercase">
                  {CIVEC_PROJECT_IDENTITY.bridgeName} · BJ 41
                </p>
                <p className="text-[11px] text-slate-400">
                  7 elemen kritis (PMM maks 0,762 · L/800 aman)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (embeddedInModal) {
                  setInlineMembersExpanded((prev) => !prev);
                } else {
                  setIsMembersModalOpen(true);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cyan-400/45 bg-cyan-500/15 px-3 py-1.5 font-mono text-[10px] font-bold text-cyan-100 transition-all hover:-translate-y-0.5 hover:border-cyan-300/75 hover:bg-cyan-500/25 hover:shadow-[0_0_16px_-4px_rgba(34,211,238,0.45)] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]"
            >
              <TablePropertiesIcon className="size-3.5" aria-hidden="true" />
              <span>
                {embeddedInModal
                  ? inlineMembersExpanded
                    ? "Sembunyikan 7 Elemen Kritis"
                    : "Lihat Tabel 7 Elemen Kritis"
                  : "Lihat Tabel 7 Elemen Kritis"}
              </span>
              {embeddedInModal ? (
                inlineMembersExpanded ? (
                  <ChevronUpIcon className="size-3" aria-hidden="true" />
                ) : (
                  <ChevronDownIcon className="size-3" aria-hidden="true" />
                )
              ) : (
                <ArrowUpRightIcon className="size-3" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Inline expandable 7 Critical Members table when embedded inside a modal */}
      {embeddedInModal && inlineMembersExpanded ? (
        <div className="space-y-2.5 rounded-xl border border-cyan-500/20 bg-[#050b16]/95 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
              REKAP 7 ELEMEN KRITIS PELENGKUNG BAJA (BJ 41)
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-200">
                TERVALIDASI IBDS
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-amber-200">
                <FlaskConicalIcon className="size-2.5" aria-hidden="true" />
                GLOBAL SAP2000 + CUSTOM BOX
              </span>
            </div>
          </div>
          <div className="overflow-x-auto rounded-lg border border-cyan-500/15 bg-[#040914]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-cyan-500/15 bg-[#091426] font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  <th className="px-3 py-2">Elemen &amp; Profil</th>
                  <th className="px-2.5 py-2 text-right">Pu (kN)</th>
                  <th className="px-2.5 py-2 text-right">Mux (kN·m)</th>
                  <th className="px-2.5 py-2 text-right">DCR</th>
                  <th className="px-3 py-2 text-center">Cakupan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyan-500/10">
                {CIVEC_CRITICAL_MEMBERS.map((member) => {
                  const isGlobalOnly =
                    member.id === "member-hanger" || member.id === "member-arch-rib";
                  return (
                    <tr key={member.id} className="hover:bg-cyan-500/5">
                      <td className="px-3 py-2">
                        <span className="block font-semibold text-slate-100">
                          {member.elementName}
                        </span>
                        <span className="font-mono text-[10px] text-cyan-300/90">
                          {member.profileName} · {member.sapMemberRef}
                        </span>
                      </td>
                      <td className="px-2.5 py-2 text-right font-mono text-slate-300 tabular-nums">
                        {member.puKn !== 0 ? member.puKn.toLocaleString("id-ID") : "—"}
                      </td>
                      <td className="px-2.5 py-2 text-right font-mono text-slate-300 tabular-nums">
                        {member.muxKnm !== 0 ? member.muxKnm.toLocaleString("id-ID") : "—"}
                      </td>
                      <td className="px-2.5 py-2 text-right font-mono font-bold text-emerald-300 tabular-nums">
                        {member.dcrRatio.toFixed(3)}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span
                          title={member.ibdsRoleNote}
                          className={cn(
                            "inline-block rounded border px-2 py-0.5 font-mono text-[9px] font-bold",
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
        </div>
      ) : null}

      {/* Native <dialog> Modal for 7 Critical Members (Progressive Disclosure when standalone) */}
      <dialog
        ref={membersDialogRef}
        aria-labelledby="arch-critical-members-title"
        onCancel={(event) => {
          event.preventDefault();
          setIsMembersModalOpen(false);
        }}
        onClose={() => {
          if (isMembersModalOpen) setIsMembersModalOpen(false);
        }}
        onClick={handleModalBackdropClick}
        className={cn(
          glassPanelClass,
          "text-foreground m-auto max-h-[88dvh] w-[min(95vw,920px)] overflow-hidden overscroll-contain border-cyan-400/35 bg-[#071020]/96 p-0 shadow-2xl shadow-black/85 backdrop:bg-black/80 backdrop:backdrop-blur-sm",
        )}
      >
        <div className="flex max-h-[88dvh] flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-cyan-500/20 bg-[#0a162a]/90 px-4 py-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
                REKAP 7 ELEMEN KRITIS PELENGKUNG BAJA (BJ 41)
              </p>
              <h3 id="arch-critical-members-title" className="text-sm font-bold text-slate-100">
                Pemetaan Elemen Tervalidasi IBDS vs Analisis Global SAP2000 v22.2.0
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsMembersModalOpen(false)}
              aria-label="Tutup tabel elemen kritis"
              className="h-8 cursor-pointer px-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-200">
                TERVALIDASI IBDS
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-amber-200">
                <FlaskConicalIcon className="size-2.5" aria-hidden="true" />
                GLOBAL SAP2000 + CUSTOM BOX
              </span>
            </div>

            <div className="overflow-x-auto rounded-lg border border-cyan-500/15 bg-[#050b16]/95">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-cyan-500/15 bg-[#091426] font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    <th className="px-3 py-2">Elemen &amp; Profil</th>
                    <th className="px-2.5 py-2 text-right">Pu (kN)</th>
                    <th className="px-2.5 py-2 text-right">Mux (kN·m)</th>
                    <th className="px-2.5 py-2 text-right">DCR</th>
                    <th className="px-3 py-2 text-center">Cakupan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-500/10">
                  {CIVEC_CRITICAL_MEMBERS.map((member) => {
                    const isGlobalOnly =
                      member.id === "member-hanger" || member.id === "member-arch-rib";
                    return (
                      <tr key={member.id} className="hover:bg-cyan-500/5">
                        <td className="px-3 py-2">
                          <span className="block font-semibold text-slate-100">
                            {member.elementName}
                          </span>
                          <span className="font-mono text-[10px] text-cyan-300/90">
                            {member.profileName} · {member.sapMemberRef}
                          </span>
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono text-slate-300 tabular-nums">
                          {member.puKn !== 0 ? member.puKn.toLocaleString("id-ID") : "—"}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono text-slate-300 tabular-nums">
                          {member.muxKnm !== 0 ? member.muxKnm.toLocaleString("id-ID") : "—"}
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono font-bold text-emerald-300 tabular-nums">
                          {member.dcrRatio.toFixed(3)}
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span
                            title={member.ibdsRoleNote}
                            className={cn(
                              "inline-block rounded border px-2 py-0.5 font-mono text-[9px] font-bold",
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

            <p className="text-[11px] leading-relaxed text-slate-400">
              IBDS memverifikasi penampang baja murni (Custom BOX r=0, WF, mekanika Rust WASM,
              interaksi H1-1a &amp; torsi H3-6) dengan galat 0,00%, sedangkan analisis global
              pelengkung 3D, kabel Macalloy, tekuk panjang Bab E, &amp; komposit beton diverifikasi
              melalui SAP2000 v22.2.0 &amp; Excel.
            </p>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export default ExactCalculationWalkthrough;
