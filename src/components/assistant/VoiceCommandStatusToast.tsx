/**
 * @file VoiceCommandStatusToast.tsx
 * @description Floating toast notification UI anchored at the bottom of the viewport.
 * Features:
 * - Live microphone status pill with subtle active pulse ring.
 * - Real-time display of recognized speech transcript and instant execution feedback.
 * - Precision CAD/CAE dark slate theme with crisp Lucide icons.
 * - Quick mic mute/unmute action button and dismiss control.
 */

"use client";

import { AlertTriangle, Lightbulb, Mic, MicOff, X } from "lucide-react";
import React, { type CSSProperties, type ReactElement, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CommandExecutionResult } from "@/types/command-registry-types";

/**
 * Props for `VoiceCommandStatusToast`.
 */
export interface VoiceCommandStatusToastProps {
  /** Whether the microphone recognition engine is actively listening. */
  readonly isListening: boolean;
  /** Whether the microphone is muted by user choice. */
  readonly isMuted?: boolean;
  /** Whether the browser supports the Web Speech API. */
  readonly isSupported: boolean;
  /** Most recent speech transcription recognized from the user. */
  readonly transcript: string;
  /** Human-readable status or execution feedback message. */
  readonly feedbackMessage: string;
  /** Last executed command result payload. */
  readonly lastExecution?: CommandExecutionResult | null;
  /** Optional error message. */
  readonly error?: string | null;
  /** Callback to toggle microphone listening state. */
  readonly onToggleListening: () => void;
  /** Optional command suggestions when transcript is unrecognized. */
  readonly suggestions?: readonly string[];
  /** Optional callback when user clicks a suggested command chip. */
  readonly onSelectSuggestion?: (suggestion: string) => void;
  /** Optional custom CSS class name. */
  readonly className?: string;
  /** Optional custom style overrides. */
  readonly style?: CSSProperties;
}

/**
 * Floating voice command status HUD toast styled as a precision workstation status bar.
 *
 * @param props {@link VoiceCommandStatusToastProps}
 * @returns ReactElement | null
 */
export function VoiceCommandStatusToast({
  isListening,
  isMuted,
  isSupported,
  transcript,
  feedbackMessage,
  lastExecution,
  error,
  onToggleListening,
  suggestions,
  onSelectSuggestion,
  className,
  style,
}: VoiceCommandStatusToastProps): ReactElement | null {
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const prevTranscriptRef = useRef(transcript);

  // Auto restore visibility if new speech transcript arrives
  useEffect(() => {
    if (transcript && transcript !== prevTranscriptRef.current) {
      setIsDismissed(false);
    }
    prevTranscriptRef.current = transcript;
  }, [transcript]);

  // If not supported or dismissed by user, do not render
  if (!isSupported || isDismissed) {
    return null;
  }

  // Derive mute status with fallback to !isListening
  const isMutedState = isMuted !== undefined ? isMuted : !isListening;

  const isSuccess = lastExecution ? lastExecution.success : true;
  const accentColor = error
    ? "#FB7185"
    : isMutedState
      ? "#64748B"
      : isListening
        ? "#38BDF8"
        : isSuccess
          ? "#34D399"
          : "#FBBF24";

  return (
    <div
      className={cn(
        "fixed bottom-5 left-1/2 z-[9998] flex w-[520px] max-w-[92vw] -translate-x-1/2 flex-col rounded-lg border border-slate-800/90 bg-[#0b111c]/95 p-2.5 text-slate-100 shadow-2xl shadow-black/60 backdrop-blur-md transition-all duration-150",
        className,
      )}
      style={{
        borderColor: error
          ? "rgba(244, 63, 94, 0.45)"
          : !isMutedState
            ? "rgba(56, 189, 248, 0.35)"
            : undefined,
        ...style,
      }}
      role="status"
      aria-live="polite"
    >
      <div className="flex w-full items-center justify-between gap-2.5">
        {/* Mic Status & Icon Toggle */}
        <button
          type="button"
          onClick={onToggleListening}
          title={
            isMutedState
              ? "Klik untuk mulai mendengarkan (Unmute), katakan 'Halo cuy', atau tepuk 2x"
              : "Klik untuk menjeda mikrofon (Mute)"
          }
          className={cn(
            "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none",
            !isMutedState
              ? "border-sky-500/50 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25"
              : "border-slate-700/80 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200",
          )}
          style={{
            animation: !isMutedState && isListening ? "micPulseGlow 1.4s infinite" : "none",
          }}
        >
          {!isMutedState ? <Mic className="size-4" /> : <MicOff className="size-4" />}
        </button>

        {/* Transcript & Execution Message Content */}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {/* Status Title & Transcript */}
          <div className="flex items-center gap-1.5 text-[10px] font-semibold">
            <span className="tracking-wider uppercase" style={{ color: accentColor }}>
              {isMutedState ? "Mikrofon Dijeda" : isListening ? "Mendengarkan..." : "Voice Command"}
            </span>
            {transcript && (
              <span className="truncate font-mono text-[11px] font-normal text-slate-400">
                &ldquo;{transcript}&rdquo;
              </span>
            )}
          </div>

          {/* Execution Feedback Action Text */}
          <div
            className={cn(
              "flex items-center gap-1 truncate text-xs leading-tight",
              error ? "text-rose-300" : "text-slate-200",
            )}
          >
            {error ? <AlertTriangle className="size-3 shrink-0 text-rose-400" /> : null}
            <span className="truncate">{error ?? feedbackMessage}</span>
          </div>
        </div>

        {/* Action & Dismiss Controls */}
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={onToggleListening}
            title={isMutedState ? "Aktifkan Mikrofon (Listen)" : "Bisukan Mikrofon (Mute)"}
            className={cn(
              "h-7 px-2 text-[11px] font-medium",
              isMutedState
                ? "border-sky-500/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20"
                : "border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25",
            )}
          >
            {isMutedState ? "Listen" : "Mute"}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setIsDismissed(true)}
            title="Tutup Toast"
            className="size-7 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            <X className="size-3.5" />
            <span className="sr-only">Tutup</span>
          </Button>
        </div>
      </div>

      {/* Suggested Commands Reference */}
      {suggestions && suggestions.length > 0 && (
        <div className="mt-2 flex w-full flex-col gap-1.5 border-t border-slate-800/80 pt-2">
          <span className="flex items-center gap-1 text-[10px] font-medium tracking-wider text-slate-400 uppercase">
            <Lightbulb className="size-3 text-amber-400" />
            Mungkin yang Anda maksud
          </span>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => onSelectSuggestion?.(suggestion)}
                className="cursor-pointer rounded border border-slate-700/80 bg-slate-900/80 px-2 py-0.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-sky-500/50 hover:bg-sky-500/15 hover:text-sky-200"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default VoiceCommandStatusToast;
