import React, { useState } from "react";
import { 
  X, 
  Instagram, 
  Sparkles, 
  Copy, 
  Check, 
  ExternalLink, 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  MessageSquare,
  ShieldCheck
} from "lucide-react";
import { TransactionInfo } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface InstagramPromoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (transaction: TransactionInfo) => void;
}

export default function InstagramPromoModal({ isOpen, onClose, onSuccess }: InstagramPromoModalProps) {
  const { t } = useLanguage();
  const [instagramUsername, setInstagramUsername] = useState("");
  const [copiedComment, setCopiedComment] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [hasFollowed, setHasFollowed] = useState(false);
  const [hasCommented, setHasCommented] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);

  if (!isOpen) return null;

  const targetComment = "coba satsetify";
  const reelUrl = "https://www.instagram.com/reel/DcTyHXhuCgB/?utm_source=ig_web_copy_link&igsi=NTc4MTIwNjQ2YQ==";
  const profileUrl = "https://www.instagram.com/satsetify";

  const handleCopyComment = () => {
    navigator.clipboard.writeText(targetComment);
    setCopiedComment(true);
    setTimeout(() => setCopiedComment(false), 2500);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleClaimCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = instagramUsername.trim().replace(/^@/, "");

    if (!cleanUser) {
      setErrorMsg(t("Masukkan username Instagram kamu untuk klaim.", "Enter your Instagram username to claim."));
      return;
    }

    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/promo/instagram-claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instagramUsername: cleanUser,
          commentText: targetComment
        })
      });

      const data = await res.json();
      if (res.ok && data.success && data.code) {
        setGeneratedCode(data.code);
      } else {
        setErrorMsg(data.error || t("Gagal membuat kode promo. Silakan coba lagi.", "Failed to generate promo code. Please try again."));
      }
    } catch (err) {
      setErrorMsg(t("Terjadi gangguan koneksi ke server. Coba beberapa saat lagi.", "Connection error to the server. Please try again shortly."));
    } finally {
      setLoading(false);
    }
  };

  const handleEnterPortalWithCode = async (codeToUse: string) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/checkout/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: codeToUse
        })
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"
        onClick={onClose}
      ></div>

      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden relative animate-fade-in text-slate-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-slate-950 border-b border-slate-800 shrink-0">
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
              <span>{t("Akses Uji Coba Gratis", "Free Trial Access")}</span>
            </h3>
            <p className="text-xs text-slate-400">
              {t("Follow & komen di Reel untuk klaim kode akses", "Follow & comment on our Reel to claim your access code")}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {!generatedCode ? (
            <>
              <div className="space-y-3">
                {/* Step 1: Follow IG */}
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-pink-500/10 text-pink-400 border border-pink-500/20 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                      1
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-200">
                        Follow @satsetify
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {t("Follow akun Instagram resmi SatSetify", "Follow the official SatSetify Instagram account")}
                      </p>
                    </div>
                  </div>

                  <a 
                    href={profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setHasFollowed(true)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-all border border-slate-700 hover:border-pink-500/40 shrink-0 cursor-pointer shadow-sm"
                  >
                    <span>{t("Follow IG", "Follow IG")}</span>
                    <ExternalLink className="w-3 h-3 text-pink-400" />
                  </a>
                </div>

                {/* Step 2: Comment on Reel */}
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 gap-2">
                    <span className="font-mono text-xs text-pink-300 font-bold tracking-wide select-all">
                      &quot;{targetComment}&quot;
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyComment}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer border border-slate-700"
                    >
                      {copiedComment ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">{t("Tersalin", "Copied")}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>{t("Salin Teks", "Copy Text")}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-pink-500/10 text-pink-400 border border-pink-500/20 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                        2
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-200">
                          {t("Komen di Reel SatSetify", "Comment on SatSetify Reel")}
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          {t("Ketik kalimat:", "Comment phrase:")} <strong className="text-pink-300 font-mono">coba satsetify</strong>
                        </p>
                      </div>
                    </div>

                    <a 
                      href={reelUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setHasCommented(true)}
                      className="px-3 py-1.5 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 text-pink-300 border border-pink-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>{t("Buka Reel", "Open Reel")}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex flex-col gap-2.5 text-xs text-red-400">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                  {errorMsg.includes("sudah pernah mengklaim") && (
                    <div className="mt-1 border-t border-red-500/20 pt-3">
                      <p className="text-slate-300 mb-2.5">{t("Ingin coba lebih lama? Dapatkan akun trial SatSetify:", "Want longer access? Get a SatSetify trial account:")}</p>
                      <a 
                        href="https://lynk.id/satsetify" 
                        target="_blank" 
                        rel="noreferrer" 
                        className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-400 rounded-xl hover:from-emerald-500/30 hover:to-teal-500/30 transition-all border border-emerald-500/30 font-bold shadow-sm"
                      >
                        {t("Dapatkan Kode TRIAL ACCOUNT", "Get TRIAL ACCOUNT Code")} <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleClaimCode} className="space-y-3 pt-1">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <span>{t("Username Instagram Kamu *", "Your Instagram Username *")}</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-slate-500 font-mono text-sm">@</span>
                    <input 
                      type="text" 
                      placeholder={t("username_kamu", "your_username")}
                      value={instagramUsername}
                      onChange={(e) => setInstagramUsername(e.target.value)}
                      className="w-full pl-8 pr-4 py-2.5 text-sm bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all font-mono"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {t(
                      "Pastikan sudah follow & komen di postingan Reel sebelum menekan tombol klaim.",
                      "Make sure you've followed & commented on the Reel before claiming."
                    )}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-xl font-display font-bold text-slate-950 bg-gradient-to-r from-pink-500 via-rose-400 to-amber-400 hover:from-pink-400 hover:to-amber-300 shadow-lg shadow-pink-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wider uppercase disabled:opacity-50 cursor-pointer min-h-[46px]"
                >
                  {loading ? (
                    <span>{t("Memverifikasi & Membuat Kode...", "Verifying & Generating Code...")}</span>
                  ) : (
                    <>
                      <span>{t("KLAIM KODE AKSES SSTF", "CLAIM SSTF ACCESS CODE")}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="space-y-5 text-center py-2">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display text-lg font-bold text-slate-100">
                  {t("Kode Promo Berhasil Dibuat!", "Promo Code Ready!")}
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  {t("Kode akses ini siap digunakan untuk mencoba seluruh fitur Sat-Set.", "This access code is ready to unlock all Sat-Set features.")}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-pink-500/30 space-y-2">
                <p className="text-[11px] font-mono text-slate-500 uppercase">
                  {t("KODE AKSES SSTF INSTAGRAM KAMU", "YOUR INSTAGRAM SSTF ACCESS CODE")}
                </p>
                <div className="flex items-center justify-center gap-2 font-mono text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-300 to-emerald-400 tracking-widest">
                  {generatedCode}
                </div>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(generatedCode)}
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
                  <strong className="text-slate-200">{t("Ketentuan Uji Coba:", "Trial Terms:")}</strong>
                  <p>{t("Akses uji coba akan otomatis aktif setelah kamu menekan tombol di bawah.", "Your trial session starts automatically once you click the button below.")}</p>
                </div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleEnterPortalWithCode(generatedCode)}
                className="w-full py-4 px-4 rounded-xl font-display font-black text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 hover:from-emerald-300 hover:to-teal-200 shadow-xl shadow-emerald-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm tracking-wider uppercase cursor-pointer"
              >
                {loading ? (
                  <span>{t("Mengaktifkan Sesi...", "Activating Session...")}</span>
                ) : (
                  <>
                    <span>{t("MASUK KE PORTAL SEKARANG", "ENTER PORTAL NOW")}</span>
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
