import { useState, useEffect, useRef } from "react";
import { Send, Heart, CheckCircle2, MessageSquare, Sparkles, User, Mail, Briefcase, FileText, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Star, Clock, Check } from "lucide-react";
import { withEmoji } from "../utils/emoji";
import { useLanguage, AppLanguage } from "../context/LanguageContext";

export interface FeedbackItem {
  id: string;
  name: string;
  email: string;
  role?: string;
  category: "TESTIMONI" | "SARAN" | "PENGALAMAN";
  rating: number;
  message: string;
  createdAt: string;
  ownerNotifiedTo: string;
}

const getCategoryItems = (lang: AppLanguage): Record<string, { emoji: string; label: string }> => ({
  SARAN: {
    emoji: "💡",
    label: lang === "en" ? "Suggestions & Ideas" : "Saran & Masukan",
  },
  TESTIMONI: {
    emoji: "⭐",
    label: lang === "en" ? "Experience" : "Pengalaman",
  },
  PENGALAMAN: {
    emoji: "💬",
    label: lang === "en" ? "Story & Impressions" : "Cerita Kesan",
  },
});

const getCategoryBadgeInfo = (fb: FeedbackItem, lang: AppLanguage) => {
  if (fb.category === "SARAN") {
    return {
      label: lang === "en" ? "💡 Suggestions & Ideas" : "💡 Saran & Masukan",
      style: "bg-sky-500/15 text-sky-300 border-sky-500/30 font-semibold"
    };
  }
  if (fb.category === "PENGALAMAN") {
    return {
      label: lang === "en" ? "💬 Story & Impressions" : "💬 Cerita Kesan",
      style: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 font-semibold"
    };
  }
  return {
    label: lang === "en" ? "⭐ Experience" : "⭐ Pengalaman",
    style: "bg-amber-500/15 text-amber-300 border-amber-500/30 font-semibold"
  };
};

const formatVariedDate = (createdAtStr: string, lang: AppLanguage) => {
  const date = new Date(createdAtStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 60) {
    const mins = Math.max(1, diffMinutes);
    return lang === "en" ? `${mins}m ago` : `${mins} menit lalu`;
  }
  if (diffHours < 24) {
    return lang === "en" ? `${diffHours}h ago` : `${diffHours} jam lalu`;
  }
  if (diffDays === 1) {
    return lang === "en" ? "Yesterday" : "Kemarin";
  }
  if (diffDays < 7) {
    return lang === "en" ? `${diffDays}d ago` : `${diffDays} hari lalu`;
  }
  return date.toLocaleDateString(lang === "en" ? "en-US" : "id-ID", { day: 'numeric', month: 'short', year: 'numeric' });
};

