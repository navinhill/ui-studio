import { useEffect, useState } from "react"

import type { CatalogItem } from "../catalog/types"
import { DemoBlock, formatVariantLabel } from "./DemoBlock"

export function ComponentPage({ item, breadcrumb }: { item: CatalogItem; breadcrumb?: string[] }) {
  const demos = item.demos.filter((demo) => !demo.rtl && demo.mountable)
  const inColumns = item.layout === "grid"
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    setSelectedIndex(0)
    setShowAll(false)
  }, [item.name])

  const activeDemo = demos[Math.min(selectedIndex, Math.max(0, demos.length - 1))]
  const useSingleStage = !inColumns && !showAll && demos.length > 1

  const variationBar =
    useSingleStage ? (
      demos.length <= 6 ? (
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Variations"
            className="border-border bg-background inline-flex max-w-full items-center divide-x divide-border overflow-hidden rounded-[var(--ui-radius-control)] border shadow-[var(--shadow-xs)]"
          >
            {demos.map((demo, idx) => {
              const active = idx === selectedIndex
              return (
                <button
                  key={demo.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedIndex(idx)}
                  className={
                    "h-8 cursor-pointer px-3 text-xs font-medium whitespace-nowrap transition-colors " +
                    (active
                      ? "bg-[var(--ui-control-active-bg)] text-foreground"
                      : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                  }
                >
                  {formatVariantLabel(demo.id, item.title)}
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div role="group" aria-label="Variations" className="flex flex-wrap items-center gap-1.5">
          {demos.map((demo, idx) => {
            const active = idx === selectedIndex
            return (
              <button
                key={demo.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedIndex(idx)}
                className={
                  "h-7 cursor-pointer rounded-[var(--ui-radius-control)] border px-2.5 text-xs font-medium whitespace-nowrap transition-colors " +
                  (active
                    ? "border-primary/40 bg-[var(--ui-control-active-bg)] text-foreground shadow-[var(--shadow-xs)]"
                    : "border-border bg-background text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                }
              >
                {formatVariantLabel(demo.id, item.title)}
              </button>
            )
          })}
        </div>
      )
    ) : null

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

      {useSingleStage && activeDemo ? (
        <DemoBlock
          demo={activeDemo}
          itemTitle={item.title}
          itemDescription={item.description}
          hideTitle
          variationBar={variationBar}
          allVariationsOpen={showAll}
          onToggleAllVariations={() => setShowAll((v) => !v)}
        />
      ) : (
        <div className={inColumns ? "grid grid-cols-1 gap-x-6 gap-y-8 xl:grid-cols-2" : "flex flex-col gap-8"}>
          {demos.map((demo) => (
            <DemoBlock
              key={demo.id}
              demo={demo}
              inColumns={inColumns}
              itemTitle={item.title}
              itemDescription={item.description}
              hideTitle={!inColumns && demos.length === 1}
              allVariationsOpen={showAll}
              onToggleAllVariations={!inColumns && demos.length > 1 ? () => setShowAll((v) => !v) : undefined}
            />
          ))}
        </div>
      )}
    </article>
  )
}
