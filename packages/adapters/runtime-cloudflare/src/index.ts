import type { RuntimeAdapter } from "@navin_hill/contracts";

export interface CloudflareRuntimeOptions {
  isProduction?: boolean;
  /** Worker env bindings (optional): ENVIRONMENT === "production" marks production. */
  env?: Record<string, unknown>;
}

/** Cloudflare Workers runtime: only cf-connecting-ip is trusted for client IPs. */
export function createCloudflareRuntime(options: CloudflareRuntimeOptions = {}): RuntimeAdapter {
  const isProduction = options.isProduction ?? options.env?.ENVIRONMENT === "production";
  return {
    kind: "cloudflare",
    isProduction,
    getClientIp(request) {
      return request.headers.get("cf-connecting-ip")?.trim() || null;
    },
    isSecureRequest(request) {
      try {
        return new URL(request.url).protocol === "https:";
      } catch {
        return true;
      }
    },
  };
}
