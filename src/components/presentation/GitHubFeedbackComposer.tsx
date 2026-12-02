"use client";

import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  AwardIcon,
  BugIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  HelpCircleIcon,
  LightbulbIcon,
  RocketIcon,
  ScaleIcon,
  SendIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import type { ComponentType, FormEvent, MouseEvent, ReactElement } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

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
  readonly motionPaused?: boolean;
  readonly isDeckSingleStage?: boolean;
  readonly onNavigateToSlide?: (slideNumber: number) => void;
  readonly className?: string;
}

const MAX_TITLE_LENGTH = 120;

const CATEGORY_PILLS: ReadonlyArray<{
  readonly id: FeedbackIssueCategory;
  readonly shortLabel: string;
  readonly icon: ComponentType<{ className?: string }>;
}> = [
  { id: "bug_report", shortLabel: "Bug", icon: BugIcon },
  { id: "feature_request", shortLabel: "Saran", icon: LightbulbIcon },
  { id: "validation_feedback", shortLabel: "Validasi", icon: ScaleIcon },
  { id: "ux_question", shortLabel: "Dosen", icon: HelpCircleIcon },
];

const CATEGORY_PLACEHOLDERS: Readonly<Record<FeedbackIssueCategory, string>> = {
  bug_report: "Jelaskan masalah & kondisi beban/tumpuan secara singkat...",
  feature_request: "Usulkan fitur baru untuk alur desain struktur...",
  validation_feedback: "Cantumkan kasus uji, nilai IBDS vs SAP2000/Excel, & catatan...",
  ux_question: "Tulis catatan evaluasi dosen atau pertanyaan sidang...",
};

