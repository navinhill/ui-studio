"use client"

import type { ComponentType } from "react"

import type { TemplateContent } from "./schema.ts"
import { PADEL_CLUB_PAGE_ROUTES, PadelClubTemplate, type PadelClubPageId, type PadelClubTemplateProps } from "./templates/padel-club/index.tsx"

export interface TemplateComponentProps {
  page?: string
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

/** Built-in template components keyed by manifest slug. */
export const TEMPLATE_COMPONENTS: Record<string, ComponentType<TemplateComponentProps>> = {
  "padel-club": (props: TemplateComponentProps) => (
    <PadelClubTemplate {...(props as PadelClubTemplateProps)} />
  ),
}

export { PadelClubTemplate, PADEL_CLUB_PAGE_ROUTES, type PadelClubPageId, type PadelClubTemplateProps }