import { Fragment, useState, type ReactNode } from "react"
import {
  BarChart3,
  Bell,
  Briefcase,
  ChevronRight,
  ChevronsUpDown,
  ClipboardList,
  Code2,
  Compass,
  FileText,
  Folder,
  Globe2,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  PanelLeft,
  PanelRight,
  Plus,
  Search,
  Settings,
  Sparkles,
  Terminal,
  User,
  Users,
  type LucideIcon,
} from "lucide-react"
import { MotionConfig, motion } from "motion/react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

export type StructuralShellVariant =
  | "sidebar"
  | "inset"
  | "dual-rail"
  | "top-nav"
  | "hybrid"
  | "workstation"
  | "minimal"

export const STRUCTURAL_SHELL_VARIANTS: Array<{
  id: StructuralShellVariant
  label: string
  description: string
}> = [
  { id: "sidebar", label: "Sidebar", description: "Collapsible sidebar with breadcrumbs & workspace switcher" },
  { id: "inset", label: "Inset Floating", description: "Floating rounded canvas inset inside sidebar chrome" },
  { id: "dual-rail", label: "Dual Rail", description: "Primary icon rail paired with contextual secondary panel" },
  { id: "top-nav", label: "Top Nav", description: "Horizontal header navigation with search & centered stage" },
  { id: "hybrid", label: "Hybrid", description: "Global topbar, collapsible sidebar & right inspector" },
  { id: "workstation", label: "Workstation", description: "Resizable IDE split layout with activity bar & console" },
  { id: "minimal", label: "Minimal Focus", description: "Distraction-free centered shell for auth & onboarding" },
]

interface NavNode {
  label: string
  icon: LucideIcon
  children?: Array<{ label: string; icon: LucideIcon }>
}

interface NavGroup {
  title: string
  items: NavNode[]
}

const SHELL_NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", icon: LayoutDashboard },
      { label: "Activity", icon: ClipboardList },
      { label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Workspace",
    items: [
      {
        label: "Projects",
        icon: Briefcase,
        children: [
          { label: "Core System", icon: FileText },
          { label: "Registry API", icon: FileText },
          { label: "Mobile Kit", icon: FileText },
        ],
      },
      {
        label: "Archive",
        icon: Folder,
        children: [
          { label: "2026 Releases", icon: FileText },
          { label: "2025 Releases", icon: FileText },
        ],
      },
    ],
  },
  {
    title: "Organization",
    items: [
      { label: "Team", icon: Users },
      { label: "Integrations", icon: Globe2 },
      { label: "Automations", icon: Sparkles },
    ],
  },
]

const WORKSPACES = [
  { id: "ws-1", name: "Acme Platform", plan: "Enterprise", initials: "AP" },
  { id: "ws-2", name: "Design Ops", plan: "Studio", initials: "DO" },
  { id: "ws-3", name: "Sandbox Lab", plan: "Open Core", initials: "SL" },
]

const spring = { type: "spring", bounce: 0.16, duration: 0.38 } as const

function findTrail(label: string): string[] {
  for (const group of SHELL_NAV_GROUPS) {
    for (const item of group.items) {
      if (item.label === label) return [group.title, item.label]
      const child = item.children?.find((c) => c.label === label)
      if (child) return [group.title, item.label, child.label]
    }
  }
  return ["Workspace", label]
}

/** Content-agnostic placeholder canvas rendered inside standalone Shell previews. */
function ShellSlotPlaceholder({ activePage, subtitle }: { activePage: string; subtitle?: string }) {
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-heading text-lg font-semibold tracking-tight">{activePage}</h2>
          <p className="text-muted-foreground text-xs">
            {subtitle ?? "Content-agnostic application slot — drop any view, table, or Bento layout here."}
          </p>
        </div>
        <Badge variant="outline">Slot · {activePage}</Badge>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {["Primary Slot A", "Primary Slot B", "Primary Slot C"].map((label) => (
          <div
            key={label}
            className="border-border/80 bg-muted/30 flex h-24 items-center justify-center rounded-[var(--ui-radius-panel)] border border-dashed text-xs text-muted-foreground"
          >
            {label}
          </div>
        ))}
      </div>
      <div className="border-border/80 bg-muted/25 flex min-h-[210px] flex-1 items-center justify-center rounded-[var(--ui-radius-panel)] border border-dashed text-xs text-muted-foreground">
        Main Content Viewport ({activePage})
      </div>
    </div>
  )
}

