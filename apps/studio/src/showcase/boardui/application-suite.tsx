import { useState, type PointerEvent } from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Code2,
  CreditCard,
  Database,
  Folder,
  FolderOpen,
  GitBranch,
  Home,
  Info,
  Kanban,
  Laptop,
  LifeBuoy,
  MailCheck,
  Megaphone,
  MessageSquare,
  Minus,
  Package,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Search,
  Settings,
  ShoppingBag,
  Sliders,
  Sparkles,
  User,
  Users,
  Workflow,
  Wrench,
  X,
} from "lucide-react"

import { OptionGroup } from "./OptionGroup"
import { SocialButton } from "./core-feedback-actions"
import type { SocialProvider } from "./social-providers"

/* ============================================================================
 * 1. STAT CARDS (Plain, Footer Band, Interactive Hover Sparkline Line & Bars)
 * ========================================================================== */

interface KpiItem {
  label: string
  value: string
  delta: string
  trend: "up" | "down" | "flat"
  tone: string
  caption: string
  hint: string
  icon: typeof Users
  series: number[]
}

const MONTHS = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

const KPI_ITEMS: KpiItem[] = [
  {
    label: "Total Revenue",
    value: "$152,314",
    delta: "+16.4%",
    trend: "up",
    tone: "from-blue-500 to-blue-600",
    caption: "From last month",
    hint: "Gross revenue across all channels prior to refunds.",
    icon: Banknote,
    series: [112400, 118900, 124200, 131800, 135600, 141200, 146500, 152314],
  },
  {
    label: "Active Customers",
    value: "14,592",
    delta: "+5.3%",
    trend: "up",
    tone: "from-purple-500 to-purple-600",
    caption: "From last month",
    hint: "Unique organizations active in the past 30 days.",
    icon: Users,
    series: [11840, 12210, 12480, 12950, 13120, 13610, 13858, 14592],
  },
  {
    label: "Orders",
    value: "1,394",
    delta: "0.0%",
    trend: "flat",
    tone: "from-amber-400 to-orange-500",
    caption: "From last month",
    hint: "Completed checkouts including recurring renewals.",
    icon: ShoppingBag,
    series: [1288, 1342, 1310, 1365, 1401, 1372, 1394, 1394],
  },
  {
    label: "Refunds",
    value: "$4,209",
    delta: "-2.4%",
    trend: "down",
    tone: "from-rose-500 to-pink-600",
    caption: "From last month",
    hint: "Total value of refunded transactions this period.",
    icon: CreditCard,
    series: [4980, 4720, 4610, 4890, 4520, 4410, 4312, 4209],
  },
]

function DeltaBadge({ delta, trend }: { delta: string; trend: "up" | "down" | "flat" }) {
  const cls =
    trend === "up"
      ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
      : trend === "down"
        ? "bg-rose-500/12 text-rose-700 dark:text-rose-400"
        : "bg-muted text-muted-foreground"
  const Icon = trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus
  return (
    <span className={"inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums " + cls}>
      <Icon className="size-3" />
      {delta}
    </span>
  )
}

