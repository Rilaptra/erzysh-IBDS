/**
 * @file StructuralAiAssistantPanel.tsx
 * @description Interactive Structural Engineering AI Consultant Chat Panel.
 * Designed for embedding within the GESTURE_AI_ASSISTANT Floating Window.
 * Features:
 * - Direct bidirectional connection to the `/api/ai/structural-consultant` endpoint.
 * - Live snapshot injection of current beam parameters (Span, Pu, Mu, Material, Deflection).
 * - Instant Quick-Prompt action pills for fast design checks (IWF vs BOX, Stirrups, L/360).
 * - Robust heuristic civil engineering fallback when offline or during local development.
 * - Professional CAD/CAE monospace layout with engineer-friendly message bubbles.
 */

"use client";

import { Bot, Camera, Send, VideoOff, Volume2 } from "lucide-react";
import React, { type ReactElement, useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { synthesizeAudioTone } from "@/hooks/use-web-speech-command";
import { cn } from "@/lib/utils";
import { useBeamSimulatorStore } from "@/state/beam-simulator-store";

/**
 * Chat message contract.
 */
export interface AssistantChatMessage {
  readonly id: string;
  readonly sender: "user" | "assistant" | "system";
  readonly text: string;
  readonly timestamp: number;
  readonly isError?: boolean;
}

/**
 * Props for `StructuralAiAssistantPanel`.
 */
export interface StructuralAiAssistantPanelProps {
  /** Optional custom CSS class name. */
  readonly className?: string;
  /** Optional callback to toggle camera preview window. */
  readonly onToggleCamera?: () => void;
  /** Whether hand camera tracking is currently active. */
  readonly isCameraRunning?: boolean;
}

/** Quick prompt suggestions for rapid structural checks */
const QUICK_PROMPTS = [
  "Bandingkan IWF vs BOX",
  "Rekomendasi tulangan geser",
  "Periksa batas lendutan L/360",
  "Analisis kapasitas lentur nominal Mn",
] as const;

/**
 * Generates an engineering consultant response locally if network endpoint is unreachable.
 * @param query User prompt text.
 * @param state Current beam simulator snapshot.
 * @returns Comprehensive civil engineering consultant guidance.
 */
function generateLocalConsultantHeuristic(
  query: string,
  state: ReturnType<typeof useBeamSimulatorStore.getState>,
): string {
  const q = query.toLowerCase();
  const span = state.spanLengthM;
  const defl = Math.abs(state.maxDeflectionMm);
  const allowDefl = (span * 1000) / state.deflectionLimitDenominator;
  const deflPass = defl <= allowDefl;

  if (q.includes("iwf") || q.includes("box") || q.includes("bandingkan")) {
    return [
      `**Perbandingan Profil Baja (SNI 1729:2020) untuk Bentang ${span.toFixed(1)} m:**`,
      `1. **Profil IWF (Wide Flange):** Efisiensi lentur sumbu kuat ($I_x$) sangat tinggi per satuan berat. Ideal untuk balok lantai tipikal dengan pengekangan lateral yang memadai. Waspadai bahaya tekuk torsi lateral (*Lateral-Torsional Buckling / LTB*) bila bentang tak terkekang $L_b$ cukup panjang.`,
      `2. **Profil Hollow (BOX):** Memiliki konstanta puntir torsi ($J$) hingga 100x lebih besar dari IWF. Sangat direkomendasikan bila balok menerima momen puntir eksentris ($T_u$) atau tidak memiliki sokongan lateral flens tekan.`,
      `**Rekomendasi:** Gunakan **IWF** untuk efisiensi biaya jika flens atas tertahan pelat beton; beralih ke **BOX** jika terjadi torsi gabungan atau ruang vertikal terbatas.`,
    ].join("\n\n");
  }

  if (q.includes("geser") || q.includes("sengkang") || q.includes("stirrup")) {
    const vu = state.governingForces.absoluteMaxVu;
    return [
      `**Evaluasi Tulangan Geser & Sengkang (SNI 2847:2019 Pasal 22.5):**`,
      `- Gaya geser terfaktor maksimum: $V_u = ${vu.toFixed(1)}$ kN.`,
      `- Ketentuan spasi sengkang maksimum: $s_{\\max} = \\min(d/2, 600\\text{ mm})$.`,
      `- Bila $V_s > 0.33\\sqrt{f'_c} b_w d$, spasi diperketat menjadi $\\min(d/4, 300\\text{ mm})$.`,
      `**Rekomendasi Detailing:** Pasang sengkang rapat ($s = 100\\text{ mm}$) pada zona sendi plastis ($2h$ dari muka tumpuan), lalu perlebar menjadi $s = 150\\text{–}200\\text{ mm}$ di tengah bentang.`,
    ].join("\n\n");
  }

  if (q.includes("lendutan") || q.includes("360") || q.includes("defleksi")) {
    const ratio = (defl / Math.max(allowDefl, 0.001)) * 100;
    return [
      `**Pemeriksaan Batas Lendutan SNI (${span.toFixed(2)} m):**`,
      `- Lendutan maksimum terhitung: $\\Delta_{\\max} = -${defl.toFixed(2)}$ mm.`,
      `- Batas izin lendutan ($L/${state.deflectionLimitDenominator}$): $\\Delta_{\\text{allow}} = ${allowDefl.toFixed(2)}$ mm.`,
      `- Rasio lendutan: **${ratio.toFixed(1)}%** [${deflPass ? "MEMENUHI SYARAT (OK)" : "MELEBIHI BATAS IZIN (NOT OK)"}].`,
      deflPass
        ? `**[OK]** Lendutan balok berada dalam batas aman kelayanan lendutan lentur.`
        : `**[PERINGATAN]** Balok mengalami defleksi berlebih. Disarankan memperbesar tinggi penampang $h$ atau inersia $I_x$ untuk meningkatkan kekakuan $EI$.`,
    ].join("\n\n");
  }

  return [
    `**Konsultasi Struktur IBDS (SNI 2847:2019 / SNI 1729:2020):**`,
    `- Material aktif: **${state.materialKind === "STEEL" ? "Baja Struktural" : "Beton Bertulang"}**.`,
    `- Bentang: **${span.toFixed(2)} m** | Momen maksimum: **${state.governingForces.absoluteMaxMux.toFixed(1)} kNm**.`,
    `- Status defleksi: **${defl.toFixed(2)} mm** dari batas **${allowDefl.toFixed(1)} mm** [${deflPass ? "AMAN" : "PERIKSA KEMBALI"}].`,
    `Ketik pertanyaan atau klik salah satu *Quick Prompt* di atas untuk analisis perancangan mendalam.`,
  ].join("\n\n");
}

/**
 * Formats a LaTeX math expression into clean Unicode/React nodes with sub/superscripts.
 */
function renderMathExpression(rawMath: string, keyPrefix: string): React.ReactNode {
  const cleaned = rawMath
    .replace(/\\(?:text|mathrm|textbf)\{([^}]*)\}/g, "$1")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2")
    .replace(/\\sqrt\{([^}]*)\}/g, "√($1)")
    .replace(/\\Delta/g, "Δ")
    .replace(/\\delta/g, "δ")
    .replace(/\\sigma/g, "σ")
    .replace(/\\tau/g, "τ")
    .replace(/\\phi/g, "φ")
    .replace(/\\lambda/g, "λ")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\gamma/g, "γ")
    .replace(/\\theta/g, "θ")
    .replace(/\\pi/g, "π")
    .replace(/\\mu/g, "μ")
    .replace(/\\rho/g, "ρ")
    .replace(/\\epsilon/g, "ε")
    .replace(/\\omega/g, "ω")
    .replace(/\\Sigma/g, "Σ")
    .replace(/\\times/g, "×")
    .replace(/\\cdot/g, "·")
    .replace(/\\div/g, "÷")
    .replace(/\\pm/g, "±")
    .replace(/\\leq|\\le/g, "≤")
    .replace(/\\geq|\\ge/g, "≥")
    .replace(/\\neq|\\ne/g, "≠")
    .replace(/\\approx/g, "≈")
    .replace(/\\infty/g, "∞")
    .replace(/\\(min|max|allow)/g, "$1")
    .replace(/\\([a-zA-Z]+)/g, "$1")
    .trim();

  const parts: React.ReactNode[] = [];
  const scriptRegex = /([_^])(?:\{([^}]+)\}|([a-zA-Z0-9']+))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = scriptRegex.exec(cleaned)) !== null) {
    if (match.index > lastIndex) {
      parts.push(cleaned.slice(lastIndex, match.index));
    }
    const kind = match[1];
    const value = match[2] ?? match[3] ?? "";
    if (kind === "_") {
      parts.push(
        <sub key={`${keyPrefix}-sub-${partIdx++}`} className="text-[9px] leading-none">
          {value}
        </sub>,
      );
    } else {
      parts.push(
        <sup key={`${keyPrefix}-sup-${partIdx++}`} className="text-[9px] leading-none">
          {value}
        </sup>,
      );
    }
    lastIndex = scriptRegex.lastIndex;
  }

  if (lastIndex < cleaned.length) {
    parts.push(cleaned.slice(lastIndex));
  }

  return parts.length > 0 ? parts : cleaned;
}