function WorkspaceSwitcherMenu({
  workspaceId,
  onSelect,
  collapsed = false,
}: {
  workspaceId: string
  onSelect: (id: string) => void
  collapsed?: boolean
}) {
  const current = WORKSPACES.find((w) => w.id === workspaceId) ?? WORKSPACES[0]!
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className={cn(
              "hover:bg-[var(--ui-control-hover-bg)] flex w-full items-center gap-2.5 rounded-[var(--ui-radius-control)] p-1.5 text-left transition-colors",
              collapsed && "justify-center",
            )}
          />
        }
      >
        <span className="bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-[var(--ui-radius-control)] text-xs font-semibold">
          {current.initials}
        </span>
        {!collapsed ? (
          <>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-xs font-semibold">{current.name}</div>
              <div className="text-muted-foreground truncate text-[10px]">{current.plan}</div>
            </div>
            <ChevronsUpDown data-select-chevron="" className="text-muted-foreground size-3.5 shrink-0" />
          </>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-[11px] text-muted-foreground">Workspaces</DropdownMenuLabel>
          {WORKSPACES.map((ws) => (
            <DropdownMenuItem key={ws.id} onClick={() => onSelect(ws.id)}>
              <span className="bg-muted mr-2 inline-flex size-5 items-center justify-center rounded text-[10px] font-semibold">
                {ws.initials}
              </span>
              <span className="flex-1 truncate">{ws.name}</span>
              <span className="text-muted-foreground text-[10px]">{ws.plan}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function UserFooterMenu({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className={cn(
              "hover:bg-[var(--ui-control-hover-bg)] flex w-full items-center gap-2 rounded-[var(--ui-radius-control)] p-1.5 text-left transition-colors",
              collapsed && "justify-center",
            )}
          />
        }
      >
        <Avatar className="size-7 shrink-0 rounded-[var(--ui-radius-control)]">
          <AvatarFallback className="rounded-[var(--ui-radius-control)] text-[11px]">JW</AvatarFallback>
        </Avatar>
        {!collapsed ? (
          <>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-xs font-medium">Jordan Walsh</div>
              <div className="text-muted-foreground truncate text-[10px]">jordan@studio.dev</div>
            </div>
            <ChevronsUpDown data-select-chevron="" className="text-muted-foreground size-3.5 shrink-0" />
          </>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-xs font-medium">Jordan Walsh</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <User className="mr-2 size-3.5" /> Account
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Settings className="mr-2 size-3.5" /> Preferences
          </DropdownMenuItem>
          <DropdownMenuItem>
            <HelpCircle className="mr-2 size-3.5" /> Documentation
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <LogOut className="mr-2 size-3.5" /> Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * 1. Standard Collapsible Sidebar Shell (absorbed cleanly from _ops/application-shell1.tsx).
 * Features spring-animated active pill, collapsible nested groups, breadcrumbs, and workspace switcher.
 */
export function SidebarApplicationShell({
  inset = false,
  children,
}: {
  inset?: boolean
  children?: ReactNode
}) {
  const [active, setActive] = useState("Dashboard")
  const [collapsed, setCollapsed] = useState(false)
  const [workspaceId, setWorkspaceId] = useState("ws-1")
  const trail = findTrail(active)

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "border-border flex min-h-[540px] w-full overflow-hidden rounded-[var(--ui-radius-panel)] border",
          inset ? "bg-[var(--ui-rail,var(--muted)/45)]" : "bg-background",
        )}
      >
        <aside
          className={cn(
            "border-border bg-[var(--ui-rail,var(--card))] flex shrink-0 flex-col transition-[width] duration-200",
            inset ? "border-r-0" : "border-r",
            collapsed ? "w-14" : "w-56",
          )}
        >
          <div className="border-border/70 border-b p-2">
            <WorkspaceSwitcherMenu
              workspaceId={workspaceId}
              onSelect={setWorkspaceId}
              collapsed={collapsed}
            />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {SHELL_NAV_GROUPS.map((group) => (
              <div key={group.title} className="mb-3 last:mb-0">
                {!collapsed ? (
                  <div className="workbench-label px-2 pb-1 text-[10px] text-muted-foreground">
                    {group.title}
                  </div>
                ) : null}
                <div className="flex flex-col gap-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    if (item.children && !collapsed) {
                      return (
                        <Collapsible key={item.label} defaultOpen className="group/col">
                          <CollapsibleTrigger className="hover:bg-[var(--ui-control-hover-bg)] flex w-full items-center gap-2 rounded-[var(--ui-radius-control)] px-2 py-1.5 text-xs text-foreground/85">
                            <Icon className="text-muted-foreground size-3.5 shrink-0" />
                            <span className="flex-1 truncate text-left">{item.label}</span>
                            <ChevronRight className="text-muted-foreground size-3.5 transition-transform group-data-[panel-open]/col:rotate-90" />
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <div className="border-border/70 mt-0.5 ml-3.5 flex flex-col gap-0.5 border-l pl-2">
                              {item.children.map((child) => {
                                const isActive = active === child.label
                                return (
                                  <button
                                    key={child.label}
                                    type="button"
                                    onClick={() => setActive(child.label)}
                                    className="relative isolate flex w-full items-center gap-2 rounded-[var(--ui-radius-control)] px-2 py-1 text-left text-xs transition-colors"
                                  >
                                    {isActive ? (
                                      <motion.span
                                        layoutId={inset ? "inset-pill" : "sidebar-pill"}
                                        transition={spring}
                                        className="bg-[var(--ui-control-active-bg)] border-primary/25 absolute inset-0 -z-10 rounded-[var(--ui-radius-control)] border"
                                      />
                                    ) : null}
                                    <span className={cn("truncate", isActive ? "font-medium text-primary" : "text-muted-foreground hover:text-foreground")}>
                                      {child.label}
                                    </span>
                                  </button>
                                )
                              })}
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      )
                    }

                    const isActive = active === item.label
                    return (
                      <button
                        key={item.label}
                        type="button"
                        title={collapsed ? item.label : undefined}
                        onClick={() => setActive(item.label)}
                        className={cn(
                          "relative isolate flex w-full items-center gap-2 rounded-[var(--ui-radius-control)] px-2 py-1.5 text-xs transition-colors",
                          collapsed && "justify-center px-0",
                        )}
                      >
                        {isActive ? (
                          <motion.span
                            layoutId={inset ? "inset-pill" : "sidebar-pill"}
                            transition={spring}
                            className="bg-[var(--ui-control-active-bg)] border-primary/25 absolute inset-0 -z-10 rounded-[var(--ui-radius-control)] border"
                          />
                        ) : null}
                        <Icon className={cn("size-3.5 shrink-0", isActive ? "text-primary" : "text-muted-foreground")} />
                        {!collapsed ? (
                          <span className={cn("truncate", isActive ? "font-medium text-primary" : "text-foreground/85")}>
                            {item.label}
                          </span>
                        ) : null}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="border-border/70 border-t p-2">
            <UserFooterMenu collapsed={collapsed} />
          </div>
        </aside>

        <div className={cn("flex min-w-0 flex-1 flex-col", inset && "p-2.5 pl-0")}>
          <div
            className={cn(
              "bg-background flex min-h-0 flex-1 flex-col overflow-hidden",
              inset && "border-border rounded-[var(--ui-radius-panel)] border shadow-[var(--shadow-sm)]",
            )}
          >
            <header className="border-border flex h-12 shrink-0 items-center justify-between gap-2 border-b px-3.5">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label="Toggle sidebar"
                  onClick={() => setCollapsed((c) => !c)}
                >
                  <PanelLeft className="size-4" />
                </Button>
                <Separator orientation="vertical" className="h-4" />
                <Breadcrumb>
                  <BreadcrumbList className="text-xs">
                    {trail.map((crumb, idx) => (
                      <Fragment key={`${crumb}-${idx}`}>
                        {idx > 0 ? <BreadcrumbSeparator /> : null}
                        <BreadcrumbItem>
                          {idx === trail.length - 1 ? (
                            <BreadcrumbPage>{crumb}</BreadcrumbPage>
                          ) : (
                            <BreadcrumbLink href="#" onClick={(e) => e.preventDefault()}>
                              {crumb}
                            </BreadcrumbLink>
                          )}
                        </BreadcrumbItem>
                      </Fragment>
                    ))}
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
              <div className="flex items-center gap-1.5">
                <Button type="button" size="icon-xs" variant="ghost" aria-label="Notifications">
                  <Bell className="size-3.5" />
                </Button>
                <Button type="button" size="icon-xs" variant="outline" aria-label="New" title="New">
                  <Plus className="size-3.5" />
                </Button>
              </div>
            </header>

            <main className="min-h-0 flex-1 overflow-y-auto p-4">
              {children ?? <ShellSlotPlaceholder activePage={active} />}
            </main>
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}

/** 2. Inset Floating Sidebar Shell */
export function InsetFloatingShell({ children }: { children?: ReactNode }) {
  return <SidebarApplicationShell inset>{children}</SidebarApplicationShell>
}

/** 3. Dual-Rail Icon + Contextual Secondary Panel Shell */
export function DualRailShell({ children }: { children?: ReactNode }) {
  const rails = [
    { id: "inbox", label: "Inbox", icon: Inbox, items: ["All Messages", "Assigned to me", "Mentions", "Snoozed", "Archived"] },
    { id: "projects", label: "Projects", icon: Layers, items: ["Design System", "App Builder", "Open Registry", "Charts Engine"] },
    { id: "explore", label: "Explore", icon: Compass, items: ["Templates", "Themes", "Icons", "Integrations"] },
    { id: "settings", label: "Settings", icon: Settings, items: ["Workspace", "Members", "Billing", "Security"] },
  ]
  const [railId, setRailId] = useState("inbox")
  const currentRail = rails.find((r) => r.id === railId) ?? rails[0]!
  const [activeSub, setActiveSub] = useState(currentRail.items[0]!)

  return (
    <div className="border-border bg-background flex min-h-[540px] w-full overflow-hidden rounded-[var(--ui-radius-panel)] border">
      <nav
        aria-label="Primary rail"
        className="border-border bg-[var(--ui-rail,var(--muted)/45)] flex w-13 shrink-0 flex-col items-center justify-between border-r py-2.5"
      >
        <div className="flex flex-col items-center gap-1.5">
          <span className="bg-primary text-primary-foreground mb-2 flex size-8 items-center justify-center rounded-[var(--ui-radius-control)] text-xs font-bold">
            U
          </span>
          {rails.map((rail) => {
            const Icon = rail.icon
            const active = rail.id === railId
            return (
              <button
                key={rail.id}
                type="button"
                title={rail.label}
                onClick={() => {
                  setRailId(rail.id)
                  setActiveSub(rail.items[0]!)
                }}
                className={cn(
                  "flex size-9 items-center justify-center rounded-[var(--ui-radius-control)] transition-colors",
                  active
                    ? "bg-[var(--ui-control-active-bg)] text-primary"
                    : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
              </button>
            )
          })}
        </div>
        <Avatar className="size-7 rounded-[var(--ui-radius-control)]">
          <AvatarFallback className="rounded-[var(--ui-radius-control)] text-[10px]">JW</AvatarFallback>
        </Avatar>
      </nav>

      <aside className="border-border bg-[var(--ui-panel,var(--card))] flex w-48 shrink-0 flex-col border-r">
        <div className="border-border flex h-12 items-center justify-between border-b px-3">
          <span className="text-xs font-semibold">{currentRail.label}</span>
          <Badge variant="secondary" className="text-[10px]">{currentRail.items.length}</Badge>
        </div>
        <div className="flex flex-1 flex-col gap-0.5 p-2">
          {currentRail.items.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setActiveSub(sub)}
              className={cn(
                "rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors",
                activeSub === sub
                  ? "bg-[var(--ui-control-active-bg)] font-medium text-primary"
                  : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]",
              )}
            >
              {sub}
            </button>
          ))}
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto p-5">
        {children ?? <ShellSlotPlaceholder activePage={`${currentRail.label} / ${activeSub}`} />}
      </main>
    </div>
  )
}

/** 4. Top Navigation Shell */
export function TopNavShell({ children }: { children?: ReactNode }) {
  const navItems = ["Overview", "Deployments", "Analytics", "Registry", "Settings"]
  const [active, setActive] = useState("Overview")

  return (
    <div className="border-border bg-background flex min-h-[540px] w-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border">
      <header className="border-border bg-[var(--ui-panel,var(--card))] flex h-14 shrink-0 items-center justify-between gap-4 border-b px-5">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-[var(--ui-radius-control)] text-xs font-bold">
              U
            </span>
            <span className="font-heading text-sm font-semibold">Workspace</span>
          </div>
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActive(tab)}
                className={cn(
                  "rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs transition-colors",
                  active === tab
                    ? "bg-[var(--ui-control-active-bg)] font-medium text-primary"
                    : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground",
                )}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative hidden w-44 sm:block">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
            <Input placeholder="Quick jump..." className="h-8 pl-8 text-xs" />
          </div>
          <Button type="button" size="icon-xs" variant="ghost" aria-label="Alerts">
            <Bell className="size-3.5" />
          </Button>
          <Avatar className="size-7 rounded-full">
            <AvatarFallback className="text-[10px]">JW</AvatarFallback>
          </Avatar>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 overflow-y-auto p-6">
        {children ?? <ShellSlotPlaceholder activePage={active} />}
      </main>
    </div>
  )
}

/** 5. Hybrid Topbar + Collapsible Sidebar + Right Inspector Shell */
export function HybridNavShell({ children }: { children?: ReactNode }) {
  const modules = ["Studio", "Operations", "Data", "Automations"]
  const [mod, setMod] = useState("Studio")
  const [section, setSection] = useState("Overview")
  const [inspectorOpen, setInspectorOpen] = useState(true)

  return (
    <div className="border-border bg-background flex min-h-[540px] w-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border">
      <header className="border-border bg-[var(--ui-panel,var(--card))] flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4">
        <div className="flex items-center gap-3">
          <span className="font-heading text-sm font-semibold">Hybrid Suite</span>
          <Separator orientation="vertical" className="h-4" />
          <div className="flex items-center gap-1">
            {modules.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMod(m)}
                className={cn(
                  "rounded-[var(--ui-radius-control)] px-2 py-1 text-xs",
                  mod === m
                    ? "bg-[var(--ui-control-active-bg)] font-medium text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <Button
          type="button"
          size="icon-xs"
          variant={inspectorOpen ? "secondary" : "outline"}
          aria-label="Toggle inspector"
          title="Inspector"
          aria-pressed={inspectorOpen}
          onClick={() => setInspectorOpen((o) => !o)}
        >
          <PanelRight className="size-3.5" />
        </Button>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="border-border bg-[var(--ui-rail,var(--card))] hidden w-44 shrink-0 flex-col gap-0.5 border-r p-2 sm:flex">
          <span className="workbench-label px-2 py-1 text-[10px] text-muted-foreground">{mod}</span>
          {["Overview", "Resources", "Pipelines", "Audit Log", "Access"].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSection(item)}
              className={cn(
                "rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors",
                section === item
                  ? "bg-[var(--ui-control-active-bg)] font-medium text-primary"
                  : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]",
              )}
            >
              {item}
            </button>
          ))}
        </aside>

        <main className="min-w-0 flex-1 overflow-y-auto p-5">
          {children ?? <ShellSlotPlaceholder activePage={`${mod} · ${section}`} />}
        </main>

        {inspectorOpen ? (
          <aside className="border-border bg-[var(--ui-panel,var(--card))] hidden w-56 shrink-0 flex-col gap-3 border-l p-3.5 text-xs lg:flex">
            <span className="workbench-label text-[10px] text-muted-foreground">Context Inspector</span>
            <div className="border-border rounded-[var(--ui-radius-control)] border border-dashed p-3 text-muted-foreground">
              Contextual properties, metadata, or live AI helper for <strong className="text-foreground">{section}</strong>.
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  )
}

/** 6. Workstation IDE Split Shell (resizable explorer + tabbed center + bottom console + status bar) */
export function WorkstationSplitShell({ children }: { children?: ReactNode }) {
  const [tab, setTab] = useState("App.tsx")
  const [bottomTab, setBottomTab] = useState<"Terminal" | "Output" | "Problems">("Terminal")

  return (
    <div className="border-border bg-background flex h-[540px] w-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border">
      <div className="border-border bg-[var(--ui-panel,var(--card))] flex h-9 shrink-0 items-center justify-between border-b px-3 text-xs">
        <div className="flex items-center gap-2">
          <Code2 className="text-primary size-3.5" />
          <span className="font-medium">Workstation Shell</span>
          <Badge variant="outline" className="text-[10px]">Resizable</Badge>
        </div>
        <span className="text-muted-foreground font-mono text-[11px]">main · UTF-8</span>
      </div>

      <div className="min-h-0 flex-1">
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel defaultSize="24%" minSize="18%" maxSize="38%">
            <div className="border-border bg-[var(--ui-rail,var(--card))] flex h-full flex-col border-r p-2 text-xs">
              <span className="workbench-label px-2 py-1 text-[10px] text-muted-foreground">Explorer Slot</span>
              {["App.tsx", "tokens.css", "registry.json", "shell.config.ts"].map((file) => (
                <button
                  key={file}
                  type="button"
                  onClick={() => setTab(file)}
                  className={cn(
                    "rounded-[var(--ui-radius-control)] px-2 py-1 text-left font-mono text-[11.5px]",
                    tab === file
                      ? "bg-[var(--ui-control-active-bg)] font-medium text-primary"
                      : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]",
                  )}
                >
                  {file}
                </button>
              ))}
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="76%">
            <ResizablePanelGroup orientation="vertical">
              <ResizablePanel defaultSize="68%" minSize="35%">
                <div className="flex h-full flex-col">
                  <div className="border-border bg-muted/30 flex h-8 items-center gap-1 border-b px-2 text-[11px]">
                    {["App.tsx", "tokens.css", "registry.json"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTab(t)}
                        className={cn(
                          "rounded-t px-2.5 py-1 font-mono",
                          tab === t
                            ? "bg-background text-foreground font-medium shadow-xs"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="min-h-0 flex-1 overflow-auto p-4">
                    {children ?? <ShellSlotPlaceholder activePage={tab} subtitle="Primary resizable editor / document slot." />}
                  </div>
                </div>
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize="32%" minSize="20%">
                <div className="border-border bg-[var(--ui-panel,var(--card))] flex h-full flex-col border-t">
                  <div className="border-border flex h-8 items-center gap-2 border-b px-3 text-[11px]">
                    <Terminal className="text-muted-foreground size-3.5" />
                    {(["Terminal", "Output", "Problems"] as const).map((bt) => (
                      <button
                        key={bt}
                        type="button"
                        onClick={() => setBottomTab(bt)}
                        className={cn(
                          "rounded px-2 py-0.5",
                          bottomTab === bt ? "bg-[var(--ui-control-active-bg)] font-medium text-primary" : "text-muted-foreground",
                        )}
                      >
                        {bt}
                      </button>
                    ))}
                  </div>
                  <div className="text-muted-foreground flex-1 p-3 font-mono text-[11.5px]">
                    [{bottomTab}] Ready — mount TerminalSurface, Logs, or Diagnostics here.
                  </div>
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      <footer className="border-border bg-[var(--ui-panel,var(--card))] text-muted-foreground flex h-6 shrink-0 items-center justify-between border-t px-3 font-mono text-[10px]">
        <span>Workstation Ready</span>
        <span>TypeScript 7 · Base UI · MIT</span>
      </footer>
    </div>
  )
}

/** 7. Minimal Auth / Focus Shell */
export function MinimalFocusShell({ children }: { children?: ReactNode }) {
  return (
    <div className="border-border bg-background flex min-h-[500px] w-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border">
      <header className="border-border/60 flex h-14 shrink-0 items-center justify-between border-b px-6">
        <div className="flex items-center gap-2">
          <span className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded text-[11px] font-bold">
            U
          </span>
          <span className="font-heading text-sm font-semibold">ui-studio</span>
        </div>
        <Badge variant="outline">Focus Flow</Badge>
      </header>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-lg">
          {children ?? (
            <div className="border-border bg-card flex flex-col items-center gap-3 rounded-[var(--ui-radius-panel)] border border-dashed p-10 text-center">
              <span className="workbench-label text-[10px] text-muted-foreground">Focused viewport slot</span>
              <h3 className="font-heading text-lg font-semibold">Onboarding, Auth, or Wizard</h3>
              <p className="text-muted-foreground max-w-sm text-xs leading-relaxed">
                Zero navigation clutter. Keeps the user centered on a single high-signal decision or multi-step form.
              </p>
            </div>
          )}
        </div>
      </main>

      <footer className="text-muted-foreground flex h-10 items-center justify-center text-[11px]">
        © 2026 ui-studio · Content-agnostic minimal shell
      </footer>
    </div>
  )
}
