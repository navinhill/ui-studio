import {
  acceptInvitationInputSchema,
  createOrganizationInputSchema,
  hasPermission,
  createProjectInputSchema,
  inviteMemberInputSchema,
  updateMemberRoleInputSchema,
  type AuthAdapter,
  type RuntimeAdapter,
  type Session,
} from "@navin_hill/contracts";
import {
  DomainError,
  acceptInvitation,
  createInvitation,
  createOrganization,
  createProject,
  getOrgAccess,
  isDomainError,
  listAuditEvents,
  listInvitations,
  listMembers,
  listOrganizationsForUser,
  listProjects,
  removeMember,
  resolveInvitation,
  revokeInvitation,
  updateMemberRole,
} from "@navin_hill/core";
import type { SystemsDb } from "@navin_hill/db";
import { Hono, type Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { z } from "zod";

export interface HttpAppOptions {
  db: SystemsDb;
  auth: AuthAdapter;
  runtime: RuntimeAdapter;
}

async function readJson<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw DomainError.badRequest("Request body must be valid JSON");
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "body"}: ${issue.message}`)
      .join("; ");
    throw DomainError.validation(detail);
  }
  return parsed.data;
}

function problem(c: Context, error: DomainError) {
  return c.json(
    {
      type: `https://navin.hill/problems/${error.code}`,
      title: error.title,
      status: error.status,
      detail: error.message,
      code: error.code,
    },
    error.status as ContentfulStatusCode,
  );
}

/**
 * Hono HTTP surface for the platform. One router, session/org guards on every tenant
 * route, RFC 9457 problem responses. Runs unchanged on Cloudflare, Vercel, Netlify and Node.
 */
