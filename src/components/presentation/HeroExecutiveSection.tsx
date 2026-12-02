"use client";

import gsap from "gsap";
import {
  ArrowRightIcon,
  AwardIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FlaskConicalIcon,
  PresentationIcon,
  SparklesIcon,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { type ReactElement, useEffect, useRef } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { APP_VERSION, WASM_VERSION } from "@/config/version";
import { CIVEC_PROJECT_IDENTITY } from "@/data/presentation/civec-case-study";
import { GITHUB_REPO_URL } from "@/data/presentation/github-fallback-snapshot";
import { cn } from "@/lib/utils";

const SteelArch3DStage = dynamic(
  () =>
    import("@/components/presentation/visuals/SteelArch3DStage").then(
      (mod) => mod.SteelArch3DStage,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-cyan-500/20 bg-[#050c19]/90 p-6 text-center sm:h-[380px]">
        <div className="size-8 animate-pulse rounded-full border-2 border-cyan-400/60 border-t-transparent" />
        <p className="font-mono text-[11px] font-semibold tracking-wider text-cyan-300">
          MEMUAT STAGE 3D PELENGKUNG BAJA...
        </p>
        <p className="max-w-xs text-[11px] text-slate-400">
          {CIVEC_PROJECT_IDENTITY.bridgeName} · L = {CIVEC_PROJECT_IDENTITY.spanM} m · f ={" "}
          {CIVEC_PROJECT_IDENTITY.archRiseM} m
        </p>
      </div>
    ),
  },
);

export interface HeroExecutiveSectionProps {
  readonly totalReleasesCount: number;
  readonly motionPaused?: boolean;
  readonly isMobileLite?: boolean;
  readonly isDeckSingleStage?: boolean;
  readonly onStartDeckFullscreen: () => void;
  readonly onNavigateToSlide: (slideNumber: number) => void;
}

const HERO_STAT_CHIPS = [
  {
    value: "0,00%",
    label: "Galat Baja",
    sub: "vs SAP2000 & Excel",
    accent: "text-emerald-300",
    border: "border-emerald-400/30 bg-emerald-500/8",
  },
  {
    value: "104 KB",
    label: "Rust WASM",
    sub: `v${WASM_VERSION} · 256 stasiun`,
    accent: "text-cyan-300",
    border: "border-cyan-400/30 bg-cyan-500/8",
  },
  {
    value: "SNI 1729",
    label: "Standar 2020",
    sub: "IWF & Custom BOX",
    accent: "text-violet-300",
    border: "border-violet-400/30 bg-violet-500/8",
  },
] as const;

export function HeroExecutiveSection({
  totalReleasesCount,
  motionPaused = false,
  isMobileLite = false,
  isDeckSingleStage = false,
  onStartDeckFullscreen,
  onNavigateToSlide,
}: HeroExecutiveSectionProps): ReactElement {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const specPillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || motionPaused || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      if (!isDeckSingleStage) {
        gsap.from("[data-pres-hero]", {
          y: 16,
          opacity: 0,
          duration: 0.48,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      if (specPillRef.current) {
        gsap.to(specPillRef.current, {
          y: -5,
          duration: 2.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, el);

    return () => ctx.revert();
  }, [isDeckSingleStage, motionPaused]);

  return (
    <div ref={rootRef} className="w-full">
      <div
        className={cn(
          glassPanelClass,
          "relative overflow-hidden border-cyan-500/25",
          isDeckSingleStage ? "p-5 sm:p-6 lg:p-7" : "p-5 sm:p-7 lg:p-8",
        )}
      >
        <span
          aria-hidden="true"
          className="erzysh-scanline no-print pointer-events-none absolute top-0 left-0 h-px w-56 bg-linear-to-r from-transparent via-cyan-400/80 to-transparent"
        />

        <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-8">
          {/* LEFT: Punchy Opening Hook */}
          <div className="flex min-w-0 flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5" data-pres-hero data-slide-anim>
                <Badge
                  variant="outline"
                  className="h-auto max-w-full border-emerald-400/45 bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200"
                >
                  <AwardIcon className="size-3 shrink-0 text-emerald-300" aria-hidden="true" />
                  <span>CIVEC ODYSCE 2026 UNJ · PERINGKAT #1 (81,50)</span>
                </Badge>
                <Badge
                  variant="outline"
                  className="border-cyan-400/35 bg-[#0c1a2c]/85 font-mono text-[10px] text-cyan-200"
                >
                  <SparklesIcon className="size-3 text-cyan-400" aria-hidden="true" />
                  <span>
                    v{APP_VERSION} · {totalReleasesCount} RILIS
                  </span>
                </Badge>
              </div>

              <div data-pres-hero data-slide-anim>
                <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.03]">
                  erzysh-IBDS
                </h1>
                <p className="erzysh-gradient-text mt-1 bg-linear-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-xl font-bold tracking-tight text-transparent sm:text-2xl lg:text-[1.65rem]">
                  3D Beam &amp; Steel Arch Simulator
                </p>
              </div>

              <p
                data-pres-hero
                data-slide-anim
                className="max-w-lg text-sm leading-snug text-slate-300 sm:text-[15px]"
              >
                Analisis balok &amp; optimasi profil baja SNI 1729:2020 real-time langsung di
                browser.
              </p>
            </div>

            {/* 3 Big Tabular Hero Stat Chips */}
            <dl
              data-pres-hero
              data-slide-anim
              className="grid grid-cols-3 gap-2.5"
              aria-label="Statistik kunci erzysh-IBDS"
            >
              {HERO_STAT_CHIPS.map((stat) => (
                <div key={stat.label} className={cn("rounded-lg border px-3 py-2.5", stat.border)}>
                  <dd
                    className={cn(
                      "font-mono text-lg font-extrabold tracking-tight tabular-nums sm:text-xl",
                      stat.accent,
                    )}
                  >
                    {stat.value}
                  </dd>
                  <dt className="mt-0.5 text-[11px] font-bold text-slate-100">{stat.label}</dt>
                  <p className="truncate font-mono text-[10px] text-slate-400">{stat.sub}</p>
                </div>
              ))}
            </dl>

            {/* Primary Actions */}
            <div data-pres-hero data-slide-anim className="no-print space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="lg"
                  onClick={onStartDeckFullscreen}
                  className="erzysh-cta-sheen cursor-pointer bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 px-4 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition-all hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.97]"
                >
                  <PresentationIcon className="size-4" aria-hidden="true" />
                  <span>Mulai Slide (F)</span>
                </Button>

                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={() => onNavigateToSlide(4)}
                  className="cursor-pointer border-emerald-400/45 bg-emerald-950/35 px-3.5 text-xs font-semibold text-emerald-200 transition-all hover:-translate-y-0.5 hover:border-emerald-300/80 hover:bg-emerald-500/18 active:scale-[0.97]"
                >
                  <FlaskConicalIcon className="size-4" aria-hidden="true" />
                  <span>Coba Live Demo</span>
                </Button>

                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="cursor-pointer border-cyan-500/40 bg-cyan-950/35 px-3.5 text-xs font-semibold text-cyan-200 transition-all hover:-translate-y-0.5 hover:border-cyan-400/80 hover:bg-cyan-500/18 active:scale-[0.97]"
                >
                  <Link href="/simulator" prefetch={false}>
                    <span>Buka Simulator</span>
                    <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/12 pt-2 text-[11px] text-slate-400">
                <p>
                  <span className="font-semibold text-cyan-300">Rizqi Lasheva P. P.</span> (
                  <span className="font-mono">@Rilaptra</span>) · Teknik Sipil{" "}
                  {CIVEC_PROJECT_IDENTITY.university}
                </p>
                <div className="flex items-center gap-3">
                  <a
                    href="/presentation/manual/Panduan_01_IBDS.pdf"
                    download
                    className="inline-flex cursor-pointer items-center gap-1 text-slate-300 transition-colors hover:text-cyan-300"
                  >
                    <DownloadIcon className="size-3 text-cyan-400" aria-hidden="true" />
                    <span>PDF</span>
                  </a>
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex cursor-pointer items-center gap-1 text-slate-300 transition-colors hover:text-white"
                  >
                    <span>GitHub</span>
                    <ExternalLinkIcon className="size-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: 3D Padmadhara Arch Focal Stage + GSAP Floating Spec Pill */}
          <div data-pres-hero data-slide-anim className="relative min-w-0">
            {isMobileLite ? (
              <figure className="overflow-hidden rounded-xl border border-cyan-500/25 bg-[#050c19]/90 shadow-xl">
                <div className="relative aspect-video w-full bg-[#040914]">
                  <img
                    src="/presentation/validation/civec/padmadhara-3d-isometric.png"
                    alt="Render 3D Isometrik Jembatan Pelengkung Baja Padmadhara L=100m f=20m"
                    width={1040}
                    height={584}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#050a14] via-[#050a14]/70 to-transparent p-3">
                    <div
                      ref={specPillRef}
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-[#050c19]/92 px-3 py-1 font-mono text-[10px] font-bold text-emerald-200 shadow-lg"
                    >
                      <span className="size-1.5 rounded-full bg-emerald-400" />
                      <span>
                        {CIVEC_PROJECT_IDENTITY.bridgeName} · L = {CIVEC_PROJECT_IDENTITY.spanM} m ·
                        f = {CIVEC_PROJECT_IDENTITY.archRiseM} m
                      </span>
                    </div>
                  </div>
                </div>
              </figure>
            ) : (
              <div className="relative">
                <div className="no-print relative overflow-hidden rounded-xl border border-cyan-500/30 bg-[#050c19]/95 shadow-2xl shadow-cyan-950/50">
                  <SteelArch3DStage
                    paused={motionPaused}
                    className={cn(
                      "w-full",
                      isDeckSingleStage ? "h-[360px] lg:h-[400px]" : "h-[350px] sm:h-[410px]",
                    )}
                  />

                  {/* GSAP Floating Spec Pill */}
                  <div
                    ref={specPillRef}
                    className="pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-2 rounded-full border border-emerald-400/45 bg-[#050d1a]/92 px-3 py-1 font-mono text-[10px] font-bold text-emerald-200 shadow-lg shadow-black/50 backdrop-blur-md"
                  >
                    <span className="relative flex size-2">
                      <span className="erzysh-beacon-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                    </span>
                    <span>
                      {CIVEC_PROJECT_IDENTITY.bridgeName} · L = {CIVEC_PROJECT_IDENTITY.spanM} m · f
                      = {CIVEC_PROJECT_IDENTITY.archRiseM} m
                    </span>
                  </div>
                </div>

                <div className="print-only overflow-hidden rounded-xl border border-slate-300">
                  <img
                    src="/presentation/validation/civec/padmadhara-3d-isometric.png"
                    alt="Jembatan Pelengkung Baja Padmadhara — Model 4 (L=100 m, f=20 m)"
                    width={1040}
                    height={584}
                    className="h-auto w-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
