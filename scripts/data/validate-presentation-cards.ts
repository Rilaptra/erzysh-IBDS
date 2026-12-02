import { existsSync } from "node:fs";
import path from "node:path";

import { PRESENTATION_CHAPTERS } from "../../src/data/presentation/chapters";
import {
  CIVEC_ARCH_PARAMETRIC_MODELS,
  CIVEC_SEED_EVIDENCE_ITEMS,
  LIVE_DEMO_PRESETS,
} from "../../src/data/presentation/civec-case-study";
import { VALIDATION_CASE_CARDS } from "../../src/data/presentation/validation-cases";
import { evaluateValidationCard } from "../../src/lib/presentation/validation-metrics";

function validatePresentationCards(): void {
  const errors: string[] = [];
  const warnings: string[] = [];
  const seenIds = new Set<string>();
  const seenCodes = new Set<string>();
  const publicDir = path.join(process.cwd(), "public");

  if (VALIDATION_CASE_CARDS.length === 0) {
    errors.push("VALIDATION_CASE_CARDS must contain at least one study case.");
  }

  for (const card of VALIDATION_CASE_CARDS) {
    if (seenIds.has(card.id)) {
      errors.push(`Duplicate validation card id: "${card.id}"`);
    }
    seenIds.add(card.id);

    if (seenCodes.has(card.code)) {
      errors.push(`Duplicate validation card code: "${card.code}"`);
    }
    seenCodes.add(card.code);

    if (card.comparisonRows.length === 0) {
      errors.push(`Card ${card.code} (${card.id}) has no comparisonRows.`);
    }

    const rowIds = new Set<string>();
    for (const row of card.comparisonRows) {
      if (rowIds.has(row.id)) {
        errors.push(`Card ${card.code} contains duplicate row id: "${row.id}"`);
      }
      rowIds.add(row.id);

      if (!Number.isFinite(row.ibdsValue)) {
        errors.push(`Card ${card.code} row "${row.id}" has non-finite ibdsValue.`);
      }
      if (!Number.isFinite(row.tolerancePercent) || row.tolerancePercent <= 0) {
        errors.push(`Card ${card.code} row "${row.id}" must have tolerancePercent > 0.`);
      }
    }

    const evaluated = evaluateValidationCard(card);
    if (card.verificationStatus === "VERIFIED" && evaluated.overallStatus === "FAIL") {
      errors.push(
        `Card ${card.code} is marked VERIFIED but has rows exceeding error tolerance (max ${evaluated.maxErrorPercent?.toFixed(2)}%).`,
      );
    }

    for (const media of card.evidenceMedia) {
      if (/\/(civec|padmadhara)\b/i.test(media.src)) {
        errors.push(
          `Card ${card.code} evidence "${media.id}" uses forbidden competition asset path: ${media.src}`,
        );
      }
      if (media.src.startsWith("/")) {
        const diskPath = path.join(publicDir, media.src.replace(/^\/+/, ""));
        if (!existsSync(diskPath)) {
          const message = `Card ${card.code} evidence "${media.id}" file not found at public${media.src}`;
          if (card.verificationStatus === "VERIFIED") {
            errors.push(message);
          } else {
            warnings.push(message);
          }
        }
      }
    }
  }

  // Validate 5-slide chapter sequencing
  if (PRESENTATION_CHAPTERS.length !== 5) {
    errors.push(`Expected 5 PRESENTATION_CHAPTERS, found ${PRESENTATION_CHAPTERS.length}.`);
  }
  const seenChapterIds = new Set<string>();
  PRESENTATION_CHAPTERS.forEach((chapter, idx) => {
    if (seenChapterIds.has(chapter.id)) {
      errors.push(`Duplicate chapter id: "${chapter.id}"`);
    }
    seenChapterIds.add(chapter.id);
    if (chapter.slideNumber !== idx + 1) {
      errors.push(
        `Chapter "${chapter.id}" slideNumber is ${chapter.slideNumber}, expected ${idx + 1}.`,
      );
    }
  });

  // Validate required validation card codes (VAL-ARCH-01..03, VAL-BEAM-01, VAL-BETA-01)
  for (const requiredCode of [
    "VAL-ARCH-01",
    "VAL-ARCH-02",
    "VAL-ARCH-03",
    "VAL-BEAM-01",
    "VAL-BETA-01",
  ]) {
    if (!seenCodes.has(requiredCode)) {
      errors.push(`Missing required validation card code: "${requiredCode}".`);
    }
  }

  // Validate seed evidence image paths on disk & block competition asset directory
  for (const item of CIVEC_SEED_EVIDENCE_ITEMS) {
    if (item.dataUrl && /\/(civec|padmadhara)\b/i.test(item.dataUrl)) {
      errors.push(
        `Seed evidence "${item.id}" uses forbidden competition asset path: ${item.dataUrl}`,
      );
    }
    if (item.dataUrl?.startsWith("/")) {
      const diskPath = path.join(publicDir, item.dataUrl.replace(/^\/+/, ""));
      if (!existsSync(diskPath)) {
        errors.push(`Seed evidence "${item.id}" image missing at public${item.dataUrl}`);
      }
    }
  }

  // Validate steel arch parametric models & live demo presets
  const selectedModels = CIVEC_ARCH_PARAMETRIC_MODELS.filter((m) => m.isSelected);
  if (selectedModels.length !== 1) {
    errors.push(
      `Expected exactly 1 selected arch parametric model, found ${selectedModels.length}.`,
    );
  }
  if (LIVE_DEMO_PRESETS.length < 3) {
    errors.push(`Expected at least 3 LIVE_DEMO_PRESETS, found ${LIVE_DEMO_PRESETS.length}.`);
  }

  if (warnings.length > 0) {
    console.log(
      `[validate-presentation-cards] ${warnings.length} placeholder media slot(s) pending screenshots.`,
    );
  }

  if (errors.length > 0) {
    console.error("[validate-presentation-cards] Validation FAILED:");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[validate-presentation-cards] OK: ${VALIDATION_CASE_CARDS.length} validation cards, ${PRESENTATION_CHAPTERS.length} slides, and ${CIVEC_SEED_EVIDENCE_ITEMS.length} steel arch proof assets verified.`,
  );
}

validatePresentationCards();
