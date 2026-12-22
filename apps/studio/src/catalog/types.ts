export type Demo = {
  id: string
  file: string
  rtl: boolean
  mountable: boolean
  blockedBy: string[]
}

export type CatalogItem = {
  name: string
  title: string
  description: string
  source: string
  docs: boolean
  layout?: "grid"
  demos: Demo[]
}

export type CatalogGroup = {
  id: string
  title: string
  description: string
  items: CatalogItem[]
}

export type CatalogSummary = {
  components: number
  charts: number
  demos: number
  mountableDemos: number
  blockedDemos: number
  blocked: { file: string; by: string[] }[]
}

export type Catalog = {
  upstream: { repo: string; commit: string; license: string; copied: string }
  groups: CatalogGroup[]
  summary: CatalogSummary
}
