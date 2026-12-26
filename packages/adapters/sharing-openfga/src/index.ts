import type { ShareTuple, SharingAdapter } from "@navin_hill/contracts";

export type OpenFgaFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export type ShareLevel = ShareTuple["level"];
export type ShareSubjectType = ShareTuple["subjectType"];

/**
 * Optional type translation between platform types and OpenFGA type names.
 * Keyed by the platform type: { project: { resourceType: "folder" }, user: { subjectType: "employee" } }.
 * Missing entries (or a missing map) are the identity mapping.
 */
export interface OpenFgaTypeMapping {
  resourceType?: string;
  subjectType?: string;
}

export interface OpenFgaSharingOptions {
  /** OpenFGA API base, e.g. "https://api.fga.example" (stores are appended). */
  apiUrl: string;
  storeId: string;
  authorizationModelId?: string;
  apiToken?: string;
  /** Custom fetch implementation (tests, proxies). Defaults to globalThis.fetch. */
  fetch?: OpenFgaFetch;
  typeMap?: Record<string, OpenFgaTypeMapping>;
}

export interface OpenFgaSharingAdapter extends SharingAdapter {
  readonly kind: "openfga";
  list(organizationId: string, resourceType: string, resourceId: string): Promise<ShareTuple[]>;
}

const LEVEL_RELATIONS: Record<ShareLevel, string> = {
  viewer: "viewer",
  editor: "editor",
  admin: "admin",
};

const RELATION_LEVELS: Record<string, ShareLevel> = {
  viewer: "viewer",
  editor: "editor",
  admin: "admin",
  owner: "admin",
};

const DELETE_RELATIONS = ["viewer", "editor", "admin"] as const;

/** Maps a platform share level to the OpenFGA relation name. */
export function levelToRelation(level: ShareLevel): string {
  return LEVEL_RELATIONS[level];
}

/** Maps an OpenFGA relation name back to a platform share level ("owner" counts as "admin"). */
export function relationToLevel(relation: string): ShareLevel | null {
  return RELATION_LEVELS[relation] ?? null;
}

type JsonRecord = Record<string, unknown>;

class OpenFgaRequestError extends Error {
  readonly status: number;
  readonly code: string | null;

  constructor(message: string, status: number, code: string | null) {
    super(message);
    this.name = "OpenFgaRequestError";
    this.status = status;
    this.code = code;
  }
}

/** OpenFGA rejects a Write that deletes a tuple which is not there; callers treat that as success. */
function isMissingTupleDeleteError(error: unknown): boolean {
  if (!(error instanceof OpenFgaRequestError)) return false;
  return /cannot delete a tuple which does not exist/i.test(error.message) || /tuple to be deleted did not exist/i.test(error.message);
}

function asRecord(value: unknown): JsonRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? (value as JsonRecord) : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function createTypeMapper(typeMap: Record<string, OpenFgaTypeMapping> | undefined) {
  const toResourceMap = new Map<string, string>();
  const toSubjectMap = new Map<string, string>();
  const fromResourceMap = new Map<string, string>();
  const fromSubjectMap = new Map<string, string>();
  for (const [key, mapping] of Object.entries(typeMap ?? {})) {
    if (mapping.resourceType) {
      toResourceMap.set(key, mapping.resourceType);
      fromResourceMap.set(mapping.resourceType, key);
    }
    if (mapping.subjectType) {
      toSubjectMap.set(key, mapping.subjectType);
      fromSubjectMap.set(mapping.subjectType, key);
    }
  }
  return {
    resource: (type: string) => toResourceMap.get(type) ?? type,
    subject: (type: string) => toSubjectMap.get(type) ?? type,
    parseResource: (type: string) => fromResourceMap.get(type) ?? type,
    parseSubject: (type: string) => fromSubjectMap.get(type) ?? type,
  };
}

type TypeMapper = ReturnType<typeof createTypeMapper>;

function userRef(mapper: TypeMapper, tuple: Omit<ShareTuple, "level">): string {
  return `${mapper.subject(tuple.subjectType)}:${tuple.subjectId}`;
}

function objectRef(mapper: TypeMapper, tuple: Omit<ShareTuple, "level">): string {
  return `${mapper.resource(tuple.resourceType)}:${tuple.resourceId}`;
}

async function readResponseBody(response: Response): Promise<{ text: string; payload: unknown }> {
  if (typeof response.text === "function") {
    const text = await response.text();
    let payload: unknown = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }
    return { text, payload };
  }
  if (typeof response.json === "function") {
    try {
      return { text: "", payload: await response.json() };
    } catch {
      return { text: "", payload: null };
    }
  }
  return { text: "", payload: null };
}

function createOpenFgaClient(options: OpenFgaSharingOptions) {
  const baseUrl = options.apiUrl.replace(/\/+$/, "");
  const storePath = `${baseUrl}/stores/${encodeURIComponent(options.storeId)}`;
  const fetchImpl: OpenFgaFetch = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
  const baseHeaders: Record<string, string> = {
    "content-type": "application/json",
    accept: "application/json",
  };
  if (options.apiToken) baseHeaders.authorization = `Bearer ${options.apiToken}`;

  async function post(path: string, body: Record<string, unknown>): Promise<JsonRecord> {
    let response: Response;
    try {
      response = await fetchImpl(`${storePath}${path}`, {
        method: "POST",
        headers: { ...baseHeaders },
        body: JSON.stringify(body),
      });
    } catch (error) {
      throw new Error(
        `OpenFGA request failed: ${error instanceof Error ? error.message : String(error)}`,
        { cause: error },
      );
    }
    const { text, payload } = await readResponseBody(response);
    if (!response.ok) {
      const record = asRecord(payload);
      const code = asString(record?.code);
      const message = asString(record?.message) ?? code ?? (text.trim() || response.statusText || "Unknown error");
      throw new OpenFgaRequestError(`OpenFGA request failed (${response.status}): ${message}`, response.status, code);
    }
    return asRecord(payload) ?? {};
  }

  return { post };
}

