"use client";

import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  type ChartConfiguration,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  RadarController,
  RadialLinearScale,
  Tooltip,
} from "chart.js";
import type { ReactElement } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

import { CIVEC_ARCH_PARAMETRIC_MODELS } from "@/data/presentation/civec-case-study";
import { evaluateValidationCard } from "@/lib/presentation/validation-metrics";
import { cn } from "@/lib/utils";
import type { QualityAttributeItem, ValidationCaseCard } from "@/types/presentation-types";

Chart.register(
  BarController,
  LineController,
  RadarController,
  BarElement,
  LineElement,
  PointElement,
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  Filler,
  Tooltip,
  Legend,
);

export type QualityAttributeCard = QualityAttributeItem;

function useReducedMotionFlag(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (): void => setReduced(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);
  return reduced;
}

/* ============================================================================
 * 1. ParametricArchChart — Steel Arch Rise Optimization (Model 1–4)
 * ============================================================================ */

export interface ParametricArchChartProps {
  readonly className?: string;
}

export function ParametricArchChart({ className }: ParametricArchChartProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);
  const reducedMotion = useReducedMotionFlag();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    chartRef.current?.destroy();

    const labels = CIVEC_ARCH_PARAMETRIC_MODELS.map((m) =>
      m.isSelected
        ? `Model 4 ★ (f=${m.archRiseM}m)`
        : `Model ${m.archRiseM - 16} (f=${m.archRiseM}m)`,
    );
    const deflections = CIVEC_ARCH_PARAMETRIC_MODELS.map((m) => m.maxDeflectionCm);
    const limits = CIVEC_ARCH_PARAMETRIC_MODELS.map((m) => m.deflectionLimitCm);
    const weights = CIVEC_ARCH_PARAMETRIC_MODELS.map((m) => m.totalSteelWeightTon);

    const config: ChartConfiguration = {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            type: "bar",
            label: "Lendutan Maksimum δ (cm)",
            data: deflections,
            yAxisID: "yDefl",
            backgroundColor: CIVEC_ARCH_PARAMETRIC_MODELS.map((m) =>
              m.isSelected ? "rgba(16, 185, 129, 0.78)" : "rgba(56, 189, 248, 0.48)",
            ),
            borderColor: CIVEC_ARCH_PARAMETRIC_MODELS.map((m) =>
              m.isSelected ? "#34d399" : "#38bdf8",
            ),
            borderWidth: 1.5,
            borderRadius: 6,
            barPercentage: 0.56,
          },
          {
            type: "line",
            label: "Batas Izin L/800 (12,5 cm)",
            data: limits,
            yAxisID: "yDefl",
            borderColor: "#f59e0b",
            borderDash: [6, 4],
            borderWidth: 2,
            pointRadius: 0,
            fill: false,
          },
          {
            type: "line",
            label: "Berat Baja Total (ton)",
            data: weights,
            yAxisID: "yWeight",
            borderColor: "#a78bfa",
            backgroundColor: "rgba(167, 139, 250, 0.18)",
            borderWidth: 2.2,
            pointRadius: 4,
            pointBackgroundColor: "#c4b5fd",
            tension: 0.25,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reducedMotion ? false : { duration: 650, easing: "easeOutQuart" },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: "#cbd5e1",
              boxWidth: 12,
              font: { size: 11, family: "ui-monospace, monospace" },
            },
          },
          tooltip: {
            backgroundColor: "rgba(5, 11, 22, 0.95)",
            borderColor: "rgba(34, 211, 238, 0.4)",
            borderWidth: 1,
            titleColor: "#f8fafc",
            bodyColor: "#cbd5e1",
            padding: 10,
          },
        },
        scales: {
          x: {
            ticks: { color: "#cbd5e1", font: { size: 10, family: "ui-monospace, monospace" } },
            grid: { color: "rgba(30, 41, 59, 0.45)" },
          },
          yDefl: {
            type: "linear",
            position: "left",
            min: 0,
            max: 14,
            title: {
              display: true,
              text: "Lendutan δ (cm)",
              color: "#67e8f9",
              font: { size: 10, family: "ui-monospace, monospace" },
            },
            ticks: { color: "#94a3b8", font: { size: 10 } },
            grid: { color: "rgba(30, 41, 59, 0.45)" },
          },
          yWeight: {
            type: "linear",
            position: "right",
            min: 1080,
            max: 1120,
            title: {
              display: true,
              text: "Berat Baja (ton)",
              color: "#c4b5fd",
              font: { size: 10, family: "ui-monospace, monospace" },
            },
            ticks: { color: "#c4b5fd", font: { size: 10 } },
            grid: { drawOnChartArea: false },
          },
        },
      },
    };

    chartRef.current = new Chart(canvas, config);

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [reducedMotion]);

  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border border-cyan-500/20 bg-[#060f1e]/90 p-3.5 backdrop-blur-md",
        className,
      )}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
            PARAMETRIK BUSUR (SAP2000 v22.2.0)
          </p>
          <h4 className="text-xs font-bold text-slate-100 sm:text-sm">
            Optimasi Tinggi Busur Model 1–4 (H = 17–20 m)
          </h4>
        </div>
        <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
          Model 4 TERPILIH · 7,03 cm
        </span>
      </div>
      <div className="relative h-[200px] w-full shrink-0 sm:h-[220px]">
        <canvas
          ref={canvasRef}
          aria-label="Grafik optimasi tinggi busur Model 1 sampai Model 4 Jembatan Pelengkung Baja"
        />
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. ValidationErrorChart — IBDS vs SAP2000 vs Excel Manual Accuracy
 * ============================================================================ */

