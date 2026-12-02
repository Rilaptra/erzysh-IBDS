import { afterEach, describe, expect, test } from "bun:test";

import { solveEulerBernoulliDeflection } from "@/core/mechanics/euler-bernoulli-deflection-solver";
import { CALCULATION_SOURCES } from "@/data/presentation/calculation-sources";
import {
  getChapterById,
  getChapterBySlideNumber,
  PRESENTATION_CHAPTERS,
  TOTAL_PRESENTATION_SLIDES,
} from "@/data/presentation/chapters";
import {
  CIVEC_ARCH_PARAMETRIC_MODELS,
  CIVEC_CRITICAL_MEMBERS,
  CIVEC_PROJECT_IDENTITY,
  CIVEC_SEED_EVIDENCE_ITEMS,
  CIVEC_WORKED_CALCULATION_STEPS,
  IBDS_SCOPE_MATRIX,
  LIVE_DEMO_PRESETS,
} from "@/data/presentation/civec-case-study";
import { DEVELOPMENT_PHASES } from "@/data/presentation/development-phases";
import { UPDATE_HIGHLIGHT_MAP } from "@/data/presentation/update-highlights";
import { VALIDATION_CASE_CARDS } from "@/data/presentation/validation-cases";
import {
  clearUserEvidenceItems,
  createEvidenceItemId,
  deleteEvidenceItem,
  estimateDataUrlByteSize,
  exportEvidenceBundleToJson,
  generateEvidenceTsSnippet,
  listEvidenceItems,
  parseEvidenceBundleFromJson,
  saveEvidenceItem,
} from "@/lib/presentation/evidence-idb";
import {
  computeValidationAggregateMetrics,
  evaluateValidationCard,
} from "@/lib/presentation/validation-metrics";
import { kilonewton, kilonewtonPerMeter, megapascal, meter } from "@/types/branded-units";
import type { IndependentEvidenceItem } from "@/types/presentation-types";

