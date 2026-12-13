use lettre::message::{header::ContentType, Mailbox};
use lettre::transport::smtp::authentication::Credentials;
use lettre::{AsyncSmtpTransport, AsyncTransport, Message, Tokio1Executor};
use reqwest::Client;
use serde_json::{json, Value};

pub fn strip_data_url_prefix(data_url: &str) -> (&str, &str) {
    if let Some(rest) = data_url.strip_prefix("data:") {
        if let Some((meta, payload)) = rest.split_once(";base64,") {
            return (meta, payload);
        }
    }
    ("image/jpeg", data_url)
}

pub async fn gemini_generate_text(
    client: &Client,
    api_key: &str,
    model: &str,
    system_instruction: Option<&str>,
    contents: Value,
    response_mime_type: Option<&str>,
    temperature: f64,
    max_output_tokens: u32,
) -> Result<String, String> {
    let url = format!(
        "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent?key={}",
        model, api_key
    );

    let mut generation_config = json!({
        "temperature": temperature.clamp(0.0, 2.0),
        "maxOutputTokens": max_output_tokens.min(8192)
    });

    if let Some(mime) = response_mime_type {
        generation_config["responseMimeType"] = json!(mime);
    }

    let mut body = json!({
        "contents": contents,
        "generationConfig": generation_config
    });

    if let Some(sys) = system_instruction {
        if !sys.trim().is_empty() {
            body["systemInstruction"] = json!({
                "parts": [{ "text": sys }]
            });
        }
    }

    let resp = client
        .post(&url)
        .header("User-Agent", "aistudio-build")
        .json(&body)
        .send()
        .await
        .map_err(|e| format!("Gemini request failed: {}", e))?;

    let status = resp.status();
    let val: Value = resp
        .json()
        .await
        .map_err(|e| format!("Gemini JSON parse failed: {}", e))?;

    if !status.is_success() {
        return Err(format!("Gemini HTTP {}: {}", status, val));
    }

    let text = val["candidates"]
        .as_array()
        .and_then(|c| c.first())
        .and_then(|c| c["content"]["parts"].as_array())
        .map(|parts| {
            parts
                .iter()
                .filter_map(|p| p["text"].as_str())
                .collect::<Vec<_>>()
                .join("")
        })
        .unwrap_or_default();

    if text.trim().is_empty() {
        Err("Gemini returned empty text".to_string())
    } else {
        Ok(text)
    }
}

pub async fn gemini_generate_image(
    client: &Client,
    api_key: &str,
    prompt: &str,
    aspect_ratio: &str,
    input_image_base64: Option<&str>,
    mime_type: Option<&str>,
    high_quality: bool,
) -> Option<String> {
    let valid_ratio = match aspect_ratio {
        "1:1" | "3:4" | "4:3" | "9:16" | "16:9" => aspect_ratio,
        _ => "1:1",
    };

    let model = if high_quality {
        "gemini-3.1-flash-image"
    } else {
        "gemini-3.1-flash-lite-image"
    };

    let mut parts = Vec::new();
    if let Some(img) = input_image_base64 {
        let (detected_mime, clean_b64) = strip_data_url_prefix(img);
        let final_mime = mime_type.unwrap_or(detected_mime);
        parts.push(json!({
            "inlineData": {
                "data": clean_b64,
                "mimeType": final_mime
            }
        }));
    }
    parts.push(json!({ "text": prompt }));

    let url = format!(
        "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent?key={}",
        model, api_key
    );

    let body = json!({
        "contents": [{ "role": "user", "parts": parts }],
        "generationConfig": {
            "responseModalities": ["IMAGE", "TEXT"],
            "imageConfig": {
                "aspectRatio": valid_ratio
            }
        }
    });

    let resp = client
        .post(&url)
        .header("User-Agent", "aistudio-build")
        .json(&body)
        .send()
        .await
        .ok()?;

    if !resp.status().is_success() {
        return None;
    }

    let val: Value = resp.json().await.ok()?;
    let parts_out = val["candidates"]
        .as_array()?
        .first()?["content"]["parts"]
        .as_array()?;

    for part in parts_out {
        if let Some(inline) = part.get("inlineData") {
            if let Some(data) = inline["data"].as_str() {
                let mime = inline["mimeType"].as_str().unwrap_or("image/png");
                return Some(format!("data:{};base64,{}", mime, data));
            }
        }
    }
    None
}

