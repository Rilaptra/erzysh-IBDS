<div align="center">

<!-- HERO BANNER -->
<img src="public/webp/banner-wide-1200x288.webp" width="100%" alt="IBDS 3D Beam Simulator Banner" />

# 🏗️ Interactive 3D Beam Deflection & Structural Design Simulator

**Platform Rekayasa Struktur 3D/2D Interaktif untuk Simulasi Defleksi Balok & Optimasi Desain Penampang (Beton Bertulang SNI 2847:2019 & Baja Profil IWF/BOX SNI 1729:2020) dengan Multi-Format CAD/BIM/CAE Exporter**

_Dikembangkan oleh **Rizqi Lasheva Purnama Putra** — Dikendalikan secara real-time melalui gerakan tangan (MediaPipe Motion Capture), kursor, dan perintah suara AI di atas arsitektur **Next.js + Bun v1.4.4 + Rust WebAssembly (`wasm32-unknown-unknown`)** dengan dukungan **Adaptive PWA**._

<br />

<!-- ROW 1: LIVE DEPLOYMENT, RELEASE VERSION, AUTHOR, &amp; LICENSE -->
<p align="center">
<a href="https://erzysh-ibds.vercel.app">
<img src="https://img.shields.io/badge/%F0%9F%9A%80_LIVE_DEMO-ERZYSH--IBDS.VERCEL.APP-000000?style=for-the-badge&amp;logo=vercel&amp;logoColor=06B6D4" alt="Vercel Live Deployment" />
</a>
<a href="https://github.com/Rilaptra/erzysh-IBDS/releases">
<img src="https://img.shields.io/badge/RELEASE-v0.7.0--(WASM_v0.6.0)-8B5CF6?style=for-the-badge&amp;logo=github&amp;logoColor=white" alt="GitHub Release" />
</a>
<a href="https://erzysh-ibds.vercel.app">
<img src="https://img.shields.io/badge/AUTHOR-RIZQI_LASHEVA_(ERZY.SH)-06B6D4?style=for-the-badge&amp;logo=opsgenie&amp;logoColor=white" alt="Author Erzy.sh" />
</a>
<a href="./LICENSE">
<img src="https://img.shields.io/badge/LICENSE-MIT-10B981?style=for-the-badge&amp;logo=opensourceinitiative&amp;logoColor=white" alt="MIT License" />
</a>
</p>

<!-- ROW 2: CORE TECH STACK -->
<p align="center">
<img src="https://img.shields.io/badge/RUNTIME-BUN_v1.4.4_NATIVE-FBF0DF?style=flat-square&amp;logo=bun&amp;logoColor=000000" alt="Bun v1.4.4" />
<img src="https://img.shields.io/badge/3D_SOLVER-RUST_%2B_WEBASSEMBLY-DEA584?style=flat-square&amp;logo=rust&amp;logoColor=000000" alt="Rust WASM" />
<img src="https://img.shields.io/badge/FRAMEWORK-NEXT.JS_APP_ROUTER-0A0A0A?style=flat-square&amp;logo=nextdotjs&amp;logoColor=white" alt="Next.js" />
<img src="https://img.shields.io/badge/LANGUAGE-TYPESCRIPT_STRICT-3178C6?style=flat-square&amp;logo=typescript&amp;logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/PLATFORM-ADAPTIVE_PWA_(DESKTOP_%26_ANDROID)-2563EB?style=flat-square&amp;logo=pwa&amp;logoColor=white" alt="Adaptive PWA" />
</p>

<!-- ROW 3: CIVIL ENGINEERING &amp; CAD INTEROPERABILITY -->
<p align="center">
<img src="https://img.shields.io/badge/BETON-SNI_2847:2019-0D9488?style=flat-square&amp;logo=databricks&amp;logoColor=white" alt="SNI 2847:2019" />
<img src="https://img.shields.io/badge/BAJA-SNI_1729:2020_(IWF_%26_BOX)-10B981?style=flat-square&amp;logo=buffer&amp;logoColor=white" alt="SNI 1729:2020" />
<img src="https://img.shields.io/badge/VIEWPORT-3D_EXTRUDED_BEAM_%2B_2D_OVERLAY_(60_FPS)-F59E0B?style=flat-square&amp;logo=webgl&amp;logoColor=white" alt="3D WebGL Viewport" />
<img src="https://img.shields.io/badge/EXPORT-DXF_%7C_S2K_%7C_IFC4_%7C_IOM_%7C_STEP_%7C_STL-EC4899?style=flat-square&amp;logo=autodesk&amp;logoColor=white" alt="Multi-CAD Exporter" />
</p>

</div>

## 🌟 Ikhtisar Proyek (Overview)

