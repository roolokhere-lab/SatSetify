import { useState, useEffect, useRef, useCallback } from "react";
import {
  Sparkles,
  Upload,
  Image as ImageIcon,
  Film,
  Layers,
  Settings,
  Plus,
  Mic,
  ChevronDown,
  ChevronUp,
  Bookmark,
  Copy,
  Check,
  Trash2,
  Sliders,
  Link as LinkIcon,
  Video,
  FileText,
  Zap,
  Maximize2,
  Play,
  Pause,
  Download,
  FileText as FileTextIcon,
  Zap as ZapIcon,
  Sparkles as SparklesIcon,
  X,
  RotateCw,
  Volume2,
  Clapperboard,
  Clock,
  Music,
  Eye,
  RefreshCw,
  Edit3,
  ArrowRight,
  Pencil,
  ExternalLink,
} from "lucide-react";
import { DualPoleSlider } from "./DualPoleSlider";
import AdSenseSlot from "./AdSenseSlot";
import NanoBananaStudio from "./NanoBananaStudio";
import GeminiVisionStudio from "./GeminiVisionStudio";
import VeoVideoStudio from "./VeoVideoStudio";
import { SATSETIFY_TEMPLATES, SatSetifyTemplate } from "../data/satsetifyTemplates";
import { useLanguage } from "../context/LanguageContext";
import { openExternalUrl } from "../lib/desktopRuntime";

interface ProductInput {
  name: string;
  benefit: string;
  link?: string;
  image: string | null;
}

export interface StoryboardFrame {
  frameNumber: number;
  timing?: string;
  durationSec?: number;
  title: string;
  description: string;
  shotType: string;
  cameraMovement?: string;
  scriptLine: string;
  onScreenText?: string;
  audioSFX?: string;
  imagePrompt?: string;
  imageUrl?: string;
}

export interface VideoTimelineItem {
  time: string;
  durationSec?: number;
  scene: string;
  visual: string;
  voiceover: string;
  camera: string;
  onScreenText?: string;
  audioSFX?: string;
  previewImageUrl?: string;
}

export interface CommercialPlan {
  masterPrompt: string;
  copywriting?: string;
  generatedImageUrl?: string;
  engine?: string;
  autoEnhanced?: boolean;
  enhancementFeatures?: string[];
  storyboardFrames?: StoryboardFrame[];
  videoData?: {
    duration: string;
    resolution: string;
    fps: string;
    previewImageUrl?: string;
    videoUrl?: string;
    operationName?: string;
    engine?: string;
    timeline?: VideoTimelineItem[];
  };
  audioData?: {
    audioUrl?: string;
    scriptText: string;
    voiceName: string;
    durationEstimate: string;
  };
  compositingData?: {
    layers: string[];
    compositeImageUrl?: string;
    compositeNotes: string;
  };
}

interface ProductAdsStudioProps {
  onBridgeToPrompt?: (context: string) => void;
  onSaveSolution?: (text: string) => void;
  onToast?: (msg: string) => void;
  initialPromptContext?: string;
  initialProductName?: string;
  initialProductBenefit?: string;
}

