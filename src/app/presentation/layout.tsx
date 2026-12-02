import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import type { ReactElement, ReactNode } from "react";

import { APP_VERSION, WASM_VERSION } from "@/config/version";

export const metadata: Metadata = {
  title: `Presentasi Interaktif IBDS v${APP_VERSION} — Jembatan Pelengkung Baja Civec UNJ`,
  description: `Dek presentasi rekayasa interaktif 12-slide IBDS v${APP_VERSION} (Rust WASM v${WASM_VERSION}): studi kasus Jembatan Pelengkung Baja Padmadhara (Peringkat #1 Penyisihan BDC CIVEC ODYSCE 2026 UNJ), Live Sandbox Rust WASM, validasi 3-arah SAP2000 & Excel Manual (0,00% galat baja), dan Evidence Studio IndexedDB.`,
  openGraph: {
    title: `Presentasi Interaktif IBDS v${APP_VERSION} — Studi Kasus Civec UNJ`,
    description:
      "Interactive 3D Beam Deflection & Structural Design Simulator — Rust WASM + Next.js 16 + SNI 1729:2020 × Validasi Jembatan Padmadhara.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Presentasi Interaktif IBDS v${APP_VERSION}`,
    description:
      "Dek 12-slide interaktif: 3D Steel Arch Bridge, Live Sandbox Rust WASM, validasi 3-arah SAP2000 & Excel, dan 6 pilar kualitas sistem.",
  },
};

export default function PresentationLayout({
  children,
}: {
  readonly children: ReactNode;
}): ReactElement {
  return <>{children}</>;
}
