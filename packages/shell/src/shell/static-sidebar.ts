import { cn } from '@navin_hill/ui-studio/utils';

/**
 * Makes a shadcn Sidebar (which normally renders as a fixed, viewport-relative
 * overlay) sit statically inside the workspace content area, like a regular
 * flex column. Used by the native mail/chat shells.
 */
export const STATIC_SIDEBAR_CLASSNAME = cn(
  'h-full shrink-0',
  'md:[&_[data-slot=sidebar]]:static!',
  'md:[&_[data-slot=sidebar]]:inset-auto!',
  'md:[&_[data-slot=sidebar]]:h-full!',
  'md:[&_[data-slot=sidebar-gap]]:hidden!',
  'md:[&_[data-slot=sidebar-container]]:static!',
  'md:[&_[data-slot=sidebar-container]]:inset-auto!',
  'md:[&_[data-slot=sidebar-container]]:h-full!',
  'md:[&_[data-slot=sidebar-container]]:z-auto!',
);
