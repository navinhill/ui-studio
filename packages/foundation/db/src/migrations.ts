import { sql } from "drizzle-orm";

import type { SystemsDb } from "./types.ts";

/**
 * Idempotent SQL migrations, embedded as strings so they run identically on PGlite
 * (local/browser), node-postgres and Neon HTTP. Every statement is IF NOT EXISTS.
 */
export const migrations: ReadonlyArray<{ id: string; statements: readonly string[] }> = [
  {
    id: "0001_init",
    statements: [
      `CREATE TABLE IF NOT EXISTS "users" (
        "id" text PRIMARY KEY NOT NULL,
        "name" text NOT NULL,
        "email" text NOT NULL,
        "email_verified" boolean DEFAULT false NOT NULL,
        "image" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "users_email_unique" ON "users" ("email")`,
      `CREATE TABLE IF NOT EXISTS "sessions" (
        "id" text PRIMARY KEY NOT NULL,
        "expires_at" timestamp with time zone NOT NULL,
        "token" text NOT NULL,
        "ip_address" text,
        "user_agent" text,
        "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
        "active_organization_id" text,
        "active_team_id" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "sessions_token_unique" ON "sessions" ("token")`,
      `CREATE INDEX IF NOT EXISTS "sessions_user_idx" ON "sessions" ("user_id")`,
      `CREATE TABLE IF NOT EXISTS "accounts" (
        "id" text PRIMARY KEY NOT NULL,
        "account_id" text NOT NULL,
        "provider_id" text NOT NULL,
        "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
        "access_token" text,
        "refresh_token" text,
        "id_token" text,
        "access_token_expires_at" timestamp with time zone,
        "refresh_token_expires_at" timestamp with time zone,
        "scope" text,
        "password" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS "accounts_user_idx" ON "accounts" ("user_id")`,
      `CREATE TABLE IF NOT EXISTS "verifications" (
        "id" text PRIMARY KEY NOT NULL,
        "identifier" text NOT NULL,
        "value" text NOT NULL,
        "expires_at" timestamp with time zone NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS "organizations" (
        "id" text PRIMARY KEY NOT NULL,
        "name" text NOT NULL,
        "slug" text NOT NULL,
        "logo" text,
        "metadata" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "organizations_slug_unique" ON "organizations" ("slug")`,
      `CREATE TABLE IF NOT EXISTS "members" (
        "id" text PRIMARY KEY NOT NULL,
        "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "role" text DEFAULT 'member' NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "members_org_user_unique" ON "members" ("organization_id", "user_id")`,
      `CREATE INDEX IF NOT EXISTS "members_user_idx" ON "members" ("user_id")`,
      `CREATE TABLE IF NOT EXISTS "invitations" (
        "id" text PRIMARY KEY NOT NULL,
        "email" text NOT NULL,
        "inviter_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "role" text DEFAULT 'member' NOT NULL,
        "status" text DEFAULT 'pending' NOT NULL,
        "team_id" text,
        "token_hash" text,
        "expires_at" timestamp with time zone NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "invitations_token_hash_unique" ON "invitations" ("token_hash")`,
      `CREATE INDEX IF NOT EXISTS "invitations_org_idx" ON "invitations" ("organization_id", "status")`,
      `CREATE INDEX IF NOT EXISTS "invitations_email_idx" ON "invitations" ("email")`,
      `CREATE TABLE IF NOT EXISTS "teams" (
        "id" text PRIMARY KEY NOT NULL,
        "name" text NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "member_count" integer DEFAULT 0 NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone
      )`,
      `CREATE INDEX IF NOT EXISTS "teams_org_idx" ON "teams" ("organization_id")`,
      `CREATE TABLE IF NOT EXISTS "team_members" (
        "id" text PRIMARY KEY NOT NULL,
        "team_id" text NOT NULL REFERENCES "teams"("id") ON DELETE cascade,
        "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
        "membership_key" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "team_members_key_unique" ON "team_members" ("membership_key")`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "team_members_team_user_unique" ON "team_members" ("team_id", "user_id")`,
      `CREATE TABLE IF NOT EXISTS "organization_roles" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "role" text NOT NULL,
        "permission" text NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "organization_roles_org_role_unique" ON "organization_roles" ("organization_id", "role")`,
      `CREATE TABLE IF NOT EXISTS "projects" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "name" text NOT NULL,
        "slug" text NOT NULL,
        "description" text,
        "status" text DEFAULT 'active' NOT NULL,
        "created_by" text REFERENCES "users"("id") ON DELETE set null,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "projects_org_slug_unique" ON "projects" ("organization_id", "slug")`,
      `CREATE INDEX IF NOT EXISTS "projects_org_idx" ON "projects" ("organization_id")`,
      `CREATE TABLE IF NOT EXISTS "project_members" (
        "id" text PRIMARY KEY NOT NULL,
        "project_id" text NOT NULL REFERENCES "projects"("id") ON DELETE cascade,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
        "role" text DEFAULT 'viewer' NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "project_members_project_user_unique" ON "project_members" ("project_id", "user_id")`,
      `CREATE TABLE IF NOT EXISTS "resource_shares" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "resource_type" text NOT NULL,
        "resource_id" text NOT NULL,
        "subject_type" text NOT NULL,
        "subject_id" text NOT NULL,
        "level" text DEFAULT 'viewer' NOT NULL,
        "created_by" text REFERENCES "users"("id") ON DELETE set null,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "resource_shares_unique" ON "resource_shares" ("resource_type", "resource_id", "subject_type", "subject_id")`,
      `CREATE INDEX IF NOT EXISTS "resource_shares_subject_idx" ON "resource_shares" ("subject_type", "subject_id")`,
      `CREATE TABLE IF NOT EXISTS "audit_events" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text REFERENCES "organizations"("id") ON DELETE set null,
        "actor_user_id" text REFERENCES "users"("id") ON DELETE set null,
        "actor_type" text DEFAULT 'user' NOT NULL,
        "action" text NOT NULL,
        "resource_type" text,
        "resource_id" text,
        "metadata" text,
        "ip" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS "audit_events_org_created_idx" ON "audit_events" ("organization_id", "created_at")`,
    ],
  },
];

/** Runs every migration statement in order. Safe to call on every boot. */
export async function migrate(db: SystemsDb): Promise<void> {
  for (const migration of migrations) {
    for (const statement of migration.statements) {
      await db.execute(sql.raw(statement));
    }
  }
}
