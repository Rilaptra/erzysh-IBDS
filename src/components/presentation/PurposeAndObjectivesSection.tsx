"use client";

import gsap from "gsap";
import {
  ArrowUpRightIcon,
  CircleCheckIcon,
  CompassIcon,
  FileCodeIcon,
  FileTextIcon,
  MousePointerClickIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react";
import { type MouseEvent, type ReactElement, useEffect, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PurposeAndObjectivesSectionProps {
  readonly motionPaused?: boolean;
  readonly isDeckSingleStage?: boolean;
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
  readonly oldPain: string;
  readonly ibdsSolution: string;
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
    oldPain: "Salah konversi kN·m ↔ N·mm di Excel memicu galat desain.",
    ibdsSolution: "Branded Units Config memvalidasi satuan Mode A & Mode B otomatis.",
    inputSummary: "Mode A (L, 9 tumpuan, P, q, M) atau Mode B (Pu, Mux, Muy, Tu, Vu)",
    outputSummary: "Model beban terstruktur bebas salah satuan saat kompilasi",
    codeRef: "src/types/beam-loading-modes.ts",
    colorHex: "#22d3ee",
    badgeClass: "border-cyan-400/40 bg-cyan-500/15 text-cyan-200",
  },
  {
    step: "02",
    shortLabel: "WASM",
    title: "Rust WASM Solver",
    oldPain: "Hitungan manual berulang lambat dan tidak interaktif di kelas.",
    ibdsSolution: "Rust WASM 104 KB zero-copy menghitung 256 stasiun < 1 ms.",
    inputSummary: "Bentang, kekakuan EI, dan tumpuan statis tertentu / tak tentu",
    outputSummary: "Reaksi tumpuan, SFD/BMD & kurva lendutan Δ(s) 60–120 FPS",
    codeRef: "crates/mechanics-3d-wasm/src/deflection.rs",
    colorHex: "#38bdf8",
    badgeClass: "border-sky-400/40 bg-sky-500/15 text-sky-200",
  },
  {
    step: "03",
    shortLabel: "SNI",
    title: "Optimasi SNI 1729",
    oldPain: "Trial-and-error profil baja satu per satu memakan puluhan menit.",
    ibdsSolution: "Pencarian O(log N) menemukan profil paling hemat (DCR 90–100%).",
    inputSummary: "Gaya dalam ekstrem + 90 IWF, 23 BOX, 2.500 Custom BOX (r=0)",
    outputSummary: "Cek B4.1b, LTB Bab F, Geser Bab G, Interaksi H1 & Torsi H3",
    codeRef: "src/core/steel/steel-section-optimizer.ts",
    colorHex: "#10b981",
    badgeClass: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
  },
  {
    step: "04",
    shortLabel: "3D/2D",
    title: "Render 3D WebGL2",
    oldPain: "Angka tabel sulit dibayangkan secara spasial oleh mahasiswa.",
    ibdsSolution: "Ekstrusi 3D WebGL2 murni menampilkan lendutan & kontur tegangan.",
    inputSummary: "Vertex buffer zero-copy WASM + dimensi profil terpilih",
    outputSummary: "Viewport 3D ringan + 3 mode overlay diagram gaya dalam",
    codeRef: "src/components/canvas/Beam3DExtrudedViewport.tsx",
    colorHex: "#a78bfa",
    badgeClass: "border-violet-400/40 bg-violet-500/15 text-violet-200",
  },
  {
    step: "05",
    shortLabel: "CAD/BIM",
    title: "Ekspor Industri",
    oldPain: "Input ulang manual dimensi profil ke AutoCAD, Revit, & SAP2000.",
    ibdsSolution: "Ekspor 1-klik langsung ke .dxf, .lsp, .s2k, .ifc, & Nota PDF.",
    inputSummary: "Penampang teroptimasi + properti SNI + persamaan KaTeX",
    outputSummary: "Berkas CAD/CAE siap pakai tanpa duplikasi entri manual",
    codeRef: "src/core/exporters/sap2000-s2k-exporter.ts",
    colorHex: "#f59e0b",
    badgeClass: "border-amber-400/40 bg-amber-500/15 text-amber-200",
  },
];

export function PurposeAndObjectivesSection({
  motionPaused = false,
}: PurposeAndObjectivesSectionProps): ReactElement {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const orbRef = useRef<SVGGElement | null>(null);
  const impactPanelRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const activeStage = WORKFLOW_STAGES[activeStageIdx] ?? WORKFLOW_STAGES[0]!;

  // Continuous GSAP animated glowing cyan data-packet orb traveling along the 5-node SVG path
  useEffect(() => {
    const orb = orbRef.current;
    if (!orb || motionPaused || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        orb,
        { attr: { transform: "translate(100, 32)" }, opacity: 0.95 },
        {
          attr: { transform: "translate(900, 32)" },
          duration: 3.4,
          repeat: -1,
          ease: "none",
        },
      );
    }, orb);

    return () => ctx.revert();
  }, [motionPaused]);

  // Smooth GSAP entrance whenever user switches active pipeline stage
  useEffect(() => {
    const panel = impactPanelRef.current;
    if (!panel || motionPaused || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panel,
        { opacity: 0.35, y: 10 },
        { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", clearProps: "transform,opacity" },
      );
    }, panel);

    return () => ctx.revert();
  }, [activeStageIdx, motionPaused]);

  // Native <dialog> sync
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isModalOpen && !dialog.open) dialog.showModal();
    else if (!isModalOpen && dialog.open) dialog.close();
  }, [isModalOpen]);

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
      setIsModalOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="w-full space-y-4">
      {/* Top Headline Row + Detail Modal Trigger */}
      <div data-slide-anim className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Dari Beban ke Profil Optimal —{" "}
            <span className="bg-linear-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              1 Alur
            </span>
          </h3>
          <p className="mt-1 text-xs text-slate-300/90 sm:text-sm">
            Lima tahap zero-copy menggantikan iterasi manual terpisah di kelas maupun lomba.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsModalOpen(true)}
          className="erzysh-interactive-card no-print h-8 border-cyan-400/45 bg-cyan-500/12 px-3 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
        >
          <span>Detail Tujuan Akademik</span>
          <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
        </Button>
      </div>

      {/* Main Interactive 5-Node Pipeline Stage */}
      <div
        data-slide-anim
        className={cn(glassPanelClass, "relative border-cyan-500/25 p-4 sm:p-5")}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
            PIPELINE REKAYASA END-TO-END · ZERO-COPY DATA FLOW
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-[#060f1e]/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
            <MousePointerClickIcon className="size-3 text-cyan-400" aria-hidden="true" />
            <span>Klik Tahap untuk Inspeksi</span>
          </span>
        </div>

        {/* Interactive 5-Node SVG Pipeline with GSAP Glowing Cyan Data-Packet Orb */}
        <div className="mt-3 hidden lg:block">
          <svg
            viewBox="0 0 1000 66"
            className="h-16 w-full overflow-visible"
            aria-label="Diagram alur 5 tahap pipeline rekayasa erzysh-IBDS"
          >
            <defs>
              <linearGradient id="pipelineBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="28%" stopColor="#38bdf8" />
                <stop offset="55%" stopColor="#10b981" />
                <stop offset="80%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
              <filter id="orbGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Base Rail */}
            <line
              x1="100"
              y1="32"
              x2="900"
              y2="32"
              stroke="rgba(148,163,184,0.2)"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Flowing Dashed Gradient Beam */}
            <line
              x1="100"
              y1="32"
              x2="900"
              y2="32"
              stroke="url(#pipelineBeamGrad)"
              strokeWidth="3"
              strokeDasharray="10 8"
              strokeLinecap="round"
              className={motionPaused ? undefined : "erzysh-pres-dash-flow"}
            />

            {/* GSAP Animated Glowing Cyan Data-Packet Orb */}
            <g ref={orbRef} transform="translate(100, 32)" filter="url(#orbGlow)">
              <circle cx="0" cy="0" r="8" fill="#22d3ee" fillOpacity="0.28" />
              <circle cx="0" cy="0" r="4.2" fill="#e0f2fe" stroke="#22d3ee" strokeWidth="1.5" />
            </g>

            {/* 5 Interactive Stage Nodes */}
            {WORKFLOW_STAGES.map((stage, idx) => {
              const cx = 100 + idx * 200;
              const isSelected = idx === activeStageIdx;
              return (
                <g
                  key={stage.step}
                  onClick={() => setActiveStageIdx(idx)}
                  className="cursor-pointer"
                >
                  {isSelected ? (
                    <>
                      <circle
                        cx={cx}
                        cy={32}
                        r={22}
                        fill={stage.colorHex}
                        fillOpacity="0.16"
                        className="erzysh-pres-edge-breath"
                      />
                      <circle
                        cx={cx}
                        cy={32}
                        r={16}
                        fill="none"
                        stroke={stage.colorHex}
                        strokeOpacity="0.45"
                        strokeDasharray="3 3"
                      />
                    </>
                  ) : null}
                  <circle
                    cx={cx}
                    cy={32}
                    r={isSelected ? 13 : 10}
                    fill="#060d19"
                    stroke={stage.colorHex}
                    strokeWidth={isSelected ? 3 : 2}
                  />
                  <text
                    x={cx}
                    y={33}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-slate-100 font-mono text-[10px] font-bold select-none"
                  >
                    {stage.step}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Clickable Stage Selector Tabs */}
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
                  "erzysh-interactive-card rounded-lg border p-3 text-left focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                  isSelected
                    ? "border-cyan-400/75 bg-cyan-500/15 shadow-md shadow-cyan-500/15"
                    : "border-cyan-500/15 bg-[#060d19]/85",
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] font-bold text-cyan-300">
                    {stage.step} · {stage.shortLabel}
                  </span>
                  <span className="font-mono text-[10px] text-cyan-400/80">
                    {isSelected ? "●" : "▸"}
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold text-slate-100">{stage.title}</p>
              </button>
            );
          })}
        </div>

        {/* Crisp 2-Line Impact Strip: Masalah Lama vs Solusi IBDS */}
        <div
          ref={impactPanelRef}
          id="pipeline-stage-panel"
          role="tabpanel"
          aria-labelledby={`pipeline-tab-${activeStage.step}`}
          className="mt-4 rounded-xl border border-cyan-500/25 bg-[#050b16]/95 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/15 pb-2.5">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={cn("font-mono text-[10px] font-bold", activeStage.badgeClass)}
              >
                TAHAP {activeStage.step} · {activeStage.shortLabel}
              </Badge>
              <h4 className="text-sm font-bold text-white">{activeStage.title}</h4>
            </div>
            <code className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
              <FileCodeIcon className="size-3 text-cyan-400" aria-hidden="true" />
              {activeStage.codeRef}
            </code>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-amber-500/25 bg-amber-950/15 px-3.5 py-2.5">
              <p className="font-mono text-[10px] font-bold tracking-wider text-amber-300">
                MASALAH LAMA
              </p>
              <p className="mt-1 text-xs font-medium text-slate-200">{activeStage.oldPain}</p>
              <p className="mt-1.5 text-[11px] text-slate-400">
                <strong className="text-slate-300">Input:</strong> {activeStage.inputSummary}
              </p>
            </div>
            <div className="rounded-lg border border-emerald-400/30 bg-emerald-950/18 px-3.5 py-2.5">
              <p className="font-mono text-[10px] font-bold tracking-wider text-emerald-300">
                SOLUSI ERZYSH-IBDS
              </p>
              <p className="mt-1 text-xs font-medium text-white">{activeStage.ibdsSolution}</p>
              <p className="mt-1.5 text-[11px] text-emerald-200/85">
                <strong className="text-emerald-300">Output:</strong> {activeStage.outputSummary}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Native <dialog> Modal: 4 Pilar Tujuan Akademik */}
      <dialog
        ref={dialogRef}
        aria-labelledby="slide-03-objectives-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          setIsModalOpen(false);
        }}
        onClose={() => setIsModalOpen(false)}
        onClick={handleBackdropClick}
        className="erzysh-native-dialog no-print"
      >
        <div
          className={cn(
            glassPanelClass,
            "w-[min(94vw,58rem)] border-cyan-400/30 bg-[#060f1e]/97 p-4 shadow-2xl sm:p-6",
          )}
        >
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                DETAIL TEKNIS SLIDE 03 · 4 PILAR FUNGSI &amp; TUJUAN AKADEMIK
              </p>
              <h3 id="slide-03-objectives-dialog-title" className="text-base font-bold text-white">
                Tujuan Rekayasa &amp; Mekanisme Sistem erzysh-IBDS
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsModalOpen(false)}
              aria-label="Tutup detail tujuan akademik"
              className="cursor-pointer"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-4 grid max-h-[70dvh] gap-3 overflow-y-auto pr-1 md:grid-cols-2">
            {PURPOSE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.funcTitle}
                  className="rounded-xl border border-cyan-500/20 bg-[#060d19]/90 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-100 sm:text-sm">
                      {pillar.funcTitle}
                    </h4>
                    <Icon className={cn("size-4 shrink-0", pillar.accent)} aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300/90">
                    {pillar.mechanism}
                  </p>
                  <div className="mt-3 rounded-md border border-cyan-500/15 bg-[#081326] p-2.5">
                    <p className={cn("text-[11px] font-bold", pillar.accent)}>
                      Tujuan: {pillar.objectiveTitle}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                      {pillar.objectiveDetail}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </dialog>
    </div>
  );
}
