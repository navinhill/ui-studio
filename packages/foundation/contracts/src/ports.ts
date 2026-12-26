export type RuntimeKind = "node" | "cloudflare" | "vercel" | "netlify";

/**
 * Deployment/runtime port. Every environment-specific decision (client IP trust,
 * secure cookies, production detection) goes through the runtime adapter.
 */
export interface RuntimeAdapter {
  readonly kind: RuntimeKind;
  readonly isProduction: boolean;
  getClientIp(request: Request): string | null;
  isSecureRequest(request: Request): boolean;
}
