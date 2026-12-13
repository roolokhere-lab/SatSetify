import React, { useState, useRef } from "react";
import {
  Sparkles,
  Upload,
  Eye,
  Check,
  Copy,
  ArrowRight,
  Zap,
  Target,
  Lightbulb,
  FileText,
  Video,
  Layers,
  Trash2,
  RefreshCw
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface GeminiVisionStudioProps {
  initialImage?: string | null;
  onSendToNanoBanana?: (prompt: string, image?: string) => void;
  onSendToVeo?: (prompt: string, image?: string) => void;
  onToast?: (msg: string) => void;
}

export default function GeminiVisionStudio({
  initialImage = null,
  onSendToNanoBanana,
  onSendToVeo,
  onToast
}: GeminiVisionStudioProps) {
  const { lang, t } = useLanguage();
  const [uploadedImage, setUploadedImage] = useState<string | null>(initialImage);
  const [imageFileName, setImageFileName] = useState("");
  const [analysisGoal, setAnalysisGoal] = useState("Comprehensive Product Understanding & Commercial Strategy");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const goalPresets = [
    { label: t("🎯 Bedah Komprehensif Produk", "🎯 Comprehensive Product Breakdown"), value: "Comprehensive Product Understanding & Commercial Strategy" },
    { label: t("🔄 Reverse Engineering Prompt AI", "🔄 Reverse-Engineer AI Prompt"), value: "Reverse-engineer the exact prompt to replicate this visual with Nano Banana and Veo 3" },
    { label: t("📐 Audit Pencahayaan & Sudut Visual", "📐 Lighting & Visual Angle Audit"), value: "Audit lighting, camera angles, composition, and recommend high-converting improvements" },
    { label: t("🔥 Generate 3-Sec Viral Ad Hooks", "🔥 Generate 3-Sec Viral Ad Hooks"), value: "Generate 3-second viral TikTok/Reels hooks and high-converting product captions" }
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedImage(reader.result as string);
        setAnalysisResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedImage) {
      if (onToast) onToast(t("Silakan upload foto produk terlebih dahulu", "Please upload a product photo first"));
      return;
    }

    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/satsetify/creator/gemini-pro-vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: uploadedImage,
          promptGoal: analysisGoal,
          lang
        })
      });
      const data = await res.json();
      if (data.success && data.analysis) {
        setAnalysisResult(data.analysis);
        if (onToast) onToast(t("🔍 Analisis Gemini Pro Vision Selesai!", "🔍 Gemini Pro Vision Analysis Complete!"));
      } else {
        if (onToast) onToast(t("Gagal: ", "Failed: ") + (data.error || t("Terjadi kesalahan", "An error occurred")));
      }
    } catch (err) {
      console.error(err);
      if (onToast) onToast(t("Gagal menganalisis gambar dengan Gemini Pro", "Failed to analyze image with Gemini Pro"));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyToClipboard = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
    if (onToast) onToast(t("Teks berhasil disalin!", "Text copied successfully!"));
  };

  return (
    <div className="w-full text-left space-y-5 animate-fade-in">
      {/* Top Banner Engine Header */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-violet-500/10 border border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-blue-500/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-xl shadow-inner text-blue-300">
            🔍
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-blue-200 font-display">
                Upload &amp; Understand Image with Gemini Pro
              </h3>
              <span className="text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full border border-blue-400/30">
                gemini-3.1-pro-preview
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {t(
                "Mesin Computer Vision multimodal cerdas untuk membedah komposisi visual, sudut penjualan, & reverse prompt.",
                "Smart multimodal Computer Vision engine to break down visual composition, sales angles, & reverse prompts."
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Image Uploader & Goal Form */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            <div>
              <label className="text-xs font-bold text-slate-200 block mb-1.5">
                {t("1. Upload Foto Produk / Banner Iklan:", "1. Upload Product Photo / Ad Banner:")}
              </label>

              {!uploadedImage ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-8 rounded-xl bg-slate-950 border border-dashed border-slate-700 hover:border-blue-400/60 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-blue-300 transition-all cursor-pointer group"
                >
                  <Upload className="w-6 h-6 text-blue-400 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold text-slate-300">{t("Upload Foto Produk", "Upload Product Photo")}</span>
                  <span className="text-[10px] text-slate-500">{t("JPG, PNG, WebP hingga 50MB", "JPG, PNG, WebP up to 50MB")}</span>
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="relative w-full rounded-xl overflow-hidden bg-slate-950 border border-blue-500/40 aspect-video group">
                    <img
                      src={uploadedImage}
                      alt="Uploaded Product"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md cursor-pointer"
                      >
                        {t("Ganti Foto", "Change Photo")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUploadedImage(null);
                          setImageFileName("");
                          setAnalysisResult(null);
                        }}
                        className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                        title={t("Hapus", "Delete")}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 px-1">
                    <span className="truncate">{imageFileName || t("Foto Terunggah", "Uploaded Photo")}</span>
                    <span className="text-blue-400 shrink-0">{t("Siap Dianalisis", "Ready to Analyze")}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Goal Focus */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-200 block">
                {t("2. Fokus Analisis Strategis:", "2. Strategic Analysis Focus:")}
              </label>
              <div className="flex flex-col gap-1.5">
                {goalPresets.map((goal, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAnalysisGoal(goal.value)}
                    className={`text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                      analysisGoal === goal.value
                        ? "bg-blue-500/20 border-blue-400 text-blue-200 font-semibold shadow-sm"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Analyze Button */}
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing || !uploadedImage}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{t("Gemini Pro Sedang Membedah Gambar...", "Gemini Pro is Analyzing the Image...")}</span>
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  <span>{t("Bedah & Pahami Visual Sekarang", "Analyze & Understand Visual Now")}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Intelligent Insights Dashboard */}
        <div className="lg:col-span-7 space-y-4">
          {!analysisResult ? (
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800 flex flex-col items-center justify-center text-center gap-3 min-h-[350px]">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-300">{t("Hasil Pemahaman Visual Gemini Pro", "Gemini Pro Visual Understanding Results")}</h4>
                <p className="text-xs text-slate-500 max-w-sm mt-1">
                  {t(
                    "Upload foto produk Anda di sebelah kiri untuk mendapatkan breakdown USP, audit pencahayaan, reverse-prompt, dan 3-second hooks.",
                    "Upload your product photo on the left to get a USP breakdown, lighting audit, reverse prompt, and 3-second hooks."
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              {/* Product Overview & Materials */}
              <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-mono font-bold text-slate-200">{t("IDENTIFIKASI & SELLING POINTS", "IDENTIFICATION & SELLING POINTS")}</span>
                  </div>
                  <span className="text-[10px] font-mono text-blue-300 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                    {analysisResult.productOverview?.category || t("Produk", "Product")}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-bold text-white">
                    {analysisResult.productOverview?.detectedName || t("Produk Terdeteksi", "Detected Product")}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    <strong className="text-slate-400 font-mono text-[11px]">{t("Material & Finishing:", "Materials & Finish:")} </strong>
                    {analysisResult.productOverview?.materialsAndPackaging}
                  </p>

                  {/* USPs */}
                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-blue-300 block mb-1.5 font-mono">
                      🔥 Core Unique Selling Propositions (USPs):
                    </span>
                    <div className="flex flex-col gap-1">
                      {analysisResult.productOverview?.coreSellingPoints?.map((usp: string, i: number) => (
                        <div key={i} className="text-xs text-slate-200 bg-slate-950 p-2 rounded-lg border border-slate-800/80 flex items-start gap-2">
                          <span className="text-blue-400 font-bold font-mono">#{i + 1}</span>
                          <span>{usp}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Reverse-Engineered Master Prompts */}
              <div className="p-4 rounded-2xl bg-slate-900/70 border border-indigo-500/30 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-mono font-bold text-indigo-200">REVERSE-ENGINEERED MASTER PROMPTS</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Nano Banana Prompt */}
                  {analysisResult.reverseEngineeredPrompts?.nanoBananaPrompt && (
                    <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/30 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-300 font-mono flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          Google Nano Banana Prompt:
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyToClipboard(analysisResult.reverseEngineeredPrompts.nanoBananaPrompt, "nano")}
                            className="p-1 text-slate-400 hover:text-white"
                            title={t("Salin", "Copy")}
                          >
                            {copiedSection === "nano" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          {onSendToNanoBanana && (
                            <button
                              type="button"
                              onClick={() => onSendToNanoBanana(analysisResult.reverseEngineeredPrompts.nanoBananaPrompt, uploadedImage || undefined)}
                              className="px-2 py-0.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/40 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <span>{t("Buka di Nano Banana", "Open in Nano Banana")}</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs font-mono text-slate-300 leading-relaxed bg-slate-900 p-2 rounded-lg border border-slate-800">
                        {analysisResult.reverseEngineeredPrompts.nanoBananaPrompt}
                      </p>
                    </div>
                  )}

                  {/* Veo 3 Video Prompt */}
                  {analysisResult.reverseEngineeredPrompts?.veoVideoPrompt && (
                    <div className="p-3 rounded-xl bg-slate-950 border border-purple-500/30 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-purple-300 font-mono flex items-center gap-1.5">
                          🎬 Veo 3 Video Prompt:
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyToClipboard(analysisResult.reverseEngineeredPrompts.veoVideoPrompt, "veo")}
                            className="p-1 text-slate-400 hover:text-white"
                            title={t("Salin", "Copy")}
                          >
                            {copiedSection === "veo" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          {onSendToVeo && (
                            <button
                              type="button"
                              onClick={() => onSendToVeo(analysisResult.reverseEngineeredPrompts.veoVideoPrompt, uploadedImage || undefined)}
                              className="px-2 py-0.5 bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-400/40 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <span>{t("Buka di Veo 3", "Open in Veo 3")}</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs font-mono text-slate-300 leading-relaxed bg-slate-900 p-2 rounded-lg border border-slate-800">
                        {analysisResult.reverseEngineeredPrompts.veoVideoPrompt}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* 3-Second Viral Ad Hooks */}
              {analysisResult.viralAdHooks && (
                <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-mono font-bold text-slate-200">3-SECOND VIRAL AD HOOKS</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {analysisResult.viralAdHooks.map((hook: any, idx: number) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-mono text-amber-400 block font-bold">{hook.type}</span>
                          <p className="text-xs text-slate-200 mt-0.5 font-medium leading-snug">"{hook.text}"</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(hook.text, `hook-${idx}`)}
                          className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 shrink-0"
                          title={t("Salin Hook", "Copy Hook")}
                        >
                          {copiedSection === `hook-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* High Converting Ad Copy & Hashtags */}
              {analysisResult.adCopy && (
                <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-200">{t("NASKAH IKLAN / CAPTION", "AD SCRIPT / CAPTION")}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(`${analysisResult.adCopy.headline}\n\n${analysisResult.adCopy.caption}\n\n${analysisResult.adCopy.hashtags?.join(" ")}`, "caption")}
                      className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-300 text-[10px] font-bold flex items-center gap-1"
                    >
                      {copiedSection === "caption" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{t("Salin Naskah Lengkap", "Copy Full Script")}</span>
                    </button>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 space-y-2">
                    <div className="font-bold text-white">{analysisResult.adCopy.headline}</div>
                    <p className="whitespace-pre-wrap leading-relaxed text-slate-300">{analysisResult.adCopy.caption}</p>
                    {analysisResult.adCopy.hashtags && (
                      <div className="text-blue-400 font-mono text-[11px] pt-1">
                        {analysisResult.adCopy.hashtags.join(" ")}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
