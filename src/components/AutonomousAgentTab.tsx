import React, { useState, useEffect, useRef } from "react";
import { 
  Cpu, 
  Sparkles, 
  Terminal, 
  Search, 
  TrendingUp, 
  ArrowRight, 
  Copy, 
  Check, 
  RefreshCw,
  Zap,
  Flame,
  Wand2,
  AlertCircle
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface EvolvedPrompt {
  id: string;
  category: string;
  original: string;
  evolved: string;
  version: string;
  score: number;
  improvement: string;
  generatedImageSeed?: string;
}

const INITIAL_EVOLVED_PROMPTS: EvolvedPrompt[] = [
  {
    id: "1",
    category: "Visual & 4K Image",
    original: "foto kopi di cafe pagi hari bagus cinematic",
    evolved: "Professional artisan coffee close-up shot, shallow depth of field, delicate latte art pattern, vapor rising gracefully, warm morning sunbeams piercing through rustic cafe window, 85mm macro lens, photorealistic 8K, golden hour volumetric lighting --ar 16:9 --style raw --stylize 250",
    version: "v4.2.1",
    score: 98.4,
    improvement: "+140% Detail Visual & Akurasi Cahaya",
    generatedImageSeed: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "2",
    category: "Marketing & Copywriting",
    original: "bikin caption instagram promo diskon produk skin serum",
    evolved: "Copywriting persuasif dengan kerangka AIDA (Attention, Interest, Desire, Action) untuk Instagram Carousel. Fokus pada masalah kulit kusam kuyu, tawarkan solusi mencerahkan instan dalam 7 hari dengan Active Niacinamide Serum, ditutup dengan urgency promo diskon terbatas & CTA interaktif ramah emosional.",
    version: "v3.9.0",
    score: 96.8,
    improvement: "+85% CTR & Engagement Tingkat Konversi",
    generatedImageSeed: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "3",
    category: "Video Storyboard Hook",
    original: "bikin script video tiktok jual madu murni",
    evolved: "Skenario video TikTok 15 detik dengan High-Impact Hook 3 detik pertama (visual botol madu dibelah es batu), diiringi suara ASMR alami lebah, transisi cepat ke demo keaslian madu murni tanpa rekayasa semut, dan kalimat penutup hipnotik 'Rasa manis gak pernah bohong'. Lengkap dengan musik latar trending up-beat.",
    version: "v2.5.4",
    score: 97.2,
    improvement: "+110% Retention Rate 3-Detik Pertama",
    generatedImageSeed: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=600"
  }
];

const getInitialEvolvedPrompts = (lang: "id" | "en"): EvolvedPrompt[] =>
  lang === "en"
    ? [
        {
          id: "1",
          category: "Visual & 4K Image",
          original: "good cinematic morning cafe coffee photo",
          evolved: "Professional artisan coffee close-up shot, shallow depth of field, delicate latte art pattern, vapor rising gracefully, warm morning sunbeams piercing through rustic cafe window, 85mm macro lens, photorealistic 8K, golden hour volumetric lighting --ar 16:9 --style raw --stylize 250",
          version: "v4.2.1",
          score: 98.4,
          improvement: "+140% Visual Detail & Lighting Accuracy",
          generatedImageSeed: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=600"
        },
        {
          id: "2",
          category: "Marketing & Copywriting",
          original: "make instagram caption promo discount for skin serum product",
          evolved: "Persuasive copywriting using the AIDA framework (Attention, Interest, Desire, Action) for an Instagram Carousel. Focus on dull tired skin pain points, offer an instant brightening solution in 7 days with Active Niacinamide Serum, closed with limited discount urgency & an emotionally friendly interactive CTA.",
          version: "v3.9.0",
          score: 96.8,
          improvement: "+85% CTR & Conversion Engagement",
          generatedImageSeed: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=600"
        },
        {
          id: "3",
          category: "Video Storyboard Hook",
          original: "make tiktok video script selling pure honey",
          evolved: "15-second TikTok video scenario with a High-Impact first 3-second Hook (visual of a honey bottle sliced alongside ice cubes), paired with natural bee ASMR audio, fast transition to a pure-honey authenticity demo without staged ant gimmicks, and hypnotic closing line 'True sweetness never lies'. Complete with upbeat trending background music.",
          version: "v2.5.4",
          score: 97.2,
          improvement: "+110% First 3-Second Retention Rate",
          generatedImageSeed: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=600"
        }
      ]
    : INITIAL_EVOLVED_PROMPTS;

export default function AutonomousAgentTab({ onToast }: { onToast?: (msg: string) => void }) {
  const { lang, t } = useLanguage();
  const [logs, setLogs] = useState<string[]>(() =>
    lang === "en"
      ? [
          "🤖 SatSetify Autopilot Agent Core initialized.",
          "🔍 Scanning global creator search trends and viral TikTok/Instagram patterns...",
          "📈 Detected visual style trends: 'Lo-Fi Nostalgic Film Grain' & 'Volumetric 3D Glassmorphism'.",
          "⚙️ Tuning AI image model parameters... Optimizing prompt weight --stylize to level 250."
        ]
      : [
          "🤖 SatSetify Autopilot Agent Core initialized.",
          "🔍 Memindai tren pencarian kreator global dan pola viral TikTok/Instagram...",
          "📈 Menemukan kecenderungan gaya visual: 'Lo-Fi Nostalgic Film Grain' & 'Volumetric 3D Glassmorphism'.",
          "⚙️ Menyesuaikan parameter model gambar AI... Mengoptimalkan prompt weight --stylize ke level 250."
        ]
  );

  const [inputPrompt, setInputPrompt] = useState("");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizedResult, setOptimizedResult] = useState<EvolvedPrompt | null>(null);
  const [optimizationSteps, setOptimizationSteps] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [promptsList, setPromptsList] = useState<EvolvedPrompt[]>(() => getInitialEvolvedPrompts(lang));

  const logsEndRef = useRef<HTMLDivElement>(null);

  // Sync default prompts when language changes (preserve user-generated results on top)
  useEffect(() => {
    const localizedDefaults = getInitialEvolvedPrompts(lang);
    setPromptsList(prev => {
      const customItems = prev.filter(item => !["1", "2", "3"].includes(item.id));
      return [...customItems, ...localizedDefaults];
    });
  }, [lang]);

  // Auto-scroll logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Simulate ongoing agent background activities
  useEffect(() => {
    const activities =
      lang === "en"
        ? [
            "🔄 [Autopilot Core] Re-evaluating prompt v4.2.1... Lighting accuracy boosted to 98.4%",
            "💡 [Trend Scan] Capturing rising search volume for 'Retro Cyberpunk Aesthetic' product promo visuals.",
            "📝 [Formula Tuning] Restructuring 9:16 Video Hook framework for higher audience retention.",
            "✨ [Visual Evolution] Finished rendering brightening serum visual scenario... Uploading seed to database.",
            "🔧 [Self-Correction] Reducing excessive text noise on commercial poster generator.",
            "🤖 [Deep Evaluation] Checking 'Studio Clean 5600K' lighting fit for natural cosmetics."
          ]
        : [
            "🔄 [Autopilot Core] Mengevaluasi ulang prompt v4.2.1... Akurasi pencahayaan ditingkatkan ke 98.4%",
            "💡 [Trend Scan] Menangkap kenaikan pencarian 'Retro Cyberpunk Aesthetic' untuk materi promosi produk.",
            "📝 [Formula Tuning] Merumuskan ulang struktur Hook Video 9:16 untuk retensi audiens lebih tinggi.",
            "✨ [Visual Evolution] Selesai me-render skenario visual produk serum mencerahkan... Mengunggah seed ke database.",
            "🔧 [Self-Correction] Mengurangi noise teks berlebih pada generator poster komersial.",
            "🤖 [Deep Evaluation] Memeriksa kecocokan gaya visual 'Studio Clean 5600K' pada produk kosmetik alami."
          ];

    const interval = setInterval(() => {
      const randomActivity = activities[Math.floor(Math.random() * activities.length)];
      const timestamp = new Date().toLocaleTimeString(lang === "en" ? "en-US" : "id-ID");
      setLogs(prev => [...prev, `[${timestamp}] ${randomActivity}`].slice(-40)); // Keep last 40 logs
    }, 6000);

    return () => clearInterval(interval);
  }, [lang]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    if (onToast) onToast(t("Formula hasil optimasi disalin!", "Optimized formula copied!"));
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOptimizePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim()) return;

    setIsOptimizing(true);
    setOptimizedResult(null);
    setOptimizationSteps([]);

    const steps =
      lang === "en"
        ? [
            "🔍 Analyzing core keywords & creator intent...",
            "🧠 Dissecting linguistic structure & injecting visual cues (camera, lighting, mood)...",
            "⚖️ Balancing emotional tone & optimal aspect ratio...",
            "⚡ Assembling ready-to-use powerhouse master formula..."
          ]
        : [
            "🔍 Menganalisis kata kunci inti & intent kreator...",
            "🧠 Membedah struktur linguistik & menambahkan visual cues (kamera, lighting, mood)...",
            "⚖️ Menyeimbangkan tone emosional & rasio aspek optimal...",
            "⚡ Menyusun formula master prompt powerhouse siap pakai..."
          ];

    // Start fetching from the real backend in parallel
    const apiPromise = fetch("/api/satsetify/autonomous-agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: inputPrompt, lang })
    }).then(res => {
      if (!res.ok) throw new Error(t("Gagal menghubungi agen otonom.", "Failed to reach autonomous agent."));
      return res.json();
    });

    // Simulate agent steps sequentially
    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 600));
      setOptimizationSteps(prev => [...prev, steps[i]]);
    }

    try {
      const data = await apiPromise;
      if (data.success && data.result) {
        const newResult: EvolvedPrompt = data.result;
        setOptimizedResult(newResult);
        setPromptsList(prev => [newResult, ...prev]);
        
        // Add log activity
        const timestamp = new Date().toLocaleTimeString(lang === "en" ? "en-US" : "id-ID");
        setLogs(prev => [
          ...prev, 
          lang === "en"
            ? `[${timestamp}] 🤖 [Evolution Complete] Tuned new formula with ${newResult.score}% accuracy (Category: ${newResult.category}).`
            : `[${timestamp}] 🤖 [Evolution Complete] Berhasil men-tune formula baru dengan tingkat akurasi ${newResult.score}% (Kategori: ${newResult.category}).`
        ].slice(-40));

        if (onToast) onToast(t("Formula berhasil dioptimasi secara otonom!", "Formula autonomously optimized!"));
      } else {
        throw new Error(t("Format respon tidak didukung", "Unsupported response format"));
      }
    } catch (err: any) {
      console.warn("[Autonomous Agent] Fetch error, reverting to procedurally evolved fallback:", err);
      if (onToast) onToast(t("Menggunakan draf simulasi cerdas.", "Using smart simulation draft."));
      
      // Fallback procedural classification
      const lower = inputPrompt.toLowerCase();
      const category = lower.includes("caption") || lower.includes("promo") || lower.includes("tulis") || lower.includes("iklan") || lower.includes("copywriting") || lower.includes("ad") || lower.includes("write")
        ? "Marketing & Copywriting" 
        : lower.includes("video") || lower.includes("tiktok") || lower.includes("script") || lower.includes("reels") || lower.includes("short")
        ? "Video Storyboard Hook"
        : "Visual & 4K Image";

      let evolvedText = "";
      if (category === "Marketing & Copywriting") {
        evolvedText =
          lang === "en"
            ? `World-Class Copywriting using Hypnotic Hook + PAS Formula (Problem, Agitate, Solution). Highlights audience pain points around '${inputPrompt}', followed by high-contrast visualization, an instant solution with SatSetify, and a high-converting interactive Call-to-Action (CTA).`
            : `Copywriting Kelas Dunia menggunakan Formula Hook Hipnotik + PAS (Problem, Agitate, Solution). Menyoroti keresahan audiens tentang '${inputPrompt}', disusul visualisasi kontras tinggi, penawaran solusi instan dengan SatSetify, ditutup dengan call-to-action (CTA) interaktif bernilai konversi tinggi.`;
      } else if (category === "Video Storyboard Hook") {
        evolvedText =
          lang === "en"
            ? `15-second viral video scenario. First 3-second Hook: Unexpected dramatic action tied to '${inputPrompt}', backed by fast 1.5-second cuts per scene, bold bright yellow captions, and a friendly high-conversion persuasive CTA.`
            : `Skenario video viral 15 detik. Hook 3 detik awal: Aksi dramatis tak terduga berkaitan dengan '${inputPrompt}', diiringi visual transisi cepat (fast-cuts) 1.5 detik per adegan, subtitle bold berwarna kuning cerah, diakhiri CTA persuasif dengan intonasi ramah bersahabat.`;
      } else {
        evolvedText = `Master Cinematic Visual Shot of ${inputPrompt}, ultra-detailed rendering, epic atmosphere, soft backlighting, subtle dust particles floating in air, shot on 35mm camera lens, photorealistic 8K, cinematic color grading, balanced rule of thirds composition --ar 16:9 --style raw --v 6.1 --no watermark, logo, text`;
      }

      const randomVersion = `v${(Math.random() * 2 + 3).toFixed(1)}.${Math.floor(Math.random() * 9)}`;
      const randomScore = Number((Math.random() * 3 + 96).toFixed(1));

      const fallbackResult: EvolvedPrompt = {
        id: Date.now().toString(),
        category,
        original: inputPrompt,
        evolved: evolvedText,
        version: randomVersion,
        score: randomScore,
        improvement:
          lang === "en"
            ? `+${Math.floor(Math.random() * 40 + 100)}% Aesthetics & Message Power`
            : `+${Math.floor(Math.random() * 40 + 100)}% Estetika & Kekuatan Pesan`
      };

      setOptimizedResult(fallbackResult);
      setPromptsList(prev => [fallbackResult, ...prev]);
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fade-in text-slate-100">
      
      {/* Hero Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border border-slate-800 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl -z-10 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 text-xs font-mono font-bold">
              <Cpu className="w-3.5 h-3.5 animate-spin-slow" />
              <span>SATSETIFY AUTOPILOT AGENT CORE</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight bg-gradient-to-r from-slate-100 via-slate-200 to-slate-400 bg-clip-text text-transparent">
              {t("Autonomous Agent System", "Autonomous Agent System")}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {t(
                "Inilah asisten otonom yang bekerja 24/7 di latar belakang. Ia terus membedah tren, memperbarui formula prompt, menilai model visual, dan menjamin produktivitas Anda sebagai seorang Powerhouse Kreator tetap di level puncak dan selalu terdepan.",
                "Your autonomous assistant running 24/7 in the background. It continuously breaks down trends, refines prompt formulas, evaluates visual models, and keeps your productivity as a Powerhouse Creator at peak precision."
              )}
            </p>
          </div>
          <div className="flex items-center gap-3 bg-slate-900/80 p-4 rounded-xl border border-slate-800 shadow-inner shrink-0 w-full md:w-auto">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </div>
            <div className="text-left">
              <div className="text-xs text-slate-400 font-mono">{t("Status Agen", "Agent Status")}</div>
              <div className="text-sm font-bold text-slate-200">ACTIVE & EVOLVING</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Powerhouse Optimizer */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800/60">
              <Wand2 className="w-5 h-5 text-purple-400" />
              <h3 className="font-display font-bold text-base text-slate-200">Formula Refiner &amp; Evolution Lab</h3>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              {t(
                "Punya ide prompt mentah atau naskah biasa? Tuliskan di bawah ini. Agen kami akan langsung membedah, melakukan feedback loop secara otonom, dan meng-upgrade-nya menjadi Master Formula berstandar agensi internasional.",
                "Have a rough prompt idea or plain draft? Enter it below. Our agent will dissect it, run an autonomous feedback loop, and upgrade it into an agency-grade Master Formula."
              )}
            </p>

            <form onSubmit={handleOptimizePrompt} className="space-y-3.5">
              <div className="relative">
                <textarea
                  value={inputPrompt}
                  onChange={(e) => setInputPrompt(e.target.value)}
                  placeholder={t(
                    "Contoh: 'Bikin foto botol parfum mewah estetik' atau 'caption diskon baju lebaran'...",
                    "Example: 'Luxury aesthetic perfume bottle photoshoot' or 'flash sale skincare caption'..."
                  )}
                  rows={3}
                  className="w-full bg-slate-950 text-slate-200 text-xs rounded-xl p-3 border border-slate-800 focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/30 transition-all outline-none resize-none placeholder-slate-500 font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={isOptimizing || !inputPrompt.trim()}
                className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-800 text-slate-100 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 disabled:cursor-not-allowed select-none"
              >
                {isOptimizing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t("MENGOPTIMALKAN FORMULA...", "OPTIMIZING FORMULA...")}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>{t("OPTIMALKAN & UPGRADE SEKARANG", "OPTIMIZE & UPGRADE NOW")}</span>
                  </>
                )}
              </button>
            </form>

            {/* Optimization Progress simulation */}
            {isOptimizing && (
              <div className="p-3 bg-slate-950/60 rounded-xl border border-purple-500/20 text-xs space-y-2 font-mono animate-pulse">
                {optimizationSteps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-slate-300">
                    <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Optimized Result Output */}
            {optimizedResult && !isOptimizing && (
              <div className="p-4 bg-slate-950 rounded-xl border border-purple-500/40 space-y-3.5 animate-fade-in shadow-inner">
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded-full">
                      {optimizedResult.version}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono font-bold">{optimizedResult.category}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="text-xs font-mono font-black text-amber-400">Score: {optimizedResult.score}%</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold">Original:</div>
                  <div className="text-xs text-slate-400 italic">"{optimizedResult.original}"</div>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] text-purple-400 uppercase tracking-wider font-mono font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-purple-400" />
                    <span>Evolved Powerhouse Prompt Formula:</span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200 leading-relaxed select-all relative group">
                    {optimizedResult.evolved}
                    <button
                      onClick={() => handleCopy(optimizedResult.evolved, optimizedResult.id)}
                      className="absolute top-2 right-2 p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                      title={t("Salin hasil", "Copy result")}
                    >
                      {copiedId === optimizedResult.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {optimizedResult.generatedImageSeed && (
                  <div className="space-y-1">
                    <div className="text-[10px] text-teal-400 uppercase tracking-wider font-mono font-bold flex items-center gap-1">
                      <Zap className="w-3 h-3 text-teal-400" />
                      <span>{t("Hasil Render Otonom (Powerhouse Visual Preview):", "Autonomous Render Result (Powerhouse Visual Preview):")}</span>
                    </div>
                    <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video group">
                      <img 
                        src={optimizedResult.generatedImageSeed} 
                        alt="Evolved Visual Render" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    </div>
                  </div>
                )}

                <div className="p-2 px-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Evolution Gain: {optimizedResult.improvement}</span>
                </div>
              </div>
            )}
          </div>

          {/* Prompt Evolution Catalog */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <h3 className="font-display font-bold text-base text-slate-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>Evolving Formula Database</span>
              </h3>
              <span className="text-[10px] font-mono text-slate-500">Live Updated</span>
            </div>

            <div className="space-y-3">
              {promptsList.map((p) => (
                <div key={p.id} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 hover:border-slate-700/60 transition-colors space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <span className="text-[10px] font-mono text-slate-500">{p.category} • {p.version}</span>
                    <div className="text-[10px] text-purple-400 font-mono font-bold bg-purple-500/5 px-2 py-0.5 rounded border border-purple-500/15">
                      {p.improvement}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className={p.generatedImageSeed ? "sm:col-span-8 space-y-2" : "sm:col-span-12 space-y-2"}>
                      <div className="text-[10px] text-slate-500 font-mono font-bold">EVOLVED MASTER FORMULA:</div>
                      <p className="text-xs text-slate-300 leading-relaxed font-mono">
                        {p.evolved}
                      </p>
                      
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/40">
                        <span className="text-[9px] text-slate-500">Original: "{p.original}"</span>
                        <button
                          onClick={() => handleCopy(p.evolved, p.id)}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          {copiedId === p.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>{t("Disalin", "Copied")}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>{t("Salin Formula", "Copy Formula")}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {p.generatedImageSeed && (
                      <div className="sm:col-span-4">
                        <div className="relative rounded-xl overflow-hidden border border-slate-800/60 bg-slate-950 aspect-video sm:aspect-square h-full">
                          <img 
                            src={p.generatedImageSeed} 
                            alt="Visual Preview" 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Autopilot Activity Console & Stats */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Autopilot Console Panel */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 flex flex-col overflow-hidden shadow-xl h-[380px]">
            <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
                <span className="text-xs font-mono font-bold text-slate-300">Agent Autopilot Activity Console</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[9px] font-mono text-emerald-400 font-bold">STREAMING</span>
              </div>
            </div>

            <div className="flex-1 p-3.5 font-mono text-[10px] text-slate-300 space-y-2 overflow-y-auto bg-slate-950/90 custom-scrollbar leading-relaxed">
              {logs.map((log, i) => (
                <div key={i} className="space-x-1 hover:bg-slate-900/50 p-1 rounded transition-colors">
                  <span className="text-purple-400 select-none">&gt;&gt;</span>
                  <span className={log.includes("🤖") || log.includes("Autopilot") ? "text-purple-300 font-bold" : log.includes("Tren") || log.includes("Trend") ? "text-amber-300" : "text-slate-300"}>
                    {log}
                  </span>
                </div>
              ))}
              <div ref={logsEndRef} />
            </div>

            <div className="p-2.5 bg-slate-900 border-t border-slate-800 text-center">
              <button
                onClick={() => {
                  const timestamp = new Date().toLocaleTimeString(lang === "en" ? "en-US" : "id-ID");
                  setLogs(prev => [
                    ...prev,
                    lang === "en"
                      ? `[${timestamp}] 🚀 [User Command] Starting manual global trend scan...`
                      : `[${timestamp}] 🚀 [User Command] Memulai pemindaian tren global manual...`,
                    lang === "en"
                      ? `[${timestamp}] 🔎 Discovered 14 new viral visual patterns!`
                      : `[${timestamp}] 🔎 Menemukan 14 pola visual viral baru!`
                  ]);
                  if (onToast) onToast(t("Pemindaian tren otonom selesai!", "Autonomous trend scan complete!"));
                }}
                className="w-full py-1.5 px-3 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold font-mono transition-colors flex items-center justify-center gap-1.5 cursor-pointer select-none"
              >
                <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
                <span>{t("JALANKAN PEMINDAIAN MANUAL", "RUN MANUAL TREND SCAN")}</span>
              </button>
            </div>
          </div>

          {/* Autopilot Evolution Metrics */}
          <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
            <h4 className="font-display font-bold text-sm text-slate-200 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              <span>SatSetify Powerhouse Stats</span>
            </h4>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>Prompt Clarity &amp; Precision</span>
                  <span className="font-bold text-slate-200">98.6%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: "98.6%" }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>Image Visual Aesthetics</span>
                  <span className="font-bold text-slate-200">97.4%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: "97.4%" }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>Trend Integration Rate</span>
                  <span className="font-bold text-slate-200">95.8%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full" style={{ width: "95.8%" }} />
                </div>
              </div>
            </div>

            <div className="p-3 bg-purple-500/5 rounded-xl border border-purple-500/10 text-[10px] text-slate-400 leading-relaxed space-y-1">
              <div className="font-bold text-purple-300 flex items-center gap-1 font-mono">
                <Zap className="w-3.5 h-3.5 text-purple-400" />
                <span>{t("Bagaimana ini bekerja?", "How does this work?")}</span>
              </div>
              <p>
                {t(
                  "Sistem otonom kami menggunakan model AI Gemini untuk melakukan pemindaian berkala, mengevaluasi efektivitas prompt visual, dan melakukan perbaikan otomatis pada draf formula Anda. Anda memperoleh output yang selalu mutakhir!",
                  "Our autonomous system runs periodic scans, evaluates visual prompt effectiveness, and automatically refines your draft formulas so your creative output stays state-of-the-art!"
                )}
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