/**
 * OpenFGA-backed SharingAdapter.
 *
 * OpenFGA tuples carry no tenant id, so organizationId is passed through on list()
 * and ignored for write/remove/check (authorization is decided by the relation graph;
 * the host is responsible for scoping resource ids or contextual tuples per tenant).
 */
export function createOpenFgaSharingAdapter(options: OpenFgaSharingOptions): OpenFgaSharingAdapter {
  const client = createOpenFgaClient(options);
  const mapper = createTypeMapper(options.typeMap);

  const modelField = (): Record<string, unknown> =>
    options.authorizationModelId ? { authorization_model_id: options.authorizationModelId } : {};

  return {
    kind: "openfga",
    async write(tuple: ShareTuple): Promise<void> {
      await client.post("/write", {
        writes: {
          tuple_keys: [
            {
              user: userRef(mapper, tuple),
              relation: levelToRelation(tuple.level),
              object: objectRef(mapper, tuple),
            },
          ],
        },
      });
    },
    async remove(tuple: Omit<ShareTuple, "level">): Promise<void> {
      // remove() carries no level and OpenFGA rejects a Write that deletes a tuple which does
      // not exist, so read which of the writable relations the subject actually holds and delete
      // only those. Deleting one relation per request keeps the call idempotent when a concurrent
      // request removes another relation first (that specific error is treated as success).
      const user = userRef(mapper, tuple);
      const object = objectRef(mapper, tuple);
      const relations: string[] = [];
      let continuationToken: string | undefined;
      for (let page = 0; page < 1000; page += 1) {
        const readBody: Record<string, unknown> = { tuple_key: { object, user } };
        if (continuationToken) readBody.continuation_token = continuationToken;
        const response = await client.post("/read", readBody);
        const rows = Array.isArray(response.tuples) ? response.tuples : [];
        for (const row of rows) {
          const key = asRecord(asRecord(row)?.key);
          if (!key || asString(key.user) !== user || asString(key.object) !== object) continue;
          const relation = asString(key.relation);
          if (!relation) continue;
          if ((DELETE_RELATIONS as readonly string[]).includes(relation) && !relations.includes(relation)) {
            relations.push(relation);
          }
        }
        const next = asString(response.continuation_token);
        if (!next || next === continuationToken) break;
        continuationToken = next;
      }
      for (const relation of relations) {
        try {
          await client.post("/write", { deletes: { tuple_keys: [{ user, relation, object }] } });
        } catch (error) {
          if (!isMissingTupleDeleteError(error)) throw error;
        }
      }
    },
    async check(tuple: Omit<ShareTuple, "level">, minimumLevel: ShareLevel): Promise<boolean> {
      // The authorization model encodes role hierarchy (admin implies editor implies viewer),
      // so checking the minimum level relation directly answers "at least this level".
      const result = await client.post("/check", {
        tuple_key: {
          user: userRef(mapper, tuple),
          relation: levelToRelation(minimumLevel),
          object: objectRef(mapper, tuple),
        },
        ...modelField(),
      });
      return result.allowed === true;
    },
    async list(organizationId: string, resourceType: string, resourceId: string): Promise<ShareTuple[]> {
      const object = `${mapper.resource(resourceType)}:${resourceId}`;
      const tuples: ShareTuple[] = [];
      let continuationToken: string | undefined;
      // Paginate through Read; guard against a provider echoing the same token forever.
      for (let page = 0; page < 1000; page += 1) {
        const body: Record<string, unknown> = { tuple_key: { object } };
        if (continuationToken) body.continuation_token = continuationToken;
        const response = await client.post("/read", body);
        const rows = Array.isArray(response.tuples) ? response.tuples : [];
        for (const row of rows) {
          const key = asRecord(asRecord(row)?.key);
          if (!key) continue;
          const user = asString(key.user);
          const tupleObject = asString(key.object);
          const relation = asString(key.relation);
          if (!user || !tupleObject || !relation) continue;
          if (user.includes("#")) continue; // userset rewrite, not a direct subject grant
          const level = relationToLevel(relation);
          if (!level) continue;
          const userColon = user.indexOf(":");
          const objectColon = tupleObject.indexOf(":");
          if (userColon <= 0 || objectColon <= 0) continue;
          const parsedSubjectType = mapper.parseSubject(user.slice(0, userColon));
          const subjectId = user.slice(userColon + 1);
          const parsedResourceType = mapper.parseResource(tupleObject.slice(0, objectColon));
          const parsedResourceId = tupleObject.slice(objectColon + 1);
          if (!subjectId || !parsedResourceId || parsedResourceId !== resourceId) continue;
          if (parsedSubjectType !== "user" && parsedSubjectType !== "team" && parsedSubjectType !== "org") continue;
          tuples.push({
            organizationId,
            resourceType: parsedResourceType,
            resourceId: parsedResourceId,
            subjectType: parsedSubjectType,
            subjectId,
            level,
          });
        }
        const next = asString(response.continuation_token);
        if (!next || next === continuationToken) break;
        continuationToken = next;
      }
      return tuples;
    },
  };
}
