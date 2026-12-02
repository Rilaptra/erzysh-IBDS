"use client";

import {
  CheckCircle2Icon,
  CheckIcon,
  ClipboardPasteIcon,
  Code2Icon,
  Columns2Icon,
  DatabaseIcon,
  DownloadIcon,
  ImagePlusIcon,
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
  parseEvidenceBundleFromJson,
  saveEvidenceItem,
} from "@/lib/presentation/evidence-idb";
import { cn } from "@/lib/utils";
import type {
  IndependentEvidenceCategory,
  IndependentEvidenceItem,
  IndependentEvidenceSource,
} from "@/types/presentation-types";

export interface IndependentScreenshotStudioProps {
  readonly isMobileLite?: boolean;
}

type StudioFilterKey = "all" | "user" | IndependentEvidenceSource;

const SOURCE_META: Readonly<
  Record<
    IndependentEvidenceSource,
    { readonly label: string; readonly badgeClass: string; readonly defaultSoftware: string }
  >
> = {
  sap2000: {
    label: "SAP2000",
    badgeClass: "border-sky-400/40 bg-sky-500/15 text-sky-200",
    defaultSoftware: "CSI SAP2000 v22.2.0",
  },
  excel: {
    label: "Excel Manual",
    badgeClass: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
    defaultSoftware: "Microsoft Excel",
  },
  ibds: {
    label: "erzysh-IBDS",
    badgeClass: "border-cyan-400/40 bg-cyan-500/15 text-cyan-200",
    defaultSoftware: "erzysh-IBDS",
  },
};

const CATEGORY_OPTIONS: ReadonlyArray<{
  readonly value: IndependentEvidenceCategory;
  readonly label: string;
}> = [
  { value: "DEFLECTION_MECHANICS", label: "Deformasi" },
  { value: "SHEAR_MOMENT_DIAGRAM", label: "Gaya Dalam" },
  { value: "STEEL_SNI_1729", label: "Cek Rasio PMM" },
  { value: "SECTION_GEOMETRY", label: "Geometri/Excel" },
  { value: "BRIDGE_3D", label: "3D Jembatan" },
  { value: "GENERAL", label: "Lainnya" },
];