describe("5-Slide Presentation Chapters & Steel Arch Case Study Dataset", () => {
  test("defines exactly 5 sequential slides with valid lookup helpers", () => {
    expect(TOTAL_PRESENTATION_SLIDES).toBe(5);
    expect(PRESENTATION_CHAPTERS.length).toBe(5);
    expect(PRESENTATION_CHAPTERS.map((c) => c.id)).toEqual([
      "slide-01-hero",
      "slide-02-scope-morph",
      "slide-03-live-demo",
      "slide-04-validation",
      "slide-05-closing-demo",
    ]);

    expect(getChapterBySlideNumber(0).id).toBe("slide-01-hero");
    expect(getChapterBySlideNumber(99).id).toBe("slide-05-closing-demo");
    expect(getChapterById("slide-04-validation").slideNumber).toBe(4);
  });

  test("encodes verified Steel Arch Bridge (L = 100 m, f = 20 m) specs and parametric study", () => {
    expect(CIVEC_PROJECT_IDENTITY.bridgeName).toBe(
      "Studi Kasus Jembatan Pelengkung Baja (L = 100 m, f = 20 m)",
    );
    expect(CIVEC_PROJECT_IDENTITY.spanM).toBe(100);
    expect(CIVEC_PROJECT_IDENTITY.archRiseM).toBe(20);
    expect(CIVEC_PROJECT_IDENTITY.steelGrade).toBe("BJ 41");

    const selected = CIVEC_ARCH_PARAMETRIC_MODELS.filter((m) => m.isSelected);
    expect(selected.length).toBe(1);
    expect(selected[0]?.archRiseM).toBe(20);
    expect(selected[0]?.maxDeflectionCm).toBeLessThan(selected[0]?.deflectionLimitCm ?? 0);

    expect(CIVEC_CRITICAL_MEMBERS.length).toBe(7);
    expect(CIVEC_WORKED_CALCULATION_STEPS.length).toBe(4);
    expect(CIVEC_SEED_EVIDENCE_ITEMS.length).toBe(6);
  });

  test("clearly distinguishes validated core modules from BETA modules", () => {
    const validatedItems = IBDS_SCOPE_MATRIX.filter((i) => i.maturityStatus === "validated");
    const betaItems = IBDS_SCOPE_MATRIX.filter((i) => i.maturityStatus === "beta");
    expect(validatedItems.length).toBeGreaterThanOrEqual(3);
    expect(betaItems.length).toBeGreaterThanOrEqual(3);

    const concreteSource = CALCULATION_SOURCES.find((s) => s.id === "concrete-sni-2847");
    expect(concreteSource?.isBeta).toBe(true);
    expect(concreteSource?.maturityStatus).toBe("beta");
  });

  test("all VERIFIED steel arch & analytical validation cards pass within strict error tolerances", () => {
    expect(VALIDATION_CASE_CARDS.map((c) => c.code)).toEqual([
      "VAL-ARCH-01",
      "VAL-ARCH-02",
      "VAL-ARCH-03",
      "VAL-BEAM-01",
      "VAL-BETA-01",
    ]);

    const verifiedCards = VALIDATION_CASE_CARDS.filter((c) => c.verificationStatus === "VERIFIED");
    expect(verifiedCards.length).toBeGreaterThanOrEqual(4);

    for (const card of verifiedCards) {
      const evaluated = evaluateValidationCard(card);
      expect(evaluated.overallStatus).toBe("PASS");
    }

    const metrics = computeValidationAggregateMetrics(VALIDATION_CASE_CARDS);
    expect(metrics.passRatePercent).toBe(100);
    expect(metrics.meanSap2000ErrorPercent).not.toBeNull();
    expect(metrics.meanSap2000ErrorPercent!).toBeLessThan(0.01);
    expect(metrics.meanExcelErrorPercent).not.toBeNull();
    expect(metrics.meanExcelErrorPercent!).toBeLessThan(0.2);

    const betaCard = VALIDATION_CASE_CARDS.find((c) => c.maturityStatus === "beta");
    expect(betaCard).toBeDefined();
    expect(betaCard?.verificationStatus).toBe("TEMPLATE_PLACEHOLDER");
  });

  test("every LIVE_DEMO_PRESET solves accurately through the production Rust WASM engine", () => {
    for (const preset of LIVE_DEMO_PRESETS) {
      const result = solveEulerBernoulliDeflection({
        loadingConfig: {
          mode: "MODE_A_EXTERNAL_LOADS",
          spanLength: meter(preset.spanM),
          supportOrientation: preset.supportOrientation,
          includeSelfWeight: false,
          pointLoads:
            preset.pointLoadKn > 0
              ? [
                  {
                    id: `${preset.id}-p1`,
                    magnitude: kilonewton(preset.pointLoadKn),
                    position: meter(preset.spanM * preset.pointLoadPosRatio),
                  },
                ]
              : [],
          distributedLoads:
            preset.udlKnPerM > 0
              ? [
                  {
                    id: `${preset.id}-q1`,
                    magnitude: kilonewtonPerMeter(preset.udlKnPerM),
                    startPosition: meter(0),
                    endPosition: meter(preset.spanM),
                  },
                ]
              : [],
          appliedMoments: [],
        },
        elasticModulusMpa: megapascal(preset.elasticModulusMpa),
        momentOfInertiaMm4: preset.momentOfInertiaMm4,
      });

      const leftReaction = Math.abs(result.diagrams.reactions.raVerticalKn);
      expect(leftReaction).toBeCloseTo(preset.expectedReactionKn, 1);

      const peakMoment =
        preset.expectedMaxMomentKnm >= 0
          ? result.diagrams.maxPositiveMomentKnm
          : result.diagrams.maxNegativeMomentKnm;
      expect(peakMoment).toBeCloseTo(preset.expectedMaxMomentKnm, 1);
      expect(result.maxDeflectionMm).toBeCloseTo(preset.expectedMaxDeflectionMm, 1);
    }
  });

  test("contains zero competition/CIVEC/ranking mentions in all user-facing presentation copy", () => {
    const forbiddenPattern =
      /\b(civec|unj|odysce|bdc|peringkat|eljatar|voyager|lomba|kompetisi|finalis|juri|ugm|its|padmadhara|trinil|magelang)\b|#1|81[,.]50?/i;

    const collectUserFacingStrings = (value: unknown, keyPath = ""): string[] => {
      if (typeof value === "string") {
        // Ignore existing static asset URLs on disk and repository file paths
        if (
          value.startsWith("/presentation/validation/civec/") ||
          keyPath.endsWith(".artifactPaths") ||
          keyPath.endsWith(".codeRefs")
        ) {
          return [];
        }
        return [value];
      }
      if (Array.isArray(value)) {
        return value.flatMap((entry) => collectUserFacingStrings(entry, keyPath));
      }
      if (value && typeof value === "object") {
        return Object.entries(value).flatMap(([k, v]) =>
          collectUserFacingStrings(v, keyPath ? `${keyPath}.${k}` : k),
        );
      }
      return [];
    };

    const allStrings = collectUserFacingStrings({
      PRESENTATION_CHAPTERS,
      CIVEC_PROJECT_IDENTITY,
      CIVEC_ARCH_PARAMETRIC_MODELS,
      CIVEC_CRITICAL_MEMBERS,
      CIVEC_WORKED_CALCULATION_STEPS,
      LIVE_DEMO_PRESETS,
      IBDS_SCOPE_MATRIX,
      CIVEC_SEED_EVIDENCE_ITEMS,
      VALIDATION_CASE_CARDS,
      CALCULATION_SOURCES,
      DEVELOPMENT_PHASES,
      UPDATE_HIGHLIGHT_MAP,
    });

    const offending = allStrings.filter((text) => forbiddenPattern.test(text));
    expect(offending).toEqual([]);
  });
});

