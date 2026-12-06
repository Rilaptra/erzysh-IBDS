"use client";

import { Download, X } from "lucide-react";
import React, { type ReactElement, useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt: () => Promise<void>;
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

  const handleInstallClick = async (): Promise<void> => {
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

  return (
    <div
      role="region"
      aria-label="Instalasi Aplikasi PWA"
      className="fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 flex items-center gap-2 rounded-full border border-cyan-500/40 bg-[#0b111c]/95 px-3 py-1.5 text-xs text-slate-100 shadow-lg shadow-black/50 backdrop-blur-md"
    >
      <button
        type="button"
        onClick={handleInstallClick}
        className="flex items-center gap-1.5 font-medium text-sky-300 transition-colors hover:text-sky-200"
      >
        <Download className="size-3.5" />
        Install IBDS App
      </button>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Tutup banner instalasi"
        className="rounded-full p-0.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}
