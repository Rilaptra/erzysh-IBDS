import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import type { ReactElement, ReactNode } from "react";

import { APP_VERSION, WASM_VERSION } from "@/config/version";

export const metadata: Metadata = {
  title: `Presentasi Interaktif erzysh-IBDS v${APP_VERSION} — 5-Slide Keynote Deck`,
  description: `Dek presentasi rekayasa interaktif 5-slide erzysh-IBDS v${APP_VERSION} (Rust WASM v${WASM_VERSION}): simulasi balok & optimasi baja SNI 1729:2020, cakupan & batasan aplikasi, Live Sandbox Rust WASM, validasi 3-arah SAP2000 & Excel Manual (akurasi ≥ 99,45%), serta repositori open-source.`,
  openGraph: {
    title: `Presentasi Interaktif erzysh-IBDS v${APP_VERSION} — 5-Slide Interactive Deck`,
    description:
      "Interactive 3D Beam & Steel Simulator — Rust WASM + Next.js 16 + SNI 1729:2020 dengan validasi 3-arah SAP2000 & Excel Manual.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Presentasi Interaktif erzysh-IBDS v${APP_VERSION}`,
    description:
      "Dek 5-slide interaktif: Model 3D Jembatan Pelengkung Baja, Cakupan & Batasan Aplikasi, Live Sandbox Rust WASM, Validasi 3-Arah SAP2000 & Excel, serta GitHub & Live Demo.",
  },
};

export default function PresentationLayout({
  children,
}: {
  readonly children: ReactNode;
}): ReactElement {
  return <>{children}</>;
}
