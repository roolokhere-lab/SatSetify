import React, { useState, useEffect } from "react";
import { 
  X, 
  Sparkles, 
  Copy, 
  Check, 
  ExternalLink, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  MessageSquare,
  Send,
  KeyRound,
  Loader2
} from "lucide-react";
import { TransactionInfo } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (info: TransactionInfo) => void;
  onOpenLogin?: () => void;
}

export default function CheckoutModal({ isOpen, onClose, onSuccess, onOpenLogin }: CheckoutModalProps) {
  const { t } = useLanguage();
  const [instagramUsername, setInstagramUsername] = useState("");
  const [copiedComment, setCopiedComment] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [hasFollowed, setHasFollowed] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setHasFollowed(false);
      setErrorMsg("");
      setGeneratedCode(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const targetComment = "coba satsetify";
  const reelUrl = "https://www.instagram.com/reel/DcTyHXhuCgB/?utm_source=ig_web_copy_link&igsi=NTc4MTIwNjQ2YQ==";
  const profileUrl = "https://www.instagram.com/satsetify/";
  const dmInstagramUrl = "https://ig.me/m/satsetify";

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

  const handleFollowClick = () => {
    setHasFollowed(true);
    if (errorMsg) setErrorMsg("");
  };

  const executeClaim = async (cleanUser: string) => {
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/promo/instagram-claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instagramUsername: cleanUser,
          commentText: targetComment,
          hasFollowed: hasFollowed
        })
      });

      const data = await res.json();
      if (res.ok && data.success && data.code) {
        setGeneratedCode(data.code);
        setErrorMsg("");
      } else {
        setErrorMsg(data.error || t("Gagal membuat kode promo. Pastikan akun kamu sudah follow @satsetify.", "Failed to generate promo code. Make sure you follow @satsetify."));
      }
    } catch (err) {
      setErrorMsg(t("Terjadi gangguan koneksi ke server. Silakan coba beberapa saat lagi.", "Connection error to the server. Please try again shortly."));
    } finally {
      setLoading(false);
    }
  };

  const handleClaimCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = instagramUsername.trim().replace(/^@/, "");

    if (!cleanUser) {
      setErrorMsg(t("Masukkan username Instagram kamu.", "Enter your Instagram username."));
      return;
    }

    await executeClaim(cleanUser);
  };

  const handleEnterPortalWithCode = async (codeToUse: string) => {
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"
        onClick={onClose}
      ></div>

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden relative animate-fade-in text-slate-100 flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-950 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-pink-500/10 border border-pink-500/30 rounded-xl flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-pink-400" />
            </div>
            <div>
              <h3 className="font-display text-sm sm:text-base font-bold text-slate-100 flex items-center gap-1.5">
                <span>{t("Coba SatSetify", "Try SatSetify")}</span>
                <span className="text-[10px] font-mono font-bold bg-pink-500/20 text-pink-300 px-2 py-0.5 rounded-full border border-pink-500/30">
                  FREE ACCOUNT
                </span>
              </h3>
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

        <div className="p-5 overflow-y-auto space-y-4">
          {!generatedCode ? (
            <>
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <span>1. Follow @satsetify</span>
                      {hasFollowed && (
                        <span className="text-[10px] text-emerald-400 font-mono font-semibold">✓</span>
                      )}
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate">
                      {t("Wajib follow akun resmi SatSetify", "Must follow the official SatSetify account")}
                    </p>
                  </div>
                  <a 
                    href={profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={handleFollowClick}
                    className="px-3 py-1.5 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 text-xs font-semibold flex items-center gap-1.5 transition-all border border-pink-500/30 shrink-0 cursor-pointer"
                  >
                    <span>Follow</span>
                    <ExternalLink className="w-3 h-3 text-pink-400" />
                  </a>
                </div>

                <div className="border-t border-slate-850"></div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-200">
                      {t("2. Komen Reels / DM Instagram", "2. Comment Reels / Instagram DM")}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    <a 
                      href={reelUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium flex items-center justify-center gap-1.5 transition-all text-center"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                      <span className="text-[11px]">{t("Komen di Reels", "Comment on Reels")}</span>
                      <ExternalLink className="w-3 h-3 text-slate-500" />
                    </a>

                    <a 
                      href={dmInstagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium flex items-center justify-center gap-1.5 transition-all text-center"
                    >
                      <Send className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                      <span className="text-[11px]">{t("DM Instagram", "DM Instagram")}</span>
                      <ExternalLink className="w-3 h-3 text-slate-500" />
                    </a>
                  </div>

                  <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 gap-2">
                    <span className="font-mono text-[11px] text-pink-300 font-medium truncate select-all">
                      &quot;{targetComment}&quot;
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyComment}
                      className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] font-medium flex items-center gap-1 transition-all cursor-pointer border border-slate-700 shrink-0"
                    >
                      {copiedComment ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">{t("Tersalin", "Copied")}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>{t("Salin", "Copy")}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <form onSubmit={handleClaimCode} className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    {t("Username Instagram Kamu *", "Your Instagram Username *")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-slate-500 font-mono text-sm">@</span>
                    <input 
                      type="text" 
                      placeholder={t("username_kamu", "your_username")}
                      value={instagramUsername}
                      onChange={(e) => {
                        setInstagramUsername(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      className="w-full pl-8 pr-4 py-2.5 text-sm bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all font-mono"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl space-y-2 text-xs text-red-400 animate-fade-in">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span className="leading-tight">{errorMsg}</span>
                    </div>
                    {errorMsg.toLowerCase().includes("belum ditemukan") && (
                      <div className="pt-1.5 border-t border-red-500/20 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-300">{t("Belum follow?", "Haven't followed yet?")}</span>
                        <a 
                          href={profileUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={handleFollowClick}
                          className="px-2.5 py-1 bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 font-semibold rounded-lg text-[11px] flex items-center gap-1 border border-pink-500/30 transition-all cursor-pointer"
                        >
                          <span>{t("Follow Sekarang", "Follow Now")}</span>
                          <ExternalLink className="w-3 h-3 text-pink-300" />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl font-display font-bold text-slate-950 bg-gradient-to-r from-pink-500 via-rose-400 to-amber-400 hover:from-pink-400 hover:to-amber-300 shadow-lg shadow-pink-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wider uppercase disabled:opacity-50 cursor-pointer min-h-[44px]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                      <span>{t("Memverifikasi Follow & Klaim...", "Verifying Follow & Claiming...")}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>{t("KLAIM KODE SSTF FREE ACCOUNT", "CLAIM FREE ACCOUNT SSTF CODE")}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {onOpenLogin && (
                <div className="pt-2 border-t border-slate-850 text-center">
                  <span className="text-[11px] text-slate-500 mr-1.5">{t("Sudah punya Kode SSTF?", "Already have an SSTF Code?")}</span>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold hover:underline cursor-pointer text-xs"
                  >
                    <KeyRound className="w-3 h-3" />
                    <span>{t("Login di sini →", "Sign in here →")}</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4 text-center py-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-slate-100">
                  {t("Kode Free Account Siap!", "Free Account Code Ready!")}
                </h3>
                <p className="text-xs text-slate-400">
                  {t("Gunakan kode di bawah untuk akses penuh fitur SatSetify.", "Use the code below for full SatSetify access.")}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                <div className="text-[11px] text-slate-400 uppercase tracking-wider">{t("KODE AKSES INSTANT:", "INSTANT ACCESS CODE:")}</div>
                <div className="flex items-center justify-center gap-2 font-mono text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-rose-300 to-amber-400 tracking-wider">
                  <span>{generatedCode}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(generatedCode)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer border border-slate-700"
                    title={t("Salin Kode", "Copy Code")}
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-pink-400" />}
                  </button>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-400 bg-emerald-400/10 py-1 px-2.5 rounded-lg border border-emerald-400/20 font-medium">
                  <Sparkles className="w-3 h-3" />
                  <span>{t("Free Trial Account • Aktif", "Free Trial Account • Active")}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleEnterPortalWithCode(generatedCode)}
                className="w-full py-3.5 px-4 rounded-xl font-display font-black text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 hover:from-emerald-300 hover:to-teal-200 shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wider uppercase cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                    <span>{t("Mengaktifkan Sesi...", "Activating Session...")}</span>
                  </>
                ) : (
                  <>
                    <span>{t("MASUK KE PORTAL SEKARANG", "ENTER PORTAL NOW")}</span>
                    <ArrowRight className="w-4 h-4" />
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