export interface ValidationErrorChartProps {
  readonly cards: readonly ValidationCaseCard[];
  readonly className?: string;
}

export function ValidationErrorChart({
  cards,
  className,
}: ValidationErrorChartProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);
  const reducedMotion = useReducedMotionFlag();

  const evaluatedCards = useMemo(() => cards.map(evaluateValidationCard), [cards]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || evaluatedCards.length === 0) return;

    chartRef.current?.destroy();

    const labels = evaluatedCards.map((item) =>
      item.card.maturityStatus === "beta" ? `${item.card.code} [BETA]` : item.card.code,
    );
    const sapErrors = evaluatedCards.map((item) =>
      item.meanSap2000ErrorPercent !== null ? Number(item.meanSap2000ErrorPercent.toFixed(4)) : 0,
    );
    const excelErrors = evaluatedCards.map((item) =>
      item.meanExcelErrorPercent !== null ? Number(item.meanExcelErrorPercent.toFixed(4)) : 0,
    );
    const maxErrors = evaluatedCards.map((item) =>
      item.maxErrorPercent !== null ? Number(item.maxErrorPercent.toFixed(4)) : 0,
    );

    const maxScale = Math.max(0.6, ...maxErrors, ...sapErrors, ...excelErrors);

    const config: ChartConfiguration<"bar"> = {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Rata-Rata Galat vs SAP2000 (%)",
            data: sapErrors,
            backgroundColor: "rgba(56, 189, 248, 0.72)",
            borderColor: "#38bdf8",
            borderWidth: 1,
            borderRadius: 4,
          },
          {
            label: "Rata-Rata Galat vs Excel Manual (%)",
            data: excelErrors,
            backgroundColor: "rgba(16, 185, 129, 0.72)",
            borderColor: "#34d399",
            borderWidth: 1,
            borderRadius: 4,
          },
          {
            label: "Galat Maksimum Teramati (%)",
            data: maxErrors,
            backgroundColor: "rgba(245, 158, 11, 0.62)",
            borderColor: "#fbbf24",
            borderWidth: 1,
            borderRadius: 4,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        animation: reducedMotion ? false : { duration: 600, easing: "easeOutQuart" },
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: "#cbd5e1",
              boxWidth: 11,
              font: { size: 10, family: "ui-monospace, monospace" },
            },
          },
          tooltip: {
            backgroundColor: "rgba(5, 11, 22, 0.96)",
            borderColor: "rgba(34, 211, 238, 0.35)",
            borderWidth: 1,
            titleColor: "#f8fafc",
            bodyColor: "#cbd5e1",
            callbacks: {
              label: (ctx) => {
                const val = typeof ctx.parsed.x === "number" ? ctx.parsed.x : 0;
                return ` ${ctx.dataset.label ?? ""}: ${val.toFixed(4)}%`;
              },
            },
          },
        },
        scales: {
          x: {
            min: 0,
            suggestedMax: Number((maxScale * 1.15).toFixed(2)),
            title: {
              display: true,
              text: "Galat Relatif (%) — Batas Toleransi SNI ≤ 0,5%–1,0%",
              color: "#94a3b8",
              font: { size: 10, family: "ui-monospace, monospace" },
            },
            ticks: {
              color: "#94a3b8",
              font: { size: 10 },
              callback: (v) => `${v}%`,
            },
            grid: { color: "rgba(30, 41, 59, 0.45)" },
          },
          y: {
            ticks: { color: "#e2e8f0", font: { size: 11, family: "ui-monospace, monospace" } },
            grid: { color: "rgba(30, 41, 59, 0.35)" },
          },
        },
      },
    };

    chartRef.current = new Chart(canvas, config);

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [evaluatedCards, reducedMotion]);

  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border border-cyan-500/20 bg-[#060f1e]/90 p-3.5 backdrop-blur-md",
        className,
      )}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
            AKURASI 3-ARAH (IBDS vs SAP2000 vs EXCEL)
          </p>
          <h4 className="text-xs font-bold text-slate-100 sm:text-sm">
            Distribusi Galat Relatif (% Δ)
          </h4>
        </div>
        <div className="flex flex-wrap gap-1">
          {evaluatedCards.slice(0, 4).map((item) => (
            <span
              key={item.card.id}
              className="rounded border border-emerald-400/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[9px] text-emerald-200 tabular-nums"
            >
              {item.card.code}: Δ{" "}
              {item.maxErrorPercent !== null ? `${item.maxErrorPercent.toFixed(2)}%` : "0,00%"}
            </span>
          ))}
        </div>
      </div>

      <div className="relative h-[200px] w-full shrink-0 sm:h-[220px]">
        <canvas
          ref={canvasRef}
          aria-label="Grafik perbandingan galat relatif IBDS terhadap SAP2000 dan Excel Manual"
        />
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. QualityRadarChart — 6-Axis Interactive System Quality Radar
 * ============================================================================ */