const FOUR_STEPS_GUIDE = [
  {
    step: "01",
    title: "Pilih Kategori & Tulis Masukan",
    desc: "Pilih Bug, Saran, Validasi, atau Dosen lalu isi judul singkat dan catatan.",
  },
  {
    step: "02",
    title: "Klik 'Kirim ke GitHub Issues'",
    desc: "Sistem menyusun Markdown + versi aplikasi otomatis dan membuka draft Issue di tab baru.",
  },
  {
    step: "03",
    title: "Masuk Akun GitHub (Gratis)",
    desc: "Belum punya akun? Daftar gratis di github.com/signup — isi masukan tetap terbawa otomatis.",
  },
  {
    step: "04",
    title: "Tempel Screenshot (Ctrl+V) & Submit",
    desc: "Paste gambar bukti SAP2000/Excel langsung di editor GitHub lalu tekan Create Issue.",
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
  "w-full rounded-md border border-cyan-500/25 bg-[#050b16]/90 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:border-cyan-400/70 focus-visible:ring-2 focus-visible:ring-cyan-400/40 focus-visible:outline-none";

export function GitHubFeedbackComposer({
  validationCases = [],
  onNavigateToSlide,
  className,
}: GitHubFeedbackComposerProps): ReactElement {
  const [category, setCategory] = useState<FeedbackIssueCategory>("ux_question");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [clientDiagnostics, setClientDiagnostics] =
    useState<FeedbackClientDiagnostics>(DEFAULT_DIAGNOSTICS);
  const guideDialogRef = useRef<HTMLDialogElement | null>(null);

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

  useEffect(() => {
    const dialog = guideDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isGuideOpen && !dialog.open) dialog.showModal();
    else if (!isGuideOpen && dialog.open) dialog.close();
  }, [isGuideOpen]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
    const dialog = guideDialogRef.current;
    if (!dialog || event.target !== dialog) return;
    if (event.clientX === 0 && event.clientY === 0) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      setIsGuideOpen(false);
    }
  };

  const activeCategoryMeta = FEEDBACK_CATEGORY_META[category];

  const issuePayload = useMemo(
    () =>
      buildGitHubIssueUrl(
        {
          category,
          title,
          description,
          stepsOrContext: "",
          validationCaseCode:
            category === "validation_feedback"
              ? (validationCases[0]?.code ?? "VAL-CIVEC-01")
              : undefined,
          includeClientDiagnostics: true,
        },
        clientDiagnostics,
      ),
    [category, clientDiagnostics, description, title, validationCases],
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
    <div className={cn("w-full", className)}>
      {/* 1-Viewport High-Impact Climax Split (58% / 42%) */}
      <div className="grid items-stretch gap-5 lg:grid-cols-[1.38fr_1fr]">
        {/* LEFT (58%): Climax Keynote Finale → Live Simulator Launch */}
        <div
          data-slide-anim
          className={cn(
            glassPanelClass,
            "relative flex flex-col justify-between gap-6 overflow-hidden border-cyan-400/35 bg-linear-to-br from-[#071528]/96 via-[#081224]/95 to-[#150e2e]/95 p-6 sm:p-7",
          )}
        >
          {/* Slow Rotating Blueprint Orbital Ring Behind Content */}
          <div
            aria-hidden="true"
            className="erzysh-spin-slow pointer-events-none absolute -right-24 -bottom-24 size-80 rounded-full border border-dashed border-cyan-400/20"
          />
          <div
            aria-hidden="true"
            className="erzysh-spin-slow pointer-events-none absolute -right-12 -bottom-12 size-56 rounded-full border border-violet-400/20"
            style={{ animationDirection: "reverse" }}
          />

          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-emerald-400/45 bg-emerald-500/12 font-mono text-[10px] font-bold text-emerald-200"
              >
                <AwardIcon className="mr-1 size-3 text-emerald-300" aria-hidden="true" />
                PENUTUP OPENING DECK · LANJUT LIVE DEMO
              </Badge>
              <span className="font-mono text-[10px] text-slate-400">
                v{APP_VERSION} · WASM v{WASM_VERSION}
              </span>
            </div>

            {/* Giant 3-Line Display Punchline */}
            <h3 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.08]">
              <span className="block">Validasi 0,00%.</span>
              <span className="block">100% Lokal di Browser.</span>
              <span className="erzysh-gradient-text block bg-linear-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                Siap Demonstrasi Langsung.
              </span>
            </h3>

            <p className="max-w-lg text-xs leading-relaxed text-slate-300 sm:text-sm">
              Rizqi Lasheva Purnama Putra (
              <span className="font-mono text-cyan-300">@Rilaptra</span>) · Teknik Sipil{" "}
              {CIVEC_PROJECT_IDENTITY.university} ·{" "}
              <strong className="text-emerald-300">{CIVEC_PROJECT_IDENTITY.bridgeName}</strong>.
            </p>
          </div>

          {/* Giant Shimmering Primary Demo Launch CTA + Secondary Actions */}
          <div className="no-print relative z-10 space-y-3 pt-2">
            <Button
              asChild
              size="lg"
              className="erzysh-cta-sheen h-12 w-full cursor-pointer bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 px-6 text-sm font-black text-slate-950 shadow-xl shadow-cyan-500/30 transition-all hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98] sm:w-auto"
            >
              <Link href="/simulator?mode=steel-mode-a" prefetch={false}>
                <RocketIcon className="size-4" aria-hidden="true" />
                <span>Mulai Live Demo Simulator</span>
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            </Button>

            <div className="flex flex-wrap items-center gap-2">
              {onNavigateToSlide ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onNavigateToSlide(1)}
                  className="erzysh-interactive-card h-8 border-cyan-500/30 bg-[#060d19]/90 px-3 text-xs text-cyan-200"
                >
                  <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                  <span>Kembali ke Slide 01</span>
                </Button>
              ) : null}
              <Button
                asChild
                size="sm"
                variant="outline"
                className="erzysh-interactive-card h-8 border-slate-700 bg-[#060d19]/90 px-3 text-xs text-slate-200"
              >
                <a href="/presentation/manual/Panduan_01_IBDS.pdf" download>
                  <DownloadIcon className="size-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Manual PDF</span>
                </a>
              </Button>
            </div>
          </div>
        </div>

        {/* RIGHT (42%): Compact Kotak Masukan Cepat (GitHub Issues) */}
        <form
          data-slide-anim
          onSubmit={handleSubmit}
          className={cn(
            glassPanelClass,
            "flex flex-col justify-between gap-3.5 border-cyan-500/25 p-5",
          )}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-cyan-500/15 pb-2.5">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                  EVALUASI &amp; MASUKAN CEPAT
                </p>
                <h4 className="text-sm font-bold text-white">Kotak Masukan GitHub Issues</h4>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsGuideOpen(true)}
                className="erzysh-interactive-card no-print h-7 border-cyan-400/35 bg-cyan-500/10 px-2 text-[10px] font-semibold text-cyan-200"
              >
                <span>Panduan 4 Langkah</span>
                <ArrowUpRightIcon className="size-3" aria-hidden="true" />
              </Button>
            </div>

            {/* 4 Category Pills */}
            <fieldset>
              <legend className="sr-only">Pilih Kategori Masukan</legend>
              <div className="grid grid-cols-4 gap-1.5">
                {CATEGORY_PILLS.map((pill) => {
                  const Icon = pill.icon;
                  const isSelected = pill.id === category;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setCategory(pill.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        "erzysh-interactive-card flex flex-col items-center justify-center gap-1 rounded-lg border py-2 text-[11px] font-semibold focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                        isSelected
                          ? "border-cyan-400/75 bg-cyan-500/18 text-white"
                          : "border-cyan-500/15 bg-[#060d19]/80 text-slate-300",
                      )}
                    >
                      <Icon
                        className={cn("size-3.5", isSelected ? "text-cyan-300" : "text-slate-400")}
                        aria-hidden="true"
                      />
                      <span>{pill.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Title Input */}
            <div className="space-y-1">
              <label htmlFor="feedback-title" className="text-[11px] font-semibold text-slate-200">
                Judul Singkat *
              </label>
              <div className="flex items-center gap-1.5">
                <span className="shrink-0 rounded border border-cyan-500/25 bg-cyan-500/10 px-2 py-2 font-mono text-[10px] font-bold text-cyan-300">
                  {activeCategoryMeta.titlePrefix}
                </span>
                <input
                  id="feedback-title"
                  type="text"
                  required
                  maxLength={MAX_TITLE_LENGTH}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Mis. Catatan evaluasi dosen / uji profil..."
                  className={fieldClass}
                />
              </div>
            </div>

            {/* Short Note */}
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-slate-200">Catatan Singkat</span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={CATEGORY_PLACEHOLDERS[category]}
                className={fieldClass}
              />
            </label>

            {issuePayload.isTruncated ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-amber-400/40 bg-amber-500/10 px-2.5 py-1.5 text-[10px] text-amber-200"
              >
                <AlertTriangleIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Teks mendekati batas URL ({MAX_ISSUE_URL_LENGTH} karakter) — gunakan Salin
                  Markdown.
                </span>
              </div>
            ) : null}
          </div>

          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/15 pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopyMarkdown()}
              className="h-8 cursor-pointer border-cyan-500/25 bg-[#060d19] px-2.5 text-[11px] text-slate-200 hover:border-cyan-400/60"
            >
              {copiedMarkdown ? (
                <CheckIcon className="size-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <CopyIcon className="size-3.5" aria-hidden="true" />
              )}
              <span>{copiedMarkdown ? "Disalin!" : "Salin MD"}</span>
            </Button>

            <Button
              type="submit"
              disabled={!title.trim()}
              size="sm"
              className="erzysh-interactive-card h-8 bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 px-3.5 text-xs font-bold text-slate-950 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SendIcon className="size-3.5" aria-hidden="true" />
              <span>Kirim ke GitHub Issues</span>
              <ExternalLinkIcon className="size-3" aria-hidden="true" />
            </Button>
          </div>
        </form>
      </div>

      {/* Native <dialog> Modal: Panduan 4 Langkah Ramah Non-GitHub */}
      <dialog
        ref={guideDialogRef}
        aria-labelledby="feedback-guide-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          setIsGuideOpen(false);
        }}
        onClose={() => setIsGuideOpen(false)}
        onClick={handleBackdropClick}
        className="erzysh-native-dialog no-print"
      >
        <div
          className={cn(
            glassPanelClass,
            "w-[min(94vw,44rem)] border-cyan-400/30 bg-[#060f1e]/97 p-4 shadow-2xl sm:p-6",
          )}
        >
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                PANDUAN 4 LANGKAH (RAMAH NON-GITHUB)
              </p>
              <h3 id="feedback-guide-dialog-title" className="text-base font-bold text-white">
                Cara Mengirim Masukan &amp; Evaluasi via GitHub Issues
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsGuideOpen(false)}
              aria-label="Tutup panduan GitHub Issues"
              className="cursor-pointer"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <ol className="mt-4 space-y-2.5">
            {FOUR_STEPS_GUIDE.map((item) => (
              <li
                key={item.step}
                className="flex gap-3 rounded-lg border border-cyan-500/15 bg-[#060d19]/85 p-3"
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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/15 pt-3">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="cursor-pointer border-cyan-500/30 bg-[#060d19] text-xs text-slate-200"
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
              className="cursor-pointer text-xs text-cyan-300 hover:text-cyan-200"
            >
              <a href="https://github.com/signup" target="_blank" rel="noopener noreferrer">
                <span>Daftar GitHub Gratis ↗</span>
              </a>
            </Button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export default GitHubFeedbackComposer;
