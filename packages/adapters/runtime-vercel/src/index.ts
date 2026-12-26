import type { RuntimeAdapter } from "@navin_hill/contracts";
import { createNodeRuntime } from "@navin_hill/runtime-node";

export interface VercelRuntimeOptions {
  isProduction?: boolean;
}

/** Vercel runtime: Node base, production detected from VERCEL_ENV / NODE_ENV. */
export function createVercelRuntime(options: VercelRuntimeOptions = {}): RuntimeAdapter {
  const env = typeof process !== "undefined" ? process.env : {};
  const isProduction =
    options.isProduction ?? (env.VERCEL_ENV === "production" || env.NODE_ENV === "production");
  const base = createNodeRuntime({ isProduction, trustProxy: true });
  return {
    ...base,
    kind: "vercel",
    isProduction,
  };
}
