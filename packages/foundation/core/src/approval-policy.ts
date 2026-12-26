import type { ApprovalPolicy } from "@navin_hill/contracts";

export type { ApprovalPolicy };

export type ApprovalPolicyOutcome = "allow" | "deny" | "require_approval";

export interface ApprovalPolicyResult {
  outcome: ApprovalPolicyOutcome;
  reason: string;
  /** The policy entry that matched, when any. */
  matched?: string;
}

const SAFE_EXACT = /^[A-Za-z0-9_.:@/=-]+$/;

/**
 * Allowlist entries must be exact, single commands: no chaining (; && || |), no redirects
 * (> <), no command substitution, no globs, no whitespace-split shell lines. Anything else
 * is ignored (fail closed) so a malformed entry can never widen the allowlist.
 */
export function isExactSingleCommand(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed !== value) return false;
  if (/[;&|<>$`(){}*?![\]\n\r]/.test(trimmed)) return false;
  return SAFE_EXACT.test(trimmed);
}

/** Deny-list is a property of the tool/policy and always wins over mode and approvers. */
export function evaluateApprovalPolicy(
  policy: ApprovalPolicy,
  subject: string,
  options: { interactive: boolean },
): ApprovalPolicyResult {
  const denylist = policy.denylist ?? [];
  if (denylist.includes(subject) || denylist.includes("*")) {
    return { outcome: "deny", reason: `"${subject}" is permanently denied by policy`, matched: subject };
  }
  if (policy.mode === "allow") {
    return { outcome: "allow", reason: "Policy allows this action without approval" };
  }
  if (policy.mode === "allowlist") {
    const allowlist = policy.allowlist ?? [];
    // Unsafe entries simply never match: the subject itself must be an exact single command.
    if (isExactSingleCommand(subject) && allowlist.includes(subject)) {
      return { outcome: "allow", reason: `"${subject}" is on the exact allowlist`, matched: subject };
    }
  }
  if (options.interactive) {
    return {
      outcome: "require_approval",
      reason: policy.mode === "allowlist"
        ? `"${subject}" is not on the exact allowlist; human approval required`
        : "Default-deny policy; human approval required",
    };
  }
  return {
    outcome: "deny",
    reason: policy.mode === "allowlist"
      ? `"${subject}" is not on the exact allowlist (headless call denied)`
      : "Default-deny policy denies headless calls",
  };
}

/** Validate an allowlist at configuration time; returns the offending entries. */
export function validateAllowlist(entries: readonly string[]): string[] {
  return entries.filter((entry) => !isExactSingleCommand(entry));
}

export const DEFAULT_APPROVAL_POLICY: ApprovalPolicy = { mode: "deny" };
