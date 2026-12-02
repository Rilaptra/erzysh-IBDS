/**
 * @file ConcreteOptimizationResultCard.tsx
 * @description Result card displaying SNI 2847:2019 reinforced concrete optimization summary:
 * - Optimal cross-section dimensions (bw x h)
 * - Longitudinal tensile reinforcement detailing (layers, rebar count & diameter, clear spacing)
 * - Compression reinforcement (A's)
 * - Flexural capacity phi*Mn & DCR
 * - Transverse shear stirrup spacing s & shear capacity phi*Vn
 */

"use client";

import { Download } from "lucide-react";
import React, { type ReactElement } from "react";

import { ConcreteCrossSectionSvg } from "@/components/canvas/ConcreteCrossSectionSvg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import type {
  ConcreteOptimizationResult,
  RebarLayerArrangement,
} from "@/types/concrete-sni2847-types";

export interface ConcreteOptimizationResultCardProps {
  readonly result: ConcreteOptimizationResult | null;
  readonly onOpenExportModal?: () => void;
}

export function ConcreteOptimizationResultCard({
  result,
  onOpenExportModal,
}: ConcreteOptimizationResultCardProps): ReactElement {
  if (!result) {
    return (
      <Empty className="py-6 text-center">
        <EmptyDescription className="text-xs text-slate-400">
          Menunggu input gaya dalam untuk menghitung desain beton SNI 2847…
        </EmptyDescription>
      </Empty>
    );
  }

  const { section, flexure, shear } = result;
  const flexureSafe = Number(flexure.flexuralDcr) <= 1.0;
  const shearSafe = Number(shear.shearDcr) <= 1.0;

  return (
    <div className="flex min-w-0 flex-col gap-2.5 text-xs">
      {/* 1. Header Ringkasan Penampang */}
      <Card size="sm" className="min-w-0 rounded-lg border-slate-800/90 bg-slate-900/55">
        <CardContent className="flex items-start justify-between gap-2 p-2.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                Dimensi Penampang
              </span>
              <Badge
                variant="outline"
                className="h-4 border-slate-700 bg-slate-800/80 px-1 py-0 text-[9px] font-medium tracking-wider text-slate-400 uppercase"
              >
                Beta
              </Badge>
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold text-slate-100 tabular-nums">
              {Number(section.bw)} × {Number(section.h)} mm
            </div>
          </div>

          <div className="shrink-0 text-right">
            <span className="text-[10px] font-medium tracking-wider whitespace-nowrap text-slate-400 uppercase">
              Rasio Tulangan (ρ)
            </span>
            <div className="mt-0.5 font-mono text-xs font-semibold text-sky-400 tabular-nums">
              {(result.reinforcementRatioRho * 100).toFixed(2)}%
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Gambar Potongan SVG 2D */}
      <div className="flex justify-center py-0.5">
        <ConcreteCrossSectionSvg result={result} width={220} height={200} />
      </div>

      {/* 3. Desain Lentur (Whitney Flexure) */}
      <Card size="sm" className="min-w-0 rounded-lg border-slate-800/90 bg-slate-900/55">
        <CardHeader className="flex flex-row items-center justify-between px-3 pt-2.5 pb-1">
          <CardTitle className="text-xs font-semibold text-slate-200">
            Tulangan Lentur (As)
          </CardTitle>
          <Badge
            variant="outline"
            className={cn(
              "h-4 px-1.5 py-0 font-mono text-[10px] font-semibold tabular-nums",
              flexureSafe
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/40 bg-rose-500/10 text-rose-300",
            )}
          >
            DCR {(Number(flexure.flexuralDcr) * 100).toFixed(1)}%
          </Badge>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 px-3 pb-2.5 text-[11px] text-slate-300">
          <div>
            <span className="text-slate-400">Tarik:</span>{" "}
            <span className="font-mono text-slate-100">
              {flexure.tensionLayers
                .map(
                  (l: RebarLayerArrangement, i: number) =>
                    `${l.barCount} D${Number(l.barDiameter)} (L${i + 1})`,
                )
                .join(", ")}
            </span>
          </div>
          <div className="font-mono text-[10px] text-slate-400 tabular-nums">
            As perlu: {Math.round(Number(flexure.requiredAs))} mm² · Terpasang:{" "}
            {Math.round(Number(flexure.providedAs))} mm²
          </div>
          <div className="font-mono text-[10px] text-slate-400 tabular-nums">
            Kapasitas φMn:{" "}
            <strong className="text-slate-200">
              {Number(flexure.designMomentPhiMn).toFixed(1)} kNm
            </strong>
          </div>
        </CardContent>
      </Card>

      {/* 4. Desain Geser (Stirrups) */}
      <Card size="sm" className="min-w-0 rounded-lg border-slate-800/90 bg-slate-900/55">
        <CardHeader className="flex flex-row items-center justify-between px-3 pt-2.5 pb-1">
          <CardTitle className="text-xs font-semibold text-slate-200">
            Sengkang Geser (Av)
          </CardTitle>
          <Badge
            variant="outline"
            className={cn(
              "h-4 px-1.5 py-0 font-mono text-[10px] font-semibold tabular-nums",
              shearSafe
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/40 bg-rose-500/10 text-rose-300",
            )}
          >
            DCR {(Number(shear.shearDcr) * 100).toFixed(1)}%
          </Badge>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 px-3 pb-2.5 text-[11px] text-slate-300">
          <div>
            <span className="text-slate-400">Sengkang:</span>{" "}
            <span className="font-mono text-slate-100 tabular-nums">
              {shear.stirrupLegs}-Kaki D{Number(shear.stirrupDiameter)} — s ={" "}
              {Number(shear.stirrupSpacing)} mm
            </span>
          </div>
          <div className="font-mono text-[10px] text-slate-400 tabular-nums">
            Kapasitas φVn:{" "}
            <strong className="text-slate-200">
              {Number(shear.designShearPhiVn).toFixed(1)} kN
            </strong>{" "}
            (Vc = {Number(shear.concreteShearStrengthVc).toFixed(1)} kN)
          </div>
        </CardContent>
      </Card>

      {/* 5. Tombol Ekspor CAD / BIM */}
      {onOpenExportModal ? (
        <Button
          type="button"
          data-tutorial-export-trigger="true"
          onClick={onOpenExportModal}
          className="mt-0.5 h-auto min-h-8 w-full gap-1.5 bg-sky-500 py-1.5 text-center text-xs leading-snug font-semibold whitespace-normal text-slate-950 shadow-xs hover:bg-sky-400"
        >
          <Download className="size-3.5 shrink-0" />
          Ekspor Gambar CAD (.dxf) & Model BIM (.ifc)
        </Button>
      ) : null}
    </div>
  );
}

export default ConcreteOptimizationResultCard;