const getDefaultFeedbacks = (lang: AppLanguage): FeedbackItem[] => [
  {
    id: "fb-1",
    name: "Rian Prasetya",
    email: "rian.pras@gmail.com",
    role: "Freelance Content Creator",
    category: "TESTIMONI",
    rating: 5,
    message:
      lang === "en"
        ? "These YourSatSet templates & guides helped me finish a whole month of content research in just 2 hours. Super practical!"
        : "Template & panduan YourSatSet ini langsung kepakai buat riset konten sebulan penuh cuma dalam waktu 2 jam. Sangat praktis!",
    createdAt: new Date(Date.now() - 86400000 * 6 - 3600000 * 4).toISOString(),
    ownerNotifiedTo: "admin@satsetify.id"
  },
  {
    id: "fb-2",
    name: "R & R",
    email: "hd.couple@gmail.com",
    role: lang === "en" ? "Couple / Relationship Partners" : "Pasangan Hubungan Asmara",
    category: "PENGALAMAN",
    rating: 5,
    message:
      lang === "en"
        ? "Whenever we hit a rough patch or miscommunication, YourSatSet genuinely helps. Like a non-judgmental friend helping clear our minds, let go of ego, and reconnect warmly again! 💕✨"
        : "Pas lagi ganjel dan beda paham sama doi, fitur YourSatSet beneran ngebantu banget. Kayak sahabat yang mau dengerin tanpa nge-judge, bikin pikiran jernih, saling ngertiin tanpa ego, dan hubungan dengan doi jadi adem & hangat lagi! 💕✨",
    createdAt: new Date(Date.now() - 86400000 * 3 - 3600000 * 2).toISOString(),
    ownerNotifiedTo: "admin@satsetify.id"
  },
  {
    id: "fb-3",
    name: "Juneed",
    email: "juneed@agency.co.id",
    role: "Designer & Digital Marketing Agency Owner",
    category: "SARAN",
    rating: 4,
    message:
      lang === "en"
        ? "This platform saved our agency workflow tens of millions in overhead. No pricey retainers needed — SatSetify is already more than enough."
        : "Platform ini ngebantu workflow agency saya hemat cost puluhan juta. Nggak perlu langganan asisten mahal, platform SatSetify ini udah lebih dari cukup.",
    createdAt: new Date(Date.now() - 86400000 * 1 - 3600000 * 5).toISOString(),
    ownerNotifiedTo: "admin@satsetify.id"
  },
  {
    id: "fb-4",
    name: "Sarah Amanda",
    email: "sarah.amanda@student.ac.id",
    role: lang === "en" ? "Final-Year University Student" : "Mahasiswa Tingkat Akhir",
    category: "PENGALAMAN",
    rating: 3,
    message:
      lang === "en"
        ? "YourSatSet helped me untangle messy thesis brainstorming fast. Still, SatSetify is a thinking & structuring aid — final judgment and analysis stay purely in our hands! 🎓✨"
        : "YourSatSet ngebantu banget pas pusing urai benang kusut ide skripsi. Tapi tetep ya, SatSetify ini cuma alat bantu pemikiran & penyusun struktur—kendali penuh dan keputusan analisis akhir tetep murni di tangan kita! 🎓✨",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    ownerNotifiedTo: "admin@satsetify.id"
  },
  {
    id: "fb-5",
    name: "Budi Santoso",
    email: "budi.santoso@startup.id",
    role: "Startup Founder",
    category: "TESTIMONI",
    rating: 5,
    message:
      lang === "en"
        ? "As a founder, Formula Prompt Set speeds up ad copywriting and pitch decks tremendously. Saves hours and lands right on point from the start!"
        : "Sebagai founder, fitur Formula Prompt Set ini mempercepat pembuatan naskah iklan dan pitch deck. Menghemat waktu berjam-jam, hasilnya langsung on-point tanpa perlu mikir dari nol. Keren banget!",
    createdAt: new Date(Date.now() - 3600000 * 1).toISOString(),
    ownerNotifiedTo: "admin@satsetify.id"
  }
];

