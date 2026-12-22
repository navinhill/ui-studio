import type { ComponentType } from "react"

import { CeremonyPlaylistShell, DayTimelineShell, GiftRegistryShell, GuestPortalLoginShell, InvitationStudioShell, MoodboardShell, PhotoGalleryShell } from "./celebration-shells"
import EucordiaShell from "./eucordia"
import { BudgetLedgerShell, CollapsedSidebarShell, PlanningDashboardShell, RsvpTrackerShell, SeatingChartShell, SidebarWorkspaceShell, VendorCrmShell } from "./workspace-shells"

/** Catalog item name → complete shell preview component. */
export const SHELLS: Record<string, ComponentType> = {
  eucordia: EucordiaShell,
  "planning-dashboard": PlanningDashboardShell,
  "sidebar-workspace": SidebarWorkspaceShell,
  "collapsed-sidebar": CollapsedSidebarShell,
  "rsvp-tracker": RsvpTrackerShell,
  "seating-chart": SeatingChartShell,
  "budget-ledger": BudgetLedgerShell,
  "vendor-crm": VendorCrmShell,
  "day-timeline": DayTimelineShell,
  moodboard: MoodboardShell,
  "photo-gallery": PhotoGalleryShell,
  "ceremony-playlist": CeremonyPlaylistShell,
  "invitation-studio": InvitationStudioShell,
  "guest-portal-login": GuestPortalLoginShell,
  "gift-registry": GiftRegistryShell,
}

export function getShell(name: string): ComponentType | null {
  return SHELLS[name] ?? null
}
