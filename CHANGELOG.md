# Changelog

## [0.9.0] - 2026-12-08

### ✨ Added

- Zero-dependency OOXML (.xlsx) workbook exporter for SNI 1729:2020 steel optimization candidates with TABEL BAJA 17-column merged headers and Peringkat Optimasi summary sheet
- Excel export quick action button in the steel optimization ranking table header

## [0.8.0] - 2026-12-06

### ✨ Added

- Introduce `PwaLifecycleManager` component for app installation prompts and lifecycle management
- Add offline-ready Service Worker (`sw.js`) with static asset caching and fallback handling
- Configure Web App Manifest (`manifest.ts`) with shortcuts, presentation keynote link, and vector icons
- Add PWA-specific headers and viewport configuration in Next.js setup

## [0.7.2] - 2026-12-06

### 🐛 Fixed

- Guard audio playback checks against non-running AudioContext states.
- Improve STT recovery logic after voice command playback completion by polling active audio status.

## [0.7.1] - 2026-12-06

### 🛠️ Maintenance

- Cleaned up deprecated validation card and proof section presentation components
- Fixed markdown formatting inconsistencies in README.md

## [0.7.0] - 2026-12-02

### ✨ Added

- 🎯 Interactive 5-slide `/presentation` keynote deck featuring dual Scroll & Canva/PPTX Slide Deck modes, 3D Twin-Rib Steel Arch Bridge WebGL stage, 64-vertex CAD-accurate IWF/BOX/Arch SVG morph, Live Rust WASM mini-sandbox with friendly recovery UX, 3-Way Validation (`IBDS × SAP2000 × Excel`) + IndexedDB Screenshot Studio, and dark-architectural IBDS Brand Showcase closing with GitHub Issues composer modal
- 📊 True 3D 360°-rotating Mode 2 (`STACKED_VERTICAL`) internal force diagrams (`SFD`, `NFD`, `BMD`, `TFD`) suspended cleanly beneath the 3D beam viewport
- 🦀 Mode A external load inclination angle (`α`) and eccentricity (`e`) with Rust WASM `v0.6.0` 3D equilibrium (`push_point_load_3d`, `push_distributed_load_3d`) for Axial (`NFD`) & Torsion (`TFD`) diagrams, tilted 3D load vectors, and SNI 1729:2020 steel optimizer integration
- 🎨 Precision CAD/CAE dark workstation UI/UX overhaul across all 6 simulator floating parameter windows

### 🛠️ Maintenance

- Bump Web application to `v0.7.0` and Rust WASM mechanics engine (`mechanics_3d_wasm`) to `v0.6.0`, syncing `src/config/version.ts` and release badges

## [0.6.22] - 2026-11-25

### ✨ Added

- Add `ValidationCaseCardItem` component for displaying structural benchmark comparisons with status badges and evidence slots
- Add `ValidationProofSection` component for managing and filtering validation case cards with search and local draft support

## [0.6.21] - 2026-11-19

### ✨ Added

- 🌍 Perspective-accurate 3D structural load vector projection for point and distributed loads along the active world gravity axis (`Z-Up`, `Y-Up`, or `CustomXYZ`).
- ⚡ Automated badge collision avoidance, smart label stacking, and vertical shaft clearance for load symbols in `LoadVisualization2DOverlay` and `Beam3DExtrudedViewport`.
- 🎨 Enhanced CAD telemetry background styling with idle grid drift and ambient breath micro-animations.

## [0.6.20] - 2026-11-19

### 🛠️ Maintenance

- upgrade Next.js to version 16.4.5 and update dependency lockfile
- add release-cancellation utility and hotkey signal handling script

## [0.6.19] - 2026-11-15

### ✨ Added

- Add `LoadVisualization2DOverlay` to render point loads (P) and distributed loads (q) in screen-space
- Support distinct positive (+) and negative (-) color themes for SFD, BMD, NFD, and TFD diagrams
- Enhance SAP2000 `.s2k` exporter material properties tables and restraint assignments

### 🛠️ Maintenance

- Update version and build timestamp for release pipeline

## [0.6.18] - 2026-11-15

### ✨ Added

