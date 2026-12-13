import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Upload, 
  Download, 
  Image as ImageIcon, 
  Contrast, 
  Sparkles, 
  Palette, 
  Copy, 
  Check, 
  Eye, 
  Sliders, 
  Crop, 
  Wand2, 
  Layers, 
  RefreshCw,
  Sun,
  ShieldCheck
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const BG_REMOVAL_CDN_URL = 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm';

type AspectRatioType = 'original' | '1:1' | '9:16' | '4:5' | '16:9';
type ShadowEffectType = 'none' | 'soft' | 'float' | 'sticker' | 'neon';

interface BackgroundPreset {
  id: string;
  name: string;
  type: 'transparent' | 'solid' | 'gradient';
  value: string; // CSS or canvas fill
  previewClass: string;
}

const getBackgroundPresets = (lang: 'id' | 'en'): BackgroundPreset[] => [
  { id: 'transparent', name: lang === 'en' ? 'Transparent' : 'Transparan', type: 'transparent', value: 'transparent', previewClass: 'bg-transparent border border-slate-700' },
  { id: 'white', name: lang === 'en' ? 'White Studio' : 'Studio Putih', type: 'solid', value: '#FFFFFF', previewClass: 'bg-white' },
  { id: 'slate', name: 'Dark Slate', type: 'solid', value: '#0f172a', previewClass: 'bg-slate-900 border border-slate-700' },
  { id: 'cream', name: 'Pastel Warm', type: 'solid', value: '#fef3c7', previewClass: 'bg-amber-100' },
  { id: 'mint', name: 'Sage Emerald', type: 'solid', value: '#ecfdf5', previewClass: 'bg-emerald-100' },
  { id: 'lavender', name: 'Soft Lilac', type: 'solid', value: '#f5f3ff', previewClass: 'bg-purple-100' },
  { id: 'studio-light', name: 'Spotlight', type: 'gradient', value: 'radial', previewClass: 'bg-gradient-to-tr from-slate-200 to-white' },
  { id: 'sunset', name: 'Warm Sunset', type: 'gradient', value: 'linear-sunset', previewClass: 'bg-gradient-to-r from-amber-500 via-rose-500 to-pink-500' },
  { id: 'cyber', name: 'Cyber Neon', type: 'gradient', value: 'linear-cyber', previewClass: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600' },
  { id: 'emerald-dark', name: 'Luxury Deep', type: 'gradient', value: 'linear-emerald', previewClass: 'bg-gradient-to-br from-emerald-950 via-slate-900 to-black border border-emerald-900' },
];

export default function BackgroundRemover() {
  const { lang, t } = useLanguage();
  const backgroundPresets = getBackgroundPresets(lang);
  const [image, setImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [showOriginalComparison, setShowOriginalComparison] = useState(false);

  // Creative Studio Controls
  const [selectedBg, setSelectedBg] = useState<string>('transparent');
  const [customColor, setCustomColor] = useState<string>('#ffffff');
  const [shadowEffect, setShadowEffect] = useState<ShadowEffectType>('none');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioType>('original');
  const [scalePadding, setScalePadding] = useState<number>(0.88); // 88% size inside canvas for margins

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const originalImageObjRef = useRef<HTMLImageElement | null>(null);
  const processedImageObjRef = useRef<HTMLImageElement | null>(null);
  const resultObjectUrlRef = useRef<string | null>(null);

  const revokeResultObjectUrl = useCallback(() => {
    if (resultObjectUrlRef.current) {
      URL.revokeObjectURL(resultObjectUrlRef.current);
      resultObjectUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeResultObjectUrl();
    };
  }, [revokeResultObjectUrl]);

  // Listen to Global Paste (Ctrl+V) anywhere on Magic Set
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            loadFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const loadFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError(t('Harap unggah file gambar yang valid (JPG, PNG, atau WebP).', 'Please upload a valid image file (JPG, PNG, or WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      revokeResultObjectUrl();
      setImage(dataUrl);
      setResultImage(null);
      setError(null);
      setProgress(0);

      const img = new window.Image();
      img.onload = () => {
        originalImageObjRef.current = img;
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadFile(file);
  };

  const processImage = async () => {
    if (!image) return;
    
    setIsProcessing(true);
    setError(null);
    setProgress(15);
    
    try {
      const { removeBackground } = await import(/* @vite-ignore */ BG_REMOVAL_CDN_URL);
      const blob = await removeBackground(image, {
        progress: (_key: string, current: number, total: number) => {
          if (total > 0) {
            const calculated = Math.round((current / total) * 100);
            setProgress(Math.max(15, Math.min(95, calculated)));
          }
        }
      });
      
      const url = URL.createObjectURL(blob);
      revokeResultObjectUrl();
      resultObjectUrlRef.current = url;
      setResultImage(url);

      const img = new window.Image();
      img.onload = () => {
        processedImageObjRef.current = img;
        renderCanvas();
      };
      img.src = url;
    } catch (err: any) {
      console.error("BG Removal Error:", err);
      setError(t(
        "Gagal menghapus background. Pastikan objek terlihat kontras dengan latar atau coba gambar lain.",
        "Failed to remove background. Make sure the subject contrasts cleanly with the backdrop or try another image."
      ));
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  };

  // Render the composite image onto canvas (Background + Effects + Object)
  const renderCanvas = useCallback(() => {
    const canvas = previewCanvasRef.current;
    const imgObj = showOriginalComparison ? originalImageObjRef.current : processedImageObjRef.current;
    if (!canvas || !imgObj) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const srcW = imgObj.naturalWidth || imgObj.width || 800;
    const srcH = imgObj.naturalHeight || imgObj.height || 800;

    // Determine target canvas dimensions based on chosen Aspect Ratio
    let targetW = srcW;
    let targetH = srcH;

    if (aspectRatio === '1:1') {
      const maxDim = Math.max(srcW, srcH);
      targetW = maxDim;
      targetH = maxDim;
    } else if (aspectRatio === '9:16') {
      targetH = Math.max(srcH, Math.round(srcW * (16 / 9)));
      targetW = Math.round(targetH * (9 / 16));
    } else if (aspectRatio === '4:5') {
      targetH = Math.max(srcH, Math.round(srcW * (5 / 4)));
      targetW = Math.round(targetH * (4 / 5));
    } else if (aspectRatio === '16:9') {
      targetW = Math.max(srcW, Math.round(srcH * (16 / 9)));
      targetH = Math.round(targetW * (9 / 16));
    }

    canvas.width = targetW;
    canvas.height = targetH;
    ctx.clearRect(0, 0, targetW, targetH);

    // 1. Draw Background
    if (selectedBg !== 'transparent' && !showOriginalComparison) {
      if (selectedBg === 'custom') {
        ctx.fillStyle = customColor;
        ctx.fillRect(0, 0, targetW, targetH);
      } else if (selectedBg === 'white') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
      } else if (selectedBg === 'slate') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, targetW, targetH);
      } else if (selectedBg === 'cream') {
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(0, 0, targetW, targetH);
      } else if (selectedBg === 'mint') {
        ctx.fillStyle = '#ecfdf5';
        ctx.fillRect(0, 0, targetW, targetH);
      } else if (selectedBg === 'lavender') {
        ctx.fillStyle = '#f5f3ff';
        ctx.fillRect(0, 0, targetW, targetH);
      } else if (selectedBg === 'studio-light') {
        const radGrad = ctx.createRadialGradient(
          targetW / 2, targetH * 0.45, targetW * 0.05,
          targetW / 2, targetH * 0.5, targetW * 0.8
        );
        radGrad.addColorStop(0, '#ffffff');
        radGrad.addColorStop(0.7, '#e2e8f0');
        radGrad.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = radGrad;
        ctx.fillRect(0, 0, targetW, targetH);
      } else if (selectedBg === 'sunset') {
        const linGrad = ctx.createLinearGradient(0, 0, targetW, targetH);
        linGrad.addColorStop(0, '#f59e0b');
        linGrad.addColorStop(0.5, '#f43f5e');
        linGrad.addColorStop(1, '#db2777');
        ctx.fillStyle = linGrad;
        ctx.fillRect(0, 0, targetW, targetH);
      } else if (selectedBg === 'cyber') {
        const linGrad = ctx.createLinearGradient(0, 0, targetW, targetH);
        linGrad.addColorStop(0, '#2563eb');
        linGrad.addColorStop(0.5, '#4f46e5');
        linGrad.addColorStop(1, '#9333ea');
        ctx.fillStyle = linGrad;
        ctx.fillRect(0, 0, targetW, targetH);
      } else if (selectedBg === 'emerald-dark') {
        const linGrad = ctx.createLinearGradient(0, 0, targetW, targetH);
        linGrad.addColorStop(0, '#022c22');
        linGrad.addColorStop(0.5, '#0f172a');
        linGrad.addColorStop(1, '#000000');
        ctx.fillStyle = linGrad;
        ctx.fillRect(0, 0, targetW, targetH);
      }
    }

    // 2. Compute object scaling & positioning within canvas
    const maxDrawW = targetW * scalePadding;
    const maxDrawH = targetH * scalePadding;
    const fitScale = Math.min(maxDrawW / srcW, maxDrawH / srcH);
    const drawW = srcW * fitScale;
    const drawH = srcH * fitScale;
    const drawX = (targetW - drawW) / 2;
    const drawY = (targetH - drawH) / 2;

    // 3. Apply Shadows & Effects
    ctx.save();

    if (!showOriginalComparison) {
      if (shadowEffect === 'soft') {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
        ctx.shadowBlur = Math.round(targetW * 0.04);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = Math.round(targetH * 0.035);
      } else if (shadowEffect === 'float') {
        // Floor shadow ellipse below the product
        ctx.save();
        ctx.beginPath();
        const shadowCenterX = targetW / 2;
        const shadowCenterY = drawY + drawH + (targetH * 0.015);
        const shadowRadiusX = drawW * 0.42;
        const shadowRadiusY = drawH * 0.06;
        ctx.ellipse(shadowCenterX, shadowCenterY, shadowRadiusX, shadowRadiusY, 0, 0, Math.PI * 2);
        const floorGrad = ctx.createRadialGradient(shadowCenterX, shadowCenterY, 0, shadowCenterX, shadowCenterY, shadowRadiusX);
        floorGrad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
        floorGrad.addColorStop(0.6, 'rgba(0, 0, 0, 0.2)');
        floorGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = floorGrad;
        ctx.fill();
        ctx.restore();
      } else if (shadowEffect === 'sticker') {
        // White outline sticker effect
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = Math.round(targetW * 0.025);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      } else if (shadowEffect === 'neon') {
        // Neon cyan/emerald aura glow
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = Math.round(targetW * 0.05);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      }
    }

    // 4. Draw image
    ctx.drawImage(imgObj, drawX, drawY, drawW, drawH);
    ctx.restore();

    // If sticker effect, draw a second pass for extra density
    if (shadowEffect === 'sticker' && !showOriginalComparison) {
      ctx.save();
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = Math.round(targetW * 0.015);
      ctx.drawImage(imgObj, drawX, drawY, drawW, drawH);
      ctx.restore();
    }
  }, [selectedBg, customColor, shadowEffect, aspectRatio, scalePadding, showOriginalComparison]);

  // Re-render when attributes change
  useEffect(() => {
    if (resultImage) {
      renderCanvas();
    }
  }, [resultImage, renderCanvas]);

  // Download high-resolution composite
  const handleDownload = () => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;

    const mime = selectedBg === 'transparent' ? 'image/png' : 'image/jpeg';
    const ext = selectedBg === 'transparent' ? 'png' : 'jpg';

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `magic-set-studio-${Date.now()}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, mime, 0.95);
  };

  // One-click Copy Image to Clipboard
  const handleCopyClipboard = async () => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;

    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        if (typeof ClipboardItem !== 'undefined' && navigator.clipboard && navigator.clipboard.write) {
          const item = new ClipboardItem({ 'image/png': blob });
          await navigator.clipboard.write([item]);
          setCopiedSuccess(true);
          setTimeout(() => setCopiedSuccess(false), 2500);
        } else {
          // Fallback download if clipboard item not supported in iframe/browser
          handleDownload();
        }
      }, 'image/png');
    } catch (err) {
      console.warn("Clipboard write failed, fallback to download:", err);
      handleDownload();
    }
  };

  const handleReset = () => {
    revokeResultObjectUrl();
    setImage(null);
    setResultImage(null);
    setError(null);
    setProgress(0);
    originalImageObjRef.current = null;
    processedImageObjRef.current = null;
    setSelectedBg('transparent');
    setShadowEffect('none');
    setAspectRatio('original');
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fade-in">
      
      {/* Magic Set Header */}
      <div className="text-center space-y-2 mb-6">
        <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-100 flex items-center justify-center gap-2.5">
          <Wand2 className="w-7 h-7 text-emerald-400" />
          <span>Magic Set Studio</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
          {t(
            "Hapus background secara instan, ganti backdrop studio estetik, tambahkan bayangan realistis, dan ekspor siap pakai ke Toko Online atau Media Sosial.",
            "Remove backgrounds instantly, swap aesthetic studio backdrops, add realistic shadows, and export ready-to-post visuals for Online Stores or Social Media."
          )}
        </p>
      </div>

      {/* Main Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (Upload & Source) - Col 1 to 5 */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-sm font-semibold text-slate-300 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-emerald-400" />
              <span>{t("Gambar Asli", "Original Image")}</span>
            </h3>
            {image && (
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] text-slate-400 hover:text-red-400 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
          
          <div 
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative flex-1 min-h-[320px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center overflow-hidden transition-all ${
              isDragging
                ? 'border-emerald-500 bg-emerald-500/10'
                : image 
                  ? 'border-slate-800 bg-slate-950/70' 
                  : 'border-slate-700/80 hover:border-emerald-500/60 hover:bg-slate-900/60 bg-slate-900/30'
            }`}
          >
            {image ? (
              <>
                <img 
                  src={image} 
                  alt="Original" 
                  className="absolute inset-0 w-full h-full object-contain p-3 transition-opacity" 
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-3 right-3 px-3 py-1.5 bg-slate-900/90 backdrop-blur-md border border-slate-700 text-xs font-semibold text-slate-200 rounded-xl hover:bg-slate-800 transition-colors shadow-lg z-10 cursor-pointer"
                >
                  {t("Ganti Gambar", "Change Image")}
                </button>
              </>
            ) : (
              <div 
                className="text-center p-6 cursor-pointer space-y-3" 
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto shadow-inner">
                  <Upload className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-200">
                    {t("Klik untuk unggah atau seret gambar ke sini", "Click to upload or drag & drop image here")}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {lang === 'en' ? (
                      <>Or press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-slate-300 font-mono">Ctrl+V</kbd> to paste directly</>
                    ) : (
                      <>Bisa juga tekan <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-slate-300 font-mono">Ctrl+V</kbd> untuk paste langsung</>
                    )}
                  </p>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 font-mono">
                  <span>JPG</span>•<span>PNG</span>•<span>WEBP</span>
                </div>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          {/* Action Trigger Button */}
          <button
            type="button"
            onClick={processImage}
            disabled={!image || isProcessing}
            className={`relative overflow-hidden w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer ${
              !image || isProcessing 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-slate-950 font-black shadow-emerald-500/20 active:scale-[0.98]'
            }`}
          >
            {isProcessing && (
              <div className="absolute inset-0 z-0">
                <div 
                  className="h-full bg-gradient-to-r from-white/20 via-white/40 to-transparent transition-all duration-300"
                  style={{ width: `${Math.max(15, progress)}%` }}
                />
              </div>
            )}
            <span className="relative z-10 flex items-center gap-2">
              <Contrast className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>
                {isProcessing 
                  ? (progress > 0 ? `${t("Memproses AI", "Processing AI")} (${progress}%)...` : t('Memisahkan Latar...', 'Separating Background...')) 
                  : resultImage 
                    ? t('Proses Ulang Potongan', 'Re-process Cutout') 
                    : t('Hapus Background (Mulai Magic)', 'Remove Background (Start Magic Set)')}
              </span>
            </span>
          </button>
        </div>

        {/* Right Column (Canvas Studio & Creative Suite) - Col 6 to 12 */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Contrast className="w-4 h-4 text-teal-400" />
              <span>{t("Hasil Studio Magic Set", "Magic Set Studio Result")}</span>
            </h3>
            
            {resultImage && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onMouseDown={() => setShowOriginalComparison(true)}
                  onMouseUp={() => setShowOriginalComparison(false)}
                  onTouchStart={() => setShowOriginalComparison(true)}
                  onTouchEnd={() => setShowOriginalComparison(false)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700 select-none"
                  title={t("Tekan & tahan untuk melihat foto asli", "Press & hold to view original image")}
                >
                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                  <span>{showOriginalComparison ? t('Melihat Asli', 'Viewing Original') : t('Tahan: Bandingkan', 'Hold: Compare')}</span>
                </button>
              </div>
            )}
          </div>
          
          {/* Main Visual Canvas Frame */}
          <div className="relative flex-1 min-h-[320px] border border-slate-800 rounded-2xl flex flex-col items-center justify-center overflow-hidden bg-slate-950/90 shadow-2xl p-4">
            
            {/* Checkerboard Pattern for Transparency Indicator */}
            {selectedBg === 'transparent' && (
              <div className="absolute inset-0 z-0 opacity-15" style={{
                backgroundImage: 'repeating-linear-gradient(45deg, #334155 25%, transparent 25%, transparent 75%, #334155 75%, #334155), repeating-linear-gradient(45deg, #334155 25%, #1e293b 25%, #1e293b 75%, #334155 75%, #334155)',
                backgroundPosition: '0 0, 10px 10px',
                backgroundSize: '20px 20px'
              }} />
            )}

            {isProcessing ? (
              <div className="relative z-10 flex flex-col items-center justify-center text-slate-400 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 animate-bounce">
                  <Contrast className="w-6 h-6 animate-spin" />
                </div>
                <div className="text-center">
                  <p className="text-xs font-mono font-bold text-slate-200">{t("Sedang memisahkan piksel background...", "Separating background pixels...")}</p>
                  <p className="text-[11px] text-slate-500 mt-1 max-w-[240px]">
                    {t(
                      "Model AI bekerja langsung di memori browser tanpa mengirim foto ke cloud.",
                      "AI model runs directly in browser memory without sending your photo to the cloud."
                    )}
                  </p>
                </div>
              </div>
            ) : resultImage ? (
              <div className="relative z-10 w-full h-full flex items-center justify-center">
                <canvas 
                  ref={previewCanvasRef} 
                  className="max-h-[360px] max-w-full object-contain rounded-xl shadow-lg"
                />
              </div>
            ) : (
              <div className="relative z-10 text-center text-slate-600 p-8 space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600 mx-auto">
                  <Sparkles className="w-6 h-6 opacity-30" />
                </div>
                <p className="text-xs font-medium text-slate-400">{t("Hasil studio akan muncul di sini", "Studio output will appear here")}</p>
                <p className="text-[10px] text-slate-600 max-w-[220px] mx-auto">
                  {t(
                    'Unggah gambar di sebelah kiri lalu klik tombol "Hapus Background"',
                    'Upload an image on the left then click "Remove Background"'
                  )}
                </p>
              </div>
            )}
          </div>

          {/* CREATIVE CONTROLS PANEL (Appears after result ready) */}
          {resultImage && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3.5 text-xs">
              
              {/* 1. Backdrop Selector */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-slate-400 font-mono text-[11px]">
                  <span className="flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-teal-400" />
                    {t("PILIH BACKDROP STUDIO", "CHOOSE STUDIO BACKDROP")}
                  </span>
                  <span className="text-slate-500">{backgroundPresets.find(b => b.id === selectedBg)?.name || t('Kustom', 'Custom')}</span>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                  {backgroundPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedBg(preset.id)}
                      className={`h-8 px-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer border ${
                        selectedBg === preset.id
                          ? 'border-emerald-500 ring-2 ring-emerald-500/30 text-white shadow-sm'
                          : 'border-slate-800 hover:border-slate-700 text-slate-300 bg-slate-950'
                      }`}
                      title={preset.name}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${preset.previewClass}`} />
                      <span>{preset.name}</span>
                    </button>
                  ))}

                  {/* Custom Color Input */}
                  <div className="relative flex items-center shrink-0">
                    <input
                      type="color"
                      value={customColor}
                      onChange={(e) => {
                        setCustomColor(e.target.value);
                        setSelectedBg('custom');
                      }}
                      className="w-8 h-8 rounded-xl cursor-pointer border border-slate-700 bg-transparent overflow-hidden"
                      title={t("Pilih Warna Kustom", "Pick Custom Color")}
                    />
                  </div>
                </div>
              </div>

              {/* 2. Shadow & Lighting Effect */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-slate-400 font-mono text-[11px]">
                  <span className="flex items-center gap-1.5">
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    {t("EFEK BAYANGAN & LIGHTING", "SHADOW & LIGHTING EFFECTS")}
                  </span>
                  <span className="text-slate-500">{shadowEffect.toUpperCase()}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {[
                    { id: 'none', label: t('Datar', 'Flat') },
                    { id: 'soft', label: 'Drop Shadow' },
                    { id: 'float', label: t('Lantai Produk', 'Floor Shadow') },
                    { id: 'sticker', label: t('Stiker Putih', 'White Sticker') },
                    { id: 'neon', label: 'Neon Glow' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setShadowEffect(s.id as ShadowEffectType)}
                      className={`py-1.5 px-2 rounded-xl text-[11px] font-semibold text-center transition-all cursor-pointer border ${
                        shadowEffect === s.id
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Aspect Ratio Presets */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-slate-400 font-mono text-[11px]">
                  <span className="flex items-center gap-1.5">
                    <Crop className="w-3.5 h-3.5 text-sky-400" />
                    {t("PRESET RASIO CANVAS", "CANVAS RATIO PRESETS")}
                  </span>
                  <span className="text-slate-500">{aspectRatio}</span>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { id: 'original', label: t('Asli', 'Original') },
                    { id: '1:1', label: t('1:1 (Toko)', '1:1 (Shop)') },
                    { id: '9:16', label: '9:16 (Story)' },
                    { id: '4:5', label: '4:5 (IG)' },
                    { id: '16:9', label: '16:9 (Banner)' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setAspectRatio(r.id as AspectRatioType)}
                      className={`py-1.5 px-2 rounded-xl text-[10.5px] font-semibold text-center transition-all cursor-pointer border ${
                        aspectRatio === r.id
                          ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Export Action Buttons (Download & One-Click Copy) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCopyClipboard}
              disabled={!resultImage || isProcessing}
              className={`py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border ${
                !resultImage || isProcessing
                  ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                  : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-200 active:scale-[0.98]'
              }`}
              title={t(
                "Salin langsung ke clipboard untuk ditempel di Canva, Figma, atau WhatsApp",
                "Copy directly to clipboard to paste in Canva, Figma, or WhatsApp"
              )}
            >
              {copiedSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400 font-bold">{t("Tersalin ke Clipboard! 📋", "Copied to Clipboard! 📋")}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-400" />
                  <span>{t("Salin Gambar (Copy)", "Copy Image")}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={!resultImage || isProcessing}
              className={`py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg ${
                !resultImage || isProcessing 
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-[0.98] shadow-emerald-500/20'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>{t("Unduh Hasil HD", "Download HD Result")} ({selectedBg === 'transparent' ? 'PNG' : 'JPG'})</span>
            </button>
          </div>
        </div>
      </div>
      
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs text-center animate-fade-in">
          {error}
        </div>
      )}
    </div>
  );
}
