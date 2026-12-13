import React, { useState, useRef } from "react";
import {
  Sparkles,
  Upload,
  Zap,
  Image as ImageIcon,
  Download,
  Copy,
  Check,
  RefreshCw,
  Sliders,
  Wand2,
  Trash2,
  Maximize2,
  ArrowRight,
  Video,
  Eye
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface NanoBananaStudioProps {
  initialPrompt?: string;
  initialImage?: string | null;
  onSendToVision?: (imageUrl: string) => void;
  onSendToVeo?: (imageUrl: string, prompt: string) => void;
  onToast?: (msg: string) => void;
}

export default function NanoBananaStudio({
  initialPrompt = "",
  initialImage = null,
  onSendToVision,
  onSendToVeo,
  onToast
}: NanoBananaStudioProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"GENERATE" | "EDIT">("GENERATE");
  
  // Generation state
  const [prompt, setPrompt] = useState(initialPrompt || "Commercial photography of a luxury perfume bottle on a sleek acrylic podium, soft studio 5600K lighting, delicate rim light, vibrant reflection, 8K ultra detail");
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "9:16" | "16:9" | "4:3" | "3:4">("1:1");
  const [quality, setQuality] = useState<"1K" | "2K">("1K");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(initialImage);

  // Edit / Inpainting state
  const [editSourceImage, setEditSourceImage] = useState<string | null>(initialImage);
  const [editSourceFileName, setEditSourceFileName] = useState("");
  const [editInstruction, setEditInstruction] = useState(
    t(
      "Ubah background menjadi studio marmer mewah bertema pastel dengan pencahayaan rim light keemasan dan percikan air lembut",
      "Change background into a luxury pastel-toned marble studio with warm gold rim lighting and soft water splashes"
    )
  );
  const [isEditing, setIsEditing] = useState(false);
  const [editedImage, setEditedImage] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const quickStyleTags = [
    { label: "✨ Luxury Studio", append: ", luxury podium, 5600K directional keylight, Hasselblad 85mm f/1.4" },
    { label: "💧 Fresh Splash", append: ", dynamic water droplet splash, fresh crisp morning daylight, high-speed photography" },
    { label: "🌸 Pastel Aesthetic", append: ", soft pastel tone background, aesthetic organic shadows, minimalist clean" },
    { label: "⚡ Neon Cyber", append: ", dark background, vibrant neon cyan and purple rim lighting, futuristic glow" },
    { label: "🌿 Nature Botanical", append: ", natural wood surface, lush green botanical leaves bokeh, golden hour sunlight" }
  ];

  const quickEditTemplates = [
    t("Ganti background jadi studio marmer elegan dengan pantulan cahaya lembut", "Change background to an elegant marble studio with soft light reflections"),
    t("Tambahkan efek percikan air segar dan embun di sekitar kemasan produk", "Add fresh water splash droplets and mist around the product packaging"),
    t("Ubah nuansa warna menjadi bertema golden hour hangat dan mewah", "Shift color mood into a warm, luxurious golden hour theme"),
    t("Hapus elemen yang mengganggu dan buat fokus produk lebih tajam", "Remove distracting elements and make the product focus sharper"),
    t("Tambahkan model tangan memegang produk secara elegan", "Add a hand model holding the product elegantly")
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      if (onToast) onToast(t("Tulis prompt terlebih dahulu", "Please write a prompt first"));
      return;
    }
    setIsGenerating(true);
    try {
      const res = await fetch("/api/satsetify/creator/nano-banana-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, aspectRatio, quality })
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        if (onToast) onToast(t("⚡ Gambar Nano Banana berhasil digenerate!", "⚡ Nano Banana image generated successfully!"));
      } else {
        if (onToast) onToast(t("Gagal: ", "Failed: ") + (data.error || t("Terjadi kesalahan", "An error occurred")));
      }
    } catch (err: any) {
      console.error(err);
      if (onToast) onToast(t("Gagal menghubungi server Nano Banana", "Failed to reach Nano Banana server"));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEdit = async () => {
    const src = editSourceImage || generatedImage;
    if (!src) {
      if (onToast) onToast(t("Upload gambar sumber terlebih dahulu", "Please upload a source image first"));
      return;
    }
    if (!editInstruction.trim()) {
      if (onToast) onToast(t("Tulis instruksi edit gambar", "Please write an image editing instruction"));
      return;
    }

    setIsEditing(true);
    try {
      const res = await fetch("/api/satsetify/creator/nano-banana-edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: src,
          instruction: editInstruction,
          aspectRatio
        })
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        setEditedImage(data.imageUrl);
        if (onToast) onToast(t("✨ Edit gambar dengan Nano Banana berhasil!", "✨ Nano Banana image edit succeeded!"));
      } else {
        if (onToast) onToast(t("Gagal edit: ", "Edit failed: ") + (data.error || t("Terjadi kesalahan", "An error occurred")));
      }
    } catch (err: any) {
      console.error(err);
      if (onToast) onToast(t("Gagal memproses edit gambar", "Failed to process image edit"));
    } finally {
      setIsEditing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditSourceFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        setEditSourceImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const currentDisplayImage = activeTab === "GENERATE" ? generatedImage : (editedImage || editSourceImage || generatedImage);

  return (
    <div className="w-full text-left space-y-5 animate-fade-in">
      {/* Top Banner Engine Header */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-orange-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-amber-500/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center shadow-inner">
            <Sparkles className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-amber-200 font-display">
                Fast Image Generation &amp; Editing with Nano Banana
              </h3>
              <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-400/30">
                gemini-3.1-flash-lite-image
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {t(
                "Mesin visual generasi & inpainting instan Google AI dengan latensi ultra-cepat.",
                "Google AI instant visual generation & inpainting engine with ultra-fast latency."
              )}
            </p>
          </div>
        </div>

        {/* Tab switch Generate vs Edit */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-amber-500/30 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("GENERATE")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === "GENERATE"
                ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t("Generate Baru", "New Generate")}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("EDIT");
              if (!editSourceImage && generatedImage) {
                setEditSourceImage(generatedImage);
              }
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === "EDIT"
                ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Inpainting &amp; Edit</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-7 space-y-4">
          {activeTab === "GENERATE" ? (
            /* GENERATE CONTROLS */
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-200 block mb-1.5">
                  {t("Visual Prompt (Deskripsi Gambar Iklan):", "Visual Prompt (Ad Image Description):")}
                </label>
                <textarea
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={t("Deskripsikan detail visual produk, angle kamera, pencahayaan studio, dan background...", "Describe product visual details, camera angle, studio lighting, and background...")}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400/80 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors font-sans"
                />
              </div>

              {/* Quick Prompt Tags */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-slate-400 block">{t("Preset Gaya Sinematik:", "Cinematic Style Presets:")}</span>
                <div className="flex flex-wrap gap-1.5">
                  {quickStyleTags.map((tag, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPrompt((prev) => prev + tag.append)}
                      className="px-2.5 py-1 text-[10px] bg-slate-950 hover:bg-amber-500/20 hover:border-amber-400/40 text-slate-300 rounded-lg border border-slate-800 transition-all cursor-pointer"
                    >
                      {tag.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ratio & Quality selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5">{t("Rasio Kanvas:", "Canvas Ratio:")}</label>
                  <div className="grid grid-cols-5 gap-1">
                    {(["1:1", "9:16", "16:9", "4:3", "3:4"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setAspectRatio(r)}
                        className={`py-1.5 text-center rounded-lg border text-xs font-mono transition-all cursor-pointer ${
                          aspectRatio === r
                            ? "bg-amber-500/20 border-amber-400 text-amber-200 font-bold"
                            : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5">{t("Resolusi Render:", "Render Resolution:")}</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setQuality("1K")}
                      className={`py-1.5 text-center rounded-lg border text-xs font-mono transition-all cursor-pointer ${
                        quality === "1K"
                          ? "bg-amber-500/20 border-amber-400 text-amber-200 font-bold"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      ⚡ Fast 1K HD
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuality("2K")}
                      className={`py-1.5 text-center rounded-lg border text-xs font-mono transition-all cursor-pointer ${
                        quality === "2K"
                          ? "bg-amber-500/20 border-amber-400 text-amber-200 font-bold"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      🌟 Studio 2K
                    </button>
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                    <span>Rendering Visual with Nano Banana...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 fill-slate-950" />
                    <span>{t("Generate Instan dengan Nano Banana", "Instant Generate with Nano Banana")}</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            /* EDIT & INPAINTING CONTROLS */
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />

              {/* Upload or Choose Image */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-200">{t("Gambar Sumber untuk Diedit:", "Source Image to Edit:")}</label>
                  {generatedImage && !editSourceImage && (
                    <button
                      type="button"
                      onClick={() => setEditSourceImage(generatedImage)}
                      className="text-[10px] text-amber-300 hover:underline font-mono"
                    >
                      {t("Gunakan hasil render terakhir", "Use last rendered result")}
                    </button>
                  )}
                </div>

                {!editSourceImage ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-6 rounded-xl bg-slate-950 border border-dashed border-slate-700 hover:border-amber-400/60 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-amber-300 transition-all cursor-pointer group"
                  >
                    <Upload className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-medium">{t("Klik untuk Upload Foto Produk / Objek", "Click to Upload Product / Object Photo")}</span>
                  </button>
                ) : (
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-amber-500/30 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <img
                        src={editSourceImage}
                        alt="Source"
                        className="w-12 h-12 rounded-lg object-cover border border-amber-400/30 shrink-0"
                      />
                      <div className="truncate text-left">
                        <div className="text-xs font-bold text-slate-200 truncate">
                          {editSourceFileName || t("Gambar Sumber Siap Diedit", "Source Image Ready to Edit")}
                        </div>
                        <div className="text-[10px] text-amber-300 font-mono">{t("Siap Inpainting", "Ready for Inpainting")}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-2.5 py-1 text-[10px] bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800"
                      >
                        {t("Ganti", "Change")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditSourceImage(null);
                          setEditSourceFileName("");
                        }}
                        className="p-1 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Natural Language Edit Instruction */}
              <div>
                <label className="text-xs font-bold text-slate-200 block mb-1.5">
                  {t("Instruksi Edit Natural Language (Inpainting / Modifikasi):", "Natural Language Edit Instruction (Inpainting / Modification):")}
                </label>
                <textarea
                  rows={3}
                  value={editInstruction}
                  onChange={(e) => setEditInstruction(e.target.value)}
                  placeholder={t("Contoh: Ganti background jadi studio neon futuristik, atau ubah warna botol jadi matte black...", "Example: Change background to futuristic neon studio, or turn bottle matte black...")}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400/80 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors font-sans"
                />
              </div>

              {/* Quick Edit Templates */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-slate-400 block">{t("Template Instruksi Cepat:", "Quick Instruction Templates:")}</span>
                <div className="flex flex-col gap-1">
                  {quickEditTemplates.map((tpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setEditInstruction(tpl)}
                      className="text-left px-2.5 py-1 text-[11px] bg-slate-950 hover:bg-amber-500/10 hover:text-amber-200 text-slate-400 rounded-lg border border-slate-800 transition-all cursor-pointer truncate"
                    >
                      • {tpl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Edit Button */}
              <button
                type="button"
                onClick={handleEdit}
                disabled={isEditing || !editSourceImage}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isEditing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                    <span>{t("Memproses Inpainting Nano Banana...", "Processing Nano Banana Inpainting...")}</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>{t("Terapkan Edit dengan Nano Banana", "Apply Edit with Nano Banana")}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Visual Preview Canvas */}
        <div className="lg:col-span-5 space-y-3">
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-mono font-bold text-slate-200">
                  {activeTab === "GENERATE" ? t("PREVIEW HASIL NANO BANANA", "NANO BANANA RESULT PREVIEW") : t("HASIL INPAINTING & EDIT", "INPAINTING & EDIT RESULT")}
                </span>
              </div>
              <span className="text-[10px] font-mono text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                Ultra-Fast GPU
              </span>
            </div>

            {/* Canvas Display */}
            <div className="w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center relative min-h-[300px] aspect-square group">
              {isGenerating || isEditing ? (
                <div className="flex flex-col items-center gap-3 p-6 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 animate-pulse shadow-lg">
                    <Sparkles className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-amber-200">{t("Nano Banana Memproses Visual...", "Nano Banana Processing Visual...")}</div>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">Model: gemini-3.1-flash-lite-image</div>
                  </div>
                </div>
              ) : currentDisplayImage ? (
                <>
                  <img
                    src={currentDisplayImage}
                    alt="Nano Banana Render"
                    className="w-full h-full object-cover"
                  />
                  {/* Floating Action Bar */}
                  <div className="absolute bottom-2 inset-x-2 p-2 rounded-xl bg-slate-950/80 backdrop-blur-md border border-slate-700/80 flex items-center justify-between gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <div className="flex items-center gap-1.5">
                      <a
                        href={currentDisplayImage}
                        download="nano-banana-creation.png"
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-bold flex items-center gap-1 shadow-sm"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download HD</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(prompt);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                          if (onToast) onToast(t("Prompt berhasil disalin!", "Prompt copied successfully!"));
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px]"
                        title={t("Salin Prompt", "Copy Prompt")}
                      >
                        {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>

                    {/* Bridge to Vision & Veo */}
                    <div className="flex items-center gap-1">
                      {onSendToVision && (
                        <button
                          type="button"
                          onClick={() => onSendToVision(currentDisplayImage)}
                          className="px-2 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 text-[10px] font-medium flex items-center gap-1"
                          title={t("Analisis Visual dengan Gemini Pro", "Analyze Visual with Gemini Pro")}
                        >
                          <Eye className="w-3 h-3" />
                          <span>{t("Pahami di Vision", "Understand in Vision")}</span>
                        </button>
                      )}
                      {onSendToVeo && (
                        <button
                          type="button"
                          onClick={() => onSendToVeo(currentDisplayImage, prompt)}
                          className="px-2 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 text-[10px] font-medium flex items-center gap-1"
                          title={t("Buat Video dengan Veo 3", "Create Video with Veo 3")}
                        >
                          <Video className="w-3 h-3" />
                          <span>{t("Animasi Veo 3", "Animate in Veo 3")}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-500">
                  <ImageIcon className="w-8 h-8 stroke-1 text-slate-600" />
                  <p className="text-xs">{t("Klik tombol Generate untuk melihat hasil visual Nano Banana", "Click Generate to view Nano Banana visual output")}</p>
                </div>
              )}
            </div>

            {/* Quick Summary Info */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Latency:</span>
                <span className="text-amber-300 font-mono font-bold">~1.2s Ultra Fast</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Feature:</span>
                <span className="text-slate-300 font-mono">Inpainting + T2I Native</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
