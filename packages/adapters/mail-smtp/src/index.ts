import {
  classifyMailError,
  MailDeliveryError,
  type MailAdapter,
  type MailAttachment,
  type MailMessage,
  type MailSendResult,
} from "@navin_hill/contracts";
import { createTransport } from "nodemailer";

export interface SmtpAuthOptions {
  user: string;
  pass: string;
}

export interface SmtpConnectionOptions {
  host: string;
  port: number;
  /** Implicit TLS. Defaults to true for port 465, otherwise STARTTLS is used when offered. */
  secure?: boolean;
  auth?: SmtpAuthOptions;
  requireTLS?: boolean;
}

export interface SmtpTransportAttachment {
  filename: string;
  content: string | Uint8Array;
  contentType?: string;
}

/** Message handed to the transport's sendMail (compatible with nodemailer's SendMailOptions). */
export interface SmtpTransportMessage {
  from: string;
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
  headers?: Record<string, string>;
  attachments?: SmtpTransportAttachment[];
}

export interface SmtpTransportResult {
  messageId?: string;
  [key: string]: unknown;
}

/** Minimal transport contract the adapter relies on; nodemailer's Transporter satisfies it. */
export interface SmtpTransportLike {
  sendMail(message: SmtpTransportMessage): Promise<SmtpTransportResult>;
  verify?(): Promise<unknown>;
  close?(): void;
}

export interface SmtpMailOptions extends SmtpConnectionOptions {
  /** Default sender for messages that do not carry a `from` address. */
  from?: string;
  /** Pre-built transport (tests, pooled transporters, custom createSmtpTransport callers). */
  transport?: SmtpTransportLike;
}

const PERMANENT_ERROR_CODES = new Set([
  "EENVELOPE",
  "EAUTH",
  "EINVAL",
  "ENOAUTH",
  "ECONFIG",
  "EMESSAGE",
  "EMAXRECIPIENTS",
  "EOTP",
  "EFILEACCESS",
  "EURLACCESS",
  "ESENDMAIL",
]);

const TRANSIENT_ERROR_CODES = new Set([
  "ETIMEDOUT",
  "ECONNECTION",
  "ESOCKET",
  "EDNS",
  "ETLS",
  "EPROTOCOL",
  "EABORT",
  "ESTREAM",
  "EMAXLIMIT",
  "EPROXY",
  "EFETCH",
  "EOAUTH2",
]);

/** SMTP reply at the start of a message or after a colon/semicolon, e.g. "failed: 550 5.1.1 ...". */
const REPLY_CODE_PATTERN = /(?:^|[:;]\s*|\b(?:code|error|status|reply|response)\s+)([45]\d{2})(?=[\s\-:]|$)/i;

function smtpReplyKind(code: number): "permanent" | "transient" | undefined {
  if (code === 503) return "transient"; // bad sequence of commands: a fresh session can succeed
  if (code >= 500 && code <= 599) return "permanent";
  if (code >= 400 && code <= 499) return "transient";
  return undefined;
}

