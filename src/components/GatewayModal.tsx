import React from "react";
import { X, Network } from "lucide-react";
import AIGatewayPortal from "./AIGatewayPortal";
import { useLanguage } from "../context/LanguageContext";

interface GatewayModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme?: "light" | "dark";
  userEmail?: string;
  onToast?: (msg: string) => void;
}

export const GatewayModal: React.FC<GatewayModalProps> = ({
  isOpen,
  onClose,
  theme = "dark",
  userEmail,
  onToast
}) => {
  const { t } = useLanguage();
  if (!isOpen) return null;

  const isLight = theme === "light";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div 
        className={`${
          isLight ? "bg-white text-slate-800" : "bg-slate-900 text-slate-100"
        } border border-slate-800 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-slide-up relative`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className={`p-4 sm:p-5 border-b ${
          isLight ? "border-slate-200 bg-slate-50" : "border-slate-800 bg-slate-950/90"
        } flex items-center justify-between gap-4 sticky top-0 z-10`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0 shadow-inner">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg">
                SatSet Smart Gateway
              </h3>
              <p className="text-xs text-teal-500 font-medium">
                {t(
                  "Pintu gerbang konektivitas tools kerja & integrasi perangkat lunak",
                  "Connectivity hub for workspace tools & software integrations"
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`w-9 h-9 rounded-xl ${
              isLight ? "bg-slate-200 hover:bg-slate-300 text-slate-700" : "bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100"
            } flex items-center justify-center transition-colors cursor-pointer shrink-0`}
            title={t("Tutup", "Close")}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto">
          <AIGatewayPortal 
            onToast={onToast}
            userEmail={userEmail}
            theme={theme}
            isModal={true}
          />
        </div>

        {/* Modal Footer */}
        <div className={`p-4 border-t ${
          isLight ? "border-slate-200 bg-slate-50" : "border-slate-800 bg-slate-950"
        } flex items-center justify-between gap-3 text-xs`}>
          <span className="text-slate-500 hidden sm:inline">
            {t(
              "Status sistem aktif • Latensi rendah • Auto-failover",
              "System active • Low latency • Auto-failover"
            )}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl transition-all cursor-pointer shadow-sm active:scale-95"
          >
            {t("Tutup Jendela", "Close Window")}
          </button>
        </div>
      </div>
    </div>
  );
};
