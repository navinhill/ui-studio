import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import { render } from "@react-email/render";
import { createElement, type ReactElement, type ReactNode } from "react";

/**
 * Token-driven email theme. Email clients do not support CSS custom properties, so the
 * ui-studio default token values are inlined here once and reused by every template.
 */
export interface EmailTheme {
  background: string;
  surface: string;
  foreground: string;
  muted: string;
  border: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  destructive: string;
  radius: string;
  fontFamily: string;
}

export const emailTheme: EmailTheme = {
  background: "#f5f5f4",
  surface: "#ffffff",
  foreground: "#18181b",
  muted: "#71717a",
  border: "#e4e4e7",
  primary: "#18181b",
  primaryForeground: "#fafafa",
  secondary: "#f4f4f5",
  destructive: "#dc2626",
  radius: "10px",
  fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
};

export interface EmailRenderInput {
  template: string;
  payload: Record<string, unknown>;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
  from?: string;
  replyTo?: string;
}

export interface RenderEmailOptions {
  appName?: string;
  from?: string;
  replyTo?: string;
  url?: string;
  theme?: Partial<EmailTheme>;
}

function str(payload: Record<string, unknown>, key: string, fallback = ""): string {
  const value = payload[key];
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return fallback;
}

function themed(options: RenderEmailOptions = {}): EmailTheme {
  return { ...emailTheme, ...(options.theme ?? {}) };
}

const p = (theme: EmailTheme, style: Record<string, unknown> = {}) => ({
  color: theme.foreground,
  fontSize: "15px",
  lineHeight: "1.6",
  margin: "0 0 14px",
  ...style,
});

const buttonStyle = (theme: EmailTheme) => ({
  backgroundColor: theme.primary,
  color: theme.primaryForeground,
  borderRadius: theme.radius,
  display: "inline-block",
  fontSize: "14px",
  fontWeight: 600,
  lineHeight: "1",
  padding: "12px 20px",
  textDecoration: "none",
});

export interface EmailLayoutProps {
  preview: string;
  heading: string;
  children?: ReactNode;
  action?: { label: string; href: string };
  fallbackUrl?: string;
  footer?: string;
  theme: EmailTheme;
  appName: string;
}

