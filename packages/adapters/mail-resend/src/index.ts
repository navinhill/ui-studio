import {
  classifyMailError,
  MailDeliveryError,
  type MailAdapter,
  type MailAttachment,
  type MailMessage,
  type MailSendResult,
} from "@navin_hill/contracts";

export type ResendFetch = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export interface ResendMailOptions {
  apiKey: string;
  /** API base URL (default "https://api.resend.com"). */
  baseUrl?: string;
  /** Custom fetch implementation (tests, proxies). Defaults to globalThis.fetch. */
  fetch?: ResendFetch;
}

interface ResendAttachmentPayload {
  filename: string;
  content: string;
  content_type?: string;
}

interface ResendEmailPayload {
  from: string;
  to: string[];
  subject: string;
  html?: string;
  text?: string;
  reply_to?: string;
  cc?: string[];
  bcc?: string[];
  tags?: Array<{ name: string; value: string }>;
  attachments?: ResendAttachmentPayload[];
  headers?: Record<string, string>;
}

const encoder = new TextEncoder();

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

/** Attachments carry UTF-8 text or raw bytes; Resend expects base64 for either. */
export function encodeResendAttachmentContent(content: string | Uint8Array): string {
  return toBase64(typeof content === "string" ? encoder.encode(content) : content);
}

function toAddressList(value: string | string[] | undefined): string[] | undefined {
  if (value === undefined) return undefined;
  return Array.isArray(value) ? [...value] : [value];
}

function toAttachment(attachment: MailAttachment): ResendAttachmentPayload {
  return {
    filename: attachment.filename,
    content: encodeResendAttachmentContent(attachment.content),
    ...(attachment.contentType !== undefined ? { content_type: attachment.contentType } : {}),
  };
}

function buildPayload(message: MailMessage): ResendEmailPayload {
  const cc = toAddressList(message.cc);
  const bcc = toAddressList(message.bcc);
  const payload: ResendEmailPayload = {
    from: message.from,
    to: toAddressList(message.to) ?? [],
    subject: message.subject,
  };
  if (message.html !== undefined) payload.html = message.html;
  if (message.text !== undefined) payload.text = message.text;
  if (message.replyTo !== undefined) payload.reply_to = message.replyTo;
  if (cc !== undefined) payload.cc = cc;
  if (bcc !== undefined) payload.bcc = bcc;
  if (message.tags !== undefined && message.tags.length > 0) {
    payload.tags = message.tags.map((tag) => ({ name: tag.name, value: tag.value }));
  }
  if (message.attachments !== undefined && message.attachments.length > 0) {
    payload.attachments = message.attachments.map(toAttachment);
  }
  if (message.headers !== undefined && Object.keys(message.headers).length > 0) {
    payload.headers = { ...message.headers };
  }
  return payload;
}

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) {
    const seconds = Number.parseInt(trimmed, 10);
    return Number.isFinite(seconds) && seconds > 0 ? seconds : undefined;
  }
  const date = Date.parse(trimmed);
  if (Number.isNaN(date)) return undefined;
  const seconds = Math.ceil((date - Date.now()) / 1000);
  return seconds > 0 ? seconds : undefined;
}

async function describeFailure(response: Response): Promise<string> {
  let text = "";
  try {
    text = await response.text();
  } catch {
    return "";
  }
  if (!text) return "";
  try {
    const parsed = JSON.parse(text) as { message?: unknown; error?: unknown };
    if (typeof parsed.message === "string" && parsed.message.trim()) return parsed.message.trim().slice(0, 300);
    if (typeof parsed.error === "string" && parsed.error.trim()) return parsed.error.trim().slice(0, 300);
  } catch {
    // Not JSON; fall through to the raw body.
  }
  return text.trim().slice(0, 300);
}

/**
 * Resend mail adapter over the HTTP API. Built on fetch and Web-safe primitives only, so it
 * runs unchanged on Node, Cloudflare Workers, Vercel and Netlify.
 */
export function createResendMail(options: ResendMailOptions): MailAdapter {
  const baseUrl = (options.baseUrl ?? "https://api.resend.com").replace(/\/+$/, "");
  const fetchImpl: ResendFetch = options.fetch ?? ((input, init) => globalThis.fetch(input, init));

  return {
    kind: "resend",

    async send(message: MailMessage): Promise<MailSendResult> {
      const payload = buildPayload(message);

      let response: Response;
      try {
        response = await fetchImpl(`${baseUrl}/emails`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${options.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
      } catch (error) {
        throw classifyMailError(error, "resend");
      }

      if (!response.ok) {
        const status = response.status;
        const detail = await describeFailure(response);
        const transient = status === 408 || status === 425 || status === 429 || status >= 500;
        const retryAfterSeconds = parseRetryAfter(response.headers?.get?.("retry-after") ?? null);
        throw new MailDeliveryError(
          transient ? "transient" : "permanent",
          `Resend API responded with ${status}${detail ? `: ${detail}` : ""}`,
          {
            provider: "resend",
            statusCode: status,
            ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
          },
        );
      }

      let data: unknown;
      try {
        data = await response.json();
      } catch (error) {
        throw classifyMailError(error, "resend");
      }
      const id = (data as { id?: unknown } | null)?.id;
      if (typeof id !== "string" || id.length === 0) {
        throw new MailDeliveryError("transient", "Resend API returned a response without a message id", {
          provider: "resend",
          statusCode: response.status,
        });
      }
      return { messageId: id, provider: "resend" };
    },
  };
}
