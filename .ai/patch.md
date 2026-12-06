--- src/app/layout.tsx
<<<<<<< SEARCH
import { GoogleAnalyticsScriptLoader } from "@/components/telemetry/GoogleAnalyticsScriptLoader";
import { CoreThemeStyle } from "@/components/ui/core";
import "./globals.css";
import { Geist } from "next/font/google";

import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};
=======
import { PwaLifecycleManager } from "@/components/pwa/PwaLifecycleManager";
import { GoogleAnalyticsScriptLoader } from "@/components/telemetry/GoogleAnalyticsScriptLoader";
import { CoreThemeStyle } from "@/components/ui/core";
import "./globals.css";
import { Geist } from "next/font/google";

import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};
>>>>>>> REPLACE
<<<<<<< SEARCH
      &lt;body&gt;
        &lt;GoogleAnalyticsScriptLoader /&gt;
        {children}
      &lt;/body&gt;
=======
      &lt;body&gt;
        &lt;GoogleAnalyticsScriptLoader /&gt;
        &lt;PwaLifecycleManager /&gt;
        {children}
      &lt;/body&gt;
>>>>>>> REPLACE

---

```
src/app/manifest.ts
```

<<<<<<< SEARCH
export default function manifest(): MetadataRoute.Manifest {
return {
name: "IBDS - Interactive Beam Simulator",
short_name: "IBDS",
description:
"Interactive 3D Beam Deflection & Structural Design Simulator following SNI 2847:2019 & SNI 1729:2020.",
start_url: "/simulator",
scope: "/",
display: "standalone",
orientation: "any",
background_color: "#0A0A0A",
theme_color: "#0A0A0A",
lang: "id",
categories: ["education", "engineering", "productivity", "utilities"],
icons: [
{
src: "/icons/icon-192x192.png",
sizes: "192x192",
type: "image/png",
purpose: "any",
},
{
src: "/icons/icon-512x512.png",
sizes: "512x512",
type: "image/png",
purpose: "any",
},
{
src: "/icons/icon-512x512.png",
sizes: "512x512",
type: "image/png",
purpose: "maskable",
},
],
shortcuts: [
{
name: "Mode Beban Eksternal",
short_name: "Mode A",
description: "Simulasi balok interaktif dengan pembebanan eksternal",
url: "/simulator?mode=MODE_A_EXTERNAL_LOADS",
icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" }],
},
{
name: "Mode Gaya Dalam SNI",
short_name: "Mode B",
description: "Optimasi penampang beton bertulang dan profil baja SNI",
url: "/simulator?mode=MODE_B_DIRECT_INTERNAL_FORCES",
icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" }],
},
],
};
}
=======

export default function manifest(): MetadataRoute.Manifest {
return {
id: "/simulator",
name: "IBDS - Interactive Beam Simulator",
short_name: "IBDS",
description:
"Interactive 3D Beam Deflection & Structural Design Simulator following SNI 2847:2019 & SNI 1729:2020.",
start_url: "/simulator",
scope: "/",
display: "standalone",
orientation: "any",
background_color: "#0A0A0A",
theme_color: "#0A0A0A",
lang: "id",
categories: ["education", "engineering", "productivity", "utilities"],
icons: [
{
src: "/icons/icon.svg",
sizes: "any",
type: "image/svg+xml",
purpose: "any",
},
{
src: "/icons/icon-192x192.png",
sizes: "192x192",
type: "image/png",
purpose: "any",
},
{
src: "/icons/icon-512x512.png",
sizes: "512x512",
type: "image/png",
purpose: "any",
},
{
src: "/icons/icon-maskable-512x512.png",
sizes: "512x512",
type: "image/png",
purpose: "maskable",
},
],
shortcuts: [
{
name: "Mode Beban Eksternal",
short_name: "Mode A",
description: "Simulasi balok interaktif dengan pembebanan eksternal",
url: "/simulator?mode=MODE_A_EXTERNAL_LOADS",
icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" }],
},
{
name: "Mode Gaya Dalam SNI",
short_name: "Mode B",
description: "Optimasi penampang beton bertulang dan profil baja SNI",
url: "/simulator?mode=MODE_B_DIRECT_INTERNAL_FORCES",
icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" }],
},
{
name: "Keynote Presentasi",
short_name: "Presentasi",
description: "Buka dek presentasi interaktif dan validasi IBDS",
url: "/presentation",
icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" }],
},
],
};
}

> > > > > > > REPLACE

--- next.config.ts
<<<<<<< SEARCH
{
source: "/_next/static/:path*",
headers: [
{
key: "Access-Control-Allow-Origin",
value: "*",
},
],
},
=======

      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "*",
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
      {
        source: "/manifest.webmanifest",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },

> > > > > > > REPLACE

--- public/sw.js
<<<<<<< SEARCH
=======

// IBDS Service Worker — Offline-ready PWA cache for Desktop Workstation & Android Companion
const CACHE_VERSION = "ibds-pwa-v0.7.2";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;

const PRECACHE_URLS = [
"/",
"/simulator",
"/manifest.webmanifest",
"/icons/icon.svg",
"/icons/icon-192x192.png",
"/icons/icon-512x512.png",
"/icons/icon-maskable-512x512.png",
"/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
event.waitUntil(
caches
.open(STATIC_CACHE)
.then((cache) => cache.addAll(PRECACHE_URLS))
.catch(() => undefined)
.then(() => self.skipWaiting()),
);
});

