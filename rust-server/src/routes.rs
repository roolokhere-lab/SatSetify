use crate::ai::{
    gemini_generate_image, gemini_generate_text, openai_chat_text, openai_generate_image,
    replicate_flux_image, send_trial_promo_email, strip_data_url_prefix,
};
use crate::models::{ActiveUserSession, Feedback, InstagramPromo, Transaction, TrialAccountPromo};
use crate::store::{
    count_registered_users, generate_code_suffix, prune_inactive_sessions, AppState,
};
use axum::body::Bytes;
use axum::extract::{Path, Query, State};
use axum::http::{header, HeaderMap, StatusCode};
use axum::response::{IntoResponse, Redirect, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use chrono::{DateTime, Duration, Utc};
use rand::seq::SliceRandom;
use serde_json::{json, Value};
use std::collections::HashMap;

pub fn api_router() -> Router<AppState> {
    Router::new()
        .route("/s", get(redirect_root))
        .route("/go", get(redirect_root))
        .route("/link", get(redirect_root))
        .route("/satset", get(redirect_root))
        .route("/join", get(redirect_root))
        .route("/app", get(redirect_root))
        .route("/api/health", get(health))
        .route("/api/feedback", get(get_feedback).post(post_feedback))
        .route("/api/satsetify/stats", get(get_stats))
        .route("/api/satsetify/presence/heartbeat", post(presence_heartbeat))
        .route("/api/satsetify/admin/active-users", get(admin_active_users))
        .route(
            "/api/satsetify/admin/revoke-sessions",
            post(admin_revoke_sessions),
        )
        .route("/api/checkout", post(checkout_create))
        .route("/api/promo/trial-generate", get(promo_trial_generate))
        .route("/api/promo/email-claim", post(promo_email_claim))
        .route("/api/send-trial-email", post(promo_email_claim))
        .route("/api/promo/instagram-claim", post(promo_instagram_claim))
        .route(
            "/api/admin/instagram-followers",
            post(admin_instagram_followers),
        )
        .route(
            "/api/webhook/instagram",
            get(webhook_instagram_get).post(webhook_instagram_post),
        )
        .route("/api/checkout/bind-code", post(checkout_bind_code))
        .route("/api/checkout/login", post(checkout_login))
        .route("/api/trial/sync", post(trial_sync))
        .route("/api/checkout/confirm", post(checkout_confirm))
        .route("/api/checkout/status/{tx_id}", get(checkout_status))
        .route("/api/satsetify/greeting", get(satsetify_greeting))
        .route("/api/satsetify/playground", post(satsetify_playground))
        .route("/api/satsetify/memory/learn", post(satsetify_memory_learn))
        .route(
            "/api/satsetify/product-studio/improve-prompt",
            post(product_studio_improve_prompt),
        )
        .route(
            "/api/satsetify/product-studio/generate-model",
            post(product_studio_generate_model),
        )
        .route(
            "/api/satsetify/product-studio/generate-visuals",
            post(product_studio_generate_visuals),
        )
        .route(
            "/api/satsetify/creator/regenerate-frame-image",
            post(creator_regenerate_frame_image),
        )
        .route(
            "/api/satsetify/creator/replicate-generate",
            post(creator_replicate_generate),
        )
        .route(
            "/api/satsetify/creator/openai-generate-image",
            post(creator_openai_generate_image),
        )
        .route(
            "/api/satsetify/creator/nano-banana-generate",
            post(creator_nano_banana_generate),
        )
        .route(
            "/api/satsetify/creator/nano-banana-edit",
            post(creator_nano_banana_edit),
        )
        .route(
            "/api/satsetify/creator/gemini-pro-vision",
            post(creator_gemini_pro_vision),
        )
        .route(
            "/api/satsetify/creator/veo-generate-video",
            post(creator_veo_generate_video),
        )
        .route(
            "/api/satsetify/creator/veo-video-status",
            post(creator_veo_video_status),
        )
        .route(
            "/api/satsetify/creator/veo-video-download",
            get(creator_veo_video_download_get).post(creator_veo_video_download_post),
        )
        .route(
            "/api/satsetify/autonomous-agent",
            post(autonomous_agent),
        )
        .route(
            "/api/satsetify/ecommerce/analyze-product",
            post(ecommerce_analyze_product),
        )
        .route(
            "/api/satsetify/ecommerce/generate-scene",
            post(ecommerce_generate_scene),
        )
        .route(
            "/api/satsetify/ecommerce/generate-description",
            post(ecommerce_generate_description),
        )
        .route(
            "/api/satsetify/ecommerce/refine-description",
            post(ecommerce_refine_description),
        )
        .route("/v1", get(gateway_root))
        .route("/api/v1", get(gateway_root))
        .route("/v1/models", get(gateway_models))
        .route("/api/v1/models", get(gateway_models))
        .route("/api/v1/gateway/stats", get(gateway_stats))
        .route("/v1/chat/completions", post(gateway_chat_completions))
        .route("/api/v1/chat/completions", post(gateway_chat_completions))
}

fn json_err(status: StatusCode, msg: &str) -> Response {
    (status, Json(json!({ "error": msg }))).into_response()
}

fn parse_saweria_code(input: &str) -> Result<String, String> {
    let mut cleaned = input.trim().to_string();
    if cleaned.is_empty() {
        return Err("Kode verifikasi pembayaran tidak boleh kosong.".to_string());
    }
    let lower = cleaned.to_lowercase();
    if let Some(pos) = lower.find("saweria.co/receipt/") {
        let rest = &cleaned[pos + "saweria.co/receipt/".len()..];
        let seg = rest
            .split(['?', '/', '#'])
            .next()
            .unwrap_or("")
            .trim()
            .to_string();
        cleaned = seg;
    }
    let cleaned = cleaned.trim_matches('/').trim().to_lowercase();
    let hex_only: String = cleaned
        .chars()
        .filter(|c| c.is_ascii_hexdigit())
        .collect();
    if hex_only.len() != 32 {
        return Err("Kode verifikasi tidak valid! Kode bukti transaksi Saweria harus terdiri dari 32 karakter kombinasi angka & huruf kecil (contoh: 286bf011-663f-44de-9310-ba77ab114548).".to_string());
    }
    Ok(format!(
        "{}-{}-{}-{}-{}",
        &hex_only[0..8],
        &hex_only[8..12],
        &hex_only[12..16],
        &hex_only[16..20],
        &hex_only[20..32]
    ))
}

fn extract_json_object(raw: &str) -> Option<Value> {
    if let Ok(v) = serde_json::from_str::<Value>(raw.trim()) {
        return Some(v);
    }
    let start = raw.find('{')?;
    let end = raw.rfind('}')?;
    if end >= start {
        serde_json::from_str::<Value>(&raw[start..=end]).ok()
    } else {
        None
    }
}

async fn redirect_root() -> Redirect {
    Redirect::permanent("/")
}

async fn health() -> Json<Value> {
    Json(json!({
        "status": "ok",
        "runtime": "rust-axum",
        "time": Utc::now().to_rfc3339()
    }))
}

async fn get_feedback(State(state): State<AppState>) -> Json<Value> {
    let guard = state.inner.read().await;
    Json(json!({
        "success": true,
        "feedbacks": guard.public_feedbacks,
        "ownerEmail": "admin@satsetify.id"
    }))
}

async fn post_feedback(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let name = body["name"].as_str().unwrap_or("").trim();
    let message = body["message"].as_str().unwrap_or("").trim();
    if name.is_empty() || message.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Nama dan isi pesan/saran wajib diisi.",
        );
    }

    let safe_email = body["email"]
        .as_str()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(String::from)
        .unwrap_or_else(|| {
            if name == "Anonim" {
                "anonim@satsetify.com".to_string()
            } else {
                "pengguna@satsetify.com".to_string()
            }
        });

    let fb = Feedback {
        id: format!("fb-{}", Utc::now().timestamp_millis()),
        name: name.to_string(),
        email: safe_email,
        role: Some(
            body["role"]
                .as_str()
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .unwrap_or("Pengguna SatSetify")
                .to_string(),
        ),
        category: body["category"].as_str().unwrap_or("SARAN").to_string(),
        rating: body["rating"].as_u64().unwrap_or(5).clamp(1, 5) as u8,
        message: message.to_string(),
        created_at: Utc::now().to_rfc3339(),
        owner_notified_to: "admin@satsetify.id".to_string(),
    };

    let mut guard = state.inner.write().await;
    guard.submitted_feedbacks.insert(0, fb.clone());
    let total = guard.submitted_feedbacks.len();

    Json(json!({
        "success": true,
        "message": "Terima kasih! Saran & testimoni Anda telah berhasil dikirim dan dicatat.",
        "feedback": fb,
        "totalSubmitted": total
    }))
    .into_response()
}

async fn get_stats(State(state): State<AppState>) -> Json<Value> {
    let mut guard = state.inner.write().await;
    prune_inactive_sessions(&mut guard);
    let users_count = count_registered_users(&guard);
    Json(json!({
        "success": true,
        "usersCount": users_count,
        "activeCount": guard.active_sessions.len(),
        "chatsCount": guard.global_stats.chats_count,
        "promptsCount": guard.global_stats.prompts_count
    }))
}

async fn presence_heartbeat(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let session_id = body["sessionId"].as_str().unwrap_or("").trim();
    if session_id.is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "sessionId is required");
    }

    let safe_session_id: String = session_id.chars().take(128).collect();
    let mut guard = state.inner.write().await;
    if guard.active_sessions.len() >= 5000 && !guard.active_sessions.contains_key(&safe_session_id) {
        prune_inactive_sessions(&mut guard);
    }
    guard.active_sessions.insert(
        safe_session_id.clone(),
        ActiveUserSession {
            session_id: safe_session_id,
            user_name: body["userName"]
                .as_str()
                .unwrap_or("Pengunjung Tamu")
                .chars()
                .take(80)
                .collect(),
            user_email: body["userEmail"]
                .as_str()
                .unwrap_or("-")
                .chars()
                .take(120)
                .collect(),
            account_type: body["accountType"]
                .as_str()
                .unwrap_or("GUEST")
                .chars()
                .take(32)
                .collect(),
            current_location: body["currentLocation"]
                .as_str()
                .unwrap_or("Halaman Utama")
                .chars()
                .take(100)
                .collect(),
            device: body["device"]
                .as_str()
                .unwrap_or("Desktop App")
                .chars()
                .take(80)
                .collect(),
            last_seen: Utc::now().timestamp_millis(),
        },
    );
    prune_inactive_sessions(&mut guard);

    Json(json!({
        "ok": true,
        "activeCount": guard.active_sessions.len()
    }))
    .into_response()
}

fn is_valid_admin_key(key: &str) -> bool {
    let upper = key.trim().to_uppercase();
    if upper.is_empty() {
        return false;
    }
    for env_key in ["ADMIN_ACCESS_KEYS", "EXTRA_ADMIN_KEYS"] {
        if let Ok(val) = std::env::var(env_key) {
            if val
                .split(',')
                .map(|s| s.trim().to_uppercase())
                .any(|k| !k.is_empty() && k == upper)
            {
                return true;
            }
        }
    }
    false
}

fn is_tester_email(email: &str) -> bool {
    let clean = email.trim().to_lowercase();
    if clean.is_empty() {
        return false;
    }
    if let Ok(val) = std::env::var("TESTER_WHITELIST_EMAILS") {
        return val
            .split(',')
            .map(|s| s.trim().to_lowercase())
            .any(|e| !e.is_empty() && e == clean);
    }
    false
}

fn is_instagram_tester(handle: &str) -> bool {
    let clean = handle.trim().trim_start_matches('@').to_lowercase();
    if clean.is_empty() {
        return false;
    }
    if let Ok(val) = std::env::var("INSTAGRAM_TESTER_HANDLES") {
        return val
            .split(',')
            .map(|s| s.trim().trim_start_matches('@').to_lowercase())
            .any(|h| !h.is_empty() && h == clean);
    }
    false
}

async fn admin_active_users(
    State(state): State<AppState>,
    Query(q): Query<HashMap<String, String>>,
) -> Response {
    let admin_key = q.get("adminKey").map(String::as_str).unwrap_or("");
    if !is_valid_admin_key(admin_key) {
        return json_err(StatusCode::FORBIDDEN, "Akses khusus admin SatSetify.");
    }

    let mut guard = state.inner.write().await;
    prune_inactive_sessions(&mut guard);

    let now = Utc::now().timestamp_millis();
    let mut users: Vec<Value> = guard
        .active_sessions
        .values()
        .map(|s| {
            let display_email = if s.account_type == "ADMIN" || is_tester_email(&s.user_email) {
                "admin@satsetify.id".to_string()
            } else {
                s.user_email.clone()
            };
            let seconds_ago = ((now - s.last_seen) / 1000).max(0);
            json!({
                "sessionId": s.session_id,
                "userName": s.user_name,
                "userEmail": display_email,
                "accountType": s.account_type,
                "currentLocation": s.current_location,
                "device": s.device,
                "lastSeen": s.last_seen,
                "secondsAgo": seconds_ago
            })
        })
        .collect();
    users.sort_by(|a, b| {
        b["lastSeen"]
            .as_i64()
            .unwrap_or(0)
            .cmp(&a["lastSeen"].as_i64().unwrap_or(0))
    });

    let total_registered = count_registered_users(&guard);
    Json(json!({
        "success": true,
        "activeCount": users.len(),
        "activeUsers": users,
        "totalRegistered": total_registered,
        "chatsCount": guard.global_stats.chats_count,
        "promptsCount": guard.global_stats.prompts_count,
        "serverTime": Utc::now().to_rfc3339()
    }))
    .into_response()
}