export function createHttpApp(options: HttpAppOptions) {
  const { db, auth, runtime } = options;
  const app = new Hono();

  async function requireSession(request: Request): Promise<Session> {
    const session = await auth.getSession(request);
    if (!session) throw DomainError.unauthorized();
    return session;
  }

  async function requireOrg(request: Request, orgId: string | undefined, permission: string) {
    const session = await requireSession(request);
    if (!orgId) throw DomainError.notFound("Organization not found");
    const access = await getOrgAccess(db, orgId, session.user.id);
    if (!access) throw DomainError.forbidden("You are not a member of this organization");
    if (!hasPermission(access.permissions, permission)) {
      throw DomainError.forbidden(`Missing permission: ${permission}`);
    }
    return { session, access, orgId };
  }

  app.get("/api/health", (c) =>
    c.json({ ok: true, auth: auth.kind, runtime: runtime.kind, production: runtime.isProduction }),
  );

  if (auth.handler) {
    const handler = auth.handler;
    app.all("/api/auth/*", (c) => handler(c.req.raw));
  }

  app.get("/api/me", async (c) => {
    const session = await requireSession(c.req.raw);
    const organizations = await listOrganizationsForUser(db, session.user.id);
    return c.json({ session, organizations });
  });

  app.get("/api/orgs", async (c) => {
    const session = await requireSession(c.req.raw);
    return c.json({ organizations: await listOrganizationsForUser(db, session.user.id) });
  });

  app.post("/api/orgs", async (c) => {
    const session = await requireSession(c.req.raw);
    const input = await readJson(c.req.raw, createOrganizationInputSchema);
    const organization = await createOrganization(db, {
      name: input.name,
      slug: input.slug,
      ownerId: session.user.id,
    });
    return c.json({ organization }, 201);
  });

  app.post("/api/orgs/:orgId/activate", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "organization:read");
    await auth.activateOrganization?.(c.req.raw, orgId);
    return c.json({ ok: true, orgId, userId: session.user.id });
  });

  app.get("/api/orgs/:orgId/members", async (c) => {
    const { orgId } = await requireOrg(c.req.raw, c.req.param("orgId"), "member:read");
    return c.json({ members: await listMembers(db, orgId) });
  });

  app.get("/api/orgs/:orgId/invitations", async (c) => {
    const { orgId } = await requireOrg(c.req.raw, c.req.param("orgId"), "invitation:read");
    return c.json({ invitations: await listInvitations(db, orgId) });
  });

  app.post("/api/orgs/:orgId/invitations", async (c) => {
    const { session, orgId } = await requireOrg(c.req.raw, c.req.param("orgId"), "invitation:create");
    const input = await readJson(c.req.raw, inviteMemberInputSchema);
    const result = await createInvitation(db, {
      organizationId: orgId,
      email: input.email,
      role: input.role,
      inviterId: session.user.id,
      teamId: input.teamId ?? null,
      expiresInDays: input.expiresInDays,
    });
    return c.json(
      {
        ...result,
        acceptPath: `/accept-invite?token=${encodeURIComponent(result.token)}`,
      },
      201,
    );
  });

  app.delete("/api/orgs/:orgId/invitations/:invitationId", async (c) => {
    const { session, orgId } = await requireOrg(c.req.raw, c.req.param("orgId"), "invitation:cancel");
    const invitationId = c.req.param("invitationId");
    if (!invitationId) throw DomainError.notFound("Invitation not found");
    return c.json(await revokeInvitation(db, { organizationId: orgId, invitationId, actorUserId: session.user.id }));
  });

  app.patch("/api/orgs/:orgId/members/:memberId", async (c) => {
    const { session, orgId } = await requireOrg(c.req.raw, c.req.param("orgId"), "member:update");
    const memberId = c.req.param("memberId");
    if (!memberId) throw DomainError.notFound("Member not found");
    const input = await readJson(c.req.raw, updateMemberRoleInputSchema);
    const member = await updateMemberRole(db, {
      organizationId: orgId,
      memberId,
      role: input.role,
      actorUserId: session.user.id,
    });
    return c.json({ member });
  });

  app.delete("/api/orgs/:orgId/members/:memberId", async (c) => {
    const { session, orgId } = await requireOrg(c.req.raw, c.req.param("orgId"), "member:delete");
    const memberId = c.req.param("memberId");
    if (!memberId) throw DomainError.notFound("Member not found");
    return c.json(await removeMember(db, { organizationId: orgId, memberId, actorUserId: session.user.id }));
  });

  app.get("/api/invites/:token", async (c) => {
    const session = await requireSession(c.req.raw);
    const token = c.req.param("token");
    if (!token) throw DomainError.notFound("Invitation not found");
    const invitation = await resolveInvitation(db, token, { email: session.user.email });
    if (!invitation) throw DomainError.notFound("Invitation not found");
    return c.json({ invitation });
  });

  app.post("/api/invites/accept", async (c) => {
    const session = await requireSession(c.req.raw);
    const input = await readJson(c.req.raw, acceptInvitationInputSchema);
    const result = await acceptInvitation(db, {
      token: input.token,
      userId: session.user.id,
      userEmail: session.user.email,
    });
    return c.json(result);
  });

  app.get("/api/orgs/:orgId/projects", async (c) => {
    const { orgId } = await requireOrg(c.req.raw, c.req.param("orgId"), "project:read");
    return c.json({ projects: await listProjects(db, orgId) });
  });

  app.post("/api/orgs/:orgId/projects", async (c) => {
    const { session, orgId } = await requireOrg(c.req.raw, c.req.param("orgId"), "project:create");
    const input = await readJson(c.req.raw, createProjectInputSchema);
    const project = await createProject(db, {
      organizationId: orgId,
      name: input.name,
      description: input.description ?? null,
      createdBy: session.user.id,
    });
    return c.json({ project }, 201);
  });

  app.get("/api/orgs/:orgId/audit", async (c) => {
    const { orgId } = await requireOrg(c.req.raw, c.req.param("orgId"), "audit:read");
    const limit = Number(c.req.query("limit") ?? "50");
    return c.json({
      events: await listAuditEvents(db, orgId, Number.isFinite(limit) ? limit : 50),
    });
  });

  app.onError((error, c) => {
    if (isDomainError(error)) return problem(c, error);
    console.error("[http-hono] unhandled error", error);
    return c.json(
      {
        type: "about:blank",
        title: "Internal Server Error",
        status: 500,
        detail: "Unexpected server error",
      },
      500,
    );
  });

  app.notFound((c) =>
    c.json(
      {
        type: "https://navin.hill/problems/not_found",
        title: "Not Found",
        status: 404,
        detail: "Route not found",
        code: "not_found",
      },
      404,
    ),
  );

  return app;
}
