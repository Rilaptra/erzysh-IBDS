"use client";

import {
  CircleCheckIcon,
  CompassIcon,
  FileCodeIcon,
  FileTextIcon,
  LayersIcon,
  SparklesIcon,
} from "lucide-react";
import { type ReactElement, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface PurposeAndObjectivesSectionProps {
  readonly motionPaused?: boolean;
}

const PURPOSE_PILLARS = [
  {
    icon: CompassIcon,
    accent: "text-cyan-300",
    funcTitle: "1. Analisis Mekanika & Visualisasi Real-Time",
    mechanism:
      "Menghitung reaksi tumpuan, SFD/BMD/NFD/TFD, serta lendutan negatif (Δ < 0) seketika pada 256 stasiun saat beban, bentang, atau tumpuan diubah.",
    objectiveTitle: "Media Pembelajaran Visual Interaktif",
    objectiveDetail:
      "Membantu mahasiswa & dosen memahami perilaku elastis balok, titik balik momen, dan kekangan tumpuan secara langsung tanpa rumus abstrak.",
  },
  {
    icon: CircleCheckIcon,
    accent: "text-emerald-300",
    funcTitle: "2. Perancangan & Optimasi Profil Baja SNI 1729:2020",
    mechanism:
      "Mengevaluasi kelangsingan Tabel B4.1b, LTB 3 zona Bab F, geser Bab G, interaksi biaksial H1-1a/b, serta torsi Bredt H3-6 untuk IWF, BOX, dan Custom BOX (r=0).",
    objectiveTitle: "Akselerasi Lomba Jembatan & Preliminary Design",
    objectiveDetail:
      "Memangkas iterasi pemilihan profil pelengkung baja & gelagar (seperti Civec UNJ) dari puluhan menit di Excel menjadi milidetik dengan galat 0,00%.",
  },
  {
    icon: FileTextIcon,
    accent: "text-violet-300",
    funcTitle: "3. Interoperabilitas Data Rekayasa (CAD / BIM / CAE)",
    mechanism:
      "Mentransformasi geometri penampang dan hasil optimasi ke .dxf AC1009, .lsp AutoLISP, .s2k SAP2000, .ifc IFC4, Nota PDF, serta format eksperimental BETA.",
    objectiveTitle: "Jembatan Alur Kerja Industri Tanpa Input Ulang",
    objectiveDetail:
      "Menghilangkan duplikasi entri manual saat memindahkan geometri profil hasil optimasi ke model portal 3D SAP2000 atau gambar kerja AutoCAD/Revit.",
  },
  {
    icon: SparklesIcon,
    accent: "text-amber-300",
    funcTitle: "4. Aksesibilitas Multimodal & Adaptive Offline-First",
    mechanism:
      "Menyediakan workstation desktop (mouse, suara AI Ucuy, gestur kamera Eco-Mode) dan Android Companion PWA dengan komputasi 100% lokal di klien.",
    objectiveTitle: "Inklusivitas Kelas & Produktivitas Lapangan",
    objectiveDetail:
      "Memudahkan demonstrasi kelas bagi dosen dan cek cepat kapasitas gaya dalam di lapangan atau ruang lomba pada laptop RAM terbatas.",
  },
] as const;

interface PipelineStage {
  readonly step: string;
  readonly shortLabel: string;
  readonly title: string;
  readonly inputSummary: string;
  readonly outputSummary: string;
  readonly codeRef: string;
  readonly colorHex: string;
  readonly badgeClass: string;
}

const WORKFLOW_STAGES: readonly PipelineStage[] = [
  {
    step: "01",
    shortLabel: "INPUT",
    title: "Input Struktur & Beban",
    inputSummary: "Mode A (L, 9 tumpuan, P, q, M) atau Mode B (Pu, Mux, Muy, Tu, Vu dari SAP2000)",
    outputSummary: "Branded Units Config (meter, kN, kNm, MPa) bebas salah satuan saat kompilasi",
    codeRef: "src/types/beam-loading-modes.ts",
    colorHex: "#22d3ee",
    badgeClass: "border-cyan-400/40 bg-cyan-500/15 text-cyan-200",
  },
  {
    step: "02",
    shortLabel: "WASM",
    title: "Rust WASM Solver",
    inputSummary:
      "Geometri bentang, kekakuan EI, dan konfigurasi tumpuan statis tertentu/tak tentu",
    outputSummary: "Reaksi tumpuan, SFD/BMD/NFD/TFD & kurva lendutan Δ(s) pada M = 256 stasiun",
    codeRef: "crates/mechanics-3d-wasm/src/deflection.rs",
    colorHex: "#38bdf8",
    badgeClass: "border-sky-400/40 bg-sky-500/15 text-sky-200",
  },
  {
    step: "03",
    shortLabel: "SNI",
    title: "Engine Optimasi SNI",
    inputSummary:
      "Gaya dalam ekstrem + Katalog 90 IWF, 23 BOX, 2.500 Custom BOX (r=0) / Beton BETA",
    outputSummary: "Profil paling hemat (DCR 90–100%), status kompak, LTB Bab F, interaksi H1 & H3",
    codeRef: "src/core/steel/steel-section-optimizer.ts",
    colorHex: "#10b981",
    badgeClass: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
  },
  {
    step: "04",
    shortLabel: "3D/2D",
    title: "Hybrid 3D/2D Render",
    inputSummary: "Buffer vertex zero-copy WASM + profil terpilih + kontur rasio tegangan/lendutan",
    outputSummary:
      "Ekstrusi 3D WebGL2 murni, X-Ray tulangan, dan 3 mode overlay diagram gaya dalam",
    codeRef: "src/components/canvas/Beam3DExtrudedViewport.tsx",
    colorHex: "#a78bfa",
    badgeClass: "border-violet-400/40 bg-violet-500/15 text-violet-200",
  },
  {
    step: "05",
    shortLabel: "EXPORT",
    title: "Output Industri CAD/BIM",
    inputSummary: "Penampang teroptimasi + properti SNI + ringkasan persamaan KaTeX",
    outputSummary: "Stabil: .dxf, .lsp, .s2k, .ifc, Nota PDF · BETA: .txt, .iom.xml, .step, .stl",
    codeRef: "src/core/exporters/sap2000-s2k-exporter.ts",
    colorHex: "#f59e0b",
    badgeClass: "border-amber-400/40 bg-amber-500/15 text-amber-200",
  },
];

export function PurposeAndObjectivesSection({
  motionPaused = false,
}: PurposeAndObjectivesSectionProps): ReactElement {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const activeStage = WORKFLOW_STAGES[activeStageIdx] ?? WORKFLOW_STAGES[0]!;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 md:grid-cols-2">
        {PURPOSE_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article
              key={pillar.funcTitle}
              className={cn(
                glassPanelClass,
                "p-4 transition-colors hover:border-cyan-400/35 sm:p-5",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-bold text-slate-100">{pillar.funcTitle}</h3>
                <Icon className={cn("size-4 shrink-0", pillar.accent)} aria-hidden="true" />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300/90">{pillar.mechanism}</p>
              <div className="mt-3 rounded-md border border-cyan-500/15 bg-[#060d19]/80 p-3">
                <p className={cn("text-[11px] font-bold", pillar.accent)}>
                  Tujuan: {pillar.objectiveTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {pillar.objectiveDetail}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Animated Interactive 5-Stage Engineering Pipeline */}
      <div className={cn(glassPanelClass, "p-4 sm:p-5")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <LayersIcon className="size-4 text-cyan-400" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-100">
              Pipeline Rekayasa End-to-End (Klik Tahap untuk Inspeksi Data)
            </h3>
          </div>
          <span className="font-mono text-[10px] text-slate-400">
            5 TAHAP TERINTEGRASI · ZERO-COPY FLOW
          </span>
        </div>

        {/* Flowing SVG Connector */}
        <div className="mt-4 hidden lg:block" aria-hidden="true">
          <svg viewBox="0 0 1000 54" className="h-12 w-full overflow-visible">
            <defs>
              <linearGradient id="pipelineBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="30%" stopColor="#38bdf8" />
                <stop offset="55%" stopColor="#10b981" />
                <stop offset="80%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            <line
              x1="100"
              y1="27"
              x2="900"
              y2="27"
              stroke="rgba(148,163,184,0.18)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line
              x1="100"
              y1="27"
              x2="900"
              y2="27"
              stroke="url(#pipelineBeamGrad)"
              strokeWidth="3"
              strokeDasharray="10 8"
              strokeLinecap="round"
              className={motionPaused ? undefined : "erzysh-pres-dash-flow"}
            />
            {WORKFLOW_STAGES.map((stage, idx) => {
              const cx = 100 + idx * 200;
              const isSelected = idx === activeStageIdx;
              return (
                <g key={stage.step}>
                  {isSelected ? (
                    <circle cx={cx} cy={27} r={18} fill={stage.colorHex} fillOpacity="0.16" />
                  ) : null}
                  <circle
                    cx={cx}
                    cy={27}
                    r={isSelected ? 12 : 9}
                    fill="#060d19"
                    stroke={stage.colorHex}
                    strokeWidth={isSelected ? 3 : 2}
                  />
                  <text
                    x={cx}
                    y={28}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-slate-100 font-mono text-[9px] font-bold"
                  >
                    {stage.step}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Clickable Accessible Stage Selector */}
        <div
          role="tablist"
          aria-label="Inspeksi 5 tahap pipeline rekayasa IBDS"
          className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5"
        >
          {WORKFLOW_STAGES.map((stage, idx) => {
            const isSelected = idx === activeStageIdx;
            return (
              <button
                key={stage.step}
                type="button"
                role="tab"
                id={`pipeline-tab-${stage.step}`}
                aria-selected={isSelected}
                aria-controls="pipeline-stage-panel"
                onClick={() => setActiveStageIdx(idx)}
                className={cn(
                  "rounded-lg border p-3 text-left transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                  isSelected
                    ? "border-cyan-400/65 bg-cyan-500/12 shadow-md shadow-cyan-500/10"
                    : "border-cyan-500/15 bg-[#060d19]/80 hover:border-cyan-400/40",
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] font-bold text-cyan-300">
                    TAHAP {stage.step}
                  </span>
                  <span className="font-mono text-[9px] text-slate-400">{stage.shortLabel}</span>
                </div>
                <p className="mt-1 text-xs font-bold text-slate-100">{stage.title}</p>
              </button>
            );
          })}
        </div>

        {/* Stage Inspector Panel */}
        <div
          id="pipeline-stage-panel"
          role="tabpanel"
          aria-labelledby={`pipeline-tab-${activeStage.step}`}
          className="mt-3 rounded-lg border border-cyan-500/20 bg-[#050b16]/90 p-3.5 sm:p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={cn("font-mono text-[10px] font-bold", activeStage.badgeClass)}
              >
                TAHAP {activeStage.step} · {activeStage.shortLabel}
              </Badge>
              <h4 className="text-xs font-bold text-slate-100 sm:text-sm">{activeStage.title}</h4>
            </div>
            <code className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
              <FileCodeIcon className="size-3 text-cyan-400" aria-hidden="true" />
              {activeStage.codeRef}
            </code>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-md border border-slate-800 bg-[#081224]/75 p-2.5">
              <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400">
                MASUKAN (INPUT)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                {activeStage.inputSummary}
              </p>
            </div>
            <div className="rounded-md border border-cyan-500/20 bg-[#081224]/75 p-2.5">
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                KELUARAN (OUTPUT)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                {activeStage.outputSummary}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
