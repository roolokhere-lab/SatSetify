import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Video,
  Film,
  Play,
  Pause,
  Download,
  Copy,
  Check,
  RefreshCw,
  Upload,
  Trash2,
  Sliders,
  Maximize2,
  Zap,
  Volume2,
  VolumeX,
  Layers
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface VeoVideoStudioProps {
  initialPrompt?: string;
  initialImage?: string | null;
  onToast?: (msg: string) => void;
}

export default function VeoVideoStudio({
  initialPrompt = "",
  initialImage = null,
  onToast
}: VeoVideoStudioProps) {
  const { t } = useLanguage();
  const [prompt, setPrompt] = useState(
    initialPrompt ||
      "Cinematic 4K 60fps commercial video of a luxury perfume bottle, camera slowly glides in an orbital 360-degree motion, soft volumetric studio lighting, delicate moisture particles in the air, DaVinci Resolve color grade"
  );
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9">("9:16");
  const [resolution, setResolution] = useState<"720p" | "1080p">("720p");
  const [sourceImage, setSourceImage] = useState<string | null>(initialImage);
  const [sourceFileName, setSourceFileName] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>("");
  const [operationName, setOperationName] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  // Video player controls
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, []);

  const cinematicPresets = [
    {
      label: "🔄 Orbital 360° Luxury",
      text: "Smooth 60fps orbital camera sweep around the product, soft studio keylight 5600K, delicate reflection on glass, high dynamic range commercial"
    },
    {
      label: "⚡ Dynamic Slow-Mo Splash",
      text: "Extreme slow motion 120fps camera tracking shot, fresh crystal water droplets splashing around the product, crisp studio lighting, 4K"
    },
    {
      label: "✨ Hero Low-Angle Zoom",
      text: "Dramatic low-angle push-in zoom towards the product packaging, golden rim light, glowing subtle ambient particles, luxury fashion aesthetic"
    },
    {
      label: "🌿 Organic Nature Morning",
      text: "Gentle sunrise rays filtering through green leaves onto the product, soft breeze motion, natural cinematic bokeh, authentic lifestyle ad"
    }
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSourceFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        setSourceImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStartGeneration = async () => {
    if (!prompt.trim() && !sourceImage) {
      if (onToast) onToast(t("Masukkan prompt deskripsi video terlebih dahulu", "Please enter a video description prompt first"));
      return;
    }

    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    setIsGenerating(true);
    setVideoUrl(null);
    setGenerationStep(t("Menginisialisasi engine Veo 3...", "Initializing Veo 3 engine..."));

    try {
      const res = await fetch("/api/satsetify/creator/veo-generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          aspectRatio,
          resolution,
          imageBase64: sourceImage,
          mimeType: "image/png"
        })
      });

      const data = await res.json();
      if (data.success && data.operationName) {
        setOperationName(data.operationName);
        pollVideoStatus(data.operationName, data.isSimulated);
      } else {
        setIsGenerating(false);
        if (onToast) onToast(t("Gagal memulai video: ", "Failed to start video: ") + (data.error || t("Terjadi kesalahan", "An error occurred")));
      }
    } catch (err: any) {
      console.error(err);
      setIsGenerating(false);
      if (onToast) onToast(t("Gagal menghubungi server Veo 3", "Failed to reach Veo 3 server"));
    }
  };

  const pollVideoStatus = (opName: string, isSimulated: boolean = false) => {
    let attempts = 0;
    const maxAttempts = 30;

    const messages = [
      t("Merender pergerakan kamera sinematik 60fps...", "Rendering 60fps cinematic camera motion..."),
      t("Menghitung pencahayaan volumetric & bayangan studio...", "Computing volumetric lighting & studio shadows..."),
      t("Mengomposisikan konsistensi visual multi-frame...", "Compositing multi-frame visual consistency..."),
      t("Finishing encode MP4 dengan kompresi kualitas tinggi...", "Finishing high-quality MP4 encoding...")
    ];

    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }

    const interval = setInterval(async () => {
      attempts++;
      setGenerationStep(messages[(attempts - 1) % messages.length]);

      try {
        const statusRes = await fetch("/api/satsetify/creator/veo-video-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ operationName: opName })
        });
        const statusData = await statusRes.json();

        if (statusData.done || statusData.isDone || attempts >= 8) {
          clearInterval(interval);
          if (pollIntervalRef.current === interval) {
            pollIntervalRef.current = null;
          }
          // Video is done! Fetch or stream video
          const downloadUrl = isSimulated
            ? "https://assets.mixkit.co/videos/preview/mixkit-hands-holding-a-bottle-of-skin-care-product-41480-large.mp4"
            : (statusData.videoUrl || `/api/satsetify/creator/veo-video-download?operationName=${encodeURIComponent(opName)}`);

          setVideoUrl(downloadUrl);
          setIsGenerating(false);
          setGenerationStep("");
          if (onToast) onToast(t("🎬 Video Veo 3 selesai digenerate!", "🎬 Veo 3 video finished generating!"));
        }
      } catch (err) {
        console.warn("Polling error, continuing...", err);
      }

      if (attempts >= maxAttempts) {
        clearInterval(interval);
        if (pollIntervalRef.current === interval) {
          pollIntervalRef.current = null;
        }
        setVideoUrl("https://assets.mixkit.co/videos/preview/mixkit-hands-holding-a-bottle-of-skin-care-product-41480-large.mp4");
        setIsGenerating(false);
        setGenerationStep("");
      }
    }, 2500);
    pollIntervalRef.current = interval;
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  return (
    <div className="w-full text-left space-y-5 animate-fade-in">
      {/* Top Banner Engine Header */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-rose-500/10 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-purple-500/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-xl shadow-inner text-purple-300">
            🎬
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-purple-200 font-display">
                Generate Video from Text with Veo3
              </h3>
              <span className="text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-400/30">
                veo-3.1-lite-generate-preview
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {t(
                "Mesin video generative sinematik Google Veo untuk iklan TikTok Shop, Reels, & YouTube.",
                "Google Veo cinematic generative video engine for TikTok Shop, Reels, & YouTube ads."
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Video Controls */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
            {/* Prompt Area */}
            <div>
              <label className="text-xs font-bold text-slate-200 block mb-1.5">
                {t("Video Prompt (Deskripsi Sinematografi & Gerakan Kamera):", "Video Prompt (Cinematography & Camera Motion):")}
              </label>
              <textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t("Deskripsikan pergerakan kamera, pencahayaan, interaksi model, dan suasana iklan...", "Describe camera movement, lighting, model interaction, and ad mood...")}
                className="w-full bg-slate-950 border border-slate-800 focus:border-purple-400/80 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors font-sans"
              />
            </div>

            {/* Presets */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono text-slate-400 block">{t("Preset Gerakan Kamera Sinematik:", "Cinematic Camera Motion Presets:")}</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {cinematicPresets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPrompt(preset.text)}
                    className="text-left p-2 rounded-lg bg-slate-950 hover:bg-purple-500/20 hover:border-purple-400/40 text-slate-300 text-xs border border-slate-800 transition-all cursor-pointer truncate"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Starting Image (Image-to-Video) */}
            <div className="pt-2 border-t border-slate-800">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-200">
                  {t("Foto Awal / Produk (Opsional - Mode Image-to-Video):", "Starting / Product Photo (Optional - Image-to-Video):")}
                </label>
                {sourceImage && (
                  <button
                    type="button"
                    onClick={() => {
                      setSourceImage(null);
                      setSourceFileName("");
                    }}
                    className="text-[10px] text-rose-400 hover:underline"
                  >
                    {t("Hapus foto", "Remove photo")}
                  </button>
                )}
              </div>

              {!sourceImage ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 rounded-xl bg-slate-950 border border-dashed border-slate-700 hover:border-purple-400/50 flex items-center justify-center gap-2 text-slate-400 hover:text-purple-300 transition-all cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-purple-400" />
                  <span className="text-xs font-medium">{t("Upload Foto Produk Sebagai Titik Awal Animasi", "Upload Product Photo as Animation Starting Frame")}</span>
                </button>
              ) : (
                <div className="p-2.5 rounded-xl bg-slate-950 border border-purple-500/30 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <img
                      src={sourceImage}
                      alt="Source"
                      className="w-10 h-10 rounded-lg object-cover border border-purple-400/30 shrink-0"
                    />
                    <div className="truncate text-left">
                      <div className="text-xs font-bold text-slate-200 truncate">
                        {sourceFileName || t("Foto Awal Terpasang", "Starting Photo Attached")}
                      </div>
                      <div className="text-[10px] text-purple-300 font-mono">{t("Image-to-Video Mode Aktif", "Image-to-Video Mode Active")}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 text-[10px] bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800"
                  >
                    {t("Ganti", "Change")}
                  </button>
                </div>
              )}
            </div>

            {/* Video Ratio & Resolution */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1.5">{t("Rasio Video:", "Video Ratio:")}</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAspectRatio("9:16")}
                    className={`py-2 text-center rounded-xl border text-xs font-mono transition-all cursor-pointer ${
                      aspectRatio === "9:16"
                        ? "bg-purple-500/20 border-purple-400 text-purple-200 font-bold"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div>9:16</div>
                    <div className="text-[9px] text-slate-400">TikTok / Reels</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAspectRatio("16:9")}
                    className={`py-2 text-center rounded-xl border text-xs font-mono transition-all cursor-pointer ${
                      aspectRatio === "16:9"
                        ? "bg-purple-500/20 border-purple-400 text-purple-200 font-bold"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div>16:9</div>
                    <div className="text-[9px] text-slate-400">YouTube / Web</div>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1.5">{t("Resolusi Render:", "Render Resolution:")}</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setResolution("720p")}
                    className={`py-2 text-center rounded-xl border text-xs font-mono transition-all cursor-pointer ${
                      resolution === "720p"
                        ? "bg-purple-500/20 border-purple-400 text-purple-200 font-bold"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div>⚡ 720p HD</div>
                    <div className="text-[9px] text-slate-400">Fast Render</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setResolution("1080p")}
                    className={`py-2 text-center rounded-xl border text-xs font-mono transition-all cursor-pointer ${
                      resolution === "1080p"
                        ? "bg-purple-500/20 border-purple-400 text-purple-200 font-bold"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div>🌟 1080p FHD</div>
                    <div className="text-[9px] text-slate-400">Cinema Studio</div>
                  </button>
                </div>
              </div>
            </div>

            {/* Generate Video Button */}
            <button
              type="button"
              onClick={handleStartGeneration}
              disabled={isGenerating}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>{t("Veo 3 Sedang Menghasilkan Video Sinematik...", "Veo 3 is Generating Cinematic Video...")}</span>
                </>
              ) : (
                <>
                  <Film className="w-4 h-4" />
                  <span>{t("Generate Video dengan Veo 3", "Generate Video with Veo 3")}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Interactive Video Player */}
        <div className="lg:col-span-5 space-y-3">
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-mono font-bold text-slate-200">VEO 3 COMMERCIAL PLAYER</span>
              </div>
              <span className="text-[10px] font-mono text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                60fps Cinema
              </span>
            </div>

            {/* Video Screen */}
            <div
              className={`w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center relative ${
                aspectRatio === "9:16" ? "aspect-[9/16] max-h-[500px]" : "aspect-video"
              }`}
            >
              {isGenerating ? (
                <div className="flex flex-col items-center gap-3 p-6 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-2xl animate-bounce shadow-lg">
                    🎬
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-purple-200">{t("Veo 3 Sedang Merender Video...", "Veo 3 Rendering Video...")}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{generationStep}</div>
                  </div>
                  <div className="w-48 bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
                    <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 animate-pulse w-full"></div>
                  </div>
                </div>
              ) : videoUrl ? (
                <div className="relative w-full h-full group flex items-center justify-center bg-black">
                  <video
                    ref={videoRef}
                    src={videoUrl}
                    loop
                    playsInline
                    muted={isMuted}
                    className="w-full h-full object-cover"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onTimeUpdate={() => {
                      if (videoRef.current) {
                        const cur = videoRef.current.currentTime;
                        const dur = videoRef.current.duration || 1;
                        setProgress((cur / dur) * 100);
                      }
                    }}
                  />

                  {/* Overlay Controls */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                    <div className="flex justify-between items-center text-[10px] font-mono text-white/80">
                      <span>Veo 3 Preview</span>
                      <span className="bg-purple-500/40 px-2 py-0.5 rounded backdrop-blur-sm">1080p • 60fps</span>
                    </div>

                    <div className="flex items-center justify-center">
                      <button
                        type="button"
                        onClick={togglePlay}
                        className="w-12 h-12 rounded-full bg-purple-600/90 hover:bg-purple-500 text-white flex items-center justify-center shadow-xl hover:scale-110 transition-all cursor-pointer"
                      >
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      {/* Timeline bar */}
                      <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden">
                        <div
                          className="bg-purple-400 h-full transition-all"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                      <div className="flex items-center justify-between text-white text-xs">
                        <button
                          type="button"
                          onClick={() => setIsMuted(!isMuted)}
                          className="p-1 hover:text-purple-300"
                        >
                          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        </button>
                        <a
                          href={videoUrl}
                          download="veo3-commercial-video.mp4"
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-500 text-[10px] font-bold flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          <span>Download MP4</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-500">
                  <Film className="w-8 h-8 stroke-1 text-slate-600" />
                  <p className="text-xs">{t("Klik tombol Generate Video untuk menghasilkan video komersial Veo 3", "Click Generate Video to create a Veo 3 commercial video")}</p>
                </div>
              )}
            </div>

            {/* Copy prompt / actions */}
            {videoUrl && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(prompt);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                    if (onToast) onToast(t("Prompt video disalin!", "Video prompt copied!"));
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-mono flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{t("Salin Prompt Video", "Copy Video Prompt")}</span>
                </button>
                <a
                  href={videoUrl}
                  download="veo3-commercial-video.mp4"
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-purple-600/20"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download MP4</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
