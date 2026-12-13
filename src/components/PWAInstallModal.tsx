import React, { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface PWAInstallModalProps {
  isOpen: boolean;
  isInstallable: boolean;
  onInstall: () => Promise<boolean>;
  onDismiss: (dontShowAgain: boolean) => void;
}

export default function PWAInstallModal({
  isOpen,
  isInstallable,
  onInstall,
  onDismiss,
}: PWAInstallModalProps) {
  const { t } = useLanguage();
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDontShowAgain(false);
      setIsInstalling(false);
    }
  }, [isOpen]);

  if (!isOpen || !isInstallable) return null;

  const handleClose = () => {
    onDismiss(dontShowAgain);
  };

  const handleYesClick = async () => {
    setIsInstalling(true);
    try {
      await onInstall();
    } finally {
      setIsInstalling(false);
      onDismiss(dontShowAgain);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[105] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
    >
      <div
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm animate-fade-in"
        onClick={handleClose}
      />

      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl relative animate-slide-up text-slate-100 p-6">
        <button
          type="button"
          onClick={handleClose}
          aria-label={t("Tutup", "Close")}
          className="absolute top-3 right-3 w-11 h-11 flex items-center justify-center text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/70 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pr-8">
          <h2
            id="pwa-install-title"
            className="text-lg font-bold font-display text-slate-100 leading-snug"
          >
            {t("Pasang Aplikasi SatSetify?", "Install SatSetify App?")}
          </h2>

          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            {t(
              "Pasang SatSetify di perangkat kamu untuk akses lebih cepat langsung dari layar utama atau desktop.",
              "Install SatSetify on your device for faster access right from your home screen or desktop."
            )}
          </p>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={handleYesClick}
            disabled={isInstalling}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer disabled:opacity-70"
          >
            {isInstalling ? t("Memasang...", "Installing...") : t("Ya", "Yes")}
          </button>
          <button
            type="button"
            onClick={handleClose}
            disabled={isInstalling}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 transition-colors cursor-pointer disabled:opacity-70"
          >
            {t("Tidak", "No")}
          </button>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-800/80">
          <label className="inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer select-none group">
            <span className="relative flex items-center justify-center w-5 h-5">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="peer sr-only"
              />
              <span className="w-5 h-5 rounded-md border border-slate-600 bg-slate-950 peer-checked:bg-emerald-500 peer-checked:border-emerald-500 transition-colors flex items-center justify-center">
                {dontShowAgain && (
                  <Check className="w-3.5 h-3.5 text-slate-950 stroke-[3]" />
                )}
              </span>
            </span>
            <span className="text-xs sm:text-sm text-slate-300 group-hover:text-slate-100 transition-colors">
              {t("Jangan tampilkan lagi", "Don't show again")}
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