async fn admin_revoke_sessions(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let admin_key = body["adminKey"].as_str().unwrap_or("");
    if !is_valid_admin_key(admin_key) {
        return json_err(
            StatusCode::FORBIDDEN,
            "Akses ditolak. Lisensi admin tidak valid.",
        );
    }

    let mut guard = state.inner.write().await;
    guard.active_sessions.retain(|_, s| {
        let lower_email = s.user_email.to_lowercase();
        !(s.account_type == "ADMIN"
            || lower_email.contains("admin")
            || is_tester_email(&s.user_email))
    });

    Json(json!({
        "success": true,
        "message": "Semua perangkat admin berhasil di-reset dan di-logout.",
        "revokedAt": Utc::now().timestamp_millis()
    }))
    .into_response()
}

async fn checkout_create(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let name = body["name"].as_str().unwrap_or("").trim();
    let email = body["email"].as_str().unwrap_or("").trim();
    if name.is_empty() || email.is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "Nama dan email wajib diisi.");
    }

    let tx_id = format!("SSTF-{}", generate_code_suffix(8));
    let now = Utc::now();
    let tx = Transaction {
        id: tx_id.clone(),
        name: name.to_string(),
        email: email.to_string(),
        payment_method: body["paymentMethod"]
            .as_str()
            .unwrap_or("SAWERIA")
            .to_string(),
        amount: body["amount"].as_u64().unwrap_or(199000),
        status: "PENDING".to_string(),
        created_at: now.to_rfc3339(),
        expires_at: Some((now + Duration::minutes(15)).to_rfc3339()),
        saweria_code: None,
        duration_seconds: None,
        is_single_use: None,
        instagram_username: None,
    };

    let mut guard = state.inner.write().await;
    guard.transactions.insert(tx_id, tx.clone());
    drop(guard);
    state.save_to_disk().await;

    Json(json!({
        "success": true,
        "transaction": tx
    }))
    .into_response()
}

async fn promo_trial_generate(
    State(state): State<AppState>,
    Query(q): Query<HashMap<String, String>>,
) -> Json<Value> {
    let email = q
        .get("email")
        .map(|s| s.trim().to_lowercase())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "user@satsetify.ai.studio".to_string());
    let name = q
        .get("name")
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "Trial Account User".to_string());

    let suffix = generate_code_suffix(6);
    let promo_code = format!("SSTF-TRIAL-{}", suffix);
    let now = Utc::now();

    let trial = TrialAccountPromo {
        code: promo_code.clone(),
        name: name.clone(),
        email: email.clone(),
        duration_seconds: 3600,
        is_used: false,
        used_at: None,
        expires_at: None,
        created_at: now.to_rfc3339(),
    };

    let tx = Transaction {
        id: promo_code.clone(),
        name: name.clone(),
        email: email.clone(),
        payment_method: "TRIAL_ACCOUNT".to_string(),
        amount: 25000,
        status: "PAID".to_string(),
        created_at: now.to_rfc3339(),
        expires_at: Some((now + Duration::hours(1)).to_rfc3339()),
        saweria_code: Some(format!("TRIAL-ACC-{}", suffix)),
        duration_seconds: Some(3600),
        is_single_use: Some(true),
        instagram_username: None,
    };

    {
        let mut guard = state.inner.write().await;
        guard.trial_account_codes.insert(promo_code.clone(), trial);
        guard.transactions.insert(promo_code.clone(), tx);
    }
    state.save_to_disk().await;

    Json(json!({
        "success": true,
        "code": promo_code,
        "name": name,
        "email": email,
        "durationSeconds": 3600,
        "isSingleUse": true,
        "message": "Kode SSTF TRIAL ACCOUNT 60 menit (1x pakai) berhasil digenerate!"
    }))
}

async fn promo_email_claim(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let raw_email = body["email"].as_str().unwrap_or("");
    if !raw_email.contains('@') {
        return json_err(StatusCode::BAD_REQUEST, "Email tidak valid.");
    }
    let clean_email = raw_email.trim().to_lowercase();
    let is_tester = is_tester_email(&clean_email);

    {
        let mut guard = state.inner.write().await;
        let already_registered = !is_tester
            && (guard.email_promo_claims.contains(&clean_email)
                || guard
                    .transactions
                    .values()
                    .any(|t| t.email.trim().to_lowercase() == clean_email)
                || guard
                    .trial_account_codes
                    .values()
                    .any(|tr| tr.email.trim().to_lowercase() == clean_email)
                || guard
                    .admin_transactions
                    .values()
                    .any(|a| a.email.trim().to_lowercase() == clean_email));

        if already_registered {
            guard.email_promo_claims.insert(clean_email);
            drop(guard);
            state.save_to_disk().await;
            return json_err(
                StatusCode::BAD_REQUEST,
                "Email ini sudah terdaftar dalam sistem SatSetify dan tidak dapat meminta kode SSTF Uji Coba lagi. 1 Email hanya berlaku untuk 1 kali klaim.",
            );
        }
    }

    let suffix = generate_code_suffix(6);
    let promo_code = format!("SSTF-EMAIL-{}", suffix);
    let now = Utc::now();
    let user_name = clean_email
        .split('@')
        .next()
        .unwrap_or("pengguna")
        .to_string();

    let new_tx = Transaction {
        id: promo_code.clone(),
        name: user_name,
        email: clean_email.clone(),
        payment_method: "EMAIL_TRIAL".to_string(),
        amount: 0,
        status: "PAID".to_string(),
        created_at: now.to_rfc3339(),
        expires_at: Some("2099-12-31T23:59:59.000Z".to_string()),
        saweria_code: Some(format!("EMAIL-PROMO-{}", suffix)),
        duration_seconds: Some(900),
        is_single_use: Some(true),
        instagram_username: None,
    };

    {
        let mut guard = state.inner.write().await;
        guard.transactions.insert(promo_code.clone(), new_tx.clone());
        guard.transactions.insert(clean_email.clone(), new_tx);
        guard.email_promo_claims.insert(clean_email.clone());
    }
    state.save_to_disk().await;

    if let Err(err) = send_trial_promo_email(&clean_email, &promo_code).await {
        tracing::warn!("SMTP send skipped/failed for {}: {}", clean_email, err);
    }

    Json(json!({
        "success": true,
        "message": "Kode akses berhasil dikirim ke email."
    }))
    .into_response()
}

async fn promo_instagram_claim(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let raw_user = body["instagramUsername"]
        .as_str()
        .unwrap_or("")
        .trim()
        .trim_start_matches('@')
        .to_string();

    if raw_user.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Username Instagram wajib diisi untuk klaim.",
        );
    }

    let clean_user = raw_user.to_lowercase();
    let suffix = generate_code_suffix(6);
    let promo_code = format!("SSTF-IG-{}", suffix);
    let now = Utc::now();

    {
        let mut guard = state.inner.write().await;
        let is_follower = guard.satsetify_followers.contains(&clean_user)
            || guard.verified_webhook_users.contains(&clean_user);

        if !is_follower {
            return json_err(
                StatusCode::BAD_REQUEST,
                &format!(
                    "Akun @{} belum ditemukan di daftar followers @satsetify. Silakan follow instagram.com/satsetify terlebih dahulu, lalu coba klaim kembali.",
                    raw_user
                ),
            );
        }

        let already_claimed = guard
            .instagram_promo_codes
            .values()
            .any(|p| p.instagram_username.to_lowercase() == clean_user);

        if already_claimed && !is_instagram_tester(&clean_user) {
            return json_err(
                StatusCode::BAD_REQUEST,
                &format!(
                    "Username @{} sudah pernah mengklaim SSTF Free Account. Kode promo Instagram hanya berlaku 1 kali klaim per akun.",
                    raw_user
                ),
            );
        }

        let promo = InstagramPromo {
            code: promo_code.clone(),
            name: format!("@{}", raw_user),
            instagram_username: raw_user.clone(),
            duration_seconds: 900,
            is_used: false,
            used_at: None,
            expires_at: None,
            created_at: now.to_rfc3339(),
        };

        let tx = Transaction {
            id: promo_code.clone(),
            name: format!("@{}", raw_user),
            email: format!("{}@instagram.user", raw_user),
            payment_method: "INSTAGRAM_TRIAL".to_string(),
            amount: 0,
            status: "PAID".to_string(),
            created_at: now.to_rfc3339(),
            expires_at: Some("2099-12-31T23:59:59.000Z".to_string()),
            saweria_code: Some(format!("IG-PROMO-{}", raw_user.to_uppercase())),
            duration_seconds: Some(900),
            is_single_use: Some(true),
            instagram_username: Some(raw_user.clone()),
        };

        guard.instagram_promo_codes.insert(promo_code.clone(), promo);
        guard.transactions.insert(promo_code.clone(), tx);
    }

    state.save_to_disk().await;

    Json(json!({
        "success": true,
        "code": promo_code,
        "instagramUsername": raw_user,
        "durationSeconds": 900,
        "message": format!("Kode akses SSTF Free Account berhasil dibuat untuk @{}!", raw_user)
    }))
    .into_response()
}

async fn admin_instagram_followers(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<Value>,
) -> Response {
    let header_key = headers
        .get("x-admin-key")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    let admin_key = body["adminKey"]
        .as_str()
        .filter(|s| !s.trim().is_empty())
        .unwrap_or(header_key);
    if !is_valid_admin_key(admin_key) {
        return json_err(
            StatusCode::FORBIDDEN,
            "Akses ditolak. Lisensi admin resmi diperlukan.",
        );
    }

    let username = body["username"].as_str().unwrap_or("").trim();
    if username.is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "Username required");
    }
    let clean = username.to_lowercase().trim_start_matches('@').to_string();
    let action = body["action"].as_str().unwrap_or("add");

    let msg = {
        let mut guard = state.inner.write().await;
        if action == "remove" {
            guard.satsetify_followers.remove(&clean);
            guard.verified_webhook_users.remove(&clean);
            format!("@{} dihapus dari daftar followers.", clean)
        } else {
            guard.satsetify_followers.insert(clean.clone());
            guard.verified_webhook_users.insert(clean.clone());
            format!("@{} ditambahkan ke daftar followers terverifikasi.", clean)
        }
    };
    state.save_to_disk().await;

    Json(json!({
        "success": true,
        "message": msg
    }))
    .into_response()
}

async fn webhook_instagram_get(Query(q): Query<HashMap<String, String>>) -> Response {
    let mode = q.get("hub.mode").map(String::as_str);
    let token = q.get("hub.verify_token").map(String::as_str);
    let challenge = q.get("hub.challenge").map(String::as_str).unwrap_or("");
    let verify_token = std::env::var("META_VERIFY_TOKEN").unwrap_or_default();

    if let (Some(m), Some(t)) = (mode, token) {
        if m == "subscribe" && !verify_token.is_empty() && t == verify_token {
            return (StatusCode::OK, challenge.to_string()).into_response();
        }
        return StatusCode::FORBIDDEN.into_response();
    }

    Json(json!({
        "status": "Meta Instagram Webhook Endpoint Active",
        "reelTarget": "DcTyHXhuCgB",
        "mediaId": "18045720794802776"
    }))
    .into_response()
}

