import type {
  IndependentEvidenceCategory,
  IndependentEvidenceItem,
  IndependentEvidenceSource,
} from "@/types/presentation-types";

export const EVIDENCE_IDB_NAME = "ibds-presentation-evidence-v1";
export const EVIDENCE_IDB_STORE = "evidence_items";
export const EVIDENCE_IDB_VERSION = 1;
export const EVIDENCE_FALLBACK_STORAGE_KEY = "ibds:presentation-evidence-fallback-v1";
export const EVIDENCE_BUNDLE_SCHEMA = "ibds-evidence-studio-v1";

const VALID_SOURCES: ReadonlySet<IndependentEvidenceSource> = new Set(["sap2000", "excel", "ibds"]);

const VALID_CATEGORIES: ReadonlySet<IndependentEvidenceCategory> = new Set([
  "DEFLECTION_MECHANICS",
  "SHEAR_MOMENT_DIAGRAM",
  "STEEL_SNI_1729",
  "CONCRETE_SNI_2847",
  "SECTION_GEOMETRY",
  "BRIDGE_3D",
  "GENERAL",
]);

let idSequence = 0;
const memoryFallbackStore = new Map<string, IndependentEvidenceItem>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isValidEvidenceItem(value: unknown): value is IndependentEvidenceItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    typeof value.title === "string" &&
    typeof value.source === "string" &&
    VALID_SOURCES.has(value.source as IndependentEvidenceSource) &&
    typeof value.category === "string" &&
    VALID_CATEGORIES.has(value.category as IndependentEvidenceCategory) &&
    typeof value.caseRef === "string" &&
    typeof value.notes === "string" &&
    typeof value.metricsSummary === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.width === "number" &&
    Number.isFinite(value.width) &&
    typeof value.height === "number" &&
    Number.isFinite(value.height) &&
    typeof value.mimeType === "string" &&
    typeof value.sizeBytes === "number" &&
    Number.isFinite(value.sizeBytes)
  );
}