function SparklineStatCell({ item, chartKind }: { item: KpiItem; chartKind: "line" | "bars" }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const min = Math.min(...item.series)
  const max = Math.max(...item.series)
  const span = Math.max(1, max - min)

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    setHoverIdx(Math.min(item.series.length - 1, Math.round(ratio * (item.series.length - 1))))
  }

  const displayedVal =
    hoverIdx !== null
      ? item.value.startsWith("$")
        ? `$${item.series[hoverIdx]!.toLocaleString()}`
        : item.series[hoverIdx]!.toLocaleString()
      : item.value

  const points = item.series.map((v, i) => {
    const x = (i / (item.series.length - 1)) * 100
    const y = 34 - ((v - min) / span) * 26
    return { x, y }
  })
  const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")

  return (
    <div
      onPointerMove={handleMove}
      onPointerLeave={() => setHoverIdx(null)}
      className="flex flex-col justify-between gap-3 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-xs font-medium">{item.label}</span>
        <span className="text-muted-foreground font-mono text-[10px]">
          {hoverIdx !== null ? MONTHS[hoverIdx] : "Dec"}
        </span>
      </div>
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="text-foreground text-xl font-semibold tracking-tight tabular-nums">{displayedVal}</span>
        <DeltaBadge delta={item.delta} trend={item.trend} />
      </div>
      {chartKind === "line" ? (
        <svg viewBox="0 0 100 40" className="text-primary h-10 w-full overflow-visible" preserveAspectRatio="none">
          <polyline fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={polyline} />
          {hoverIdx !== null ? (
            <circle cx={points[hoverIdx]!.x} cy={points[hoverIdx]!.y} r="3.5" fill="currentColor" />
          ) : null}
        </svg>
      ) : (
        <div className="flex h-10 items-end justify-between gap-1.5 pt-1">
          {item.series.map((v, i) => {
            const pct = 24 + ((v - min) / span) * 76
            const active = hoverIdx === null ? i === item.series.length - 1 : i === hoverIdx
            return (
              <span
                key={i}
                className={"flex-1 rounded-full transition-colors " + (active ? "bg-primary" : "bg-primary/25")}
                style={{ height: `${pct}%` }}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

export function BoardStatCardsDemo() {
  const [variant, setVariant] = useState<"plain" | "footer" | "sparkline-line" | "sparkline-bars">("footer")

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex justify-center">
        <OptionGroup
          label="Style"
          value={variant}
          onChange={setVariant}
          options={[
            { value: "plain", label: "Plain" },
            { value: "footer", label: "Footer Band" },
            { value: "sparkline-line", label: "Sparkline" },
            { value: "sparkline-bars", label: "Bar Sparkline" },
          ]}
        />
      </div>

      {variant === "plain" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {KPI_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.label} className="bg-muted/50 flex h-32 flex-col justify-between rounded-[var(--ui-radius-panel)] p-4">
                <span className="bg-background text-foreground inline-flex size-8 items-center justify-center rounded-lg shadow-[var(--shadow-xs)]">
                  <Icon className="size-4" />
                </span>
                <div>
                  <p className="text-muted-foreground text-xs font-medium">{item.label}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="text-foreground text-xl font-semibold tracking-tight tabular-nums">{item.value}</span>
                    <DeltaBadge delta={item.delta} trend={item.trend} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : variant === "footer" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {KPI_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.label}
                className="border-border bg-muted/40 flex flex-col justify-between overflow-hidden rounded-[var(--ui-radius-panel)] border p-1.5"
              >
                <div className="flex flex-col gap-3 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <span className={"flex size-7 items-center justify-center rounded-lg bg-gradient-to-b text-white shadow-xs " + item.tone}>
                        <Icon className="size-3.5" />
                      </span>
                      <span className="text-foreground text-xs font-medium">{item.label}</span>
                    </span>
                    <span title={item.hint} className="text-muted-foreground hover:text-foreground cursor-help">
                      <Info className="size-3.5" />
                    </span>
                  </div>
                  <span className="text-foreground text-2xl font-semibold tracking-tight tabular-nums">{item.value}</span>
                </div>
                <div className="bg-card flex items-center justify-between gap-2 rounded-[calc(var(--ui-radius-panel)-4px)] px-3 py-2 shadow-[var(--shadow-xs)]">
                  <span className="text-muted-foreground text-[11px]">{item.caption}</span>
                  <DeltaBadge delta={item.delta} trend={item.trend} />
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="border-border bg-card divide-border grid grid-cols-1 divide-y rounded-[var(--ui-radius-panel)] border shadow-[var(--shadow-xs)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {KPI_ITEMS.map((item) => (
            <SparklineStatCell key={item.label} item={item} chartKind={variant === "sparkline-bars" ? "bars" : "line"} />
          ))}
        </div>
      )}
    </div>
  )
}

/* ============================================================================
 * 2. AUTH CARD (Sign In / Sign Up / Verify OTP + Social Layouts + Split Media)
 * ========================================================================== */

const AUTH_PROVIDERS: SocialProvider[] = ["google", "apple", "github"]

export function BoardAuthCardDemo() {
  const [mode, setMode] = useState<"signin" | "signup" | "verify">("signin")
  const [socialLayout, setSocialLayout] = useState<"stacked" | "inline" | "grid">("stacked")
  const [presentation, setPresentation] = useState<"card" | "split">("card")
  const [otp, setOtp] = useState(["4", "8", "2", "", "", ""])
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const copy =
    mode === "signin"
      ? { title: "Welcome back", desc: "Sign in to pick up where you left off.", cta: "Sign in" }
      : mode === "signup"
        ? { title: "Create your account", desc: "Get started with your workspace in minutes.", cta: "Create account" }
        : { title: "Check your inbox", desc: "Enter the 6-digit code sent to alex@studio.dev.", cta: "Verify and continue" }

  const formContent = (
    <div className="flex flex-col gap-5 p-6 sm:p-8">
      <div className="flex flex-col gap-1">
        {mode === "verify" ? (
          <span className="bg-primary/12 text-primary mb-2 flex size-10 items-center justify-center rounded-xl">
            <MailCheck className="size-5" />
          </span>
        ) : null}
        <h3 className="text-foreground text-lg font-semibold tracking-tight">{copy.title}</h3>
        <p className="text-muted-foreground text-xs leading-relaxed">{copy.desc}</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setStatusMessage(mode === "verify" ? "Verification confirmed." : `${copy.cta} request submitted.`)
        }}
        className="flex flex-col gap-3.5"
      >
        {mode === "verify" ? (
          <div className="grid grid-cols-6 gap-2">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                type="text"
                maxLength={1}
                aria-label={`Digit ${idx + 1}`}
                value={digit}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(-1)
                  setOtp((prev) => prev.map((d, i) => (i === idx ? val : d)))
                }}
                className="border-border bg-muted/60 focus:bg-background focus:ring-primary/50 h-11 w-full rounded-[var(--ui-radius-control)] border text-center font-mono text-base font-semibold outline-none focus:ring-2"
              />
            ))}
          </div>
        ) : (
          <>
            {mode === "signup" ? (
              <label className="flex flex-col gap-1">
                <span className="text-foreground text-xs font-medium">Full name</span>
                <input
                  type="text"
                  placeholder="Alex Rivera"
                  className="border-border bg-muted/60 focus:bg-background focus:ring-primary/50 h-9 rounded-[var(--ui-radius-control)] border px-3 text-sm outline-none focus:ring-2"
                />
              </label>
            ) : null}
            <label className="flex flex-col gap-1">
              <span className="text-foreground text-xs font-medium">Email</span>
              <input
                type="email"
                defaultValue="alex@studio.dev"
                className="border-border bg-muted/60 focus:bg-background focus:ring-primary/50 h-9 rounded-[var(--ui-radius-control)] border px-3 text-sm outline-none focus:ring-2"
              />
            </label>
            <label className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-foreground text-xs font-medium">Password</span>
                {mode === "signin" ? (
                  <button type="button" className="text-primary cursor-pointer text-[11px] font-medium hover:underline">
                    Forgot password?
                  </button>
                ) : null}
              </div>
              <input
                type="password"
                defaultValue="••••••••••••"
                className="border-border bg-muted/60 focus:bg-background focus:ring-primary/50 h-9 rounded-[var(--ui-radius-control)] border px-3 text-sm outline-none focus:ring-2"
              />
            </label>
          </>
        )}

        <button
          type="submit"
          className="bg-primary text-primary-foreground mt-1 h-9 w-full cursor-pointer rounded-[var(--ui-radius-control)] text-xs font-medium shadow-[var(--shadow-xs)] transition-opacity hover:opacity-90"
        >
          {copy.cta}
        </button>

        {statusMessage ? (
          <p className="text-primary text-center text-xs font-medium">{statusMessage}</p>
        ) : null}
      </form>

      {mode !== "verify" ? (
        <>
          <div className="flex items-center gap-3">
            <span className="bg-border h-px flex-1" />
            <span className="text-muted-foreground text-[11px]">or continue with</span>
            <span className="bg-border h-px flex-1" />
          </div>

          <div
            className={
              socialLayout === "stacked"
                ? "flex flex-col gap-2"
                : socialLayout === "inline"
                  ? "flex items-center justify-center gap-2.5"
                  : "grid grid-cols-3 gap-2"
            }
          >
            {AUTH_PROVIDERS.map((brand) => (
              <SocialButton
                key={brand}
                brand={brand}
                appearance="white"
                iconOnly={socialLayout !== "stacked"}
                fullWidth={socialLayout === "stacked" || socialLayout === "grid"}
                onClick={() => setStatusMessage(`Continuing with ${brand}.`)}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  )

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <OptionGroup
          label="Mode"
          size="xs"
          value={mode}
          onChange={(next) => { setMode(next); setStatusMessage(null) }}
          options={[
            { value: "signin", label: "Sign In" },
            { value: "signup", label: "Sign Up" },
            { value: "verify", label: "Verify Code" },
          ]}
        />
        {mode !== "verify" ? (
          <OptionGroup
            label="Providers"
            size="xs"
            value={socialLayout}
            onChange={setSocialLayout}
            options={[
              { value: "stacked", label: "Stacked" },
              { value: "inline", label: "Inline" },
              { value: "grid", label: "Grid" },
            ]}
          />
        ) : null}
        <OptionGroup
          label="Layout"
          size="xs"
          value={presentation}
          onChange={setPresentation}
          options={[
            { value: "card", label: "Card" },
            { value: "split", label: "Split Media" },
          ]}
        />
      </div>

      {presentation === "split" ? (
        <div className="border-border bg-card grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-[var(--ui-radius-shell)] border shadow-[var(--shadow-md)] md:grid-cols-2">
          {formContent}
          <div className="from-primary/20 via-primary/8 to-muted relative hidden flex-col justify-between bg-gradient-to-br p-8 md:flex">
            <span className="bg-background/80 text-foreground inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <Sparkles className="text-primary size-3.5" /> Unified Design System
            </span>
            <div className="flex flex-col gap-2">
              <p className="text-foreground text-lg font-semibold leading-snug">
                Compose production dashboards, AI interfaces, and design tokens in one place.
              </p>
              <p className="text-muted-foreground text-xs">
                Every primitive synchronizes automatically with your active theme.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-border bg-card w-full max-w-[390px] overflow-hidden rounded-[var(--ui-radius-shell)] border shadow-[var(--shadow-md)]">
          {formContent}
        </div>
      )}
    </div>
  )
}

/* ============================================================================
 * 3. SIDEBAR SHOWCASE (BoardUI Floating Sidebar with Smooth Tabs, Selector & Search)
 * ========================================================================== */

type DemoSidebarTab = "home" | "chat" | "team"

export function BoardSidebarDemo() {
  const [tab, setTab] = useState<DemoSidebarTab>("home")
  const [collapsed, setCollapsed] = useState(false)
  const [selected, setSelected] = useState("overview")
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [folderOpen, setFolderOpen] = useState(true)

  const tabItems: Record<DemoSidebarTab, { key: string; label: string; icon: typeof Home; badge?: number }[]> = {
    home: [
      { key: "overview", label: "Home", icon: Home, badge: 152 },
      { key: "board", label: "Project board", icon: Kanban },
      { key: "marketing", label: "Marketing", icon: Megaphone },
      { key: "calendar", label: "Calendar", icon: Calendar },
      { key: "finance", label: "Finance", icon: Banknote },
    ],
    chat: [
      { key: "new-agent", label: "New agent", icon: Sparkles },
      { key: "workflows", label: "Automations", icon: Workflow },
      { key: "customize", label: "Customize", icon: Sliders },
    ],
    team: [
      { key: "people", label: "People", icon: Users },
      { key: "billing", label: "Billing", icon: CreditCard },
      { key: "integrations", label: "Integrations", icon: Plug },
      { key: "storage", label: "Storage", icon: Database },
    ],
  }

  const tabs: { key: DemoSidebarTab; label: string; icon: typeof Home }[] = [
    { key: "home", label: "Home", icon: Home },
    { key: "chat", label: "Chat", icon: MessageSquare },
    { key: "team", label: "Team", icon: Users },
  ]

  const allItems = Object.values(tabItems).flat()
  const activeRows = query.trim()
    ? allItems.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()))
    : tabItems[tab]

  return (
    <div className="border-border bg-muted/30 flex min-h-[500px] w-full gap-4 overflow-hidden rounded-[var(--ui-radius-shell)] border p-3">
      <aside
        className={
          "border-border bg-card flex shrink-0 flex-col justify-between overflow-hidden rounded-[var(--ui-radius-shell)] border p-2 shadow-[var(--shadow-sm)] transition-[width] duration-300 ease-in-out " +
          (collapsed ? "w-[60px]" : "w-[252px]")
        }
      >
        <div className="flex flex-col gap-3">
          <div className={"flex items-center px-1 " + (collapsed ? "flex-col-reverse gap-2" : "justify-between")}>
            <div className="flex min-w-0 items-center gap-2">
              <span className="bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                N
              </span>
              {!collapsed ? <span className="text-foreground truncate text-xs font-medium">Navin Workspace</span> : null}
            </div>
            <button
              type="button"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((c) => !c)}
              className="text-muted-foreground hover:bg-muted hover:text-foreground flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors"
            >
              {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
            </button>
          </div>

          {!collapsed ? (
            <div className="bg-muted/70 flex items-center gap-0.5 rounded-2xl p-0.5">
              {tabs.map((t) => {
                const Icon = t.icon
                const active = tab === t.key
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTab(t.key)}
                    className={
                      "flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] text-xs font-medium transition-all duration-300 " +
                      (active
                        ? "bg-background text-foreground flex-[1.6] px-2.5 shadow-[var(--shadow-xs)]"
                        : "text-muted-foreground hover:text-foreground flex-1")
                    }
                  >
                    <Icon className="size-4 shrink-0" />
                    {active ? <span className="truncate">{t.label}</span> : null}
                  </button>
                )
              })}
            </div>
          ) : null}

          {!collapsed ? (
            searchOpen ? (
              <div className="border-primary/50 bg-background ring-primary/20 flex h-8.5 w-full min-w-0 items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 ring-2">
                <Search className="text-muted-foreground size-4 shrink-0" />
                <input
                  autoFocus
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Escape") { setQuery(""); setSearchOpen(false) } }}
                  placeholder="Search navigation..."
                  className="text-foreground min-w-0 flex-1 bg-transparent text-xs outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => { setQuery(""); setSearchOpen(false) }}
                  className="text-muted-foreground hover:text-foreground inline-flex size-4.5 shrink-0 cursor-pointer items-center justify-center"
                >
                  <X className="size-3.5 shrink-0" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="border-border/60 bg-muted/65 text-muted-foreground hover:bg-muted hover:text-foreground flex h-8.5 w-full min-w-0 cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 text-xs font-medium transition-colors"
              >
                <Search className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate text-left">Quick Search</span>
                <kbd className="border-border bg-background inline-flex h-5 shrink-0 items-center rounded border px-1.5 font-mono text-[10px] leading-none">
                  ⌘K
                </kbd>
              </button>
            )
          ) : (
            <button
              type="button"
              aria-label="Quick Search"
              onClick={() => { setCollapsed(false); setSearchOpen(true) }}
              className="bg-muted/70 text-muted-foreground hover:bg-muted mx-auto flex size-9 cursor-pointer items-center justify-center rounded-full"
            >
              <Search className="size-4 shrink-0" />
            </button>
          )}

          <nav className="flex flex-col gap-0.5">
            {activeRows.map((row) => {
              const Icon = row.icon
              const isSelected = selected === row.key
              return (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => setSelected(row.key)}
                  title={collapsed ? row.label : undefined}
                  className={
                    "flex cursor-pointer items-center justify-between rounded-[var(--ui-radius-control)] p-2 text-xs font-medium transition-colors " +
                    (collapsed ? "mx-auto size-9 justify-center " : "w-full ") +
                    (isSelected
                      ? "bg-primary text-primary-foreground shadow-[var(--shadow-xs)]"
                      : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                  }
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon className="size-4 shrink-0" />
                    {!collapsed ? <span className="truncate">{row.label}</span> : null}
                  </span>
                  {!collapsed && row.badge ? (
                    <span
                      className={
                        "rounded px-1.5 py-0.5 font-mono text-[10px] " +
                        (isSelected ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground")
                      }
                    >
                      {row.badge}
                    </span>
                  ) : null}
                </button>
              )
            })}

            {tab === "chat" && !collapsed && !query ? (
              <div className="mt-2 flex flex-col gap-1">
                <span className="text-muted-foreground px-2 text-[11px] font-medium">Recents</span>
                <button
                  type="button"
                  onClick={() => setFolderOpen((o) => !o)}
                  className="text-foreground/85 hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] p-2 text-xs font-medium"
                >
                  {folderOpen ? <FolderOpen className="size-4" /> : <Folder className="size-4" />}
                  <span className="truncate">Design system refresh</span>
                </button>
                {folderOpen ? (
                  <div className="flex flex-col gap-0.5 pl-7">
                    {["Token architecture", "Sidebar motion", "Chart taxonomy"].map((thread) => (
                      <button
                        key={thread}
                        type="button"
                        onClick={() => setSelected(thread)}
                        className={
                          "flex cursor-pointer items-center justify-between rounded-[var(--ui-radius-control)] px-2 py-1 text-left text-xs " +
                          (selected === thread ? "bg-muted text-foreground font-medium" : "text-muted-foreground hover:bg-muted/60")
                        }
                      >
                        <span className="truncate">{thread}</span>
                        <span className="font-mono text-[10px] opacity-60">now</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </nav>
        </div>

        <div className="border-border flex flex-col gap-1 border-t pt-2">
          <button
            type="button"
            onClick={() => setSelected("support")}
            className={"text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground flex cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] p-2 text-xs font-medium " + (collapsed ? "mx-auto size-9 justify-center" : "w-full")}
          >
            <LifeBuoy className="size-4 shrink-0" />
            {!collapsed ? <span>Support</span> : null}
          </button>
          <button
            type="button"
            onClick={() => setSelected("settings")}
            className={"text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground flex cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] p-2 text-xs font-medium " + (collapsed ? "mx-auto size-9 justify-center" : "w-full")}
          >
            <Settings className="size-4 shrink-0" />
            {!collapsed ? <span>Settings</span> : null}
          </button>
        </div>
      </aside>

      <div className="border-border bg-card flex min-w-0 flex-1 flex-col justify-between rounded-[var(--ui-radius-panel)] border p-6">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-[11px] font-medium uppercase tracking-wider">Active View</span>
          <h4 className="text-foreground text-lg font-semibold capitalize">{selected.replace(/-/g, " ")}</h4>
          <p className="text-muted-foreground max-w-md text-xs leading-relaxed">
            Switch tabs at the top of the sidebar, filter across every group with Quick Search, or collapse into the compact icon rail.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {["Active tab: " + tab, collapsed ? "Rail: Collapsed" : "Rail: Expanded", "Search: Ready"].map((stat) => (
            <div key={stat} className="bg-muted/50 text-foreground rounded-[var(--ui-radius-control)] px-3 py-2.5 text-xs font-medium capitalize">
              {stat}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ============================================================================
 * 4. SETTINGS MODAL (Full Multi-Section Application Settings)
 * ========================================================================== */

type SettingsSectionId =
  | "general"
  | "profile"
  | "appearance"
  | "billing"
  | "rules"
  | "tools"
  | "storage"
  | "desktop"
  | "plugins"
  | "developer"
  | "skills"
  | "git"

const SETTINGS_NAV: { group: string; items: { id: SettingsSectionId; label: string; icon: typeof Settings }[] }[] = [
  {
    group: "Settings",
    items: [
      { id: "general", label: "General", icon: Settings },
      { id: "profile", label: "Profile", icon: User },
      { id: "appearance", label: "Appearance", icon: Palette },
      { id: "billing", label: "Billing", icon: CreditCard },
      { id: "rules", label: "Rules and Workflows", icon: Workflow },
      { id: "tools", label: "Tools", icon: Wrench },
      { id: "storage", label: "Storage", icon: Database },
    ],
  },
  {
    group: "Desktop App",
    items: [
      { id: "desktop", label: "Desktop", icon: Laptop },
      { id: "plugins", label: "Plugins", icon: Plug },
      { id: "developer", label: "Developer", icon: Code2 },
    ],
  },
  {
    group: "Customize",
    items: [
      { id: "skills", label: "Skills", icon: BookOpen },
      { id: "git", label: "Git", icon: GitBranch },
    ],
  },
]

function SettingsModalShell({
  onClose,
  isOverlay,
}: {
  onClose?: () => void
  isOverlay?: boolean
}) {
  const [section, setSection] = useState<SettingsSectionId>("general")
  const [autoSave, setAutoSave] = useState(true)
  const [telemetry, setTelemetry] = useState(false)
  const [compactDensity, setCompactDensity] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)

  const notifySaved = () => {
    setSavedNotice(true)
    window.setTimeout(() => setSavedNotice(false), 1800)
  }

  const activeTitle =
    SETTINGS_NAV.flatMap((g) => g.items).find((i) => i.id === section)?.label ?? "General"

  return (
    <div
      className={
        "border-border bg-card relative flex h-[540px] w-full max-w-[860px] overflow-hidden rounded-[var(--ui-radius-shell)] border shadow-[var(--shadow-lg)] " +
        (isOverlay ? "" : "mx-auto")
      }
    >
      <aside className="border-border bg-muted/40 flex w-52 shrink-0 flex-col gap-4 overflow-y-auto border-r p-3">
        {SETTINGS_NAV.map((group) => (
          <div key={group.group} className="flex flex-col gap-0.5">
            <span className="text-muted-foreground px-2.5 pb-1 text-[10px] font-semibold tracking-wider uppercase">
              {group.group}
            </span>
            {group.items.map((item) => {
              const Icon = item.icon
              const active = section === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={
                    "flex cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium transition-colors " +
                    (active
                      ? "bg-background text-foreground shadow-[var(--shadow-xs)]"
                      : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                  }
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              )
            })}
          </div>
        ))}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-border flex items-center justify-between border-b px-6 py-4">
          <h4 className="text-foreground text-base font-semibold">{activeTitle}</h4>
          {onClose ? (
            <button
              type="button"
              aria-label="Close settings"
              onClick={onClose}
              className="text-muted-foreground hover:bg-muted hover:text-foreground flex size-7 cursor-pointer items-center justify-center rounded-lg transition-colors"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
          {section === "profile" ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="bg-primary/15 text-primary flex size-12 items-center justify-center rounded-full text-sm font-semibold">
                  AR
                </span>
                <div>
                  <p className="text-foreground text-sm font-medium">Alex Rivera</p>
                  <p className="text-muted-foreground text-xs">alex@studio.dev</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="text-foreground text-xs font-medium">Display Name</span>
                  <input
                    defaultValue="Alex Rivera"
                    onBlur={notifySaved}
                    className="border-border bg-muted/50 h-9 rounded-[var(--ui-radius-control)] border px-3 text-xs outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-foreground text-xs font-medium">Role</span>
                  <input
                    defaultValue="Design Systems Lead"
                    onBlur={notifySaved}
                    className="border-border bg-muted/50 h-9 rounded-[var(--ui-radius-control)] border px-3 text-xs outline-none"
                  />
                </label>
              </div>
            </div>
          ) : section === "billing" ? (
            <div className="flex flex-col gap-4">
              <div className="border-border from-primary/12 to-muted/40 flex items-center justify-between rounded-[var(--ui-radius-panel)] border bg-gradient-to-r p-4">
                <div>
                  <span className="bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-[10px] font-semibold">
                    Team Plan
                  </span>
                  <p className="text-foreground mt-1.5 text-lg font-semibold">$49 / month</p>
                  <p className="text-muted-foreground text-xs">Includes 10 seats, unlimited themes, and MCP exports.</p>
                </div>
                <button
                  type="button"
                  onClick={notifySaved}
                  className="border-border bg-background hover:bg-muted h-8 cursor-pointer rounded-[var(--ui-radius-control)] border px-3 text-xs font-medium"
                >
                  Manage plan
                </button>
              </div>
              <div className="border-border divide-border divide-y rounded-[var(--ui-radius-panel)] border">
                {[
                  { date: "Dec 1, 2026", amount: "$49.00", status: "Paid" },
                  { date: "Nov 1, 2026", amount: "$49.00", status: "Paid" },
                ].map((inv) => (
                  <div key={inv.date} className="flex items-center justify-between px-4 py-2.5 text-xs">
                    <span className="text-foreground font-medium">{inv.date}</span>
                    <span className="text-muted-foreground font-mono">{inv.amount}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">{inv.status}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-border">
              {[
                {
                  title: "Automatic workspace sync",
                  desc: "Save layout geometry and token overrides continuously to local storage.",
                  checked: autoSave,
                  toggle: () => { setAutoSave((v) => !v); notifySaved() },
                },
                {
                  title: "Compact control density",
                  desc: "Tighten inspector controls and table rows for dense engineering screens.",
                  checked: compactDensity,
                  toggle: () => { setCompactDensity((v) => !v); notifySaved() },
                },
                {
                  title: "Usage diagnostics",
                  desc: "Share anonymized performance metrics to help improve build speed.",
                  checked: telemetry,
                  toggle: () => { setTelemetry((v) => !v); notifySaved() },
                },
              ].map((row) => (
                <div key={row.title} className="flex items-center justify-between gap-4 py-3.5 first:pt-0">
                  <div className="min-w-0">
                    <p className="text-foreground text-xs font-medium">{row.title}</p>
                    <p className="text-muted-foreground mt-0.5 text-xs">{row.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={row.checked}
                    onClick={row.toggle}
                    className={
                      "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors " +
                      (row.checked ? "bg-primary" : "bg-muted")
                    }
                  >
                    <span
                      className={
                        "bg-background size-4 rounded-full shadow-xs transition-transform " +
                        (row.checked ? "translate-x-4.5" : "translate-x-0.5")
                      }
                    />
                  </button>
                </div>
              ))}
              <div className="flex items-center justify-between pt-4">
                <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                  <Package className="size-3.5" /> Active section: {activeTitle}
                </span>
                <button
                  type="button"
                  aria-label="Save changes"
                  title="Save"
                  onClick={notifySaved}
                  className="bg-primary text-primary-foreground inline-flex size-8 cursor-pointer items-center justify-center rounded-[var(--ui-radius-control)]"
                >
                  <Check className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {savedNotice ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="bg-foreground text-background absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium shadow-md"
          >
            <CheckCircle2 className="size-3.5 text-emerald-400" /> Saved
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export function BoardSettingsModalDemo() {
  const [overlayOpen, setOverlayOpen] = useState(false)

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground text-xs">Interactive multi-section workspace settings dialog</span>
        <button
          type="button"
          onClick={() => setOverlayOpen(true)}
          className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--ui-radius-control)] border px-3 text-xs font-medium shadow-[var(--shadow-xs)]"
        >
          <Settings className="size-3.5" /> Open as Modal Overlay
        </button>
      </div>

      <SettingsModalShell />

      <AnimatePresence>
        {overlayOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
            onClick={() => setOverlayOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.94, filter: "blur(4px)" }}
              transition={{ duration: 0.22 }}
              className="w-full max-w-[860px]"
              onClick={(e) => e.stopPropagation()}
            >
              <SettingsModalShell isOverlay onClose={() => setOverlayOpen(false)} />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
