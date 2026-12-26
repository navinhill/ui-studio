import assert from "node:assert/strict";
import { test } from "node:test";

import {
  acceptInvitation,
  createInvitation,
  createOrganization,
  createProject,
  ensureLocalOwner,
  getOrgAccess,
  listAuditEvents,
  listMembers,
  listOrganizationsForUser,
  listProjects,
  removeMember,
  resolveInvitation,
  updateMemberRole,
} from "@navin_hill/core";
import { type SystemsDb, migrate, users } from "@navin_hill/db";

export interface ContractDb {
  db: SystemsDb;
  close(): Promise<void>;
}

function runId(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 10);
}

/**
 * Contract every database adapter must pass. Registers node:test cases against a fresh
 * database handle per test. Adapters call this from their own *.test.ts.
 * All ids/emails/slugs are randomized per run so it is safe on a shared scratch database.
 */
export function runDbContractTests(options: {
  name: string;
  createDb: () => Promise<ContractDb>;
}): void {
  const { name, createDb } = options;

  async function withDb(run: (db: SystemsDb) => Promise<void>): Promise<void> {
    const handle = await createDb();
    try {
      await run(handle.db);
    } finally {
      await handle.close();
    }
  }

  test(`${name}: migrations are idempotent`, async () => {
    await withDb(async (db) => {
      await migrate(db);
      await migrate(db);
      const rows = await db.select().from(users).limit(1);
      assert.ok(Array.isArray(rows));
    });
  });

  test(`${name}: authless local owner gets a personal organization and full permissions`, async () => {
    await withDb(async (db) => {
      const run = runId();
      const session = await ensureLocalOwner(db, {
        id: `local_${run}`,
        email: `local-${run}@example.test`,
      });
      assert.equal(session.authMethod, "none");
      assert.equal(session.orgId, `org_personal_local_${run}`);
      assert.equal(session.org?.isPersonal, true);
      assert.deepEqual(session.roles, ["owner"]);
      assert.ok(session.permissions.includes("project:create"));
      assert.ok(session.permissions.includes("organization:delete"));
      const orgs = await listOrganizationsForUser(db, session.user.id);
      assert.equal(orgs.length, 1);
      assert.equal(orgs[0]?.isPersonal, true);
    });
  });

  test(`${name}: organization, invitation, membership and project lifecycle`, async () => {
    await withDb(async (db) => {
      const run = runId();
      const owner = await ensureLocalOwner(db, {
        id: `owner_${run}`,
        email: `owner-${run}@example.test`,
        name: "Owner",
      });
      const invitee = await ensureLocalOwner(db, {
        id: `invitee_${run}`,
        email: `invitee-${run}@example.test`,
        name: "Invitee",
      });
      const slug = `acme-${run}`;

      const org = await createOrganization(db, {
        name: "Acme Studio",
        slug,
        ownerId: owner.user.id,
      });
      assert.equal(org.slug, slug);
      assert.equal(org.isPersonal, false);
      assert.equal(org.role, "owner");

      await assert.rejects(
        () => createOrganization(db, { name: "Dup", slug, ownerId: owner.user.id }),
        /already taken/,
      );

      const { invitation, token } = await createInvitation(db, {
        organizationId: org.id,
        email: `Invitee-${run}@Example.test`,
        role: "member",
        inviterId: owner.user.id,
      });
      assert.equal(invitation.email, `invitee-${run}@example.test`);

      const preview = await resolveInvitation(db, token, { email: invitee.user.email });
      assert.equal(preview?.valid, true);
      assert.equal(preview?.organizationName, "Acme Studio");

      const mismatch = await resolveInvitation(db, token, { email: "someone@else.test" });
      assert.equal(mismatch?.valid, false);
      assert.equal(mismatch?.reason, "email_mismatch");

      const accepted = await acceptInvitation(db, {
        token,
        userId: invitee.user.id,
        userEmail: invitee.user.email,
      });
      assert.equal(accepted.memberRole, "member");

      const reused = await acceptInvitation(db, {
        token,
        userId: invitee.user.id,
        userEmail: invitee.user.email,
      });
      // Already a member: idempotent success rather than a second membership row.
      assert.equal(reused.memberRole, "member");

      const members = await listMembers(db, org.id);
      assert.equal(members.length, 2);
      const inviteeMember = members.find((member) => member.userId === invitee.user.id);
      assert.ok(inviteeMember);

      const inviteeOrgs = await listOrganizationsForUser(db, invitee.user.id);
      assert.ok(inviteeOrgs.some((item) => item.id === org.id && item.role === "member"));

      const inviteeAccess = await getOrgAccess(db, org.id, invitee.user.id);
      assert.ok(inviteeAccess);
      assert.ok(inviteeAccess.permissions.includes("project:read"));
      assert.ok(!inviteeAccess.permissions.includes("project:create"));

      const outsiderAccess = await getOrgAccess(db, org.id, `nobody_${run}`);
      assert.equal(outsiderAccess, null);

      const promoted = await updateMemberRole(db, {
        organizationId: org.id,
        memberId: inviteeMember.id,
        role: "admin",
        actorUserId: owner.user.id,
      });
      assert.equal(promoted.role, "admin");

      const project = await createProject(db, {
        organizationId: org.id,
        name: "Website Redesign",
        createdBy: owner.user.id,
      });
      assert.equal(project.slug, "website-redesign");
      const projects = await listProjects(db, org.id);
      assert.equal(projects.length, 1);

      // Last owner cannot be demoted or removed.
      const ownerMember = members.find((member) => member.userId === owner.user.id);
      assert.ok(ownerMember);
      await assert.rejects(
        () =>
          updateMemberRole(db, {
            organizationId: org.id,
            memberId: ownerMember.id,
            role: "admin",
            actorUserId: invitee.user.id,
          }),
        /at least one owner|Only an owner/,
      );
      await assert.rejects(
        () =>
          removeMember(db, {
            organizationId: org.id,
            memberId: ownerMember.id,
            actorUserId: invitee.user.id,
          }),
        /at least one owner|cannot remove yourself|Only an owner/,
      );

      const removed = await removeMember(db, {
        organizationId: org.id,
        memberId: inviteeMember.id,
        actorUserId: owner.user.id,
      });
      assert.equal(removed.removed, true);
      assert.equal((await listMembers(db, org.id)).length, 1);

      const events = await listAuditEvents(db, org.id);
      const actions = events.map((event) => event.action);
      assert.ok(actions.includes("organization.created"));
      assert.ok(actions.includes("invitation.created"));
      assert.ok(actions.includes("invitation.accepted"));
      assert.ok(actions.includes("member.role_updated"));
      assert.ok(actions.includes("member.removed"));
      assert.ok(actions.includes("project.created"));
    });
  });

  test(`${name}: email-bound invitations refuse a different account`, async () => {
    await withDb(async (db) => {
      const run = runId();
      const owner = await ensureLocalOwner(db, {
        id: `owner2_${run}`,
        email: `owner2-${run}@example.test`,
      });
      const org = await createOrganization(db, { name: "Expiry Co", ownerId: owner.user.id });
      const { token } = await createInvitation(db, {
        organizationId: org.id,
        email: `late-${run}@example.test`,
        role: "member",
        inviterId: owner.user.id,
      });
      await assert.rejects(
        () =>
          acceptInvitation(db, {
            token,
            userId: owner.user.id,
            userEmail: `wrong-${run}@example.test`,
          }),
        /different email/,
      );
    });
  });
}