function classifySmtpError(error: unknown): MailDeliveryError {
  if (error instanceof MailDeliveryError) return error;
  const source = (error ?? {}) as Record<string, unknown>;
  const normalized =
    error instanceof Error
      ? error
      : Object.assign(
          new Error(
            typeof source.message === "string" && source.message.length > 0
              ? source.message
              : typeof error === "string"
                ? error
                : "",
          ),
          source,
        );

  const code = (normalized as { code?: unknown }).code;
  const responseCode = (normalized as { responseCode?: unknown }).responseCode;
  const permanent = (normalized as { permanent?: unknown }).permanent;

  // Nodemailer's numeric SMTP reply code (RFC 5321: 4yz transient, 5yz permanent except 503).
  if (typeof responseCode === "number" && Number.isFinite(responseCode)) {
    const kind = smtpReplyKind(responseCode) ?? "transient";
    return new MailDeliveryError(kind, normalized.message || `SMTP server replied with ${responseCode}`, {
      provider: "smtp",
      statusCode: responseCode,
      cause: error,
    });
  }

  if (permanent === true) {
    return new MailDeliveryError("permanent", normalized.message || "SMTP server permanently rejected the message", {
      provider: "smtp",
      cause: error,
    });
  }

  if (typeof code === "string" && PERMANENT_ERROR_CODES.has(code)) {
    return new MailDeliveryError("permanent", normalized.message || `SMTP error ${code}`, {
      provider: "smtp",
      cause: error,
    });
  }

  if (typeof code === "string" && TRANSIENT_ERROR_CODES.has(code)) {
    // Timeout/connection/socket failures stay retryable regardless of the message text.
    return classifyMailError(normalized, "smtp");
  }

  // "550-style" replies embedded in the message when no structured responseCode is present.
  const replyMatch = REPLY_CODE_PATTERN.exec(normalized.message);
  if (replyMatch) {
    const replyCode = Number.parseInt(replyMatch[1] ?? "", 10);
    const kind = smtpReplyKind(replyCode);
    if (kind) {
      return new MailDeliveryError(kind, normalized.message || `SMTP server replied with ${replyCode}`, {
        provider: "smtp",
        statusCode: replyCode,
        cause: error,
      });
    }
  }

  // Unknown failures (including statusCode/status carrying errors) go through the shared classifier.
  return classifyMailError(normalized, "smtp");
}

/** Build a nodemailer SMTP transporter (no connection is opened until the first send/verify). */
export function createSmtpTransport(options: SmtpConnectionOptions) {
  return createTransport({
    host: options.host,
    port: options.port,
    secure: options.secure ?? options.port === 465,
    ...(options.auth ? { auth: { user: options.auth.user, pass: options.auth.pass } } : {}),
    ...(options.requireTLS !== undefined ? { requireTLS: options.requireTLS } : {}),
  });
}

function toTransportAttachment(attachment: MailAttachment): SmtpTransportAttachment {
  return {
    filename: attachment.filename,
    content: attachment.content,
    ...(attachment.contentType !== undefined ? { contentType: attachment.contentType } : {}),
  };
}

/**
 * SMTP mail adapter on nodemailer for Node, Bun and self-hosted runtimes. Tags are carried
 * as a JSON `X-Tags` header and failures are normalized to permanent/transient errors.
 */
export function createSmtpMail(options: SmtpMailOptions): MailAdapter {
  const transport: SmtpTransportLike = options.transport ?? (createSmtpTransport(options) as unknown as SmtpTransportLike);

  return {
    kind: "smtp",

    async send(message: MailMessage): Promise<MailSendResult> {
      const hasMessageFrom = typeof message.from === "string" && message.from.trim().length > 0;
      const from = hasMessageFrom ? message.from : options.from;
      if (!from) {
        throw new MailDeliveryError(
          "permanent",
          "SMTP mail requires a sender address (message.from or the adapter `from` option)",
          { provider: "smtp" },
        );
      }

      const headers: Record<string, string> = { ...(message.headers ?? {}) };
      if (message.tags !== undefined) headers["X-Tags"] = JSON.stringify(message.tags);

      const mail: SmtpTransportMessage = {
        from,
        to: message.to,
        subject: message.subject,
        ...(message.html !== undefined ? { html: message.html } : {}),
        ...(message.text !== undefined ? { text: message.text } : {}),
        ...(message.replyTo !== undefined ? { replyTo: message.replyTo } : {}),
        ...(message.cc !== undefined ? { cc: message.cc } : {}),
        ...(message.bcc !== undefined ? { bcc: message.bcc } : {}),
        ...(Object.keys(headers).length > 0 ? { headers } : {}),
        ...(message.attachments !== undefined
          ? { attachments: message.attachments.map(toTransportAttachment) }
          : {}),
      };

      let info: SmtpTransportResult;
      try {
        info = await transport.sendMail(mail);
      } catch (error) {
        throw classifySmtpError(error);
      }

      const messageId =
        typeof info?.messageId === "string" && info.messageId.length > 0 ? info.messageId : crypto.randomUUID();
      return { messageId, provider: "smtp" };
    },
  };
}
