import type { SupportOrientation } from "@/types/beam-loading-modes";
import type { SteelGrade, SteelProfileType } from "@/types/steel-sni1729-types";

export type PresentationViewMode = "scroll" | "deck";

export type FeatureMaturityStatus = "validated" | "beta";

export type PresentationSlideId =
  | "slide-01-hero"
  | "slide-02-identity-scope"
  | "slide-03-purpose-workflow"
  | "slide-04-live-demo"
  | "slide-05-exact-calc"
  | "slide-06-validation-data"
  | "slide-07-evidence-studio"
  | "slide-08-process-updates"
  | "slide-09-manual-tutorial"
  | "slide-10-users-quality"
  | "slide-11-github-preview"
  | "slide-12-feedback-closing";

export type PresentationChapterId = PresentationSlideId;

export interface PresentationChapterMeta {
  readonly id: PresentationChapterId;
  readonly slideNumber: number;
  readonly code: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly subtitle: string;
  readonly focusBadge?: string;
  readonly maturityStatus?: FeatureMaturityStatus;
}

export interface DevelopmentPhaseItem {
  readonly id: string;
  readonly phaseCode: string;
  readonly title: string;
  readonly period: string;
  readonly gitRef: string;
  readonly focus: string;
  readonly deliverables: readonly string[];
  readonly artifactPaths: readonly string[];
  readonly engineeringLesson: string;
}

export interface UpdateHighlightMeta {
  readonly badge: string;
  readonly accentClass: string;
  readonly highlightNote?: string;
}

export interface CalculationEquationItem {
  readonly label: string;
  readonly latex: string;
}

export interface CalculationSourceItem {
  readonly id: string;
  readonly domain: string;
  readonly standard: string;
  readonly isBeta?: boolean;
  readonly maturityStatus?: FeatureMaturityStatus;
  readonly summary: string;
  readonly equations: readonly CalculationEquationItem[];
  readonly codeRefs: readonly string[];
}

export interface RenderedCalculationEquation {
  readonly label: string;
  readonly latex: string;
  readonly html: string;
  readonly renderedHtml?: string;
}

export interface RenderedCalculationSource {
  readonly id: string;
  readonly domain: string;
  readonly standard: string;
  readonly isBeta?: boolean;
  readonly maturityStatus?: FeatureMaturityStatus;
  readonly summary: string;
  readonly equations: readonly RenderedCalculationEquation[];
  readonly codeRefs: readonly string[];
}

export type ValidationCategory =
  | "DEFLECTION_MECHANICS"
  | "SHEAR_MOMENT_DIAGRAM"
  | "STEEL_SNI_1729"
  | "CONCRETE_SNI_2847"
  | "SECTION_GEOMETRY";

export type ValidationBenchmarkSource =
  "SAP2000" | "EXCEL_MANUAL" | "ANALYTICAL" | "SAP2000_AND_EXCEL";

export type ValidationRowStatus = "PASS" | "WARN" | "FAIL" | "PENDING_REF";

export type ValidationCardOrigin = "REPO_SEED" | "USER_LOCAL_DRAFT";

export type ValidationEvidenceKind = "IBDS" | "SAP2000" | "EXCEL_MANUAL";

export interface ValidationComparisonRowInput {
  readonly id: string;
  readonly parameter: string;
  readonly symbol: string;
  readonly unit: string;
  readonly ibdsValue: number;
  readonly sap2000Value?: number;
  readonly excelValue?: number;
  readonly analyticalValue?: number;
  readonly tolerancePercent: number;
  readonly zeroAbsoluteTolerance?: number;
}

export interface ComputedValidationRow extends ValidationComparisonRowInput {
  readonly sap2000ErrorPercent: number | null;
  readonly excelErrorPercent: number | null;
  readonly analyticalErrorPercent: number | null;
  readonly maxErrorPercent: number | null;
  readonly status: ValidationRowStatus;
}

export interface ValidationEvidenceMedia {
  readonly id: string;
  readonly kind: ValidationEvidenceKind;
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
  readonly width: number;
  readonly height: number;
  readonly softwareVersion?: string;
  readonly sheetOrModelRef?: string;
  readonly capturedAt?: string;
}

