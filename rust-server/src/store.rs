use crate::models::{
    ActiveUserSession, DiskStore, Feedback, GatewayStats, GlobalStats, InstagramPromo, Transaction,
    TrialAccountPromo,
};
use chrono::{Duration, Utc};
use rand::Rng;
use std::collections::{HashMap, HashSet};
use std::path::PathBuf;
use std::sync::Arc;
use tokio::sync::RwLock;

#[derive(Clone)]
pub struct AppState {
    pub inner: Arc<RwLock<StoreInner>>,
    pub http_client: reqwest::Client,
    pub data_dir: PathBuf,
}

pub struct StoreInner {
    pub admin_transactions: HashMap<String, Transaction>,
    pub transactions: HashMap<String, Transaction>,
    pub trial_account_codes: HashMap<String, TrialAccountPromo>,
    pub instagram_promo_codes: HashMap<String, InstagramPromo>,
    pub email_promo_claims: HashSet<String>,
    pub satsetify_followers: HashSet<String>,
    pub verified_webhook_users: HashSet<String>,
    pub public_feedbacks: Vec<Feedback>,
    pub submitted_feedbacks: Vec<Feedback>,
    pub active_sessions: HashMap<String, ActiveUserSession>,
    pub global_stats: GlobalStats,
    pub gateway_stats: GatewayStats,
}

fn default_admin_transactions() -> HashMap<String, Transaction> {
    let mut map = HashMap::new();

    let combined_admin = format!(
        "{},{}",
        std::env::var("ADMIN_ACCESS_KEYS").unwrap_or_default(),
        std::env::var("EXTRA_ADMIN_KEYS").unwrap_or_default()
    );
    for raw_key in combined_admin.split(',') {
        let code = raw_key.trim().to_uppercase();
        if code.is_empty() {
            continue;
        }
        map.insert(
            code.clone(),
            Transaction {
                id: code,
                name: "Admin SatSetify".to_string(),
                email: "admin@satsetify.id".to_string(),
                payment_method: "INTERNAL_ADMIN".to_string(),
                amount: 0,
                status: "PAID".to_string(),
                created_at: "2026-01-01T00:00:00.000Z".to_string(),
                expires_at: Some("2099-12-31T23:59:59.000Z".to_string()),
                saweria_code: None,
                duration_seconds: None,
                is_single_use: None,
                instagram_username: None,
            },
        );
    }

    let combined_vip = format!(
        "{};{}",
        std::env::var("VIP_ACCESS_ACCOUNTS").unwrap_or_default(),
        std::env::var("VIP_ACCESS_KEYS").unwrap_or_default()
    );
    for entry in combined_vip.split(|c| c == ';' || c == ',' || c == '\n') {
        let trimmed = entry.trim();
        if trimmed.is_empty() {
            continue;
        }
        let mut parts = trimmed.splitn(3, ':');
        let code = parts.next().unwrap_or("").trim().to_uppercase();
        if code.is_empty() {
            continue;
        }
        let name = parts
            .next()
            .map(|s| s.trim())
            .filter(|s| !s.is_empty())
            .unwrap_or("VIP Member SatSetify")
            .to_string();
        let email = parts
            .next()
            .map(|s| s.trim().to_lowercase())
            .filter(|s| !s.is_empty())
            .unwrap_or_else(|| "vip@satsetify.id".to_string());

        map.insert(
            code.clone(),
            Transaction {
                id: code,
                name,
                email,
                payment_method: "INTERNAL_ADMIN".to_string(),
                amount: 0,
                status: "PAID".to_string(),
                created_at: "2026-01-01T00:00:00.000Z".to_string(),
                expires_at: Some("2099-12-31T23:59:59.000Z".to_string()),
                saweria_code: None,
                duration_seconds: None,
                is_single_use: None,
                instagram_username: None,
            },
        );
    }

    map.insert(
        "SSTF-PRO-0001".to_string(),
        Transaction {
            id: "SSTF-PRO-0001".to_string(),
            name: "Pengguna PRO SatSetify".to_string(),
            email: String::new(),
            payment_method: "SAWERIA".to_string(),
            amount: 149000,
            status: "PAID".to_string(),
            created_at: "2026-01-01T00:00:00.000Z".to_string(),
            expires_at: Some("2099-12-31T23:59:59.000Z".to_string()),
            saweria_code: None,
            duration_seconds: None,
            is_single_use: None,
            instagram_username: None,
        },
    );

    map
}

