"use client";

import gsap from "gsap";
import {
  ArrowUpRightIcon,
  CpuIcon,
  LayersIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  WrenchIcon,
  XIcon,
} from "lucide-react";
import dynamic from "next/dynamic";
import type { ComponentType, MouseEvent, ReactElement } from "react";
import { useEffect, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { TargetUsersSection } from "@/components/presentation/TargetUsersSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QUALITY_ATTRIBUTES } from "@/data/presentation/quality-attributes";
import { cn } from "@/lib/utils";
import type { QualityAttributeItem, QualityAttributeKey } from "@/types/presentation-types";

const QualityRadarChart = dynamic(
  () =>
    import("@/components/presentation/visuals/ValidationChartCanvas").then(
      (mod) => mod.QualityRadarChart,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[280px] w-full items-center justify-center rounded-xl border border-cyan-500/20 bg-[#050b16]/85 font-mono text-[11px] text-cyan-300/80">
        Memuat Grafik Radar 6 Pilar Kualitas...
      </div>
    ),
  },
);

export interface QualityAttributesSectionProps {
  readonly items?: readonly QualityAttributeItem[];
  readonly isMobileLite?: boolean;
  readonly motionPaused?: boolean;
  readonly isDeckSingleStage?: boolean;
  readonly onNavigateToSlide?: (slideNumber: number) => void;
  readonly onStartDeckMode?: (slideNumber?: number) => void;
  readonly className?: string;
}

const KEY_ICONS: Readonly<Record<QualityAttributeKey, ComponentType<{ className?: string }>>> = {
  simplicity: SparklesIcon,
  sustainability: CpuIcon,
  scalability: SlidersHorizontalIcon,
  modularity: LayersIcon,
  flexibility: ShieldCheckIcon,
  maintainability: WrenchIcon,
};

function isQualityAttributeKey(value: string): value is QualityAttributeKey {
  return (
    value === "sustainability" ||
    value === "scalability" ||
    value === "modularity" ||
    value === "flexibility" ||
    value === "simplicity" ||
    value === "maintainability"
  );
}

export function QualityAttributesSection({
  items = QUALITY_ATTRIBUTES,
  isMobileLite = false,
  motionPaused = false,
  isDeckSingleStage = false,
  onNavigateToSlide,
  onStartDeckMode,
  className,
}: QualityAttributesSectionProps): ReactElement {
  const attributes = items.length > 0 ? items : QUALITY_ATTRIBUTES;
  const [selectedKey, setSelectedKey] = useState<QualityAttributeKey>("simplicity");
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const activeCardRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const activeItem = attributes.find((item) => item.key === selectedKey) ?? attributes[0]!;
  const ActiveIcon = KEY_ICONS[activeItem.key];

  // Smooth GSAP entrance on active pillar change
  useEffect(() => {
    const card = activeCardRef.current;
    if (!card || motionPaused || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        card,
        { opacity: 0.35, y: 10 },
        { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", clearProps: "transform,opacity" },
      );
    }, card);

    return () => ctx.revert();
  }, [motionPaused, selectedKey]);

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

  const handleSelectKey = (key: string): void => {
    if (isQualityAttributeKey(key)) {
      setSelectedKey(key);
    }
  };

  return (
    <div className={cn("w-full space-y-3.5", className)}>
      {/* Top Headline Row */}
      <div data-slide-anim className="flex flex-wrap items-end justify-between gap-2.5">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-[1.75rem]">
            6 Pilar Kualitas &amp;{" "}
            <span className="bg-linear-to-r from-cyan-300 to-violet-400 bg-clip-text text-transparent">
              5 Persona Pengguna
            </span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-300/85">
            Klik titik radar untuk inspeksi kualitas arsitektur — sorotan utama pada Simplicity.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsDetailOpen(true)}
          className="erzysh-interactive-card no-print h-8 border-cyan-400/45 bg-cyan-500/12 px-3 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
        >
          <span>Detail Persona &amp; Arsitektur</span>
          <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
        </Button>
      </div>

      {/* 1-Viewport 50/50 Split: Unobstructed Radar Left + Active Pillar & 5 Persona Chips Right */}
      <div className="grid items-stretch gap-4 lg:grid-cols-2 lg:gap-5">
        {/* LEFT: Clean Unobstructed QualityRadarChart (NO h-[285px], NO double-box border!) */}
        <div data-slide-anim className="flex flex-col justify-center">
          {isMobileLite ? (
            <div className={cn(glassPanelClass, "space-y-2 p-4")}>
              <div className="mb-1 flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                  6 PILAR KUALITAS SISTEM
                </span>
                <span className="font-mono text-[10px] text-slate-400">Klik Pilar</span>
              </div>
              {attributes.map((attr) => {
                const isSelected = attr.key === selectedKey;
                return (
                  <button
                    key={attr.key}
                    type="button"
                    onClick={() => setSelectedKey(attr.key)}
                    aria-pressed={isSelected}
                    className={cn(
                      "erzysh-interactive-card w-full rounded-md border p-2 text-left focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                      isSelected
                        ? "border-cyan-400/70 bg-cyan-500/15"
                        : "border-cyan-500/15 bg-[#060d19]/80",
                    )}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-100">
                        {attr.title}
                        {attr.isHighlighted ? " ★" : ""}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-cyan-300 tabular-nums">
                        {attr.maturityScore}/100
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-cyan-400 via-sky-400 to-violet-400"
                        style={{ width: `${attr.maturityScore}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="relative">
              <div className="no-print">
                <QualityRadarChart
                  attributes={attributes}
                  activeKey={selectedKey}
                  onSelectKey={handleSelectKey}
                  className="w-full"
                />
              </div>
              <div className="print-only space-y-1.5 rounded-lg border border-slate-300 p-3 text-xs">
                {attributes.map((attr) => (
                  <div key={attr.key} className="flex justify-between font-mono">
                    <span>
                      {attr.title}
                      {attr.isHighlighted ? " ★" : ""}
                    </span>
                    <span>{attr.maturityScore}/100</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Active Pillar Display Card + Compact 5 Target Pengguna Interactive Chips */}
        <div
          data-slide-anim
          className={cn(
            glassPanelClass,
            "flex flex-col justify-between gap-4 border-cyan-400/35 bg-linear-to-br from-[#0b1b30]/92 via-[#0a1322]/90 to-[#140e29]/90 p-4 sm:p-5",
          )}
        >
          {/* Active Pillar Spotlight */}
          <div ref={activeCardRef} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ActiveIcon className="size-4 text-cyan-300" aria-hidden="true" />
                <Badge
                  className={cn(
                    "font-mono text-[10px] font-bold",
                    activeItem.isHighlighted
                      ? "bg-linear-to-r from-cyan-400 to-violet-400 text-slate-950"
                      : "border border-cyan-400/40 bg-cyan-500/15 text-cyan-200",
                  )}
                >
                  {activeItem.isHighlighted ? "SOROTAN UTAMA ★" : "PILAR KUALITAS AKTIF"}
                </Badge>
              </div>
              <span className="font-mono text-lg font-extrabold text-cyan-300 tabular-nums">
                {activeItem.maturityScore}/100
              </span>
            </div>

            <div>
              <h4 className="text-lg font-extrabold tracking-tight text-white">
                {activeItem.title}
                {activeItem.isHighlighted ? " ★" : ""} — {activeItem.tagline}
              </h4>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                {activeItem.summary}
              </p>
            </div>

            {/* 2 Crisp 1-Line Proof Bullets */}
            <ul className="space-y-2">
              {activeItem.evidencePoints.slice(0, 2).map((ev) => (
                <li
                  key={ev.label}
                  className="rounded-lg border border-cyan-400/20 bg-[#060d19]/85 px-3 py-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-cyan-200">{ev.label}</span>
                    <code className="rounded bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[9px] text-cyan-300">
                      {ev.fileRef}
                    </code>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-300/90">{ev.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom Compact 5 Target Pengguna Chips */}
          <div className="border-t border-cyan-500/18 pt-3">
            <p className="mb-2 font-mono text-[10px] font-bold tracking-wider text-cyan-300">
              5 TARGET PENGGUNA (KLIK PERAN)
            </p>
            <TargetUsersSection
              compact
              onNavigateToSlide={onNavigateToSlide}
              onStartDeckMode={onStartDeckMode}
            />
          </div>
        </div>
      </div>

      {/* Native <dialog> Modal: Full 6 Quality Pillars & All 5 Personas */}
      <dialog
        ref={dialogRef}
        aria-labelledby="quality-detail-dialog-title"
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
            "w-[min(94vw,64rem)] border-cyan-400/30 bg-[#060f1e]/97 p-4 shadow-2xl sm:p-6",
          )}
        >
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                DETAIL TEKNIS SLIDE 10 · ARSITEKTUR KUALITAS &amp; PERSONA
              </p>
              <h3 id="quality-detail-dialog-title" className="text-base font-bold text-white">
                6 Pilar Kualitas Sistem &amp; 5 Skenario Target Pengguna
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsDetailOpen(false)}
              aria-label="Tutup detail persona dan kualitas"
              className="cursor-pointer"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-4 max-h-[72dvh] space-y-5 overflow-y-auto pr-1">
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {attributes.map((item) => {
                const Icon = KEY_ICONS[item.key];
                return (
                  <article
                    key={item.key}
                    className="rounded-lg border border-cyan-500/20 bg-[#060d19]/85 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                        <Icon className="size-3.5 text-cyan-400" aria-hidden="true" />
                        {item.title}
                        {item.isHighlighted ? " ★" : ""}
                      </span>
                      <span className="font-mono text-xs font-bold text-cyan-300 tabular-nums">
                        {item.maturityScore}/100
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                      {item.summary}
                    </p>
                    <ul className="mt-2 space-y-1 border-t border-cyan-500/12 pt-2">
                      {item.evidencePoints.map((ev) => (
                        <li key={ev.label} className="truncate font-mono text-[10px] text-cyan-300">
                          • {ev.fileRef}
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>

            {isDeckSingleStage ? (
              <div className="border-t border-cyan-500/15 pt-4">
                <p className="mb-3 font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                  5 PERSONA TARGET PENGGUNA LENGKAP
                </p>
                <TargetUsersSection
                  onNavigateToSlide={(slide) => {
                    setIsDetailOpen(false);
                    onNavigateToSlide?.(slide);
                  }}
                  onStartDeckMode={(slide) => {
                    setIsDetailOpen(false);
                    onStartDeckMode?.(slide);
                  }}
                />
              </div>
            ) : null}
          </div>
        </div>
      </dialog>
    </div>
  );
}

export default QualityAttributesSection;