export function createEvidenceItemId(prefix = "ev"): string {
  idSequence += 1;
  const ts = Date.now().toString(36);
  const seq = idSequence.toString(36);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${ts}-${seq}-${rand}`;
}

export function isEvidenceIdbSupported(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

function sortByCreatedAtDesc(items: IndependentEvidenceItem[]): IndependentEvidenceItem[] {
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function readLocalStorageFallback(): IndependentEvidenceItem[] {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(EVIDENCE_FALLBACK_STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(isValidEvidenceItem);
          for (const item of valid) {
            memoryFallbackStore.set(item.id, item);
          }
        }
      }
    } catch {
      // Ignore storage access errors in restricted/private mode
    }
  }
  return sortByCreatedAtDesc(Array.from(memoryFallbackStore.values()));
}

function writeLocalStorageFallback(): void {
  if (typeof window === "undefined") return;
  try {
    const items = Array.from(memoryFallbackStore.values());
    window.localStorage.setItem(EVIDENCE_FALLBACK_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Keep memory store active even if localStorage quota is exceeded
  }
}

export function mapEvidenceErrorToFriendlyMessage(err: unknown): string {
  const name = err instanceof Error ? err.name : "";
  const message = err instanceof Error ? err.message : "";
  const combined = `${name} ${message}`.toLowerCase();

  if (
    combined.includes("quota") ||
    combined.includes("storage") ||
    combined.includes("penuh") ||
    combined.includes("disk")
  ) {
    return "Penyimpanan browser penuh — ekspor cadangan atau hapus sebagian gambar lama.";
  }

  if (combined.includes("json") || combined.includes("syntax") || combined.includes("pars")) {
    return "File tidak cocok. Pilih file cadangan (.json) dari IBDS.";
  }

  if (
    combined.includes("canvas") ||
    combined.includes("bitmap") ||
    combined.includes("image") ||
    combined.includes("gambar") ||
    combined.includes("format")
  ) {
    return "Gambar tidak dapat diproses. Pastikan file berformat PNG, JPG, atau WebP yang valid.";
  }

  if (combined.includes("indexeddb") || combined.includes("database") || combined.includes("idb")) {
    return "Penyimpanan browser sedang terbatas — ekspor cadangan JSON agar gambar tetap aman.";
  }

  return "Tidak dapat memproses gambar saat ini. Silakan coba lagi atau pilih file lain.";
}

function openEvidenceDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isEvidenceIdbSupported()) {
      reject(new Error("Penyimpanan gambar browser sedang tidak tersedia."));
      return;
    }

    const request = window.indexedDB.open(EVIDENCE_IDB_NAME, EVIDENCE_IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(EVIDENCE_IDB_STORE)) {
        db.createObjectStore(EVIDENCE_IDB_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        request.error ??
          new Error("Penyimpanan browser tidak dapat dibuka. Coba muat ulang halaman."),
      );
  });
}

export async function listEvidenceItems(): Promise<IndependentEvidenceItem[]> {
  if (!isEvidenceIdbSupported()) {
    return readLocalStorageFallback();
  }

  try {
    const db = await openEvidenceDatabase();
    return await new Promise<IndependentEvidenceItem[]>((resolve, reject) => {
      const tx = db.transaction(EVIDENCE_IDB_STORE, "readonly");
      const store = tx.objectStore(EVIDENCE_IDB_STORE);
      const request = store.getAll();
      request.onsuccess = () => {
        const rawList: unknown = request.result;
        const items = Array.isArray(rawList) ? rawList.filter(isValidEvidenceItem) : [];
        db.close();
        resolve(sortByCreatedAtDesc(items));
      };
      request.onerror = () => {
        db.close();
        reject(request.error ?? new Error("Gagal memuat daftar gambar dari penyimpanan browser."));
      };
    });
  } catch {
    return readLocalStorageFallback();
  }
}

export async function saveEvidenceItem(
  item: IndependentEvidenceItem,
): Promise<IndependentEvidenceItem> {
  const normalized: IndependentEvidenceItem = {
    ...item,
    id: item.id.trim() || createEvidenceItemId(item.source),
    createdAt: item.createdAt || new Date().toISOString(),
    isSeed: false,
  };

  if (!isEvidenceIdbSupported()) {
    memoryFallbackStore.set(normalized.id, normalized);
    writeLocalStorageFallback();
    return normalized;
  }

  try {
    const db = await openEvidenceDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(EVIDENCE_IDB_STORE, "readwrite");
      const store = tx.objectStore(EVIDENCE_IDB_STORE);
      store.put(normalized);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error("Gagal menyimpan gambar ke penyimpanan browser."));
      };
    });
    return normalized;
  } catch {
    memoryFallbackStore.set(normalized.id, normalized);
    writeLocalStorageFallback();
    return normalized;
  }
}

export async function deleteEvidenceItem(id: string): Promise<void> {
  memoryFallbackStore.delete(id);

  if (!isEvidenceIdbSupported()) {
    writeLocalStorageFallback();
    return;
  }

  try {
    const db = await openEvidenceDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(EVIDENCE_IDB_STORE, "readwrite");
      const store = tx.objectStore(EVIDENCE_IDB_STORE);
      store.delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error("Gagal menghapus gambar dari penyimpanan browser."));
      };
    });
  } catch {
    writeLocalStorageFallback();
  }
}

export async function clearUserEvidenceItems(): Promise<void> {
  memoryFallbackStore.clear();
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(EVIDENCE_FALLBACK_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  }

  if (!isEvidenceIdbSupported()) {
    return;
  }

  try {
    const db = await openEvidenceDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(EVIDENCE_IDB_STORE, "readwrite");
      const store = tx.objectStore(EVIDENCE_IDB_STORE);
      store.clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error("Gagal membersihkan daftar gambar dari penyimpanan browser."));
      };
    });
  } catch {
    // Already cleared fallback store
  }
}

export function exportEvidenceBundleToJson(items: readonly IndependentEvidenceItem[]): string {
  return JSON.stringify(
    {
      schema: EVIDENCE_BUNDLE_SCHEMA,
      exportedAt: new Date().toISOString(),
      items,
    },
    null,
    2,
  );
}

export function parseEvidenceBundleFromJson(rawJson: string): {
  readonly items: IndependentEvidenceItem[];
  readonly error?: string;
} {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    const candidateList: unknown = Array.isArray(parsed)
      ? parsed
      : isRecord(parsed) && Array.isArray(parsed.items)
        ? parsed.items
        : null;

    if (!Array.isArray(candidateList)) {
      return {
        items: [],
        error: "File tidak cocok. Pilih file cadangan (.json) dari IBDS.",
      };
    }

    const validItems = candidateList.filter(isValidEvidenceItem).map((item) => ({
      ...item,
      isSeed: false,
    }));

    if (validItems.length === 0) {
      return {
        items: [],
        error: "File cadangan tidak berisi gambar bukti yang lengkap.",
      };
    }

    return { items: validItems };
  } catch {
    return {
      items: [],
      error: "File tidak cocok. Pilih file cadangan (.json) dari IBDS.",
    };
  }
}

export function generateEvidenceTsSnippet(item: IndependentEvidenceItem): string {
  const safeSlug = item.id.replace(/[^a-zA-Z0-9-_]/g, "-").toLowerCase();
  const sanitized: IndependentEvidenceItem = {
    ...item,
    isSeed: true,
    dataUrl:
      item.dataUrl && item.dataUrl.startsWith("data:")
        ? `/presentation/validation/uploads/${safeSlug}.png`
        : item.dataUrl,
  };

  return `// Tempel ke CIVEC_SEED_EVIDENCE_ITEMS di src/data/presentation/civec-case-study.ts\n${JSON.stringify(sanitized, null, 2)},`;
}

