/**
 * @file MaterialAndLoadModeSelector.tsx
 * @description Form component for Window 1:
 * - Material Selector (Beton Bertulang vs Baja Struktural)
 * - Load Mode Selector (Mode A: External Loads vs Mode B: Direct Internal Forces)
 * - 3D Concrete Sub-Mode (Solid + Potongan Ujung vs Wireframe Tulangan)
 * - Batas Lendutan Izin (L/180, L/240, L/360, L/480)
 * - Tampilan Diagram 2D & CAD Layer Visibility Toggles (SFD, BMD, NFD, TFD)
 */

"use client";

import type { ReactElement } from "react";

import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  beamSimulatorActions,
  type DiagramVisibilityFlags,
  useBeamSimulatorStore,
} from "@/state/beam-simulator-store";

const DIAGRAM_LAYERS: ReadonlyArray<{
  readonly key: keyof DiagramVisibilityFlags;
  readonly id: string;
  readonly label: string;
  readonly dotClass: string;
}> = [
  { key: "sfd", id: "check-sfd", label: "SFD (Geser)", dotClass: "bg-emerald-400" },
  { key: "bmd", id: "check-bmd", label: "BMD (Momen)", dotClass: "bg-sky-400" },
  { key: "nfd", id: "check-nfd", label: "NFD (Aksial)", dotClass: "bg-violet-400" },
  { key: "tfd", id: "check-tfd", label: "TFD (Torsi)", dotClass: "bg-amber-400" },
];

