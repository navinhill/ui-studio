import {
  classifyMailError,
  MailDeliveryError,
  type WebhookMessage,
  type WebhookSendResult,
  type WebhookSender,
} from "@navin_hill/contracts";

export type WebhookMode = "generic" | "slack" | "discord";
export type WebhookFetch = typeof fetch;

export interface WebhookSenderOptions {
  /** Custom fetch implementation (tests, proxies). Defaults to globalThis.fetch. */
  fetch?: WebhookFetch;
  /** Per-request timeout in milliseconds (default 10_000). */
  timeoutMs?: number;
  /** Payload format: generic JSON envelope (default), Slack incoming webhook or Discord webhook. */
  mode?: WebhookMode;
  /** Clock used for the payload timestamp and signature (default Date.now). */
  now?: () => number;
}

export interface WebhookEnvelope {
  event: string;
  data: unknown;
  timestamp: string;
}

const DEFAULT_TIMEOUT_MS = 10_000;
const USER_AGENT = "navin-webhook/1.0";
const RESERVED_HEADERS = new Set(["content-type", "user-agent", "x-navin-event", "x-navin-signature"]);

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Signs a webhook body with Web Crypto (no node:crypto, so it runs on Workers and browsers)
 * and returns the `X-Navin-Signature` value: `t=<unix>,v1=<hex hmac-sha256(secret, "<t>.<body>")>`.
 */
export async function signWebhookPayload(secret: string, timestamp: number, body: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${body}`));
  return `t=${timestamp},v1=${toHex(signature)}`;
}

function buildBody(mode: WebhookMode, envelope: WebhookEnvelope): string {
  if (mode === "slack") {
    return JSON.stringify({ text: `*${envelope.event}*\n${JSON.stringify(envelope, null, 2)}` });
  }
  if (mode === "discord") {
    return JSON.stringify({ content: `**${envelope.event}**\n${JSON.stringify(envelope, null, 2)}` });
  }
  return JSON.stringify(envelope);
}

async function buildHeaders(
  message: WebhookMessage,
  timestamp: number,
  body: string,
): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "user-agent": USER_AGENT,
    "X-Navin-Event": message.event,
  };
  if (message.headers) {
    for (const [name, value] of Object.entries(message.headers)) {
      if (!RESERVED_HEADERS.has(name.toLowerCase())) headers[name] = value;
    }
  }
  if (message.secret) {
    headers["X-Navin-Signature"] = await signWebhookPayload(message.secret, timestamp, body);
  }
  return headers;
}

/** AbortSignal.timeout when the runtime has it, otherwise an AbortController timer fallback. */
function timeoutSignal(timeoutMs: number): { signal?: AbortSignal; clear: () => void } {
  if (timeoutMs > 0 && typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
    return { signal: AbortSignal.timeout(timeoutMs), clear: () => {} };
  }
  if (timeoutMs > 0 && typeof AbortController !== "undefined") {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort(new DOMException("The operation was aborted due to timeout", "TimeoutError"));
    }, timeoutMs);
    (timer as unknown as { unref?: () => void }).unref?.();
    return { signal: controller.signal, clear: () => clearTimeout(timer) };
  }
  return { clear: () => {} };
}

/**
 * Outbound webhook sender for the notifications outbox. HTTP responses of any status are
 * returned as `{ status, body }` so the outbox owns retry/dead-letter policy; only
 * network-level failures (including timeouts) throw a transient MailDeliveryError.
 */
export function createWebhookSender(options: WebhookSenderOptions = {}): WebhookSender {
  const mode = options.mode ?? "generic";
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const now = options.now ?? Date.now;
  const fetchImpl: WebhookFetch = options.fetch ?? ((input, init) => globalThis.fetch(input, init));

  return {
    kind: "webhook",

    async send(message: WebhookMessage): Promise<WebhookSendResult> {
      if (typeof message.url !== "string" || message.url.trim().length === 0) {
        throw new MailDeliveryError("permanent", "Webhook url is required", { provider: "webhook" });
      }

      const timestampSeconds = Math.floor(now() / 1000);
      const envelope: WebhookEnvelope = {
        event: message.event,
        data: message.payload ?? null,
        timestamp: new Date(timestampSeconds * 1000).toISOString(),
      };
      const body = buildBody(mode, envelope);
      const headers = await buildHeaders(message, timestampSeconds, body);
      const { signal, clear } = timeoutSignal(timeoutMs);

      try {
        let response: Response;
        try {
          response = await fetchImpl(message.url, {
            method: "POST",
            headers,
            body,
            ...(signal ? { signal } : {}),
          });
        } catch (error) {
          throw classifyMailError(error, "webhook");
        }

        let text: string;
        try {
          text = await response.text();
        } catch (error) {
          throw classifyMailError(error, "webhook");
        }
        return { status: response.status, body: text };
      } finally {
        clear();
      }
    },
  };
}
