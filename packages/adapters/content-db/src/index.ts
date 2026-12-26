import type {
  ContentAdapter,
  ContentEntry,
  ContentStatus,
  ContentUpsertInput,
} from "@navin_hill/contracts";
import { contentEntries, type SystemsDb } from "@navin_hill/db";
import { and, desc, eq } from "drizzle-orm";

export interface DbContentAdapterOptions {
  /** Scope used when a call does not pass an explicit scope (default "global"). */
  defaultScope?: string;
}

type ContentRow = typeof contentEntries.$inferSelect;

function organizationIdForScope(scope: string): string | null {
  return scope.startsWith("org:") && scope.length > "org:".length ? scope.slice("org:".length) : null;
}

function asStatus(value: string): ContentStatus {
  return value === "draft" ? "draft" : "published";
}

function parseData(raw: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed !== null && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function mapRow(row: ContentRow): ContentEntry {
  return {
    id: row.id,
    collection: row.collection,
    slug: row.slug,
    locale: row.locale,
    status: asStatus(row.status),
    data: parseData(row.data),
    body: row.body ?? null,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    updatedAt: row.updatedAt.toISOString(),
    scope: row.scope,
  };
}

/** Content adapter backed by the Drizzle content_entries table (Postgres / PGlite). */
export function createDbContentAdapter(db: SystemsDb, options: DbContentAdapterOptions = {}): ContentAdapter {
  const defaultScope = options.defaultScope ?? "global";

  return {
    kind: "db",

    async get(collection, slug, getOptions) {
      const scope = getOptions?.scope ?? defaultScope;
      const locale = getOptions?.locale ?? "en";
      const conditions = [
        eq(contentEntries.scope, scope),
        eq(contentEntries.collection, collection),
        eq(contentEntries.slug, slug),
        eq(contentEntries.locale, locale),
      ];
      if (!getOptions?.includeDrafts) conditions.push(eq(contentEntries.status, "published"));
      const [row] = await db
        .select()
        .from(contentEntries)
        .where(and(...conditions))
        .limit(1);
      return row ? mapRow(row) : null;
    },

    async list(query = {}) {
      const scope = query.scope ?? defaultScope;
      const status = query.status ?? "published";
      const conditions = [eq(contentEntries.scope, scope), eq(contentEntries.status, status)];
      if (query.collection !== undefined) conditions.push(eq(contentEntries.collection, query.collection));
      if (query.slug !== undefined) conditions.push(eq(contentEntries.slug, query.slug));
      if (query.locale !== undefined) conditions.push(eq(contentEntries.locale, query.locale));

      let builder = db
        .select()
        .from(contentEntries)
        .where(and(...conditions))
        .orderBy(desc(contentEntries.updatedAt), desc(contentEntries.id))
        .$dynamic();
      if (query.limit !== undefined) builder = builder.limit(Math.max(0, Math.floor(query.limit)));
      if (query.offset !== undefined) builder = builder.offset(Math.max(0, Math.floor(query.offset)));
      const rows = await builder;
      return rows.map(mapRow);
    },

    async put(input: ContentUpsertInput) {
      const scope = input.scope ?? defaultScope;
      const locale = input.locale ?? "en";
      const organizationId = organizationIdForScope(scope);
      const now = new Date();
      const [existing] = await db
        .select()
        .from(contentEntries)
        .where(
          and(
            eq(contentEntries.scope, scope),
            eq(contentEntries.collection, input.collection),
            eq(contentEntries.slug, input.slug),
            eq(contentEntries.locale, locale),
          ),
        )
        .limit(1);
      // Upserts are partial for optional fields: omitted status/body/publishedAt keep the stored value.
      const status = input.status ?? (existing ? asStatus(existing.status) : "draft");
      const data = JSON.stringify(input.data ?? {});
      const body = input.body !== undefined ? (input.body ?? null) : (existing?.body ?? null);
      let publishedAt: Date | null;
      if (input.publishedAt !== undefined) {
        publishedAt = input.publishedAt ? new Date(input.publishedAt) : null;
      } else if (existing?.publishedAt) {
        publishedAt = existing.publishedAt;
      } else {
        publishedAt = status === "published" ? now : null;
      }
      const [row] = await db
        .insert(contentEntries)
        .values({
          id: crypto.randomUUID(),
          scope,
          organizationId,
          collection: input.collection,
          slug: input.slug,
          locale,
          status,
          data,
          body,
          publishedAt,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [contentEntries.scope, contentEntries.collection, contentEntries.slug, contentEntries.locale],
          set: {
            status,
            data,
            body,
            publishedAt,
            organizationId,
            updatedAt: now,
          },
        })
        .returning();
      if (!row) throw new Error(`Failed to save content entry ${input.collection}/${input.slug}`);
      return mapRow(row);
    },

    async remove(collection, slug, removeOptions) {
      const scope = removeOptions?.scope ?? defaultScope;
      const locale = removeOptions?.locale ?? "en";
      await db
        .delete(contentEntries)
        .where(
          and(
            eq(contentEntries.scope, scope),
            eq(contentEntries.collection, collection),
            eq(contentEntries.slug, slug),
            eq(contentEntries.locale, locale),
          ),
        );
    },
  };
}