self.addEventListener("activate", (event) => {
event.waitUntil(
caches
.keys()
.then((keys) =>
Promise.all(
keys
.filter((key) => key.startsWith("ibds-pwa-") && !key.startsWith(CACHE_VERSION))
.map((key) => caches.delete(key)),
),
)
.then(() => self.clients.claim()),
);
});

function isImmutableAsset(pathname) {
return (
pathname.startsWith("/_next/static/") ||
pathname.startsWith("/icons/") ||
pathname.startsWith("/webp/") ||
pathname.endsWith(".wasm")
);
}

self.addEventListener("fetch", (event) => {
const { request } = event;
if (request.method !== "GET") {
return;
}

const url = new URL(request.url);
if (url.origin !== self.location.origin) {
return;
}
if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_next/webpack-hmr")) {
return;
}

if (request.mode === "navigate") {
event.respondWith(
fetch(request)
.then((response) => {
if (response.ok) {
const copy = response.clone();
caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy));
}
return response;
})
.catch(async () => {
const cachedPage = await caches.match(request);
if (cachedPage) return cachedPage;
const cachedSimulator = await caches.match("/simulator");
if (cachedSimulator) return cachedSimulator;
return new Response(
"&lt;!doctype html&gt;&lt;html lang=&#39;id&#39;&gt;&lt;head&gt;&lt;meta charset=&#39;utf-8&#39;&gt;&lt;meta name=&#39;viewport&#39; content=&#39;width=device-width,initial-scale=1&#39;&gt;&lt;title&gt;IBDS Offline&lt;/title&gt;&lt;style&gt;body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#0a0a0a;color:#e2e8f0;font-family:system-ui,sans-serif;text-align:center;padding:24px}main{max-width:420px}h1{font-size:1.25rem;margin-bottom:.5rem}p{color:#94a3b8;font-size:.9rem;line-height:1.5}&lt;/style&gt;&lt;/head&gt;&lt;body&gt;&lt;main&gt;&lt;h1&gt;Mode Offline Aktif&lt;/h1&gt;&lt;p&gt;Halaman ini belum tersimpan di cache offline. Hubungkan kembali ke internet lalu muat ulang untuk menyimpan aset terbaru.&lt;/p&gt;&lt;/main&gt;&lt;/body&gt;&lt;/html&gt;",
{ status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
);
}),
);
return;
}

if (isImmutableAsset(url.pathname)) {
event.respondWith(
caches.match(request).then((cached) => {
if (cached) return cached;
return fetch(request).then((response) => {
if (response.ok) {
const copy = response.clone();
caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
}
return response;
});
}),
);
return;
}

event.respondWith(
caches.match(request).then((cached) => {
const networkFetch = fetch(request)
.then((response) => {
if (response.ok) {
const copy = response.clone();
caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
}
return response;
})
.catch(() => cached);
return cached || networkFetch;
}),
);
});

> > > > > > > REPLACE

--- src/components/pwa/PwaLifecycleManager.tsx
<<<<<<< SEARCH
=======

"use client";

import { Download, X } from "lucide-react";
import React, { type ReactElement, useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
readonly platforms: string[];
readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
prompt: () => Promise&lt;void&gt;;
}

const DISMISS_STORAGE_KEY = "ibds:pwa-install-dismissed";

export function PwaLifecycleManager(): ReactElement | null {
const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
const [isDismissed, setIsDismissed] = useState(true);

useEffect(() => {
if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
}

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    const alreadyDismissed = sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1";

    if (isStandalone || alreadyDismissed) {
      return;
    }

    setIsDismissed(false);

    const handleBeforeInstallPrompt = (event: Event): void => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = (): void => {
      setDeferredPrompt(null);
      setIsDismissed(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };

}, []);

if (!deferredPrompt || isDismissed) {
return null;
}

const handleInstallClick = async (): Promise&lt;void&gt; => {
await deferredPrompt.prompt();
const choice = await deferredPrompt.userChoice;
if (choice.outcome === "accepted") {
setDeferredPrompt(null);
}
};

const handleDismiss = (): void => {
sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
setIsDismissed(true);
};

return ( &lt;div
role=&quot;region&quot;
aria-label=&quot;Instalasi Aplikasi PWA&quot;
className=&quot;fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 flex items-center gap-2 rounded-full border border-cyan-500/40 bg-[#0b111c]/95 px-3 py-1.5 text-xs text-slate-100 shadow-lg shadow-black/50 backdrop-blur-md&quot;
&gt;
&lt;button
type=&quot;button&quot;
onClick={handleInstallClick}
className=&quot;flex items-center gap-1.5 font-medium text-sky-300 transition-colors hover:text-sky-200&quot;
&gt;
&lt;Download className=&quot;size-3.5&quot; /&gt;
Install IBDS App
&lt;/button&gt;
&lt;button
type=&quot;button&quot;
onClick={handleDismiss}
aria-label=&quot;Tutup banner instalasi&quot;
className=&quot;rounded-full p-0.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200&quot;
&gt;
&lt;X className=&quot;size-3.5&quot; /&gt;
&lt;/button&gt; &lt;/div&gt;
);
}

> > > > > > > REPLACE
