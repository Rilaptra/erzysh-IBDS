/**
 * @file DraggableFloatingWindow.tsx
 * @description Floating window shell for Desktop Workstation mode:
 * - Draggable via pointer events on the header
 * - e.stopPropagation() on onPointerDown to isolate events from the 3D WebGL camera and background
 * - Bring-to-front z-index management
 * - Minimize and close controls
 * - Styled with Erzysh Dark Void Theme (glassmorphism backdrop blur)
 */

"use client";

import { MinusIcon, SquareIcon, XIcon } from "lucide-react";
import React, {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
  useRef,
  useState,
} from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  floatingWindowActions,
  type FloatingWindowId,
  useFloatingWindowStore,
} from "@/state/floating-window-store";

export interface DraggableFloatingWindowProps {
  readonly id: FloatingWindowId;
  readonly children: ReactNode;
  readonly defaultWidth?: number;
  readonly maxHeight?: number;
  readonly className?: string;
  readonly contentClassName?: string;
  readonly style?: CSSProperties;
}

/**
 * Draggable Floating Window Component.
 */
export function DraggableFloatingWindow({
  id,
  children,
  defaultWidth = 360,
  maxHeight = 600,
  className,
  contentClassName,
  style,
}: DraggableFloatingWindowProps): ReactElement | null {
  const store = useFloatingWindowStore();
  const windowState = store.windows[id];

  const dragRef = useRef<{
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  if (!windowState) {
    return null;
  }

  // Keep GESTURE_AI_ASSISTANT mounted in DOM when closed so <video> and <canvas> refs never detach
  if (!windowState.isOpen && id !== "GESTURE_AI_ASSISTANT") {
    return null;
  }

  const { title, isMinimized, x, y, zIndex, width, isOpen } = windowState;

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>): void => {
    // CRITICAL: Stop propagation to prevent 3D camera orbit/pan or background click
    e.stopPropagation();
    floatingWindowActions.bringToFront(id);

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: x,
      initialY: y,
    };
    setIsDragging(true);

    try {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Ignore if synthetic
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (!dragRef.current) return;
    e.stopPropagation();

    const deltaX = e.clientX - dragRef.current.startX;
    const deltaY = e.clientY - dragRef.current.startY;

    const newX = Math.max(8, dragRef.current.initialX + deltaX);
    const newY = Math.max(8, dragRef.current.initialY + deltaY);

    floatingWindowActions.updatePosition(id, newX, newY);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (!dragRef.current) return;
    e.stopPropagation();
    dragRef.current = null;
    setIsDragging(false);

    try {
      if ((e.target as HTMLElement).hasPointerCapture(e.pointerId)) {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  };

  return (
    <Card
      data-component="DraggableFloatingWindow"
      data-window-id={id}
      className={cn(
        "absolute gap-0 overflow-hidden rounded-lg border border-slate-800/90 bg-[#0b111c]/95 py-0 shadow-2xl shadow-black/60 backdrop-blur-md select-none",
        isDragging ? "border-sky-500/50 transition-none" : "transition-colors duration-150",
        className,
      )}
      onPointerDown={(e) => {
        // Prevent clicking inside the window body from rotating the 3D camera
        e.stopPropagation();
        floatingWindowActions.bringToFront(id);
      }}
      style={{
        display: isOpen ? undefined : "none",
        left: `${x}px`,
        top: `${y}px`,
        width: `${width || defaultWidth}px`,
        zIndex,
        ...style,
      }}
    >
      {/* Draggable Window Header */}
      <CardHeader
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={cn(
          "group/header flex h-9 flex-row items-center justify-between gap-2 rounded-t-lg border-b border-slate-800/80 bg-slate-950/65 px-3 py-0",
          isMinimized && "rounded-b-lg border-b-0",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        <CardTitle className="truncate text-xs font-semibold tracking-tight text-slate-200">
          {title}
        </CardTitle>

        {/* Action Buttons: Minimize & Close */}
        <div className="flex shrink-0 items-center gap-0.5 opacity-60 transition-opacity group-hover/header:opacity-100">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={(e) => {
              e.stopPropagation();
              floatingWindowActions.toggleMinimize(id);
            }}
            title={isMinimized ? "Perbesar Jendela" : "Kecilkan Jendela"}
            className="size-6 rounded text-slate-400 hover:bg-slate-800/90 hover:text-slate-100"
          >
            {isMinimized ? <SquareIcon className="size-3" /> : <MinusIcon className="size-3" />}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={(e) => {
              e.stopPropagation();
              floatingWindowActions.closeWindow(id);
            }}
            title="Tutup Jendela"
            className="size-6 rounded text-slate-400 hover:bg-slate-800/90 hover:text-rose-300"
          >
            <XIcon className="size-3.5" />
          </Button>
        </div>
      </CardHeader>

      {/* Window Body (kept mounted when minimized for GESTURE_AI_ASSISTANT to preserve webcam stream) */}
      {!isMinimized || id === "GESTURE_AI_ASSISTANT" ? (
        <CardContent
          className={cn("overflow-y-auto p-3 text-slate-300", contentClassName)}
          style={{
            display: isMinimized ? "none" : undefined,
            maxHeight: `min(${maxHeight}px, calc(100dvh - 7rem))`,
            scrollbarWidth: "thin",
            scrollbarColor: "rgba(51, 65, 85, 0.75) transparent",
          }}
        >
          {children}
        </CardContent>
      ) : null}
    </Card>
  );
}

export default DraggableFloatingWindow;
