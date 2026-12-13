import React, { useState } from "react";
import { KeyRound, ArrowRight, CheckCircle2, X } from "lucide-react";
import { TransactionInfo } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface ChangeCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentEmail: string;
  onSuccess: (transaction: TransactionInfo) => void;
}

export default function ChangeCodeModal({ isOpen, onClose, currentEmail, onSuccess }: ChangeCodeModalProps) {
  const { t } = useLanguage();
  const [newCode, setNewCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode) {
      setErrorMsg(t("Masukkan Kode SSTF baru.", "Please enter a new SSTF code."));
      return;
    }
    
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/checkout/bind-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: currentEmail, newCode })
      });
      
      const data = await res.json();
      
      if (res.ok && data.success) {
        setSuccess(true);
        setTimeout(() => {
          onSuccess(data.transaction);
        }, 1500);
      } else {
        setErrorMsg(data.error || t("Gagal mengganti kode SSTF. Coba lagi.", "Failed to update SSTF code. Please try again."));
      }
    } catch (err) {
      setErrorMsg(t("Gangguan koneksi ke server. Coba lagi.", "Server connection error. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"
        onClick={onClose}
      ></div>
      
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden relative animate-fade-in text-slate-100 flex flex-col">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-700 rounded-full transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center mb-6 mx-auto">
            <KeyRound className="w-8 h-8" />
          </div>
          
          <h2 className="text-2xl font-bold text-center font-display mb-2">{t("Upgrade & Ganti Kode", "Upgrade & Switch Code")}</h2>
          <p className="text-slate-400 text-center text-sm mb-6">
            {t("Punya kode akses SSTF baru? Tautkan ke email kamu satset sekarang!", "Have a new SSTF access code? Link it to your email satset right now!")}
          </p>

          {!success ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  {t("Email Terdaftar", "Registered Email")}
                </label>
                <input
                  type="email"
                  disabled
                  value={currentEmail}
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  {t("Kode SSTF Baru *", "New SSTF Code *")}
                </label>
                <input
                  type="text"
                  required
                  placeholder="SSTF-..."
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-mono uppercase"
                />
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs text-center">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl text-sm font-bold text-slate-950 bg-emerald-500 hover:bg-emerald-400 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>{t("Tautkan Kode Sekarang", "Link Code Now")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-6 animate-fade-in text-center py-4">
              <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
                <CheckCircle2 className="w-10 h-10 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-emerald-400">{t("Kode Berhasil Ditautkan!", "Code Successfully Linked!")}</h3>
              <p className="text-slate-400 text-sm">
                {t("Akses portal kamu telah di-upgrade menggunakan kode SSTF yang baru.", "Your portal access has been upgraded with your new SSTF code.")}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
