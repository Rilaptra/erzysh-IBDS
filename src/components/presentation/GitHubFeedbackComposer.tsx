"use client";

import gsap from "gsap";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BugIcon,
  CheckIcon,
  CopyIcon,
  CpuIcon,
  DownloadIcon,
  ExternalLinkIcon,
  GitBranchIcon,
  HelpCircleIcon,
  LightbulbIcon,
  MessageSquarePlusIcon,
  RocketIcon,
  ScaleIcon,
  SendIcon,
  ShieldCheckIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import type { ComponentType, FormEvent, MouseEvent, ReactElement } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { APP_VERSION, WASM_VERSION } from "@/config/version";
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

const DIRECT_GITHUB_REPO_URL = "https://github.com/Rilaptra/erzysh-ibds";
const MAX_TITLE_LENGTH = 120;

const CATEGORY_PILLS: ReadonlyArray<{
  readonly id: FeedbackIssueCategory;
  readonly shortLabel: string;
  readonly icon: ComponentType<{ className?: string }>;
}> = [
  { id: "bug_report", shortLabel: "Bug", icon: BugIcon },
  { id: "feature_request", shortLabel: "Saran", icon: LightbulbIcon },
  { id: "validation_feedback", shortLabel: "Validasi", icon: ScaleIcon },
  { id: "ux_question", shortLabel: "Evaluasi", icon: HelpCircleIcon },
];

const CATEGORY_PLACEHOLDERS: Readonly<Record<FeedbackIssueCategory, string>> = {
  bug_report: "Jelaskan masalah & kondisi beban/tumpuan secara singkat...",
  feature_request: "Usulkan fitur baru untuk alur desain struktur...",
  validation_feedback: "Cantumkan kasus uji, nilai IBDS vs SAP2000/Excel, & catatan...",
  ux_question: "Tulis catatan evaluasi dosen atau pertanyaan presentasi...",
};

