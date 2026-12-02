import type { PresentationChapterId, PresentationChapterMeta } from "@/types/presentation-types";

export const PRESENTATION_CHAPTERS: readonly PresentationChapterMeta[] = [
  {
    id: "slide-01-hero",
    slideNumber: 1,
    code: "01",
    title: "Hero & 3D Jembatan Pelengkung Baja",
    shortTitle: "Hero & 3D Arch",
    subtitle:
      "erzysh-IBDS × Studi Kasus Jembatan Padmadhara (BDC CIVEC ODYSCE 2026 UNJ · Peringkat #1 Penyisihan)",
    focusBadge: "FOKUS UTAMA · JEMBATAN BAJA PELENGKUNG",
    maturityStatus: "validated",
  },
  {
    id: "slide-02-identity-scope",
    slideNumber: 2,
    code: "02",
    title: "Pengertian Aplikasi, Fitur Unggulan & Matriks Fokus vs BETA",
    shortTitle: "Identitas & Scope",
    subtitle:
      "Pemisahan tegas antara inti tervalidasi (Baja SNI 1729:2020 & Elemen Pelengkung Civec UNJ) dan modul BETA (Rangka/Truss, Beton SNI 2847:2019, Ekspor Lanjutan)",
    focusBadge: "VALIDATED CORE vs BETA",
    maturityStatus: "validated",
  },
  {
    id: "slide-03-purpose-workflow",
    slideNumber: 3,
    code: "03",
    title: "Fungsi, Tujuan & Alur Kerja Rekayasa End-to-End",
    shortTitle: "Fungsi & Alur",
    subtitle:
      "4 pilar tujuan rekayasa dan pipeline terintegrasi dari Input Beban → Rust WASM → SNI 1729:2020 → 3D/2D → CAD/SAP2000",
    focusBadge: "WORKFLOW END-TO-END",
    maturityStatus: "validated",
  },
  {
    id: "slide-04-live-demo",
    slideNumber: 4,
    code: "04",
    title: "Demonstrasi Interaktif Langsung (Live Mini-Sandbox)",
    shortTitle: "Live Sandbox",
    subtitle:
      "Eksekusi langsung Rust WASM Euler-Bernoulli & Optimizer Baja SNI 1729:2020 di browser dengan preset nyata Gelagar Jembatan Padmadhara",
    focusBadge: "LIVE RUST WASM SOLVER",
    maturityStatus: "validated",
  },
  {
    id: "slide-05-exact-calc",
    slideNumber: 5,
    code: "05",
    title: "Contoh Penggunaan Eksak & Penurunan Hitungan",
    shortTitle: "Hitungan Eksak",
    subtitle:
      "Penurunan bertahap berbasis KaTeX (Geometri Custom BOX, Gelagar Memanjang, Gelagar Melintang, & Interaksi SNI 1729:2020) pada Jembatan Padmadhara",
    focusBadge: "STUDI KASUS CIVEC UNJ",
    maturityStatus: "validated",
  },
  {
    id: "slide-06-validation-data",
    slideNumber: 6,
    code: "06",
    title: "Sumber Data, Validasi 3-Arah & Grafik Akurasi",
    shortTitle: "Validasi 3-Arah",
    subtitle:
      "Komparasi numerik langsung erzysh-IBDS × CSI SAP2000 v22.2.0 × Excel Manual Civec UNJ dengan visualisasi Chart.js dan jejak galat 0,00%",
    focusBadge: "IBDS × SAP2000 × EXCEL",
    maturityStatus: "validated",
  },
  {
    id: "slide-07-evidence-studio",
    slideNumber: 7,
    code: "07",
    title: "Ruang Mandiri Input & Galeri Bukti SAP2000 & Excel",
    shortTitle: "Evidence Studio",
    subtitle:
      "Workspace unggah drag-and-drop / Ctrl+V screenshot SAP2000, Excel, & IBDS tersimpan di IndexedDB dengan pembanding side-by-side dan lightbox zoom",
    focusBadge: "UPLOAD & COMPARE STUDIO",
    maturityStatus: "validated",
  },
  {
    id: "slide-08-process-updates",
    slideNumber: 8,
    code: "08",
    title: "Tahapan Pengembangan & Riwayat Update",
    shortTitle: "Proses & Update",
    subtitle:
      "Evolusi 6 fase dari Spec-First, Rust WASM, hingga v0.6.22 disertai riwayat rilis otomatis dari CHANGELOG.md",
    focusBadge: "EVOLUSI v0.1 → v0.6.22",
    maturityStatus: "validated",
  },
  {
    id: "slide-09-manual-tutorial",
    slideNumber: 9,
    code: "09",
    title: "Tutorial & Panduan Lengkap In-System",
    shortTitle: "Manual & Quest",
    subtitle:
      "9 misi interaktif IBDS Engineer Quest bersama AI Ucuy, kontrol multimodal, dan buku manual PDF 24-slide siap unduh",
    focusBadge: "9 MISI QUEST · PDF 24-SLIDE",
    maturityStatus: "validated",
  },
  {
    id: "slide-10-users-quality",
    slideNumber: 10,
    code: "10",
    title: "Target Pengguna & 6 Aspek Kualitas Sistem",
    shortTitle: "Persona & Kualitas",
    subtitle:
      "Pemetaan 5 persona pengguna beserta evaluasi Sustainability, Scalability, Modularity, Flexibility, Simplicity, dan Maintainability",
    focusBadge: "6 PILAR KUALITAS",
    maturityStatus: "validated",
  },
  {
    id: "slide-11-github-preview",
    slideNumber: 11,
    code: "11",
    title: "Pratinjau Repositori GitHub Interaktif",
    shortTitle: "GitHub Preview",
    subtitle:
      "Same-origin iframe embed /embed/github-repo dengan cache ISR 1 jam, fallback offline penuh, dan salin URL kloning 1-klik",
    focusBadge: "OPEN SOURCE MIT · IFRAME",
    maturityStatus: "validated",
  },
  {
    id: "slide-12-feedback-closing",
    slideNumber: 12,
    code: "12",
    title: "Kotak Masukan GitHub Issues & Penutup Evaluasi",
    shortTitle: "Masukan & Penutup",
    subtitle:
      "Panduan 4 langkah ramah non-GitHub, composer pre-filled GitHub Issue URL, dan ringkasan evaluasi untuk dosen penguji",
    focusBadge: "Q&A · GITHUB ISSUES",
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
