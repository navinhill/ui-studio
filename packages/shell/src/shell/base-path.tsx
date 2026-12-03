'use client';

import { createContext, use } from 'react';

/**
 * The URL prefix the workspace is mounted under. Admin mounted at /workspace;
 * Studio Admin mounts at /home/[account]/workspace. Catalog URLs stay written
 * as /workspace/* and are rebased at render time via this context.
 */
const WorkspaceBasePathContext = createContext<string>('/workspace');

export function WorkspaceBasePathProvider({
  basePath,
  children,
}: {
  basePath: string;
  children: React.ReactNode;
}) {
  return (
    <WorkspaceBasePathContext.Provider value={basePath}>
      {children}
    </WorkspaceBasePathContext.Provider>
  );
}

export function useWorkspaceBasePath(): string {
  return use(WorkspaceBasePathContext);
}

/** Rebase a catalog URL (/workspace/*) onto the mounted base path. */
export function rebaseWorkspaceUrl(url: string, basePath: string): string {
  if (url === '/workspace' || url.startsWith('/workspace/')) {
    return basePath + url.slice('/workspace'.length);
  }
  return url;
}
