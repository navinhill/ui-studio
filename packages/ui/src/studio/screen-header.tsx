import * as React from 'react';

import { cn } from '../lib/utils';

export type ScreenHeaderProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  /** The screen's title. The single heading on the page — no eyebrows above it. */
  title: React.ReactNode;
  /**
   * One muted meta line under the title (a date, a count, a scope). Optional;
   * when a screen needs more than one line, the content below should say it
   * instead.
   */
  meta?: React.ReactNode;
  /**
   * Icon-only actions (aria-label + tooltip required), right-aligned. Never
   * icon+text buttons.
   */
  actions?: React.ReactNode;
};

/**
 * The uniform screen heading: title, at most one meta line, icon-only
 * actions. Renders inside the shell's content panel — it carries no padding
 * of its own.
 */
export function ScreenHeader({
  title,
  meta,
  actions,
  className,
  ...props
}: ScreenHeaderProps) {
  return (
    <div
      data-slot="screen-header"
      className={cn(
        'flex flex-wrap items-end justify-between gap-x-4 gap-y-2',
        className,
      )}
      {...props}
    >
      <div className="min-w-0 space-y-1">
        <h1
          data-slot="screen-header-title"
          className="text-2xl font-semibold tracking-tight"
        >
          {title}
        </h1>
        {meta ? (
          <div
            data-slot="screen-header-meta"
            className="text-muted-foreground text-sm"
          >
            {meta}
          </div>
        ) : null}
      </div>
      {actions ? (
        <div
          data-slot="screen-header-actions"
          className="flex items-center gap-1"
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}
