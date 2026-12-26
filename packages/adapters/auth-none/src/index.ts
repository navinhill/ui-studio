import type { AuthAdapter, Session } from "@navin_hill/contracts";
import { LOCAL_OWNER_ID, ensureLocalOwner, loadSessionForUser } from "@navin_hill/core";
import type { SystemsDb } from "@navin_hill/db";

export interface NoneAuthOptions {
  db: SystemsDb;
  /**
   * Local owner overrides. `platformRole` is opt-in for demos that need the Admin UI
   * (defaults to the schema default, "user").
   */
  user?: {
    id?: string;
    email?: string;
    name?: string;
    platformRole?: "user" | "admin" | "super_admin";
  };
}

/**
 * Authless adapter: every request is the single local owner. A synthetic personal
 * organization is created on first use; org switching uses the x-active-org-id header.
 */
export function createNoneAuth(options: NoneAuthOptions): AuthAdapter {
  const userId = options.user?.id ?? LOCAL_OWNER_ID;
  let ensured = false;

  async function seed(): Promise<Session> {
    if (!ensured) {
      await ensureLocalOwner(options.db, options.user);
      ensured = true;
    }
    // Reload on each request so role changes, bans and platform roles take effect immediately.
    const current = await loadSessionForUser(options.db, userId, { authMethod: "none" });
    if (!current) throw new Error("Local owner session unavailable");
    return current;
  }

  return {
    kind: "none",
    async getSession(request) {
      const activeOrgId = request.headers.get("x-active-org-id")?.trim();
      if (activeOrgId) {
        const selected = await loadSessionForUser(options.db, userId, {
          activeOrgId,
          authMethod: "none",
        });
        if (selected) return selected;
      }
      return seed();
    },
    async activateOrganization() {
      // Stateless: the UI sends x-active-org-id on subsequent requests.
    },
  };
}
