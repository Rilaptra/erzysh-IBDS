"use client";

import gsap from "gsap";
import {
  CheckCircle2Icon,
  CheckIcon,
  ClipboardPasteIcon,
  Code2Icon,
  Columns2Icon,
  DownloadIcon,
  ImagePlusIcon,
  LayoutGridIcon,
  Maximize2Icon,
  Trash2Icon,
  UploadCloudIcon,
  UploadIcon,
  XIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react";
import type { ChangeEvent, DragEvent, MouseEvent, ReactElement } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CIVEC_SEED_EVIDENCE_ITEMS } from "@/data/presentation/civec-case-study";
import {
  clearUserEvidenceItems,
  compressImageFileToDataUrl,
  createEvidenceItemId,
  deleteEvidenceItem,
  exportEvidenceBundleToJson,
  generateEvidenceTsSnippet,
  isEvidenceIdbSupported,
  listEvidenceItems,
  mapEvidenceErrorToFriendlyMessage,
  parseEvidenceBundleFromJson,
  saveEvidenceItem,
} from "@/lib/presentation/evidence-idb";
import { cn } from "@/lib/utils";
import type {
  IndependentEvidenceItem,
  IndependentEvidenceSource,
} from "@/types/presentation-types";

export interface IndependentScreenshotStudioProps {
  readonly isMobileLite?: boolean;
  readonly motionPaused?: boolean;
  readonly isDeckSingleStage?: boolean;
}

type StudioFilterKey = "all" | "user" | IndependentEvidenceSource;
type RightViewMode = "gallery" | "compare";

const SOURCE_META: Readonly<
  Record<
    IndependentEvidenceSource,
    { readonly label: string; readonly badgeClass: string; readonly defaultSoftware: string }
  >
> = {
  sap2000: {
    label: "SAP2000",
    badgeClass: "border-cyan-400/50 bg-[#050b16]/90 text-cyan-200 shadow-sm shadow-black/60",
    defaultSoftware: "CSI SAP2000 v22.2.0",
  },
  excel: {
    label: "Excel",
    badgeClass: "border-emerald-400/50 bg-[#050b16]/90 text-emerald-200 shadow-sm shadow-black/60",
    defaultSoftware: "Microsoft Excel",
  },
  ibds: {
    label: "IBDS",
    badgeClass: "border-sky-400/50 bg-[#050b16]/90 text-sky-200 shadow-sm shadow-black/60",
    defaultSoftware: "erzysh-IBDS",
  },
};

const ZOOM_STEPS = [100, 150, 200] as const;