pub async fn openai_chat_text(
    client: &Client,
    api_key: &str,
    system_instruction: Option<&str>,
    messages: Vec<Value>,
    temperature: f64,
    max_tokens: u32,
) -> Option<String> {
    let mut final_messages = Vec::new();
    if let Some(sys) = system_instruction {
        if !sys.trim().is_empty() {
            final_messages.push(json!({ "role": "system", "content": sys }));
        }
    }
    final_messages.extend(messages);

    let body = json!({
        "model": "gpt-4o-mini",
        "messages": final_messages,
        "temperature": temperature.clamp(0.0, 2.0),
        "max_tokens": max_tokens.min(4096)
    });

    let resp = client
        .post("https://api.openai.com/v1/chat/completions")
        .bearer_auth(api_key)
        .json(&body)
        .send()
        .await
        .ok()?;

    if !resp.status().is_success() {
        return None;
    }

    let val: Value = resp.json().await.ok()?;
    val["choices"]
        .as_array()?
        .first()?["message"]["content"]
        .as_str()
        .map(String::from)
}

pub async fn openai_generate_image(
    client: &Client,
    api_key: &str,
    prompt: &str,
    aspect_ratio: &str,
    quality: &str,
    style: &str,
) -> Option<String> {
    let size = match aspect_ratio {
        "9:16" | "3:4" | "4:5" => "1024x1792",
        "16:9" | "4:3" => "1792x1024",
        _ => "1024x1024",
    };

    let body = json!({
        "model": "dall-e-3",
        "prompt": prompt,
        "n": 1,
        "size": size,
        "quality": quality,
        "style": style,
        "response_format": "url"
    });

    let resp = client
        .post("https://api.openai.com/v1/images/generations")
        .bearer_auth(api_key)
        .json(&body)
        .send()
        .await
        .ok()?;

    if !resp.status().is_success() {
        return None;
    }

    let val: Value = resp.json().await.ok()?;
    val["data"]
        .as_array()?
        .first()?["url"]
        .as_str()
        .map(String::from)
}

pub async fn replicate_flux_image(
    client: &Client,
    token: &str,
    prompt: &str,
    aspect_ratio: &str,
) -> Option<String> {
    let valid_ratio = match aspect_ratio {
        "1:1" | "16:9" | "9:16" | "4:5" | "3:4" | "4:3" => aspect_ratio,
        _ => "9:16",
    };

    let body = json!({
        "input": {
            "prompt": prompt,
            "aspect_ratio": valid_ratio,
            "output_format": "webp",
            "output_quality": 92
        }
    });

    let resp = client
        .post("https://api.replicate.com/v1/models/black-forest-labs/flux-schnell/predictions")
        .bearer_auth(token)
        .header("Prefer", "wait=30")
        .json(&body)
        .send()
        .await
        .ok()?;

    if !resp.status().is_success() {
        return None;
    }

    let val: Value = resp.json().await.ok()?;
    if let Some(arr) = val["output"].as_array() {
        return arr.first().and_then(|v| v.as_str()).map(String::from);
    }
    val["output"].as_str().map(String::from)
}

pub fn escape_html(value: &str) -> String {
    let mut out = String::with_capacity(value.len());
    for ch in value.chars() {
        match ch {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&#39;"),
            _ => out.push(ch),
        }
    }
    out
}

