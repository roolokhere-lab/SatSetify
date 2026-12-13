import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { UserLearningProfile } from "../types";
import type { AppLanguage } from "../context/LanguageContext";

const STORAGE_PREFIX = "satsetify_user_memory_";

function serializeBoundedStringArray(items: string[] | undefined, maxBytes: number): string {
  const list = Array.isArray(items) ? items.filter((item) => typeof item === "string") : [];
  let trimmed = [...list];
  let encoded = JSON.stringify(trimmed);
  while (encoded.length > maxBytes && trimmed.length > 0) {
    trimmed = trimmed.slice(1);
    encoded = JSON.stringify(trimmed);
  }
  return encoded.length <= maxBytes ? encoded : "[]";
}

export function getDefaultUserLearningProfile(
  userId: string,
  userEmail?: string,
  userName?: string
): UserLearningProfile {
  return {
    userId: userId || "guest_user",
    userEmail: userEmail || "",
    userName: userName || "Sobat SatSet",
    preferredTone: "Hangat & Empatik",
    topicsLearned: [],
    keyFacts: [],
    goals: [],
    customNotes: "",
    isLearningEnabled: true,
    totalInteractions: 0,
    lastLearnedAt: new Date().toISOString(),
  };
}

/**
 * Get user learning profile from local cache and Firestore (when Firebase Auth is active)
 */
export async function getUserLearningProfile(
  userId: string,
  userEmail?: string,
  userName?: string
): Promise<UserLearningProfile> {
  const safeId = (userId || userEmail || "guest_user").replace(/[^a-zA-Z0-9_-]/g, "_");
  const cacheKey = `${STORAGE_PREFIX}${safeId}`;

  let profile: UserLearningProfile = getDefaultUserLearningProfile(userId, userEmail, userName);

  // 1. Try local cache
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      profile = {
        ...profile,
        ...parsed,
        userName: userName || parsed.userName || profile.userName,
        userEmail: userEmail || parsed.userEmail || profile.userEmail,
      };
    }
  } catch (e) {
    console.warn("Local memory cache read warning:", e);
  }

  // 2. Sync from Firestore only when Firebase-authenticated as the matching owner
  const activeAuthUid = auth.currentUser?.uid;
  if (activeAuthUid) {
    try {
      const memoryDocRef = doc(db, "users", activeAuthUid, "memory", "profile");
      const memorySnap = await getDoc(memoryDocRef);
      if (memorySnap.exists()) {
        const firestoreData = memorySnap.data() as Partial<UserLearningProfile>;
        profile = {
          ...profile,
          ...firestoreData,
          topicsLearned: Array.isArray(firestoreData.topicsLearned)
            ? firestoreData.topicsLearned
            : typeof (firestoreData as any).topicsLearned === "string"
            ? JSON.parse((firestoreData as any).topicsLearned || "[]")
            : profile.topicsLearned,
          keyFacts: Array.isArray(firestoreData.keyFacts)
            ? firestoreData.keyFacts
            : typeof (firestoreData as any).keyFacts === "string"
            ? JSON.parse((firestoreData as any).keyFacts || "[]")
            : profile.keyFacts,
          goals: Array.isArray(firestoreData.goals)
            ? firestoreData.goals
            : typeof (firestoreData as any).goals === "string"
            ? JSON.parse((firestoreData as any).goals || "[]")
            : profile.goals,
        };
        localStorage.setItem(cacheKey, JSON.stringify(profile));
      }
    } catch (e) {
      console.debug("Firestore memory sync info (using local session):", e);
    }
  }

  return profile;
}

/**
 * Save user learning profile to local cache and Firestore (when Firebase Auth is active)
 */