export interface ValidationCaseCard {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly summary: string;
  readonly category: ValidationCategory;
  readonly benchmarkSource: ValidationBenchmarkSource;
  readonly verificationStatus: "VERIFIED" | "TEMPLATE_PLACEHOLDER" | "DRAFT_LOCAL";
  readonly maturityStatus?: FeatureMaturityStatus;
  readonly projectTag?: string;
  readonly origin: ValidationCardOrigin;
  readonly modelInputs: ReadonlyArray<{
    readonly label: string;
    readonly value: string;
  }>;
  readonly comparisonRows: readonly ValidationComparisonRowInput[];
  readonly evidenceMedia: readonly ValidationEvidenceMedia[];
  readonly sniClauses: readonly string[];
  readonly solverTestRef?: string;
  readonly simulatorHref?: string;
  readonly downloadableArtifacts?: ReadonlyArray<{
    readonly label: string;
    readonly href: string;
    readonly format: "S2K" | "XLSX" | "PDF" | "JSON";
  }>;
  readonly notes?: string;
}

export interface EvaluatedValidationCard {
  readonly card: ValidationCaseCard;
  readonly rows: readonly ComputedValidationRow[];
  readonly overallStatus: ValidationRowStatus;
  readonly maxErrorPercent: number | null;
  readonly meanSap2000ErrorPercent: number | null;
  readonly meanExcelErrorPercent: number | null;
}

export interface ValidationAggregateMetrics {
  readonly totalCases: number;
  readonly verifiedCases: number;
  readonly totalRowsEvaluated: number;
  readonly passRatePercent: number;
  readonly meanSap2000ErrorPercent: number | null;
  readonly meanExcelErrorPercent: number | null;
  readonly maxObservedErrorPercent: number | null;
}

export interface ScopeMatrixItem {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly maturityStatus: FeatureMaturityStatus;
  readonly standardOrEngine: string;
  readonly summary: string;
  readonly civecRelevance: string;
  readonly limitationsOrRoadmap?: string;
  readonly codeRefs: readonly string[];
}

export interface CivecProjectIdentity {
  readonly bridgeName: string;
  readonly competition: string;
  readonly teamName: string;
  readonly teamCode: string;
  readonly university: string;
  readonly members: readonly string[];
  readonly advisor: string;
  readonly rankingSummary: string;
  readonly juryAverageScore: number;
  readonly location: string;
  readonly structureType: string;
  readonly spanM: number;
  readonly archRiseM: number;
  readonly totalWidthM: number;
  readonly carriagewayWidthM: number;
  readonly steelGrade: string;
  readonly fyMpa: number;
  readonly fuMpa: number;
  readonly elasticModulusMpa: number;
  readonly concreteDeckFcMpa: number;
  readonly deckThicknessMm: number;
  readonly hangerSpec: string;
  readonly hangerCount: number;
  readonly archLengthM: number;
  readonly criticalArchSegmentM: number;
  readonly springingAngleDeg: number;
  readonly rabTotalIdr: number;
  readonly constructionWeeks: number;
  readonly parabolicFormulaLatex: string;
  readonly standards: readonly string[];
}

export interface CivecArchParametricModel {
  readonly id: string;
  readonly modelLabel: string;
  readonly archRiseM: number;
  readonly riseToSpanRatio: number;
  readonly totalSteelWeightTon: number;
  readonly maxDeflectionCm: number;
  readonly deflectionLimitCm: number;
  readonly efficiencyRatio: number;
  readonly isSelected: boolean;
  readonly notes: string;
}

export interface CivecCriticalMemberSummary {
  readonly id: string;
  readonly elementName: string;
  readonly sapMemberRef: string;
  readonly profileName: string;
  readonly steelGrade: string;
  readonly puKn: number;
  readonly muxKnm: number;
  readonly muyKnm: number;
  readonly vuKn: number;
  readonly tuKnm: number;
  readonly phiPnKn: number | null;
  readonly phiMnKnm: number | null;
  readonly dcrRatio: number;
  readonly status: "AMAN" | "PERIKSA";
  readonly ibdsRoleNote: string;
}

export interface WorkedCalculationInputItem {
  readonly label: string;
  readonly symbol: string;
  readonly value: string;
  readonly unit?: string;
}

export interface WorkedCalculationStep {
  readonly id: string;
  readonly stepNumber: number;
  readonly phaseLabel: string;
  readonly title: string;
  readonly summary: string;
  readonly inputs: readonly WorkedCalculationInputItem[];
  readonly latexFormula: string;
  readonly renderedFormulaHtml?: string;
  readonly substitutionSummary: string;
  readonly resultLabel: string;
  readonly resultValue: string;
  readonly sniClause: string;
  readonly codeRef: string;
  readonly verificationNote: string;
}