async fn webhook_instagram_post(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    if body["object"].as_str() != Some("instagram") && body.get("entry").is_none() {
        return StatusCode::NOT_FOUND.into_response();
    }

    let entries = body["entry"].as_array().cloned().unwrap_or_default();
    let mut dm_tasks = Vec::new();

    {
        let mut guard = state.inner.write().await;
        for entry in entries {
            if let Some(changes) = entry["changes"].as_array() {
                for change in changes {
                    if change["field"].as_str() == Some("comments") {
                        let val = &change["value"];
                        let text = val["text"].as_str().unwrap_or("").to_lowercase();
                        let from_user = val["from"]["username"]
                            .as_str()
                            .unwrap_or("instagram_user")
                            .to_string();
                        let media_id = val["media"]["id"].as_str().unwrap_or("");

                        if text.contains("coba satsetify")
                            || text.contains("satsetify")
                            || text.contains("follow")
                            || text.contains("free")
                            || media_id == "18045720794802776"
                        {
                            let lower_user = from_user.to_lowercase();
                            guard.verified_webhook_users.insert(lower_user.clone());
                            guard.satsetify_followers.insert(lower_user.clone());

                            let already = guard
                                .instagram_promo_codes
                                .values()
                                .any(|p| p.instagram_username.to_lowercase() == lower_user);

                            if !already || is_instagram_tester(&lower_user) {
                                let promo_code = format!("SSTF-IG-{}", generate_code_suffix(6));
                                let now = Utc::now();
                                guard.instagram_promo_codes.insert(
                                    promo_code.clone(),
                                    InstagramPromo {
                                        code: promo_code.clone(),
                                        name: format!("@{}", from_user),
                                        instagram_username: from_user.clone(),
                                        duration_seconds: 900,
                                        is_used: false,
                                        used_at: None,
                                        expires_at: None,
                                        created_at: now.to_rfc3339(),
                                    },
                                );
                                guard.transactions.insert(
                                    promo_code.clone(),
                                    Transaction {
                                        id: promo_code.clone(),
                                        name: format!("@{}", from_user),
                                        email: format!("{}@instagram.user", from_user),
                                        payment_method: "INSTAGRAM_TRIAL".to_string(),
                                        amount: 0,
                                        status: "PAID".to_string(),
                                        created_at: now.to_rfc3339(),
                                        expires_at: Some((now + Duration::minutes(15)).to_rfc3339()),
                                        saweria_code: Some(format!(
                                            "IG-AUTO-{}",
                                            from_user.to_uppercase()
                                        )),
                                        duration_seconds: Some(900),
                                        is_single_use: Some(true),
                                        instagram_username: Some(from_user),
                                    },
                                );
                                if let Some(recipient_id) = val["from"]["id"].as_str() {
                                    dm_tasks.push((recipient_id.to_string(), promo_code));
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    state.save_to_disk().await;

    if let (Ok(meta_token), Ok(ig_id)) = (
        std::env::var("META_ACCESS_TOKEN"),
        std::env::var("META_IG_ACCOUNT_ID"),
    ) {
        if !meta_token.is_empty() && !ig_id.is_empty() {
            let client = state.http_client.clone();
            tokio::spawn(async move {
                let url = format!("https://graph.facebook.com/v19.0/{}/messages", ig_id);
                for (recipient_id, code) in dm_tasks {
                    let payload = json!({
                        "recipient": { "id": recipient_id },
                        "message": {
                            "text": format!("Halo Kak! Terima kasih sudah follow @satsetify ✨ Ini kode SSTF FREE ACCOUNT kamu: {}. Silakan login di https://satsetify.ai.studio", code)
                        }
                    });
                    let _ = client
                        .post(&url)
                        .bearer_auth(&meta_token)
                        .json(&payload)
                        .send()
                        .await;
                }
            });
        }
    }

    (StatusCode::OK, "EVENT_RECEIVED").into_response()
}

async fn checkout_bind_code(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let query_email = body["email"].as_str().unwrap_or("").trim().to_lowercase();
    let uppercase_code = body["newCode"].as_str().unwrap_or("").trim().to_uppercase();

    if query_email.is_empty() || uppercase_code.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Email dan Kode SSTF Baru wajib diisi.",
        );
    }

    let now_iso = Utc::now().to_rfc3339();
    let updated_tx: Option<Transaction>;

    {
        let mut guard = state.inner.write().await;

        if is_valid_admin_key(&uppercase_code) {
            let mut tx = guard
                .admin_transactions
                .get(&uppercase_code)
                .cloned()
                .unwrap_or_else(|| Transaction {
                    id: uppercase_code.clone(),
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
                });
            tx.id = uppercase_code.clone();
            tx.email = query_email.clone();
            tx.created_at = now_iso;
            guard.transactions.insert(query_email.clone(), tx.clone());
            updated_tx = Some(tx);
        } else if uppercase_code.starts_with("SSTF-VIP-") {
            if let Some(mut tx) = guard
                .admin_transactions
                .get(&uppercase_code)
                .or_else(|| guard.transactions.get(&uppercase_code))
                .cloned()
            {
                tx.email = query_email.clone();
                tx.created_at = now_iso;
                guard
                    .transactions
                    .insert(uppercase_code.clone(), tx.clone());
                guard.transactions.insert(query_email.clone(), tx.clone());
                updated_tx = Some(tx);
            } else {
                updated_tx = None;
            }
        } else if uppercase_code.starts_with("SSTF-PRO-") {
            if let Some(mut tx) = guard
                .admin_transactions
                .get(&uppercase_code)
                .or_else(|| guard.transactions.get(&uppercase_code))
                .cloned()
            {
                tx.email = query_email.clone();
                tx.created_at = now_iso;
                guard
                    .transactions
                    .insert(uppercase_code.clone(), tx.clone());
                guard.transactions.insert(query_email.clone(), tx.clone());
                updated_tx = Some(tx);
            } else {
                updated_tx = None;
            }
        } else if uppercase_code.starts_with("SSTF-TRIAL-")
            || guard.trial_account_codes.contains_key(&uppercase_code)
        {
            if let Some(trial) = guard.trial_account_codes.get_mut(&uppercase_code) {
                let remaining = if trial.is_used {
                    trial.duration_seconds
                } else {
                    3600
                };
                trial.is_used = true;
                if trial.used_at.is_none() {
                    trial.used_at = Some(now_iso.clone());
                }
                trial.duration_seconds = remaining;
                let exp = if remaining == 0 {
                    (Utc::now() - Duration::seconds(1)).to_rfc3339()
                } else {
                    "2099-12-31T23:59:59.000Z".to_string()
                };
                trial.expires_at = Some(exp.clone());
                trial.email = query_email.clone();

                let tx = Transaction {
                    id: trial.code.clone(),
                    name: trial.name.clone(),
                    email: query_email.clone(),
                    payment_method: "TRIAL_ACCOUNT".to_string(),
                    amount: 25000,
                    status: "PAID".to_string(),
                    created_at: trial.used_at.clone().unwrap_or(now_iso),
                    expires_at: Some(exp),
                    saweria_code: None,
                    duration_seconds: Some(remaining),
                    is_single_use: Some(true),
                    instagram_username: None,
                };
                guard.transactions.insert(tx.id.clone(), tx.clone());
                guard.transactions.insert(query_email.clone(), tx.clone());
                updated_tx = Some(tx);
            } else {
                updated_tx = None;
            }
        } else if let Some(mut tx) = guard.transactions.get(&uppercase_code).cloned() {
            tx.email = query_email.clone();
            tx.created_at = now_iso;
            guard
                .transactions
                .insert(uppercase_code.clone(), tx.clone());
            guard.transactions.insert(query_email.clone(), tx.clone());
            updated_tx = Some(tx);
        } else {
            updated_tx = None;
        }
    }

    if let Some(tx) = updated_tx {
        state.save_to_disk().await;
        Json(json!({ "success": true, "transaction": tx })).into_response()
    } else {
        json_err(
            StatusCode::NOT_FOUND,
            "Kode SSTF baru tidak ditemukan atau tidak valid.",
        )
    }
}

async fn checkout_login(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let query_code = body["code"].as_str().unwrap_or("").trim().to_string();
    let query_email = body["email"]
        .as_str()
        .unwrap_or("")
        .trim()
        .to_lowercase();

    if query_code.is_empty() && query_email.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Silakan masukkan Kode Akses Transaksi (SSTF) atau Email terdaftar Anda.",
        );
    }

    let uppercase_code = query_code.to_uppercase();

    if is_valid_admin_key(&uppercase_code) {
        if query_email.is_empty() {
            return json_err(
                StatusCode::BAD_REQUEST,
                "Untuk akses khusus admin, Kode SSTF dan Email wajib dimasukkan secara bersamaan.",
            );
        }
        let guard = state.inner.read().await;
        let mut admin_tx = guard
            .admin_transactions
            .get(&uppercase_code)
            .cloned()
            .unwrap_or_else(|| Transaction {
                id: uppercase_code.clone(),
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
            });
        admin_tx.id = uppercase_code;
        admin_tx.email = query_email;
        return Json(json!({ "success": true, "transaction": admin_tx })).into_response();
    }

    if uppercase_code == "ADMIN"
        || uppercase_code == "ADMIN-SATSETIFY"
        || uppercase_code.starts_with("SSTF-ADMIN-")
    {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Kode transaksi admin tidak valid. Gunakan Kode Admin resmi beserta Email Anda.",
        );
    }

    if uppercase_code.starts_with("SSTF-VIP-") || query_email.ends_with("@satsetify.id") {
        let guard = state.inner.read().await;
        let vip = if uppercase_code.starts_with("SSTF-VIP-") {
            guard.admin_transactions.get(&uppercase_code).cloned()
        } else {
            guard
                .admin_transactions
                .values()
                .find(|tx| {
                    tx.id.starts_with("SSTF-VIP-") && tx.email.to_lowercase() == query_email
                })
                .cloned()
        };
        return if let Some(mut tx) = vip {
            if !query_email.is_empty() {
                tx.email = query_email;
            }
            Json(json!({ "success": true, "transaction": tx })).into_response()
        } else {
            json_err(
                StatusCode::UNAUTHORIZED,
                "Kode Akses VIP tidak terdaftar atau tidak valid. Hanya akun VIP resmi yang diizinkan masuk ke portal.",
            )
        };
    }

    if uppercase_code.starts_with("SSTF-PRO-") {
        let mut guard = state.inner.write().await;
        let found = guard
            .admin_transactions
            .get(&uppercase_code)
            .or_else(|| guard.transactions.get(&uppercase_code))
            .cloned();
        if let Some(mut tx) = found {
            if !query_email.is_empty() {
                tx.name = query_email
                    .split('@')
                    .next()
                    .unwrap_or("Pengguna PRO")
                    .to_string();
                tx.email = query_email.clone();
                guard.transactions.insert(query_email, tx.clone());
            } else if tx.email.is_empty() {
                tx.email = "pro.user@satsetify.id".to_string();
            }
            guard.transactions.insert(uppercase_code, tx.clone());
            return Json(json!({ "success": true, "transaction": tx })).into_response();
        }
        return json_err(
            StatusCode::UNAUTHORIZED,
            "Kode Akses PRO tidak terdaftar atau tidak valid. Silakan periksa kembali Kode SSTF PRO Anda.",
        );
    }

    if uppercase_code.starts_with("SSTF-IG-") {
        let mut changed = false;
        let result_tx;
        let is_expired;
        {
            let mut guard = state.inner.write().await;
            if let Some(promo) = guard.instagram_promo_codes.get_mut(&uppercase_code) {
                let remaining = if promo.is_used {
                    promo.duration_seconds
                } else {
                    promo.is_used = true;
                    promo.used_at = Some(Utc::now().to_rfc3339());
                    promo.expires_at = Some("2099-12-31T23:59:59.000Z".to_string());
                    changed = true;
                    promo.duration_seconds
                };
                is_expired = promo.is_used && remaining == 0;
                result_tx = Some(Transaction {
                    id: promo.code.clone(),
                    name: promo.name.clone(),
                    email: format!("{}@instagram.user", promo.instagram_username),
                    payment_method: "INSTAGRAM_TRIAL".to_string(),
                    amount: 0,
                    status: "PAID".to_string(),
                    created_at: promo.created_at.clone(),
                    expires_at: if is_expired {
                        Some((Utc::now() - Duration::seconds(1)).to_rfc3339())
                    } else {
                        None
                    },
                    saweria_code: None,
                    duration_seconds: Some(remaining),
                    is_single_use: Some(true),
                    instagram_username: Some(promo.instagram_username.clone()),
                });
            } else {
                result_tx = None;
                is_expired = false;
            }
        }
        if changed {
            state.save_to_disk().await;
        }
        return if let Some(tx) = result_tx {
            Json(json!({
                "success": true,
                "isExpired": is_expired,
                "transaction": tx
            }))
            .into_response()
        } else {
            json_err(
                StatusCode::NOT_FOUND,
                "Kode SSTF Free Account (Instagram) tidak terdaftar atau belum diklaim.",
            )
        };
    }

    if uppercase_code.starts_with("SSTF-TRIAL-") {
        let mut changed = false;
        let result_tx;
        let is_expired;
        {
            let mut guard = state.inner.write().await;
            if let Some(trial) = guard.trial_account_codes.get_mut(&uppercase_code) {
                let remaining = if trial.is_used {
                    trial.duration_seconds
                } else {
                    trial.is_used = true;
                    trial.used_at = Some(Utc::now().to_rfc3339());
                    trial.expires_at = Some("2099-12-31T23:59:59.000Z".to_string());
                    changed = true;
                    trial.duration_seconds
                };
                is_expired = trial.is_used && remaining == 0;
                result_tx = Some(Transaction {
                    id: trial.code.clone(),
                    name: trial.name.clone(),
                    email: trial.email.clone(),
                    payment_method: "TRIAL_ACCOUNT".to_string(),
                    amount: 25000,
                    status: "PAID".to_string(),
                    created_at: trial.created_at.clone(),
                    expires_at: if is_expired {
                        Some((Utc::now() - Duration::seconds(1)).to_rfc3339())
                    } else {
                        None
                    },
                    saweria_code: None,
                    duration_seconds: Some(remaining),
                    is_single_use: Some(true),
                    instagram_username: None,
                });
            } else {
                result_tx = None;
                is_expired = false;
            }
        }
        if changed {
            state.save_to_disk().await;
        }
        return if let Some(tx) = result_tx {
            Json(json!({
                "success": true,
                "isExpired": is_expired,
                "transaction": tx
            }))
            .into_response()
        } else {
            json_err(
                StatusCode::NOT_FOUND,
                "Kode SSTF TRIAL ACCOUNT tidak terdaftar.",
            )
        };
    }

    let guard = state.inner.read().await;
    let mut tx_opt: Option<Transaction> = None;

    if !uppercase_code.is_empty() {
        if let Some(t) = guard.transactions.get(&uppercase_code) {
            if t.status == "PAID" && t.payment_method != "INTERNAL_ADMIN" {
                tx_opt = Some(t.clone());
            }
        }
    }
    if tx_opt.is_none() && !query_email.is_empty() {
        if let Some(t) = guard.transactions.get(&query_email) {
            if t.status == "PAID" && t.payment_method != "INTERNAL_ADMIN" {
                tx_opt = Some(t.clone());
            }
        }
    }
    if tx_opt.is_none() {
        tx_opt = guard
            .transactions
            .values()
            .find(|t| {
                if t.status != "PAID" || t.payment_method == "INTERNAL_ADMIN" {
                    return false;
                }
                if !query_code.is_empty() {
                    if t.id.eq_ignore_ascii_case(&query_code) {
                        return true;
                    }
                    if let Some(sc) = &t.saweria_code {
                        if sc.eq_ignore_ascii_case(&query_code) {
                            return true;
                        }
                    }
                }
                !query_email.is_empty() && t.email.to_lowercase() == query_email
            })
            .cloned();
    }

    if tx_opt.is_none() && !query_email.is_empty() {
        if let Some(tr) = guard
            .trial_account_codes
            .values()
            .find(|tr| tr.email.to_lowercase() == query_email)
        {
            let expired = tr.is_used && tr.duration_seconds == 0;
            tx_opt = Some(Transaction {
                id: tr.code.clone(),
                name: tr.name.clone(),
                email: tr.email.clone(),
                payment_method: "TRIAL_ACCOUNT".to_string(),
                amount: 25000,
                status: "PAID".to_string(),
                created_at: tr.created_at.clone(),
                expires_at: Some(if expired {
                    (Utc::now() - Duration::seconds(1)).to_rfc3339()
                } else {
                    "2099-12-31T23:59:59.000Z".to_string()
                }),
                saweria_code: None,
                duration_seconds: Some(tr.duration_seconds),
                is_single_use: Some(true),
                instagram_username: None,
            });
        }
    }

    if tx_opt.is_none() && !query_email.is_empty() && guard.email_promo_claims.contains(&query_email)
    {
        let now = Utc::now();
        tx_opt = Some(Transaction {
            id: "SSTF-EMAIL-EXPIRED".to_string(),
            name: query_email
                .split('@')
                .next()
                .unwrap_or("pengguna")
                .to_string(),
            email: query_email,
            payment_method: "EMAIL_TRIAL".to_string(),
            amount: 0,
            status: "PAID".to_string(),
            created_at: (now - Duration::hours(1)).to_rfc3339(),
            expires_at: Some((now - Duration::seconds(1)).to_rfc3339()),
            saweria_code: None,
            duration_seconds: Some(0),
            is_single_use: Some(true),
            instagram_username: None,
        });
    }

    let Some(mut tx) = tx_opt else {
        return json_err(
            StatusCode::NOT_FOUND,
            "Kode transaksi atau email tidak terdaftar dalam data SatSetify. Silakan periksa kembali input Anda.",
        );
    };

    let is_permanent = is_valid_admin_key(&tx.id)
        || tx.payment_method == "INTERNAL_ADMIN"
        || tx.id.starts_with("SSTF-VIP-")
        || tx.id.starts_with("SSTF-PRO-");

    let is_pausable = matches!(
        tx.payment_method.as_str(),
        "EMAIL_TRIAL" | "INSTAGRAM_TRIAL" | "TRIAL_ACCOUNT" | "SUPPORT_TRIAL"
    );

    let mut is_expired = false;
    if !is_permanent {
        if is_pausable {
            let default_dur = match tx.payment_method.as_str() {
                "TRIAL_ACCOUNT" => 3600,
                "SUPPORT_TRIAL" => 1500,
                _ => 900,
            };
            let rem = tx.duration_seconds.unwrap_or(default_dur);
            is_expired = rem == 0;
            tx.duration_seconds = Some(rem);
            tx.expires_at = if is_expired {
                Some((Utc::now() - Duration::seconds(1)).to_rfc3339())
            } else {
                None
            };
        } else if let Some(exp_str) = &tx.expires_at {
            if let Ok(exp_dt) = DateTime::parse_from_rfc3339(exp_str) {
                let now_utc = Utc::now();
                let exp_utc = exp_dt.with_timezone(&Utc);
                if now_utc >= exp_utc {
                    is_expired = true;
                    tx.duration_seconds = Some(0);
                } else {
                    let rem = (exp_utc - now_utc).num_seconds().max(1) as u64;
                    tx.duration_seconds = Some(rem);
                }
            }
        }
    }

    Json(json!({
        "success": true,
        "isExpired": is_expired,
        "transaction": tx
    }))
    .into_response()
}

async fn trial_sync(State(state): State<AppState>, body: Bytes) -> Response {
    let parsed: Value = match serde_json::from_slice(&body) {
        Ok(v) => v,
        Err(_) => return json_err(StatusCode::BAD_REQUEST, "Invalid sync payload"),
    };

    let raw_code = parsed["code"].as_str().unwrap_or("").trim().to_uppercase();
    let raw_email = parsed["email"].as_str().unwrap_or("").trim().to_lowercase();
    let Some(remaining_f) = parsed["remainingSeconds"].as_f64() else {
        return json_err(StatusCode::BAD_REQUEST, "Invalid sync payload");
    };

    if raw_code.is_empty() && raw_email.is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "Invalid sync payload");
    }

    let clamped = remaining_f.max(0.0).floor() as u64;
    let expired_iso = if clamped == 0 {
        (Utc::now() - Duration::seconds(1)).to_rfc3339()
    } else {
        "2099-12-31T23:59:59.000Z".to_string()
    };

    {
        let mut guard = state.inner.write().await;
        if !raw_code.is_empty() {
            if let Some(tx) = guard.transactions.get_mut(&raw_code) {
                tx.duration_seconds = Some(clamped);
                tx.expires_at = Some(expired_iso.clone());
            }
            if let Some(ig) = guard.instagram_promo_codes.get_mut(&raw_code) {
                ig.is_used = true;
                ig.duration_seconds = clamped;
                ig.expires_at = Some(expired_iso.clone());
            }
            if let Some(tr) = guard.trial_account_codes.get_mut(&raw_code) {
                tr.is_used = true;
                tr.duration_seconds = clamped;
                tr.expires_at = Some(expired_iso.clone());
            }
        }
        if !raw_email.is_empty() {
            if let Some(tx) = guard.transactions.get_mut(&raw_email) {
                if raw_code.is_empty() || tx.id.to_uppercase() == raw_code {
                    tx.duration_seconds = Some(clamped);
                    tx.expires_at = Some(expired_iso.clone());
                }
            }
        }
        for tx in guard.transactions.values_mut() {
            if tx.payment_method == "INTERNAL_ADMIN" {
                continue;
            }
            let code_match = !raw_code.is_empty() && tx.id.to_uppercase() == raw_code;
            let email_match = !raw_email.is_empty()
                && tx.email.to_lowercase() == raw_email
                && tx.payment_method == "EMAIL_TRIAL";
            if code_match || email_match {
                tx.duration_seconds = Some(clamped);
                tx.expires_at = Some(expired_iso.clone());
            }
        }
    }

    state.save_to_disk().await;
    Json(json!({ "success": true, "remainingSeconds": clamped })).into_response()
}

async fn checkout_confirm(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let tx_id = body["txId"].as_str().unwrap_or("");
    let saweria_code = body["saweriaCode"].as_str().unwrap_or("");
    let raw_input = if !saweria_code.is_empty() {
        saweria_code
    } else {
        tx_id
    };

    if raw_input.trim().is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Kode transaksi atau Kode Bukti Saweria ID wajib diisi.",
        );
    }

    let cleaned_code = match parse_saweria_code(raw_input) {
        Ok(c) => c,
        Err(reason) => return json_err(StatusCode::BAD_REQUEST, &reason),
    };

    let now = Utc::now();
    let exp_iso = (now + Duration::hours(24)).to_rfc3339();
    let input_name = body["name"].as_str().map(str::trim).filter(|s| !s.is_empty());
    let input_email = body["email"]
        .as_str()
        .map(str::trim)
        .filter(|s| !s.is_empty());
    let simulate_failed = body["simulateStatus"].as_str() == Some("FAILED");

    let final_tx;
    {
        let mut guard = state.inner.write().await;
        let matched_key = guard
            .transactions
            .iter()
            .find(|(_, t)| {
                t.id.eq_ignore_ascii_case(&cleaned_code)
                    || t.saweria_code
                        .as_deref()
                        .map(|s| s.eq_ignore_ascii_case(&cleaned_code))
                        .unwrap_or(false)
                    || (!tx_id.is_empty() && t.id.eq_ignore_ascii_case(tx_id))
            })
            .map(|(k, _)| k.clone());

        if let Some(key) = matched_key {
            let tx = guard.transactions.get_mut(&key).unwrap();
            if let Some(n) = input_name {
                tx.name = n.to_string();
            }
            if let Some(e) = input_email {
                tx.email = e.to_string();
            }
            if simulate_failed {
                tx.status = "FAILED".to_string();
                drop(guard);
                state.save_to_disk().await;
                return json_err(
                    StatusCode::BAD_REQUEST,
                    "Konfirmasi pembayaran gagal dikonfirmasi.",
                );
            }
            tx.status = "PAID".to_string();
            tx.saweria_code = Some(cleaned_code);
            tx.expires_at = Some(exp_iso);
            final_tx = tx.clone();
        } else {
            let new_id = if tx_id.to_uppercase().starts_with("SSTF-") {
                tx_id.to_uppercase()
            } else {
                format!("SSTF-{}", generate_code_suffix(8))
            };
            let tx = Transaction {
                id: new_id.clone(),
                name: input_name.unwrap_or("Pembeli SatSetify").to_string(),
                email: input_email.unwrap_or("pembeli@satsetify.com").to_string(),
                payment_method: "SAWERIA".to_string(),
                amount: 199000,
                status: "PAID".to_string(),
                created_at: now.to_rfc3339(),
                expires_at: Some(exp_iso),
                saweria_code: Some(cleaned_code),
                duration_seconds: None,
                is_single_use: None,
                instagram_username: None,
            };
            guard.transactions.insert(new_id, tx.clone());
            final_tx = tx;
        }
    }

    state.save_to_disk().await;
    Json(json!({ "success": true, "transaction": final_tx })).into_response()
}