export async function saveUserLearningProfile(
  profile: UserLearningProfile,
  authUserId?: string
): Promise<void> {
  const safeId = (profile.userId || profile.userEmail || authUserId || "guest_user").replace(
    /[^a-zA-Z0-9_-]/g,
    "_"
  );
  const cacheKey = `${STORAGE_PREFIX}${safeId}`;

  const updatedProfile: UserLearningProfile = {
    ...profile,
    lastLearnedAt: new Date().toISOString(),
  };

  // 1. Save to local storage
  try {
    localStorage.setItem(cacheKey, JSON.stringify(updatedProfile));
  } catch (e) {
    console.warn("Local memory cache write warning:", e);
  }

  // 2. Save to Firestore only when signed in with Firebase Auth
  const activeAuthUid = auth.currentUser?.uid;
  if (activeAuthUid) {
    try {
      const memoryDocRef = doc(db, "users", activeAuthUid, "memory", "profile");
      await setDoc(
        memoryDocRef,
        {
          userId: activeAuthUid,
          userName: (updatedProfile.userName || "").slice(0, 128),
          userEmail: (updatedProfile.userEmail || "").slice(0, 256),
          preferredTone: (updatedProfile.preferredTone || "Hangat & Empatik").slice(0, 128),
          topicsLearned: serializeBoundedStringArray(updatedProfile.topicsLearned, 2000),
          keyFacts: serializeBoundedStringArray(updatedProfile.keyFacts, 3000),
          goals: serializeBoundedStringArray(updatedProfile.goals, 2000),
          customNotes: (updatedProfile.customNotes || "").slice(0, 2000),
          isLearningEnabled: updatedProfile.isLearningEnabled !== false,
          totalInteractions: Math.max(0, Number(updatedProfile.totalInteractions || 0)),
          lastLearnedAt: updatedProfile.lastLearnedAt.slice(0, 64),
        },
        { merge: true }
      );
    } catch (e) {
      console.debug("Firestore memory save info (using local session):", e);
    }
  }
}

/**
 * Reset memory to clean slate
 */
export async function resetUserLearningProfile(
  userId: string,
  userEmail?: string,
  userName?: string
): Promise<UserLearningProfile> {
  const resetProfile = getDefaultUserLearningProfile(userId, userEmail, userName);
  await saveUserLearningProfile(resetProfile, userId);
  return resetProfile;
}

/**
 * Call backend AI to extract insights and update user learning profile
 */
export async function learnNewInsightsFromMessages(
  currentProfile: UserLearningProfile,
  messages: Array<{ sender: string; text: string }>,
  authUserId?: string,
  lang: AppLanguage = "id"
): Promise<{
  updatedProfile: UserLearningProfile;
  hasNewInsights: boolean;
  newInsightsSummary: string;
}> {
  if (!currentProfile.isLearningEnabled) {
    return {
      updatedProfile: currentProfile,
      hasNewInsights: false,
      newInsightsSummary: lang === "en" ? "Learning is disabled." : "Learning dinonaktifkan.",
    };
  }

  const userMessages = messages.filter((m) => m.sender === "user" && m.text.trim().length > 5);
  if (userMessages.length === 0) {
    return {
      updatedProfile: currentProfile,
      hasNewInsights: false,
      newInsightsSummary: "",
    };
  }

  try {
    const res = await fetch("/api/satsetify/memory/learn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentProfile,
        chatHistory: messages.slice(-10),
        lang,
      }),
    });

    if (!res.ok) {
      throw new Error(`Server returned status ${res.status}`);
    }

    const data = await res.json();
    if (data && data.success && data.learnedProfile) {
      const mergedProfile: UserLearningProfile = {
        ...currentProfile,
        ...data.learnedProfile,
        totalInteractions: (currentProfile.totalInteractions || 0) + 1,
        lastLearnedAt: new Date().toISOString(),
      };

      await saveUserLearningProfile(mergedProfile, authUserId || currentProfile.userId);

      return {
        updatedProfile: mergedProfile,
        hasNewInsights: Boolean(data.hasNewInsights),
        newInsightsSummary:
          data.summary ||
          (lang === "en" ? "New insights successfully remembered." : "Wawasan baru berhasil diingat."),
      };
    }
  } catch (error) {
    console.warn("AI learning extraction warning:", error);
  }

  const fallbackProfile = {
    ...currentProfile,
    totalInteractions: (currentProfile.totalInteractions || 0) + 1,
    lastLearnedAt: new Date().toISOString(),
  };
  await saveUserLearningProfile(fallbackProfile, authUserId);
  return {
    updatedProfile: fallbackProfile,
    hasNewInsights: false,
    newInsightsSummary: "",
  };
}