pub async fn send_trial_promo_email(to_email: &str, promo_code: &str) -> Result<(), String> {
    let smtp_user = std::env::var("SMTP_USER").unwrap_or_default();
    let smtp_pass = std::env::var("SMTP_PASS").unwrap_or_default();
    if smtp_user.trim().is_empty() || smtp_pass.trim().is_empty() {
        return Err("SMTP_USER/SMTP_PASS not configured".to_string());
    }

    let smtp_host = std::env::var("SMTP_HOST").unwrap_or_else(|_| "smtp.gmail.com".to_string());
    let smtp_port: u16 = std::env::var("SMTP_PORT")
        .ok()
        .and_then(|s| s.parse().ok())
        .unwrap_or(465);
    let sender_name =
        std::env::var("SMTP_FROM_NAME").unwrap_or_else(|_| "SatSetify AI".to_string());
    let sender_addr = std::env::var("SMTP_FROM_EMAIL")
        .ok()
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| smtp_user.clone());
    let public_url = std::env::var("PUBLIC_URL")
        .unwrap_or_else(|_| "https://satsetify.ai.studio".to_string());

    let encoded_email: String = to_email
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || matches!(c, '@' | '.' | '_' | '-' | '+'))
        .collect();
    let direct_login_url = format!("{}?code={}&email={}", public_url, promo_code, encoded_email);
    let safe_promo_code = escape_html(promo_code);
    let safe_login_url = escape_html(&direct_login_url);

    let html_body = format!(
        r#"<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Kode Akses SSTF SatSetify</title></head>
<body style="margin:0;padding:0;background-color:#020617;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#020617;padding:30px 15px;">
    <tr><td align="center">
      <table width="100%" style="max-width:600px;background-color:#0b1120;border-radius:24px;border:1px solid #1e293b;padding:36px 28px;">
        <tr><td>
          <h1 style="color:#f8fafc;font-size:22px;font-weight:800;margin:0 0 12px 0;text-align:center;">
            Akses Uji Coba SatSetify Kamu Siap!
          </h1>
          <p style="color:#94a3b8;font-size:15px;line-height:1.6;margin:0 0 24px 0;text-align:center;">
            Gunakan kode akses SSTF di bawah ini untuk mencoba seluruh layanan SatSetify secara gratis.
          </p>
          <div style="background-color:#030712;border:1.5px dashed #10b981;border-radius:16px;padding:20px;text-align:center;margin-bottom:24px;">
            <div style="color:#10b981;font-size:11px;font-weight:800;letter-spacing:2px;margin-bottom:6px;">KODE AKSES SSTF KAMU</div>
            <div style="font-family:monospace;font-size:28px;font-weight:900;color:#ffffff;letter-spacing:3px;">{promo_code}</div>
          </div>
          <a href="{direct_login_url}" style="display:block;background:#10b981;color:#020617;font-size:16px;font-weight:800;text-decoration:none;padding:16px 28px;border-radius:14px;text-align:center;">
            Sat-Set Sekarang
          </a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>"#,
        promo_code = safe_promo_code,
        direct_login_url = safe_login_url
    );

    let from_mailbox: Mailbox = format!("{} <{}>", sender_name, sender_addr)
        .parse()
        .or_else(|_| sender_addr.parse())
        .map_err(|e| format!("Invalid sender mailbox: {}", e))?;
    let to_mailbox: Mailbox = to_email
        .parse()
        .map_err(|e| format!("Invalid recipient mailbox: {}", e))?;

    let email = Message::builder()
        .from(from_mailbox)
        .to(to_mailbox)
        .subject(format!("Tiket Akses SSTF SatSetify Kamu [{}]", promo_code))
        .header(ContentType::TEXT_HTML)
        .body(html_body)
        .map_err(|e| format!("Failed building email: {}", e))?;

    let creds = Credentials::new(smtp_user, smtp_pass);
    let mailer = if smtp_port == 465 {
        AsyncSmtpTransport::<Tokio1Executor>::relay(&smtp_host)
            .map_err(|e| format!("SMTP TLS error: {}", e))?
            .port(smtp_port)
            .credentials(creds)
            .build()
    } else {
        AsyncSmtpTransport::<Tokio1Executor>::starttls_relay(&smtp_host)
            .map_err(|e| format!("SMTP STARTTLS error: {}", e))?
            .port(smtp_port)
            .credentials(creds)
            .build()
    };

    mailer
        .send(email)
        .await
        .map_err(|e| format!("SMTP send failed: {}", e))?;

    Ok(())
}