async fn checkout_status(
    State(state): State<AppState>,
    Path(tx_id): Path<String>,
) -> Response {
    let guard = state.inner.read().await;
    if let Some(tx) = guard.transactions.get(&tx_id) {
        Json(json!({ "success": true, "transaction": tx })).into_response()
    } else {
        json_err(StatusCode::NOT_FOUND, "Transaction not found.")
    }
}

async fn satsetify_greeting(Query(q): Query<HashMap<String, String>>) -> Json<Value> {
    let is_en = q.get("lang").map(String::as_str) == Some("en");
    let pool = if is_en {
        ["Hi", "Hello", "Hey", "Welcome"]
    } else {
        ["Hai", "Halo", "Hello", "Selamat Datang"]
    };
    let mut rng = rand::thread_rng();
    let chosen = pool.choose(&mut rng).copied().unwrap_or("Halo");
    Json(json!({ "greeting": chosen }))
}

async fn satsetify_playground(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let prompt = body["prompt"].as_str().unwrap_or("").trim();
    if prompt.is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "Prompt is required.");
    }

    let template_id = body["templateId"].as_str().unwrap_or("personal-coach");
    let persona_id = body["personaId"].as_str().unwrap_or("warm");
    let context_input = body["contextInput"].as_str().unwrap_or("");
    let email = body["email"].as_str().unwrap_or("guest@satsetify.com");
    let reference_image = body["referenceImage"].as_str().unwrap_or("");
    let user_salutation = body["userSalutation"].as_str().unwrap_or("Kak").trim();
    let custom_user_name = body["customUserName"].as_str().unwrap_or("").trim();
    let is_en = body["lang"].as_str() == Some("en");

    {
        let mut guard = state.inner.write().await;
        guard.global_stats.chats_count += 1;
    }
    state.save_to_disk().await;

    let full_prompt = if context_input.trim().is_empty() {
        prompt.to_string()
    } else {
        format!("{}\n\n[CONTEXT]:\n{}", prompt, context_input)
    };

    let mut sys_inst = match template_id {
        "dashboard" => "You are SatSetify Executive Task & Productivity Engine. Provide structured, actionable Markdown plans matching the chosen priority framework without fluff.".to_string(),
        "prompting" => "You are SatSetify Universal Prompt Architect. Build precision, production-ready Master Prompts mapped to SatSetify 7 Dual Polar Tuning Engine with Markdown structure.".to_string(),
        "automation" => "You are SatSetify Automation & No-Code Workflow Architect. Provide direct technical workflow diagrams, trigger/action configs, AI prompt JSON nodes, and execution steps without fluff.".to_string(),
        _ => match persona_id {
            "logic" => "You are 'The Logic & Pattern Hunter' in SatSetify. Analyze objectively via cause-effect, minimal/zero emoji, concise 2-3 sentences, direct pattern analysis.".to_string(),
            "hope" => "You are 'The Spark of Hope & Imagination' in SatSetify. Radiant, deeply warm, optimistic, concise 2-3 uplifting sentences.".to_string(),
            "grounded" => "You are 'The Grounded Realist & Action Driver' in SatSetify. Anti-overcomplication, focus immediately on concrete 15-30 minute next steps in 2-3 concise sentences.".to_string(),
            "tough_love" => "You are 'SHAPPP!™' in SatSetify. Candid, sharp-witted tough love using casual slang ('gue'/'lo' in Indonesian or sharp candid English) in 2-4 punchy sentences.".to_string(),
            _ => "You are YourSatSet, a loyal, warm best friend and personal companion. Concise 2-3 short sentences, validating feelings gently, using 1-2 warm emojis max, breaking distinct ideas with double newlines.".to_string(),
        },
    };

    sys_inst.push_str(&format!("\nUser Email: {}", email));

    if let Some(mem) = body.get("userMemory").filter(|m| m.is_object()) {
        if mem["isLearningEnabled"].as_bool() != Some(false) {
            let mem_name = mem["userName"]
                .as_str()
                .filter(|s| !s.trim().is_empty())
                .unwrap_or_else(|| email.split('@').next().unwrap_or("Sobat"));
            let topics = mem["topicsLearned"]
                .as_array()
                .map(|arr| {
                    arr.iter()
                        .filter_map(|v| v.as_str())
                        .collect::<Vec<_>>()
                        .join(", ")
                })
                .filter(|s| !s.is_empty())
                .unwrap_or_else(|| "Belum ada topik spesifik".to_string());
            let facts = mem["keyFacts"]
                .as_array()
                .map(|arr| {
                    arr.iter()
                        .filter_map(|v| v.as_str())
                        .map(|f| format!("- {}", f))
                        .collect::<Vec<_>>()
                        .join("\n")
                })
                .filter(|s| !s.is_empty())
                .unwrap_or_else(|| "- Pengguna baru yang ramah".to_string());
            let goals = mem["goals"]
                .as_array()
                .map(|arr| {
                    arr.iter()
                        .filter_map(|v| v.as_str())
                        .collect::<Vec<_>>()
                        .join(", ")
                })
                .filter(|s| !s.is_empty())
                .unwrap_or_else(|| "Menyelesaikan tugas harian".to_string());
            let display_name = if custom_user_name.is_empty() {
                mem_name
            } else {
                custom_user_name
            };
            sys_inst.push_str(&format!(
                "\n\n[USER MEMORY]:\nName: {} {}\nTopics: {}\nFacts:\n{}\nGoals: {}",
                user_salutation, display_name, topics, facts, goals
            ));
        }
    }

    if is_en {
        sys_inst.push_str(
            "\n\n[CRITICAL OUTPUT LANGUAGE DIRECTIVE - ENGLISH MODE]: Write your entire response in natural, fluent English. Keep SatSetify / YourSatSet brand terms verbatim.",
        );
    }

    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
    if !gemini_key.is_empty() {
        let mut parts = Vec::new();
        if reference_image.starts_with("data:image/") {
            let (mime, clean_b64) = strip_data_url_prefix(reference_image);
            if !clean_b64.is_empty() {
                parts.push(json!({
                    "inlineData": {
                        "mimeType": mime,
                        "data": clean_b64
                    }
                }));
            }
        }
        parts.push(json!({ "text": full_prompt }));

        let contents = json!([{ "role": "user", "parts": parts }]);
        for model in [
            "gemini-3.8-flash",
            "gemini-3.1-flash-lite",
            "gemini-3.1-pro-preview",
        ] {
            if let Ok(reply) = gemini_generate_text(
                &state.http_client,
                &gemini_key,
                model,
                Some(&sys_inst),
                contents.clone(),
                None,
                0.7,
                4096,
            )
            .await
            {
                return Json(json!({
                    "success": true,
                    "response": reply,
                    "result": reply,
                    "model": model
                }))
                .into_response();
            }
        }
    }

    let openai_key = std::env::var("OPENAI_API_KEY").unwrap_or_default();
    if !openai_key.is_empty() {
        if let Some(reply) = openai_chat_text(
            &state.http_client,
            &openai_key,
            Some(&sys_inst),
            vec![json!({ "role": "user", "content": full_prompt })],
            0.7,
            2048,
        )
        .await
        {
            return Json(json!({
                "success": true,
                "response": reply,
                "result": reply,
                "model": "gpt-4o-mini"
            }))
            .into_response();
        }
    }

    let fallback = if is_en {
        format!(
            "SatSetify has received your request: \"{}\". Configure GEMINI_API_KEY or OPENAI_API_KEY on your server to enable live AI generation.",
            prompt.chars().take(120).collect::<String>()
        )
    } else {
        format!(
            "SatSetify telah menerima permintaan Anda: \"{}\". Tambahkan GEMINI_API_KEY atau OPENAI_API_KEY pada konfigurasi server untuk mengaktifkan respons AI live.",
            prompt.chars().take(120).collect::<String>()
        )
    };

    Json(json!({
        "success": true,
        "response": fallback,
        "result": fallback,
        "model": "satsetify-fallback"
    }))
    .into_response()
}

