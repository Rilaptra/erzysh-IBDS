"use client";

import gsap from "gsap";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BookOpenIcon,
  DownloadIcon,
  ExternalLinkIcon,
  HandIcon,
  ImageIcon,
  MicIcon,
  MousePointerClickIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  useEffect,
  useRef,
  useState,
} from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TUTORIAL_QUEST_STEPS } from "@/config/tutorial-steps-config";
import { GITHUB_REPO_URL } from "@/data/presentation/github-fallback-snapshot";
import { cn } from "@/lib/utils";

export interface InteractiveManualSectionProps {
  readonly motionPaused?: boolean;
  readonly isDeckSingleStage?: boolean;
}

const STEP_SCREENSHOT_MAP: Readonly<Record<number, string>> = {
  1: "/presentation/manual/screenshots/02-desktop-steel.png",
  2: "/presentation/manual/screenshots/03-mode-a-loads.png",
  3: "/presentation/manual/screenshots/05-steel-params.png",
  4: "/presentation/manual/screenshots/08-concrete-wireframe.png",
  5: "/presentation/manual/screenshots/09-diagrams-window.png",
  6: "/presentation/manual/screenshots/06-steel-results.png",
  7: "/presentation/manual/screenshots/10-ai-assistant.png",
  8: "/presentation/manual/screenshots/12-export-modal.png",
  9: "/presentation/manual/screenshots/04-mode-b-direct.png",
};

const SHORT_STEP_LABELS: Readonly<Record<number, string>> = {
  1: "Kenali Ruang 3D",
  2: "Pasang Beban Balok",
  3: "Optimasi Profil Baja",
  4: "X-Ray & Wireframe",
  5: "Diagram SFD & BMD",
  6: "Inspeksi Hasil SNI",
  7: "Asisten Suara Ucuy",
  8: "Ekspor CAD & SAP2000",
  9: "Mode B Gaya Dalam",
};

const HAND_GESTURES = [
  { symbol: "✋ ◎", code: "OPEN_PALM", action: "Kursor melayang & reset kamera" },
  { symbol: "🤏 ⌖", code: "PINCH_CLICK", action: "Klik UI atau geser posisi beban" },
  { symbol: "✊ ▼", code: "FIST_LOAD", action: "Tahan kamera atau tekan beban" },
  { symbol: "☝️ ▸", code: "POINT_PRECISION", action: "Seleksi presisi stasiun" },
  { symbol: "✌️ ▣", code: "TWO_FINGER_GRAB", action: "Geser Floating Window Desktop" },
] as const;

const EXPORT_MATRIX = [
  {
    format: ".dxf / .lsp",
    target: "AutoCAD / Civil 3D",
    isBeta: false,
    note: "4 Layer AC1009 + AutoLISP",
  },
  {
    format: ".s2k",
    target: "CSI SAP2000 & ETABS",
    isBeta: false,
    note: "Import .s2k Text File (teruji Civec)",
  },
  {
    format: ".ifc",
    target: "Revit / Tekla (IFC4)",
    isBeta: false,
    note: "IfcBeam + properti penampang",
  },
  {
    format: "Nota .PDF",
    target: "Laporan Teknik A4",
    isBeta: false,
    note: "Lembar hitungan SNI KaTeX",
  },
  {
    format: ".txt Catalog",
    target: "Revit Type Catalog",
    isBeta: true,
    note: "Katalog keluarga profil BETA",
  },
  {
    format: ".iom.xml",
    target: "IDEA StatiCa",
    isBeta: true,
    note: "IDEA Open Model XML gaya dalam",
  },
  {
    format: ".step / .stl",
    target: "SolidWorks / ANSYS",
    isBeta: true,
    note: "AP214 Solid & 3D mesh defleksi",
  },
] as const;

