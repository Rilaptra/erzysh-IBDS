"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  KeyboardIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SmartphoneIcon,
  XIcon,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import type { MouseEvent, ReactElement } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { AppIdentityAndFeaturesSection } from "@/components/presentation/AppIdentityAndFeaturesSection";
import { DevelopmentProcessTimeline } from "@/components/presentation/DevelopmentProcessTimeline";
import { ExactCalculationWalkthrough } from "@/components/presentation/ExactCalculationWalkthrough";
import { GitHubFeedbackComposer } from "@/components/presentation/GitHubFeedbackComposer";
import { GitHubIframePreviewSection } from "@/components/presentation/GitHubIframePreviewSection";
import { HeroExecutiveSection } from "@/components/presentation/HeroExecutiveSection";
import { IndependentScreenshotStudio } from "@/components/presentation/IndependentScreenshotStudio";
import { InteractiveManualSection } from "@/components/presentation/InteractiveManualSection";
import { LiveDemoSandboxSection } from "@/components/presentation/LiveDemoSandboxSection";
import { PresentationDeckHud } from "@/components/presentation/PresentationDeckHud";
import { PresentationHeader } from "@/components/presentation/PresentationHeader";
import { PurposeAndObjectivesSection } from "@/components/presentation/PurposeAndObjectivesSection";
import { QualityAttributesSection } from "@/components/presentation/QualityAttributesSection";
import { ShippedUpdatesSection } from "@/components/presentation/ShippedUpdatesSection";
import { TargetUsersSection } from "@/components/presentation/TargetUsersSection";
import { ValidationProofSection } from "@/components/presentation/ValidationProofSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getChapterBySlideNumber,
  PRESENTATION_CHAPTERS,
  TOTAL_PRESENTATION_SLIDES,
} from "@/data/presentation/chapters";
import { CIVEC_WORKED_CALCULATION_STEPS } from "@/data/presentation/civec-case-study";
import { VALIDATION_CASE_CARDS } from "@/data/presentation/validation-cases";
import type { ChangelogRelease } from "@/lib/changelog-shared";
import { cn } from "@/lib/utils";
import type {
  PresentationChapterMeta,
  PresentationViewMode,
  RenderedCalculationSource,
  ValidationCaseCard,
  WorkedCalculationStep,
} from "@/types/presentation-types";

gsap.registerPlugin(ScrollTrigger);

export interface PresentationShellProps {
  readonly releases: readonly ChangelogRelease[];
  readonly calculationSources: readonly RenderedCalculationSource[];
  readonly workedCalculationSteps?: readonly WorkedCalculationStep[];
  readonly seedValidationCards?: readonly ValidationCaseCard[];
}

const KEYBOARD_SHORTCUTS = [
  { keys: "→ / PageDown", desc: "Pindah ke slide berikutnya (Mode Slide Deck)" },
  { keys: "← / PageUp", desc: "Pindah ke slide sebelumnya (Mode Slide Deck)" },
  { keys: "Space", desc: "Slide berikutnya di Deck Mode (di luar tombol/input)" },
  { keys: "Home / End", desc: "Lompat ke Slide 01 atau Slide 12" },
  { keys: "D", desc: "Beralih antara Mode Scroll dan Mode Slide Deck" },
  { keys: "F", desc: "Masuk Mode Slide Deck + Layar Penuh (Fullscreen)" },
  { keys: "G", desc: "Buka Grid Ikhtisar 12 Slide (Scroll & Deck)" },
  { keys: "P", desc: "Jeda / Putar semua animasi latar & 3D (WCAG 2.2.2)" },
  { keys: "?", desc: "Buka / tutup panduan pintasan keyboard" },
  { keys: "Esc", desc: "Tutup dialog aktif atau keluar dari Layar Penuh" },
] as const;

function parseViewFromParams(params: URLSearchParams): PresentationViewMode {
  return params.get("view") === "deck" ? "deck" : "scroll";
}

function parseSlideFromParams(params: URLSearchParams): number {
  const raw = Number.parseInt(params.get("slide") ?? "1", 10);
  return Number.isFinite(raw) ? Math.min(Math.max(raw, 1), TOTAL_PRESENTATION_SLIDES) : 1;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function isSpaceInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (isEditableTarget(target)) return true;
  const tag = target.tagName;
  if (tag === "BUTTON" || tag === "A" || tag === "SUMMARY") return true;
  const role = target.getAttribute("role");
  if (role === "button" || role === "tab" || role === "slider" || role === "switch") return true;
  return Boolean(target.closest("button, a, summary, [role='tab'], [role='slider']"));
}

