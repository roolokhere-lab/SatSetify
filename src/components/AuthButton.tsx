import React from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { LogIn, LogOut, User as UserIcon } from "lucide-react";

export default function AuthButton() {
  const { user, signInWithGoogle, logout, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="h-8 w-24 bg-slate-800 animate-pulse rounded-full"></div>
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full text-xs text-slate-200">
        {user.photoURL ? (
          <img src={user.photoURL} alt={user.displayName || "User"} className="w-5 h-5 rounded-full" />
        ) : (
          <UserIcon className="w-4 h-4 text-emerald-400" />
        )}
        <span className="font-mono text-slate-300 max-w-[120px] truncate">{user.displayName || user.email}</span>
        <button
          onClick={logout}
          title={t("Keluar", "Sign Out")}
          className="ml-1 text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={signInWithGoogle}
      className="flex items-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-mono text-xs px-3.5 py-1.5 rounded-full transition-all cursor-pointer font-bold"
    >
      <LogIn className="w-3.5 h-3.5" />
      <span>{t("Masuk Google", "Sign in with Google")}</span>
    </button>
  );
}