- 🧭 Interactive step-by-step onboarding tour (IBDS Engineer Quest) with voice command guidance and spotlight HUD
- 🎮 Quick tutorial trigger buttons on landing page, desktop workstation toolbar, and Android companion header
- 🎙️ Enhanced AI intent router and speech prompt grounding to strictly separate conversational queries from action commands

### 🛠️ Maintenance

- 🔄 Refactored telemetry visitor badge with Radix popover and smooth hover/pin light-dismiss mechanics

## [0.6.17] - 2026-11-14

### ✨ Added

- Add dedicated `/changelog` release notes explorer page with category filtering and instant search
- Add interactive What's New dialog modal on landing page to showcase recent updates
- Add quick version index sidebar and release statistics summary cards

## [0.6.16] - 2026-11-14

### ✨ Added

- 📄 Complete 24-slide technical user manual in HTML and PDF format (`docs/manual.html`, `docs/Panduan_01_IBDS.pdf`)
- ⚖️ Official MIT License and repository license badge (`LICENSE`, `README.md`)
- 🛠️ Automated generated code digests in `.gitignore`

### ⚡ Performance

- ⬆️ Updated TypeScript dependency to v5.9.3 and KaTeX typography tooling for manual rendering

## [0.6.15] - 2026-11-13

### ✨ Added

- 🎨 Enhanced landing hero page with fluid spacing, responsive grid, and viewport-height-aware split layouts for preview frames
- 🚀 Added `prefetch={false}` to navigation links for optimized routing
- 🛠️ Restructured desktop workstation header with integrated window quick dock and telemetry badges
- ⚡ Improved responsive CSS animations and reduced motion preferences for hero visuals

## [0.6.14] - 2026-11-13

### ✨ Added

- Add GSAP-powered hero animations and interactive 3D beam morph visual on the landing page
- Add dynamic simulation mode query synchronization in `AdaptiveApplicationShell`
- Add custom UI keyframes and styling enhancements for gradient texts and scanlines

## [0.6.13] - 2026-11-13

### 🛠️ Maintenance

- Manual patch release v0.6.13.

## [0.6.12] - 2026-11-13

### 🛠️ Maintenance

- Manual patch release v0.6.12.

## [0.6.11] - 2026-11-12

### ✨ Added

- Support for sharp-cornered custom BOX profile cross-section SVG rendering and geometric property calculations

### 🐛 Bug Fixes

- Resolve parameter resolution and fallback bugs for custom BOX profiles in BIM/CAD exporters
- Correct compactness classifier and geometric property formulas for $r=0$ custom box sections

### 🛠️ Maintenance

- Pin Bun version to `1.4.x` in vercel config and `package.json`

## [0.6.10] - 2026-11-12

### 🛠️ Maintenance

- Update build timestamp and configuration metadata

## [0.6.9] - 2026-11-11

### 🛠️ Maintenance

- Fix visitor analytics baseline fallback to allow zero counts and update associated test suites

## [0.6.8] - 2026-11-11

### ✨ Added

- 🤖 Multi-key Gemini API automatic failover & rotation system for rate limits (HTTP 429 / 15 RPM) and invalid keys
- 🛡️ Support for backup API keys (`GEMINI_API_KEY_BACKUP`, `GEMINI_API_KEYS`, and indexed `GEMINI_API_KEY_1`, `2`, `3`)
- 🔒 Secure token transmission via `x-goog-api-key` header with progressive backoff cooldown

## [0.6.7] - 2026-11-11

### 🛠️ Maintenance

- Manual patch release v0.6.7.

## [0.6.6] - 2026-11-10

### 📚 Added

- Add complete Indonesian user manual (USER_MANUAL.md) covering app overview, PWA installation, 3D WebGL workspace, step-by-step structural design workflows, multimodal AI/hand tracking/voice commands, and troubleshooting guides

## [0.6.5] - 2026-11-09

### ✨ Added

- Introduce **"Ucuy"**, the friendly and intelligent structural engineering AI assistant persona for IBDS.
- Add dedicated wake-word recognition and voice command triggers for "Ucuy" ("halo ucuy", "oi ucuy", "ucuy").
- Add comprehensive deterministic consultant advice and app feature explanations for Ucuy.
- Implement robust multi-model fallback (`gemini-2.5-flash` and `gemini-1.5-flash`) for AI intent routing and structural consulting.

