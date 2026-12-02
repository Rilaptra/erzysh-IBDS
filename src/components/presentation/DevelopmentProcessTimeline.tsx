"use client";

import gsap from "gsap";
import {
  ArrowUpRightIcon,
  CircleCheckIcon,
  FolderIcon,
  GitBranchIcon,
  LightbulbIcon,
  MousePointerClickIcon,
  XIcon,
} from "lucide-react";
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  useEffect,
  useRef,
  useState,
} from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEVELOPMENT_PHASES, DEVELOPMENT_TELEMETRY } from "@/data/presentation/development-phases";
import { cn } from "@/lib/utils";

export interface DevelopmentProcessTimelineProps {
  readonly motionPaused?: boolean;
  readonly isDeckSingleStage?: boolean;
}

export function DevelopmentProcessTimeline({
  motionPaused = false,
  isDeckSingleStage = false,
}: DevelopmentProcessTimelineProps): ReactElement {
  const [selectedIndex, setSelectedIndex] = useState<number>(DEVELOPMENT_PHASES.length - 1);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const panelRef = useRef<HTMLElement | null>(null);
  const beamFillRef = useRef<HTMLDivElement | null>(null);
  const isBarInitializedRef = useRef(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activePhase = DEVELOPMENT_PHASES[selectedIndex] ?? DEVELOPMENT_PHASES[0]!;
  const progressRatio =
    DEVELOPMENT_PHASES.length > 1 ? selectedIndex / (DEVELOPMENT_PHASES.length - 1) : 1;

  // Smooth GSAP progress bar tween WITHOUT ctx.revert() so scaleX never snaps/flashes to 100%
  useEffect(() => {
    const fill = beamFillRef.current;
    if (!fill || typeof window === "undefined") return;
    const targetScale = Math.max(0.06, progressRatio);
    const disableAnim =
      motionPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!isBarInitializedRef.current || disableAnim) {
      isBarInitializedRef.current = true;
      gsap.set(fill, { scaleX: targetScale });
      return;
    }

    gsap.to(fill, {
      scaleX: targetScale,
      duration: 0.42,
      ease: "power2.out",
      overwrite: "auto",
    });
  }, [motionPaused, progressRatio]);

  // Clean up any active progress bar tween only on unmount
  useEffect(() => {
    const fill = beamFillRef.current;
    return () => {
      if (fill) gsap.killTweensOf(fill);
    };
  }, []);

  // GSAP active phase summary transition
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || motionPaused || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panel,
        { opacity: 0.35, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.26,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    }, panel);

    return () => ctx.revert();
  }, [motionPaused, selectedIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isDetailOpen && !dialog.open) dialog.showModal();
    else if (!isDetailOpen && dialog.open) dialog.close();
  }, [isDetailOpen]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
    const dialog = dialogRef.current;
    if (!dialog || event.target !== dialog) return;
    if (event.clientX === 0 && event.clientY === 0) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      setIsDetailOpen(false);
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number): void => {
    const total = DEVELOPMENT_PHASES.length;
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = (idx + 1) % total;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (idx - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setSelectedIndex(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Headline + Telemetry Pills */}
      <div data-slide-anim className="flex flex-wrap items-end justify-between gap-2.5">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-[1.75rem]">
            Evolusi 6 Fase{" "}
            <span className="bg-linear-to-r from-cyan-300 to-violet-400 bg-clip-text text-transparent">
              v0.1 → v0.6
            </span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-300/85">
            Dari Spec-First &amp; Rust WASM hingga validasi studi kasus jembatan pelengkung baja.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
          <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 font-bold text-cyan-200 tabular-nums">
            {DEVELOPMENT_TELEMETRY.commitsCount} Commits
          </span>
          <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-0.5 font-bold text-violet-200 tabular-nums">
            {DEVELOPMENT_TELEMETRY.tagsCount} Tags
          </span>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 font-bold text-emerald-200 tabular-nums">
            {DEVELOPMENT_TELEMETRY.testCasesCount}+ Tests
          </span>
        </div>
      </div>

      {/* Interactive 6-Node Horizontal Progress Beam */}
      <div data-slide-anim className={cn(glassPanelClass, "border-cyan-500/25 p-4")}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
            PROGRESS BEAM · 6 FASE PENGEMBANGAN
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-[#060f1e]/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
            <MousePointerClickIcon className="size-3 text-cyan-400" aria-hidden="true" />
            <span>Klik Fase</span>
          </span>
        </div>

        {/* Animated Horizontal Beam Track */}
        <div className="relative mb-3 hidden px-6 lg:block" aria-hidden="true">
          <div className="h-1 w-full rounded-full bg-slate-800/90" />
          <div
            ref={beamFillRef}
            className="absolute top-0 left-6 h-1 w-[calc(100%-3rem)] rounded-full bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 shadow-[0_0_12px_rgba(34,211,238,0.65)]"
            style={{ transformOrigin: "left center" }}
          />
          <div className="pointer-events-none absolute inset-x-6 -top-1.5 flex justify-between">
            {DEVELOPMENT_PHASES.map((phase, idx) => {
              const isSelected = idx === selectedIndex;
              const isPassed = idx <= selectedIndex;
              return (
                <span key={phase.id} className="relative flex size-4 items-center justify-center">
                  {isSelected ? (
                    <span className="erzysh-beacon-ping absolute inline-flex size-5 rounded-full bg-cyan-400/70" />
                  ) : null}
                  <span
                    className={cn(
                      "relative size-3 rounded-full border-2 transition-colors",
                      isSelected
                        ? "border-white bg-cyan-400"
                        : isPassed
                          ? "border-cyan-300 bg-cyan-500/80"
                          : "border-slate-600 bg-[#060d19]",
                    )}
                  />
                </span>
              );
            })}
          </div>
        </div>

        {/* 6 Clickable Phase Nodes */}
        <div
          role="tablist"
          aria-label="Tahapan pembuatan aplikasi IBDS"
          className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6"
        >
          {DEVELOPMENT_PHASES.map((phase, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={phase.id}
                ref={(node) => {
                  tabRefs.current[idx] = node;
                }}
                id={`dev-phase-tab-${phase.id}`}
                type="button"
                role="tab"
                tabIndex={isSelected ? 0 : -1}
                aria-selected={isSelected}
                aria-controls="dev-phase-panel"
                onClick={() => setSelectedIndex(idx)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={cn(
                  "erzysh-interactive-card relative rounded-lg border p-2.5 text-left focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                  isSelected
                    ? "border-cyan-400/75 bg-cyan-500/15 shadow-md shadow-cyan-500/15"
                    : "border-cyan-500/15 bg-[#060d19]/80",
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] font-bold text-cyan-300">
                    {phase.phaseCode}
                  </span>
                  <span className="font-mono text-[9px] text-cyan-400/80">
                    {isSelected ? "●" : "▸"}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs font-bold text-slate-100">{phase.title}</p>
                <p className="mt-0.5 font-mono text-[9px] text-slate-400">{phase.period}</p>
              </button>
            );
          })}
        </div>

        {/* Crisp Active Phase 1-Line Spotlight */}
        <article
          ref={panelRef}
          id="dev-phase-panel"
          role="tabpanel"
          aria-labelledby={`dev-phase-tab-${activePhase.id}`}
          className="mt-3 flex flex-col justify-between gap-3 rounded-lg border border-cyan-500/20 bg-[#050b16]/90 p-3.5 sm:flex-row sm:items-center"
        >
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-cyan-400/40 bg-cyan-500/15 font-mono text-[10px] text-cyan-200"
              >
                {activePhase.phaseCode} · {activePhase.period}
              </Badge>
              <h4 className="text-xs font-bold text-white sm:text-sm">{activePhase.title}</h4>
              <code className="hidden items-center gap-1 rounded border border-violet-400/30 bg-violet-500/10 px-1.5 py-0.5 font-mono text-[9px] text-violet-200 md:inline-flex">
                <GitBranchIcon className="size-2.5" aria-hidden="true" />
                {activePhase.gitRef}
              </code>
            </div>
            <p className="line-clamp-2 text-xs leading-relaxed text-slate-300">
              {activePhase.focus}
            </p>
            {!isDeckSingleStage ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activePhase.deliverables.slice(0, 2).map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded border border-emerald-500/25 bg-emerald-500/8 px-2 py-0.5 text-[10px] text-emerald-200"
                  >
                    <CircleCheckIcon className="size-3 text-emerald-400" aria-hidden="true" />
                    <span className="max-w-72 truncate">{item}</span>
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsDetailOpen(true)}
            className="erzysh-interactive-card no-print h-8 shrink-0 border-cyan-400/40 bg-cyan-500/10 px-3 text-xs font-semibold text-cyan-200"
          >
            <span>Detail Fase</span>
            <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
          </Button>
        </article>
      </div>

      {/* Native <dialog> Modal: Full Phase Deliverables, Artifacts & Engineering Lesson */}
      <dialog
        ref={dialogRef}
        aria-labelledby="phase-detail-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          setIsDetailOpen(false);
        }}
        onClose={() => setIsDetailOpen(false)}
        onClick={handleBackdropClick}
        className="erzysh-native-dialog no-print"
      >
        <div
          className={cn(
            glassPanelClass,
            "w-[min(94vw,52rem)] border-cyan-400/30 bg-[#060f1e]/97 p-4 shadow-2xl sm:p-6",
          )}
        >
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                {activePhase.phaseCode} · {activePhase.period} · {activePhase.gitRef}
              </p>
              <h3 id="phase-detail-dialog-title" className="text-base font-bold text-white">
                {activePhase.title}
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsDetailOpen(false)}
              aria-label="Tutup detail fase pengembangan"
              className="cursor-pointer"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-4 max-h-[68dvh] space-y-4 overflow-y-auto pr-1">
            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">{activePhase.focus}</p>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-cyan-500/15 bg-[#060d19]/85 p-3.5">
                <p className="font-mono text-[10px] font-bold tracking-wider text-emerald-300">
                  LUARAN KUNCI (DELIVERABLES)
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  {activePhase.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CircleCheckIcon
                        className="mt-0.5 size-3.5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-cyan-500/15 bg-[#060d19]/85 p-3.5">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-wider text-sky-300">
                    ARTEFAK REPOSITORI
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {activePhase.artifactPaths.map((artifact) => (
                      <li key={artifact}>
                        <code className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                          <FolderIcon className="size-3 text-sky-400" aria-hidden="true" />
                          {artifact}
                        </code>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-md border border-amber-400/25 bg-amber-500/10 p-2.5 text-xs text-amber-100/90">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                    <LightbulbIcon className="size-3.5" aria-hidden="true" />
                    Engineering Lesson:
                  </span>{" "}
                  {activePhase.engineeringLesson}
                </div>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
