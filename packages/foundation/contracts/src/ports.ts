import type { z } from "zod";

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

/* -------------------------------------------------------------------------- */
/* Mail                                                                        */
/* -------------------------------------------------------------------------- */

export type MailErrorKind = "permanent" | "transient";

/** Normalized mail failure so retry logic never branches on provider messages. */
export class MailDeliveryError extends Error {
  readonly kind: MailErrorKind;
  readonly provider: string;
  readonly statusCode?: number;
  readonly retryAfterSeconds?: number;

  constructor(
    kind: MailErrorKind,
    message: string,
    options: { provider?: string; statusCode?: number; retryAfterSeconds?: number; cause?: unknown } = {},
  ) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = "MailDeliveryError";
    this.kind = kind;
    this.provider = options.provider ?? "mail";
    this.statusCode = options.statusCode;
    this.retryAfterSeconds = options.retryAfterSeconds;
  }
}

export function classifyMailError(error: unknown, provider = "mail"): MailDeliveryError {
  if (error instanceof MailDeliveryError) return error;
  const status = (error as { statusCode?: number; status?: number } | null)?.statusCode ??
    (error as { status?: number } | null)?.status ?? undefined;
  const message = error instanceof Error ? error.message : String(error);
  if (status !== undefined) {
    const transient = status === 408 || status === 425 || status === 429 || status >= 500;
    return new MailDeliveryError(transient ? "transient" : "permanent", message, {
      provider,
      statusCode: status,
      cause: error,
    });
  }
  return new MailDeliveryError("transient", message, { provider, cause: error });
}

export interface MailAttachment {
  filename: string;
  /** UTF-8 string or raw bytes; adapters base64-encode as required by the provider. */
  content: string | Uint8Array;
  contentType?: string;
}

export interface MailMessage {
  from: string;
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
  tags?: Array<{ name: string; value: string }>;
  attachments?: MailAttachment[];
  headers?: Record<string, string>;
}

export interface MailSendResult {
  messageId: string;
  provider: string;
}

/** Port implemented by mail-resend, mail-cloudflare, mail-smtp and mail-console. */
export interface MailAdapter {
  readonly kind: string;
  send(message: MailMessage): Promise<MailSendResult>;
}

/* -------------------------------------------------------------------------- */
/* Storage                                                                     */
/* -------------------------------------------------------------------------- */

export interface StorageObject {
  key: string;
  size: number;
  etag: string | null;
  contentType: string | null;
  lastModified: string | null;
  metadata?: Record<string, string>;
}

export interface StorageGetResult extends StorageObject {
  body: Uint8Array;
}

export interface StoragePutOptions {
  contentType?: string;
  metadata?: Record<string, string>;
  cacheControl?: string;
}

export interface StorageListOptions {
  prefix?: string;
  limit?: number;
  cursor?: string;
}

export interface StorageListResult {
  objects: StorageObject[];
  nextCursor?: string;
}

/** Port implemented by storage-s3, storage-local and storage-memory. */
export interface StorageAdapter {
  readonly kind: string;
  put(key: string, body: Uint8Array | string, options?: StoragePutOptions): Promise<StorageObject>;
  get(key: string): Promise<StorageGetResult | null>;
  head(key: string): Promise<StorageObject | null>;
  delete(key: string): Promise<void>;
  list(options?: StorageListOptions): Promise<StorageListResult>;
  /** Optional signed URL (S3/R2). Local and memory adapters omit it or return a data URL. */
  getSignedUrl?(key: string, options?: { expiresInSeconds?: number; method?: "GET" | "PUT" }): Promise<string | null>;
}

/* -------------------------------------------------------------------------- */
/* Billing / payments                                                          */
/* -------------------------------------------------------------------------- */

export interface CheckoutSessionRequest {
  organizationId: string;
  planId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  customerEmail?: string;
  customerId?: string | null;
  seats?: number;
  metadata?: Record<string, string>;
}

export interface CheckoutSession {
  id: string;
  url: string;
  provider: string;
  customerId?: string | null;
}