describe("Independent Evidence Studio Storage & Bundle Helpers", () => {
  afterEach(async () => {
    await clearUserEvidenceItems();
  });

  test("supports fallback CRUD, JSON export/import roundtrip, and TS snippet sanitization", async () => {
    const sample: IndependentEvidenceItem = {
      id: createEvidenceItemId("sap2000"),
      title: "SAP2000 PMM Ratio Batang 172",
      source: "sap2000",
      category: "STEEL_SNI_1729",
      caseRef: "VAL-ARCH-01",
      notes: "Tangkap layar SAP2000 v22.2.0",
      metricsSummary: "PMM = 0.762 (AMAN)",
      createdAt: "2026-12-01T10:00:00.000Z",
      width: 1280,
      height: 720,
      mimeType: "image/webp",
      sizeBytes: 12400,
      dataUrl: "data:image/webp;base64,UklGRh4AAABXRUJQ",
    };

    await saveEvidenceItem(sample);
    const listed = await listEvidenceItems();
    expect(listed.length).toBe(1);
    expect(listed[0]?.id).toBe(sample.id);

    const exported = exportEvidenceBundleToJson(listed);
    const parsed = parseEvidenceBundleFromJson(exported);
    expect(parsed.error).toBeUndefined();
    expect(parsed.items.length).toBe(1);
    expect(parsed.items[0]?.title).toBe(sample.title);

    const snippet = generateEvidenceTsSnippet(sample);
    expect(snippet).toContain(sample.id);
    expect(snippet).not.toContain("data:image/webp;base64");

    expect(estimateDataUrlByteSize("data:image/webp;base64,UklGRh4AAABXRUJQ")).toBe(12);

    await deleteEvidenceItem(sample.id);
    expect((await listEvidenceItems()).length).toBe(0);
  });
});