/**
 * Formats inline Markdown (**bold**, *italic*, `code`) and LaTeX ($...$, $$...$$) safely into React nodes.
 */
function renderInlineFormatted(
  text: string,
  isUser: boolean,
  keyPrefix: string,
): React.ReactNode[] {
  const tokenRegex =
    /(\*\*[^*\n]+?\*\*|\$\$[^$\n]+?\$\$|\$[^$\n]+?\$|`[^`\n]+?`|\*[^\s*](?:[^*\n]*?[^\s*])?\*)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const tokenKey = `${keyPrefix}-${tokenIdx++}`;

    if (token.startsWith("**") && token.endsWith("**")) {
      const inner = token.slice(2, -2);
      nodes.push(
        <strong key={tokenKey} className="font-semibold">
          {renderInlineFormatted(inner, isUser, `${tokenKey}-b`)}
        </strong>,
      );
    } else if (token.startsWith("$$") && token.endsWith("$$")) {
      const inner = token.slice(2, -2);
      nodes.push(
        <span
          key={tokenKey}
          className={cn("font-mono", isUser ? "text-primary-foreground" : "text-cyan-300")}
        >
          {renderMathExpression(inner, tokenKey)}
        </span>,
      );
    } else if (token.startsWith("$") && token.endsWith("$")) {
      const inner = token.slice(1, -1);
      nodes.push(
        <span
          key={tokenKey}
          className={cn("font-mono", isUser ? "text-primary-foreground" : "text-cyan-300")}
        >
          {renderMathExpression(inner, tokenKey)}
        </span>,
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      const inner = token.slice(1, -1);
      nodes.push(
        <code
          key={tokenKey}
          className={cn(
            "rounded px-1 py-0.5 font-mono text-[10px]",
            isUser ? "text-primary-foreground bg-black/20" : "bg-muted/70 text-cyan-300",
          )}
        >
          {inner}
        </code>,
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      const inner = token.slice(1, -1);
      nodes.push(
        <em key={tokenKey} className="italic">
          {renderInlineFormatted(inner, isUser, `${tokenKey}-i`)}
        </em>,
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/**
 * Renders AI/user chat message text with clean block & inline formatting.
 */
function FormattedMessageText({
  text,
  isUser,
}: {
  readonly text: string;
  readonly isUser: boolean;
}): ReactElement {
  const lines = text.split("\n");

  return (
    <div className="space-y-1 font-sans text-[11px] leading-relaxed break-words">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={`sp-${index}`} className="h-1" />;
        }

        if (/^#{1,3}\s+/.test(trimmed)) {
          const headingText = trimmed.replace(/^#{1,3}\s+/, "");
          return (
            <div key={`h-${index}`} className="font-semibold">
              {renderInlineFormatted(headingText, isUser, `h-${index}`)}
            </div>
          );
        }

        if (/^[-*]\s+/.test(trimmed)) {
          const itemText = trimmed.replace(/^[-*]\s+/, "");
          return (
            <div key={`li-${index}`} className="flex items-start gap-1.5 pl-0.5">
              <span className="mt-[2px] text-[10px] opacity-70">•</span>
              <span className="min-w-0 flex-1">
                {renderInlineFormatted(itemText, isUser, `li-${index}`)}
              </span>
            </div>
          );
        }

        return (
          <p key={`p-${index}`} className="m-0">
            {renderInlineFormatted(line, isUser, `p-${index}`)}
          </p>
        );
      })}
    </div>
  );
}

/**
 * Structural AI Assistant Panel Component.
 *
 * @param props {@link StructuralAiAssistantPanelProps}
 * @returns ReactElement rendering the assistant conversation window.
 * @example
 * <StructuralAiAssistantPanel onToggleCamera={() => {}} />
 */
export function StructuralAiAssistantPanel({
  className,
  onToggleCamera,
  isCameraRunning = false,
}: StructuralAiAssistantPanelProps): ReactElement {
  const store = useBeamSimulatorStore();

  const [messages, setMessages] = useState<AssistantChatMessage[]>([
    {
      id: "initial-msg",
      sender: "assistant",
      text: "Halo engineer! Aku **Ucuy**, asisten rekayasa struktur dan pemandu cerdas kamu di IBDS. Aku siap membantu analisis lendutan, kepatuhan SNI 2847/1729, optimasi profil balok, hingga menjelaskan seluruh fitur aplikasi ini. Silakan tanya apa saja!",
      timestamp: 0,
    },
  ]);

  const [inputText, setInputText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  /**
   * Sends prompt to the structural consultant endpoint or processes heuristic fallback.
   * @param query Message string to process.
   */
  const handleSendMessage = async (query: string): Promise<void> => {
    const cleanQuery = query.trim();
    if (!cleanQuery || isLoading) return;

    const userMessage: AssistantChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: cleanQuery,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      // Send context payload with current structural state
      const response = await fetch("/api/ai/structural-consultant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: cleanQuery,
          simulatorState: {
            materialKind: store.materialKind,
            loadingMode: store.loadingMode,
            spanLengthM: store.spanLengthM,
            maxDeflectionMm: store.maxDeflectionMm,
            governingForces: store.governingForces,
            steelProfileName: store.selectedSteelProfileName,
            steelGrade: store.steelGrade,
            concreteFcMpa: store.concreteFcMpa,
            deflectionLimitDenominator: store.deflectionLimitDenominator,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Endpoint returned status ${response.status}`);
      }

      const data = (await response.json()) as { reply?: string; message?: string; text?: string };
      const replyText = data.reply || data.message || data.text || "Pesan diterima.";

      setMessages((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          sender: "assistant",
          text: replyText,
          timestamp: Date.now(),
        },
      ]);
    } catch {
      // Fallback: Generate local civil engineering consultation heuristics
      const fallbackReply = generateLocalConsultantHeuristic(cleanQuery, store);
      setMessages((prev) => [
        ...prev,
        {
          id: `asst-fb-${Date.now()}`,
          sender: "assistant",
          text: fallbackReply,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-2 text-xs text-slate-200", className)}>
      {/* Quick Action Top Bar (Audio Test & Camera Toggle) */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-tight text-slate-200">
          <Bot className="size-3.5 text-sky-400" />
          Consultant AI & Multimodal
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={() => synthesizeAudioTone("SUCCESS")}
            title="Klik untuk menguji bunyi audio speaker"
            className="h-6 gap-1 border-slate-700/80 bg-slate-900/70 px-2 text-[10px] font-medium text-slate-300 hover:border-slate-600 hover:bg-slate-800 hover:text-slate-100"
          >
            <Volume2 className="size-3 text-slate-400" />
            Uji Audio
          </Button>
          {onToggleCamera && (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={onToggleCamera}
              className={cn(
                "h-6 gap-1 px-2 text-[10px] font-medium transition-colors",
                isCameraRunning
                  ? "border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                  : "border-sky-500/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20",
              )}
            >
              {isCameraRunning ? (
                <>
                  <VideoOff className="size-3" />
                  Stop Cam
                </>
              ) : (
                <>
                  <Camera className="size-3" />
                  Cam Tracking
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Quick Prompt Pills */}
      <div className="flex shrink-0 flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((prompt) => (
          <Badge
            key={prompt}
            variant="outline"
            onClick={() => !isLoading && handleSendMessage(prompt)}
            className={cn(
              "cursor-pointer px-2 py-0.5 text-[10px] font-normal transition-colors select-none",
              isLoading
                ? "cursor-not-allowed opacity-50"
                : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:bg-slate-800/80 hover:text-slate-200",
            )}
          >
            {prompt}
          </Badge>
        ))}
      </div>

      {/* Chat Messages Scrolling History */}
      <ScrollArea className="h-[220px] min-h-0 w-full overflow-hidden rounded-lg border border-slate-800/90 bg-slate-950/60 p-2.5">
        <div className="flex flex-col gap-2.5 pr-2">
          {messages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div
                key={msg.id}
                className={cn(
                  "max-w-[92%] rounded-lg px-3 py-2 text-xs shadow-xs",
                  isUser
                    ? "ml-auto rounded-br-xs bg-sky-500 text-slate-950"
                    : "mr-auto rounded-bl-xs border border-slate-800/90 bg-slate-900/80 text-slate-200",
                )}
              >
                <FormattedMessageText text={msg.text} isUser={isUser} />
                <div
                  className={cn(
                    "mt-1 text-right font-mono text-[9px] tabular-nums",
                    isUser ? "text-slate-950/70" : "text-slate-500",
                  )}
                >
                  {msg.timestamp > 0
                    ? new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Aktif"}
                </div>
              </div>
            );
          })}

          {/* Loading / Thinking Indicator */}
          {isLoading && (
            <div className="mr-auto rounded-lg rounded-bl-xs border border-sky-500/30 bg-slate-900/80 px-3 py-1.5 text-[11px] text-sky-400 italic">
              Memeriksa parameter struktur & SNI...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input Form Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputText);
        }}
        className="shrink-0"
      >
        <InputGroup className="h-9 border-slate-800 bg-slate-950/70">
          <InputGroupInput
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Tanya saran optimasi balok..."
            disabled={isLoading}
            className="text-xs text-slate-100 placeholder:text-slate-500"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="submit"
              size="xs"
              variant="default"
              disabled={isLoading || !inputText.trim()}
              className="gap-1 bg-sky-500 font-semibold text-slate-950 hover:bg-sky-400"
            >
              <Send className="size-3" />
              Kirim
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  );
}

export default StructuralAiAssistantPanel;
