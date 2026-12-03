/**
 * Per-region shell surface treatment ("seamed" vs "floating").
 *
 * Each workbench region is independently seamed (contiguous, hairline seams)
 * or floating (inset elevated card). This is the user-controllable version of
 * the old global "hybrid" shell style: instead of one toggle, every surface
 * chooses its own look. Lived in the theme store (persisted like the rest of
 * the theme) and surfaced in both the theme generator and quick settings.
 */

export type ShellRegion =
  | 'nav'
  | 'header'
  | 'chat'
  | 'content'
  | 'context'
  | 'terminal'
  | 'status'
  | 'rail';

export type ShellSurface = 'seamed' | 'floating';

export const SHELL_REGIONS = [
  'nav',
  'header',
  'chat',
  'content',
  'context',
  'terminal',
  'status',
  'rail',
] as const satisfies readonly ShellRegion[];

export const SHELL_REGION_LABELS: Record<ShellRegion, string> = {
  nav: 'Navigation rail',
  header: 'Header',
  chat: 'Chat panel',
  content: 'Content',
  context: 'Context panel',
  terminal: 'Terminal',
  status: 'Status bar',
  rail: 'Context rail',
};

export const SHELL_SURFACE_OPTIONS: { label: string; value: ShellSurface }[] = [
  { label: 'Seamed', value: 'seamed' },
  { label: 'Floating', value: 'floating' },
];

/** All surfaces seamed = the classic contiguous (baseline) shell. */
export const DEFAULT_SHELL_SURFACES: Record<ShellRegion, ShellSurface> = {
  nav: 'seamed',
  header: 'seamed',
  chat: 'seamed',
  content: 'seamed',
  context: 'seamed',
  terminal: 'seamed',
  status: 'seamed',
  rail: 'seamed',
};

/** The html attribute that each region's surface value is written to. */
export const shellSurfaceAttribute = (region: ShellRegion) =>
  `data-surface-${region}` as const;

/** True when any region floats → the shell renders gutters between regions. */
export function hasFloatingSurface(
  surfaces: Record<ShellRegion, ShellSurface>,
): boolean {
  return SHELL_REGIONS.some((region) => surfaces[region] === 'floating');
}