export interface QualityRadarChartProps {
  readonly attributes: readonly QualityAttributeItem[];
  readonly activeKey?: string;
  readonly onSelectKey?: (key: string) => void;
  readonly className?: string;
}

export function QualityRadarChart({
  attributes,
  activeKey,
  onSelectKey,
  className,
}: QualityRadarChartProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);
  const reducedMotion = useReducedMotionFlag();
  const onSelectRef = useRef(onSelectKey);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelectKey;
  }, [onSelectKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || attributes.length === 0) return;

    chartRef.current?.destroy();

    const labels = attributes.map((attr) => (attr.isHighlighted ? `${attr.title} ★` : attr.title));
    const scores = attributes.map((attr) => attr.maturityScore);
    const pointBg = attributes.map((attr) => {
      if (attr.key === activeKey) return "#22d3ee";
      if (attr.isHighlighted) return "#10b981";
      return "#38bdf8";
    });
    const pointRadii = attributes.map((attr) => (attr.key === activeKey ? 7 : 4.5));

    const config: ChartConfiguration<"radar"> = {
      type: "radar",
      data: {
        labels,
        datasets: [
          {
            label: "Skor Kematangan Arsitektur (%)",
            data: scores,
            backgroundColor: "rgba(34, 211, 238, 0.18)",
            borderColor: "#22d3ee",
            borderWidth: 2.2,
            pointBackgroundColor: pointBg,
            pointBorderColor: "#050a14",
            pointBorderWidth: 2,
            pointRadius: pointRadii,
            pointHoverRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reducedMotion ? false : { duration: 650, easing: "easeOutQuart" },
        onClick: (_event, elements) => {
          const hit = elements[0];
          if (!hit) return;
          const attr = attributes[hit.index];
          if (attr) {
            setHasInteracted(true);
            onSelectRef.current?.(attr.key);
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "rgba(5, 11, 22, 0.96)",
            borderColor: "rgba(34, 211, 238, 0.4)",
            borderWidth: 1,
            titleColor: "#f8fafc",
            bodyColor: "#a7f3d0",
            callbacks: {
              label: (ctx) => ` Skor Kematangan: ${ctx.parsed.r}/100`,
            },
          },
        },
        scales: {
          r: {
            min: 70,
            max: 100,
            ticks: {
              stepSize: 10,
              color: "#64748b",
              backdropColor: "transparent",
              font: { size: 9, family: "ui-monospace, monospace" },
            },
            grid: { color: "rgba(56, 189, 248, 0.16)" },
            angleLines: { color: "rgba(56, 189, 248, 0.16)" },
            pointLabels: {
              color: "#e2e8f0",
              font: { size: 11, weight: 600, family: "ui-sans-serif, system-ui, sans-serif" },
            },
          },
        },
      },
    };

    chartRef.current = new Chart(canvas, config);

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [activeKey, attributes, reducedMotion]);

  return (
    <div
      className={cn(
        "flex h-auto w-full flex-col gap-2.5 overflow-hidden rounded-xl border border-cyan-500/20 bg-[#060f1e]/90 p-3.5 backdrop-blur-md",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
          RADAR 6 PILAR KUALITAS
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-[#050c18]/85 px-2.5 py-0.5 font-mono text-[9px] font-semibold text-cyan-200 transition-opacity duration-500",
            hasInteracted ? "opacity-45" : "opacity-95",
          )}
        >
          <span aria-hidden="true">👆</span>
          <span>Klik Titik / Pilar</span>
        </span>
      </div>

      <div className="relative h-[220px] w-full shrink-0 sm:h-[245px]">
        <canvas
          ref={canvasRef}
          className="cursor-pointer"
          aria-label="Radar interaktif 6 atribut kualitas sistem erzysh-IBDS"
        />
      </div>

      {/* Keyboard-accessible pillar selector strip synced with radar — never overflows */}
      <div className="flex shrink-0 flex-wrap justify-center gap-1.5 pt-0.5">
        {attributes.map((attr) => {
          const isActive = attr.key === activeKey;
          return (
            <button
              key={attr.key}
              type="button"
              onClick={() => {
                setHasInteracted(true);
                onSelectKey?.(attr.key);
              }}
              className={cn(
                "cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.97]",
                isActive
                  ? "border-cyan-400/75 bg-cyan-500/20 text-cyan-100 shadow-[0_0_16px_-4px_rgba(34,211,238,0.5)]"
                  : attr.isHighlighted
                    ? "border-emerald-400/40 bg-emerald-500/12 text-emerald-200 hover:-translate-y-0.5 hover:border-emerald-400/70"
                    : "border-cyan-500/20 bg-[#050b16] text-slate-400 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:text-cyan-100",
              )}
            >
              {attr.title} ({attr.maturityScore})
            </button>
          );
        })}
      </div>
    </div>
  );
}