const inputClass =
  "w-full rounded-lg border border-cyan-500/20 bg-[#050b16] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:border-cyan-400/60 focus-visible:ring-2 focus-visible:ring-cyan-400/40 focus-visible:outline-none";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function IndependentScreenshotStudio({
  isMobileLite = false,
  motionPaused = false,
}: IndependentScreenshotStudioProps): ReactElement {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const lightboxDialogRef = useRef<HTMLDialogElement | null>(null);
  const uploadIconRef = useRef<HTMLDivElement | null>(null);
  const marchingRectRef = useRef<SVGRectElement | null>(null);

  const [userItems, setUserItems] = useState<readonly IndependentEvidenceItem[]>([]);
  const [idbSupported, setIdbSupported] = useState<boolean>(true);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  // Compact Metadata state (3 concise fields)
  const [formTitle, setFormTitle] = useState("");
  const [formSource, setFormSource] = useState<IndependentEvidenceSource>("sap2000");
  const [formMetrics, setFormMetrics] = useState("");

  // Upload & Feedback states
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    readonly tone: "success" | "error";
    readonly text: string;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Right Pane Mode (Gallery vs Side-by-Side Compare) + Filters + Lightbox
  const [rightMode, setRightMode] = useState<RightViewMode>("gallery");
  const [activeFilter, setActiveFilter] = useState<StudioFilterKey>("all");
  const [compareLeftId, setCompareLeftId] = useState<string>(
    CIVEC_SEED_EVIDENCE_ITEMS[0]?.id ?? "",
  );
  const [compareRightId, setCompareRightId] = useState<string>(
    CIVEC_SEED_EVIDENCE_ITEMS[1]?.id ?? "",
  );
  const [lightboxItem, setLightboxItem] = useState<IndependentEvidenceItem | null>(null);
  const [zoomIndex, setZoomIndex] = useState(0);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (): void => setPrefersReducedMotion(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  const disableMotion = motionPaused || prefersReducedMotion || isMobileLite;

  // GSAP idle animations: Marching-ants dashed border + gentle floating upload icon (y: -4px yoyo)
  useEffect(() => {
    const iconEl = uploadIconRef.current;
    const rectEl = marchingRectRef.current;

    if (disableMotion) {
      if (iconEl) {
        gsap.killTweensOf(iconEl);
        gsap.set(iconEl, { y: 0 });
      }
      if (rectEl) {
        gsap.killTweensOf(rectEl);
      }
      return;
    }

    const iconTween = iconEl
      ? gsap.to(iconEl, {
          y: -4,
          duration: 1.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        })
      : null;

    const antsTween = rectEl
      ? gsap.to(rectEl, {
          strokeDashoffset: -28,
          duration: 1.6,
          repeat: -1,
          ease: "none",
        })
      : null;

    return () => {
      iconTween?.kill();
      antsTween?.kill();
    };
  }, [disableMotion]);

  // Hydrate saved user screenshots on mount
  useEffect(() => {
    setIdbSupported(isEvidenceIdbSupported());
    let active = true;
    void listEvidenceItems().then((items) => {
      if (active) setUserItems(items);
    });
    return () => {
      active = false;
    };
  }, []);

  // Track visibility so Ctrl+V paste only fires while viewing this studio
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Sync native <dialog> lightbox
  useEffect(() => {
    const dialog = lightboxDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (lightboxItem) {
      setZoomIndex(0);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [lightboxItem]);

  const allItems = useMemo<readonly IndependentEvidenceItem[]>(
    () => [...userItems, ...CIVEC_SEED_EVIDENCE_ITEMS],
    [userItems],
  );

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "user") return !item.isSeed;
      return item.source === activeFilter;
    });
  }, [activeFilter, allItems]);

  const ingestImageFiles = useCallback(
    async (files: readonly (File | Blob)[], originHint: string): Promise<void> => {
      const imageFiles = files.filter((file) => !file.type || file.type.startsWith("image/"));
      if (imageFiles.length === 0) {
        setStatusBanner({
          tone: "error",
          text: "File bukan gambar yang didukung. Gunakan format PNG, JPG, atau WebP.",
        });
        return;
      }

      setIsUploading(true);
      setStatusBanner(null);

      try {
        const savedBatch: IndependentEvidenceItem[] = [];
        for (let idx = 0; idx < imageFiles.length; idx++) {
          const file = imageFiles[idx];
          if (!file) continue;

          const compressed = await compressImageFileToDataUrl(file, 1600, 0.85);
          const rawFileName =
            file instanceof File && file.name ? file.name.replace(/\.[^.]+$/, "") : "";
          const baseTitle =
            formTitle.trim() ||
            rawFileName ||
            `Bukti ${SOURCE_META[formSource].label} (${originHint})`;
          const itemTitle = imageFiles.length > 1 ? `${baseTitle} #${idx + 1}` : baseTitle;

          const newItem: IndependentEvidenceItem = {
            id: createEvidenceItemId(formSource),
            title: itemTitle,
            source: formSource,
            category: "DEFLECTION_MECHANICS",
            caseRef: "VAL-MANDIRI",
            notes: `Diunggah via ${originHint} (${compressed.width}×${compressed.height}).`,
            metricsSummary: formMetrics.trim() || "Screenshot Validasi Mandiri",
            createdAt: new Date().toISOString(),
            width: compressed.width,
            height: compressed.height,
            mimeType: compressed.mimeType,
            sizeBytes: compressed.sizeBytes,
            dataUrl: compressed.dataUrl,
            isSeed: false,
            softwareVersion: SOURCE_META[formSource].defaultSoftware,
          };

          const saved = await saveEvidenceItem(newItem);
          savedBatch.push(saved);
        }

        const refreshed = await listEvidenceItems();
        setUserItems(refreshed);
        setFormTitle("");
        setFormMetrics("");
        if (savedBatch[0]) {
          setCompareLeftId((prev) => prev || savedBatch[0]!.id);
          if (savedBatch[1]) {
            setCompareRightId(savedBatch[1].id);
          } else if (refreshed.length >= 2) {
            setCompareRightId((prev) =>
              prev && prev !== savedBatch[0]!.id
                ? prev
                : (refreshed.find((item) => item.id !== savedBatch[0]!.id)?.id ?? ""),
            );
          }
        }
        setStatusBanner({
          tone: "success",
          text: `Berhasil menyimpan ${savedBatch.length} gambar ke penyimpanan lokal (${idbSupported ? "Browser DB" : "Lokal"}).`,
        });
      } catch (err) {
        setStatusBanner({
          tone: "error",
          text: mapEvidenceErrorToFriendlyMessage(err),
        });
      } finally {
        setIsUploading(false);
      }
    },
    [formMetrics, formSource, formTitle, idbSupported],
  );

  // Global Ctrl+V clipboard image paste while studio is visible
  useEffect(() => {
    if (!isVisible) return;

    const handlePaste = (event: ClipboardEvent): void => {
      const items = event.clipboardData?.items;
      if (!items) return;

      const pastedImages: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const entry = items[i];
        if (entry && entry.kind === "file" && entry.type.startsWith("image/")) {
          const blob = entry.getAsFile();
          if (blob) pastedImages.push(blob);
        }
      }

      if (pastedImages.length > 0) {
        event.preventDefault();
        void ingestImageFiles(pastedImages, "Ctrl+V");
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [ingestImageFiles, isVisible]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const fileList = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = "";
    if (fileList.length > 0) {
      void ingestImageFiles(fileList, "Pilih Gambar");
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragOver(false);
    const dropped = event.dataTransfer.files ? Array.from(event.dataTransfer.files) : [];
    if (dropped.length > 0) {
      void ingestImageFiles(dropped, "Seret & Lepas");
    }
  };

  const handleDeleteUserItem = async (id: string): Promise<void> => {
    try {
      await deleteEvidenceItem(id);
      const refreshed = await listEvidenceItems();
      setUserItems(refreshed);
      if (lightboxItem?.id === id) setLightboxItem(null);
    } catch (err) {
      setStatusBanner({
        tone: "error",
        text: mapEvidenceErrorToFriendlyMessage(err),
      });
    }
  };

  const handleClearAllUserItems = async (): Promise<void> => {
    try {
      await clearUserEvidenceItems();
      setUserItems([]);
      setStatusBanner({
        tone: "success",
        text: "Semua gambar unggahan mandiri telah dibersihkan.",
      });
    } catch (err) {
      setStatusBanner({
        tone: "error",
        text: mapEvidenceErrorToFriendlyMessage(err),
      });
    }
  };

  const handleExportJson = (): void => {
    const itemsToExport = userItems.length > 0 ? userItems : allItems;
    if (itemsToExport.length === 0) {
      setStatusBanner({
        tone: "error",
        text: "Belum ada screenshot yang tersimpan untuk diekspor ke JSON.",
      });
      return;
    }
    const json = exportEvidenceBundleToJson(itemsToExport);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ibds-evidence-screenshots-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const raw = await file.text();
      const parsed = parseEvidenceBundleFromJson(raw);
      if (parsed.error || parsed.items.length === 0) {
        setStatusBanner({
          tone: "error",
          text: parsed.error ?? "File tidak cocok. Pilih file cadangan (.json) dari IBDS.",
        });
        return;
      }

      for (const item of parsed.items) {
        await saveEvidenceItem(item);
      }
      const refreshed = await listEvidenceItems();
      setUserItems(refreshed);
      setStatusBanner({
        tone: "success",
        text: `Berhasil mengimpor ${parsed.items.length} gambar bukti validasi.`,
      });
    } catch (err) {
      setStatusBanner({
        tone: "error",
        text: mapEvidenceErrorToFriendlyMessage(err),
      });
    }
  };

  const handleCopySnippet = async (item: IndependentEvidenceItem): Promise<void> => {
    try {
      await navigator.clipboard.writeText(generateEvidenceTsSnippet(item));
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 2200);
    } catch {
      setStatusBanner({
        tone: "error",
        text: "Tidak dapat menyalin otomatis. Pastikan izin salin di browser aktif lalu coba lagi.",
      });
    }
  };

  const handleDialogBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
    if (typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype) {
      return;
    }
    const dialog = lightboxDialogRef.current;
    if (!dialog || event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      setLightboxItem(null);
    }
  };

  const compareLeft = allItems.find((i) => i.id === compareLeftId) ?? allItems[0] ?? null;
  const compareRight = allItems.find((i) => i.id === compareRightId) ?? allItems[1] ?? compareLeft;
  const userTotalBytes = userItems.reduce((acc, item) => acc + item.sizeBytes, 0);
  const zoomPercent = ZOOM_STEPS[zoomIndex] ?? 100;

  return (
    <div ref={rootRef} className="space-y-2">
      {/* Status Banner (Friendly messages + 1-click backup recovery on error) */}
      {statusBanner ? (
        <div
          role="status"
          className={cn(
            "flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs",
            statusBanner.tone === "success"
              ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
              : "border-amber-400/45 bg-amber-500/12 text-amber-100",
          )}
        >
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2Icon className="size-3.5 shrink-0" aria-hidden="true" />
            {statusBanner.text}
          </span>
          <div className="flex items-center gap-1.5">
            {statusBanner.tone === "error" ? (
              <button
                type="button"
                onClick={handleExportJson}
                className="cursor-pointer rounded border border-amber-300/50 bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-100 hover:bg-amber-400/30"
              >
                Ekspor Cadangan JSON
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              aria-label="Tutup notifikasi"
              className="cursor-pointer text-current opacity-75 hover:opacity-100"
            >
              <XIcon className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Main 1-Viewport 35/65 Split Workspace */}
      <div className="grid gap-2.5 lg:grid-cols-12">
        {/* LEFT (35%): Animated Marching-Ants Dropzone + Compact Metadata + Backup */}
        <div
          className={cn(
            glassPanelClass,
            "no-print flex flex-col justify-between gap-2 border-cyan-500/25 p-3 lg:col-span-4",
          )}
        >
          {/* Marching-Ants Dashed Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={cn(
              "relative flex flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl p-3 text-center transition-colors",
              isDragOver
                ? "bg-cyan-500/15 shadow-[0_0_24px_rgba(34,211,238,0.25)]"
                : "bg-[#050b16]/90 hover:bg-[#071326]",
            )}
          >
            {/* Animated SVG Marching-Ants Border */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full"
              preserveAspectRatio="none"
            >
              <rect
                ref={marchingRectRef}
                x="1.5"
                y="1.5"
                width="calc(100% - 3px)"
                height="calc(100% - 3px)"
                rx="11"
                fill="none"
                stroke={isDragOver ? "#67e8f9" : "#22d3ee"}
                strokeOpacity={isDragOver ? "0.95" : "0.5"}
                strokeWidth="2"
                strokeDasharray="8 6"
              />
            </svg>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />

            <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-[#050c18]/90 px-2 py-0.5 font-mono text-[8.5px] font-semibold text-cyan-200">
              <ClipboardPasteIcon className="size-2.5 text-cyan-300" aria-hidden="true" />
              <span>Seret / Ctrl+V / Pilih Gambar</span>
            </span>

            <div
              ref={uploadIconRef}
              className="flex size-8 items-center justify-center rounded-full border border-cyan-400/40 bg-cyan-500/15 text-cyan-300 shadow-[0_0_16px_-4px_rgba(34,211,238,0.45)]"
            >
              <UploadCloudIcon className="size-4" aria-hidden="true" />
            </div>

            <p className="text-[11px] font-bold text-slate-100">
              {isUploading ? "Menyimpan gambar..." : "Tempel Screenshot SAP2000 / Excel"}
            </p>

            <Button
              type="button"
              size="sm"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="h-6.5 cursor-pointer bg-cyan-400 px-3 text-[10.5px] font-bold text-slate-950 hover:bg-cyan-300"
            >
              <ImagePlusIcon className="size-3" aria-hidden="true" />
              <span>Pilih Gambar</span>
            </Button>
          </div>

          {/* 3 Compact Metadata Fields */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[8.5px] font-bold tracking-wider text-cyan-300 uppercase">
                LABEL SCREENSHOT BARU
              </span>
              <span className="font-mono text-[8.5px] text-slate-400 tabular-nums">
                Mandiri: {userItems.length} ({formatFileSize(userTotalBytes)})
              </span>
            </div>

            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="Judul (mis. Deformasi SAP2000 Model 4)"
              aria-label="Judul bukti screenshot"
              className={cn(inputClass, "py-1 text-[11px]")}
            />

            <div className="grid grid-cols-3 gap-1">
              {(["sap2000", "excel", "ibds"] as const).map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setFormSource(src)}
                  className={cn(
                    "cursor-pointer rounded-md border py-0.5 font-mono text-[9.5px] font-semibold transition-all active:scale-[0.97]",
                    formSource === src
                      ? "border-cyan-400/70 bg-cyan-500/20 text-cyan-100"
                      : "border-cyan-500/15 bg-[#050b16] text-slate-400 hover:text-slate-200",
                  )}
                >
                  {SOURCE_META[src].label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={formMetrics}
              onChange={(e) => setFormMetrics(e.target.value)}
              placeholder="Catatan nilai (mis. δ = 7,03 cm · DCR = 0,762)"
              aria-label="Catatan nilai kunci"
              className={cn(inputClass, "py-1 font-mono text-[11px]")}
            />
          </div>

          {/* Compact Backup JSON Footer */}
          <div className="flex items-center justify-between gap-1.5 border-t border-cyan-500/15 pt-1.5">
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-cyan-500/25 bg-[#050b16] py-1 font-mono text-[9.5px] font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-cyan-100"
            >
              <UploadIcon className="size-3" aria-hidden="true" />
              <span>Impor JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-cyan-500/25 bg-[#050b16] py-1 font-mono text-[9.5px] font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-cyan-100"
            >
              <DownloadIcon className="size-3" aria-hidden="true" />
              <span>Backup JSON</span>
            </button>
          </div>
        </div>

        {/* RIGHT (65%): Toggle Between Side-by-Side Compare & Gallery */}
        <div
          className={cn(
            glassPanelClass,
            "flex flex-col gap-2 border-cyan-500/20 p-3 lg:col-span-8",
          )}
        >
          {/* Top Mode Switcher + Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/15 pb-2">
            <div className="inline-flex rounded-lg border border-cyan-500/25 bg-[#050b16] p-0.5">
              <button
                type="button"
                onClick={() => setRightMode("gallery")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[10px] font-bold transition-all",
                  rightMode === "gallery"
                    ? "bg-cyan-500/25 text-cyan-100"
                    : "text-slate-400 hover:text-slate-100",
                )}
              >
                <LayoutGridIcon className="size-3" aria-hidden="true" />
                <span>Galeri Bukti ({allItems.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setRightMode("compare")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[10px] font-bold transition-all",
                  rightMode === "compare"
                    ? "bg-emerald-500/25 text-emerald-100"
                    : "text-slate-400 hover:text-slate-100",
                )}
              >
                <Columns2Icon className="size-3" aria-hidden="true" />
                <span>Bandingkan 2 Bukti</span>
              </button>
            </div>

            {rightMode === "gallery" ? (
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    ["all", "Semua"],
                    ["user", `Mandiri (${userItems.length})`],
                    ["sap2000", "SAP2000"],
                    ["excel", "Excel"],
                    ["ibds", "IBDS"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveFilter(key)}
                    className={cn(
                      "cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold transition-all active:scale-[0.97]",
                      activeFilter === key
                        ? "border-cyan-400/70 bg-cyan-500/20 text-cyan-100"
                        : "border-cyan-500/15 bg-[#050b16] text-slate-400 hover:border-cyan-400/45 hover:text-slate-100",
                    )}
                  >
                    {label}
                  </button>
                ))}
                {userItems.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => void handleClearAllUserItems()}
                    title="Hapus semua upload mandiri"
                    className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[9px] text-rose-200 hover:bg-rose-500/20"
                  >
                    <Trash2Icon className="size-2.5" aria-hidden="true" />
                    <span>Bersihkan</span>
                  </button>
                ) : null}
              </div>
            ) : (
              <span className="font-mono text-[10px] text-emerald-300">
                Klik gambar untuk perbesar resolusi penuh
              </span>
            )}
          </div>

          {rightMode === "compare" ? (
            allItems.length >= 2 && compareLeft && compareRight ? (
              /* SIDE-BY-SIDE COMPARE STAGE */
              <div className="grid flex-1 gap-3 sm:grid-cols-2">
                {(
                  [
                    {
                      slotLabel: "Panel Kiri",
                      selected: compareLeft,
                      onChange: setCompareLeftId,
                    },
                    {
                      slotLabel: "Panel Kanan",
                      selected: compareRight,
                      onChange: setCompareRightId,
                    },
                  ] as const
                ).map(({ slotLabel, selected, onChange }) => (
                  <div
                    key={slotLabel}
                    className="flex flex-col overflow-hidden rounded-xl border border-cyan-500/20 bg-[#050b16]"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-cyan-500/15 bg-[#091426] px-2.5 py-2">
                      <span className="font-mono text-[9px] font-bold text-cyan-300 uppercase">
                        {slotLabel}
                      </span>
                      <select
                        value={selected.id}
                        onChange={(e) => onChange(e.target.value)}
                        className="max-w-[200px] truncate rounded border border-cyan-500/25 bg-[#050b16] px-1.5 py-0.5 text-[10px] text-slate-100"
                      >
                        {allItems.map((item) => (
                          <option key={item.id} value={item.id}>
                            [{SOURCE_META[item.source].label}] {item.title.slice(0, 34)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLightboxItem(selected)}
                      className="group relative aspect-16/10 w-full cursor-pointer overflow-hidden bg-[#030712]"
                    >
                      {selected.dataUrl ? (
                        <img
                          src={selected.dataUrl}
                          alt={selected.title}
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : null}
                      <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-[#050a14]/88 px-2 py-0.5 font-mono text-[9px] text-cyan-200 opacity-85 transition-opacity group-hover:opacity-100">
                        <Maximize2Icon className="size-2.5" aria-hidden="true" />
                        Perbesar
                      </span>
                    </button>

                    <div className="space-y-0.5 border-t border-cyan-500/15 px-2.5 py-2">
                      <p className="line-clamp-1 text-xs font-semibold text-slate-100">
                        {selected.title}
                      </p>
                      <p className="line-clamp-1 font-mono text-[10px] text-emerald-300">
                        {selected.metricsSummary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* FRIENDLY COMPARE EMPTY STATE (< 2 uploaded screenshots) */
              <div className="flex flex-1 flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-emerald-500/25 bg-[#050b16]/65 px-4 py-8 text-center">
                <div className="flex size-10 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/10 text-emerald-300">
                  <Columns2Icon className="size-4.5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-100">
                    Unggah minimal 2 screenshot untuk membandingkan berdampingan
                  </p>
                  <p className="max-w-md text-[11px] text-slate-400">
                    Saat ini tersimpan{" "}
                    <span className="font-mono font-semibold text-cyan-200">{allItems.length}</span>{" "}
                    bukti. Tambahkan tangkapan layar SAP2000, Excel, atau IBDS lewat panel kiri atau
                    tekan{" "}
                    <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">
                      Ctrl+V
                    </kbd>
                    .
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-7 cursor-pointer bg-cyan-400 px-3 text-[10.5px] font-bold text-slate-950 hover:bg-cyan-300"
                  >
                    <ImagePlusIcon className="size-3" aria-hidden="true" />
                    <span>Pilih Gambar</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setRightMode("gallery")}
                    className="h-7 cursor-pointer border-cyan-500/30 bg-[#050b16] px-3 text-[10.5px] text-slate-200 hover:border-cyan-400/60"
                  >
                    Kembali ke Galeri
                  </Button>
                </div>
              </div>
            )
          ) : filteredItems.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-cyan-500/25 bg-[#050b16]/65 px-4 py-8 text-center">
              <div className="flex size-10 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                <ImagePlusIcon className="size-4.5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-100">
                  {allItems.length === 0
                    ? "Ruang Bukti Mandiri Siap Digunakan"
                    : "Belum ada gambar pada filter kategori ini"}
                </p>
                <p className="max-w-md text-[11px] text-slate-400">
                  Seret gambar ke panel kiri, impor berkas cadangan JSON, atau tekan{" "}
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">
                    Ctrl+V
                  </kbd>{" "}
                  untuk menyimpan screenshot validasi SAP2000, Excel, atau IBDS Anda secara lokal di
                  browser.
                </p>
              </div>
              {allItems.length === 0 ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-7 cursor-pointer bg-cyan-400 px-3 text-[10.5px] font-bold text-slate-950 hover:bg-cyan-300"
                >
                  <UploadCloudIcon className="size-3.5" aria-hidden="true" />
                  <span>Unggah Screenshot Pertama</span>
                </Button>
              ) : null}
            </div>
          ) : (
            /* COMPACT GALLERY GRID (Scrolls cleanly inside 1 viewport!) */
            <div className="grid max-h-[320px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
              {filteredItems.map((item) => {
                const sourceStyle = SOURCE_META[item.source];
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between overflow-hidden rounded-xl border border-cyan-500/20 bg-[#050b16] transition-all hover:border-cyan-400/55"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setLightboxItem(item)}
                        className="group relative block aspect-video w-full cursor-pointer overflow-hidden bg-[#030712]"
                      >
                        {item.dataUrl ? (
                          <img
                            src={item.dataUrl}
                            alt={item.title}
                            width={item.width}
                            height={item.height}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : null}
                        <span
                          className={cn(
                            "absolute top-1.5 left-1.5 rounded border px-1.5 py-0.5 font-mono text-[8px] font-bold backdrop-blur-md",
                            sourceStyle.badgeClass,
                          )}
                        >
                          {sourceStyle.label}
                        </span>
                        <span className="absolute right-1.5 bottom-1.5 inline-flex items-center gap-1 rounded bg-[#050a14]/85 px-1.5 py-0.5 font-mono text-[8px] text-cyan-200 opacity-0 transition-opacity group-hover:opacity-100">
                          <ZoomInIcon className="size-2.5" aria-hidden="true" />
                          <span>Zoom</span>
                        </span>
                      </button>

                      <div className="space-y-0.5 px-2.5 py-2">
                        <h3 className="line-clamp-1 text-[11px] font-bold text-slate-100">
                          {item.title}
                        </h3>
                        <p className="line-clamp-1 font-mono text-[9px] text-emerald-300">
                          {item.metricsSummary}
                        </p>
                      </div>
                    </div>

                    <div className="no-print flex items-center justify-between gap-1 border-t border-cyan-500/15 bg-[#071122]/85 px-2 py-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setCompareLeftId(item.id);
                            setRightMode("compare");
                          }}
                          className="cursor-pointer rounded border border-cyan-500/25 bg-[#050b16] px-1.5 py-0.5 font-mono text-[9px] text-cyan-200 hover:border-cyan-400/60"
                        >
                          Kiri
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCompareRightId(item.id);
                            setRightMode("compare");
                          }}
                          className="cursor-pointer rounded border border-cyan-500/25 bg-[#050b16] px-1.5 py-0.5 font-mono text-[9px] text-emerald-200 hover:border-emerald-400/60"
                        >
                          Kanan
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleCopySnippet(item)}
                          title="Salin kode untuk proyek"
                          className="inline-flex cursor-pointer items-center gap-0.5 rounded border border-violet-400/30 bg-violet-500/10 px-1.5 py-0.5 font-mono text-[9px] text-violet-200 hover:bg-violet-500/20"
                        >
                          {copiedId === item.id ? (
                            <CheckIcon className="size-2.5 text-emerald-300" aria-hidden="true" />
                          ) : (
                            <Code2Icon className="size-2.5" aria-hidden="true" />
                          )}
                          <span>{copiedId === item.id ? "OK" : "TS"}</span>
                        </button>
                        {!item.isSeed ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteUserItem(item.id)}
                            aria-label={`Hapus bukti ${item.title}`}
                            className="cursor-pointer rounded p-0.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2Icon className="size-3" aria-hidden="true" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Native <dialog> Zoom Lightbox */}
      <dialog
        ref={lightboxDialogRef}
        aria-labelledby="studio-lightbox-title"
        onCancel={(event) => {
          event.preventDefault();
          setLightboxItem(null);
        }}
        onClose={() => {
          if (lightboxItem) setLightboxItem(null);
        }}
        onClick={handleDialogBackdropClick}
        className={cn(
          glassPanelClass,
          "text-foreground m-auto max-h-[92dvh] w-[min(96vw,1080px)] overflow-hidden overscroll-contain border-cyan-400/35 bg-[#071020]/96 p-0 shadow-2xl shadow-black/85 backdrop:bg-black/80 backdrop:backdrop-blur-sm",
        )}
      >
        {lightboxItem ? (
          <div className="flex max-h-[92dvh] flex-col">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-[#0a162a]/90 px-4 py-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-mono text-[10px]",
                      SOURCE_META[lightboxItem.source].badgeClass,
                    )}
                  >
                    {SOURCE_META[lightboxItem.source].label}
                  </Badge>
                  <h3
                    id="studio-lightbox-title"
                    className="truncate text-sm font-bold text-slate-100"
                  >
                    {lightboxItem.title}
                  </h3>
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                  {lightboxItem.caseRef} · {lightboxItem.metricsSummary}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="inline-flex items-center gap-1 rounded-md border border-cyan-500/20 bg-[#050b16] px-1.5 py-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 cursor-pointer px-1.5 text-slate-300"
                    disabled={zoomIndex === 0}
                    onClick={() => setZoomIndex((prev) => Math.max(0, prev - 1))}
                    aria-label="Perkecil"
                  >
                    <ZoomOutIcon className="size-3.5" aria-hidden="true" />
                  </Button>
                  <span className="min-w-10 text-center font-mono text-[11px] text-cyan-300 tabular-nums">
                    {zoomPercent}%
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 cursor-pointer px-1.5 text-slate-300"
                    disabled={zoomIndex >= ZOOM_STEPS.length - 1}
                    onClick={() =>
                      setZoomIndex((prev) => Math.min(ZOOM_STEPS.length - 1, prev + 1))
                    }
                    aria-label="Perbesar"
                  >
                    <ZoomInIcon className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setLightboxItem(null)}
                  className="h-8 cursor-pointer px-2 text-slate-300 hover:bg-slate-800 hover:text-white"
                  aria-label="Tutup pratinjau screenshot"
                >
                  <XIcon className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </header>

            <div className="flex max-h-[68dvh] flex-1 items-center justify-center overflow-auto bg-[#030712] p-4">
              {lightboxItem.dataUrl ? (
                <img
                  src={lightboxItem.dataUrl}
                  alt={lightboxItem.title}
                  style={{
                    width: `${zoomPercent}%`,
                    maxWidth: zoomPercent === 100 ? "100%" : "none",
                  }}
                  className="h-auto rounded border border-slate-800 object-contain transition-[width] duration-200"
                />
              ) : null}
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/20 bg-[#081224] px-4 py-2.5 text-xs text-slate-300">
              <span>{lightboxItem.notes}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopySnippet(lightboxItem)}
                className="h-7 cursor-pointer border-violet-400/35 bg-violet-500/15 text-[11px] text-violet-200"
              >
                <Code2Icon className="size-3.5" aria-hidden="true" />
                <span>
                  {copiedId === lightboxItem.id ? "Snippet Disalin!" : "Salin Snippet TypeScript"}
                </span>
              </Button>
            </footer>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}

export default IndependentScreenshotStudio;
