import type { CatalogItem } from "../catalog/types"
import { DemoBlock } from "./DemoBlock"

const FULL_WIDTH_ITEMS = new Set([
  "sidebar",
  "table",
  "chart",
  "carousel",
  "calendar",
  "date-picker",
  "code-block",
  "command",
  "resizable",
  "menubar",
  "message",
  "message-scroller",
  "questionnaire",
  "trace",
  "typography",
  "scroll-area",
])

function shouldUseColumns(item: CatalogItem, demoCount: number): boolean {
  if (demoCount <= 1) return false
  if (item.layout === "grid") return true
  if (FULL_WIDTH_ITEMS.has(item.name)) return false
  // Compact component demos (buttons, badges, inputs, toggles, alerts, dialogs, etc.)
  // display cleanly side-by-side in their own dedicated sections rather than behind tabs.
  return item.demos.every(
    (demo) =>
      !demo.file.startsWith("showcase/") &&
      !demo.file.startsWith("primitives/") &&
      !demo.id.startsWith("sidebar") &&
      !demo.id.startsWith("chart"),
  )
}

export function ComponentPage({ item, breadcrumb }: { item: CatalogItem; breadcrumb?: string[] }) {
  const demos = item.demos.filter((demo) => !demo.rtl && demo.mountable)
  const inColumns = shouldUseColumns(item, demos.length)

  return (
    <article className="studio-content mx-auto flex flex-col gap-6 px-6 py-8 sm:px-8 sm:py-10">
      <header className="flex flex-col gap-2">
        {breadcrumb?.length ? (
          <p className="workbench-label text-muted-foreground">{breadcrumb.join(" · ")}</p>
        ) : null}
        <h1 className="studio-page-title font-heading font-semibold tracking-tight">{item.title}</h1>
        {item.description ? (
          <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">{item.description}</p>
        ) : null}
      </header>

      <div className={inColumns ? "grid grid-cols-1 gap-x-6 gap-y-8 xl:grid-cols-2" : "flex flex-col gap-8"}>
        {demos.map((demo) => (
          <DemoBlock
            key={demo.id}
            demo={demo}
            inColumns={inColumns}
            itemTitle={item.title}
            itemDescription={item.description}
            hideTitle={demos.length === 1}
          />
        ))}
      </div>
    </article>
  )
}
