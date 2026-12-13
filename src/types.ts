export type PaymentMethod = "SAWERIA" | "FREE_TRIAL" | "FREE_TRIAL_9M" | "SUPPORT_TRIAL" | "INSTAGRAM_TRIAL" | "GOOGLE_LOGIN_TRIAL" | "EMAIL_TRIAL" | "TRIAL_ACCOUNT" | "INTERNAL_ADMIN" | "QRIS" | "VA_BCA" | "GOPAY" | "OVO";

export type CheckoutStep = "LANDING" | "CHECKOUT" | "PROCESSING" | "SUCCESS";

export interface TransactionInfo {
  id: string;
  name: string;
  email: string;
  paymentMethod: PaymentMethod;
  amount: number;
  status: "PENDING" | "PAID" | "FAILED" | "COMPLETED";
  createdAt?: string;
  date?: string;
  expiresAt?: string;
  durationSeconds?: number;
  isSingleUse?: boolean;
  instagramUsername?: string;
  saweriaCode?: string;
  userId?: string;
}

export interface SatSetifyTemplate {
  id: string;
  name: string;
  icon: string;
  description: string;
  samplePrompt: string;
  promptPlaceholder: string;
  systemContext: string;
}

export type AccessTab = "OVERVIEW" | "DASHBOARD" | "PROMPTS" | "WORKFLOWS" | "PLAYGROUND" | "RESOURCES" | "BG_REMOVER";

export interface FAQItem {
  question: string;
  answer: string;
}

export interface Testimonial {
  name: string;
  role: string;
  avatarUrl: string;
  quote: string;
  rating: number;
}

export interface UserLearningProfile {
  userId: string;
  userEmail?: string;
  userName?: string;
  preferredTone: string;
  topicsLearned: string[];
  keyFacts: string[];
  goals: string[];
  customNotes: string;
  isLearningEnabled: boolean;
  totalInteractions: number;
  lastLearnedAt: string;
}