export interface PortalSessionRequest {
  organizationId: string;
  customerId: string;
  returnUrl: string;
}

export interface PortalSession {
  url: string;
  provider: string;
}

export interface SubscriptionSnapshot {
  provider: string;
  customerId: string;
  subscriptionId: string;
  priceId: string | null;
  planId: string | null;
  status: string;
  seats: number | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  organizationId: string | null;
  metadata?: Record<string, string>;
}

export type NormalizedBillingEventType =
  | "subscription.created"
  | "subscription.updated"
  | "subscription.deleted"
  | "checkout.completed"
  | "payment.failed"
  | "ignored";

export interface NormalizedBillingEvent {
  type: NormalizedBillingEventType;
  subscription?: SubscriptionSnapshot;
  organizationId?: string | null;
  customerId?: string | null;
  planId?: string | null;
  rawType: string;
}

export interface BillingWebhookRequest {
  rawBody: string;
  headers: Headers | Record<string, string | undefined>;
}

export interface BillingWebhookEvent {
  id: string;
  provider: string;
  event: NormalizedBillingEvent;
}

/** Port implemented by billing-stripe and billing-polar. */
export interface BillingGateway {
  readonly kind: string;
  createCheckoutSession(request: CheckoutSessionRequest): Promise<CheckoutSession>;
  createPortalSession(request: PortalSessionRequest): Promise<PortalSession>;
  /** Verify the signature and normalize the provider event. Throws on invalid signature. */
  parseWebhook(request: BillingWebhookRequest): Promise<BillingWebhookEvent>;
}

/* -------------------------------------------------------------------------- */
/* Commerce checkout / webhooks                                                */
/* -------------------------------------------------------------------------- */

export interface CommerceCheckoutLineItem {
  priceId: string;
  providerPriceId: string | null;
  productId: string;
  name: string;
  quantity: number;
  unitAmount: number;
  currency: string;
}

export interface CommerceCheckoutRequest {
  organizationId: string;
  orderId: string;
  lineItems: CommerceCheckoutLineItem[];
  customerEmail?: string;
  successUrl: string;
  cancelUrl: string;
  currency: string;
  metadata?: Record<string, string>;
}

export interface CommerceCheckoutSession {
  id: string;
  url: string;
  provider: string;
}

export interface NormalizedCommerceEvent {
  type: "order.paid" | "order.failed" | "ignored";
  orderId?: string | null;
  providerOrderId?: string | null;
  providerCheckoutId?: string | null;
  rawType: string;
}

export interface CommerceWebhookEvent {
  id: string;
  provider: string;
  event: NormalizedCommerceEvent;
}

/** Port implemented by billing-stripe / billing-polar (commerce checkout + webhooks). */
export interface CommerceGateway {
  readonly kind: string;
  createCheckoutSession(request: CommerceCheckoutRequest): Promise<CommerceCheckoutSession>;
  parseWebhook(request: BillingWebhookRequest): Promise<CommerceWebhookEvent>;
}

/* -------------------------------------------------------------------------- */
/* Sharing (relationship tuples)                                               */
/* -------------------------------------------------------------------------- */

export interface ShareTuple {
  organizationId: string;
  resourceType: string;
  resourceId: string;
  subjectType: "user" | "team" | "org";
  subjectId: string;
  level: "viewer" | "editor" | "admin";
}

/** Relationship adapter port (tables by default, OpenFGA optionally). */
export interface SharingAdapter {
  readonly kind: string;
  write(tuple: ShareTuple): Promise<void>;
  remove(tuple: Omit<ShareTuple, "level">): Promise<void>;
  /** True when the subject holds at least `minimumLevel` on the resource. */
  check(
    tuple: Omit<ShareTuple, "level">,
    minimumLevel: "viewer" | "editor" | "admin",
  ): Promise<boolean>;
  /** Existing tuples for one resource (used by the sharing UI). */
  list?(organizationId: string, resourceType: string, resourceId: string): Promise<ShareTuple[]>;
}

/* -------------------------------------------------------------------------- */
/* Content                                                                     */
/* -------------------------------------------------------------------------- */

export type ContentStatus = "draft" | "published";

