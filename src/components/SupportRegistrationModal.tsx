import React, { useState } from "react";
import { Sparkles, X, Mail, ArrowRight, AlertCircle, RefreshCw, Heart, ExternalLink, Coffee } from "lucide-react";
import { TransactionInfo } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface SupportRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (info: TransactionInfo) => void;
}

export default function SupportRegistrationModal({ isOpen, onClose, onSuccess }: SupportRegistrationModalProps) {
  const { lang, t } = useLanguage();
  const [email, setEmail] = useState("");
  const [saweriaCode, setSaweriaCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const handleRegisterSupport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrorMsg(t("Alamat email wajib diisi.", "Email address is required."));
      return;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg(t("Pastikan email yang didaftarkan aktif dan benar.", "Please ensure the email address is active and valid."));
      return;
    }

    setErrorMsg("");
    setLoading(true);

    setTimeout(() => {
      onSuccess({
        id: `SSTF-SUPPORT-${Date.now()}`,
        name: "Support User",
        email: email.trim(),
        paymentMethod: "SUPPORT_TRIAL",
        amount: 0,
        saweriaCode: saweriaCode.trim() || undefined,
        status: "COMPLETED",
        date: new Date().toISOString()
      });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden relative animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Coffee className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 animate-pulse" />
            </div>
            <div>
              <h3 className="font-display text-sm sm:text-base font-bold text-slate-100 flex items-center gap-1.5">
                <span>Support SatSetify</span>
                <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400">
                {t("Lanjutkan uji coba portal 60 menit", "Continue 60-minute portal trial")}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100 transition-colors p-1.5 rounded-full hover:bg-slate-800 min-w-[32px] min-h-[32px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 text-left space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-2">
            <p className="leading-relaxed">
              {lang === "en" ? (
                <>Your initial <strong>8-minute</strong> trial session has ended! Help support SatSetify &amp; our servers via <strong>Saweria</strong>, or enter your active email to unlock an extra <strong>60-minute</strong> session.</>
              ) : (
                <>Waktu uji coba awal <strong>8 menit</strong> kamu telah selesai! Bantu dukung kelangsungan &amp; server SatSetify via <strong>Saweria</strong>, atau masukkan email aktifmu untuk membuka sesi tambahan <strong>60 menit</strong>.</>
              )}
            </p>
            <a 
              href="https://saweria.co/satsetify" 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>{t("Traktir di Saweria (saweria.co/satsetify)", "Support on Saweria (saweria.co/satsetify)")}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2.5 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleRegisterSupport} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">{t("Alamat Email Aktif *", "Active Email Address *")}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
                <input 
                  type="email" 
                  required
                  placeholder={t("emailkamu@gmail.com", "youremail@gmail.com")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
                />
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">{t("Pastikan email yang didaftarkan aktif dan benar.", "Make sure the email you enter is active and valid.")}</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">{t("Kode / Catatan Saweria (Opsional)", "Saweria Code / Note (Optional)")}</label>
              <input 
                type="text" 
                placeholder={t("Contoh: SAWERIA-9600 atau nama donatur", "Example: SAWERIA-9600 or donor name")}
                value={saweriaCode}
                onChange={(e) => setSaweriaCode(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl font-display font-black text-slate-950 bg-gradient-to-r from-sky-400 via-emerald-300 to-sky-400 hover:from-sky-300 hover:to-emerald-200 shadow-lg shadow-sky-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm tracking-wider uppercase disabled:opacity-50 cursor-pointer min-h-[46px]"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>{t("Memproses Akses...", "Processing Access...")}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  <span>{t("BUKA PORTAL 60 MENIT", "UNLOCK 60-MINUTE PORTAL")}</span>
                  <ArrowRight className="w-4 h-4 text-slate-950" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
