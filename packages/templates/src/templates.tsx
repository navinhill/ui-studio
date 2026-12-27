"use client"

import type { ComponentType } from "react"

import type { TemplateContent } from "./schema.ts"
import {
  PADEL_CLUB_PAGE_ROUTES,
  PADEL_CLUB_PAGE_TITLES,
  PadelClubTemplate,
  padelClubDefaultSlug,
  resolvePadelClubRoute,
  type PadelClubLocation,
  type PadelClubPageId,
  type PadelClubTemplateProps,
} from "./templates/padel-club/index.tsx"
import {
  HIVE_LEGAL_DOCS,
  HIVE_PAGE_ROUTES,
  HIVE_PAGE_TITLES,
  HiveTemplate,
  hiveLegalDocFromAnchor,
  resolveHiveRoute,
  type HiveLegalDocSlug,
  type HiveLocation,
  type HivePageId,
  type HiveTemplateProps,
} from "./templates/hive/index.tsx"
import {
  RELAY_ANCHORS,
  RELAY_PAGE_ROUTES,
  RELAY_PAGE_TITLES,
  RelayTemplate,
  resolveRelayRoute,
  type RelayLocation,
  type RelayPageId,
  type RelayTemplateProps,
} from "./templates/relay/index.tsx"
import {
  MORPH_PAGE_ROUTES,
  MORPH_PAGE_TITLES,
  MorphTemplate,
  morphDefaultSlug,
  morphWorkBySlug,
  resolveMorphRoute,
  type MorphLocation,
  type MorphPageId,
  type MorphTemplateProps,
} from "./templates/morph/index.tsx"
import {
  MORROW_PAGE_IDS,
  MORROW_PAGE_ROUTES,
  MORROW_PAGE_TITLES,
  MorrowTemplate,
  morrowDefaultSlug,
  resolveMorrowRoute,
  type MorrowLocation,
  type MorrowPageId,
  type MorrowTemplateProps,
} from "./templates/morrow/index.tsx"

export interface TemplateComponentProps {
  page?: string
  slug?: string
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

/** Built-in template components keyed by manifest slug. */
export const TEMPLATE_COMPONENTS: Record<string, ComponentType<TemplateComponentProps>> = {
  "padel-club": (props: TemplateComponentProps) => (
    <PadelClubTemplate {...(props as PadelClubTemplateProps)} />
  ),
  hive: (props: TemplateComponentProps) => <HiveTemplate {...(props as HiveTemplateProps)} />,
  relay: (props: TemplateComponentProps) => <RelayTemplate {...(props as RelayTemplateProps)} />,
  morph: (props: TemplateComponentProps) => <MorphTemplate {...(props as MorphTemplateProps)} />,
  morrow: (props: TemplateComponentProps) => <MorrowTemplate {...(props as MorrowTemplateProps)} />,
}

export {
  PadelClubTemplate,
  PADEL_CLUB_PAGE_ROUTES,
  PADEL_CLUB_PAGE_TITLES,
  padelClubDefaultSlug,
  resolvePadelClubRoute,
  type PadelClubLocation,
  type PadelClubPageId,
  type PadelClubTemplateProps,
  HiveTemplate,
  HIVE_PAGE_ROUTES,
  HIVE_PAGE_TITLES,
  HIVE_LEGAL_DOCS,
  hiveLegalDocFromAnchor,
  resolveHiveRoute,
  type HiveLocation,
  type HivePageId,
  type HiveLegalDocSlug,
  type HiveTemplateProps,
  RelayTemplate,
  RELAY_PAGE_ROUTES,
  RELAY_PAGE_TITLES,
  RELAY_ANCHORS,
  resolveRelayRoute,
  type RelayLocation,
  type RelayPageId,
  type RelayTemplateProps,
  MorphTemplate,
  MORPH_PAGE_ROUTES,
  MORPH_PAGE_TITLES,
  morphDefaultSlug,
  morphWorkBySlug,
  resolveMorphRoute,
  type MorphLocation,
  type MorphPageId,
  type MorphTemplateProps,
  MorrowTemplate,
  MORROW_PAGE_IDS,
  MORROW_PAGE_ROUTES,
  MORROW_PAGE_TITLES,
  morrowDefaultSlug,
  resolveMorrowRoute,
  type MorrowLocation,
  type MorrowPageId,
  type MorrowTemplateProps,
}