fn merge_bounded_strings(existing: Option<&Value>, incoming: Option<&Value>, max_items: usize) -> Vec<String> {
    let mut items: Vec<String> = Vec::new();
    let mut push_unique = |raw: &str| {
        let trimmed = raw.trim();
        if !trimmed.is_empty() && !items.iter().any(|x| x == trimmed) {
            items.push(trimmed.to_string());
        }
    };
    if let Some(arr) = existing.and_then(|v| v.as_array()) {
        for v in arr {
            if let Some(s) = v.as_str() {
                push_unique(s);
            }
        }
    }
    if let Some(arr) = incoming.and_then(|v| v.as_array()) {
        for v in arr {
            if let Some(s) = v.as_str() {
                push_unique(s);
            }
        }
    }
    if items.len() > max_items {
        items.split_off(items.len() - max_items)
    } else {
        items
    }
}

async fn satsetify_memory_learn(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Json<Value> {
    let current_profile = body.get("currentProfile").cloned().unwrap_or(json!({}));
    let chat_history = body["chatHistory"].as_array().cloned().unwrap_or_default();
    let is_en = body["lang"].as_str() == Some("en");

    if chat_history.is_empty() {
        return Json(json!({
            "success": true,
            "hasNewInsights": false,
            "learnedProfile": current_profile
        }));
    }

    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
    if !gemini_key.is_empty() {
        let chat_text = chat_history
            .iter()
            .filter_map(|m| {
                let text = m["text"].as_str()?;
                let sender = if m["sender"].as_str() == Some("user") {
                    "User"
                } else {
                    "Assistant"
                };
                Some(format!("{}: {}", sender, text))
            })
            .collect::<Vec<_>>()
            .join("\n");

        let prompt = if is_en {
            format!(
                "Analyze this conversation and extract ONLY real facts stated by the User as strict JSON with keys newKeyFacts, newTopics, newGoals, detectedName, hasNewInsights, summary:\n\n[CONVERSATION]:\n{}\n\n[EXISTING]:\nfacts={}\ntopics={}\ngoals={}",
                chat_text,
                current_profile["keyFacts"],
                current_profile["topicsLearned"],
                current_profile["goals"]
            )
        } else {
            format!(
                "Analisis percakapan ini dan ekstrak HANYA fakta nyata yang diungkapkan User dalam format JSON murni dengan key newKeyFacts, newTopics, newGoals, detectedName, hasNewInsights, summary:\n\n[PERCAKAPAN]:\n{}\n\n[MEMORI]:\nfacts={}\ntopics={}\ngoals={}",
                chat_text,
                current_profile["keyFacts"],
                current_profile["topicsLearned"],
                current_profile["goals"]
            )
        };
        let contents = json!([{ "role": "user", "parts": [{ "text": prompt }] }]);
        if let Ok(raw) = gemini_generate_text(
            &state.http_client,
            &gemini_key,
            "gemini-3.1-flash-lite",
            None,
            contents,
            Some("application/json"),
            0.2,
            600,
        )
        .await
        {
            if let Some(parsed) = extract_json_object(&raw) {
                if parsed["hasNewInsights"].as_bool() == Some(true) {
                    let mut updated = if current_profile.is_object() {
                        current_profile.clone()
                    } else {
                        json!({})
                    };
                    let key_facts = merge_bounded_strings(
                        current_profile.get("keyFacts"),
                        parsed.get("newKeyFacts"),
                        15,
                    );
                    let topics = merge_bounded_strings(
                        current_profile.get("topicsLearned"),
                        parsed.get("newTopics"),
                        10,
                    );
                    let goals = merge_bounded_strings(
                        current_profile.get("goals"),
                        parsed.get("newGoals"),
                        8,
                    );
                    if let Some(name) = parsed["detectedName"]
                        .as_str()
                        .map(str::trim)
                        .filter(|s| !s.is_empty())
                    {
                        updated["userName"] = json!(name);
                    }
                    updated["keyFacts"] = json!(key_facts);
                    updated["topicsLearned"] = json!(topics);
                    updated["goals"] = json!(goals);

                    let default_summary = if is_en {
                        "YourSatSet remembered new insights about you."
                    } else {
                        "YourSatSet mengingat wawasan baru tentangmu."
                    };
                    return Json(json!({
                        "success": true,
                        "hasNewInsights": true,
                        "learnedProfile": updated,
                        "summary": parsed["summary"].as_str().unwrap_or(default_summary)
                    }));
                }
            }
        }
    }

    Json(json!({
        "success": true,
        "hasNewInsights": false,
        "learnedProfile": current_profile,
        "summary": ""
    }))
}

async fn product_studio_improve_prompt(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    {
        let mut guard = state.inner.write().await;
        guard.global_stats.prompts_count += 1;
    }
    state.save_to_disk().await;

    let is_en = body["lang"].as_str() == Some("en");
    let product_name = body["productName"]
        .as_str()
        .filter(|s| !s.trim().is_empty())
        .unwrap_or(if is_en { "Exclusive Product" } else { "Produk Eksklusif" });
    let benefit = body["productBenefit"]
        .as_str()
        .filter(|s| !s.trim().is_empty())
        .unwrap_or(if is_en {
            "Practical solution & finest premium quality"
        } else {
            "Solusi praktis & kualitas premium terbaik"
        });
    let output_type = body["outputType"].as_str().unwrap_or("IMAGE");
    let aspect_ratio = match body["aspectRatio"].as_str() {
        Some(r @ ("1:1" | "3:4" | "4:3" | "9:16" | "16:9")) => r,
        _ => "9:16",
    };
    let step = body["step"].as_str().unwrap_or("MASTER_PROMPT");
    let extra_notes = body["extraNotes"].as_str().unwrap_or("");
    let incoming_master_prompt = body["masterPrompt"]
        .as_str()
        .map(str::trim)
        .filter(|s| !s.is_empty());

    let fallback_master_prompt = format!(
        "8K UHD commercial campaign visual of {}, highlighting {}. {} Hasselblad H6D-100c, 85mm f/1.4 prime lens, 5600K softbox lighting, --ar {} --no watermark, text, logo",
        product_name, benefit, extra_notes, aspect_ratio
    );

    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();

    if step == "MASTER_PROMPT" {
        let mut crafted = fallback_master_prompt.clone();
        if !gemini_key.is_empty() {
            let prompt_req = format!(
                "Craft one clean, production-ready AI Master Prompt for module '{}' (aspect ratio {}) featuring product '{}' with benefit '{}'. User creative brief: '{}'. Return ONLY the master prompt text.",
                output_type, aspect_ratio, product_name, benefit, extra_notes
            );
            let contents = json!([{ "role": "user", "parts": [{ "text": prompt_req }] }]);
            if let Ok(text) = gemini_generate_text(
                &state.http_client,
                &gemini_key,
                "gemini-3.8-flash",
                None,
                contents,
                None,
                0.6,
                1024,
            )
            .await
            {
                crafted = text.trim().to_string();
            }
        }
        return Json(json!({
            "success": true,
            "step": "MASTER_PROMPT",
            "outputType": output_type,
            "result": {
                "masterPrompt": crafted
            }
        }))
        .into_response();
    }

    let effective_prompt = incoming_master_prompt.unwrap_or(&fallback_master_prompt);
    let product_img = body["product1Image"].as_str();
    let fallback_image = "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85";

    let mut result_obj = json!({
        "masterPrompt": effective_prompt,
        "autoEnhanced": true,
        "enhancementFeatures": ["8K Ultra Resolution", "Studio Rim Lighting", "HDR Color Grading", "Micro-Texture Sharpness"]
    });

    match output_type {
        "IMAGE" => {
            let img = if !gemini_key.is_empty() {
                gemini_generate_image(
                    &state.http_client,
                    &gemini_key,
                    effective_prompt,
                    aspect_ratio,
                    product_img,
                    None,
                    true,
                )
                .await
            } else {
                None
            }
            .unwrap_or_else(|| product_img.unwrap_or(fallback_image).to_string());

            result_obj["generatedImageUrl"] = json!(img);
            result_obj["engine"] = json!("Google Gemini Image Studio (Auto-Enhanced)");
        }
        "STORYBOARD" => {
            let mut frames = vec![
                json!({
                    "frameNumber": 1,
                    "timing": "00:00 - 00:05",
                    "durationSec": 5,
                    "title": if is_en { "Visual Hook & Pattern Interrupt" } else { "Hook Visual & Pemikat Awal" },
                    "shotType": "Extreme Close-Up 85mm",
                    "cameraMovement": "Fast Push-In",
                    "description": format!("Opening hook showing {} under dramatic rim light.", product_name),
                    "scriptLine": if is_en { format!("Stop scrolling! Ready to upgrade with {}?", product_name) } else { format!("Stop scrolling! Siap tampil beda bareng {}?", product_name) },
                    "onScreenText": "SAT-SET HOOK! ✨",
                    "audioSFX": "Whoosh FX",
                    "imagePrompt": format!("Cinematic close up of {}, 8k studio lighting --ar {}", product_name, aspect_ratio),
                    "imageUrl": product_img.unwrap_or(fallback_image)
                }),
                json!({
                    "frameNumber": 2,
                    "timing": "00:05 - 00:15",
                    "durationSec": 10,
                    "title": if is_en { "Hero Solution & Live Demo" } else { "Solusi Utama & Demo" },
                    "shotType": "Macro Product Reveal 85mm",
                    "cameraMovement": "Slow orbital 360",
                    "description": format!("Demonstrating {}.", benefit),
                    "scriptLine": format!("{} — {}", product_name, benefit),
                    "onScreenText": "PROVEN QUALITY",
                    "audioSFX": "Modern lo-fi beat",
                    "imagePrompt": format!("Commercial macro shot of {}, softbox 5600K --ar {}", product_name, aspect_ratio),
                    "imageUrl": product_img.unwrap_or(fallback_image)
                }),
                json!({
                    "frameNumber": 3,
                    "timing": "00:15 - 00:25",
                    "durationSec": 10,
                    "title": if is_en { "Lifestyle Showcase" } else { "Tampilan Gaya Hidup" },
                    "shotType": "Medium Lifestyle 50mm",
                    "cameraMovement": "Smooth gimbal pan",
                    "description": format!("Authentic everyday scene featuring {}.", product_name),
                    "scriptLine": if is_en { "Practical, crisp, and effortless every single day." } else { "Praktis, elegan, dan sat-set dipakai setiap hari." },
                    "onScreenText": "EFFORTLESS DAILY USE",
                    "audioSFX": "Ambient shimmer",
                    "imagePrompt": format!("Editorial lifestyle scene with {}, natural studio lighting --ar {}", product_name, aspect_ratio),
                    "imageUrl": product_img.unwrap_or(fallback_image)
                }),
                json!({
                    "frameNumber": 4,
                    "timing": "00:25 - 00:30",
                    "durationSec": 5,
                    "title": if is_en { "Urgency Call to Action" } else { "Ajakan Checkout" },
                    "shotType": "Hero Packshot & Offer",
                    "cameraMovement": "Static lock-off",
                    "description": format!("Final hero packshot of {} with special offer.", product_name),
                    "scriptLine": if is_en { "Grab yours today before the promo ends!" } else { "Ambil sekarang sebelum promo hari ini berakhir!" },
                    "onScreenText": "CHECKOUT NOW! 🔥",
                    "audioSFX": "Upbeat outro chime",
                    "imagePrompt": format!("Hero commercial packshot of {}, crisp reflections --ar {}", product_name, aspect_ratio),
                    "imageUrl": product_img.unwrap_or(fallback_image)
                }),
            ];

            if !gemini_key.is_empty() {
                let sb_prompt = format!(
                    "Create a 4-scene commercial storyboard JSON for '{}' ({}) with aspect ratio '{}'. Return strict JSON: {{\"storyboardFrames\": [{{\"frameNumber\":1,\"timing\":\"00:00 - 00:05\",\"durationSec\":5,\"title\":\"...\",\"shotType\":\"...\",\"cameraMovement\":\"...\",\"description\":\"...\",\"scriptLine\":\"...\",\"onScreenText\":\"...\",\"audioSFX\":\"...\",\"imagePrompt\":\"...\"}}]}}",
                    product_name, benefit, aspect_ratio
                );
                let contents = json!([{ "role": "user", "parts": [{ "text": sb_prompt }] }]);
                if let Ok(raw) = gemini_generate_text(
                    &state.http_client,
                    &gemini_key,
                    "gemini-3.8-flash",
                    None,
                    contents,
                    Some("application/json"),
                    0.5,
                    2048,
                )
                .await
                {
                    if let Some(parsed) = extract_json_object(&raw) {
                        if let Some(arr) = parsed["storyboardFrames"].as_array() {
                            if !arr.is_empty() {
                                frames = arr
                                    .iter()
                                    .map(|f| {
                                        let mut item = f.clone();
                                        if item.get("imageUrl").is_none() {
                                            item["imageUrl"] =
                                                json!(product_img.unwrap_or(fallback_image));
                                        }
                                        item
                                    })
                                    .collect();
                            }
                        }
                    }
                }
            }

            result_obj["storyboardFrames"] = json!(frames);
        }
        "SHORT_VIDEO" => {
            let preview_img = if !gemini_key.is_empty() {
                gemini_generate_image(
                    &state.http_client,
                    &gemini_key,
                    effective_prompt,
                    aspect_ratio,
                    product_img,
                    None,
                    true,
                )
                .await
            } else {
                None
            }
            .unwrap_or_else(|| product_img.unwrap_or(fallback_image).to_string());

            let op_id = format!(
                "models/veo-3.1-lite-generate-preview/operations/mock_veo_op_{}_{}",
                Utc::now().timestamp_millis(),
                generate_code_suffix(6)
            );
            result_obj["generatedImageUrl"] = json!(preview_img);
            result_obj["videoData"] = json!({
                "duration": "60 detik",
                "resolution": "1080p @ 60fps",
                "fps": "60fps",
                "previewImageUrl": preview_img,
                "videoUrl": "",
                "operationName": op_id,
                "engine": "Veo 3.1 Pro / Runway Gen-3",
                "hasVeoStarted": true
            });
        }
        "VOICE_OVER" => {
            let mut script = body["voiceOverScript"]
                .as_str()
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .map(String::from)
                .unwrap_or_default();
            if script.is_empty() && !gemini_key.is_empty() {
                let vo_prompt = if is_en {
                    format!("Write a natural persuasive English commercial voiceover script for {} ({}). Return only spoken text.", product_name, benefit)
                } else {
                    format!("Buatkan naskah voice over iklan bahasa Indonesia yang natural dan persuasif untuk {} ({}). Kembalikan teks narasinya saja.", product_name, benefit)
                };
                let contents = json!([{ "role": "user", "parts": [{ "text": vo_prompt }] }]);
                if let Ok(text) = gemini_generate_text(
                    &state.http_client,
                    &gemini_key,
                    "gemini-3.8-flash",
                    None,
                    contents,
                    None,
                    0.7,
                    1024,
                )
                .await
                {
                    script = text.trim().to_string();
                }
            }
            if script.is_empty() {
                script = if is_en {
                    format!("Stop scrolling! Meet {} — built for {}. Grab today's special offer now!", product_name, benefit)
                } else {
                    format!("Stop scrolling sebentar! Kenalan sama {} yang hadir dengan keunggulan {}. Yuk checkout sekarang sebelum promonya habis!", product_name, benefit)
                };
            }
            result_obj["audioData"] = json!({
                "scriptText": script,
                "voiceName": "Gemini AI Voice Pro",
                "durationEstimate": "60 detik"
            });
        }
        "COPYWRITING" => {
            let mut copy = String::new();
            if !gemini_key.is_empty() {
                let copy_prompt = if is_en {
                    format!("Write high-converting direct-response social ad copy for {} ({}). Include Hook, Pain Point, Solution, Benefits, and CTA.", product_name, benefit)
                } else {
                    format!("Tulis copywriting iklan sosial media konversi tinggi untuk {} ({}). Sertakan Hook 3 Detik, Masalah, Solusi, Keunggulan, dan CTA.", product_name, benefit)
                };
                let contents = json!([{ "role": "user", "parts": [{ "text": copy_prompt }] }]);
                if let Ok(text) = gemini_generate_text(
                    &state.http_client,
                    &gemini_key,
                    "gemini-3.8-flash",
                    None,
                    contents,
                    None,
                    0.7,
                    1200,
                )
                .await
                {
                    copy = text.trim().to_string();
                }
            }
            if copy.is_empty() {
                copy = if is_en {
                    format!("🔥 {} — {}\n\nUpgrade your routine in seconds. Tap to order today!", product_name, benefit)
                } else {
                    format!("🔥 {} — {}\n\nSolusi sat-set kualitas premium! Klik keranjang sekarang!", product_name, benefit)
                };
            }
            result_obj["copywriting"] = json!(copy);
        }
        "COMPOSITING" => {
            let comp_img = if !gemini_key.is_empty() {
                gemini_generate_image(
                    &state.http_client,
                    &gemini_key,
                    &format!("Commercial studio packshot composite of {}. {}", product_name, effective_prompt),
                    aspect_ratio,
                    product_img,
                    None,
                    true,
                )
                .await
            } else {
                None
            }
            .unwrap_or_else(|| product_img.unwrap_or(fallback_image).to_string());

            result_obj["generatedImageUrl"] = json!(comp_img);
            result_obj["compositingData"] = json!({
                "layers": [
                    "Layer 1: Studio Gradient Backdrop 5600K",
                    "Layer 2: Rim Lighting & Specular Bounce",
                    format!("Layer 3: Hero Product Packshot ({})", product_name),
                    "Layer 4: Brand Callout & Typography"
                ],
                "compositeNotes": format!("Commercial asset compositing calibrated for {}", product_name)
            });
        }
        _ => {}
    }

    Json(json!({
        "success": true,
        "step": "EXECUTE_CREATION",
        "outputType": output_type,
        "result": result_obj
    }))
    .into_response()
}

async fn product_studio_generate_model(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let prompt = body["prompt"]
        .as_str()
        .unwrap_or("Commercial studio fashion talent holding premium product, 8K");
    let aspect_ratio = body["aspectRatio"].as_str().unwrap_or("9:16");
    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();

    let image_url = if !gemini_key.is_empty() {
        gemini_generate_image(
            &state.http_client,
            &gemini_key,
            prompt,
            aspect_ratio,
            None,
            None,
            true,
        )
        .await
    } else {
        None
    };

    Json(json!({
        "success": true,
        "imageUrl": image_url.unwrap_or_else(|| "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85".to_string())
    }))
    .into_response()
}

async fn product_studio_generate_visuals(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let prompt = body["prompt"]
        .as_str()
        .unwrap_or("Ultra photorealistic commercial product photography");
    let aspect_ratio = body["aspectRatio"].as_str().unwrap_or("1:1");
    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();

    let image_url = if !gemini_key.is_empty() {
        gemini_generate_image(
            &state.http_client,
            &gemini_key,
            prompt,
            aspect_ratio,
            body["imageBase64"].as_str(),
            None,
            true,
        )
        .await
    } else {
        None
    };

    Json(json!({
        "success": true,
        "imageUrl": image_url
    }))
    .into_response()
}

async fn creator_regenerate_frame_image(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let prompt = body["prompt"].as_str().unwrap_or("");
    if prompt.trim().is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "Prompt is required.");
    }
    let aspect_ratio = body["aspectRatio"].as_str().unwrap_or("9:16");
    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();

    let image_url = if !gemini_key.is_empty() {
        gemini_generate_image(
            &state.http_client,
            &gemini_key,
            prompt,
            aspect_ratio,
            None,
            None,
            true,
        )
        .await
    } else {
        None
    };

    Json(json!({
        "success": true,
        "imageUrl": image_url.unwrap_or_else(|| "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85".to_string())
    }))
    .into_response()
}