const FOUR_STEPS_GUIDE = [
  {
    step: "01",
    title: "Pilih Kategori & Tulis Masukan",
    desc: "Pilih Bug, Saran, Validasi, atau Evaluasi lalu isi judul singkat dan catatan.",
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

const TECH_STACK_TAGS = ["Next.js 16", "Rust WASM", "WebGL2", "SNI 1729:2020"] as const;

export function GitHubFeedbackComposer({
  validationCases = [],
  motionPaused = false,
  isDeckSingleStage = false,
  onNavigateToSlide,
  className,
}: GitHubFeedbackComposerProps): ReactElement {
  const [category, setCategory] = useState<FeedbackIssueCategory>("ux_question");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [clientDiagnostics, setClientDiagnostics] =
    useState<FeedbackClientDiagnostics>(DEFAULT_DIAGNOSTICS);
  const feedbackDialogRef = useRef<HTMLDialogElement | null>(null);
  const brandShowcaseRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = brandShowcaseRef.current;
    if (!el || motionPaused || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.to("[data-brand-float]", {
        y: -4,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, el);

    return () => ctx.revert();
  }, [motionPaused]);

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
    const dialog = feedbackDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isFeedbackOpen && !dialog.open) dialog.showModal();
    else if (!isFeedbackOpen && dialog.open) dialog.close();
  }, [isFeedbackOpen]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
    const dialog = feedbackDialogRef.current;
    if (!dialog || event.target !== dialog) return;
    if (event.clientX === 0 && event.clientY === 0) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      setIsFeedbackOpen(false);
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
              ? (validationCases[0]?.code ?? "VAL-ARCH-01")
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
      {/* 1-Viewport Closing Climax (46%) + IBDS Brand Showcase Card (54%) */}
      <div className="grid items-stretch gap-5 lg:grid-cols-[0.92fr_1.08fr]">
        {/* LEFT (46%): Positive Unambiguous Closing + Live Demo Climax */}
        <div
          data-slide-anim
          className={cn(
            glassPanelClass,
            "relative flex flex-col justify-between gap-5 overflow-hidden border-cyan-400/35 bg-linear-to-br from-[#071528]/96 via-[#081224]/95 to-[#150e2e]/95 p-5 sm:p-6",
          )}
        >
          {/* Subtle Rotating Blueprint Orbital Rings */}
          <div
            aria-hidden="true"
            className="erzysh-spin-slow pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-full border border-dashed border-cyan-400/20"
          />
          <div
            aria-hidden="true"
            className="erzysh-spin-slow pointer-events-none absolute -right-12 -bottom-12 size-52 rounded-full border border-violet-400/20"
            style={{ animationDirection: "reverse" }}
          />

          <div className="relative z-10 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="h-auto border-emerald-400/45 bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200"
              >
                <ShieldCheckIcon className="mr-1 size-3 text-emerald-300" aria-hidden="true" />
                <span>AKURASI BAJA ≥ 99,45% (GALAT ≤ 0,55%) · v{APP_VERSION}</span>
              </Badge>
            </div>

            {/* Giant 3-Line Display Punchline */}
            <h3 className="text-2xl font-black tracking-tight text-white sm:text-3xl lg:text-[2.1rem] lg:leading-[1.12]">
              <span className="block">Tervalidasi SAP2000 &amp; Excel.</span>
              <span className="block">100% Berjalan Lokal di Browser.</span>
              <span className="erzysh-gradient-text block bg-linear-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                Siap Demonstrasi Aplikasi.
              </span>
            </h3>

            <p className="max-w-md text-xs leading-relaxed text-slate-300 sm:text-[13px]">
              Rizqi Lasheva Purnama Putra (
              <span className="font-mono text-cyan-300">Erzy.sh / @Rilaptra</span>) — Teknik Sipil
              Universitas Tidar · Rust WASM v{WASM_VERSION} &amp; SNI 1729:2020.
            </p>
          </div>

          {/* Primary Shimmering CTA + Crisp Secondary Actions */}
          <div className="no-print relative z-10 space-y-3 pt-1">
            <Button
              asChild
              size="lg"
              className="erzysh-cta-sheen h-11 w-full cursor-pointer bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 px-5 text-sm font-black text-slate-950 shadow-xl shadow-cyan-500/30 transition-all hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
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
                  className="erzysh-interactive-card h-8 border-cyan-500/30 bg-[#060d19]/90 px-2.5 text-[11px] text-cyan-200"
                >
                  <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                  <span>Kembali ke Slide 01</span>
                </Button>
              ) : null}

              <Button
                asChild
                size="sm"
                variant="outline"
                className="erzysh-interactive-card h-8 border-slate-700 bg-[#060d19]/90 px-2.5 text-[11px] text-slate-200"
              >
                <a href="/presentation/manual/Panduan_01_IBDS.pdf" download>
                  <DownloadIcon className="size-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Manual PDF</span>
                </a>
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setIsFeedbackOpen(true)}
                className="erzysh-interactive-card h-8 border-violet-400/40 bg-violet-500/12 px-2.5 text-[11px] font-semibold text-violet-200 hover:bg-violet-500/20"
              >
                <MessageSquarePlusIcon className="size-3.5 text-violet-300" aria-hidden="true" />
                <span>Kotak Masukan GitHub Issues ↗</span>
              </Button>
            </div>
          </div>
        </div>

        {/* RIGHT (54%): Dark-Architectural IBDS Brand Showcase Card */}
        <div
          ref={brandShowcaseRef}
          data-slide-anim
          className={cn(
            glassPanelClass,
            "relative flex flex-col justify-between overflow-hidden border-cyan-400/30 bg-linear-to-br from-[#071324]/97 via-[#060f1d]/96 to-[#110c26]/96 shadow-2xl shadow-black/45",
          )}
        >
          {/* Ambient Blueprint Grid + Cyan/Sky Radial Aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(34, 211, 238, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 211, 238, 0.08) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 34%, rgba(34, 211, 238, 0.16) 0%, transparent 58%), radial-gradient(circle at 82% 84%, rgba(139, 92, 246, 0.14) 0%, transparent 52%)",
            }}
          />

          {/* Top Architectural Status Header */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-[#060f1e]/90 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="erzysh-beacon-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-cyan-400" />
              </span>
              <span className="font-mono text-[10px] font-bold tracking-widest text-cyan-200 uppercase">
                erzysh-IBDS · Brand &amp; Arsitektur
              </span>
            </div>

            <Badge
              variant="outline"
              className="h-auto border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-200"
            >
              MIT Open-Source
            </Badge>
          </div>

          {/* Centerpiece Stage: Framed IBDS Logo + Wide Banner */}
          <div
            className={cn(
              "relative z-10 flex flex-1 flex-col items-center justify-center gap-3.5 px-4 sm:px-5",
              isDeckSingleStage ? "py-3.5 sm:py-4" : "py-5 sm:py-6",
            )}
          >
            {/* Glowing Architectural Logo Frame with Gentle GSAP Idle Float */}
            <div
              data-brand-float
              className="relative w-full max-w-[330px] rounded-xl border border-cyan-400/35 bg-[#0d131a]/95 p-2.5 shadow-[0_0_36px_rgba(34,211,238,0.16)] ring-1 ring-sky-400/15"
            >
              {/* Precision CAD Corner Brackets */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-px -left-px size-3 rounded-tl-xl border-t-2 border-l-2 border-cyan-300/80"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-px -right-px size-3 rounded-tr-xl border-t-2 border-r-2 border-sky-300/80"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-px -left-px size-3 rounded-bl-xl border-b-2 border-l-2 border-sky-300/80"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-px -bottom-px size-3 rounded-br-xl border-r-2 border-b-2 border-violet-400/80"
              />

              <img
                src="/webp/logo.webp"
                alt="Logo erzysh-IBDS — 3D Beam Simulator"
                decoding="async"
                className={cn(
                  "mx-auto w-full rounded-lg object-contain",
                  isDeckSingleStage ? "max-h-[148px] sm:max-h-[164px]" : "max-h-[172px]",
                )}
              />
            </div>

            {/* Wide Architectural Banner Frame */}
            <div className="relative w-full overflow-hidden rounded-lg border border-cyan-400/25 bg-[#070d16] shadow-lg ring-1 shadow-black/50 ring-cyan-500/10">
              <img
                src="/webp/banner-wide-1200x288.webp"
                width={1200}
                height={288}
                alt="Banner erzysh-IBDS — Interactive 3D Beam Deflection & SNI Structural Design Optimizer"
                decoding="async"
                className="block h-auto w-full object-cover"
              />
            </div>
          </div>

          {/* Technical Identity Strip + Quiet GitHub Repo Action */}
          <div className="relative z-10 space-y-2.5 border-t border-cyan-500/20 bg-[#050c18]/92 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                <span className="font-bold text-white">erzysh-IBDS</span>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="rounded border border-cyan-400/30 bg-cyan-500/10 px-1.5 py-0.5 font-semibold text-cyan-200 tabular-nums">
                  v{APP_VERSION}
                </span>
                <span className="inline-flex items-center gap-1 rounded border border-violet-400/30 bg-violet-500/10 px-1.5 py-0.5 font-semibold text-violet-200 tabular-nums">
                  <CpuIcon className="size-2.5 text-violet-300" aria-hidden="true" />
                  WASM v{WASM_VERSION}
                </span>
              </div>

              <Button
                asChild
                variant="outline"
                size="sm"
                className="no-print h-7 cursor-pointer border-cyan-500/30 bg-[#071122]/90 px-2.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-cyan-400/65 hover:bg-cyan-500/12 hover:text-cyan-100"
              >
                <a href={DIRECT_GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
                  <GitBranchIcon className="size-3 text-cyan-400" aria-hidden="true" />
                  <span>Repositori GitHub ↗</span>
                </a>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {TECH_STACK_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-cyan-500/20 bg-[#081326]/85 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Print Summary */}
          <div className="print-only hidden p-4 text-slate-900">
            <p className="text-xs font-bold uppercase">Repositori Open-Source GitHub</p>
            <p className="mt-1 font-mono text-sm font-bold">{DIRECT_GITHUB_REPO_URL}</p>
            <p className="mt-1 text-xs">
              Rilaptra/erzysh-IBDS · MIT License · App v{APP_VERSION} · Rust WASM v{WASM_VERSION}
            </p>
          </div>
        </div>
      </div>

      {/* Native <dialog> Modal: Kotak Masukan GitHub Issues + Panduan 4 Langkah */}
      <dialog
        ref={feedbackDialogRef}
        aria-labelledby="feedback-composer-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          setIsFeedbackOpen(false);
        }}
        onClose={() => setIsFeedbackOpen(false)}
        onClick={handleBackdropClick}
        className="erzysh-native-dialog no-print"
      >
        <div
          className={cn(
            glassPanelClass,
            "w-[min(94vw,56rem)] border-cyan-400/30 bg-[#060f1e]/97 p-4 shadow-2xl sm:p-6",
          )}
        >
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                EVALUASI &amp; MASUKAN TERSTRUKTUR · GITHUB ISSUES
              </p>
              <h3 id="feedback-composer-dialog-title" className="text-base font-bold text-white">
                Kotak Masukan GitHub Issues &amp; Panduan 4 Langkah
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsFeedbackOpen(false)}
              aria-label="Tutup kotak masukan GitHub Issues"
              className="cursor-pointer"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-4 grid max-h-[72dvh] gap-5 overflow-y-auto pr-1 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Compact 4-Category Feedback Composer Form */}
            <form onSubmit={handleSubmit} className="flex flex-col justify-between gap-3.5">
              <div className="space-y-3">
                <fieldset>
                  <legend className="mb-1.5 text-[11px] font-semibold text-slate-200">
                    Pilih Kategori Masukan
                  </legend>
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
                            className={cn(
                              "size-3.5",
                              isSelected ? "text-cyan-300" : "text-slate-400",
                            )}
                            aria-hidden="true"
                          />
                          <span>{pill.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="space-y-1">
                  <label
                    htmlFor="feedback-title"
                    className="text-[11px] font-semibold text-slate-200"
                  >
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

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-200">Catatan Singkat</span>
                  <textarea
                    rows={4}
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

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/15 pt-3">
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

            {/* 4-Step Guide */}
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-cyan-500/15 bg-[#050b16]/85 p-3.5">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                  PANDUAN 4 LANGKAH (RAMAH NON-GITHUB)
                </p>
                <ol className="mt-2.5 space-y-2">
                  {FOUR_STEPS_GUIDE.map((item) => (
                    <li
                      key={item.step}
                      className="flex gap-2.5 rounded-lg border border-cyan-500/12 bg-[#071122]/85 p-2.5"
                    >
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-cyan-400/40 bg-cyan-500/15 font-mono text-[10px] font-bold text-cyan-300">
                        {item.step}
                      </span>
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-semibold text-slate-100">{item.title}</p>
                        <p className="text-[10px] leading-snug text-slate-400">{item.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/15 pt-2.5">
                <a
                  href={`${DIRECT_GITHUB_REPO_URL}/issues`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200"
                >
                  <span>Lihat Daftar Issues</span>
                  <ExternalLinkIcon className="size-3" aria-hidden="true" />
                </a>
                <a
                  href="https://github.com/signup"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-slate-400 hover:text-slate-200"
                >
                  Daftar GitHub Gratis ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export default GitHubFeedbackComposer;
