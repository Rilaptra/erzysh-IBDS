// src/components/adaptive/AndroidCompanionView.tsx
/**
 * @file AndroidCompanionView.tsx
 * @description Lightweight companion layout designed for mobile/field Android devices:
 * - Single-column scrollable responsive layout
 * - Bypasses heavy 3D WebGL canvas to preserve battery and eliminate thermal throttling
 * - Automatically activates Mode B (`MODE_B_DIRECT_INTERNAL_FORCES`) when entering the Gaya Dalam tab
 * - Focuses on Mode B (Factored Internal Forces), SNI Optimizers, and 2D Cross-Section SVG preview
 */

"use client";

import { ArrowRight, Gamepad2 } from "lucide-react";
import React, { type ReactElement, useEffect, useState } from "react";

import { ErzyshDarkGridBackground } from "@/components/canvas/ErzyshDarkGridBackground";
import { ConcreteDesignParametersForm } from "@/components/forms/ConcreteDesignParametersForm";
import { DirectInternalForcesForm } from "@/components/forms/DirectInternalForcesForm";
import { ExternalLoadInteractiveForm } from "@/components/forms/ExternalLoadInteractiveForm";
import { MaterialAndLoadModeSelector } from "@/components/forms/MaterialAndLoadModeSelector";
import { SteelDesignParametersForm } from "@/components/forms/SteelDesignParametersForm";
import { ConcreteOptimizationResultCard } from "@/components/results/ConcreteOptimizationResultCard";
import { DeflectionServiceabilityBadge } from "@/components/results/DeflectionServiceabilityBadge";
import { ProfileAndModelExportModal } from "@/components/results/ProfileAndModelExportModal";
import { SteelOptimizationRankingTable } from "@/components/results/SteelOptimizationRankingTable";
import { CustomEpochVisitorFlexBadge } from "@/components/telemetry/CustomEpochVisitorFlexBadge";
import { InteractiveTutorialOverlay } from "@/components/tutorial/InteractiveTutorialOverlay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useStructuralSolverEngine } from "@/hooks/use-structural-solver-engine";
import { useWebSpeechCommand } from "@/hooks/use-web-speech-command";
import { beamSimulatorActions, useBeamSimulatorStore } from "@/state/beam-simulator-store";
import { tutorialTourActions, useTutorialTourStore } from "@/state/tutorial-tour-store";

type AndroidCompanionTab = "RESULTS" | "INPUT" | "PARAMETERS";

const ANDROID_TAB_TRIGGER_CLASS =
  "h-full min-w-0 flex-1 rounded-none px-1.5 text-[11px] font-semibold focus-visible:border-transparent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset data-[state=active]:bg-sky-500/12 data-[state=active]:text-sky-300 sm:text-xs";

/**
 * Renders the mobile-optimized Android Companion View supporting both Mode A
 * (External Loads) and Mode B (Direct Factored Internal Forces), SNI optimizers,
 * and responsive 2D cross-section preview.
 *
 * @returns React element for the mobile companion interface.
 * @example
 * <AndroidCompanionView />
 */
