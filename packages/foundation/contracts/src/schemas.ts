import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

export const roleNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9][a-z0-9_-]*$/, "Use lowercase letters, numbers, underscores or hyphens");

export const emailSchema = z.email().max(200).transform((value) => value.trim().toLowerCase());

export const permissionKeySchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-zA-Z0-9_]+:(\*|[a-zA-Z0-9_]+)$|^\*$/, "Use resource:action permission keys");

export const createOrganizationInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: slugSchema.optional(),
});

export const updateOrganizationInputSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    slug: slugSchema.optional(),
  })
  .refine((value) => value.name !== undefined || value.slug !== undefined, {
    message: "Provide a name or slug to update",
  });

export const inviteMemberInputSchema = z.object({
  email: emailSchema,
  role: roleNameSchema.default("member"),
  teamId: z.string().min(1).optional(),
  expiresInDays: z.number().int().min(1).max(90).default(7),
});

export const updateMemberRoleInputSchema = z.object({
  role: roleNameSchema,
});

export const acceptInvitationInputSchema = z.object({
  token: z.string().min(16).max(200),
});

export const createProjectInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().max(2000).optional(),
});

export const updateProjectInputSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    description: z.string().max(2000).nullable().optional(),
    status: z.enum(["active", "archived"]).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "Nothing to update" });

export const createTeamInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
});

export const updateTeamInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
});

export const addTeamMemberInputSchema = z.object({
  userId: z.string().min(1),
});

export const createRoleInputSchema = z.object({
  name: roleNameSchema,
  permissions: z.array(permissionKeySchema).min(0).max(200),
});

export const updateRoleInputSchema = z.object({
  permissions: z.array(permissionKeySchema).min(0).max(200),
});

export const createTaskInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(4000).nullable().optional(),
  status: z.enum(["todo", "in_progress", "done"]).default("todo"),
  assigneeUserId: z.string().min(1).nullable().optional(),
  labels: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
});

export const updateTaskInputSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().max(4000).nullable().optional(),
    status: z.enum(["todo", "in_progress", "done"]).optional(),
    assigneeUserId: z.string().min(1).nullable().optional(),
    labels: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "Nothing to update" });

export const addProjectMemberInputSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["viewer", "editor", "owner"]).default("editor"),
});

export const shareResourceInputSchema = z.object({
  resourceType: z.string().trim().min(1).max(64),
  resourceId: z.string().min(1),
  subjectType: z.enum(["user", "team", "org"]),
  subjectId: z.string().min(1),
  level: z.enum(["viewer", "editor", "admin"]).default("viewer"),
});

export const updateNotificationInputSchema = z.object({
  read: z.boolean().optional(),
  dismissed: z.boolean().optional(),
});

export const updateNotificationPreferenceInputSchema = z.object({
  category: z.string().trim().min(1).max(80),
  inApp: z.boolean(),
  email: z.boolean(),
  webhook: z.boolean(),
});

export const createWebhookEndpointInputSchema = z.object({
  url: z.url().max(1000),
  events: z.array(z.string().trim().min(1).max(120)).default(["*"]),
  secret: z.string().min(16).max(200).optional(),
  active: z.boolean().default(true),
});

export const createAgentInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().max(2000).optional(),
  runtime: z.string().trim().min(1).max(80).default("api"),
});

export const updateAgentInputSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    description: z.string().max(2000).nullable().optional(),
    runtime: z.string().trim().min(1).max(80).optional(),
    status: z.enum(["active", "disabled"]).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "Nothing to update" });

export const grantAgentPermissionInputSchema = z.object({
  permission: permissionKeySchema,
  constraints: z.record(z.string(), z.unknown()).optional(),
  expiresAt: z.iso.datetime().optional(),
});

export const createApiKeyInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  scopes: z.array(z.string().trim().min(1).max(80)).min(1).max(100),
  agentId: z.string().min(1).optional(),
  expiresInDays: z.number().int().min(1).max(3650).optional(),
});

export const toolCallInputSchema = z.object({
  tool: z.string().trim().min(1).max(120),
  input: z.unknown().optional(),
  /** When true, a tool that requires approval fails with approval_required instead of waiting. */
  headless: z.boolean().optional(),
  agentId: z.string().min(1).optional(),
});

export const decideApprovalInputSchema = z.object({
  decision: z.enum(["approve", "deny"]),
  note: z.string().max(2000).optional(),
});

export const createCheckoutInputSchema = z.object({
  planId: z.string().trim().min(1).max(64),
  interval: z.enum(["month", "year"]).default("month"),
  successUrl: z.url().max(1000),
  cancelUrl: z.url().max(1000),
  seats: z.number().int().min(1).max(100000).optional(),
});