export interface ContentEntry<T = Record<string, unknown>> {
  id: string;
  collection: string;
  slug: string;
  locale: string;
  status: ContentStatus;
  data: T;
  body: string | null;
  publishedAt: string | null;
  updatedAt: string;
  /** Optional scope key ("global" or "org:<id>") for tenant-aware DB content. */
  scope?: string;
}

export interface ContentQuery {
  collection?: string;
  slug?: string;
  locale?: string;
  status?: ContentStatus;
  scope?: string;
  limit?: number;
  offset?: number;
}

export interface ContentUpsertInput<T = Record<string, unknown>> {
  collection: string;
  slug: string;
  locale?: string;
  status?: ContentStatus;
  data: T;
  body?: string | null;
  publishedAt?: string | null;
  scope?: string;
}

/** Port implemented by content-files (static/local) and content-db (Postgres). */
export interface ContentAdapter {
  readonly kind: string;
  get(collection: string, slug: string, options?: { locale?: string; scope?: string; includeDrafts?: boolean }): Promise<ContentEntry | null>;
  list(query?: ContentQuery): Promise<ContentEntry[]>;
  put?(input: ContentUpsertInput): Promise<ContentEntry>;
  remove?(collection: string, slug: string, options?: { locale?: string; scope?: string }): Promise<void>;
}

/* -------------------------------------------------------------------------- */
/* Outbound webhooks                                                           */
/* -------------------------------------------------------------------------- */

export interface WebhookMessage {
  url: string;
  event: string;
  payload: unknown;
  secret?: string | null;
  headers?: Record<string, string>;
}

export interface WebhookSendResult {
  status: number;
  body?: string;
}

/** Port implemented by notifications-webhook (and custom host senders). */
export interface WebhookSender {
  readonly kind: string;
  send(message: WebhookMessage): Promise<WebhookSendResult>;
}

/* -------------------------------------------------------------------------- */
/* Agent tools / approval policy                                               */
/* -------------------------------------------------------------------------- */

export type ToolRisk = "read" | "write" | "destructive";

/**
 * Tool descriptor (port of studio-admin's tool registry shape). The same descriptor
 * feeds the in-app tool runner, MCP tools/list and headless approval policy.
 */
export interface ToolDescriptor<Input = unknown, Output = unknown> {
  name: string;
  description: string;
  inputSchema: z.ZodType<Input>;
  /** Optional output schema (Zod), used for tool-result validation and MCP tool annotations. */
  outputSchema?: z.ZodType<Output>;
  /** Permission key from the single registry. */
  permission: string;
  risk: ToolRisk;
  requiresApproval: boolean;
  /** MCP OAuth scopes that permit this tool. */
  scopes: string[];
  /** Hide sensitive tools from model-facing tool lists when false. */
  agentTool: boolean;
  /** Where the tool may be exposed: "model" (agent-facing), "app" (UI-facing), or both. */
  ui?: { visibility: readonly ("model" | "app")[] };
}

/** Port for approval policy evaluation: deny (default) | allowlist | allow. */
export interface ApprovalPolicy {
  mode: "deny" | "allowlist" | "allow";
  /** Exact, single tool/command names. Never patterns or shell chains. */
  allowlist?: readonly string[];
  /** Always denied regardless of approver or mode. */
  denylist?: readonly string[];
}

export interface PolicyDecision {
  allowed: boolean;
  requiresManualReview: boolean;
  reason: string;
  policyId?: string;
}

/** Pure policy contract (subscription-required, seat-limit, custom gates). */
export interface Policy<Context = unknown> {
  id: string;
  description?: string;
  evaluate(context: Context): PolicyDecision | Promise<PolicyDecision>;
}

/* -------------------------------------------------------------------------- */
/* Real-time / alerts hooks                                                    */
/* -------------------------------------------------------------------------- */

export interface AlertInput {
  organizationId: string | null;
  title: string;
  body?: string | null;
  severity?: "info" | "warning" | "critical";
  category?: string;
  actionUrl?: string | null;
  metadata?: Record<string, unknown>;
}