fn default_public_feedbacks() -> Vec<Feedback> {
    let now = Utc::now();
    vec![
        Feedback {
            id: "fb-1".to_string(),
            name: "Rian Prasetya".to_string(),
            email: "rian.pras@gmail.com".to_string(),
            role: Some("Freelance Content Creator".to_string()),
            category: "TESTIMONI".to_string(),
            rating: 5,
            message: "Template & panduan YourSatSet ini langsung kepakai buat riset konten sebulan penuh cuma dalam waktu 2 jam. Sangat praktis!".to_string(),
            created_at: (now - Duration::days(6) - Duration::hours(4)).to_rfc3339(),
            owner_notified_to: "admin@satsetify.id".to_string(),
        },
        Feedback {
            id: "fb-2".to_string(),
            name: "R & R".to_string(),
            email: "hd.couple@gmail.com".to_string(),
            role: Some("Pasangan Hubungan Asmara".to_string()),
            category: "PENGALAMAN".to_string(),
            rating: 5,
            message: "Pas lagi ganjel dan beda paham sama doi, fitur YourSatSet beneran ngebantu banget. Kayak sahabat yang mau dengerin tanpa nge-judge, bikin pikiran jernih, saling ngertiin tanpa ego, dan hubungan dengan doi jadi adem & hangat lagi! 💕✨".to_string(),
            created_at: (now - Duration::days(3) - Duration::hours(2)).to_rfc3339(),
            owner_notified_to: "admin@satsetify.id".to_string(),
        },
        Feedback {
            id: "fb-3".to_string(),
            name: "Juneed".to_string(),
            email: "juneed@agency.co.id".to_string(),
            role: Some("Designer & Digital Marketing Agency Owner".to_string()),
            category: "SARAN".to_string(),
            rating: 4,
            message: "Platform ini ngebantu workflow agency saya hemat cost puluhan juta. Nggak perlu langganan asisten mahal, platform SatSetify ini udah lebih dari cukup.".to_string(),
            created_at: (now - Duration::days(1) - Duration::hours(5)).to_rfc3339(),
            owner_notified_to: "admin@satsetify.id".to_string(),
        },
        Feedback {
            id: "fb-4".to_string(),
            name: "Sarah Amanda".to_string(),
            email: "sarah.amanda@student.ac.id".to_string(),
            role: Some("Mahasiswa Tingkat Akhir".to_string()),
            category: "PENGALAMAN".to_string(),
            rating: 3,
            message: "YourSatSet ngebantu banget pas pusing urai benang kusut ide skripsi. Tapi tetep ya, SatSetify ini cuma alat bantu pemikiran & penyusun struktur—kendali penuh dan keputusan analisis akhir tetep murni di tangan kita! 🎓✨".to_string(),
            created_at: (now - Duration::hours(2)).to_rfc3339(),
            owner_notified_to: "admin@satsetify.id".to_string(),
        },
        Feedback {
            id: "fb-5".to_string(),
            name: "Budi Santoso".to_string(),
            email: "budi.santoso@startup.id".to_string(),
            role: Some("Founder Startup".to_string()),
            category: "TESTIMONI".to_string(),
            rating: 5,
            message: "Sebagai founder, fitur Formula Prompt Set ini mempercepat pembuatan naskah iklan dan pitch deck. Menghemat waktu berjam-jam, hasilnya langsung on-point tanpa perlu mikir dari nol. Keren banget!".to_string(),
            created_at: (now - Duration::hours(1)).to_rfc3339(),
            owner_notified_to: "admin@satsetify.id".to_string(),
        },
    ]
}