export function estimateDataUrlByteSize(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) return new TextEncoder().encode(dataUrl).length;
  const base64Body = dataUrl.slice(commaIdx + 1);
  const padding = base64Body.endsWith("==") ? 2 : base64Body.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor((base64Body.length * 3) / 4) - padding);
}

export interface CompressedImageResult {
  readonly dataUrl: string;
  readonly width: number;
  readonly height: number;
  readonly mimeType: string;
  readonly sizeBytes: number;
}

function encodeCanvasToDataUrl(
  canvas: HTMLCanvasElement,
  quality: number,
): { readonly dataUrl: string; readonly mimeType: string } {
  const webpUrl = canvas.toDataURL("image/webp", quality);
  if (webpUrl.startsWith("data:image/webp")) {
    return { dataUrl: webpUrl, mimeType: "image/webp" };
  }
  return {
    dataUrl: canvas.toDataURL("image/jpeg", quality),
    mimeType: "image/jpeg",
  };
}

function computeTargetDimensions(
  srcWidth: number,
  srcHeight: number,
  maxDim: number,
): { readonly width: number; readonly height: number } {
  const longestEdge = Math.max(srcWidth, srcHeight);
  if (longestEdge <= maxDim || longestEdge <= 0) {
    return { width: Math.max(1, srcWidth), height: Math.max(1, srcHeight) };
  }
  const scale = maxDim / longestEdge;
  return {
    width: Math.max(1, Math.round(srcWidth * scale)),
    height: Math.max(1, Math.round(srcHeight * scale)),
  };
}

export async function compressImageFileToDataUrl(
  file: File | Blob,
  maxDim = 1600,
  quality = 0.85,
): Promise<CompressedImageResult> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    throw new Error("Pengolahan gambar hanya tersedia langsung di browser.");
  }

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      try {
        const dims = computeTargetDimensions(bitmap.width, bitmap.height, maxDim);
        const canvas = document.createElement("canvas");
        canvas.width = dims.width;
        canvas.height = dims.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          throw new Error("Gambar tidak dapat diproses di peramban ini.");
        }
        ctx.drawImage(bitmap, 0, 0, dims.width, dims.height);
        const encoded = encodeCanvasToDataUrl(canvas, quality);
        return {
          dataUrl: encoded.dataUrl,
          width: dims.width,
          height: dims.height,
          mimeType: encoded.mimeType,
          sizeBytes: estimateDataUrlByteSize(encoded.dataUrl),
        };
      } finally {
        bitmap.close();
      }
    } catch {
      // Fall through to FileReader + Image fallback below
    }
  }

  return new Promise<CompressedImageResult>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () =>
      reject(new Error("Gambar tidak dapat dibaca. Coba pilih file PNG, JPG, atau WebP lain."));
    reader.onload = () => {
      const rawUrl = typeof reader.result === "string" ? reader.result : "";
      if (!rawUrl) {
        reject(new Error("File gambar kosong. Silakan pilih file gambar lain."));
        return;
      }

      const img = new Image();
      img.onerror = () =>
        reject(new Error("Format gambar tidak didukung. Gunakan PNG, JPG, atau WebP."));
      img.onload = () => {
        const dims = computeTargetDimensions(img.width, img.height, maxDim);
        const canvas = document.createElement("canvas");
        canvas.width = dims.width;
        canvas.height = dims.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({
            dataUrl: rawUrl,
            width: img.width,
            height: img.height,
            mimeType: file.type || "image/png",
            sizeBytes: estimateDataUrlByteSize(rawUrl),
          });
          return;
        }

        ctx.drawImage(img, 0, 0, dims.width, dims.height);
        const encoded = encodeCanvasToDataUrl(canvas, quality);
        resolve({
          dataUrl: encoded.dataUrl,
          width: dims.width,
          height: dims.height,
          mimeType: encoded.mimeType,
          sizeBytes: estimateDataUrlByteSize(encoded.dataUrl),
        });
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}
