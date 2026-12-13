import React, { useState } from "react";
import { X, KeyRound, Mail, ArrowRight, AlertCircle, CheckCircle2, Shield, ExternalLink } from "lucide-react";
import { TransactionInfo } from "../types";
import { saveTransactionToDatabase } from "../lib/transactionService";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (transaction: TransactionInfo) => void;
  onOpenFreeTrial?: () => void;
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess, onOpenFreeTrial }: LoginModalProps) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const cleanEmail = email.trim();

    if (!cleanCode && !cleanEmail) {
      setErrorMsg(t("Masukkan Kode SSTF atau Email terdaftar kamu.", "Please enter your SSTF Code or registered Email."));
      return;
    }

    if (cleanCode.startsWith("SSTF-ADMIN-") && !cleanEmail) {
      setErrorMsg(t("Akses khusus admin memerlukan Kode SSTF dan Email wajib diisi.", "Admin access requires both your SSTF Code and Email."));
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/checkout/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: cleanCode,
          email: cleanEmail,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success && data.transaction) {
        try {
          await saveTransactionToDatabase(data.transaction, user?.uid);
        } catch (dbErr) {
          console.warn("Firestore sync warning in LoginModal:", dbErr);
        }

        const isPausableTrial =
          data.transaction.paymentMethod === "EMAIL_TRIAL" ||
          data.transaction.paymentMethod === "INSTAGRAM_TRIAL" ||
          data.transaction.paymentMethod === "TRIAL_ACCOUNT" ||
          data.transaction.paymentMethod === "FREE_TRIAL_9M" ||
          data.transaction.paymentMethod === "SUPPORT_TRIAL";

        const isTxExpired =
          data.isExpired ||
          data.transaction.durationSeconds === 0 ||
          (!isPausableTrial &&
            data.transaction.expiresAt &&
            new Date(data.transaction.expiresAt).getTime() <= Date.now());

        if (isTxExpired) {
          localStorage.setItem("satsetify_expired_" + data.transaction.id, "true");
          setSuccessMsg(t("Memverifikasi email... Membuka sesi.", "Verifying email... Opening session."));
        } else {
          setSuccessMsg(
            t(
              `Akses Diverifikasi! Selamat datang kembali, ${data.transaction.name}.`,
              `Access Verified! Welcome back, ${data.transaction.name}.`
            )
          );
        }

        setTimeout(() => {
          onLoginSuccess(data.transaction);
          onClose();
        }, 400);
      } else {
        setErrorMsg(
          data.error ||
            t(
              "Kode SSTF atau email tidak ditemukan. Pastikan Kode SSTF yang kamu masukkan sudah benar.",
              "SSTF Code or email not found. Please verify that your SSTF Code is correct."
            )
        );
      }
    } catch (err) {
      setErrorMsg(t("Gagal terhubung ke server. Periksa koneksi internet kamu.", "Failed to connect to the server. Please check your internet connection."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6 text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-slate-100">
                {t("Akses Portal SatSetify", "SatSetify Portal Access")}
              </h2>
              <p className="text-xs text-slate-400">
                {t("Masuk dengan Kode SSTF atau Email", "Sign in with your SSTF Code or Email")}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1.5 flex items-center justify-between">
              <span>{t("Kode SSTF", "SSTF Code")}</span>
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder={t("Masukkan kode SSTF mu...", "Enter your SSTF code...")}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm font-mono placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 transition-all uppercase"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1.5">
              <span>{t("Email Terdaftar", "Registered Email")}</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("emailkamu@gmail.com", "youremail@gmail.com")}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 transition-all"
              />
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex flex-col gap-2.5">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
              <div className="pt-2 border-t border-red-500/20 text-slate-200">
                <a 
                  href="https://lynk.id/satsetify" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center justify-center gap-1.5 w-full py-1.5 px-3 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 rounded-lg border border-emerald-500/30 text-[11px] font-semibold transition-colors"
                >
                  <span>{t("Dapatkan Kode SSTF", "Get an SSTF Code")}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {/* Success Message */}
          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-emerald-500 text-slate-950 font-bold font-display hover:bg-emerald-400 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <span>{t("Memeriksa Kode SSTF...", "Verifying SSTF Code...")}</span>
            ) : (
              <>
                <span>{t("Masuk Ke Portal SatSetify", "Enter SatSetify Portal")}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Belum Punya Kode SSTF Link */}
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenFreeTrial) {
                  onOpenFreeTrial();
                }
              }}
              className="text-xs text-slate-400 hover:text-emerald-400 transition-colors inline-flex items-center justify-center gap-1.5 group cursor-pointer py-1"
            >
              <span>{t("Belum punya kode SSTF?", "Don't have an SSTF code yet?")}</span>
              <span className="text-emerald-400 font-semibold underline underline-offset-4 group-hover:text-emerald-300">
                {t("Akses Uji Coba Gratis Email →", "Get Free Email Trial →")}
              </span>
            </button>
          </div>
        </form>

        {/* Footer info */}
        <div className="mt-4 pt-3.5 border-t border-slate-800/80 text-center text-xs text-slate-400">
          <div className="inline-flex items-center gap-1.5 text-slate-400 font-medium mb-1">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t("Verifikasi Kode Aman & Terenkripsi", "Secure & Encrypted Code Verification")}</span>
          </div>
          <p className="text-[10px] text-slate-500">
            {t(
              "Akses langsung diberikan secara otomatis setelah verifikasi kode transaksi valid.",
              "Access is granted automatically as soon as your transaction code is verified."
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