impl AppState {
    pub fn load(data_dir: PathBuf) -> Self {
        let admin_transactions = default_admin_transactions();
        let mut transactions = admin_transactions.clone();
        let mut trial_account_codes = HashMap::new();
        let mut instagram_promo_codes = HashMap::new();
        let mut email_promo_claims = HashSet::new();
        let mut global_stats = GlobalStats::default();

        let store_path = data_dir.join("store.json");
        if store_path.exists() {
            match std::fs::read_to_string(&store_path) {
                Ok(raw) => match serde_json::from_str::<DiskStore>(&raw) {
                    Ok(parsed) => {
                        for (k, v) in parsed.transactions {
                            transactions.insert(k, v);
                        }
                        for (k, v) in parsed.trial_account_codes {
                            trial_account_codes.insert(k, v);
                        }
                        for (k, v) in parsed.instagram_promo_codes {
                            instagram_promo_codes.insert(k, v);
                        }
                        for email in parsed.email_promo_claims {
                            if !email.trim().is_empty() {
                                email_promo_claims.insert(email.trim().to_lowercase());
                            }
                        }
                        global_stats = parsed.global_stats;
                    }
                    Err(e) => tracing::warn!("Failed parsing store.json: {}", e),
                },
                Err(e) => tracing::warn!("Failed reading store.json: {}", e),
            }
        }

        for tx in transactions.values() {
            if !tx.email.trim().is_empty() {
                email_promo_claims.insert(tx.email.trim().to_lowercase());
            }
        }
        for tr in trial_account_codes.values() {
            if !tr.email.trim().is_empty() {
                email_promo_claims.insert(tr.email.trim().to_lowercase());
            }
        }
        for ad in admin_transactions.values() {
            if !ad.email.trim().is_empty() {
                email_promo_claims.insert(ad.email.trim().to_lowercase());
            }
        }

        let mut satsetify_followers: HashSet<String> = [
            "satsetify",
            "satsetify_demo",
            "satsetify.id",
        ]
        .into_iter()
        .map(String::from)
        .collect();
        for env_key in ["INSTAGRAM_SEED_FOLLOWERS", "INSTAGRAM_TESTER_HANDLES"] {
            if let Ok(raw) = std::env::var(env_key) {
                for handle in raw.split(',') {
                    let clean = handle.trim().trim_start_matches('@').to_lowercase();
                    if !clean.is_empty() {
                        satsetify_followers.insert(clean);
                    }
                }
            }
        }

        let inner = StoreInner {
            admin_transactions,
            transactions,
            trial_account_codes,
            instagram_promo_codes,
            email_promo_claims,
            satsetify_followers,
            verified_webhook_users: HashSet::new(),
            public_feedbacks: default_public_feedbacks(),
            submitted_feedbacks: Vec::new(),
            active_sessions: HashMap::new(),
            global_stats,
            gateway_stats: GatewayStats::default(),
        };

        let http_client = reqwest::Client::builder()
            .user_agent("satsetify-rust-server/1.0")
            .build()
            .unwrap_or_else(|_| reqwest::Client::new());

        Self {
            inner: Arc::new(RwLock::new(inner)),
            http_client,
            data_dir,
        }
    }

    pub async fn save_to_disk(&self) {
        let guard = self.inner.read().await;
        let payload = DiskStore {
            transactions: guard.transactions.clone(),
            trial_account_codes: guard.trial_account_codes.clone(),
            instagram_promo_codes: guard.instagram_promo_codes.clone(),
            email_promo_claims: guard.email_promo_claims.iter().cloned().collect(),
            global_stats: guard.global_stats.clone(),
            saved_at: Some(Utc::now().to_rfc3339()),
        };
        drop(guard);

        if let Err(e) = std::fs::create_dir_all(&self.data_dir) {
            tracing::warn!("Failed creating data dir: {}", e);
            return;
        }
        let store_path = self.data_dir.join("store.json");
        match serde_json::to_string_pretty(&payload) {
            Ok(json_str) => {
                if let Err(e) = std::fs::write(&store_path, json_str) {
                    tracing::warn!("Failed writing store.json: {}", e);
                }
            }
            Err(e) => tracing::warn!("Failed serializing store.json: {}", e),
        }
    }
}

pub fn generate_code_suffix(len: usize) -> String {
    const CHARSET: &[u8] = b"ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let mut rng = rand::thread_rng();
    (0..len)
        .map(|_| {
            let idx = rng.gen_range(0..CHARSET.len());
            CHARSET[idx] as char
        })
        .collect()
}

pub fn prune_inactive_sessions(store: &mut StoreInner) {
    let cutoff = Utc::now().timestamp_millis() - 2 * 60 * 1000;
    store.active_sessions.retain(|_, s| s.last_seen >= cutoff);
}

pub fn count_registered_users(store: &StoreInner) -> usize {
    let mut ids = HashSet::new();
    for tx in store.transactions.values() {
        if !tx.id.is_empty() {
            ids.insert(tx.id.clone());
        }
    }
    for ad in store.admin_transactions.values() {
        if !ad.id.is_empty() {
            ids.insert(ad.id.clone());
        }
    }
    for tr in store.trial_account_codes.values() {
        if !tr.code.is_empty() {
            ids.insert(tr.code.clone());
        }
    }
    for ig in store.instagram_promo_codes.values() {
        if !ig.code.is_empty() {
            ids.insert(ig.code.clone());
        }
    }
    ids.len()
}
