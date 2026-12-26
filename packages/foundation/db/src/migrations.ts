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
        "role" text DEFAULT 'user' NOT NULL,
        "banned" boolean DEFAULT false NOT NULL,
        "ban_reason" text,
        "ban_expires" timestamp with time zone,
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
        "impersonated_by" text,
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
  {
    id: "0002_platform_features",
    statements: [
      // Upgrades for databases created by the Slice 0+1 migration.
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "role" text DEFAULT 'user' NOT NULL`,
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "banned" boolean DEFAULT false NOT NULL`,
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "ban_reason" text`,
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "ban_expires" timestamp with time zone`,
      `ALTER TABLE "sessions" ADD COLUMN IF NOT EXISTS "impersonated_by" text`,

      `CREATE TABLE IF NOT EXISTS "tasks" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "project_id" text NOT NULL REFERENCES "projects"("id") ON DELETE cascade,
        "title" text NOT NULL,
        "description" text,
        "status" text DEFAULT 'todo' NOT NULL,
        "assignee_user_id" text REFERENCES "users"("id") ON DELETE set null,
        "labels" text DEFAULT '[]' NOT NULL,
        "created_by" text REFERENCES "users"("id") ON DELETE set null,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS "tasks_project_idx" ON "tasks" ("project_id")`,
      `CREATE INDEX IF NOT EXISTS "tasks_org_idx" ON "tasks" ("organization_id")`,
      `CREATE INDEX IF NOT EXISTS "tasks_assignee_idx" ON "tasks" ("assignee_user_id")`,

      `CREATE TABLE IF NOT EXISTS "subscriptions" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "provider" text NOT NULL,
        "customer_id" text NOT NULL,
        "subscription_id" text NOT NULL,
        "price_id" text,
        "plan_id" text NOT NULL,
        "status" text DEFAULT 'active' NOT NULL,
        "seats" integer,
        "current_period_end" timestamp with time zone,
        "cancel_at_period_end" boolean DEFAULT false NOT NULL,
        "metadata" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "subscriptions_org_unique" ON "subscriptions" ("organization_id")`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "subscriptions_provider_sub_unique" ON "subscriptions" ("provider", "subscription_id")`,
      `CREATE INDEX IF NOT EXISTS "subscriptions_customer_idx" ON "subscriptions" ("customer_id")`,

      `CREATE TABLE IF NOT EXISTS "entitlements" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "feature" text NOT NULL,
        "value" text NOT NULL,
        "source" text DEFAULT 'plan' NOT NULL,
        "expires_at" timestamp with time zone,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "entitlements_org_feature_unique" ON "entitlements" ("organization_id", "feature")`,

      `CREATE TABLE IF NOT EXISTS "usage_records" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "metric" text NOT NULL,
        "quantity" integer NOT NULL,
        "period_start" timestamp with time zone NOT NULL,
        "period_end" timestamp with time zone NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS "usage_records_org_metric_idx" ON "usage_records" ("organization_id", "metric", "created_at")`,

      `CREATE TABLE IF NOT EXISTS "processed_webhooks" (
        "id" text PRIMARY KEY NOT NULL,
        "provider" text NOT NULL,
        "event_id" text NOT NULL,
        "type" text NOT NULL,
        "processed_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "processed_webhooks_provider_event_unique" ON "processed_webhooks" ("provider", "event_id")`,

      `CREATE TABLE IF NOT EXISTS "notifications" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
        "category" text DEFAULT 'general' NOT NULL,
        "title" text NOT NULL,
        "body" text,
        "action_url" text,
        "read_at" timestamp with time zone,
        "dismissed_at" timestamp with time zone,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS "notifications_user_created_idx" ON "notifications" ("user_id", "created_at")`,
      `CREATE INDEX IF NOT EXISTS "notifications_org_idx" ON "notifications" ("organization_id", "created_at")`,

      `CREATE TABLE IF NOT EXISTS "notification_preferences" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
        "category" text NOT NULL,
        "in_app" boolean DEFAULT true NOT NULL,
        "email" boolean DEFAULT true NOT NULL,
        "webhook" boolean DEFAULT true NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "notification_preferences_org_user_category_unique" ON "notification_preferences" ("organization_id", "user_id", "category")`,

      `CREATE TABLE IF NOT EXISTS "notification_outbox" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text REFERENCES "organizations"("id") ON DELETE set null,
        "user_id" text REFERENCES "users"("id") ON DELETE set null,
        "channel" text NOT NULL,
        "recipient" text NOT NULL,
        "template" text,
        "payload" text,
        "status" text DEFAULT 'pending' NOT NULL,
        "attempts" integer DEFAULT 0 NOT NULL,
        "max_attempts" integer DEFAULT 5 NOT NULL,
        "available_at" timestamp with time zone DEFAULT now() NOT NULL,
        "last_error" text,
        "dedupe_key" text,
        "sent_at" timestamp with time zone,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "notification_outbox_dedupe_unique" ON "notification_outbox" ("dedupe_key")`,
      `CREATE INDEX IF NOT EXISTS "notification_outbox_status_idx" ON "notification_outbox" ("status", "available_at")`,
      `CREATE INDEX IF NOT EXISTS "notification_outbox_org_idx" ON "notification_outbox" ("organization_id", "created_at")`,

      `CREATE TABLE IF NOT EXISTS "webhook_endpoints" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "url" text NOT NULL,
        "events" text DEFAULT '["*"]' NOT NULL,
        "secret" text,
        "active" boolean DEFAULT true NOT NULL,
        "created_by" text REFERENCES "users"("id") ON DELETE set null,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS "webhook_endpoints_org_idx" ON "webhook_endpoints" ("organization_id")`,

      `CREATE TABLE IF NOT EXISTS "agents" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "name" text NOT NULL,
        "description" text,
        "owner_user_id" text REFERENCES "users"("id") ON DELETE set null,
        "runtime" text DEFAULT 'api' NOT NULL,
        "status" text DEFAULT 'active' NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "agents_org_name_unique" ON "agents" ("organization_id", "name")`,

      `CREATE TABLE IF NOT EXISTS "agent_grants" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "agent_id" text NOT NULL REFERENCES "agents"("id") ON DELETE cascade,
        "permission" text NOT NULL,
        "constraints" text,
        "expires_at" timestamp with time zone,
        "granted_by" text REFERENCES "users"("id") ON DELETE set null,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "agent_grants_agent_permission_unique" ON "agent_grants" ("agent_id", "permission")`,

      `CREATE TABLE IF NOT EXISTS "api_keys" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "name" text NOT NULL,
        "prefix" text NOT NULL,
        "key_hash" text NOT NULL,
        "scopes" text DEFAULT '[]' NOT NULL,
        "agent_id" text REFERENCES "agents"("id") ON DELETE set null,
        "created_by" text REFERENCES "users"("id") ON DELETE set null,
        "expires_at" timestamp with time zone,
        "last_used_at" timestamp with time zone,
        "revoked_at" timestamp with time zone,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "api_keys_hash_unique" ON "api_keys" ("key_hash")`,
      `CREATE INDEX IF NOT EXISTS "api_keys_org_idx" ON "api_keys" ("organization_id")`,

      `CREATE TABLE IF NOT EXISTS "agent_approvals" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "agent_id" text REFERENCES "agents"("id") ON DELETE set null,
        "tool_name" text NOT NULL,
        "input" text,
        "permission" text NOT NULL,
        "risk" text DEFAULT 'write' NOT NULL,
        "status" text DEFAULT 'pending' NOT NULL,
        "requested_by" text REFERENCES "users"("id") ON DELETE set null,
        "requested_scopes" text,
        "decided_by" text REFERENCES "users"("id") ON DELETE set null,
        "decision_note" text,
        "result" text,
        "error" text,
        "expires_at" timestamp with time zone NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "decided_at" timestamp with time zone
      )`,
      `CREATE INDEX IF NOT EXISTS "agent_approvals_org_status_idx" ON "agent_approvals" ("organization_id", "status")`,
      `CREATE INDEX IF NOT EXISTS "agent_approvals_agent_idx" ON "agent_approvals" ("agent_id")`,

      `CREATE TABLE IF NOT EXISTS "agent_tool_calls" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "agent_id" text REFERENCES "agents"("id") ON DELETE set null,
        "tool_name" text NOT NULL,
        "permission" text NOT NULL,
        "risk" text NOT NULL,
        "status" text NOT NULL,
        "input" text,
        "output" text,
        "error" text,
        "approval_id" text,
        "api_key_id" text,
        "user_id" text REFERENCES "users"("id") ON DELETE set null,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "finished_at" timestamp with time zone
      )`,
      `CREATE INDEX IF NOT EXISTS "agent_tool_calls_org_created_idx" ON "agent_tool_calls" ("organization_id", "created_at")`,

      `CREATE TABLE IF NOT EXISTS "content_entries" (
        "id" text PRIMARY KEY NOT NULL,
        "scope" text DEFAULT 'global' NOT NULL,
        "organization_id" text REFERENCES "organizations"("id") ON DELETE cascade,
        "collection" text NOT NULL,
        "slug" text NOT NULL,
        "locale" text DEFAULT 'en' NOT NULL,
        "status" text DEFAULT 'draft' NOT NULL,
        "data" text DEFAULT '{}' NOT NULL,
        "body" text,
        "published_at" timestamp with time zone,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "content_entries_scope_collection_slug_locale_unique" ON "content_entries" ("scope", "collection", "slug", "locale")`,
      `CREATE INDEX IF NOT EXISTS "content_entries_collection_status_idx" ON "content_entries" ("collection", "status")`,

      `CREATE TABLE IF NOT EXISTS "products" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "name" text NOT NULL,
        "slug" text NOT NULL,
        "description" text,
        "status" text DEFAULT 'active' NOT NULL,
        "metadata" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "products_org_slug_unique" ON "products" ("organization_id", "slug")`,
      `CREATE INDEX IF NOT EXISTS "products_org_idx" ON "products" ("organization_id")`,

      `CREATE TABLE IF NOT EXISTS "product_prices" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "product_id" text NOT NULL REFERENCES "products"("id") ON DELETE cascade,
        "currency" text DEFAULT 'usd' NOT NULL,
        "amount" integer NOT NULL,
        "interval" text DEFAULT 'one_time' NOT NULL,
        "provider_price_id" text,
        "active" boolean DEFAULT true NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS "product_prices_product_idx" ON "product_prices" ("product_id")`,

      `CREATE TABLE IF NOT EXISTS "orders" (
        "id" text PRIMARY KEY NOT NULL,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "customer_email" text,
        "customer_user_id" text REFERENCES "users"("id") ON DELETE set null,
        "status" text DEFAULT 'pending' NOT NULL,
        "currency" text DEFAULT 'usd' NOT NULL,
        "subtotal" integer DEFAULT 0 NOT NULL,
        "tax" integer DEFAULT 0 NOT NULL,
        "total" integer DEFAULT 0 NOT NULL,
        "provider" text,
        "provider_checkout_id" text,
        "provider_order_id" text,
        "metadata" text,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "orders_provider_checkout_unique" ON "orders" ("provider_checkout_id")`,
      `CREATE INDEX IF NOT EXISTS "orders_org_created_idx" ON "orders" ("organization_id", "created_at")`,

      `CREATE TABLE IF NOT EXISTS "order_items" (
        "id" text PRIMARY KEY NOT NULL,
        "order_id" text NOT NULL REFERENCES "orders"("id") ON DELETE cascade,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "product_id" text REFERENCES "products"("id") ON DELETE set null,
        "price_id" text REFERENCES "product_prices"("id") ON DELETE set null,
        "name" text NOT NULL,
        "quantity" integer DEFAULT 1 NOT NULL,
        "unit_amount" integer NOT NULL,
        "total" integer NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS "order_items_order_idx" ON "order_items" ("order_id")`,

      `CREATE TABLE IF NOT EXISTS "oauth_clients" (
        "id" text PRIMARY KEY NOT NULL,
        "client_id" text NOT NULL,
        "client_name" text NOT NULL,
        "redirect_uris" text NOT NULL,
        "scopes" text DEFAULT '[]' NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "oauth_clients_client_id_unique" ON "oauth_clients" ("client_id")`,

      `CREATE TABLE IF NOT EXISTS "oauth_authorization_codes" (
        "id" text PRIMARY KEY NOT NULL,
        "code_hash" text NOT NULL,
        "client_id" text NOT NULL,
        "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "agent_id" text REFERENCES "agents"("id") ON DELETE set null,
        "redirect_uri" text NOT NULL,
        "scopes" text DEFAULT '[]' NOT NULL,
        "code_challenge" text NOT NULL,
        "code_challenge_method" text DEFAULT 'S256' NOT NULL,
        "resource" text,
        "expires_at" timestamp with time zone NOT NULL,
        "used_at" timestamp with time zone,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "oauth_authorization_codes_code_hash_unique" ON "oauth_authorization_codes" ("code_hash")`,

      `CREATE TABLE IF NOT EXISTS "oauth_access_tokens" (
        "id" text PRIMARY KEY NOT NULL,
        "token_hash" text NOT NULL,
        "client_id" text NOT NULL,
        "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "agent_id" text REFERENCES "agents"("id") ON DELETE set null,
        "scopes" text DEFAULT '[]' NOT NULL,
        "resource" text,
        "expires_at" timestamp with time zone NOT NULL,
        "revoked_at" timestamp with time zone,
        "last_used_at" timestamp with time zone,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "oauth_access_tokens_token_hash_unique" ON "oauth_access_tokens" ("token_hash")`,

      `CREATE TABLE IF NOT EXISTS "oauth_refresh_tokens" (
        "id" text PRIMARY KEY NOT NULL,
        "token_hash" text NOT NULL,
        "client_id" text NOT NULL,
        "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE cascade,
        "organization_id" text NOT NULL REFERENCES "organizations"("id") ON DELETE cascade,
        "agent_id" text REFERENCES "agents"("id") ON DELETE set null,
        "scopes" text DEFAULT '[]' NOT NULL,
        "resource" text,
        "expires_at" timestamp with time zone NOT NULL,
        "rotated_from" text,
        "revoked_at" timestamp with time zone,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS "oauth_refresh_tokens_token_hash_unique" ON "oauth_refresh_tokens" ("token_hash")`,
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
