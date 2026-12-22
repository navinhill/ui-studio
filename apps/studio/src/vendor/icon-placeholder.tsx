/**
 * Stand-in for shadcn's IconPlaceholder.
 *
 * The copied components import `@/app/(create)/components/icon-placeholder`. In
 * shadcn's docs app that helper chooses an icon library from the page URL and
 * needs server code. Here the default library, Lucide, is always used, so the
 * copied components run unchanged.
 */
import type * as React from "react"

import { lucideIcons } from "./lucide-icons"

const LIBRARY_KEYS = ["lucide", "tabler", "hugeicons", "phosphor", "remixicon"]

type IconPlaceholderProps = Record<string, unknown> & React.ComponentProps<"svg">

export function IconPlaceholder(props: IconPlaceholderProps) {
  const Icon = typeof props.lucide === "string" ? lucideIcons[props.lucide as keyof typeof lucideIcons] : undefined
  if (!Icon) return null

  const rest: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(props)) {
    if (!LIBRARY_KEYS.includes(key)) rest[key] = value
  }

  return <Icon {...(rest as React.ComponentProps<"svg">)} />
}
