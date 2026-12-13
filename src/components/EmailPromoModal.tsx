import React, { useState, useEffect } from "react";
import { Mail, ArrowRight, CheckCircle2, X, Clock } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface EmailPromoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
  onOpenInstagramPromo?: () => void;
  isAfterFree9Expired?: boolean;
}

export default function EmailPromoModal({
  isOpen,
  onClose,
  onOpenLogin,
  onOpenInstagramPromo,
  isAfterFree9Expired = false
}: EmailPromoModalProps) {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg("");
      setIsSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setErrorMsg(t("Masukin alamat email yang valid ya.", "Please enter a valid email address."));
      return;
    }
    
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/promo/email-claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      
      const data = await res.json();
      
      if (res.ok && data.success) {
        setIsSuccess(true);
      } else {
        setErrorMsg(data.error || t("Gagal memproses email. Coba lagi.", "Failed to process email. Please try again."));
      }
    } catch (err) {
      setErrorMsg(t("Gangguan koneksi ke server. Coba lagi ya.", "Server connection issue. Please try again."));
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
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-700 rounded-full transition-colors z-10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8">
          <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center mb-5 mx-auto ${
            isAfterFree9Expired ? "bg-amber-500/15 text-amber-400 border border-amber-500/30" : "bg-emerald-500/10 text-emerald-400"
          }`}>
            {isAfterFree9Expired ? <Clock className="w-7 h-7 sm:w-8 sm:h-8" /> : <Mail className="w-7 h-7 sm:w-8 sm:h-8" />}
          </div>

          {isAfterFree9Expired && !isSuccess && (
            <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs text-center leading-relaxed">
              {t(
                "Waktu uji coba gratis tanpa email di perangkat ini sudah berakhir.",
                "Your email-free trial session on this device has ended."
              )}
            </div>
          )}
          
          <h2 className="text-xl sm:text-2xl font-bold text-center font-display mb-2">
            {isAfterFree9Expired
              ? t("Lanjut Uji Coba Via Email", "Continue Trial via Email")
              : t("Akses Uji Coba Gratis", "Free Trial Access")}
          </h2>
          <p className="text-slate-400 text-center text-sm mb-6">
            {isAfterFree9Expired
              ? t(
                  "Masukkan email aktif kamu buat dapetin kode SSTF uji coba tambahan secara gratis!",
                  "Enter your active email to receive a bonus SSTF trial code for free!"
                )
              : t(
                  "Masukin email aktif lo buat dapetin kode akses nyobain SatSetify secara gratis!",
                  "Enter your active email to get your free SatSetify trial access code!"
                )}
          </p>

          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  {t("Alamat Email *", "Email Address *")}
                </label>
                <input
                  type="email"
                  required
                  placeholder={t("nama@email.com", "name@email.com")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder:text-slate-700"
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
                    <span>{t("Kirim Kode Akses", "Send Access Code")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="pt-3.5 text-center border-t border-slate-850 space-y-1.5 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenInstagramPromo) {
                      onOpenInstagramPromo();
                    }
                  }}
                  className="text-xs text-pink-400 hover:text-pink-300 font-bold inline-flex items-center justify-center gap-1.5 hover:underline transition-all group cursor-pointer bg-transparent border-0 p-0"
                >
                  <span>
                    {t(
                      "Mau coba dapatkan kode akses gratis lainnya? →",
                      "Want to claim another free access code? →"
                    )}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6 animate-fade-in">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-emerald-400 font-medium text-sm mb-1">
                  {t("Berhasil Terkirim!", "Sent Successfully!")}
                </p>
                <p className="text-slate-400 text-xs">
                  {t(
                    `Kode SSTF udah dikirim ke ${email}. Cek kotak masuk atau folder spam ya!`,
                    `Your SSTF code has been sent to ${email}. Check your inbox or spam folder!`
                  )}
                </p>
              </div>

              <button
                onClick={onOpenLogin}
                className="w-full py-3.5 rounded-xl text-sm font-bold text-slate-950 bg-emerald-500 hover:bg-emerald-400 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{t("Gass Login Sekarang", "Login Now")}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
