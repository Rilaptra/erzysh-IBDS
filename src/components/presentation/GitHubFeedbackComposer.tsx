"use client";

import {
  AlertTriangleIcon,
  ArrowUpIcon,
  AwardIcon,
  BugIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  EyeIcon,
  FlaskConicalIcon,
  HelpCircleIcon,
  LightbulbIcon,
  ScaleIcon,
  SendIcon,
} from "lucide-react";
import Link from "next/link";
import type { ComponentType, FormEvent, ReactElement } from "react";
import { useEffect, useMemo, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { APP_VERSION, WASM_VERSION } from "@/config/version";
import { CIVEC_PROJECT_IDENTITY } from "@/data/presentation/civec-case-study";
import { GITHUB_REPO_URL } from "@/data/presentation/github-fallback-snapshot";
import {
  buildGitHubIssueUrl,
  FEEDBACK_CATEGORY_META,
  MAX_ISSUE_URL_LENGTH,
} from "@/lib/presentation/github-issue-url";
import { cn } from "@/lib/utils";
import type {
  FeedbackClientDiagnostics,
  FeedbackIssueCategory,
  ValidationCaseCard,
} from "@/types/presentation-types";

export interface GitHubFeedbackComposerProps {
  readonly validationCases?: readonly Pick<ValidationCaseCard, "id" | "code" | "title">[];
  readonly onNavigateToSlide?: (slideNumber: number) => void;
  readonly className?: string;
}

const MAX_TITLE_LENGTH = 120;

const CATEGORY_ORDER: readonly FeedbackIssueCategory[] = [
  "bug_report",
  "feature_request",
  "validation_feedback",
  "ux_question",
];

const CATEGORY_ICONS: Readonly<
  Record<FeedbackIssueCategory, ComponentType<{ className?: string }>>
> = {
  bug_report: BugIcon,
  feature_request: LightbulbIcon,
  validation_feedback: ScaleIcon,
  ux_question: HelpCircleIcon,
};

const CATEGORY_PLACEHOLDERS: Readonly<Record<FeedbackIssueCategory, string>> = {
  bug_report: "Jelaskan masalah yang terjadi, kondisi beban/tumpuan, dan hasil yang diharapkan...",
  feature_request: "Jelaskan fitur yang Anda usulkan dan manfaatnya dalam alur desain struktur...",
  validation_feedback:
    "Cantumkan parameter input (L, tumpuan, profil, beban), hasil IBDS, hasil SAP2000/Excel, dan % selisih...",
  ux_question:
    "Tulis pertanyaan evaluasi dosen atau masukan kemudahan penggunaan antarmuka IBDS...",
};

const FOUR_STEPS_GUIDE = [
  {
    step: "01",
    title: "Pilih Kategori & Tulis Masukan",
    desc: "Pilih jenis masukan (Bug, Fitur, Koreksi Validasi, atau Evaluasi Dosen), lalu isi judul singkat dan uraian.",
  },
  {
    step: "02",
    title: "Klik 'Kirim ke GitHub Issue'",
    desc: "Sistem menyusun Markdown rapi lengkap dengan versi aplikasi dan membuka draft GitHub Issue di tab baru.",
  },
  {
    step: "03",
    title: "Masuk Akun GitHub (Gratis)",
    desc: "Belum punya akun? Daftar gratis di github.com/signup. Teks masukan Anda tetap terbawa otomatis di URL.",
  },
  {
    step: "04",
    title: "Tempel Screenshot (Ctrl+V) & Submit",
    desc: "Anda bisa langsung paste gambar bukti SAP2000/Excel di editor GitHub sebelum menekan 'Create Issue'.",
  },
] as const;

const DEFAULT_DIAGNOSTICS: FeedbackClientDiagnostics = {
  appVersion: APP_VERSION,
  wasmVersion: WASM_VERSION,
  platformMode: "DESKTOP_WORKSTATION",
  viewport: "SSR",
  userAgentSummary: "Browser Client",
};

const fieldClass =
  "w-full rounded-md border border-cyan-500/20 bg-[#060d19]/90 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:border-cyan-400/60 focus-visible:ring-2 focus-visible:ring-cyan-400/40 focus-visible:outline-none";

export function GitHubFeedbackComposer({
  validationCases = [],
  onNavigateToSlide,
  className,
}: GitHubFeedbackComposerProps): ReactElement {
  const [category, setCategory] = useState<FeedbackIssueCategory>("validation_feedback");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [stepsOrContext, setStepsOrContext] = useState("");
  const [validationCaseCode, setValidationCaseCode] = useState(
    validationCases[0]?.code ?? "VAL-CIVEC-01",
  );
  const [includeClientDiagnostics, setIncludeClientDiagnostics] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [clientDiagnostics, setClientDiagnostics] =
    useState<FeedbackClientDiagnostics>(DEFAULT_DIAGNOSTICS);

  useEffect(() => {
    const viewport = `${window.innerWidth}x${window.innerHeight}`;
    const platformMode =
      window.innerWidth < 1024 ? "MOBILE_LITE / Android Companion" : "DESKTOP_WORKSTATION";
    const userAgentSummary = navigator.userAgent.slice(0, 96);
    setClientDiagnostics({
      appVersion: APP_VERSION,
      wasmVersion: WASM_VERSION,
      platformMode,
      viewport,
      userAgentSummary,
    });
  }, []);

  const activeCategoryMeta = FEEDBACK_CATEGORY_META[category];

  const issuePayload = useMemo(
    () =>
      buildGitHubIssueUrl(
        {
          category,
          title,
          description,
          stepsOrContext,
          validationCaseCode: category === "validation_feedback" ? validationCaseCode : undefined,
          includeClientDiagnostics,
        },
        includeClientDiagnostics ? clientDiagnostics : undefined,
      ),
    [
      category,
      clientDiagnostics,
      description,
      includeClientDiagnostics,
      stepsOrContext,
      title,
      validationCaseCode,
    ],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!title.trim()) return;
    window.open(issuePayload.url, "_blank", "noopener,noreferrer");
  };

  const handleCopyMarkdown = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(
        `# ${issuePayload.formattedTitle}\n\n${issuePayload.markdownBody}`,
      );
      setCopiedMarkdown(true);
      window.setTimeout(() => setCopiedMarkdown(false), 2400);
    } catch {
      setCopiedMarkdown(false);
    }
  };

  return (
    <div className={cn("space-y-5", className)}>
      <div className="grid gap-5 lg:grid-cols-[0.86fr_1.14fr]">
        <aside className={cn(glassPanelClass, "flex flex-col justify-between p-5")}>
          <div>
            <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
              PANDUAN 4 LANGKAH (RAMAH NON-GITHUB)
            </p>
            <h3 className="mt-1 text-base font-bold text-slate-100">
              Cara Mengirim Masukan &amp; Evaluasi via GitHub Issues
            </h3>

            <ol className="mt-4 space-y-2.5">
              {FOUR_STEPS_GUIDE.map((item) => (
                <li
                  key={item.step}
                  className="flex gap-3 rounded-lg border border-cyan-500/15 bg-[#060d19]/80 p-3"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-cyan-400/40 bg-cyan-500/15 font-mono text-[10px] font-bold text-cyan-300">
                    {item.step}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-slate-100">{item.title}</p>
                    <p className="text-[11px] leading-relaxed text-slate-400">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="no-print mt-4 flex flex-wrap items-center gap-2 border-t border-cyan-500/15 pt-4">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-cyan-500/25 bg-[#060d19] text-[11px] text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200"
            >
              <a href={`${GITHUB_REPO_URL}/issues`} target="_blank" rel="noopener noreferrer">
                <span>Lihat Daftar Issues</span>
                <ExternalLinkIcon className="size-3" aria-hidden="true" />
              </a>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="text-[11px] text-slate-400 hover:text-cyan-300"
            >
              <a href="https://github.com/signup" target="_blank" rel="noopener noreferrer">
                <span>Daftar GitHub Gratis ↗</span>
              </a>
            </Button>
          </div>
        </aside>

        <form onSubmit={handleSubmit} className={cn(glassPanelClass, "space-y-3.5 p-5")}>
          <fieldset className="space-y-2">
            <legend className="text-xs font-bold text-slate-200">1. Pilih Kategori Masukan</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {CATEGORY_ORDER.map((catId) => {
                const meta = FEEDBACK_CATEGORY_META[catId];
                const Icon = CATEGORY_ICONS[catId];
                const isSelected = catId === category;
                return (
                  <label
                    key={catId}
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition-colors focus-within:ring-2 focus-within:ring-cyan-400",
                      isSelected
                        ? "border-cyan-400/60 bg-cyan-500/12"
                        : "border-cyan-500/15 bg-[#060d19]/75 hover:border-cyan-500/35",
                    )}
                  >
                    <input
                      type="radio"
                      name="feedback-category"
                      value={catId}
                      checked={isSelected}
                      onChange={() => setCategory(catId)}
                      className="sr-only"
                    />
                    <Icon
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        isSelected ? "text-cyan-300" : "text-slate-400",
                      )}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-100">{meta.label}</p>
                      <p className="line-clamp-2 text-[11px] leading-snug text-slate-400">
                        {meta.shortDescription}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="feedback-title" className="text-xs font-semibold text-slate-200">
                2. Judul Singkat *
              </label>
              <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                {title.length}/{MAX_TITLE_LENGTH}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="shrink-0 rounded border border-cyan-500/25 bg-cyan-500/10 px-2 py-2 font-mono text-[11px] font-semibold text-cyan-300">
                {activeCategoryMeta.titlePrefix}
              </span>
              <input
                id="feedback-title"
                type="text"
                required
                maxLength={MAX_TITLE_LENGTH}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Mis. Verifikasi tekuk tekan Bab E pada Batang 172 Padmadhara"
                className={fieldClass}
              />
            </div>
          </div>

          {category === "validation_feedback" ? (
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-200">
                Referensi Studi Kasus Validasi
              </span>
              <select
                value={validationCaseCode}
                onChange={(e) => setValidationCaseCode(e.target.value)}
                className={fieldClass}
              >
                {validationCases.map((c) => (
                  <option key={c.id} value={c.code}>
                    {c.code} — {c.title}
                  </option>
                ))}
                <option value="CUSTOM">Kasus Baru / Profil Kustom</option>
              </select>
            </label>
          ) : null}

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-200">3. Rincian Masukan</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={CATEGORY_PLACEHOLDERS[category]}
              className={fieldClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-200">
              Parameter Tambahan / Langkah Reproduksi (opsional)
            </span>
            <textarea
              rows={2}
              value={stepsOrContext}
              onChange={(e) => setStepsOrContext(e.target.value)}
              placeholder="Mis. BOX 800x600x35, BJ 41, Pu = +5947.45 kN, Mux = 249.89 kNm..."
              className={fieldClass}
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-cyan-500/15 bg-[#060d19]/80 px-3 py-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={includeClientDiagnostics}
                onChange={(e) => setIncludeClientDiagnostics(e.target.checked)}
                className="size-3.5 accent-cyan-400"
              />
              <span>
                Sertakan diagnostik otomatis (v{APP_VERSION}, WASM v{WASM_VERSION}, tanpa PII)
              </span>
            </label>

            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              className="flex items-center gap-1 font-mono text-[11px] text-cyan-300 hover:text-cyan-200"
            >
              <EyeIcon className="size-3.5" aria-hidden="true" />
              <span>{showPreview ? "Sembunyikan Pratinjau" : "Pratinjau Markdown"}</span>
            </button>
          </div>

          {issuePayload.isTruncated ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200"
            >
              <AlertTriangleIcon
                className="mt-0.5 size-4 shrink-0 text-amber-400"
                aria-hidden="true"
              />
              <span>
                Panjang teks mendekati batas URL GitHub ({MAX_ISSUE_URL_LENGTH} karakter). Gunakan
                tombol <strong>Salin Markdown</strong> lalu tempel (Ctrl+V) di editor GitHub agar
                seluruh isi tersimpan utuh.
              </span>
            </div>
          ) : null}

          {showPreview ? (
            <pre className="max-h-48 overflow-auto rounded-md border border-cyan-500/20 bg-[#040914] p-3 font-mono text-[11px] whitespace-pre-wrap text-slate-300">
              {`# ${issuePayload.formattedTitle}\n\n${issuePayload.markdownBody}`}
            </pre>
          ) : null}

          <div className="no-print flex flex-wrap items-center justify-between gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopyMarkdown()}
              className="border-cyan-500/25 bg-[#060d19] text-xs text-slate-200"
            >
              {copiedMarkdown ? (
                <CheckIcon className="size-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <CopyIcon className="size-3.5" aria-hidden="true" />
              )}
              <span>{copiedMarkdown ? "Markdown Disalin!" : "Salin Markdown"}</span>
            </Button>

            <Button
              type="submit"
              disabled={!title.trim()}
              className="bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 text-xs font-bold text-slate-950 hover:brightness-110 disabled:opacity-50"
            >
              <SendIcon className="size-3.5" aria-hidden="true" />
              <span>Kirim ke GitHub Issue</span>
              <ExternalLinkIcon className="size-3" aria-hidden="true" />
            </Button>
          </div>
        </form>
      </div>

      {/* Academic Closing & Q&A Card for Dosen Penguji */}
      <div
        className={cn(
          glassPanelClass,
          "border-cyan-400/30 bg-linear-to-r from-[#071426]/95 via-[#0a1322]/95 to-[#120d26]/95 p-5 sm:p-6",
        )}
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-emerald-400/40 bg-emerald-500/12 font-mono text-[10px] font-bold text-emerald-200"
              >
                <AwardIcon className="mr-1 size-3" aria-hidden="true" />
                PENUTUP &amp; SESI TANYA JAWAB (Q&amp;A)
              </Badge>
              <span className="font-mono text-[10px] text-slate-400">
                erzysh-IBDS v{APP_VERSION} · Rust WASM v{WASM_VERSION} · MIT License
              </span>
            </div>
            <h3 className="text-base font-bold text-white sm:text-lg">
              Terima Kasih — Siap untuk Demonstrasi Langsung &amp; Evaluasi Dosen Penguji
            </h3>
            <p className="max-w-3xl text-xs leading-relaxed text-slate-300">
              Rizqi Lasheva Purnama Putra (
              <span className="font-mono text-cyan-300">@Rilaptra</span>) · Program Studi Teknik
              Sipil {CIVEC_PROJECT_IDENTITY.university} · Studi Kasus{" "}
              <strong className="text-emerald-300">{CIVEC_PROJECT_IDENTITY.bridgeName}</strong> (
              {CIVEC_PROJECT_IDENTITY.teamName} — BDC CIVEC ODYSCE 2026 UNJ).
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {onNavigateToSlide ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onNavigateToSlide(4)}
                  className="border-emerald-400/35 bg-emerald-950/30 text-xs text-emerald-200 hover:bg-emerald-500/15"
                >
                  <FlaskConicalIcon className="size-3.5" aria-hidden="true" />
                  <span>Live Sandbox (Slide 04)</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onNavigateToSlide(1)}
                  className="border-cyan-500/30 bg-[#060d19] text-xs text-cyan-200"
                >
                  <ArrowUpIcon className="size-3.5" aria-hidden="true" />
                  <span>Kembali ke Slide 01</span>
                </Button>
              </>
            ) : null}
            <Button
              asChild
              size="sm"
              variant="outline"
              className="border-slate-700 bg-[#060d19] text-xs text-slate-200"
            >
              <a href="/presentation/manual/Panduan_01_IBDS.pdf" download>
                <DownloadIcon className="size-3.5 text-cyan-400" aria-hidden="true" />
                <span>Manual PDF</span>
              </a>
            </Button>
            <Button
              asChild
              size="sm"
              className="bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 text-xs font-bold text-slate-950 hover:brightness-110"
            >
              <Link href="/simulator" prefetch={false}>
                <span>Buka Simulator Penuh</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GitHubFeedbackComposer;
