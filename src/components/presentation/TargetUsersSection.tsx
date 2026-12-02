"use client";

import {
  ArrowRightIcon,
  ExternalLinkIcon,
  GraduationCapIcon,
  HardHatIcon,
  PenToolIcon,
  PresentationIcon,
  TerminalIcon,
} from "lucide-react";
import Link from "next/link";
import type { ComponentType, ReactElement } from "react";
import { useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Button } from "@/components/ui/button";
import { TARGET_PERSONAS } from "@/data/presentation/personas";
import { cn } from "@/lib/utils";
import type { PersonaItem } from "@/types/presentation-types";

export interface TargetUsersSectionProps {
  readonly onNavigateToSlide?: (slideNumber: number) => void;
  readonly onStartDeckMode?: (slideNumber?: number) => void;
  readonly compact?: boolean;
  readonly className?: string;
}

const PERSONA_ICONS: Readonly<Record<string, ComponentType<{ className?: string }>>> = {
  student: GraduationCapIcon,
  lecturer: PresentationIcon,
  engineer: HardHatIcon,
  drafter: PenToolIcon,
  developer: TerminalIcon,
};

const COMPACT_PERSONA_SHORT_NAMES: Readonly<Record<string, string>> = {
  student: "Mahasiswa",
  lecturer: "Dosen",
  engineer: "Engineer",
  drafter: "BIM Drafter",
  developer: "Tim Lomba / Dev",
};

function renderPersonaAction(
  persona: PersonaItem,
  onNavigateToSlide?: (slideNumber: number) => void,
  onStartDeckMode?: (slideNumber?: number) => void,
): ReactElement {
  if (persona.id === "developer" && onNavigateToSlide) {
    return (
      <Button
        type="button"
        size="sm"
        onClick={() => onNavigateToSlide(11)}
        className="shrink-0 cursor-pointer bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 text-xs font-bold text-slate-950 hover:brightness-110"
      >
        <span>Lihat GitHub (Slide 11)</span>
        <ArrowRightIcon className="size-3.5" aria-hidden="true" />
      </Button>
    );
  }

  if (persona.ctaHref.startsWith("/presentation?view=deck") && onStartDeckMode) {
    return (
      <Button
        type="button"
        size="sm"
        onClick={() => onStartDeckMode(1)}
        className="shrink-0 cursor-pointer bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 text-xs font-bold text-slate-950 hover:brightness-110"
      >
        <span>{persona.ctaLabel}</span>
        <ArrowRightIcon className="size-3.5" aria-hidden="true" />
      </Button>
    );
  }

  if (persona.isExternal) {
    return (
      <Button
        asChild
        size="sm"
        className="shrink-0 cursor-pointer bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 text-xs font-bold text-slate-950 hover:brightness-110"
      >
        <a href={persona.ctaHref} target="_blank" rel="noopener noreferrer">
          <span>{persona.ctaLabel}</span>
          <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
        </a>
      </Button>
    );
  }

  return (
    <Button
      asChild
      size="sm"
      className="shrink-0 cursor-pointer bg-linear-to-r from-cyan-400 via-sky-400 to-violet-500 text-xs font-bold text-slate-950 hover:brightness-110"
    >
      <Link href={persona.ctaHref} prefetch={false}>
        <span>{persona.ctaLabel}</span>
        <ArrowRightIcon className="size-3.5" aria-hidden="true" />
      </Link>
    </Button>
  );
}

export function TargetUsersSection({
  onNavigateToSlide,
  onStartDeckMode,
  compact = false,
  className,
}: TargetUsersSectionProps): ReactElement {
  const [selectedId, setSelectedId] = useState<string>(TARGET_PERSONAS[0]?.id ?? "student");
  const activePersona =
    TARGET_PERSONAS.find((persona) => persona.id === selectedId) ?? TARGET_PERSONAS[0];

  if (compact) {
    return (
      <div className={cn("space-y-2", className)}>
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="5 Target Pengguna IBDS"
        >
          {TARGET_PERSONAS.map((persona) => {
            const Icon = PERSONA_ICONS[persona.id] ?? GraduationCapIcon;
            const isSelected = persona.id === activePersona?.id;
            const shortName = COMPACT_PERSONA_SHORT_NAMES[persona.id] ?? persona.role;
            return (
              <button
                key={persona.id}
                type="button"
                onClick={() => setSelectedId(persona.id)}
                aria-pressed={isSelected}
                className={cn(
                  "erzysh-interactive-card inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                  isSelected
                    ? "border-cyan-400/75 bg-cyan-500/18 text-white"
                    : "border-cyan-500/20 bg-[#060d19]/85 text-slate-300",
                )}
              >
                <Icon className="size-3 text-cyan-300" aria-hidden="true" />
                <span>{shortName}</span>
              </button>
            );
          })}
        </div>

        {activePersona ? (
          <div className="rounded-lg border border-cyan-500/18 bg-[#050b16]/90 px-3 py-2">
            <p className="line-clamp-2 text-[11px] leading-snug text-slate-200">
              <strong className="text-emerald-300">{activePersona.role}:</strong>{" "}
              {activePersona.workflow}
            </p>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {TARGET_PERSONAS.map((persona) => {
          const Icon = PERSONA_ICONS[persona.id] ?? GraduationCapIcon;
          const isSelected = persona.id === activePersona?.id;

          return (
            <button
              key={persona.id}
              type="button"
              onClick={() => setSelectedId(persona.id)}
              aria-pressed={isSelected}
              className={cn(
                glassPanelClass,
                "erzysh-interactive-card group flex flex-col justify-between p-3.5 text-left focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                isSelected ? "border-cyan-400/70 bg-cyan-500/14 ring-1 ring-cyan-400/30" : "",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={cn(
                      "rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider",
                      persona.accentClass,
                    )}
                  >
                    {persona.tag}
                  </span>
                  <Icon
                    className="size-4 shrink-0 text-cyan-300 transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-2.5 text-xs font-bold text-slate-100">{persona.role}</h3>
                <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-slate-400">
                  {persona.painPoints}
                </p>
              </div>
              <p className="mt-3 truncate border-t border-cyan-500/10 pt-2 font-mono text-[10px] text-cyan-300/90">
                {persona.recommendedMode}
              </p>
            </button>
          );
        })}
      </div>

      {activePersona ? (
        <div
          className={cn(
            glassPanelClass,
            "flex flex-col justify-between gap-4 border-cyan-400/25 p-4 sm:flex-row sm:items-center",
          )}
        >
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
                SKENARIO PENGGUNAAN · {activePersona.role}
              </p>
              <span className="rounded border border-cyan-500/25 bg-[#050b16] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                {activePersona.recommendedMode}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              <strong className="text-slate-100">Tantangan:</strong> {activePersona.painPoints}
            </p>
            <p className="text-xs leading-relaxed text-slate-200">
              <strong className="text-emerald-300">Alur di IBDS:</strong> {activePersona.workflow}
            </p>
          </div>
          <div className="no-print shrink-0">
            {renderPersonaAction(activePersona, onNavigateToSlide, onStartDeckMode)}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default TargetUsersSection;
