"use client";

import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  CpuIcon,
  LayersIcon,
  ShieldCheckIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { SectionMorphSvg } from "@/components/presentation/visuals/SectionMorphSvg";
import { Badge } from "@/components/ui/badge";
import { IBDS_SCOPE_MATRIX } from "@/data/presentation/civec-case-study";
import { cn } from "@/lib/utils";

export interface AppIdentityAndFeaturesSectionProps {
  readonly motionPaused?: boolean;
}

const HYBRID_ARCHITECTURE_PILLARS = [
  {
    code: "RUST WASM · 104,6 KB",
    title: "Solver Zero-Copy 256 Stasiun",
    desc: "SolverWorkspace pra-alokasi (65.536 float) di memori linear tanpa GC churn untuk interaksi 60–120 FPS.",
    accent: "text-cyan-300",
  },
  {
    code: "NEXT.JS 16 + BUN 1.4.4",
    title: "Compile-Time Macro O(log N)",
    desc: "90 IWF + 23 BOX + 2.500 Custom BOX r=0 dihitung saat build-time dan dicari secara logaritmik.",
    accent: "text-emerald-300",
  },
  {
    code: "WEBGL2 MURNI + PWA",
    title: "Simulator Ringan Lintas Perangkat",
    desc: "Viewport ekstrusi 3D WebGL2 murni di simulator, adaptif Desktop Workstation vs Android Field Companion.",
    accent: "text-violet-300",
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
    cae: "Sangat kuat di FEA global, input custom plate lebih panjang",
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
}: AppIdentityAndFeaturesSectionProps): ReactElement {
  const validatedModules = IBDS_SCOPE_MATRIX.filter((item) => item.maturityStatus === "validated");
  const betaModules = IBDS_SCOPE_MATRIX.filter((item) => item.maturityStatus === "beta");

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className={cn(glassPanelClass, "flex flex-col justify-between gap-4 p-5")}>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-cyan-400/35 bg-cyan-500/10 font-mono text-[10px] text-cyan-300"
              >
                <CpuIcon className="mr-1 size-3" aria-hidden="true" />
                ARSITEKTUR HYBRID OPTION B
              </Badge>
              <Badge
                variant="outline"
                className="border-emerald-400/35 bg-emerald-500/10 font-mono text-[10px] text-emerald-200"
              >
                CLIENT-SIDE COMPUTE · ZERO SERVER COST
              </Badge>
            </div>
            <h3 className="mt-2.5 text-base font-bold text-slate-100 sm:text-lg">
              Apa Itu erzysh-IBDS?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300/90 sm:text-sm">
              <strong className="text-slate-100">
                Interactive 3D Beam Deflection &amp; Structural Design Simulator
              </strong>{" "}
              adalah perangkat lunak rekayasa struktur berbasis web/PWA untuk analisis mekanika
              balok 1D (Mode A beban eksternal &amp; Mode B gaya dalam langsung dari SAP2000) serta
              optimasi penampang baja patuh <strong className="text-cyan-200">SNI 1729:2020</strong>
              . Lahir dari kebutuhan iterasi cepat elemen{" "}
              <strong className="text-emerald-300">Jembatan Pelengkung Baja Padmadhara</strong>.
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            {HYBRID_ARCHITECTURE_PILLARS.map((pillar) => (
              <div
                key={pillar.code}
                className="rounded-lg border border-cyan-500/15 bg-[#060d19]/80 p-3"
              >
                <p className={cn("font-mono text-[10px] font-bold", pillar.accent)}>
                  {pillar.code}
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-100">{pillar.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className={cn(glassPanelClass, "flex flex-col justify-between p-4 sm:p-5")}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                MORPHING PENAMPANG BAJA (SVG)
              </p>
              <p className="text-xs font-semibold text-slate-200">
                IWF JIS ↔ BOX Standar ↔ Custom BOX Arch Rib
              </p>
            </div>
            <LayersIcon className="size-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-3 flex flex-1 items-center justify-center rounded-lg border border-cyan-500/15 bg-[#050b16]/90 p-2">
            <SectionMorphSvg paused={motionPaused} className="h-52 w-full max-w-[340px]" />
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
            Generator <strong className="text-cyan-200">Custom Parametric BOX (r = 0)</strong>{" "}
            dibangun khusus untuk pelat las non-standar seperti{" "}
            <code className="font-mono text-cyan-300">BOX 800×600×35</code> &amp;{" "}
            <code className="font-mono text-cyan-300">BOX 450×200×20</code> pada Civec UNJ.
          </p>
        </div>
      </div>

      {/* 2-Column Maturity Matrix: Validated Core vs BETA */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div
          className={cn(
            glassPanelClass,
            "flex flex-col gap-3 border-emerald-400/35 bg-linear-to-b from-emerald-950/20 to-[#0a1322]/90 p-4 sm:p-5",
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/20 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="size-4 text-emerald-400" aria-hidden="true" />
              <h3 className="text-sm font-bold text-emerald-200">
                Fokus Utama Tervalidasi (Production Core)
              </h3>
            </div>
            <Badge
              variant="outline"
              className="border-emerald-400/45 bg-emerald-500/15 font-mono text-[10px] font-bold text-emerald-200"
            >
              TERVALIDASI · GALAT 0,00%
            </Badge>
          </div>

          <div className="space-y-3">
            {validatedModules.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-emerald-500/20 bg-[#06111c]/85 p-3.5 transition-colors hover:border-emerald-400/45"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-100 sm:text-sm">{item.title}</h4>
                  <CheckCircle2Icon
                    className="mt-0.5 size-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 font-mono text-[10px] text-emerald-300/90">
                  {item.standardOrEngine}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.summary}</p>
                <p className="mt-2 rounded border border-emerald-500/15 bg-emerald-500/5 px-2.5 py-1.5 text-[11px] leading-relaxed text-emerald-100/90">
                  <strong className="text-emerald-300">Peran di Civec UNJ: </strong>
                  {item.civecRelevance}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div
          className={cn(
            glassPanelClass,
            "flex flex-col gap-3 border-amber-400/35 bg-linear-to-b from-amber-950/20 to-[#0a1322]/90 p-4 sm:p-5",
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangleIcon className="size-4 text-amber-400" aria-hidden="true" />
              <h3 className="text-sm font-bold text-amber-200">
                Modul BETA &amp; Batas Cakupan Jujur
              </h3>
            </div>
            <Badge
              variant="outline"
              className="inline-flex items-center gap-1.5 border-amber-400/50 bg-amber-500/15 font-mono text-[10px] font-bold text-amber-200"
            >
              <span
                aria-hidden="true"
                className="erzysh-pres-beta-pulse size-1.5 rounded-full bg-amber-400"
              />
              BETA · DALAM PENGEMBANGAN
            </Badge>
          </div>

          <div className="space-y-3">
            {betaModules.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-amber-500/20 bg-[#120f08]/75 p-3.5 transition-colors hover:border-amber-400/45"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-100 sm:text-sm">{item.title}</h4>
                  <span className="shrink-0 rounded border border-amber-400/45 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300">
                    BETA
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-amber-300/90">
                  {item.standardOrEngine}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.summary}</p>
                {item.limitationsOrRoadmap ? (
                  <p className="mt-2 rounded border border-amber-500/20 bg-amber-500/5 px-2.5 py-1.5 text-[11px] leading-relaxed text-amber-100/90">
                    <strong className="text-amber-300">Mengapa Masih BETA: </strong>
                    {item.limitationsOrRoadmap}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Product Position Table */}
      <div className={cn(glassPanelClass, "overflow-hidden p-4")}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-400">
              POSISI PRODUK DI EKOSISTEM REKAYASA
            </p>
            <h3 className="text-sm font-bold text-slate-100">
              Komparasi: erzysh-IBDS vs Spreadsheet Manual vs Software CAE Desktop
            </h3>
          </div>
          <Link
            href="/simulator?mode=MODE_B_DIRECT_INTERNAL_FORCES"
            prefetch={false}
            className="no-print inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-cyan-300 hover:text-cyan-200"
          >
            <span>Buka Mode B Baja</span>
            <ArrowRightIcon className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div
          className="erzysh-table-wrapper"
          tabIndex={0}
          role="region"
          aria-labelledby="comparison-table-caption"
        >
          <table className="erzysh-responsive-table text-left text-xs">
            <caption id="comparison-table-caption" className="sr-only">
              Perbandingan erzysh-IBDS dengan Spreadsheet Manual dan Software CAE Desktop Berat
            </caption>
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
                  <th scope="row" className="px-3 py-2.5 font-semibold text-slate-100">
                    {row.aspect}
                  </th>
                  <td data-label="erzysh-IBDS" className="px-3 py-2.5 text-cyan-200">
                    {row.ibds}
                  </td>
                  <td data-label="Spreadsheet" className="px-3 py-2.5 text-slate-300">
                    {row.excel}
                  </td>
                  <td data-label="CAE Desktop" className="px-3 py-2.5 text-slate-400">
                    {row.cae}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
