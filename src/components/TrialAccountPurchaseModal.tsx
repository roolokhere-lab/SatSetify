import React, { useState } from "react";
import { 
  X, 
  Sparkles, 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  Tag,
  KeyRound,
  Copy,
  Check
} from "lucide-react";
import { TransactionInfo } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface TrialAccountPurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (info: TransactionInfo) => void;
  onOpenLogin?: () => void;
}

export default function TrialAccountPurchaseModal({ 
  isOpen, 
  onClose, 
  onSuccess,
  onOpenLogin 
}: TrialAccountPurchaseModalProps) {
  const { t } = useLanguage();
  const [claimedCode, setClaimedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const LYNK_CHECKOUT_URL = "http://lynk.id/satsetify/kyq1v5v29rwv/checkout";

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleEnterPortal = async (codeToUse: string) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/checkout/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeToUse })
      });

      const data = await res.json();
      if (res.ok && data.success && data.transaction) {
        onSuccess(data.transaction);
        onClose();
      } else {
        setErrorMsg(data.error || t("Kode tidak dapat diaktivasi.", "Unable to activate code."));
      }
    } catch (err) {
      setErrorMsg(t("Gagal mengaktifkan sesi portal.", "Failed to activate portal session."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2.5 sm:p-4">
      <div 
        className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"
        onClick={onClose}
      ></div>

      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden relative animate-fade-in text-slate-100 flex flex-col max-h-[92vh]">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-slate-950 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 p-0.5 shadow-md flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-amber-400">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </div>
            <div>
              <h3 className="font-display text-sm sm:text-lg font-bold text-slate-100 flex items-center gap-1.5 sm:gap-2">
                <span>{t("Waktu Sesi Berakhir", "Session Time Ended")}</span>
                <span className="text-[9px] sm:text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 px-1.5 sm:px-2 py-0.5 rounded-full border border-amber-500/30">
                  TRIAL ACCOUNT
                </span>
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                {t("Lanjutkan akses penuh dengan Trial Account (60 Menit)", "Continue full access with a Trial Account (60 Minutes)")}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5">
          {!claimedCode ? (
            <>
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-purple-950/30 to-slate-900 border border-amber-500/30 space-y-3 relative overflow-hidden">
                <div className="absolute top-3 right-3">
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 px-2.5 py-1 rounded-full border border-rose-500/30 animate-pulse">
                    <Tag className="w-3 h-3" />
                    {t("HEMAT 63%", "SAVE 63%")}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
                    {t("PROMO TERBATAS • TRIAL ACCOUNT", "LIMITED PROMO • TRIAL ACCOUNT")}
                  </h4>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl sm:text-3xl font-black font-display text-emerald-400">
                      Rp 25.000
                    </span>
                    <span className="text-sm font-mono text-slate-500 line-through">
                      Rp 69.000
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {t(
                    "Dapatkan kode TRIAL ACCOUNT resmi untuk membuka sesi uji coba dengan seluruh Fitur Sat-Set aktif tanpa batasan.",
                    "Get an official TRIAL ACCOUNT code to unlock an extended session with every Sat-Set feature active."
                  )}
                </p>

                <a
                  href={LYNK_CHECKOUT_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-xl font-display font-bold text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wider uppercase cursor-pointer min-h-[44px]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t("BELI TRIAL ACCOUNT (Rp 25.000) VIA LYNK.ID", "BUY TRIAL ACCOUNT (Rp 25.000) VIA LYNK.ID")}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-2.5 text-xs text-red-400">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {onOpenLogin && (
                <div className="pt-2 border-t border-slate-800/80 text-center">
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-bold hover:underline cursor-pointer text-xs"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>{t("Sudah memiliki Kode SSTF? Login di sini →", "Already have an SSTF Code? Sign in here →")}</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-5 text-center py-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display text-lg font-bold text-slate-100">
                  {t("Kode Trial Account Dibuat!", "Trial Account Code Created!")}
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  {t(
                    "Kode TRIAL ACCOUNT ini siap digunakan untuk mencoba seluruh fitur Sat-Set.",
                    "This TRIAL ACCOUNT code is ready to unlock all Sat-Set features."
                  )}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30 space-y-2">
                <p className="text-[11px] font-mono text-slate-500 uppercase">
                  {t("KODE SSTF TRIAL ACCOUNT KAMU", "YOUR SSTF TRIAL ACCOUNT CODE")}
                </p>
                <div className="flex items-center justify-center gap-2 font-mono text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-rose-300 to-emerald-400 tracking-widest">
                  {claimedCode}
                </div>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(claimedCode)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? t("Kode Disalin", "Code Copied") : t("Salin Kode", "Copy Code")}</span>
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1 text-left flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-200">{t("Ketentuan Trial Account:", "Trial Account Terms:")}</strong>
                  <p>{t("Akses Trial Account akan otomatis aktif setelah kamu menekan tombol di bawah.", "Trial Account access activates immediately when you click the button below.")}</p>
                </div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleEnterPortal(claimedCode)}
                className="w-full py-4 px-4 rounded-xl font-display font-black text-slate-950 bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 hover:from-amber-300 hover:to-emerald-300 shadow-xl shadow-amber-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm tracking-wider uppercase cursor-pointer"
              >
                {loading ? (
                  <span>{t("Mengaktifkan Sesi 60 Menit...", "Activating 60-Min Session...")}</span>
                ) : (
                  <>
                    <span>{t("MASUK KE PORTAL SEKARANG (60 MENIT)", "ENTER PORTAL NOW (60 MIN)")}</span>
                    <ArrowRight className="w-4 h-4 text-slate-950" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
