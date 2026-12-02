"use client";

import {
  ArrowLeftIcon,
  LayoutGridIcon,
  Maximize2Icon,
  MenuIcon,
  Minimize2Icon,
  PauseIcon,
  PlayIcon,
  PrinterIcon,
  RulerIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { type ReactElement, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Button } from "@/components/ui/button";
import { APP_VERSION } from "@/config/version";
import { PRESENTATION_CHAPTERS, TOTAL_PRESENTATION_SLIDES } from "@/data/presentation/chapters";
import { cn } from "@/lib/utils";
import type { PresentationViewMode } from "@/types/presentation-types";

export interface PresentationHeaderProps {
  readonly viewMode: PresentationViewMode;
  readonly activeSlide: number;
  readonly isFullscreen: boolean;
  readonly motionPaused: boolean;
  readonly isMobileLite: boolean;
  readonly onChangeViewMode: (mode: PresentationViewMode) => void;
  readonly onJumpToSlide: (slideNumber: number) => void;
  readonly onToggleMotion: () => void;
  readonly onOpenOverview: () => void;
  readonly onToggleFullscreen: () => void;
  readonly onPrint: () => void;
  readonly onOpenShortcuts: () => void;
}

export function PresentationHeader({
  viewMode,
  activeSlide,
  isFullscreen,
  motionPaused,
  isMobileLite,
  onChangeViewMode,
  onJumpToSlide,
  onToggleMotion,
  onOpenOverview,
  onToggleFullscreen,
  onPrint,
  onOpenShortcuts,
}: PresentationHeaderProps): ReactElement {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isDeck = viewMode === "deck";

  return (
    <header
      className={cn(
        "no-print z-40 shrink-0",
        isDeck ? "px-3 pt-1.5 sm:px-6 sm:pt-2" : "sticky top-0 px-3 pt-2.5 sm:px-6 sm:pt-3",
      )}
    >
      <nav
        aria-label="Navigasi presentasi"
        className={cn(
          glassPanelClass,
          "mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3",
          isDeck ? "py-1" : "py-1.5",
        )}
      >
        <div className="flex items-center gap-2">
          <Link
            href="/"
            prefetch={false}
            className="flex cursor-pointer items-center gap-1.5 text-xs font-bold tracking-wider text-slate-100 transition-colors hover:text-cyan-200"
          >
            <RulerIcon className="size-4 text-cyan-400" aria-hidden="true" />
            <span>IBDS</span>
            <span className="hidden font-mono text-[10px] font-medium text-slate-400 sm:inline">
              v{APP_VERSION}
            </span>
          </Link>
          <span className="hidden text-slate-600 md:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden items-center gap-1 rounded border border-cyan-400/35 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-200 md:inline-flex">
            <ShieldCheckIcon className="size-3 text-cyan-300" aria-hidden="true" />
            <span>SNI 1729:2020</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <label className="sr-only" htmlFor="mobile-chapter-select">
            Pilih bab presentasi
          </label>
          <select
            id="mobile-chapter-select"
            value={activeSlide}
            onChange={(e) => onJumpToSlide(Number(e.target.value))}
            className="h-7 max-w-40 cursor-pointer rounded-md border border-cyan-500/25 bg-[#060d19] px-2 text-[11px] text-slate-200 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none xl:hidden"
          >
            {PRESENTATION_CHAPTERS.map((chapter) => (
              <option key={chapter.id} value={chapter.slideNumber}>
                {chapter.code}. {chapter.shortTitle}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Mode tampilan presentasi"
            className="flex items-center rounded-md border border-cyan-500/20 bg-[#060d19]/90 p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeViewMode("scroll")}
              aria-pressed={viewMode === "scroll"}
              className={cn(
                "cursor-pointer rounded px-2 py-0.5 text-[11px] font-medium transition-all active:scale-[0.97]",
                viewMode === "scroll"
                  ? "bg-cyan-500/20 text-cyan-200"
                  : "text-slate-400 hover:text-slate-200",
              )}
            >
              Scroll
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode("deck")}
              aria-pressed={viewMode === "deck"}
              className={cn(
                "cursor-pointer rounded px-2 py-0.5 text-[11px] font-medium transition-all active:scale-[0.97]",
                viewMode === "deck"
                  ? "bg-cyan-500/20 text-cyan-200"
                  : "text-slate-400 hover:text-slate-200",
              )}
            >
              Slide Deck
            </button>
          </div>

          {/* Global Motion Pause/Play — WCAG 2.2.2 */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onToggleMotion}
            aria-label={
              motionPaused ? "Putar animasi latar & 3D (P)" : "Jeda semua animasi latar & 3D (P)"
            }
            title={motionPaused ? "Putar Gerak (P)" : "Jeda Gerak (P)"}
            className={cn(
              "hidden h-7 cursor-pointer px-2 text-[11px] md:inline-flex",
              motionPaused
                ? "border border-amber-400/35 bg-amber-500/10 text-amber-200"
                : "text-slate-300 hover:text-cyan-200",
            )}
          >
            {motionPaused ? (
              <PlayIcon className="size-3.5" aria-hidden="true" />
            ) : (
              <PauseIcon className="size-3.5" aria-hidden="true" />
            )}
            <span className="ml-1 hidden lg:inline">{motionPaused ? "Putar" : "Jeda"}</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onOpenOverview}
            title={`Grid Ikhtisar ${TOTAL_PRESENTATION_SLIDES} Slide (G)`}
            aria-label={`Buka grid ikhtisar ${TOTAL_PRESENTATION_SLIDES} slide`}
            className="hidden h-7 cursor-pointer px-2 text-[11px] text-slate-300 hover:text-cyan-200 sm:inline-flex"
          >
            <LayoutGridIcon className="size-3.5" aria-hidden="true" />
            <span className="ml-1 hidden lg:inline">Slide (G)</span>
          </Button>

          {!isMobileLite ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onToggleFullscreen}
              title="Mode Slide Layar Penuh (F)"
              aria-label={isFullscreen ? "Keluar layar penuh" : "Masuk layar penuh"}
              className="hidden h-7 cursor-pointer px-2 text-[11px] text-slate-300 hover:text-cyan-200 md:inline-flex"
            >
              {isFullscreen ? (
                <Minimize2Icon className="size-3.5" aria-hidden="true" />
              ) : (
                <Maximize2Icon className="size-3.5" aria-hidden="true" />
              )}
              <span className="ml-1 hidden xl:inline">
                {isFullscreen ? "Keluar" : "Fullscreen"}
              </span>
            </Button>
          ) : null}

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onPrint}
            title={`Cetak atau Simpan PDF ${TOTAL_PRESENTATION_SLIDES} Slide (Ctrl+P)`}
            className="hidden h-7 cursor-pointer px-2 text-[11px] text-slate-300 hover:text-cyan-200 lg:inline-flex"
          >
            <PrinterIcon className="size-3.5" aria-hidden="true" />
            <span className="ml-1 hidden xl:inline">PDF</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onOpenShortcuts}
            title="Pintasan Keyboard (?)"
            aria-label="Buka panduan pintasan keyboard"
            className="hidden h-7 cursor-pointer px-2 text-[11px] text-slate-400 hover:text-cyan-200 lg:inline-flex"
          >
            <SlidersHorizontalIcon className="size-3.5" aria-hidden="true" />
          </Button>

          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden h-7 cursor-pointer px-2 text-[11px] text-slate-300 hover:text-cyan-200 xl:inline-flex"
          >
            <Link href="/" prefetch={false}>
              <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
              <span className="ml-1">Beranda</span>
            </Link>
          </Button>

          <Button
            asChild
            size="sm"
            className="h-7 cursor-pointer bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 px-2.5 text-[11px] font-bold text-slate-950 transition-all hover:brightness-110 active:scale-[0.97]"
          >
            <Link href="/simulator" prefetch={false}>
              Simulator ↗
            </Link>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Tutup menu alat presentasi" : "Buka menu alat presentasi"}
            className="h-7 cursor-pointer px-2 text-slate-300 hover:text-cyan-200 lg:hidden"
          >
            {mobileMenuOpen ? (
              <XIcon className="size-4" aria-hidden="true" />
            ) : (
              <MenuIcon className="size-4" aria-hidden="true" />
            )}
          </Button>
        </div>
      </nav>

      {mobileMenuOpen ? (
        <div
          className={cn(
            glassPanelClass,
            "mx-auto mt-2 flex max-w-7xl flex-wrap items-center gap-2 border-cyan-400/25 px-3 py-2.5 lg:hidden",
          )}
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onOpenOverview();
              setMobileMenuOpen(false);
            }}
            className="h-7 cursor-pointer border-cyan-500/25 bg-[#060d19] text-[11px] text-slate-200"
          >
            <LayoutGridIcon className="size-3.5 text-cyan-400" aria-hidden="true" />
            <span>Ikhtisar {TOTAL_PRESENTATION_SLIDES} Slide</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleMotion}
            className="h-7 cursor-pointer border-cyan-500/25 bg-[#060d19] text-[11px] text-slate-200"
          >
            {motionPaused ? (
              <PlayIcon className="size-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <PauseIcon className="size-3.5 text-amber-400" aria-hidden="true" />
            )}
            <span>{motionPaused ? "Putar Animasi" : "Jeda Animasi"}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onPrint();
              setMobileMenuOpen(false);
            }}
            className="h-7 cursor-pointer border-cyan-500/25 bg-[#060d19] text-[11px] text-slate-200"
          >
            <PrinterIcon className="size-3.5 text-cyan-400" aria-hidden="true" />
            <span>Cetak PDF</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onOpenShortcuts();
              setMobileMenuOpen(false);
            }}
            className="h-7 cursor-pointer border-cyan-500/25 bg-[#060d19] text-[11px] text-slate-200"
          >
            <SlidersHorizontalIcon className="size-3.5 text-cyan-400" aria-hidden="true" />
            <span>Pintasan</span>
          </Button>

          <Button
            asChild
            variant="ghost"
            size="sm"
            className="h-7 cursor-pointer text-[11px] text-slate-300"
          >
            <Link href="/" prefetch={false}>
              <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
              <span>Beranda</span>
            </Link>
          </Button>
        </div>
      ) : null}
    </header>
  );
}
