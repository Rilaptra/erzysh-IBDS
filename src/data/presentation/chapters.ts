import type { PresentationChapterId, PresentationChapterMeta } from "@/types/presentation-types";

export const PRESENTATION_CHAPTERS: readonly PresentationChapterMeta[] = [
  {
    id: "slide-01-hero",
    slideNumber: 1,
    code: "01",
    title: "Interactive 3D Beam & Steel Simulator",
    shortTitle: "Pembuka & 3D",
    subtitle:
      "Simulasi real-time mekanika balok Rust WASM, optimasi profil baja SNI 1729:2020, dan Studi Kasus Jembatan Pelengkung Baja (L = 100 m, f = 20 m)",
    focusBadge: "PEMBUKA · STRUKTUR BAJA",
    maturityStatus: "validated",
  },
  {
    id: "slide-02-scope-morph",
    slideNumber: 2,
    code: "02",
    title: "Cakupan & Batasan Aplikasi",
    shortTitle: "Cakupan & Batasan",
    subtitle:
      "Pemetaan tegas antara cakupan tervalidasi (Baja SNI 1729:2020, Rust WASM, Custom BOX r = 0) dan batasan modul BETA (Beton SNI 2847:2019, Rangka/Truss, Ekspor Lanjutan)",
    focusBadge: "CAKUPAN & BATASAN",
    maturityStatus: "validated",
  },
  {
    id: "slide-03-live-demo",
    slideNumber: 3,
    code: "03",
    title: "Demonstrasi Mini Interaktif",
    shortTitle: "Demo Interaktif",
    subtitle:
      "Eksekusi langsung Rust WASM Euler-Bernoulli 256 stasiun & Optimizer Baja SNI 1729:2020 di browser dengan preset gelagar studi kasus dan benchmark analitik",
    focusBadge: "LIVE RUST WASM SOLVER",
    maturityStatus: "validated",
  },
  {
    id: "slide-04-validation",
    slideNumber: 4,
    code: "04",
    title: "Validasi 3-Arah & Bukti Mandiri",
    shortTitle: "Validasi & Bukti",
    subtitle:
      "Komparasi numerik terukur erzysh-IBDS × CSI SAP2000 v22.2.0 × Excel Manual pada Studi Kasus Jembatan Pelengkung Baja (L = 100 m, f = 20 m) dilengkapi galeri bukti mandiri",
    focusBadge: "IBDS × SAP2000 × EXCEL",
    maturityStatus: "validated",
  },
  {
    id: "slide-05-closing-demo",
    slideNumber: 5,
    code: "05",
    title: "Penutup, Identitas & Live Demo",
    shortTitle: "Penutup & Demo",
    subtitle:
      "Identitas platform open-source MIT erzysh-IBDS, kanal masukan terstruktur GitHub Issues, dan transisi langsung menuju demonstrasi aplikasi utama",
    focusBadge: "PENUTUP · LIVE DEMO",
    maturityStatus: "validated",
  },
];

export const TOTAL_PRESENTATION_SLIDES = PRESENTATION_CHAPTERS.length;

export function getChapterBySlideNumber(slideNumber: number): PresentationChapterMeta {
  const clamped = Math.min(Math.max(Math.trunc(slideNumber), 1), TOTAL_PRESENTATION_SLIDES);
  const found = PRESENTATION_CHAPTERS[clamped - 1];
  return found ?? PRESENTATION_CHAPTERS[0]!;
}

export function getChapterById(id: PresentationChapterId): PresentationChapterMeta {
  const found = PRESENTATION_CHAPTERS.find((chapter) => chapter.id === id);
  return found ?? PRESENTATION_CHAPTERS[0]!;
}