export function EmailLayout(props: EmailLayoutProps): ReactElement {
  const { preview, heading, children, action, fallbackUrl, footer, theme, appName } = props;
  return createElement(
    Html,
    { lang: "en" },
    createElement(Head),
    createElement(Preview, null, preview),
    createElement(
      Body,
      { style: { backgroundColor: theme.background, fontFamily: theme.fontFamily, margin: 0, padding: "32px 12px" } },
      createElement(
        Container,
        {
          style: {
            backgroundColor: theme.surface,
            border: `1px solid ${theme.border}`,
            borderRadius: theme.radius,
            margin: "0 auto",
            maxWidth: "560px",
            padding: "32px",
          },
        },
        createElement(
          Text,
          { style: { color: theme.muted, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", margin: "0 0 18px", textTransform: "uppercase" } },
          appName,
        ),
        createElement(
          Heading,
          { style: { color: theme.foreground, fontSize: "22px", fontWeight: 700, lineHeight: "1.3", margin: "0 0 16px" } },
          heading,
        ),
        createElement(Section, null, children),
        action
          ? createElement(
              Section,
              { style: { margin: "22px 0 8px" } },
              createElement(
                Button,
                { href: action.href, style: buttonStyle(theme) },
                action.label,
              ),
            )
          : null,
        action && fallbackUrl
          ? createElement(
              Text,
              { style: p(theme, { color: theme.muted, fontSize: "12px", marginTop: "16px", wordBreak: "break-all" }) },
              "Or paste this link into your browser: ",
              createElement(Link, { href: fallbackUrl, style: { color: theme.foreground, textDecoration: "underline" } }, fallbackUrl),
            )
          : null,
        createElement(Hr, { style: { borderColor: theme.border, margin: "24px 0 16px" } }),
        createElement(
          Text,
          { style: p(theme, { color: theme.muted, fontSize: "12px", margin: 0 }) },
          footer ?? `Sent by ${appName}. If you were not expecting this email, you can safely ignore it.`,
        ),
      ),
    ),
  );
}

export function InvitationEmail(props: { organizationName: string; inviterName?: string; role: string; acceptUrl: string; expiresAt?: string | null; appName?: string; theme?: EmailTheme }): ReactElement {
  const theme = props.theme ?? emailTheme;
  const appName = props.appName ?? "Navin";
  return createElement(
    EmailLayout,
    {
      theme,
      appName,
      preview: `Join ${props.organizationName} on ${appName}`,
      heading: `You're invited to ${props.organizationName}`,
      action: { label: "Accept invitation", href: props.acceptUrl },
      fallbackUrl: props.acceptUrl,
    },
    createElement(Text, { style: p(theme) }, `${props.inviterName ?? "An administrator"} invited you to join ${props.organizationName} as ${props.role}.`),
    props.expiresAt
      ? createElement(Text, { style: p(theme, { color: theme.muted, fontSize: "13px" }) }, `This invitation expires on ${new Date(props.expiresAt).toUTCString()}.`)
      : null,
  );
}

export function VerifyEmail(props: { name?: string; verifyUrl: string; appName?: string; theme?: EmailTheme }): ReactElement {
  const theme = props.theme ?? emailTheme;
  const appName = props.appName ?? "Navin";
  return createElement(
    EmailLayout,
    {
      theme,
      appName,
      preview: "Verify your email address",
      heading: "Verify your email",
      action: { label: "Verify email", href: props.verifyUrl },
      fallbackUrl: props.verifyUrl,
    },
    createElement(Text, { style: p(theme) }, `Hi ${props.name ?? "there"}, please confirm your email address so we can secure your account.`),
  );
}

export function PasswordResetEmail(props: { name?: string; resetUrl: string; appName?: string; theme?: EmailTheme }): ReactElement {
  const theme = props.theme ?? emailTheme;
  const appName = props.appName ?? "Navin";
  return createElement(
    EmailLayout,
    {
      theme,
      appName,
      preview: "Reset your password",
      heading: "Reset your password",
      action: { label: "Choose a new password", href: props.resetUrl },
      fallbackUrl: props.resetUrl,
    },
    createElement(Text, { style: p(theme) }, `Hi ${props.name ?? "there"}, we received a request to reset your password. This link expires in 1 hour.`),
    createElement(Text, { style: p(theme, { color: theme.muted, fontSize: "13px" }) }, "If you did not request this, no action is needed."),
  );
}

export function MagicLinkEmail(props: { url: string; appName?: string; theme?: EmailTheme }): ReactElement {
  const theme = props.theme ?? emailTheme;
  const appName = props.appName ?? "Navin";
  return createElement(
    EmailLayout,
    {
      theme,
      appName,
      preview: "Your sign-in link",
      heading: "Sign in to your account",
      action: { label: "Sign in", href: props.url },
      fallbackUrl: props.url,
    },
    createElement(Text, { style: p(theme) }, "Use this single-use link to sign in. It expires shortly and can only be used once."),
  );
}

export function OtpEmail(props: { code: string; appName?: string; theme?: EmailTheme }): ReactElement {
  const theme = props.theme ?? emailTheme;
  const appName = props.appName ?? "Navin";
  return createElement(
    EmailLayout,
    { theme, appName, preview: `Your verification code: ${props.code}`, heading: "Your verification code" },
    createElement(Text, { style: p(theme) }, "Enter this one-time code to continue:"),
    createElement(
      Text,
      { style: { ...p(theme, { backgroundColor: theme.secondary, border: `1px solid ${theme.border}`, borderRadius: theme.radius, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "28px", fontWeight: 700, letterSpacing: "0.2em", padding: "14px 18px", textAlign: "center" }) } },
      props.code,
    ),
  );
}

export function WelcomeEmail(props: { name?: string; url?: string; appName?: string; theme?: EmailTheme }): ReactElement {
  const theme = props.theme ?? emailTheme;
  const appName = props.appName ?? "Navin";
  return createElement(
    EmailLayout,
    {
      theme,
      appName,
      preview: `Welcome to ${appName}`,
      heading: `Welcome to ${appName}, ${props.name ?? "friend"}!`,
      action: props.url ? { label: "Open dashboard", href: props.url } : undefined,
    },
    createElement(Text, { style: p(theme) }, "Your personal organization is ready. Invite teammates, create a project, and connect your first agent whenever you like."),
  );
}

export function NotificationEmail(props: { title: string; body?: string | null; actionUrl?: string | null; name?: string; appName?: string; theme?: EmailTheme }): ReactElement {
  const theme = props.theme ?? emailTheme;
  const appName = props.appName ?? "Navin";
  return createElement(
    EmailLayout,
    {
      theme,
      appName,
      preview: props.title,
      heading: props.title,
      action: props.actionUrl ? { label: "View details", href: props.actionUrl } : undefined,
    },
    createElement(Text, { style: p(theme) }, props.body ?? "You have a new notification."),
  );
}

export function AlertEmail(props: {
  title: string;
  body?: string | null;
  severity?: string;
  actionUrl?: string | null;
  metadata?: Record<string, unknown>;
  appName?: string;
  theme?: EmailTheme;
}): ReactElement {
  const theme = props.theme ?? emailTheme;
  const appName = props.appName ?? "Navin";
  const severity = props.severity ?? "info";
  const badgeColor = severity === "critical" ? theme.destructive : severity === "warning" ? "#b45309" : theme.muted;
  return createElement(
    EmailLayout,
    {
      theme,
      appName,
      preview: `[${severity.toUpperCase()}] ${props.title}`,
      heading: props.title,
      action: props.actionUrl ? { label: "Investigate", href: props.actionUrl } : undefined,
    },
    createElement(Text, { style: p(theme, { color: badgeColor, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }) }, `Severity: ${severity}`),
    createElement(Text, { style: p(theme) }, props.body ?? "An operational alert was raised for your organization."),
  );
}

interface TemplateSpec {
  subject: (payload: Record<string, unknown>, appName: string) => string;
  build: (payload: Record<string, unknown>, theme: EmailTheme, appName: string, url: string) => ReactElement;
  text: (payload: Record<string, unknown>, appName: string, subject: string) => string;
}

const TEMPLATES: Record<string, TemplateSpec> = {
  invitation: {
    subject: (d) => `You're invited to join ${str(d, "organizationName", "an organization")}`,
    build: (d, theme, appName) =>
      InvitationEmail({
        organizationName: str(d, "organizationName", "an organization"),
        inviterName: str(d, "inviterName") || undefined,
        role: str(d, "role", "member"),
        acceptUrl: str(d, "acceptUrl", str(d, "url", "#")),
        expiresAt: str(d, "expiresAt") || null,
        appName,
        theme,
      }),
    text: (d, appName, subject) => `${subject}\n\nJoin ${str(d, "organizationName", "the organization")} as ${str(d, "role", "member")}: ${str(d, "acceptUrl", str(d, "url", ""))}\n\n— ${appName}`,
  },
  verify_email: {
    subject: (_d, appName) => `Verify your email for ${appName}`,
    build: (d, theme, appName) => VerifyEmail({ name: str(d, "name") || undefined, verifyUrl: str(d, "verifyUrl", str(d, "url", "#")), appName, theme }),
    text: (d, appName, subject) => `${subject}\n\n${str(d, "verifyUrl", str(d, "url", ""))}\n\n— ${appName}`,
  },
  password_reset: {
    subject: (_d, appName) => `Reset your ${appName} password`,
    build: (d, theme, appName) => PasswordResetEmail({ name: str(d, "name") || undefined, resetUrl: str(d, "resetUrl", str(d, "url", "#")), appName, theme }),
    text: (d, appName, subject) => `${subject}\n\n${str(d, "resetUrl", str(d, "url", ""))}\n\nIf you did not request this, ignore this email. — ${appName}`,
  },
  magic_link: {
    subject: (_d, appName) => `Your ${appName} sign-in link`,
    build: (d, theme, appName) => MagicLinkEmail({ url: str(d, "url", "#"), appName, theme }),
    text: (d, appName, subject) => `${subject}\n\n${str(d, "url", "")}\n\n— ${appName}`,
  },
  otp: {
    subject: (_d, appName) => `Your ${appName} verification code`,
    build: (d, theme, appName) => OtpEmail({ code: str(d, "code", "000000"), appName, theme }),
    text: (d, appName, subject) => `${subject}\n\n${str(d, "code", "")}\n\n— ${appName}`,
  },
  welcome: {
    subject: (_d, appName) => `Welcome to ${appName}`,
    build: (d, theme, appName, url) => WelcomeEmail({ name: str(d, "name") || undefined, url: str(d, "url") || url || undefined, appName, theme }),
    text: (d, appName, subject) => `${subject}\n\nYour account is ready.\n\n— ${appName}`,
  },
  notification: {
    subject: (d) => str(d, "title", "New notification"),
    build: (d, theme, appName) =>
      NotificationEmail({ title: str(d, "title", "New notification"), body: str(d, "body") || null, actionUrl: str(d, "actionUrl") || null, name: str(d, "name") || undefined, appName, theme }),
    text: (d, appName, subject) => `${subject}\n\n${str(d, "body")}\n\n${str(d, "actionUrl")}\n\n— ${appName}`,
  },
  alert: {
    subject: (d) => `[${str(d, "severity", "info").toUpperCase()}] ${str(d, "title", "Operational alert")}`,
    build: (d, theme, appName) =>
      AlertEmail({ title: str(d, "title", "Operational alert"), body: str(d, "body") || null, severity: str(d, "severity", "info"), actionUrl: str(d, "actionUrl") || null, appName, theme }),
    text: (d, appName, subject) => `${subject}\n\n${str(d, "body")}\n\n${str(d, "actionUrl")}\n\n— ${appName}`,
  },
};

export const emailTemplateNames = Object.keys(TEMPLATES);

/** Render any named template into subject/html/text for the outbox dispatcher. */
export async function renderEmailTemplate(input: EmailRenderInput, options: RenderEmailOptions = {}): Promise<RenderedEmail> {
  const spec = TEMPLATES[input.template];
  if (!spec) throw new Error(`Unknown email template "${input.template}"`);
  const appName = options.appName ?? "Navin";
  const theme = themed(options);
  const payload = { ...input.payload };
  if (!payload.actionUrl && options.url) payload.actionUrl = options.url;
  const subject = spec.subject(payload, appName);
  const element = spec.build(payload, theme, appName, options.url ?? "");
  const html = await render(element);
  return {
    subject,
    html,
    text: spec.text(payload, appName, subject),
    ...(options.from ? { from: options.from } : {}),
    ...(options.replyTo ? { replyTo: options.replyTo } : {}),
  };
}

/** Build an outbox EmailRenderInput for a template name (keeps call sites type-light). */
export function emailPayload(template: string, data: Record<string, unknown> = {}): EmailRenderInput {
  return { template, payload: data };
}

export type { EmailRenderInput as EmailRenderInputType };