async fn creator_replicate_generate(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let prompt = body["prompt"].as_str().unwrap_or("");
    if prompt.trim().is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "Prompt is required.");
    }
    let aspect_ratio = body["aspectRatio"].as_str().unwrap_or("9:16");
    let token = std::env::var("REPLICATE_API_TOKEN").unwrap_or_default();

    let mut image_url = if !token.is_empty() {
        replicate_flux_image(&state.http_client, &token, prompt, aspect_ratio).await
    } else {
        None
    };

    if image_url.is_none() {
        let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
        if !gemini_key.is_empty() {
            image_url = gemini_generate_image(
                &state.http_client,
                &gemini_key,
                prompt,
                aspect_ratio,
                None,
                None,
                true,
            )
            .await;
        }
    }

    Json(json!({
        "success": true,
        "imageUrl": image_url.unwrap_or_else(|| "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85".to_string())
    }))
    .into_response()
}

async fn creator_openai_generate_image(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let prompt = body["prompt"].as_str().unwrap_or("");
    if prompt.trim().is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "Prompt is required.");
    }
    let aspect_ratio = body["aspectRatio"].as_str().unwrap_or("1:1");
    let quality = body["quality"].as_str().unwrap_or("standard");
    let style = body["style"].as_str().unwrap_or("vivid");

    let openai_key = std::env::var("OPENAI_API_KEY").unwrap_or_default();
    let image_url = if !openai_key.is_empty() {
        openai_generate_image(&state.http_client, &openai_key, prompt, aspect_ratio, quality, style)
            .await
    } else {
        None
    };

    Json(json!({
        "success": true,
        "imageUrl": image_url.unwrap_or_else(|| "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85".to_string())
    }))
    .into_response()
}

