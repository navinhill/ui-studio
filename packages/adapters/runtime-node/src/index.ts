import type { RuntimeAdapter } from "@navin_hill/contracts";

export interface NodeRuntimeOptions {
  isProduction?: boolean;
  /** Trust x-real-ip / x-forwarded-for (true behind a proxy; false for direct exposure). */
  trustProxy?: boolean;
}

/** Node runtime: base for local servers, Vercel, Netlify and self-hosting. */
export function createNodeRuntime(options: NodeRuntimeOptions = {}): RuntimeAdapter {
  const env = typeof process !== "undefined" ? process.env : {};
  const isProduction = options.isProduction ?? env.NODE_ENV === "production";
  const trustProxy = options.trustProxy ?? true;
  return {
    kind: "node",
    isProduction,
    getClientIp(request) {
      if (!trustProxy) return null;
      const realIp = request.headers.get("x-real-ip")?.trim();
      if (realIp) return realIp;
      const forwarded = request.headers.get("x-forwarded-for");
      const first = forwarded?.split(",")[0]?.trim();
      return first || null;
    },
    isSecureRequest(request) {
      try {
        return new URL(request.url).protocol === "https:";
      } catch {
        return isProduction;
      }
    },
  };
}
