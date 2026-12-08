/**
 * @file SteelOptimizationRankingTable.tsx
 * @description Ranking table & summary card for SNI 1729:2020 structural steel optimization:
 * - Optimal governing profile recommendation (lightest compliant section)
 * - Highlights custom-generated parametric hollow box sections (`isCustomGenerated`)
 * - Destructive error banner when demands exceed catalog capacity (`solverError`)
 * - Interactive clickable candidate ranking rows to inspect/select alternative profiles
 * - Exact 2D SVG technical cross-section preview using true catalog H, B, tw, tf, r, t
 */

"use client";

import {
  AlertTriangle,
  Download,
  FileSpreadsheet,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import React, { type ReactElement } from "react";

import { SteelProfileCrossSectionSvg } from "@/components/canvas/SteelProfileCrossSectionSvg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { buildSteelTabelBajaXlsx } from "@/core/exporters/excel-steel-table-exporter";
import type { SteelOptimizationResult } from "@/core/steel/steel-section-optimizer";
import { cn } from "@/lib/utils";
import { beamSimulatorActions, useBeamSimulatorStore } from "@/state/beam-simulator-store";
import type { SteelOptimizationCandidate } from "@/types/steel-sni1729-types";

export interface SteelOptimizationRankingTableProps {
  readonly result: SteelOptimizationResult | null;
  readonly onOpenExportModal?: () => void;
}

/**
 * Renders the SNI 1729:2020 steel profile optimization summary, 2D SVG cross-section,
 * interactive alternative profile table, custom parametric badges, and error diagnostics.
 *
 * @param props Optimization result and optional export modal callback.
 * @returns React element displaying steel optimization results.
 * @example
 * <SteelOptimizationRankingTable result={steelResult} />
 */
export function SteelOptimizationRankingTable({
  result,
  onOpenExportModal,
}: SteelOptimizationRankingTableProps): ReactElement {
  const {
    solverError,
    selectedSteelProfileName,
    governingForces,
    steelProfileType,
    customBoxConfig,
  } = useBeamSimulatorStore();

  if (solverError) {
    return (
      <div className="flex flex-col gap-2.5 text-xs">
        <div
          role="alert"
          className="rounded-lg border border-rose-500/40 bg-rose-950/35 p-3 text-xs leading-relaxed text-rose-200"
        >
          <div className="flex items-center gap-1.5 font-semibold text-rose-300">
            <AlertTriangle className="size-3.5 shrink-0" />
            Tidak Ada Profil Baja yang Memenuhi Syarat
          </div>
          <p className="mt-1.5 text-[11px] text-rose-200/90">{solverError}</p>
          <div className="mt-2 rounded border border-rose-500/25 bg-slate-950/60 p-2 font-mono text-[10px] text-slate-300 tabular-nums">
            Mux = {governingForces.absoluteMaxMux.toFixed(1)} kNm · Muy ={" "}
            {governingForces.absoluteMaxMuy.toFixed(1)} kNm · Vu ={" "}
            {governingForces.absoluteMaxVu.toFixed(1)} kN · Pu ={" "}
            {governingForces.absoluteMaxPu.toFixed(1)} kN
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() =>
                beamSimulatorActions.setSteelParameters({
                  grade: "BJ_55",
                  maxHeightMm: undefined,
                  maxWidthMm: undefined,
                  selectedProfileName: null,
                })
              }
              className="h-7 border-slate-700 bg-slate-900/80 text-[11px] font-medium text-slate-200 hover:border-sky-500/50 hover:bg-slate-800 hover:text-sky-200"
            >
              Naikkan ke BJ 55 & Hapus Batas Hmax
            </Button>

            {steelProfileType === "BOX" && !customBoxConfig.enabled ? (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() =>
                  beamSimulatorActions.setSteelParameters({
                    customBoxConfig: { enabled: true },
                    selectedProfileName: null,
                  })
                }
                className="h-7 gap-1 border-sky-500/40 bg-sky-500/10 text-[11px] font-medium text-sky-300 hover:bg-sky-500/20"
              >
                <SlidersHorizontal className="size-3" />
                Aktifkan BOX Custom (t = 20–35 mm)
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  if (!result || !result.bestCandidate) {
    return (
      <Empty className="py-6 text-center">
        <EmptyDescription className="text-xs text-slate-400">
          Menunggu hasil kalkulasi gaya dalam untuk mencari profil baja ekonomis…
        </EmptyDescription>
      </Empty>
    );
  }

  const { bestCandidate, compliantCandidates } = result;
  const props = bestCandidate.properties;
  const isSafeDcr = Number(bestCandidate.governingDcr) <= 1.0;

  const handleExportExcel = (): void => {
    const bytes = buildSteelTabelBajaXlsx(result);
    const blob = new Blob([bytes.buffer as ArrayBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `IBDS_Tabel_Baja_${result.profileType}_${bestCandidate.grade.grade}.xlsx`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-w-0 flex-col gap-2.5 text-xs">
      {/* 1. Header Rekomendasi Teratas */}
      <Card size="sm" className="min-w-0 rounded-lg border-slate-800/90 bg-slate-900/55">
        <CardContent className="flex items-start justify-between gap-2 p-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                Profil Terpilih · SNI 1729
              </span>
              {props.isCustomGenerated ? (
                <Badge
                  variant="outline"
                  className="h-4 border-slate-700 bg-slate-800/90 px-1.5 text-[9px] font-medium text-slate-200"
                >
                  Parametrik
                </Badge>
              ) : null}
              {selectedSteelProfileName ? (
                <Badge
                  variant="outline"
                  className="h-4 border-amber-500/35 bg-amber-500/10 px-1.5 text-[9px] font-medium text-amber-300"
                >
                  Manual
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="h-4 border-sky-500/35 bg-sky-500/10 px-1.5 text-[9px] font-medium text-sky-300"
                >
                  Auto Ekonomis
                </Badge>
              )}
            </div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-100">{props.name}</div>
            <div className="mt-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
              {bestCandidate.grade.grade.replace("_", " ")} (fy = {Number(bestCandidate.grade.fy)}{" "}
              MPa) · {Number(props.unitWeightKgPerM).toFixed(1)} kg/m
            </div>
          </div>

          <div className="shrink-0 text-right">
            <span className="text-[10px] font-medium tracking-wider whitespace-nowrap text-slate-400 uppercase">
              Efisiensi DCR
            </span>
            <div className="mt-0.5 flex justify-end">
              <Badge
                variant="outline"
                className={cn(
                  "font-mono text-xs font-semibold tabular-nums",
                  isSafeDcr
                    ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                    : "border-rose-500/40 bg-rose-500/10 text-rose-300",
                )}
              >
                {(Number(bestCandidate.governingDcr) * 100).toFixed(1)}%
              </Badge>
            </div>
            {selectedSteelProfileName ? (
              <button
                type="button"
                onClick={() =>
                  beamSimulatorActions.setSteelParameters({ selectedProfileName: null })
                }
                className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium text-sky-400 hover:text-sky-300"
              >
                <RotateCcw className="size-2.5" />
                Reset Auto
              </button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* 2. Potongan SVG 2D Profil Baja */}
      <div className="flex justify-center py-0.5">
        <SteelProfileCrossSectionSvg
          profileType={result.profileType}
          profileName={props.name}
          depthH={Number(props.H)}
          widthB={Number(props.B)}
          webThicknessTw={Number(props.tw)}
          flangeThicknessTf={Number(props.tf)}
          boxThicknessT={Number(props.t ?? props.tw)}
          filletRadiusR={Number(props.r ?? 0)}
          width={230}
          height={185}
        />
      </div>

      {/* 3. Detail Kapasitas & Evaluasi Kelangsingan */}
      <Card size="sm" className="min-w-0 rounded-lg border-slate-800/90 bg-slate-900/55">
        <CardContent className="flex flex-col gap-1 p-2.5 text-[11px] leading-relaxed text-slate-300">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-slate-400">Klasifikasi</span>
            <span className="text-right font-medium text-slate-100">
              {bestCandidate.compactness.governingClassification === "COMPACT"
                ? "Kompak"
                : bestCandidate.compactness.governingClassification === "NON_COMPACT"
                  ? "Non-Kompak"
                  : "Langsing"}{" "}
              <span className="text-[10px] font-normal text-slate-400">
                (F: {bestCandidate.compactness.flangeClassification} · W:{" "}
                {bestCandidate.compactness.webClassification})
              </span>
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-slate-400">Tekuk LTB</span>
            <span className="font-medium text-slate-100">
              {bestCandidate.ltb.governingZone === "ZONE_1_PLASTIC"
                ? "Zona 1 (Plastis Penuh)"
                : bestCandidate.ltb.governingZone === "ZONE_2_INELASTIC_LTB"
                  ? "Zona 2 (Inelastis)"
                  : "Zona 3 (Tekuk Elastis)"}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2 border-t border-slate-800/80 pt-1 font-mono text-[10px] text-slate-400 tabular-nums">
            <span>
              φMnx ={" "}
              <strong className="text-slate-200">
                {Number(bestCandidate.ltb.designFlexuralPhiMn).toFixed(1)} kNm
              </strong>
            </span>
            <span>
              Ix ={" "}
              <strong className="text-slate-200">{(Number(props.Ix) / 1e4).toFixed(0)} cm⁴</strong>
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 4. Tabel Peringkat Kandidat (Klik baris untuk memilih profil) */}
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className="min-w-0 text-[11px] font-medium tracking-wider text-slate-400 uppercase">
            Peringkat Profil Ekonomis
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <span className="font-mono text-[10px] whitespace-nowrap text-slate-500 tabular-nums">
              {compliantCandidates.length} / {result.evaluatedCount} lulus
            </span>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={handleExportExcel}
              title="Ekspor semua profil ekonomis ke Excel (.xlsx) format TABEL BAJA"
              className="h-6 gap-1 border-emerald-500/40 bg-emerald-500/10 px-2 text-[10px] font-medium text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-200"
            >
              <FileSpreadsheet className="size-3" />
              Excel (.xlsx)
            </Button>
          </div>
        </div>
        <ScrollArea className="h-44 w-full min-w-0 rounded-lg border border-slate-800/90 bg-slate-950/50 sm:h-40">
          <Table className="text-[11px]">
            <TableHeader>
              <TableRow className="border-slate-800/80 hover:bg-transparent">
                <TableHead className="h-7 px-2 text-left text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                  Profil
                </TableHead>
                <TableHead className="h-7 px-2 text-right text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                  DCR
                </TableHead>
                <TableHead className="h-7 px-2 text-right text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                  Berat
                </TableHead>
                <TableHead className="h-7 px-2 text-center text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {compliantCandidates.slice(0, 10).map((c: SteelOptimizationCandidate) => {
                const isSelected = c.properties.name === bestCandidate.properties.name;
                return (
                  <TableRow
                    key={`${c.properties.name}-${c.grade.grade}`}
                    onClick={() =>
                      beamSimulatorActions.setSteelParameters({
                        selectedProfileName: c.properties.name,
                      })
                    }
                    className={cn(
                      "cursor-pointer border-slate-800/60 transition-colors hover:bg-slate-800/50",
                      isSelected && "bg-sky-500/12",
                    )}
                  >
                    <TableCell className="px-2 py-1.5 font-mono text-[11px] font-medium text-slate-200">
                      <div className="flex items-center gap-1.5">
                        <span
                          aria-hidden
                          className={cn(
                            "size-1.5 shrink-0 rounded-full",
                            isSelected ? "bg-sky-400" : "bg-transparent",
                          )}
                        />
                        <span className={cn(isSelected && "font-semibold text-sky-300")}>
                          {c.properties.name}
                        </span>
                        {c.properties.isCustomGenerated ? (
                          <Badge
                            variant="outline"
                            className="h-3.5 border-slate-700 bg-slate-800/90 px-1 py-0 font-sans text-[8px] font-medium text-slate-300"
                          >
                            Parametrik
                          </Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="px-2 py-1.5 text-right font-mono text-[11px] text-slate-200 tabular-nums">
                      {(Number(c.governingDcr) * 100).toFixed(1)}%
                    </TableCell>
                    <TableCell className="px-2 py-1.5 text-right font-mono text-[11px] text-slate-400 tabular-nums">
                      {Number(c.properties.unitWeightKgPerM).toFixed(1)} kg/m
                    </TableCell>
                    <TableCell className="px-2 py-1.5 text-center">
                      <Badge
                        variant="outline"
                        className={cn(
                          "h-4 px-1.5 py-0 text-[9px] font-medium",
                          c.status === "OPTIMAL"
                            ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                            : "border-slate-700/80 bg-slate-800/70 text-slate-400",
                        )}
                      >
                        {c.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>

      {/* 5. Tombol Ekspor CAD / CAE */}
      {onOpenExportModal ? (
        <Button
          type="button"
          data-tutorial-export-trigger="true"
          onClick={onOpenExportModal}
          className="mt-0.5 h-auto min-h-8 w-full gap-1.5 bg-sky-500 py-1.5 text-center text-xs leading-snug font-semibold whitespace-normal text-slate-950 shadow-xs hover:bg-sky-400"
        >
          <Download className="size-3.5 shrink-0" />
          Ekspor CAD (.dxf), SAP2000 (.s2k), & STEP (.step)
        </Button>
      ) : null}
    </div>
  );
}

export default SteelOptimizationRankingTable;
