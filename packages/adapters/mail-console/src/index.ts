import type { MailAdapter, MailMessage, MailSendResult } from "@navin_hill/contracts";

export interface ConsoleMailOptions {
  /** Receives every message instead of (or in addition to) logging it. */
  sink?: (message: MailMessage) => void;
  /** Logger for the one-line summary (defaults to console.log). */
  logger?: (line: string) => void;
}

function formatRecipients(to: string | string[]): string {
  return Array.isArray(to) ? to.join(", ") : to;
}

/**
 * Console mail adapter for local development, demos and tests. Logs one concise line per
 * message, forwards the message to an optional sink and never leaves the process.
 */
export function createConsoleMail(options: ConsoleMailOptions = {}): MailAdapter {
  const logger = options.logger ?? ((line: string) => console.log(line));

  return {
    kind: "console",

    async send(message: MailMessage): Promise<MailSendResult> {
      const messageId = `console_${crypto.randomUUID()}`;
      logger(`[mail:console] ${message.from} -> ${formatRecipients(message.to)} :: ${message.subject} (${messageId})`);
      options.sink?.(message);
      return { messageId, provider: "console" };
    },
  };
}
