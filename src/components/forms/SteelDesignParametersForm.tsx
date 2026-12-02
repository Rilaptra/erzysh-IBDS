/**
 * @file SteelDesignParametersForm.tsx
 * @description Form component for structural steel design parameters (SNI 1729:2020):
 * - Profile type filter (IWF vs BOX)
 * - Parametric Custom Hollow Box (HSS) Generator & Optimizer controls (step 50 mm, thickness 20–35 mm)
 * - Steel material grade (BJ 34 s/d BJ 55)
 * - Lateral unbraced length Lb (m) for LTB analysis
 * - Maximum geometric depth Hmax and flange width Bmax filters
 */

"use client";

import { RotateCcw } from "lucide-react";
import React, { type ReactElement, useMemo } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { generateCustomBoxCatalog } from "@/core/steel/steel-section-optimizer";
import { beamSimulatorActions, useBeamSimulatorStore } from "@/state/beam-simulator-store";
import type { CustomBoxShapeRule, SteelGrade, SteelProfileType } from "@/types/steel-sni1729-types";

const STEEL_GRADES: Array<{ value: SteelGrade; label: string }> = [
  { value: "BJ_34", label: "BJ 34 (fy = 210 MPa, fu = 340 MPa)" },
  { value: "BJ_37", label: "BJ 37 (fy = 240 MPa, fu = 370 MPa)" },
  { value: "BJ_41", label: "BJ 41 (fy = 250 MPa, fu = 410 MPa)" },
  { value: "BJ_50", label: "BJ 50 (fy = 290 MPa, fu = 500 MPa)" },
  { value: "BJ_55", label: "BJ 55 (fy = 410 MPa, fu = 550 MPa)" },
];

/**
 * Renders the SNI 1729:2020 Steel Design Parameters form, including the optional
 * Parametric Custom Box Hollow Section Generator when `steelProfileType === "BOX"`.
 *
 * @returns React element for steel design parameter configuration.
 * @example
 * <SteelDesignParametersForm />
 */
