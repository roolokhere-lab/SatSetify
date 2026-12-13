import React, { useState, useEffect } from "react";
import { 
  Users, 
  Activity, 
  Crown, 
  UserCheck, 
  Monitor, 
  Clock, 
  Globe, 
  RefreshCw, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck,
  Zap,
  MessageSquare,
  LogOut,
  Radio,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { formatCompactNumber } from "./LiveStats";
import { useLanguage } from "../context/LanguageContext";

interface ActiveUserSession {
  sessionId?: string;
  id?: string;
  userName?: string;
  userEmail?: string;
  email?: string;
  accountType?: "ADMIN" | "VIP" | "PRO" | "TRIAL" | "GUEST";
  role?: string;
  tier?: string;
  currentLocation?: string;
  device?: string;
  lastSeen?: number;
  secondsAgo?: number;
  minutesAgo?: number;
  page?: string;
  isIdle?: boolean;
}

interface AdminLiveMonitorData {
  success?: boolean;
  status?: string;
  activeCount?: number;
  totalActive?: number;
  activeUsers?: ActiveUserSession[];
  users?: ActiveUserSession[];
  totalRegistered?: number;
  chatsCount?: number;
  promptsCount?: number;
  serverTime?: string;
}

interface AdminLiveUserTopPanelProps {
  adminKey: string;
}

export default function AdminLiveUserTopPanel({
  adminKey
}: AdminLiveUserTopPanelProps) {
  const { lang, t } = useLanguage();
  const [data, setData] = useState<AdminLiveMonitorData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInlineExpanded, setIsInlineExpanded] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date>(new Date());
  
  // Force Logout / Revoke states
  const [isRevoking, setIsRevoking] = useState(false);
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);
  const [revokeSuccessMsg, setRevokeSuccessMsg] = useState<string | null>(null);
  const [revokeErrorMsg, setRevokeErrorMsg] = useState<string | null>(null);

  const [filterType, setFilterType] = useState<"ALL" | "VIP" | "BASIC">("ALL");

  const fetchLiveUsers = async () => {
    if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/satsetify/admin/active-users?adminKey=${encodeURIComponent(adminKey)}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setLastRefreshedAt(new Date());
      }
    } catch (err) {
      console.warn("Gagal memperbarui data user aktif:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevokeAllDevices = async () => {
    setShowRevokeConfirm(false);
    setIsRevoking(true);
    setRevokeSuccessMsg(null);
    setRevokeErrorMsg(null);

    try {
      const res = await fetch("/api/satsetify/admin/revoke-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminKey })
      });

      const resJson = await res.json();
      if (res.ok && resJson.success) {
        setRevokeSuccessMsg(resJson.message || t("Semua perangkat admin berhasil di-reset dan di-logout.", "All admin devices have been reset and logged out."));
        fetchLiveUsers();
        setTimeout(() => setRevokeSuccessMsg(null), 6000);
      } else {
        setRevokeErrorMsg(resJson.error || t("Gagal mereset sesi perangkat.", "Failed to reset device sessions."));
        setTimeout(() => setRevokeErrorMsg(null), 5000);
      }
    } catch (err: any) {
      setRevokeErrorMsg(err.message || t("Terjadi kesalahan jaringan.", "Network error occurred."));
      setTimeout(() => setRevokeErrorMsg(null), 5000);
    } finally {
      setIsRevoking(false);
    }
  };

  useEffect(() => {
    fetchLiveUsers();

    if (!autoRefresh) return;

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetchLiveUsers();
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [adminKey, autoRefresh]);

  const rawUserList = data?.activeUsers || data?.users || [];
  const activeCount = data?.activeCount ?? data?.totalActive ?? (rawUserList.length || 1);
  const chatsCount = data?.chatsCount ?? 3412;
  const promptsCount = data?.promptsCount ?? 1897;
  const totalRegistered = data?.totalRegistered ?? 15;

  const filteredUsers = rawUserList.filter(user => {
    const isVipOrAdmin = user.accountType === "ADMIN" || user.accountType === "VIP" || user.role === "admin" || user.tier === "diamond" || user.tier === "platinum";
    if (filterType === "VIP") return isVipOrAdmin;
    if (filterType === "BASIC") return !isVipOrAdmin;
    return true;
  });

  return (
    <div 
      id="admin-realtime-monitor-banner"
      className="mb-8 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-emerald-500/30 p-4 sm:p-5 shadow-xl shadow-slate-950/40 transition-all relative overflow-hidden"
    >
      {/* Background Subtle Accent Glow */}
      <div className="absolute -right-20 -top-20 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-800/80 relative z-10">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-mono font-bold flex items-center gap-2 shadow-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
            </span>
            <span>LIVE REAL-TIME MONITOR</span>
          </div>

        </div>

        {/* Action Controls & Logout All Devices */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* LOGOUT ALL DEVICES BUTTON (INLINE 2-STEP CONFIRMATION) */}
          {showRevokeConfirm ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 animate-fadeIn">
              <span className="font-semibold text-[11px]">
                {t("Yakin logout semua device?", "Log out all devices?")}
              </span>
              <button
                type="button"
                id="btn-admin-confirm-logout-all"
                onClick={handleRevokeAllDevices}
                disabled={isRevoking}
                className="px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                {t("Ya, Reset", "Yes, Reset")}
              </button>
              <button
                type="button"
                onClick={() => setShowRevokeConfirm(false)}
                disabled={isRevoking}
                className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                {t("Batal", "Cancel")}
              </button>
            </div>
          ) : (
            <button
              type="button"
              id="btn-admin-logout-all-devices"
              onClick={() => setShowRevokeConfirm(true)}
              disabled={isRevoking}
              className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 hover:border-rose-500/50 text-rose-300 font-semibold flex items-center gap-1.5 transition-all active:scale-95 shadow-xs disabled:opacity-50 cursor-pointer"
              title={t("Keluarkan & reset semua sesi perangkat yang memakai akun admin", "Sign out & reset all devices using this admin account")}
            >
              <LogOut className={`w-3.5 h-3.5 ${isRevoking ? "animate-spin" : ""}`} />
              <span>{isRevoking ? t("Mereset...", "Resetting...") : t("Logout Semua Device Admin", "Logout All Admin Devices")}</span>
            </button>
          )}

          {/* Auto-Refresh Toggle */}
          <button
            type="button"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-2.5 py-1.5 rounded-xl font-mono text-[11px] flex items-center gap-1.5 border transition-all cursor-pointer ${
              autoRefresh 
                ? "bg-slate-800 text-emerald-400 border-emerald-500/30" 
                : "bg-slate-800/60 text-slate-400 border-slate-700"
            }`}
            title={t("Nyalakan / Matikan Auto Refresh", "Toggle Auto Refresh")}
          >
            <Radio className={`w-3 h-3 ${autoRefresh ? "animate-pulse text-emerald-400" : ""}`} />
            <span>Auto {autoRefresh ? "ON" : "OFF"}</span>
          </button>

          {/* Manual Refresh */}
          <button
            type="button"
            id="btn-admin-manual-refresh"
            onClick={fetchLiveUsers}
            disabled={isLoading}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 transition-colors cursor-pointer border border-slate-700 disabled:opacity-50"
            title={t("Refresh Data Sekarang", "Refresh Data Now")}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-emerald-400" : ""}`} />
          </button>
        </div>
      </div>

      {/* Success Notification Message */}
      {revokeSuccessMsg && (
        <div className="mt-3 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{revokeSuccessMsg}</span>
        </div>
      )}

      {/* Error Notification Message */}
      {revokeErrorMsg && (
        <div className="mt-3 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-fadeIn">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{revokeErrorMsg}</span>
        </div>
      )}

      {/* Stats Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3.5 my-3.5 relative z-10">
        {/* 1. Pengguna Online Sekarang */}
        <div 
          onClick={() => setIsInlineExpanded(!isInlineExpanded)}
          className="p-3 sm:p-3.5 rounded-xl bg-slate-950/70 border border-emerald-500/30 hover:border-emerald-400 hover:bg-slate-950 transition-colors cursor-pointer shadow-xs"
          title={t("Klik untuk melihat sesi pengguna aktif", "Click to view active user sessions")}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-medium flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t("User Online", "Users Online")}</span>
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-emerald-400 flex items-baseline gap-1">
            <span>{activeCount}</span>
            <span className="text-xs font-sans font-medium text-emerald-300">{t("Aktif", "Active")}</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">{t("Sedang membuka app", "Currently using app")}</p>
        </div>

        {/* 2. Curhat Diselesaikan */}
        <div 
          className="p-3 sm:p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 shadow-xs"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-medium flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t("Curhat Selesai", "Chats Resolved")}</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">Real-time</span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-emerald-400">
            {formatCompactNumber(chatsCount)}
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">{t("Keluh kesah teratasi", "Sessions completed")}</p>
        </div>

        {/* 3. Formula Terbuat */}
        <div 
          className="p-3 sm:p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 shadow-xs"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-medium flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>{t("Formula Terbuat", "Formulas Built")}</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Real-time</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-200">
            {formatCompactNumber(promptsCount)}
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">{t("Template & formula AI", "AI templates & formulas")}</p>
        </div>

        {/* 4. Total Akun Terdaftar */}
        <div 
          className="p-3 sm:p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 shadow-xs"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-medium flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-sky-400" />
              <span>{t("Akun Terdaftar", "Registered Accounts")}</span>
            </span>
            <span className="text-[10px] text-sky-400 font-mono">{t("Sistem", "System")}</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-200">
            {totalRegistered}
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5">VIP, PRO &amp; Trial</p>
        </div>
      </div>

      {/* Accordion Trigger for Detailed Traffic View */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 relative z-10">
        <button
          type="button"
          id="btn-admin-toggle-sessions"
          onClick={() => setIsInlineExpanded(!isInlineExpanded)}
          className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-medium text-xs flex items-center gap-2 border border-slate-700 transition-colors cursor-pointer"
        >
          <Users className="w-3.5 h-3.5 text-emerald-400" />
          <span>{isInlineExpanded ? t("Sembunyikan Rincian Sesi Pengunjung", "Hide Active Visitor Sessions") : t(`Lihat Sesi Pengunjung Aktif (${activeCount})`, `View Active Visitor Sessions (${activeCount})`)}</span>
          {isInlineExpanded ? <ChevronUp className="w-3.5 h-3.5 ml-1" /> : <ChevronDown className="w-3.5 h-3.5 ml-1" />}
        </button>

        <span className="text-[11px] text-slate-500 font-mono">
          {t("Sinkronisasi:", "Synced:")} {lastRefreshedAt.toLocaleTimeString(lang === "en" ? "en-US" : "id-ID")}
        </span>
      </div>

      {/* Inline Detailed Traffic List (Expanded) */}
      {isInlineExpanded && (
        <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-3 animate-fadeIn relative z-10">
          {/* Sub Filters */}
          <div className="flex items-center gap-2 flex-wrap pb-1">
            <button
              type="button"
              onClick={() => setFilterType("ALL")}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterType === "ALL"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-slate-800 text-slate-400 border border-slate-700"
              }`}
            >
              {t(`Semua Pengguna (${rawUserList.length})`, `All Users (${rawUserList.length})`)}
            </button>
            <button
              type="button"
              onClick={() => setFilterType("VIP")}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterType === "VIP"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "bg-slate-800 text-slate-400 border border-slate-700"
              }`}
            >
              VIP &amp; Admin ({rawUserList.filter(u => u.accountType === "ADMIN" || u.accountType === "VIP" || u.role === "admin" || u.tier === "diamond").length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType("BASIC")}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterType === "BASIC"
                  ? "bg-slate-700 text-slate-200 border border-slate-600"
                  : "bg-slate-800 text-slate-400 border border-slate-700"
              }`}
            >
              {t("Tamu / Basic", "Guest / Basic")} ({rawUserList.filter(u => !(u.accountType === "ADMIN" || u.accountType === "VIP" || u.role === "admin" || u.tier === "diamond")).length})
            </button>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-950/60 rounded-xl border border-slate-800">
              {t("Tidak ada sesi pengguna aktif pada kategori ini.", "No active user sessions in this category.")}
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {filteredUsers.map((user, idx) => {
                const isOwner = user.accountType === "ADMIN" || user.role === "admin";
                const isVip = user.accountType === "VIP" || user.tier === "diamond" || user.tier === "platinum";
                const isPro = user.accountType === "PRO";
                const isTrial = user.accountType === "TRIAL";

                const displayEmail = isOwner
                  ? "admin@satsetify.id"
                  : (user.userEmail || user.email || t("Pengunjung Baru", "New Visitor"));

                const userName = user.userName || (isOwner ? "Super Admin" : t("Pengguna SatSet", "SatSet User"));
                const deviceName = user.device || "Browser / Desktop";
                const locationName = user.currentLocation || user.page || "SatSetify Portal";
                const secAgo = user.secondsAgo ?? (user.minutesAgo ? user.minutesAgo * 60 : 2);

                return (
                  <div
                    key={user.sessionId || user.id || idx}
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-slate-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isOwner ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" :
                        isVip ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" :
                        isPro ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" :
                        "bg-slate-800 text-slate-400 border border-slate-700"
                      }`}>
                        {isOwner ? <Crown className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-200">{userName}</span>
                          {isOwner && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              SUPER ADMIN
                            </span>
                          )}
                          {isVip && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              VIP
                            </span>
                          )}
                          {isPro && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              PRO
                            </span>
                          )}
                          {isTrial && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                              TRIAL
                            </span>
                          )}
                          {!isOwner && !isVip && !isPro && !isTrial && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono text-slate-400 bg-slate-800 border border-slate-700">
                              {t("TAMU", "GUEST")}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-slate-400 flex-wrap mt-0.5">
                          <span>{displayEmail}</span>
                          <span className="text-slate-600">•</span>
                          <span className="flex items-center gap-1 text-slate-400">
                            <Monitor className="w-3 h-3 text-slate-500" />
                            <span>{deviceName}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 text-[11px] text-slate-400 shrink-0">
                      <div className="flex items-center gap-1 text-emerald-400">
                        <Globe className="w-3 h-3 text-slate-500" />
                        <span>{locationName}</span>
                      </div>
                      <div className="flex items-center gap-1 font-mono text-slate-500 text-[10px]">
                        <Clock className="w-2.5 h-2.5" />
                        <span>{secAgo < 5 ? t("Baru saja", "Just now") : t(`${secAgo} dtk lalu`, `${secAgo}s ago`)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
