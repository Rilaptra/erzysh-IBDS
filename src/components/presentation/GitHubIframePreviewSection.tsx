"use client";

import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  GitBranchIcon,
  InfoIcon,
  TerminalIcon,
} from "lucide-react";
import type { ReactElement } from "react";
import { useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Button } from "@/components/ui/button";
import { APP_VERSION, WASM_VERSION } from "@/config/version";
import { cn } from "@/lib/utils";

export interface GitHubIframePreviewSectionProps {
  readonly repoUrl?: string;
  readonly isDeckSingleStage?: boolean;
  readonly className?: string;
}

const DIRECT_GITHUB_REPO_URL = "https://github.com/Rilaptra/erzysh-ibds";

export function GitHubIframePreviewSection({
  repoUrl = DIRECT_GITHUB_REPO_URL,
  isDeckSingleStage = false,
  className,
}: GitHubIframePreviewSectionProps): ReactElement {
  const [copiedMode, setCopiedMode] = useState<"url" | "clone" | null>(null);

  const handleCopyText = async (value: string, mode: "url" | "clone"): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode(null), 2000);
    } catch {
      setCopiedMode(null);
    }
  };

  const cloneCmd = `git clone ${repoUrl}.git`;

  return (
    <div className={cn("w-full space-y-2.5", className)}>
      {/* Compact Header Strip */}
      <div data-slide-anim className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Repositori Open-Source{" "}
            <span className="bg-linear-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              Rilaptra/erzysh-IBDS
            </span>
          </h3>
        </div>

        <div className="no-print flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCopyText(cloneCmd, "clone")}
            className="erzysh-interactive-card inline-flex h-7 items-center gap-1.5 rounded-md border border-cyan-500/30 bg-[#060d19] px-2.5 font-mono text-[11px] font-semibold text-cyan-200"
          >
            {copiedMode === "clone" ? (
              <CheckIcon className="size-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <TerminalIcon className="size-3.5 text-cyan-400" aria-hidden="true" />
            )}
            <span>{copiedMode === "clone" ? "Disalin!" : "Salin git clone"}</span>
          </button>

          <Button
            asChild
            size="sm"
            className="erzysh-interactive-card h-7 bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 px-2.5 text-[11px] font-bold text-slate-950 hover:brightness-110"
          >
            <a href={repoUrl} target="_blank" rel="noopener noreferrer">
              <span>Buka di Tab Baru</span>
              <ExternalLinkIcon className="size-3" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>

      {/* Direct GitHub Repository Iframe Stage */}
      <div data-slide-anim className="no-print">
        <div
          className={cn(
            glassPanelClass,
            "mx-auto overflow-hidden border-cyan-500/25 shadow-2xl shadow-black/40",
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-[#081224]/95 px-3 py-1.5">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-red-500/70" />
                <span className="size-2.5 rounded-full bg-amber-400/70" />
                <span className="size-2.5 rounded-full bg-emerald-400/70" />
              </div>

              <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md border border-cyan-500/20 bg-[#050b16] px-2.5 py-0.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <GitBranchIcon className="size-3 shrink-0 text-cyan-400" aria-hidden="true" />
                  <span className="truncate font-mono text-[11px] text-slate-300">{repoUrl}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyText(repoUrl, "url")}
                  className="shrink-0 cursor-pointer text-slate-400 transition-colors hover:text-cyan-300"
                  aria-label="Salin URL repositori GitHub"
                  title="Salin URL repositori"
                >
                  {copiedMode === "url" ? (
                    <CheckIcon className="size-3.5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <CopyIcon className="size-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-6 cursor-pointer border-cyan-500/25 bg-[#060d19] px-2 text-[10px] text-cyan-200 hover:border-cyan-400/60"
            >
              <a href={repoUrl} target="_blank" rel="noopener noreferrer">
                <span>Buka di Tab Baru ↗</span>
              </a>
            </Button>
          </div>

          <div
            className={cn(
              "relative bg-[#0d1117]",
              isDeckSingleStage ? "h-[380px] lg:h-[420px]" : "h-[450px] sm:h-[500px]",
            )}
          >
            <iframe
              src={repoUrl}
              title="GitHub Repository Rilaptra/erzysh-IBDS"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full border-0 bg-[#0d1117]"
            />
          </div>
        </div>
      </div>

      {/* 1-Line X-Frame-Options Notice */}
      <p data-slide-anim className="flex items-start gap-1.5 text-[11px] text-slate-400">
        <InfoIcon className="mt-0.5 size-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
        <span>
          Catatan: GitHub menerapkan kebijakan keamanan{" "}
          <code className="font-mono text-cyan-300">X-Frame-Options: DENY</code> pada sebagian
          browser — klik <strong className="text-slate-200">Buka di Tab Baru ↗</strong> apabila
          pratinjau langsung diblokir browser.
        </span>
      </p>

      <div className="print-only hidden rounded-lg border border-slate-400 p-4 text-slate-900">
        <p className="text-xs font-bold uppercase">Ringkasan Repositori GitHub (Mode Cetak)</p>
        <p className="mt-1 font-mono text-sm font-bold">{repoUrl}</p>
        <p className="mt-1 text-xs">
          Rilaptra/erzysh-IBDS · Branch: main · Lisensi: MIT · App v{APP_VERSION} · Rust WASM v
          {WASM_VERSION}
        </p>
        <p className="mt-1 font-mono text-xs">{cloneCmd}</p>
      </div>
    </div>
  );
}

export default GitHubIframePreviewSection;
