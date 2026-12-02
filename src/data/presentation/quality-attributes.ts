import type { QualityAttributeItem } from "@/types/presentation-types";

export const QUALITY_ATTRIBUTES: readonly QualityAttributeItem[] = [
  {
    key: "sustainability",
    title: "Sustainability",
    tagline: "Hemat energi, komputasi 100% lokal di klien, ramah laptop RAM terbatas",
    summary:
      "Seluruh kalkulasi mekanika & render simulator 3D berjalan lokal melalui biner Rust WASM 104,6 KB dan WebGL2 murni tanpa server komputasi berbayar; aset 3D presentasi hanya dimuat malas di desktop.",
    maturityScore: 95,
    evidencePoints: [
      {
        label: "Zero-Server Structural Compute",
        detail:
          "Biner WASM 104,6 KB dengan SolverWorkspace pra-alokasi (65.536 float) tanpa lonjakan GC.",
        fileRef: "crates/mechanics-3d-wasm/src/lib.rs",
      },
      {
        label: "Thermal & Mobile Adaptive Gating",
        detail:
          "Hand tracking dibatasi Eco-Mode 15–16 FPS (<45°C) dan perangkat mobile otomatis memakai mode ringkas 2D SVG.",
        fileRef: "src/config/platform-capabilities.ts",
      },
      {
        label: "Zero Heavy Cloud SDK Bloat",
        detail:
          "Penandatanganan JWT GA4 memakai Web Crypto native crypto.subtle tanpa Google Cloud SDK.",
        fileRef: "src/app/api/analytics/visitors/route.ts",
      },
    ],
  },
  {
    key: "scalability",
    title: "Scalability",
    tagline: "Biaya CPU server O(1), pencarian katalog O(log N) & guard kombinatorial",
    summary:
      "Lonjakan pengguna simultan tidak membebani CPU server karena solver berjalan di browser klien, katalog baja diurutkan saat build-time, dan bukti validasi lokal tersimpan di IndexedDB tanpa batas 4 MB localStorage.",
    maturityScore: 93,
    evidencePoints: [
      {
        label: "Compile-Time Macro Pre-Sorting",
        detail: "Properti 90 IWF & 23 BOX dihitung dan diurutkan berdasarkan Zx saat build-time.",
        fileRef: "src/macros/precompute-steel-catalog.macro.ts",
      },
      {
        label: "Combinatorial Guard (2.500 Custom BOX)",
        detail: "Generator Custom Parametric BOX dibatasi aman hingga maksimal 2.500 kombinasi.",
        fileRef: "src/core/steel/steel-section-optimizer.ts",
      },
      {
        label: "IndexedDB Evidence & Multi-Key Failover",
        detail:
          "Penyimpanan screenshot bukti terkompresi di IndexedDB + rotasi multi-key Gemini & ISR cache 1 jam.",
        fileRef: "src/lib/presentation/evidence-idb.ts",
      },
    ],
  },
  {
    key: "modularity",
    title: "Modularity",
    tagline: "Arsitektur berlapis murni dengan isolasi tegas Core vs BETA vs UI",
    summary:
      "Engine Rust WASM, evaluator baja SNI 1729 (tervalidasi), modul beton SNI 2847 (BETA), exporter CAD/BIM, dan UI presentasi dipisahkan dalam batas modul independen yang dapat diuji secara terisolasi.",
    maturityScore: 96,
    evidencePoints: [
      {
        label: "6 Submodul Rust Terpisah",
        detail:
          "supports, diagrams, deflection, extrude_3d, rebar_cage_3d, dan lib.rs terisolasi rapi.",
        fileRef: "crates/mechanics-3d-wasm/src/",
      },
      {
        label: "Pure Structural Engines (Client-Safe)",
        detail:
          "Modul baja SNI 1729 & beton BETA berdiri sebagai pure functions yang langsung dipakai Live Sandbox presentasi.",
        fileRef: "src/core/steel/ & src/core/concrete/",
      },
      {
        label: "Pluggable CAD/BIM Exporters",
        detail:
          "5 modul generator format industri independen siap ditambah format baru tanpa mengubah solver.",
        fileRef: "src/core/exporters/",
      },
    ],
  },
  {
    key: "flexibility",
    title: "Flexibility",
    tagline: "Adaptif lintas paradigma beban, sistem koordinat, perangkat, & mode presentasi",
    summary:
      "Mendukung Mode A & Mode B, IWF/BOX/Custom BOX, 9 orientasi tumpuan, Z-Up/Y-Up/CustomXYZ, mode Scroll & Slide Deck presentasi, PWA Desktop/Android, serta fallback offline penuh.",
    maturityScore: 96,
    evidencePoints: [
      {
        label: "Dual-Paradigm & Dynamic XYZ",
        detail:
          "Pindah mulus antara Z-Up (SAP2000/Revit) dan Y-Up (SolidWorks/WebGL) secara real-time.",
        fileRef: "src/core/mechanics/wasm-mechanics-bridge.ts",
      },
      {
        label: "Dual Presentation Mode & Adaptive Device",
        detail:
          "Desktop menikmati Mode Scroll + Slide Deck + 3D Arch; mobile (<1024px) otomatis tampil ringkas 60 FPS.",
        fileRef: "src/components/presentation/PresentationShell.tsx",
      },
      {
        label: "Graceful Offline Resilience",
        detail:
          "Fallback deterministik lokal untuk AI Ucuy, intent suara, bukti validasi IndexedDB, dan GitHub embed.",
        fileRef: "src/lib/github/repo-snapshot.ts",
      },
    ],
  },
  {
    key: "simplicity",
    title: "Simplicity",
    tagline: "Sederhana bagi pengguna akhir sekaligus transparan — tanpa mengorbankan presisi SNI",
    summary:
      "Tanpa instalasi, langsung jalan di browser/PWA dengan 9 misi IBDS Engineer Quest, pemisahan jelas fitur Tervalidasi vs BETA, simulator WebGL2 bebas dependency berat, dan 1 perintah kerja Bun.",
    maturityScore: 98,
    isHighlighted: true,
    evidencePoints: [
      {
        label: "Zero-Install & Guided UX",
        detail:
          "Langsung aktif di browser dengan preset studi kasus Civec UNJ, 9 misi Quest, & ekspor 1-klik.",
        fileRef: "src/config/tutorial-steps-config.ts",
      },
      {
        label: "Lean Core & Route-Scoped Visuals",
        detail:
          "Simulator utama memakai WebGL2 murni; Three.js & Chart.js dimuat malas khusus di rute /presentation desktop.",
        fileRef: "package.json",
      },
      {
        label: "Single-File UI Primitives & Unified CLI",
        detail:
          "Primitif UI terpadu di core.tsx serta alur kerja satu baris bun run dev / lint / data:validate.",
        fileRef: "src/components/ui/core.tsx",
      },
    ],
  },
  {
    key: "maintainability",
    title: "Maintainability",
    tagline: "Type-safety satuan fisika ketat + gerbang CI 7-tahap & 400+ pengujian otomatis",
    summary:
      "Perubahan kode diamankan oleh Branded Units TypeScript 5.9 strict, validator integritas kartu validasi & katalog SNI, sinkronisasi versi otomatis, dan CI Quality Gate.",
    maturityScore: 96,
    evidencePoints: [
      {
        label: "Compile-Time Physical Unit Safety",
        detail:
          "strict + noUncheckedIndexedAccess + Branded Units mencegah tertukarnya kNm dan Nmm.",
        fileRef: "src/types/branded-units.ts",
      },
      {
        label: "400+ Automated Tests + 5 Rust Tests",
        detail:
          "Pengujian paralel bun test mencakup analitik Euler-Bernoulli, SNI 1729, Civec UNJ, & IndexedDB/validasi.",
        fileRef: "tests/ & crates/mechanics-3d-wasm/src/lib.rs",
      },
      {
        label: "Automated Release & Data Validation Gate",
        detail:
          "scripts/verify.ts, scripts/data/validate-presentation-cards.ts, dan .github/workflows/ci-quality-gate.yml.",
        fileRef: "scripts/data/validate-presentation-cards.ts",
      },
    ],
  },
];