### 🛠️ Maintenance

- Update voice command transcripts and default assistant greeting messages to reflect the new Ucuy persona.

## [0.6.4] - 2026-11-09

### ✨ Added

- Add `AI_CONSULTATION` intent for interactive structural engineering Q&A and design advice via voice commands.
- Expand voice muting and unmuting command triggers for robust audio control.

## [0.6.3] - 2026-11-09

### ✨ Added

- 🎙️ Multi-command natural language parsing and compound intent execution in Gemini intent router.
- 💡 Context-aware dynamic suggestion generator providing 3-4 smart follow-up action buttons.
- ⚙️ Comprehensive `.env.example` documentation covering Gemini Live voice personas, SNI parameters, and MediaPipe hand tracking FPS.

## [0.6.2] - 2026-11-08

### ✨ Added

- 📖 Comprehensive User Manual (`USER_MANUAL.md`) covering complete step-by-step operation from SNI 2847:2019 concrete and SNI 1729:2020 steel design to multimodal AI voice and hand gesture controls.

### 🛠️ Maintenance

- 🔗 Updated live deployment URLs and release badges in `README.md` to point to `erzysh-ibds.vercel.app`.

## [0.6.1] - 2026-11-08

### 🛠️ Maintenance

- Update Next.js development type reference paths in next-env.ts
- Refresh build timestamp and version metadata

## [0.6.0] - 2026-11-08

### ✨ Added

- 🎨 Migrate global stylesheet to Tailwind CSS v4 `@theme` tokens and Erzysh Dark Void theme
- ⚡ Integrate shadcn UI primitives (`Card`, `Tabs`, `Button`, `Badge`, `ScrollArea`, `Empty`) across mobile & desktop workstation views

### 🛠️ Maintenance

- 🧹 Clean up component styles in `AndroidCompanionView`, `DesktopWorkstationView`, and `StructuralAiAssistantPanel` using utility classes

## [0.5.1] - 2026-11-05

### 🛠️ Maintenance

- Manual patch release v0.5.1.

## [0.5.0] - 2026-11-04

### ✨ Added

- **CI/CD**: Implemented automated CI Quality Gate (`.github/workflows/ci-quality-gate.yml`) for formatting, TypeScript, data validation, and unit tests.
- **CI/CD**: Added automated Web Release pipeline (`.github/workflows/release.yml`) for GitHub Releases.
- **DevOps**: Introduced a comprehensive automated release pipeline (`bun commit` / `scripts/release.ts`) with AI-driven versioning, changelog generation, and conventional commit message creation.
- **DevOps**: Added `bun lint` (`scripts/verify.ts`) for code verification and `bun sync-version` (`scripts/sync-version.ts`) for version synchronization.
- **Tooling**: Integrated `@rilaptra/tui` for enhanced CLI user interface and `ZyLog` for structured logging in development scripts.

## [0.4.0] - 2026-11-05

### ✨ Added

- **Step 1 Scaffolding & Static Type Contracts**: Added `branded-units.ts`, `beam-loading-modes.ts` (5 support categories, 8 orientations, Mode A & Mode B), `concrete-sni2847-types.ts`, `steel-sni1729-types.ts`, `hand-gesture-cursor-types.ts`, `command-registry-types.ts`, and `analytics-telemetry-types.ts`.
- **Step 2 Primary Catalogs & Bun Compile-Time Macros**: Added 90 JIS G 3192 / SNI 07-2054 IWF profiles (`steel-iwf-catalog.json`), 23 JIS G 3466 BOX profiles (`steel-box-catalog.json`), BJ 34–55 grades, and BJTP/BJTS rebar catalogs.
- **Exact Steel Section Geometry Engine**: Implemented `computeIwfSectionProperties` (with 4 corner fillet constants $a_f, c, I_{f0}$) and `computeBoxSectionProperties` in `src/core/steel/iwf-geometric-properties.ts`, validated against WF 100x100x17.2 reference tables.
- **DevOps & Automated Release Pipeline**: Added `bun commit` (`scripts/release.ts`), `bun lint` (`scripts/verify.ts`), `scripts/sync-version.ts`, and `ZyLog` (`@rilaptra/tui`).
