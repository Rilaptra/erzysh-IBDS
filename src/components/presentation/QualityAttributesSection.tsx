"use client";

import {
  CpuIcon,
  LayersIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  WrenchIcon,
} from "lucide-react";
import dynamic from "next/dynamic";
import type { ComponentType, ReactElement } from "react";
import { useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Badge } from "@/components/ui/badge";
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
      <div className="flex h-[280px] w-full items-center justify-center rounded-lg border border-cyan-500/15 bg-[#050b16]/80 font-mono text-[11px] text-cyan-300/80">
        Memuat Grafik Radar 6 Pilar Kualitas...
      </div>
    ),
  },
);

export interface QualityAttributesSectionProps {
  readonly items?: readonly QualityAttributeItem[];
  readonly isMobileLite?: boolean;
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
  className,
}: QualityAttributesSectionProps): ReactElement {
  const attributes = items.length > 0 ? items : QUALITY_ATTRIBUTES;
  const [selectedKey, setSelectedKey] = useState<QualityAttributeKey>("simplicity");

  const activeItem = attributes.find((item) => item.key === selectedKey) ?? attributes[0]!;
  const simplicityItem = attributes.find((item) => item.key === "simplicity" || item.isHighlighted);
  const otherItems = attributes.filter((item) => item.key !== simplicityItem?.key);

  const handleSelectKey = (key: string): void => {
    if (isQualityAttributeKey(key)) {
      setSelectedKey(key);
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      <div className="grid gap-4 lg:grid-cols-[0.92fr_1.08fr]">
        <div className={cn(glassPanelClass, "flex flex-col justify-between p-4")}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
              RADAR 6 PILAR KUALITAS SISTEM
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              {isMobileLite ? "Skor Kematangan" : "Klik titik radar / kartu"}
            </span>
          </div>

          {isMobileLite ? (
            <div className="space-y-2.5 py-2">
              {attributes.map((attr) => {
                const isSelected = attr.key === selectedKey;
                return (
                  <button
                    key={attr.key}
                    type="button"
                    onClick={() => setSelectedKey(attr.key)}
                    aria-pressed={isSelected}
                    className={cn(
                      "w-full rounded-md border p-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                      isSelected
                        ? "border-cyan-400/60 bg-cyan-500/12"
                        : "border-cyan-500/15 bg-[#060d19]/75",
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
            <div className="my-auto py-1">
              <div className="no-print">
                <QualityRadarChart
                  attributes={attributes}
                  activeKey={selectedKey}
                  onSelectKey={handleSelectKey}
                  className="h-[285px] w-full"
                />
              </div>
              <div className="print-only space-y-1.5 text-xs">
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

          <p className="mt-2 border-t border-cyan-500/10 pt-2 text-[11px] text-slate-400">
            Aktif:{" "}
            <strong className="text-cyan-200">
              {activeItem.title} ({activeItem.maturityScore}/100)
            </strong>{" "}
            — {activeItem.tagline}
          </p>
        </div>

        {/* Highlighted Simplicity Pillar + Active Detail */}
        {simplicityItem ? (
          <button
            type="button"
            onClick={() => setSelectedKey(simplicityItem.key)}
            aria-pressed={selectedKey === simplicityItem.key}
            className={cn(
              glassPanelClass,
              "relative flex flex-col justify-between overflow-hidden border-cyan-400/45 bg-linear-to-br from-[#0b1b30]/95 via-[#0a1322]/90 to-[#161030]/90 p-5 text-left shadow-cyan-500/15 transition-all hover:border-cyan-300/70 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
              selectedKey === simplicityItem.key ? "ring-1 ring-cyan-400/55" : "",
            )}
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SparklesIcon className="size-4 text-cyan-300" aria-hidden="true" />
                  <Badge className="bg-linear-to-r from-cyan-400 to-violet-400 text-[10px] font-bold text-slate-950">
                    SOROTAN UTAMA ★
                  </Badge>
                </div>
                <span className="font-mono text-xs font-bold text-cyan-300 tabular-nums">
                  {simplicityItem.maturityScore}/100
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  {simplicityItem.title} — {simplicityItem.tagline}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {simplicityItem.summary}
                </p>
              </div>

              <ul className="space-y-2 pt-1">
                {simplicityItem.evidencePoints.map((ev) => (
                  <li
                    key={ev.label}
                    className="rounded-md border border-cyan-400/20 bg-[#060d19]/80 p-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold text-cyan-200">{ev.label}</span>
                      <code className="rounded bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                        {ev.fileRef}
                      </code>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300/90">
                      {ev.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </button>
        ) : null}
      </div>

      {/* Other 5 Quality Pillars — Keyboard-Accessible Buttons */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        {otherItems.map((item) => {
          const Icon = KEY_ICONS[item.key];
          const isSelected = item.key === selectedKey;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSelectedKey(item.key)}
              aria-pressed={isSelected}
              className={cn(
                glassPanelClass,
                "flex flex-col justify-between p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/45 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                isSelected ? "border-cyan-400/60 bg-cyan-500/10 ring-1 ring-cyan-400/35" : "",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <Icon className="size-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
                    <h3 className="text-xs font-bold text-slate-100">{item.title}</h3>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-cyan-300 tabular-nums">
                    {item.maturityScore}%
                  </span>
                </div>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-cyan-400 via-sky-400 to-violet-400"
                    style={{ width: `${item.maturityScore}%` }}
                  />
                </div>

                <p className="mt-2 text-[11px] leading-relaxed text-slate-300/90">{item.summary}</p>
              </div>

              <ul className="mt-2.5 space-y-1 border-t border-cyan-500/10 pt-2">
                {item.evidencePoints.slice(0, 2).map((ev) => (
                  <li key={ev.label} className="truncate font-mono text-[10px] text-cyan-300/85">
                    • {ev.fileRef}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default QualityAttributesSection;