export default function FeedbackForm() {
  const { lang, t } = useLanguage();
  const [name, setName] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [role, setRole] = useState("");
  const [category, setCategory] = useState<"TESTIMONI" | "SARAN" | "PENGALAMAN">("SARAN");
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [message, setMessage] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>(() => getDefaultFeedbacks(lang));
  const [hasServerFeedbacks, setHasServerFeedbacks] = useState(false);
  const [isLoadingFeedbacks, setIsLoadingFeedbacks] = useState(false);
  const [showTestimonials, setShowTestimonials] = useState(false);

  const sliderRef = useRef<HTMLDivElement>(null);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftPos, setScrollLeftPos] = useState(0);

  const categoryItems = getCategoryItems(lang);

  useEffect(() => {
    if (!hasServerFeedbacks) {
      setFeedbacks(getDefaultFeedbacks(lang));
    }
  }, [lang, hasServerFeedbacks]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target as Node)) {
        setIsCategoryDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!sliderRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - sliderRef.current.offsetLeft);
    setScrollLeftPos(sliderRef.current.scrollLeft);
  };

  const handleMouseLeave = () => setIsDragging(false);
  const handleMouseUp = () => setIsDragging(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !sliderRef.current) return;
    e.preventDefault();
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    sliderRef.current.scrollLeft = scrollLeftPos - walk;
  };

  const scrollLeft = () => {
    if (sliderRef.current) sliderRef.current.scrollBy({ left: -340, behavior: "smooth" });
  };

  const scrollRight = () => {
    if (sliderRef.current) sliderRef.current.scrollBy({ left: 340, behavior: "smooth" });
  };

  const fetchFeedbacks = async () => {
    try {
      const res = await fetch("/api/feedback");
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (data && data.success && Array.isArray(data.feedbacks) && data.feedbacks.length > 0) {
          setFeedbacks(data.feedbacks);
          setHasServerFeedbacks(true);
        }
      }
    } catch {
      // Fallback seamlessly without unhandled error
    } finally {
      setIsLoadingFeedbacks(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const anonLabel = t("Anonim", "Anonymous");
    const finalName = isAnonymous ? anonLabel : name.trim();

    if (!finalName || !message.trim()) {
      setErrorMsg(t("Mohon isi Nama dan Pesan/Saran Anda.", "Please fill in your Name and Message/Feedback."));
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: finalName,
          email: isAnonymous ? "anonim@satsetify.com" : "pengguna@satsetify.com",
          role: role.trim() || t("Pengguna SatSetify", "SatSetify User"),
          category,
          message: message.trim()
        })
      });

      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType || !contentType.includes("application/json")) {
        throw new Error(t("Gagal mengirimkan masukan ke server. Silakan coba kembali sesaat lagi.", "Failed to send feedback to the server. Please try again shortly."));
      }

      const data = await res.json();

      if (!data || !data.success) {
        throw new Error(data?.error || t("Gagal mengirimkan feedback.", "Failed to submit feedback."));
      }

      setSuccessMsg(
        t(
          "Saran & testimoni kamu telah berhasil terkirim dan dicatat! Terima kasih atas masukanmu.",
          "Your feedback & testimonial has been saved! Thank you for sharing with us."
        )
      );
      if (data.feedback) {
        setFeedbacks(prev => [data.feedback, ...prev]);
        setHasServerFeedbacks(true);
      }
      setName("");
      setIsAnonymous(false);
      setRole("");
      setMessage("");
    } catch (err: any) {
      setErrorMsg(err.message || t("Terjadi kesalahan saat mengirimkan masukan.", "An error occurred while sending your feedback."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="feedback" className="py-12 px-6 relative overflow-hidden bg-slate-950/80 border-t border-slate-900">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-96 bg-pink-500/5 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="max-w-5xl mx-auto space-y-10 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-xs font-mono font-bold text-pink-300 uppercase tracking-widest shadow-sm">
            <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400/30" />
            <span>{t("KIRIM SARAN & TESTIMONI", "SEND FEEDBACK & TESTIMONIALS")}</span>
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-slate-100 tracking-tighter leading-tight">
            {t("Saran ataupun cerita pengalamanmu", "Your feedback or real story")} <br/>
            {t("sangat berarti untuk banyak orang", "means a lot to everyone here")}
          </h2>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            {t(
              "Punya masukan, saran, atau cerita testimoni seru bersama SatSetify? Tuliskan di bawah ini!",
              "Got suggestions, ideas, or a great testimonial with SatSetify? Share it with us below!"
            )}
          </p>
        </div>

        {/* Form Container */}
        <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-2xl relative">
          
          {successMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm space-y-1 animate-fadeIn flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <p className="font-bold">{successMsg}</p>
            </div>
          )}

          {errorMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
              <span className="no-invert inline-block">⚠️</span>
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 text-left">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-pink-400" />
                  <span>{t("Nama Lengkap", "Full Name")} {!isAnonymous && "*"}</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextAnon = !isAnonymous;
                      setIsAnonymous(nextAnon);
                      if (nextAnon) {
                        setName(t("Anonim", "Anonymous"));
                      } else if (name === "Anonim" || name === "Anonymous") {
                        setName("");
                      }
                    }}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 shrink-0 transition-all cursor-pointer select-none no-invert ${
                      isAnonymous
                        ? "bg-pink-500/20 border-pink-500/60 text-pink-400 shadow-[0_0_12px_-3px_rgba(236,72,153,0.4)]"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-md flex items-center justify-center border transition-all no-invert ${
                      isAnonymous ? "bg-pink-500 border-pink-400 text-white" : "border-slate-700 bg-slate-900"
                    }`}>
                      {isAnonymous && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span className="no-invert">{t("Anonim", "Anonymous")}</span>
                  </button>
                  <input
                    type="text"
                    required={!isAnonymous}
                    disabled={isAnonymous}
                    placeholder={
                      isAnonymous
                        ? t("Anonim (Nama disembunyikan)", "Anonymous (Name hidden)")
                        : t("Contoh: Budi Santoso", "Example: Alex Morgan")
                    }
                    value={isAnonymous ? t("Anonim", "Anonymous") : name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:border-pink-500/50 transition-colors ${
                      isAnonymous ? "opacity-60 cursor-not-allowed bg-slate-900/80" : ""
                    }`}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-pink-400" />
                  <span>{t("Pekerjaan / Status (Opsional)", "Role / Status (Optional)")}</span>
                </label>
                <input
                  type="text"
                  placeholder={t("Mahasiswa / Freelancer / Creator", "Student / Freelancer / Creator")}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:border-pink-500/50 transition-colors"
                />
              </div>

              <div className="space-y-1.5 relative" ref={categoryDropdownRef}>
                <label className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-pink-400" />
                  <span>{t("Jenis Masukan", "Feedback Type")}</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-pink-500/50 transition-colors cursor-pointer flex items-center justify-between shadow-xs"
                >
                  <span className="flex items-center gap-2">
                    <span className="no-invert text-base leading-none inline-block">{categoryItems[category]?.emoji || "💡"}</span>
                    <span>{categoryItems[category]?.label || t("Saran & Masukan", "Suggestions & Ideas")}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isCategoryDropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {isCategoryDropdownOpen && (
                  <div className="absolute top-[calc(100%+6px)] left-0 right-0 p-1.5 rounded-xl bg-slate-900/95 border border-slate-800 shadow-2xl z-40 space-y-1 backdrop-blur-xl animate-fade-in">
                    {(Object.keys(categoryItems) as Array<"TESTIMONI" | "SARAN" | "PENGALAMAN">).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setCategory(key);
                          setIsCategoryDropdownOpen(false);
                        }}
                        className={`w-full px-3 py-2 rounded-lg text-left text-xs sm:text-sm flex items-center justify-between transition-colors cursor-pointer ${
                          category === key
                            ? "bg-pink-500/20 text-pink-300 font-bold"
                            : "hover:bg-slate-800 text-slate-300 hover:text-slate-100"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="no-invert text-base leading-none inline-block">{categoryItems[key].emoji}</span>
                          <span>{categoryItems[key].label}</span>
                        </span>
                        {category === key && <Check className="w-3.5 h-3.5 text-pink-400 shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-pink-400" />
                <span>{t("Pesan, Saran, atau Testimoni Kamu *", "Your Message, Suggestion, or Testimonial *")}</span>
              </label>
              <textarea
                rows={4}
                required
                placeholder={t(
                  "Tuliskan saran, kritik membangun, atau cerita pengalaman kamu di sini...",
                  "Write your suggestions, constructive feedback, or experience story here..."
                )}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:border-pink-500/50 transition-colors resize-none leading-relaxed"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-slate-950 font-bold font-display text-sm shadow-[0_0_25px_-5px_rgba(236,72,153,0.4)] active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                  <span>{t("Mengirimkan Masukan...", "Sending Feedback...")}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{t("Kirim Saran & Testimoni", "Submit Feedback & Testimonial")}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Dropdown Toggle Button */}
        <div className="pt-4 flex flex-col items-center space-y-4">
          <button
            type="button"
            onClick={() => setShowTestimonials((prev) => !prev)}
            className={`group px-6 py-3.5 rounded-2xl border text-slate-200 font-display font-semibold text-sm transition-all duration-300 shadow-xl flex items-center gap-3 cursor-pointer active:scale-98 select-none ${
              showTestimonials 
                ? "bg-slate-900 border-pink-500/40 text-pink-200 shadow-[0_0_25px_-5px_rgba(236,72,153,0.25)]" 
                : "bg-slate-900/90 hover:bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white"
            }`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
              showTestimonials ? "bg-pink-500/20 text-pink-300" : "bg-slate-800 text-slate-400 group-hover:text-pink-300"
            }`}>
              <MessageSquare className="w-4 h-4" />
            </div>
            
            <div className="text-left">
              <span className="block leading-tight">
                {showTestimonials
                  ? t("Sembunyikan Masukan & Testimoni", "Hide User Feedback & Testimonials")
                  : t("Lihat Masukan & Testimoni Pengguna", "View User Feedback & Testimonials")}
              </span>
            </div>

            <div className="flex items-center gap-2 ml-2 pl-3 border-l border-slate-800">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-950 text-slate-400 border border-slate-800">
                {feedbacks.length}
              </span>
              {showTestimonials ? (
                <ChevronUp className="w-4 h-4 text-pink-400 transition-transform" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-pink-400 transition-transform" />
              )}
            </div>
          </button>
        </div>

        {/* Community Feedback List */}
        {showTestimonials && (
          <div className="space-y-6 pt-4 animate-fadeIn transition-all duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-850 pb-4">
              <div className="space-y-1 text-left">
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-lg sm:text-xl text-slate-200">
                    {t("Masukan & Testimoni dari Kalian", "Feedback & Stories from You")}
                  </h3>
                </div>
                <p className="text-xs text-slate-400 font-sans">
                  {t("Ulasan dan pengalaman pengguna platform", "Platform user reviews and stories")}
                </p>
              </div>
              
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                  {feedbacks.length} {t("Masukan Terdaftar", "Registered Entries")}
                </span>

                {feedbacks.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={scrollLeft}
                      className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-pink-300 hover:border-pink-500/40 transition-all cursor-pointer active:scale-95"
                      title={t("Geser ke kiri", "Scroll left")}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={scrollRight}
                      className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-pink-300 hover:border-pink-500/40 transition-all cursor-pointer active:scale-95"
                      title={t("Geser ke kanan", "Scroll right")}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {isLoadingFeedbacks ? (
              <div className="text-center py-8 text-slate-500 text-sm font-mono animate-pulse">
                {t("Memuat masukan dari Sobat SatSet...", "Loading feedback from Sobat SatSet...")}
              </div>
            ) : feedbacks.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm font-mono">
                {t("Belum ada masukan. Jadilah yang pertama memberikan saran atau testimoni!", "No entries yet. Be the first to share a suggestion or testimonial!")}
              </div>
            ) : (
              <div className="relative group">
                <div
                  ref={sliderRef}
                  onMouseDown={handleMouseDown}
                  onMouseLeave={handleMouseLeave}
                  onMouseUp={handleMouseUp}
                  onMouseMove={handleMouseMove}
                  className={`flex gap-4 overflow-x-auto pb-4 pt-1 px-1 -mx-1 select-none cursor-grab active:cursor-grabbing [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${
                    isDragging ? "scroll-auto snap-none" : "scroll-smooth snap-x snap-mandatory"
                  }`}
                >
                  {feedbacks.map((fb) => {
                    const badgeInfo = getCategoryBadgeInfo(fb, lang);
                    const initial = (fb.name || "A").trim().charAt(0).toUpperCase();
                    return (
                      <div 
                        key={fb.id}
                        className="w-[280px] sm:w-[340px] shrink-0 snap-start p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3.5 relative overflow-hidden hover:border-pink-500/40 transition-all shadow-xl hover:shadow-pink-500/5 group/card flex flex-col justify-between text-left"
                      >
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-20">
                          <div className="border-2 border-dashed border-rose-500/40 text-rose-400/55 bg-rose-950/20 backdrop-blur-[0.5px] px-4 py-1 rounded-xl -rotate-12 tracking-widest uppercase font-display font-black text-3xl sm:text-4xl shadow-md transition-all group-hover/card:scale-105 group-hover/card:text-rose-400/70 group-hover/card:border-rose-400/60">
                            {t("CONTOH", "SAMPLE")}
                          </div>
                        </div>

                        <div className="space-y-3 relative z-10">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500/20 to-rose-500/10 border border-pink-500/30 flex items-center justify-center font-bold font-mono text-xs text-pink-300 shrink-0">
                                {initial}
                              </div>
                              <div className="space-y-0.5 min-w-0">
                                <h4 className="font-bold text-sm text-slate-100 group-hover/card:text-pink-200 transition-colors truncate">{fb.name}</h4>
                                <p className="text-[11px] text-slate-400 font-mono leading-tight truncate">{fb.role || t("Pengguna SatSetify", "SatSetify User")}</p>
                              </div>
                            </div>
                          </div>

                          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 min-h-[92px] flex items-center relative">
                            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                              "{withEmoji(fb.message)}"
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] font-mono pt-3 border-t border-slate-800/80 mt-1 relative z-10">
                          <span className={`px-2.5 py-1 rounded-lg border text-[10px] tracking-wide ${badgeInfo.style}`}>
                            {withEmoji(badgeInfo.label)}
                          </span>
                          <div className="flex items-center gap-1.5 text-slate-400 text-[10px]">
                            <Clock className="w-3 h-3 text-slate-500 shrink-0" />
                            <span>{formatVariedDate(fb.createdAt, lang)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </section>
  );
}
