export {
  LOCAL_OWNER_ID,
  composeAuthAdapters,
  createApiKeyAuthAdapter,
  ensureLocalOwner,
  getOrgAccess,
  loadSessionForUser,
} from "@navin_hill/core";
export type {
  AuthAdapter,
  AuthMethod,
  Session,
  SessionOrganization,
  SessionUser,
} from "@navin_hill/contracts";
export { hasPermission, isBuiltinRole } from "@navin_hill/contracts";

import { hasPermission } from "@navin_hill/contracts";
import type { Session } from "@navin_hill/contracts";

export function sessionCan(session: Session | null | undefined, permission: string): boolean {
  return Boolean(session && hasPermission(session.permissions, permission));
}