export default function ProductAdsStudio({
  onBridgeToPrompt,
  onSaveSolution,
  onToast,
  initialPromptContext,
  initialProductName,
  initialProductBenefit
}: ProductAdsStudioProps) {
  const { lang, t } = useLanguage();
  type OutputType = "IMAGE" | "STORYBOARD" | "SHORT_VIDEO" | "VOICE_OVER" | "COMPOSITING" | "COPYWRITING";
  type AIEngine = 
    | "UNIVERSAL_AI"
    | "GEMINI_BANANA_PRO"
    | "FLUX_PRO"
    | "SEEDREAM_PRO"
    | "MIDJOURNEY_V6"
    | "IDEOGRAM_PRO"
    | "STABLE_DIFFUSION_35"
    | "RUNWAY_GEN3"
    | "ELEVENLABS_PRO";

  const [outputType, setOutputType] = useState<OutputType>("IMAGE");
  const [isEngineDropdownOpen, setIsEngineDropdownOpen] = useState(false);
  const [regeneratingFrameIdx, setRegeneratingFrameIdx] = useState<number | null>(null);

  // Pro Controls State
  const [showProControls, setShowProControls] = useState(false);
  const [guidanceScale, setGuidanceScale] = useState<number>(7.5);
  const [stylizeLevel, setStylizeLevel] = useState<number>(500);
  const [cameraAngle, setCameraAngle] = useState<string>("85mm Macro Detail");
  const [colorGrading, setColorGrading] = useState<string>("Studio 5600K Clean");
  const [voiceTone, setVoiceTone] = useState<string>("Warm & Persuasive Commercial");
  const [negativePrompt, setNegativePrompt] = useState<string>("watermark, text, blur, low quality, noise, overexposed");

  // Isolated sub-product state interface
  interface SubProductState {
    product1: ProductInput;
    product2: ProductInput;
    product3: ProductInput;
    showProduct2: boolean;
    showProduct3: boolean;
    extraNotes: string;
    aiEngine: AIEngine;
    visualStyle: string;
    styleScales: {
      feminineMasculine: number;
      abstractGeometric: number;
      youthAdult: number;
      playfulFormal: number;
      modernClassic: number;
      minimalistComplex: number;
      luxuryLowend: number;
    };
    aspectRatio: "9:16" | "4:5" | "1:1" | "16:9";
    mediaDuration: number;
    useTalent: boolean;
    talentImage: string | null;
    talentOption: "terpisah" | "satukesatuan";
    talentFileName: string;
    talentFileSize: string;
    product1FileName: string;
    product1FileSize: string;
    product2FileName: string;
    product3FileName: string;
    hasStoryboard: boolean;
    storyboardFile: string | null;
    storyboardFileName: string;
    selectedTemplateId: string;
    storyboardFormula: string[];
    voiceOverScript: string;
    voiceOverSample: string | null;
    voiceAudioFileName: string;
    voiceAudioFileSize: string;
    compositingImages: { image: string | null; desc: string }[];
    videoAsset: string | null;
    videoAssetName: string;
    videoAssetSize: string;
    voiceOverAsset: string | null;
    generationStage: "IDLE" | "PROMPT_READY" | "CREATION_READY";
    masterPromptDraft: string;
    generatedPlan: CommercialPlan | null;
  }

  const createInitialSubProductState = (type: OutputType): SubProductState => {
    const defaultRatio = (type === "SHORT_VIDEO" || type === "IMAGE" || type === "COMPOSITING") ? "9:16" : "9:16";
    const defaultStyle = type === "COPYWRITING" ? "copywriting persuasif" : "foto real";
    return {
      product1: { name: "", benefit: "", link: "", image: null },
      product2: { name: "", benefit: "", link: "", image: null },
      product3: { name: "", benefit: "", link: "", image: null },
      showProduct2: false,
      showProduct3: false,
      extraNotes: "",
      aiEngine: "UNIVERSAL_AI",
      visualStyle: defaultStyle,
      styleScales: {
        feminineMasculine: 50,
        abstractGeometric: 50,
        youthAdult: 50,
        playfulFormal: 50,
        modernClassic: 50,
        minimalistComplex: 50,
        luxuryLowend: 50,
      },
      aspectRatio: defaultRatio,
      mediaDuration: 1,
      useTalent: false,
      talentImage: null,
      talentOption: "satukesatuan",
      talentFileName: "",
      talentFileSize: "",
      product1FileName: "",
      product1FileSize: "",
      product2FileName: "",
      product3FileName: "",
      hasStoryboard: false,
      storyboardFile: null,
      storyboardFileName: "",
      selectedTemplateId: "satsetify-viral-hook",
      storyboardFormula: SATSETIFY_TEMPLATES[0].formula,
      voiceOverScript: "",
      voiceOverSample: null,
      voiceAudioFileName: "",
      voiceAudioFileSize: "",
      compositingImages: [{ image: null, desc: "" }],
      videoAsset: null,
      videoAssetName: "",
      videoAssetSize: "",
      voiceOverAsset: null,
      generationStage: "IDLE",
      masterPromptDraft: "",
      generatedPlan: null,
    };
  };

  const [subProductStore, setSubProductStore] = useState<Record<OutputType, SubProductState>>(() => ({
    IMAGE: createInitialSubProductState("IMAGE"),
    STORYBOARD: createInitialSubProductState("STORYBOARD"),
    SHORT_VIDEO: createInitialSubProductState("SHORT_VIDEO"),
    VOICE_OVER: createInitialSubProductState("VOICE_OVER"),
    COMPOSITING: createInitialSubProductState("COMPOSITING"),
    COPYWRITING: createInitialSubProductState("COPYWRITING"),
  }));

  const currentSub = subProductStore[outputType] || createInitialSubProductState(outputType);

  const updateCurrentSub = useCallback((updater: (prev: SubProductState) => SubProductState) => {
    setSubProductStore(prev => {
      const existing = prev[outputType] || createInitialSubProductState(outputType);
      return {
        ...prev,
        [outputType]: updater(existing),
      };
    });
  }, [outputType]);

  const product1 = currentSub.product1;
  const product2 = currentSub.product2;
  const product3 = currentSub.product3;
  const showProduct2 = currentSub.showProduct2;
  const showProduct3 = currentSub.showProduct3;
  const extraNotes = currentSub.extraNotes;
  const aiEngine = currentSub.aiEngine;
  const visualStyle = currentSub.visualStyle;
  const styleScales = currentSub.styleScales;
  const aspectRatio = currentSub.aspectRatio;
  const mediaDuration = currentSub.mediaDuration;
  const useTalent = currentSub.useTalent;
  const talentImage = currentSub.talentImage;
  const talentOption = currentSub.talentOption;
  const talentFileName = currentSub.talentFileName;
  const talentFileSize = currentSub.talentFileSize;
  const product1FileName = currentSub.product1FileName;
  const product1FileSize = currentSub.product1FileSize;
  const product2FileName = currentSub.product2FileName;
  const product3FileName = currentSub.product3FileName;
  const hasStoryboard = currentSub.hasStoryboard;
  const storyboardFile = currentSub.storyboardFile;
  const storyboardFileName = currentSub.storyboardFileName;
  const selectedTemplateId = currentSub.selectedTemplateId;
  const storyboardFormula = currentSub.storyboardFormula;
  const voiceOverScript = currentSub.voiceOverScript;
  const voiceOverSample = currentSub.voiceOverSample;
  const voiceAudioFileName = currentSub.voiceAudioFileName;
  const voiceAudioFileSize = currentSub.voiceAudioFileSize;
  const compositingImages = currentSub.compositingImages;
  const videoAsset = currentSub.videoAsset;
  const videoAssetName = currentSub.videoAssetName;
  const videoAssetSize = currentSub.videoAssetSize;
  const voiceOverAsset = currentSub.voiceOverAsset;
  const generationStage = currentSub.generationStage;
  const masterPromptDraft = currentSub.masterPromptDraft;
  const generatedPlan = currentSub.generatedPlan;

  const setProduct1 = useCallback((val: React.SetStateAction<ProductInput>) => {
    updateCurrentSub(prev => ({ ...prev, product1: typeof val === "function" ? val(prev.product1) : val }));
  }, [updateCurrentSub]);
  const setProduct2 = useCallback((val: React.SetStateAction<ProductInput>) => {
    updateCurrentSub(prev => ({ ...prev, product2: typeof val === "function" ? val(prev.product2) : val }));
  }, [updateCurrentSub]);
  const setProduct3 = useCallback((val: React.SetStateAction<ProductInput>) => {
    updateCurrentSub(prev => ({ ...prev, product3: typeof val === "function" ? val(prev.product3) : val }));
  }, [updateCurrentSub]);
  const setShowProduct2 = useCallback((val: React.SetStateAction<boolean>) => {
    updateCurrentSub(prev => ({ ...prev, showProduct2: typeof val === "function" ? val(prev.showProduct2) : val }));
  }, [updateCurrentSub]);
  const setShowProduct3 = useCallback((val: React.SetStateAction<boolean>) => {
    updateCurrentSub(prev => ({ ...prev, showProduct3: typeof val === "function" ? val(prev.showProduct3) : val }));
  }, [updateCurrentSub]);
  const setExtraNotes = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, extraNotes: typeof val === "function" ? val(prev.extraNotes) : val }));
  }, [updateCurrentSub]);
  const setAiEngine = useCallback((val: React.SetStateAction<AIEngine>) => {
    updateCurrentSub(prev => ({ ...prev, aiEngine: typeof val === "function" ? val(prev.aiEngine) : val }));
  }, [updateCurrentSub]);
  const setVisualStyle = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, visualStyle: typeof val === "function" ? val(prev.visualStyle) : val }));
  }, [updateCurrentSub]);
  const setStyleScales = useCallback((val: React.SetStateAction<SubProductState["styleScales"]>) => {
    updateCurrentSub(prev => ({ ...prev, styleScales: typeof val === "function" ? val(prev.styleScales) : val }));
  }, [updateCurrentSub]);
  const setAspectRatio = useCallback((val: React.SetStateAction<"9:16" | "4:5" | "1:1" | "16:9">) => {
    updateCurrentSub(prev => ({ ...prev, aspectRatio: typeof val === "function" ? val(prev.aspectRatio) : val }));
  }, [updateCurrentSub]);
  const setMediaDuration = useCallback((val: React.SetStateAction<number>) => {
    updateCurrentSub(prev => ({ ...prev, mediaDuration: typeof val === "function" ? val(prev.mediaDuration) : val }));
  }, [updateCurrentSub]);
  const setUseTalent = useCallback((val: React.SetStateAction<boolean>) => {
    updateCurrentSub(prev => ({ ...prev, useTalent: typeof val === "function" ? val(prev.useTalent) : val }));
  }, [updateCurrentSub]);
  const setTalentImage = useCallback((val: React.SetStateAction<string | null>) => {
    updateCurrentSub(prev => ({ ...prev, talentImage: typeof val === "function" ? val(prev.talentImage) : val }));
  }, [updateCurrentSub]);
  const setTalentOption = useCallback((val: React.SetStateAction<"terpisah" | "satukesatuan">) => {
    updateCurrentSub(prev => ({ ...prev, talentOption: typeof val === "function" ? val(prev.talentOption) : val }));
  }, [updateCurrentSub]);
  const setTalentFileName = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, talentFileName: typeof val === "function" ? val(prev.talentFileName) : val }));
  }, [updateCurrentSub]);
  const setTalentFileSize = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, talentFileSize: typeof val === "function" ? val(prev.talentFileSize) : val }));
  }, [updateCurrentSub]);
  const setProduct1FileName = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, product1FileName: typeof val === "function" ? val(prev.product1FileName) : val }));
  }, [updateCurrentSub]);
  const setProduct1FileSize = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, product1FileSize: typeof val === "function" ? val(prev.product1FileSize) : val }));
  }, [updateCurrentSub]);
  const setProduct2FileName = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, product2FileName: typeof val === "function" ? val(prev.product2FileName) : val }));
  }, [updateCurrentSub]);
  const setProduct3FileName = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, product3FileName: typeof val === "function" ? val(prev.product3FileName) : val }));
  }, [updateCurrentSub]);
  const setHasStoryboard = useCallback((val: React.SetStateAction<boolean>) => {
    updateCurrentSub(prev => ({ ...prev, hasStoryboard: typeof val === "function" ? val(prev.hasStoryboard) : val }));
  }, [updateCurrentSub]);
  const setStoryboardFile = useCallback((val: React.SetStateAction<string | null>) => {
    updateCurrentSub(prev => ({ ...prev, storyboardFile: typeof val === "function" ? val(prev.storyboardFile) : val }));
  }, [updateCurrentSub]);
  const setStoryboardFileName = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, storyboardFileName: typeof val === "function" ? val(prev.storyboardFileName) : val }));
  }, [updateCurrentSub]);
  const setSelectedTemplateId = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, selectedTemplateId: typeof val === "function" ? val(prev.selectedTemplateId) : val }));
  }, [updateCurrentSub]);
  const setStoryboardFormula = useCallback((val: React.SetStateAction<string[]>) => {
    updateCurrentSub(prev => ({ ...prev, storyboardFormula: typeof val === "function" ? val(prev.storyboardFormula) : val }));
  }, [updateCurrentSub]);
  const setVoiceOverScript = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, voiceOverScript: typeof val === "function" ? val(prev.voiceOverScript) : val }));
  }, [updateCurrentSub]);
  const setVoiceOverSample = useCallback((val: React.SetStateAction<string | null>) => {
    updateCurrentSub(prev => ({ ...prev, voiceOverSample: typeof val === "function" ? val(prev.voiceOverSample) : val }));
  }, [updateCurrentSub]);
  const setVoiceAudioFileName = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, voiceAudioFileName: typeof val === "function" ? val(prev.voiceAudioFileName) : val }));
  }, [updateCurrentSub]);
  const setVoiceAudioFileSize = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, voiceAudioFileSize: typeof val === "function" ? val(prev.voiceAudioFileSize) : val }));
  }, [updateCurrentSub]);
  const setCompositingImages = useCallback((val: React.SetStateAction<{ image: string | null; desc: string }[]>) => {
    updateCurrentSub(prev => ({ ...prev, compositingImages: typeof val === "function" ? val(prev.compositingImages) : val }));
  }, [updateCurrentSub]);
  const setVideoAsset = useCallback((val: React.SetStateAction<string | null>) => {
    updateCurrentSub(prev => ({ ...prev, videoAsset: typeof val === "function" ? val(prev.videoAsset) : val }));
  }, [updateCurrentSub]);
  const setVideoAssetName = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, videoAssetName: typeof val === "function" ? val(prev.videoAssetName) : val }));
  }, [updateCurrentSub]);
  const setVideoAssetSize = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, videoAssetSize: typeof val === "function" ? val(prev.videoAssetSize) : val }));
  }, [updateCurrentSub]);
  const setVoiceOverAsset = useCallback((val: React.SetStateAction<string | null>) => {
    updateCurrentSub(prev => ({ ...prev, voiceOverAsset: typeof val === "function" ? val(prev.voiceOverAsset) : val }));
  }, [updateCurrentSub]);
  const setGenerationStage = useCallback((val: React.SetStateAction<"IDLE" | "PROMPT_READY" | "CREATION_READY">) => {
    updateCurrentSub(prev => ({ ...prev, generationStage: typeof val === "function" ? val(prev.generationStage) : val }));
  }, [updateCurrentSub]);
  const setMasterPromptDraft = useCallback((val: React.SetStateAction<string>) => {
    updateCurrentSub(prev => ({ ...prev, masterPromptDraft: typeof val === "function" ? val(prev.masterPromptDraft) : val }));
  }, [updateCurrentSub]);
  const setGeneratedPlan = useCallback((val: React.SetStateAction<CommercialPlan | null>) => {
    updateCurrentSub(prev => ({ ...prev, generatedPlan: typeof val === "function" ? val(prev.generatedPlan) : val }));
  }, [updateCurrentSub]);

  const storyboardInputRef = useRef<HTMLInputElement>(null);

  // Section 2 Auto-Scroll Ref & Highlight State
  const section2Ref = useRef<HTMLDivElement>(null);
  const [section2Highlighted, setSection2Highlighted] = useState(false);
  
  // "yang kamu bayangkan" Auto-Scroll Ref & Highlight State
  const extraNotesRef = useRef<HTMLDivElement>(null);
  const [extraNotesHighlighted, setExtraNotesHighlighted] = useState(false);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-tune Parameter Tuning Pro sliders silently based on form inputs (tanpa info banner)
  useEffect(() => {
    const combinedText = `${product1.name} ${product1.benefit} ${product1.link} ${product2.name} ${product2.benefit} ${product3.name} ${product3.benefit} ${extraNotes} ${voiceOverScript}`.trim().toLowerCase();
    if (!combinedText) return;

    let feminineMasculine = 50;
    let abstractGeometric = 50;
    let youthAdult = 50;
    let playfulFormal = 50;
    let modernClassic = 50;
    let minimalistComplex = 50;
    let luxuryLowend = 50;
    let styleVis = "foto real";

    if (/(wanita|cewek|feminin|female|woman|girl|skincare|beauty|makeup|hijab|lipstick|baju wanita|pink|cantik|glowing|soft|fashion wanita|putri|bidadari|bunga|gaun|anggun|ibu|bunda)/i.test(combinedText)) {
      feminineMasculine = 20;
    } else if (/(pria|cowok|maskulin|male|man|boy|gentleman|barber|otomotif|motor|mobil|kopi hitam|gym|otot|pakaian pria|dark|bold|ksatria|prajurit|macho|bapak|ayah|beard|kumis)/i.test(combinedText)) {
      feminineMasculine = 80;
    }

    if (/(anak|bayi|remaja|gen z|muda|sekolah|kuliah|trend|viral|fun|snack|game|es krim|minuman kekinian|bocah|kartun|chibi|anime|kids|teen|skater|pop)/i.test(combinedText)) {
      youthAdult = 20;
    } else if (/(dewasa|eksekutif|orang tua|properti|investasi|bisnis|karir|suplemen|kesehatan|keluarga|rumah|asuransi|kakek|nenek|tetua|profesor|corporate|luxury watch|ceo)/i.test(combinedText)) {
      youthAdult = 80;
    }

    if (/(santai|lucu|ceria|playful|fun|heboh|humor|anabul|kucing|anjing|game|pesta|gembira|senyum|tawa|warna warni|joy|happy|cheerful|vibrant)/i.test(combinedText)) {
      playfulFormal = 20;
    } else if (/(formal|resmi|profesional|serius|b2b|korporat|dokumen|hukum|medis|dokter|sertifikat|akademik|museum|upacara|suit|jas|kantor)/i.test(combinedText)) {
      playfulFormal = 80;
    }

    if (/(vintage|klasik|classic|batik|tradisional|retro|kuno|warisan|kopi tubruk|antik|kerajaan|istana|sejarah|victorian|nostalgia|heritage)/i.test(combinedText)) {
      modernClassic = 80;
    } else if (/(modern|futuristik|tech|minimalis|ai|gadget|digital|app|canggih|elektronik|cyberpunk|neon|robot|mecha|sci-fi|space|alien|future)/i.test(combinedText)) {
      modernClassic = 20;
    }

    if (/(simple|simpel|minimalis|clean|polos|elegan|studio|sederhana|ringkas|zen|ruang kosong|negative space|monokrom|white background)/i.test(combinedText)) {
      minimalistComplex = 20;
    } else if (/(ramai|kompleks|detail|mewah|banyak fitur|spesifikasi|teknologi|ornamen|baroque|hutan|kota malam|megah|berlapis|bintang galaksi|intricate|epic|battle)/i.test(combinedText)) {
      minimalistComplex = 80;
    }

    if (/(mewah|luxury|exclusive|eksklusif|premium|gold|high-end|mahal|sultan|vip|perhiasan|emas|berlian|yacht|mobil mewah|penthouse|royalty)/i.test(combinedText)) {
      luxuryLowend = 20;
    } else if (/(ekonomis|murah|diskon|promo|hemat|terjangkau|merakyat|grosir|obral|gratis|kaki lima|warung|street food)/i.test(combinedText)) {
      luxuryLowend = 80;
    }

    if (/(artistik|artistic|seni|lukisan|estetik|koleksi|galeri|ekspresif|surealis|magis|mimpi|asap|cairan|liquid|dreamy|abstrak)/i.test(combinedText)) {
      abstractGeometric = 25;
    } else if (/(komersial|iklan|ads|jualan|katalog|display|etalase|produk|toko|promo|banner|olshop|e-commerce|marketplace|pos|shopee|tokopedia)/i.test(combinedText)) {
      abstractGeometric = 75;
    }

    if (/(3d|render|animation|animasi|pixar|cgi|blender|unreal engine|octane|cinema 4d)/i.test(combinedText)) {
      styleVis = "3D render";
    } else if (/(vektor|vector|flat design|logo|icon|svg|clipart)/i.test(combinedText)) {
      styleVis = "vector";
    } else if (/(ilustrasi|illustration|lukisan|gambar tangan|anime|comic|manga|watercolor|cat air|sketch)/i.test(combinedText)) {
      styleVis = "illustrasi";
    } else if (/(foto|photo|realistis|photorealistic|kamera|dslr|portrait|potret|hasselblad|cinematic lighting)/i.test(combinedText)) {
      styleVis = "foto real";
    }

    setStyleScales({
      feminineMasculine,
      abstractGeometric,
      youthAdult,
      playfulFormal,
      modernClassic,
      minimalistComplex,
      luxuryLowend
    });
    setVisualStyle(styleVis);
  }, [product1.name, product1.benefit, product1.link, product2.name, product2.benefit, product3.name, product3.benefit, extraNotes, voiceOverScript]);

  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  // Media Output & Playback States
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState<number>(1);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [activeFrameIndex, setActiveFrameIndex] = useState<number>(0);
  const [draggedFrameIdx, setDraggedFrameIdx] = useState<number | null>(null);
  const [storyboardViewMode, setStoryboardViewMode] = useState<"detail" | "sheet">("detail");
  const [isPollingVeo, setIsPollingVeo] = useState(false);
  const [veoStatusText, setVeoStatusText] = useState("");

  useEffect(() => {
    let timer: any;
    if (isPlayingVideo) {
      timer = setInterval(() => {
        setVideoProgress(prev => {
          if (prev >= 100) {
            setIsPlayingVideo(false);
            return 0;
          }
          return prev + 5;
        });
      }, 250);
    }
    return () => clearInterval(timer);
  }, [isPlayingVideo]);

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) {
      if (onToast) onToast(t("Suara browser tidak didukung", "Browser speech is not supported"));
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "en" ? "en-US" : "id-ID";
    utterance.rate = audioSpeed;
    utterance.onstart = () => setIsPlayingAudio(true);
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);
    window.speechSynthesis.speak(utterance);
  };

  const handlePlayAudio = (text: string, audioUrl?: string) => {
    if (isPlayingAudio) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlayingAudio(false);
      return;
    }

    if (audioUrl && audioUrl.startsWith("data:audio")) {
      try {
        const audio = new Audio(audioUrl);
        audio.playbackRate = audioSpeed;
        setIsPlayingAudio(true);
        audio.play().catch(() => speakText(text));
        audio.onended = () => setIsPlayingAudio(false);
        audio.onerror = () => speakText(text);
      } catch (err) {
        speakText(text);
      }
    } else {
      speakText(text);
    }
  };

  // File Input Refs & Upload Details
  const talentInputRef = useRef<HTMLInputElement>(null);
  const product1InputRef = useRef<HTMLInputElement>(null);
  const product2InputRef = useRef<HTMLInputElement>(null);
  const product3InputRef = useRef<HTMLInputElement>(null);
  const voiceAudioInputRef = useRef<HTMLInputElement>(null);
  const compositingVideoInputRef = useRef<HTMLInputElement>(null);
  const compositingImageInputRef = useRef<HTMLInputElement>(null);
  const [activeCompositingIdx, setActiveCompositingIdx] = useState<number>(0);

  const compositingAudioInputRef = useRef<HTMLInputElement>(null);
  const [voiceOverAssetName, setVoiceOverAssetName] = useState("");
  const [voiceOverAssetSize, setVoiceOverAssetSize] = useState("");

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const handleTalentFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      if (onToast) onToast(t("Ukuran foto talent maksimal 10MB", "Maximum talent photo size is 10MB"));
      return;
    }
    setTalentFileName(file.name);
    setTalentFileSize(formatBytes(file.size));
    const reader = new FileReader();
    reader.onload = (event) => {
      setTalentImage(event.target?.result as string);
      if (onToast) onToast(t(`Foto talent "${file.name}" berhasil diunggah!`, `Talent photo "${file.name}" uploaded!`));
    };
    reader.readAsDataURL(file);
  };

  const handleStoryboardFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStoryboardFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setStoryboardFile(event.target?.result as string);
      if (onToast) onToast(t(`File storyboard berhasil diunggah!`, `Storyboard file uploaded!`));
    };
    reader.readAsDataURL(file);
  };

  const handleProduct1FileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      if (onToast) onToast(t("Ukuran foto produk maksimal 10MB", "Maximum product photo size is 10MB"));
      return;
    }
    setProduct1FileName(file.name);
    setProduct1FileSize(formatBytes(file.size));
    const reader = new FileReader();
    reader.onload = (event) => {
      setProduct1(prev => ({ ...prev, image: event.target?.result as string }));
      if (onToast) onToast(t(`Foto berhasil diunggah! Melanjutkan ke tahap Your Setup...`, `Photo uploaded! Continuing to Your Setup...`));
    };
    reader.readAsDataURL(file);
  };

  const handleProduct2FileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProduct2FileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setProduct2(prev => ({ ...prev, image: event.target?.result as string }));
      if (onToast) onToast(t(`Foto produk 2 "${file.name}" berhasil diunggah!`, `Product 2 photo "${file.name}" uploaded!`));
    };
    reader.readAsDataURL(file);
  };

  const handleProduct3FileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProduct3FileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setProduct3(prev => ({ ...prev, image: event.target?.result as string }));
      if (onToast) onToast(t(`Foto produk 3 "${file.name}" berhasil diunggah!`, `Product 3 photo "${file.name}" uploaded!`));
    };
    reader.readAsDataURL(file);
  };

  const uploadedObjectUrlsRef = useRef<{ voiceSample?: string; videoAsset?: string; voiceAsset?: string }>({});

  useEffect(() => {
    return () => {
      const urls = uploadedObjectUrlsRef.current;
      if (urls.voiceSample) URL.revokeObjectURL(urls.voiceSample);
      if (urls.videoAsset) URL.revokeObjectURL(urls.videoAsset);
      if (urls.voiceAsset) URL.revokeObjectURL(urls.voiceAsset);
    };
  }, []);

  const handleVoiceAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVoiceAudioFileName(file.name);
    setVoiceAudioFileSize(formatBytes(file.size));
    if (uploadedObjectUrlsRef.current.voiceSample) {
      URL.revokeObjectURL(uploadedObjectUrlsRef.current.voiceSample);
    }
    const url = URL.createObjectURL(file);
    uploadedObjectUrlsRef.current.voiceSample = url;
    setVoiceOverSample(url);
    if (onToast) onToast(t(`Sample audio "${file.name}" terhubung!`, `Audio sample "${file.name}" connected!`));
  };

  const handleCompositingVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoAssetName(file.name);
    setVideoAssetSize(formatBytes(file.size));
    if (uploadedObjectUrlsRef.current.videoAsset) {
      URL.revokeObjectURL(uploadedObjectUrlsRef.current.videoAsset);
    }
    const url = URL.createObjectURL(file);
    uploadedObjectUrlsRef.current.videoAsset = url;
    setVideoAsset(url);
    if (onToast) onToast(t(`Video asset "${file.name}" berhasil diunggah!`, `Video asset "${file.name}" uploaded!`));
  };

  const handleCompositingImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const imgData = event.target?.result as string;
      setCompositingImages(prev => {
        const copy = [...prev];
        if (copy[activeCompositingIdx]) {
          copy[activeCompositingIdx] = { ...copy[activeCompositingIdx], image: imgData };
        }
        return copy;
      });
      if (onToast) onToast(t(`Gambar asset ${activeCompositingIdx + 1} berhasil diunggah!`, `Asset image ${activeCompositingIdx + 1} uploaded!`));
    };
    reader.readAsDataURL(file);
  };

  const handleCompositingAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVoiceOverAssetName(file.name);
    setVoiceOverAssetSize(formatBytes(file.size));
    if (uploadedObjectUrlsRef.current.voiceAsset) {
      URL.revokeObjectURL(uploadedObjectUrlsRef.current.voiceAsset);
    }
    const url = URL.createObjectURL(file);
    uploadedObjectUrlsRef.current.voiceAsset = url;
    setVoiceOverAsset(url);
    if (onToast) onToast(t(`Voice over asset "${file.name}" terhubung!`, `Voice over asset "${file.name}" connected!`));
  };

  useEffect(() => {
    if (initialProductName) {
      setProduct1(prev => ({ ...prev, name: initialProductName }));
    }
    if (initialProductBenefit) {
      setProduct1(prev => ({ ...prev, benefit: initialProductBenefit }));
    }
    if (initialPromptContext) {
      let cleaned = initialPromptContext;
      // Try to extract content of the first markdown code block (since formula prompts are enclosed in code blocks)
      const codeBlockMatch = initialPromptContext.match(/```(?:text|markdown|plain)?\s*([\s\S]+?)\s*```/);
      if (codeBlockMatch && codeBlockMatch[1]) {
        cleaned = codeBlockMatch[1].trim();
      } else {
        // If no code block but contains headers, try to isolate the section
        const promptIndex = initialPromptContext.indexOf("Master Formula Prompt Pro");
        if (promptIndex !== -1) {
          const contentAfter = initialPromptContext.substring(promptIndex);
          const nestedBlock = contentAfter.match(/```(?:text|markdown|plain)?\s*([\s\S]+?)\s*```/);
          if (nestedBlock && nestedBlock[1]) {
            cleaned = nestedBlock[1].trim();
          }
        }
      }
      setExtraNotes(cleaned);
      setVoiceOverScript(cleaned);
      if (onToast) onToast(t("Konsep Master Formula Prompt berhasil diimpor & dibersihkan!", "Master Formula Prompt concept imported & cleaned!"));
    }
  }, [initialPromptContext, initialProductName, initialProductBenefit]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingStep, setGeneratingStep] = useState<"IDLE" | "PROMPT" | "MEDIA">("IDLE");
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);

  useEffect(() => {
    let interval: any;
    const opName = generatedPlan?.videoData?.operationName;
    if (opName && !generatedPlan?.videoData?.videoUrl) {
      setIsPollingVeo(true);
      setVeoStatusText(t("Veo 3 sedang merender video sinematik...", "Veo 3 is rendering cinematic video..."));
      
      const checkStatus = async () => {
        try {
          const res = await fetch("/api/satsetify/creator/veo-video-status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ operationName: opName }),
          });
          const data = await res.json();
          if ((data.isDone || data.done) && data.videoUrl) {
            setGeneratedPlan((prev: any) => {
              if (!prev || !prev.videoData) return prev;
              return {
                ...prev,
                videoData: {
                  ...prev.videoData,
                  videoUrl: data.videoUrl
                }
              };
            });
            setIsPollingVeo(false);
            setVeoStatusText(t("Render Veo 3 Selesai!", "Veo 3 Render Complete!"));
            if (onToast) onToast(t("Video Veo 3 berhasil dirender!", "Veo 3 video rendered successfully!"));
            clearInterval(interval);
          } else if (data.statusText) {
            setVeoStatusText(data.statusText);
          }
        } catch (e) {
          // keep polling
        }
      };

      interval = setInterval(checkStatus, 5000);
      checkStatus();
    } else {
      setIsPollingVeo(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [generatedPlan?.videoData?.operationName, generatedPlan?.videoData?.videoUrl]);

  // TAHAP 1: Generate Master Prompt Khusus Modul Terpilih
  const handleGenerateMasterPrompt = async (overrideOutputType?: OutputType) => {
    const targetOutputType = (overrideOutputType || outputType) as OutputType;

    // Mandatory validation for Creator Lab Set: "yang kamu bayangkan" (extraNotes) is required
    if (!extraNotes.trim()) {
      extraNotesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      setExtraNotesHighlighted(true);
      if (onToast) onToast(t("Mohon isi bagian berikut: yang kamu bayangkan terlebih dahulu!", "Please fill in: what you envision first!"));
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setExtraNotesHighlighted(false);
      }, 6000);
      return;
    }

    setIsGenerating(true);
    setGeneratingStep("PROMPT");
    try {
      const res = await fetch("/api/satsetify/product-studio/improve-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "MASTER_PROMPT",
          lang,
          outputType: targetOutputType,
          aspectRatio: ["IMAGE", "STORYBOARD", "SHORT_VIDEO", "COMPOSITING"].includes(targetOutputType) ? aspectRatio : undefined,
          aiEngine,
          productName: product1.name,
          productBenefit: product1.benefit,
          product1Link: product1.link,
          product2: targetOutputType === "IMAGE" ? product2 : undefined,
          product3: targetOutputType === "IMAGE" ? product3 : undefined,
          useTalent: ["IMAGE", "COMPOSITING"].includes(targetOutputType) ? useTalent : undefined,
          talentOption: ["IMAGE", "COMPOSITING"].includes(targetOutputType) ? talentOption : undefined,
          visualStyle: ["IMAGE", "STORYBOARD", "SHORT_VIDEO"].includes(targetOutputType) ? visualStyle : undefined,
          styleScales: ["IMAGE", "STORYBOARD"].includes(targetOutputType) ? styleScales : undefined,
          voiceOverScript: targetOutputType === "VOICE_OVER" ? voiceOverScript : undefined,
          extraNotes,
          hasStoryboard: targetOutputType === "SHORT_VIDEO" ? hasStoryboard : undefined,
          compositingCount: targetOutputType === "COMPOSITING" ? compositingImages.length : undefined,
          product1Image: ["IMAGE", "STORYBOARD", "SHORT_VIDEO", "COMPOSITING"].includes(targetOutputType) ? product1.image : undefined,
          talentImage: (["IMAGE", "COMPOSITING"].includes(targetOutputType) && useTalent) ? talentImage : undefined,
          mediaDuration: ["STORYBOARD", "SHORT_VIDEO", "VOICE_OVER", "COPYWRITING"].includes(targetOutputType) ? mediaDuration : undefined,
          storyboardFormula: targetOutputType === "STORYBOARD" ? storyboardFormula : undefined,
          storyboardImage: targetOutputType === "STORYBOARD" ? storyboardFile : undefined
        }),
      });
      const data = await res.json();
      if (data.success && data.result?.masterPrompt) {
        setMasterPromptDraft(data.result.masterPrompt);
        setGenerationStage("PROMPT_READY");
        if (onToast) onToast(t(`Selesai: Master Prompt ${targetOutputType} berhasil diracik!`, `Done: Master Prompt for ${targetOutputType} crafted!`));
      } else {
        if (onToast) onToast(t("Gagal meracik Master Prompt: ", "Failed to craft Master Prompt: ") + (data.error || t("Terjadi kendala", "An error occurred")));
      }
    } catch (e) {
      console.error(e);
      if (onToast) onToast(t("Terjadi kesalahan koneksi saat meracik prompt.", "Connection error while crafting prompt."));
    } finally {
      setIsGenerating(false);
      setGeneratingStep("IDLE");
    }
  };

  // TAHAP 2: Eksekusi Kreasi Terisolasi Sesuai Modul Terpilih Berdasarkan Master Prompt
  const handleExecuteCreation = async (overrideOutputType?: OutputType) => {
    const targetOutputType = (overrideOutputType || outputType) as OutputType;
    setIsGenerating(true);
    setGeneratingStep("MEDIA");
    try {
      const res = await fetch("/api/satsetify/product-studio/improve-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "EXECUTE_CREATION",
          lang,
          masterPrompt: masterPromptDraft,
          outputType: targetOutputType,
          aspectRatio: ["IMAGE", "STORYBOARD", "SHORT_VIDEO", "COMPOSITING"].includes(targetOutputType) ? aspectRatio : undefined,
          aiEngine,
          productName: product1.name,
          productBenefit: product1.benefit,
          product1Link: product1.link,
          product2: targetOutputType === "IMAGE" ? product2 : undefined,
          product3: targetOutputType === "IMAGE" ? product3 : undefined,
          useTalent: ["IMAGE", "COMPOSITING"].includes(targetOutputType) ? useTalent : undefined,
          talentOption: ["IMAGE", "COMPOSITING"].includes(targetOutputType) ? talentOption : undefined,
          visualStyle: ["IMAGE", "STORYBOARD", "SHORT_VIDEO"].includes(targetOutputType) ? visualStyle : undefined,
          styleScales: ["IMAGE", "STORYBOARD"].includes(targetOutputType) ? styleScales : undefined,
          voiceOverScript: targetOutputType === "VOICE_OVER" ? voiceOverScript : undefined,
          extraNotes,
          hasStoryboard: targetOutputType === "SHORT_VIDEO" ? hasStoryboard : undefined,
          compositingCount: targetOutputType === "COMPOSITING" ? compositingImages.length : undefined,
          product1Image: ["IMAGE", "STORYBOARD", "SHORT_VIDEO", "COMPOSITING"].includes(targetOutputType) ? product1.image : undefined,
          talentImage: (["IMAGE", "COMPOSITING"].includes(targetOutputType) && useTalent) ? talentImage : undefined,
          mediaDuration: ["STORYBOARD", "SHORT_VIDEO", "VOICE_OVER", "COPYWRITING"].includes(targetOutputType) ? mediaDuration : undefined,
          storyboardFormula: targetOutputType === "STORYBOARD" ? storyboardFormula : undefined,
          storyboardImage: targetOutputType === "STORYBOARD" ? storyboardFile : undefined
        }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        setGeneratedPlan(data.result);
        setGenerationStage("CREATION_READY");
        if (onToast) onToast(t(`Selesai: Kreasi ${targetOutputType} Berhasil Digenerate!`, `Done: ${targetOutputType} Creation Generated!`));
      } else {
        if (onToast) onToast(t("Gagal mengeksekusi kreasi: ", "Failed to execute creation: ") + (data.error || t("Terjadi kesalahan", "An error occurred")));
      }
    } catch (e) {
      console.error(e);
      if (onToast) onToast(t("Terjadi kesalahan koneksi saat mengenerate kreasi.", "Connection error while generating creation."));
    } finally {
      setIsGenerating(false);
      setGeneratingStep("IDLE");
    }
  };

  const handleGenerate = async (overrideOutputType?: OutputType | React.MouseEvent) => {
    const targetOutputType = (typeof overrideOutputType === "string" ? overrideOutputType : outputType) as OutputType;
    if (generationStage === "PROMPT_READY") {
      await handleExecuteCreation(targetOutputType);
    } else {
      await handleGenerateMasterPrompt(targetOutputType);
    }
  };

  const handleRegenerateFrameImage = async (frameIdx: number) => {
    if (!generatedPlan || !generatedPlan.storyboardFrames || !generatedPlan.storyboardFrames[frameIdx]) return;
    const frame = generatedPlan.storyboardFrames[frameIdx];
    setRegeneratingFrameIdx(frameIdx);
    try {
      const res = await fetch("/api/satsetify/creator/regenerate-frame-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: frame.imagePrompt || `Cinematic film still of ${frame.title}, ${frame.shotType}, ${frame.cameraMovement || ""}, ${frame.description}, commercial product ${product1.name || "item"}, 8k studio lighting, photorealistic --ar ${aspectRatio}`,
          frameNumber: frame.frameNumber,
          aspectRatio,
          productName: product1.name,
          productImage: product1.image,
          styleScales,
          visualStyle
        }),
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        setGeneratedPlan(prev => {
          if (!prev || !prev.storyboardFrames) return prev;
          const newFrames = [...prev.storyboardFrames];
          newFrames[frameIdx] = { ...newFrames[frameIdx], imageUrl: data.imageUrl };
          return { ...prev, storyboardFrames: newFrames };
        });
        if (onToast) onToast(t(`Visual Frame #${frame.frameNumber} berhasil diperbarui!`, `Visual Frame #${frame.frameNumber} updated!`));
      } else {
        if (onToast) onToast(t("Gagal memperbarui visual: ", "Failed to update visual: ") + (data.error || t("Terjadi kendala", "An error occurred")));
      }
    } catch (err) {
      if (onToast) onToast(t("Gagal regenerasi visual frame.", "Failed to regenerate frame visual."));
    } finally {
      setRegeneratingFrameIdx(null);
    }
  };

  // Switch Module Tab dengan form & hasil yang terisolasi per sub-produk
  const handleSelectOutputType = (typeId: OutputType) => {
    if (typeId === "IMAGE") {
      setOutputType("IMAGE");
      void openExternalUrl("https://share.gemini.google/FN7sBydqvzyL");
      return;
    }
    // Layanan Storyboard, Short Video, Voice Over, Copywriting, Compositing sedang dinonaktifkan
    if (onToast) {
      onToast(t("Layanan ini sedang tidak aktif.", "This service is currently inactive."));
    }
  };

  const handleAddCompositingImage = () => {
    if (compositingImages.length < 6) {
      setCompositingImages(prev => [...prev, { image: null, desc: "" }]);
    }
  };

  const engineLabels: Record<string, string> = {
    UNIVERSAL_AI: "Universal AI",
    GEMINI_BANANA_PRO: "Google Gemini Banana Pro / Imagen 3",
    FLUX_PRO: "Flux.1 Pro / Flux Dev Studio",
    SEEDREAM_PRO: "Seedream Pro / SeaArt Commercial",
    MIDJOURNEY_V6: "Midjourney v6.1 Ultra Pro",
    IDEOGRAM_PRO: "Ideogram 2.0 Pro (Brand & Typography)",
    STABLE_DIFFUSION_35: "Stable Diffusion 3.5 Turbo",
    RUNWAY_GEN3: "Runway Gen-3 Alpha / Veo Pro",
    ELEVENLABS_PRO: "ElevenLabs Ultra Voice Synthesizer"
  };

  const engineDetails: Record<string, { badge: string; desc: string; tag: string }> = {
    UNIVERSAL_AI: {
      badge: "Universal AI",
      tag: "Auto-Selected Best Engine",
      desc: t(
        "Otomatis memilih dan mengarahkan ke engine AI terbaik sesuai format sub-produk yang kamu pilih.",
        "Automatically selects and routes to the best AI engine based on your chosen sub-product format."
      )
    },
    GEMINI_BANANA_PRO: {
      badge: "Pro Visual & Logic",
      tag: "Google AI Studio Pro",
      desc: t(
        "Fotografi iklan ultra-presisi dengan raytracing studio 8K & kecerdasan narasi komersial.",
        "Ultra-precise ad photography with 8K studio raytracing & commercial narrative intelligence."
      )
    },
    FLUX_PRO: {
      badge: "Ultra Photorealistic",
      tag: "Black Forest Labs",
      desc: t(
        "Kualitas foto komersial Hasselblad 85mm f/1.4, tekstur kulit natural & lighting terakurat.",
        "Hasselblad 85mm f/1.4 commercial photo quality, natural skin texture & accurate lighting."
      )
    },
    SEEDREAM_PRO: {
      badge: "Character & Product",
      tag: "Character Consistent",
      desc: t(
        "Khusus talent model komersial, framing sinematik, & konsistensi wajah multi-frame.",
        "Tailored for commercial talent models, cinematic framing, & multi-frame facial consistency."
      )
    },
    MIDJOURNEY_V6: {
      badge: "Cinematic Art",
      tag: "Midjourney v6.1",
      desc: t(
        "Estetika sinematik moody, kedalaman bidang (DOF) tajam & lighting kelas majalah fashion.",
        "Moody cinematic aesthetics, crisp depth of field (DOF) & fashion-editorial lighting."
      )
    },
    IDEOGRAM_PRO: {
      badge: "Brand & Typography",
      tag: "Text & Logo Master",
      desc: t(
        "Sangat akurat mendesain kemasan produk, logo brand, typography promo & callout badge.",
        "Highly accurate for product packaging, brand logos, promo typography & callout badges."
      )
    },
    STABLE_DIFFUSION_35: {
      badge: "Fast Render",
      tag: "Stability AI Ultra",
      desc: t(
        "Render visual cepat dengan kontrol fleksibel pada aspek skala estetika & color grading.",
        "Fast visual rendering with flexible control over aesthetic scale & color grading."
      )
    },
    RUNWAY_GEN3: {
      badge: "Short Video Motion",
      tag: "60fps Motion Video",
      desc: t(
        "Gerakan kamera 60fps sinematik, orbital 360, & alur rekaman iklan Reels/TikTok.",
        "Cinematic 60fps camera motion, 360 orbital shots & Reels/TikTok ad sequences."
      )
    },
    ELEVENLABS_PRO: {
      badge: "Pro Audio Voice",
      tag: "ElevenLabs Voice AI",
      desc: t(
        "Voice Over natural artikulasi jernih, intonasi persuasif & emosi studio.",
        "Natural Voice Over with crisp articulation, persuasive intonation & studio-grade emotion."
      )
    }
  };

  const getAspectClass = () => {
    if (aspectRatio === "16:9") return "aspect-video";
    if (aspectRatio === "4:5") return "aspect-[4/5]";
    if (aspectRatio === "1:1") return "aspect-square";
    return "aspect-[9/16]";
  };

  const outputTypes = [
    { id: "IMAGE", label: t("Image/Foto/Visual", "Image/Photo/Visual"), icon: ImageIcon },
    { id: "STORYBOARD", label: "Storyboard", icon: Layers },
    { id: "SHORT_VIDEO", label: "Short Video", icon: Film },
    { id: "VOICE_OVER", label: "Voice Over", icon: Mic },
    { id: "COPYWRITING", label: "Copywriting", icon: FileText },
    { id: "COMPOSITING", label: "Compositing/Mixing", icon: Settings },
  ];

  return (
    <div className="w-full text-left space-y-6 animate-fade-in">
      {/* Sticky Header Nav Step */}
      <div className="sticky top-0 z-20 bg-slate-950/95 backdrop-blur-md pt-2 pb-3.5 border-b border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 font-bold shadow-sm">
              <Pencil className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-100 font-display">Creator Lab Set</h3>
              <p className="text-[11px] text-slate-400 font-sans">
                {lang === "en" ? (
                  <>Craft 4K visuals, scene-by-scene <strong>story-board</strong> scripts, <strong>short-video</strong> ad prompts, and pro <strong>voice</strong> over scripts sat-set.</>
                ) : (
                  <>Racik visual 4K, skenario <strong>story-board</strong> per scene, prompt video iklan <strong>short-video</strong>, dan naskah <strong>voice</strong> over profesional secara sat-set.</>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Step Tabs for Output Selection */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {outputTypes.map((type) => {
            const isImage = type.id === "IMAGE";
            const isInactive = !isImage;

            return (
              <button
                key={type.id}
                type="button"
                onClick={() => handleSelectOutputType(type.id as OutputType)}
                disabled={isInactive}
                className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all ${
                  isImage
                    ? "bg-purple-500/20 border-purple-400 text-purple-200 shadow-md shadow-purple-500/10 font-bold ring-1 ring-purple-400/30 hover:bg-purple-500/30 cursor-pointer"
                    : "bg-slate-900/40 border-slate-800/60 text-slate-500 opacity-50 cursor-not-allowed"
                }`}
                title={isInactive ? t(`${type.label} sedang dinonaktifkan`, `${type.label} is currently inactive`) : t("Buka https://share.gemini.google/FN7sBydqvzyL", "Open https://share.gemini.google/FN7sBydqvzyL")}
              >
                <type.icon className={`w-3.5 h-3.5 ${isImage ? "text-purple-300" : "text-slate-500"}`} />
                <span>{type.label}</span>
                {isImage && (
                  <ExternalLink className="w-3 h-3 text-purple-300" />
                )}
                {isInactive && (
                  <span className="text-[9px] font-mono uppercase bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded">
                    {t("Nonaktif", "Inactive")}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Output Content Area */}
      {outputType === "IMAGE" ? (
        <div className="w-full py-16 sm:py-24 flex flex-col items-center justify-center text-center">
          <a
            href="https://share.gemini.google/FN7sBydqvzyL"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-display font-bold text-base sm:text-lg shadow-xl shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 border border-purple-400/40 cursor-pointer group"
          >
            <span>Let's Create</span>
            <ExternalLink className="w-5 h-5 text-purple-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Column - Step Cards */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* CARD 1: FORMAT & RASIO */}
          <div className="p-3 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-[10px] font-bold border border-purple-500/40">1</span>
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">{t("Format & Rasio Kanvas", "Format & Canvas Ratio")}</h4>
              </div>
              <span className="text-[10px] font-mono text-purple-300/80">{outputTypes.find(t => t.id === outputType)?.label}</span>
            </div>

            {/* ASPECT RATIO (For Image, Short Video, Compositing) */}
            {["IMAGE", "SHORT_VIDEO", "COMPOSITING"].includes(outputType) ? (
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-300 block">{t("Pilih Rasio Kanvas:", "Choose Canvas Ratio:")}</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: "9:16", label: "9:16", desc: "TikTok / Reels" },
                    { id: "4:5", label: "4:5", desc: "IG Portrait" },
                    { id: "1:1", label: "1:1", desc: "Square" },
                    { id: "16:9", label: "16:9", desc: "YouTube / Web" }
                  ].map(r => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setAspectRatio(r.id as any)}
                      className={`p-2.5 text-center rounded-xl border transition-all cursor-pointer ${
                        aspectRatio === r.id
                          ? "bg-purple-500/25 border-purple-400 text-purple-200 font-bold shadow-sm"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                      }`}
                    >
                      <div className="text-xs font-mono font-bold">{r.label}</div>
                      <div className="text-[9px] text-slate-400 truncate mt-0.5">{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* DURATION SELECTOR (For Storyboard, Short Video, Voice Over, Copywriting, Compositing - MAX 3 MENIT) */}
            {["STORYBOARD", "SHORT_VIDEO", "VOICE_OVER", "COPYWRITING", "COMPOSITING"].includes(outputType) && (
              <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-purple-400" />
                    <span>{t("Target Durasi (Maksimal 3 Menit):", "Target Duration (Max 3 Minutes):")}</span>
                  </label>
                  <span className="text-xs font-mono text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded border border-purple-500/30 font-bold">
                    {mediaDuration} {t("Menit", "Min")} ({Math.round(mediaDuration * 60)} {t("Detik", "Sec")})
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { val: 0.5, label: t("0.5 Mnt", "0.5 Min"), sec: t("30d", "30s") },
                    { val: 1.0, label: t("1.0 Mnt", "1.0 Min"), sec: t("60d", "60s") },
                    { val: 1.5, label: t("1.5 Mnt", "1.5 Min"), sec: t("90d", "90s") },
                    { val: 2.0, label: t("2.0 Mnt", "2.0 Min"), sec: t("120d", "120s") },
                    { val: 3.0, label: t("3.0 Mnt", "3.0 Min"), sec: t("180d", "180s") }
                  ].map((dur) => (
                    <button
                      key={dur.val}
                      type="button"
                      onClick={() => setMediaDuration(dur.val)}
                      className={`py-1.5 px-1 rounded-lg text-center border text-[10px] font-mono transition-all cursor-pointer ${
                        mediaDuration === dur.val
                          ? "bg-purple-500/25 border-purple-400 text-purple-200 font-bold shadow-sm"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                      }`}
                    >
                      <div>{dur.label}</div>
                      <div className="text-[8px] opacity-75">{dur.sec}</div>
                    </button>
                  ))}
                </div>

                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.5"
                  value={mediaDuration}
                  onChange={e => setMediaDuration(Math.min(3, Math.max(0.5, parseFloat(e.target.value))))}
                  className="w-full accent-purple-400 cursor-pointer"
                />
              </div>
            )}

            {/* STORYBOARD FORMULA CUSTOMIZER */}
            {outputType === "STORYBOARD" && (
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-300">{t("Alur Formula Terpilih:", "Selected Formula Flow:")}</label>
                  <span className="text-[10px] text-slate-400">{t("Dapat disesuaikan / ditambah", "Customizable / expandable")}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 p-2 bg-slate-950 rounded-xl border border-slate-800">
                  {storyboardFormula.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1 bg-purple-500/10 border border-purple-500/20 px-2 py-1 rounded text-xs text-purple-200">
                      <span>{item}</span>
                      <button type="button" onClick={() => setStoryboardFormula(prev => prev.filter((_, i) => i !== idx))} className="text-slate-500 hover:text-rose-400">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-1 mt-2 w-full">
                    {["Opening", "Hook 3s", "Problem", "Solution", "Demo USP", "CTA", "Custom"].map(opt => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (opt === "Custom") {
                            const val = prompt(t("Isi Custom (Maks 3 kata):", "Enter Custom (Max 3 words):"));
                            if (val && val.split(" ").length <= 3) {
                              setStoryboardFormula(prev => [...prev, val]);
                            } else if (val) {
                              if (onToast) onToast(t("Maksimal 3 kata!", "Maximum 3 words!"));
                            }
                          } else {
                            setStoryboardFormula(prev => [...prev, opt]);
                          }
                        }}
                        className="text-[10px] bg-slate-900 border border-slate-700 hover:border-purple-400 px-2 py-1 rounded cursor-pointer transition-colors"
                      >
                        + {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* HAS STORYBOARD TOGGLE FOR SHORT VIDEO */}
            {outputType === "SHORT_VIDEO" && (
              <div className="flex flex-col gap-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-300">{t("Integrasikan File Alur Storyboard Eksternal?", "Integrate External Storyboard Flow File?")}</span>
                  <div className="flex bg-slate-950 rounded-xl p-0.5 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setHasStoryboard(true)}
                      className={`px-3 py-1 text-xs rounded-lg transition-all cursor-pointer ${hasStoryboard ? "bg-purple-500 text-slate-950 font-bold" : "text-slate-400 hover:text-slate-200"}`}
                    >
                      {t("Ya", "Yes")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHasStoryboard(false)}
                      className={`px-3 py-1 text-xs rounded-lg transition-all cursor-pointer ${!hasStoryboard ? "bg-purple-500 text-slate-950 font-bold" : "text-slate-400 hover:text-slate-200"}`}
                    >
                      {t("Tidak", "No")}
                    </button>
                  </div>
                </div>
                {hasStoryboard && (
                  <div className="mt-2">
                    <input type="file" ref={storyboardInputRef} accept="image/*,application/pdf" className="hidden" onChange={handleStoryboardFileChange} />
                    {!storyboardFile ? (
                      <button
                        type="button"
                        onClick={() => storyboardInputRef.current?.click()}
                        className="w-full py-2 rounded-xl bg-slate-950 border border-dashed border-slate-700 text-slate-400 flex items-center justify-center gap-2 hover:bg-slate-900 hover:border-purple-400 transition-all cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span className="text-xs">{t("Upload File Storyboard (Opsional)", "Upload Storyboard File (Optional)")}</span>
                      </button>
                    ) : (
                      <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950 border border-purple-500/30">
                        <span className="text-xs text-slate-300 truncate">{storyboardFileName}</span>
                        <button type="button" onClick={() => setStoryboardFile(null)} className="text-slate-500 hover:text-rose-400">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* CARD 2: ASET PRODUK & TALENT */}
          {["IMAGE", "STORYBOARD", "SHORT_VIDEO", "COPYWRITING"].includes(outputType) && (
            <div 
              ref={section2Ref}
              id="section2-product-asset"
              className={`p-3 sm:p-5 rounded-2xl bg-slate-900/60 border transition-all duration-500 shadow-sm space-y-4 ${
                section2Highlighted 
                  ? "border-2 border-rose-500 ring-4 ring-rose-500/40 shadow-xl shadow-rose-500/20 bg-rose-950/20 animate-pulse" 
                  : "border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-[10px] font-bold border border-purple-500/40">2</span>
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">
                    {t("Aset Produk & Talent", "Product & Talent Assets")} 
                  </h4>
                </div>
              </div>

              {/* TALENT TOGGLE & UPLOAD */}
              <div className="space-y-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold text-slate-300">{t("Menggunakan Model / Talent?", "Use Model / Talent?")}</span>
                  <div className="flex bg-slate-900 rounded-xl p-0.5 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setUseTalent(true)}
                      className={`px-3 py-1 text-xs rounded-lg transition-all cursor-pointer ${useTalent ? "bg-purple-500 text-slate-950 font-bold" : "text-slate-400 hover:text-slate-200"}`}
                    >
                      {t("Ya", "Yes")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseTalent(false)}
                      className={`px-3 py-1 text-xs rounded-lg transition-all cursor-pointer ${!useTalent ? "bg-purple-500 text-slate-950 font-bold" : "text-slate-400 hover:text-slate-200"}`}
                    >
                      {t("Tidak", "No")}
                    </button>
                  </div>
                </div>

                {useTalent && (
                  <div className="space-y-3 pt-2 border-t border-slate-800/80 animate-fade-in">
                    <input 
                      type="file" 
                      ref={talentInputRef} 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleTalentFileChange} 
                    />
                    
                    {!talentImage ? (
                      <button
                        type="button"
                        onClick={() => talentInputRef.current?.click()}
                        className="w-full py-3.5 rounded-xl bg-slate-900/80 border border-dashed border-slate-700 text-slate-400 flex flex-col items-center justify-center hover:bg-slate-800 hover:border-purple-400 transition-all cursor-pointer group"
                      >
                        <Upload className="w-4 h-4 mb-1 text-purple-400 group-hover:scale-110 transition-transform" />
                        <span className="text-xs text-slate-300 font-medium">{t("Upload Foto Talent / Model (Opsional)", "Upload Talent / Model Photo (Optional)")}</span>
                      </button>
                    ) : (
                      <div className="p-3 bg-slate-900 border border-purple-500/30 rounded-xl flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <img src={talentImage} alt="Talent" className="w-12 h-12 object-cover rounded-lg border border-purple-500/40 shrink-0" />
                          <div className="truncate text-left">
                            <div className="text-xs font-bold text-slate-200 truncate">{talentFileName || t("Foto Talent", "Talent Photo")}</div>
                            <div className="text-[10px] text-purple-300 font-mono">{talentFileSize || t("Terunggah", "Uploaded")}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => talentInputRef.current?.click()}
                            className="px-2.5 py-1 text-[10px] bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-lg border border-purple-500/30 font-medium transition-all cursor-pointer"
                          >
                            {t("Ganti", "Change")}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTalentImage(null);
                              setTalentFileName("");
                              setTalentFileSize("");
                            }}
                            className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                    
                    {outputType === "STORYBOARD" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setTalentOption("satukesatuan")}
                          className={`flex-1 py-2 text-xs rounded-xl border transition-all cursor-pointer ${talentOption === "satukesatuan" ? "bg-purple-500/20 border-purple-400 text-purple-200 font-bold" : "bg-slate-900 border-slate-800 text-slate-400"}`}
                        >
                          {t("Satu Kesatuan", "Together")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setTalentOption("terpisah")}
                          className={`flex-1 py-2 text-xs rounded-xl border transition-all cursor-pointer ${talentOption === "terpisah" ? "bg-purple-500/20 border-purple-400 text-purple-200 font-bold" : "bg-slate-900 border-slate-800 text-slate-400"}`}
                        >
                          {t("Terpisah", "Separate")}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* MAIN PRODUCT */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">{t("Foto & Detail Produk Utama", "Main Product Photo & Details")}</label>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <input 
                    type="file" 
                    ref={product1InputRef} 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleProduct1FileChange} 
                  />

                  {!product1.image ? (
                    <button
                      type="button"
                      onClick={() => product1InputRef.current?.click()}
                      className="w-full sm:w-20 h-20 rounded-xl bg-slate-950 border border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-400 hover:text-purple-300 hover:border-purple-400 transition-all shrink-0 cursor-pointer group"
                    >
                      <Upload className="w-4 h-4 mb-1 text-purple-400 group-hover:scale-110 transition-transform" />
                      <span className="text-[10px] font-mono">Upload</span>
                    </button>
                  ) : (
                    <div className="relative w-full sm:w-20 h-20 rounded-xl overflow-hidden border border-purple-500/40 group shrink-0">
                      <img src={product1.image} alt="Product" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => product1InputRef.current?.click()}
                          className="p-1 bg-purple-500 text-slate-950 rounded hover:scale-105"
                          title={t("Ganti Foto", "Change Photo")}
                        >
                          <Upload className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProduct1(prev => ({ ...prev, image: null }));
                            setProduct1FileName("");
                            setProduct1FileSize("");
                          }}
                          className="p-1 bg-rose-500 text-white rounded hover:scale-105"
                          title={t("Hapus Foto", "Delete Photo")}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex-1 space-y-2 relative">
                    {isAnalyzingImage && (
                      <div className="absolute inset-0 z-10 bg-slate-900/60 backdrop-blur-sm rounded-xl flex items-center justify-center">
                        <span className="text-[10px] font-mono text-purple-400 font-bold animate-pulse flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3" />
                          Gemini Pro Vision Analyzing...
                        </span>
                      </div>
                    )}
                    <input
                      type="text"
                      placeholder={t("Nama Produk (cth: Parfum Luxe Noir 50ml)", "Product Name (e.g., Luxe Noir Perfume 50ml)")}
                      value={product1.name}
                      onChange={e => setProduct1({ ...product1, name: e.target.value })}
                      disabled={isAnalyzingImage}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-purple-400 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none disabled:opacity-50"
                    />
                    <input
                      type="text"
                      placeholder={t("Manfaat / Nilai Jual Utama (cth: Wangi tahan 24 jam elegan)", "Key Benefit / USP (e.g., Elegant 24-hour lasting scent)")}
                      value={product1.benefit}
                      onChange={e => setProduct1({ ...product1, benefit: e.target.value })}
                      disabled={isAnalyzingImage}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-purple-400 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none disabled:opacity-50"
                    />
                    <div className="relative">
                      <LinkIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        placeholder={t("Link Produk E-commerce (Opsional bahan acuan AI)", "E-commerce Product Link (Optional AI reference)")}
                        value={product1.link || ""}
                        onChange={e => setProduct1({ ...product1, link: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-purple-400 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* PRODUCT 2 (Optional) */}
              {!showProduct2 ? (
                <button
                  type="button"
                  onClick={() => setShowProduct2(true)}
                  className="text-xs text-purple-400 hover:text-purple-300 font-mono flex items-center gap-1.5 cursor-pointer py-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t("Tambah Foto Produk 2 (Opsional)", "Add Product 2 Photo (Optional)")}</span>
                </button>
              ) : (
                <div className="space-y-2 p-3 rounded-xl bg-slate-950/80 border border-slate-800 animate-fade-in relative">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-300">{t("Produk Tambahan 2", "Additional Product 2")}</label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProduct2(false);
                        setProduct2({ name: "", benefit: "", link: "", image: null });
                        setProduct2FileName("");
                      }}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input type="file" ref={product2InputRef} accept="image/*" className="hidden" onChange={handleProduct2FileChange} />
                    <button
                      type="button"
                      onClick={() => product2InputRef.current?.click()}
                      className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 hover:border-purple-400 rounded-xl text-slate-300 text-xs flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Upload className="w-3 h-3 text-purple-400" />
                      <span className="text-[11px] truncate max-w-[80px]">{product2.image ? t("Foto OK", "Photo OK") : "Upload"}</span>
                    </button>
                    <input
                      type="text"
                      placeholder={t("Nama Produk 2", "Product 2 Name")}
                      value={product2.name}
                      onChange={e => setProduct2({ ...product2, name: e.target.value })}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500"
                    />
                    <input
                      type="text"
                      placeholder={t("Link Produk 2 (Opsional)", "Product 2 Link (Optional)")}
                      value={product2.link || ""}
                      onChange={e => setProduct2({ ...product2, link: e.target.value })}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500"
                    />
                  </div>
                </div>
              )}

              {/* PRODUCT 3 (Optional) */}
              {showProduct2 && !showProduct3 ? (
                <button
                  type="button"
                  onClick={() => setShowProduct3(true)}
                  className="text-xs text-purple-400 hover:text-purple-300 font-mono flex items-center gap-1.5 cursor-pointer py-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t("+ Tambah Foto Produk 3 (Opsional)", "+ Add Product 3 Photo (Optional)")}</span>
                </button>
              ) : showProduct3 ? (
                <div className="space-y-2 p-3 rounded-xl bg-slate-950/80 border border-slate-800 animate-fade-in relative">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-300">{t("Produk Tambahan 3", "Additional Product 3")}</label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProduct3(false);
                        setProduct3({ name: "", benefit: "", link: "", image: null });
                        setProduct3FileName("");
                      }}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input type="file" ref={product3InputRef} accept="image/*" className="hidden" onChange={handleProduct3FileChange} />
                    <button
                      type="button"
                      onClick={() => product3InputRef.current?.click()}
                      className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 hover:border-purple-400 rounded-xl text-slate-300 text-xs flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Upload className="w-3 h-3 text-purple-400" />
                      <span className="text-[11px] truncate max-w-[80px]">{product3.image ? t("Foto OK", "Photo OK") : "Upload"}</span>
                    </button>
                    <input
                      type="text"
                      placeholder={t("Nama Produk 3", "Product 3 Name")}
                      value={product3.name}
                      onChange={e => setProduct3({ ...product3, name: e.target.value })}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500"
                    />
                    <input
                      type="text"
                      placeholder={t("Link Produk 3 (Opsional)", "Product 3 Link (Optional)")}
                      value={product3.link || ""}
                      onChange={e => setProduct3({ ...product3, link: e.target.value })}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500"
                    />
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* CARD 3: PILIHAN ENGINE & YANG KAMU BAYANGKAN */}
          <div className="p-3 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-[10px] font-bold border border-purple-500/40">3</span>
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">{t("Pilihan Engine & Konsep", "Engine & Concept Selection")}</h4>
              </div>
              <span className="text-[10px] font-mono text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded border border-purple-500/30">
                {engineDetails[aiEngine]?.badge || "Universal AI"}
              </span>
            </div>

            {/* AI ENGINE DROPDOWN (UNIVERSAL AI) */}
            {!["COMPOSITING", "COPYWRITING"].includes(outputType) && (
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-300 flex items-center justify-between">
                  <span>Universal AI:</span>
                  <span className="text-[10px] text-purple-400 font-mono">{engineDetails[aiEngine]?.tag}</span>
                </label>
                
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsEngineDropdownOpen(!isEngineDropdownOpen)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 bg-slate-950 border border-slate-800 hover:border-purple-400 rounded-xl text-xs font-mono text-slate-200 transition-all cursor-pointer shadow-inner"
                  >
                    <span className="font-semibold text-purple-300 flex items-center gap-2">
                      {engineLabels[aiEngine]}
                    </span>
                    {isEngineDropdownOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </button>
  
                  {isEngineDropdownOpen && (
                    <div className="absolute top-full mt-1 w-full bg-slate-900 border border-slate-800 rounded-xl overflow-hidden z-30 shadow-2xl divide-y divide-slate-800/50 max-h-72 overflow-y-auto">
                      {Object.entries(engineLabels).map(([key, label]) => {
                        const spec = engineDetails[key];
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              setAiEngine(key as any);
                              setIsEngineDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2.5 text-xs font-mono hover:bg-purple-500/20 transition-colors flex flex-col gap-1 cursor-pointer ${aiEngine === key ? "bg-purple-500/15 text-purple-200 font-bold" : "text-slate-300"}`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className="font-semibold">{label}</span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-purple-300 font-bold">
                                {spec?.badge}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 font-sans mt-0.5">{spec?.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* EXTRA NOTES / YANG KAMU BAYANGKAN (Mandatory Input) */}
            <div 
              ref={extraNotesRef}
              className={`space-y-1.5 rounded-2xl transition-all duration-500 ${
                extraNotesHighlighted 
                  ? "p-2.5 border-2 border-rose-500 ring-4 ring-rose-500/40 shadow-xl shadow-rose-500/20 bg-rose-950/20" 
                  : ""
              }`}
            >
              <label className="text-[11px] font-bold text-slate-200 flex items-center justify-between">
                <span>{t("Yang kamu bayangkan:", "What you envision:")} <span className="text-rose-400 font-bold ml-0.5" title={t("Wajib diisi", "Required")}>*</span></span>
              </label>
              <textarea
                rows={3}
                value={extraNotes}
                onChange={(e) => setExtraNotes(e.target.value)}
                placeholder={t("Tuliskan ide, suasana, nuansa visual, atau konsep yang kamu bayangkan...", "Write down the idea, mood, visual vibe, or concept you envision...")}
                className="w-full bg-slate-950 border border-slate-800 focus:border-purple-400 rounded-xl p-3 text-xs text-slate-200 focus:outline-none font-sans leading-relaxed"
              />
            </div>
          </div>

          {/* CARD 4: YOUR SETUP (PARAMETER TUNING PRO / SKALA YOUR STYLE / VOICE / COMPOSITING) */}
          {outputType !== "COPYWRITING" && (
          <div className="p-3 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-[10px] font-bold border border-purple-500/40">4</span>
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">
                  {outputType === "VOICE_OVER" ? t("Naskah & Audio Sample", "Script & Audio Sample") : outputType === "COMPOSITING" ? t("Asset Mixing & Gabungan", "Asset Mixing & Compositing") : "Your Setup"}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setStyleScales({
                  feminineMasculine: 50,
                  abstractGeometric: 50,
                  youthAdult: 50,
                  playfulFormal: 50,
                  modernClassic: 50,
                  minimalistComplex: 50,
                  luxuryLowend: 50
                })}
                className="text-[10px] font-mono text-slate-400 hover:text-purple-300 transition-colors cursor-pointer flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800"
                title={t("Reset semua parameter ke seimbang", "Reset all parameters to balanced")}
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* VISUAL STYLE CHIPS */}
            {["IMAGE", "SHORT_VIDEO"].includes(outputType) && (
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-300 block">{t("Pilihan Gaya Visual:", "Visual Style Options:")}</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: "foto real", label: t("foto real", "photo real") },
                    { id: "vector", label: "vector" },
                    { id: "illustrasi", label: t("illustrasi", "illustration") },
                    { id: "3D Render", label: "3D Render" }
                  ].map(style => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setVisualStyle(style.id)}
                      className={`py-2 px-3 text-xs capitalize rounded-xl border transition-all cursor-pointer text-center ${
                        visualStyle === style.id
                          ? "bg-purple-500/25 border-purple-400 text-purple-200 font-bold shadow-sm"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ASPEK SKALA GAYA VISUAL SLIDERS (For Image & Storyboard) */}
            {["IMAGE", "STORYBOARD"].includes(outputType) && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-purple-400" />
                    <span>your style:</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800 shadow-inner">
                  {[
                    { key: "feminineMasculine", left: t("Feminim", "Feminine"), right: t("Maskulin", "Masculine") },
                    { key: "abstractGeometric", left: t("Artistik", "Artistic"), right: t("Komersial", "Commercial") },
                    { key: "youthAdult", left: "Youth", right: "Adult" },
                    { key: "playfulFormal", left: "Playful", right: "Formal" },
                    { key: "modernClassic", left: "Modern", right: "Classic" },
                    { key: "minimalistComplex", left: t("Minimalis", "Minimalist"), right: t("Kompleks", "Complex") },
                    { key: "luxuryLowend", left: "Luxury", right: t("Ekonomis", "Budget") },
                  ].map(scale => (
                    <DualPoleSlider
                      key={scale.key}
                      leftLabel={scale.left}
                      rightLabel={scale.right}
                      value={(styleScales as any)[scale.key]}
                      onChange={(val) => setStyleScales({ ...styleScales, [scale.key]: val })}
                      accent="purple"
                      variant="full"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* VOICE OVER SECTION */}
            {outputType === "VOICE_OVER" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1.5">{t("Upload Sample Suara (Opsional):", "Upload Voice Sample (Optional):")}</label>
                  <input type="file" ref={voiceAudioInputRef} accept="audio/*" className="hidden" onChange={handleVoiceAudioFileChange} />
                  {!voiceOverSample ? (
                    <button
                      type="button"
                      onClick={() => voiceAudioInputRef.current?.click()}
                      className="w-full py-3 rounded-xl bg-slate-950 border border-dashed border-slate-700 text-slate-400 flex flex-col items-center justify-center hover:bg-slate-900 hover:border-purple-400 transition-all cursor-pointer group"
                    >
                      <Mic className="w-4 h-4 mb-1 text-purple-400 group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-slate-300">{t("Upload File Audio MP3/WAV (Sample Suara)", "Upload MP3/WAV Audio File (Voice Sample)")}</span>
                    </button>
                  ) : (
                    <div className="p-3 bg-slate-950 border border-purple-500/30 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <Mic className="w-4 h-4 text-purple-400 shrink-0" />
                          <span className="text-xs font-bold text-slate-200 truncate">{voiceAudioFileName || t("Sample Suara Audio", "Audio Voice Sample")}</span>
                          <span className="text-[10px] text-purple-300 font-mono shrink-0">({voiceAudioFileSize})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setVoiceOverSample(null);
                            setVoiceAudioFileName("");
                            setVoiceAudioFileSize("");
                          }}
                          className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <audio controls src={voiceOverSample} className="w-full h-8" />
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1.5">{t("Tulis Naskah / Script Voice Over:", "Write Voice Over Script:")}</label>
                  <textarea
                    rows={4}
                    value={voiceOverScript}
                    onChange={(e) => setVoiceOverScript(e.target.value)}
                    placeholder={t("Tuliskan naskah voice over Anda di sini (atau biarkan kosong untuk diracik AI)...", "Write your voice over script here (or leave blank for AI to craft)...")}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-400 rounded-xl p-3 text-xs text-slate-200 focus:outline-none font-sans leading-relaxed"
                  />
                </div>
              </div>
            )}

            {/* COMPOSITING SECTION */}
            {outputType === "COMPOSITING" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1.5">{t("Asset Video Utama (Maksimal 3 Menit):", "Main Video Asset (Max 3 Minutes):")}</label>
                  <input type="file" ref={compositingVideoInputRef} accept="video/*" className="hidden" onChange={handleCompositingVideoFileChange} />
                  {!videoAsset ? (
                    <button
                      type="button"
                      onClick={() => compositingVideoInputRef.current?.click()}
                      className="w-full py-3.5 rounded-xl bg-slate-950 border border-dashed border-slate-700 text-slate-400 flex flex-col items-center justify-center hover:bg-slate-900 hover:border-purple-400 transition-all cursor-pointer group"
                    >
                      <Film className="w-5 h-5 mb-1 text-purple-400 group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-slate-300">{t("Upload Video MP4/MOV (Maksimal 3 Menit)", "Upload MP4/MOV Video (Max 3 Minutes)")}</span>
                    </button>
                  ) : (
                    <div className="p-3 bg-slate-950 border border-purple-500/30 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <Film className="w-4 h-4 text-purple-400 shrink-0" />
                          <span className="text-xs font-bold text-slate-200 truncate">{videoAssetName || t("Asset Video", "Video Asset")}</span>
                          <span className="text-[10px] text-purple-300 font-mono shrink-0">({videoAssetSize})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setVideoAsset(null);
                            setVideoAssetName("");
                            setVideoAssetSize("");
                          }}
                          className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <video controls src={videoAsset} className="w-full max-h-40 rounded-lg object-contain bg-black" />
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold text-slate-300">{t("Asset Gambar Pendukung (Maksimal 6):", "Supporting Image Assets (Max 6):")}</label>
                    <span className="text-[10px] font-mono text-purple-400">{compositingImages.length} / 6 {t("Aset", "Assets")}</span>
                  </div>
                  
                  <input type="file" ref={compositingImageInputRef} accept="image/*" className="hidden" onChange={handleCompositingImageFileChange} />
                  {compositingImages.map((item, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      {!item.image ? (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCompositingIdx(idx);
                            compositingImageInputRef.current?.click();
                          }}
                          className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 hover:border-purple-400 flex items-center justify-center text-purple-400 shrink-0 cursor-pointer"
                          title={t("Upload Gambar Asset", "Upload Image Asset")}
                        >
                          <ImageIcon className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-purple-500/40 shrink-0 group">
                          <img src={item.image} alt={`Asset ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => {
                              setCompositingImages(prev => {
                                const copy = [...prev];
                                copy[idx].image = null;
                                return copy;
                              });
                            }}
                            className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      <input
                        type="text"
                        placeholder={t(`Keterangan asset ${idx + 1} (cth: logo overlay, text promo)`, `Asset ${idx + 1} notes (e.g., logo overlay, promo text)`)}
                        value={item.desc}
                        onChange={e => {
                          const newArr = [...compositingImages];
                          newArr[idx].desc = e.target.value;
                          setCompositingImages(newArr);
                        }}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
                      />
                    </div>
                  ))}

                  {compositingImages.length < 6 && (
                    <button
                      type="button"
                      onClick={handleAddCompositingImage}
                      className="text-xs text-purple-400 hover:text-purple-300 font-mono flex items-center gap-1 cursor-pointer py-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t("+ Tambah Gambar Asset", "+ Add Image Asset")}</span>
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1.5">{t("Asset Voice Over / Backsound (Maksimal 3 Menit):", "Voice Over / Backsound Asset (Max 3 Minutes):")}</label>
                  <input type="file" ref={compositingAudioInputRef} accept="audio/*" className="hidden" onChange={handleCompositingAudioFileChange} />
                  {!voiceOverAsset ? (
                    <button
                      type="button"
                      onClick={() => compositingAudioInputRef.current?.click()}
                      className="w-full py-3 rounded-xl bg-slate-950 border border-dashed border-slate-700 text-slate-400 flex flex-col items-center justify-center hover:bg-slate-900 hover:border-purple-400 transition-all cursor-pointer group"
                    >
                      <Mic className="w-4 h-4 mb-1 text-purple-400 group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-slate-300">{t("Upload Audio Voice Over / Backsound", "Upload Voice Over / Backsound Audio")}</span>
                    </button>
                  ) : (
                    <div className="p-3 bg-slate-950 border border-purple-500/30 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <Mic className="w-4 h-4 text-purple-400 shrink-0" />
                          <span className="text-xs font-bold text-slate-200 truncate">{voiceOverAssetName || t("Audio Voice Over", "Voice Over Audio")}</span>
                          <span className="text-[10px] text-purple-300 font-mono shrink-0">({voiceOverAssetSize})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setVoiceOverAsset(null);
                            setVoiceOverAssetName("");
                            setVoiceOverAssetSize("");
                          }}
                          className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <audio controls src={voiceOverAsset} className="w-full h-8" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          )}

          {/* ACTION EXECUTION BUTTON WITH MODERN FILLING PROGRESS */}
          <div className="p-3 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-sm space-y-3">
            <div className="space-y-2 pt-1">
              {generationStage === "IDLE" && (
                isGenerating ? (
                  <div
                    className="relative overflow-hidden w-full py-3 px-4 sm:px-5 rounded-xl bg-slate-900 border border-purple-500/40 text-slate-950 font-black text-xs sm:text-sm tracking-wide shadow-lg shadow-purple-500/20 flex items-center justify-center min-h-[44px] sm:min-h-[46px] select-none"
                    role="status"
                  >
                    <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-500 via-purple-400 to-indigo-400 animate-progress-fill rounded-xl" />
                    <span className="relative z-10 font-black text-slate-950">
                      in progress . . .
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleGenerateMasterPrompt()}
                    disabled={isGenerating}
                    className="w-full py-3 px-4 sm:px-5 bg-gradient-to-r from-purple-500 via-purple-400 to-indigo-400 hover:from-purple-400 hover:to-indigo-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-[0.99]"
                  >
                    <span>FORMULATE</span>
                  </button>
                )
              )}

              {generationStage === "PROMPT_READY" && (
                isGenerating ? (
                  <div
                    className="relative overflow-hidden w-full py-3 px-4 sm:px-5 rounded-xl bg-slate-900 border border-emerald-500/40 text-slate-950 font-black text-xs sm:text-sm tracking-wide shadow-lg shadow-emerald-500/20 flex items-center justify-center min-h-[44px] sm:min-h-[46px] select-none"
                    role="status"
                  >
                    <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 animate-progress-fill rounded-xl" />
                    <span className="relative z-10 font-black text-slate-950">
                      in progress . . .
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleExecuteCreation()}
                      disabled={isGenerating}
                      className="w-full py-3 px-4 sm:px-5 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-[0.99]"
                    >
                      <span>LET'S CREATE</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGenerateMasterPrompt()}
                      disabled={isGenerating}
                      className="w-full py-2 px-3 bg-slate-950 hover:bg-slate-850 text-slate-300 font-semibold text-xs rounded-xl border border-slate-800 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-purple-400" />
                      <span>{t("Racik Ulang Master Prompt", "Recraft Master Prompt")}</span>
                    </button>
                  </div>
                )
              )}

              {generationStage === "CREATION_READY" && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleExecuteCreation()}
                    disabled={isGenerating}
                    className="relative overflow-hidden w-full py-3 px-4 bg-purple-500 hover:bg-purple-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isGenerating && (
                      <div className="absolute inset-0 z-0">
                        <div className="h-full bg-gradient-to-r from-white/20 via-white/40 to-transparent transition-all duration-300 soda-progress-faked" />
                        <div className="absolute inset-0 overflow-hidden mix-blend-overlay">
                          <div className="soda-bubble bubble-1" />
                          <div className="soda-bubble bubble-2" />
                          <div className="soda-bubble bubble-3" />
                          <div className="soda-bubble bubble-4" />
                          <div className="soda-bubble bubble-5" />
                          <div className="soda-bubble bubble-6" />
                          <div className="soda-bubble bubble-7" />
                        </div>
                      </div>
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      {!isGenerating && <RefreshCw className="w-3.5 h-3.5" />}
                      <span>{isGenerating ? "in progress . . ." : t(`Regenerasi Kreasi ${outputTypes.find(t => t.id === outputType)?.label}`, `Regenerate ${outputTypes.find(t => t.id === outputType)?.label} Creation`)}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGenerateMasterPrompt()}
                    disabled={isGenerating}
                    className="w-full py-2 px-3 bg-slate-950 hover:bg-slate-800 text-slate-400 font-medium text-xs rounded-xl border border-slate-800 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-purple-400" />
                    <span>{t("Ubah & Racik Ulang Master Prompt", "Edit & Recraft Master Prompt")}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Output Column - Live Canvas & Blueprint */}
        <div className="lg:col-span-5 h-full">
          {generationStage === "IDLE" ? (
            <div className="h-full min-h-[460px] rounded-2xl bg-slate-900/40 border border-slate-800/80 p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
              {/* Subtle Canvas Guidelines */}
              <div className="w-full max-w-[320px] p-6 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-inner flex flex-col items-center justify-center gap-3.5 relative">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 font-bold">
                  {(outputType as string) === "IMAGE" ? <ImageIcon className="w-6 h-6" /> : outputType === "STORYBOARD" ? <Layers className="w-6 h-6" /> : outputType === "SHORT_VIDEO" ? <Film className="w-6 h-6" /> : outputType === "VOICE_OVER" ? <Mic className="w-6 h-6" /> : outputType === "COPYWRITING" ? <FileText className="w-6 h-6" /> : <Settings className="w-6 h-6" />}
                </div>
                 <div className="space-y-1">
                  <div className="text-xs font-mono font-bold text-slate-200">{outputTypes.find(t => t.id === outputType)?.label} Canvas</div>
                  <div className="text-[10px] font-mono text-slate-400">{t("Rasio:", "Ratio:")} {aspectRatio} • {t("Durasi:", "Duration:")} {mediaDuration} {t("Mnt", "Min")}</div>
                </div>

                <button
                  type="button"
                  onClick={() => handleGenerateMasterPrompt()}
                  disabled={isGenerating}
                  className="relative overflow-hidden w-full py-2.5 px-3 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:cursor-not-allowed"
                >
                  {isGenerating && (
                    <div className="absolute inset-0 z-0">
                      <div className="h-full bg-gradient-to-r from-purple-500/40 via-purple-400/60 to-transparent transition-all duration-300 soda-progress-faked" />
                      <div className="absolute inset-0 overflow-hidden mix-blend-screen">
                        <div className="soda-bubble bubble-1" />
                        <div className="soda-bubble bubble-2" />
                        <div className="soda-bubble bubble-3" />
                        <div className="soda-bubble bubble-4" />
                        <div className="soda-bubble bubble-5" />
                        <div className="soda-bubble bubble-6" />
                        <div className="soda-bubble bubble-7" />
                      </div>
                    </div>
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{isGenerating ? "in progress . . ." : "FORMULATE"}</span>
                  </span>
                </button>
              </div>
            </div>
          ) : generationStage === "PROMPT_READY" ? (
            <div className="border border-purple-500/40 rounded-2xl bg-slate-900/90 p-4 sm:p-5 space-y-4 flex flex-col h-full animate-fade-in shadow-2xl">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                  <span className="text-xs font-bold text-slate-200 font-mono">{t("Master Prompt Siap", "Master Prompt Ready")}</span>
                </div>
                <span className="text-[10px] font-mono text-purple-300 bg-purple-500/15 px-2.5 py-1 rounded-md border border-purple-500/30 font-bold">
                  {t("Modul:", "Module:")} {outputType}
                </span>
              </div>

              {/* Master Prompt Display & Edit Box */}
              <div className="space-y-2 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-purple-300 font-bold">{t("Tinjau & Sesuaikan Master Prompt:", "Review & Adjust Master Prompt:")}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(masterPromptDraft);
                      setCopiedPrompt(true);
                      setTimeout(() => setCopiedPrompt(false), 2000);
                    }}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-purple-500 hover:text-slate-950 text-slate-300 text-[10px] transition-all flex items-center gap-1 cursor-pointer font-bold"
                  >
                    {copiedPrompt ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedPrompt ? t("Disalin!", "Copied!") : t("Salin Prompt", "Copy Prompt")}</span>
                  </button>
                </div>

                <textarea
                  value={masterPromptDraft}
                  onChange={(e) => setMasterPromptDraft(e.target.value)}
                  rows={8}
                  className="w-full flex-1 min-h-[160px] p-3.5 bg-slate-950 rounded-xl border border-purple-500/30 text-xs font-mono text-purple-200 focus:border-purple-400 focus:outline-none leading-relaxed shadow-inner"
                  placeholder={t("Master Prompt akan ditampilkan di sini...", "Master Prompt will appear here...")}
                />

                <p className="text-[10px] text-slate-400 leading-snug">
                  💡 <em>{t("Anda dapat mengubah teks prompt di atas sebelum melanjutkan ke Eksekusi Kreasi.", "You can edit the prompt text above before proceeding to Creation Execution.")}</em>
                </p>
              </div>

              {/* CTA To Execute Creation */}
              <div className="pt-2 border-t border-slate-800/80 space-y-2">
                <button
                  type="button"
                  onClick={() => handleExecuteCreation()}
                  disabled={isGenerating}
                  className="relative overflow-hidden w-full py-3 px-4 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed active:scale-[0.99]"
                >
                  {isGenerating && (
                    <div className="absolute inset-0 z-0">
                      <div className="h-full bg-gradient-to-r from-white/20 via-white/40 to-transparent transition-all duration-300 soda-progress-faked" />
                      <div className="absolute inset-0 overflow-hidden mix-blend-overlay">
                        <div className="soda-bubble bubble-1" />
                        <div className="soda-bubble bubble-2" />
                        <div className="soda-bubble bubble-3" />
                        <div className="soda-bubble bubble-4" />
                        <div className="soda-bubble bubble-5" />
                        <div className="soda-bubble bubble-6" />
                        <div className="soda-bubble bubble-7" />
                      </div>
                    </div>
                  )}
                  <span className="relative z-10">{isGenerating ? "IN PROGRESS . . ." : "LET'S CREATE"}</span>
                </button>
                <div className="text-[10px] font-mono text-center text-slate-400">
                  {t("Kreasi hanya akan memproses modul", "Creation will only process the")} <strong>{outputType}</strong> {t("secara terisolasi.", "module in isolation.")}
                </div>
              </div>
            </div>
          ) : !generatedPlan ? (
            <div className="h-full min-h-[460px] rounded-2xl bg-slate-900/40 border border-slate-800/80 p-6 flex flex-col items-center justify-center text-center">
              <Sparkles className="w-8 h-8 text-purple-400 animate-spin mb-2" />
              <div className="text-xs font-mono text-slate-300">{t("Menyiapkan kreasi...", "Preparing creation...")}</div>
            </div>
          ) : (
            <div className="border border-slate-800 rounded-2xl bg-slate-900/80 p-3 sm:p-5 space-y-4 flex flex-col h-full animate-fade-in shadow-xl">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-xs font-bold text-slate-200 font-mono">{t("Kreasi Siap Pakai", "Creation Ready to Use")}</span>
                  <span className="flex items-center gap-1 text-[9px] font-mono font-bold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/30 shadow-sm" title={t("Auto Enhance aktif untuk seluruh hasil render", "Auto Enhance active for all renders")}>
                    <Sparkles className="w-2.5 h-2.5 text-emerald-400 animate-pulse" />
                    Auto Enhance ON
                  </span>
                </div>
                <span className="text-[10px] font-mono text-purple-300 bg-purple-500/15 px-2.5 py-1 rounded-md border border-purple-500/30 font-bold">
                  {outputType} • {aspectRatio}
                </span>
              </div>

              {/* DYNAMIC MEDIA OUTPUT CANVAS (IMAGE / STORYBOARD / VIDEO / VOICE / COMPOSITING) */}
              {(outputType as string) === "IMAGE" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-300">
                    <span className="font-bold flex items-center gap-1.5 text-purple-300">
                      <ImageIcon className="w-4 h-4 text-purple-400" />
                      {t("Visual Kreasi Ter-Generate:", "Generated Visual Creation:")}
                    </span>
                    {generatedPlan.generatedImageUrl && (
                      <a
                        href={generatedPlan.generatedImageUrl}
                        download={`satsetify-visual-${Date.now()}.png`}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-purple-500 hover:text-slate-950 text-slate-200 text-[10px] transition-all flex items-center gap-1 cursor-pointer font-bold"
                      >
                        <Download className="w-3 h-3" />
                        <span>{t("Unduh Foto", "Download Photo")}</span>
                      </a>
                    )}
                  </div>
                  <div className="flex items-center justify-center bg-slate-950 rounded-xl overflow-hidden border border-slate-800 p-2 relative group">
                    <div className={`w-full max-w-[280px] ${getAspectClass()} rounded-lg overflow-hidden relative shadow-lg bg-slate-900 border border-purple-500/30 flex items-center justify-center`}>
                      {generatedPlan.generatedImageUrl ? (
                        <>
                          <img
                            src={generatedPlan.generatedImageUrl}
                            alt={t("Visual Kreasi", "Visual Creation")}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <button
                            type="button"
                            onClick={() => setLightboxImage(generatedPlan.generatedImageUrl || null)}
                            className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-950/80 hover:bg-purple-600 text-white backdrop-blur-md transition-all cursor-pointer shadow-md"
                            title={t("Perbesar Visual", "Enlarge Visual")}
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <div className="text-center p-4">
                          <ImageIcon className="w-8 h-8 text-purple-400 mx-auto mb-1 animate-pulse" />
                          <span className="text-xs text-slate-400">{t("Visual Produk", "Product Visual")}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-1 text-[10px] font-mono text-slate-400 pt-1">
                    <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                      <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                      Auto-Enhanced: 8K Detail • HDR Color • Studio Rim Lighting
                    </span>
                    <span className="text-slate-500">{generatedPlan.engine || "Google Banana Pro"}</span>
                  </div>
                </div>
              )}

              {/* STORYBOARD OUTPUT RENDERER - TERKOMPILASI LENGKAP */}
              {outputType === "STORYBOARD" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-300 pb-1 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-purple-400" />
                      <span className="font-bold text-purple-300">
                        {t("Storyboard Terkompilasi", "Compiled Storyboard")} ({generatedPlan.storyboardFrames?.length || 4} {t("Adegan", "Scenes")}):
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20 font-bold">
                        {SATSETIFY_TEMPLATES.find(t => t.id === selectedTemplateId)?.name || "SatSetify Formula"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const allScripts = (generatedPlan.storyboardFrames || [])
                            .map(f => `[Scene ${f.frameNumber} - ${f.timing || ""}] ${f.title}\nShot: ${f.shotType} | Camera: ${f.cameraMovement || "-"}\nVisual: ${f.description}\nDialog: "${f.scriptLine}"\n${t("Teks Layar:", "On-Screen Text:")} ${f.onScreenText || "-"}\nSFX: ${f.audioSFX || "-"}\n`)
                            .join("\n---\n\n");
                          navigator.clipboard.writeText(allScripts);
                          if (onToast) onToast(t("Naskah kompilasi storyboard disalin!", "Compiled storyboard script copied!"));
                        }}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{t("Salin Semua Naskah", "Copy All Scripts")}</span>
                      </button>
                    </div>
                  </div>

                  {/* Mode Selector & Drag Hint */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/40 p-2.5 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800/80 w-fit">
                      <button
                        type="button"
                        onClick={() => setStoryboardViewMode("detail")}
                        className={`px-3 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer select-none flex items-center gap-1.5 ${
                          storyboardViewMode === "detail"
                            ? "bg-purple-600 text-slate-100 shadow"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <span>{t("Satu per Satu (Detail)", "One by One (Detail)")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStoryboardViewMode("sheet")}
                        className={`px-3 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer select-none flex items-center gap-1.5 ${
                          storyboardViewMode === "sheet"
                            ? "bg-purple-600 text-slate-100 shadow"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <span>{t("Semua Frame (Kompilasi Sheet)", "All Frames (Compiled Sheet)")}</span>
                      </button>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                      💡 <span>{t("Seret (drag & drop) kartu untuk mengatur ulang alur cerita", "Drag & drop cards to reorder story flow")}</span>
                    </span>
                  </div>

                  {/* DETAIL VIEW MODE */}
                  {storyboardViewMode === "detail" && (
                    <div className="space-y-4">
                      {/* Storyboard Frame Cards (Quick Switcher with Drag & Drop) */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {(generatedPlan.storyboardFrames && generatedPlan.storyboardFrames.length > 0
                          ? generatedPlan.storyboardFrames
                          : [1, 2, 3, 4].map(num => ({
                              frameNumber: num,
                              title: t(`Adegan ${num}`, `Scene ${num}`),
                              description: t("Visual detail adegan", "Scene visual details"),
                              shotType: "Camera Shot",
                              scriptLine: t("Naskah adegan", "Scene script"),
                              imageUrl: generatedPlan.generatedImageUrl,
                              timing: `00:0${num - 1} - 00:0${num * 3}s`
                            }))
                        ).map((frame: any, idx: number) => (
                          <button
                            key={idx}
                            type="button"
                            draggable
                            onDragStart={(e) => {
                              setDraggedFrameIdx(idx);
                              e.dataTransfer.effectAllowed = "move";
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              if (draggedFrameIdx === null || draggedFrameIdx === idx) return;
                              const frames = [...(generatedPlan.storyboardFrames || [])];
                              const [moved] = frames.splice(draggedFrameIdx, 1);
                              frames.splice(idx, 0, moved);
                              const updatedFrames = frames.map((f, i) => ({
                                ...f,
                                frameNumber: i + 1
                              }));
                              setGeneratedPlan({
                                ...generatedPlan,
                                storyboardFrames: updatedFrames
                              });
                              setActiveFrameIndex(idx);
                              setDraggedFrameIdx(null);
                              if (onToast) onToast(t("Urutan adegan diperbarui!", "Scene order updated!"));
                            }}
                            onDragEnd={() => setDraggedFrameIdx(null)}
                            style={{ opacity: draggedFrameIdx === idx ? 0.4 : 1 }}
                            onClick={() => setActiveFrameIndex(idx)}
                            className={`p-2 rounded-xl border text-left transition-all cursor-grab active:cursor-grabbing flex flex-col gap-1.5 relative overflow-hidden ${
                              activeFrameIndex === idx
                                ? "bg-purple-950/70 border-purple-400 ring-2 ring-purple-400/60 shadow-lg shadow-purple-500/10"
                                : "bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60"
                            }`}
                          >
                            <div className="aspect-video w-full rounded-lg bg-slate-900 overflow-hidden relative border border-slate-800">
                              {frame.imageUrl || generatedPlan.generatedImageUrl ? (
                                <img src={frame.imageUrl || generatedPlan.generatedImageUrl} alt={frame.title} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">Frame {frame.frameNumber}</div>
                              )}
                              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-950/85 text-[9px] font-mono text-purple-300 font-bold border border-purple-500/30">
                                #{frame.frameNumber}
                              </span>
                              {frame.timing && (
                                <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-slate-950/85 text-[8px] font-mono text-amber-300 font-bold">
                                  {frame.timing.split(" ")[0]}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] font-bold text-slate-200 truncate">{frame.title}</div>
                            <div className="text-[9px] text-slate-400 font-mono truncate">{frame.shotType}</div>
                          </button>
                        ))}
                      </div>

                      {/* Active Frame Detailed Compiled View */}
                      {generatedPlan.storyboardFrames && generatedPlan.storyboardFrames[activeFrameIndex] && (
                        <div className="p-3.5 sm:p-4 bg-slate-950 rounded-2xl border border-purple-500/40 text-xs space-y-3.5 animate-fade-in shadow-xl">
                          {/* Frame Header */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center font-mono font-bold text-xs border border-purple-500/30">
                                #{generatedPlan.storyboardFrames[activeFrameIndex].frameNumber}
                              </span>
                              <span className="font-bold text-slate-200 text-sm">
                                {generatedPlan.storyboardFrames[activeFrameIndex].title}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {/* Touch Friendly Movers */}
                              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                                <button
                                  type="button"
                                  disabled={activeFrameIndex === 0}
                                  onClick={() => {
                                    const frames = [...(generatedPlan.storyboardFrames || [])];
                                    const temp = frames[activeFrameIndex];
                                    frames[activeFrameIndex] = frames[activeFrameIndex - 1];
                                    frames[activeFrameIndex - 1] = temp;
                                    const updatedFrames = frames.map((f, i) => ({
                                      ...f,
                                      frameNumber: i + 1
                                    }));
                                    setGeneratedPlan({ ...generatedPlan, storyboardFrames: updatedFrames });
                                    setActiveFrameIndex(activeFrameIndex - 1);
                                    if (onToast) onToast(t("Adegan digeser!", "Scene moved!"));
                                  }}
                                  className="px-2 py-1 text-[10px] font-mono font-bold text-slate-400 hover:text-slate-100 disabled:opacity-30 cursor-pointer"
                                >
                                  {t("◀ Kiri", "◀ Left")}
                                </button>
                                <button
                                  type="button"
                                  disabled={activeFrameIndex === (generatedPlan.storyboardFrames || []).length - 1}
                                  onClick={() => {
                                    const frames = [...(generatedPlan.storyboardFrames || [])];
                                    const temp = frames[activeFrameIndex];
                                    frames[activeFrameIndex] = frames[activeFrameIndex + 1];
                                    frames[activeFrameIndex + 1] = temp;
                                    const updatedFrames = frames.map((f, i) => ({
                                      ...f,
                                      frameNumber: i + 1
                                    }));
                                    setGeneratedPlan({ ...generatedPlan, storyboardFrames: updatedFrames });
                                    setActiveFrameIndex(activeFrameIndex + 1);
                                    if (onToast) onToast(t("Adegan digeser!", "Scene moved!"));
                                  }}
                                  className="px-2 py-1 text-[10px] font-mono font-bold text-slate-400 hover:text-slate-100 disabled:opacity-30 cursor-pointer"
                                >
                                  {t("Kanan ▶", "Right ▶")}
                                </button>
                              </div>
                              {generatedPlan.storyboardFrames[activeFrameIndex].timing && (
                                <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-400/10 text-amber-300 border border-amber-400/30 font-mono font-bold flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {generatedPlan.storyboardFrames[activeFrameIndex].timing}
                                </span>
                              )}
                              <span className="text-[10px] px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30 font-mono">
                                {generatedPlan.storyboardFrames[activeFrameIndex].shotType}
                              </span>
                              {generatedPlan.storyboardFrames[activeFrameIndex].cameraMovement && (
                                <span className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
                                  🎥 {generatedPlan.storyboardFrames[activeFrameIndex].cameraMovement}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Frame Image & Regeneration Bar */}
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                            <div className="sm:col-span-5 aspect-video rounded-xl bg-slate-900 border border-purple-500/30 overflow-hidden relative group shadow-md">
                              {generatedPlan.storyboardFrames[activeFrameIndex].imageUrl ? (
                                <img
                                  src={generatedPlan.storyboardFrames[activeFrameIndex].imageUrl}
                                  alt={generatedPlan.storyboardFrames[activeFrameIndex].title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs">Visual Scene</div>
                              )}
                              <button
                                type="button"
                                onClick={() => setLightboxImage(generatedPlan.storyboardFrames?.[activeFrameIndex]?.imageUrl || null)}
                                className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-950/85 hover:bg-purple-600 text-white backdrop-blur-md transition-all cursor-pointer shadow-md"
                                title={t("Perbesar Visual Frame", "Enlarge Frame Visual")}
                              >
                                <Maximize2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="sm:col-span-7 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-slate-300 font-mono">Visual Imagery AI:</span>
                                <button
                                  type="button"
                                  onClick={() => handleRegenerateFrameImage(activeFrameIndex)}
                                  disabled={regeneratingFrameIdx === activeFrameIndex}
                                  className="px-2.5 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500 hover:text-slate-950 text-purple-300 border border-purple-500/40 text-[10px] font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                                >
                                  <RotateCw className={`w-3 h-3 ${regeneratingFrameIdx === activeFrameIndex ? "animate-spin" : ""}`} />
                                  <span>{regeneratingFrameIdx === activeFrameIndex ? t("Merender Ulang...", "Re-rendering...") : t("Regenerasi Gambar Frame", "Regenerate Frame Image")}</span>
                                </button>
                              </div>
                              <p className="text-slate-300 text-xs leading-relaxed bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                                {generatedPlan.storyboardFrames[activeFrameIndex].description}
                              </p>
                            </div>
                          </div>

                          {/* On-Screen Text & Audio SFX Badges */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {generatedPlan.storyboardFrames[activeFrameIndex].onScreenText && (
                              <div className="p-2 rounded-xl bg-amber-400/5 border border-amber-400/20 flex items-start gap-2">
                                <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                                <div>
                                  <div className="text-[9px] font-mono text-amber-400 font-bold uppercase tracking-wider">{t("Teks Muncul di Layar:", "On-Screen Text:")}</div>
                                  <div className="text-xs font-bold text-amber-200">{generatedPlan.storyboardFrames[activeFrameIndex].onScreenText}</div>
                                </div>
                              </div>
                            )}
                            {generatedPlan.storyboardFrames[activeFrameIndex].audioSFX && (
                              <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-start gap-2">
                                <Music className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                                <div>
                                  <div className="text-[9px] font-mono text-indigo-400 font-bold uppercase tracking-wider">{t("Audio SFX / Musik:", "Audio SFX / Music:")}</div>
                                  <div className="text-xs text-indigo-200">{generatedPlan.storyboardFrames[activeFrameIndex].audioSFX}</div>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Spoken Dialog & Voice Script */}
                          <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-pink-300 font-mono flex items-center gap-1.5">
                                <Mic className="w-3.5 h-3.5 text-pink-400" />
                                {t("Dialog & Naskah Voice Over:", "Dialog & Voice Over Script:")}
                              </span>
                              <button
                                type="button"
                                onClick={() => handlePlayAudio(generatedPlan.storyboardFrames?.[activeFrameIndex]?.scriptLine || "")}
                                className="text-[10px] px-2 py-0.5 rounded bg-pink-500/20 hover:bg-pink-500 hover:text-slate-950 text-pink-300 border border-pink-500/30 flex items-center gap-1 font-mono cursor-pointer transition-colors"
                              >
                                <Volume2 className="w-3 h-3" />
                                <span>{t("Dengarkan Dialog", "Listen to Dialog")}</span>
                              </button>
                            </div>
                            <textarea
                              value={generatedPlan.storyboardFrames[activeFrameIndex].scriptLine}
                              onChange={e => {
                                const newPlan = { ...generatedPlan };
                                if (newPlan.storyboardFrames) {
                                  newPlan.storyboardFrames[activeFrameIndex].scriptLine = e.target.value;
                                  setGeneratedPlan(newPlan);
                                }
                              }}
                              className="w-full bg-slate-900/90 border border-slate-700 hover:border-pink-500/50 focus:border-pink-400 rounded-xl p-2.5 focus:outline-none text-xs text-pink-200 font-sans leading-relaxed transition-colors shadow-inner"
                              rows={2}
                              placeholder={t("Masukkan naskah kata-per-kata...", "Enter word-for-word script...")}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* COMPILED SHEET VIEW MODE */}
                  {storyboardViewMode === "sheet" && (
                    <div className="space-y-4">
                      {/* Sheet Header Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                        <div className="text-xs text-slate-300">
                          💡 <span className="font-bold text-slate-200">{t("Tips Sheet:", "Sheet Tips:")}</span> {t("Seret (drag & drop) kartu baris mana saja di bawah ini, atau gunakan tombol panah untuk memindah posisi adegan.", "Drag & drop any row card below, or use the arrow buttons to reorder scenes.")}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            window.print();
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-slate-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer select-none transition-all"
                        >
                          <Download className="w-4 h-4" />
                          <span>{t("Cetak / Ekspor PDF", "Print / Export PDF")}</span>
                        </button>
                      </div>

                      <div className="space-y-4">
                        {(generatedPlan.storyboardFrames || []).map((frame: any, idx: number) => (
                          <div
                            key={idx}
                            draggable
                            onDragStart={(e) => {
                              setDraggedFrameIdx(idx);
                              e.dataTransfer.effectAllowed = "move";
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              if (draggedFrameIdx === null || draggedFrameIdx === idx) return;
                              const frames = [...(generatedPlan.storyboardFrames || [])];
                              const [moved] = frames.splice(draggedFrameIdx, 1);
                              frames.splice(idx, 0, moved);
                              const updatedFrames = frames.map((f, i) => ({
                                ...f,
                                frameNumber: i + 1
                              }));
                              setGeneratedPlan({
                                ...generatedPlan,
                                storyboardFrames: updatedFrames
                              });
                              setDraggedFrameIdx(null);
                              if (onToast) onToast(t("Urutan adegan diperbarui!", "Scene order updated!"));
                            }}
                            onDragEnd={() => setDraggedFrameIdx(null)}
                            style={{ opacity: draggedFrameIdx === idx ? 0.4 : 1 }}
                            className={`p-4 rounded-2xl bg-slate-950 border transition-all flex flex-col md:flex-row gap-4 relative overflow-hidden group cursor-grab active:cursor-grabbing hover:border-purple-500/40 ${
                              draggedFrameIdx !== null ? "border-dashed border-purple-500/20" : "border-slate-800/80"
                            }`}
                          >
                            {/* Drag Indicator Handle */}
                            <div className="absolute top-4 right-4 text-slate-600 group-hover:text-purple-400 p-1 rounded hover:bg-slate-900 transition-colors hidden md:block" title={t("Seret untuk memindah posisi", "Drag to reorder")}>
                              <Layers className="w-4 h-4" />
                            </div>

                            {/* Left Col: Image & Mobile Up/Down Movers */}
                            <div className="w-full md:w-64 shrink-0 space-y-2">
                              <div className="aspect-video w-full rounded-xl bg-slate-900 overflow-hidden relative border border-slate-800 shadow-inner">
                                {frame.imageUrl || generatedPlan.generatedImageUrl ? (
                                  <img src={frame.imageUrl || generatedPlan.generatedImageUrl} alt={frame.title} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">Frame {frame.frameNumber}</div>
                                )}
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-slate-950/90 text-xs font-mono text-purple-300 font-bold border border-purple-500/30">
                                  #{frame.frameNumber}
                                </span>
                                {frame.timing && (
                                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-slate-950/90 text-[10px] font-mono text-amber-300 font-bold">
                                    {frame.timing}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 justify-center md:justify-start">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => {
                                    const frames = [...(generatedPlan.storyboardFrames || [])];
                                    const temp = frames[idx];
                                    frames[idx] = frames[idx - 1];
                                    frames[idx - 1] = temp;
                                    const updatedFrames = frames.map((f, i) => ({
                                      ...f,
                                      frameNumber: i + 1
                                    }));
                                    setGeneratedPlan({ ...generatedPlan, storyboardFrames: updatedFrames });
                                    if (onToast) onToast(t("Adegan digeser naik!", "Scene moved up!"));
                                  }}
                                  className="p-1 px-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-[10px] cursor-pointer flex items-center gap-1 font-mono transition-all"
                                >
                                  {t("▲ Naik", "▲ Up")}
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === (generatedPlan.storyboardFrames || []).length - 1}
                                  onClick={() => {
                                    const frames = [...(generatedPlan.storyboardFrames || [])];
                                    const temp = frames[idx];
                                    frames[idx] = frames[idx + 1];
                                    frames[idx + 1] = temp;
                                    const updatedFrames = frames.map((f, i) => ({
                                      ...f,
                                      frameNumber: i + 1
                                    }));
                                    setGeneratedPlan({ ...generatedPlan, storyboardFrames: updatedFrames });
                                    if (onToast) onToast(t("Adegan digeser turun!", "Scene moved down!"));
                                  }}
                                  className="p-1 px-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-[10px] cursor-pointer flex items-center gap-1 font-mono transition-all"
                                >
                                  {t("▼ Turun", "▼ Down")}
                                </button>
                              </div>
                            </div>

                            {/* Right Col: Details and Editing inside Sheet */}
                            <div className="flex-1 space-y-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-sm font-bold text-slate-100">{frame.title}</h4>
                                <span className="text-[10px] font-mono font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded-full">
                                  {frame.shotType}
                                </span>
                                {frame.cameraMovement && (
                                  <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">
                                    🎥 {frame.cameraMovement}
                                  </span>
                                )}
                              </div>

                              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-300 leading-relaxed">
                                <span className="font-mono text-[9px] text-slate-500 uppercase font-bold block mb-0.5">Visual Scene:</span>
                                {frame.description}
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {frame.onScreenText && (
                                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/15 flex items-start gap-2">
                                    <FileText className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                                    <div>
                                      <div className="text-[9px] font-mono text-amber-400 font-bold uppercase tracking-wider">{t("Teks di Layar:", "On-Screen Text:")}</div>
                                      <div className="text-xs font-bold text-amber-200">{frame.onScreenText}</div>
                                    </div>
                                  </div>
                                )}
                                {frame.audioSFX && (
                                  <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/15 flex items-start gap-2">
                                    <Music className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                                    <div>
                                      <div className="text-[9px] font-mono text-indigo-400 font-bold uppercase tracking-wider">Audio SFX:</div>
                                      <div className="text-xs text-indigo-200">{frame.audioSFX}</div>
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Script dialogue input inside sheet */}
                              <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <label className="text-[10px] font-bold text-pink-300 font-mono flex items-center gap-1">
                                    <Mic className="w-3.5 h-3.5 text-pink-400" />
                                    <span>{t("Dialog / Naskah Suara:", "Dialog / Voice Script:")}</span>
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => handlePlayAudio(frame.scriptLine || "")}
                                    className="text-[9px] px-1.5 py-0.5 rounded bg-pink-500/10 hover:bg-pink-500 text-pink-300 hover:text-slate-950 border border-pink-500/20 flex items-center gap-1 font-mono cursor-pointer transition-all"
                                  >
                                    <Volume2 className="w-2.5 h-2.5" />
                                    <span>{t("Dengar Dialog", "Listen to Dialog")}</span>
                                  </button>
                                </div>
                                <textarea
                                  value={frame.scriptLine}
                                  onChange={(e) => {
                                    const newPlan = { ...generatedPlan };
                                    if (newPlan.storyboardFrames) {
                                      newPlan.storyboardFrames[idx].scriptLine = e.target.value;
                                      setGeneratedPlan(newPlan);
                                    }
                                  }}
                                  className="w-full bg-slate-900/40 border border-slate-800 hover:border-pink-500/40 focus:border-pink-400 rounded-xl p-2.5 focus:outline-none text-xs text-pink-200 font-mono transition-colors"
                                  rows={2}
                                  placeholder={t("Tulis naskah dialog di sini...", "Write dialog script here...")}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SHORT VIDEO TIMELINE PLAYER RENDERER */}
              {outputType === "SHORT_VIDEO" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-300 pb-1 border-b border-slate-800">
                    <span className="font-bold flex items-center gap-1.5 text-purple-300">
                      <Film className="w-4 h-4 text-purple-400" />
                      {t("Pratinjau Video Pendek Iklan:", "Short Ad Video Preview:")}
                    </span>
                    <span className="text-[10px] text-purple-300 font-bold bg-purple-500/20 px-2.5 py-0.5 rounded-md border border-purple-500/30">
                      {generatedPlan.videoData?.duration || "15s"} • {generatedPlan.videoData?.fps || "60fps"}
                    </span>
                  </div>

                  {/* Video Player Screen */}
                  <div className="bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 p-3 relative flex flex-col items-center justify-center shadow-inner">
                    <div className={`w-full max-w-[240px] ${getAspectClass()} rounded-xl bg-slate-900 border border-purple-500/30 overflow-hidden relative shadow-2xl flex flex-col items-center justify-center`}>
                      {generatedPlan.videoData?.videoUrl ? (
                        <video
                          src={generatedPlan.videoData.videoUrl}
                          className="w-full h-full object-cover"
                          autoPlay
                          loop
                          muted
                          playsInline
                        />
                      ) : (
                        <img
                          src={generatedPlan.videoData?.previewImageUrl || generatedPlan.generatedImageUrl}
                          alt="Video Keyframe Preview"
                          className={`w-full h-full object-cover transition-transform duration-700 ease-out ${isPlayingVideo ? 'scale-110' : 'scale-100'}`}
                        />
                      )}

                      {/* Live Veo 3 Polling Indicator */}
                      {isPollingVeo && (
                        <div className="absolute top-10 left-1/2 -translate-x-1/2 z-20 bg-purple-950/90 border border-purple-400/50 text-purple-200 text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-lg backdrop-blur-md">
                          <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
                          <span className="font-mono whitespace-nowrap">{veoStatusText || t("Veo 3 Merender Video...", "Veo 3 Rendering Video...")}</span>
                        </div>
                      )}
                      
                      {/* Overlay Controls */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent flex flex-col items-center justify-between p-3 pointer-events-none">
                        <div className="w-full flex justify-between items-center text-[9px] font-mono text-white/90 bg-slate-900/80 px-2 py-1 rounded-md backdrop-blur-md border border-white/10">
                          <span>REC ● {generatedPlan.videoData?.engine?.includes('veo') || isPollingVeo ? 'VEO 3.1 PRO' : '00:15'}</span>
                          <span>1080p HD</span>
                        </div>
                        
                        {!generatedPlan.videoData?.videoUrl && (
                          <button
                            type="button"
                            onClick={() => setIsPlayingVideo(!isPlayingVideo)}
                            className="w-12 h-12 rounded-full bg-purple-500 hover:bg-purple-400 text-slate-950 flex items-center justify-center shadow-xl transition-transform hover:scale-110 cursor-pointer pointer-events-auto"
                          >
                            {isPlayingVideo ? <Pause className="w-6 h-6 fill-slate-950" /> : <Play className="w-6 h-6 fill-slate-950 ml-0.5" />}
                          </button>
                        )}
                        
                        {!generatedPlan.videoData?.videoUrl && (
                          <div className="w-full space-y-1">
                            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-purple-500 to-pink-400 transition-all duration-300" style={{ width: `${videoProgress}%` }}></div>
                            </div>
                            <div className="text-[9px] font-mono text-slate-300 text-center font-bold">
                              {isPlayingVideo ? t(`Memutar Timeline (${videoProgress}%)`, `Playing Timeline (${videoProgress}%)`) : t("Klik Play Untuk Pratinjau Alur Video", "Click Play to Preview Video Flow")}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-1 text-[10px] font-mono text-slate-400 pt-1">
                    <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                      <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                      Auto-Enhanced: 60fps Motion • Cinematic Lighting • HDR Grade
                    </span>
                    <span className="text-slate-500">{generatedPlan.videoData?.engine || "Veo 3.1 Pro"}</span>
                  </div>
                </div>
              )}

              {/* VOICE OVER AUDIO PLAYER RENDERER */}
              {outputType === "VOICE_OVER" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-300">
                    <span className="font-bold flex items-center gap-1.5 text-purple-300">
                      <Mic className="w-4 h-4 text-purple-400" />
                      {t("Hasil Generator Voice Over:", "Voice Over Generator Result:")}
                    </span>
                    <span className="text-[10px] text-slate-400">{t("Bahasa Indonesia", "English / Indonesian")}</span>
                  </div>

                  {/* Waveform Player Card */}
                  <div className="p-4 bg-slate-950 rounded-xl border border-purple-500/30 space-y-3 shadow-inner">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => handlePlayAudio(generatedPlan.audioData?.scriptText || generatedPlan.copywriting || "", generatedPlan.audioData?.audioUrl)}
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all cursor-pointer shadow-lg ${
                          isPlayingAudio
                            ? "bg-pink-500 text-slate-950 animate-pulse"
                            : "bg-purple-500 hover:bg-purple-400 text-slate-950"
                        }`}
                      >
                        {isPlayingAudio ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                      </button>

                      <div className="flex-1 space-y-1">
                        <div className="text-xs font-mono font-bold text-slate-200">
                          {generatedPlan.audioData?.voiceName || t("Indonesian Commercial Voice", "Commercial Voice")}
                        </div>
                        {/* Animated Sound Waveforms */}
                        <div className="flex items-center gap-1 h-6">
                          {[30, 60, 90, 40, 80, 100, 50, 70, 90, 40, 60, 30, 80, 50, 70].map((h, i) => (
                            <div
                              key={i}
                              className={`flex-1 rounded-full transition-all duration-300 ${
                                isPlayingAudio ? "bg-gradient-to-t from-purple-500 to-pink-400 animate-pulse" : "bg-slate-800"
                              }`}
                              style={{ height: isPlayingAudio ? `${Math.max(20, (h + (i * 10)) % 100)}%` : '30%' }}
                            ></div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 font-mono">
                        <span className="text-[10px] text-purple-300 font-bold bg-purple-500/20 px-2 py-0.5 rounded border border-purple-500/30">
                          {generatedPlan.audioData?.durationEstimate || "15s"}
                        </span>
                        <select
                          value={audioSpeed}
                          onChange={(e) => setAudioSpeed(parseFloat(e.target.value))}
                          className="bg-slate-900 border border-slate-800 text-[10px] text-slate-300 rounded px-1.5 py-0.5 cursor-pointer focus:outline-none font-mono"
                        >
                          <option value={1}>1.0x Speed</option>
                          <option value={1.25}>1.25x Speed</option>
                          <option value={1.5}>1.5x Speed</option>
                        </select>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-400 font-mono text-center pt-1 border-t border-slate-900">
                      {isPlayingAudio ? t("🔊 Sedang memutar suara voice over...", "🔊 Playing voice over audio...") : t("Klik tombol Play di atas untuk mendengarkan audio secara langsung", "Click the Play button above to listen directly")}
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">{t("Naskah Voice Over (Dapat diedit):", "Voice Over Script (Editable):")}</label>
                    <textarea
                      value={generatedPlan.audioData?.scriptText || generatedPlan.copywriting || ""}
                      onChange={e => {
                        const newPlan = { ...generatedPlan };
                        if (!newPlan.audioData) {
                          newPlan.audioData = {
                            scriptText: "",
                            voiceName: "Professional Female",
                            durationEstimate: "15s"
                          };
                        }
                        newPlan.audioData.scriptText = e.target.value;
                        setGeneratedPlan(newPlan);
                      }}
                      className="w-full bg-slate-950 border border-slate-800 hover:border-pink-500/50 focus:border-pink-400 rounded-lg p-2 focus:outline-none text-slate-300 transition-colors text-xs font-mono min-h-[100px]"
                    />
                  </div>
                </div>
              )}

              {/* COMPOSITING OUTPUT RENDERER */}
              {outputType === "COMPOSITING" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-300">
                    <span className="font-bold flex items-center gap-1.5 text-purple-300">
                      <Settings className="w-4 h-4 text-purple-400" />
                      {t("Hasil Compositing (Penggabungan Layer Aset):", "Compositing Result (Layer Asset Merge):")}
                    </span>
                    {generatedPlan.generatedImageUrl && (
                      <a
                        href={generatedPlan.generatedImageUrl}
                        download={`satsetify-composite-${Date.now()}.png`}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-purple-500 hover:text-slate-950 text-slate-200 text-[10px] transition-all flex items-center gap-1 cursor-pointer font-bold"
                      >
                        <Download className="w-3 h-3" />
                        <span>{t("Unduh Hasil Composite", "Download Composite Result")}</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center justify-center bg-slate-950 rounded-xl overflow-hidden border border-slate-800 p-2 relative group">
                    <div className={`w-full max-w-[260px] ${getAspectClass()} rounded-lg overflow-hidden relative shadow-lg bg-slate-900 border border-purple-500/30 flex items-center justify-center`}>
                      <img src={generatedPlan.generatedImageUrl} alt={t("Hasil Composite", "Composite Result")} className="w-full h-full object-cover" />
                    </div>
                  </div>

                  {/* Layer Breakdown Checklist */}
                  {generatedPlan.compositingData?.layers && (
                    <div className="p-3 bg-slate-950 rounded-xl border border-purple-500/30 space-y-1.5">
                      <div className="text-[11px] font-mono font-bold text-purple-300">{t("Struktur Layer Yang Digabungkan:", "Merged Layer Structure:")}</div>
                      <div className="grid grid-cols-1 gap-1">
                        {generatedPlan.compositingData.layers.map((layer: string, i: number) => (
                          <div key={i} className="flex items-center gap-2 text-[10px] font-mono text-slate-300 bg-slate-900/80 p-1.5 rounded border border-slate-800">
                            <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>{layer}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Master Prompt Output */}
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-purple-300 font-bold">{t("Formula Prompt Siap Pakai:", "Ready-to-Use Prompt Formula:")}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedPlan.masterPrompt);
                      setCopiedPrompt(true);
                      setTimeout(() => setCopiedPrompt(false), 2000);
                    }}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-purple-500 hover:text-slate-950 text-slate-300 text-[10px] transition-all flex items-center gap-1 cursor-pointer font-bold"
                  >
                    {copiedPrompt ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedPrompt ? t("Disalin!", "Copied!") : t("Salin Prompt", "Copy Prompt")}</span>
                  </button>
                </div>
                <div className="p-3 bg-slate-950 rounded-xl border border-purple-500/30 text-[11px] font-mono text-purple-200 whitespace-pre-wrap leading-relaxed max-h-[140px] overflow-y-auto shadow-inner">
                  {generatedPlan.masterPrompt}
                </div>
              </div>

              {/* Copywriting / Caption Output */}
              {outputType === "COPYWRITING" && generatedPlan.copywriting && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-pink-300 font-bold">{t("Naskah & Caption Sosmed:", "Social Media Script & Caption:")}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedPlan.copywriting || "");
                        setCopiedCaption(true);
                        setTimeout(() => setCopiedCaption(false), 2000);
                      }}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-pink-500 hover:text-slate-950 text-slate-300 text-[10px] transition-all flex items-center gap-1 cursor-pointer font-bold"
                    >
                      {copiedCaption ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedCaption ? t("Disalin!", "Copied!") : t("Salin Caption", "Copy Caption")}</span>
                    </button>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-pink-500/30 text-[11px] font-mono text-pink-200 whitespace-pre-wrap leading-relaxed max-h-[120px] overflow-y-auto shadow-inner">
                    {generatedPlan.copywriting}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 border-t border-slate-800 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onSaveSolution) {
                      onSaveSolution(t(
                        `HASIL CREATOR LAB SET (${outputType}):\n${generatedPlan.masterPrompt}\n\nNASKAH / CAPTION:\n${generatedPlan.copywriting || ""}`,
                        `CREATOR LAB SET RESULT (${outputType}):\n${generatedPlan.masterPrompt}\n\nSCRIPT / CAPTION:\n${generatedPlan.copywriting || ""}`
                      ));
                    }
                    if (onToast) onToast(t("Hasil generasi berhasil disimpan!", "Generated result saved successfully!"));
                  }}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5 text-pink-400" />
                  <span>{t("Simpan Ke Koleksi", "Save to Collection")}</span>
                </button>
              </div>
            </div>
          )}

          {/* ADSENSE MONETIZATION SLOT */}
          <div className="mt-8 pt-6 border-t border-slate-800/60">
            <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest text-center mb-3">Sponsored Content</p>
            <AdSenseSlot slotId="auto-ads-footer" />
          </div>
        </div>
      </div>
      )}

      {/* LIGHTBOX IMAGE ZOOM MODAL */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in" onClick={() => setLightboxImage(null)}>
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border border-purple-500/40 bg-slate-900 shadow-2xl p-2" onClick={e => e.stopPropagation()}>
            <img src={lightboxImage} alt="Visual Enlarge" className="w-full h-full max-h-[85vh] object-contain rounded-xl" />
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-950/80 hover:bg-purple-600 text-white transition-all cursor-pointer border border-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
