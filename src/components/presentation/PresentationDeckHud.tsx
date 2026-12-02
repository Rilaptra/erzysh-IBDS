"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  LayoutGridIcon,
  Maximize2Icon,
  Minimize2Icon,
  PauseIcon,
  PlayIcon,
  XIcon,
} from "lucide-react";
import { type MouseEvent, type ReactElement, useEffect, useRef } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Button } from "@/components/ui/button";
import {
  getChapterBySlideNumber,
  PRESENTATION_CHAPTERS,
  TOTAL_PRESENTATION_SLIDES,
} from "@/data/presentation/chapters";
import { cn } from "@/lib/utils";
import type { PresentationViewMode } from "@/types/presentation-types";

export interface PresentationDeckHudProps {
  readonly showDock: boolean;
  readonly viewMode: PresentationViewMode;
  readonly activeSlide: number;
  readonly isFullscreen: boolean;
  readonly isJumpOpen: boolean;
  readonly motionPaused: boolean;
  readonly onPrev: () => void;
  readonly onNext: () => void;
  readonly onSelectSlide: (slideNumber: number) => void;
  readonly onToggleJump: (open: boolean) => void;
  readonly onToggleMotion: () => void;
  readonly onToggleFullscreen: () => void;
  readonly onExitDeck: () => void;
}

