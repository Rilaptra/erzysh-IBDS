"use client";

import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  GitBranchIcon,
  MonitorIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  TabletIcon,
  TerminalIcon,
} from "lucide-react";
import type { ReactElement } from "react";
import { useEffect, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Button } from "@/components/ui/button";
import { APP_VERSION, WASM_VERSION } from "@/config/version";
import { GITHUB_REPO_URL } from "@/data/presentation/github-fallback-snapshot";
import { cn } from "@/lib/utils";

export interface GitHubIframePreviewSectionProps {
  readonly repoUrl?: string;
  readonly embedSrc?: string;
  readonly isDeckSingleStage?: boolean;
  readonly className?: string;
}

const DEFAULT_EMBED_SRC = "/embed/github-repo";

export function GitHubIframePreviewSection({
  repoUrl = GITHUB_REPO_URL,
  embedSrc = DEFAULT_EMBED_SRC,
  isDeckSingleStage = false,
  className,
}: GitHubIframePreviewSectionProps): ReactElement {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [frameWidthMode, setFrameWidthMode] = useState<"full" | "compact">("full");
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [copiedMode, setCopiedMode] = useState<"url" | "clone" | null>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    try {
      if (iframe?.contentDocument?.readyState === "complete") {
        setIsLoaded(true);
        return;
      }
    } catch {
      // Cross-origin fallback
    }

    const timer = window.setTimeout(() => {
      setIsLoaded(true);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [reloadKey]);

  const handleCopyText = async (value: string, mode: "url" | "clone"): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode(null), 2000);
    } catch {
      setCopiedMode(null);
    }
  };

  const handleReload = (): void => {
    setIsLoaded(false);
    setReloadKey((prev) => prev + 1);
  };

  const cloneCmd = `git clone ${repoUrl}.git`;

  return (
    <div className={cn("w-full space-y-2.5", className)}>
      {/* Compact Header Strip */}
      <div data-slide-anim className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Open-Source{" "}
            <span className="bg-linear-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              Rilaptra/erzysh-IBDS
            </span>
          </h3>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
            <span className="relative flex size-2">
              <span className="erzysh-beacon-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            <span>LIVE EMBED</span>
          </span>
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
              <span>Buka GitHub</span>
              <ExternalLinkIcon className="size-3" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>

      {/* Same-Origin Iframe Stage */}
      <div data-slide-anim className="no-print">
        <div
          className={cn(
            glassPanelClass,
            "mx-auto overflow-hidden border-cyan-500/25 shadow-2xl shadow-black/40 transition-[max-width] duration-300",
            frameWidthMode === "compact" ? "max-w-[768px]" : "max-w-full",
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

            <div className="flex items-center gap-1.5">
              <div className="hidden rounded-md border border-cyan-500/20 bg-[#050b16] p-0.5 md:inline-flex">
                <button
                  type="button"
                  onClick={() => setFrameWidthMode("full")}
                  aria-pressed={frameWidthMode === "full"}
                  className={cn(
                    "flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[10px] font-medium transition-colors",
                    frameWidthMode === "full"
                      ? "bg-cyan-500/20 text-cyan-200"
                      : "text-slate-400 hover:text-slate-200",
                  )}
                >
                  <MonitorIcon className="size-3" aria-hidden="true" />
                  <span>100%</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFrameWidthMode("compact")}
                  aria-pressed={frameWidthMode === "compact"}
                  className={cn(
                    "flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[10px] font-medium transition-colors",
                    frameWidthMode === "compact"
                      ? "bg-cyan-500/20 text-cyan-200"
                      : "text-slate-400 hover:text-slate-200",
                  )}
                >
                  <TabletIcon className="size-3" aria-hidden="true" />
                  <span>768px</span>
                </button>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReload}
                className="h-6 cursor-pointer border-cyan-500/25 bg-[#060d19] px-2 text-[10px] text-slate-200"
                title="Muat ulang pratinjau iframe"
              >
                <RefreshCwIcon className="size-3" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="relative bg-[#0d1117]">
            {!isLoaded ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#0d1117]/90 text-xs text-slate-400"
              >
                <RefreshCwIcon className="size-5 animate-spin text-cyan-400" />
                <span>Memuat pratinjau repositori Rilaptra/erzysh-IBDS...</span>
              </div>
            ) : null}

            <iframe
              ref={iframeRef}
              key={reloadKey}
              src={embedSrc}
              title="Pratinjau langsung repositori GitHub Rilaptra/erzysh-IBDS"
              loading="lazy"
              referrerPolicy="no-referrer"
              onLoad={() => setIsLoaded(true)}
              className={cn(
                "w-full rounded-b-lg border-0 bg-[#0d1117]",
                isDeckSingleStage ? "h-[380px] lg:h-[420px]" : "h-[450px] sm:h-[500px]",
              )}
            />
          </div>
        </div>
      </div>

      {/* 1-Line Same-Origin Architecture Caption */}
      <p data-slide-anim className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <ShieldCheckIcon className="size-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
        <span>
          Same-origin embed <code className="font-mono text-cyan-300">{embedSrc}</code> (ISR 1 jam +
          snapshot offline) melewati batas <code className="font-mono">X-Frame-Options</code> GitHub
          agar sidang tetap aman tanpa internet.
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
