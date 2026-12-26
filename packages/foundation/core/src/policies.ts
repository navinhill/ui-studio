import type { Policy, PolicyDecision } from "@navin_hill/contracts";

export type { Policy, PolicyDecision };

export function allowDecision(reason = "Allowed", policyId?: string): PolicyDecision {
  return { allowed: true, requiresManualReview: false, reason, policyId };
}

export function denyDecision(reason = "Denied", options: { requiresManualReview?: boolean; policyId?: string } = {}): PolicyDecision {
  return {
    allowed: false,
    requiresManualReview: options.requiresManualReview ?? false,
    reason,
    policyId: options.policyId,
  };
}

/** Declarative policy definition. Evaluation is pure unless a rule injects IO explicitly. */
export function definePolicy<Context = unknown>(definition: {
  id: string;
  description?: string;
  evaluate: (context: Context) => PolicyDecision | Promise<PolicyDecision>;
}): Policy<Context> {
  if (!definition.id.trim()) throw new Error("Policy id is required");
  return {
    id: definition.id,
    description: definition.description,
    async evaluate(context: Context) {
      const decision = await definition.evaluate(context);
      return { ...decision, policyId: decision.policyId ?? definition.id };
    },
  };
}

/** ALL combinator: short-circuits on the first deny, preserves manual-review flags. */
export async function evaluateAll<Context>(
  policies: readonly Policy<Context>[],
  context: Context,
): Promise<PolicyDecision> {
  let manualReview = false;
  for (const policy of policies) {
    const decision = await policy.evaluate(context);
    if (decision.requiresManualReview) manualReview = true;
    if (!decision.allowed) {
      return {
        ...decision,
        requiresManualReview: decision.requiresManualReview || manualReview,
      };
    }
  }
  return allowDecision(policies.length === 0 ? "No policies registered" : "All policies allowed", policies[0]?.id);
}

/** ANY combinator: allows on the first allow; requires manual review if any deny requests it. */
export async function evaluateAny<Context>(
  policies: readonly Policy<Context>[],
  context: Context,
): Promise<PolicyDecision> {
  let manualReview = false;
  let firstDeny: PolicyDecision | null = null;
  for (const policy of policies) {
    const decision = await policy.evaluate(context);
    if (decision.allowed) return decision;
    if (decision.requiresManualReview) manualReview = true;
    firstDeny ??= decision;
  }
  return {
    allowed: false,
    requiresManualReview: manualReview,
    reason: firstDeny?.reason ?? "No policies registered",
    policyId: firstDeny?.policyId,
  };
}

export interface PolicyRunResult {
  allowed: boolean;
  requiresManualReview: boolean;
  decisions: PolicyDecision[];
  deniedBy: string[];
}

/** Registry + evaluator used by hosts to compose feature policies (billing, agents, custom). */
export class PolicyEngine {
  private readonly policies = new Map<string, Policy<unknown>>();

  register<Context>(policy: Policy<Context>): this {
    this.policies.set(policy.id, policy as Policy<unknown>);
    return this;
  }

  registerAll(policies: readonly Policy<unknown>[]): this {
    for (const policy of policies) this.register(policy);
    return this;
  }

  get(id: string): Policy<unknown> | undefined {
    return this.policies.get(id);
  }

  list(): Policy<unknown>[] {
    return [...this.policies.values()];
  }

  async run(id: string, context: unknown): Promise<PolicyDecision> {
    const policy = this.policies.get(id);
    if (!policy) return denyDecision(`Unknown policy "${id}"`);
    return policy.evaluate(context);
  }

  async evaluateAll(context: unknown): Promise<PolicyRunResult> {
    return this.evaluatePolicies(this.list(), context);
  }

  async evaluatePolicies(
    policies: readonly Policy<unknown>[],
    context: unknown,
  ): Promise<PolicyRunResult> {
    const decisions: PolicyDecision[] = [];
    const deniedBy: string[] = [];
    let requiresManualReview = false;
    for (const policy of policies) {
      const decision = await policy.evaluate(context);
      decisions.push(decision);
      if (!decision.allowed) deniedBy.push(policy.id);
      if (decision.requiresManualReview) requiresManualReview = true;
    }
    return {
      allowed: deniedBy.length === 0,
      requiresManualReview,
      decisions,
      deniedBy,
    };
  }
}

export function createPolicyEngine(policies: readonly Policy<unknown>[] = []): PolicyEngine {
  const engine = new PolicyEngine();
  engine.registerAll(policies);
  return engine;
}
