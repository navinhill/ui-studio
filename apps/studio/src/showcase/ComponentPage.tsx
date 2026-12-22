import type { CatalogItem } from "../catalog/types"
import { DemoBlock } from "./DemoBlock"

export function ComponentPage({ item }: { item: CatalogItem }) {
  const demos = item.demos.filter((demo) => !demo.rtl && demo.mountable)
  const inColumns = item.layout === "grid"

  return (
    <article className="studio-content mx-auto flex flex-col gap-8 px-8 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="studio-page-title font-heading font-semibold">{item.title}</h1>
      </header>
      <div className={inColumns ? "grid grid-cols-1 gap-x-6 gap-y-8 xl:grid-cols-2" : "contents"}>
        {demos.map((demo) => (
          <DemoBlock key={demo.id} demo={demo} inColumns={inColumns} />
        ))}
      </div>
    </article>
  )
}
