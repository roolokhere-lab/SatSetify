use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Transaction {
    pub id: String,
    pub name: String,
    pub email: String,
    pub payment_method: String,
    pub amount: u64,
    pub status: String,
    pub created_at: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub expires_at: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub saweria_code: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub duration_seconds: Option<u64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub is_single_use: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub instagram_username: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InstagramPromo {
    pub code: String,
    pub name: String,
    pub instagram_username: String,
    pub duration_seconds: u64,
    pub is_used: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub used_at: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub expires_at: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TrialAccountPromo {
    pub code: String,
    pub name: String,
    pub email: String,
    pub duration_seconds: u64,
    pub is_used: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub used_at: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub expires_at: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Feedback {
    pub id: String,
    pub name: String,
    pub email: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub role: Option<String>,
    pub category: String,
    pub rating: u8,
    pub message: String,
    pub created_at: String,
    pub owner_notified_to: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ActiveUserSession {
    pub session_id: String,
    pub user_name: String,
    pub user_email: String,
    pub account_type: String,
    pub current_location: String,
    pub device: String,
    pub last_seen: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GlobalStats {
    pub chats_count: u64,
    pub prompts_count: u64,
}

impl Default for GlobalStats {
    fn default() -> Self {
        Self {
            chats_count: 3412,
            prompts_count: 1897,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GatewayStats {
    pub total_requests: u64,
    pub total_tokens: u64,
    pub provider_calls: HashMap<String, u64>,
}

impl Default for GatewayStats {
    fn default() -> Self {
        let mut provider_calls = HashMap::new();
        provider_calls.insert("google-gemini".to_string(), 842010);
        provider_calls.insert("anthropic-claude".to_string(), 320140);
        provider_calls.insert("openai".to_string(), 198400);
        provider_calls.insert("deepseek".to_string(), 89400);
        provider_calls.insert("groq".to_string(), 39254);

        Self {
            total_requests: 1489204,
            total_tokens: 58920392,
            provider_calls,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct DiskStore {
    #[serde(default)]
    pub transactions: HashMap<String, Transaction>,
    #[serde(default)]
    pub trial_account_codes: HashMap<String, TrialAccountPromo>,
    #[serde(default)]
    pub instagram_promo_codes: HashMap<String, InstagramPromo>,
    #[serde(default)]
    pub email_promo_claims: Vec<String>,
    #[serde(default)]
    pub global_stats: GlobalStats,
    #[serde(default)]
    pub saved_at: Option<String>,
}
