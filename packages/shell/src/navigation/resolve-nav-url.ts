const WORKSPACE_PREFIX = '/workspace';

/**
 * Resolves a sidebar item URL against the workspace base path. Sidebar items
 * already reference `/workspace/*` (the dashboard routes were removed), so this
 * is now a pass-through that also normalizes bare `/workspace` to `/workspace/ide`.
 */
export function resolveNavUrl(url: string): string {
  if (url === WORKSPACE_PREFIX) return `${WORKSPACE_PREFIX}/ide`;
  return url;
}
