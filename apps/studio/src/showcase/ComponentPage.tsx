import type { CatalogItem } from "../catalog/types"
import { DemoBlock } from "./DemoBlock"

export function ComponentPage({ item, breadcrumb }: { item: CatalogItem; breadcrumb?: string[] }) {
  const demos = item.demos.filter((demo) => !demo.rtl && demo.mountable)
  const inColumns = item.layout === "grid"

  return (
    <article className="studio-content mx-auto flex flex-col gap-8 px-8 py-10">
      <header className="flex flex-col gap-2">
        {breadcrumb?.length ? (
          <p className="workbench-label text-muted-foreground">{breadcrumb.join(" · ")}</p>
        ) : null}
        <h1 className="studio-page-title font-heading font-semibold">{item.title}</h1>
        {item.description ? (
          <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">{item.description}</p>
        ) : null}
      </header>
      <div className={inColumns ? "grid grid-cols-1 gap-x-6 gap-y-8 xl:grid-cols-2" : "flex flex-col gap-8"}>
        {demos.map((demo) => (
          <DemoBlock key={demo.id} demo={demo} inColumns={inColumns} itemTitle={item.title} />
        ))}
      </div>
    </article>
  )
}