export function AndroidCompanionView(): ReactElement {
  const store = useBeamSimulatorStore();
  const { compliance, concreteResult, steelResult } = useStructuralSolverEngine();
  const tutorial = useTutorialTourStore();
  const voice = useWebSpeechCommand({ autoStart: false });
  const [activeTab, setActiveTab] = useState<AndroidCompanionTab>("RESULTS");
  const [isExportOpen, setIsExportOpen] = useState(false);

  useEffect(() => {
    const handleCloseExport = (): void => {
      setIsExportOpen(false);
    };
    window.addEventListener("app:close-export-modal", handleCloseExport);
    return () => window.removeEventListener("app:close-export-modal", handleCloseExport);
  }, []);

  return (
    <ErzyshDarkGridBackground
      className="flex h-dvh w-full flex-col overflow-hidden"
      style={{ height: "100dvh", width: "100%", overflow: "hidden" }}
    >
      {/* Top Mobile Header */}
      <header className="shrink-0 border-b border-slate-800/90 bg-[#0b111c]/95 px-3 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur-md sm:px-4">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold tracking-tight text-slate-100">
              IBDS Mobile Companion
            </h1>
            <p className="truncate text-[11px] text-slate-400">
              Kalkulator Desain Balok SNI (Mode Lapangan)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="xs"
              variant={tutorial.isActive ? "secondary" : "outline"}
              onClick={() => tutorialTourActions.startTutorial(0)}
              data-testid="mobile-tutorial-trigger-btn"
              className="h-7 gap-1 border-slate-700/80 bg-slate-900/70 px-2.5 text-[11px] font-medium text-slate-200 hover:border-sky-500/50 hover:bg-sky-500/15 hover:text-sky-200"
            >
              <Gamepad2 className="size-3.5 text-sky-400" />
              Tutorial
            </Button>

            <DeflectionServiceabilityBadge
              compliance={compliance}
              className="h-auto w-fit max-w-full flex-wrap justify-start py-1 text-[10px] leading-tight whitespace-normal"
            />
          </div>
        </div>
      </header>

      {/* Mobile Telemetry Visitor Bar */}
      <div className="flex shrink-0 justify-center border-b border-slate-800/70 bg-[#080d16]/95 px-3 py-1.5">
        <CustomEpochVisitorFlexBadge className="max-w-full" />
      </div>

      {/* Main Tabs Navigation & Content */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as AndroidCompanionTab)}
        className="flex min-h-0 w-full flex-1 flex-col gap-0"
      >
        <TabsList
          variant="line"
          className="h-11 w-full shrink-0 justify-around rounded-none border-b border-slate-800/90 bg-[#0b111c] p-0 group-data-horizontal/tabs:h-11"
        >
          <TabsTrigger value="RESULTS" className={ANDROID_TAB_TRIGGER_CLASS}>
            Hasil Desain
          </TabsTrigger>
          <TabsTrigger value="INPUT" className={ANDROID_TAB_TRIGGER_CLASS}>
            Beban &amp; Gaya
          </TabsTrigger>
          <TabsTrigger value="PARAMETERS" className={ANDROID_TAB_TRIGGER_CLASS}>
            Parameter SNI
          </TabsTrigger>
        </TabsList>

        <main className="mx-auto min-h-0 w-full max-w-2xl flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain p-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-4">
          <TabsContent value="RESULTS" className="mt-0 min-w-0">
            {store.materialKind === "CONCRETE" ? (
              <ConcreteOptimizationResultCard
                result={concreteResult}
                onOpenExportModal={() => setIsExportOpen(true)}
              />
            ) : (
              <SteelOptimizationRankingTable
                result={steelResult}
                onOpenExportModal={() => setIsExportOpen(true)}
              />
            )}
          </TabsContent>

          <TabsContent value="INPUT" className="mt-0 min-w-0">
            <Card className="flex min-w-0 flex-col gap-3 overflow-hidden rounded-lg border-slate-800/90 bg-[#0b111c]/95 p-3 py-3 sm:p-4 sm:py-4">
              <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                value={store.loadingMode}
                onValueChange={(val) => {
                  if (val) {
                    beamSimulatorActions.setLoadingMode(
                      val as "MODE_A_EXTERNAL_LOADS" | "MODE_B_DIRECT_INTERNAL_FORCES",
                    );
                  }
                }}
                className="grid w-full grid-cols-2"
              >
                <ToggleGroupItem
                  value="MODE_A_EXTERNAL_LOADS"
                  className="h-auto min-h-8 px-2 py-1.5 text-center text-[11px] leading-tight font-medium whitespace-normal data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300 sm:text-xs"
                >
                  Mode A: Beban Luar
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="MODE_B_DIRECT_INTERNAL_FORCES"
                  className="h-auto min-h-8 px-2 py-1.5 text-center text-[11px] leading-tight font-medium whitespace-normal data-[state=on]:border-sky-500/60 data-[state=on]:bg-sky-500/15 data-[state=on]:text-sky-300 sm:text-xs"
                >
                  Mode B: Gaya Dalam
                </ToggleGroupItem>
              </ToggleGroup>

              {store.loadingMode === "MODE_A_EXTERNAL_LOADS" ? (
                <>
                  <ExternalLoadInteractiveForm />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setActiveTab("RESULTS")}
                    className="h-8 w-full gap-1.5 bg-sky-500 text-xs font-semibold text-slate-950 shadow-xs hover:bg-sky-400"
                  >
                    Lihat Hasil Desain
                    <ArrowRight className="size-3.5" />
                  </Button>
                </>
              ) : (
                <DirectInternalForcesForm onAppliedSuccess={() => setActiveTab("RESULTS")} />
              )}
            </Card>
          </TabsContent>

          <TabsContent value="PARAMETERS" className="mt-0 flex min-w-0 flex-col gap-3">
            <Card className="min-w-0 overflow-hidden rounded-lg border-slate-800/90 bg-[#0b111c]/95 p-3 py-3 sm:p-4 sm:py-4">
              <MaterialAndLoadModeSelector />
            </Card>

            <Card className="min-w-0 overflow-hidden rounded-lg border-slate-800/90 bg-[#0b111c]/95 p-3 py-3 sm:p-4 sm:py-4">
              {store.materialKind === "CONCRETE" ? (
                <ConcreteDesignParametersForm />
              ) : (
                <SteelDesignParametersForm />
              )}
            </Card>
          </TabsContent>
        </main>
      </Tabs>

      <ProfileAndModelExportModal isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} />
      <InteractiveTutorialOverlay voice={voice} onMobileTabChange={setActiveTab} />
    </ErzyshDarkGridBackground>
  );
}

export default AndroidCompanionView;