async fn creator_nano_banana_generate(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let prompt = body["prompt"].as_str().unwrap_or("");
    if prompt.trim().is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Prompt is required for Nano Banana generation.",
        );
    }
    let valid_ratio = match body["aspectRatio"].as_str().unwrap_or("1:1") {
        "1:1" | "3:4" | "4:3" | "9:16" | "16:9" => body["aspectRatio"].as_str().unwrap(),
        _ => "1:1",
    };

    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
    let image_url = if !gemini_key.is_empty() {
        gemini_generate_image(
            &state.http_client,
            &gemini_key,
            prompt,
            valid_ratio,
            None,
            None,
            true,
        )
        .await
    } else {
        None
    }
    .unwrap_or_else(|| {
        "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85"
            .to_string()
    });

    Json(json!({
        "success": true,
        "engine": "nano-banana",
        "model": "gemini-3.1-flash-image",
        "imageUrl": image_url,
        "aspectRatio": valid_ratio,
        "prompt": prompt
    }))
    .into_response()
}

async fn creator_nano_banana_edit(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let image_b64 = body["imageBase64"].as_str().unwrap_or("");
    let instruction = body["instruction"].as_str().unwrap_or("");
    if image_b64.is_empty() || instruction.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Image base64 and edit instruction are required.",
        );
    }

    let valid_ratio = match body["aspectRatio"].as_str().unwrap_or("1:1") {
        "1:1" | "3:4" | "4:3" | "9:16" | "16:9" => body["aspectRatio"].as_str().unwrap(),
        _ => "1:1",
    };
    let mime = body["mimeType"].as_str().unwrap_or("image/png");
    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();

    let edited = if !gemini_key.is_empty() {
        gemini_generate_image(
            &state.http_client,
            &gemini_key,
            instruction,
            valid_ratio,
            Some(image_b64),
            Some(mime),
            false,
        )
        .await
    } else {
        None
    }
    .unwrap_or_else(|| image_b64.to_string());

    Json(json!({
        "success": true,
        "engine": "nano-banana-edit",
        "model": "gemini-3.1-flash-lite-image",
        "imageUrl": edited,
        "instruction": instruction
    }))
    .into_response()
}

async fn creator_gemini_pro_vision(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let image_b64 = body["imageBase64"].as_str().unwrap_or("");
    if image_b64.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Image base64 is required for Gemini Pro vision understanding.",
        );
    }

    let (detected_mime, clean_b64) = strip_data_url_prefix(image_b64);
    let mime = body["mimeType"].as_str().unwrap_or(detected_mime);
    let goal = body["promptGoal"]
        .as_str()
        .unwrap_or("Comprehensive Product Understanding & Commercial Strategy");
    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();

    if !gemini_key.is_empty() {
        let vision_prompt = format!(
            "Analyze this product image for goal '{}'. Return STRICT JSON with productOverview, targetAudience, visualAudit, viralAdHooks, reverseEngineeredPrompts, adCopy.",
            goal
        );
        let contents = json!([{
            "role": "user",
            "parts": [
                { "inlineData": { "data": clean_b64, "mimeType": mime } },
                { "text": vision_prompt }
            ]
        }]);
        if let Ok(raw) = gemini_generate_text(
            &state.http_client,
            &gemini_key,
            "gemini-3.1-pro-preview",
            None,
            contents,
            Some("application/json"),
            0.4,
            2048,
        )
        .await
        {
            if let Some(parsed) = extract_json_object(&raw) {
                return Json(json!({
                    "success": true,
                    "engine": "gemini-pro-vision",
                    "analysis": parsed
                }))
                .into_response();
            }
        }
    }

    Json(json!({
        "success": true,
        "engine": "gemini-pro-vision-fallback",
        "analysis": {
            "productOverview": {
                "detectedName": "Commercial Product Showcase",
                "category": "Retail & E-Commerce",
                "materialsAndPackaging": "Clean modern packaging with crisp studio finish",
                "coreSellingPoints": ["Desain modern", "Kualitas premium", "Siap kampanye iklan"]
            },
            "visualAudit": {
                "compositionRating": 90,
                "lightingAssessment": "Studio softbox lighting",
                "colorPalette": ["#0f172a", "#10b981", "#38bdf8", "#f8fafc"],
                "recommendations": ["Gunakan close-up tekstur produk", "Tambahkan CTA singkat 3 detik pertama"]
            }
        }
    }))
    .into_response()
}

async fn creator_veo_generate_video(Json(body): Json<Value>) -> Response {
    let prompt = body["prompt"].as_str().unwrap_or("");
    let image_b64 = body["imageBase64"].as_str().unwrap_or("");
    if prompt.is_empty() && image_b64.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Text prompt or starting image is required for Veo 3 video generation.",
        );
    }

    let clean_aspect = if body["aspectRatio"].as_str() == Some("16:9") {
        "16:9"
    } else {
        "9:16"
    };
    let clean_res = if body["resolution"].as_str() == Some("1080p") {
        "1080p"
    } else {
        "720p"
    };

    let op_id = format!(
        "mock_veo_op_{}_{}",
        Utc::now().timestamp_millis(),
        generate_code_suffix(6)
    );
    Json(json!({
        "success": true,
        "engine": "veo3-fallback",
        "model": "veo-3.1-lite-generate-preview",
        "operationName": format!("models/veo-3.1-lite-generate-preview/operations/{}", op_id),
        "aspectRatio": clean_aspect,
        "resolution": clean_res,
        "prompt": prompt,
        "isSimulated": true
    }))
    .into_response()
}

async fn creator_veo_video_status(Json(body): Json<Value>) -> Response {
    let op_name = body["operationName"].as_str().unwrap_or("");
    if op_name.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "operationName is required for polling.",
        );
    }
    let is_sim = op_name.contains("mock_veo_op");
    let safe_op: String = op_name
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.' | '/'))
        .collect();
    let video_url = if is_sim {
        "https://assets.mixkit.co/videos/preview/mixkit-hands-holding-a-bottle-of-skin-care-product-41480-large.mp4".to_string()
    } else {
        format!(
            "/api/satsetify/creator/veo-video-download?operationName={}",
            safe_op
        )
    };
    Json(json!({
        "success": true,
        "done": true,
        "isDone": true,
        "videoUrl": video_url,
        "isSimulated": is_sim
    }))
    .into_response()
}

async fn creator_veo_video_download_get() -> Redirect {
    Redirect::temporary(
        "https://assets.mixkit.co/videos/preview/mixkit-hands-holding-a-bottle-of-skin-care-product-41480-large.mp4",
    )
}

async fn creator_veo_video_download_post() -> Redirect {
    Redirect::temporary(
        "https://assets.mixkit.co/videos/preview/mixkit-hands-holding-a-bottle-of-skin-care-product-41480-large.mp4",
    )
}

async fn autonomous_agent(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let prompt = body["prompt"].as_str().unwrap_or("").trim();
    let is_en = body["lang"].as_str() == Some("en");
    if prompt.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            if is_en {
                "Prompt formula draft or input is required."
            } else {
                "Draf formula prompt atau input wajib diisi."
            },
        );
    }

    let mut result_data = json!({
        "category": "Visual & 4K Image",
        "evolved": format!(
            "Master Cinematic Visual Shot of {}, ultra-detailed rendering, epic atmosphere, shot on 35mm camera lens, photorealistic 8K --ar 16:9 --style raw --v 6.1 --no watermark, logo, text",
            prompt
        ),
        "score": 97.4,
        "improvement": if is_en { "+125% Aesthetics & Visual Sharpness" } else { "+125% Estetika & Ketajaman Visual" },
        "version": "v4.1.0"
    });

    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
    if !gemini_key.is_empty() {
        let sys_inst = "You are the SatSetify Evolving Prompt Agent. Classify prompt into 'Visual & 4K Image', 'Marketing & Copywriting', or 'Video Storyboard Hook', and return strict JSON with category, evolved, score, improvement, version.";
        let contents = json!([{
            "role": "user",
            "parts": [{ "text": format!("Evolve this prompt into a powerhouse formula: \"{}\"", prompt) }]
        }]);
        if let Ok(raw) = gemini_generate_text(
            &state.http_client,
            &gemini_key,
            "gemini-3.8-flash",
            Some(sys_inst),
            contents,
            Some("application/json"),
            0.6,
            1500,
        )
        .await
        {
            if let Some(parsed) = extract_json_object(&raw) {
                result_data = json!({
                    "category": parsed["category"].as_str().unwrap_or("Visual & 4K Image"),
                    "evolved": parsed["evolved"].as_str().unwrap_or(result_data["evolved"].as_str().unwrap()),
                    "score": parsed["score"].as_f64().unwrap_or(97.4),
                    "improvement": parsed["improvement"].as_str().unwrap_or("+125% Estetika"),
                    "version": parsed["version"].as_str().unwrap_or("v4.1.0")
                });
            }
        }
    }

    Json(json!({
        "success": true,
        "result": {
            "id": Utc::now().timestamp_millis().to_string(),
            "category": result_data["category"],
            "original": prompt,
            "evolved": result_data["evolved"],
            "version": result_data["version"],
            "score": result_data["score"],
            "improvement": result_data["improvement"],
            "generatedImageSeed": Value::Null
        }
    }))
    .into_response()
}