function DeckSwissHeader({
  chapter,
  showCompactTitle = false,
}: {
  readonly chapter: PresentationChapterMeta;
  readonly showCompactTitle?: boolean;
}): ReactElement {
  return (
    <header data-slide-anim className="mb-3 space-y-1.5">
      <div className="flex items-center justify-between gap-3 border-b border-cyan-500/18 pb-1.5 font-mono text-[10px] tracking-wider uppercase">
        <span className="truncate font-semibold text-slate-400">
          ERZYSH-IBDS <span className="text-slate-600">·</span> SNI 1729:2020
        </span>
        {chapter.focusBadge ? (
          <span className="hidden truncate font-bold text-cyan-300/90 sm:inline">
            {chapter.focusBadge}
          </span>
        ) : null}
        <span className="shrink-0 font-bold text-cyan-300 tabular-nums">
          {chapter.code} / {TOTAL_PRESENTATION_SLIDES}
        </span>
      </div>
      {showCompactTitle ? (
        <h2 className="text-lg font-bold tracking-tight text-slate-50 sm:text-xl lg:text-2xl">
          {chapter.title}
        </h2>
      ) : null}
    </header>
  );
}

function ChapterHeading({
  chapter,
  isDeckSingleStage,
  showDeckTitle = false,
}: {
  readonly chapter: PresentationChapterMeta;
  readonly isDeckSingleStage: boolean;
  readonly showDeckTitle?: boolean;
}): ReactElement {
  if (isDeckSingleStage) {
    return <DeckSwissHeader chapter={chapter} showCompactTitle={showDeckTitle} />;
  }

  return (
    <header className="mb-4 space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="outline"
          className="border-cyan-400/35 bg-cyan-500/12 font-mono text-[10px] font-bold text-cyan-300"
        >
          SLIDE {chapter.code} / {TOTAL_PRESENTATION_SLIDES}
        </Badge>
        {chapter.focusBadge ? (
          <Badge
            variant="outline"
            className="border-slate-700 bg-slate-900/80 font-mono text-[10px] text-slate-300"
          >
            {chapter.focusBadge}
          </Badge>
        ) : null}
      </div>
      <h2 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl lg:text-3xl">
        {chapter.title}
      </h2>
      <p className="max-w-3xl text-xs leading-relaxed text-slate-300/85 sm:text-sm">
        {chapter.subtitle}
      </p>
    </header>
  );
}

interface Slide08CombinedProps {
  readonly releases: readonly ChangelogRelease[];
  readonly motionPaused: boolean;
  readonly isDeckSingleStage: boolean;
}

function Slide08ProcessAndUpdates({
  releases,
  motionPaused,
  isDeckSingleStage,
}: Slide08CombinedProps): ReactElement {
  return (
    <div className={cn("flex flex-col", isDeckSingleStage ? "gap-3.5" : "gap-5")}>
      <DevelopmentProcessTimeline
        motionPaused={motionPaused}
        isDeckSingleStage={isDeckSingleStage}
      />
      <ShippedUpdatesSection
        releases={releases}
        defaultVisibleCount={isDeckSingleStage ? 3 : 6}
        isDeckSingleStage={isDeckSingleStage}
      />
    </div>
  );
}

interface Slide10CombinedProps {
  readonly isMobileLite: boolean;
  readonly motionPaused: boolean;
  readonly isDeckSingleStage: boolean;
  readonly onNavigateToSlide: (slideNumber: number) => void;
  readonly onStartDeckMode: (slideNumber?: number) => void;
}

function Slide10UsersAndQuality({
  isMobileLite,
  motionPaused,
  isDeckSingleStage,
  onNavigateToSlide,
  onStartDeckMode,
}: Slide10CombinedProps): ReactElement {
  if (isDeckSingleStage) {
    return (
      <QualityAttributesSection
        isMobileLite={isMobileLite}
        motionPaused={motionPaused}
        isDeckSingleStage
        onNavigateToSlide={onNavigateToSlide}
        onStartDeckMode={onStartDeckMode}
      />
    );
  }

  return (
    <div className="space-y-5">
      <QualityAttributesSection
        isMobileLite={isMobileLite}
        motionPaused={motionPaused}
        isDeckSingleStage={false}
        onNavigateToSlide={onNavigateToSlide}
        onStartDeckMode={onStartDeckMode}
      />
      <TargetUsersSection onNavigateToSlide={onNavigateToSlide} onStartDeckMode={onStartDeckMode} />
    </div>
  );
}