export function SteelDesignParametersForm(): ReactElement {
  const {
    steelProfileType,
    steelGrade,
    steelUnbracedLengthLbM,
    steelMaxHeightMm,
    steelMaxWidthMm,
    customBoxConfig,
  } = useBeamSimulatorStore();

  const generatedBoxCount = useMemo(() => {
    if (steelProfileType !== "BOX" || !customBoxConfig.enabled) {
      return 0;
    }
    return generateCustomBoxCatalog(customBoxConfig).length;
  }, [steelProfileType, customBoxConfig]);

  return (
    <FieldGroup className="gap-3 text-xs">
      {/* 1. Tipe Penampang Baja */}
      <Field>
        <FieldLabel className="text-xs font-medium text-slate-300">
          Tipe Penampang Baja Standar
        </FieldLabel>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={steelProfileType}
          onValueChange={(val) => {
            if (val)
              beamSimulatorActions.setSteelParameters({
                profileType: val as SteelProfileType,
              });
          }}
          className="grid w-full grid-cols-2"
        >
          <ToggleGroupItem
            value="IWF"
            className="h-8 px-2 text-center text-xs font-medium data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300"
          >
            IWF / H-Beam
          </ToggleGroupItem>
          <ToggleGroupItem
            value="BOX"
            className="h-8 px-2 text-center text-xs font-medium data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300"
          >
            BOX / Hollow HSS
          </ToggleGroupItem>
        </ToggleGroup>
      </Field>

      {/* 1b. Panel Generator Parametrik BOX Hollow Custom (Khusus jika tipe = BOX) */}
      {steelProfileType === "BOX" ? (
        <div className="rounded-lg border border-slate-800/90 bg-slate-900/55 p-3">
          {/* Header 1-baris ringkas */}
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="toggle-custom-box-generator"
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2"
            >
              <Checkbox
                id="toggle-custom-box-generator"
                checked={customBoxConfig.enabled}
                onCheckedChange={(checked) =>
                  beamSimulatorActions.setSteelParameters({
                    customBoxConfig: { enabled: Boolean(checked) },
                  })
                }
              />
              <span className="truncate text-xs font-semibold text-slate-100">
                Custom BOX Parametrik
              </span>
            </label>

            {customBoxConfig.enabled ? (
              <Badge
                variant="outline"
                className="h-5 shrink-0 border-slate-700 bg-slate-800/90 px-1.5 py-0 font-mono text-[10px] font-medium text-slate-300 tabular-nums"
              >
                {generatedBoxCount} profil
              </Badge>
            ) : null}
          </div>

          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            Generator hollow box ringan di luar katalog JIS G 3466 sesuai SNI 1729:2020.
          </p>

          {customBoxConfig.enabled ? (
            <div className="mt-2.5 flex flex-col gap-2.5 border-t border-slate-800/80 pt-2.5">
              {/* Aturan Bentuk Penampang + Reset Default */}
              <Field>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <FieldLabel className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                    Aturan Bentuk
                  </FieldLabel>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() =>
                      beamSimulatorActions.setSteelParameters({
                        customBoxConfig: {
                          enabled: true,
                          hMinMm: 200,
                          hMaxMm: 600,
                          bMinMm: 200,
                          bMaxMm: 600,
                          dimensionStepMm: 50,
                          tMinMm: 20,
                          tMaxMm: 35,
                          thicknessStepMm: 5,
                          shapeRule: "ALL",
                        },
                      })
                    }
                    className="h-5 gap-1 px-1.5 text-[10px] font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                  >
                    <RotateCcw className="size-2.5" />
                    Reset Default
                  </Button>
                </div>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  size="sm"
                  value={customBoxConfig.shapeRule}
                  onValueChange={(val) => {
                    if (val) {
                      beamSimulatorActions.setSteelParameters({
                        customBoxConfig: {
                          shapeRule: val as CustomBoxShapeRule,
                        },
                      });
                    }
                  }}
                  className="grid w-full grid-cols-3"
                >
                  <ToggleGroupItem
                    value="ALL"
                    className="h-7 px-1 text-center text-[11px] font-medium data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300"
                  >
                    Semua
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="SQUARE_ONLY"
                    className="h-7 px-1 text-center text-[11px] font-medium data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300"
                  >
                    Persegi
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="RECTANGULAR_ONLY"
                    className="h-7 px-1 text-center text-[11px] font-medium data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300"
                  >
                    Persegi Panjang
                  </ToggleGroupItem>
                </ToggleGroup>
              </Field>

              {/* Rentang Dimensi H, B, t & Step — 100% uniform neutral slate labels */}
              <div className="grid grid-cols-2 gap-2">
                <Field>
                  <FieldLabel className="text-[11px] font-medium text-slate-400">Hmin</FieldLabel>
                  <InputGroup className="h-8 border-slate-800 bg-slate-950/60">
                    <InputGroupInput
                      type="number"
                      step={customBoxConfig.dimensionStepMm}
                      min={100}
                      className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums"
                      value={customBoxConfig.hMinMm}
                      onChange={(e) =>
                        beamSimulatorActions.setSteelParameters({
                          customBoxConfig: {
                            hMinMm: Math.max(100, Number.parseFloat(e.target.value) || 200),
                          },
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      mm
                    </InputGroupAddon>
                  </InputGroup>
                </Field>

                <Field>
                  <FieldLabel className="text-[11px] font-medium text-slate-400">Hmax</FieldLabel>
                  <InputGroup className="h-8 border-slate-800 bg-slate-950/60">
                    <InputGroupInput
                      type="number"
                      step={customBoxConfig.dimensionStepMm}
                      min={100}
                      className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums"
                      value={customBoxConfig.hMaxMm}
                      onChange={(e) =>
                        beamSimulatorActions.setSteelParameters({
                          customBoxConfig: {
                            hMaxMm: Math.max(100, Number.parseFloat(e.target.value) || 600),
                          },
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      mm
                    </InputGroupAddon>
                  </InputGroup>
                </Field>

                <Field>
                  <FieldLabel className="text-[11px] font-medium text-slate-400">Bmin</FieldLabel>
                  <InputGroup className="h-8 border-slate-800 bg-slate-950/60">
                    <InputGroupInput
                      type="number"
                      step={customBoxConfig.dimensionStepMm}
                      min={100}
                      className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums"
                      value={customBoxConfig.bMinMm}
                      onChange={(e) =>
                        beamSimulatorActions.setSteelParameters({
                          customBoxConfig: {
                            bMinMm: Math.max(100, Number.parseFloat(e.target.value) || 200),
                          },
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      mm
                    </InputGroupAddon>
                  </InputGroup>
                </Field>

                <Field>
                  <FieldLabel className="text-[11px] font-medium text-slate-400">Bmax</FieldLabel>
                  <InputGroup className="h-8 border-slate-800 bg-slate-950/60">
                    <InputGroupInput
                      type="number"
                      step={customBoxConfig.dimensionStepMm}
                      min={100}
                      className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums"
                      value={customBoxConfig.bMaxMm}
                      onChange={(e) =>
                        beamSimulatorActions.setSteelParameters({
                          customBoxConfig: {
                            bMaxMm: Math.max(100, Number.parseFloat(e.target.value) || 600),
                          },
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      mm
                    </InputGroupAddon>
                  </InputGroup>
                </Field>

                <Field>
                  <FieldLabel className="text-[11px] font-medium text-slate-400">tmin</FieldLabel>
                  <InputGroup className="h-8 border-slate-800 bg-slate-950/60">
                    <InputGroupInput
                      type="number"
                      step={customBoxConfig.thicknessStepMm}
                      min={2}
                      className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums"
                      value={customBoxConfig.tMinMm}
                      onChange={(e) =>
                        beamSimulatorActions.setSteelParameters({
                          customBoxConfig: {
                            tMinMm: Math.max(2, Number.parseFloat(e.target.value) || 20),
                          },
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      mm
                    </InputGroupAddon>
                  </InputGroup>
                </Field>

                <Field>
                  <FieldLabel className="text-[11px] font-medium text-slate-400">tmax</FieldLabel>
                  <InputGroup className="h-8 border-slate-800 bg-slate-950/60">
                    <InputGroupInput
                      type="number"
                      step={customBoxConfig.thicknessStepMm}
                      min={2}
                      className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums"
                      value={customBoxConfig.tMaxMm}
                      onChange={(e) =>
                        beamSimulatorActions.setSteelParameters({
                          customBoxConfig: {
                            tMaxMm: Math.max(2, Number.parseFloat(e.target.value) || 35),
                          },
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      mm
                    </InputGroupAddon>
                  </InputGroup>
                </Field>

                <Field>
                  <FieldLabel className="text-[11px] font-medium text-slate-400">
                    Step ΔH/ΔB
                  </FieldLabel>
                  <InputGroup className="h-8 border-slate-800 bg-slate-950/60">
                    <InputGroupInput
                      type="number"
                      step={10}
                      min={10}
                      className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums"
                      value={customBoxConfig.dimensionStepMm}
                      onChange={(e) =>
                        beamSimulatorActions.setSteelParameters({
                          customBoxConfig: {
                            dimensionStepMm: Math.max(10, Number.parseFloat(e.target.value) || 50),
                          },
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      mm
                    </InputGroupAddon>
                  </InputGroup>
                </Field>

                <Field>
                  <FieldLabel className="text-[11px] font-medium text-slate-400">
                    Step Δt
                  </FieldLabel>
                  <InputGroup className="h-8 border-slate-800 bg-slate-950/60">
                    <InputGroupInput
                      type="number"
                      step={0.5}
                      min={0.5}
                      className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums"
                      value={customBoxConfig.thicknessStepMm}
                      onChange={(e) =>
                        beamSimulatorActions.setSteelParameters({
                          customBoxConfig: {
                            thicknessStepMm: Math.max(0.5, Number.parseFloat(e.target.value) || 5),
                          },
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      mm
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* 2. Mutu Material Baja */}
      <Field>
        <FieldLabel className="text-xs font-medium text-slate-300">
          Mutu Baja Struktural (SNI 1729 / JIS G 3101)
        </FieldLabel>
        <Select
          value={steelGrade}
          onValueChange={(val) =>
            beamSimulatorActions.setSteelParameters({
              grade: val as SteelGrade,
            })
          }
        >
          <SelectTrigger className="h-8 w-full border-slate-800 bg-slate-900/70 text-xs text-slate-100">
            <SelectValue />
          </SelectTrigger>
          <SelectContent onPointerDown={(e) => e.stopPropagation()}>
            <SelectGroup>
              {STEEL_GRADES.map((g) => (
                <SelectItem key={g.value} value={g.value} className="text-xs">
                  {g.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      {/* 3. Panjang Tak Terkekang Lateral Lb */}
      <Field>
        <FieldLabel className="text-xs font-medium text-slate-300">
          Panjang Tak Terkekang Lateral Lb
        </FieldLabel>
        <InputGroup className="h-8 border-slate-800 bg-slate-950/60">
          <InputGroupInput
            type="number"
            step="0.5"
            className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums"
            value={Number(steelUnbracedLengthLbM)}
            onChange={(e) =>
              beamSimulatorActions.setSteelParameters({
                unbracedLengthLbM: parseFloat(e.target.value) || 1,
              })
            }
          />
          <InputGroupAddon
            align="inline-end"
            className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
          >
            m
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription className="text-[11px] text-slate-500">
          Digunakan untuk analisis Tekuk Torsi Lateral (LTB SNI Bab F).
        </FieldDescription>
      </Field>

      {/* 4. Filter Batasan Geometri Maksimum (Hmax & Bmax) */}
      <div className="grid grid-cols-1 gap-2 min-[340px]:grid-cols-2">
        {(
          [
            {
              key: "maxHeightMm",
              label: "Batas Hmax",
              value: steelMaxHeightMm,
            },
            { key: "maxWidthMm", label: "Batas Bmax", value: steelMaxWidthMm },
          ] as const
        ).map(({ key, label, value }) => (
          <Field key={key}>
            <FieldLabel className="text-[11px] font-medium text-slate-300">{label}</FieldLabel>
            <InputGroup className="h-8 border-slate-800 bg-slate-950/60">
              <InputGroupInput
                type="number"
                placeholder="Tanpa batas"
                className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums placeholder:font-sans placeholder:text-[11px] placeholder:text-slate-500"
                value={value ? Number(value) : ""}
                onChange={(e) =>
                  beamSimulatorActions.setSteelParameters({
                    [key]: e.target.value ? parseFloat(e.target.value) : undefined,
                  })
                }
              />
              <InputGroupAddon
                align="inline-end"
                className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
              >
                mm
              </InputGroupAddon>
            </InputGroup>
          </Field>
        ))}
      </div>
    </FieldGroup>
  );
}

export default SteelDesignParametersForm;