export function InteractiveManualSection({
  motionPaused = false,
  isDeckSingleStage = false,
}: InteractiveManualSectionProps): ReactElement {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<ReadonlySet<string>>(() => new Set());
  const [isRefModalOpen, setIsRefModalOpen] = useState(false);
  const stepTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previewCardRef = useRef<HTMLElement | null>(null);
  const refDialogRef = useRef<HTMLDialogElement | null>(null);

  const activeStep = TUTORIAL_QUEST_STEPS[activeStepIndex] ?? TUTORIAL_QUEST_STEPS[0]!;
  const screenshotSrc = STEP_SCREENSHOT_MAP[activeStep.stepNumber];
  const isImageMissing = !screenshotSrc || failedImages.has(screenshotSrc);

  useEffect(() => {
    const card = previewCardRef.current;
    if (!card || motionPaused || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        card,
        { opacity: 0.45, y: 8 },
        { opacity: 1, y: 0, duration: 0.25, ease: "power2.out", clearProps: "transform,opacity" },
      );
    }, card);

    return () => ctx.revert();
  }, [activeStepIndex, motionPaused]);

  useEffect(() => {
    const dialog = refDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isRefModalOpen && !dialog.open) dialog.showModal();
    else if (!isRefModalOpen && dialog.open) dialog.close();
  }, [isRefModalOpen]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
    const dialog = refDialogRef.current;
    if (!dialog || event.target !== dialog) return;
    if (event.clientX === 0 && event.clientY === 0) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      setIsRefModalOpen(false);
    }
  };

  const handleStepKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    const total = TUTORIAL_QUEST_STEPS.length;
    let nextIdx: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIdx = (index + 1) % total;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIdx = (index - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = total - 1;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      setActiveStepIndex(nextIdx);
      stepTabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="w-full space-y-3.5">
      {/* Header Row */}
      <div data-slide-anim className="flex flex-wrap items-end justify-between gap-2.5">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-[1.75rem]">
            Panduan Cepat{" "}
            <span className="bg-linear-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              9 Misi In-System
            </span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-300/85">
            Belajar langsung di simulator — didukung perintah suara AI Ucuy &amp; Manual PDF.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsRefModalOpen(true)}
            className="erzysh-interactive-card h-8 border-cyan-400/40 bg-cyan-500/10 px-3 text-xs font-semibold text-cyan-200"
          >
            <span>Suara, Gestur &amp; Ekspor</span>
            <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
          </Button>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="erzysh-interactive-card h-8 border-emerald-400/40 bg-emerald-950/30 px-3 text-xs font-semibold text-emerald-200"
          >
            <a href="/presentation/manual/Panduan_01_IBDS.pdf" download>
              <DownloadIcon className="size-3.5" aria-hidden="true" />
              <span>Unduh Manual PDF ↗</span>
            </a>
          </Button>
        </div>
      </div>

      {/* Main 1-Viewport Visual Showcase */}
      <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Left: Compact Clickable 01–09 Step List */}
        <div
          data-slide-anim
          className={cn(glassPanelClass, "flex flex-col gap-1 border-cyan-500/20 p-2.5")}
          role="tablist"
          aria-orientation="vertical"
          aria-label="9 Langkah Panduan IBDS Engineer Quest"
        >
          <div className="mb-1 flex items-center justify-between px-1">
            <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
              01–09 QUEST
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[9px] text-cyan-200/80">
              <MousePointerClickIcon className="size-3 text-cyan-400" aria-hidden="true" />
              Pilih Langkah
            </span>
          </div>

          {TUTORIAL_QUEST_STEPS.map((step, index) => {
            const isActive = index === activeStepIndex;
            const shortLabel = SHORT_STEP_LABELS[step.stepNumber] ?? step.title;
            return (
              <button
                key={step.id}
                ref={(node) => {
                  stepTabRefs.current[index] = node;
                }}
                id={`quest-tab-${step.stepNumber}`}
                type="button"
                role="tab"
                tabIndex={isActive ? 0 : -1}
                aria-selected={isActive}
                aria-controls="quest-step-panel"
                onClick={() => setActiveStepIndex(index)}
                onKeyDown={(e) => handleStepKeyDown(e, index)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none active:scale-[0.98]",
                  isActive
                    ? "border-cyan-400/70 bg-cyan-500/18 text-white shadow-xs shadow-cyan-500/20"
                    : "border-transparent bg-[#060d19]/65 text-slate-300 hover:border-cyan-500/35 hover:bg-cyan-500/8",
                )}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold tabular-nums",
                      isActive ? "bg-cyan-400 text-slate-950" : "bg-slate-800 text-slate-300",
                    )}
                  >
                    {String(step.stepNumber).padStart(2, "0")}
                  </span>
                  <span className="truncate text-xs font-semibold">{shortLabel}</span>
                </div>
                <span className="font-mono text-[10px] text-cyan-400/80">
                  {isActive ? "●" : "▸"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Big Crisp Screenshot Preview + 1-Line Action Summary + Direct CTA */}
        <article
          ref={previewCardRef}
          data-slide-anim
          id="quest-step-panel"
          role="tabpanel"
          aria-labelledby={`quest-tab-${activeStep.stepNumber}`}
          className={cn(
            glassPanelClass,
            "flex flex-col justify-between gap-3 border-cyan-500/25 p-4",
          )}
        >
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="border-cyan-400/40 bg-cyan-500/12 font-mono text-[10px] font-bold text-cyan-200"
                >
                  LANGKAH {String(activeStep.stepNumber).padStart(2, "0")} / 09
                </Badge>
                <h4 className="text-sm font-bold text-white sm:text-base">{activeStep.title}</h4>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] text-amber-200">
                <MicIcon className="size-3 text-amber-300" aria-hidden="true" />
                &ldquo;{activeStep.voiceCommandExample}&rdquo;
              </span>
            </div>

            <div className="overflow-hidden rounded-lg border border-cyan-500/25 bg-[#050b16]">
              <div
                className={cn(
                  "relative w-full",
                  isDeckSingleStage ? "h-[245px] sm:h-[290px]" : "aspect-video",
                )}
              >
                {!isImageMissing && screenshotSrc ? (
                  <img
                    src={screenshotSrc}
                    alt={`Pratinjau langkah ${activeStep.stepNumber}: ${activeStep.title}`}
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    onError={() => {
                      setFailedImages((prev) => new Set(prev).add(screenshotSrc));
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 p-4 text-center">
                    <ImageIcon className="size-8 text-cyan-400/60" aria-hidden="true" />
                    <p className="text-xs font-semibold text-slate-100">
                      Pratinjau gambar tidak tersedia — buka Manual PDF atau Simulator langsung.
                    </p>
                    <div className="no-print flex flex-wrap items-center justify-center gap-2 pt-1">
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="h-7 cursor-pointer border-cyan-400/40 bg-cyan-500/10 text-[11px] text-cyan-200"
                      >
                        <a href="/presentation/manual/Panduan_01_IBDS.pdf" download>
                          <DownloadIcon className="size-3" aria-hidden="true" />
                          <span>Unduh Manual PDF</span>
                        </a>
                      </Button>
                      <Button
                        asChild
                        size="sm"
                        className="h-7 cursor-pointer bg-linear-to-r from-cyan-400 to-sky-400 text-[11px] font-bold text-slate-950"
                      >
                        <Link
                          href={`/simulator?tutorial=${activeStep.stepNumber}`}
                          prefetch={false}
                        >
                          <span>Buka Simulator</span>
                          <ArrowRightIcon className="size-3" aria-hidden="true" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <p className="text-xs leading-snug text-slate-200">
              <strong className="text-cyan-300">{activeStep.missionTitle}:</strong>{" "}
              {activeStep.missionDescription}
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/15 pt-2.5">
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={activeStepIndex <= 0}
                onClick={() => setActiveStepIndex((i) => Math.max(0, i - 1))}
                className="h-7 cursor-pointer border-cyan-500/25 bg-[#060d19] px-2.5 text-xs disabled:cursor-not-allowed"
              >
                ← Prev
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={activeStepIndex >= TUTORIAL_QUEST_STEPS.length - 1}
                onClick={() =>
                  setActiveStepIndex((i) => Math.min(TUTORIAL_QUEST_STEPS.length - 1, i + 1))
                }
                className="h-7 cursor-pointer border-cyan-500/25 bg-[#060d19] px-2.5 text-xs disabled:cursor-not-allowed"
              >
                Next →
              </Button>
            </div>

            <Button
              asChild
              size="sm"
              className="erzysh-interactive-card h-8 bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 px-3.5 text-xs font-bold text-slate-950 hover:brightness-110"
            >
              <Link href={`/simulator?tutorial=${activeStep.stepNumber}`} prefetch={false}>
                <span>Coba Langkah Ini di Simulator</span>
                <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </article>
      </div>

      {/* Native <dialog> Modal: Multimodal Voice/Gestures & Export Matrix */}
      <dialog
        ref={refDialogRef}
        aria-labelledby="manual-ref-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          setIsRefModalOpen(false);
        }}
        onClose={() => setIsRefModalOpen(false)}
        onClick={handleBackdropClick}
        className="erzysh-native-dialog no-print"
      >
        <div
          className={cn(
            glassPanelClass,
            "w-[min(94vw,60rem)] border-cyan-400/30 bg-[#060f1e]/97 p-4 shadow-2xl sm:p-6",
          )}
        >
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                REFERENSI LENGKAP SLIDE 09 · MULTIMODAL &amp; EKSPOR CAD/BIM
              </p>
              <h3 id="manual-ref-dialog-title" className="text-base font-bold text-white">
                Kontrol Suara AI Ucuy, 5 Gestur Tangan &amp; Matriks Ekspor
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsRefModalOpen(false)}
              aria-label="Tutup referensi panduan"
              className="cursor-pointer"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-4 max-h-[70dvh] space-y-4 overflow-y-auto pr-1">
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-cyan-500/20 bg-[#060d19]/85 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <MicIcon className="size-3.5" aria-hidden="true" />
                  Wake-Word, Double-Clap &amp; 60 Perintah Suara
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  <li>
                    • Ucapkan{" "}
                    <code className="rounded bg-slate-800 px-1 text-cyan-200">
                      &ldquo;halo ucuy&rdquo;
                    </code>{" "}
                    atau tepuk ganda (<em>double-clap</em>).
                  </li>
                  <li>
                    • Contoh: &ldquo;ganti ke baja&rdquo;, &ldquo;tampilkan BMD&rdquo;,
                    &ldquo;ekspor autocad&rdquo;.
                  </li>
                  <li>• Rotasi multi-key Gemini + fallback offline deterministik.</li>
                </ul>
              </div>

              <div className="rounded-lg border border-amber-400/25 bg-[#060d19]/85 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                    <HandIcon className="size-3.5" aria-hidden="true" />5 Gestur MediaPipe
                    (Eco-Mode)
                  </p>
                  <span className="rounded border border-amber-400/45 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300">
                    BETA
                  </span>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-slate-300">
                  {HAND_GESTURES.map((g) => (
                    <li key={g.code} className="flex items-center gap-2">
                      <span className="w-12 shrink-0 font-mono text-cyan-300">{g.symbol}</span>
                      <span>{g.action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <p className="mb-2 font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                MATRIKS EKSPOR CAD / CAE / BIM
              </p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {EXPORT_MATRIX.map((item) => (
                  <div
                    key={item.format}
                    className={cn(
                      "rounded-md border bg-[#060d19]/85 p-2.5",
                      item.isBeta ? "border-amber-400/25" : "border-cyan-500/15",
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-mono text-xs font-bold text-cyan-300">{item.format}</p>
                      <span
                        className={cn(
                          "rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold",
                          item.isBeta
                            ? "border-amber-400/45 bg-amber-500/15 text-amber-300"
                            : "border-emerald-400/35 bg-emerald-500/10 text-emerald-300",
                        )}
                      >
                        {item.isBeta ? "BETA" : "STABIL"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-200">{item.target}</p>
                    <p className="mt-0.5 text-[10px] text-slate-400">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-cyan-500/15 pt-3">
              <Button
                asChild
                size="sm"
                variant="outline"
                className="cursor-pointer border-cyan-500/35 bg-cyan-950/35 text-xs text-cyan-200"
              >
                <a href="/presentation/manual/Panduan_01_IBDS.pdf" download>
                  <DownloadIcon className="size-3.5" aria-hidden="true" />
                  <span>Unduh Panduan_01_IBDS.pdf (24 Slide)</span>
                </a>
              </Button>
              <Button
                asChild
                size="sm"
                variant="ghost"
                className="cursor-pointer text-xs text-slate-300"
              >
                <a
                  href={`${GITHUB_REPO_URL}/blob/main/USER_MANUAL.md`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <BookOpenIcon className="size-3.5" aria-hidden="true" />
                  <span>Baca USER_MANUAL.md di GitHub</span>
                  <ExternalLinkIcon className="size-3" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