> [!IMPORTANT]
> **Interactive 3D Beam Deflection & Structural Design Simulator (`IBDS/`)** adalah aplikasi rekayasa struktur masa depan berbasis web dan **Progressive Web App (PWA)** yang dirancang untuk mata kuliah **Aplikasi Komputer Teknik Sipil**. Aplikasi ini memadukan kecepatan komputasi **Rust WebAssembly (`wasm32-unknown-unknown`)** untuk menyimulasikan **lengkungan balok 3D tanpa distorsi penampang** dan **diagram gaya dalam 2D** pada **60–120 FPS**, dengan ketelitian algoritma optimasi penampang **Beton Bertulang (SNI 2847:2019)** serta **Baja Profil IWF & BOX (SNI 1729:2020)** di atas **Bun v1.4.4 Native Stack**.

> [!TIP]
> 🌐 **Akses Aplikasi & Portofolio:**
>
> - **Live Deployment (Vercel):** [https://erzysh-ibds.vercel.app](https://erzysh-ibds.vercel.app) _(Aktif & Siap Diakses)_
> - **Keynote Deck `/presentation` (5 Slide, Mode Scroll & Deck):** [https://erzysh-ibds.vercel.app/presentation](https://erzysh-ibds.vercel.app/presentation)
> - **Penjelajah Rilis `/changelog`:** [https://erzysh-ibds.vercel.app/changelog](https://erzysh-ibds.vercel.app/changelog)
> - **Buku Panduan Pengguna:** [USER_MANUAL.md](USER_MANUAL.md) · [docs/Panduan_01_IBDS.pdf](docs/Panduan_01_IBDS.pdf) (24 Slide, tersaji juga di `/presentation/manual/Panduan_01_IBDS.pdf`)
> - **Repositori GitHub:** [https://github.com/Rilaptra/erzysh-IBDS](https://github.com/Rilaptra/erzysh-IBDS)

## ✨ 9 Kapabilitas Rekayasa Utama

### `01` · Panggung Visual Hybrid: Balok 3D Ekstrusi + Tumpuan & Grafik 2D (`#0A0A0A` Theme)

Dirancang di atas kanvas gelap presisi tinggi (**Erzysh Dark Void `#0A0A0A`** dengan grid ortogonal `#1F2020` dan pendaran _radial glow_ Teal/Cyan):

- **Visualisasi Balok Baja 3D (IWF & BOX):** Menarik (_extrude_) geometri penampang IWF (lengkap dengan lengkungan _fillet_ $r$) atau BOX dari ujung A ke ujung B mengikuti garis elastis lendutan **tanpa distorsi bentuk penampang (_no cross-section distortion_)**, diwarnai dengan gradasi kontur bergaya **SAP2000**.
- **Visualisasi Balok Beton Bertulang 3D (2 Sub-Mode Interaktif):**
  1. **Mode Solid + Potongan Ujung (_Solid + End Cross-Section_):** Menampilkan balok beton persegi panjang 3D yang melengkung mengikuti lendutan, dengan gambar detail potongan tulangan pokok dan sengkang pada permukaan ujung A dan B.
  2. **Mode Wireframe Kerangka Tulangan (_X-Ray Rebar & Stirrup Cage_):** Menampilkan selubung beton secara transparan (`opacity: 0.18`) untuk memperlihatkan susunan batang tulangan memanjang 3D serta barisan cincin sengkang tertutup di sepanjang bentang sesuai jarak spasi $s$ hasil optimasi.
- **Simbol Tumpuan 2D & HUD Defleksi:** Simbol tumpuan **Jepit, Sendi, dan Rol** dirender dalam vektor **2D** tajam (`#94A3B8` stroke, `#334155` fill), dilengkapi **Colorbar Legend** vertikal di **sisi kanan layar** dan kartu **Lendutan Maksimum ($\Delta\_{\max} < 0$)** di **kiri bawah layar**.

### `02` · Dukungan 5 Kategori Tumpuan (8 Variasi Orientasi), Lendutan Negatif ($\Delta < 0$), & Sumbu Dinamis $X\text{-}Y\text{-}Z$

- **5 Kategori Tumpuan Lengkap:** Mendukung tumpuan statis tertentu maupun statis tak tentu melalui metode singularitas Macaulay dan integral kompatibilitas Mohr di Rust WASM:
  1. **Kantilever** (`Jepit–Bebas` & `Bebas–Jepit`)
  2. **Sendi–Rol** (`Sendi–Rol` & `Rol–Sendi`)
  3. **Jepit–Jepit** (`Fixed–Fixed`)
  4. **Jepit–Rol** (`Jepit–Rol` & `Rol–Jepit`)
  5. **Jepit–Sendi** (`Jepit–Sendi` & `Sendi–Jepit`)
- **Konvensi Lendutan Negatif ($\Delta < 0$):** Sesuai kaidah kalkulus mekanika struktur, sumbu vertikal positif mengarah ke atas sehingga **lendutan akibat beban gravitasi ke bawah selalu bernilai negatif ($\Delta < 0$, misal `-14,20 mm`)**.
- **Koordinat Sumbu $X\text{-}Y\text{-}Z$ Dinamis (`Z-Up` / `Y-Up` / `Custom XYZ`):** Sumbu vertikal atas–bawah dapat diganti secara _real-time_ dari **$Y$ (`Y-Up` — standar WebGL/SolidWorks)** menjadi **$Z$ (`Z-Up` — standar SAP2000/Revit/AutoCAD)** lengkap dengan _3D Axis Gizmo_.

### `03` · Dual-Mode Pembebanan (Mode A: Gaya Eksternal vs Mode B: Gaya Dalam Langsung)

- **Mode A — Gaya Eksternal Interaktif _(Desktop)_:** Input panjang bentang ($L$, slider 1–24 m), beban terpusat ($P$), beban merata ($q$), momen eksternal, **sudut kemiringan beban $\alpha$ (−75° s/d +75°)** dan **eksentrisitas lateral $e$ (−300 s/d +300 mm)** yang membangkitkan diagram aksial (NFD) & momen torsi (TFD) via kesetimbangan 3D WASM v0.6.0, serta kalkulasi otomatis berat sendiri (_self-weight_ dari $\gamma_{\text{material}} \cdot A$).
- **Mode B — Gaya Dalam Langsung _(Desktop & Android PWA)_:** Input langsung hasil analisis struktur terfaktor ($P_u, M_{ux}, M_{uy}, T_u, V_u, L$) tanpa harus memodelkan beban eksternal dari awal.

### `04` · Tiga Mode Visualisasi Diagram Gaya Dalam 2D (`SFD · NFD · BMD · TFD`)

Pengguna bebas memilih cara menampilkan diagram Gaya Geser (**SFD**), Gaya Aksial (**NFD**), Momen Lentur (**BMD**), dan Momen Torsi (**TFD**):

1. **Mode 1 — Bertumpuk Sejajar di As Balok (_In-Place Beam Axis Overlay_):** Digambar langsung menempel pada sumbu balok dengan _toggle_ aktif/nonaktif per diagram.
2. **Mode 2 — Sejajar Menurun secara Vertikal (_Stacked Vertical Charts_):** Disusun berurutan dari atas ke bawah tepat sejajar panjang bentang balok $L$ — sejak v0.7.0 terproyeksi penuh secara 3D dan dapat dirotasi 360° mengikuti kamera.
3. **Mode 3 — Jendela Mengambang Khusus (_Dedicated Floating Window_):** Ditampilkan di dalam _Floating Window_ tersendiri yang dapat digeser bebas.

### `05` · Optimasi Penampang Beton (SNI 2847:2019) & Baja IWF/BOX (SNI 1729:2020)

| Modul Material                           | Fokus Optimasi & Standar Acuan                                                                                                                                                                                                                                                                                                                                      | Kompleksitas & Keunggulan Arsitektur                                                                                                                                                                                    |
| :--------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🧱 **Beton Bertulang (`SNI 2847:2019`)** | • Fokus murni menghitung **jumlah & diameter tulangan tarik ($A_s$) serta tekan ($A'\_s$) yang efisien** (Blok Whitney, cek $A_{s,\min}$, $\epsilon_t \ge 0,005$, & spasi bersih antar tulangan).<br>• Menghitung **diameter & jarak spasi sengkang geser ($s$)** berdasarkan gaya geser $V_u$ dan kuat geser beton standar $V_c = 0,17 \lambda \sqrt{f'_c} b_w d$. | Evaluasi langsung $O(D \cdot R)$ terhadap katalog tulangan BJTP 24/30 & BJTS 40/50/60 serta mutu beton $f'_c$ / $K\text{-xxx}$.                                                                                         |
| 🔩 **Profil Baja (`SNI 1729:2020`)**     | • Evaluasi 90 profil **IWF** & 23 profil **BOX (PSR)** pada mutu **BJ 34 s/d BJ 55**.<br>• Cek kelangsingan (Tabel B4.1b), Tekuk Torsi-Lateral / LTB (Bab F), interaksi biaxial (Pasal H1), dan torsi (Pasal H3) dengan target efisiensi **$0,90 \le M_u / \phi M_n \le 1,00$** serta filter $H_{\max} / W_{\max}$.                                                 | Katalog JSON hanya menyimpan **5 dimensi primer ($H, B, t_w, t_f, r$)**; seluruh properti ($A, I, S, Z, h_o, J, C_w, r_{ts}$) dihitung saat _build-time_ oleh **Bun Macro** & dicari via **Binary Search $O(\log N)$**. |

### `06` · Ekspor Multi-Format ke Software CAD, BIM, & CAE Industri

Profil dan balok yang dihasilkan dapat langsung diekspor mengikuti orientasi sumbu ($X, Y, Z$) aktif ke berbagai ekosistem _software_:

- **AutoCAD / Civil 3D / BricsCAD:** `.dxf` (2D Section dengan _bulge fillet_ eksak & 3D Mesh pada layer terpisah) serta `.lsp` (AutoLISP Script).
- **SAP2000 & ETABS:** `.s2k` (Model teks lengkap dengan Material, Frame Section, Joint Restraints 5 jenis tumpuan, & Frame Loads).
- **Autodesk Revit & Tekla Structures:** `.ifc` (Standar BIM `IFC4` — `IfcBeam`, `IfcIShapeProfileDef`, `IfcRectangleHollowProfileDef`, `IfcReinforcingBar`) & `.txt` (Revit Family Type Catalog).
- **IDEA StatiCa:** `.iom.xml` (IDEA Open Model XML beserta gaya dalam ekstrem), `.dxf` (Cross-Section), & `.ifc`.
- **SolidWorks / Inventor / Fusion 360 / ANSYS:** `.step` / `.stp` (`ISO 10303-21 AP214` B-Rep Solid) & `.stl` (3D Mesh termasuk bentuk balok terdefleksi).

### `07` · Sistem Interaksi Multimodal (Gestur Tangan, Mouse, & Suara AI)

- **Motion Capture Kursor Tangan (MediaPipe Hands):** Menggantikan mouse dengan 5 simbol kursor dinamis — ✋ `◎` (_Pointer & Orbit Kamera_), 🤏 `⌖` (_Pinch Klik Tanpa Dip_), ✊ `▼` (_Atur Besaran & Posisi Beban_), ☝️ `▸` (_Snap Presisi Titik Balok_), dan ✌️ `▣` (_Geser Floating Window_), dengan _eco-mode_ termal 16 FPS.
- **Kontrol Suara Diskrit & AI Engineering Consultant:** 48 perintah pada _Command Registry_ (11 kategori) dengan parsing majemuk (`"ganti ke beton dan buka jendela beban"`), _wake word_ **"halo/oi/hey/woi (u)cuy"**, aktivasi **tepuk tangan ganda** saat mikrofon di-_mute_, saran tindakan kontekstual 3–4 tombol, serta panel diskusi teknis bersama AI mengenai rasionalitas hasil optimasi SNI.

### `08` · Adaptive PWA Split & GA4 Custom Epoch Visitor Counter

- **Desktop Workstation vs Android Field Companion:** Mode Desktop memuat fitur penuh (3D Canvas, Mode A & B, 6 Floating Windows, Hand Tracking), sedangkan Mode Android PWA otomatis memisahkan bundle berat (_code-splitting_) menjadi kalkulator lapangan **Mode B + Optimasi SNI + AI Chat** yang ringan dan hemat baterai.
- **GA4 Visitor Flex Badge:** Menampilkan jumlah kunjungan sejak tanggal peluncuran yang dikonfigurasi (`HARDCODED_START_DATE`) menggunakan tanda tangan JWT `crypto.subtle` dan cache `Bun.hash` tanpa SDK berat.

### `09` · Onboarding, Dokumentasi & Halaman Pendukung

- **Tutorial Interaktif "IBDS Engineer Quest" (9 Misi):** Tur _onboarding_ dipandu maskot AI **Ucuy** dengan _spotlight HUD_, narasi suara TTS, dukungan perintah suara per misi, tab pendamping Android, kartu khusus ekspor AutoCAD `.dxf`, dan panduan 3 langkah membuka file DXF di AutoCAD. Dipicu dari Landing, tombol **Tutorial** di _workstation_, atau _deep-link_ `/simulator?tutorial=1` s/d `?tutorial=9`.
- **Halaman `/changelog`:** Penjelajah rilis berbasis `CHANGELOG.md` dengan pencarian instan, filter kategori, indeks versi, dan kartu statistik; dilengkapi modal **What's New** di landing yang otomatis menyorot rilis yang belum dilihat (`localStorage: ibds:last-visit`).
- **Halaman `/presentation` (5 Slide):** _Keynote deck_ formal dengan mode **Scroll** & **Slide Deck** (`?view=deck&slide=N`), pintasan keyboard (`F` fullscreen, `D` ganti mode, `G` lompat slide, `?` bantuan), _live sandbox_ Rust WASM, matriks validasi 3-arah **IBDS × SAP2000 × Excel**, _Screenshot Studio_ IndexedDB, dan komposer isu GitHub.
- **Dokumen Panduan:** [USER_MANUAL.md](USER_MANUAL.md) (7 BAB lengkap), [docs/Panduan_01_IBDS.pdf](docs/Panduan_01_IBDS.pdf) (24 slide 16:9, tersaji di [`public/presentation/manual/`](public/presentation/manual/)), serta [docs/manual.html](docs/manual.html) — dapat diregenerasi via `bun run scripts/docs/generate-manual.ts` (Bun.WebView + CDP `Page.printToPDF`) lalu `bun run presentation:sync-assets`.

## 🏛️ Arsitektur Sistem (Hybrid Rust WASM Opsi B + Bun v1.4.4)

```mermaid
flowchart TB
    classDef client fill:#0A0A0A,stroke:#06B6D4,stroke-width:2px,color:#FAFAFA
    classDef wasm fill:#1E1B4B,stroke:#F97316,stroke-width:2px,color:#FAFAFA
    classDef sni fill:#064E3B,stroke:#10B981,stroke-width:2px,color:#FAFAFA
    classDef export fill:#31102F,stroke:#EC4899,stroke-width:2px,color:#FAFAFA

    subgraph VIEWPORT["1. Hybrid 3D/2D Viewport & Multimodal Input (Next.js PWA)"]
        BG["🌌 Erzysh Dark Void #0A0A0A + Grid #1F2020"]:::client
        HAND["🤚 MediaPipe Hand Tracking + 🎤 Voice AI + 🖱️ Mouse"]:::client
        AXIS["🧭 Dynamic XYZ Coordinate Switcher (Z-Up / Y-Up / Custom)"]:::client
    end

    subgraph RUST_LAYER["2. Rust WebAssembly Engine (crates/mechanics-3d-wasm)"]
        SUPP["🏛️ 5 Support Types Solver (Macaulay + Mohr Integral)"]:::wasm
        DEFL["📉 Euler-Bernoulli O(M) Solver (Negative Deflection Δ < 0)"]:::wasm
        MESH["🧊 3D Extruded Mesh & Stirrup Wireframe Generator (Zero-Copy Float32Array)"]:::wasm
        SUPP --> DEFL --> MESH
    end

    subgraph TS_LAYER["3. TypeScript SNI Design Engine & Compile-Time Bun Macros"]
        MACRO["⚡ Bun Macro: 5 Primary Dims -> Full WF/BOX Properties (Sorted Zx)"]:::sni
        RC_OPT["🧱 SNI 2847:2019 Concrete Optimizer (As, A's, & Shear Stirrups)"]:::sni
        ST_OPT["🔩 SNI 1729:2020 Steel Optimizer (Binary Search O(log N), DCR >= 90%)"]:::sni
        MACRO --> ST_OPT
    end

    subgraph EXPORTERS["4. Multi-Software CAD / BIM / CAE Exporters (src/core/exporters)"]
        CAD["📦 AutoCAD (.dxf/.lsp) • SAP2000 (.s2k) • Revit (.ifc) • IDEA StatiCa (.iom) • SolidWorks (.step/.stl)"]:::export
    end

    HAND & AXIS --> SUPP
    DEFL --> RC_OPT & ST_OPT
    MESH & RC_OPT & ST_OPT --> BG
    MESH & RC_OPT & ST_OPT --> CAD
```

## 📂 Struktur Repositori & Indeks Dokumentasi (`mdfiles/`)

Seluruh spesifikasi rekayasa di dalam folder [./mdfiles/](./mdfiles/) disusun secara modular (termasuk arsip iterasi di `mdfiles/archive/`) dan dirangkum untuk konteks AI oleh skrip CLI [scripts/ai/bundle-presentation-context.ts](scripts/ai/bundle-presentation-context.ts) ke folder kerja `.tmp-presentation-context/`:

| File Spesifikasi di `mdfiles/`                                                                                             | Domain & Cakupan Bahasan                                                                                                                                                            |
| :------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 📄 [bun\_v1\_4\_4\_architecture\_and\_context.md](./mdfiles/bun_v1_4_4_architecture_and_context.md)                        | Arsitektur Hybrid **Next.js + Bun v1.4.4 + Rust WASM (Opsi B)**, 20 Pilar Kualitas, _Branded Units_, _Strict Comment Policy_, & GA4 Counter.                                        |
| 📄 [final\_project\_file\_structure\_and\_preparation.md](./mdfiles/final_project_file_structure_and_preparation.md)       | Pohon struktur file produksi final (`IBDS/`), kontrak fungsi per modul, _environment variables_, dan automasi Git Hooks / AI Commit & Auto-Release.                                 |
| 📄 [step\_by\_step\_build\_roadmap.md](./mdfiles/step_by_step_build_roadmap.md)                                            | Pembagian **7 Tahap Pembangunan (Step 1–7)** beserta cara kerja generator otomatis `.tmp-step-context/step-0X/PROMPT.md`.                                                           |
| 📄 [structural\_mechanics\_and\_deflection\_solver\_spec.md](./mdfiles/structural_mechanics_and_deflection_solver_spec.md) | Rumus 5 jenis tumpuan (8 variasi), fungsi Macaulay & Integral Mohr, solver Euler-Bernoulli (**lendutan negatif $\Delta < 0$**), sumbu dinamis $X\text{-}Y\text{-}Z$, & ekstrusi 3D. |
| 📄 [steel\_wf\_box\_section\_geometry\_spec.md](./mdfiles/steel_wf_box_section_geometry_spec.md)                           | Rumus matematika resmi perhitungan properti penampang **IWF & BOX** ($A, W, I_x, I_y, r_x, r_y, S_x, S_y, Z_x, Z_y, h_o, J, C_w, r_{ts}, C$) dari dimensi primer.                   |
| 📄 [sni\_1729\_steel\_design\_specification.md](./mdfiles/sni_1729_steel_design_specification.md)                          | Spesifikasi LRFD **SNI 1729:2020** (Tabel B4.1b, LTB Bab F, Biaxial H1, Torsi H3) serta tabel dimensi primer 90 profil IWF & 23 profil BOX.                                         |
| 📄 [sni\_2847\_concrete\_design\_specification.md](./mdfiles/sni_2847_concrete_design_specification.md)                    | Spesifikasi **SNI 2847:2019** untuk optimasi jumlah & diameter tulangan lentur ($A_s, A'_s$) metode Whitney serta diameter & spasi sengkang geser ($V_c, V_s$).                     |
| 📄 [ui\_ux\_visual\_layout\_and\_interaction\_spec.md](./mdfiles/ui_ux_visual_layout_and_interaction_spec.md)              | Spesifikasi visual kanvas `#0A0A0A`, balok 3D (Baja & 2 Mode Beton), simbol tumpuan 2D, 3 mode diagram 2D, _Colorbar Legend_, & 6 _Floating Windows_.                               |
| 📄 [cad\_bim\_cae\_export\_specification.md](./mdfiles/cad_bim_cae_export_specification.md)                                | Spesifikasi generator file ekspor ke **AutoCAD (`.dxf`/`.lsp`)**, **SAP2000 (`.s2k`)**, **Revit (`.ifc`)**, **IDEA StatiCa (`.iom.xml`)**, dan **SolidWorks (`.step`/`.stl`)**.     |
| 📄 [presentation\_page\_specification\_and\_plan.md](./mdfiles/presentation_page_specification_and_plan.md)                | Spesifikasi & rencana halaman `/presentation`: bab slide, komponen seksi, visual 3D, kartu validasi, & bundling konteks AI.                                                         |

<details>
<summary><b>🔽 Klik untuk melihat Pohon Direktori Repositori <code>IBDS/</code></b></summary>
<br />

```text
erzysh-IBDS/
├── .github/workflows/                  # CI Quality Gate (fmt, typecheck, katalog, test, build) & Auto Release (tag web-v*)
├── .githooks/                          # Native Bun pre-commit (bun fmt & bun check -b) + commit-msg
├── crates/
│   └── mechanics-3d-wasm/              # 🦀 Rust WASM v0.6.0: 5 Tumpuan, Euler-Bernoulli, NFD/TFD 3D, & 3D Extruded Mesh
├── docs/                               # 📕 manual.html + Panduan_01_IBDS.pdf (24 slide) + screenshots/
├── mdfiles/                            # 📚 Dokumen Spesifikasi Inti & Arsip Iterasi (archive/)
├── prototype/                          # 🧪 Prototipe Multimodal (hand-tracking & voice-command)
├── public/
│   ├── icons/                          # Ikon PWA & Apple Touch Icon
│   ├── png/ & webp/                    # Aset logo & banner (PNG + WebP terkompresi)
│   └── presentation/                   # Manual PDF + screenshots tersaji + slot bukti validasi (val-01..04)
├── scripts/
│   ├── ai/                             # 🤖 ai-commit-helper.ts & bundle-presentation-context.ts
│   ├── ci/install-git-hooks.ts         # 🪝 Installer native .githooks/
│   ├── data/                           # ✅ validate-sni-catalogs.ts & validate-presentation-cards.ts
│   ├── docs/                           # 📕 generate-manual.ts (Bun.WebView -> PDF) & sync-presentation-assets.ts
│   ├── lib/release-cancellation.ts     # 🛟 Transaksi rilis yang dapat dibatalkan (Ctrl+C safe)
│   ├── pwa/generate-pwa-icons.ts       # 📱 Generator ikon PWA multi-resolusi
│   ├── wasm/build-mechanics-wasm.ts    # ⚙️ Builder Rust -> src/wasm/ via Bun.$
│   ├── diffReplacer.ts                 # 🩹 Aplikator patch SEARCH/REPLACE (.ai/patch.md) via `bun run diff`
│   ├── release.ts                      # 🚀 Pipeline rilis 8 tahap (`bun run commit`)
│   ├── sync-version.ts                 # 🔄 Sinkronisasi APP_VERSION & WASM_VERSION
│   └── verify.ts                       # 🛡️ Quality gate 7 tahap (fmt, typecheck, cargo test, katalog, test, build)
├── src/
│   ├── app/                            # Next.js App Router: /, /simulator, /changelog, /presentation, /embed/github-repo
│   │   ├── api/                        # Route Handlers: ai (intent-router, live-speech, structural-consultant),
│   │   │                               #   analytics/visitors, github/repo, report/calculation-sheet (HTML A4)
│   │   ├── changelog/                  # Penjelajah rilis + modal What's New (localStorage ibds:last-visit)
│   │   ├── presentation/               # Keynote deck 5 slide (Scroll/Deck, sandbox WASM, validasi 3-arah)
│   │   ├── simulator/                  # Rute Simulator (?mode=MODE_A|MODE_B, ?tutorial=1..9)
│   │   └── manifest.ts & robots.ts     # PWA Web Manifest & SEO robots
│   ├── components/
│   │   ├── adaptive/                   # AdaptiveApplicationShell, Desktop Workstation & Android Companion
│   │   ├── assistant/                  # Voice Assistant (toast status) & AI Structural Consultant UI
│   │   ├── canvas/                     # Viewport 3D WebGL, Overlay Diagram 2D multi-mode, HUD & Colorbar
│   │   ├── changelog/ & landing/       # ChangelogExplorer, What's New, Hero GSAP, Hero Beam Morph
│   │   ├── forms/                      # Form Material, Mode A (α & e), Mode B, & Parameter SNI
│   │   ├── presentation/               # Seksi deck + visuals (Steel Arch 3D, Morph SVG, Screenshot Studio)
│   │   ├── results/                    # Peringkat profil baja, hasil beton, & Modal Ekspor 9 format
│   │   ├── telemetry/                  # Custom Epoch Visitor Counter Badge (GA4)
│   │   ├── tutorial/                   # Overlay tutorial "IBDS Engineer Quest" (9 misi, maskot Ucuy)
│   │   ├── ui/                         # Komponen primitif shadcn/ui & Radix
│   │   └── windows/                    # 6 Floating Windows, kursor gestur, & preview kamera
│   ├── config/                         # Gate PWA Desktop/Android, Faktor Φ SNI, batas lendutan L/180–480, & Epoch GA4
│   ├── core/
│   │   ├── audio/                      # Detektor tepuk tangan ganda (clap-detector.ts)
│   │   ├── mechanics/                  # Bridge TS <-> Rust WASM + solver gaya dalam & interpolator Mode B
│   │   ├── concrete/                   # Engine Optimasi Beton SNI 2847:2019 (Whitney + sengkang)
│   │   ├── steel/                      # Engine Optimasi Baja SNI 1729:2020 (LTB, biaxial, torsi, Custom BOX)
│   │   └── exporters/                  # Generator .dxf/.lsp, .s2k, .ifc4/.txt, .iom.xml, .step/.stl
│   ├── data/                           # Katalog JSON: 90 IWF, 23 BOX, 5 mutu baja, 5 mutu tulangan + data/presentation/
│   ├── hooks/                          # Solver Engine, Web Speech (id-ID/en-US), MediaPipe Hand Tracking, GA4
│   ├── lib/                            # command-matcher (48 perintah), failover Gemini, changelog, github/, presentation/
│   ├── macros/                         # Bun Compile-Time Pre-Sorting O(log N)
│   ├── state/                          # Central Store (useSyncExternalStore): simulator, windows, tutorial
│   ├── types/                          # Branded Units (kN, kNm, MPa, mm) & kontrak tipe SNI/presentasi
│   └── wasm/                           # Output Binding WebAssembly Zero-Copy (mechanics_3d_wasm v0.6.0)
├── tests/                              # 27 suite unit & validasi lintas 17 domain (ai, mechanics, steel, concrete, exporters, ui, ...)
├── LICENSE
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

</details>

## 🚀 Cara Menjalankan Repositori di Lokal (Quick Start)

### 1. Prasyarat Sistem (_Prerequisites_)

Pastikan perangkat kamu telah terinstal:

- [**Bun**](https://bun.sh) **v1.4.4+** (`bun --version`)
- [**Rust & Cargo**](https://rustup.rs) + target WebAssembly (`rustup target add wasm32-unknown-unknown`) + `wasm-bindgen-cli`

### 2. Kloning Repositori

```bash
# Clone repositori
git clone https://github.com/Rilaptra/erzysh-IBDS.git
cd erzysh-IBDS
```

### 3. Menjalankan Server Pengembangan Lokal

```bash
# 1. Instal seluruh dependencies dengan Bun v1.4.4
bun install

# 2. Aktifkan native Git Hooks (.githooks/pre-commit)
bun run hooks:install

# 3. Kompilasi modul Rust 3D Mechanics ke WebAssembly & validasi katalog SNI
bun run wasm:build
bun run data:validate

# 4. Jalankan server pengembangan Next.js dengan runtime Bun & Turbopack
bun run dev
```

Buka **`http://localhost:3000`** di browser Desktop untuk mengakses **Full 3D Workstation Mode** (atau melalui perangkat Android untuk mengakses **Android Field Companion PWA**).

### 4. Perintah Utilitas, Pengujian, & AI Commit / Auto-Release

| Perintah CLI                         | Fungsi Eksekusi                                                                                                                             |
| :----------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| `bun run lint`                       | Quality gate 7 tahap (`scripts/verify.ts`): fmt, typecheck, cargo test, validasi katalog SNI, unit test, & opsional Next build (`--build`). |
| `bun run wasm:build`                 | Mengompilasi `crates/mechanics-3d-wasm` ke `src/wasm/` secara otomatis.                                                                     |
| `bun run typecheck` (`bun check -b`) | Menjalankan pengecekan tipe TypeScript native berkecepatan tinggi.                                                                          |
| `bun run format` (`bun fmt`)         | Memformat seluruh kode `.ts`, `.tsx`, `.css`, `.json`, dan `.md` secara instan.                                                             |
| `bun test --parallel --check`        | Menjalankan 27 suite pengujian unit SNI 2847, SNI 1729, mekanika, & exporter secara paralel.                                                |
| `bun run commit`                     | Pipeline rilis 8 tahap: verifikasi penuh, bump versi, changelog, commit, tag `web-vX.Y.Z`, & push (dapat dibatalkan Ctrl+C).                |
| `bun run commit:ai`                  | Membaca `git diff --staged`, menyusun _Conventional Commit_ via AI, dan mendukung _auto-bump_ tag rilis GitHub (`vX.Y.Z`).                  |
| `bun run presentation:sync-assets`   | Menyalin manual PDF & screenshot terkurasi ke `public/presentation/manual/` untuk disajikan live.                                           |
| `bun run pwa:icons`                  | Meregenerasi ikon PWA multi-resolusi (`public/icons/`).                                                                                     |
| `bun run diff`                       | Mengaplikasikan patch SEARCH/REPLACE dari `.ai/patch.md` (alat bantu review AI, `scripts/diffReplacer.ts`).                                 |

### 5. Konfigurasi Google Gemini API & Sistem Failover Kunci Cadangan

Fitur AI multimodal (Intent Router, Voice Assistant, AI Commit, Release Pipeline) mendukung **Failover Multi-Kunci Otomatis** jika kuota free-tier Google AI Studio (15 RPM) mencapai batas limit (HTTP 429 / `RESOURCE_EXHAUSTED` / 400 `API_KEY_INVALID`).

Tambahkan kunci cadangan di file `.env`:

```bash
# Opsi 1: Kunci utama + Kunci cadangan tunggal (Recommended)
GEMINI_API_KEY=AIzaSy_KunciUtama...
GEMINI_API_KEY_BACKUP=AIzaSy_KunciCadangan...

# Opsi 2: Daftar kunci dipisahkan koma
GEMINI_API_KEYS=AIzaSy_Kunci1,AIzaSy_Kunci2,AIzaSy_Kunci3

# Opsi 3: Penomoran kunci
GEMINI_API_KEY_1=AIzaSy_Kunci1
GEMINI_API_KEY_2=AIzaSy_Kunci2
```

Sistem mengirim token via header `x-goog-api-key` (bukan query string URL) untuk mencegah kebocoran kredensial, menerapkan _progressive backoff cooldown_, dan otomatis beralih ke kunci sehat berikutnya tanpa jeda. Seluruh variabel model AI (intent/konsultan/Live), GA4, gestur tangan, dan default simulasi terdokumentasi lengkap di [.env.example](.env.example). Uji sistem rotasi dengan:

```bash
bun test tests/config/app-config.test.ts tests/ai/gemini-api-failover.test.ts
```

## 👤 Identitas Pengembang (Author)

| **Rizqi Lasheva Purnama Putra (`Erzy.sh`)**                                   |
| :---------------------------------------------------------------------------- |
| 🎓 **Program Studi Teknik Sipil — Mata Kuliah Aplikasi Komputer**             |
| 💻 GitHub: [@Rilaptra](https://github.com/Rilaptra) — Portofolio: **Erzy.sh** |

## 📄 Lisensi (License)

Repositori ini dilisensikan di bawah **MIT License** — lihat berkas [LICENSE](./LICENSE) untuk detail selengkapnya.

> _Catatan: Dependensi pihak ketiga yang digunakan saat runtime/build tetap tunduk pada lisensi masing-masing._

<div align="center">
<br />

<img src="https://capsule-render.vercel.app/api?type=waving&amp;color=0:06B6D4,50:3B82F6,100:8B5CF6&amp;height=100&amp;section=footer" width="100%" alt="Footer Wave" />

</div>
