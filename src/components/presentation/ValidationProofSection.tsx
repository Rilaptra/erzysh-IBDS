"use client";

import gsap from "gsap";
import {
  AlertTriangleIcon,
  ArrowUpRightIcon,
  BarChart3Icon,
  BookOpenIcon,
  CalculatorIcon,
  CheckCircle2Icon,
  ClockIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FileCodeIcon,
  FlaskConicalIcon,
  ImageIcon,
  ImagePlusIcon,
  PencilIcon,
  PlusIcon,
  ShieldCheckIcon,
  TablePropertiesIcon,
  UploadIcon,
  XCircleIcon,
  XIcon,
  ZoomInIcon,
} from "lucide-react";
import Link from "next/link";
import type { ChangeEvent, MouseEvent, ReactElement } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { ExactCalculationWalkthrough } from "@/components/presentation/ExactCalculationWalkthrough";
import { IndependentScreenshotStudio } from "@/components/presentation/IndependentScreenshotStudio";
import { ValidationCardBuilderDrawer } from "@/components/presentation/ValidationCardBuilderDrawer";
import { ValidationEvidenceLightbox } from "@/components/presentation/ValidationEvidenceLightbox";
import { ValidationErrorChart } from "@/components/presentation/visuals/ValidationChartCanvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CIVEC_WORKED_CALCULATION_STEPS } from "@/data/presentation/civec-case-study";
import { VALIDATION_CASE_CARDS } from "@/data/presentation/validation-cases";
import { evaluateValidationCard, formatMetricNumber } from "@/lib/presentation/validation-metrics";
import {
  exportValidationCardsToJson,
  loadLocalValidationDrafts,
  parseValidationCardsFromJson,
  saveLocalValidationDrafts,
} from "@/lib/presentation/validation-storage";
import { cn } from "@/lib/utils";
import type {
  RenderedCalculationSource,
  ValidationCaseCard,
  ValidationRowStatus,
  WorkedCalculationStep,
} from "@/types/presentation-types";

export type { RenderedCalculationSource };

export interface ValidationProofSectionProps {
  readonly renderedSources?: readonly RenderedCalculationSource[];
  readonly calculationSources?: readonly RenderedCalculationSource[];
  readonly initialCards?: readonly ValidationCaseCard[];
  readonly seedCards?: readonly ValidationCaseCard[];
  readonly workedSteps?: readonly WorkedCalculationStep[];
  readonly isCleanPresenterMode?: boolean;
  readonly isDeckSingleStage?: boolean;
  readonly isMobileLite?: boolean;
  readonly motionPaused?: boolean;
  readonly onJumpToEvidenceStudio?: () => void;
  readonly className?: string;
}

type StagePrimaryTab = "validation" | "studio";
type LeftStageMode = "table" | "chart";
type KatexModalTab = "standards" | "walkthrough";

function getShortTabLabel(card: ValidationCaseCard): string {
  if (card.code === "VAL-ARCH-01") return "VAL-ARCH-01 BOX";
  if (card.code === "VAL-ARCH-02") return "VAL-ARCH-02 WF500";
  if (card.code === "VAL-ARCH-03") return "VAL-ARCH-03 WF800";
  if (card.code === "VAL-BEAM-01") return "VAL-BEAM-01 Analitik";
  if (card.maturityStatus === "beta") return `${card.code} [BETA]`;
  return card.code;
}

function getStatusPill(status: ValidationRowStatus): {
  readonly className: string;
  readonly label: string;
} {
  switch (status) {
    case "PASS":
      return {
        className: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
        label: "PASS",
      };
    case "WARN":
      return {
        className: "border-amber-400/40 bg-amber-500/15 text-amber-300",
        label: "WARN",
      };
    case "FAIL":
      return {
        className: "border-rose-400/40 bg-rose-500/15 text-rose-300",
        label: "FAIL",
      };
    case "PENDING_REF":
      return {
        className: "border-slate-600/50 bg-slate-800/70 text-slate-300",
        label: "PENDING",
      };
  }
}

function StatusGlyph({ status }: { readonly status: ValidationRowStatus }): ReactElement {
  switch (status) {
    case "PASS":
      return <CheckCircle2Icon className="size-3 text-emerald-400" aria-hidden="true" />;
    case "WARN":
      return <AlertTriangleIcon className="size-3 text-amber-400" aria-hidden="true" />;
    case "FAIL":
      return <XCircleIcon className="size-3 text-rose-400" aria-hidden="true" />;
    case "PENDING_REF":
      return <ClockIcon className="size-3 text-slate-400" aria-hidden="true" />;
  }
}