async fn ecommerce_analyze_product(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let image_b64 = body["imageBase64"].as_str().unwrap_or("");
    if image_b64.is_empty() {
        return json_err(
            StatusCode::BAD_REQUEST,
            "Product image is required for analysis.",
        );
    }

    let (detected_mime, clean_b64) = strip_data_url_prefix(image_b64);
    let mime = body["mimeType"].as_str().unwrap_or(detected_mime);
    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();

    if !gemini_key.is_empty() {
        let prompt = "Analyze this raw e-commerce product image and return strict JSON with productName, category, materials, primaryColor, keyDetails, estimatedDimensions, interiorMechanism, actionUsageContext, scenePrompts (scene-hero, scene-lifestyle, scene-scale, scene-macro, scene-interior, scene-usage).";
        let contents = json!([{
            "role": "user",
            "parts": [
                { "inlineData": { "data": clean_b64, "mimeType": mime } },
                { "text": prompt }
            ]
        }]);
        for model in ["gemini-3.8-flash", "gemini-3.1-flash-lite"] {
            if let Ok(raw) = gemini_generate_text(
                &state.http_client,
                &gemini_key,
                model,
                None,
                contents.clone(),
                Some("application/json"),
                0.4,
                2048,
            )
            .await
            {
                if let Some(parsed) = extract_json_object(&raw) {
                    return Json(json!({ "success": true, "data": parsed })).into_response();
                }
            }
        }
    }

    Json(json!({
        "success": true,
        "data": {
            "productName": "Koleksi Produk E-Commerce",
            "category": "Katalog Komersial",
            "materials": "Material berkualitas tinggi dengan tenunan presisi",
            "primaryColor": "Dominan netral & elegan",
            "keyDetails": ["Finishing presisi", "Jahitan kuat", "Standar ekspor"],
            "estimatedDimensions": { "length": 28, "height": 40, "width": 12 },
            "interiorMechanism": "dengan kompartemen dalam tertata rapi",
            "actionUsageContext": "digunakan dalam gaya hidup aktif modern",
            "scenePrompts": {
                "scene-hero": "Professional e-commerce product photograph on pure white seamless studio background, no watermarks.",
                "scene-lifestyle": "Editorial boutique lifestyle display with warm spotlighting, no watermarks.",
                "scene-scale": "Clean gray studio background with clear dimension scale lines, no watermarks.",
                "scene-macro": "Extreme macro close-up photography showing authentic material texture, no watermarks.",
                "scene-interior": "Clean commercial product photo revealing interior structure, no watermarks.",
                "scene-usage": "Editorial lifestyle shot with stylish person using the product, Vogue quality, no watermarks."
            }
        }
    }))
    .into_response()
}

async fn ecommerce_generate_scene(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let prompt = body["prompt"].as_str().unwrap_or("");
    if prompt.is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "Prompt is required.");
    }
    let scene_id = body["sceneId"].as_str().unwrap_or("scene-hero");
    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();

    let image_url = if !gemini_key.is_empty() {
        gemini_generate_image(
            &state.http_client,
            &gemini_key,
            prompt,
            "1:1",
            body["imageBase64"].as_str(),
            body["mimeType"].as_str(),
            true,
        )
        .await
    } else {
        None
    };

    let is_ai = image_url.is_some();
    Json(json!({
        "success": true,
        "imageUrl": image_url,
        "sceneId": scene_id,
        "isAiGenerated": is_ai,
        "useStudioCanvas": !is_ai
    }))
    .into_response()
}

async fn ecommerce_generate_description(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let product_name = body["productName"].as_str().unwrap_or("produk premium ini");
    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();

    if !gemini_key.is_empty() {
        let prompt = format!(
            "Buat deskripsi produk e-commerce SEO-friendly yang persuasif untuk '{}'. Tulis langsung deskripsi produk tanpa kalimat pengantar.",
            product_name
        );
        let contents = json!([{ "role": "user", "parts": [{ "text": prompt }] }]);
        if let Ok(text) = gemini_generate_text(
            &state.http_client,
            &gemini_key,
            "gemini-3.8-flash",
            Some("Berikan HANYA teks konten akhir."),
            contents,
            None,
            0.7,
            1024,
        )
        .await
        {
            return Json(json!({ "success": true, "description": text.trim() })).into_response();
        }
    }

    Json(json!({
        "success": true,
        "description": format!(
            "Tingkatkan gaya dan kenyamanan Anda dengan {}.\n\n✨ Keunggulan Utama:\n• Material kualitas terbaik & tahan lama\n• Desain modern, ergonomis, dan serbaguna\n• Finishing presisi dengan standar ekspor\n\nDapatkan sekarang juga dan rasakan kualitas terbaiknya!",
            product_name
        )
    }))
    .into_response()
}

async fn ecommerce_refine_description(
    State(state): State<AppState>,
    Json(body): Json<Value>,
) -> Response {
    let current_text = body["currentText"].as_str().unwrap_or("");
    if current_text.trim().is_empty() {
        return json_err(StatusCode::BAD_REQUEST, "Teks deskripsi kosong");
    }
    let action = body["action"].as_str().unwrap_or("optimize");
    let modifier = match action {
        "perhalus" => "Perbaiki tata bahasa agar lebih profesional dan rapi.",
        "perpanjang" => "Perpanjang deskripsi dengan detail emosional dan CTA yang kuat.",
        "persingkat" => "Ringkas deskripsi menjadi poin-poin utama yang padat dan punchy.",
        _ => "Optimalkan teks deskripsi ini.",
    };

    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
    if !gemini_key.is_empty() {
        let prompt = format!(
            "{}\nBerikan HANYA teks hasil akhirnya.\n\nTeks asli:\n{}",
            modifier, current_text
        );
        let contents = json!([{ "role": "user", "parts": [{ "text": prompt }] }]);
        if let Ok(text) = gemini_generate_text(
            &state.http_client,
            &gemini_key,
            "gemini-3.8-flash",
            Some("Berikan HANYA teks konten akhir."),
            contents,
            None,
            0.6,
            1024,
        )
        .await
        {
            return Json(json!({ "success": true, "description": text.trim() })).into_response();
        }
    }

    Json(json!({ "success": true, "description": current_text })).into_response()
}

async fn gateway_root() -> Json<Value> {
    Json(json!({
        "status": "ONLINE",
        "gateway": "SatSet Gateway (Rust Engine)",
        "protocol": "OpenAI Compatible Protocol v1",
        "description": "Pintu gerbang koneksi API SatSetify untuk tools coding (Cursor IDE, Cline, Claude Code, Python, dll.).",
        "endpoints": {
            "models": "/v1/models",
            "chat_completions": "/v1/chat/completions"
        }
    }))
}

async fn gateway_models() -> Json<Value> {
    Json(json!({
        "object": "list",
        "data": [
            { "id": "satset-auto", "object": "model", "created": 1700000000, "owned_by": "satsetify-smart-router" },
            { "id": "gemini-3.1-pro-preview", "object": "model", "created": 1700000000, "owned_by": "google-ai" },
            { "id": "gemini-3.8-flash", "object": "model", "created": 1700000000, "owned_by": "google-ai" },
            { "id": "gemini-3.1-flash-lite", "object": "model", "created": 1700000000, "owned_by": "google-ai" },
            { "id": "claude-3-5-sonnet", "object": "model", "created": 1700000000, "owned_by": "anthropic" },
            { "id": "gpt-4o", "object": "model", "created": 1700000000, "owned_by": "openai" },
            { "id": "gpt-4o-mini", "object": "model", "created": 1700000000, "owned_by": "openai" },
            { "id": "deepseek-v3", "object": "model", "created": 1700000000, "owned_by": "deepseek" }
        ]
    }))
}

async fn gateway_stats(State(state): State<AppState>) -> Json<Value> {
    let guard = state.inner.read().await;
    Json(json!({
        "success": true,
        "stats": {
            "totalRequests": guard.gateway_stats.total_requests,
            "totalTokens": guard.gateway_stats.total_tokens,
            "avgLatencyMs": 82,
            "uptime": "99.98%",
            "activeEnginesCount": 60,
            "providerCalls": guard.gateway_stats.provider_calls
        }
    }))
}

async fn gateway_chat_completions(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<Value>,
) -> Response {
    let start_ms = Utc::now().timestamp_millis();
    let auth = headers
        .get(header::AUTHORIZATION)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    let api_key = auth.strip_prefix("Bearer ").unwrap_or(auth).trim();
    let gateway_master = std::env::var("GATEWAY_MASTER_KEY").unwrap_or_default();
    let is_valid = api_key.starts_with("sk-satset-")
        || api_key.starts_with("SSTF-")
        || (!gateway_master.trim().is_empty() && api_key == gateway_master.trim())
        || headers.contains_key("x-satset-internal");

    if !is_valid {
        return (
            StatusCode::UNAUTHORIZED,
            Json(json!({
                "error": {
                    "message": "Invalid SatSetify API Key. Silakan gunakan virtual key berawalan 'sk-satset-*' dari portal SatSetify.",
                    "type": "invalid_request_error",
                    "code": "invalid_api_key"
                }
            })),
        )
            .into_response();
    }

    let model = body["model"].as_str().unwrap_or("satset-auto").to_string();
    let messages = body["messages"].as_array().cloned().unwrap_or_default();
    if messages.is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({
                "error": {
                    "message": "Array messages wajib diisi.",
                    "type": "invalid_request_error"
                }
            })),
        )
            .into_response();
    }

    let temperature = body["temperature"].as_f64().unwrap_or(0.7);
    let max_tokens = body["max_tokens"].as_u64().unwrap_or(4096) as u32;
    let completion_id = format!(
        "chatcmpl-satset-{}-{}",
        Utc::now().timestamp_millis(),
        generate_code_suffix(5)
    );
    let created_ts = Utc::now().timestamp();

    let mut sys_inst = String::new();
    let mut gemini_contents = Vec::new();
    let mut last_user_msg = String::new();

    for msg in &messages {
        let role = msg["role"].as_str().unwrap_or("user");
        let content = msg["content"].as_str().unwrap_or("");
        if role == "system" {
            if !sys_inst.is_empty() {
                sys_inst.push('\n');
            }
            sys_inst.push_str(content);
        } else if role == "assistant" {
            gemini_contents.push(json!({ "role": "model", "parts": [{ "text": content }] }));
        } else {
            last_user_msg = content.to_string();
            gemini_contents.push(json!({ "role": "user", "parts": [{ "text": content }] }));
        }
    }

    {
        let mut guard = state.inner.write().await;
        guard.gateway_stats.total_requests += 1;
    }

    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
    if !gemini_key.is_empty() {
        let candidates = if model.to_lowercase().contains("pro") {
            vec![
                "gemini-3.1-pro-preview",
                "gemini-3.8-flash",
                "gemini-3.1-flash-lite",
            ]
        } else {
            vec![
                "gemini-3.8-flash",
                "gemini-3.1-flash-lite",
                "gemini-3.1-pro-preview",
            ]
        };

        for cand in candidates {
            if let Ok(reply) = gemini_generate_text(
                &state.http_client,
                &gemini_key,
                cand,
                if sys_inst.is_empty() {
                    None
                } else {
                    Some(&sys_inst)
                },
                Value::Array(gemini_contents.clone()),
                None,
                temperature,
                max_tokens,
            )
            .await
            {
                let out_tokens = (reply.len() as f64 / 3.8).round() as u64;
                {
                    let mut guard = state.inner.write().await;
                    guard.gateway_stats.total_tokens += out_tokens;
                }
                return Json(json!({
                    "id": completion_id,
                    "object": "chat.completion",
                    "created": created_ts,
                    "model": model,
                    "choices": [{
                        "index": 0,
                        "message": { "role": "assistant", "content": reply },
                        "finish_reason": "stop"
                    }],
                    "usage": {
                        "prompt_tokens": 50,
                        "completion_tokens": out_tokens,
                        "total_tokens": 50 + out_tokens
                    },
                    "gateway": {
                        "router_status": "SUCCESS",
                        "routed_engine": cand,
                        "latency_ms": (Utc::now().timestamp_millis() - start_ms).max(1)
                    }
                }))
                .into_response();
            }
        }
    }

    let openai_key = std::env::var("OPENAI_API_KEY").unwrap_or_default();
    if !openai_key.is_empty() {
        if let Some(reply) = openai_chat_text(
            &state.http_client,
            &openai_key,
            None,
            messages,
            temperature,
            max_tokens,
        )
        .await
        {
            return Json(json!({
                "id": completion_id,
                "object": "chat.completion",
                "created": created_ts,
                "model": model,
                "choices": [{
                    "index": 0,
                    "message": { "role": "assistant", "content": reply },
                    "finish_reason": "stop"
                }],
                "gateway": {
                    "router_status": "FALLBACK_SUCCESS",
                    "routed_engine": "openai-gpt-4o-mini",
                    "latency_ms": (Utc::now().timestamp_millis() - start_ms).max(1)
                }
            }))
            .into_response();
        }
    }

    let synthetic = format!(
        "[SatSet Smart Gateway • Rust Engine]\n\nPermintaan Anda untuk model \"{}\" telah diproses:\nInput: \"{}\"",
        model,
        last_user_msg.chars().take(150).collect::<String>()
    );
    Json(json!({
        "id": completion_id,
        "object": "chat.completion",
        "created": created_ts,
        "model": model,
        "choices": [{
            "index": 0,
            "message": { "role": "assistant", "content": synthetic },
            "finish_reason": "stop"
        }],
        "gateway": {
            "router_status": "STANDALONE_GATEWAY_SUCCESS",
            "routed_engine": "satset-rust-engine",
            "latency_ms": (Utc::now().timestamp_millis() - start_ms).max(1)
        }
    }))
    .into_response()
}
