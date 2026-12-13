import { auth, db } from "./firebase";
import { doc, setDoc, updateDoc, getDoc } from "firebase/firestore";
import { TransactionInfo } from "../types";

const ALLOWED_PAYMENT_METHODS = new Set([
  "SAWERIA",
  "TRIAL_ACCOUNT",
  "INSTAGRAM_TRIAL",
  "SUPPORT_TRIAL",
  "INTERNAL_ADMIN",
  "EMAIL_TRIAL",
  "FREE_TRIAL",
  "FREE_TRIAL_9M",
  "GOOGLE_LOGIN_TRIAL",
  "QRIS",
  "VA_BCA",
  "GOPAY",
  "OVO",
]);

/**
 * Saves or updates a successful transaction record in Firestore when Firebase Auth is active.
 * SSTF-only sessions without Firebase Auth safely persist via the backend API and localStorage.
 */
export async function saveTransactionToDatabase(
  tx: TransactionInfo,
  userId?: string
): Promise<boolean> {
  if (!tx || !tx.id) return false;

  const activeUid = auth.currentUser?.uid;
  if (!activeUid) {
    // Non-Firebase SSTF sessions persist via backend API & localStorage
    return false;
  }

  const effectiveUid = userId && userId === activeUid ? userId : activeUid;
  const safeTxId = tx.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128);
  if (!safeTxId) return false;

  try {
    const txDocRef = doc(db, "transactions", safeTxId);
    const existingSnap = await getDoc(txDocRef);
    const now = new Date().toISOString();

    const paymentMethod = ALLOWED_PAYMENT_METHODS.has(tx.paymentMethod || "")
      ? (tx.paymentMethod as string)
      : "SAWERIA";
    const numericAmount =
      typeof tx.amount === "number" && Number.isFinite(tx.amount) && tx.amount >= 0
        ? tx.amount
        : 0;
    const durationSeconds =
      typeof tx.durationSeconds === "number" &&
      Number.isFinite(tx.durationSeconds) &&
      tx.durationSeconds >= 0
        ? Math.floor(tx.durationSeconds)
        : 0;

    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      if (existingData.userId && existingData.userId !== effectiveUid) {
        return false;
      }

      await updateDoc(txDocRef, {
        name: (tx.name || "Pengguna SatSetify").slice(0, 128),
        email: (tx.email || auth.currentUser?.email || "user@satsetify.com").slice(0, 256),
        status: "PAID",
        durationSeconds,
        expiresAt: (tx.expiresAt || "").slice(0, 64),
        unlockedAt: (existingData.unlockedAt || now).slice(0, 64),
        lastAccessedAt: now,
      });
      return true;
    }

    const payload = {
      id: safeTxId,
      userId: effectiveUid,
      name: (tx.name || "Pengguna SatSetify").slice(0, 128),
      email: (tx.email || auth.currentUser?.email || "user@satsetify.com").slice(0, 256),
      paymentMethod,
      amount: numericAmount,
      status: "PAID",
      createdAt: (tx.createdAt || now).slice(0, 64),
      saweriaCode: (tx.saweriaCode || "").slice(0, 128),
      durationSeconds,
      expiresAt: (tx.expiresAt || "").slice(0, 64),
      unlockedAt: now,
      lastAccessedAt: now,
    };

    await setDoc(txDocRef, payload);
    return true;
  } catch (err) {
    console.warn("Firestore sync warning (local session active):", err);
    return false;
  }
}
