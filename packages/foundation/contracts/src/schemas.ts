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

export const createOrganizationInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: slugSchema.optional(),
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

export const createTeamInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
});

export const signInInputSchema = z.object({
  email: emailSchema,
  password: z.string().min(8).max(200),
});

export const signUpInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: emailSchema,
  password: z.string().min(8).max(200),
});

export type CreateOrganizationInput = z.infer<typeof createOrganizationInputSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberInputSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleInputSchema>;
export type AcceptInvitationInput = z.infer<typeof acceptInvitationInputSchema>;
export type CreateProjectInput = z.infer<typeof createProjectInputSchema>;
export type CreateTeamInput = z.infer<typeof createTeamInputSchema>;
export type SignInInput = z.infer<typeof signInInputSchema>;
export type SignUpInput = z.infer<typeof signUpInputSchema>;
