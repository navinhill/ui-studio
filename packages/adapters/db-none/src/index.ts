import type { SystemsDb } from "@navin_hill/db";

export const NONE_DB_KIND = "none" as const;

export const NONE_DB_MESSAGE = "Database is not available in static mode";

const NONE_DB_MARKER: unique symbol = Symbol.for("@navin_hill/db-none/marker") as never;

/**
 * Stand-in database for static deployments. Every property access and call throws
 * so accidental queries fail loudly instead of silently returning empty results.
 */
export function createNoneDb(): SystemsDb {
  const target = function noneDb(): never {
    throw new Error(NONE_DB_MESSAGE);
  };
  const proxy = new Proxy(target, {
    get(_target, property) {
      if (property === NONE_DB_MARKER) return true;
      if (property === Symbol.toStringTag) return "NoneDb";
      throw new Error(NONE_DB_MESSAGE);
    },
    apply() {
      throw new Error(NONE_DB_MESSAGE);
    },
    construct() {
      throw new Error(NONE_DB_MESSAGE);
    },
  });
  return proxy as unknown as SystemsDb;
}

/** True when the value is the static-mode placeholder database created by createNoneDb(). */
export function isNoneDb(value: unknown): boolean {
  if (value === null || (typeof value !== "object" && typeof value !== "function")) return false;
  try {
    return (value as Record<PropertyKey, unknown>)[NONE_DB_MARKER] === true;
  } catch {
    return false;
  }
}

export interface NoneHandle {
  kind: typeof NONE_DB_KIND;
  db: SystemsDb;
  migrate(): Promise<void>;
  close(): Promise<void>;
}

/** Database handle for static mode: marker db, failing migrate and no-op close. */
export function createNoneHandle(): NoneHandle {
  return {
    kind: NONE_DB_KIND,
    db: createNoneDb(),
    async migrate() {
      throw new Error(NONE_DB_MESSAGE);
    },
    async close() {},
  };
}
