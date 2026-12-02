import type { PersonaItem } from "@/types/presentation-types";

export const TARGET_PERSONAS: readonly PersonaItem[] = [
  {
    id: "student",
    role: "Mahasiswa Teknik Sipil & Tim Lomba Jembatan",
    tag: "COMPETITION & ACADEMIC",
    accentClass: "text-cyan-300 border-cyan-400/30 bg-cyan-500/10",
    painPoints:
      "Iterasi sizing profil baja IWF/BOX (termasuk pelat las custom BOX jembatan pelengkung) lambat di Excel manual dan rawan salah konversi satuan saat mengejar tenggat lomba seperti BDC CIVEC UNJ.",
    workflow:
      "Menguji beban gelagar di Mode A, mengoptimasi profil Custom BOX/IWF di Mode B dari gaya dalam SAP2000, lalu menuntaskan 9 misi IBDS Engineer Quest.",
    recommendedMode: "Mode A & B · SNI 1729:2020 + Custom BOX",
    ctaLabel: "Mulai Quest 9 Misi",
    ctaHref: "/simulator?tutorial=1",
  },
  {
    id: "lecturer",
    role: "Dosen & Penguji Akademik",
    tag: "TEACHING & EVALUATION",
    accentClass: "text-sky-300 border-sky-400/30 bg-sky-500/10",
    painPoints:
      "Software struktur komersial berat disiapkan di kelas, sementara presentasi proyek membutuhkan bukti validasi 3-arah yang transparan antara rumus SNI, SAP2000, dan Excel.",
    workflow:
      "Menjalankan Live Mini-Sandbox langsung di proyektor, memverifikasi galat 0,00% studi kasus Civec UNJ, dan menavigasi Mode Slide Deck dengan keyboard atau suara.",
    recommendedMode: "Desktop Workstation · Deck Mode & Live Sandbox",
    ctaLabel: "Buka Mode Slide",
    ctaHref: "/presentation?view=deck&slide=1",
  },
  {
    id: "engineer",
    role: "Junior / Structural Steel Engineer",
    tag: "PRELIMINARY SIZING",
    accentClass: "text-emerald-300 border-emerald-400/30 bg-emerald-500/10",
    painPoints:
      "Butuh pengecekan cepat kapasitas elemen baja (lentur LTB, geser, interaksi biaksial H1, torsi H3) dari tabel gaya dalam SAP2000 sebelum iterasi ulang model global.",
    workflow:
      "Memasukkan Pu, Mux, Muy, Tu, Vu langsung di Mode B (Desktop atau Android Companion PWA) untuk menemukan profil efisien DCR 90–100% dalam milidetik, lalu ekspor .s2k.",
    recommendedMode: "Mode B · Android Companion PWA",
    ctaLabel: "Buka Mode B SNI",
    ctaHref: "/simulator?mode=MODE_B_DIRECT_INTERNAL_FORCES",
  },
  {
    id: "drafter",
    role: "BIM / CAD Drafter",
    tag: "DETAILING",
    accentClass: "text-violet-300 border-violet-400/30 bg-violet-500/10",
    painPoints:
      "Sering harus menggambar ulang penampang profil baja IWF/BOX atau detail elemen hasil hitungan statis ke AutoCAD maupun Revit secara manual.",
    workflow:
      "Mengunduh langsung .dxf 4-layer standar AC1009, skrip .lsp AutoLISP, model BIM .ifc (IFC4), atau mencoba format lanjutan BETA (.txt Revit, .iom.xml, .step).",
    recommendedMode: "Export Modal · AutoCAD DXF, SAP2000 .s2k & IFC4",
    ctaLabel: "Coba Alur Ekspor",
    ctaHref: "/simulator?tutorial=8",
  },
  {
    id: "developer",
    role: "Peneliti & Developer Rekayasa",
    tag: "OPEN SOURCE MIT",
    accentClass: "text-amber-300 border-amber-400/30 bg-amber-500/10",
    painPoints:
      "Mencari referensi nyata penerapan Rust WASM zero-copy, WebGL2 murni di simulator, serta Bun compile-time macros untuk komputasi rekayasa sipil di browser.",
    workflow:
      "Menelusuri kode sumber berlisensi MIT, menjalankan 400+ unit test + 5 Cargo tests, atau berkontribusi pada modul BETA (Beton SNI 2847 & solver Truss/Bab E).",
    recommendedMode: "GitHub Open Source (MIT) · crates/ & src/core/",
    ctaLabel: "Lihat Repositori",
    ctaHref: "https://github.com/Rilaptra/erzysh-IBDS",
    isExternal: true,
  },
];
