"use client"

/**
 * MenuDock — floating navigation dock harvested from Framer archive `Listening Room [Nn4nC9qQiNx8uFWrO1LB]/code/MenuDock.tsx` (Ali Musa®).
 * Adapted to ui-studio semantic OKLCH tokens, `motion/react` spring scale, keyboard accessibility, and `prefers-reduced-motion`.
 */
import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

export interface MenuDockItem {
  id: string
  label: string
  href?: string
  icon?: React.ReactNode
}

export interface MenuDockProps {
  items: readonly MenuDockItem[]
  activeId?: string
  onSelect?: (id: string, item: MenuDockItem) => void
  className?: string
  ariaLabel?: string
}

export function MenuDock({
  items,
  activeId,
  onSelect,
  className = "",
  ariaLabel = "Dock navigation",
}: MenuDockProps) {
  const reduce = useReducedMotion()
  const [hovered, setHovered] = React.useState<string | null>(null)

  return (
    <nav
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 rounded-full border border-border bg-card/90 p-1.5 shadow-lg backdrop-blur-md ${className}`}
    >
      {items.map((item) => {
        const isActive = item.id === activeId
        const isHover = item.id === hovered
        return (
          <motion.button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onMouseEnter={() => setHovered(item.id)}
            onMouseLeave={() => setHovered((cur) => (cur === item.id ? null : cur))}
            onClick={() => onSelect?.(item.id, item)}
            animate={reduce ? undefined : { scale: isHover ? 1.07 : 1, y: isHover ? -2 : 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className={
              "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring " +
              (isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground")
            }
          >
            {item.icon ? <span className="shrink-0" aria-hidden="true">{item.icon}</span> : null}
            <span>{item.label}</span>
          </motion.button>
        )
      })}
    </nav>
  )
}