const CATEGORY_LABELS: Readonly<Record<IndependentEvidenceCategory, string>> = {
  DEFLECTION_MECHANICS: "Deformasi",
  SHEAR_MOMENT_DIAGRAM: "Gaya Dalam",
  STEEL_SNI_1729: "Cek Rasio PMM",
  CONCRETE_SNI_2847: "Beton (BETA)",
  SECTION_GEOMETRY: "Geometri/Excel",
  BRIDGE_3D: "3D Jembatan",
  GENERAL: "Lainnya",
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
}: IndependentScreenshotStudioProps): ReactElement {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const lightboxDialogRef = useRef<HTMLDialogElement | null>(null);

  const [userItems, setUserItems] = useState<readonly IndependentEvidenceItem[]>([]);
  const [idbSupported, setIdbSupported] = useState<boolean>(true);
  const [isVisible, setIsVisible] = useState<boolean>(false);

  // Quick Metadata Form state
  const [formTitle, setFormTitle] = useState("");
  const [formSource, setFormSource] = useState<IndependentEvidenceSource>("sap2000");
  const [formCategory, setFormCategory] =
    useState<IndependentEvidenceCategory>("DEFLECTION_MECHANICS");
  const [formCaseRef, setFormCaseRef] = useState("VAL-CIVEC-01");
  const [formMetrics, setFormMetrics] = useState("");

  // Upload & Feedback states
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    readonly tone: "success" | "error";
    readonly text: string;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter, Compare & Lightbox states
  const [activeFilter, setActiveFilter] = useState<StudioFilterKey>("all");
  const [compareMode, setCompareMode] = useState(false);
  const [compareLeftId, setCompareLeftId] = useState<string>(
    CIVEC_SEED_EVIDENCE_ITEMS[1]?.id ?? "",
  );
  const [compareRightId, setCompareRightId] = useState<string>(
    CIVEC_SEED_EVIDENCE_ITEMS[5]?.id ?? "",
  );
  const [lightboxItem, setLightboxItem] = useState<IndependentEvidenceItem | null>(null);
  const [zoomIndex, setZoomIndex] = useState(0);

  // Hydrate saved user screenshots from IndexedDB on mount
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

  // Track visibility so window Ctrl+V paste only fires when user is viewing this section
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

  // Sync native <dialog> lightbox with React state
  useEffect(() => {
    const dialog = lightboxDialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (lightboxItem) {
      setZoomIndex(0);
      if (!dialog.open) {
        dialog.showModal();
      }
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
          text: "Berkas bukan format gambar yang didukung (PNG, JPG, WebP).",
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
            category: formCategory,
            caseRef: formCaseRef.trim() || "VAL-CUSTOM",
            notes: `Diunggah mandiri via ${originHint} (${compressed.width}×${compressed.height}).`,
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
          setCompareLeftId(savedBatch[0].id);
        }
        setStatusBanner({
          tone: "success",
          text: `Berhasil menyimpan ${savedBatch.length} screenshot ke ruang bukti lokal (${idbSupported ? "IndexedDB" : "Storage Lokal"}).`,
        });
      } catch (err) {
        setStatusBanner({
          tone: "error",
          text:
            err instanceof Error
              ? err.message
              : "Gagal mengompresi atau menyimpan tangkapan layar.",
        });
      } finally {
        setIsUploading(false);
      }
    },
    [formCaseRef, formCategory, formMetrics, formSource, formTitle, idbSupported],
  );

  // Global Ctrl+V clipboard image paste while section is visible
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
        void ingestImageFiles(pastedImages, "Ctrl+V Clipboard");
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [ingestImageFiles, isVisible]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const fileList = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = "";
    if (fileList.length > 0) {
      void ingestImageFiles(fileList, "File Picker");
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragOver(false);
    const dropped = event.dataTransfer.files ? Array.from(event.dataTransfer.files) : [];
    if (dropped.length > 0) {
      void ingestImageFiles(dropped, "Drag & Drop");
    }
  };

  const handleDeleteUserItem = async (id: string): Promise<void> => {
    await deleteEvidenceItem(id);
    const refreshed = await listEvidenceItems();
    setUserItems(refreshed);
    if (lightboxItem?.id === id) setLightboxItem(null);
  };

  const handleClearAllUserItems = async (): Promise<void> => {
    await clearUserEvidenceItems();
    setUserItems([]);
    setStatusBanner({
      tone: "success",
      text: "Semua screenshot unggahan mandiri telah dibersihkan.",
    });
  };

  const handleExportJson = (): void => {
    const json = exportEvidenceBundleToJson(userItems.length > 0 ? userItems : allItems);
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
          text: parsed.error ?? "Berkas JSON backup tidak berisi bukti valid.",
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
        text: `Berhasil mengimpor ${parsed.items.length} screenshot bukti validasi.`,
      });
    } catch {
      setStatusBanner({ tone: "error", text: "Gagal membaca berkas JSON backup." });
    }
  };

  const handleCopySnippet = async (item: IndependentEvidenceItem): Promise<void> => {
    try {
      await navigator.clipboard.writeText(generateEvidenceTsSnippet(item));
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 2200);
    } catch {
      setStatusBanner({ tone: "error", text: "Gagal menyalin snippet TypeScript ke clipboard." });
    }
  };

  const handleDialogBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
    if (typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype) {
      return;
    }
    const dialog = lightboxDialogRef.current;
    if (!dialog || event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const isOutside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (isOutside) setLightboxItem(null);
  };

  const compareLeft = allItems.find((i) => i.id === compareLeftId) ?? allItems[0] ?? null;
  const compareRight = allItems.find((i) => i.id === compareRightId) ?? allItems[1] ?? compareLeft;
  const userTotalBytes = userItems.reduce((acc, item) => acc + item.sizeBytes, 0);
  const zoomPercent = ZOOM_STEPS[zoomIndex] ?? 100;

  return (
    <div ref={rootRef} className="space-y-5">
      {/* Compact Studio Status & Backup/Compare Toolbar (Shell owns the slide H2 header) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-cyan-500/20 bg-[#071224]/80 px-3.5 py-2.5 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="border-emerald-400/35 bg-emerald-500/15 font-mono text-[10px] text-emerald-200"
          >
            <DatabaseIcon className="mr-1 size-3 text-emerald-400" aria-hidden="true" />
            {idbSupported ? "INDEXEDDB AKTIF · TANPA BATAS 5 MB" : "PENYIMPANAN LOKAL"}
          </Badge>
          <span className="hidden text-xs text-slate-300/85 xl:inline">
            Tempel langsung via{" "}
            <kbd className="rounded border border-cyan-500/30 bg-[#050b16] px-1.5 py-0.5 font-mono text-[10px] text-cyan-200">
              Ctrl+V
            </kbd>
            , Drag &amp; Drop, atau pilih berkas.
          </span>
        </div>

        <div className="no-print flex flex-wrap items-center gap-1.5">
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => importInputRef.current?.click()}
            className="h-8 border-cyan-500/25 bg-[#050b16] text-[11px] text-slate-200"
          >
            <UploadIcon className="size-3.5" aria-hidden="true" />
            <span>Import JSON</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportJson}
            className="h-8 border-cyan-500/25 bg-[#050b16] text-[11px] text-slate-200"
          >
            <DownloadIcon className="size-3.5" aria-hidden="true" />
            <span>Export JSON Backup</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => setCompareMode((prev) => !prev)}
            className={cn(
              "h-8 text-[11px] font-bold",
              compareMode
                ? "bg-emerald-400 text-slate-950 hover:bg-emerald-300"
                : "bg-linear-to-r from-cyan-400 via-sky-400 to-emerald-400 text-slate-950 hover:brightness-110",
            )}
          >
            <Columns2Icon className="size-3.5" aria-hidden="true" />
            <span>{compareMode ? "Tutup Mode Bandingkan" : "Bandingkan 2 Bukti"}</span>
          </Button>
        </div>
      </div>

      {/* Upload & Quick Metadata Workspace */}
      <div
        className={cn(
          glassPanelClass,
          "no-print grid gap-4 border-cyan-500/25 p-4 lg:grid-cols-12",
        )}
      >
        {/* Dropzone + Clipboard Paste */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-5 text-center transition-all lg:col-span-5",
            isDragOver
              ? "border-cyan-300 bg-cyan-500/15 shadow-[0_0_24px_rgba(34,211,238,0.2)]"
              : "border-cyan-500/30 bg-[#050b16]/85 hover:border-cyan-400/55",
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex size-11 items-center justify-center rounded-full border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
            <UploadCloudIcon className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-100">
              {isUploading
                ? "Mengompresi & menyimpan ke IndexedDB..."
                : "Tarik Screenshot ke Sini atau Tekan Ctrl+V"}
            </p>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Mendukung PNG, JPG, WebP (kompresi otomatis maks 1600px). Ambil screenshot SAP2000
              atau Excel lalu langsung tempel!
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              size="sm"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="h-8 bg-cyan-400 text-xs font-bold text-slate-950 hover:bg-cyan-300"
            >
              <ImagePlusIcon className="size-3.5" aria-hidden="true" />
              <span>Pilih File Gambar</span>
            </Button>
            {!isMobileLite ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-cyan-500/25 bg-[#081326] px-2.5 py-1 font-mono text-[10px] text-cyan-200">
                <ClipboardPasteIcon className="size-3" aria-hidden="true" />
                Ctrl+V Siap Aktif
              </span>
            ) : null}
          </div>
        </div>

        {/* Quick Metadata Form */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/15 pb-2">
            <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
              METADATA OTOMATIS UNTUK SCREENSHOT BERIKUTNYA
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              Upload Mandiri: {userItems.length} berkas ({formatFileSize(userTotalBytes)})
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[11px] font-medium text-slate-300">Judul Bukti Screenshot</span>
              <input
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Mis. SAP2000 Deformasi Model 4 atau Rekap Excel Tied Beam"
                className={inputClass}
              />
            </label>

            <label className="space-y-1">
              <span className="text-[11px] font-medium text-slate-300">Sumber Perangkat Lunak</span>
              <select
                value={formSource}
                onChange={(e) => setFormSource(e.target.value as IndependentEvidenceSource)}
                className={inputClass}
              >
                <option value="sap2000">SAP2000</option>
                <option value="excel">Excel Manual</option>
                <option value="ibds">erzysh-IBDS</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-[11px] font-medium text-slate-300">Kategori Pengujian</span>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as IndependentEvidenceCategory)}
                className={inputClass}
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-[11px] font-medium text-slate-300">Kode Kasus</span>
              <input
                type="text"
                value={formCaseRef}
                onChange={(e) => setFormCaseRef(e.target.value)}
                placeholder="VAL-CIVEC-01"
                className={cn(inputClass, "font-mono")}
              />
            </label>

            <label className="space-y-1">
              <span className="text-[11px] font-medium text-slate-300">Catatan / Nilai Kunci</span>
              <input
                type="text"
                value={formMetrics}
                onChange={(e) => setFormMetrics(e.target.value)}
                placeholder="δ = 7.028 cm, DCR = 0.72"
                className={cn(inputClass, "font-mono")}
              />
            </label>
          </div>
        </div>
      </div>

      {statusBanner ? (
        <div
          role="status"
          className={cn(
            "flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-xs",
            statusBanner.tone === "success"
              ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
              : "border-rose-400/40 bg-rose-500/15 text-rose-200",
          )}
        >
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2Icon className="size-3.5 shrink-0" aria-hidden="true" />
            {statusBanner.text}
          </span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            aria-label="Tutup notifikasi"
            className="text-current opacity-75 hover:opacity-100"
          >
            <XIcon className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Interactive Side-by-Side Comparison Stage */}
      {compareMode && compareLeft && compareRight ? (
        <div className={cn(glassPanelClass, "space-y-4 border-emerald-400/35 p-4")}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/15 pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                MODE KOMPARASI BERDAMPINGAN (PRESENTASI DOSEN)
              </p>
              <h3 className="text-sm font-bold text-slate-100">
                Bandingkan Screenshot SAP2000 vs Excel Manual vs erzysh-IBDS
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setCompareMode(false)}
              className="h-7 text-xs text-slate-300 hover:text-white"
            >
              <XIcon className="size-3.5" aria-hidden="true" />
              <span>Tutup Komparasi</span>
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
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
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/15 bg-[#091426] p-2.5">
                  <span className="font-mono text-[10px] font-bold text-cyan-300 uppercase">
                    {slotLabel}
                  </span>
                  <select
                    value={selected.id}
                    onChange={(e) => onChange(e.target.value)}
                    className="max-w-[260px] rounded border border-cyan-500/25 bg-[#050b16] px-2 py-1 text-[11px] text-slate-100"
                  >
                    {allItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        [{SOURCE_META[item.source].label}] {item.title.slice(0, 42)}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxItem(selected)}
                  className="group relative aspect-video w-full overflow-hidden bg-[#030712]"
                >
                  {selected.dataUrl ? (
                    <img
                      src={selected.dataUrl}
                      alt={selected.title}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : null}
                  <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded bg-[#050a14]/85 px-2 py-0.5 font-mono text-[9px] text-cyan-200 opacity-0 transition-opacity group-hover:opacity-100">
                    <Maximize2Icon className="size-3" aria-hidden="true" />
                    Perbesar
                  </span>
                </button>
                <div className="space-y-1 border-t border-cyan-500/15 p-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-mono text-[9px]",
                        SOURCE_META[selected.source].badgeClass,
                      )}
                    >
                      {SOURCE_META[selected.source].label}
                    </Badge>
                    <span className="font-mono text-[10px] text-slate-400">{selected.caseRef}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-100">{selected.title}</p>
                  <p className="font-mono text-[10px] text-emerald-300">
                    {selected.metricsSummary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ["all", `Semua (${allItems.length})`],
              ["user", `Upload Mandiri (${userItems.length})`],
              ["sap2000", "SAP2000"],
              ["excel", "Excel Manual"],
              ["ibds", "IBDS"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveFilter(key)}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none",
                activeFilter === key
                  ? "border-cyan-400/65 bg-cyan-500/20 text-cyan-100"
                  : "border-cyan-500/15 bg-[#071122] text-slate-400 hover:border-cyan-500/35 hover:text-slate-200",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {userItems.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void handleClearAllUserItems()}
            className="no-print h-7 px-2 font-mono text-[10px] text-rose-300 hover:bg-rose-500/10 hover:text-rose-200"
          >
            <Trash2Icon className="size-3" aria-hidden="true" />
            <span>Hapus Semua Upload Mandiri</span>
          </Button>
        ) : null}
      </div>

      {/* Gallery Grid: Pre-loaded Civec UNJ + User Uploads */}
      {filteredItems.length === 0 ? (
        <div
          className={cn(
            glassPanelClass,
            "flex flex-col items-center justify-center gap-2 py-10 text-center",
          )}
        >
          <p className="text-sm font-semibold text-slate-200">
            Belum ada screenshot pada kategori ini
          </p>
          <p className="max-w-md text-xs text-slate-400">
            Tekan <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono">Ctrl+V</kbd> atau
            klik &ldquo;Pilih File Gambar&rdquo; di atas untuk menambahkan hasil validasi SAP2000
            atau Excel Anda.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const sourceStyle = SOURCE_META[item.source];
            const isSelectedCompare =
              compareMode && (item.id === compareLeftId || item.id === compareRightId);
            return (
              <article
                key={item.id}
                className={cn(
                  glassPanelClass,
                  "flex flex-col justify-between overflow-hidden transition-all",
                  isSelectedCompare
                    ? "border-emerald-400/60 ring-1 ring-emerald-400/40"
                    : "border-cyan-500/20 hover:border-cyan-400/45",
                )}
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="group relative block aspect-video w-full overflow-hidden bg-[#030712]"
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
                    <div className="absolute inset-x-2 top-2 flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          "rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold backdrop-blur-md",
                          sourceStyle.badgeClass,
                        )}
                      >
                        {sourceStyle.label}
                      </span>
                      <span className="rounded border border-slate-700/80 bg-[#050a14]/85 px-1.5 py-0.5 font-mono text-[9px] text-slate-200">
                        {item.isSeed ? "CIVEC UNJ" : "MANDIRI"}
                      </span>
                    </div>
                  </button>

                  <div className="space-y-1.5 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-slate-400">
                      <span>{item.caseRef}</span>
                      <span>{CATEGORY_LABELS[item.category]}</span>
                    </div>
                    <h3 className="line-clamp-2 text-xs font-bold text-slate-100">{item.title}</h3>
                    <p className="rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 font-mono text-[10px] text-emerald-200">
                      {item.metricsSummary}
                    </p>
                  </div>
                </div>

                <div className="no-print flex flex-wrap items-center justify-between gap-1 border-t border-cyan-500/15 bg-[#060f1e]/80 px-3 py-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setCompareMode(true);
                        setCompareLeftId(item.id);
                      }}
                      className="rounded border border-cyan-500/20 bg-[#050b16] px-2 py-0.5 font-mono text-[9px] text-cyan-200 hover:border-cyan-400/50"
                      title="Jadikan panel kiri di mode Bandingkan"
                    >
                      Kiri
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCompareMode(true);
                        setCompareRightId(item.id);
                      }}
                      className="rounded border border-cyan-500/20 bg-[#050b16] px-2 py-0.5 font-mono text-[9px] text-emerald-200 hover:border-emerald-400/50"
                      title="Jadikan panel kanan di mode Bandingkan"
                    >
                      Kanan
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleCopySnippet(item)}
                      className="inline-flex items-center gap-1 rounded border border-violet-400/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[9px] text-violet-200 hover:bg-violet-500/20"
                      title="Salin snippet TypeScript untuk commit permanen ke repo"
                    >
                      {copiedId === item.id ? (
                        <>
                          <CheckIcon className="size-2.5 text-emerald-300" aria-hidden="true" />
                          <span>Disalin</span>
                        </>
                      ) : (
                        <>
                          <Code2Icon className="size-2.5" aria-hidden="true" />
                          <span>TS</span>
                        </>
                      )}
                    </button>
                    {!item.isSeed ? (
                      <button
                        type="button"
                        onClick={() => void handleDeleteUserItem(item.id)}
                        aria-label={`Hapus bukti ${item.title}`}
                        className="rounded p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2Icon className="size-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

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
                  {lightboxItem.caseRef} · {lightboxItem.metricsSummary} · {lightboxItem.width}×
                  {lightboxItem.height}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="inline-flex items-center gap-1 rounded-md border border-cyan-500/20 bg-[#050b16] px-1.5 py-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 px-1.5 text-slate-300"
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
                    className="h-6 px-1.5 text-slate-300"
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
                  className="h-8 px-2 text-slate-300 hover:bg-slate-800 hover:text-white"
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
                className="h-7 border-violet-400/35 bg-violet-500/15 text-[11px] text-violet-200"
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
