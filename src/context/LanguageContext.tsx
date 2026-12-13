import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type AppLanguage = "id" | "en";

interface LanguageContextType {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
  t: (idText: string, enText: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANG_STORAGE_KEY = "satsetify_lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (saved === "en" || saved === "id") return saved;
      } catch (e) {}
    }
    return "id";
  });

  const setLang = (newLang: AppLanguage) => {
    setLangState(newLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, newLang);
    } catch (e) {}
  };

  const toggleLang = () => {
    setLang(lang === "id" ? "en" : "id");
  };

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      const descContent =
        lang === "en"
          ? "Clearer heart, calmer mind, back to sat-set productivity. SatSetify — Your Essentials."
          : "Hati lebih jernih, pikiran tenang, kerjaan sat-set kembali. SatSetify — Your Essentials.";
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute("content", descContent);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute("content", descContent);
      const twDesc = document.querySelector('meta[name="twitter:description"]');
      if (twDesc) twDesc.setAttribute("content", descContent);
    }
  }, [lang]);

  const t = (idText: string, enText: string) => (lang === "en" ? enText : idText);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: "id" as AppLanguage,
      setLang: () => {},
      toggleLang: () => {},
      t: (idText: string, _enText: string) => idText,
    };
  }
  return ctx;
}

export function LanguageSwitcher({
  theme = "dark",
  compact = false,
  idButtonPaddingClass = "py-1",
  enButtonPaddingClass = "py-1",
}: {
  theme?: "light" | "dark";
  compact?: boolean;
  idButtonPaddingClass?: string;
  enButtonPaddingClass?: string;
}) {
  const { lang, setLang } = useLanguage();
  const isLight = theme === "light";

  return (
    <div
      className={`inline-flex items-center p-0.5 rounded-full border font-mono font-bold transition-all no-invert shrink-0 ${
        isLight
          ? "bg-slate-100/90 border-slate-300/80 text-slate-600 shadow-xs"
          : "bg-slate-900/80 border-slate-700/80 text-slate-400 shadow-sm"
      } ${compact ? "text-[10px]" : "text-[10.5px] sm:text-xs"}`}
      role="group"
      aria-label="Language Switcher"
    >
      <button
        type="button"
        onClick={() => setLang("id")}
        className={`px-2 ${idButtonPaddingClass} rounded-full transition-all cursor-pointer leading-none ${
          lang === "id"
            ? "bg-emerald-500 text-slate-950 shadow-xs font-black"
            : isLight
            ? "hover:text-slate-900"
            : "hover:text-slate-200"
        }`}
        title="Bahasa Indonesia"
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`px-2 ${enButtonPaddingClass} rounded-full transition-all cursor-pointer leading-none ${
          lang === "en"
            ? "bg-emerald-500 text-slate-950 shadow-xs font-black"
            : isLight
            ? "hover:text-slate-900"
            : "hover:text-slate-200"
        }`}
        title="English Version"
      >
        EN
      </button>
    </div>
  );
}
