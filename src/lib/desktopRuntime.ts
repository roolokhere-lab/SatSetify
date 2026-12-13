const DEFAULT_ONLINE_API_BASE_URL = "https://satsetify.ai.studio";

declare global {
  interface Window {
    __TAURI__?: unknown;
    __TAURI_INTERNALS__?: unknown;
    __satsetifyApiBridgeInstalled?: boolean;
  }
}

export function isTauriRuntime(): boolean {
  if (typeof window === "undefined") return false;
  return (
    "__TAURI_INTERNALS__" in window ||
    "__TAURI__" in window ||
    window.location.protocol === "tauri:" ||
    window.location.hostname === "tauri.localhost"
  );
}

export function getDesktopApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_API_BASE_URL || "").trim().replace(/\/+$/, "");
  if (configured) {
    return configured;
  }
  return isTauriRuntime() ? DEFAULT_ONLINE_API_BASE_URL : "";
}

function shouldProxyPath(pathnameOrUrl: string): boolean {
  return (
    pathnameOrUrl.startsWith("/api/") ||
    pathnameOrUrl === "/api" ||
    pathnameOrUrl.startsWith("/v1/") ||
    pathnameOrUrl === "/v1" ||
    pathnameOrUrl.startsWith("/sstf-trial")
  );
}

export function resolveDesktopApiUrl(input: string): string {
  const baseUrl = getDesktopApiBaseUrl();
  if (!baseUrl) return input;
  if (shouldProxyPath(input)) {
    return `${baseUrl}${input}`;
  }
  return input;
}

export function installDesktopApiBridge(): void {
  if (typeof window === "undefined") return;
  if (window.__satsetifyApiBridgeInstalled) return;

  const baseUrl = getDesktopApiBaseUrl();
  if (!baseUrl) return;

  window.__satsetifyApiBridgeInstalled = true;

  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    if (typeof input === "string") {
      if (shouldProxyPath(input)) {
        return nativeFetch(`${baseUrl}${input}`, init);
      }
      return nativeFetch(input, init);
    }

    if (input instanceof URL) {
      if (input.origin === window.location.origin && shouldProxyPath(input.pathname)) {
        const rewritten = `${baseUrl}${input.pathname}${input.search}${input.hash}`;
        return nativeFetch(rewritten, init);
      }
      return nativeFetch(input, init);
    }

    if (input instanceof Request) {
      try {
        const parsed = new URL(input.url, window.location.origin);
        if (parsed.origin === window.location.origin && shouldProxyPath(parsed.pathname)) {
          const rewrittenUrl = `${baseUrl}${parsed.pathname}${parsed.search}${parsed.hash}`;
          const clonedRequest = new Request(rewrittenUrl, input);
          return nativeFetch(clonedRequest, init);
        }
      } catch {
        // Fall through to native fetch
      }
    }

    return nativeFetch(input, init);
  };

  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    const nativeSendBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url: string | URL, data?: BodyInit | null): boolean => {
      if (typeof url === "string" && shouldProxyPath(url)) {
        return nativeSendBeacon(`${baseUrl}${url}`, data);
      }
      if (url instanceof URL && url.origin === window.location.origin && shouldProxyPath(url.pathname)) {
        return nativeSendBeacon(`${baseUrl}${url.pathname}${url.search}${url.hash}`, data);
      }
      return nativeSendBeacon(url, data);
    };
  }
}

export function isAdminTransaction(
  tx?: { id?: string | null; paymentMethod?: string | null } | null
): boolean {
  if (!tx) return false;
  const id = (tx.id || "").trim().toUpperCase();
  return tx.paymentMethod === "INTERNAL_ADMIN" && !id.startsWith("SSTF-VIP-");
}

export async function openExternalUrl(url: string): Promise<void> {
  if (typeof window === "undefined" || !url) return;
  const trimmed = url.trim();
  if (!trimmed) return;

  const isExternalHttpOrMail =
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:");

  if (isTauriRuntime() && isExternalHttpOrMail) {
    try {
      const tauriInternals = window.__TAURI_INTERNALS__ as
        | { invoke?: (cmd: string, args: Record<string, unknown>) => Promise<unknown> }
        | undefined;
      if (tauriInternals && typeof tauriInternals.invoke === "function") {
        await tauriInternals.invoke("plugin:opener|open_url", { url: trimmed });
        return;
      }
    } catch {
      // Fall back to standard browser opener below
    }
  }

  window.open(trimmed, "_blank", "noopener,noreferrer");
}
