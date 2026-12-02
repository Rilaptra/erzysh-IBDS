"use client";

import gsap from "gsap";
import {
  ArrowRightIcon,
  AwardIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FlaskConicalIcon,
  PresentationIcon,
  ShieldCheckIcon,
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
import { DEVELOPMENT_TELEMETRY } from "@/data/presentation/development-phases";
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
      <div className="flex h-[340px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-cyan-500/20 bg-[#050c19]/90 p-6 text-center sm:h-[390px]">
        <div className="size-8 animate-pulse rounded-full border-2 border-cyan-400/60 border-t-transparent" />
        <p className="font-mono text-[11px] font-semibold tracking-wider text-cyan-300">
          MEMUAT STAGE 3D PELENGKUNG BAJA...
        </p>
        <p className="max-w-xs text-[11px] text-slate-400">
          Jembatan Padmadhara · L = {CIVEC_PROJECT_IDENTITY.spanM} m · f ={" "}
          {CIVEC_PROJECT_IDENTITY.archRiseM} m · BOX 800×600×35
        </p>
      </div>
    ),
  },
);

export interface HeroExecutiveSectionProps {
  readonly totalReleasesCount: number;
  readonly motionPaused?: boolean;
  readonly isMobileLite?: boolean;
  readonly onStartDeckFullscreen: () => void;
  readonly onNavigateToSlide: (slideNumber: number) => void;
}

const HERO_KPI_STRIP = [
  {
    label: "GALAT VALIDASI BAJA",
    value: "0,00%",
    sub: "IBDS × SAP2000 × Excel",
    accent: "text-emerald-300",
  },
  {
    label: "MESIN RUST WASM",
    value: `v${WASM_VERSION} · 104,6 KB`,
    sub: "Zero-copy · 256 stasiun",
    accent: "text-cyan-300",
  },
  {
    label: "FOKUS STANDAR UTAMA",
    value: "SNI 1729:2020",
    sub: "Custom BOX r=0 & IWF BJ 41",
    accent: "text-sky-300",
  },
  {
    label: "AUTOMATED QUALITY GATE",
    value: `${DEVELOPMENT_TELEMETRY.testCasesCount}+ Tests`,
    sub: `${DEVELOPMENT_TELEMETRY.testFilesCount} TS Suites + ${DEVELOPMENT_TELEMETRY.rustCargoTestsCount} Rust`,
    accent: "text-violet-300",
  },
] as const;

