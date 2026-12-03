'use client';

import { Button } from '@navin_hill/ui-studio/button';
import { cn } from '@navin_hill/ui-studio/utils';

import { useTheme } from '../store/theme-provider';
import {
  SHELL_REGION_LABELS,
  SHELL_REGIONS,
  SHELL_SURFACE_OPTIONS,
  type ShellRegion,
} from '../theme/shell-surfaces';

/**
 * Shared per-region surface-treatment control, reused by both the theme
 * generator and the settings sheet (no forks).
 */
export function ShellSurfaceSelect() {
  const shellSurfaces = useTheme((s) => s.shellSurfaces);
  const setShellSurface = useTheme((s) => s.setShellSurface);

  return (
    <div className="flex flex-col">
      {SHELL_REGIONS.map((region: ShellRegion) => (
        <div
          key={region}
          className="flex items-center justify-between gap-3 py-1"
        >
          <span className="text-muted-foreground text-sm">
            {SHELL_REGION_LABELS[region]}
          </span>
          <div className="flex">
            {SHELL_SURFACE_OPTIONS.map((option) => {
              const active = shellSurfaces[region] === option.value;
              return (
                <Button
                  key={option.value}
                  variant={active ? 'secondary' : 'ghost'}
                  size="sm"
                  className={cn(
                    'h-7 px-2 text-xs',
                    active && 'border-border font-medium',
                  )}
                  onClick={() => setShellSurface(region, option.value)}
                  aria-pressed={active}
                  aria-label={`${SHELL_REGION_LABELS[region]}: ${option.label}`}
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