export interface LiveDemoPreset {
  readonly id: string;
  readonly name: string;
  readonly badge: string;
  readonly subtitle: string;
  readonly description: string;
  readonly caseOrigin: "civec-unj" | "analytical-benchmark";
  readonly maturityStatus: FeatureMaturityStatus;
  readonly supportOrientation: SupportOrientation;
  readonly spanM: number;
  readonly udlKnPerM: number;
  readonly pointLoadKn: number;
  readonly pointLoadPosRatio: number;
  readonly steelGrade: SteelGrade;
  readonly profileType: SteelProfileType;
  readonly profileLabel: string;
  readonly momentOfInertiaMm4: number;
  readonly elasticModulusMpa: number;
  readonly expectedReactionKn: number;
  readonly expectedMaxMomentKnm: number;
  readonly expectedMaxDeflectionMm: number;
  readonly deflectionLimitDivisor: number;
  readonly sniNote: string;
}

export type IndependentEvidenceSource = "sap2000" | "excel" | "ibds";

export type IndependentEvidenceCategory = ValidationCategory | "BRIDGE_3D" | "GENERAL";

export interface IndependentEvidenceItem {
  readonly id: string;
  readonly title: string;
  readonly source: IndependentEvidenceSource;
  readonly category: IndependentEvidenceCategory;
  readonly caseRef: string;
  readonly notes: string;
  readonly metricsSummary: string;
  readonly createdAt: string;
  readonly width: number;
  readonly height: number;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly dataUrl?: string;
  readonly blobKey?: string;
  readonly isSeed?: boolean;
  readonly softwareVersion?: string;
}

export interface PersonaItem {
  readonly id: string;
  readonly role: string;
  readonly tag: string;
  readonly accentClass: string;
  readonly painPoints: string;
  readonly workflow: string;
  readonly recommendedMode: string;
  readonly ctaLabel: string;
  readonly ctaHref: string;
  readonly isExternal?: boolean;
}

export type QualityAttributeKey =
  | "sustainability"
  | "scalability"
  | "modularity"
  | "flexibility"
  | "simplicity"
  | "maintainability";

export interface QualityAttributeItem {
  readonly key: QualityAttributeKey;
  readonly title: string;
  readonly tagline: string;
  readonly summary: string;
  readonly maturityScore: number;
  readonly isHighlighted?: boolean;
  readonly evidencePoints: ReadonlyArray<{
    readonly label: string;
    readonly detail: string;
    readonly fileRef: string;
  }>;
}

export interface GitHubLanguageShare {
  readonly name: string;
  readonly bytes: number;
  readonly percentage: number;
  readonly colorHex: string;
}

export interface GitHubTreeEntry {
  readonly name: string;
  readonly path: string;
  readonly type: "dir" | "file";
  readonly htmlUrl: string;
}

export interface GitHubCommitSummary {
  readonly shaShort: string;
  readonly messageHeadline: string;
  readonly authorName: string;
  readonly committedAtIso: string;
  readonly htmlUrl: string;
}

export interface GitHubRepoSnapshot {
  readonly owner: string;
  readonly name: string;
  readonly fullName: string;
  readonly htmlUrl: string;
  readonly description: string;
  readonly defaultBranch: string;
  readonly licenseSpdx: string;
  readonly starsCount: number;
  readonly forksCount: number;
  readonly watchersCount: number;
  readonly openIssuesCount: number;
  readonly topics: readonly string[];
  readonly pushedAtIso: string;
  readonly languages: readonly GitHubLanguageShare[];
  readonly rootTree: readonly GitHubTreeEntry[];
  readonly recentCommits: readonly GitHubCommitSummary[];
  readonly fetchedAtIso: string;
  readonly dataSource: "live-github-api" | "static-fallback";
}

export type FeedbackIssueCategory =
  "bug_report" | "feature_request" | "validation_feedback" | "ux_question";

export interface FeedbackIssueDraft {
  readonly category: FeedbackIssueCategory;
  readonly title: string;
  readonly description: string;
  readonly stepsOrContext?: string;
  readonly validationCaseCode?: string;
  readonly includeClientDiagnostics: boolean;
}

export interface FeedbackClientDiagnostics {
  readonly appVersion: string;
  readonly wasmVersion: string;
  readonly platformMode: string;
  readonly viewport: string;
  readonly userAgentSummary: string;
}

export interface BuiltGitHubIssueUrl {
  readonly url: string;
  readonly markdownBody: string;
  readonly formattedTitle: string;
  readonly isTruncated: boolean;
  readonly urlLength: number;
}
