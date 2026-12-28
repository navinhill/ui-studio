/**
 * Single-source template metadata catalog (pure, zero React).
 * Consumed by @navin_hill/contracts, @navin_hill/cli, Studio showcase, Open-Code Registry and MCP.
 */
import type { TemplateArchetype, TemplateManifest, TemplateProvenance } from "./schema.ts"
import { ALBA_MANIFEST } from "./templates/alba/manifest.ts"
import { AMBER_MANIFEST } from "./templates/amber/manifest.ts"
import { DENTAO_MANIFEST } from "./templates/dentao/manifest.ts"
import { FIN_MANIFEST } from "./templates/fin/manifest.ts"
import { FORMA_MANIFEST } from "./templates/forma/manifest.ts"
import { HIVE_MANIFEST } from "./templates/hive/manifest.ts"
import { KALMO_MANIFEST } from "./templates/kalmo/manifest.ts"
import { LISTENING_ROOM_MANIFEST } from "./templates/listening-room/manifest.ts"
import { MORPH_MANIFEST } from "./templates/morph/manifest.ts"
import { MORROW_MANIFEST } from "./templates/morrow/manifest.ts"
import { MUCHO_MANIFEST } from "./templates/mucho/manifest.ts"
import { PADEL_CLUB_MANIFEST } from "./templates/padel-club/manifest.ts"
import { RELAY_MANIFEST } from "./templates/relay/manifest.ts"
import { STERLING_MANIFEST } from "./templates/sterling/manifest.ts"
import { STUBWORK_MANIFEST } from "./templates/stubwork/manifest.ts"
import { TERMINAL_MANIFEST } from "./templates/terminal/manifest.ts"
import { WEDDING_MANIFEST } from "./templates/wedding/manifest.ts"

export interface TemplateCatalogEntry {
  slug: string
  name: string
  component: string
  manifestExport: string
  contentExport: string
  category: string
  vertical: string
  style: string
  compatibleArchetypes: readonly TemplateArchetype[]
  defaultArchetype: TemplateArchetype
  domainStudio?: string
  suggestedPreset?: string
  assetBase: string
  pageCount: number
  motion: readonly string[]
  provenance?: TemplateProvenance
}

function fromManifest(
  manifest: TemplateManifest,
  exports: { component: string; manifestExport: string; contentExport: string },
): TemplateCatalogEntry {
  return {
    slug: manifest.slug,
    name: manifest.name,
    component: exports.component,
    manifestExport: exports.manifestExport,
    contentExport: exports.contentExport,
    category: manifest.category ?? "website",
    vertical: manifest.vertical ?? "General",
    style: manifest.style ?? "Editorial",
    compatibleArchetypes: manifest.compatibleArchetypes ?? ["website"],
    defaultArchetype: manifest.defaultArchetype ?? "website",
    ...(manifest.domainStudio ? { domainStudio: manifest.domainStudio } : {}),
    ...(manifest.suggestedPreset ? { suggestedPreset: manifest.suggestedPreset } : {}),
    assetBase: manifest.assetBase,
    pageCount: manifest.pages.length,
    motion: manifest.motion,
    ...(manifest.provenance ? { provenance: manifest.provenance } : {}),
  }
}

export const TEMPLATE_CATALOG: readonly TemplateCatalogEntry[] = [
  fromManifest(PADEL_CLUB_MANIFEST, {
    component: "PadelClubTemplate",
    manifestExport: "PADEL_CLUB_MANIFEST",
    contentExport: "PADEL_CLUB_CONTENT",
  }),
  fromManifest(MORROW_MANIFEST, {
    component: "MorrowTemplate",
    manifestExport: "MORROW_MANIFEST",
    contentExport: "MORROW_CONTENT",
  }),
  fromManifest(HIVE_MANIFEST, {
    component: "HiveTemplate",
    manifestExport: "HIVE_MANIFEST",
    contentExport: "HIVE_CONTENT",
  }),
  fromManifest(MORPH_MANIFEST, {
    component: "MorphTemplate",
    manifestExport: "MORPH_MANIFEST",
    contentExport: "MORPH_CONTENT",
  }),
  fromManifest(RELAY_MANIFEST, {
    component: "RelayTemplate",
    manifestExport: "RELAY_MANIFEST",
    contentExport: "RELAY_CONTENT",
  }),
  fromManifest(WEDDING_MANIFEST, {
    component: "WeddingTemplate",
    manifestExport: "WEDDING_MANIFEST",
    contentExport: "WEDDING_CONTENT",
  }),
  fromManifest(FIN_MANIFEST, {
    component: "FinTemplate",
    manifestExport: "FIN_MANIFEST",
    contentExport: "FIN_CONTENT",
  }),
  fromManifest(MUCHO_MANIFEST, {
    component: "MuchoTemplate",
    manifestExport: "MUCHO_MANIFEST",
    contentExport: "MUCHO_CONTENT",
  }),
  fromManifest(LISTENING_ROOM_MANIFEST, {
    component: "ListeningRoomTemplate",
    manifestExport: "LISTENING_ROOM_MANIFEST",
    contentExport: "LISTENING_ROOM_CONTENT",
  }),
  fromManifest(TERMINAL_MANIFEST, {
    component: "TerminalTemplate",
    manifestExport: "TERMINAL_MANIFEST",
    contentExport: "TERMINAL_CONTENT",
  }),
  fromManifest(FORMA_MANIFEST, {
    component: "FormaTemplate",
    manifestExport: "FORMA_MANIFEST",
    contentExport: "FORMA_CONTENT",
  }),
  fromManifest(AMBER_MANIFEST, {
    component: "AmberTemplate",
    manifestExport: "AMBER_MANIFEST",
    contentExport: "AMBER_CONTENT",
  }),
  fromManifest(STUBWORK_MANIFEST, {
    component: "StubworkTemplate",
    manifestExport: "STUBWORK_MANIFEST",
    contentExport: "STUBWORK_CONTENT",
  }),
  fromManifest(DENTAO_MANIFEST, {
    component: "DentaoTemplate",
    manifestExport: "DENTAO_MANIFEST",
    contentExport: "DENTAO_CONTENT",
  }),
  fromManifest(ALBA_MANIFEST, {
    component: "AlbaTemplate",
    manifestExport: "ALBA_MANIFEST",
    contentExport: "ALBA_CONTENT",
  }),
  fromManifest(STERLING_MANIFEST, {
    component: "SterlingTemplate",
    manifestExport: "STERLING_MANIFEST",
    contentExport: "STERLING_CONTENT",
  }),
  fromManifest(KALMO_MANIFEST, {
    component: "KalmoTemplate",
    manifestExport: "KALMO_MANIFEST",
    contentExport: "KALMO_CONTENT",
  }),
]

export const TEMPLATE_SLUGS: readonly string[] = TEMPLATE_CATALOG.map((entry) => entry.slug)

export function getTemplateCatalogEntry(slug: string): TemplateCatalogEntry | undefined {
  return TEMPLATE_CATALOG.find((entry) => entry.slug === slug)
}

export function templatesForArchetype(archetype: TemplateArchetype): TemplateCatalogEntry[] {
  return TEMPLATE_CATALOG.filter((entry) => entry.compatibleArchetypes.includes(archetype))
}