export const upsertSubscriptionInputSchema = z.object({
  planId: z.string().min(1).max(64),
  status: z.enum(["active", "trialing", "past_due", "canceled", "incomplete", "paused"]).default("active"),
  seats: z.number().int().min(1).max(100000).optional(),
  currentPeriodEnd: z.iso.datetime().optional(),
  cancelAtPeriodEnd: z.boolean().optional(),
});

export const recordUsageInputSchema = z.object({
  metric: z.string().trim().min(1).max(80),
  quantity: z.number().finite().min(0),
});

export const contentUpsertInputSchema = z.object({
  collection: z.string().trim().min(1).max(80),
  slug: slugSchema,
  locale: z.string().trim().min(2).max(20).default("en"),
  status: z.enum(["draft", "published"]).default("draft"),
  data: z.record(z.string(), z.unknown()).default({}),
  body: z.string().max(500000).nullable().optional(),
  publishedAt: z.iso.datetime().nullable().optional(),
});

export const createProductInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: slugSchema.optional(),
  description: z.string().max(4000).nullable().optional(),
  status: z.enum(["draft", "active", "archived"]).default("active"),
  prices: z
    .array(
      z.object({
        currency: z.string().trim().length(3).toLowerCase().default("usd"),
        amount: z.number().int().min(0).max(100_000_000),
        interval: z.enum(["one_time", "month", "year"]).default("one_time"),
        providerPriceId: z.string().max(200).optional(),
      }),
    )
    .min(1)
    .max(20),
});

export const updateProductInputSchema = z
  .object({
    name: z.string().trim().min(1).max(160).optional(),
    description: z.string().max(4000).nullable().optional(),
    status: z.enum(["draft", "active", "archived"]).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "Nothing to update" });

export const commerceCheckoutInputSchema = z.object({
  organizationId: z.string().min(1).optional(),
  items: z
    .array(
      z.object({
        priceId: z.string().min(1),
        quantity: z.number().int().min(1).max(1000),
      }),
    )
    .min(1)
    .max(50),
  customerEmail: emailSchema.optional(),
  successUrl: z.url().max(1000),
  cancelUrl: z.url().max(1000),
});

export const adminUpdateUserInputSchema = z
  .object({
    platformRole: z.enum(["user", "admin", "super_admin"]).optional(),
    banned: z.boolean().optional(),
    banReason: z.string().max(500).nullable().optional(),
    banExpiresAt: z.iso.datetime().nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "Nothing to update" });

export const signInInputSchema = z.object({
  email: emailSchema,
  password: z.string().min(8).max(200),
});

export const signUpInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: emailSchema,
  password: z.string().min(8).max(200),
});

export const forgotPasswordInputSchema = z.object({
  email: emailSchema,
  redirectTo: z.url().max(1000).optional(),
});

export const resetPasswordInputSchema = z.object({
  token: z.string().min(16).max(500),
  newPassword: z.string().min(8).max(200),
});

export type CreateOrganizationInput = z.infer<typeof createOrganizationInputSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationInputSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberInputSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleInputSchema>;
export type AcceptInvitationInput = z.infer<typeof acceptInvitationInputSchema>;
export type CreateProjectInput = z.infer<typeof createProjectInputSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectInputSchema>;
export type CreateTeamInput = z.infer<typeof createTeamInputSchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamInputSchema>;
export type CreateRoleInput = z.infer<typeof createRoleInputSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleInputSchema>;
export type CreateTaskInput = z.infer<typeof createTaskInputSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskInputSchema>;
export type ShareResourceInput = z.infer<typeof shareResourceInputSchema>;
export type CreateAgentInput = z.infer<typeof createAgentInputSchema>;
export type UpdateAgentInput = z.infer<typeof updateAgentInputSchema>;
export type GrantAgentPermissionInput = z.infer<typeof grantAgentPermissionInputSchema>;
export type CreateApiKeyInput = z.infer<typeof createApiKeyInputSchema>;
export type ToolCallInput = z.infer<typeof toolCallInputSchema>;
export type DecideApprovalInput = z.infer<typeof decideApprovalInputSchema>;
export type CreateCheckoutInput = z.infer<typeof createCheckoutInputSchema>;
export type UpsertSubscriptionInput = z.infer<typeof upsertSubscriptionInputSchema>;
export type CreateProductInput = z.infer<typeof createProductInputSchema>;
export type UpdateProductInput = z.infer<typeof updateProductInputSchema>;
export type CommerceCheckoutInput = z.infer<typeof commerceCheckoutInputSchema>;
export type AdminUpdateUserInput = z.infer<typeof adminUpdateUserInputSchema>;
export type SignInInput = z.infer<typeof signInInputSchema>;
export type SignUpInput = z.infer<typeof signUpInputSchema>;
