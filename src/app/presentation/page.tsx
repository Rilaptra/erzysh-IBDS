import katex from "katex";
import type { ReactElement } from "react";
import { Suspense } from "react";

import { PresentationShell } from "@/components/presentation/PresentationShell";
import { CALCULATION_SOURCES } from "@/data/presentation/calculation-sources";
import { CIVEC_WORKED_CALCULATION_STEPS } from "@/data/presentation/civec-case-study";
import { VALIDATION_CASE_CARDS } from "@/data/presentation/validation-cases";
import { getAllChangelogReleases } from "@/lib/changelog";
import type { RenderedCalculationSource, WorkedCalculationStep } from "@/types/presentation-types";

function renderKatexDisplay(latex: string): string {
  return katex.renderToString(latex, {
    displayMode: true,
    throwOnError: false,
  });
}

function buildRenderedCalculationSources(): readonly RenderedCalculationSource[] {
  return CALCULATION_SOURCES.map((source) => ({
    id: source.id,
    domain: source.domain,
    standard: source.standard,
    isBeta: source.isBeta,
    maturityStatus: source.maturityStatus,
    summary: source.summary,
    codeRefs: source.codeRefs,
    equations: source.equations.map((eq) => {
      const rendered = renderKatexDisplay(eq.latex);
      return {
        label: eq.label,
        latex: eq.latex,
        html: rendered,
        renderedHtml: rendered,
      };
    }),
  }));
}

function buildRenderedWorkedSteps(): readonly WorkedCalculationStep[] {
  return CIVEC_WORKED_CALCULATION_STEPS.map((step) => ({
    ...step,
    renderedFormulaHtml: renderKatexDisplay(step.latexFormula),
  }));
}

function PresentationLoadingFallback(): ReactElement {
  return (
    <div className="flex h-dvh w-full flex-col items-center justify-center gap-4 bg-[#050a14] px-6 text-center">
      <div className="h-1 w-48 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500" />
      </div>
      <div className="space-y-1">
        <p className="font-mono text-[11px] font-bold tracking-widest text-cyan-300 uppercase">
          erzysh-IBDS · PRESENTATION DECK
        </p>
        <p className="text-xs text-slate-400">
          Menyiapkan 12 slide interaktif &amp; studi kasus Jembatan Padmadhara...
        </p>
      </div>
    </div>
  );
}

export default function PresentationPage(): ReactElement {
  const releases = getAllChangelogReleases();
  const renderedCalculationSources = buildRenderedCalculationSources();
  const renderedWorkedSteps = buildRenderedWorkedSteps();

  return (
    <Suspense fallback={<PresentationLoadingFallback />}>
      <PresentationShell
        releases={releases}
        calculationSources={renderedCalculationSources}
        workedCalculationSteps={renderedWorkedSteps}
        seedValidationCards={VALIDATION_CASE_CARDS}
      />
    </Suspense>
  );
}
