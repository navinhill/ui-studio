/**
 * Live theme-reactive miniature previews for each Builder block type,
 * rendered inside the collapsible Elements panel so users can see what
 * each element looks like before placing it on the canvas.
 */
export function BlockPreviewThumb({ blockType }: { blockType: string }) {
  switch (blockType) {
    case "kpi-card":
      return (
        <div className="bg-card border-border/80 flex h-16 w-full flex-col justify-between rounded-[var(--ui-radius-control)] border p-2">
          <div className="flex items-center justify-between gap-2">
            <span className="bg-muted-foreground/30 h-1.5 w-14 rounded-full" />
            <span className="bg-primary/15 text-primary rounded-full px-1.5 py-0.5 font-mono text-[8px] font-medium leading-none">+14%</span>
          </div>
          <div className="space-y-1">
            <div className="font-heading text-xs font-semibold leading-none">$48,920</div>
            <div className="bg-muted-foreground/20 h-1 w-16 rounded-full" />
          </div>
        </div>
      )

    case "stat-progress":
      return (
        <div className="bg-card border-border/80 flex h-16 w-full flex-col justify-between rounded-[var(--ui-radius-control)] border p-2">
          <div className="flex items-center justify-between gap-2">
            <span className="bg-foreground/65 h-1.5 w-16 rounded-full" />
            <span className="text-muted-foreground font-mono text-[8px] leading-none">75%</span>
          </div>
          <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
            <div className="bg-primary h-full w-3/4 rounded-full" />
          </div>
          <div className="flex items-center justify-between">
            <span className="bg-muted-foreground/25 h-1 w-12 rounded-full" />
            <span className="bg-muted-foreground/25 h-1 w-8 rounded-full" />
          </div>
        </div>
      )

    case "chart-evil-area":
      return (
        <div className="bg-card border-border/80 flex h-16 w-full flex-col justify-between overflow-hidden rounded-[var(--ui-radius-control)] border p-2">
          <div className="flex items-center justify-between">
            <span className="bg-foreground/65 h-1.5 w-14 rounded-full" />
            <span className="border-border text-muted-foreground rounded border px-1 py-0.5 font-mono text-[7px] leading-none">Area</span>
          </div>
          <svg viewBox="0 0 120 34" className="h-9 w-full" aria-hidden="true">
            <path
              d="M0 30 L18 22 L36 25 L54 14 L72 19 L90 8 L108 13 L120 5 L120 34 L0 34 Z"
              fill="var(--chart-1)"
              fillOpacity="0.22"
            />
            <path
              d="M0 30 L18 22 L36 25 L54 14 L72 19 L90 8 L108 13 L120 5"
              fill="none"
              stroke="var(--chart-1)"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M0 32 L18 27 L36 28 L54 22 L72 24 L90 17 L108 20 L120 15"
              fill="none"
              stroke="var(--chart-2)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )

    case "chart-tanstack-series":
      return (
        <div className="bg-card border-border/80 flex h-16 w-full flex-col justify-between overflow-hidden rounded-[var(--ui-radius-control)] border p-2">
          <div className="flex items-center justify-between">
            <span className="bg-foreground/65 h-1.5 w-14 rounded-full" />
            <span className="border-border text-muted-foreground rounded border px-1 py-0.5 font-mono text-[7px] leading-none">Bars</span>
          </div>
          <svg viewBox="0 0 120 34" className="h-9 w-full" aria-hidden="true">
            <rect x="6" y="18" width="8" height="16" rx="1.5" fill="var(--chart-1)" />
            <rect x="16" y="12" width="8" height="22" rx="1.5" fill="var(--chart-2)" />
            <rect x="36" y="14" width="8" height="20" rx="1.5" fill="var(--chart-1)" />
            <rect x="46" y="7" width="8" height="27" rx="1.5" fill="var(--chart-2)" />
            <rect x="66" y="16" width="8" height="18" rx="1.5" fill="var(--chart-1)" />
            <rect x="76" y="9" width="8" height="25" rx="1.5" fill="var(--chart-2)" />
            <rect x="96" y="11" width="8" height="23" rx="1.5" fill="var(--chart-1)" />
            <rect x="106" y="4" width="8" height="30" rx="1.5" fill="var(--chart-2)" />
          </svg>
        </div>
      )

    case "data-table-card":
      return (
        <div className="bg-card border-border/80 flex h-16 w-full flex-col justify-between rounded-[var(--ui-radius-control)] border p-2">
          <div className="border-border/70 grid grid-cols-3 gap-2 border-b pb-1">
            <span className="bg-muted-foreground/35 h-1 w-9 rounded-full" />
            <span className="bg-muted-foreground/35 h-1 w-7 rounded-full" />
            <span className="bg-muted-foreground/35 ml-auto h-1 w-6 rounded-full" />
          </div>
          {[0, 1, 2].map((row) => (
            <div key={row} className="grid grid-cols-3 items-center gap-2">
              <span className="bg-foreground/55 h-1 w-11 rounded-full" />
              <span className="bg-muted-foreground/25 h-1 w-8 rounded-full" />
              <span className="bg-primary/20 ml-auto h-2 w-6 rounded-full" />
            </div>
          ))}
        </div>
      )

    case "activity-feed":
      return (
        <div className="bg-card border-border/80 flex h-16 w-full flex-col justify-between rounded-[var(--ui-radius-control)] border p-2">
          {[14, 18, 12].map((w, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="bg-primary size-1.5 shrink-0 rounded-full" />
              <span className="bg-foreground/50 h-1 rounded-full" style={{ width: `${w * 3}px` }} />
              <span className="bg-muted-foreground/25 ml-auto h-1 w-5 rounded-full" />
            </div>
          ))}
        </div>
      )

    case "ai-chat-card":
      return (
        <div className="bg-card border-border/80 flex h-16 w-full flex-col justify-between rounded-[var(--ui-radius-control)] border p-2">
          <div className="space-y-1">
            <div className="bg-muted h-2.5 w-3/4 rounded-sm" />
            <div className="bg-primary/15 ml-auto h-2.5 w-1/2 rounded-sm" />
          </div>
          <div className="flex items-center gap-1">
            <div className="border-border bg-background h-3 flex-1 rounded-sm border" />
            <div className="bg-primary h-3 w-5 rounded-sm" />
          </div>
        </div>
      )

    case "form-card":
      return (
        <div className="bg-card border-border/80 flex h-16 w-full flex-col justify-between rounded-[var(--ui-radius-control)] border p-2">
          <div className="grid grid-cols-2 gap-1.5">
            <div className="space-y-1">
              <span className="bg-muted-foreground/35 block h-1 w-6 rounded-full" />
              <div className="border-border bg-background h-3.5 rounded-sm border" />
            </div>
            <div className="space-y-1">
              <span className="bg-muted-foreground/35 block h-1 w-7 rounded-full" />
              <div className="border-border bg-background h-3.5 rounded-sm border" />
            </div>
          </div>
          <div className="flex justify-end">
            <span className="bg-primary h-3 w-10 rounded-sm" />
          </div>
        </div>
      )

    case "bento-feature-card":
      return (
        <div className="bg-card border-border/80 flex h-16 w-full flex-col justify-between rounded-[var(--ui-radius-control)] border p-2">
          <span className="bg-primary/15 h-2 w-10 rounded-full" />
          <div className="space-y-1">
            <span className="bg-foreground/70 block h-1.5 w-3/4 rounded-full" />
            <span className="bg-muted-foreground/30 block h-1 w-5/6 rounded-full" />
          </div>
          <span className="border-border h-2.5 w-12 rounded-sm border" />
        </div>
      )

    case "hero-split":
      return (
        <div className="bg-card border-border/80 flex h-16 w-full flex-col justify-between rounded-[var(--ui-radius-control)] border p-2">
          <span className="bg-primary/15 h-2 w-12 rounded-full" />
          <div className="space-y-1">
            <span className="bg-foreground/75 block h-2 w-4/5 rounded-full" />
            <span className="bg-muted-foreground/30 block h-1 w-2/3 rounded-full" />
          </div>
          <div className="flex gap-1.5">
            <span className="bg-primary h-3 w-10 rounded-sm" />
            <span className="border-border h-3 w-10 rounded-sm border" />
          </div>
        </div>
      )

    case "pricing-tiers":
      return (
        <div className="bg-card border-border/80 grid h-16 w-full grid-cols-3 gap-1.5 rounded-[var(--ui-radius-control)] border p-1.5">
          {[false, true, false].map((featured, idx) => (
            <div
              key={idx}
              className={
                "flex flex-col justify-between rounded-sm border p-1 " +
                (featured ? "border-primary bg-primary/5" : "border-border/70 bg-background")
              }
            >
              <span className="bg-foreground/55 h-1 w-6 rounded-full" />
              <span className="bg-foreground/75 h-1.5 w-5 rounded-full" />
              <span className={"h-2 w-full rounded-[2px] " + (featured ? "bg-primary" : "bg-muted")} />
            </div>
          ))}
        </div>
      )

    case "cta-banner":
      return (
        <div className="bg-card border-primary/40 flex h-16 w-full items-center justify-between gap-2 rounded-[var(--ui-radius-control)] border p-2.5">
          <div className="flex-1 space-y-1.5">
            <span className="bg-foreground/75 block h-1.5 w-3/4 rounded-full" />
            <span className="bg-muted-foreground/30 block h-1 w-5/6 rounded-full" />
          </div>
          <span className="bg-primary h-4 w-11 shrink-0 rounded-sm" />
        </div>
      )

    default:
      return (
        <div className="bg-card border-border/80 flex h-16 w-full items-center justify-center rounded-[var(--ui-radius-control)] border">
          <span className="bg-muted h-6 w-12 rounded-sm" />
        </div>
      )
  }
}
