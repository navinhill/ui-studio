import type { RuntimeAdapter } from "@navin_hill/contracts";
import { createNodeRuntime } from "@navin_hill/runtime-node";

export interface NetlifyRuntimeOptions {
  isProduction?: boolean;
}

/** Netlify runtime: Netlify's own client IP header first, then the proxy chain. */
export function createNetlifyRuntime(options: NetlifyRuntimeOptions = {}): RuntimeAdapter {
  const env = typeof process !== "undefined" ? process.env : {};
  const isProduction =
    options.isProduction ?? (env.CONTEXT === "production" || env.NODE_ENV === "production");
  const base = createNodeRuntime({ isProduction, trustProxy: true });
  return {
    ...base,
    kind: "netlify",
    isProduction,
    getClientIp(request) {
      const netlifyIp = request.headers.get("x-nf-client-connection-ip")?.trim();
      if (netlifyIp) return netlifyIp;
      return base.getClientIp(request);
    },
  };
}
