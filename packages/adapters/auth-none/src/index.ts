import type { AuthAdapter, Session } from "@navin_hill/contracts";
import { LOCAL_OWNER_ID, ensureLocalOwner, loadSessionForUser } from "@navin_hill/core";
import type { SystemsDb } from "@navin_hill/db";

export interface NoneAuthOptions {
  db: SystemsDb;
  user?: { id?: string; email?: string; name?: string };
}

/**
 * Authless adapter: every request is the single local owner. A synthetic personal
 * organization is created on first use; org switching uses the x-active-org-id header.
 */
export function createNoneAuth(options: NoneAuthOptions): AuthAdapter {
  const userId = options.user?.id ?? LOCAL_OWNER_ID;
  let seeded: Session | null = null;

  async function seed(): Promise<Session> {
    if (!seeded) seeded = await ensureLocalOwner(options.db, options.user);
    return seeded;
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