export function HeroExecutiveSection({
  totalReleasesCount,
  motionPaused = false,
  isMobileLite = false,
  onStartDeckFullscreen,
  onNavigateToSlide,
}: HeroExecutiveSectionProps): ReactElement {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || motionPaused || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-pres-hero]", {
        y: 16,
        opacity: 0,
        duration: 0.48,
        stagger: 0.055,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, el);

    return () => ctx.revert();
  }, [motionPaused]);

  return (
    <div ref={rootRef} className="flex flex-col gap-5">
      <div className={cn(glassPanelClass, "relative overflow-hidden p-5 sm:p-7 lg:p-8")}>
        <span
          aria-hidden="true"
          className="erzysh-scanline no-print pointer-events-none absolute top-0 left-0 h-px w-48 bg-linear-to-r from-transparent via-cyan-400/75 to-transparent"
        />

        <div className="grid items-center gap-6 lg:grid-cols-[1.06fr_0.94fr] lg:gap-8">
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-1.5" data-pres-hero>
              <Badge
                variant="outline"
                className="h-auto max-w-full border-emerald-400/40 bg-emerald-500/12 px-2 py-0.5 text-left font-mono text-[10px] leading-snug font-bold whitespace-normal text-emerald-200 sm:whitespace-nowrap"
              >
                <AwardIcon className="size-3 shrink-0 text-emerald-300" aria-hidden="true" />
                <span>CIVEC ODYSCE 2026 UNJ · PERINGKAT #1 PENYISIHAN (81,50)</span>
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

            <h1
              data-pres-hero
              className="mt-4 text-2xl font-bold tracking-tight text-balance text-slate-50 sm:text-3xl lg:text-[2.35rem] lg:leading-[1.12]"
            >
              Interactive 3D Beam Deflection &amp;{" "}
              <span className="erzysh-gradient-text bg-linear-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                Structural Design Simulator (erzysh-IBDS)
              </span>
            </h1>

            <p
              data-pres-hero
              className="mt-3 text-sm leading-relaxed text-slate-300/90 sm:text-[15px]"
            >
              Simulator mekanika balok &amp; optimasi penampang baja{" "}
              <strong className="text-slate-100">SNI 1729:2020</strong> berbasis{" "}
              <strong className="text-cyan-200">Rust WebAssembly zero-copy</strong> &amp;{" "}
              <strong className="text-slate-100">WebGL2 murni</strong> — tervalidasi langsung pada
              studi kasus{" "}
              <strong className="text-emerald-300">
                {CIVEC_PROJECT_IDENTITY.bridgeName} (L = {CIVEC_PROJECT_IDENTITY.spanM} m, f ={" "}
                {CIVEC_PROJECT_IDENTITY.archRiseM} m)
              </strong>
              .
            </p>

            <div
              data-pres-hero
              className="mt-4 rounded-lg border border-emerald-400/25 bg-emerald-950/20 px-3.5 py-2.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider text-emerald-300">
                  <ShieldCheckIcon className="size-3.5" aria-hidden="true" />
                  STUDI KASUS NYATA · JEMBATAN PELENGKUNG BAJA
                </span>
                <span className="font-mono text-[10px] text-slate-300">
                  {CIVEC_PROJECT_IDENTITY.teamName} ({CIVEC_PROJECT_IDENTITY.teamCode}) ·{" "}
                  {CIVEC_PROJECT_IDENTITY.university}
                </span>
              </div>
              <p className="mt-1 leading-relaxed text-slate-300">
                Single Arch Rib{" "}
                <code className="rounded bg-slate-900/90 px-1 py-0.5 font-mono text-[11px] text-cyan-200">
                  BOX 800×600×35
                </code>{" "}
                ({CIVEC_PROJECT_IDENTITY.steelGrade}, Fy {CIVEC_PROJECT_IDENTITY.fyMpa} MPa) · 72
                kabel Macalloy M60 · Lendutan Model 4 ={" "}
                <strong className="font-mono text-emerald-300 tabular-nums">70,28 mm</strong> (&lt;
                L/800 = 125 mm).
              </p>
            </div>

            <p data-pres-hero className="mt-3 text-[11px] leading-relaxed text-slate-400">
              Dikembangkan oleh{" "}
              <span className="font-semibold text-cyan-300">Rizqi Lasheva Purnama Putra</span> (
              <span className="font-mono">Erzy.sh / @Rilaptra</span>) — Program Studi Teknik Sipil{" "}
              {CIVEC_PROJECT_IDENTITY.university}, Mata Kuliah Aplikasi Komputer Teknik Sipil.
            </p>

            <div data-pres-hero className="no-print mt-5 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="lg"
                onClick={onStartDeckFullscreen}
                className="bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 px-4 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <PresentationIcon className="size-4" aria-hidden="true" />
                <span>Mulai Presentasi Slide (F)</span>
              </Button>

              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={() => onNavigateToSlide(4)}
                className="border-emerald-400/40 bg-emerald-950/30 px-3.5 text-xs font-semibold text-emerald-200 hover:border-emerald-300/70 hover:bg-emerald-500/15"
              >
                <FlaskConicalIcon className="size-4" aria-hidden="true" />
                <span>Coba Live Demo</span>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-cyan-500/35 bg-cyan-950/35 px-3.5 text-xs font-semibold text-cyan-200 hover:border-cyan-400/70 hover:bg-cyan-500/15"
              >
                <Link href="/simulator" prefetch={false}>
                  <span>Buka Simulator</span>
                  <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                </Link>
              </Button>

              <Button
                asChild
                size="sm"
                variant="ghost"
                className="h-9 px-2.5 text-xs text-slate-300 hover:text-cyan-200"
              >
                <a href="/presentation/manual/Panduan_01_IBDS.pdf" download>
                  <DownloadIcon className="size-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Manual PDF</span>
                </a>
              </Button>

              <Button
                asChild
                size="sm"
                variant="ghost"
                className="h-9 px-2.5 text-xs text-slate-400 hover:text-white"
              >
                <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
                  <span>GitHub</span>
                  <ExternalLinkIcon className="size-3" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </div>

          <div data-pres-hero className="min-w-0">
            {isMobileLite ? (
              <figure className="overflow-hidden rounded-xl border border-cyan-500/25 bg-[#050c19]/90 shadow-xl">
                <div className="flex items-center justify-between border-b border-cyan-500/15 px-3 py-2">
                  <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                    JEMBATAN PADMADHARA · 3D ISOMETRIK
                  </span>
                  <span className="rounded border border-emerald-400/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-300">
                    MODE RINGKAS
                  </span>
                </div>
                <div className="relative aspect-video w-full bg-[#040914]">
                  <img
                    src="/presentation/validation/civec/padmadhara-3d-isometric.png"
                    alt="Render 3D Isometrik Jembatan Pelengkung Baja Padmadhara L=100m f=20m"
                    width={1040}
                    height={584}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#050a14] via-[#050a14]/75 to-transparent p-3">
                    <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                      <span className="rounded border border-cyan-400/30 bg-[#050b16]/90 px-2 py-0.5 text-cyan-200">
                        L = 100 m · f = 20 m
                      </span>
                      <span className="rounded border border-emerald-400/30 bg-[#050b16]/90 px-2 py-0.5 text-emerald-200">
                        U3 = −70,28 mm (&lt; L/800)
                      </span>
                    </div>
                  </div>
                </div>
                <figcaption className="px-3 py-2 text-[11px] text-slate-400">
                  Buka halaman ini di Desktop (≥1024px) untuk memutar model 3D WebGL pelengkung baja
                  secara interaktif.
                </figcaption>
              </figure>
            ) : (
              <div className="space-y-2">
                <div className="no-print overflow-hidden rounded-xl border border-cyan-500/25 bg-[#050c19]/90 shadow-xl shadow-cyan-950/40">
                  <SteelArch3DStage
                    paused={motionPaused}
                    className="h-[340px] w-full sm:h-[395px]"
                  />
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

      <dl
        data-pres-hero
        className={cn(
          glassPanelClass,
          "grid grid-cols-2 divide-y divide-cyan-500/15 sm:grid-cols-4 sm:divide-x sm:divide-y-0",
        )}
      >
        {HERO_KPI_STRIP.map((item) => (
          <div key={item.label} className="p-3.5 text-center sm:p-4 sm:text-left">
            <dt className="font-mono text-[10px] font-bold tracking-wider text-slate-400">
              {item.label}
            </dt>
            <dd
              className={cn(
                "mt-1 font-mono text-sm font-bold tabular-nums sm:text-base",
                item.accent,
              )}
            >
              {item.value}
            </dd>
            <p className="mt-0.5 text-[11px] text-slate-400">{item.sub}</p>
          </div>
        ))}
      </dl>
    </div>
  );
}