export function PresentationShell({
  releases,
  calculationSources,
  workedCalculationSteps = CIVEC_WORKED_CALCULATION_STEPS,
  seedValidationCards = VALIDATION_CASE_CARDS,
}: PresentationShellProps): ReactElement {
  const searchParams = useSearchParams();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const deckMainRef = useRef<HTMLElement | null>(null);
  const deckStageRef = useRef<HTMLDivElement | null>(null);
  const shortcutsDialogRef = useRef<HTMLDialogElement | null>(null);
  const slideDirectionRef = useRef<"forward" | "backward">("forward");
  const initialScrollHandledRef = useRef(false);

  const isCleanPresenterMode = searchParams.get("presenter") === "clean";

  const [viewMode, setViewMode] = useState<PresentationViewMode>(() =>
    parseViewFromParams(searchParams),
  );
  const [activeSlide, setActiveSlide] = useState<number>(() => parseSlideFromParams(searchParams));
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isJumpOpen, setIsJumpOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [isMobileLite, setIsMobileLite] = useState(false);
  const [mobileBannerDismissed, setMobileBannerDismissed] = useState(false);
  const [isRailCollapsed, setIsRailCollapsed] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const syncUrlParams = useCallback((nextView: PresentationViewMode, nextSlide: number) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (nextView === "deck") {
      url.searchParams.set("view", "deck");
      url.searchParams.set("slide", String(nextSlide));
    } else {
      url.searchParams.delete("view");
      if (nextSlide > 1) {
        url.searchParams.set("slide", String(nextSlide));
      } else {
        url.searchParams.delete("slide");
      }
    }
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, []);

  // Reactive sync with Next.js useSearchParams
  const searchParamsKey = searchParams.toString();
  useEffect(() => {
    const params = new URLSearchParams(searchParamsKey);
    const urlView = parseViewFromParams(params);
    const urlSlide = parseSlideFromParams(params);
    setViewMode(urlView);
    setActiveSlide(urlSlide);
  }, [searchParamsKey]);

  // Browser Back / Forward sync via popstate
  useEffect(() => {
    const handlePopState = (): void => {
      const params = new URLSearchParams(window.location.search);
      setViewMode(parseViewFromParams(params));
      setActiveSlide(parseSlideFromParams(params));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Detect Desktop Full (>= 1024px) vs Clean Mobile Lite (< 1024px) & reduced-motion default
  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 1023px)");
    const syncMobile = (): void => setIsMobileLite(mobileQuery.matches);
    syncMobile();
    mobileQuery.addEventListener("change", syncMobile);

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedQuery.matches) {
      setMotionPaused(true);
    }

    return () => mobileQuery.removeEventListener("change", syncMobile);
  }, []);

  // Print Mode Fix: Printing from Deck Mode switches to full 12-slide print view seamlessly
  useEffect(() => {
    const onBeforePrint = (): void => setIsPrinting(true);
    const onAfterPrint = (): void => setIsPrinting(false);
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, []);

  // Scroll to initial ?slide=N when opening in Scroll Mode
  useEffect(() => {
    if (initialScrollHandledRef.current || viewMode !== "scroll") return;
    initialScrollHandledRef.current = true;
    if (activeSlide > 1) {
      const chapter = getChapterBySlideNumber(activeSlide);
      window.requestAnimationFrame(() => {
        document.getElementById(chapter.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [activeSlide, viewMode]);

  const handleChangeViewMode = useCallback(
    (nextMode: PresentationViewMode, targetSlide?: number) => {
      const slideToUse = targetSlide
        ? Math.min(Math.max(targetSlide, 1), TOTAL_PRESENTATION_SLIDES)
        : activeSlide;
      setViewMode(nextMode);
      setActiveSlide(slideToUse);
      setIsJumpOpen(false);
      syncUrlParams(nextMode, slideToUse);

      if (nextMode === "scroll") {
        const chapter = getChapterBySlideNumber(slideToUse);
        window.requestAnimationFrame(() => {
          document.getElementById(chapter.id)?.scrollIntoView({ behavior: "auto", block: "start" });
        });
      }
    },
    [activeSlide, syncUrlParams],
  );

  const handleJumpToSlide = useCallback(
    (slideNumber: number) => {
      const clamped = Math.min(Math.max(slideNumber, 1), TOTAL_PRESENTATION_SLIDES);
      slideDirectionRef.current = clamped >= activeSlide ? "forward" : "backward";
      setActiveSlide(clamped);
      setIsJumpOpen(false);

      if (viewMode === "deck") {
        syncUrlParams("deck", clamped);
        return;
      }

      syncUrlParams("scroll", clamped);
      const chapter = getChapterBySlideNumber(clamped);
      const targetEl = document.getElementById(chapter.id);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: motionPaused ? "auto" : "smooth", block: "start" });
      }
    },
    [activeSlide, motionPaused, syncUrlParams, viewMode],
  );

  const handleStartDeckFullscreen = useCallback(() => {
    setViewMode("deck");
    setIsJumpOpen(false);
    syncUrlParams("deck", activeSlide);
    if (typeof document !== "undefined" && !document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }, [activeSlide, syncUrlParams]);

  const handleToggleFullscreen = useCallback(() => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      setViewMode("deck");
      syncUrlParams("deck", activeSlide);
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, [activeSlide, syncUrlParams]);

  const handlePrint = useCallback(() => {
    if (typeof window === "undefined") return;
    setIsPrinting(true);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        window.print();
      }, 60);
    });
  }, []);

  // Fullscreen listener
  useEffect(() => {
    const handleFsChange = (): void => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  // Shortcuts dialog modal sync
  useEffect(() => {
    const dialog = shortcutsDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isShortcutsOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isShortcutsOpen]);

  // Choreographed Directional GSAP Slide Transition + [data-slide-anim] Stagger on EVERY Deck slide change
  useEffect(() => {
    if (viewMode !== "deck" || isPrinting) return;

    if (deckMainRef.current) {
      deckMainRef.current.scrollTop = 0;
    }

    const stage = deckStageRef.current;
    if (!stage || motionPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dir = slideDirectionRef.current === "forward" ? 1 : -1;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(
        stage,
        { x: dir * 48, opacity: 0, scale: 0.985 },
        {
          x: 0,
          opacity: 1,
          scale: 1,
          duration: 0.36,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );

      const animTargets = gsap.utils.toArray<HTMLElement>("[data-slide-anim]", stage);
      if (animTargets.length > 0) {
        tl.fromTo(
          animTargets,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.38,
            stagger: 0.055,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          0.07,
        );
      }
    }, stage);

    return () => ctx.revert();
  }, [activeSlide, isPrinting, motionPaused, viewMode]);

  // Scroll Mode: IntersectionObserver active chapter sync + CSS fallback progress + GSAP ScrollTrigger reveals
  useEffect(() => {
    if (viewMode !== "scroll" || isPrinting) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    let rafId = 0;
    let refreshRafId = 0;
    const supportsCssScrollDriven =
      typeof CSS !== "undefined" &&
      CSS.supports("(animation-timeline: scroll()) and (animation-range: entry)");

    const updateFallbackProgress = (): void => {
      rafId = 0;
      const maxScroll = container.scrollHeight - container.clientHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, container.scrollTop / maxScroll)) : 0;
      container.style.setProperty("--pres-scroll-progress", ratio.toFixed(4));
    };

    const onScrollFallback = (): void => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFallbackProgress);
      }
    };

    if (!supportsCssScrollDriven) {
      updateFallbackProgress();
      container.addEventListener("scroll", onScrollFallback, { passive: true });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const matched = PRESENTATION_CHAPTERS.find((c) => c.id === entry.target.id);
          if (matched) {
            setActiveSlide(matched.slideNumber);
          }
        }
      },
      {
        root: container,
        rootMargin: "-22% 0px -58% 0px",
        threshold: 0.05,
      },
    );

    for (const chapter of PRESENTATION_CHAPTERS) {
      const el = document.getElementById(chapter.id);
      if (el) observer.observe(el);
    }

    let gsapCtx: gsap.Context | null = null;
    if (!motionPaused && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsapCtx = gsap.context(() => {
        const sections = gsap.utils.toArray<HTMLElement>("[data-scroll-reveal]");
        for (const section of sections) {
          gsap.fromTo(
            section,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              ease: "power2.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: section,
                scroller: container,
                start: "top 88%",
                once: true,
              },
            },
          );
        }
      }, container);

      refreshRafId = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => {
      if (!supportsCssScrollDriven) {
        container.removeEventListener("scroll", onScrollFallback);
        if (rafId) window.cancelAnimationFrame(rafId);
      }
      if (refreshRafId) window.cancelAnimationFrame(refreshRafId);
      observer.disconnect();
      gsapCtx?.revert();
    };
  }, [isPrinting, motionPaused, viewMode]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;

      const openDialog = document.querySelector("dialog[open]");
      if (openDialog && event.key !== "Escape") return;

      if (event.key === "Escape") {
        if (isShortcutsOpen) {
          setIsShortcutsOpen(false);
          return;
        }
        if (isJumpOpen) {
          setIsJumpOpen(false);
          return;
        }
        if (document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
        return;
      }

      if (event.key === "?") {
        event.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
        return;
      }

      if (event.key === "g" || event.key === "G") {
        event.preventDefault();
        setIsJumpOpen((prev) => !prev);
        return;
      }

      if (event.key === "d" || event.key === "D") {
        event.preventDefault();
        handleChangeViewMode(viewMode === "deck" ? "scroll" : "deck");
        return;
      }

      if (event.key === "f" || event.key === "F") {
        event.preventDefault();
        handleToggleFullscreen();
        return;
      }

      if (event.key === "p" || event.key === "P") {
        event.preventDefault();
        setMotionPaused((prev) => !prev);
        return;
      }

      if (viewMode === "deck") {
        if (event.key === "ArrowRight" || event.key === "PageDown") {
          event.preventDefault();
          handleJumpToSlide(activeSlide + 1);
        } else if (event.key === " ") {
          if (isSpaceInteractiveTarget(event.target)) return;
          event.preventDefault();
          handleJumpToSlide(activeSlide + 1);
        } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
          event.preventDefault();
          handleJumpToSlide(activeSlide - 1);
        } else if (event.key === "Home") {
          event.preventDefault();
          handleJumpToSlide(1);
        } else if (event.key === "End") {
          event.preventDefault();
          handleJumpToSlide(TOTAL_PRESENTATION_SLIDES);
        }
      } else if (event.key === "Home") {
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      } else if (event.key === "End") {
        const el = scrollContainerRef.current;
        el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeSlide,
    handleChangeViewMode,
    handleJumpToSlide,
    handleToggleFullscreen,
    isJumpOpen,
    isShortcutsOpen,
    viewMode,
  ]);

  const handleShortcutsBackdrop = (event: MouseEvent<HTMLDialogElement>): void => {
    const dialog = shortcutsDialogRef.current;
    if (!dialog || event.target !== dialog) return;
    if (event.clientX === 0 && event.clientY === 0) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      setIsShortcutsOpen(false);
    }
  };

  const activeChapter = getChapterBySlideNumber(activeSlide);
  const isEffectiveDeckMode = viewMode === "deck" && !isPrinting;
  const deckProgressScale = activeSlide / TOTAL_PRESENTATION_SLIDES;

  const renderChapterBody = (
    chapter: PresentationChapterMeta,
    isDeckSingleStage: boolean,
  ): ReactElement => {
    switch (chapter.id) {
      case "slide-01-hero":
        return (
          <>
            {isDeckSingleStage ? <DeckSwissHeader chapter={chapter} /> : null}
            <HeroExecutiveSection
              totalReleasesCount={releases.length}
              motionPaused={motionPaused}
              isMobileLite={isMobileLite}
              isDeckSingleStage={isDeckSingleStage}
              onStartDeckFullscreen={handleStartDeckFullscreen}
              onNavigateToSlide={handleJumpToSlide}
            />
          </>
        );
      case "slide-02-identity-scope":
        return (
          <>
            <ChapterHeading chapter={chapter} isDeckSingleStage={isDeckSingleStage} />
            <AppIdentityAndFeaturesSection
              motionPaused={motionPaused}
              isDeckSingleStage={isDeckSingleStage}
            />
          </>
        );
      case "slide-03-purpose-workflow":
        return (
          <>
            <ChapterHeading chapter={chapter} isDeckSingleStage={isDeckSingleStage} />
            <PurposeAndObjectivesSection
              motionPaused={motionPaused}
              isDeckSingleStage={isDeckSingleStage}
            />
          </>
        );
      case "slide-04-live-demo":
        return (
          <>
            <ChapterHeading chapter={chapter} isDeckSingleStage={isDeckSingleStage} showDeckTitle />
            <LiveDemoSandboxSection motionPaused={motionPaused} isMobileLite={isMobileLite} />
          </>
        );
      case "slide-05-exact-calc":
        return (
          <>
            <ChapterHeading chapter={chapter} isDeckSingleStage={isDeckSingleStage} showDeckTitle />
            <ExactCalculationWalkthrough
              steps={workedCalculationSteps}
              motionPaused={motionPaused}
            />
          </>
        );
      case "slide-06-validation-data":
        return (
          <>
            <ChapterHeading chapter={chapter} isDeckSingleStage={isDeckSingleStage} showDeckTitle />
            <ValidationProofSection
              renderedSources={calculationSources}
              initialCards={seedValidationCards}
              isCleanPresenterMode={isCleanPresenterMode}
              onJumpToEvidenceStudio={() => handleJumpToSlide(7)}
            />
          </>
        );
      case "slide-07-evidence-studio":
        return (
          <>
            <ChapterHeading chapter={chapter} isDeckSingleStage={isDeckSingleStage} showDeckTitle />
            <IndependentScreenshotStudio isMobileLite={isMobileLite} />
          </>
        );
      case "slide-08-process-updates":
        return (
          <>
            <ChapterHeading chapter={chapter} isDeckSingleStage={isDeckSingleStage} />
            <Slide08ProcessAndUpdates
              releases={releases}
              motionPaused={motionPaused}
              isDeckSingleStage={isDeckSingleStage}
            />
          </>
        );
      case "slide-09-manual-tutorial":
        return (
          <>
            <ChapterHeading chapter={chapter} isDeckSingleStage={isDeckSingleStage} />
            <InteractiveManualSection
              motionPaused={motionPaused}
              isDeckSingleStage={isDeckSingleStage}
            />
          </>
        );
      case "slide-10-users-quality":
        return (
          <>
            <ChapterHeading chapter={chapter} isDeckSingleStage={isDeckSingleStage} />
            <Slide10UsersAndQuality
              isMobileLite={isMobileLite}
              motionPaused={motionPaused}
              isDeckSingleStage={isDeckSingleStage}
              onNavigateToSlide={handleJumpToSlide}
              onStartDeckMode={(slide) => handleChangeViewMode("deck", slide ?? 1)}
            />
          </>
        );
      case "slide-11-github-preview":
        return (
          <>
            <ChapterHeading chapter={chapter} isDeckSingleStage={isDeckSingleStage} />
            <GitHubIframePreviewSection isDeckSingleStage={isDeckSingleStage} />
          </>
        );
      case "slide-12-feedback-closing":
        return (
          <>
            <ChapterHeading chapter={chapter} isDeckSingleStage={isDeckSingleStage} />
            <GitHubFeedbackComposer
              validationCases={seedValidationCards}
              motionPaused={motionPaused}
              isDeckSingleStage={isDeckSingleStage}
              onNavigateToSlide={handleJumpToSlide}
            />
          </>
        );
    }
  };

  return (
    <div
      data-motion-paused={motionPaused ? "true" : "false"}
      className={cn(
        "erzysh-pres-timeline-scope erzysh-presentation-shell text-foreground relative h-dvh w-full bg-[#050a14] select-text",
        isEffectiveDeckMode ? "erzysh-pres-deck-active flex flex-col overflow-hidden" : "",
      )}
    >
      {/* Top Progress Hairline */}
      <div
        aria-hidden="true"
        data-scroll-driven={isEffectiveDeckMode ? "false" : "true"}
        className="erzysh-pres-progress-bar no-print fixed top-0 right-0 left-0 z-50 h-0.5 bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 transition-transform duration-150"
        style={
          isEffectiveDeckMode
            ? { transform: `scaleX(${deckProgressScale})`, animation: "none" }
            : undefined
        }
      />

      <div
        ref={scrollContainerRef}
        className={cn(
          "relative h-full w-full",
          isEffectiveDeckMode
            ? "flex flex-col overflow-hidden"
            : "erzysh-pres-scroller overflow-x-hidden overflow-y-auto scroll-smooth",
        )}
      >
        <a
          href="#presentation-main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-cyan-400 focus:px-3 focus:py-1.5 focus:text-xs focus:font-bold focus:text-slate-950"
        >
          Langsung ke konten utama
        </a>

        {/* Blueprint Void Ambient Backdrop */}
        <div
          aria-hidden="true"
          className="no-print pointer-events-none fixed inset-0 opacity-80"
          style={{
            backgroundImage:
              "linear-gradient(to right, #122133 1px, transparent 1px), linear-gradient(to bottom, #122133 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            maskImage: "radial-gradient(circle at 50% 40%, black 45%, transparent 95%)",
            WebkitMaskImage: "radial-gradient(circle at 50% 40%, black 45%, transparent 95%)",
          }}
        />
        <div
          aria-hidden="true"
          className="erzysh-glow-pulse no-print pointer-events-none fixed inset-0"
          style={{
            background:
              "radial-gradient(circle at 20% 24%, rgba(34, 211, 238, 0.1) 0%, transparent 50%), radial-gradient(circle at 82% 40%, rgba(139, 92, 246, 0.1) 0%, transparent 55%)",
          }}
        />

        <div aria-live="polite" className="sr-only">
          Slide {activeChapter.slideNumber} dari {TOTAL_PRESENTATION_SLIDES}: {activeChapter.title}
        </div>

        <PresentationHeader
          viewMode={viewMode}
          activeSlide={activeSlide}
          isFullscreen={isFullscreen}
          motionPaused={motionPaused}
          isMobileLite={isMobileLite}
          onChangeViewMode={(mode) => handleChangeViewMode(mode)}
          onJumpToSlide={handleJumpToSlide}
          onToggleMotion={() => setMotionPaused((prev) => !prev)}
          onOpenOverview={() => setIsJumpOpen(true)}
          onToggleFullscreen={handleToggleFullscreen}
          onPrint={handlePrint}
          onOpenShortcuts={() => setIsShortcutsOpen(true)}
        />

        {/* Mobile Lite Dismissible Info Chip */}
        {isMobileLite && !mobileBannerDismissed ? (
          <div className="no-print relative z-20 mx-auto mt-2 max-w-5xl shrink-0 px-3 sm:px-6">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-cyan-500/25 bg-[#081426]/90 px-3 py-1.5 text-[11px] text-slate-300">
              <div className="flex items-center gap-2">
                <SmartphoneIcon className="size-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
                <span>
                  <strong className="text-cyan-200">Mode Ringkas Seluler</strong> — Buka di Desktop
                  untuk Visualisasi 3D &amp; Sandbox Interaktif Penuh.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileBannerDismissed(true)}
                aria-label="Tutup pemberitahuan mode ringkas seluler"
                className="shrink-0 cursor-pointer rounded p-0.5 text-slate-400 hover:text-slate-100"
              >
                <XIcon className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {isEffectiveDeckMode ? (
          <>
            {/* BIG Tactile Canva / PPTX Left & Right Edge Arrow Buttons */}
            <button
              type="button"
              onClick={() => handleJumpToSlide(activeSlide - 1)}
              disabled={activeSlide <= 1}
              aria-label="Slide sebelumnya"
              title="Slide Sebelumnya (←)"
              className={cn(
                "no-print group fixed top-1/2 left-3 z-30 hidden h-24 w-12 -translate-y-1/2 items-center justify-center rounded-xl border backdrop-blur-md transition-all duration-200 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none lg:flex",
                activeSlide <= 1
                  ? "cursor-not-allowed border-slate-800/70 bg-[#060d19]/40 text-slate-600 opacity-45"
                  : "cursor-pointer border-cyan-400/30 bg-[#081426]/75 text-cyan-200 shadow-lg shadow-black/40 hover:border-cyan-400/75 hover:bg-cyan-500/18 hover:text-white hover:shadow-[0_0_24px_-4px_rgba(34,211,238,0.45)] active:scale-95",
              )}
            >
              <ChevronLeftIcon
                className="size-6 transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => handleJumpToSlide(activeSlide + 1)}
              disabled={activeSlide >= TOTAL_PRESENTATION_SLIDES}
              aria-label="Slide berikutnya"
              title="Slide Berikutnya (→)"
              className={cn(
                "no-print group fixed top-1/2 right-3 z-30 hidden h-24 w-12 -translate-y-1/2 items-center justify-center rounded-xl border backdrop-blur-md transition-all duration-200 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none lg:flex",
                activeSlide >= TOTAL_PRESENTATION_SLIDES
                  ? "cursor-not-allowed border-slate-800/70 bg-[#060d19]/40 text-slate-600 opacity-45"
                  : "cursor-pointer border-cyan-400/30 bg-[#081426]/75 text-cyan-200 shadow-lg shadow-black/40 hover:border-cyan-400/75 hover:bg-cyan-500/18 hover:text-white hover:shadow-[0_0_24px_-4px_rgba(34,211,238,0.45)] active:scale-95",
              )}
            >
              <ChevronRightIcon
                className="size-6 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            {/* Non-overlapping flex-1 stage: footer dock sits below, NEVER over content */}
            <main
              ref={deckMainRef}
              id="presentation-main-content"
              className="relative min-h-0 flex-1 overflow-y-auto px-4 py-2.5 sm:px-6 lg:px-18"
            >
              <div
                ref={deckStageRef}
                className="erzysh-pres-stage mx-auto flex min-h-full max-w-6xl flex-col justify-center"
              >
                <section id={activeChapter.id} className="erzysh-pres-section w-full">
                  {renderChapterBody(activeChapter, true)}
                </section>
              </div>

              {/* Subtle Slide 01 Navigation Pulse Hint */}
              {activeSlide === 1 ? (
                <button
                  type="button"
                  onClick={() => handleJumpToSlide(2)}
                  className="erzysh-pres-edge-breath no-print fixed right-18 bottom-16 z-20 hidden cursor-pointer items-center gap-1.5 rounded-full border border-cyan-400/40 bg-[#071326]/90 px-3 py-1 font-mono text-[10px] font-semibold text-cyan-200 shadow-lg backdrop-blur-md transition-all hover:border-cyan-300 hover:bg-cyan-500/20 active:scale-95 lg:inline-flex"
                >
                  <span>Tekan → atau Klik Panah</span>
                  <ChevronRightIcon className="size-3 text-cyan-300" aria-hidden="true" />
                </button>
              ) : null}
            </main>
          </>
        ) : (
          <div
            className={cn(
              "relative mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8",
              isRailCollapsed
                ? "xl:grid xl:grid-cols-[56px_minmax(0,1fr)] xl:items-start xl:gap-6"
                : "xl:grid xl:grid-cols-[248px_minmax(0,1fr)] xl:items-start xl:gap-8",
            )}
          >
            {/* Collapsible Desktop Left Chapter Rail (01–12) */}
            <aside
              aria-label="Daftar 12 slide presentasi"
              className={cn(
                glassPanelClass,
                "no-print sticky top-20 hidden max-h-[calc(100dvh-6.5rem)] overflow-y-auto p-2.5 transition-all xl:block",
              )}
            >
              <div className="mb-2 flex items-center justify-between gap-1 px-1">
                {!isRailCollapsed ? (
                  <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
                    NAVIGASI ({TOTAL_PRESENTATION_SLIDES} SLIDE)
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => setIsRailCollapsed((prev) => !prev)}
                  title={isRailCollapsed ? "Bentangkan sidebar bab" : "Ciutkan sidebar bab"}
                  aria-label={isRailCollapsed ? "Bentangkan sidebar bab" : "Ciutkan sidebar bab"}
                  className="ml-auto cursor-pointer rounded p-1 text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-200"
                >
                  {isRailCollapsed ? (
                    <PanelLeftOpenIcon className="size-3.5" aria-hidden="true" />
                  ) : (
                    <PanelLeftCloseIcon className="size-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <ol className="space-y-1">
                {PRESENTATION_CHAPTERS.map((chapter) => {
                  const isActive = chapter.slideNumber === activeSlide;
                  return (
                    <li key={chapter.id}>
                      <button
                        type="button"
                        onClick={() => handleJumpToSlide(chapter.slideNumber)}
                        aria-current={isActive ? "location" : undefined}
                        title={`${chapter.code}. ${chapter.title}`}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                          isActive
                            ? "border border-cyan-400/45 bg-cyan-500/15 font-semibold text-cyan-100"
                            : "border border-transparent text-slate-400 hover:bg-cyan-500/5 hover:text-slate-200",
                          isRailCollapsed ? "justify-center px-1" : "",
                        )}
                      >
                        <span className="font-mono text-[10px] font-bold text-cyan-400 tabular-nums">
                          {chapter.code}
                        </span>
                        {!isRailCollapsed ? (
                          <span className="truncate">{chapter.shortTitle}</span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </aside>

            <main
              id="presentation-main-content"
              className="mx-auto w-full max-w-6xl space-y-14 pb-24 sm:space-y-18"
            >
              {PRESENTATION_CHAPTERS.map((chapter) => (
                <section
                  key={chapter.id}
                  id={chapter.id}
                  data-scroll-reveal={chapter.slideNumber > 1 ? "true" : undefined}
                  className="erzysh-pres-section scroll-mt-20"
                >
                  {renderChapterBody(chapter, false)}
                </section>
              ))}
            </main>
          </div>
        )}

        {/* Mobile Lite Sticky Prev/Next Chapter Bar in Scroll Mode */}
        {isMobileLite && !isEffectiveDeckMode ? (
          <div className="no-print pointer-events-none fixed inset-x-0 bottom-3 z-30 flex justify-center px-3">
            <div
              className={cn(
                glassPanelClass,
                "pointer-events-auto flex items-center gap-2 border-cyan-400/25 bg-[#060f1e]/92 px-2.5 py-1.5 shadow-xl",
              )}
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={activeSlide <= 1}
                onClick={() => handleJumpToSlide(activeSlide - 1)}
                aria-label="Bab sebelumnya"
                className="h-7 cursor-pointer border-cyan-500/25 bg-[#060d19] px-2 text-xs"
              >
                <ChevronLeftIcon className="size-3.5" aria-hidden="true" />
              </Button>
              <button
                type="button"
                onClick={() => setIsJumpOpen(true)}
                className="flex cursor-pointer items-center gap-1.5 rounded px-2 py-0.5 text-[11px] text-slate-200"
              >
                <span className="font-mono font-bold text-cyan-300 tabular-nums">
                  {activeChapter.code}/{TOTAL_PRESENTATION_SLIDES}
                </span>
                <span className="max-w-36 truncate">{activeChapter.shortTitle}</span>
              </button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={activeSlide >= TOTAL_PRESENTATION_SLIDES}
                onClick={() => handleJumpToSlide(activeSlide + 1)}
                aria-label="Bab berikutnya"
                className="h-7 cursor-pointer border-cyan-500/25 bg-[#060d19] px-2 text-xs"
              >
                <ChevronRightIcon className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : null}

        <PresentationDeckHud
          showDock={isEffectiveDeckMode}
          viewMode={viewMode}
          activeSlide={activeSlide}
          isFullscreen={isFullscreen}
          isJumpOpen={isJumpOpen}
          motionPaused={motionPaused}
          onPrev={() => handleJumpToSlide(activeSlide - 1)}
          onNext={() => handleJumpToSlide(activeSlide + 1)}
          onSelectSlide={handleJumpToSlide}
          onToggleJump={setIsJumpOpen}
          onToggleMotion={() => setMotionPaused((prev) => !prev)}
          onToggleFullscreen={handleToggleFullscreen}
          onExitDeck={() => handleChangeViewMode("scroll")}
        />

        {/* Keyboard Shortcuts Help Dialog */}
        <dialog
          ref={shortcutsDialogRef}
          aria-labelledby="presentation-shortcuts-title"
          onCancel={(event) => {
            event.preventDefault();
            setIsShortcutsOpen(false);
          }}
          onClose={() => setIsShortcutsOpen(false)}
          onClick={handleShortcutsBackdrop}
          className={cn(
            glassPanelClass,
            "erzysh-native-dialog no-print text-foreground m-auto w-[min(92vw,480px)] overflow-hidden overscroll-contain border-cyan-400/30 bg-[#071020]/96 p-0 shadow-2xl",
          )}
        >
          <div className="flex items-center justify-between border-b border-cyan-500/20 px-4 py-3">
            <div className="flex items-center gap-2">
              <KeyboardIcon className="size-4 text-cyan-400" aria-hidden="true" />
              <h3 id="presentation-shortcuts-title" className="text-sm font-bold text-slate-100">
                Pintasan Keyboard Presentasi
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsShortcutsOpen(false)}
              className="h-7 cursor-pointer px-2 text-slate-300"
              aria-label="Tutup panduan pintasan keyboard"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>
          <dl className="divide-y divide-cyan-500/10 p-4">
            {KEYBOARD_SHORTCUTS.map((item) => (
              <div key={item.keys} className="flex items-center justify-between gap-4 py-2 text-xs">
                <dt className="shrink-0 rounded border border-cyan-500/25 bg-[#050b16] px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                  {item.keys}
                </dt>
                <dd className="text-right text-slate-300">{item.desc}</dd>
              </div>
            ))}
          </dl>
        </dialog>
      </div>
    </div>
  );
}

export default PresentationShell;
