import {
  classifyMailError,
  MailDeliveryError,
  type MailAdapter,
  type MailMessage,
  type MailSendResult,
} from "@navin_hill/contracts";

/** Message shape accepted by the Cloudflare `send_email` binding. */
export interface CloudflareEmailMessage {
  from: string;
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
  headers?: Record<string, string>;
}

/** Structural subset of the Workers `SendEmail` binding used by this adapter. */
export interface CloudflareSendEmailBinding {
  send(message: CloudflareEmailMessage): Promise<void>;
}

export interface CloudflareMailOptions {
  binding: CloudflareSendEmailBinding;
}

/** Binding failures whose text shows the message itself was rejected (retrying cannot help). */
const PERMANENT_BINDING_ERROR =
  /\b(invalid|malformed|unsupported|not supported|must be|must have|must contain|must include|required|missing|not allowed|not permitted|disallowed|forbidden|unauthori[sz]ed|not verified|rejected)\b/i;

function validationError(message: string): MailDeliveryError {
  return new MailDeliveryError("permanent", message, { provider: "cloudflare" });
}

function validate(message: MailMessage): void {
  if (typeof message.from !== "string" || message.from.trim().length === 0) {
    throw validationError("Cloudflare mail requires a non-empty `from` address");
  }
  const recipients: unknown[] = Array.isArray(message.to) ? message.to : [message.to];
  if (
    recipients.length === 0 ||
    recipients.some((entry) => typeof entry !== "string" || entry.trim().length === 0)
  ) {
    throw validationError("Cloudflare mail requires at least one non-empty `to` recipient");
  }
  if (typeof message.subject !== "string" || message.subject.trim().length === 0) {
    throw validationError("Cloudflare mail requires a non-empty `subject`");
  }
}

function classifyBindingError(error: unknown): MailDeliveryError {
  if (error instanceof MailDeliveryError) return error;
  const message = error instanceof Error && error.message ? error.message : String(error);
  const status =
    (error as { statusCode?: unknown } | null)?.statusCode ?? (error as { status?: unknown } | null)?.status ?? undefined;

  if (typeof status === "number" && Number.isFinite(status)) {
    const transient = status === 408 || status === 425 || status === 429 || status >= 500;
    return new MailDeliveryError(transient ? "transient" : "permanent", message, {
      provider: "cloudflare",
      statusCode: status,
      cause: error,
    });
  }

  if (PERMANENT_BINDING_ERROR.test(message)) {
    return new MailDeliveryError("permanent", message, { provider: "cloudflare", cause: error });
  }

  // Unknown binding errors (network, transient Workers failures) are retryable.
  return classifyMailError(error, "cloudflare");
}

/**
 * Cloudflare Email adapter for Workers. Sends through the `send_email` binding; the binding
 * has no attachment or tag support, so those fields are not forwarded.
 */
export function createCloudflareMail(options: CloudflareMailOptions): MailAdapter {
  const binding = options?.binding;

  return {
    kind: "cloudflare",

    async send(message: MailMessage): Promise<MailSendResult> {
      validate(message);
      if (!binding || typeof binding.send !== "function") {
        throw new MailDeliveryError("transient", "Cloudflare SendEmail binding is not available", {
          provider: "cloudflare",
        });
      }

      const payload: CloudflareEmailMessage = {
        from: message.from,
        to: message.to,
        subject: message.subject,
        ...(message.html !== undefined ? { html: message.html } : {}),
        ...(message.text !== undefined ? { text: message.text } : {}),
        ...(message.replyTo !== undefined ? { replyTo: message.replyTo } : {}),
        ...(message.cc !== undefined ? { cc: message.cc } : {}),
        ...(message.bcc !== undefined ? { bcc: message.bcc } : {}),
        ...(message.headers !== undefined ? { headers: { ...message.headers } } : {}),
      };

      try {
        await binding.send(payload);
      } catch (error) {
        throw classifyBindingError(error);
      }

      return { messageId: crypto.randomUUID(), provider: "cloudflare" };
    },
  };
}
