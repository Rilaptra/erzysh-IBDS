/**
 * @file ExternalLoadInteractiveForm.tsx
 * @description Real-time interactive form for Mode A (External Loads):
 * - Clear span length L (m)
 * - 5 Support categories (9 boundary orientations)
 * - Point loads list (P in kN, position x in m, inclination angle α in deg, eccentricity e in mm)
 * - Distributed segment loads (q in kN/m, start x1, end x2, inclination angle α in deg, eccentricity e in mm)
 * - Live orthogonal/axial/torsional decomposition readout & quick NFD/TFD visibility toggle
 */

"use client";

import { Eye, PlusIcon, XIcon } from "lucide-react";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { beamSimulatorActions, useBeamSimulatorStore } from "@/state/beam-simulator-store";
import {
  MAX_LOAD_ANGLE_DEG,
  MAX_LOAD_ECCENTRICITY_MM,
  MIN_LOAD_ANGLE_DEG,
  MIN_LOAD_ECCENTRICITY_MM,
  type SupportOrientation,
} from "@/types/beam-loading-modes";
import { kilonewton, kilonewtonPerMeter, meter } from "@/types/branded-units";

const SUPPORT_OPTIONS: Array<{ value: SupportOrientation; label: string }> = [
  { value: "PINNED_ROLLER", label: "Sendi — Rol (Simply Supported)" },
  { value: "ROLLER_PINNED", label: "Rol — Sendi" },
  { value: "CANTILEVER_LEFT", label: "Kantilever (Jepit Kiri — Bebas)" },
  { value: "CANTILEVER_RIGHT", label: "Kantilever (Bebas — Jepit Kanan)" },
  { value: "FIXED_FIXED", label: "Jepit — Jepit (Fixed End)" },
  { value: "FIXED_ROLLER", label: "Jepit — Rol" },
  { value: "ROLLER_FIXED", label: "Rol — Jepit" },
  { value: "FIXED_PINNED", label: "Jepit — Sendi" },
  { value: "PINNED_FIXED", label: "Sendi — Jepit" },
];

const ANGLE_MIN_DEG = MIN_LOAD_ANGLE_DEG;
const ANGLE_MAX_DEG = MAX_LOAD_ANGLE_DEG;
const ECCENTRICITY_MIN_MM = MIN_LOAD_ECCENTRICITY_MM;
const ECCENTRICITY_MAX_MM = MAX_LOAD_ECCENTRICITY_MM;

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.min(Math.max(val, min), max);
}

/**
 * Computes orthogonal (vertical), axial (along beam axis), and torsional components
 * for a load of magnitude `mag` inclined at `angleDeg` and offset by `eccentricityMm`.
 */
function decomposeLoad(
  mag: number,
  angleDeg: number,
  eccentricityMm: number,
): { perp: number; axial: number; torsion: number } {
  const rad = (angleDeg * Math.PI) / 180;
  const perp = mag * Math.cos(rad);
  const axial = mag * Math.sin(rad);
  const torsion = perp * (eccentricityMm / 1000);
  return { perp, axial, torsion };
}