export function ValidationProofSection({
  renderedSources,
  calculationSources,
  initialCards,
  seedCards,
  workedSteps,
  isCleanPresenterMode = false,
  isMobileLite = false,
  motionPaused = false,
  onJumpToEvidenceStudio,
  className,
}: ValidationProofSectionProps): ReactElement {
  const sources = renderedSources ?? calculationSources ?? [];
  const baseCards = initialCards ?? seedCards ?? VALIDATION_CASE_CARDS;
  const resolvedWorkedSteps =
    workedSteps && workedSteps.length > 0 ? workedSteps : CIVEC_WORKED_CALCULATION_STEPS;

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const katexDialogRef = useRef<HTMLDialogElement | null>(null);
  const focusPanelRef = useRef<HTMLDivElement | null>(null);

  const [primaryTab, setPrimaryTab] = useState<StagePrimaryTab>("validation");
  const [localDrafts, setLocalDrafts] = useState<readonly ValidationCaseCard[]>([]);
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const [activeCardId, setActiveCardId] = useState<string>(baseCards[0]?.id ?? "");
  const [activeMediaIndex, setActiveMediaIndex] = useState<number>(0);
  const [leftMode, setLeftMode] = useState<LeftStageMode>("table");
  const [hasInteracted, setHasInteracted] = useState(false);

  const [katexModalOpen, setKatexModalOpen] = useState(false);
  const [katexModalTab, setKatexModalTab] = useState<KatexModalTab>(
    sources.length > 0 ? "standards" : "walkthrough",
  );
  const [activeSourceId, setActiveSourceId] = useState<string>(sources[0]?.id ?? "");

  const [lightboxState, setLightboxState] = useState<{
    readonly card: ValidationCaseCard | null;
    readonly initialMediaId: string | null;
  }>({ card: null, initialMediaId: null });

  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<ValidationCaseCard | null>(null);

  // GSAP count-up KPI display values (PPT Page 8 DESIGN CHECK style)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [kpiDefl, setKpiDefl] = useState(7.03);
  const [kpiPmm, setKpiPmm] = useState(0.762);
  const [kpiCases, setKpiCases] = useState(baseCards.length);

  useEffect(() => {
    setLocalDrafts(loadLocalValidationDrafts());
  }, []);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (): void => setPrefersReducedMotion(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  const allCards = useMemo<readonly ValidationCaseCard[]>(
    () => [...baseCards, ...localDrafts],
    [baseCards, localDrafts],
  );

  const evaluatedCards = useMemo(() => allCards.map(evaluateValidationCard), [allCards]);

  const activeEvaluated = useMemo(() => {
    return (
      evaluatedCards.find((item) => item.card.id === activeCardId) ?? evaluatedCards[0] ?? null
    );
  }, [activeCardId, evaluatedCards]);

  // Reset thumbnail index when switching active case
  useEffect(() => {
    setActiveMediaIndex(0);
    if (focusPanelRef.current && !motionPaused && !prefersReducedMotion) {
      gsap.fromTo(
        focusPanelRef.current,
        { opacity: 0.4, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          ease: "power2.out",
          clearProps: "transform",
          overwrite: "auto",
        },
      );
    }
  }, [activeCardId, motionPaused, prefersReducedMotion]);

  // Animated KPI Count-Up on entry
  useEffect(() => {
    const totalCount = allCards.length;
    if (motionPaused || prefersReducedMotion) {
      setKpiDefl(7.03);
      setKpiPmm(0.762);
      setKpiCases(totalCount);
      return;
    }

    const proxy = { defl: 0, pmm: 0, cases: 0 };
    const tween = gsap.to(proxy, {
      defl: 7.03,
      pmm: 0.762,
      cases: totalCount,
      duration: 0.9,
      ease: "power2.out",
      onUpdate: () => {
        setKpiDefl(proxy.defl);
        setKpiPmm(proxy.pmm);
        setKpiCases(Math.round(proxy.cases));
      },
    });

    return () => {
      tween.kill();
    };
  }, [allCards.length, motionPaused, prefersReducedMotion]);

  // Sync KaTeX & Standards native <dialog>
  useEffect(() => {
    const dialog = katexDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (katexModalOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [katexModalOpen]);

  const handleKatexBackdrop = (event: MouseEvent<HTMLDialogElement>): void => {
    if (typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype) {
      return;
    }
    const dialog = katexDialogRef.current;
    if (!dialog || event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      setKatexModalOpen(false);
    }
  };

  const activeCalculationSource =
    sources.find((src) => src.id === activeSourceId) ?? sources[0] ?? null;

  const validatedCount = allCards.filter((c) => c.maturityStatus !== "beta").length;
  const betaCount = allCards.filter((c) => c.maturityStatus === "beta").length;

  const persistDrafts = (nextDrafts: readonly ValidationCaseCard[]): boolean => {
    const result = saveLocalValidationDrafts(nextDrafts);
    if (!result.ok) {
      setStorageNotice(
        result.error ??
          "Penyimpanan browser penuh — ekspor cadangan JSON terlebih dahulu agar data tetap aman.",
      );
      return false;
    }
    setLocalDrafts(nextDrafts);
    setStorageNotice(null);
    return true;
  };

  const handleSaveCard = (savedCard: ValidationCaseCard): void => {
    const exists = localDrafts.some((item) => item.id === savedCard.id);
    const nextDrafts = exists
      ? localDrafts.map((item) => (item.id === savedCard.id ? savedCard : item))
      : [...localDrafts, savedCard];
    if (persistDrafts(nextDrafts)) {
      setActiveCardId(savedCard.id);
    }
  };

  const handleDeleteDraft = (cardId: string): void => {
    const next = localDrafts.filter((item) => item.id !== cardId);
    if (persistDrafts(next) && activeCardId === cardId) {
      setActiveCardId(baseCards[0]?.id ?? "");
    }
  };

  const handleDuplicateToDraft = (seedCard: ValidationCaseCard): void => {
    const nextCode = `VAL-${String(allCards.length + 1).padStart(2, "0")}`;
    const cloned: ValidationCaseCard = {
      ...seedCard,
      id: `${seedCard.id}-draft-${Date.now().toString(36)}`,
      code: nextCode,
      origin: "USER_LOCAL_DRAFT",
      verificationStatus: "DRAFT_LOCAL",
    };
    setEditingCard(cloned);
    setBuilderOpen(true);
  };

  const handleExportAllJson = (): void => {
    const json = exportValidationCardsToJson(allCards);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ibds-validation-cards-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const raw = await file.text();
      const parsed = parseValidationCardsFromJson(raw);
      if (parsed.error || parsed.cards.length === 0) {
        setStorageNotice(
          parsed.error ?? "File tidak cocok. Pilih file cadangan (.json) yang diekspor dari IBDS.",
        );
        return;
      }

      const existingIds = new Set(localDrafts.map((c) => c.id));
      const merged: ValidationCaseCard[] = [...localDrafts];
      const ts = Date.now().toString(36);
      for (let idx = 0; idx < parsed.cards.length; idx++) {
        const incoming = parsed.cards[idx];
        if (!incoming) continue;
        const uniqueId = existingIds.has(incoming.id) ? `${incoming.id}-${ts}-${idx}` : incoming.id;
        existingIds.add(uniqueId);
        merged.push({
          ...incoming,
          origin: "USER_LOCAL_DRAFT",
          id: uniqueId,
        });
      }
      if (persistDrafts(merged) && merged[merged.length - 1]) {
        setActiveCardId(merged[merged.length - 1]!.id);
      }
    } catch {
      setStorageNotice("File tidak dapat dibaca. Coba pilih file cadangan (.json) lainnya.");
    }
  };

  const activeCard = activeEvaluated?.card ?? null;
  const activeMediaList = activeCard?.evidenceMedia ?? [];
  const activeMedia = activeMediaList[activeMediaIndex] ?? activeMediaList[0] ?? null;
  const activeStatusStyle = activeEvaluated ? getStatusPill(activeEvaluated.overallStatus) : null;
  const activeIsBeta = activeCard?.maturityStatus === "beta";

  const handleOpenEvidenceStudio = (): void => {
    setPrimaryTab("studio");
    onJumpToEvidenceStudio?.();
  };

  return (
    <div className={cn("space-y-2", className)}>
      {/* 0. Prominent Unified Slide-04 2-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/25 bg-[#061124]/92 px-2.5 py-1.5 backdrop-blur-md">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-cyan-500/20 bg-[#040a16] p-0.5"
          role="tablist"
          aria-label="Mode tampilan validasi dan bukti mandiri"
        >
          <button
            type="button"
            role="tab"
            aria-selected={primaryTab === "validation"}
            onClick={() => setPrimaryTab("validation")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 font-mono text-[10.5px] font-bold transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.98]",
              primaryTab === "validation"
                ? "bg-linear-to-r from-cyan-500/30 to-emerald-500/25 text-cyan-50 shadow-[0_0_16px_-4px_rgba(34,211,238,0.5)] ring-1 ring-cyan-400/60"
                : "text-slate-400 hover:bg-cyan-500/10 hover:text-slate-100",
            )}
          >
            <ShieldCheckIcon className="size-3.5 text-emerald-300" aria-hidden="true" />
            <span>Validasi 3-Arah: SAP2000 &amp; Excel</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={primaryTab === "studio"}
            onClick={() => setPrimaryTab("studio")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 font-mono text-[10.5px] font-bold transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.98]",
              primaryTab === "studio"
                ? "bg-linear-to-r from-emerald-500/30 to-cyan-500/25 text-emerald-50 shadow-[0_0_16px_-4px_rgba(16,185,129,0.5)] ring-1 ring-emerald-400/60"
                : "text-slate-400 hover:bg-emerald-500/10 hover:text-slate-100",
            )}
          >
            <ImagePlusIcon className="size-3.5 text-cyan-300" aria-hidden="true" />
            <span>Unggah Bukti Mandiri SAP2000 / Excel</span>
          </button>
        </div>

        {/* Quick KaTeX & Derivation Modal Trigger always 1 click away */}
        <div className="no-print flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setKatexModalTab(sources.length > 0 ? "standards" : "walkthrough");
              setKatexModalOpen(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cyan-400/45 bg-cyan-500/12 px-2.5 py-1 font-mono text-[9.5px] font-bold text-cyan-100 transition-all hover:-translate-y-0.5 hover:border-cyan-300/75 hover:bg-cyan-500/22 active:scale-[0.97]"
          >
            <BookOpenIcon className="size-3" aria-hidden="true" />
            <span>Rumus &amp; Penurunan KaTeX</span>
            <ArrowUpRightIcon className="size-2.5" aria-hidden="true" />
          </button>

          {primaryTab === "validation" && !isCleanPresenterMode ? (
            <>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => {
                  setEditingCard(null);
                  setBuilderOpen(true);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-violet-400/45 bg-violet-500/15 px-2.5 py-1 font-mono text-[9.5px] font-bold text-violet-100 transition-all hover:-translate-y-0.5 hover:bg-violet-500/25 active:scale-[0.97]"
              >
                <PlusIcon className="size-3" aria-hidden="true" />
                <span>Tambah Card</span>
              </button>
            </>
          ) : null}
        </div>
      </div>

      {primaryTab === "studio" ? (
        /* TAB 2: Independent Screenshot Evidence Studio directly inside 1-viewport Slide 04 */
        <IndependentScreenshotStudio isMobileLite={isMobileLite} motionPaused={motionPaused} />
      ) : (
        /* TAB 1: Validasi 3-Arah: SAP2000 & Excel */
        <>
          {/* 1. 4 Clear, Unambiguous Hero KPI Cards */}
          <dl
            className={cn(
              glassPanelClass,
              "grid grid-cols-2 divide-y divide-cyan-500/15 border-cyan-500/25 bg-linear-to-r from-[#061124]/95 via-[#07162c]/95 to-[#061124]/95 sm:grid-cols-4 sm:divide-x sm:divide-y-0",
            )}
          >
            <div className="px-3 py-1.5">
              <dt className="font-mono text-[8.5px] font-bold tracking-wider text-slate-400 uppercase">
                Akurasi 3-Arah
              </dt>
              <dd className="font-mono text-lg font-black tracking-tight text-emerald-300 tabular-nums sm:text-xl">
                Akurasi ≥ 99,45%
              </dd>
              <p className="text-[9.5px] text-slate-400">Galat 0,00%–0,55%</p>
            </div>

            <div className="px-3 py-1.5">
              <dt className="font-mono text-[8.5px] font-bold tracking-wider text-slate-400 uppercase">
                Lendutan Maksimum
              </dt>
              <dd className="font-mono text-lg font-black tracking-tight text-cyan-300 tabular-nums sm:text-xl">
                Lendutan {kpiDefl.toFixed(2).replace(".", ",")} cm
              </dd>
              <p className="text-[9.5px] text-emerald-300/90">Aman &lt; L/800 = 12,5 cm</p>
            </div>

            <div className="px-3 py-1.5">
              <dt className="font-mono text-[8.5px] font-bold tracking-wider text-slate-400 uppercase">
                Rasio PMM Kritis
              </dt>
              <dd className="font-mono text-lg font-black tracking-tight text-sky-300 tabular-nums sm:text-xl">
                Rasio PMM {kpiPmm.toFixed(3).replace(".", ",")}
              </dd>
              <p className="text-[9.5px] text-slate-400">Busur Utama Aman</p>
            </div>

            <div className="px-3 py-1.5">
              <dt className="font-mono text-[8.5px] font-bold tracking-wider text-slate-400 uppercase">
                Cakupan Pengujian
              </dt>
              <dd className="font-mono text-lg font-black tracking-tight text-slate-100 tabular-nums sm:text-xl">
                {kpiCases} Kasus Uji
              </dd>
              <p className="text-[9.5px] text-slate-400">
                <span className="text-emerald-300">{validatedCount} Tervalidasi</span> ·{" "}
                <span className="text-amber-300">{betaCount} BETA</span>
              </p>
            </div>
          </dl>

          {/* 2. Interactive Case Switcher Strip */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-cyan-500/20 bg-[#071224]/85 px-2.5 py-1 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-1">
              <span
                className={cn(
                  "hidden items-center gap-1 rounded-full border border-cyan-400/35 bg-[#050c18]/85 px-2 py-0.5 font-mono text-[8.5px] font-semibold text-cyan-200 transition-opacity duration-500 xl:inline-flex",
                  hasInteracted ? "opacity-45" : "opacity-95",
                )}
              >
                <span aria-hidden="true">👆</span>
                <span>Pilih Kasus</span>
              </span>

              <div className="flex flex-wrap items-center gap-1" role="tablist">
                {evaluatedCards.map((item) => {
                  const isSelected = item.card.id === activeCard?.id;
                  const isBeta = item.card.maturityStatus === "beta";
                  return (
                    <button
                      key={item.card.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => {
                        setHasInteracted(true);
                        setActiveCardId(item.card.id);
                        setLeftMode("table");
                      }}
                      className={cn(
                        "cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-semibold transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]",
                        isSelected
                          ? isBeta
                            ? "border-amber-400/75 bg-amber-500/20 text-amber-100 shadow-[0_0_16px_-4px_rgba(245,158,11,0.45)]"
                            : "border-cyan-400/75 bg-cyan-500/20 text-cyan-100 shadow-[0_0_16px_-4px_rgba(34,211,238,0.5)]"
                          : "border-cyan-500/15 bg-[#050b16] text-slate-400 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:text-cyan-100",
                      )}
                    >
                      {getShortTabLabel(item.card)}
                    </button>
                  );
                })}
              </div>
            </div>

            <span className="hidden font-mono text-[9px] text-slate-400 lg:inline">
              IBDS × CSI SAP2000 v22.2.0 × Excel Manual
            </span>
          </div>

          {/* Friendly Notice Banner (Zero raw technical jargon!) */}
          {storageNotice ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-400/45 bg-amber-500/12 px-3 py-1.5 text-xs text-amber-100"
            >
              <span>{storageNotice}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleExportAllJson}
                  className="cursor-pointer rounded border border-amber-300/50 bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-100 hover:bg-amber-400/30"
                >
                  Ekspor JSON
                </button>
                <button
                  type="button"
                  onClick={() => setStorageNotice(null)}
                  aria-label="Tutup peringatan"
                  className="cursor-pointer rounded p-0.5 text-amber-200 hover:text-white"
                >
                  <XIcon className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}

          {/* 3. Main 2-Column Single-Stage Focus (ONLY the active selected case — fits 1 viewport!) */}
          {activeEvaluated && activeCard ? (
            <div ref={focusPanelRef} className="grid gap-2.5 lg:grid-cols-12">
              {/* LEFT: Compact Horizontal Comparison Table OR Chart.js Toggle */}
              <div
                className={cn(
                  glassPanelClass,
                  "flex flex-col justify-between gap-2 p-2.5 lg:col-span-7",
                  activeIsBeta ? "border-amber-400/35" : "border-cyan-500/20",
                )}
              >
                <div className="space-y-1.5">
                  {/* Case Header + Table/Chart Toggle */}
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-cyan-500/15 pb-1.5">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className="border-cyan-400/45 bg-cyan-500/15 font-mono text-[9.5px] font-bold text-cyan-200"
                        >
                          {activeCard.code}
                        </Badge>
                        {activeStatusStyle ? (
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-mono text-[9.5px] font-semibold",
                              activeStatusStyle.className,
                            )}
                          >
                            <StatusGlyph status={activeEvaluated.overallStatus} />
                            <span className="ml-1">
                              {activeStatusStyle.label}
                              {activeEvaluated.maxErrorPercent !== null
                                ? ` · Δ ${activeEvaluated.maxErrorPercent.toFixed(2)}%`
                                : ""}
                            </span>
                          </Badge>
                        ) : null}
                        {activeIsBeta ? (
                          <Badge
                            variant="outline"
                            className="border-amber-400/45 bg-amber-500/15 font-mono text-[9.5px] font-bold text-amber-200"
                          >
                            <FlaskConicalIcon className="mr-1 size-3" aria-hidden="true" />
                            BETA
                          </Badge>
                        ) : null}
                      </div>
                      <h3 className="line-clamp-1 text-xs font-bold text-slate-100 sm:text-sm">
                        {activeCard.title}
                      </h3>
                    </div>

                    {/* Toggle Tabel Ringkas vs Grafik Chart.js */}
                    <div className="inline-flex shrink-0 rounded-lg border border-cyan-500/20 bg-[#050b16] p-0.5">
                      <button
                        type="button"
                        onClick={() => setLeftMode("table")}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[9.5px] font-semibold transition-all",
                          leftMode === "table"
                            ? "bg-cyan-500/25 text-cyan-100"
                            : "text-slate-400 hover:text-slate-100",
                        )}
                      >
                        <TablePropertiesIcon className="size-3" aria-hidden="true" />
                        <span>Tabel</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setLeftMode("chart")}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[9.5px] font-semibold transition-all",
                          leftMode === "chart"
                            ? "bg-emerald-500/25 text-emerald-100"
                            : "text-slate-400 hover:text-slate-100",
                        )}
                      >
                        <BarChart3Icon className="size-3" aria-hidden="true" />
                        <span>Grafik</span>
                      </button>
                    </div>
                  </div>

                  {leftMode === "table" ? (
                    /* Clean Horizontal Compact Comparison Table (NEVER stacks vertically on desktop!) */
                    <div className="max-h-[192px] overflow-auto rounded-lg border border-cyan-500/15 bg-[#050b16]/95">
                      <table className="w-full min-w-[440px] border-collapse text-left text-[10.5px]">
                        <thead className="sticky top-0 z-10">
                          <tr className="border-b border-cyan-500/20 bg-[#091426] font-mono text-[8.5px] font-bold tracking-wider text-slate-400 uppercase">
                            <th scope="col" className="px-2 py-1.5">
                              Parameter
                            </th>
                            <th scope="col" className="px-2 py-1.5 text-right text-cyan-300">
                              IBDS
                            </th>
                            <th scope="col" className="px-2 py-1.5 text-right text-sky-300">
                              SAP2000
                            </th>
                            <th scope="col" className="px-2 py-1.5 text-right text-emerald-300">
                              EXCEL
                            </th>
                            <th scope="col" className="px-2 py-1.5 text-right">
                              Δ
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-cyan-500/10">
                          {activeEvaluated.rows.map((row) => (
                            <tr key={row.id} className="hover:bg-cyan-500/5">
                              <td className="px-2 py-1 font-medium text-slate-200">
                                <span className="line-clamp-1">{row.parameter}</span>
                                <span className="font-mono text-[8.5px] text-slate-400">
                                  {row.symbol} ({row.unit})
                                </span>
                              </td>
                              <td className="px-2 py-1 text-right font-mono font-semibold text-cyan-200 tabular-nums">
                                {formatMetricNumber(row.ibdsValue)}
                              </td>
                              <td className="px-2 py-1 text-right font-mono text-slate-300 tabular-nums">
                                {formatMetricNumber(row.sap2000Value)}
                              </td>
                              <td className="px-2 py-1 text-right font-mono text-slate-300 tabular-nums">
                                {formatMetricNumber(row.excelValue ?? row.analyticalValue)}
                              </td>
                              <td className="px-2 py-1 text-right font-mono font-bold text-emerald-300 tabular-nums">
                                {row.maxErrorPercent !== null
                                  ? `${row.maxErrorPercent.toFixed(2)}%`
                                  : "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <ValidationErrorChart
                      cards={allCards}
                      className="border-0 bg-transparent p-0"
                    />
                  )}
                </div>

                {/* Compact Bottom Action Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/15 pt-1.5">
                  <div className="flex flex-wrap items-center gap-1">
                    {activeCard.sniClauses.slice(0, 2).map((clause) => (
                      <span
                        key={clause}
                        className="rounded border border-cyan-500/15 bg-[#050b16] px-1.5 py-0.5 font-mono text-[8.5px] text-slate-300"
                      >
                        {clause}
                      </span>
                    ))}
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-1.5">
                    {!isCleanPresenterMode ? (
                      <>
                        <button
                          type="button"
                          onClick={() => importInputRef.current?.click()}
                          title="Impor file cadangan JSON"
                          className="inline-flex cursor-pointer items-center gap-1 rounded border border-cyan-500/20 bg-[#050b16] px-1.5 py-0.5 font-mono text-[9.5px] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-100"
                        >
                          <UploadIcon className="size-3" aria-hidden="true" />
                          <span>Impor</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleExportAllJson}
                          title="Ekspor cadangan JSON"
                          className="inline-flex cursor-pointer items-center gap-1 rounded border border-cyan-500/20 bg-[#050b16] px-1.5 py-0.5 font-mono text-[9.5px] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-100"
                        >
                          <DownloadIcon className="size-3" aria-hidden="true" />
                          <span>Ekspor</span>
                        </button>
                        {activeCard.origin === "USER_LOCAL_DRAFT" ? (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCard(activeCard);
                              setBuilderOpen(true);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded border border-cyan-400/40 bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[9.5px] text-cyan-200 hover:bg-cyan-500/25"
                          >
                            <PencilIcon className="size-3" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDuplicateToDraft(activeCard)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded border border-cyan-500/25 bg-[#050b16] px-1.5 py-0.5 font-mono text-[9.5px] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-100"
                          >
                            <CopyIcon className="size-3" aria-hidden="true" />
                            <span>Duplikat</span>
                          </button>
                        )}
                      </>
                    ) : null}

                    {activeCard.simulatorHref ? (
                      <Link
                        href={activeCard.simulatorHref}
                        prefetch={false}
                        className="inline-flex items-center gap-1 font-mono text-[9.5px] font-semibold text-cyan-300 hover:text-cyan-200"
                      >
                        <span>Simulator</span>
                        <ExternalLinkIcon className="size-3" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* RIGHT: Large Clickable SAP2000/IBDS Visual Proof Preview + Thumbnail Switcher */}
              <div
                className={cn(
                  glassPanelClass,
                  "flex flex-col justify-between gap-1.5 border-cyan-500/25 p-2.5 lg:col-span-5",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9.5px] font-bold tracking-wider text-cyan-300 uppercase">
                    BUKTI VISUAL ({activeMediaList.length})
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-[#050c18]/85 px-2 py-0.5 font-mono text-[8.5px] font-semibold text-cyan-200">
                    <span aria-hidden="true">🔍</span>
                    <span>Klik Perbesar Bukti</span>
                  </span>
                </div>

                {activeMedia ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxState({ card: activeCard, initialMediaId: activeMedia.id })
                      }
                      className="group relative flex h-[156px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-cyan-500/25 bg-[#030712] text-left transition-all hover:border-cyan-400/70 hover:shadow-[0_0_24px_-6px_rgba(34,211,238,0.45)] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none sm:h-[168px]"
                    >
                      <img
                        src={activeMedia.src}
                        alt={activeMedia.alt}
                        width={activeMedia.width}
                        height={activeMedia.height}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-2 left-2 rounded-full border border-cyan-400/50 bg-[#050a14]/90 px-2 py-0.5 font-mono text-[8.5px] font-bold text-cyan-200 backdrop-blur-md">
                        {activeMedia.kind === "EXCEL_MANUAL" ? "EXCEL MANUAL" : activeMedia.kind}
                      </span>
                      <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full border border-cyan-400/45 bg-[#050a14]/92 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-cyan-100 opacity-90 transition-all group-hover:scale-105 group-hover:border-cyan-300">
                        <ZoomInIcon className="size-3" aria-hidden="true" />
                        <span>Perbesar</span>
                      </span>
                    </button>

                    <p className="line-clamp-1 text-[10px] leading-snug text-slate-300">
                      {activeMedia.caption}
                    </p>

                    {activeMediaList.length > 1 ? (
                      <div className="grid grid-cols-3 gap-1.5">
                        {activeMediaList.slice(0, 3).map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveMediaIndex(idx)}
                            className={cn(
                              "group relative h-[46px] cursor-pointer overflow-hidden rounded-md border bg-[#030712] transition-all active:scale-[0.97]",
                              idx === activeMediaIndex
                                ? "border-cyan-400/80 ring-1 ring-cyan-400/50"
                                : "border-cyan-500/20 opacity-75 hover:border-cyan-400/50 hover:opacity-100",
                            )}
                          >
                            <img
                              src={item.src}
                              alt={item.alt}
                              width={item.width}
                              height={item.height}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                            <span className="absolute right-1 bottom-1 rounded bg-[#050a14]/90 px-1 font-mono text-[8px] font-bold text-cyan-200">
                              {item.kind === "EXCEL_MANUAL" ? "EXCEL" : item.kind}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-cyan-500/25 bg-[#050b16]/75 p-4 text-center">
                    <ImageIcon className="size-7 text-cyan-400/55" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-200">
                        Gambar bukti untuk kasus ini belum diunggah.
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Tambahkan screenshot SAP2000, Excel, atau IBDS di tab Bukti Mandiri.
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleOpenEvidenceStudio}
                      className="h-7 cursor-pointer bg-cyan-400 text-[11px] font-bold text-slate-950 hover:bg-cyan-300"
                    >
                      Unggah Bukti di Studio
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </>
      )}

      {/* Progressive Disclosure Native <dialog>: Server-Rendered KaTeX Standards + Exact Calculation Walkthrough */}
      <dialog
        ref={katexDialogRef}
        aria-labelledby="validation-katex-modal-title"
        onCancel={(event) => {
          event.preventDefault();
          setKatexModalOpen(false);
        }}
        onClose={() => {
          if (katexModalOpen) setKatexModalOpen(false);
        }}
        onClick={handleKatexBackdrop}
        className={cn(
          glassPanelClass,
          "text-foreground m-auto max-h-[90dvh] w-[min(96vw,1060px)] overflow-hidden overscroll-contain border-cyan-400/35 bg-[#071020]/96 p-0 shadow-2xl shadow-black/85 backdrop:bg-black/80 backdrop:backdrop-blur-sm",
        )}
      >
        <div className="flex max-h-[90dvh] flex-col">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-[#0a162a]/90 px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <BookOpenIcon className="size-4 text-cyan-400" aria-hidden="true" />
                <h3 id="validation-katex-modal-title" className="text-sm font-bold text-slate-100">
                  Rumus SNI &amp; Penurunan Perhitungan Eksak (KaTeX)
                </h3>
              </div>

              <div className="inline-flex rounded-lg border border-cyan-500/25 bg-[#050b16] p-0.5">
                {sources.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setKatexModalTab("standards")}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[10px] font-bold transition-all",
                      katexModalTab === "standards"
                        ? "bg-cyan-500/25 text-cyan-100"
                        : "text-slate-400 hover:text-slate-100",
                    )}
                  >
                    <BookOpenIcon className="size-3" aria-hidden="true" />
                    <span>Standar &amp; Persamaan SNI</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setKatexModalTab("walkthrough")}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[10px] font-bold transition-all",
                    katexModalTab === "walkthrough"
                      ? "bg-emerald-500/25 text-emerald-100"
                      : "text-slate-400 hover:text-slate-100",
                  )}
                >
                  <CalculatorIcon className="size-3" aria-hidden="true" />
                  <span>Penurunan 4 Langkah &amp; Grafik Busur</span>
                </button>
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setKatexModalOpen(false)}
              aria-label="Tutup referensi standar"
              className="h-8 cursor-pointer px-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {katexModalTab === "walkthrough" || sources.length === 0 ? (
              <ExactCalculationWalkthrough
                steps={resolvedWorkedSteps}
                motionPaused={motionPaused}
                embeddedInModal
              />
            ) : (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {sources.map((src) => {
                    const isBeta = Boolean(src.isBeta || src.maturityStatus === "beta");
                    const isActive = src.id === activeCalculationSource?.id;
                    return (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => setActiveSourceId(src.id)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-all",
                          isActive
                            ? isBeta
                              ? "border-amber-400/65 bg-amber-500/20 text-amber-100"
                              : "border-cyan-400/65 bg-cyan-500/20 text-cyan-100"
                            : "border-cyan-500/15 bg-[#050b16] text-slate-400 hover:border-cyan-500/40 hover:text-slate-100",
                        )}
                      >
                        <span>{src.domain}</span>
                        <span
                          className={cn(
                            "rounded px-1 py-0.5 font-mono text-[8px] font-bold uppercase",
                            isBeta
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-emerald-500/20 text-emerald-300",
                          )}
                        >
                          {isBeta ? "BETA" : "TERVALIDASI"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeCalculationSource ? (
                  <div className="space-y-3">
                    <div>
                      <p className="font-mono text-xs font-semibold text-sky-300">
                        {activeCalculationSource.standard}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {activeCalculationSource.summary}
                      </p>
                    </div>

                    <div className="grid gap-2.5">
                      {activeCalculationSource.equations.map((eq) => {
                        const htmlStr = eq.renderedHtml ?? eq.html;
                        return (
                          <div
                            key={eq.label}
                            className="overflow-x-auto rounded-lg border border-cyan-500/15 bg-[#050b16]/90 px-4 py-3"
                          >
                            <p className="mb-1.5 text-[11px] font-semibold text-cyan-200">
                              {eq.label}
                            </p>
                            <div
                              className="text-slate-100 [&_.katex]:text-[0.88em] [&_.katex-display]:my-1 [&_.katex-display]:overflow-x-auto [&_.katex-display]:py-0.5"
                              // Static server-rendered KaTeX HTML from curated calculation-sources.ts
                              dangerouslySetInnerHTML={{ __html: htmlStr }}
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 border-t border-cyan-500/10 pt-2.5">
                      <span className="mr-1 inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
                        <FileCodeIcon className="size-3 text-cyan-400" aria-hidden="true" />
                        Ketertelusuran Kode:
                      </span>
                      {activeCalculationSource.codeRefs.map((refPath) => (
                        <code
                          key={refPath}
                          className="rounded border border-cyan-500/15 bg-[#060d19] px-2 py-0.5 font-mono text-[10px] text-cyan-300"
                        >
                          {refPath}
                        </code>
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </dialog>

      <ValidationEvidenceLightbox
        card={lightboxState.card}
        initialMediaId={lightboxState.initialMediaId}
        onJumpToStudio={handleOpenEvidenceStudio}
        onClose={() => setLightboxState({ card: null, initialMediaId: null })}
      />

      <ValidationCardBuilderDrawer
        open={builderOpen}
        editingCard={editingCard}
        existingCount={allCards.length}
        onSave={handleSaveCard}
        onDelete={handleDeleteDraft}
        onClose={() => {
          setBuilderOpen(false);
          setEditingCard(null);
        }}
      />
    </div>
  );
}

export default ValidationProofSection;
