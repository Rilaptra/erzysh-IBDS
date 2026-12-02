"use client";

import {
  AlertTriangleIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  HistoryIcon,
  LayersIcon,
  ShieldCheckIcon,
  XIcon,
} from "lucide-react";
import { type MouseEvent, type ReactElement, useEffect, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { DevelopmentProcessTimeline } from "@/components/presentation/DevelopmentProcessTimeline";
import { ShippedUpdatesSection } from "@/components/presentation/ShippedUpdatesSection";
import { SectionMorphSvg } from "@/components/presentation/visuals/SectionMorphSvg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IBDS_SCOPE_MATRIX } from "@/data/presentation/civec-case-study";
import type { ChangelogRelease } from "@/lib/changelog-shared";
import { cn } from "@/lib/utils";

export interface AppIdentityAndFeaturesSectionProps {
  readonly changelogReleases?: readonly ChangelogRelease[];
  readonly motionPaused?: boolean;
  readonly isDeckSingleStage?: boolean;
}

const KEYNOTE_SCOPE_ROWS = [
  {
    code: "01",
    title: "Inti Produksi Tervalidasi",
    desc: "Analisis balok Rust WASM 256 stasiun & optimasi baja SNI 1729:2020 (IWF, BOX, Custom BOX).",
    badge: "PRODUCTION",
    badgeClass: "border-emerald-400/45 bg-emerald-500/15 text-emerald-200",
    isBeta: false,
  },
  {
    code: "02",
    title: "Batasan Lingkup Analisis",
    desc: "Berfokus pada verifikasi level elemen/penampang, bukan solver FEA struktur global 3D penuh.",
    badge: "LEVEL ELEMEN",
    badgeClass: "border-cyan-400/40 bg-cyan-500/12 text-cyan-200",
    isBeta: false,
  },
  {
    code: "03",
    title: "Modul Pengembangan (BETA)",
    desc: "Rangka Batang (Truss), Beton Bertulang SNI 2847:2019, serta format ekspor lanjutan (.step/.stl).",
    badge: "BETA",
    badgeClass: "border-amber-400/50 bg-amber-500/15 text-amber-200",
    isBeta: true,
  },
] as const;

const PIPELINE_STAGES = [
  {
    step: "01",
    label: "INPUT",
    title: "Input Struktur & Beban",
    desc: "Branded Units memvalidasi satuan Mode A (balok & 9 tumpuan) dan Mode B (gaya dalam Pu, Mux, Muy, Vu, Tu).",
    accent: "border-cyan-400/35 bg-cyan-500/10 text-cyan-200",
  },
  {
    step: "02",
    label: "WASM",
    title: "Rust WASM Solver",
    desc: "Modul Rust WASM 104 KB zero-copy menghitung reaksi tumpuan, SFD/BMD, dan kurva lendutan 256 stasiun < 1 ms.",
    accent: "border-sky-400/35 bg-sky-500/10 text-sky-200",
  },
  {
    step: "03",
    label: "SNI 1729",
    title: "Optimasi Penampang Baja",
    desc: "Pencarian O(log N) memeriksa kelangsingan B4.1b, LTB Bab F, geser Bab G, interaksi H1, dan torsi H3.",
    accent: "border-emerald-400/35 bg-emerald-500/10 text-emerald-200",
  },
  {
    step: "04",
    label: "3D WEBGL2",
    title: "Visualisasi 3D Interaktif",
    desc: "Ekstrusi penampang 3D WebGL2 real-time dengan overlay diagram gaya dalam dan deformasi terukur.",
    accent: "border-violet-400/35 bg-violet-500/10 text-violet-200",
  },
  {
    step: "05",
    label: "CAD / BIM",
    title: "Ekspor Industri",
    desc: "Ekspor 1-klik ke .dxf, .lsp, .s2k SAP2000, .ifc IFC4, dan Nota Perhitungan PDF tanpa input ulang.",
    accent: "border-amber-400/35 bg-amber-500/10 text-amber-200",
  },
] as const;

const COMPARISON_ROWS = [
  {
    aspect: "Waktu Setup & Akses",
    ibds: "Instan di browser / PWA (< 2 detik, tanpa instalasi)",
    excel: "Manual tiap proyek, rawan salah rumus/satuan",
    cae: "Instalasi besar, butuh lisensi & PC spesifikasi tinggi",
  },
  {
    aspect: "Optimasi Profil Baja & Custom BOX",
    ibds: "Otomatis SNI 1729:2020 (IWF, BOX & Custom BOX r = 0, DCR 90–100%)",
    excel: "Trial-and-error profil satu per satu secara manual",
    cae: "Kuat di FEA global, input custom plate lebih panjang",
  },
  {
    aspect: "Validasi & Transparansi Rumus",
    ibds: "Akurasi ≥ 99,45% vs SAP2000 & Excel + Nota KaTeX terbuka",
    excel: "Transparan namun rentan human error konversi satuan",
    cae: "Cenderung tertutup kecuali mengekspor laporan detail",
  },
  {
    aspect: "Interoperabilitas CAD/BIM",
    ibds: "Stabil: .dxf, .lsp, .s2k, .ifc, PDF · BETA: .txt, .iom.xml, .step, .stl",
    excel: "Copy-paste nilai angka secara manual",
    cae: "Kuat dalam ekosistem vendor komersial tertentu",
  },
] as const;

export function AppIdentityAndFeaturesSection({
  changelogReleases = [],
  motionPaused = false,
  isDeckSingleStage = false,
}: AppIdentityAndFeaturesSectionProps): ReactElement {
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const detailDialogRef = useRef<HTMLDialogElement | null>(null);
  const historyDialogRef = useRef<HTMLDialogElement | null>(null);

  const validatedModules = IBDS_SCOPE_MATRIX.filter((item) => item.maturityStatus === "validated");
  const betaModules = IBDS_SCOPE_MATRIX.filter((item) => item.maturityStatus === "beta");

  useEffect(() => {
    const dialog = detailDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isDetailOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isDetailOpen && dialog.open) {
      dialog.close();
    }
  }, [isDetailOpen]);

  useEffect(() => {
    const dialog = historyDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isHistoryOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isHistoryOpen && dialog.open) {
      dialog.close();
    }
  }, [isHistoryOpen]);

  const makeBackdropHandler =
    (dialogRef: React.RefObject<HTMLDialogElement | null>, closeFn: () => void) =>
    (event: MouseEvent<HTMLDialogElement>): void => {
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
        closeFn();
      }
    };

  return (
    <div className="w-full">
      {/* 1-Viewport 50/50 Swiss-Editorial Split */}
      <div className="grid items-stretch gap-5 lg:grid-cols-2 lg:gap-6">
        {/* LEFT: Formal Scope & Limitations + 01–03 Hairline Rows + Detail & History Modals */}
        <div
          data-slide-anim
          className={cn(
            glassPanelClass,
            "flex flex-col justify-between gap-5 border-cyan-500/20 p-5 sm:p-6",
          )}
        >
          <div className="space-y-4">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-widest text-cyan-300 uppercase">
                CAKUPAN SISTEM &amp; BATASAN LINGKUP
              </p>
              <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[2.05rem] lg:leading-[1.12]">
                Cakupan &amp;{" "}
                <span className="bg-linear-to-r from-cyan-300 via-sky-300 to-violet-300 bg-clip-text text-transparent">
                  Batasan Aplikasi
                </span>
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300/90 sm:text-sm">
                Fokus utama pada verifikasi penampang baja SNI 1729:2020 dengan pemisahan jelas
                terhadap modul pengembangan (BETA).
              </p>
            </div>

            <ol className="divide-y divide-cyan-500/15 border-y border-cyan-500/15">
              {KEYNOTE_SCOPE_ROWS.map((row) => (
                <li
                  key={row.code}
                  className="flex items-start gap-3.5 py-3.5 transition-colors hover:bg-cyan-500/5"
                >
                  <span className="mt-0.5 font-mono text-xs font-black text-cyan-400 tabular-nums">
                    {row.code}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-100">{row.title}</p>
                      <Badge
                        variant="outline"
                        className={cn(
                          "inline-flex items-center gap-1.5 font-mono text-[9px] font-bold",
                          row.badgeClass,
                        )}
                      >
                        {row.isBeta ? (
                          <span
                            aria-hidden="true"
                            className="erzysh-pres-beta-pulse size-1.5 rounded-full bg-amber-400"
                          />
                        ) : null}
                        <span>{row.badge}</span>
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs leading-snug text-slate-300/85">{row.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDetailOpen(true)}
              className="erzysh-interactive-card h-8 border-cyan-400/45 bg-cyan-500/12 px-3 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              <LayersIcon className="size-3.5 text-cyan-300" aria-hidden="true" />
              <span>Detail Batasan &amp; Alur Kerja</span>
              <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsHistoryOpen(true)}
              className="erzysh-interactive-card h-8 border-violet-400/40 bg-violet-500/10 px-3 text-xs font-semibold text-violet-200 hover:bg-violet-500/18"
            >
              <HistoryIcon className="size-3.5 text-violet-300" aria-hidden="true" />
              <span>Riwayat Pengembangan</span>
              <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* RIGHT: Smooth SectionMorphSvg Stage */}
        <div
          data-slide-anim
          className={cn(
            glassPanelClass,
            "relative flex flex-col justify-between overflow-hidden border-cyan-500/25 p-4 sm:p-5",
          )}
        >
          <div
            aria-hidden="true"
            className="erzysh-spin-slow pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border border-dashed border-cyan-400/15"
          />

          <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                MORPHING PENAMPANG BAJA · LIVE SVG
              </p>
              <p className="text-xs font-semibold text-slate-200">
                IWF JIS ↔ Custom BOX ↔ Busur Pelengkung Parabolik
              </p>
            </div>
          </div>

          <div className="relative z-10 flex flex-1 items-center justify-center">
            <SectionMorphSvg paused={motionPaused} className="w-full" />
          </div>

          {!isDeckSingleStage ? (
            <p className="relative z-10 mt-2.5 text-[11px] text-slate-400">
              Generator <strong className="text-cyan-200">Custom BOX (r = 0)</strong> untuk pelat
              las non-standar <code className="font-mono text-cyan-300">BOX 800×600×35</code> pada
              studi kasus struktur jembatan pelengkung baja.
            </p>
          ) : null}
        </div>
      </div>

      {/* Native <dialog> 1: Detail Batasan, Matriks Modul & Alur Kerja 5 Tahap */}
      <dialog
        ref={detailDialogRef}
        aria-labelledby="slide-02-matrix-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          setIsDetailOpen(false);
        }}
        onClose={() => setIsDetailOpen(false)}
        onClick={makeBackdropHandler(detailDialogRef, () => setIsDetailOpen(false))}
        className="erzysh-native-dialog no-print"
      >
        <div
          className={cn(
            glassPanelClass,
            "w-[min(94vw,66rem)] border-cyan-400/30 bg-[#060f1e]/97 p-4 shadow-2xl sm:p-6",
          )}
        >
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                DETAIL TEKNIS SLIDE 02 · MATRIKS CAKUPAN &amp; ALUR KERJA 5 TAHAP
              </p>
              <h3 id="slide-02-matrix-dialog-title" className="text-base font-bold text-white">
                Inti Produksi Tervalidasi, Batasan Modul BETA &amp; Pipeline Rekayasa
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsDetailOpen(false)}
              aria-label="Tutup detail batasan dan alur kerja"
              className="cursor-pointer"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-4 max-h-[74dvh] space-y-5 overflow-y-auto pr-1">
            {/* 5-Stage Engineering Pipeline */}
            <div className="rounded-xl border border-cyan-500/20 bg-[#050b16]/90 p-4">
              <p className="mb-3 font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                ALUR KERJA REKAYASA 5 TAHAP (INPUT → EKSPOR INDUSTRI)
              </p>
              <ol className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                {PIPELINE_STAGES.map((stage) => (
                  <li
                    key={stage.step}
                    className="flex flex-col gap-1.5 rounded-lg border border-cyan-500/15 bg-[#071122]/85 p-3"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono text-[10px] font-black text-cyan-400 tabular-nums">
                        {stage.step}
                      </span>
                      <span
                        className={cn(
                          "rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold",
                          stage.accent,
                        )}
                      >
                        {stage.label}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-100">{stage.title}</p>
                    <p className="text-[11px] leading-snug text-slate-400">{stage.desc}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Scope Matrix: Production Core vs BETA */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-2.5 rounded-xl border border-emerald-400/30 bg-emerald-950/15 p-4">
                <div className="flex items-center justify-between gap-2 border-b border-emerald-500/20 pb-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-200">
                    <ShieldCheckIcon className="size-4 text-emerald-400" aria-hidden="true" />
                    Inti Produksi Tervalidasi (Production Core)
                  </span>
                  <Badge
                    variant="outline"
                    className="border-emerald-400/45 bg-emerald-500/15 font-mono text-[9px] font-bold text-emerald-200"
                  >
                    AKURASI ≥ 99,45%
                  </Badge>
                </div>
                {validatedModules.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-lg border border-emerald-500/20 bg-[#06111c]/85 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-100">{item.title}</h4>
                      <CheckCircle2Icon
                        className="size-3.5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-0.5 font-mono text-[10px] text-emerald-300">
                      {item.standardOrEngine}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                      {item.summary}
                    </p>
                    <p className="mt-1.5 text-[11px] text-emerald-200/90">
                      <strong>Relevansi Studi Kasus:</strong> {item.civecRelevance}
                    </p>
                  </article>
                ))}
              </div>

              <div className="space-y-2.5 rounded-xl border border-amber-400/30 bg-amber-950/15 p-4">
                <div className="flex items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                    <AlertTriangleIcon className="size-4 text-amber-400" aria-hidden="true" />
                    Modul Pengembangan &amp; Batasan Lingkup (BETA)
                  </span>
                  <Badge
                    variant="outline"
                    className="border-amber-400/50 bg-amber-500/15 font-mono text-[9px] font-bold text-amber-200"
                  >
                    DALAM PENGEMBANGAN
                  </Badge>
                </div>
                {betaModules.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-lg border border-amber-500/20 bg-[#120f08]/80 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-100">{item.title}</h4>
                      <span className="rounded border border-amber-400/45 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300">
                        BETA
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[10px] text-amber-300">
                      {item.standardOrEngine}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                      {item.summary}
                    </p>
                    {item.limitationsOrRoadmap ? (
                      <p className="mt-1.5 text-[11px] text-amber-200/90">
                        <strong>Batasan &amp; Peta Jalan:</strong> {item.limitationsOrRoadmap}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>

            {/* Ecosystem Comparison Table */}
            <div className="rounded-xl border border-cyan-500/20 bg-[#050b16]/90 p-4">
              <p className="mb-2.5 font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                KOMPARASI: ERZYSH-IBDS vs SPREADSHEET MANUAL vs SOFTWARE CAE DESKTOP
              </p>
              <div className="erzysh-table-wrapper">
                <table className="erzysh-responsive-table text-left text-xs">
                  <thead>
                    <tr className="border-b border-cyan-500/20 text-[11px] text-slate-300">
                      <th scope="col" className="px-3 py-2 font-semibold">
                        Aspek
                      </th>
                      <th scope="col" className="px-3 py-2 font-semibold text-cyan-300">
                        erzysh-IBDS (Web / PWA)
                      </th>
                      <th scope="col" className="px-3 py-2 font-semibold">
                        Spreadsheet Manual
                      </th>
                      <th scope="col" className="px-3 py-2 font-semibold">
                        Software CAE Desktop
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cyan-500/10">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.aspect}>
                        <th scope="row" className="px-3 py-2 font-semibold text-slate-100">
                          {row.aspect}
                        </th>
                        <td data-label="erzysh-IBDS" className="px-3 py-2 text-cyan-200">
                          {row.ibds}
                        </td>
                        <td data-label="Spreadsheet" className="px-3 py-2 text-slate-300">
                          {row.excel}
                        </td>
                        <td data-label="CAE Desktop" className="px-3 py-2 text-slate-400">
                          {row.cae}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </dialog>

      {/* Native <dialog> 2: Riwayat Pengembangan (Fixed Progress Bar Timeline + Changelog) */}
      <dialog
        ref={historyDialogRef}
        aria-labelledby="slide-02-history-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          setIsHistoryOpen(false);
        }}
        onClose={() => setIsHistoryOpen(false)}
        onClick={makeBackdropHandler(historyDialogRef, () => setIsHistoryOpen(false))}
        className="erzysh-native-dialog no-print"
      >
        <div
          className={cn(
            glassPanelClass,
            "w-[min(95vw,66rem)] border-violet-400/30 bg-[#060f1e]/97 p-4 shadow-2xl sm:p-6",
          )}
        >
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-violet-300">
                REKAM JEJAK PENGEMBANGAN · TIMELINE &amp; CHANGELOG
              </p>
              <h3 id="slide-02-history-dialog-title" className="text-base font-bold text-white">
                Riwayat Pengembangan erzysh-IBDS (Fase 0 → Rilis Produksi)
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsHistoryOpen(false)}
              aria-label="Tutup riwayat pengembangan"
              className="cursor-pointer"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-4 max-h-[75dvh] space-y-5 overflow-y-auto pr-1">
            <DevelopmentProcessTimeline motionPaused={motionPaused} />
            {changelogReleases.length > 0 ? (
              <ShippedUpdatesSection releases={changelogReleases} defaultVisibleCount={3} />
            ) : null}
          </div>
        </div>
      </dialog>
    </div>
  );
}