export function ExternalLoadInteractiveForm(): ReactElement {
  const { spanLengthM, supportOrientation, pointLoads, distributedLoads, visibleDiagrams } =
    useBeamSimulatorStore();

  const handleSpanChange = (val: number): void => {
    if (val > 0) {
      beamSimulatorActions.setSpanLength(val);
    }
  };

  const handleAddPointLoad = (): void => {
    const nextId = `P${pointLoads.length + 1}`;
    beamSimulatorActions.setPointLoads([
      ...pointLoads,
      {
        id: nextId,
        magnitude: kilonewton(30),
        position: meter(Number(spanLengthM) / 2),
        angleDeg: 0,
        eccentricityMm: 0,
      },
    ]);
  };

  const handleRemovePointLoad = (index: number): void => {
    beamSimulatorActions.setPointLoads(pointLoads.filter((_, idx) => idx !== index));
  };

  const handleUpdatePointLoad = (
    index: number,
    patch: {
      magnitude?: number;
      position?: number;
      angleDeg?: number;
      eccentricityMm?: number;
    },
  ): void => {
    const updated = [...pointLoads];
    const target = updated[index];
    if (!target) return;

    updated[index] = {
      ...target,
      magnitude: patch.magnitude !== undefined ? kilonewton(patch.magnitude) : target.magnitude,
      position:
        patch.position !== undefined
          ? meter(clamp(patch.position, 0, Number(spanLengthM)))
          : target.position,
      angleDeg:
        patch.angleDeg !== undefined
          ? clamp(patch.angleDeg, ANGLE_MIN_DEG, ANGLE_MAX_DEG)
          : (target.angleDeg ?? 0),
      eccentricityMm:
        patch.eccentricityMm !== undefined
          ? clamp(patch.eccentricityMm, ECCENTRICITY_MIN_MM, ECCENTRICITY_MAX_MM)
          : (target.eccentricityMm ?? 0),
    };
    beamSimulatorActions.setPointLoads(updated);
  };

  const handleAddDistLoad = (): void => {
    const nextId = `Q${distributedLoads.length + 1}`;
    beamSimulatorActions.setDistributedLoads([
      ...distributedLoads,
      {
        id: nextId,
        magnitude: kilonewtonPerMeter(10),
        startPosition: meter(0),
        endPosition: meter(Number(spanLengthM)),
        angleDeg: 0,
        eccentricityMm: 0,
      },
    ]);
  };

  const handleRemoveDistLoad = (index: number): void => {
    beamSimulatorActions.setDistributedLoads(distributedLoads.filter((_, idx) => idx !== index));
  };

  const handleUpdateDistLoad = (
    index: number,
    patch: {
      magnitude?: number;
      angleDeg?: number;
      eccentricityMm?: number;
    },
  ): void => {
    const updated = [...distributedLoads];
    const target = updated[index];
    if (!target) return;

    updated[index] = {
      ...target,
      magnitude:
        patch.magnitude !== undefined ? kilonewtonPerMeter(patch.magnitude) : target.magnitude,
      angleDeg:
        patch.angleDeg !== undefined
          ? clamp(patch.angleDeg, ANGLE_MIN_DEG, ANGLE_MAX_DEG)
          : (target.angleDeg ?? 0),
      eccentricityMm:
        patch.eccentricityMm !== undefined
          ? clamp(patch.eccentricityMm, ECCENTRICITY_MIN_MM, ECCENTRICITY_MAX_MM)
          : (target.eccentricityMm ?? 0),
    };
    beamSimulatorActions.setDistributedLoads(updated);
  };

  const handleShowAxialTorsionDiagrams = (needNfd: boolean, needTfd: boolean): void => {
    if (needNfd) beamSimulatorActions.setDiagramVisibility("nfd", true);
    if (needTfd) beamSimulatorActions.setDiagramVisibility("tfd", true);
  };

  return (
    <FieldGroup className="gap-3 text-xs">
      {/* 1. Panjang Bentang L */}
      <Field>
        <div className="flex items-center justify-between">
          <FieldLabel className="text-xs font-medium text-slate-300">
            Panjang Bentang Balok (L)
          </FieldLabel>
          <span className="font-mono text-xs font-semibold text-sky-400 tabular-nums">
            {Number(spanLengthM).toFixed(2)} m
          </span>
        </div>
        <Slider
          min={1}
          max={24}
          step={0.25}
          value={[Number(spanLengthM)]}
          onValueChange={([val]) => {
            if (val !== undefined) handleSpanChange(val);
          }}
          className="mt-1"
        />
      </Field>

      {/* 2. Konfigurasi Tumpuan */}
      <Field>
        <FieldLabel className="text-xs font-medium text-slate-300">
          Konfigurasi Tumpuan Balok
        </FieldLabel>
        <Select
          value={supportOrientation}
          onValueChange={(val) =>
            beamSimulatorActions.setSupportOrientation(val as SupportOrientation)
          }
        >
          <SelectTrigger className="h-8 w-full border-slate-800 bg-slate-900/70 text-xs text-slate-100">
            <SelectValue placeholder="Pilih tumpuan balok..." />
          </SelectTrigger>
          <SelectContent onPointerDown={(e) => e.stopPropagation()}>
            <SelectGroup>
              {SUPPORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="text-xs">
                  {opt.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      {/* 3. Beban Titik Terpusat (P) */}
      <Field>
        <div className="mb-1 flex items-center justify-between">
          <FieldLabel className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
            Beban Titik Terpusat (P)
          </FieldLabel>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleAddPointLoad}
            className="h-6 border-slate-700/80 bg-slate-900/70 px-2 text-[11px] font-medium text-sky-300 hover:border-sky-500/50 hover:bg-sky-500/10 hover:text-sky-200"
          >
            <PlusIcon className="size-3" data-icon="inline-start" /> Tambah P
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          {pointLoads.map((pl, idx) => {
            const angle = pl.angleDeg ?? 0;
            const ecc = pl.eccentricityMm ?? 0;
            const hasDecomposition = angle !== 0 || ecc !== 0;
            const { perp, axial, torsion } = decomposeLoad(Number(pl.magnitude), angle, ecc);
            const missingNfd = angle !== 0 && !visibleDiagrams.nfd;
            const missingTfd = ecc !== 0 && !visibleDiagrams.tfd;

            return (
              <div
                key={pl.id}
                className="flex flex-col gap-1.5 rounded-lg border border-slate-800/90 bg-slate-900/55 p-2"
              >
                {/* Row 1: ID + Magnitude + Position + Delete */}
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-6 min-w-7 shrink-0 items-center justify-center rounded border border-slate-700/80 bg-slate-800/80 px-1.5 font-mono text-[11px] font-semibold text-slate-200">
                    {pl.id}
                  </span>

                  <InputGroup className="h-8 min-w-0 flex-1 border-slate-800 bg-slate-950/60">
                    <InputGroupInput
                      type="number"
                      aria-label={`Besar beban ${pl.id}`}
                      className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums"
                      value={Number(pl.magnitude)}
                      onChange={(e) =>
                        handleUpdatePointLoad(idx, {
                          magnitude: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      kN
                    </InputGroupAddon>
                  </InputGroup>

                  <InputGroup className="h-8 min-w-0 flex-1 border-slate-800 bg-slate-950/60">
                    <InputGroupAddon
                      align="inline-start"
                      className="pr-1 pl-2 font-mono text-[11px] text-slate-500"
                    >
                      x
                    </InputGroupAddon>
                    <InputGroupInput
                      type="number"
                      step="0.1"
                      aria-label={`Posisi beban ${pl.id}`}
                      className="h-8 px-1 font-mono text-xs text-slate-100 tabular-nums"
                      value={Number(pl.position)}
                      onChange={(e) =>
                        handleUpdatePointLoad(idx, {
                          position: parseFloat(e.target.value) || 0,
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

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleRemovePointLoad(idx)}
                    title={`Hapus beban ${pl.id}`}
                    className="size-7 shrink-0 text-slate-500 hover:bg-slate-800 hover:text-rose-300"
                  >
                    <XIcon className="size-3.5" />
                  </Button>
                </div>

                {/* Row 2: Inclination Angle α (°) & Lateral Eccentricity e (mm) */}
                <div className="grid grid-cols-2 gap-1.5">
                  <InputGroup
                    className="h-7 border-slate-800/90 bg-slate-950/45"
                    title="Sudut kemiringan beban α (0° = Vertikal, rentang -75° s/d +75°)"
                  >
                    <InputGroupAddon
                      align="inline-start"
                      className="pr-1 pl-2 font-mono text-[10px] text-slate-400"
                    >
                      α
                    </InputGroupAddon>
                    <InputGroupInput
                      type="number"
                      min={ANGLE_MIN_DEG}
                      max={ANGLE_MAX_DEG}
                      step={5}
                      aria-label={`Sudut α beban ${pl.id}`}
                      className="h-7 px-1 font-mono text-xs text-slate-100 tabular-nums"
                      value={angle}
                      onChange={(e) =>
                        handleUpdatePointLoad(idx, {
                          angleDeg: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      °
                    </InputGroupAddon>
                  </InputGroup>

                  <InputGroup
                    className="h-7 border-slate-800/90 bg-slate-950/45"
                    title="Eksentrisitas lateral e terhadap pusat geser (rentang -300 s/d +300 mm)"
                  >
                    <InputGroupAddon
                      align="inline-start"
                      className="pr-1 pl-2 font-mono text-[10px] text-slate-400"
                    >
                      e
                    </InputGroupAddon>
                    <InputGroupInput
                      type="number"
                      min={ECCENTRICITY_MIN_MM}
                      max={ECCENTRICITY_MAX_MM}
                      step={10}
                      aria-label={`Eksentrisitas e beban ${pl.id}`}
                      className="h-7 px-1 font-mono text-xs text-slate-100 tabular-nums"
                      value={ecc}
                      onChange={(e) =>
                        handleUpdatePointLoad(idx, {
                          eccentricityMm: parseFloat(e.target.value) || 0,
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
                </div>

                {/* Live Decomposition Readout when α ≠ 0 or e ≠ 0 */}
                {hasDecomposition ? (
                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-800/80 pt-1.5">
                    <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                      P⊥ = <strong className="text-slate-200">{perp.toFixed(1)}</strong> kN · P∥ ={" "}
                      <strong className="text-slate-200">{axial.toFixed(1)}</strong> kN (NFD) · T ={" "}
                      <strong className="text-slate-200">{torsion.toFixed(2)}</strong> kNm (TFD)
                    </span>
                    {missingNfd || missingTfd ? (
                      <button
                        type="button"
                        onClick={() => handleShowAxialTorsionDiagrams(missingNfd, missingTfd)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded border border-sky-500/40 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-300 transition-colors hover:bg-sky-500/20"
                      >
                        <Eye className="size-2.5" />
                        Tampilkan{" "}
                        {missingNfd && missingTfd ? "NFD/TFD" : missingNfd ? "NFD" : "TFD"}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </Field>

      {/* 4. Beban Merata (q) */}
      <Field>
        <div className="mb-1 flex items-center justify-between">
          <FieldLabel className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
            Beban Merata (q)
          </FieldLabel>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleAddDistLoad}
            className="h-6 border-slate-700/80 bg-slate-900/70 px-2 text-[11px] font-medium text-sky-300 hover:border-sky-500/50 hover:bg-sky-500/10 hover:text-sky-200"
          >
            <PlusIcon className="size-3" data-icon="inline-start" /> Tambah q
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          {distributedLoads.map((dl, idx) => {
            const angle = dl.angleDeg ?? 0;
            const ecc = dl.eccentricityMm ?? 0;
            const hasDecomposition = angle !== 0 || ecc !== 0;
            const { perp, axial, torsion } = decomposeLoad(Number(dl.magnitude), angle, ecc);
            const missingNfd = angle !== 0 && !visibleDiagrams.nfd;
            const missingTfd = ecc !== 0 && !visibleDiagrams.tfd;

            return (
              <div
                key={dl.id}
                className="flex flex-col gap-1.5 rounded-lg border border-slate-800/90 bg-slate-900/55 p-2"
              >
                {/* Row 1: ID + Intensity + Delete */}
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-6 min-w-7 shrink-0 items-center justify-center rounded border border-slate-700/80 bg-slate-800/80 px-1.5 font-mono text-[11px] font-semibold text-slate-200">
                    {dl.id}
                  </span>

                  <InputGroup className="h-8 min-w-0 flex-1 border-slate-800 bg-slate-950/60">
                    <InputGroupInput
                      type="number"
                      aria-label={`Intensitas beban ${dl.id}`}
                      className="h-8 px-2 font-mono text-xs text-slate-100 tabular-nums"
                      value={Number(dl.magnitude)}
                      onChange={(e) =>
                        handleUpdateDistLoad(idx, {
                          magnitude: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      kN/m
                    </InputGroupAddon>
                  </InputGroup>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleRemoveDistLoad(idx)}
                    title={`Hapus beban ${dl.id}`}
                    className="size-7 shrink-0 text-slate-500 hover:bg-slate-800 hover:text-rose-300"
                  >
                    <XIcon className="size-3.5" />
                  </Button>
                </div>

                {/* Row 2: Inclination Angle α (°) & Lateral Eccentricity e (mm) */}
                <div className="grid grid-cols-2 gap-1.5">
                  <InputGroup
                    className="h-7 border-slate-800/90 bg-slate-950/45"
                    title="Sudut kemiringan beban merata α (0° = Vertikal, rentang -75° s/d +75°)"
                  >
                    <InputGroupAddon
                      align="inline-start"
                      className="pr-1 pl-2 font-mono text-[10px] text-slate-400"
                    >
                      α
                    </InputGroupAddon>
                    <InputGroupInput
                      type="number"
                      min={ANGLE_MIN_DEG}
                      max={ANGLE_MAX_DEG}
                      step={5}
                      aria-label={`Sudut α beban ${dl.id}`}
                      className="h-7 px-1 font-mono text-xs text-slate-100 tabular-nums"
                      value={angle}
                      onChange={(e) =>
                        handleUpdateDistLoad(idx, {
                          angleDeg: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                    <InputGroupAddon
                      align="inline-end"
                      className="pr-2 pl-1 font-mono text-[11px] text-slate-500"
                    >
                      °
                    </InputGroupAddon>
                  </InputGroup>

                  <InputGroup
                    className="h-7 border-slate-800/90 bg-slate-950/45"
                    title="Eksentrisitas lateral e terhadap pusat geser (rentang -300 s/d +300 mm)"
                  >
                    <InputGroupAddon
                      align="inline-start"
                      className="pr-1 pl-2 font-mono text-[10px] text-slate-400"
                    >
                      e
                    </InputGroupAddon>
                    <InputGroupInput
                      type="number"
                      min={ECCENTRICITY_MIN_MM}
                      max={ECCENTRICITY_MAX_MM}
                      step={10}
                      aria-label={`Eksentrisitas e beban ${dl.id}`}
                      className="h-7 px-1 font-mono text-xs text-slate-100 tabular-nums"
                      value={ecc}
                      onChange={(e) =>
                        handleUpdateDistLoad(idx, {
                          eccentricityMm: parseFloat(e.target.value) || 0,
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
                </div>

                {/* Live Decomposition Readout when α ≠ 0 or e ≠ 0 */}
                {hasDecomposition ? (
                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-800/80 pt-1.5">
                    <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                      q⊥ = <strong className="text-slate-200">{perp.toFixed(1)}</strong> kN/m · q∥ ={" "}
                      <strong className="text-slate-200">{axial.toFixed(1)}</strong> kN/m (NFD) · t
                      = <strong className="text-slate-200">{torsion.toFixed(2)}</strong> kNm/m (TFD)
                    </span>
                    {missingNfd || missingTfd ? (
                      <button
                        type="button"
                        onClick={() => handleShowAxialTorsionDiagrams(missingNfd, missingTfd)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded border border-sky-500/40 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-300 transition-colors hover:bg-sky-500/20"
                      >
                        <Eye className="size-2.5" />
                        Tampilkan{" "}
                        {missingNfd && missingTfd ? "NFD/TFD" : missingNfd ? "NFD" : "TFD"}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
        <p className="mt-1 text-[10px] text-slate-500">
          0° = vertikal ke bawah · α ≠ 0 memicu gaya aksial (NFD) · e ≠ 0 memicu torsi (TFD).
        </p>
      </Field>
    </FieldGroup>
  );
}

export default ExternalLoadInteractiveForm;
