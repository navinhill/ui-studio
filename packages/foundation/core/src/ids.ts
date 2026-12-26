const PERSONAL_ORG_PREFIX = "org_personal_";

export function newId(): string {
  return crypto.randomUUID();
}

export function personalOrganizationId(userId: string): string {
  return `${PERSONAL_ORG_PREFIX}${userId}`;
}

export function isPersonalOrganizationId(orgId: string): boolean {
  return orgId.startsWith(PERSONAL_ORG_PREFIX);
}

export function slugify(value: string, fallback = "item"): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug.length > 0 ? slug : fallback;
}