export function MaterialAndLoadModeSelector(): ReactElement {
  const {
    materialKind,
    loadingMode,
    concreteViewMode,
    deflectionLimitDenominator,
    diagramDisplayMode,
    visibleDiagrams,
  } = useBeamSimulatorStore();

  return (
    <FieldGroup className="gap-3 text-xs">
      {/* 1. Material Selector */}
      <Field>
        <FieldLabel className="text-xs font-medium text-slate-300">
          Jenis Material Struktur
        </FieldLabel>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={materialKind}
          onValueChange={(val) => {
            if (val) beamSimulatorActions.setMaterialKind(val as "STEEL" | "CONCRETE");
          }}
          className="grid w-full grid-cols-2"
        >
          <ToggleGroupItem
            value="STEEL"
            className="h-auto min-h-8 px-2 py-1.5 text-center text-[11px] leading-tight font-medium whitespace-normal data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300 sm:text-xs"
          >
            Baja (SNI 1729)
          </ToggleGroupItem>
          <ToggleGroupItem
            value="CONCRETE"
            className="h-auto min-h-8 flex-wrap justify-center gap-1 px-2 py-1.5 text-center text-[11px] leading-tight font-medium whitespace-normal data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300 sm:text-xs"
          >
            <span>Beton (SNI 2847)</span>
            <Badge
              variant="outline"
              className="h-4 border-slate-700 bg-slate-800/80 px-1 py-0 text-[9px] font-medium tracking-wider text-slate-400 uppercase"
            >
              Beta
            </Badge>
          </ToggleGroupItem>
        </ToggleGroup>
      </Field>

      {/* 2. Loading Mode Selector */}
      <Field>
        <FieldLabel className="text-xs font-medium text-slate-300">Paradigma Pembebanan</FieldLabel>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={loadingMode}
          onValueChange={(val) => {
            if (val)
              beamSimulatorActions.setLoadingMode(
                val as "MODE_A_EXTERNAL_LOADS" | "MODE_B_DIRECT_INTERNAL_FORCES",
              );
          }}
          className="grid w-full grid-cols-2"
        >
          <ToggleGroupItem
            value="MODE_A_EXTERNAL_LOADS"
            className="h-auto min-h-8 px-2 py-1.5 text-center text-[11px] leading-tight font-medium whitespace-normal data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300 sm:text-xs"
          >
            Mode A: Beban Eksternal
          </ToggleGroupItem>
          <ToggleGroupItem
            value="MODE_B_DIRECT_INTERNAL_FORCES"
            className="h-auto min-h-8 px-2 py-1.5 text-center text-[11px] leading-tight font-medium whitespace-normal data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300 sm:text-xs"
          >
            Mode B: Gaya Dalam
          </ToggleGroupItem>
        </ToggleGroup>
      </Field>

      {/* 3. Sub-Mode Beton 3D (Hanya tampil jika Beton) */}
      {materialKind === "CONCRETE" ? (
        <Field>
          <FieldLabel className="text-xs font-medium text-slate-300">
            Sub-Mode Visualisasi Beton 3D
          </FieldLabel>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            value={concreteViewMode}
            onValueChange={(val) => {
              if (val)
                beamSimulatorActions.setConcreteViewMode(
                  val as "SOLID_WITH_END_SECTION" | "WIREFRAME_REBAR_CAGE",
                );
            }}
            className="grid w-full grid-cols-2"
          >
            <ToggleGroupItem
              value="SOLID_WITH_END_SECTION"
              className="h-auto min-h-8 px-2 py-1.5 text-center text-[11px] leading-tight font-medium whitespace-normal data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300 sm:text-xs"
            >
              Solid + Potongan
            </ToggleGroupItem>
            <ToggleGroupItem
              value="WIREFRAME_REBAR_CAGE"
              className="h-auto min-h-8 px-2 py-1.5 text-center text-[11px] leading-tight font-medium whitespace-normal data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300 sm:text-xs"
            >
              Wireframe Tulangan
            </ToggleGroupItem>
          </ToggleGroup>
        </Field>
      ) : null}

      {/* 4. Batas Lendutan Izin */}
      <Field>
        <FieldLabel className="text-xs font-medium text-slate-300">
          Batas Lendutan Izin SNI
        </FieldLabel>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={String(deflectionLimitDenominator)}
          onValueChange={(val) => {
            if (val)
              beamSimulatorActions.setDeflectionLimitDenominator(
                Number(val) as 180 | 240 | 360 | 480,
              );
          }}
          className="grid w-full grid-cols-4"
        >
          {([180, 240, 360, 480] as const).map((denom) => (
            <ToggleGroupItem
              key={denom}
              value={String(denom)}
              className="h-8 font-mono text-xs tabular-nums data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300"
            >
              L/{denom}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>

      {/* 5. Tampilan Diagram Gaya Dalam */}
      <Field>
        <FieldLabel className="text-xs font-medium text-slate-300">
          Mode Tampilan Diagram 2D
        </FieldLabel>
        <Select
          value={diagramDisplayMode}
          onValueChange={(val) =>
            beamSimulatorActions.setDiagramDisplayMode(
              val as "IN_PLACE_BEAM_AXIS" | "STACKED_VERTICAL" | "FLOATING_WINDOW",
            )
          }
        >
          <SelectTrigger className="h-8 w-full border-slate-800 bg-slate-900/70 text-xs text-slate-100">
            <SelectValue placeholder="Pilih mode diagram..." />
          </SelectTrigger>
          <SelectContent onPointerDown={(e) => e.stopPropagation()}>
            <SelectGroup>
              <SelectItem value="IN_PLACE_BEAM_AXIS" className="text-xs">
                Mode 1: Bertumpuk di As Balok
              </SelectItem>
              <SelectItem value="STACKED_VERTICAL" className="text-xs">
                Mode 2: Sejajar Vertikal ke Bawah
              </SelectItem>
              <SelectItem value="FLOATING_WINDOW" className="text-xs">
                Mode 3: Jendela Khusus Terpisah
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        {/* CAD Layer Visibility Toggles */}
        <FieldSet className="mt-2 gap-1.5">
          <FieldLegend
            variant="label"
            className="text-[11px] font-medium tracking-wider text-slate-400 uppercase"
          >
            Layer Bidang Gaya Dalam
          </FieldLegend>
          <div className="grid grid-cols-1 gap-1.5 min-[300px]:grid-cols-2">
            {DIAGRAM_LAYERS.map((layer) => (
              <Field
                key={layer.key}
                orientation="horizontal"
                className="min-w-0 items-center gap-2 rounded-md border border-slate-800/80 bg-slate-900/45 px-2 py-1.5 transition-colors hover:border-slate-700/80"
              >
                <Checkbox
                  id={layer.id}
                  checked={visibleDiagrams[layer.key]}
                  onCheckedChange={() => beamSimulatorActions.toggleDiagramVisibility(layer.key)}
                />
                <FieldLabel
                  htmlFor={layer.id}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-xs leading-tight font-medium text-slate-200"
                >
                  <span
                    aria-hidden
                    className={`size-1.5 shrink-0 rounded-full ${layer.dotClass}`}
                  />
                  <span className="truncate">{layer.label}</span>
                </FieldLabel>
              </Field>
            ))}
          </div>
        </FieldSet>
      </Field>
    </FieldGroup>
  );
}

export default MaterialAndLoadModeSelector;
