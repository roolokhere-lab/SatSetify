import React, { useState } from "react";
import { 
  X, 
  Brain, 
  Sparkles, 
  Trash2, 
  Plus, 
  Check, 
  RefreshCw, 
  ShieldCheck, 
  Heart, 
  Target, 
  Tag, 
  Sliders, 
  Lock,
  MessageSquare,
  AlertTriangle
} from "lucide-react";
import { UserLearningProfile } from "../types";
import { useLanguage } from "../context/LanguageContext";

interface UserMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  memoryProfile: UserLearningProfile;
  customUserName?: string;
  onSaveProfile: (updatedProfile: UserLearningProfile) => Promise<void>;
  onResetMemory: () => Promise<void>;
  onTriggerLearnFromChat: () => Promise<void>;
  isLearningInProgress?: boolean;
}

export default function UserMemoryModal({
  isOpen,
  onClose,
  memoryProfile,
  customUserName,
  onSaveProfile,
  onResetMemory,
  onTriggerLearnFromChat,
  isLearningInProgress = false,
}: UserMemoryModalProps) {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<UserLearningProfile>(() => {
    if (customUserName && customUserName !== memoryProfile.userName) {
      return { ...memoryProfile, userName: customUserName };
    }
    return memoryProfile;
  });
  const [activeTab, setActiveTab] = useState<"facts" | "preferences" | "control">("preferences");
  
  const [newFactInput, setNewFactInput] = useState("");
  const [newTopicInput, setNewTopicInput] = useState("");
  const [newGoalInput, setNewGoalInput] = useState("");
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const handleAddFact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFactInput.trim()) return;
    setProfile(prev => ({
      ...prev,
      keyFacts: [...(prev.keyFacts || []), newFactInput.trim()]
    }));
    setNewFactInput("");
  };

  const handleRemoveFact = (index: number) => {
    setProfile(prev => ({
      ...prev,
      keyFacts: prev.keyFacts.filter((_, i) => i !== index)
    }));
  };

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicInput.trim()) return;
    setProfile(prev => ({
      ...prev,
      topicsLearned: [...(prev.topicsLearned || []), newTopicInput.trim()]
    }));
    setNewTopicInput("");
  };

  const handleRemoveTopic = (index: number) => {
    setProfile(prev => ({
      ...prev,
      topicsLearned: prev.topicsLearned.filter((_, i) => i !== index)
    }));
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalInput.trim()) return;
    setProfile(prev => ({
      ...prev,
      goals: [...(prev.goals || []), newGoalInput.trim()]
    }));
    setNewGoalInput("");
  };

  const handleRemoveGoal = (index: number) => {
    setProfile(prev => ({
      ...prev,
      goals: prev.goals.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSaveProfile(profile);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        onClose();
      }, 700);
    } catch (e) {
      console.error("Save memory error:", e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    setIsSaving(true);
    try {
      await onResetMemory();
      setConfirmReset(false);
      onClose();
    } catch (e) {
      console.error("Reset memory error:", e);
    } finally {
      setIsSaving(false);
    }
  };

  const toneOptions = [
    {
      id: "Hangat & Empatik",
      title: t("🌸 Hangat & Empatik", "🌸 Warm & Empathetic"),
      desc: t("Sahabat setia yang ramah, mendengarkan dengan lembut & tulus.", "A loyal friendly companion who listens gently and sincerely.")
    },
    {
      id: "Logis & Terstruktur",
      title: t("🧠 Logis & Terstruktur", "🧠 Logical & Structured"),
      desc: t("Fokus pada pemecahan masalah objektif, sistematis & analitis.", "Focused on objective, systematic, and analytical problem solving.")
    },
    {
      id: "To The Point & Taktis",
      title: t("⚡ To The Point & Taktis", "⚡ Direct & Tactical"),
      desc: t("Langsung ke langkah aksi nyata tanpa basa-basi panjang.", "Straight to concrete action steps without filler.")
    },
    {
      id: "Tough Love & Gaul",
      title: t("🔥 Tough Love & Gaul", "🔥 Candid & Tough Love"),
      desc: t("Bakar semangat, jujur tanpa filter, tamparan realita & humoris.", "High-energy reality checks, unfiltered honesty & sharp humor.")
    },
    {
      id: "Bijak & Menenangkan",
      title: t("🌿 Bijak & Menenangkan", "🌿 Wise & Grounding"),
      desc: t("Membimbing batin, penyucian pikiran, dan ketulusan hati.", "Guides inner clarity, calm focus, and sincerity of heart.")
    }
  ];

  const totalFactsCount = (profile.keyFacts?.length || 0) + (profile.topicsLearned?.length || 0) + (profile.goals?.length || 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in no-invert">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-100">
        
        {/* Header */}
        <div className="p-4 sm:p-6 pb-3 border-b border-slate-800 bg-gradient-to-r from-violet-950/40 via-slate-900 to-pink-950/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-violet-500/20 border border-violet-500/40 text-violet-300 flex items-center justify-center shadow-lg shadow-violet-500/10">
                <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-violet-400 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-bold text-base sm:text-lg text-slate-100">
                    {t("Memori & Pembelajaran YourSatSet", "YourSatSet Memory & Learning")}
                  </h2>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
                    AI Memory Hub
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {t("Konteks personal terenkripsi khusus akun:", "Encrypted personal context for account:")} <span className="text-violet-300 font-semibold">{customUserName || profile.userName || profile.userEmail || t("Sobat", "Friend")}</span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-800/80">
            <div className="px-3 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-mono">{t("Fakta Diingat:", "Facts Saved:")}</span>
              <span className="text-xs font-bold text-violet-300 font-mono">{totalFactsCount}</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-mono">{t("Gaya Bahasa:", "Tone Style:")}</span>
              <span className="text-xs font-bold text-pink-300 truncate max-w-[80px] sm:max-w-[100px]">{toneOptions.find(opt => opt.id === profile.preferredTone)?.title.split(' ')[1] || profile.preferredTone.split(' ')[0]}</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-mono">{t("Status AI:", "AI Status:")}</span>
              <span className={`text-[11px] font-bold ${profile.isLearningEnabled ? "text-emerald-400" : "text-slate-500"}`}>
                {profile.isLearningEnabled ? t("● Aktif Belajar", "● Learning Active") : t("○ Nonaktif", "○ Disabled")}
              </span>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="flex items-center gap-1 mt-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab("preferences")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "preferences"
                  ? "bg-violet-500/20 text-violet-200 border border-violet-500/40 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{t("Personalisasi & Catatan", "Personalization & Notes")}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("facts")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "facts"
                  ? "bg-violet-500/20 text-violet-200 border border-violet-500/40 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t(`Wawasan yang Dipelajari (${totalFactsCount})`, `Learned Insights (${totalFactsCount})`)}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("control")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "control"
                  ? "bg-violet-500/20 text-violet-200 border border-violet-500/40 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t("Kontrol & Privasi", "Privacy & Control")}</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* TAB 1: FACTS & LEARNED INSIGHTS */}
          {activeTab === "facts" && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Card 1: Key Facts */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-pink-400" />
                    <h3 className="text-xs sm:text-sm font-bold text-slate-200">
                      {t("Fakta & Karakter Pribadi yang Diingat", "Remembered Personal Facts & Traits")}
                    </h3>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {profile.keyFacts?.length || 0} {t("Fakta", "Facts")}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {t("Informasi nyata tentang pekerjaan, latar belakang, dan kebiasaanmu yang dipahami YourSatSet:", "Real details about your work, background, and habits understood by YourSatSet:")}
                </p>

                {/* List of Facts */}
                <div className="space-y-2">
                  {(!profile.keyFacts || profile.keyFacts.length === 0) ? (
                    <div className="p-3 rounded-xl bg-slate-900/60 border border-dashed border-slate-800 text-center text-xs text-slate-500">
                      {t("Belum ada fakta personal yang tersimpan. AI akan otomatis belajar saat kamu bercerita, atau kamu bisa menambahkannya di bawah.", "No personal facts saved yet. AI automatically learns as you chat, or you can add one below.")}
                    </div>
                  ) : (
                    profile.keyFacts.map((fact, idx) => (
                      <div 
                        key={idx} 
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80 text-xs text-slate-300 group hover:border-slate-700 transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0" />
                          <span className="truncate">{fact}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFact(idx)}
                          className="p-1 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                          title={t("Hapus fakta ini", "Remove this fact")}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Fact Form */}
                <form onSubmit={handleAddFact} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newFactInput}
                    onChange={(e) => setNewFactInput(e.target.value)}
                    placeholder={t("Tambah fakta baru (contoh: Mahasiswa Sistem Informasi semester 8)", "Add a new fact (e.g., Senior Computer Science student)")}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-750 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer active:scale-95 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t("Tambah", "Add")}</span>
                  </button>
                </form>
              </div>

              {/* Card 2: Topics Learned */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-sky-400" />
                    <h3 className="text-xs sm:text-sm font-bold text-slate-200">
                      {t("Topik & Minat yang Sering Dibahas", "Frequently Discussed Topics & Interests")}
                    </h3>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {profile.topicsLearned?.length || 0} {t("Topik", "Topics")}
                  </span>
                </div>

                {/* Topic Badges */}
                <div className="flex flex-wrap gap-1.5 min-h-[36px]">
                  {(!profile.topicsLearned || profile.topicsLearned.length === 0) ? (
                    <span className="text-xs text-slate-500 italic">{t("Belum ada topik khusus tercatat.", "No specific topics recorded yet.")}</span>
                  ) : (
                    profile.topicsLearned.map((topic, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-300 text-xs font-medium"
                      >
                        <span>{topic}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTopic(idx)}
                          className="hover:text-red-400 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Add Topic Form */}
                <form onSubmit={handleAddTopic} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newTopicInput}
                    onChange={(e) => setNewTopicInput(e.target.value)}
                    placeholder={t("Tambah topik (contoh: Skripsi, Bisnis Fashion, Freelance)", "Add topic (e.g., Thesis, Fashion Brand, Freelance)")}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-750 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer active:scale-95 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t("Tambah", "Add")}</span>
                  </button>
                </form>
              </div>

              {/* Card 3: Goals / Targets */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-xs sm:text-sm font-bold text-slate-200">
                      {t("Target & Tujuan Hidup yang Sedang Dikejar", "Active Goals & Milestones")}
                    </h3>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {profile.goals?.length || 0} {t("Target", "Goals")}
                  </span>
                </div>

                <div className="space-y-2">
                  {(!profile.goals || profile.goals.length === 0) ? (
                    <div className="p-3 rounded-xl bg-slate-900/60 border border-dashed border-slate-800 text-center text-xs text-slate-500">
                      {t("Belum ada target yang dicatat. Ceritakan impian atau tujuan jangka pendekmu pada YourSatSet!", "No goals recorded yet. Tell YourSatSet about your short-term milestones!")}
                    </div>
                  ) : (
                    profile.goals.map((goal, idx) => (
                      <div 
                        key={idx} 
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80 text-xs text-slate-300 group hover:border-slate-700 transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                          <span className="truncate">{goal}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveGoal(idx)}
                          className="p-1 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddGoal} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newGoalInput}
                    onChange={(e) => setNewGoalInput(e.target.value)}
                    placeholder={t("Tambah target (contoh: Lulus sidang bulan depan, Mulai diet konsisten)", "Add goal (e.g., Launch product next month, Consistent workout)")}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-750 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer active:scale-95 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t("Tambah", "Add")}</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 2: PREFERENCES & CUSTOM NOTES */}
          {activeTab === "preferences" && (
            <div className="space-y-6 animate-fade-in">
              {/* Preferred Tone */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-violet-400" />
                  <h3 className="text-xs sm:text-sm font-bold text-slate-200">
                    {t("Preferensi Gaya Bicara YourSatSet Untukmu", "Your Preferred YourSatSet Speaking Style")}
                  </h3>
                </div>
                <p className="text-xs text-slate-400">
                  {t("Pilih bagaimana cara YourSatSet merespons dan menemani curhatmu secara default:", "Choose how YourSatSet responds and supports you by default:")}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {toneOptions.map(tone => {
                    const isSelected = profile.preferredTone === tone.id;
                    return (
                      <div
                        key={tone.id}
                        onClick={() => setProfile(prev => ({ ...prev, preferredTone: tone.id }))}
                        className={`p-3 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-violet-500/20 border-violet-400 text-violet-100 ring-1 ring-violet-400/40"
                            : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs">{tone.title}</span>
                          {isSelected && <Check className="w-4 h-4 text-violet-400" />}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                          {tone.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Custom Notes / Direct Instructions */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-pink-400" />
                  <h3 className="text-xs sm:text-sm font-bold text-slate-200">
                    {t("Catatan Khusus / Instruksi Tambahan Pribadi", "Custom Notes / Personal Instructions")}
                  </h3>
                </div>
                <p className="text-xs text-slate-400">
                  {t("Tuliskan hal-hal penting yang ingin selalu diingat oleh YourSatSet (contoh: panggilan khusus, batasan privasi, kebiasaan belajar):", "Write key details you want YourSatSet to always remember (e.g., preferred nickname, boundaries, learning habits):")}
                </p>
                <textarea
                  rows={4}
                  value={profile.customNotes || ""}
                  onChange={(e) => setProfile(prev => ({ ...prev, customNotes: e.target.value }))}
                  placeholder={t("Contoh: Tolong panggil aku Kak Rian; Aku tipe orang yang gampang panik kalau dikejar deadline jadi tolong tenangkan dulu sebelum beri langkah...", "Example: Call me Alex; I get anxious near tight deadlines so help calm me down before listing steps...")}
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-750 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 leading-relaxed font-sans"
                />
              </div>
            </div>
          )}

          {/* TAB 3: PRIVACY & CONTROL */}
          {activeTab === "control" && (
            <div className="space-y-6 animate-fade-in">
              {/* Learning Toggle */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-violet-400" />
                    <span>{t("Pembelajaran AI Otomatis (Continuous Learning)", "Automatic AI Learning (Continuous Learning)")}</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t("Saat aktif, YourSatSet akan secara cerdas mengingat wawasan baru dari percakapanmu tanpa perlu kamu input manual.", "When enabled, YourSatSet automatically remembers new insights from your chats without manual entry.")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProfile(prev => ({ ...prev, isLearningEnabled: !prev.isLearningEnabled }))}
                  className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                    profile.isLearningEnabled ? "bg-violet-600" : "bg-slate-800"
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform transform ${
                      profile.isLearningEnabled ? "translate-x-7" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Instant Chat Learning Trigger */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3">
                <h3 className="text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-2">
                  <RefreshCw className={`w-4 h-4 text-sky-400 ${isLearningInProgress ? 'animate-spin' : ''}`} />
                  <span>{t("Sintesis Memori Sekarang dari Percakapan Aktif", "Synthesize Memory Now from Active Chat")}</span>
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {t("Perintahkan AI untuk langsung menganalisis obrolan di sesi chat saat ini dan merangkum fakta penting baru ke dalam profil memorimu:", "Instruct AI to analyze the current chat session immediately and extract new key facts into your memory profile:")}
                </p>
                <button
                  type="button"
                  disabled={isLearningInProgress}
                  onClick={onTriggerLearnFromChat}
                  className="px-4 py-2 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 text-sky-200 border border-sky-500/30 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                  <span>{isLearningInProgress ? t("Sedang Menganalisis Chat...", "Analyzing Chat...") : t("Ekstrak & Pelajari Chat Saat Ini", "Extract & Learn From Current Chat")}</span>
                </button>
              </div>

              {/* Reset Section */}
              <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/20 space-y-3">
                <h3 className="text-xs sm:text-sm font-bold text-red-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span>{t("Reset & Bersihkan Memori Pengguna", "Reset & Clear User Memory")}</span>
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {t("Hapus semua riwayat pembelajaran, fakta personal, dan catatan yang diingat YourSatSet tentang akunmu dan mulai kembali dari lembaran bersih:", "Erase all learned history, personal facts, and custom notes remembered by YourSatSet and start fresh:")}
                </p>
                
                {confirmReset ? (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all cursor-pointer active:scale-95"
                    >
                      {t("Ya, Hapus Semua Memori", "Yes, Clear All Memory")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      {t("Batal", "Cancel")}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t("Reset Semua Memori", "Reset All Memory")}</span>
                  </button>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <Lock className="w-3.5 h-3.5 text-violet-400" />
            <span>{t("Memori privat khusus akunmu.", "Private memory exclusive to your account.")}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-all cursor-pointer"
            >
              {t("Batal", "Cancel")}
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-bold text-xs shadow-lg shadow-violet-500/20 transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>{t("Tersimpan!", "Saved!")}</span>
                </>
              ) : isSaving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{t("Menyimpan...", "Saving...")}</span>
                </>
              ) : (
                <span>{t("Simpan Memori", "Save Memory")}</span>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
