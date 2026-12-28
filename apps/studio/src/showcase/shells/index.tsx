import { lazy, type ComponentType } from "react"

import { CeremonyPlaylistShell, DayTimelineShell, GiftRegistryShell, GuestPortalLoginShell, InvitationStudioShell, MoodboardShell, PhotoGalleryShell } from "./celebration-shells"
import EucordiaShell from "./eucordia"
import { BudgetLedgerShell, CollapsedSidebarShell, PlanningDashboardShell, RsvpTrackerShell, SeatingChartShell, SidebarWorkspaceShell, VendorCrmShell } from "./workspace-shells"

// Layer 4 generic apps are code-split so heavy IDE/Canvas/Chart deps (CodeMirror, xterm, @xyflow, D3)
// only load when opened in Apps or Builders.
const MailApp = lazy(() => import("../apps/mail-app").then((m) => ({ default: m.MailApp })))
const MessagesApp = lazy(() => import("../apps/messages-app").then((m) => ({ default: m.MessagesApp })))
const IdeWorkbenchApp = lazy(() => import("../apps/ide-workbench-app").then((m) => ({ default: m.IdeWorkbenchApp })))
const KanbanTasksApp = lazy(() => import("../apps/kanban-tasks-app").then((m) => ({ default: m.KanbanTasksApp })))
const InvoiceBuilderApp = lazy(() => import("../apps/invoice-builder-app").then((m) => ({ default: m.InvoiceBuilderApp })))
const AnalyticsCrmApp = lazy(() => import("../apps/analytics-crm-app").then((m) => ({ default: m.AnalyticsCrmApp })))
const FinanceOpsApp = lazy(() => import("../apps/finance-ops-app").then((m) => ({ default: m.FinanceOpsApp })))
const WorkflowGraphStudioApp = lazy(() => import("../apps/workflow-graph-studio-app").then((m) => ({ default: m.WorkflowGraphStudioApp })))
const InstallerApp = lazy(() => import("../apps/installer-app").then((m) => ({ default: m.InstallerApp })))
const MissionControlApp = lazy(() => import("../apps/mission-control-app").then((m) => ({ default: m.MissionControlApp })))

/** Catalog item name → complete app preview component. */
export const SHELLS: Record<string, ComponentType> = {
  // Layer 4: Curated Generic SaaS & Productivity Apps
  installer: InstallerApp,
  "mission-control": MissionControlApp,
  "mail-app": MailApp,
  "messages-app": MessagesApp,
  "ide-workbench-app": IdeWorkbenchApp,
  "kanban-tasks-app": KanbanTasksApp,
  "invoice-builder-app": InvoiceBuilderApp,
  "analytics-crm-app": AnalyticsCrmApp,
  "finance-ops-app": FinanceOpsApp,
  "workflow-graph-studio-app": WorkflowGraphStudioApp,
  // Existing Wedding & Celebration Apps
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
