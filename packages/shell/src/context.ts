/**
 * The AppContext contract is the data/identity seam between the host and an
 * imported app. It is the thing the audit calls "the systems seam" — APIs, LLM
 * calls, and data storage — expressed as plain interfaces the host provides and
 * the app consumes.
 *
 * The binding rule: an app **imports a capability, never a concrete backend**.
 * `ctx.data`, `ctx.storage`, `ctx.chat` — never `@supabase/supabase-js`,
 * `firebase/firestore`, `better-sqlite3`, or `@google/genai`. The host resolves
 * the adapter to whatever backend the tenant wired up, so an app's data layer
 * is swappable without touching the app.
 *
 * This module is intentionally zero-runtime-dep: these are types plus doc. The
 * host implementations live in `apps/web` (Supabase-backed) and are injected at
 * mount time.
 */

/**
 * The resolved tenant for the current request. `id` is the account UUID resolved
 * by the host from the route segment (personal sentinel or team slug).
 */
export interface AppAccount {
  id: string;
  isPersonal: boolean;
}

/**
 * Generic, tenant-scoped data access. The host decides where data lives
 * (Postgres/Supabase, Neon, SQLite, object storage) and enforces RLS/tenant
 * isolation behind this interface — the app never talks to a raw database.
 *
 * `resource` is scoped per app by the host (the host prefixes the appId), so a
 * hostile or buggy app cannot read another app's rows.
 */
export interface AppDataController {
  get<T>(resource: string, key: string): Promise<T | null>;
  put<T>(resource: string, key: string, value: T): Promise<void>;
  remove(resource: string, key: string): Promise<void>;
  list<T>(resource: string): Promise<T[]>;
  subscribe<T>(resource: string, onChange: (rows: T[]) => void): () => void;
}

/**
 * Model-agnostic chat / generation transport. The host plugs the Agency Gateway
 * (via `ai`) behind this; an app never holds provider credentials.
 */
export interface ChatRequest {
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  signal?: AbortSignal;
}

export interface ChatTransport {
  stream(request: ChatRequest, onText: (delta: string) => void): Promise<void>;
}

/**
 * Host-owned storage adapter (Supabase Storage, S3/R2, Google Drive, …). Apps
 * upload/read/remove through this rather than a direct bucket client.
 */
export interface StorageAdapter {
  put(bucket: string, key: string, data: Blob): Promise<{ url: string }>;
  url(bucket: string, key: string): string;
  remove(bucket: string, key: string): Promise<void>;
}

/**
 * The full capability bundle the host hands to a mounted app.
 */
export interface AppContext {
  account: AppAccount;
  data: AppDataController;
  storage: StorageAdapter;
  chat: ChatTransport;
}

/**
 * Props the host passes when it mounts an app component.
 */
export interface AppProps {
  account: AppAccount;
  ctx: AppContext;
}
