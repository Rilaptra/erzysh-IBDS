"use client";

import {
  AlertTriangleIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  ShieldCheckIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { type MouseEvent, type ReactElement, useEffect, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { SectionMorphSvg } from "@/components/presentation/visuals/SectionMorphSvg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IBDS_SCOPE_MATRIX } from "@/data/presentation/civec-case-study";
import { cn } from "@/lib/utils";

export interface AppIdentityAndFeaturesSectionProps {
  readonly motionPaused?: boolean;
  readonly isDeckSingleStage?: boolean;
}

const KEYNOTE_RAILS = [
  {
    code: "01",
    title: "Rust WASM 104 KB",
    desc: "Hitung 256 stasiun lokal di browser — zero server cost.",
    badge: "ZERO-COPY",
    badgeClass: "border-cyan-400/40 bg-cyan-500/12 text-cyan-200",
    isBeta: false,
  },
  {
    code: "02",
    title: "Fokus Utama Tervalidasi",
    desc: "Baja SNI 1729:2020 & Pelengkung Jembatan Civec UNJ (galat 0,00%).",
    badge: "PRODUCTION",
    badgeClass: "border-emerald-400/45 bg-emerald-500/15 text-emerald-200",
    isBeta: false,
  },
  {
    code: "03",
    title: "Modul BETA (Jujur & Terbuka)",
    desc: "Rangka (Truss), Beton SNI 2847:2019, & Ekspor Lanjut (.step/.stl).",
    badge: "BETA",
    badgeClass: "border-amber-400/50 bg-amber-500/15 text-amber-200",
    isBeta: true,
  },
] as const;

const COMPARISON_ROWS = [
  {
    aspect: "Waktu Setup & Akses",
    ibds: "Instan di browser / PWA (< 2 detik, tanpa instalasi)",
    excel: "Manual tiap proyek, rawan salah rumus/satuan",
    cae: "Instalasi GB-an, butuh lisensi & PC spesifikasi tinggi",
  },
  {
    aspect: "Optimasi Profil Baja & Custom BOX",
    ibds: "Otomatis SNI 1729:2020 (IWF, BOX & Custom BOX r=0 DCR 90–100%)",
    excel: "Trial-and-error profil satu per satu secara manual",
    cae: "Kuat di FEA global, input custom plate lebih panjang",
  },
  {
    aspect: "Validasi & Transparansi Rumus",
    ibds: "Galat 0,00% baja vs SAP2000 & Excel + Nota KaTeX terbuka",
    excel: "Transparan namun rentan human error konversi satuan",
    cae: "Black-box kecuali mengekspor laporan detail",
  },
  {
    aspect: "Interoperabilitas CAD/BIM",
    ibds: "Stabil: .dxf, .lsp, .s2k, .ifc, PDF · BETA: .txt, .iom.xml, .step, .stl",
    excel: "Copy-paste nilai angka secara manual",
    cae: "Kuat dalam ekosistem vendor komersial tertentu",
  },
] as const;

export function AppIdentityAndFeaturesSection({
  motionPaused = false,
  isDeckSingleStage = false,
}: AppIdentityAndFeaturesSectionProps): ReactElement {
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const validatedModules = IBDS_SCOPE_MATRIX.filter((item) => item.maturityStatus === "validated");
  const betaModules = IBDS_SCOPE_MATRIX.filter((item) => item.maturityStatus === "beta");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isDetailOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isDetailOpen && dialog.open) {
      dialog.close();
    }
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

  return (
    <div className="w-full">
      {/* 1-Viewport 50/50 Swiss-Editorial Split */}
      <div className="grid items-stretch gap-5 lg:grid-cols-2 lg:gap-6">
        {/* LEFT: Headline + 3 Hairline-Divided 01–03 Rows + Detail Modal Trigger */}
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
                IDENTITAS &amp; BATAS CAKUPAN
              </p>
              <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[2.1rem] lg:leading-[1.1]">
                Fokus Baja.{" "}
                <span className="bg-linear-to-r from-amber-300 to-cyan-300 bg-clip-text text-transparent">
                  Jujur Soal BETA.
                </span>
              </h3>
              <p className="mt-1.5 text-xs text-slate-300/90 sm:text-sm">
                Pemisahan tegas inti produksi tervalidasi dari modul eksperimental.
              </p>
            </div>

            <ol className="divide-y divide-cyan-500/15 border-y border-cyan-500/15">
              {KEYNOTE_RAILS.map((row) => (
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

          <div className="no-print flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDetailOpen(true)}
              className="erzysh-interactive-card h-8 border-cyan-400/45 bg-cyan-500/12 px-3 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              <span>Lihat Detail Matriks Modul</span>
              <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
            </Button>

            <Link
              href="/simulator?mode=MODE_B_DIRECT_INTERNAL_FORCES"
              prefetch={false}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] font-semibold text-emerald-300 transition-colors hover:text-emerald-200"
            >
              <span>Coba Mode B Baja</span>
              <ArrowRightIcon className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* RIGHT: Huge Glowing SectionMorphSvg Stage (NO h-52 clipping!) */}
        <div
          data-slide-anim
          className={cn(
            glassPanelClass,
            "relative flex flex-col justify-between overflow-hidden border-cyan-500/25 p-4 sm:p-5",
          )}
        >
          {/* Subtle rotating orbital blueprint ring behind morph stage */}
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
                IWF JIS ↔ BOX Standar ↔ Custom BOX Arch Rib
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
              Civec UNJ.
            </p>
          ) : null}
        </div>
      </div>

      {/* Native <dialog> Technical Detail Modal: Full Validated vs BETA Matrix + Comparison Table */}
      <dialog
        ref={dialogRef}
        aria-labelledby="slide-02-matrix-dialog-title"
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
                DETAIL TEKNIS SLIDE 02 · MATRIKS MODUL &amp; POSISI PRODUK
              </p>
              <h3 id="slide-02-matrix-dialog-title" className="text-base font-bold text-white">
                Validated Production Core vs Modul BETA &amp; Komparasi Ekosistem
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsDetailOpen(false)}
              aria-label="Tutup detail matriks modul"
              className="cursor-pointer"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-4 max-h-[72dvh] space-y-5 overflow-y-auto pr-1">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-2.5 rounded-xl border border-emerald-400/30 bg-emerald-950/15 p-4">
                <div className="flex items-center justify-between gap-2 border-b border-emerald-500/20 pb-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-200">
                    <ShieldCheckIcon className="size-4 text-emerald-400" aria-hidden="true" />
                    Fokus Utama Tervalidasi (Production Core)
                  </span>
                  <Badge
                    variant="outline"
                    className="border-emerald-400/45 bg-emerald-500/15 font-mono text-[9px] font-bold text-emerald-200"
                  >
                    GALAT 0,00%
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
                      <strong>Peran Civec UNJ:</strong> {item.civecRelevance}
                    </p>
                  </article>
                ))}
              </div>

              <div className="space-y-2.5 rounded-xl border border-amber-400/30 bg-amber-950/15 p-4">
                <div className="flex items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                    <AlertTriangleIcon className="size-4 text-amber-400" aria-hidden="true" />
                    Modul BETA &amp; Batas Cakupan Jujur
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
                        <strong>Mengapa BETA:</strong> {item.limitationsOrRoadmap}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>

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
    </div>
  );
}