export function PresentationDeckHud({
  showDock,
  viewMode,
  activeSlide,
  isFullscreen,
  isJumpOpen,
  motionPaused,
  onPrev,
  onNext,
  onSelectSlide,
  onToggleJump,
  onToggleMotion,
  onToggleFullscreen,
  onExitDeck,
}: PresentationDeckHudProps): ReactElement {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const currentChapter = getChapterBySlideNumber(activeSlide);
  const totalSlidesLabel = String(TOTAL_PRESENTATION_SLIDES).padStart(2, "0");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isJumpOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isJumpOpen && dialog.open) {
      dialog.close();
    }
  }, [isJumpOpen]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
    const dialog = dialogRef.current;
    if (!dialog || event.target !== dialog) return;
    if (event.clientX === 0 && event.clientY === 0) return;
    const rect = dialog.getBoundingClientRect();
    const isInside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!isInside) {
      onToggleJump(false);
    }
  };

  return (
    <>
      {showDock ? (
        <footer
          aria-label="Kontrol navigasi slide deck"
          className="no-print relative z-30 shrink-0 border-t border-cyan-500/18 bg-[#050b16]/94 px-3 py-1.5 backdrop-blur-md sm:px-6"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1.5">
            {/* 5-Segment Clickable Progress Strip */}
            <div
              className="flex w-full items-center gap-1.5"
              role="group"
              aria-label={`Indikator progres ${TOTAL_PRESENTATION_SLIDES} slide`}
            >
              {PRESENTATION_CHAPTERS.map((chapter) => {
                const isCurrent = chapter.slideNumber === activeSlide;
                const isPassed = chapter.slideNumber < activeSlide;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => onSelectSlide(chapter.slideNumber)}
                    title={`Slide ${chapter.code}: ${chapter.shortTitle}`}
                    aria-label={`Lompat ke Slide ${chapter.slideNumber}: ${chapter.shortTitle}`}
                    aria-current={isCurrent ? "step" : undefined}
                    className={cn(
                      "h-1.5 flex-1 cursor-pointer rounded-full transition-all duration-200 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                      isCurrent
                        ? "bg-linear-to-r from-cyan-400 to-violet-400 shadow-xs shadow-cyan-400/70"
                        : isPassed
                          ? "bg-cyan-500/45 hover:bg-cyan-400/80"
                          : "bg-slate-700/70 hover:bg-slate-500",
                    )}
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onPrev}
                  disabled={activeSlide <= 1}
                  className="h-7 cursor-pointer border-cyan-500/25 bg-[#060d19] px-2 text-xs transition-all hover:border-cyan-400/65 hover:bg-cyan-500/10 active:scale-[0.97] disabled:cursor-not-allowed"
                  aria-label="Slide sebelumnya"
                  title="Slide Sebelumnya (←)"
                >
                  <ChevronLeftIcon className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Prev</span>
                </Button>

                <button
                  type="button"
                  onClick={() => onToggleJump(true)}
                  className="flex cursor-pointer items-center gap-2 rounded-md border border-cyan-500/25 bg-[#060d19]/90 px-2.5 py-1 text-xs transition-all hover:border-cyan-400/65 hover:bg-cyan-500/10 active:scale-[0.97]"
                  title={`Buka Grid Ikhtisar ${TOTAL_PRESENTATION_SLIDES} Slide (G)`}
                >
                  <span className="font-mono font-bold text-cyan-300 tabular-nums">
                    {String(activeSlide).padStart(2, "0")} / {totalSlidesLabel}
                  </span>
                  <span className="hidden text-slate-600 sm:inline">•</span>
                  <span className="hidden max-w-44 truncate text-slate-200 sm:inline">
                    {currentChapter.shortTitle}
                  </span>
                  <LayoutGridIcon className="size-3.5 text-cyan-400" aria-hidden="true" />
                </button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onNext}
                  disabled={activeSlide >= TOTAL_PRESENTATION_SLIDES}
                  className="h-7 cursor-pointer border-cyan-500/25 bg-[#060d19] px-2 text-xs transition-all hover:border-cyan-400/65 hover:bg-cyan-500/10 active:scale-[0.97] disabled:cursor-not-allowed"
                  aria-label="Slide berikutnya"
                  title="Slide Berikutnya (→)"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRightIcon className="size-3.5" aria-hidden="true" />
                </Button>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onToggleMotion}
                  className={cn(
                    "h-7 cursor-pointer px-2 text-[11px]",
                    motionPaused
                      ? "border border-amber-400/35 bg-amber-500/10 text-amber-300"
                      : "text-slate-300 hover:text-cyan-200",
                  )}
                  aria-label={motionPaused ? "Putar animasi latar (P)" : "Jeda animasi latar (P)"}
                  title={motionPaused ? "Putar Gerak (P)" : "Jeda Gerak (P)"}
                >
                  {motionPaused ? (
                    <PlayIcon className="size-3.5" aria-hidden="true" />
                  ) : (
                    <PauseIcon className="size-3.5" aria-hidden="true" />
                  )}
                  <span className="ml-1 hidden md:inline">{motionPaused ? "Putar" : "Jeda"}</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onToggleFullscreen}
                  className="h-7 cursor-pointer px-2 text-[11px] text-slate-300 hover:text-cyan-200"
                  aria-label={isFullscreen ? "Keluar layar penuh" : "Masuk layar penuh"}
                  title="Toggle Layar Penuh (F)"
                >
                  {isFullscreen ? (
                    <Minimize2Icon className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Maximize2Icon className="size-3.5" aria-hidden="true" />
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onExitDeck}
                  className="h-7 cursor-pointer px-2 text-[11px] text-slate-300 hover:text-cyan-200"
                  title="Keluar ke Mode Scroll (D)"
                >
                  Scroll (D)
                </Button>
              </div>
            </div>
          </div>
        </footer>
      ) : null}

      {/* 5-Slide Visual Overview Grid Dialog (Works in BOTH Scroll & Deck Modes) */}
      <dialog
        ref={dialogRef}
        className="erzysh-native-dialog no-print"
        aria-labelledby="quick-jump-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          onToggleJump(false);
        }}
        onClose={() => onToggleJump(false)}
        onClick={handleBackdropClick}
      >
        <div
          className={cn(
            glassPanelClass,
            "w-[min(94vw,56rem)] border-cyan-400/30 bg-[#060f1e]/96 p-4 shadow-2xl sm:p-5",
          )}
        >
          <div className="flex items-center justify-between border-b border-cyan-500/15 pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-400">
                IKHTISAR {TOTAL_PRESENTATION_SLIDES} SLIDE (G) · MODE{" "}
                {viewMode === "deck" ? "SLIDE DECK" : "SMOOTH SCROLL"}
              </p>
              <h2 id="quick-jump-dialog-title" className="text-sm font-bold text-slate-100">
                Pilih Bab / Slide Presentasi erzysh-IBDS
              </h2>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onToggleJump(false)}
              aria-label="Tutup ikhtisar slide"
              className="cursor-pointer"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <ol className="mt-3.5 grid max-h-[68dvh] gap-2.5 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {PRESENTATION_CHAPTERS.map((chapter) => {
              const isCurrent = chapter.slideNumber === activeSlide;
              return (
                <li key={chapter.id}>
                  <button
                    type="button"
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => {
                      onSelectSlide(chapter.slideNumber);
                      onToggleJump(false);
                    }}
                    className={cn(
                      "erzysh-interactive-card flex h-full w-full flex-col justify-between gap-2 rounded-lg border p-3 text-left focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                      isCurrent
                        ? "border-cyan-400/70 bg-cyan-500/15 text-cyan-100 ring-1 ring-cyan-400/30"
                        : "border-cyan-500/15 bg-[#060d19]/85 text-slate-300",
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums",
                            isCurrent
                              ? "bg-cyan-400 text-slate-950"
                              : "bg-cyan-500/15 text-cyan-300",
                          )}
                        >
                          SLIDE {chapter.code}
                        </span>
                        {chapter.focusBadge ? (
                          <span className="truncate font-mono text-[9px] text-slate-400">
                            {chapter.focusBadge}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2 text-xs font-bold text-slate-100">
                        {chapter.shortTitle} <span className="text-cyan-400/80">▸</span>
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-400">
                        {chapter.subtitle}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </dialog>
    </>
  );
}
