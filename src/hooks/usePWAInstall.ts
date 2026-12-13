import { useState, useEffect, useCallback } from "react";
import { isTauriRuntime } from "../lib/desktopRuntime";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const PWA_DONT_SHOW_KEY = "satsetify_pwa_dont_show_again";

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  if (isTauriRuntime()) return true;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

declare global {
  interface Window {
    __deferredPWAInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() =>
      typeof window !== "undefined"
        ? window.__deferredPWAInstallPrompt || null
        : null
    );
  const [isInstalled, setIsInstalled] = useState<boolean>(() =>
    detectStandalone()
  );
  const [isPermanentlyDismissed, setIsPermanentlyDismissed] =
    useState<boolean>(() => {
      try {
        return localStorage.getItem(PWA_DONT_SHOW_KEY) === "true";
      } catch {
        return false;
      }
    });

  useEffect(() => {
    const syncFromWindow = () => {
      if (window.__deferredPWAInstallPrompt) {
        setDeferredPrompt(window.__deferredPWAInstallPrompt);
      }
    };

    syncFromWindow();

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayModeChange = () => {
      setIsInstalled(detectStandalone());
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__deferredPWAInstallPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      window.__deferredPWAInstallPrompt = null;
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("satsetify-pwa-prompt-ready", syncFromWindow);
    window.addEventListener("appinstalled", handleAppInstalled);
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleDisplayModeChange);
    }

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("satsetify-pwa-prompt-ready", syncFromWindow);
      window.removeEventListener("appinstalled", handleAppInstalled);
      if (typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", handleDisplayModeChange);
      }
    };
  }, []);

  const install = useCallback(async (): Promise<boolean> => {
    const promptToUse = deferredPrompt || window.__deferredPWAInstallPrompt;
    if (!promptToUse) return false;
    try {
      await promptToUse.prompt();
      const { outcome } = await promptToUse.userChoice;
      setDeferredPrompt(null);
      window.__deferredPWAInstallPrompt = null;
      if (outcome === "accepted") {
        setIsInstalled(true);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [deferredPrompt]);

  const markPermanentlyDismissed = useCallback(() => {
    try {
      localStorage.setItem(PWA_DONT_SHOW_KEY, "true");
    } catch {
      // ignore storage errors
    }
    setIsPermanentlyDismissed(true);
  }, []);

  return {
    isInstallable: Boolean(deferredPrompt) && !isInstalled,
    isInstalled,
    isPermanentlyDismissed,
    install,
    markPermanentlyDismissed,
  };
}
