import { useState, type FormEvent } from "react";

import { Button } from "@navin_hill/ui-studio/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@navin_hill/ui-studio/card";
import { Input } from "@navin_hill/ui-studio/input";
import { Label } from "@navin_hill/ui-studio/label";

export interface SignInValues {
  email: string;
  password: string;
}

export interface SignUpValues extends SignInValues {
  name: string;
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong";
}

export interface SignInFormProps {
  onSignIn: (values: SignInValues) => Promise<void> | void;
  onSwitchToSignUp?: () => void;
  title?: string;
  description?: string;
}

export function SignInForm({
  onSignIn,
  onSwitchToSignUp,
  title = "Sign in",
  description = "Use your email and password to continue.",
}: SignInFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSignIn({ email, password });
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="navin-signin-email">Email</Label>
            <Input
              id="navin-signin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="navin-signin-password">Password</Label>
            <Input
              id="navin-signin-password"
              type="password"
              autoComplete="current-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error ? (
            <p role="alert" className="text-destructive text-xs">
              {error}
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="mt-4 flex items-center justify-between gap-2 border-t pt-4">
          <Button type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
          {onSwitchToSignUp ? (
            <Button type="button" variant="link" size="sm" onClick={onSwitchToSignUp}>
              Create an account
            </Button>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}

export interface SignUpFormProps {
  onSignUp: (values: SignUpValues) => Promise<void> | void;
  onSwitchToSignIn?: () => void;
  title?: string;
  description?: string;
}

export function SignUpForm({
  onSignUp,
  onSwitchToSignIn,
  title = "Create account",
  description = "A personal organization is created for you automatically.",
}: SignUpFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSignUp({ name, email, password });
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="navin-signup-name">Name</Label>
            <Input
              id="navin-signup-name"
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="navin-signup-email">Email</Label>
            <Input
              id="navin-signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="navin-signup-password">Password</Label>
            <Input
              id="navin-signup-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error ? (
            <p role="alert" className="text-destructive text-xs">
              {error}
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="mt-4 flex items-center justify-between gap-2 border-t pt-4">
          <Button type="submit" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
          </Button>
          {onSwitchToSignIn ? (
            <Button type="button" variant="link" size="sm" onClick={onSwitchToSignIn}>
              I already have an account
            </Button>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}

export interface UserBadgeProps {
  user: { name: string; email: string };
  onSignOut?: () => void;
}

export function UserBadge({ user, onSignOut }: UserBadgeProps) {
  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <div className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-[var(--ui-radius-pill,999px)] text-xs font-medium"
      >
        {initials || "?"}
      </span>
      <span className="grid text-left leading-tight">
        <span className="text-foreground text-xs font-medium">{user.name}</span>
        <span className="text-muted-foreground text-[11px]">{user.email}</span>
      </span>
      {onSignOut ? (
        <Button type="button" variant="ghost" size="sm" onClick={onSignOut}>
          Sign out
        </Button>
      ) : null}
    </div>
  );
}


export interface ForgotPasswordFormProps {
  onRequestReset: (input: { email: string }) => Promise<void> | void;
  onBackToSignIn?: () => void;
}

/** Password reset request screen (wire to auth.api.requestPasswordReset / POST /api/auth/request-password-reset). */
export function ForgotPasswordForm({ onRequestReset, onBackToSignIn }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onRequestReset({ email });
      setSent(true);
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Reset password</CardTitle>
        <CardDescription>We will email you a single-use link to choose a new password.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="navin-forgot-email">Email</Label>
            <Input
              id="navin-forgot-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={busy}
            />
          </div>
          {sent ? (
            <p className="text-muted-foreground text-xs">
              If an account exists for that email, a reset link is on its way.
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="text-destructive text-xs">
              {error}
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="flex items-center justify-between gap-2 border-t pt-4">
          <Button type="submit" disabled={busy || !email.trim()}>
            {busy ? "Sending…" : "Send reset link"}
          </Button>
          {onBackToSignIn ? (
            <Button type="button" variant="link" size="sm" onClick={onBackToSignIn}>
              Back to sign in
            </Button>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}

export interface ResetPasswordFormProps {
  token: string;
  onResetPassword: (input: { token: string; newPassword: string }) => Promise<void> | void;
  onDone?: () => void;
}

/** New-password screen (wire token from the reset email link). */
export function ResetPasswordForm({ token, onResetPassword, onDone }: ResetPasswordFormProps) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onResetPassword({ token, newPassword: password });
      onDone?.();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
        <CardDescription>Use at least 8 characters. The reset link works once.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="navin-reset-password">New password</Label>
            <Input
              id="navin-reset-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={busy}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="navin-reset-confirm">Confirm password</Label>
            <Input
              id="navin-reset-confirm"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              disabled={busy}
            />
          </div>
          {error ? (
            <p role="alert" className="text-destructive text-xs">
              {error}
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="border-t pt-4">
          <Button type="submit" disabled={busy || !token || password.length < 8}>
            {busy ? "Saving…" : "Update password"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
